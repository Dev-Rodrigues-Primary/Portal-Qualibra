import { binding } from './postgres';
const env = process.env;
import { getChatGPTUser } from "../app/chatgpt-auth";

export const json = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: { "Cache-Control": "no-store" } });

export async function getOwner() {
  return (await getChatGPTUser())?.userId ?? null;
}

export function getBinding() {
  return binding;
}

export const getProviderMode = () => {
  const config = env as typeof env & { ASAAS_API_KEY?: string; ASAAS_MODE?: string };
  if (!config.ASAAS_API_KEY) return null;
  if (config.ASAAS_MODE === "production") return "production";
  if (config.ASAAS_MODE === "sandbox") return "sandbox";
  return null;
};

export async function readState(owner: string) {
  const row = await getBinding().prepare(
    "SELECT revision, snapshot FROM finance_state WHERE owner = ?"
  ).bind(owner).first<{ revision: number; snapshot: string }>();
  return row ? { revision: row.revision, state: JSON.parse(row.snapshot) } : { revision: 0, state: null };
}

export async function readBoletos(owner: string) {
  const result = await getBinding().prepare(
    "SELECT entry, mode, status, url, line, payment_status, detail, title_number FROM boleto_requests WHERE owner = ?"
  ).bind(owner).all();
  return result.results;
}

export function isCrossSite(request: Request) {
  return request.headers.get("sec-fetch-site") === "cross-site";
}
