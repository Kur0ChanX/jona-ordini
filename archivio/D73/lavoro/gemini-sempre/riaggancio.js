// Riaggancio automatico dei motori di Gemini. Modulo generico: nessun nome, testo o dato di un progetto.
// Gira dove c'è `fetch`: Cloudflare Worker, Firebase Functions, Node 18+. Sempre sul server, mai nel telefono (la chiave).
//
// Cosa fa da solo
// - chiede a Google l'elenco dei motori e prova quelli nuovi con un esame (una foto dal testo noto, o l'esame del progetto);
// - motore spento: la stessa richiesta passa al successivo; motore occupato o lento: va in fondo alla fila per un po';
// - motore spostato da Google su un altro (`modelVersion`): lo riesamina, e lo toglie se ora è a pagamento o Lite;
// - motore che va in pensione (`modelStatus`): cambia prima che si spenga;
// - Google fermo o chiave rifiutata: usa le riserve del progetto, in ordine, e le prova ogni settimana;
// - avvisa una volta sola a ogni fatto.
//
// Il progetto passa
//   chiave    la chiave, dal gestore dei segreti
//   leggi()   lo stato salvato (oggetto) o null · scrivi(stato) lo salva
//   avvisa(x) x.tipo: motore, spostato, pensione, nuovo, chiave, legge-male, riserva, riserva-rotta, fermo
//   riserve   [{ nome, usa(corpo) }]: motori fuori da Google; rispondono nel formato di Gemini, o null
//   carta     false = chiave senza metodo di pagamento. true o null (non si sa) = entrano solo i nomi di AMMESSI
//   lite      true = ammette i motori Lite, per ultimi (solo testi semplici: leggono peggio le foto)
//   esame     { corpo, giusto(testo, risposta) }: l'esame vero del progetto (es. ricerca, JSON). Senza: la foto di prova
// Lavori molto diversi (foto, ricerca, traduzione) = un riaggancio per lavoro, ognuno con la sua memoria e il suo esame.

