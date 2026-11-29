// NOSKIP · Edge Function "notify" (ohne Zusatz-Bibliotheken)
// Schickt Push-Nachrichten an Freunde (Check-in/Skip) und bei Kommentaren.
// Secrets in Supabase: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, PUSH_KEY
// Web Push ohne Zusatz-Bibliotheken: VAPID (RFC 8292) + aes128gcm (RFC 8291), nur Web Crypto
const enc = new TextEncoder();
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s: string) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); s += "=".repeat((4 - s.length % 4) % 4); return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function hmac(key: Uint8Array, data: Uint8Array) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}

async function vapidHeader(endpoint: string, subject: string, publicKey: string, privateKey: string) {
  const pub = unb64u(publicKey);
  const jwk = { kty: "EC", crv: "P-256", d: privateKey, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true };
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(`${head}.${body}`)));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${publicKey}`;
}

async function encrypt(p256dh: string, authSecret: string, payload: string) {
  const uaPub = unb64u(p256dh), auth = unb64u(authSecret);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, eph.privateKey, 256));
  const prkKey = await hmac(auth, shared);
  const ikm = await hmac(prkKey, cat(enc.encode("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const aes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, cat(enc.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

async function sendPush(sub: { endpoint: string; p256dh: string; auth: string }, payload: string, vapid: { subject: string; publicKey: string; privateKey: string }, ttl = 21600) {
  const body = await encrypt(sub.p256dh, sub.auth, payload);
  const res = await fetch(sub.endpoint, {
    method: "POST",
    headers: {
      "Authorization": await vapidHeader(sub.endpoint, vapid.subject, vapid.publicKey, vapid.privateKey),
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      "TTL": String(ttl),
      "Urgency": "normal",
    },
    body,
  });
  return { status: res.status, text: res.ok ? "" : (await res.text()).slice(0, 200) };
}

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
    const URL_ = Deno.env.get("SUPABASE_URL")!;
    const apikey = req.headers.get("apikey") ?? "";
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!token || !apikey) return json({ error: "unauthorized" }, 401);
    const h = { apikey, Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

    // Login prüfen
    const ur = await fetch(`${URL_}/auth/v1/user`, { headers: h });
    if (!ur.ok) return json({ error: "unauthorized" }, 401);

    const { type, ref } = await req.json();
    if (typeof type !== "string" || !/^[a-z_]{2,16}$/.test(type) || typeof ref !== "string" || ref.length > 80) return json({ error: "bad request" }, 400);

    const key = Deno.env.get("PUSH_KEY");
    const vapid = { subject: Deno.env.get("VAPID_SUBJECT") ?? "", publicKey: Deno.env.get("VAPID_PUBLIC_KEY") ?? "", privateKey: Deno.env.get("VAPID_PRIVATE_KEY") ?? "" };
    if (!key || !vapid.subject || !vapid.publicKey || !vapid.privateKey) { console.error("Secrets fehlen"); return json({ error: "Secrets fehlen" }, 500); }

    // Empfänger holen (im Namen des Nutzers, Regeln gelten)
    const tr = await fetch(`${URL_}/rest/v1/rpc/push_targets`, { method: "POST", headers: h, body: JSON.stringify({ p_type: type, p_ref: ref, p_key: key }) });
    if (!tr.ok) { const t = await tr.text(); console.error("push_targets", tr.status, t); return json({ error: t }, 400); }
    const targets: { endpoint: string; p256dh: string; auth: string; title: string; body: string; url: string }[] = await tr.json();
    if (!targets.length) return json({ sent: 0 });

    let sent = 0;
    const gone: string[] = [], failed: string[] = [];
    await Promise.all(targets.map(async (t) => {
      try {
        const r = await sendPush(t, JSON.stringify({ title: t.title, body: t.body, url: t.url, tag: `${type}-${ref}` }), vapid);
        if (r.status >= 200 && r.status < 300) sent++;
        else if (r.status === 404 || r.status === 410) gone.push(t.endpoint);
        else { failed.push(`${r.status} ${r.text}`); console.error("push", new URL(t.endpoint).host, r.status, r.text); }
      } catch (e) { failed.push(String(e)); console.error("push error", String(e)); }
    }));
    if (gone.length) await fetch(`${URL_}/rest/v1/rpc/push_gone`, { method: "POST", headers: h, body: JSON.stringify({ p_endpoints: gone, p_key: key }) });
    return json({ sent, gone: gone.length, failed });
  } catch (e) {
    console.error("notify", String(e));
    return json({ error: String(e) }, 500);
  }
});
