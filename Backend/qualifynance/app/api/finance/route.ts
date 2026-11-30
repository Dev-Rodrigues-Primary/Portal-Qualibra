import { getBinding, getOwner, getProviderMode, isCrossSite, json, readBoletos, readState } from "../../../lib/finance-store";
import { getChatGPTUser } from "../../chatgpt-auth";
import { maxSnapshotBytes, overlay, projectWorkbook, readWorkbookImport } from "../../../lib/finance-import";
import { taxHubProjection } from "../../../lib/taxhub-charges";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return json({ error: "Entre com sua conta do Portal para acessar os registros." }, 401);
  try {
    const [data, boletos, workbook] = await Promise.all([
      readState(user.userId), readBoletos(user.userId), readWorkbookImport(user.email),
    ]);
    const state = await taxHubProjection(user.email,projectWorkbook(workbook,data.state));
    return json({ ...data, state, boletos, provider: getProviderMode() });
  } catch {
    return json({ error: "Armazenamento indisponível. Tente novamente." }, 503);
  }
}

const collections = ["entries", "clients", "contracts", "tasks", "quotes"];
const validId = (value: unknown) => typeof value === "string" && /^[\w-]{1,80}$/.test(value);
const validAmount = (value: unknown) => Number.isSafeInteger(value) && Number(value) > 0 && Number(value) <= 100_000_000_000;
const validDate = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

const updateSnapshot = `
  UPDATE finance_state SET revision = revision + 1, snapshot = ?1::text
  WHERE owner = ?2 AND revision = ?3 AND NOT EXISTS (
    SELECT 1 FROM boleto_requests AS b
    JOIN json_each(finance_state.snapshot, '$.entries') AS old ON json_extract(old.value,'$.id') = b.entry
    LEFT JOIN json_each(?1, '$.entries') AS draft ON json_extract(draft.value,'$.id') = b.entry
    WHERE b.owner = ?2 AND b.mode IN ('production','external') AND (
      draft.value IS NULL OR json_extract(old.value,'$.client') IS NOT json_extract(draft.value,'$.client')
      OR json_extract(old.value,'$.due') IS NOT json_extract(draft.value,'$.due')
      OR json_extract(old.value,'$.amount') IS NOT json_extract(draft.value,'$.amount')
      OR json_extract(old.value,'$.type') IS NOT json_extract(draft.value,'$.type')
      OR json_extract(old.value,'$.method') IS NOT json_extract(draft.value,'$.method')
      OR (b.status != 'issued' AND json_extract(old.value,'$.paid') IS NOT json_extract(draft.value,'$.paid'))
    )
  )`;

export async function PUT(request: Request) {
  if (isCrossSite(request)) return json({ error: "Origem inválida." }, 403);
  const owner = await getOwner();
  if (!owner) return json({ error: "Sessão indisponível. Entre novamente." }, 401);
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > maxSnapshotBytes) return json({ error: "O limite de armazenamento da carteira foi atingido." }, 413);
    const { revision, state, partial } = JSON.parse(raw);
    if (!Number.isSafeInteger(revision) || revision < 0 || !state || !state.settings ||
      !collections.every((table) => Array.isArray(state[table]) && state[table].every((item: { id: unknown } | null) => item && validId(item.id))
        && new Set(state[table].map((item: { id: string }) => item.id)).size === state[table].length) ||
      !state.entries.every((entry: { amount: unknown; actualAmount?: unknown; due: unknown; paid?: unknown; type: string; id: string }) =>
        validAmount(entry.amount) && (entry.actualAmount == null || validAmount(entry.actualAmount)) &&
        (validDate(entry.due) || (entry.due === null && /^imp-[rp]-/.test(entry.id))) &&
        (!entry.paid || validDate(entry.paid)) && ["in", "out"].includes(entry.type))) {
      return json({ error: "Há campos inválidos na carteira." }, 400);
    }
    const db = getBinding();
    let next = state;
    if (partial === true) {
      const existing = await readState(owner);
      if (existing.revision !== revision) return json({ error: "A carteira foi atualizada. Recarregue a página." }, 409);
      next = { ...state, entries: overlay(existing.state?.entries ?? [], state.entries), clients: overlay(existing.state?.clients ?? [], state.clients) };
    }
    const snapshot = JSON.stringify(next);
    if (new TextEncoder().encode(snapshot).byteLength > maxSnapshotBytes) return json({ error: "O limite de armazenamento da carteira foi atingido." }, 413);
    const result = revision === 0
      ? await db.prepare("INSERT OR IGNORE INTO finance_state (owner, revision, snapshot) VALUES (?, 1, ?)").bind(owner, snapshot).run()
      : await db.prepare(updateSnapshot).bind(snapshot, owner, revision).run();
    if (!result.meta.changes) return json({ error: "A carteira foi atualizada em outra operação ou existe um boleto vinculado. Recarregue a página." }, 409);
    return json({ revision: revision + 1 });
  } catch {
    return json({ error: "Não foi possível salvar a carteira." }, 503);
  }
}