const API = "https://generativelanguage.googleapis.com/v1beta/";
// livello leggero e gratuito, letto nelle pagine ufficiali il 23/12/2026; l'ordine è la preferenza
export const AMMESSI = ["gemini-flash-latest", "gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.6-flash"];
export const LEGGERI = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite"];
// livelli a pagamento o troppo lenti
const PAGA = /(^|-)(pro|carbon|neon|argon)(-|$)/;
// mai: quelli sopra, di prova o fatti per altro (immagini, voce, dal vivo…)
const MAI = /(^|-)(pro|carbon|neon|argon|preview|exp|experimental|image|imagen|nano|banana|omni|tts|audio|live|transcribe|translate|embedding|robotics|computer|customtools|veo|lyria|gemma|aqa|learnlm)(-|$)/;
const MIN = 60000, GIORNO = 1440 * MIN;
export const LIMITI = { esamiAlGiorno: 3, esamiSenzaMotori: 8, esameMs: 20000, elencoMs: 10000, elencoOgni: GIORNO, riprovaElenco: 10 * MIN, riesame: 7 * GIORNO, bocciato: 7 * GIORNO, morto: 30 * GIORNO, tentativi: 4, riprova503: 2500, pausaLento: 3 * MIN, pausaMinuto: MIN, pausaQuota: 60 * MIN };
const FOTO = "iVBORw0KGgoAAAANSUhEUgAAAcwAAAC+AQAAAACQPQJVAAAE5klEQVR42u2ZP4gcVRzHP28yyU6CZgcMcsWRfUUUiQghVcDgjeGK8wpJs6RNk0ZB1oBwRfDeSYqrzIIgYuNpFa+xMkQIyRwe3BYWiRY2B879UQI2syfo7PF2fhYze38C2TdcY+FMs8PsfN7vN29+8+b7nZ8Sjrj1PY681WiN1miN1ughdMEMlKaPUnoVgBXoocUxrojkNDOOSToPrRUREWFK1vJWxpQ8f0s9YPdMRjsHZk9GxXhnEsivP7362JVw9v4DlhN24u9fXloDkNcBy8Z3Y/P1AWU2oXngYB6FMDA95lxRU5oQsA3QLQ53ICVmxoVuFrsqAXwDWAP8wSIXXKhPANADRO/9ExNWKglDBh3AiwE2gC+qVZNvUAePLkVIxUK0hsd0M8ijBODLhFxXQWN81BWIoAx+I8Um0Pdd9zXCwgsCYMtLD1GpK6pfXuvFj9CTBVSmMwdeVOVa27CiAWVGY16GF5dcqAVDmpNDRgZABmdJ3QlrsoA52hZUeweAAJoYN5qjILLnb0K63AN8E0JQJjA2YSEFi2mAx+TeoOYyiQsNzTdwNgNG58ZdIM6Zdi0w1m9k0u9LNt9akw0RyYOWrOWtNGy6FhjPToCU9zgEVKZBpUHqfOiUSSC4OXrwgJUYmDuxEI9DVS1qa7RGa7RGa7RGn49uM5zX3GYlGkbD+QgIWYAVD6WMO2qKT9QbiYRQTARiKiZ8a3jKljJkN80nEry78bczDhmyJfatpjSyqQ3btB+3RNKv7HxL1vKWZA4ZAkSXmCRuAmj4q2NNCiplUCHhWPyMwNwv1FYXDBCyUwG9ju0DtwCY6DRKy5JUQB8w7eFTqtjuyPCsVpnhfB2IP91zSIUPCdzow3c5B14khUwsPVY42hmHXontLcjjRdBAp/RKop3aH2bw1yc9bhdjddmNYEhepZoeqXW9f2aHzDDwNVGVacrOgRd9Epcz3AeIramAThsLeWySMuomHL82tphGaBzv+DlEajTDP4F3d7znGNWwx3qIxXTKGS7uymaVaYpWzwkYU7iMbnlX/CpojMVklFPayYvfXhVUJdtB/ARTeJWu3avl8Wh+3uRRMHnixyulofrzBi9dB+T3z8z4apJfY0/hq7wJIQn8bc1iE8B+MOWeYbrrxB1MgIbE5clqx1GjNVqjNVqjNepCF1Q4CIoGxzYD5QGiB5qh0v3IGfXpACiFngfk+uk2QPp4vCB4xV/6OjKzj4oIsycBkq2H0D61lY13HHJHGnZKWrIoW6XHyFprfclE7mw5HceEd1jlD3SvgW9wy0spvprvyyQvIcMawtMutPzI7+8FSSEYL/MOiB9zSK5vawajL/luKc2owQHQSy4BC6KlAvqs8bM/g3mbkxXQ+6MGh/KBrn5jGl77LfnHhdqDDQ4fRCf4cA3tjOpDPGpwtK8CEb/co2E+5B+3z2GGssGxDOTo1fcASSpe636Dw5okaAAD7Y4aE+w3OAB1DIBGolxRPTCg2geezi4GVIWSSAghXR4lfPzeZAezW6maUuFgg8N7p3go6Oy4UJXtag65a51lA+a74xx3GfWHmQh88vy8mX0VIHnzCbc/5+K0c5VIlEhrTfoJl1AiIq3kWJYznzTdq8TpZ7yUnphELZjwwpEch6gjO478P3lxDI+OnqjfrzVaozVaozX6v0b/BZp8dnOEH2LhAAAAAElFTkSuQmCC";
const giorno = t => new Date(t).toISOString().slice(0, 10);
export const vuoto = () => ({ v: 2, uso: "", buoni: [], bocciati: {}, morti: {}, pausa: {}, esaminati: {}, versione: {}, pensione: {}, visti: [], senzaPensiero: {}, esami: { g: "", n: 0 }, riserveT: 0, elencoT: 0, chiave: { ok: true, t: 0 }, avvisati: {} });

