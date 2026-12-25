// Server delle notifiche di Jona Ordini: riceve dall'app titolo, testo e iscrizioni dei telefoni,
// cifra il messaggio (Web Push, RFC 8291) e lo consegna al servizio push di ogni telefono (firma VAPID, RFC 8292).
// La chiave VAPID (JWK P-256) sta nel segreto VAPID_JWK, creato dal workflow GitHub alla prima pubblicazione.
// /gemini: fa da tramite verso Google Gemini con la chiave del ristorante (segreto GEMINI_KEY), solo per i telefoni
// registrati (membri/<uid> in Firestore); se Gemini è occupato (429) aspetta quanto chiede e riprova, poi prova il modello Lite.
// v68: con «lettore» (flash, lite, cf) prova solo quel lettore e, se non riesce, dice il motivo vero (codice di Google o di
// Cloudflare): così l'app mostra dal vivo chi sta leggendo e perché passa al successivo. «cf» = Workers AI (binding AI, gratis).
// /allegati: foto e vocali della chat nei database D1 ALLEGATI0, ALLEGATI1… (creati dal workflow; piano gratuito: 500 MB l'uno).
// Il telefono manda il file in base64 (testo) con il tipo in «x-tipo»: D1 restituirebbe i BLOB come liste di numeri,
// troppo lente da convertire nei 10 ms del piano gratuito. Ogni file va nel database più vuoto; oltre il tetto si cancellano i più vecchi, e ogni notte (cron) quelli oltre 60 giorni.
// /inviti: un telefono del ristorante chiede un codice d'invito di 6 lettere (vale 7 giorni, tabella «inviti» nel primo database D1);
// /invito/<codice>: il telefono nuovo lo scambia con la chiave del ristorante (resta l'approvazione del telefono).
// /promemoria: il telefono di un gestore manda giorni e ore dei promemoria ordini con le iscrizioni push dei gestori (tabella «prom»
// nel primo database D1); ogni 5 minuti (cron) il server manda «Oggi si ordina da …» anche con l'app chiusa su tutti i telefoni.
// Dalla v35 il piano porta anche le scadenze per lo staff («Richieste allo chef entro le…», con le iscrizioni dello staff scelto)
// e le iscrizioni dei gestori («gest») per /richiesta: un telefono in attesa avvisa i gestori che chiede di entrare.
// /agenda (v58): chi scrive in agenda manda gli avvisi dei prossimi 2 giorni con le iscrizioni di chi li riceve; il cron li manda una volta sola (chiavi «ag» e «agfatto» in «prom»).
// /turni (v104): chi fa gli orari manda i turni pubblicati dei prossimi 8 giorni {pp: persona → iscrizioni, ev: [{k, at, x, u}]};
// il cron manda «Tra un'ora inizi il turno» una volta sola (chiavi «tu» e «tufatto» in «prom»).
// /inviti con {fisso:true}: codice del «QR da cucina» che non scade (il vecchio, se indicato, viene cancellato).
// /invito/<codice>: al massimo INV_ERR codici sbagliati all'ora per indirizzo IP.

import { riaggancio } from "./riaggancio.js";
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-expose-headers": "x-tipo",
  "access-control-allow-headers": "content-type, authorization, x-tipo",
};
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;
const MAX_SUBS = 50;
const enc = new TextEncoder();

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", ...CORS } });

const b64u = buf => {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const ub64u = s => {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(s + "=".repeat((4 - (s.length % 4)) % 4)), c => c.charCodeAt(0));
};
const concat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) { out.set(p, i); i += p.length; }
  return out;
};

async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, len * 8));
}

let vapidCache = null;
async function vapid(env) {
  if (vapidCache) return vapidCache;
  if (!env.VAPID_JWK) throw new Error("manca VAPID_JWK");
  const jwk = JSON.parse(env.VAPID_JWK);
  const priv = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: jwk.x, y: jwk.y, d: jwk.d },
    { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const pub = b64u(concat(new Uint8Array([4]), ub64u(jwk.x), ub64u(jwk.y)));
  vapidCache = { priv, pub, jwts: new Map() };
  return vapidCache;
}

async function vapidAuth(v, endpoint) {
  const aud = new URL(endpoint).origin;
  const hit = v.jwts.get(aud);
  const t = Math.floor(Date.now() / 1000);
  if (hit && hit.exp - t > 3600) return hit.h;
  const exp = t + 12 * 3600;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp, sub: "https://jona-ristorante-by-ynoy-corp.pages.dev/" })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, v.priv, enc.encode(head + "." + body));
  const h = `vapid t=${head}.${body}.${b64u(sig)}, k=${v.pub}`;
  v.jwts.set(aud, { h, exp });
  return h;
}

export async function encrypt(sub, payload) {
  const uaPub = ub64u(sub.keys.p256dh);
  const auth = ub64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, concat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const data = concat(enc.encode(payload), new Uint8Array([2]));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, data));
  const head = new Uint8Array(21);
  head.set(salt);
  new DataView(head.buffer).setUint32(16, 4096);
  head[20] = asPub.length;
  return concat(head, asPub, ct);
}

const validSub = s => {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === "https:" && PUSH_HOSTS.test(u.hostname) && typeof s.keys?.p256dh === "string" && typeof s.keys?.auth === "string";
  } catch { return false; }
};

async function send(env, body) {
  const v = await vapid(env);
  const subs = Array.isArray(body.subs) ? body.subs.slice(0, MAX_SUBS).filter(validSub) : [];
  const payload = JSON.stringify({
    titolo: String(body.titolo || "Jona Ordini").slice(0, 120),
    testo: String(body.testo || "").slice(0, 400),
    tag: String(body.tag || "").slice(0, 60),
  });
  const res = await Promise.all(subs.map(async s => {
    try {
      const r = await fetch(s.endpoint, {
        method: "POST",
        headers: {
          authorization: await vapidAuth(v, s.endpoint),
          "content-encoding": "aes128gcm",
          "content-type": "application/octet-stream",
          ttl: "86400",
          urgency: "high",
        },
        body: await encrypt(s, payload),
      });
      return { endpoint: s.endpoint, status: r.status };
    } catch {
      return { endpoint: s.endpoint, status: 0 };
    }
  }));
  return {
    inviati: res.filter(r => r.status >= 200 && r.status < 300).length,
    scaduti: res.filter(r => r.status === 404 || r.status === 410).map(r => r.endpoint),
    errori: res.filter(r => r.status === 0 || (r.status >= 400 && r.status !== 404 && r.status !== 410)).map(r => r.status),
  };
}

const GEM_MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash"];
const GEM_MAX_WAIT = 25000;
const GEM_BUDGET = 85000;   // tempo massimo di una richiesta: Cloudflare la chiude a 100 s con l'errore 524
const GEM_TRY_MS = 45000;   // un modello che non risponde entro questo tempo lascia il posto al successivo (Lite, più veloce)
const GEM_FOTO_MS = 70000;  // v113 (Mario #132: «flash dopo 45 secondi si blocca»): con una foto (bolla, listino, etichetta) il lettore ha più tempo, sempre sotto GEM_BUDGET
const GEM_MAX_BODY = 20 * 1024 * 1024;
// v68: lettori delle foto, nell'ordine in cui li prova l'app (il più preciso per primo); cf = ripiego gratis fuori da Google
// v110: f25/l25 = Gemini 2.5, l'unico con la ricerca Google (grounding) nel piano gratis (500 al giorno, Flash e Flash-Lite insieme)
const LETTORI = { flash: "gemini-flash-latest", lite: "gemini-flash-lite-latest", f25: "gemini-2.5-flash", l25: "gemini-2.5-flash-lite", cf: "@cf/meta/llama-4-scout-17b-16e-instruct" };
const CF_MS = 80000;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const geminiErr = (message, status) => json({ error: { message } }, status);

