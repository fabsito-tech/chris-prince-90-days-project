const ORIGIN = 'https://fabsito-tech.github.io';
const TZ = 'America/Argentina/Buenos_Aires';
const enc = new TextEncoder();
const DAY_MS = 86400000;
const REMINDERS = ['training', 'recovery', 'rest', 'review'];
const TYPES = new Set(['strength', 'recovery', 'recreation', 'rest']);
const PUSH_HOSTS = new Set(['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'push.services.mozilla.com', 'web.push.apple.com']);
const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers}});
function cors(origin) { return origin === ORIGIN ? {'access-control-allow-origin': ORIGIN, 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '600', 'vary': 'Origin'} : {'vary': 'Origin'}; }
function validDeviceId(s) { return typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s); }
function validSecret(s) { return typeof s === 'string' && /^[a-f0-9]{64}$/i.test(s); }
function validTime(s) { return typeof s === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s); }
function dayNumber(s) { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; const n = Date.parse(`${s}T00:00:00Z`); return Number.isFinite(n) && new Date(n).toISOString().slice(0, 10) === s ? n : null; }
function safeEndpoint(value) { try { if (typeof value !== 'string' || value.length > 2048) return null; const u = new URL(value); if (u.protocol !== 'https:' || !PUSH_HOSTS.has(u.hostname.toLowerCase()) || u.username || u.password || u.port || u.hash) return null; return u; } catch { return null; } }
function validB64(s, bytes) { if (typeof s !== 'string' || !/^[A-Za-z0-9_-]+$/.test(s)) return false; try { return unb64u(s).length === bytes; } catch { return false; } }
async function validSubscription(s) { if (!s || typeof s !== 'object' || !safeEndpoint(s.endpoint) || !s.keys || !validB64(s.keys.p256dh, 65) || !validB64(s.keys.auth, 16)) return false; try { const point = unb64u(s.keys.p256dh); if (point[0] !== 4) return false; await crypto.subtle.importKey('raw', point, {name: 'ECDH', namedCurve: 'P-256'}, false, []); return true; } catch { return false; } }
function validSettings(s) {
  if (!s || typeof s !== 'object' || !dayNumber(s.startDate) || !Array.isArray(s.schedule) || s.schedule.length !== 7 || !s.reminders || !s.reminderTimes) return false;
  if (!s.schedule.every(x => x && TYPES.has(x.type))) return false;
  if (!REMINDERS.every(k => typeof s.reminders[k] === 'boolean' && validTime(s.reminderTimes[k]))) return false;
  return true;
}
async function digest(s) { return b64u(await crypto.subtle.digest('SHA-256', enc.encode(s))); }
function equalText(a, b) { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i); return diff === 0; }
async function readJson(request, max = 12000) {
  const cl = Number(request.headers.get('content-length') || 0);
  if (cl > max) throw new Error('bad request');
  const text = await request.text();
  if (new TextEncoder().encode(text).length > max) throw new Error('bad request');
  return JSON.parse(text);
}
async function signingKey(env) {
  if (!env.VAPID_PRIVATE_JWK || !env.VAPID_PUBLIC_KEY) throw new Error('push unavailable');
  let jwk;
  try { jwk = JSON.parse(env.VAPID_PRIVATE_JWK); } catch { throw new Error('push unavailable'); }
  if (jwk.kty !== 'EC' || jwk.crv !== 'P-256' || !jwk.d || !jwk.x || !jwk.y) throw new Error('push unavailable');
  const privateKey = await crypto.subtle.importKey('jwk', jwk, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const publicKey = unb64u(env.VAPID_PUBLIC_KEY);
  if (publicKey.length !== 65 || publicKey[0] !== 4) throw new Error('push unavailable');
  return {privateKey, publicKey};
}
async function signVapid(endpoint, keys) {
  const aud = endpoint.origin;
  const head = b64u(enc.encode(JSON.stringify({typ: 'JWT', alg: 'ES256'})));
  const claims = b64u(enc.encode(JSON.stringify({aud, exp: Math.floor(Date.now() / 1000) + 3600, sub: 'mailto:fabsito682@gmail.com'})));
  const input = `${head}.${claims}`;
  const sig = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, keys.privateKey, enc.encode(input));
  return `${input}.${b64u(sig)}`;
}
async function hmac(key, data) { const k = await crypto.subtle.importKey('raw', key, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }
async function hkdfExpand(prk, info, len) { let out = new Uint8Array(), prev = new Uint8Array(), i = 1; while (out.length < len) { const block = new Uint8Array(prev.length + info.length + 1); block.set(prev); block.set(info, prev.length); block[block.length - 1] = i++; prev = await hmac(prk, block); const joined = new Uint8Array(out.length + prev.length); joined.set(out); joined.set(prev, out.length); out = joined; } return out.slice(0, len); }
async function encryptPayload(subscription, body) {
  const clientKey = unb64u(subscription.keys.p256dh), auth = unb64u(subscription.keys.auth);
  const clientPub = await crypto.subtle.importKey('raw', clientKey, {name: 'ECDH', namedCurve: 'P-256'}, false, []);
  const ephemeral = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']);
  const serverPub = new Uint8Array(await crypto.subtle.exportKey('raw', ephemeral.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: clientPub}, ephemeral.privateKey, 256));
  const prkKey = await hmac(auth, shared);
  const label = enc.encode('WebPush: info\0');
  const info = new Uint8Array(label.length + clientKey.length + serverPub.length); info.set(label); info.set(clientKey, label.length); info.set(serverPub, label.length + clientKey.length);
  const ikm = await hkdfExpand(prkKey, info, 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = await hkdfExpand(prk, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdfExpand(prk, enc.encode('Content-Encoding: nonce\0'), 12);
  const msg = enc.encode(JSON.stringify(body));
  const plain = new Uint8Array(msg.length + 1); plain.set(msg); plain[msg.length] = 2;
  const aes = await crypto.subtle.importKey('raw', cek, {name: 'AES-GCM'}, false, ['encrypt']);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, aes, plain));
  const header = new Uint8Array(21 + serverPub.length); header.set(salt); new DataView(header.buffer).setUint32(16, 4096); header[20] = serverPub.length; header.set(serverPub, 21);
  const result = new Uint8Array(header.length + cipher.length); result.set(header); result.set(cipher, header.length); return result;
}
async function sendOne(rec, body, keys) {
  const endpoint = safeEndpoint(rec.subscription.endpoint);
  if (!endpoint) return 400;
  const jwt = await signVapid(endpoint, keys), payload = await encryptPayload(rec.subscription, body);
  const res = await fetch(endpoint.href, {method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(8000), headers: {'Authorization': `vapid t=${jwt}, k=${b64u(keys.publicKey)}`, 'TTL': '60', 'Urgency': 'normal', 'Content-Type': 'application/octet-stream', 'Content-Encoding': 'aes128gcm'}, body: payload});
  return res.status;
}
function localParts(date) { return Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23'}).formatToParts(date).map(p => [p.type, p.value])); }
function reminderFor(settings, parts) {
  const localDay = `${parts.year}-${parts.month}-${parts.day}`;
  const today = dayNumber(localDay), start = dayNumber(settings.startDate);
  const projectDay = Math.floor((today - start) / DAY_MS) + 1;
  if (projectDay < 1 || projectDay > 90) return null;
  const idx = {Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6}[parts.weekday];
  const type = settings.schedule[idx]?.type, hm = `${parts.hour}:${parts.minute}`;
  if ((type === 'strength' || type === 'recreation') && settings.reminders.training && settings.reminderTimes.training === hm) return ['training', 'Tu sesión te espera. Elegí un ritmo cómodo y cuidá tu técnica.'];
  if (type === 'recovery' && settings.reminders.recovery && settings.reminderTimes.recovery === hm) return ['recovery', 'Un poco de movilidad suave, solo si te hace bien.'];
  if (type === 'rest' && settings.reminders.rest && settings.reminderTimes.rest === hm) return ['rest', 'Hoy toca descanso. Recuperar también es avanzar.'];
  if (idx === 6 && settings.reminders.review && settings.reminderTimes.review === hm) return ['review', 'Mirá tus registros de la semana y celebrá cada paso.'];
  return null;
}
async function sendDevice(env, key, rec, parts, keys) {
  if (!rec?.subscription || !await validSubscription(rec.subscription) || !validSettings(rec.settings)) return;
  const item = reminderFor(rec.settings, parts); if (!item) return;
  const day = `${parts.year}-${parts.month}-${parts.day}`, [kind, body] = item;
  const version = rec.subscriptionVersion || 'legacy';
  const marker = `sent:${key.slice(7)}:${version}:${day}:${kind}:${parts.hour}${parts.minute}`;
  if (await env.PUSH_KV.get(marker)) return;
  // KV has no atomic compare-and-set: claim before sending to make retries best-effort and reduce duplicates.
  await env.PUSH_KV.put(marker, 'claimed', {expirationTtl: 172800});
  try {
    const status = await sendOne(rec, {title: kind === 'training' ? 'Hora de moverte' : 'Un momento para vos', body}, keys);
    if (status === 404 || status === 410) await env.PUSH_KV.delete(key);
    else if (status >= 200 && status < 300) await env.PUSH_KV.put(marker, 'accepted', {expirationTtl: 172800});
  } catch { /* Avoid logging endpoints, IDs, or message contents. Best-effort delivery; no retry guarantee. */ }
}
async function scheduledRun(env, scheduledTime) {
  const now = Number.isFinite(Number(scheduledTime)) ? new Date(Number(scheduledTime)) : new Date(), parts = localParts(now);
  const keys = await signingKey(env);
  let cursor;
  do {
    const page = await env.PUSH_KV.list({prefix: 'device:', limit: 1000, ...(cursor ? {cursor} : {})});
    for (const item of page.keys) {
      const rec = await env.PUSH_KV.get(item.name, 'json');
      await sendDevice(env, item.name, rec, parts, keys);
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
}
async function handler(request, env) {
  const origin = request.headers.get('Origin') || '', headers = cors(origin), url = new URL(request.url);
  if (request.method === 'GET' && url.pathname === '/health') return json({ok: true}, 200, headers);
  if (origin !== ORIGIN) return json({error: 'origin not allowed'}, 403, headers);
  if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers});
  if (request.method === 'GET' && url.pathname === '/vapidPublicKey') {
    if (!env.VAPID_PUBLIC_KEY) return json({error: 'push unavailable'}, 503, headers);
    return json({publicKey: env.VAPID_PUBLIC_KEY}, 200, headers);
  }
  if (request.method === 'POST' && ['/subscribe', '/settings', '/unsubscribe'].includes(url.pathname)) {
    let b; try { b = await readJson(request); } catch { return json({error: 'invalid request'}, 400, headers); }
    if (!validDeviceId(b?.deviceId) || !validSecret(b?.secret)) return json({error: 'invalid device credentials'}, 400, headers);
    const key = `device:${b.deviceId.toLowerCase()}`, secretHash = await digest(b.secret), old = await env.PUSH_KV.get(key, 'json');
    if (url.pathname === '/subscribe') {
      if (!await validSubscription(b.subscription) || !validSettings(b.settings)) return json({error: 'invalid subscription or settings'}, 400, headers);
      if (old && !equalText(old.secretHash, secretHash)) return json({error: 'device authorization mismatch'}, 403, headers);
      const sameEndpoint = old?.subscription?.endpoint === b.subscription.endpoint;
      await env.PUSH_KV.put(key, JSON.stringify({secretHash, subscription: b.subscription, settings: b.settings, subscriptionVersion: sameEndpoint ? old.subscriptionVersion : crypto.randomUUID()}));
      return json({ok: true}, 200, headers);
    }
    if (!old || !equalText(old.secretHash, secretHash)) return json({error: 'not registered'}, 403, headers);
    if (url.pathname === '/unsubscribe') { await env.PUSH_KV.delete(key); return json({ok: true}, 200, headers); }
    if (!validSettings(b.settings)) return json({error: 'invalid settings'}, 400, headers);
    await env.PUSH_KV.put(key, JSON.stringify({...old, settings: b.settings}));
    return json({ok: true}, 200, headers);
  }
  return json({error: 'not found'}, 404, headers);
}
export default {
  fetch(request, env) { return handler(request, env).catch(() => json({error: 'internal'}, 500, cors(request.headers.get('Origin') || ''))); },
  scheduled(controller, env) { return scheduledRun(env, controller.scheduledTime); }
};