// che cosa vuol dire una risposta di Google: ok · spento (motore finito) · chiave (rifiutata) · pensiero (parametro non accettato) · occupato · richiesta
export function diagnosi(st, msg = "") {
  if (st >= 200 && st < 300) return "ok";
  const m = String(msg).toLowerCase();
  if (st === 401 || /api key|api_key|reported as leaked|unauthenticated|consumer .*suspended|billing|location is not supported/.test(m) && st !== 429) return "chiave"; // chiave o progetto fermato da Google
  if (/credits? (is|are|has been|have been)? ?(depleted|exhausted)|no credits/.test(m)) return "chiave"; // credito prepagato finito: Google ferma tutto
  if (st === 404 || st === 410 || /no longer available|is not found|not supported for generatecontent|has been (shut|retired)/.test(m)) return "spento";
  if (st === 403) return /model/.test(m) ? "spento" : "chiave";
  if (st === 400 && /thinking/.test(m)) return "pensiero";
  if (st === 429 && /limit: ?0(?!\d)/.test(m)) return "spento"; // motore senza quota gratuita per questa chiave
  if (st === 400) return "richiesta";
  return "occupato"; // 429, 5xx, rete, tempo scaduto
}
const aspetta = ms => new Promise(ok => setTimeout(ok, ms));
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
export function candidati(ids, carta, lite = false) {
  const g = ids.filter(i => /^gemini-/.test(i) && !MAI.test(i)), noti = [...AMMESSI, ...LEGGERI], eLite = i => /lite/.test(i);
  const nuovi = g.filter(i => !noti.includes(i) && !/^gemini-[12](\.|-)/.test(i)), entra = carta === false;
  return {
    ordine: [...AMMESSI.filter(i => g.includes(i)), ...(entra ? nuovi.filter(i => !eLite(i)) : []), ...(lite ? LEGGERI.filter(i => g.includes(i)) : []), ...(entra && lite ? nuovi.filter(eLite) : [])],
    ignoti: entra ? [] : nuovi.filter(i => lite || !eLite(i)),
  };
}
const ESAME = {
  corpo: { contents: [{ role: "user", parts: [{ text: "Trascrivi il testo della foto, riga per riga, senza aggiungere altro." }, { inline_data: { mime_type: "image/png", data: FOTO } }] }], generationConfig: { thinkingConfig: { thinkingLevel: "minimal" } } },
  giusto: x => /orata\W+6\W*kg/i.test(x) && /limoni\W+12\W*pz/i.test(x) && /48[.,]50/.test(x),
};

