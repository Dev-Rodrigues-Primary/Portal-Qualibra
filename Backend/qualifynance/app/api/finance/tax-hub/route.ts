import { getBinding, json } from "../../../../lib/finance-store";

import {
  isTaxHubRequest,
  recordTaxHubEvent,
  taxHubEvent
} from "../../../../lib/taxhub-charges";

export async function GET(request:Request) {
  if (!await isTaxHubRequest(request)) {
    return json({error:"Página indisponível."},404);
  }

  try {
    await getBinding().prepare(
      "SELECT id FROM taxhub_charges LIMIT 1"
    ).first();

    return json({ready:true});
  } catch {
    return json({error:"Fila indisponível."},503);
  }
}

export async function POST(request:Request) {
  if (!await isTaxHubRequest(request)) {
    return json({error:"Página indisponível."},404);
  }

  const raw = await request.text();

  if (raw.length>12000) {
    return json({error:"Dados excedem o limite."},413);
  }

  try {
    const parsed = taxHubEvent.safeParse(JSON.parse(raw));

    if (!parsed.success) {
      return json({error:"Confira os dados tributários."},422);
    }

    const result = await recordTaxHubEvent(parsed.data);

    if (result.conflict) {
      return json({
        code:"duplicate",
        error:"PER/DCOMP já vinculado."
      },409);
    }

    return json({
      entryId:result.entryId,
      review:result.review || "",
      active:result.active===1
    });

  } catch {
    return json({error:"Falha na integração tributária."},503);
  }
}