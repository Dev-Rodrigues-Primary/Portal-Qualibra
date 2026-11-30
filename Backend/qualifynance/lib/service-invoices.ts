import { z } from "zod/v4";
import { sha256, projectWorkbook, readWorkbookImport } from "./finance-import";
import { readState } from "./finance-store";
import { taxHubProjection } from "./taxhub-charges";
import { defaultIssuer } from "../public/finance/invoice-settings.js";

export const invoiceModes = ["production","sandbox","external"] as const;
export type InvoiceMode = typeof invoiceModes[number];
const day = z.iso.date();
const plainText = (max: number) => z.string().trim().max(max);
export const issuerSchema = z.object({
  name: plainText(150).min(1), doc: z.string().regex(/^\d{14}$/),
  address: plainText(220), phone: plainText(40), city: plainText(100), pix: plainText(120),
});
const invoiceSchema = z.object({
  no: z.string(), mode: z.enum([...invoiceModes,"preview"]), date:day, due:day,
  amount:z.number().int().positive().max(100_000_000_000), service:plainText(700).min(1),
  reference:plainText(7), issuer:issuerSchema, note:plainText(650),
  customer:z.object({name:plainText(150).min(1),doc:z.string().regex(/^(?:\d{11}|\d{14})?$/),address:plainText(220)}),
});
export type ServiceInvoice = z.infer<typeof invoiceSchema>;
export type InvoiceEntry = {id:string;client:string;type:string;amount:number;due:string;name:string;method:string;unit?:string;
  month?:string;category?:string;description?:string;origin?:string;invoiceNote?:string;taxRevision?:number;taxInactive?:boolean;taxReview?:string;paid?:string;source?:string;importReview?:string};
export type InvoiceCustomer = { id:string; name:string; doc?:string; address?:string };
export const brazilDate = (value = new Date()) => new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"}).format(value);
const digits = (value?: string) => (value ?? "").replace(/\D/g,"");

export function formatDocument(value:string) {
  if (value.length===14) return value.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,"$1.$2.$3/$4-$5");
  if (value.length===11) return value.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,"$1.$2.$3-$4");
  return value;
}

export async function billingPortfolio(user:{userId:string;email:string}) {
  const [saved,workbook] = await Promise.all([readState(user.userId),readWorkbookImport(user.email)]);
  return { revision:saved.revision, state:await taxHubProjection(user.email,projectWorkbook(workbook,saved.state)) };
}

export function billingEntry(state:Record<string,any>|null,id:string) {
  const entry=(state?.entries as InvoiceEntry[]|undefined)?.find(row=>row.id===id);
  const client=(state?.clients as InvoiceCustomer[]|undefined)?.find(row=>row.id===entry?.client);
  return { entry, client };
}

export async function invoiceFor(owner:string, mode:ServiceInvoice["mode"], entry:InvoiceEntry,
  client:InvoiceCustomer|undefined, settings:Record<string,any>|undefined, issueDate = brazilDate()) {
  const storedIssuer=settings?.invoiceIssuers?.[entry.unit||"core"] ?? settings?.invoiceIssuers?.default ?? defaultIssuer;
  const doc=digits(client?.doc);
  const service=entry.description || [entry.name,entry.category && entry.category!==entry.name ? entry.category : ""].filter(Boolean).join(" · ");
  const number="QF-"+issueDate.slice(0,4)+"-"+(await sha256(owner+"|"+entry.id+"|"+mode)).slice(0,12).toUpperCase();
  const result=invoiceSchema.safeParse({
    no:number, mode,date:issueDate,due:entry.due,amount:entry.amount, service:service.slice(0,700),
    reference:entry.month || "",issuer:{...storedIssuer,doc:digits(storedIssuer?.doc)},note:entry.invoiceNote||"",
    customer:{name:client?.name || "",doc,address:client?.address||""},
  });
  if (!result.success || (mode!=="preview" && !doc)) return null;
  return result.data;
}