// il telefono manda il suo gettone Firebase: se con quel gettone può leggere membri/<uid> e non è in attesa, è del ristorante
const membriOk = new Map();
async function membro(request, env) {
  const tok = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const now = Date.now();
  if (membriOk.get(tok) > now) return membriUid.get(tok) || true;
  let uid = "", exp = 0;
  try {
    const p = JSON.parse(new TextDecoder().decode(ub64u(tok.split(".")[1])));
    uid = String(p.sub || "");
    exp = Number(p.exp || 0) * 1000;
  } catch (e) { return false; }
  if (!/^[A-Za-z0-9_-]{6,128}$/.test(uid) || exp < now) return false;
  const progetto = env.FB_PROJECT || "jona-ordini";
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${progetto}/databases/(default)/documents/membri/${uid}`,
    { headers: { authorization: "Bearer " + tok } });
  if (!r.ok) return false;
  // telefono in attesa di approvazione («ok» falso): non è ancora del ristorante
  const d = await r.json().catch(() => ({}));
  if (d.fields && d.fields.ok && d.fields.ok.booleanValue === false) return false;
  if (membriOk.size > 200) { membriOk.clear(); membriUid.clear(); }
  membriOk.set(tok, Math.min(exp, now + 10 * 60 * 1000));
  membriUid.set(tok, uid);
  membriK.set(tok, (d.fields && d.fields.k && d.fields.k.stringValue) || "");
  return uid;
}
const membriUid = new Map();
const membriK = new Map();

const INV_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const INV_GIORNI = 7;
const INV_FISSO = 50 * 365 * 864e5;
const INV_ERR = 20;
let invPronto = false;
async function invDb(env) {
  const d = algDbs(env)[0];
  if (!d) return null;
  if (!invPronto) {
    await d[1].prepare("CREATE TABLE IF NOT EXISTS inviti (c TEXT PRIMARY KEY, k TEXT NOT NULL, scade INTEGER NOT NULL)").run();
    await d[1].prepare("CREATE TABLE IF NOT EXISTS inv_err (ip TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL)").run();
    invPronto = true;
  }
  return d[1];
}
async function invCrea(request, env) {
  const uid = await membro(request, env);
  if (!uid) return json({ errore: "Telefono non collegato al ristorante" }, 403);
  const tok = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const k = membriK.get(tok) || "";
  if (!/^[A-Za-z0-9]{16,64}$/.test(k)) return json({ errore: "chiave non trovata" }, 409);
  const db = await invDb(env);
  if (!db) return json({ errore: "inviti non attivi sul server" }, 503);
  const b = await request.json().catch(() => ({})) || {};
  const fisso = b.fisso === true;
  const scade = Date.now() + (fisso ? INV_FISSO : INV_GIORNI * 864e5);
  const vecchio = String(b.vecchio || "").toUpperCase();
  if (fisso && /^[A-HJ-NP-Z2-9]{6}$/.test(vecchio)) await db.prepare("DELETE FROM inviti WHERE c = ? AND k = ? AND scade > ?").bind(vecchio, k, Date.now() + 365 * 864e5).run();
  for (let i = 0; i < 5; i++) {
    const c = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => INV_ABC[b & 31]).join("");
    const r = await db.prepare("INSERT OR IGNORE INTO inviti (c, k, scade) VALUES (?, ?, ?)").bind(c, k, scade).run();
    if (r.meta && r.meta.changes) return json({ codice: c, scade });
  }
  return json({ errore: "riprova" }, 500);
}
async function invLeggi(c, env, ip = "") {
  c = String(c || "").toUpperCase();
  const db = await invDb(env);
  if (!db) return json({ errore: "inviti non attivi sul server" }, 503);
  // troppi codici sbagliati dallo stesso indirizzo: stop per un'ora
  const ora = Date.now(), e = ip ? await db.prepare("SELECT n, t FROM inv_err WHERE ip = ?").bind(ip).first() : null;
  const err = e && ora - e.t < 36e5 ? e.n : 0;
  if (err >= INV_ERR) return json({ errore: "troppi tentativi: riprova tra un'ora" }, 429);
  const r = /^[A-HJ-NP-Z2-9]{6}$/.test(c) ? await db.prepare("SELECT k FROM inviti WHERE c = ? AND scade > ?").bind(c, ora).first() : null;
  if (r) return json({ k: r.k });
  if (ip) await db.prepare("INSERT OR REPLACE INTO inv_err (ip, n, t) VALUES (?, ?, ?)").bind(ip, err + 1, err ? e.t : ora).run();
  return json({ errore: "codice scaduto o sbagliato" }, 404);
}

const PROM_CRON = "*/5 * * * *";
const PROM_GG = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const promMin = v => Number.isInteger(v) && v >= 0 && v < 1440;
let promPronto = false;
async function promDb(env) {
  const d = algDbs(env)[0];
  if (!d) return null;
  if (!promPronto) {
    await d[1].prepare("CREATE TABLE IF NOT EXISTS prom (id TEXT PRIMARY KEY, v TEXT NOT NULL)").run();
    promPronto = true;
  }
  return d[1];
}
const promGet = async (db, id) => { const r = await db.prepare("SELECT v FROM prom WHERE id = ?").bind(id).first(); try { return r ? JSON.parse(r.v) : null; } catch { return null; } };
const promPut = (db, id, v) => db.prepare("INSERT OR REPLACE INTO prom (id, v) VALUES (?, ?)").bind(id, JSON.stringify(v)).run();
// giorno (AAAA-MM-GG), giorno della settimana (0=lun) e minuti dalla mezzanotte nel fuso del ristorante
function promOra(tz, t) {
  const p = {};
  for (const x of new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(new Date(t))) p[x.type] = x.value;
  return { d: `${p.year}-${p.month}-${p.day}`, g: PROM_GG.indexOf(p.weekday), m: (+p.hour % 24) * 60 + +p.minute };
}
async function promSalva(request, env) {
  if (!(await membro(request, env))) return json({ errore: "Telefono non collegato al ristorante" }, 403);
  const db = await promDb(env);
  if (!db) return json({ errore: "promemoria non attivi sul server" }, 503);
  const b = await request.json().catch(() => null);
  if (!b || !Array.isArray(b.forn)) return json({ errore: "richiesta non valida" }, 400);
  let tz = String(b.tz || "Europe/Rome").slice(0, 64);
  try { promOra(tz, Date.now()); } catch { tz = "Europe/Rome"; }
  const forn = b.forn.slice(0, 100).map(f => ({
    id: String(f && f.id || "").slice(0, 64),
    nome: String(f && f.nome || "").slice(0, 60),
    g: Array.isArray(f && f.g) ? [...new Set(f.g.filter(x => Number.isInteger(x) && x >= 0 && x < 7))] : [],
    at: promMin(f && f.at) ? f.at : 600,
    lim: promMin(f && f.lim) ? f.lim : null,
    s: Number(f && f.s) || 0,
  })).filter(f => f.id && f.g.length);
  const lista = v => (Array.isArray(v) ? v : []).filter(validSub).slice(0, MAX_SUBS);
  const subs = lista(b.subs), gest = lista(b.gest);
  const scad = (Array.isArray(b.scad) ? b.scad : []).slice(0, 50).map(x => ({
    id: String(x && x.id || "").slice(0, 64),
    nome: String(x && x.nome || "").slice(0, 60),
    g: Array.isArray(x && x.g) ? [...new Set(x.g.filter(y => Number.isInteger(y) && y >= 0 && y < 7))] : [],
    avv: promMin(x && x.avv) ? x.avv : null,
    entro: promMin(x && x.entro) ? x.entro : null,
    subs: lista(x && x.subs),
  })).filter(x => x.id && x.g.length && x.avv != null && x.entro != null && x.avv < x.entro);
  // telefoni dello sviluppatore per gli avvisi urgenti dei motori (v130); un'app vecchia non li manda: restano quelli di prima
  const dev = Array.isArray(b.dev) ? lista(b.dev) : lista(((await promGet(db, "piano")) || {}).dev);
  await promPut(db, "piano", { tz, forn, subs, gest, dev, scad, agg: Date.now() });
  return json({ ok: true, fornitori: forn.length, telefoni: subs.length, scadenze: scad.length });
}
// agenda (v58): il telefono di chi scrive in agenda manda gli avvisi dei prossimi 2 giorni {k, at (ms), t, x, subs}; il cron li manda una volta sola
async function agSalva(request, env) {
  if (!(await membro(request, env))) return json({ errore: "Telefono non collegato al ristorante" }, 403);
  const db = await promDb(env);
  if (!db) return json({ errore: "avvisi non attivi sul server" }, 503);
  const b = await request.json().catch(() => null);
  if (!b || !Array.isArray(b.ev)) return json({ errore: "richiesta non valida" }, 400);
  const lista = v => (Array.isArray(v) ? v : []).filter(validSub).slice(0, MAX_SUBS);
  const ev = b.ev.slice(0, 120).map(x => ({
    k: String(x && x.k || "").slice(0, 80),
    at: Number.isFinite(x && x.at) ? Math.round(x.at) : 0,
    t: String(x && x.t || "").slice(0, 80),
    x: String(x && x.x || "").slice(0, 80),
    subs: lista(x && x.subs),
  })).filter(x => x.k && x.at > 0 && x.t && x.subs.length);
  await promPut(db, "ag", { ev, agg: Date.now() });
  // «fatti»: chiavi già mandate, così il telefono non ripete un avviso partito da qui (v129)
  return json({ ok: true, avvisi: ev.length, fatti: Object.keys(await promGet(db, "agfatto") || {}).slice(-400) });
}
async function agTickSrv(env, t = Date.now()) {
  const db = await promDb(env);
  if (!db) return;
  const ag = await promGet(db, "ag");
  if (!ag || !Array.isArray(ag.ev)) return;
  const fatto = await promGet(db, "agfatto") || {};
  let cambiato = false;
  for (const k in fatto) if (fatto[k] < t - 4 * 864e5) { delete fatto[k]; cambiato = true; } // 4 giorni: i telefoni avvisano fino a 3 giorni dopo
  for (const x of ag.ev) {
    if (x.at > t || x.at < t - 20 * 60000 || fatto[x.k]) continue;
    fatto[x.k] = t; cambiato = true;
    await send(env, { titolo: x.t, testo: x.x, tag: "ag_" + x.k, subs: x.subs });
  }
  if (cambiato) await promPut(db, "agfatto", fatto);
}
// turni (v104): un promemoria per ogni parte del turno, 1 ora prima (l'ora «at» la calcola il telefono)
async function turSalva(request, env) {
  if (!(await membro(request, env))) return json({ errore: "Telefono non collegato al ristorante" }, 403);
  const db = await promDb(env);
  if (!db) return json({ errore: "promemoria non attivi sul server" }, 503);
  const b = await request.json().catch(() => null);
  if (!b || !Array.isArray(b.ev) || !b.pp || typeof b.pp !== "object") return json({ errore: "richiesta non valida" }, 400);
  const pp = {};
  for (const [u, l] of Object.entries(b.pp).slice(0, 80)) {
    const subs = (Array.isArray(l) ? l : []).filter(validSub).slice(0, 5);
    if (subs.length) pp[String(u).slice(0, 64)] = subs;
  }
  const ev = b.ev.slice(0, 600).map(x => ({
    k: String(x && x.k || "").slice(0, 80),
    at: Number.isFinite(x && x.at) ? Math.round(x.at) : 0,
    x: String(x && x.x || "").slice(0, 80),
    u: String(x && x.u || "").slice(0, 64),
  })).filter(x => x.k && x.at > 0 && x.x && pp[x.u]);
  await promPut(db, "tu", { pp, ev, agg: Date.now() });
  return json({ ok: true, turni: ev.length, persone: Object.keys(pp).length });
}
async function turTickSrv(env, t = Date.now()) {
  const db = await promDb(env);
  if (!db) return;
  const tu = await promGet(db, "tu");
  if (!tu || !Array.isArray(tu.ev)) return;
  const fatto = await promGet(db, "tufatto") || {};
  let cambiato = false;
  for (const k in fatto) if (fatto[k] < t - 2 * 864e5) { delete fatto[k]; cambiato = true; }
  for (const x of tu.ev) {
    if (x.at > t || x.at < t - 20 * 60000 || fatto[x.k] || !tu.pp[x.u]) continue;
    fatto[x.k] = t; cambiato = true;
    await send(env, { titolo: "Tra un'ora inizi il turno", testo: x.x, tag: "tu_" + x.k, subs: tu.pp[x.u] });
  }
  if (cambiato) await promPut(db, "tufatto", fatto);
}
const promHm = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
async function promTick(env, t = Date.now()) {
  const db = await promDb(env);
  if (!db) return;
  const p = await promGet(db, "piano");
  if (!p) return;
  p.forn = p.forn || []; p.subs = p.subs || []; p.scad = p.scad || [];
  const o = promOra(p.tz, t);
  const fatto = await promGet(db, "fatto") || {};
  for (const k in fatto) if (fatto[k] !== o.d) delete fatto[k];
  const morti = new Set();
  let cambiato = false;
  for (const f of p.subs.length ? p.forn : []) {
    if (fatto[f.id] === o.d || !f.g.includes(o.g) || o.m < f.at || (f.lim != null && o.m >= f.lim)) continue;
    if (f.s && promOra(p.tz, f.s).d === o.d) continue;
    fatto[f.id] = o.d; cambiato = true;
    const r = await send(env, { titolo: "Oggi si ordina da " + f.nome, testo: "Prepara e invia l'ordine" + (f.lim != null ? " entro le " + promHm(f.lim) : ""), tag: "prom_" + f.id, subs: p.subs.filter(s => !morti.has(s.endpoint)) });
    for (const e of r.scaduti) morti.add(e);
  }
  for (const x of p.scad) {
    const k = "s_" + x.id;
    if (fatto[k] === o.d || !x.g.includes(o.g) || o.m < x.avv || o.m >= x.entro || !x.subs.length) continue;
    fatto[k] = o.d; cambiato = true;
    const r = await send(env, { titolo: (x.nome ? "Richieste per " + x.nome : "Richieste allo chef") + " entro le " + promHm(x.entro),
      testo: "Manda allo chef le richieste" + (x.nome ? " per " + x.nome : "") + " entro le " + promHm(x.entro) + ".", tag: "scad_" + x.id, subs: x.subs.filter(s => !morti.has(s.endpoint)) });
    for (const e of r.scaduti) morti.add(e);
  }
  if (cambiato) await promPut(db, "fatto", fatto);
  if (morti.size) {
    const vivi = l => (l || []).filter(s => !morti.has(s.endpoint));
    p.subs = vivi(p.subs); p.gest = vivi(p.gest); p.dev = vivi(p.dev); for (const x of p.scad) x.subs = vivi(x.subs);
    await promPut(db, "piano", p);
  }
}

// telefono in attesa (membri/<uid> con ok falso e la richiesta «req»): avvisa i gestori, al massimo una volta ogni 10 minuti
async function richiesta(request, env) {
  const tok = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  let uid = "";
  try { uid = String(JSON.parse(new TextDecoder().decode(ub64u(tok.split(".")[1]))).sub || ""); } catch (e) { return json({ errore: "gettone non valido" }, 403); }
  if (!/^[A-Za-z0-9_-]{6,128}$/.test(uid)) return json({ errore: "gettone non valido" }, 403);
  const progetto = env.FB_PROJECT || "jona-ordini";
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${progetto}/databases/(default)/documents/membri/${uid}`, { headers: { authorization: "Bearer " + tok } });
  if (!r.ok) return json({ errore: "Telefono non registrato" }, 403);
  const f = ((await r.json().catch(() => ({}))).fields) || {};
  const req = f.req && f.req.mapValue && f.req.mapValue.fields;
  if (!(f.ok && f.ok.booleanValue === false) || !req) return json({ errore: "nessuna richiesta in attesa" }, 409);
  const db = await promDb(env);
  if (!db) return json({ errore: "avvisi non attivi sul server" }, 503);
  const k = "rq_" + uid, prima = await promGet(db, k);
  if (prima && Date.now() - prima < 10 * 60000) return json({ ok: true, gia: true });
  const p = await promGet(db, "piano");
  const gest = (p && p.gest) || [];
  if (!gest.length) return json({ ok: true, telefoni: 0 });
  await promPut(db, k, Date.now());
  const s = x => String(x && x.stringValue || "").slice(0, 40);
  const nome = [s(req.nome), s(req.cognome)].filter(Boolean).join(" ") || "Un telefono nuovo";
  const out = await send(env, { titolo: "Telefono da approvare", testo: nome + " chiede di entrare: apri Staff e approvalo.", tag: "rq_" + uid, subs: gest });
  return json({ ok: true, telefoni: out.inviati });
}

