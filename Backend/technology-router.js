import {createTicketRouter} from "./technology-tickets.js";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import crypto from "node:crypto";
import {performance} from "node:perf_hooks";
import {fileURLToPath} from "node:url";

const router = express.Router();

const base = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "data"
);

const ideasFile = path.join(base,"technology-ideas.jsonl");
const accessFile = path.join(base,"technology-access.json");

const MAX_FILE = 10 * 1024 * 1024;
const history = [];
const events = [];
const submissions = [];

const categories = [
  "Automação",
  "Nova ferramenta",
  "Integração",
  "Interface",
  "Correção de problema",
  "Outro"
];

let counts = {
  requests:0,
  failures:0,
  rejected:0
};

let previousCpu = process.cpuUsage();
let previousTime = performance.now();
let previousRequests = 0;
let previousFailures = 0;

let database = {
  connected:null,
  latency:null,
  checkedAt:null
};

function boundedPush(list,value,max){
  list.push(value);
  if(list.length>max){
    list.splice(0,list.length-max);
  }
}

function readAccess(){
  try{
    return JSON.parse(fs.readFileSync(accessFile,"utf8"));
  }catch{
    return null;
  }
}

function isTrustedTransport(req){
  const config=readAccess();
  const host=req.get("host");
  const proto=req.get("x-forwarded-proto");

  if(config?.mode==="development"){
    return host==="localhost:8080" ||
      host==="127.0.0.1:8080";
  }

  if(config?.mode==="production"){
    return host==="portalqualibra.local" &&
      proto==="https";
  }

  return false;
}

function requireAdmin(req,res,next){

  if(!isTrustedTransport(req)){
    return res.status(403).json({
      error:"Acesso técnico indisponível neste endereço."
    });
  }

  const key=req.get("authorization") || "";
  const match=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(key);

  const stored=readAccess()?.sha256;

  if(!match || !/^[a-f0-9]{64}$/i.test(stored || "")){
    return res.status(401).json({
      error:"Credencial técnica inválida."
    });
  }

  const actual=crypto
    .createHash("sha256")
    .update(match[1])
    .digest();

  const expected=Buffer.from(stored,"hex");

  if(!crypto.timingSafeEqual(actual,expected)){
    return res.status(401).json({
      error:"Credencial técnica inválida."
    });
  }

  next();
}

router.use((req,res,next)=>{
  res.set("Cache-Control","no-store");
  next();
});

/*
  Somente eventos operacionais permitidos.
  Nunca registrar IP, query string, corpo,
  credenciais, cookies ou conteúdo de relatos.
*/

function classify(req){

  const route=req.path;

  if(route==="/api/status"){
    return "STATUS";
  }

  if(/^\/api\/cnpj\/[^/]+$/.test(route)){
    return "CONSULTA CNPJ";
  }

  if(/^\/api\/cep\/[^/]+$/.test(route)){
    return "CONSULTA CEP";
  }

  if(
    route==="/api/technology/ideas" &&
    req.method==="POST"
  ){
    return "IDEIAS";
  }

  return null;
}

export function technologyObserve(req,res,next){

  const area=classify(req);

  if(!area){
    return next();
  }

  const started=performance.now();

  res.once("finish",()=>{

    const status=res.statusCode;

    counts.requests++;

    if(status>=500){
      counts.failures++;
    }else if(status>=400){
      counts.rejected++;
    }

    boundedPush(events,{
      at:new Date().toISOString(),
      area,
      method:req.method,
      status,
      ms:Math.round(performance.now()-started)
    },300);
  });

  next();
}

function sample(){

  const now=performance.now();
  const currentCpu=process.cpuUsage();

  const elapsed=(now-previousTime)*1000;

  const used=
    currentCpu.user-previousCpu.user+
    currentCpu.system-previousCpu.system;

  const memory=process.memoryUsage();

  boundedPush(history,{
    at:new Date().toISOString(),

    cpu:elapsed>0
      ? Math.max(0,Math.round(used/elapsed*1000)/10)
      : null,

    rss:Math.round(memory.rss/1048576),
    heap:Math.round(memory.heapUsed/1048576),

    requests:counts.requests-previousRequests,
    errors:counts.failures-previousFailures
  },120);

  previousTime=now;
  previousCpu=currentCpu;
  previousRequests=counts.requests;
  previousFailures=counts.failures;
}

function checkDatabase(){

  const started=performance.now();
  let finished=false;

  const socket=net.createConnection({
    host:"db",
    port:5432
  });

  function finish(connected){

    if(finished) return;
    finished=true;

    database={
      connected,
      latency:connected
        ? Math.round(performance.now()-started)
        : null,
      checkedAt:new Date().toISOString()
    };

    socket.destroy();
  }

  socket.setTimeout(3000);

  socket.once("connect",()=>finish(true));
  socket.once("timeout",()=>finish(false));
  socket.once("error",()=>finish(false));
}

