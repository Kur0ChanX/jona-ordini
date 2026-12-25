// Riaggancio automatico dei motori di Gemini. Modulo generico: nessun nome, testo o dato di un progetto.
// Gira dove c'è `fetch`: Cloudflare Worker, Firebase Functions, Node 18+. Sempre sul server, mai nel telefono (la chiave).
//
// Cosa fa da solo
// - chiede a Google l'elenco dei motori e prova quelli nuovi con un esame (una foto dal testo noto, o l'esame del progetto);
// - usa sempre il Flash più nuovo: un motore uscito dopo il primo giro va in cima se passa due esami di fila;
// - motore lento: due richieste vere oltre `lentoMs` di fila e passa dietro; torna in cima da solo dopo 3 notti di esami veloci, o almeno pari a quelli del motore in uso (poi 6, 12… se ci ricasca);
// - mette lui il livello di pensiero (`pensiero`), uguale per tutti: chi chiama non deve sapere che cosa accetta ogni motore;
// - motore spento: la stessa richiesta passa al successivo; motore occupato o lento: va in fondo alla fila per un po';
// - motore spostato da Google su un altro (`modelVersion`): lo riesamina, e lo toglie se ora è un Pro o un Lite;
// - motore che va in pensione (`modelStatus`): cambia prima che si spenga;
// - Google fermo o chiave rifiutata: usa le riserve del progetto, in ordine, e le prova ogni settimana;
// - avvisa una volta sola a ogni fatto.
//
// Il progetto passa
//   chiave    la chiave, dal gestore dei segreti
//   leggi()   lo stato salvato (oggetto) o null · scrivi(stato) lo salva
//   avvisa(x) x.tipo: motore (quello di prima non va più), migliore (ce n'è uno più nuovo, che legge bene ed è veloce), lento, spostato, pensione, nuovo, chiave, legge-male, riserva, riserva-rotta, fermo
//   riserve   [{ nome, usa(corpo) }]: motori fuori da Google; rispondono nel formato di Gemini, o null
//   carta     false = chiave senza metodo di pagamento. true o null (non si sa) = entrano solo i nomi di AMMESSI
//   pensiero  "medium" di partenza; null = lascia quello scritto nella richiesta
//   lenti     motori buoni ma lenti alla partenza (LENTI): si comincia dagli altri
//   lite      true = ammette i motori Lite, per ultimi (solo testi semplici: leggono peggio le foto)
//   esame     { corpo, giusto(testo, risposta) }: l'esame vero del progetto (es. ricerca, JSON). Senza: la fattura di prova
// Lavori molto diversi (foto, ricerca, traduzione) = un riaggancio per lavoro, ognuno con la sua memoria e il suo esame.

