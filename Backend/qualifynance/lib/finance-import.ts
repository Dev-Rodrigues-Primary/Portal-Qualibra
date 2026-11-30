import { getBinding } from "./finance-store";

export const maxSnapshotBytes = 1_800_000;
export const importTarget = (email: string) => sha256("qualifinance-import:" + email.trim().toLowerCase());

export async function sha256(value: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
}

type RecordRow = { id: string };
type FinancialRecord = RecordRow & { client?: string };

type ImportedWorkbook = {
  entries: FinancialRecord[];
  clients: RecordRow[];
  summary: { sources: Record<string, number>; clients: number };
};

export async function readWorkbookImport(email: string): Promise<ImportedWorkbook | null> {
  const target = await importTarget(email);
  const row = await getBinding().prepare(
    "SELECT payload FROM finance_import WHERE target = ?"
  ).bind(target).first<{ payload: string }>();
  return row ? JSON.parse(row.payload) : null;
}

export function overlay<T extends RecordRow>(base: T[], changes: T[]) {
  const rows = new Map(base.map(row => [row.id, row]));
  for (const row of changes) rows.set(row.id, row);
  return Array.from(rows.values());
}

export function projectWorkbook(workbook: ImportedWorkbook | null, saved: Record<string, unknown> | null) {
  if (!workbook) return saved;
  const current = saved ?? {};
  return {
    ...current,
    entries: overlay(workbook.entries, (current.entries ?? []) as FinancialRecord[]),
    clients: overlay(workbook.clients, (current.clients ?? []) as RecordRow[]),
    importSummary: workbook.summary,
  };
}