const sampleTimer=setInterval(sample,5000);
sampleTimer.unref();

const databaseTimer=setInterval(checkDatabase,10000);
databaseTimer.unref();

checkDatabase();


    // PQ_SERVICE_DESK_ROUTER_V1
    router.use("/tickets",createTicketRouter(requireAdmin));

    router.get("/snapshot",requireAdmin,(req,res)=>{

  const memory=process.memoryUsage();

  res.json({
    collectedAt:new Date().toISOString(),
    environment:readAccess()?.mode,
    scope:"backend-container",
    uptime:Math.round(process.uptime()),

    node:process.version,

    rss:Math.round(memory.rss/1048576),
    heap:Math.round(memory.heapUsed/1048576),

    database,
    counts:{...counts},

    history:[...history],
    events:[...events].reverse()
  });
});

function validOrigin(req){

  const origin=req.get("origin");

  return isTrustedTransport(req) && (
    origin==="http://localhost:8080" ||
    origin==="http://127.0.0.1:8080" ||
    origin==="https://portalqualibra.local"
  );
}

router.post(
  "/ideas",
  express.json({limit:"32kb",strict:true}),
  (req,res)=>{

    if(!validOrigin(req)){
      return res.status(403).json({
        error:"Origem não autorizada."
      });
    }

    const now=Date.now();

    while(
      submissions.length &&
      now-submissions[0]>60000
    ){
      submissions.shift();
    }

    if(submissions.length>=15){
      return res.status(429).json({
        error:"Limite temporário de sugestões."
      });
    }

    submissions.push(now);

    const body=req.body;

    if(!body || typeof body!=="object" || Array.isArray(body)){
      return res.status(400).json({
        error:"Formato inválido."
      });
    }

    const allowed=[
      "name","email","department","category","title","description"
    ];

    if(Object.keys(body).some(k=>!allowed.includes(k))){
      return res.status(400).json({
        error:"Campo não permitido."
      });
    }

    const text=(key,max,required=false)=>{

      const value=body[key] ?? "";

      if(typeof value!=="string"){
        throw new Error("Campo inválido.");
      }

      const result=value.trim();

      if(result.length>max || (required && !result)){
        throw new Error("Confira os campos do formulário.");
      }

      return result;
    };

    let record;

    try{

      record={
        id:crypto.randomUUID(),
        at:new Date().toISOString(),
        name:text("name",100),
        email:text("email",160),
        department:text("department",80,true),
        category:text("category",60,true),
        title:text("title",160,true),
        description:text("description",8000,true)
      };

      if(!categories.includes(record.category)){
        throw new Error("Categoria inválida.");
      }

      if(record.description.length<10){
        throw new Error("Detalhe um pouco mais sua ideia.");
      }

      if(
        record.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)
      ){
        throw new Error("E-mail inválido.");
      }

    }catch(error){

      return res.status(400).json({
        error:error.message
      });
    }

    try{

      fs.mkdirSync(base,{recursive:true});

      const line=JSON.stringify(record)+"\n";

      const size=fs.existsSync(ideasFile)
        ? fs.statSync(ideasFile).size
        : 0;

      if(size+Buffer.byteLength(line)>MAX_FILE){
        return res.status(503).json({
          error:"Armazenamento de ideias requer manutenção."
        });
      }

      const fd=fs.openSync(ideasFile,"a",0o600);

      try{
        fs.writeFileSync(fd,line,"utf8");
        fs.fsyncSync(fd);
      }finally{
        fs.closeSync(fd);
      }

      return res.status(201).json({
        success:true,
        id:record.id
      });

    }catch{

      return res.status(500).json({
        error:"Não foi possível registrar a sugestão."
      });
    }
});

router.get("/ideas",requireAdmin,(req,res)=>{

  try{

    if(!fs.existsSync(ideasFile)){
      return res.json({items:[],total:0});
    }

    if(fs.statSync(ideasFile).size>MAX_FILE){
      return res.status(503).json({
        error:"Arquivo requer manutenção."
      });
    }

    const items=fs.readFileSync(ideasFile,"utf8")
      .split("\n")
      .filter(Boolean)
      .map(line=>JSON.parse(line));

    return res.json({
      total:items.length,
      items:items.slice(-100).reverse()
    });

  }catch{

    return res.status(500).json({
      error:"Não foi possível consultar as ideias."
    });
  }
});

export default router;