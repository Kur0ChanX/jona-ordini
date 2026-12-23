// Riaggancio automatico dei motori di Gemini (D72, richiesta del 23/12/2026: «non voglio interruzioni di servizio»).
// Modulo generico: nessun nome, testo o dato di un progetto. NON ancora collegato a index.js (lo sarà nella v130).
//
// Cosa fa: chiede a Google l'elenco dei motori della chiave, prova quelli nuovi con una foto dal testo noto e tiene in
// ordine quelli che leggono giusto. Quando il motore in uso si spegne passa al successivo da solo; se Google non risponde
// o rifiuta la chiave usa la riserva del progetto. Avvisa una volta sola a ogni cambio.
//
// Il progetto passa: chiave, leggi() e scrivi(stato) per la memoria, avvisa({tipo, ...}), riserva(corpo) facoltativa.
// Soldi: un motore dal nome mai visto entra da solo SOLO con `carta: false` (chiave senza metodo di pagamento, non può
// spendere). Con una carta, o se non si sa, entrano solo i nomi di AMMESSI; per gli altri parte l'avviso «nuovo».

const API = "https://generativelanguage.googleapis.com/v1beta/";
// livello leggero e gratuito, letto nelle pagine ufficiali il 23/12/2026; l'ordine è la preferenza
export const AMMESSI = ["gemini-flash-latest", "gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.6-flash"];
// ultimi fra quelli di Google: i Lite leggono peggio le foto
export const LEGGERI = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite"];
// mai: a pagamento, di prova o fatti per altro (immagini, voce, dal vivo…)
const MAI = /(^|-)(pro|carbon|neon|argon|preview|exp|experimental|image|imagen|nano|banana|omni|tts|audio|live|translate|embedding|robotics|computer|customtools|veo|lyria|gemma|aqa|learnlm)(-|$)/;
const GIORNO = 864e5;
export const LIMITI = { esamiAlGiorno: 3, esameMs: 20000, elencoMs: 10000, elencoOgni: GIORNO, riprovaElenco: 10 * 60000, bocciato: 7 * GIORNO, morto: 30 * GIORNO, tentativi: 4 };
const FOTO = "iVBORw0KGgoAAAANSUhEUgAAAcwAAAC+AQAAAACQPQJVAAAE5klEQVR42u2ZP4gcVRzHP28yyU6CZgcMcsWRfUUUiQghVcDgjeGK8wpJs6RNk0ZB1oBwRfDeSYqrzIIgYuNpFa+xMkQIyRwe3BYWiRY2B879UQI2syfo7PF2fhYze38C2TdcY+FMs8PsfN7vN29+8+b7nZ8Sjrj1PY681WiN1miN1ughdMEMlKaPUnoVgBXoocUxrojkNDOOSToPrRUREWFK1vJWxpQ8f0s9YPdMRjsHZk9GxXhnEsivP7362JVw9v4DlhN24u9fXloDkNcBy8Z3Y/P1AWU2oXngYB6FMDA95lxRU5oQsA3QLQ53ICVmxoVuFrsqAXwDWAP8wSIXXKhPANADRO/9ExNWKglDBh3AiwE2gC+qVZNvUAePLkVIxUK0hsd0M8ijBODLhFxXQWN81BWIoAx+I8Um0Pdd9zXCwgsCYMtLD1GpK6pfXuvFj9CTBVSmMwdeVOVa27CiAWVGY16GF5dcqAVDmpNDRgZABmdJ3QlrsoA52hZUeweAAJoYN5qjILLnb0K63AN8E0JQJjA2YSEFi2mAx+TeoOYyiQsNzTdwNgNG58ZdIM6Zdi0w1m9k0u9LNt9akw0RyYOWrOWtNGy6FhjPToCU9zgEVKZBpUHqfOiUSSC4OXrwgJUYmDuxEI9DVS1qa7RGa7RGa7RGn49uM5zX3GYlGkbD+QgIWYAVD6WMO2qKT9QbiYRQTARiKiZ8a3jKljJkN80nEry78bczDhmyJfatpjSyqQ3btB+3RNKv7HxL1vKWZA4ZAkSXmCRuAmj4q2NNCiplUCHhWPyMwNwv1FYXDBCyUwG9ju0DtwCY6DRKy5JUQB8w7eFTqtjuyPCsVpnhfB2IP91zSIUPCdzow3c5B14khUwsPVY42hmHXontLcjjRdBAp/RKop3aH2bw1yc9bhdjddmNYEhepZoeqXW9f2aHzDDwNVGVacrOgRd9Epcz3AeIramAThsLeWySMuomHL82tphGaBzv+DlEajTDP4F3d7znGNWwx3qIxXTKGS7uymaVaYpWzwkYU7iMbnlX/CpojMVklFPayYvfXhVUJdtB/ARTeJWu3avl8Wh+3uRRMHnixyulofrzBi9dB+T3z8z4apJfY0/hq7wJIQn8bc1iE8B+MOWeYbrrxB1MgIbE5clqx1GjNVqjNVqjNepCF1Q4CIoGxzYD5QGiB5qh0v3IGfXpACiFngfk+uk2QPp4vCB4xV/6OjKzj4oIsycBkq2H0D61lY13HHJHGnZKWrIoW6XHyFprfclE7mw5HceEd1jlD3SvgW9wy0spvprvyyQvIcMawtMutPzI7+8FSSEYL/MOiB9zSK5vawajL/luKc2owQHQSy4BC6KlAvqs8bM/g3mbkxXQ+6MGh/KBrn5jGl77LfnHhdqDDQ4fRCf4cA3tjOpDPGpwtK8CEb/co2E+5B+3z2GGssGxDOTo1fcASSpe636Dw5okaAAD7Y4aE+w3OAB1DIBGolxRPTCg2geezi4GVIWSSAghXR4lfPzeZAezW6maUuFgg8N7p3go6Oy4UJXtag65a51lA+a74xx3GfWHmQh88vy8mX0VIHnzCbc/5+K0c5VIlEhrTfoJl1AiIq3kWJYznzTdq8TpZ7yUnphELZjwwpEch6gjO478P3lxDI+OnqjfrzVaozVaozX6v0b/BZp8dnOEH2LhAAAAAElFTkSuQmCC";
const giorno = t => new Date(t).toISOString().slice(0, 10);
export const vuoto = () => ({ v: 1, uso: "", buoni: [], bocciati: {}, morti: {}, visti: [], senzaPensiero: {}, esami: { g: "", n: 0 }, elencoT: 0, chiave: { ok: true, t: 0 }, avvisati: {} });