const attesa = j => {
  const d = ((j.error && j.error.details) || []).find(x => x && x.retryDelay);
  const s = d ? parseFloat(d.retryDelay) : NaN;
  return Number.isFinite(s) ? Math.max(1000, s * 1000) : 4000;
};

// motivo dal codice vero della risposta: niente supposizioni (503 = Google dice sovraccarico, 429 = limite, lento = fermato da noi)
const motivoDi = (st, msg) => st === 503 ? "sovraccarico" : st === 429 ? "limite" : st === 504 ? "lento" : st === 404 ? "manca" : "altro";
const lettoreErr = (lettore, message, st, motivo) => json({ error: { message, codice: st, motivo, lettore } }, st);

// Workers AI: la richiesta Gemini (testo + una foto) diventa un messaggio in stile chat; la risposta torna nel formato Gemini
async function leggiCf(req, env, ms) {
  if (!env.AI) return lettoreErr("cf", "Workers AI non è collegato al server", 502, "manca");
  const content = [];
  for (const c of req.contents) for (const x of (c && c.parts) || []) {
    if (x.text) content.push({ type: "text", text: String(x.text) });
    const d = x.inline_data || x.inlineData;
    if (d && d.data) content.push({ type: "image_url", image_url: { url: "data:" + (d.mime_type || d.mimeType || "image/jpeg") + ";base64," + d.data } });
  }
  let r;
  try {
    r = await Promise.race([
      env.AI.run(LETTORI.cf, { messages: [{ role: "user", content }], max_tokens: 4000, temperature: 0 }),
      sleep(ms).then(() => { throw Object.assign(new Error("lento"), { lento: true }); }),
    ]);
  } catch (e) {
    const m = String((e && e.message) || e);
    if (e && e.lento) return lettoreErr("cf", "Cloudflare non ha risposto entro " + Math.round(ms / 1000) + " s", 504, "lento");
    // codici di Workers AI: 3040 capacità finita (sovraccarico), 4006 quota gratuita del giorno finita
    const st = /4006|allocation|neuron/i.test(m) ? 429 : /3040|capacity/i.test(m) ? 503 : 502;
    return lettoreErr("cf", m.slice(0, 300), st, motivoDi(st));
  }
  const txt = r && (typeof r.response === "string" ? r.response
    : r.choices && r.choices[0] && r.choices[0].message ? r.choices[0].message.content : "");
  if (!txt) return lettoreErr("cf", "Cloudflare ha risposto vuoto", 502, "altro");
  return json({ candidates: [{ content: { parts: [{ text: String(txt) }] } }], lettore: "cf" });
}

