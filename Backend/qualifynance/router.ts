import express from "express";

import {
  createHash,
  randomBytes,
  timingSafeEqual
} from "node:crypto";

import {
  pool,
  initFinance,
  withFinanceLock
} from "./lib/postgres";

import {requestUser} from "./app/chatgpt-auth";

import * as finance from "./app/api/finance/route";
import * as boleto from "./app/api/finance/boletos/route";
import * as invoice from "./app/api/finance/boletos/fatura/route";
import * as tax from "./app/api/finance/tax-hub/route";
import * as imports from "./app/api/finance/import/route";

export {initFinance};

export const financeRouter=express.Router();

const sha=(s:string)=>
  createHash("sha256").update(s).digest("hex");

const token=(req:any)=>
  req.headers.cookie?.match(
    /(?:^|;\s*)qf_session=([a-f0-9]{64})(?:;|$)/
  )?.[1];

const cookieOptions={
  httpOnly:true,
  sameSite:"strict" as const,
  secure:process.env.QF_SECURE_COOKIE==="true",
  path:"/api/finance",
  maxAge:12*60*60*1000
};

const admin=()=>({
  userId:"qualibra-finance-admin",
  email:process.env.QF_ADMIN_EMAIL || "",
  displayName:"Financeiro Qualibra",
  fullName:null
});

async function user(req:any) {
  const t=token(req);
  if(!t) return null;

  const {rowCount}=await pool.query(
    "SELECT 1 FROM qf_sessions WHERE token_hash=$1 AND expires_at>now()",
    [sha(t)]
  );

  return rowCount ? admin() : null;
}

const asyncRoute=(fn:any)=>
  (req:any,res:any,next:any)=>
    Promise.resolve(fn(req,res,next)).catch(next);

financeRouter.use((req,res,next)=>{
  res.set("Cache-Control","no-store");

  if(!["GET","HEAD","OPTIONS"].includes(req.method)) {
    const origin=req.headers.origin;

    if(
      req.headers["sec-fetch-site"]==="cross-site" ||
      (origin && origin!==process.env.QF_PUBLIC_ORIGIN)
    ) {
      return res.status(403).json({
        error:"Origem inválida."
      });
    }
  }

  next();
});

financeRouter.use(
  express.raw({
    type:()=>true,
    limit:"2mb"
  })
);

const attempts=new Map<
  string,
  {count:number;until:number}
>();

financeRouter.post(
  "/auth/login",
  asyncRoute(async(req:any,res:any)=>{
    const key=req.ip || "local";
    const now=Date.now();

    for(const [k,v] of attempts) {
      if(v.until<=now) attempts.delete(k);
    }

    const limit=attempts.get(key) || {
      count:0,
      until:now+15*60*1000
    };

    if(limit.count>=10) {
      return res.status(429).json({
        error:"Muitas tentativas. Tente mais tarde."
      });
    }

    let data:any;

    try {
      data=JSON.parse(req.body?.toString() || "{}");
    } catch {
      return res.status(400).json({
        error:"Dados inválidos."
      });
    }

    const expected=
      process.env.QF_ADMIN_PASSWORD_HASH || "";

    const valid=
      typeof data.password==="string" &&
      data.password.length<=256 &&
      /^[a-f0-9]{64}$/.test(expected) &&
      timingSafeEqual(
        Buffer.from(sha(data.password),"hex"),
        Buffer.from(expected,"hex")
      );

    if(
      !valid ||
      typeof data.email!=="string" ||
      data.email.trim().toLowerCase()!==admin().email.toLowerCase()
    ) {
      limit.count++;
      attempts.set(key,limit);

      return res.status(401).json({
        error:"Credenciais inválidas."
      });
    }

    attempts.delete(key);

    const t=randomBytes(32).toString("hex");

    await pool.query(
      "DELETE FROM qf_sessions WHERE expires_at<=now()"
    );

    await pool.query(
      "INSERT INTO qf_sessions(token_hash,expires_at) VALUES($1,now()+interval '12 hours')",
      [sha(t)]
    );

    res.cookie(
      "qf_session",t,cookieOptions
    ).json({user:admin()});
  })
);

financeRouter.get(
  "/auth/session",
  asyncRoute(async(req:any,res:any)=>{
    const u=await user(req);

    return u
      ? res.json({user:u})
      : res.status(401).json({
          error:"Sessão indisponível."
        });
  })
);

financeRouter.post(
  "/auth/logout",
  asyncRoute(async(req:any,res:any)=>{
    const t=token(req);

    if(t) {
      await pool.query(
        "DELETE FROM qf_sessions WHERE token_hash=$1",
        [sha(t)]
      );
    }

    const {maxAge,...opts}=cookieOptions;

    res.clearCookie(
      "qf_session",opts
    ).json({ok:true});
  })
);

financeRouter.get(
  "/health",
  asyncRoute(async(_req:any,res:any)=>{
    await pool.query("SELECT 1");
    res.json({status:"ok"});
  })
);

const forward=(handler:any,external=false)=>
  asyncRoute(async(req:any,res:any)=>{
    const u=await user(req);

    if(!u && !external) {
      return res.status(401).json({
        error:"Sessão indisponível."
      });
    }

    const headers=new Headers();

    for(const [k,v] of Object.entries(req.headers)) {
      if(typeof v==="string") headers.set(k,v);
    }

    const url=new URL(
      req.originalUrl,
      process.env.QF_PUBLIC_ORIGIN ||
      "http://localhost:8080"
    );

    const body=["GET","HEAD"].includes(req.method)
      ? undefined
      : Buffer.isBuffer(req.body)
        ? new Uint8Array(req.body)
        : undefined;

    const request=new Request(url,{
      method:req.method,
      headers,
      body
    });

    const response=await withFinanceLock(
      ()=>requestUser.run(u,()=>handler(request))
    );

    res.status(response.status);

    response.headers.forEach(
      (value,key)=>res.set(key,value)
    );

    res.send(
      Buffer.from(await response.arrayBuffer())
    );
  });

financeRouter.get("/",forward(finance.GET));
financeRouter.put("/",forward(finance.PUT));

financeRouter.post(
  "/boletos",forward(boleto.POST)
);

financeRouter.get(
  "/boletos/fatura",forward(invoice.GET)
);

financeRouter.post(
  "/boletos/fatura",forward(invoice.POST)
);

financeRouter.get(
  "/tax-hub",forward(tax.GET,true)
);

financeRouter.post(
  "/tax-hub",forward(tax.POST,true)
);

financeRouter.get(
  "/import",forward(imports.GET)
);

financeRouter.post(
  "/import",forward(imports.POST)
);

financeRouter.use((_req,res)=>{
  res.status(404).json({
    error:"Rota financeira não encontrada."
  });
});

financeRouter.use(
  (err:any,_req:any,res:any,_next:any)=>{
    console.error(
      "[QualiFynance]",
      err?.code || err?.name || "erro"
    );

    res.status(
      err?.status===413 ? 413 : 503
    ).json({
      error:"Serviço financeiro indisponível."
    });
  }
);