// che cosa vuol dire una risposta di Google: ok · spento (motore finito) · chiave (rifiutata) · pensiero (parametro non accettato) · occupato · richiesta
export function diagnosi(st, msg = "") {
  if (st >= 200 && st < 300) return "ok";
  const m = String(msg).toLowerCase();
  if (st === 401 || /api key|api_key|reported as leaked|unauthenticated|consumer .*suspended/.test(m)) return "chiave";
  if (st === 404 || /no longer available|is not found|not supported for generatecontent|has been (shut|retired)/.test(m)) return "spento";
  if (st === 403) return /model/.test(m) ? "spento" : "chiave";
  if (st === 400 && /thinking/.test(m)) return "pensiero";
  if (st === 429 && /limit: ?0(?!\d)/.test(m)) return "spento"; // motore senza quota gratuita per questa chiave
  if (st === 400) return "richiesta";
  return "occupato"; // 429, 5xx, rete, tempo scaduto
}
async function chiedi(id, corpo, chiave, ms, f) {
  try {
    const r = await f(API + "models/" + id + ":generateContent", { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": chiave }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(ms) });
    const j = await r.json().catch(() => ({}));
    return { st: r.status, j, msg: (j.error && j.error.message) || "" };
  } catch (e) { return { st: 0, j: {}, msg: "nessuna risposta" }; }
}
export const testo = j => ((((j || {}).candidates || [])[0] || {}).content || { parts: [] }).parts.filter(p => p && p.text && !p.thought).map(p => p.text).join("");
const conPensiero = (corpo, livello) => { const g = Object.assign({}, corpo.generationConfig); delete g.thinkingConfig; if (livello) g.thinkingConfig = { thinkingLevel: livello }; return Object.assign({}, corpo, { generationConfig: g }); };
// una domanda a un motore; se non accetta il livello di pensiero la rifà senza e se lo ricorda
async function prova(id, corpo, chiave, ms, f, s) {
  const t0 = Date.now(), r = await chiedi(id, s.senzaPensiero[id] ? conPensiero(corpo) : corpo, chiave, ms, f);
  if (diagnosi(r.st, r.msg) !== "pensiero" || s.senzaPensiero[id]) return r;
  s.senzaPensiero[id] = true;
  return await chiedi(id, conPensiero(corpo), chiave, Math.max(1000, ms - (Date.now() - t0)), f);
}
export async function elenco(chiave, f = fetch) {
  const out = []; let pag = "";
  for (let i = 0; i < 5; i++) {
    let r, j;
    try { r = await f(API + "models?pageSize=1000" + (pag ? "&pageToken=" + encodeURIComponent(pag) : ""), { headers: { "x-goog-api-key": chiave }, signal: AbortSignal.timeout(LIMITI.elencoMs) }); j = await r.json().catch(() => ({})); }
    catch (e) { return { st: 0, msg: "nessuna risposta", ids: [] }; }
    if (!r.ok) return { st: r.status, msg: (j.error && j.error.message) || "", ids: [] };
    for (const m of j.models || []) if ((m.supportedGenerationMethods || []).includes("generateContent")) out.push(String(m.name || "").replace(/^models\//, ""));
    pag = j.nextPageToken || ""; if (!pag) break;
  }
  return { st: 200, msg: "", ids: out };
}
// dall'elenco ai motori da provare, in ordine; `ignoti` = nomi mai visti che non entrano da soli
export function candidati(ids, carta) {
  const g = ids.filter(i => /^gemini-/.test(i) && !MAI.test(i)), noti = [...AMMESSI, ...LEGGERI];
  const nuovi = g.filter(i => !noti.includes(i) && !/^gemini-[12](\.|-)/.test(i)), lite = i => /lite/.test(i);
  return { ordine: [...AMMESSI.filter(i => g.includes(i)), ...(carta === false ? nuovi.filter(i => !lite(i)) : []), ...LEGGERI.filter(i => g.includes(i)), ...(carta === false ? nuovi.filter(lite) : [])], ignoti: carta === false ? [] : nuovi };
}
export async function esame(id, chiave, f, s) {
  const t0 = Date.now(), corpo = conPensiero({ contents: [{ role: "user", parts: [{ text: "Trascrivi il testo della foto, riga per riga, senza aggiungere altro." }, { inline_data: { mime_type: "image/png", data: FOTO } }] }], generationConfig: { temperature: 0 } }, "minimal");
  const r = await prova(id, corpo, chiave, LIMITI.esameMs, f, s), d = diagnosi(r.st, r.msg), x = testo(r.j);
  return { d, ms: Date.now() - t0, ok: d === "ok" && /orata\W+6\W*kg/i.test(x) && /limoni\W+12\W*pz/i.test(x) && /48[.,]50/.test(x) };
}

export function riaggancio({ chiave, leggi, scrivi, avvisa = async () => {}, riserva = null, carta = null, f = fetch, ora = () => Date.now() }) {
  const carica = async () => Object.assign(vuoto(), await leggi().catch(() => null) || {});
  const dillo = async (s, k, x) => { if (s.avvisati[k]) return; s.avvisati[k] = ora(); await Promise.resolve(avvisa(x)).catch(() => {}); };
  const chiaveKo = async (s, st, msg) => { s.chiave = { ok: false, st, msg: String(msg).slice(0, 160), t: ora() }; await dillo(s, "chiave", { tipo: "chiave", st, msg: s.chiave.msg }); };
  const chiaveOk = s => { if (!s.chiave.ok) delete s.avvisati.chiave; s.chiave = { ok: true, t: ora() }; };
  const usa = async (s, id) => { if (s.uso === id) return; const da = s.uso; s.uso = id; if (da) { delete s.avvisati["m|" + da]; await dillo(s, "m|" + id, { tipo: "motore", da, a: id }); } };
  const fila = s => [...new Set([s.uso, ...s.buoni])].filter(i => i && !s.morti[i]);

  // elenco + esami: una volta al giorno dal cron, o subito quando i motori buoni finiscono (`forza`)
  async function aggiorna(forza = false, s0 = null) {
    const s = s0 || await carica(), t = ora();
    if (t - s.elencoT < (forza ? LIMITI.riprovaElenco : LIMITI.elencoOgni)) return s;
    s.elencoT = t;
    for (const [m, d] of [[s.bocciati, LIMITI.bocciato], [s.morti, LIMITI.morto]]) for (const k in m) if (t - m[k] > d) delete m[k];
    const e = await elenco(chiave, f), d = diagnosi(e.st, e.msg);
    if (d === "chiave") await chiaveKo(s, e.st, e.msg);
    if (d === "ok") {
      chiaveOk(s);
      const { ordine, ignoti } = candidati(e.ids, carta);
      // un motore sparito dall'elenco non è per forza spento: Google spesso lo reindirizza. Si toglie solo quando risponde «spento»
      for (const id of ignoti) if (!s.visti.includes(id)) await dillo(s, "n|" + id, { tipo: "nuovo", id });
      s.visti = [...new Set([...s.visti, ...e.ids.filter(i => /^gemini-/.test(i))])].slice(-200);
      if (s.esami.g !== giorno(t)) s.esami = { g: giorno(t), n: 0 };
      for (const id of ordine) {
        if (s.esami.n >= LIMITI.esamiAlGiorno) break;
        if (s.buoni.includes(id) || s.bocciati[id] || s.morti[id]) continue;
        s.esami.n++;
        const r = await esame(id, chiave, f, s);
        if (r.d === "chiave") { await chiaveKo(s, 403, "rifiutata durante l'esame"); break; }
        if (r.ok) s.buoni.push(id); else if (r.d === "spento") s.morti[id] = t; else if (r.d !== "occupato") s.bocciati[id] = t;
      }
      s.buoni.sort((a, b) => { const p = i => { const n = ordine.indexOf(i); return n < 0 ? 999 : n; }; return p(a) - p(b); });
      if (!fila(s).includes(s.uso) && fila(s).length) await usa(s, fila(s)[0]);
    }
    await scrivi(s);
    return s;
  }

  // la richiesta vera: motore in uso → altri buoni → elenco nuovo → riserva. Risponde {ok, j, motore} o {ok:false, st, msg}
  async function chiama(corpo, { ms = 60000, totale = 85000 } = {}) {
    const fine = Date.now() + totale; let s = await carica(), cambiato = false, ultimo = { st: 503, msg: "nessun motore disponibile" }, provati = new Set();
    for (let giro = 0; giro < 2 && s.chiave.ok !== false || giro === 0; giro++) {
      for (const id of fila(s)) {
        const resto = Math.min(ms, fine - Date.now());
        if (provati.has(id) || provati.size >= LIMITI.tentativi || resto < 3000) continue;
        provati.add(id);
        const r = await prova(id, corpo, chiave, resto, f, s), d = diagnosi(r.st, r.msg);
        if (d === "ok") { if (!s.chiave.ok) { chiaveOk(s); cambiato = true; } if (s.uso !== id && s.morti[s.uso]) { await usa(s, id); cambiato = true; } if (!s.uso) { s.uso = id; cambiato = true; } if (cambiato || s.senzaPensiero[id]) await scrivi(s); return { ok: true, j: r.j, motore: id }; }
        ultimo = { st: r.st || 504, msg: r.msg };
        if (d === "richiesta") { if (cambiato) await scrivi(s); return Object.assign({ ok: false }, ultimo); } // colpa della domanda, non del motore
        if (d === "chiave") { await chiaveKo(s, r.st, r.msg); cambiato = true; break; }
        if (d === "spento") { s.morti[id] = ora(); s.buoni = s.buoni.filter(x => x !== id); cambiato = true; }
      }
      if (!s.chiave.ok || giro || fila(s).some(i => !provati.has(i)) || fila(s).length) break; // ci sono motori vivi ma occupati: niente elenco nuovo
      s = await aggiorna(true, s); cambiato = true;
    }
    if (cambiato) await scrivi(s);
    if (riserva && fine - Date.now() > 3000) { const x = await Promise.resolve(riserva(corpo)).catch(() => null); if (x) return { ok: true, j: x, motore: "riserva" }; }
    return Object.assign({ ok: false }, ultimo);
  }
  return { aggiorna, chiama, stato: carica };
}