const API = "https://generativelanguage.googleapis.com/v1beta/";
// livello leggero e gratuito, letto nelle pagine ufficiali il 25/12/2026; l'ordine è la preferenza (il più nuovo prima)
export const AMMESSI = ["gemini-helium", "gemini-4-hydrogen", "gemini-flash-latest", "gemini-3.8-flash", "gemini-3.6-flash"];
// misura del 25/12/2026 su 8 fatture vere, pensiero medio: Hydrogen 8 lette su 8 in 6-20 s; Helium legge uguale ma 3 su 7 oltre 2 minuti; flash-latest 1 su 7
export const LENTI = ["gemini-helium", "gemini-flash-latest"];
export const LEGGERI = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite"];
// livelli a pagamento o troppo lenti
const PAGA = /(^|-)(pro|carbon|neon|argon)(-|$)/;
// mai: quelli sopra, di prova o fatti per altro (immagini, voce, dal vivo…)
const MAI = /(^|-)(pro|carbon|neon|argon|preview|exp|experimental|image|imagen|nano|banana|omni|tts|audio|live|transcribe|translate|embedding|robotics|computer|customtools|veo|lyria|gemma|aqa|learnlm)(-|$)/;
const MIN = 60000, GIORNO = 1440 * MIN;
export const LIMITI = { esamiAlGiorno: 3, esamiSenzaMotori: 8, esameMs: 20000, esameNotte: 45000, elencoMs: 10000, elencoOgni: GIORNO, riprovaElenco: 10 * MIN, riesame: 7 * GIORNO, bocciato: 7 * GIORNO, morto: 30 * GIORNO, tentativi: 4, riprova503: 2500, pausaLento: 3 * MIN, pausaMinuto: MIN, pausaQuota: 60 * MIN, lentoMs: 40000, veloceMs: 8000, pari: 1.25, notti: 3, nottiMax: 30 };
const FOTO = "iVBORw0KGgoAAAANSUhEUgAAAcwAAAC+AQAAAACQPQJVAAAE5klEQVR42u2ZP4gcVRzHP28yyU6CZgcMcsWRfUUUiQghVcDgjeGK8wpJs6RNk0ZB1oBwRfDeSYqrzIIgYuNpFa+xMkQIyRwe3BYWiRY2B879UQI2syfo7PF2fhYze38C2TdcY+FMs8PsfN7vN29+8+b7nZ8Sjrj1PY681WiN1miN1ughdMEMlKaPUnoVgBXoocUxrojkNDOOSToPrRUREWFK1vJWxpQ8f0s9YPdMRjsHZk9GxXhnEsivP7362JVw9v4DlhN24u9fXloDkNcBy8Z3Y/P1AWU2oXngYB6FMDA95lxRU5oQsA3QLQ53ICVmxoVuFrsqAXwDWAP8wSIXXKhPANADRO/9ExNWKglDBh3AiwE2gC+qVZNvUAePLkVIxUK0hsd0M8ijBODLhFxXQWN81BWIoAx+I8Um0Pdd9zXCwgsCYMtLD1GpK6pfXuvFj9CTBVSmMwdeVOVa27CiAWVGY16GF5dcqAVDmpNDRgZABmdJ3QlrsoA52hZUeweAAJoYN5qjILLnb0K63AN8E0JQJjA2YSEFi2mAx+TeoOYyiQsNzTdwNgNG58ZdIM6Zdi0w1m9k0u9LNt9akw0RyYOWrOWtNGy6FhjPToCU9zgEVKZBpUHqfOiUSSC4OXrwgJUYmDuxEI9DVS1qa7RGa7RGa7RGn49uM5zX3GYlGkbD+QgIWYAVD6WMO2qKT9QbiYRQTARiKiZ8a3jKljJkN80nEry78bczDhmyJfatpjSyqQ3btB+3RNKv7HxL1vKWZA4ZAkSXmCRuAmj4q2NNCiplUCHhWPyMwNwv1FYXDBCyUwG9ju0DtwCY6DRKy5JUQB8w7eFTqtjuyPCsVpnhfB2IP91zSIUPCdzow3c5B14khUwsPVY42hmHXontLcjjRdBAp/RKop3aH2bw1yc9bhdjddmNYEhepZoeqXW9f2aHzDDwNVGVacrOgRd9Epcz3AeIramAThsLeWySMuomHL82tphGaBzv+DlEajTDP4F3d7znGNWwx3qIxXTKGS7uymaVaYpWzwkYU7iMbnlX/CpojMVklFPayYvfXhVUJdtB/ARTeJWu3avl8Wh+3uRRMHnixyulofrzBi9dB+T3z8z4apJfY0/hq7wJIQn8bc1iE8B+MOWeYbrrxB1MgIbE5clqx1GjNVqjNVqjNepCF1Q4CIoGxzYD5QGiB5qh0v3IGfXpACiFngfk+uk2QPp4vCB4xV/6OjKzj4oIsycBkq2H0D61lY13HHJHGnZKWrIoW6XHyFprfclE7mw5HceEd1jlD3SvgW9wy0spvprvyyQvIcMawtMutPzI7+8FSSEYL/MOiB9zSK5vawajL/luKc2owQHQSy4BC6KlAvqs8bM/g3mbkxXQ+6MGh/KBrn5jGl77LfnHhdqDDQ4fRCf4cA3tjOpDPGpwtK8CEb/co2E+5B+3z2GGssGxDOTo1fcASSpe636Dw5okaAAD7Y4aE+w3OAB1DIBGolxRPTCg2geezi4GVIWSSAghXR4lfPzeZAezW6maUuFgg8N7p3go6Oy4UJXtag65a51lA+a74xx3GfWHmQh88vy8mX0VIHnzCbc/5+K0c5VIlEhrTfoJl1AiIq3kWJYznzTdq8TpZ7yUnphELZjwwpEch6gjO478P3lxDI+OnqjfrzVaozVaozX6v0b/BZp8dnOEH2LhAAAAAElFTkSuQmCC";
const FATTURA = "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";
const giorno = t => new Date(t).toISOString().slice(0, 10);
export const vuoto = () => ({ v: 2, uso: "", buoni: [], bocciati: {}, morti: {}, pausa: {}, esaminati: {}, versione: {}, pensione: {}, visti: [], senzaPensiero: {}, livello: "", nati: {}, lenti: null, piano: {}, recidivi: {}, esami: { g: "", n: 0 }, riserveT: 0, elencoT: 0, chiave: { ok: true, t: 0 }, avvisati: {} });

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
// una domanda a un motore, col livello di pensiero del progetto; se non lo accetta la rifà senza e se lo ricorda
async function prova(id, corpo, chiave, ms, f, s, livello) {
  const t0 = Date.now(), r = await chiedi(id, s.senzaPensiero[id] ? conPensiero(corpo) : livello ? conPensiero(corpo, livello) : corpo, chiave, ms, f);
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
// preferenza: usciti di recente (il più nuovo prima), poi AMMESSI, poi gli altri, poi i Lite; chi è lento o va in pensione sta dietro
const lento = (s, i) => !!(s.lenti && s.lenti[i]);
const grado = (s, i, conLenti = true) => { const n = Object.keys(s.nati).sort((a, b) => s.nati[b] - s.nati[a]).indexOf(i), a = AMMESSI.indexOf(i); return (s.pensione[i] ? 1000 : 0) + (conLenti && lento(s, i) ? 700 : 0) + (n >= 0 ? n : a >= 0 ? 100 + a : /lite/.test(i) ? 900 : 500); };
const RIGHE = [["412", "6", "11[.,]50"], ["0?87", "12", "1[.,]85"], ["530", "24", "1[.,]32"], ["219", "5", "8[.,]90"], ["764", "25", "0[.,]78"]];
// esame dei motori: una fattura finta. Chi scambia quantità e prezzo, o salta una riga, non entra
export const ESAME = {
  corpo: { contents: [{ role: "user", parts: [{ text: "Fattura di un fornitore. Per ogni riga scrivi solo: codice;quantità;prezzo unitario. Niente altro." }, { inline_data: { mime_type: "image/png", data: FATTURA } }] }], generationConfig: { temperature: 0 } },
  giusto: x => RIGHE.every(([c, q, p]) => new RegExp("(^|\\n)\\W*" + c + "\\D{1,4}" + q + "([.,]0+)?\\D{1,8}" + p + "(?!\\d)").test(x)),
};
// esame delle riserve, più facile: servono solo quando Google è fermo
const ESAME_RISERVE = {
  corpo: { contents: [{ role: "user", parts: [{ text: "Trascrivi il testo della foto, riga per riga, senza aggiungere altro." }, { inline_data: { mime_type: "image/png", data: FOTO } }] }], generationConfig: {} },
  giusto: x => /orata\W+6\W*kg/i.test(x) && /limoni\W+12\W*pz/i.test(x) && /48[.,]50/.test(x),
};

export function riaggancio({ chiave, leggi, scrivi, avvisa = async () => {}, riserve = [], carta = null, lite = false, pensiero = "medium", lenti = LENTI, esame = ESAME, f = fetch, ora = () => Date.now() }) {
  const esRis = esame === ESAME ? ESAME_RISERVE : esame;
  const carica = async () => { const s = Object.assign(vuoto(), await Promise.resolve().then(leggi).catch(() => null) || {}); s.lenti = s.lenti || Object.fromEntries(lenti.map(i => [i, { n: LIMITI.notti, da: LIMITI.notti }])); return s; };
  const salva = s => Promise.resolve().then(() => scrivi(s)).catch(() => {}); // una memoria che non scrive non ferma la risposta
  const dillo = async (s, k, x) => { if (s.avvisati[k]) return; s.avvisati[k] = ora(); await Promise.resolve().then(() => avvisa(x)).catch(() => { delete s.avvisati[k]; }); }; // non consegnato = si riprova
  const chiaveKo = async (s, st, msg) => { s.chiave = { ok: false, st, msg: String(msg).slice(0, 160), t: ora() }; await dillo(s, "chiave", { tipo: "chiave", st, msg: s.chiave.msg }); };
  const chiaveOk = s => { if (!s.chiave.ok) delete s.avvisati.chiave; s.chiave = { ok: true, t: ora() }; };
  const usa = async (s, id, tipo = "motore") => { if (s.uso === id) return; const da = s.uso; s.uso = id; if (da) { delete s.avvisati["m|" + da]; await dillo(s, "m|" + id, { tipo, da, a: id }); } };
  const ordina = s => s.buoni.sort((a, b) => grado(s, a) - grado(s, b));
  // memoria scritta con un altro livello di pensiero (o prima che ci fosse): si riparte dal preferito di oggi, senza aspettare la notte
  const adegua = s => { if (s.livello === (pensiero || "")) return; s.livello = pensiero || ""; s.senzaPensiero = {}; ordina(s); s.uso = s.buoni.find(i => !s.morti[i] && !s.bocciati[i]) || s.uso; };
  const primo = s => s.buoni.find(i => !s.morti[i] && !s.bocciati[i]);
  // richiesta vera andata per le lunghe, riuscita o no: alla seconda di fila il motore passa dietro agli altri (una sola può essere una foto pesante)
  async function tempi(s, id, ms) {
    if (ms < LIMITI.lentoMs) { delete s.piano[id]; return; }
    s.piano[id] = (s.piano[id] || 0) + 1;
    if (s.piano[id] < 2 || lento(s, id) || !vivi(s).some(i => i !== id && !lento(s, i))) return;
    const da = Math.min(LIMITI.nottiMax, s.recidivi[id] ? s.recidivi[id] * 2 : LIMITI.notti);
    s.lenti[id] = { n: da, da }; delete s.piano[id]; ordina(s);
    if (primo(s)) await usa(s, primo(s), "lento");
  }
  const togli = (s, id, dove) => { dove[id] = ora(); s.buoni = s.buoni.filter(x => x !== id); };
  // in uso, poi gli altri buoni; chi è in pausa va in fondo, non fuori: se è l'unico rimasto si prova lo stesso
  const vivi = s => [...new Set([s.uso, ...s.buoni])].filter(i => i && !s.morti[i] && !s.bocciati[i]);
  const fila = s => { const p = i => (s.pausa[i] || 0) > ora(); return [...vivi(s).filter(i => !p(i)), ...vivi(s).filter(p)]; };
  const vietato = v => PAGA.test(v) || (!lite && /lite/.test(v));
  const ferma = (s, id, r) => { s.pausa[id] = ora() + (r.st !== 429 ? LIMITI.pausaLento : /per ?day|daily|quota_exceeded/i.test(r.msg + JSON.stringify((r.j.error || {}).details || "")) ? LIMITI.pausaQuota : LIMITI.pausaMinuto); };
  // cosa dice Google del motore che ha risposto davvero. Risponde false se non va più usato
  async function guarda(s, id, j) {
    const v = String(j.modelVersion || "").replace(/^models\//, ""), p = j.modelStatus || {};
    if (v && s.versione[id] !== v) {
      const da = s.versione[id]; s.versione[id] = v; delete s.pensione[id]; delete s.senzaPensiero[id];
      if (da) { s.esaminati[id] = 0; await dillo(s, "v|" + id + "|" + v, { tipo: "spostato", id, da, a: v }); }
    }
    if ((p.retirementTime || /LEGACY|RETIRED/.test(p.modelStage || "")) && !s.pensione[id]) { s.pensione[id] = p.retirementTime || "senza data"; await dillo(s, "p|" + id, { tipo: "pensione", id, quando: s.pensione[id] }); }
    return !(v && vietato(v));
  }
  // un esame: "ok", "male" (legge male o motore vietato), oppure la diagnosi dell'errore
  // 503 = Google sovraccarico, va e viene in pochi secondi (visto dal vivo il 23/12/2026): di notte si riprova due volte, e non consuma l'esame
  let durata = 0; // dell'ultimo esame
  async function esamina(s, id, calma = true) {
    s.esami.n++;
    const t0 = Date.now();
    const max = calma ? LIMITI.esameNotte : LIMITI.esameMs; // di notte nessuno aspetta: l'esame dice se legge bene, la velocità si guarda a parte
    let r = await prova(id, esame.corpo, chiave, max, f, s, pensiero);
    for (let i = 0; calma && r.st === 503 && i < 2; i++) { await aspetta(LIMITI.riprova503); r = await prova(id, esame.corpo, chiave, max, f, s, pensiero); }
    durata = Date.now() - t0;
    if (r.st === 503) s.esami.n--;
    const d = diagnosi(r.st, r.msg);
    if (d === "chiave") await chiaveKo(s, r.st, r.msg);
    if (d !== "ok") return d;
    let ok = false; try { ok = !!esame.giusto(testo(r.j), r.j); } catch (e) { /* risposta senza la forma attesa */ }
    ok = await guarda(s, id, r.j) && ok;
    if (ok) s.esaminati[id] = ora();
    return ok ? "ok" : "male";
  }

  // `id` ha appena fatto l'esame (`esito`, `ms`): è veloce? Di notte Google può essere lento per tutti: sopra `veloceMs` conta il confronto col motore
  // in uso, esaminato subito dopo (`rif`, una volta a notte). null = non risponde nessuno dei due: quella notte non dice niente
  async function veloce(s, id, esito, ms, rif) {
    if (esito === "ok" && ms <= LIMITI.veloceMs) return true;
    if (!s.uso || s.uso === id) return false;
    if (!rif.esito) { rif.esito = await esamina(s, s.uso); rif.ms = durata; }
    if (esito === "ok") return rif.esito !== "ok" || ms <= rif.ms * LIMITI.pari;
    return rif.esito === "ok" ? false : null;
  }

  // elenco + esami: una volta al giorno dal cron, o subito quando i motori buoni finiscono (`forza`)
  async function aggiorna(forza = false, s0 = null, entro = Infinity) {
    const s = s0 || await carica(), t = ora();
    if (t - s.elencoT < (forza ? LIMITI.riprovaElenco : LIMITI.elencoOgni)) return s;
    s.elencoT = t; adegua(s);
    for (const [m, d] of [[s.bocciati, LIMITI.bocciato], [s.morti, LIMITI.morto], [s.pausa, 0], [s.avvisati, 90 * GIORNO]]) for (const k in m) if (t - m[k] > d) delete m[k];
    if (s.esami.g !== giorno(t)) s.esami = { g: giorno(t), n: 0 };
    const e = await elenco(chiave, f), d = diagnosi(e.st, e.msg);
    if (d === "chiave") await chiaveKo(s, e.st, e.msg);
    if (d === "ok") {
      const rif = {}; // l'esame di stanotte del motore in uso, se serve per il confronto
      chiaveOk(s);
      const { ordine, ignoti } = candidati(e.ids, carta, lite);
      // un motore sparito dall'elenco non è per forza spento: si toglie solo quando risponde «spento»
      for (const id of ignoti) if (!s.visti.includes(id)) await dillo(s, "n|" + id, { tipo: "nuovo", id });
      // uscito dopo il primo elenco = il più nuovo, va in cima. Una variante di un motore già noto («nome-qualcosa») resta in fondo
      if (s.visti.length) for (const id of ordine) if (!s.visti.includes(id) && !AMMESSI.includes(id) && !/lite/.test(id) && ![...AMMESSI, ...s.visti].some(v => id.startsWith(v + "-"))) s.nati[id] = t;
      ordine.sort((a, b) => grado(s, a) - grado(s, b));
      s.visti = [...new Set([...s.visti, ...e.ids.filter(i => /^gemini-/.test(i))])].slice(-200);
      for (const id of ordine) {
        if (s.esami.n >= (vivi(s).length ? LIMITI.esamiAlGiorno : LIMITI.esamiSenzaMotori) || !s.chiave.ok) break;
        if (forza && (vivi(s).length || entro - Date.now() < LIMITI.esameMs)) break; // c'è una persona che aspetta: basta il primo buono
        if (s.buoni.includes(id) || s.bocciati[id] || s.morti[id]) continue;
        let r = await esamina(s, id, !forza);
        if (r === "ok" && s.nati[id] && !forza) r = await esamina(s, id); // chi va in cima da solo legge bene due volte
        if (r === "ok" && s.nati[id] && !(forza ? durata <= LIMITI.veloceMs : await veloce(s, id, r, durata, rif))) s.lenti[id] = { n: LIMITI.notti, da: LIMITI.notti }; // legge bene ma è lento: aspetta dietro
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
      // i lenti che starebbero davanti a quello in uso: un esame a notte. Veloci per abbastanza notti di fila = tornano in cima
      if (!forza && s.chiave.ok) for (const id of vivi(s).filter(i => lento(s, i) && grado(s, i, false) < grado(s, s.uso)).sort((a, b) => grado(s, a) - grado(s, b)).slice(0, 2)) {
        const x = s.lenti[id], e2 = await esamina(s, id), v = await veloce(s, id, e2, durata, rif);
        if (e2 === "spento") togli(s, id, s.morti); else if (e2 === "male" || e2 === "richiesta") togli(s, id, s.bocciati);
        if (v !== null) x.n = v ? x.n - 1 : x.da;
        if (x.n <= 0) { delete s.lenti[id]; s.recidivi[id] = x.da; }
      }
      ordina(s);
      const p1 = primo(s);
      if (p1) await usa(s, p1, vivi(s).includes(s.uso) && !s.pensione[s.uso] ? "migliore" : "motore");
    }
    // le riserve si provano ogni settimana: una riserva mai provata non è una riserva
    if (!forza && riserve.length && t - s.riserveT >= LIMITI.riesame) {
      s.riserveT = t;
      for (const x of riserve) {
        const j = await Promise.resolve().then(() => x.usa(esRis.corpo)).catch(() => null);
        let ok = false; try { ok = !!j && !!esRis.giusto(testo(j), j); } catch (e2) { /* come sopra */ }
        if (ok) delete s.avvisati["r|" + x.nome]; else await dillo(s, "r|" + x.nome, { tipo: "riserva-rotta", nome: x.nome });
      }
    }
    await salva(s);
    return s;
  }

  // la richiesta vera: motore in uso → altri buoni → elenco nuovo → riserve (`riserve: false` = le prova chi chiama).
  // Risponde { ok, j, motore, riserva } (j nel formato di Gemini) o { ok: false, st, msg }
  async function chiama(corpo, { ms = 60000, totale = 85000, riserve: conRiserve = true } = {}) {
    const fine = Date.now() + totale, s = await carica(), prima = JSON.stringify(s), provati = new Set(); adegua(s);
    let ultimo = { st: 503, msg: "nessun motore disponibile" }, sbagliata = 0, pieni = [];
    const giro = async () => {
      for (const id of fila(s)) {
        const resto = Math.min(ms, fine - Date.now());
        if (provati.has(id) || provati.size >= LIMITI.tentativi || resto < 3000) continue;
        provati.add(id);
        const t0 = Date.now(), r = await prova(id, corpo, chiave, resto, f, s, pensiero), d = diagnosi(r.st, r.msg), ms1 = Date.now() - t0;
        if (d === "ok" || d === "occupato") await tempi(s, id, ms1);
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
