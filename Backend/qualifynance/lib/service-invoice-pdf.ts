import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { readFileSync } from "node:fs";
const logoData = readFileSync(
  new URL("./invoice-logo.jpg", import.meta.url)
);
import { formatDocument, type ServiceInvoice } from "./service-invoices";

const ink=rgb(.11,.16,.23);
const muted=rgb(.29,.34,.41);
const border=rgb(.79,.82,.86);
const pale=rgb(.95,.96,.98);
const formatAmount=(cents:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100).replace(/\u00a0/g," ");
const shortDate=(date:string)=>date.split("-").reverse().join("/");
const dateLabel=(date:string)=>new Intl.DateTimeFormat("pt-BR",{dateStyle:"long",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));

function printable(font:PDFFont,value:string) {
  const supported=new Set(font.getCharacterSet());
  return Array.from(value.replace(/[\u0000-\u001F]/g," ")).map(character=>supported.has(character.codePointAt(0)!)
    ? character : Array.from(character.normalize("NFKD")).filter(letter=>supported.has(letter.codePointAt(0)!)).join("") || " ").join("");
}

function wrap(font:PDFFont, value:string, width:number, size:number) {
  const lines:string[]=[];
  let current="";
  for (const word of printable(font,value).trim().split(/\s+/).filter(Boolean)) {
    const withWord=current ? current+" "+word : word;
    if (font.widthOfTextAtSize(withWord,size)<=width) {current=withWord;continue;}
    if (current) lines.push(current);
    current="";
    for (const char of word) {
      if (current && font.widthOfTextAtSize(current+char,size)>width) {lines.push(current);current="";}
      current+=char;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderServiceInvoice(invoice:ServiceInvoice,title?:string|null) {
  const pdf=await PDFDocument.create();
  const [regular,bold,logo]=await Promise.all([
    pdf.embedFont(StandardFonts.Helvetica),pdf.embedFont(StandardFonts.HelveticaBold),pdf.embedJpg(logoData),
  ]);
  let page=pdf.addPage([595.28,841.89]);
  pdf.setTitle("Fatura de Serviços "+invoice.no);
  pdf.setAuthor(invoice.issuer.name);
  const L=45,R=550,W=R-L;
  const put=(line:string,x:number,y:number,size=10,font=regular,color=ink)=>
    page.drawText(printable(font,line),{x,y,size,font,color});
  const line=(y:number)=>page.drawLine({start:{x:L,y},end:{x:R,y},color:border,thickness:.65});
  const right=(value:string,x:number,y:number,size=10,font=regular,color=ink)=>
    put(value,x-font.widthOfTextAtSize(printable(font,value),size),y,size,font,color);
  const centered=(value:string,y:number,size:number,font=bold)=>
    put(value,(595.28-font.widthOfTextAtSize(printable(font,value),size))/2,y,size,font);
  const lines=(content:string,x:number,y:number,width:number,size=10,font=regular,color=ink,leading=14)=>{
    for(const row of wrap(font,content,width,size)) {put(row,x,y,size,font,color);y-=leading;}
    return y;
  };

  page.drawImage(logo,{x:L,y:757,width:111,height:50});
  if (invoice.mode==="sandbox"||invoice.mode==="preview") {
    right(invoice.mode==="preview"?"PRÉVIA DA FATURA":"HOMOLOGAÇÃO",R,786,9,bold,muted);
  }
  const issuerName=wrap(bold,invoice.issuer.name,W,14);
  issuerName.forEach((value,i)=>centered(value,748-i*18,14));
  let y=748-issuerName.length*18-10;
  put("CNPJ "+formatDocument(invoice.issuer.doc),L,y,9,bold);
  if(invoice.issuer.phone) right("Fone "+invoice.issuer.phone,R,y,9);
  y-=15;
  y=lines(invoice.issuer.address,L,y,W,9,regular,muted,13)-3;
  line(y);
  y-=25;
  centered("Fatura de Serviços",y,18);
  y-=20;
  centered(invoice.no,y,10,regular);
  y-=18;
  line(y);
  const labelY=y-18;
  put("Cliente",L+8,labelY,9,bold,muted);
  let clientY=lines(invoice.customer.name,L+8,labelY-15,278,11,bold,ink,14);
  if(invoice.customer.doc) {
    put((invoice.customer.doc.length===14?"CNPJ ":"CPF ")+formatDocument(invoice.customer.doc),L+8,clientY,10);
    clientY-=15;
  }
  if(invoice.customer.address) clientY=lines(invoice.customer.address,L+8,clientY,278,10,regular,ink,14);
  let titleY=lines("Título: "+(title||invoice.no),345,labelY,198,9,bold,ink,12);
  put("Parcela: 1 de 1",345,titleY,9);
  put("Vencimento: "+shortDate(invoice.due),345,titleY-15,10,bold);
  titleY-=31;
  if(invoice.issuer.pix) titleY=lines("Chave Pix: "+invoice.issuer.pix,345,titleY,195,9,regular,ink,12);
  y=Math.min(clientY,titleY)-13;

  const serviceLines=wrap(regular,invoice.service,260,10);
  const rowHeight=Math.max(57,serviceLines.length*14+38);
  page.drawRectangle({x:L,y:y-26,width:W,height:26,color:pale,borderColor:border,borderWidth:.6});
  page.drawRectangle({x:L,y:y-26-rowHeight,width:W,height:rowHeight,borderColor:border,borderWidth:.6});
  put("Discriminação dos serviços",L+8,y-17,8.6,bold);
  for(const [label,start,end] of [["Valor",315,382],["Acréscimo",382,438],["Desconto",438,489],["Total",489,R]] as const) {
    const size=8.2;
    put(label,(start+end-bold.widthOfTextAtSize(label,size))/2,y-17,size,bold);
  }
  for(const x of [315,382,438,489]) {
    page.drawLine({start:{x,y},end:{x,y:y-26-rowHeight},thickness:.6,color:border});
  }
  let rowY=y-43;
  for(const row of serviceLines) {put(row,L+8,rowY);rowY-=14;}
  if(invoice.reference) put("Competência "+invoice.reference.slice(5)+"/"+invoice.reference.slice(0,4),L+8,rowY-2,9,regular,muted);
  const formattedLineValue=formatAmount(invoice.amount).replace(/^R\$ /,"");
  const lineSize=Math.min(9,54*9/regular.widthOfTextAtSize(formattedLineValue,9));
  right(formattedLineValue,374,y-43,lineSize);
  right("0,00",430,y-43,9);
  right("0,00",481,y-43,9);
  right(formattedLineValue,R-7,y-43,lineSize,bold);
  y-=26+rowHeight+11;
  page.drawRectangle({x:R-234,y:y-38,width:234,height:38,color:pale,borderColor:border,borderWidth:.6});
  put("Total da fatura",R-222,y-23,10,bold);
  right(formatAmount(invoice.amount),R-10,y-24,14,bold);
  y-=59;
  const observations=invoice.note||"Documento de cobrança";
  if(y-wrap(regular,observations,W,10).length*13<138) {
    page=pdf.addPage([595.28,841.89]);
    centered("Fatura de Serviços",765,17);
    centered(invoice.no,745,10,regular);
    line(725);
    y=700;
  }
  put("Observações",L,y,10,bold);
  y=lines(observations,L,y-16,W,10,regular,muted,13);
  y-=15;
  put([invoice.issuer.city,dateLabel(invoice.date)].filter(Boolean).join(", "),L,y,10,regular);
  y-=32;
  const underline=Math.max(y,68);
  page.drawLine({start:{x:173,y:underline},end:{x:422,y:underline},thickness:.6,color:border});
  const signature=wrap(regular,invoice.issuer.name,260,9);
  signature.forEach((value,i)=>centered(value,underline-15-i*11,9,regular));
  return pdf.save();
}
