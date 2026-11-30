const env = process.env;
import { z } from "zod/v4";
import { getBinding } from "./finance-store";
import { sha256 } from "./finance-import";
import { businessDaysAfter } from "../public/finance/model.js";

const bridgeEnv = env as typeof env & { TAXHUB_BRIDGE_KEY?: string; TAXHUB_BRIDGE_OWNER?: string };

export function taxHubVisible(email: string) {
  return !!bridgeEnv.TAXHUB_BRIDGE_OWNER
    && bridgeEnv.TAXHUB_BRIDGE_OWNER.trim().toLowerCase() === email.trim().toLowerCase();
}

export async function isTaxHubRequest(request: Request) {
  const candidate = request.headers.get("authorization")?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  const key = bridgeEnv.TAXHUB_BRIDGE_KEY;
  if (!candidate || !key || candidate.length !== 64 || key.length !== 64) return false;
  const [left, right] = await Promise.all([sha256(candidate), sha256(key)]);
  let differences = 0;
  for (let i = 0; i < left.length; i++) differences |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return differences === 0;
}

const amount = z.number().int().min(1).max(100_000_000_000);
const identifier = z.string().regex(/^[a-zA-Z0-9-]{1,90}$/);
const date = z.union([z.iso.date(), z.literal("")]);

export const taxHubEvent = z.object({
  sourceId: identifier,
  version: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER - 1),
  active: z.boolean(),
  status: z.enum(["Homologado","Em análise","Indeferido","Cancelado","Sem status"]),
  client: z.object({ id: identifier, name: z.string().trim().min(1).max(150), cnpj: z.string().regex(/^(?:\d{14})?$/) }),
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  protocol: z.string().trim().min(24).max(48).regex(/^[0-9. /-]+$/).refine(s=>s.replace(/\D/g,"").length===24),
  gross: amount,
  fee: amount,
  feePct: z.number().min(0).max(100).nullable().optional(),
  date, due: date,
}).refine(data => data.fee <= data.gross && (!data.active || !["Indeferido","Cancelado"].includes(data.status)));

export type TaxHubEvent = z.infer<typeof taxHubEvent>;
export type TaxHubRow = {
  id: string; revision: number; active: number; review: string; financial_hash: string; payload: string; received_at: string;
};

const currency = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const money = (value: number) => currency.format(value / 100).replace(/\u00a0/g," ");
const pct = new Intl.NumberFormat("pt-BR",{maximumFractionDigits:4});
const currentDate = new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"});
const formatProtocol = (digits: string) => digits.replace(/^(\d{5})(\d{5})(\d{6})(\d)(\d)(\d{2})(\d{4})$/, "$1.$2.$3.$4.$5.$6-$7");

export function describeTaxHub(data: TaxHubEvent) {
  const protocol = formatProtocol(data.protocol.replace(/\D/g,""));
  const period = data.period.slice(5) + "/" + data.period.slice(0,4);
  const percentage = data.feePct == null ? "" : " (" + pct.format(data.feePct) + "%)";
  return "Honorários de recuperação tributária | Período: " + period + " | PER/DCOMP: " + protocol
    + " | Valor compensado: " + money(data.gross) + " | Honorários: " + money(data.fee) + percentage;
}

const locked = `(EXISTS(SELECT 1 FROM boleto_requests WHERE entry=taxhub_charges.id AND mode IN ('production','external'))
 OR EXISTS(SELECT 1 FROM finance_state, json_each(finance_state.snapshot,'$.entries') item
      WHERE json_extract(item.value,'$.id')=taxhub_charges.id AND length(json_extract(item.value,'$.paid'))>0))`;
const changedWhileLocked = `(${locked} AND (excluded.active=0 OR excluded.financial_hash!=taxhub_charges.financial_hash))`;
const upsert = `INSERT INTO taxhub_charges (id,source_id,protocol_key,revision,active,financial_hash,payload,review,received_at)
  VALUES (?1,?2,?3,?4,?5,?6,?7,'',?8)
  ON CONFLICT(id) DO UPDATE SET
    revision=excluded.revision,
    active=CASE WHEN ${changedWhileLocked} THEN taxhub_charges.active ELSE excluded.active END,
    protocol_key=CASE WHEN ${changedWhileLocked} THEN taxhub_charges.protocol_key ELSE excluded.protocol_key END,
    financial_hash=CASE WHEN ${changedWhileLocked} THEN taxhub_charges.financial_hash ELSE excluded.financial_hash END,
    payload=CASE WHEN ${changedWhileLocked} THEN taxhub_charges.payload ELSE excluded.payload END,
    review=CASE WHEN ${changedWhileLocked} THEN
      CASE WHEN excluded.active=0 THEN 'Compensação retirada da cobrança no Tax Hub. Confira o boleto ou a baixa.' ELSE
      'Dados da compensação alterados no Tax Hub após emissão ou baixa. Confira antes de cobrar.' END ELSE '' END
  WHERE excluded.revision > taxhub_charges.revision`;

