// Sends the daily reminders that are due. The database calls this, with a key only the two of them know.
// Anyone else gets the public half of the signing key, which a phone needs before it can turn its reminder on.
// The message has no contents: the words are in the app's service worker, so there is nothing for Google or Apple to read.
// Deployed with the sign-in check (verify_jwt) off, as the database has no sign-in. See docs/specs/minutes-and-reminder.md.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const headers = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST",
};
const KEEP_SECONDS = 2 * 60 * 60;   // a phone that is offline for longer never gets it
const CONTACT = "mailto:privacy@tomrook.co.uk";
const EC = { name: "ECDSA", namedCurve: "P-256" };

const keys = Deno.env.get("SUPABASE_SECRET_KEYS");
const secret = keys ? JSON.parse(keys).default : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const admin = createClient(Deno.env.get("SUPABASE_URL")!, secret, { auth: { persistSession: false, autoRefreshToken: false } });

const b64 = (x: Uint8Array | string) =>
  btoa(String.fromCharCode(...(typeof x === "string" ? new TextEncoder().encode(x) : x))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function signingKey(): Promise<JsonWebKey> {
  const read = async (args = {}) => {
    const { data, error } = await admin.rpc("push_signing_key", args);
    if (error) throw new Error(`signing key: ${error.message}`);
    return data as string | null;
  };
  let kept = await read();
  if (!kept) {
    const pair = await crypto.subtle.generateKey(EC, true, ["sign", "verify"]) as CryptoKeyPair;
    kept = await read({ new_key: JSON.stringify(await crypto.subtle.exportKey("jwk", pair.privateKey)) });
  }
  return JSON.parse(kept!);
}
const publicHalf = (k: JsonWebKey) => b64(new Uint8Array([4, ...unb64(k.x!), ...unb64(k.y!)]));

// Proves to a push service that the message is ours (RFC 8292). One per service.
async function signature(key: CryptoKey, origin: string) {
  const claims = { aud: origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: CONTACT };
  const text = `${b64(JSON.stringify({ typ: "JWT", alg: "ES256" }))}.${b64(JSON.stringify(claims))}`;
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(text));
  return `${text}.${b64(new Uint8Array(sig))}`;
}

async function send(endpoint: string, auth: string): Promise<"sent" | "gone" | "failed"> {
  for (let go = 0; go < 3; go++) {
    if (go) await new Promise((r) => setTimeout(r, 1000 * go));
    try {
      const res = await fetch(endpoint, { method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
        headers: { authorization: auth, ttl: String(KEEP_SECONDS), urgency: "high", topic: "reminder", "content-length": "0" } });
      const why = res.ok ? "" : (await res.text()).slice(0, 200);
      if (res.ok) return "sent";
      if (res.status === 404 || res.status === 410) return "gone";
      console.error("push refused:", new URL(endpoint).host, res.status, why);
      if (res.status < 500 && res.status !== 429) return "failed";
    } catch (e) {
      console.error("push failed:", new URL(endpoint).host, (e as Error).name);
    }
  }
  return "failed";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return Response.json({ result: "post only" }, { status: 405, headers });
  try {
    const jwk = await signingKey(), key = publicHalf(jwk);
    const call = req.headers.get("x-reminder-key");
    if (!call) return Response.json({ key }, { headers });

    const { data, error } = await admin.rpc("claim_reminders", { key: call });
    if (error) return Response.json({ result: "refused" }, { status: error.code === "42501" ? 403 : 500, headers });
    const due = (data as { endpoint: string }[]).map((r) => r.endpoint);
    const signer = await crypto.subtle.importKey("jwk", jwk, EC, false, ["sign"]);
    const auth = new Map<string, string>();
    for (const o of new Set(due.map((e) => new URL(e).origin))) auth.set(o, `vapid t=${await signature(signer, o)}, k=${key}`);

    const count = { sent: 0, gone: 0, failed: 0 }, gone: string[] = [], queue = [...due];
    await Promise.all(Array.from({ length: 20 }, async () => {
      for (let e = queue.pop(); e; e = queue.pop()) {
        const r = await send(e, auth.get(new URL(e).origin)!);
        count[r]++;
        if (r === "gone") gone.push(e);
      }
    }));
    // The phone has turned notifications off or the app is gone.
    for (const e of gone) await admin.from("reminders").delete().eq("endpoint", e);
    return Response.json(count, { headers });
  } catch (e) {
    console.error((e as Error).message);
    return Response.json({ result: "failed" }, { status: 500, headers });
  }
});
