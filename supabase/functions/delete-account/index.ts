// Deletes the account of whoever is asking, and nobody else's. Their progress, usage and reports go with it, because
// every table's user_id is "on delete cascade". This is the one place that needs the secret key, which Supabase gives
// to the function and which never leaves it. See docs/specs/accounts-and-sync.md.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const headers = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST",
};
const answer = (status: number, result: string) => Response.json({ result }, { status, headers });

const keys = Deno.env.get("SUPABASE_SECRET_KEYS");
const secret = keys ? JSON.parse(keys).default : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const admin = createClient(Deno.env.get("SUPABASE_URL")!, secret, { auth: { persistSession: false, autoRefreshToken: false } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return answer(405, "post only");
  const token = req.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token) return answer(401, "not signed in");
  // The person comes from their sign-in, checked by the server. Nothing in the request body is read.
  const { data, error } = await admin.auth.getUser(token);
  if (error?.code === "user_not_found") return answer(200, "deleted");   // asked again after a lost reply
  if (error || !data.user) return answer(error?.status && error.status < 500 ? 401 : 503, "could not check who is asking");
  const { error: failed } = await admin.auth.admin.deleteUser(data.user.id);
  if (failed && failed.code !== "user_not_found") {
    console.error("delete failed:", failed.code, failed.message);
    return answer(500, "could not delete");
  }
  return answer(200, "deleted");
});
