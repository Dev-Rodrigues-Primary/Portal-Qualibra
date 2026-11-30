import {
  getBinding, isCrossSite, json
} from "../../../../lib/finance-store";

import {
  maxSnapshotBytes, sha256, importTarget
} from "../../../../lib/finance-import";

import { getChatGPTUser } from "../../../chatgpt-auth";

async function receipt(target: string) {
  const row = await getBinding().prepare(
    "SELECT fingerprint, imported_at, json_extract(payload,'$.summary') AS summary FROM finance_import WHERE target = ?"
  ).bind(target).first();

  return row
    ? json({...row,summary:JSON.parse(row.summary)})
    : json({error:"Importação pendente."},404);
}

async function authorized(request: Request) {
  if (isCrossSite(request)) return null;
  const user = await getChatGPTUser();
  return user ? importTarget(user.email) : null;
}

export async function GET(request: Request) {
  const target = await authorized(request);
  if (!target) return json({error:"Sessão indisponível."},401);
  return receipt(target);
}

export async function POST(request: Request) {
  const target = await authorized(request);
  if (!target) return json({error:"Sessão indisponível."},401);

  const bytes = await request.arrayBuffer();

  if (bytes.byteLength > maxSnapshotBytes) {
    return json({error:"Importação excede o limite."},413);
  }

  const raw = new TextDecoder().decode(bytes);

  try {
    const data = JSON.parse(raw);

    const sourceCount = Object.values(
      data.summary?.sources ?? {}
    ).reduce<number>(
      (total,n)=>total+(Number.isInteger(n)?Number(n):0),0
    );

    const validId = (id:any) =>
      typeof id==="string" && /^[\w-]{1,80}$/.test(id);

    if (
      !Array.isArray(data.entries) ||
      !Array.isArray(data.clients) ||
      data.entries.length !== sourceCount ||
      data.clients.length !== data.summary?.clients ||
      !data.clients.every((r:any)=>
        r && validId(r.id) && typeof r.name==="string"
      ) ||
      !data.entries.every((r:any)=>
        r && validId(r.id) &&
        Number.isSafeInteger(r.amount) &&
        r.amount>0 &&
        r.amount<=100000000000 &&
        ["in","out"].includes(r.type)
      ) ||
      new Set(data.clients.map((r:any)=>r.id)).size !== data.clients.length ||
      new Set(data.entries.map((r:any)=>r.id)).size !== data.entries.length
    ) {
      return json({error:"Lote inconsistente."},400);
    }

    const fingerprint = await sha256(raw);
    const db = getBinding();

    await db.prepare(
      "INSERT OR IGNORE INTO finance_import (target,fingerprint,payload,imported_at) VALUES (?,?,?,?)"
    ).bind(
      target,fingerprint,raw,new Date().toISOString()
    ).run();

    const saved = await db.prepare(
      "SELECT fingerprint FROM finance_import WHERE target = ?"
    ).bind(target).first();

    if (saved?.fingerprint !== fingerprint) {
      return json({error:"Já existe outro lote registrado."},409);
    }

    return receipt(target);

  } catch {
    return json({error:"Não foi possível importar."},503);
  }
}