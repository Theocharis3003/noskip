// NOSKIP · Edge Function "notify"
// Schickt Push-Nachrichten an Freunde (Check-in/Skip) und bei Kommentaren.
// Wird von der App im Namen des eingeloggten Nutzers aufgerufen.
// Secrets in Supabase: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, PUSH_KEY
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.119.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const apikey = req.headers.get("apikey") ?? "";
    const token = auth.replace(/^Bearer\s+/i, "");
    if (!token || !apikey) return json({ error: "unauthorized" }, 401);

    // Client im Namen des Nutzers: alle Regeln (RLS) gelten weiter
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, apikey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: u, error: ue } = await sb.auth.getUser(token);
    if (ue || !u?.user) return json({ error: "unauthorized" }, 401);

    const { type, ref } = await req.json();
    if (!["log", "comment"].includes(type) || typeof ref !== "string" || ref.length > 64) return json({ error: "bad request" }, 400);

    const key = Deno.env.get("PUSH_KEY");
    const { data: targets, error } = await sb.rpc("push_targets", { p_type: type, p_ref: ref, p_key: key });
    if (error) return json({ error: error.message }, 400);
    if (!targets?.length) return json({ sent: 0 });

    webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!, Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);
    let sent = 0;
    const gone: string[] = [];
    await Promise.all(targets.map(async (t: { endpoint: string; p256dh: string; auth: string; title: string; body: string; url: string }) => {
      try {
        await webpush.sendNotification(
          { endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } },
          JSON.stringify({ title: t.title, body: t.body, url: t.url, tag: `${type}-${ref}` }),
          { TTL: 60 * 60 * 6 },
        );
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) gone.push(t.endpoint);
      }
    }));
    if (gone.length) await sb.rpc("push_gone", { p_endpoints: gone, p_key: key });
    return json({ sent, gone: gone.length });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