export async function recordTaxHubEvent(event: TaxHubEvent) {
  const id = "taxhub-" + (await sha256(event.sourceId)).slice(0,32);
  const protocolKey = event.protocol.replace(/\D/g,"");
  const fingerprint = await sha256(JSON.stringify([
    protocolKey, event.period, event.gross, event.fee, event.feePct ?? null, event.date, event.due, event.client.id, event.client.cnpj,
  ]));
  const db = getBinding();
  try {
    await db.prepare(upsert).bind(id,event.sourceId,protocolKey,event.version,event.active?1:0,
      fingerprint,JSON.stringify(event),currentDate.format(new Date())).run();
  } catch(error) {
    if ((error as any)?.code === "23505") {
      return { conflict: true as const, entryId:id };
    }
    throw error;
  }
  const saved = await db.prepare("SELECT review,active FROM taxhub_charges WHERE id=?").bind(id)
    .first<{review:string;active:number}>();
  return { conflict:false as const, entryId:id, ...saved };
}

type LedgerClient = { id: string; name: string; doc?: string; unit?: string };
type LedgerEntry = { id: string; paid?: string; actualAmount?: number; taxDueOverride?: string; invoiceNote?: string };

export async function taxHubProjection(email: string, state: Record<string, any> | null) {
  if (!taxHubVisible(email)) return state;
  const result = await getBinding().prepare(
    "SELECT id,revision,active,review,financial_hash,payload,received_at FROM taxhub_charges ORDER BY received_at DESC,id"
  ).all<TaxHubRow>();
  if (!result.results.length) return state;
  const existing = state ?? {};
  const entries = new Map<string, LedgerEntry>((existing.entries ?? []).map((e: LedgerEntry)=>[e.id,e]));
  const clients = new Map<string, LedgerClient>((existing.clients ?? []).map((c: LedgerClient)=>[c.id,c]));
  const settings = existing.settings ?? {};
  const normalized = (str: string) => str.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
  for (const stored of result.results) {
    const event = JSON.parse(stored.payload) as TaxHubEvent;
    const externalClient = "tax-client-" + (await sha256(event.client.id)).slice(0,30);
    const view = Array.from(clients.values());
    const clientByDoc = event.client.cnpj ? view.find(c=>c.doc?.replace(/\D/g,"")===event.client.cnpj) : undefined;
    const sameName = view.filter(c=>normalized(c.name)===normalized(event.client.name) &&
      (!event.client.cnpj || !c.doc || c.doc.replace(/\D/g,"")===event.client.cnpj));
    const client = clientByDoc ?? clients.get(externalClient) ?? (sameName.length===1 ? sameName[0] : undefined)
      ?? { id:externalClient, name:event.client.name, unit:"tax" };
    clients.set(client.id,{...client,doc:client.doc || event.client.cnpj});
    const previous=entries.get(stored.id);
    const entry = {
      id:stored.id, client:client.id, unit:"tax", type:"in", method:"boleto", origin:"taxHub",
      name:"Honorários de recuperação tributária", category:"Honorários de êxito", month:event.period,
      due:previous?.taxDueOverride || event.due || businessDaysAfter(stored.received_at,1,settings),
      issuedOn:event.date, reference:formatProtocol(event.protocol.replace(/\D/g,"")), amount:event.fee,
      description:describeTaxHub(event), taxGross:event.gross, taxFeePct:event.feePct, taxStatus:event.status,
      taxRevision:stored.revision, taxReview:stored.review, taxInactive:stored.active===0,
      ...(previous?.paid ? {paid:previous.paid,actualAmount:previous.actualAmount} : {}),
      ...(previous?.taxDueOverride ? {taxDueOverride:previous.taxDueOverride} : {}),
      ...(previous?.invoiceNote ? {invoiceNote:previous.invoiceNote} : {}),
    };
    entries.set(stored.id,entry);
  }
  return { ...existing, entries:Array.from(entries.values()), clients:Array.from(clients.values()) };
}
