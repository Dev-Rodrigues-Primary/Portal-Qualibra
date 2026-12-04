const encoder=new TextEncoder();

const bytes=value=>encoder.encode(value);

function xml(value){

  return String(value??"")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"")
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;")
    .replace(/'/g,"&apos;");
}

const crcTable=Uint32Array.from(
  {length:256},
  (_,index)=>{
    let c=index;
    for(let i=0;i<8;i++){
      c=(c&1)?0xedb88320^(c>>>1):c>>>1;
    }
    return c>>>0;
  }
);

function crc32(data){

  let crc=0xffffffff;

  for(const value of data){
    crc=crcTable[(crc^value)&255]^(crc>>>8);
  }

  return (crc^0xffffffff)>>>0;
}

function zip(entries){

  const blocks=[];
  const directory=[];
  let offset=0;
  let directorySize=0;

  const now=new Date();

  const date=(
    ((Math.max(1980,now.getFullYear())-1980)&127)<<9
  )|((now.getMonth()+1)<<5)|now.getDate();

  const time=(
    now.getHours()<<11
  )|(now.getMinutes()<<5)|Math.floor(now.getSeconds()/2);

  for(const [filename,content] of Object.entries(entries)){

    const name=bytes(filename);
    const data=bytes(content);
    const crc=crc32(data);

    const local=new Uint8Array(30);
    const l=new DataView(local.buffer);

    l.setUint32(0,0x04034b50,true);
    l.setUint16(4,20,true);
    l.setUint16(6,0x0800,true);
    l.setUint16(10,time,true);
    l.setUint16(12,date,true);
    l.setUint32(14,crc,true);
    l.setUint32(18,data.length,true);
    l.setUint32(22,data.length,true);
    l.setUint16(26,name.length,true);

    blocks.push(local,name,data);

    const central=new Uint8Array(46);
    const c=new DataView(central.buffer);

    c.setUint32(0,0x02014b50,true);
    c.setUint16(4,20,true);
    c.setUint16(6,20,true);
    c.setUint16(8,0x0800,true);
    c.setUint16(12,time,true);
    c.setUint16(14,date,true);
    c.setUint32(16,crc,true);
    c.setUint32(20,data.length,true);
    c.setUint32(24,data.length,true);
    c.setUint16(28,name.length,true);
    c.setUint32(42,offset,true);

    directory.push(central,name);

    offset+=local.length+name.length+data.length;
    directorySize+=central.length+name.length;
  }

  const end=new Uint8Array(22);
  const e=new DataView(end.buffer);

  e.setUint32(0,0x06054b50,true);
  e.setUint16(8,Object.keys(entries).length,true);
  e.setUint16(10,Object.keys(entries).length,true);
  e.setUint32(12,directorySize,true);
  e.setUint32(16,offset,true);

  return new Blob(
    [...blocks,...directory,end],
    {
      type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    }
  );
}

function paragraph(text,options={}){

  const size=options.size||22;

  return `<w:p>
    <w:pPr>
      <w:spacing w:after="140" w:line="300" w:lineRule="auto"/>
      ${options.center?'<w:jc w:val="center"/>':""}
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
        <w:sz w:val="${size}"/>
        <w:color w:val="${options.color||"292333"}"/>
        ${options.bold?"<w:b/>":""}
      </w:rPr>
      <w:t xml:space="preserve">${xml(text)}</w:t>
    </w:r>
  </w:p>`;
}

export function createDocx(title,text){

  const content=[
    paragraph("GRUPO QUALIBRA CONTABILIDADE",{
      bold:true,size:28,color:"65439A"
    }),

    paragraph("CENTRAL DE PROCESSOS | CONTROLE INTERNO",{
      size:18,color:"81728E"
    }),

    paragraph(title,{
      bold:true,size:32,color:"352450"
    }),

    paragraph("DOCUMENTO PARA CONFERÊNCIA",{
      bold:true,size:19,color:"65439A"
    }),

    ...String(text).split(/\r?\n/).map(line=>
      paragraph(line)
    )
  ].join("");

  return zip({

    "[Content_Types].xml":
      `<?xml version="1.0" encoding="UTF-8"?>
      <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
        <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
        <Default Extension="xml" ContentType="application/xml"/>
        <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
      </Types>`,

    "_rels/.rels":
      `<?xml version="1.0" encoding="UTF-8"?>
      <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
      </Relationships>`,

    "word/document.xml":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:body>
          ${content}
          <w:sectPr>
            <w:pgSz w:w="11906" w:h="16838"/>
            <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/>
          </w:sectPr>
        </w:body>
      </w:document>`
  });
}

export function downloadFile(blob,name){

  const url=URL.createObjectURL(blob);

  const anchor=document.createElement("a");
  anchor.href=url;
  anchor.download=name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

export function downloadWord(title,text){

  const name=String(title)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-zA-Z0-9_-]+/g,"-")
    .slice(0,100);

  downloadFile(
    createDocx(title,text),
    (name||"documento")+"-qualibra.docx"
  );
}

export function printDocument(title,text){

  const popup=window.open("","_blank");

  if(!popup){
    throw new Error(
      "Permita a abertura da janela de impressão."
    );
  }

  popup.opener=null;

  const doc=popup.document;

  doc.title=title;

  const style=doc.createElement("style");

  style.textContent=`
    @page {size:A4;margin:20mm}
    *{box-sizing:border-box}
    body{
      margin:0 auto;
      max-width:170mm;
      font:11pt/1.65 Arial,sans-serif;
      color:#292333
    }
    header{
      border-bottom:2px solid #7952b3;
      padding-bottom:14px;
      margin-bottom:24px
    }
    header strong{font-size:15pt;color:#65439a}
    small{color:#81728e}
    h1{font-size:18pt;line-height:1.3}
    pre{
      font:inherit;
      white-space:pre-wrap;
      overflow-wrap:anywhere
    }
    button{padding:10px 15px;cursor:pointer}
    @media print{button{display:none}}
  `;

  doc.head.appendChild(style);

  const header=doc.createElement("header");
  const brand=doc.createElement("strong");
  brand.textContent="GRUPO QUALIBRA CONTABILIDADE";

  const info=doc.createElement("div");
  info.textContent="Central de Processos | Documento para conferência";

  header.append(brand,info);

  const h=doc.createElement("h1");
  h.textContent=title;

  const pre=doc.createElement("pre");
  pre.textContent=text;

  const button=doc.createElement("button");
  button.textContent="Imprimir / Salvar como PDF";
  button.onclick=()=>popup.print();

  doc.body.append(header,h,pre,button);
}

export async function copyText(text){

  if(navigator.clipboard?.writeText){

    try{
      await navigator.clipboard.writeText(text);
      return;
    }catch{}
  }

  const area=document.createElement("textarea");
  area.value=text;
  area.style.position="fixed";
  area.style.opacity="0";

  document.body.appendChild(area);
  area.select();

  const copied=document.execCommand("copy");

  area.remove();

  if(!copied){
    throw new Error(
      "Não foi possível copiar. Selecione o texto manualmente."
    );
  }
}