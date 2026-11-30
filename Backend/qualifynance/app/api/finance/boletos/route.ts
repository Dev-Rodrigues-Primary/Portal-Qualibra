const env = process.env;
import { getBinding, getProviderMode, isCrossSite, json, readBoletos, readState } from "../../../../lib/finance-store";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { projectWorkbook, readWorkbookImport } from "../../../../lib/finance-import";
import { taxHubProjection, taxHubVisible } from "../../../../lib/taxhub-charges";
import { invoiceFor, type InvoiceEntry, type InvoiceCustomer, type ServiceInvoice } from "../../../../lib/service-invoices";

export const dynamic = "force-dynamic";

class ProviderError extends Error {
  constructor(readonly code: number) { super("Falha na resposta do provedor"); }
}

async function asaas<T>(mode: string, path: string, data?: Record<string, unknown>): Promise<T> {
  const base = mode === "production" ? "https://api.asaas.com/v3" : "https://api-sandbox.asaas.com/v3";
  const { ASAAS_API_KEY } = env as typeof env & { ASAAS_API_KEY: string };
  const response = await fetch(base + path, {
    method: data ? "POST" : "GET",
    headers: { access_token: ASAAS_API_KEY, "User-Agent": "QualiFinance/1.0", "Content-Type": "application/json", accept: "application/json" },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new ProviderError(response.status);
  return response.json() as Promise<T>;
}

function safeProviderUrl(raw: unknown) {
  if (typeof raw !== "string") return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && /(^|\.)asaas\.com$/.test(url.hostname) ? url.href : null;
  } catch { return null; }
}

interface RequestRow { status: string; provider_id: string | null; updated: number; invoice_payload: string | null }
interface Payment { id: string; externalReference: string; bankSlipUrl?: string; invoiceUrl?: string; status?: string; invoiceNumber?: string; value?:number; dueDate?:string }

export async function POST(request: Request) {
  if (isCrossSite(request)) return json({ error: "Origem inválida." }, 403);
  const user = await getChatGPTUser();
  if (!user) return json({ error: "Sessão indisponível." }, 401);
  const owner=user.userId;
  const mode = getProviderMode();
  if (!mode) return json({ error: "Provedor bancário ainda não conectado." }, 409);
  const db = getBinding();
  try {
    const { ids, action, taxRevisions } = await request.json() as { ids?: unknown; action?: unknown; taxRevisions?: Record<string,number> };
    if (!Array.isArray(ids) || !ids.length || ids.length > 5 || ids.some(id => typeof id !== "string") || (action !== "emit" && action !== "sync")) {
      return json({ error: "Selecione até cinco cobranças por operação." }, 400);
    }
    const saved = await readState(owner);
    const linked = ids.some(id=>id.startsWith("taxhub-"));
    const state = linked && taxHubVisible(user.email)
      ? await taxHubProjection(user.email,projectWorkbook(await readWorkbookImport(user.email),saved.state)) : saved.state;
    const { revision }=saved;
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
    const errors: string[] = [];
    for (const id of new Set<string>(ids)) {
      const entry = state?.entries?.find((row: InvoiceEntry) => row.id === id) as InvoiceEntry | undefined;
      const client = state?.clients?.find((row: InvoiceCustomer) => row.id === entry?.client) as InvoiceCustomer | undefined;
      if (!entry || entry.source || id.startsWith("imp-") || entry.type !== "in" || entry.method !== "boleto" || !client) {
        errors.push("Uma cobrança está sem cadastro do pagador.");
        continue;
      }
      const doc = client.doc?.replace(/\D/g, "") ?? "";
      const select = () => db.prepare(
        "SELECT status, provider_id, updated, invoice_payload FROM boleto_requests WHERE owner = ? AND entry = ? AND mode = ?"
      ).bind(owner, entry.id, mode).first<RequestRow>();
      const update = (status: string, detail: string | null) => db.prepare(
        "UPDATE boleto_requests SET status = ?, detail = ?, updated = ? WHERE owner = ? AND entry = ? AND mode = ?"
      ).bind(status, detail, Date.now(), owner, entry.id, mode).run();
      const reference = "qualifinance-" + entry.id;
      let record = await select();
      let posting = false;
      let newlyReserved = false;
      try {
        if (action === "emit" && !record) {
          if (entry.origin === "taxHub" && (entry.taxInactive || entry.taxReview || taxRevisions?.[entry.id] !== entry.taxRevision)) {
            errors.push("A compensação mudou ou está em conferência. Atualize a carteira antes de emitir.");
            continue;
          }
          if (entry.paid || entry.due < today || ![11, 14].includes(doc.length)) {
            errors.push(entry.name + " — confira CPF/CNPJ e vencimento e selecione uma cobrança em aberto.");
            continue;
          }
          const invoice=await invoiceFor(owner,mode,entry,client,state?.settings,today);
          if(!invoice) {
            errors.push(entry.name + " — confira o emitente, o cliente e os dados da fatura.");
            continue;
          }
          const payload=JSON.stringify(invoice);
          const reserved = entry.origin === "taxHub"
            ? await db.prepare(`INSERT OR IGNORE INTO boleto_requests (owner,entry,mode,status,updated,invoice_payload)
              SELECT ?1,?2,?3,'processing',?4,?5 FROM taxhub_charges WHERE id=?2 AND active=1 AND review='' AND revision=?7
              AND COALESCE((SELECT revision FROM finance_state WHERE owner=?1),0)=?6
              AND NOT EXISTS(SELECT 1 FROM boleto_requests WHERE owner=?1 AND entry=?2 AND mode='external')`)
              .bind(owner,entry.id,mode,Date.now(),payload,revision,entry.taxRevision).run()
            : await db.prepare(`INSERT OR IGNORE INTO boleto_requests (owner,entry,mode,status,updated,invoice_payload)
              SELECT ?1,?2,?3,'processing',?4,?5 FROM finance_state WHERE owner=?1 AND revision=?6
              AND NOT EXISTS(SELECT 1 FROM boleto_requests WHERE owner=?1 AND entry=?2 AND mode='external')`)
              .bind(owner,entry.id,mode,Date.now(),payload,revision).run();
          if (!reserved.meta.changes) {
            errors.push(entry.name + " — cobrança atualizada em outra operação. Recarregue a página.");
            continue;
          }
          newlyReserved = true;
          record = await select();
        }
        if (!record) continue;
        if (!newlyReserved && record.status === "processing" && Date.now() - record.updated < 90_000) {
          errors.push(entry.name + " — solicitação em processamento.");
          continue;
        }
        let payment: Payment | undefined;
        if (record.provider_id) {
          if (action === "emit" && record.status === "issued") continue;
          payment = await asaas<Payment>(mode, "/payments/" + encodeURIComponent(record.provider_id));
        } else {
          const found = await asaas<{ data?: Payment[] }>(mode, "/payments?externalReference=" + encodeURIComponent(reference));
          payment = found.data?.find(candidate => candidate.externalReference === reference);
          if (!payment && !newlyReserved) {
            const detail = "Emissão não localizada. Confira no provedor antes de uma nova cobrança.";
            await update("review", detail);
            errors.push(entry.name + " — " + detail);
            continue;
          }
          if (!payment) {
            const customers = await asaas<{ data?: { id: string }[] }>(mode, "/customers?cpfCnpj=" + encodeURIComponent(doc));
            if ((customers.data?.length ?? 0) > 1) {
              const detail = "O provedor tem mais de um pagador com este documento.";
              await update("review", detail);
              errors.push(entry.name + " — " + detail);
              continue;
            }
            const customer = customers.data?.[0] ?? await asaas<{ id: string }>(mode, "/customers", {
              name: client.name, cpfCnpj: doc, notificationDisabled: true,
            });
            posting = true;
            payment = await asaas<Payment>(mode, "/payments", {
              customer: customer.id, billingType: "BOLETO", value: entry.amount / 100,
              dueDate: entry.due, description: entry.description || entry.name, externalReference: reference,
            });
          }
        }
        if (!payment?.id) throw new Error("Cobrança sem código de registro");
        const url = safeProviderUrl(payment.bankSlipUrl) ?? safeProviderUrl(payment.invoiceUrl);
        const invoice = record.invoice_payload ? JSON.parse(record.invoice_payload) as ServiceInvoice : null;
        const centValue=typeof payment.value==="number" ? Math.round(payment.value*100) : null;
        const registeredDue=payment.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(payment.dueDate) ? payment.dueDate : null;
        const discrepancies=!!invoice && ((centValue!==null && centValue!==invoice.amount) || (registeredDue && registeredDue!==invoice.due));
        if (invoice && !record.provider_id && centValue && centValue>0) invoice.amount=centValue;
        if (invoice && !record.provider_id && registeredDue) invoice.due=registeredDue;
        const titleNumber=payment.invoiceNumber||payment.id;
        await db.prepare(
          "UPDATE boleto_requests SET status='issued', provider_id=?, url=?, payment_status=?, detail=?, updated=?, invoice_payload=COALESCE(?,invoice_payload), title_number=COALESCE(title_number,?) WHERE owner=? AND entry=? AND mode=?"
        ).bind(payment.id, url, payment.status ?? null, discrepancies?"O valor ou vencimento retornado pelo provedor diverge do lançamento. Confira antes de enviar ao cliente.":null,
          Date.now(), invoice?JSON.stringify(invoice):null,titleNumber,owner,entry.id,mode).run();
        const line = await asaas<{ identificationField?: string }>(mode, "/payments/" + encodeURIComponent(payment.id) + "/identificationField").catch(() => null);
        if (typeof line?.identificationField === "string") {
          await db.prepare("UPDATE boleto_requests SET line=? WHERE owner=? AND entry=? AND mode=?")
            .bind(line.identificationField, owner, entry.id, mode).run();
        }
      } catch (error) {
        const rejected = error instanceof ProviderError && [400, 401, 403, 422].includes(error.code);
        const detail = rejected
          ? "Emissão rejeitada pelo provedor. Confira os dados e as permissões da conta."
          : "Resposta inconclusiva. Use Consultar provedor antes de repetir.";
        if (newlyReserved && (!posting || rejected)) {
          await db.prepare(
            "DELETE FROM boleto_requests WHERE owner=? AND entry=? AND mode=? AND status='processing'"
          ).bind(owner, entry.id, mode).run();
        } else if (!record?.provider_id) {
          await update("review", detail);
        }
        errors.push(entry.name + " — " + detail);
      }
    }
    return json({ boletos: await readBoletos(owner), errors });
  } catch {
    return json({ error: "Não foi possível consultar a operação de boleto." }, 503);
  }
}