/* ---- motori di Gemini che si riagganciano da soli (v130, D72): riaggancio.js, stato nella riga «gemini» di «prom» ---- */
const MOT_DICE = {
  motore: x => "Gemini: " + x.da + " non va più, ora uso " + x.a + ". Tutto funziona.",
  spostato: x => "Google ha spostato " + x.id + " da " + x.da + " a " + x.a + ": lo ricontrollo da solo.",
  pensione: x => "Google spegnerà " + x.id + " (" + x.quando + "): passo prima a un altro motore.",
  migliore: x => "Flash più nuovo pronto: " + x.a + ". L'ho provato, legge bene ed è veloce: ora uso quello, al posto di " + x.da + ". Non devi fare niente.",
  lento: x => "Gemini: " + x.da + " è diventato lento, ora uso " + x.a + ". Lo riprovo da solo ogni notte. Non devi fare niente.",
  nuovo: x => "Motore Gemini nuovo: " + x.id + ". Non lo uso da solo, perché sulla chiave risulta una carta di pagamento.",
  riserva: x => "Google non risponde (" + x.perche + "): leggo con la riserva.",
  chiave: x => "URGENTE · Google rifiuta la chiave Gemini (" + x.st + "): serve una chiave nuova. Intanto risponde la riserva.",
  "legge-male": x => "URGENTE · " + x.id + " ha sbagliato la foto di prova: controllare le letture.",
  "riserva-rotta": () => "URGENTE · La riserva di Cloudflare non risponde bene: va cambiata.",
  fermo: x => "URGENTE · Nessun motore risponde, né Google né la riserva (" + x.msg + ").",
};
// l'avviso finisce nella scatola nera (la vede lo sviluppatore); se non si scrive lì, riaggancio.js lo riprova
async function motAvvisa(env, x) {
  const db = await errDb(env), m = (MOT_DICE[x.tipo] || (y => JSON.stringify(y)))(x);
  await db.prepare("INSERT INTO err (t, uid, u, v, m, s, p, n) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(Date.now(), "server", "server", "", errTxt(m, 500), "", "motori", 1).run();
  // urgente = anche una notifica allo sviluppatore (mai ai gestori: è un problema tecnico); se non parte, la riga sopra resta
  if (m.startsWith("URGENTE")) try {
    const p = await promGet(await promDb(env), "piano");
    if (p && p.dev && p.dev.length) await send(env, { titolo: "Jona · Gemini da controllare", testo: m.replace(/^URGENTE · /, ""), tag: "motori_" + x.tipo, subs: p.dev });
  } catch (e) {}
}
async function motori(env) {
  const db = env.GEMINI_KEY ? await promDb(env).catch(() => null) : null;
  if (!db) return null;
  // la riserva vuole un messaggio solo: le istruzioni vanno in testa alla domanda
  const cf = async c => { const r = await leggiCf({ contents: [...(c.system_instruction ? [c.system_instruction] : []), ...c.contents] }, env, Number(env.CF_MS) || CF_MS); return r.ok ? await r.json() : null; };
  return riaggancio({ chiave: env.GEMINI_KEY, leggi: () => promGet(db, "gemini"), scrivi: s => promPut(db, "gemini", s), avvisa: x => motAvvisa(env, x), riserve: env.AI ? [{ nome: "cloudflare", usa: cf }] : [], carta: env.GEMINI_CARTA === "no" ? false : null });
}

async function gemini(request, env) {
  if (!env.GEMINI_KEY) return geminiErr("Gemini non è configurato sul server", 503);
  if (!(await membro(request, env))) return geminiErr("Telefono non collegato al ristorante", 403);
  const raw = await request.text();
  if (raw.length > GEM_MAX_BODY) return geminiErr("Foto troppo grandi", 413);
  let req;
  try { req = JSON.parse(raw); } catch (e) { return geminiErr("richiesta non valida", 400); }
  if (!req || !Array.isArray(req.contents)) return geminiErr("richiesta non valida", 400);
  // v108 (D52 «Cerca nel mondo»): passa a Google solo la ricerca Google (grounding), nessun altro strumento
  const tools = JSON.stringify(req.tools) === '[{"google_search":{}}]' ? [{ google_search: {} }] : undefined;
  const body = JSON.stringify({ contents: req.contents, system_instruction: req.system_instruction, generationConfig: req.generationConfig, tools });
  // v130: senza ricerca Google risponde il motore buono di oggi, scelto dal server. Alle foto col lettore «flash» niente riserva: i lettori dopo li prova l'app
  const mot = !tools && (req.lettore === undefined || req.lettore === "flash" || req.lettore === "f25") ? await motori(env) : null;
  if (mot) {
    const r = await mot.chiama(JSON.parse(body), { riserve: req.lettore === undefined });
    if (r.ok) return json(Object.assign(r.j, { lettore: r.riserva ? "cf" : req.lettore, motore: r.motore }));
    return req.lettore === undefined ? geminiErr(r.msg, r.st === 400 ? 400 : r.st === 504 ? 504 : 429) : lettoreErr(req.lettore, r.msg, r.st, motivoDi(r.st));
  }
  const start = Date.now();
  const budget = Number(env.GEM_BUDGET) || GEM_BUDGET, tryMs = Number(env.GEM_TRY_MS) || GEM_TRY_MS;
  if (req.lettore !== undefined) {
    const l = String(req.lettore);
    if (!LETTORI[l]) return geminiErr("lettore sconosciuto", 400);
    if (l === "cf") return await leggiCf(req, env, Number(env.CF_MS) || CF_MS);
    const conFoto = req.contents.some(c => c && Array.isArray(c.parts) && c.parts.some(p => p && p.inline_data));
    const tMs = conFoto ? Math.min(Number(env.GEM_FOTO_MS) || GEM_FOTO_MS, budget) : tryMs;
    let r, j;
    // v106: «sovraccarico» (503) di Google spesso dura pochi secondi: un secondo tentativo dopo 2,5 s prima di passare al lettore dopo
    for (let t = 0; t < 2; t++) {
      const resto = tMs - (Date.now() - start);
      if (t && resto < 8000) break;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${LETTORI[l]}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
          body,
          signal: AbortSignal.timeout(resto),
        });
        const tx = await r.text();
        try { j = JSON.parse(tx); } catch (e) { j = {}; }
      } catch (e) {
        return lettoreErr(l, "Google non ha risposto entro " + Math.round(tMs / 1000) + " s", 504, "lento");
      }
      if (r.status !== 503 || t) break;
      await sleep(Number(env.GEM_503_MS) || 2500);
    }
    if (r.ok) return json(Object.assign(j, { lettore: l }));
    const msg = (j.error && j.error.message) || "errore " + r.status;
    return lettoreErr(l, msg, r.status, motivoDi(r.status));
  }
  let last = "Gemini è occupato", stato = 429;
  for (const m of GEM_MODELS) {
    for (let t = 0; t < 2; t++) {
      const resto = budget - (Date.now() - start);
      if (resto < 3000) return geminiErr("Gemini ci ha messo troppo a rispondere", 504);
      let r, j;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
          body,
          signal: AbortSignal.timeout(Math.min(tryMs, resto)),
        });
        const tx = await r.text(); // anche la lettura della risposta rientra nel tempo massimo
        try { j = JSON.parse(tx); } catch (e) { j = {}; }
      } catch (e) {
        last = "Gemini ci ha messo troppo a rispondere"; stato = 504;
        break; // troppo lento: si passa al modello dopo
      }
      if (r.ok) return json(j);
      last = (j.error && j.error.message) || "errore " + r.status;
      stato = r.status;
      if (r.status === 404) break;
      if (r.status !== 429 && r.status !== 503) return geminiErr(last, r.status);
      const w = attesa(j);
      if (t === 1 || Date.now() - start + w > GEM_MAX_WAIT) break;
      await sleep(w);
    }
  }
  return geminiErr(last, stato === 404 ? 502 : stato === 504 ? 504 : 429);
}

