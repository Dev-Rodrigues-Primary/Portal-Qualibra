const env = process.env;

const config=env as typeof env & {TAXHUB_BRIDGE_KEY?:string};
const encoder=new TextEncoder();
export type Envelope = {payload:string; signature:string};

async function signingKey(usage: KeyUsage) {
  const key=config.TAXHUB_BRIDGE_KEY;
  if (!key) return null;
  return crypto.subtle.importKey("raw",encoder.encode(key),{name:"HMAC",hash:"SHA-256"},false,[usage]);
}

export async function signBridge(kind: "operation"|"receipt", body: unknown): Promise<Envelope|null> {
  const key=await signingKey("sign");
  if (!key) return null;
  const payload=JSON.stringify({kind,expires:Date.now()+10*60_000,body});
  const mac=new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(payload)));
  const signature=Array.from(mac,value=>value.toString(16).padStart(2,"0")).join("");
  return {payload,signature};
}

export async function verifyBridge(value: unknown, kind: "operation"|"receipt"): Promise<unknown> {
  const envelope=value as Partial<Envelope>|null;
  if (typeof envelope?.payload!=="string" || envelope.payload.length>10_000 ||
    typeof envelope.signature!=="string" || !/^[a-f0-9]{64}$/.test(envelope.signature)) return null;
  const key=await signingKey("verify");
  if (!key) return null;
  const bytes=new Uint8Array(envelope.signature.match(/../g)!.map(part=>Number.parseInt(part,16)));
  const valid=await crypto.subtle.verify("HMAC",key,bytes,encoder.encode(envelope.payload));
  if (!valid) return null;
  const details=JSON.parse(envelope.payload);
  return details.kind===kind && Number.isSafeInteger(details.expires) && details.expires>=Date.now()?details.body:null;
}
