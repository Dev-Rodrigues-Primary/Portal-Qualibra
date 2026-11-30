import { z } from "zod/v4";
import { getChatGPTUser } from "../../../../chatgpt-auth";
import { getBinding, isCrossSite, json, readBoletos } from "../../../../../lib/finance-store";
import { billingPortfolio, billingEntry, brazilDate, invoiceFor, invoiceModes, type ServiceInvoice } from "../../../../../lib/service-invoices";
import { renderServiceInvoice } from "../../../../../lib/service-invoice-pdf";

export const dynamic = "force-dynamic";

const entryId=z.string().regex(/^[\w-]{1,80}$/);
const externalInput=z.object({
  id:entryId, date:z.iso.date(), bank:z.string().trim().min(1).max(60),
  title:z.string().trim().min(1).max(70),
  line:z.string().trim().max(70).default("").transform(v=>v.replace(/[.\s-]/g,""))
    .refine(v=>!v || /^\d{47,48}$/.test(v)),
  confirmed:z.literal(true),
});
type BoletoRow={status:string; invoice_payload:string|null;title_number:string|null;provider_id:string|null};

export async function GET(request:Request) {
  const user=await getChatGPTUser();
  if (!user) return json({error:"Entre para acessar esta fatura."},401);
  const query=new URL(request.url).searchParams;
  const id=entryId.safeParse(query.get("id"));
  const mode=z.enum([...invoiceModes,"preview"]).safeParse(query.get("mode"));
  if (!id.success||!mode.success) return json({error:"Fatura inválida."},400);
  try {
    const db=getBinding();
    const row=mode.data==="preview"?null:await db.prepare(
      "SELECT status,invoice_payload,title_number,provider_id FROM boleto_requests WHERE owner=? AND entry=? AND mode=?"
    ).bind(user.userId,id.data,mode.data).first<BoletoRow>();
    if (mode.data!=="preview"&&row?.status!=="issued") return json({error:"Emita ou registre o boleto para acessar a fatura."},404);
    let invoice=row?.invoice_payload?JSON.parse(row.invoice_payload) as ServiceInvoice:null;
    if (!invoice) {
      const {state}=await billingPortfolio(user);
      const {entry,client}=billingEntry(state,id.data);
      if (!entry||entry.type!=="in"||entry.method!=="boleto") return json({error:"Boleto não encontrado na sua carteira."},404);
      invoice=await invoiceFor(user.userId,mode.data,entry,client,state?.settings);
      if (!invoice) return json({error:"Confira cliente, documento, vencimento e dados do emitente."},422);
      if (row) {
        await db.prepare("UPDATE boleto_requests SET invoice_payload=? WHERE owner=? AND entry=? AND mode=? AND status='issued' AND invoice_payload IS NULL")
          .bind(JSON.stringify(invoice),user.userId,id.data,mode.data).run();
        const saved=await db.prepare("SELECT invoice_payload FROM boleto_requests WHERE owner=? AND entry=? AND mode=?")
          .bind(user.userId,id.data,mode.data).first<{invoice_payload:string}>();
        if(saved?.invoice_payload) invoice=JSON.parse(saved.invoice_payload) as ServiceInvoice;
      }
    }
    const pdf=await renderServiceInvoice(invoice,row?.title_number||row?.provider_id);
    return new Response(new Uint8Array(pdf),{headers:{
      "Content-Type":"application/pdf",
      "Content-Disposition":(mode.data==="preview"?"inline":"attachment")+'; filename="Fatura-'+invoice.no+'.pdf"',
      "Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff",
    }});
  } catch {
    return json({error:"Não foi possível gerar o PDF da fatura."},503);
  }
}

export async function POST(request:Request) {
  if (isCrossSite(request)) return json({error:"Origem inválida."},403);
  const user=await getChatGPTUser();
  if (!user) return json({error:"Sessão indisponível."},401);
  try {
    const input=externalInput.safeParse(await request.json());
    if (!input.success||input.data.date>brazilDate()) return json({error:"Confira o banco, o título, a data e a linha digitável."},422);
    const {id,date,bank,title,line}=input.data;
    const {state,revision}=await billingPortfolio(user);
    const {entry,client}=billingEntry(state,id);
    if (!entry||entry.type!=="in"||entry.method!=="boleto"||entry.taxInactive||entry.taxReview||entry.importReview==="cancelled") {
      return json({error:"Selecione uma cobrança por boleto disponível."},422);
    }
    const invoice=await invoiceFor(user.userId,"external",entry,client,state?.settings,date);
    if (!invoice) return json({error:"Confira o CPF/CNPJ do cliente, o vencimento e os dados do emitente."},422);
    const externalRef=[invoice.issuer.doc,bank,title].join("|").toUpperCase().replace(/\s+/g," ");
    const db=getBinding();
    const guard=entry.origin==="taxHub"?`AND EXISTS (SELECT 1 FROM taxhub_charges WHERE id=?9 AND active=1 AND review='' AND revision=?10)`:"";
    const statement=db.prepare(`INSERT OR IGNORE INTO boleto_requests
      (owner,entry,mode,status,provider_id,line,updated,invoice_payload,title_number)
      SELECT ?1,?2,'external','issued',?3,?4,?5,?6,?7 WHERE
      NOT EXISTS(SELECT 1 FROM boleto_requests WHERE owner=?1 AND ((entry=?2 AND mode IN ('production','external')) OR (mode='external' AND (provider_id=?3 OR (?4 IS NOT NULL AND line=?4)))))
      AND COALESCE((SELECT revision FROM finance_state WHERE owner=?1),0)=?8 ${guard}`);
    const base=[user.userId,id,externalRef,line||null,Date.now(),JSON.stringify(invoice),title,revision] as const;
    const saved= entry.origin==="taxHub"
      ? await statement.bind(...base,id,entry.taxRevision).run()
      : await statement.bind(...base).run();
    if(!saved.meta.changes) return json({error:"Já existe boleto vinculado, ou a cobrança foi atualizada. Recarregue a carteira."},409);
    return json({boletos:await readBoletos(user.userId)});
  } catch {
    return json({error:"Não foi possível registrar o boleto e a fatura."},503);
  }
}