/* ---- allegati della chat ---- */
const ALG_MAX = 1850 * 1000;             // un file in base64 (circa 1,35 MB veri): sotto i 2 MB di una riga D1
const ALG_CAP = 440 * 1000 * 1000;       // tetto di ogni database (il piano gratuito si ferma a 500 MB)
const ALG_GIORNI = 60;
const ALG_TIPI = /^(image\/(jpeg|webp|png)|audio\/(mp4|aac|mpeg|webm|ogg))$/;
const algErr = (errore, status) => json({ errore }, status);
const algDbs = env => Object.keys(env).filter(k => /^ALLEGATI\d+$/.test(k) && env[k] && env[k].prepare).sort().map(k => [k.slice(8), env[k]]);
const algPronti = new Set();
async function algSchema(n, db) {
  if (algPronti.has(n)) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS f (id TEXT PRIMARY KEY, tipo TEXT NOT NULL, dim INTEGER NOT NULL, creato INTEGER NOT NULL, da TEXT, dati TEXT NOT NULL)"),
    db.prepare("CREATE INDEX IF NOT EXISTS f_creato ON f (creato, dim)"),
  ]);
  algPronti.add(n);
}
const algUsato = async db => (await db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(dim), 0) AS b FROM f").first()) || { n: 0, b: 0 };