export function riaggancio({ chiave, leggi, scrivi, avvisa = async () => {}, riserve = [], carta = null, lite = false, esame = ESAME, f = fetch, ora = () => Date.now() }) {
  const carica = async () => Object.assign(vuoto(), await Promise.resolve().then(leggi).catch(() => null) || {});
  const salva = s => Promise.resolve().then(() => scrivi(s)).catch(() => {}); // una memoria che non scrive non ferma la risposta
  const dillo = async (s, k, x) => { if (s.avvisati[k]) return; s.avvisati[k] = ora(); await Promise.resolve().then(() => avvisa(x)).catch(() => { delete s.avvisati[k]; }); }; // non consegnato = si riprova
  const chiaveKo = async (s, st, msg) => { s.chiave = { ok: false, st, msg: String(msg).slice(0, 160), t: ora() }; await dillo(s, "chiave", { tipo: "chiave", st, msg: s.chiave.msg }); };
  const chiaveOk = s => { if (!s.chiave.ok) delete s.avvisati.chiave; s.chiave = { ok: true, t: ora() }; };
  const usa = async (s, id) => { if (s.uso === id) return; const da = s.uso; s.uso = id; if (da) { delete s.avvisati["m|" + da]; await dillo(s, "m|" + id, { tipo: "motore", da, a: id }); } };
  const togli = (s, id, dove) => { dove[id] = ora(); s.buoni = s.buoni.filter(x => x !== id); };
  // in uso, poi gli altri buoni; chi è in pausa va in fondo, non fuori: se è l'unico rimasto si prova lo stesso
  const vivi = s => [...new Set([s.uso, ...s.buoni])].filter(i => i && !s.morti[i] && !s.bocciati[i]);
  const fila = s => { const p = i => (s.pausa[i] || 0) > ora(); return [...vivi(s).filter(i => !p(i)), ...vivi(s).filter(p)]; };
  const vietato = v => (carta !== false && PAGA.test(v)) || (!lite && /lite/.test(v));
  const ferma = (s, id, r) => { s.pausa[id] = ora() + (r.st !== 429 ? LIMITI.pausaLento : /per ?day|daily|quota_exceeded/i.test(r.msg + JSON.stringify((r.j.error || {}).details || "")) ? LIMITI.pausaQuota : LIMITI.pausaMinuto); };
  // cosa dice Google del motore che ha risposto davvero. Risponde false se non va più usato
  async function guarda(s, id, j) {
    const v = String(j.modelVersion || "").replace(/^models\//, ""), p = j.modelStatus || {};
    if (v && s.versione[id] !== v) {
      const da = s.versione[id]; s.versione[id] = v; delete s.pensione[id];
      if (da) { s.esaminati[id] = 0; await dillo(s, "v|" + id + "|" + v, { tipo: "spostato", id, da, a: v }); }
    }
    if ((p.retirementTime || /LEGACY|RETIRED/.test(p.modelStage || "")) && !s.pensione[id]) { s.pensione[id] = p.retirementTime || "senza data"; await dillo(s, "p|" + id, { tipo: "pensione", id, quando: s.pensione[id] }); }
    return !(v && vietato(v));
  }
  // un esame: "ok", "male" (legge male o motore vietato), oppure la diagnosi dell'errore
  // 503 = Google sovraccarico, va e viene in pochi secondi (visto dal vivo il 23/12/2026): di notte si riprova due volte, e non consuma l'esame
  async function esamina(s, id, calma = true) {
    s.esami.n++;
    let r = await prova(id, esame.corpo, chiave, LIMITI.esameMs, f, s);
    for (let i = 0; calma && r.st === 503 && i < 2; i++) { await aspetta(LIMITI.riprova503); r = await prova(id, esame.corpo, chiave, LIMITI.esameMs, f, s); }
    if (r.st === 503) s.esami.n--;
    const d = diagnosi(r.st, r.msg);
    if (d === "chiave") await chiaveKo(s, r.st, r.msg);
    if (d !== "ok") return d;
    let ok = false; try { ok = !!esame.giusto(testo(r.j), r.j); } catch (e) { /* risposta senza la forma attesa */ }
    ok = await guarda(s, id, r.j) && ok;
    if (ok) s.esaminati[id] = ora();
    return ok ? "ok" : "male";
  }

  // elenco + esami: una volta al giorno dal cron, o subito quando i motori buoni finiscono (`forza`)
  async function aggiorna(forza = false, s0 = null, entro = Infinity) {
    const s = s0 || await carica(), t = ora();
    if (t - s.elencoT < (forza ? LIMITI.riprovaElenco : LIMITI.elencoOgni)) return s;
    s.elencoT = t;
    for (const [m, d] of [[s.bocciati, LIMITI.bocciato], [s.morti, LIMITI.morto], [s.pausa, 0], [s.avvisati, 90 * GIORNO]]) for (const k in m) if (t - m[k] > d) delete m[k];
    if (s.esami.g !== giorno(t)) s.esami = { g: giorno(t), n: 0 };
    const e = await elenco(chiave, f), d = diagnosi(e.st, e.msg);
    if (d === "chiave") await chiaveKo(s, e.st, e.msg);
    if (d === "ok") {
      chiaveOk(s);
      const { ordine, ignoti } = candidati(e.ids, carta, lite);
      // un motore sparito dall'elenco non è per forza spento: si toglie solo quando risponde «spento»
      for (const id of ignoti) if (!s.visti.includes(id)) await dillo(s, "n|" + id, { tipo: "nuovo", id });
      s.visti = [...new Set([...s.visti, ...e.ids.filter(i => /^gemini-/.test(i))])].slice(-200);
      for (const id of ordine) {
        if (s.esami.n >= (vivi(s).length ? LIMITI.esamiAlGiorno : LIMITI.esamiSenzaMotori) || !s.chiave.ok) break;
        if (forza && (vivi(s).length || entro - Date.now() < LIMITI.esameMs)) break; // c'è una persona che aspetta: basta il primo buono
        if (s.buoni.includes(id) || s.bocciati[id] || s.morti[id]) continue;
        const r = await esamina(s, id, !forza);
        if (r === "ok") s.buoni.push(id); else if (r === "spento") s.morti[id] = t; else if (r === "male" || r === "richiesta") s.bocciati[id] = t;
      }
      // riesame di quello in uso: ogni 7 giorni, o subito se Google lo ha spostato. Due letture sbagliate di fila = si cambia
      if (!forza && s.uso && vivi(s).includes(s.uso) && t - (s.esaminati[s.uso] || 0) >= LIMITI.riesame && s.chiave.ok) {
        const male = x => x === "male" || x === "richiesta";
        let r = await esamina(s, s.uso); if (male(r)) r = await esamina(s, s.uso);
        if (r === "spento") togli(s, s.uso, s.morti);
        if (male(r)) {
          if (vivi(s).length > 1 || riserve.length) togli(s, s.uso, s.bocciati);
          await dillo(s, "x|" + s.uso + "|" + giorno(t), { tipo: "legge-male", id: s.uso });
        }
      }
      const pos = i => { const n = ordine.indexOf(i); return (s.pensione[i] ? 1000 : 0) + (n < 0 ? 999 : n); };
      s.buoni.sort((a, b) => pos(a) - pos(b));
      const primo = vivi(s).filter(i => i !== s.uso)[0];
      if (primo && (!vivi(s).includes(s.uso) || (s.pensione[s.uso] && !s.pensione[primo]))) await usa(s, primo);
    }
    // le riserve si provano ogni settimana: una riserva mai provata non è una riserva
    if (!forza && riserve.length && t - s.riserveT >= LIMITI.riesame) {
      s.riserveT = t;
      for (const x of riserve) {
        const j = await Promise.resolve().then(() => x.usa(esame.corpo)).catch(() => null);
        let ok = false; try { ok = !!j && !!esame.giusto(testo(j), j); } catch (e2) { /* come sopra */ }
        if (ok) delete s.avvisati["r|" + x.nome]; else await dillo(s, "r|" + x.nome, { tipo: "riserva-rotta", nome: x.nome });
      }
    }
    await salva(s);
    return s;
  }

  // la richiesta vera: motore in uso → altri buoni → elenco nuovo → riserve (`riserve: false` = le prova chi chiama).
  // Risponde { ok, j, motore, riserva } (j nel formato di Gemini) o { ok: false, st, msg }
  async function chiama(corpo, { ms = 60000, totale = 85000, riserve: conRiserve = true } = {}) {
    const fine = Date.now() + totale, s = await carica(), prima = JSON.stringify(s), provati = new Set();
    let ultimo = { st: 503, msg: "nessun motore disponibile" }, sbagliata = 0, pieni = [];
    const giro = async () => {
      for (const id of fila(s)) {
        const resto = Math.min(ms, fine - Date.now());
        if (provati.has(id) || provati.size >= LIMITI.tentativi || resto < 3000) continue;
        provati.add(id);
        const r = await prova(id, corpo, chiave, resto, f, s), d = diagnosi(r.st, r.msg);
        if (d === "ok") {
          if (!s.chiave.ok) chiaveOk(s);
          delete s.pausa[id];
          if (!await guarda(s, id, r.j)) togli(s, id, s.bocciati); // questa risposta vale, dalla prossima si cambia
          else if (!s.uso || !vivi(s).includes(s.uso)) await usa(s, id);
          return { ok: true, j: r.j, motore: id, riserva: false };
        }
        ultimo = { st: r.st || 504, msg: r.msg };
        if (d === "richiesta") { if (++sbagliata > 1 || vivi(s).length < 2) return Object.assign({ ok: false }, ultimo); continue; } // due motori d'accordo = è sbagliata la domanda
        if (d === "chiave") { await chiaveKo(s, r.st, r.msg); return null; }
        if (r.st === 503) pieni.push(id);
        if (d === "spento") togli(s, id, s.morti); else ferma(s, id, r);
      }
      return null;
    };
    let esito = await giro();
    // sovraccarico: un secondo giro sugli stessi motori dopo pochi secondi, prima delle riserve
    if (!esito && pieni.length && s.chiave.ok && fine - Date.now() > LIMITI.riprova503 + 8000) { await aspetta(LIMITI.riprova503); pieni.forEach(i => provati.delete(i)); esito = await giro(); }
    // nessun motore vivo: elenco nuovo ed esami adesso (al massimo ogni 10 minuti). Vivi ma occupati: si passa alle riserve
    if (!esito && !vivi(s).length) { await aggiorna(true, s, fine); esito = await giro(); }
    for (const x of esito || !conRiserve ? [] : riserve) {
      const j = await Promise.resolve().then(() => x.usa(corpo)).catch(() => null);
      if (j) { esito = { ok: true, j, motore: x.nome, riserva: true }; await dillo(s, "ris|" + giorno(ora()), { tipo: "riserva", nome: x.nome, perche: ultimo.msg }); break; }
    }
    if (!esito && conRiserve) await dillo(s, "fermo|" + giorno(ora()), { tipo: "fermo", st: ultimo.st, msg: String(ultimo.msg).slice(0, 160) });
    if (JSON.stringify(s) !== prima) await salva(s);
    return esito || Object.assign({ ok: false }, ultimo);
  }
  return { aggiorna, chiama, stato: carica };
}