async function algSalva(request, env, uid) {
  const dbs = algDbs(env);
  if (!dbs.length) return algErr("Foto e vocali non sono attivi sul server", 503);
  const tipo = (request.headers.get("x-tipo") || "").split(";")[0].trim().toLowerCase();
  if (!ALG_TIPI.test(tipo)) return algErr("tipo di file non accettato", 415);
  const len = Number(request.headers.get("content-length") || 0);
  if (len > ALG_MAX) return algErr("file troppo grande", 413);
  const dati = await request.text();
  if (!dati.length) return algErr("file vuoto", 400);
  if (dati.length > ALG_MAX) return algErr("file troppo grande", 413);
  // il database più vuoto
  let scelto = null;
  for (const [n, db] of dbs) {
    await algSchema(n, db);
    const u = await algUsato(db);
    if (!scelto || u.b < scelto.b) scelto = { n, db, b: u.b };
  }
  // oltre il tetto: via i file più vecchi di quel database
  let libera = scelto.b + dati.length - ALG_CAP;
  while (libera > 0) {
    const { results } = await scelto.db.prepare("SELECT id, dim FROM f ORDER BY creato LIMIT 40").all();
    if (!results.length) break;
    const via = [];
    for (const r of results) { if (libera <= 0) break; via.push(r.id); libera -= r.dim; }
    await scelto.db.prepare(`DELETE FROM f WHERE id IN (${via.map(() => "?").join(",")})`).bind(...via).run();
  }
  const id = scelto.n + "-" + b64u(crypto.getRandomValues(new Uint8Array(15)));
  await scelto.db.prepare("INSERT INTO f (id, tipo, dim, creato, da, dati) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(id, tipo, dati.length, Date.now(), typeof uid === "string" ? uid : "", dati).run();
  return json({ id, dim: dati.length });
}

async function algLeggi(id, env) {
  const m = /^(\d+)-[A-Za-z0-9_-]{20}$/.exec(id);
  const db = m && env["ALLEGATI" + m[1]];
  if (!db || !db.prepare) return algErr("non trovato", 404);
  await algSchema(m[1], db);
  const r = await db.prepare("SELECT tipo, dati FROM f WHERE id = ?").bind(id).first();
  if (!r) return algErr("non trovato", 404);
  return new Response(r.dati, { headers: { "content-type": "text/plain; charset=us-ascii", "x-tipo": r.tipo, "x-content-type-options": "nosniff",
    "cache-control": "private, max-age=31536000, immutable", ...CORS } });
}

async function algSpazio(env) {
  const out = { tetto: 0, usato: 0, file: 0, giorni: ALG_GIORNI };
  for (const [n, db] of algDbs(env)) {
    await algSchema(n, db);
    const u = await algUsato(db);
    out.tetto += ALG_CAP; out.usato += u.b; out.file += u.n;
  }
  return out;
}

async function algPulizia(env) {
  const prima = Date.now() - ALG_GIORNI * 864e5;
  for (const [n, db] of algDbs(env)) {
    await algSchema(n, db);
    await db.prepare("DELETE FROM f WHERE creato < ?").bind(prima).run();
  }
}

// ---- scatola nera (S3): errori dei telefoni del ristorante, nel primo D1; li legge lo sviluppatore nell'app ----
const ERR_MAX = 2000, ERR_GIORNI = 30;
let errPronto = false;
async function errDb(env) {
  const d = algDbs(env)[0];
  if (!d) return null;
  if (!errPronto) {
    await d[1].prepare("CREATE TABLE IF NOT EXISTS err (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, uid TEXT, u TEXT, v TEXT, m TEXT NOT NULL, s TEXT, p TEXT, n INTEGER NOT NULL)").run();
    errPronto = true;
  }
  return d[1];
}
const errTxt = (x, n) => String(x == null ? "" : x).slice(0, n);
async function errSalva(request, env, uid) {
  const db = await errDb(env);
  if (!db) return json({ errore: "server senza database" }, 503);
  const body = await request.json().catch(() => null);
  const l = body && Array.isArray(body.e) ? body.e.slice(0, 10) : null;
  if (!l || !l.length) return json({ errore: "richiesta non valida" }, 400);
  const now = Date.now();
  for (const e of l) {
    if (!e || !e.m) continue;
    const n = Math.max(1, Math.min(1000, Number(e.n) || 1));
    const t = Number(e.t) > 0 && Number(e.t) <= now + 60000 ? Number(e.t) : now;
    await db.prepare("INSERT INTO err (t, uid, u, v, m, s, p, n) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(t, errTxt(uid, 128), errTxt(e.u, 64), errTxt(e.v, 16), errTxt(e.m, 500), errTxt(e.s, 1500), errTxt(e.p, 200), n).run();
  }
  await db.prepare("DELETE FROM err WHERE id NOT IN (SELECT id FROM err ORDER BY id DESC LIMIT ?)").bind(ERR_MAX).run();
  return json({ ok: true });
}
async function errLeggi(env) {
  const db = await errDb(env);
  if (!db) return json({ e: [] });
  const r = await db.prepare("SELECT t, u, v, m, s, p, n FROM err ORDER BY id DESC LIMIT 100").all();
  // v133: il motore di Gemini in uso, per la riga in cima (uso, quando ha guardato l'elenco, livello di pensiero)
  const m = await promDb(env).then(d => promGet(d, "gemini")).catch(() => null);
  return json({ e: r.results || [], g: m && m.uso ? { uso: m.uso, t: m.elencoT || 0, pensiero: (m.senzaPensiero || {})[m.uso] ? "" : m.livello || "" } : null });
}

// ---- ponte con l'app dell'hotel (RVC, v73): messaggi nel primo D1. Forma e tipi in docs/PONTE-RVC.md ----
// Jona entra con il gettone Firebase dei telefoni (membro), l'hotel con la chiave segreta PONTE_KEY (solo il server di RVC).
const PONTE_TIPI = { jona: ["guasto", "evento", "richiesta-ospite", "serve-a-noi", "testo"], rvc: ["oggi", "richiesta", "vassoio", "testo"] };
const PONTE_RANGO = { inviato: 0, arrivato: 1, visto: 2, fatto: 3 };
const PONTE_GIORNI = 30, PONTE_TETTO = 5000, PONTE_DIM = 8000, PONTE_PAGINA = 200, PONTE_MAX = 20, PONTE_NOMI_GG = 10;
// «agg» (D63): contatore del server che cresce sempre e non si ripete mai, così chi legge con ?dopo= non perde niente
// (con l'ora in ms due scritture nello stesso millesimo avevano lo stesso numero). Vale almeno l'ora in ms: ?dopo=<ora> resta buono.
const PONTE_AGG = "(SELECT MAX(?, COALESCE(MAX(agg), 0) + 1) FROM ponte)";
async function ponteAgg(db, id) {
  const r = await db.prepare("SELECT agg FROM ponte WHERE id = ?").bind(id).first();
  return r ? r.agg : 0;
}
// nomi degli ospiti (D63, scelta di Mario 21/12): l'elenco «oggi» vive 10 giorni dal suo giorno (quello nell'id oggi_<g>,
// se no il primo dei giorni, se no il giorno di «quando»), poi sparisce dal server; i telefoni fanno lo stesso
function ponteOggiG(m) {
  const x = String(m.id || "").match(/\d{4}-\d{2}-\d{2}/);
  if (x) return x[0];
  const l = m.dati && Array.isArray(m.dati.giorni) ? m.dati.giorni.map(y => y && String(y.g || "")).filter(y => /^\d{4}-\d{2}-\d{2}$/.test(y)).sort() : [];
  return l[0] || String(m.quando || "").slice(0, 10);
}
const ponteNomiLim = () => new Date(Date.now() - PONTE_NOMI_GG * 864e5).toISOString().slice(0, 10);
const ponteScaduto = (m, lim) => m.tipo === "oggi" && ponteOggiG(m) < lim;
let pontePronto = false;
async function ponteDb(env) {
  const d = algDbs(env)[0];
  if (!d) return null;
  if (!pontePronto) {
    await d[1].prepare("CREATE TABLE IF NOT EXISTS ponte (id TEXT PRIMARY KEY, da TEXT NOT NULL, agg INTEGER NOT NULL, m TEXT NOT NULL)").run();
    await d[1].prepare("CREATE INDEX IF NOT EXISTS ponte_agg ON ponte (agg)").run();
    pontePronto = true;
  }
  return d[1];
}
// confronto della chiave senza far capire dal tempo di risposta quante lettere sono giuste
function ponteUguali(a, b) {
  a = String(a || ""); b = String(b || "");
  if (!a || !b) return false;
  let x = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) x |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return x === 0;
}
async function ponteChi(request, env) {
  const tok = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  // al cambio della chiave (D63) nel segreto PONTE_KEY vanno la nuova e la vecchia separate da uno spazio: valgono tutte e due
  // finché l'hotel non è passato alla nuova; poi nel segreto resta solo la nuova
  let si = false;
  for (const k of String(env.PONTE_KEY || "").split(/[\s,]+/).filter(Boolean)) si = ponteUguali(tok, k) || si;
  if (si) return "rvc";
  return (await membro(request, env)) ? "jona" : "";
}
const ponteTxt = (x, n) => String(x == null ? "" : x).slice(0, n);
function ponteMsg(x, da) {
  if (!x || typeof x !== "object") return null;
  const id = ponteTxt(x.id, 100);
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(id) || !PONTE_TIPI[da].includes(x.tipo)) return null;
  const q = Date.parse(x.quando);
  const m = {
    id, tipo: x.tipo, da, struttura: ponteTxt(x.struttura || "villa-carola", 40),
    camera: x.camera == null || x.camera === "" ? null : ponteTxt(x.camera, 12),
    quando: new Date(Number.isFinite(q) ? q : Date.now()).toISOString(),
    chi: ponteTxt(x.chi, 64), nome: ponteTxt(x.nome, 40), testo: ponteTxt(x.testo, 1000),
    dati: x.dati && typeof x.dati === "object" && !Array.isArray(x.dati) ? x.dati : {},
    stato: x.stato === "annullato" ? "annullato" : "inviato",
  };
  if (x.rif) m.rif = ponteTxt(x.rif, 100);
  if (x.urgente) m.urgente = true;
  return JSON.stringify(m).length > PONTE_DIM ? null : m;
}
async function ponteManda(request, env, chi) {
  const db = await ponteDb(env);
  if (!db) return json({ errore: "server senza database" }, 503);
  const body = await request.json().catch(() => null);
  const l = body && Array.isArray(body.m) ? body.m : body && body.id ? [body] : null;
  if (!l || !l.length) return json({ errore: "richiesta non valida" }, 400);
  // prima dal 21° in poi sparivano senza esito: ora tutta la chiamata è rifiutata e non si salva niente a metà
  if (l.length > PONTE_MAX) return json({ errore: "troppi messaggi: al massimo " + PONTE_MAX + " per chiamata", max: PONTE_MAX }, 413);
  const fatti = [], scartati = [], lim = ponteNomiLim();
  for (const x of l) {
    const m = ponteMsg(x, chi);
    if (!m) { scartati.push({ id: ponteTxt(x && x.id, 100), motivo: "messaggio non valido" }); continue; }
    if (ponteScaduto(m, lim)) { scartati.push({ id: m.id, motivo: "elenco ospiti più vecchio di " + PONTE_NOMI_GG + " giorni" }); continue; }
    const old = await db.prepare("SELECT da, agg, m FROM ponte WHERE id = ?").bind(m.id).first();
    if (old && old.da !== chi) { scartati.push({ id: m.id, motivo: "id dell'altra app" }); continue; }
    if (old) {
      const o = JSON.parse(old.m);
      // annullato è finale (D63): un rinvio (coda vecchia di un telefono, ritentativo) non lo fa tornare vivo; per rimandarlo serve un id nuovo
      if (o.stato === "annullato") { fatti.push({ id: m.id, stato: "annullato", agg: old.agg }); continue; }
      // rimandato (coda del telefono o evento cambiato): lo stato raggiunto non torna indietro
      if (m.stato !== "annullato") { m.stato = o.stato; if (o.statoDa) m.statoDa = o.statoDa; }
    }
    await db.prepare("INSERT INTO ponte (id, da, agg, m) VALUES (?, ?, " + PONTE_AGG + ", ?) ON CONFLICT(id) DO UPDATE SET agg = excluded.agg, m = excluded.m")
      .bind(m.id, chi, Date.now(), JSON.stringify(m)).run();
    fatti.push({ id: m.id, stato: m.stato, agg: await ponteAgg(db, m.id) });
  }
  // il tetto di righe si controlla di notte (ponteNotte): qui ripassava tutta la tabella a ogni invio (letture di D1)
  return json({ ok: fatti.length > 0, m: fatti, scartati }, fatti.length ? 200 : 400);
}
async function ponteLeggi(url, env, chi) {
  const db = await ponteDb(env);
  if (!db) return json({ m: [], ultimo: 0 });
  const dopo = Math.max(0, Number(url.searchParams.get("dopo")) || 0);
  const r = await db.prepare("SELECT id, da, agg, m FROM ponte WHERE agg > ? ORDER BY agg LIMIT ?").bind(dopo, PONTE_PAGINA).all();
  const righe = r.results || [], out = [], lim = ponteNomiLim();
  let ultimo = dopo;
  for (const row of righe) {
    ultimo = Math.max(ultimo, row.agg);
    const m = JSON.parse(row.m);
    if (ponteScaduto(m, lim)) continue; // elenco ospiti oltre 10 giorni: la pulizia notturna lo cancella
    let agg = row.agg;
    // l'altra app lo sta leggendo adesso: per chi l'ha mandato diventa «arrivato» (conferma vera, non del telefono)
    if (row.da !== chi && m.stato === "inviato") {
      m.stato = "arrivato";
      m.arrivato = new Date().toISOString();
      await db.prepare("UPDATE ponte SET agg = " + PONTE_AGG + ", m = ? WHERE id = ?").bind(Date.now(), JSON.stringify(m), row.id).run();
      agg = await ponteAgg(db, row.id);
    }
    // i nomi degli ospiti non tornano a chi li ha mandati (D63): del suo «oggi» l'hotel rivede solo lo stato
    if (row.da === chi && m.tipo === "oggi") m.dati = {};
    out.push(Object.assign(m, { agg }));
  }
  return json({ ponte: "jona", m: out, quanti: out.length, ultimo, ancora: righe.length === PONTE_PAGINA });
}
async function ponteStato(request, env, chi, id) {
  const db = await ponteDb(env);
  if (!db) return json({ errore: "server senza database" }, 503);
  const body = await request.json().catch(() => null);
  const stato = body && body.stato;
  if (!(stato in PONTE_RANGO) && stato !== "annullato") return json({ errore: "stato non valido" }, 400);
  const row = await db.prepare("SELECT da, m FROM ponte WHERE id = ?").bind(id).first();
  if (!row) return json({ errore: "messaggio non trovato" }, 404);
  const m = JSON.parse(row.m);
  // «visto» e «fatto» li dice chi lo riceve, «annullato» solo chi l'ha mandato
  if (stato === "annullato" ? row.da !== chi : row.da === chi) return json({ errore: "stato non permesso" }, 403);
  if (m.stato === "annullato" || (stato !== "annullato" && PONTE_RANGO[stato] <= (PONTE_RANGO[m.stato] || 0))) return json({ ok: true, stato: m.stato });
  m.stato = stato;
  m.statoDa = { chi: ponteTxt(body.chi, 64), nome: ponteTxt(body.nome, 40), quando: new Date().toISOString() };
  await db.prepare("UPDATE ponte SET agg = " + PONTE_AGG + ", m = ? WHERE id = ?").bind(Date.now(), JSON.stringify(m), id).run();
  return json({ ok: true, stato, agg: await ponteAgg(db, id) });
}
// pulizia notturna: oltre 30 giorni dall'ultimo cambio, elenchi ospiti oltre 10 giorni dal loro giorno, tetto di righe
async function ponteNotte(env) {
  const db = await ponteDb(env);
  if (!db) return;
  await db.prepare("DELETE FROM ponte WHERE agg < ?").bind(Date.now() - PONTE_GIORNI * 864e5).run();
  const lim = ponteNomiLim(), r = await db.prepare("SELECT id, m FROM ponte WHERE json_extract(m, '$.tipo') = 'oggi'").all();
  for (const row of r.results || []) if (ponteScaduto(JSON.parse(row.m), lim)) await db.prepare("DELETE FROM ponte WHERE id = ?").bind(row.id).run();
  await db.prepare("DELETE FROM ponte WHERE id NOT IN (SELECT id FROM ponte ORDER BY agg DESC LIMIT ?)").bind(PONTE_TETTO).run();
}
async function ponte(request, env, url) {
  const chi = await ponteChi(request, env);
  // 401 = chiave o gettone mancante o non valido (si riprova dopo); 403 resta per «stato non permesso» (D63)
  if (!chi) return json({ errore: "Non autorizzato: chiave o gettone mancante o non valido" }, 401);
  if (url.pathname === "/ponte/messaggi" && request.method === "POST") return await ponteManda(request, env, chi);
  if (url.pathname === "/ponte/messaggi" && request.method === "GET") return await ponteLeggi(url, env, chi);
  const s = url.pathname.match(/^\/ponte\/messaggi\/([A-Za-z0-9_-]{6,80})\/stato$/);
  if (s && request.method === "POST") return await ponteStato(request, env, chi, s[1]);
  return json({ errore: "Non trovato" }, 404);
}

export default {
  async scheduled(event, env, ctx) {
    if (event && event.cron === PROM_CRON) return ctx.waitUntil(promTick(env).catch(() => {}).then(() => agTickSrv(env)).catch(() => {}).then(() => turTickSrv(env)));
    ctx.waitUntil(algPulizia(env));
    ctx.waitUntil(motori(env).then(m => m && m.aggiorna()).catch(() => {})); // motori di Gemini: elenco, esami, chiave e riserva
    ctx.waitUntil(invDb(env).then(db => db && db.prepare("DELETE FROM inviti WHERE scade < ?").bind(Date.now()).run()));
    ctx.waitUntil(errDb(env).then(db => db && db.prepare("DELETE FROM err WHERE t < ?").bind(Date.now() - ERR_GIORNI * 864e5).run()));
    ctx.waitUntil(ponteNotte(env));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    try {
      if (url.pathname === "/salute") return json({ ok: true, servizio: "jona-notifiche", push: !!env.VAPID_JWK, promemoria: algDbs(env).length > 0, gemini: !!env.GEMINI_KEY, allegati: algDbs(env).length, ponte: !!env.PONTE_KEY });
      if (url.pathname === "/chiave" && request.method === "GET") return json({ chiave: (await vapid(env)).pub });
      if (url.pathname === "/gemini" && request.method === "POST") return await gemini(request, env);
      if (url.pathname === "/inviti" && request.method === "POST") return await invCrea(request, env);
      if (url.pathname.startsWith("/invito/") && request.method === "GET") return await invLeggi(url.pathname.slice(8), env, request.headers.get("cf-connecting-ip") || "");
      if (url.pathname === "/richiesta" && request.method === "POST") return await richiesta(request, env);
      if (url.pathname === "/promemoria" && request.method === "POST") return await promSalva(request, env);
      if (url.pathname === "/agenda" && request.method === "POST") return await agSalva(request, env);
      if (url.pathname === "/turni" && request.method === "POST") return await turSalva(request, env);
      if (url.pathname.startsWith("/allegati")) {
        const uid = await membro(request, env);
        if (!uid) return algErr("Telefono non collegato al ristorante", 403);
        if (url.pathname === "/allegati" && request.method === "POST") return await algSalva(request, env, uid);
        if (url.pathname === "/allegati/spazio" && request.method === "GET") return json(await algSpazio(env));
        if (request.method === "GET") return await algLeggi(url.pathname.slice(10), env);
      }
      if (url.pathname.startsWith("/ponte/")) return await ponte(request, env, url);
      if (url.pathname === "/errori") {
        const uid = await membro(request, env);
        if (!uid) return json({ errore: "Telefono non collegato al ristorante" }, 403);
        if (request.method === "POST") return await errSalva(request, env, uid);
        if (request.method === "GET") return await errLeggi(env);
      }
      if (url.pathname === "/invia" && request.method === "POST") {
        const body = await request.json().catch(() => null);
        if (!body) return json({ errore: "richiesta non valida" }, 400);
        return json(await send(env, body));
      }
    } catch (e) {
      return json({ errore: String(e.message || e) }, 500);
    }
    return new Response("Non trovato", { status: 404, headers: CORS });
  },
};
