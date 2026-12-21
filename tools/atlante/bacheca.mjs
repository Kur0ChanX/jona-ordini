// 📌 Bacheca (C518, Mario 19/11 «mi serve sapere tutte le cose che mi sono rimaste indietro, filtrabili per priorità, per data
// … un piccolo tasto con scritto contesto … e un tasto se quel problema è una risposta a una mia domanda»).
// Una scheda per ogni cosa che aspetta Mario, da docs/DA-FARE.md «## 0. Aspetta Mario» e «## 3. Mario a mano».
// Ogni scheda: numero corto (B7, da atlante/bacheca.json), titolo semplice, priorità, date, tipo, minuti, chat, contesto,
// le parole di Mario da cui è nata (docs/lavori-in-corso/<C>-*.md «Parole di Mario»), le scelte.
// I numeri (quante urgenti, quante ferme…) li conta il codice, mai a mano (errore della notifica del 19/11: «altre 26»).
//   genera.mjs → vivo.json › bacheca (la pagina «📌 Bacheca» dell'Atlante).
//   node tools/atlante/bacheca.mjs          → l'elenco, in ordine, come lo vede Mario.
//   node tools/atlante/bacheca.mjs B7       → la scheda B7 intera (Mario scrive «B7: 1» in una chat: così la chat la trova).
//   node tools/atlante/bacheca.mjs --senza  → le righe ancora senza scheda in atlante/bacheca.json (da scrivere).
//   node tools/atlante/bacheca.mjs --nuova [--scrivi] → per ogni riga senza scheda la bozza col numero libero dopo
//     l'ultimo (mai uno già usato: Mario può avere in mente «B7»); con --scrivi le mette nel file. Poi la chat scrive
//     titolo e contesto in parole semplici (la prova tests/atlante-bacheca.test.js è rossa finché manca il contesto).
//   node tools/atlante/bacheca.mjs --controlla → zitto se va bene; sennò uscita 1 e una riga «BACHECA: …» coi difetti
//     (righe senza scheda; schede nate col Kit 57 che non si capiscono da sole: contesto corto, storia, «poi», «tua»).
//   node tools/atlante/bacheca.mjs --pacco [--scrivi] → il pacco delle domande per la Bacheca di tutti i progetti
//   node tools/atlante/bacheca.mjs --pacco-foto [--scrivi] → solo in RVC (C555 P7): le foto delle schede aperte, che
//                                    viaggiano in una busta a parte (fuori dai dati cifrati del sito, vicini al tetto)
//     (atlante/bacheca-pacco.json, scritto solo se cambia; il suo commit fa partire «Bacheca: invio»).
//   node tools/atlante/bacheca.mjs --chiudi [--scrivi] → le schede senza più riga (cosa finita) prendono «chiusa» di oggi:
//     una riga tolta da «0. Aspetta Mario» = questo comando nello stesso commit (sennò la prova è rossa).
//   node tools/atlante/bacheca.mjs --esito B7 risposta|superata|fatta "<risposta di Mario>" "<cosa è successo dopo>" [--scrivi]
//     → com'è finita la domanda (C564): ogni scheda resta per sempre e, chiusa, viaggia leggera nel pacco («chiuse»).
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const FILE_SCHEDE = 'atlante/bacheca.json';
export const PRIORITA = ['urgente', 'blocca', 'normale', 'quando'];
export const TIPI = ['rispondi', 'foto', 'telefono', 'mano'];
export const SETTIMANA = 7;
export const VELOCE = 2;
const GIORNO = 86_400_000;
// 🔎 = controllo (C561, Mario 30/11 13:44: «togliele da domande»): Mario guarda una cosa già fatta, non sceglie. Stessa regola
// di `CONTROLLO` in .claude/hooks/avvio-check.py e titolo-giallo.py (E158): «🔎» fra i segni subito dopo la data.
export const SEGNI_INIZIO = new Set(['🛑', '📨', '🔴', '🔎']);

function sezione(md, titolo) {
  const i = String(md).search(new RegExp(`^## ${titolo}`, 'm'));
  if (i < 0) return '';
  const resto = md.slice(i).split('\n').slice(1).join('\n');
  const j = resto.search(/^## /m);
  return j < 0 ? resto : resto.slice(0, j);
}

// «19/11» → la data a mezzogiorno; l'anno è quello per cui la data non sta nel futuro (a gennaio, «28/12» è dell'anno prima).
export function dataDi(ggmm, adesso = new Date()) {
  const m = String(ggmm || '').match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
  if (!m) return null;
  const anno = m[3] ? Number(m[3].length === 2 ? `20${m[3]}` : m[3]) : adesso.getFullYear();
  const d = new Date(anno, Number(m[2]) - 1, Number(m[1]), 12);
  if (!m[3] && d.getTime() - adesso.getTime() > GIORNO) d.setFullYear(anno - 1);
  return d;
}
// Giorni di calendario fra due date (oggi = 0).
export const giorniFra = (prima, dopo) => Math.round((new Date(dopo.getFullYear(), dopo.getMonth(), dopo.getDate())
  - new Date(prima.getFullYear(), prima.getMonth(), prima.getDate())) / GIORNO);
// «entro il 24/11» (anche «entro il 24/11/2026»), la data di scadenza; la stessa regola dell'anno ma verso il futuro.
// Una scadenza «gg/mm» senza anno sta avanti: più di 60 giorni fa = l'anno dopo. L'anno scritto si riconosce dalle DUE
// barre (N3, 28/11: il vecchio controllo `\/\d{2,4}$` prendeva il mese «/12» per un anno: «entro il 05/12» letto il
// 28/11/2026 dava il 05/12/2025, già scaduta).
export function scadenzaDi(ggmm, adesso = new Date()) {
  const d = dataDi(ggmm, adesso);
  if (d && !/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(String(ggmm).trim()) && giorniFra(adesso, d) < -60) d.setFullYear(d.getFullYear() + 1);
  return d;
}
export function entroDi(testo, adesso = new Date()) {
  const m = String(testo).match(/entro (?:il |la )?(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i);
  return m ? scadenzaDi(m[1], adesso) : null;
}

// «Assegna 3 → 6» → «Assegna 6» (la domanda è passata alla chat dopo: si risponde lì).
const chatDi = (t) => String(t).trim().replace(/^(.+?)\s+\d+\s*→\s*(\d+)$/, '$1 $2');

// «- 19/11 · 🛑 · 📒 Assegna 3 → 6 · testo» e «- 18/11 · 🟨 Dov'è 59 · testo». Anche le righe con 🛑 o 📨 prima della chat
// (leggiAspetta di genera.mjs le saltava: la sua regola vuole la chat subito dopo la data).
export function righeAspetta(md) {
  const fuori = [];
  for (const r of sezione(md, '0\\. Aspetta Mario').split('\n')) {
    const m = r.match(/^-\s*(\d{1,2}\/\d{1,2})\s*·\s*(.+)$/);
    if (!m) continue;
    const pezzi = m[2].split(' · ');
    const segni = [];
    while (pezzi.length > 2 && SEGNI_INIZIO.has(pezzi[0].trim())) segni.push(pezzi.shift().trim());
    const chi = pezzi.shift().trim().match(/^(\S+)\s+(.+)$/);
    if (!chi) continue;
    fuori.push({ fonte: 'aspetta', quando: m[1], segni, segno: chi[1], chat: chatDi(chi[2]), testo: pezzi.join(' · ').trim(), riga: r });
  }
  return fuori;
}
// «- M24 🔴 (10/11, Giri 13) **GitHub: …**» e «- C238 (v72, 22/10) Fruga privata: …»: solo le voci di primo livello.
export function righeAMano(md) {
  const fuori = [];
  for (const r of sezione(md, '3\\. Mario a mano').split('\n')) {
    const m = r.match(/^-\s+([CMD]\d{1,3}[a-z]?)\b\s*(🔴)?\s*(?:\(([^()]*)\))?\s*(.+)$/u);
    if (!m) continue;
    const dentro = m[3] || '';
    const quando = (dentro.match(/\b(\d{1,2}\/\d{1,2})\b/) || [])[1] || '';
    const chat = (dentro.match(/,\s*([A-ZÀ-Ý][\p{L}']+)(?:\s+\d+)?\s*$/u) || [])[1] || '';
    fuori.push({ fonte: 'mano', n: m[1], quando, segni: m[2] ? ['🔴'] : [], segno: '', chat, testo: m[4].trim(), riga: r });
  }
  return [...fuori, ...righeFerme(md)];
}
// B158 (Mario 01/12 14:4x «devo avere nei miei progetti un posto dove racchiude tutte le domande che mi fai, perché me le
// perdo»): anche i lavori della tabella che aspettano Mario sono schede. Sono gli «⏸️ In sospeso» dell'Atlante, con la
// stessa regola di genera.mjs (chiDi, statoDi): colonna «Chi» che inizia con «Mario» o dice «ok di Mario»/«poi Mario»,
// non FATTO, senza 🐞. Righe di tabella prima di «## 1.» (come leggiDaFare); la prova tests/atlante-bacheca.test.js
// tiene le due liste uguali (E158). Un progetto senza tabella dei lavori: nessuna riga.
export function righeFerme(md) {
  const fuori = [];
  for (const r of String(md).split('\n')) {
    if (r.startsWith('## 1.')) break;
    if (!/^\| *[A-Z]\d/.test(r)) continue;
    const celle = r.split('|').slice(1, -1);
    if (celle.length < 3) continue;
    const n = celle.shift().trim(), resto = celle;
    if (resto.length > 2) resto.pop();
    const chi = resto.length > 1 ? resto.pop().trim().toLowerCase() : 'claude';
    const testo = resto.join('|').trim();
    const aspetta = chi.startsWith('mario') || chi.includes('ok di mario') || chi.includes('poi mario');
    if (!aspetta || testo.includes('🐞') || /^\W*FATTO\b/.test(testo.replace(/[🟡🟠🔴🟢*\s]/gu, ' ').trim())) continue;
    const quando = (testo.match(/\b(\d{1,2}\/\d{1,2})\b/) || [])[1] || '';
    fuori.push({ fonte: 'mano', n, quando, segni: /^\W*🔴/u.test(testo) ? ['🔴'] : [], segno: '', chat: '', testo, riga: r });
  }
  return fuori;
}

// Tipo dal pezzo prima di «📌»: cosa deve fare Mario.
// Senza le parentesi (lì c'è la storia: «foto in archivio/…» non vuol dire «guarda le foto»); prima i passi a mano.
export function tipoDi(t) {
  const s = String(t).replace(/\([^()]*\)/g, '').toLowerCase();
  if (/pc di casa|doppio clic|clic destro|\bbios\b|metti fable|verifica in due passaggi|carta su|\bcarica\b/.test(s)) return 'mano';
  if (/\bfoto\b|video|grafiche/.test(s)) return 'foto';
  if (/telefono|nell.app|apri |online|ricarica|link fisso/.test(s)) return 'telefono';
  return 'rispondi';
}

// Le parole di Mario da cui è nato un lavoro: docs/lavori-in-corso/<C>-*.md, sezione «Parole di Mario» (righe «- …»).
export function paroleDi(codici, radice = RADICE, quante = 3) {
  const cartella = join(radice, 'docs', 'lavori-in-corso');
  if (!existsSync(cartella)) return [];
  const file = readdirSync(cartella);
  for (const c of codici) {
    for (const f of file.filter((x) => x.startsWith(`${c}-`) && x.endsWith('.md')).sort()) {
      const md = readFileSync(join(cartella, f), 'utf8');
      const i = md.search(/^##+ .*Parole.*Mario/m);
      if (i < 0) continue;
      const corpo = md.slice(i).split('\n').slice(1);
      const fine = corpo.findIndex((r) => /^##/.test(r));
      const righe = (fine < 0 ? corpo : corpo.slice(0, fine)).filter((r) => /^-\s+\S/.test(r)).slice(0, quante);
      if (!righe.length) continue;
      return righe.map((r) => {
        const t = r.replace(/^-\s+/, '').replace(/\*\*/g, '');
        // «14/11 ~14:15: «…»», «14/11 14:4x: …», «19/11 (domande a tocco): …»: data, ora e parentesi restano nel «quando».
        const q = t.match(/^(\d{1,2}\/\d{1,2}(?:\s*~?\d{1,2}[:.][\dx]{1,2}x?)?(?:\s*\([^()]*\))?)\s*[:,·]\s*(.*)$/);
        return { lavoro: c, quando: q ? q[1].trim() : '', testo: corto((q ? q[2] : t).replace(/\*\*|`/g, '').trim(), 420) };
      });
    }
  }
  return [];
}
// Foto delle schede (C551): copie piccole in atlante/bacheca-foto/<nome>.webp (tools/atlante/foto-bacheca.mjs le fa).
export const CARTELLA_FOTO = join('atlante', 'bacheca-foto');
const VIDEO = /\.(mp4|webm|mov)$/i;
const FOTO = /\.(png|jpe?g|webp)$/i;

// «archivio/C476/k30-regia-b2.mp4#3» → { file, da: 3 }; il nome della copia: il percorso senza «archivio/» né estensione.
export function origineDi(da) {
  const [file, inizio] = String(da || '').split('#');
  return { file, inizio: Number(inizio) || 0, video: VIDEO.test(file), foto: FOTO.test(file) };
}
export const nomeFotoBacheca = (da) => `bk-${origineDi(da).file.replace(/^archivio\//, '').replace(/\.[a-z0-9]+$/i, '')
  .replace(/[^\w-]+/g, '-')}${origineDi(da).inizio ? `-${origineDi(da).inizio}s` : ''}`;

const corto = (t, max) => (t.length > max ? `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : t);

// ✅ Com'è finita una domanda (C564, Mario 01/12 10:15 «voglio di tutti i progetti, le domande divise per sezione»;
// 03:47 «le 147 domande di magic … non le vedo»): ogni scheda resta per sempre e, chiusa, porta
// `esito` = { quando: "gg/mm", come: risposta | superata | fatta, risposta: la scelta di Mario a parole, fatto: cosa è
// successo dopo }. Così la Bacheca mostra anche le già decise e le superate, e il conto torna col numero della chat.
export const COME_ESITO = ['risposta', 'superata', 'fatta'];
// Dal Kit 63 una scheda chiusa senza esito è un difetto (--controlla); quelle chiuse prima restano «non scritto».
export const ESITO_DAL = '2026-12-01';
export const CORTO_ESITO = 300;
export const CORTO_CHIUSA = 400;
const unaRiga = (x) => String(x ?? '').replace(/\s+/g, ' ').trim();
export function esitoDi(s) {
  const e = s?.esito;
  if (!e || typeof e !== 'object' || Array.isArray(e) || !COME_ESITO.includes(e.come)) return null;
  const quando = /^\d{2}\/\d{2}(\/\d{4})?$/.test(String(e.quando || '')) ? String(e.quando).slice(0, 5) : '';
  return { quando, come: e.come, risposta: corto(unaRiga(e.risposta), CORTO_ESITO), fatto: corto(unaRiga(e.fatto), CORTO_ESITO) };
}
// «gg/mm/aaaa» di `chiusa` → «aaaa-mm-gg» (per ESITO_DAL e per la pagina); forma sbagliata → ''.
export const isoChiusa = (c) => String(c || '').replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, '$3-$2-$1').replace(/^(?!\d{4}-\d{2}-\d{2}$).*$/, '');
// Le schede chiuse, leggere (niente foto né scelte): dalla più nuova; numero, titolo, quando, com'è finita, il «di cosa
// si tratta» accorciato. Viaggiano nel pacco (`chiuse`) e, in RVC, nella busta delle foto.
export function chiuseDi(schede = {}) {
  return Object.entries(schede || {})
    .filter(([n, s]) => /^B\d+$/.test(n) && s && s.chiusa)
    .sort(([a], [b]) => Number(b.slice(1)) - Number(a.slice(1)))
    .map(([n, s]) => {
      const e = esitoDi(s), cosa = unaRiga(s.contesto?.cosa);
      return {
        numero: n,
        titolo: corto(unaRiga(s.titolo || s.trova || n), 200),
        chiusa: isoChiusa(s.chiusa),
        ...(e && { esito: e }),
        ...(cosa && { cosa: corto(cosa, CORTO_CHIUSA) }),
      };
    });
}
// I difetti dell'esito: forma sbagliata sempre; mancante solo per le chiuse dal Kit 63 in poi.
export function difettiEsito(schede = {}) {
  const fuori = [];
  for (const [n, s] of Object.entries(schede || {})) {
    if (!/^B\d+$/.test(n) || !s?.chiusa) continue;
    const e = esitoDi(s);
    if (s.esito !== undefined && !e) fuori.push(`${n}: «esito» nella forma sbagliata: { "quando": "gg/mm", "come": "risposta" | "superata" | "fatta", "risposta": "…", "fatto": "…" }`);
    else if (e && !e.fatto) fuori.push(`${n}: «esito» senza «fatto» (cosa è successo dopo, o perché è superata)`);
    else if (e && e.come === 'risposta' && !e.risposta) fuori.push(`${n}: «esito» di una risposta senza la risposta di Mario a parole`);
    else if (!e && isoChiusa(s.chiusa) >= ESITO_DAL) fuori.push(`${n}: chiusa senza «esito» (com'è finita): node tools/atlante/bacheca.mjs --esito ${n} risposta|superata|fatta "<risposta di Mario>" "<cosa è successo dopo>" --scrivi`);
  }
  return fuori;
}

// La scheda scritta a mano (atlante/bacheca.json › schede) che parla di questa riga: la prima il cui «trova» sta nella riga.
// Bacheca 2: se nessuna sta intera, quella le cui parole ci sono tutte, in ordine e vicine (la chat ha cambiato la riga:
// «v160 sul telefono:» → «v160 sul telefono (ora v162…):»), ma solo se è una sola e nessun'altra riga la prende intera.
const parole = (t) => String(t).toLowerCase().replace(/\*\*|`/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
export function quasi(trova, riga) {
  const w = parole(trova), r = parole(riga);
  if (w.length < 3) return false;
  for (let i = r.indexOf(w[0]); i >= 0; i = r.indexOf(w[0], i + 1)) {
    let j = i, k = 1;
    for (; k < w.length; k += 1) { j = r.indexOf(w[k], j + 1); if (j < 0 || j - i > 2 * w.length + 4) break; }
    if (k === w.length) return true;
  }
  return false;
}
export function schedaDi(riga, schede = {}, prese = new Set()) {
  // Una scheda chiusa (la sua riga è stata tolta: --chiudi) non prende più righe, neanche le «vicine» (N1, C555).
  const valide = Object.entries(schede).filter(([n, s]) => /^B\d+$/.test(n) && s?.trova && !s.chiusa);
  for (const [n, s] of valide) if (riga.includes(s.trova)) return [n, s];
  const vicine = valide.filter(([n, s]) => !prese.has(n) && quasi(s.trova, riga));
  return vicine.length === 1 ? vicine[0] : [null, null];
}
// Le schede di tutte le righe: prima quelle col «trova» intero, poi le vicine fra le schede rimaste.
export function schedeDi(righe, schede = {}) {
  const intere = new Set(righe.map((r) => Object.entries(schede).find(([n, s]) => /^B\d+$/.test(n) && s?.trova && !s.chiusa && r.riga.includes(s.trova))?.[0]).filter(Boolean));
  return righe.map((r) => schedaDi(r.riga, schede, intere));
}
// La storia di una scheda, solo nella forma giusta: [{ quando: "gg/mm", testo: "…" }].
export const storiaDi = (s) => (Array.isArray(s?.storia) ? s.storia : [])
  .filter((x) => x && typeof x === 'object' && typeof x.quando === 'string' && typeof x.testo === 'string' && x.testo.trim())
  .map((x) => ({ quando: x.quando, testo: x.testo }));
// I difetti che --controlla dice in UNA riga (N2, C555): prima le righe senza scheda, poi le schede APERTE nate col
// Kit 57 e, dal C558, TUTTE le schede aperte che non si capirebbero da sole (Mario 28/11 ~06:47: «mi deve far
// capire molto bene la domanda»). Tetti: «Di cosa si tratta» 200 caratteri, «Perché» 60.
// 📏 I tetti della pagina (atlante/index.html › fpVoce): una voce che ne passa UNO viene scartata intera dalla Bacheca di
// Mario (Magic Cross 29/11: 16 voci mandate, 1 vista; le regole «spiega bene» di C558 allungano i testi). Prima dell'invio
// `--controlla` li guarda sul pacco vero; tests/atlante-bacheca.test.js tiene questi numeri uguali a quelli della pagina.
export const TETTI_PAGINA = {
  // Alzati il 29/11 (Mario: «non accorciare i testi … modifica la pagina»): servono a spiegare, non si tagliano mai.
  testi: { titolo: 300, testo: 6000, perche: 6000, nasce: 2000, consiglio: 1500 },
  contesto: { cosa: 8000, perche: 6000, dove: 6000, come: 6000, senza: 3000, incolla: 8000 },
  liste: { storia: [30, 3000, 120], tua: [30, 3000, 120] }, scelte: [9, 500, 2000], foto: [10, 600],
};
export function oltreITetti(voci = []) {
  const T = TETTI_PAGINA, L = (x) => [...String(x ?? '')].length, fuori = [];
  for (const v of voci) {
    const n = v.numero || `«${String(v.titolo || '').slice(0, 30)}»`, oltre = (cosa, l, m) => fuori.push(`${n}: ${cosa} ${l} caratteri su ${m}`);
    for (const [k, m] of Object.entries(T.testi)) if (L(v[k]) > m) oltre(`«${k}»`, L(v[k]), m);
    for (const [k, m] of Object.entries(T.contesto)) if (L(v.contesto?.[k]) > m) oltre(`contesto.${k}`, L(v.contesto[k]), m);
    for (const [k, [righe, m, q]] of Object.entries(T.liste)) {
      const a = Array.isArray(v[k]) ? v[k] : [];
      if (a.length > righe) fuori.push(`${n}: ${k} con ${a.length} righe su ${righe} (unisci le più vecchie)`);
      a.forEach((x, i) => { if (L(x?.testo) > m) oltre(`${k} ${i + 1}`, L(x.testo), m); if (L(x?.quando) > q) oltre(`${k} ${i + 1} «quando»`, L(x.quando), q); });
    }
    const sc = Array.isArray(v.scelte) ? v.scelte : [], fo = Array.isArray(v.foto) ? v.foto : [];
    if (sc.length > T.scelte[0]) fuori.push(`${n}: ${sc.length} scelte su ${T.scelte[0]}`);
    // Forma delle scelte come la vuole la pagina (Magic 29/11 22:39, foto di Mario: «16 domande non lette: campo scelte»):
    // { k: 1, 2, 3… nell'ordine, t: testo da 1 a 200 caratteri, poi?: testo }. Niente «testo» al posto di «t», niente k saltati.
    sc.forEach((x, i) => {
      if (!x || typeof x !== 'object' || x.k !== i + 1 || typeof x.t !== 'string' || !x.t.length || (x.poi !== undefined && typeof x.poi !== 'string')) {
        fuori.push(`${n}: scelta ${i + 1} nella forma sbagliata (${JSON.stringify(x).slice(0, 60)}): scrivi { "k": ${i + 1}, "t": "…", "poi": "…" }, k in ordine da 1`);
      }
    });
    sc.forEach((x) => { if (L(x?.t) > T.scelte[1]) oltre(`scelta ${x.k}`, L(x.t), T.scelte[1]); if (L(x?.poi) > T.scelte[2]) oltre(`«poi» della scelta ${x.k}`, L(x.poi), T.scelte[2]); });
    if (fo.length > T.foto[0]) fuori.push(`${n}: ${fo.length} foto su ${T.foto[0]}`);
    fo.forEach((x, i) => { if (L(x?.d) > T.foto[1]) oltre(`dida della foto ${i + 1}`, L(x.d), T.foto[1]); });
  }
  return fuori.map((d) => (/forma sbagliata/.test(d) ? `${d}: la pagina la scarta` : `${d}: oltre il tetto la pagina la scarta, accorcia`));
}
// 🛡️ La forma che la pagina vuole (Magic 29/11: «16 domande non lette: campo scelte»): scelte 1, 2, 3… con «t» anche se
// la scheda dice «testo» o «titolo». I testi NON si accorciano mai (Mario 29/11: «non accorciare i testi … mi serve per
// spiegarmi la domanda»): oltre i tetti (alti) lo dice `--controlla` alla chat.
export function aTetto(v) {
  if (!Array.isArray(v.scelte)) return v;
  return { ...v, scelte: v.scelte.filter((x) => x && typeof x === 'object').map((x, i) => {
    const t = String(x.t ?? x.testo ?? x.titolo ?? '').trim() || `Scelta ${i + 1}`;
    return { k: i + 1, t, ...(typeof x.poi === 'string' && x.poi.trim() && { poi: x.poi }) };
  }) };
}
export const CORTO_COSA = 200;
export const CORTO_PERCHE = 60;
const DATA_STORIA = /\b\d{1,2}\/\d{1,2}\b/;
// Sigle che Mario non capisce (C558): numeri di lavori, domande, errori, sessioni.
export const SIGLE = /\b(?:[CBEQ]\d{2,4}|P\d{1,2}[a-z]?)\b/;
export const RIMANDA_CHAT = /\b(?:ti ho (?:dato|mandato|scritto|incollato)|che trovi|che ti do|che ti darò)\b.{0,40}\bin chat\b|\btesto (?:pronto|da incollare)\b/i;
// 📷 C564 S1 (Mario 01/12 14:4x: «mi devi allegare qualche foto in modo chiaro, tipo un prima e un dopo, oppure
// evidenziandomi la cosa, oppure facendomi capire di cosa stiamo parlando»): ogni scheda nata da FOTO_DAL ha almeno una
// foto, oppure il perché senza foto in «senzaFoto» (una frase vera, almeno SENZA_FOTO_MIN caratteri). Le schede di prima
// le completa la chat che le ha fatte (C564 S3), senza rendere rosso il fine turno di tutte le chat in un colpo.
export const FOTO_DAL = '2026-12-02';
export const SENZA_FOTO_MIN = 20;
const isoNata = (d) => { const m = String(d || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
export function senzaFotoNuova(s = {}) {
  if (!(isoNata(s.nata) >= FOTO_DAL)) return false;
  if (Array.isArray(s.foto) && s.foto.length) return false;
  return String(s.senzaFoto || '').trim().length < SENZA_FOTO_MIN;
}
export function difettiDi(md, schede = {}) {
  const righe = [...righeAspetta(md), ...righeAMano(md)], trovate = schedeDi(righe, schede), fuori = [];
  righe.forEach((r, i) => { if (!trovate[i][0]) fuori.push(`riga senza scheda «${r.testo.replace(/\s+/g, ' ').trim().slice(0, 40)}» (--nuova --scrivi)`); });
  for (const n of [...new Set(trovate.map(([x]) => x).filter(Boolean))]) {
    const s = schede[n];
    // C558 (Mario 29/11 «anche le vecchie … devono essere spiegate veramente bene»): tutte le schede aperte, non solo le nate col Kit 57.
    if (!s) continue;
    const c = s.contesto || {}, cosa = String(c.cosa || '').trim(), perche = String(c.perche || '').trim();
    if (cosa.length < CORTO_COSA) fuori.push(`${n}: «Di cosa si tratta» corto (${cosa.length} caratteri su ${CORTO_COSA})`);
    if (perche.length < CORTO_PERCHE) fuori.push(`${n}: «Perché» corto (${perche.length} caratteri su ${CORTO_PERCHE})`);
    const storia = Array.isArray(s.storia) ? s.storia : [];
    if (!storia.length) fuori.push(`${n}: storia vuota («🧩 Come ci siamo arrivati»: un passo per riga, con la data)`);
    storia.forEach((x, k) => {
      if (!x || typeof x !== 'object' || typeof x.testo !== 'string') fuori.push(`${n}: storia ${k + 1} nella forma sbagliata: scrivi { "quando": "gg/mm", "testo": "…" }`);
      else if (!DATA_STORIA.test(String(x.quando || ''))) fuori.push(`${n}: storia ${k + 1} senza data gg/mm nel «quando»`);
    });
    (Array.isArray(s.scelte) ? s.scelte : []).forEach((x, k) => { if (!String(x?.poi || '').trim()) fuori.push(`${n}: scelta ${x?.k ?? k + 1} senza «poi» (cosa succede se la sceglie)`); });
    if (!(Array.isArray(s.tua) && s.tua.length) && !String(s.nasce || '').trim()) fuori.push(`${n}: manca «tua» (le parole di Mario) o «nasce» (da dove nasce)`);
    if (s.tipo === 'foto' && !(Array.isArray(s.foto) && s.foto.length)) fuori.push(`${n}: tipo foto senza foto`);
    else if (senzaFotoNuova(s)) fuori.push(`${n}: senza foto (dal ${FOTO_DAL.split('-').reverse().slice(0, 2).join('/')} ogni domanda ne ha almeno una chiara: prima e dopo, la cosa evidenziata o di cosa parliamo, con la scritta in alto; se proprio non serve, il perché in «senzaFoto»)`);
    // 👣 C558 (Mario 29/11 «passo passo, a prova di stupido»): se chiede di guardare, provare o fare, i passi dall'inizio.
    const dove = String(c.dove || '');
    if (['foto', 'telefono', 'mano'].includes(s.tipo) && (dove.match(/[→›]/g) || []).length < 2) fuori.push(`${n}: manca «👣 Dove guardare» (contesto.dove: almeno 2 passi « → » coi nomi dello schermo, poi « · Cosa devi vedere: …»)`);
    if (SIGLE.test(`${s.titolo || ''} ${cosa}`)) fuori.push(`${n}: sigle nel titolo o in «Di cosa si tratta» (${`${s.titolo || ''} ${cosa}`.match(SIGLE)[0]}): scrivi a parole`);
  }
  // Mario 29/11: «dov'è il testo? … non me lo mostra né la bacheca né tu in chat». Una scheda aperta (vecchia o nuova)
  // non rimanda MAI alla chat: il testo va nel campo contesto.incolla, il link scritto per intero.
  for (const n of [...new Set(trovate.map(([x]) => x).filter(Boolean))]) {
    const s = schede[n];
    if (s && !s.chiusa && RIMANDA_CHAT.test(String(s.contesto?.come || "")) && !String(s.contesto?.incolla || '').trim()) {
      fuori.push(`${n}: rimanda alla chat («ti ho dato in chat», «testo pronto»…): scrivi il testo in contesto.incolla e i link per intero`);
    }
  }
  fuori.push(...difettiEsito(schede));
  return fuori;
}
// Le schede che nessuna riga prende più e non ancora chiuse (N1, C555): la cosa è finita, la riga tolta. Restano nel
// file (il numero non si riusa mai), con «chiusa», così non rubano una riga nuova che comincia con lo stesso «trova».
export function senzaRigaDi(md, schede = {}) {
  const prese = new Set(schedeDi([...righeAspetta(md), ...righeAMano(md)], schede).map(([n]) => n).filter(Boolean));
  return Object.keys(schede).filter((n) => /^B\d+$/.test(n) && !prese.has(n) && !schede[n]?.chiusa);
}
// Oggi in ora italiana, «gg/mm/aaaa» (l'orologio del contenitore è UTC: E235).
export const oggiDi = (adesso = new Date()) => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit', year: 'numeric' }).format(adesso);

// 🔴 o scadenza entro 7 giorni = urgente, 🛑 = blocca un lavoro, a mano senza fretta = quando vuoi (anche per gli altri progetti).
function prioritaDi(r, prima, fraEntro) {
  if (r.segni.includes('🔴') || /🔴/.test(prima) || (fraEntro !== null && fraEntro <= SETTIMANA)) return 'urgente';
  if (r.segni.includes('🛑') || /🛑/.test(prima)) return 'blocca';
  return r.fonte === 'mano' ? 'quando' : 'normale';
}

// Tutte le schede, in ordine (priorità, poi la più vecchia), e i numeri contati qui.
// aiuti (da genera.mjs, per non importarlo qui): pulisci = testoPerMario, scelte = scelteScritte, risposta = B7 → «A-…».
// Le voci nell'ordine del file (righe di «0. Aspetta Mario», poi «3. Mario a mano»): le usa anche il pacco (N3).
export function vociDi(md, { schede = {}, adesso = new Date(), radice = RADICE, aiuti = {} } = {}) {
  const pulisci = aiuti.pulisci || ((t) => String(t).replace(/`/g, '').replace(/\*\*/g, ''));
  const scelteDi = aiuti.scelte || (() => ({ scelte: [], consiglio: '' }));
  const tutte = [...righeAspetta(md), ...righeAMano(md)], trovate = schedeDi(tutte, schede);
  const voci = tutte.map((r, i) => {
    const [n, s] = trovate[i];
    const [prima, ...dopo] = r.testo.split(/📌\s*Di cosa parliamo:?/);
    const codici = [...new Set((r.testo.match(/\bC\d{2,3}[a-z]?\b/g) || []).concat(r.n && /^C/.test(r.n) ? [r.n] : []))];
    const data = dataDi(r.quando, adesso);
    const entro = s?.entro ? scadenzaDi(s.entro, adesso) : entroDi(r.testo, adesso);
    const fraEntro = entro ? giorniFra(adesso, entro) : null;
    const priorita = s?.priorita && PRIORITA.includes(s.priorita) ? s.priorita : prioritaDi(r, prima, fraEntro);
    const scritte = scelteDi(pulisci(prima));
    // Le parole di Mario: quelle scritte nella scheda; se la scheda dice da dove nasce («nasce»), niente parole prese da sole
    // (un lavoro grande come C476 ha decine di richieste: le sue prime righe non parlano di questa cosa).
    const tue = s?.tua?.length ? s.tua : s?.nasce ? [] : paroleDi(s?.lavoro ? [s.lavoro, ...codici] : codici, radice);
    return {
      numero: n || '',
      fonte: r.fonte,
      ...(r.n && { lavoro: r.n }),
      // C561: un controllo 🔎 non conta fra le domande: la pagina lo mette nel tasto a parte «🔎 Da provare».
      ...(r.segni.includes('🔎') && { controllo: true }),
      titolo: s?.titolo || corto(pulisci(scritte.contesto || prima).replace(/\s*\(\s*\d\s*[^()]*\)\s*$/, ''), 140),
      priorita,
      tipo: s?.tipo && TIPI.includes(s.tipo) ? s.tipo : tipoDi(prima),
      ...(s?.minuti && { minuti: s.minuti }),
      quando: r.quando,
      giorni: data ? Math.max(0, giorniFra(data, adesso)) : null,
      ...(entro && { entro: `${String(entro.getDate()).padStart(2, '0')}/${String(entro.getMonth() + 1).padStart(2, '0')}`, fraEntro }),
      segno: r.segno,
      chat: r.chat,
      codici,
      testo: pulisci(prima),
      // Il contesto vale solo con «Di cosa si tratta» scritto (una bozza di --nuova non lo ha ancora).
      contesto: s?.contesto?.cosa ? s.contesto : null,
      perche: pulisci(dopo.join(' ')).trim(),
      tua: tue,
      ...(s?.nasce && { nasce: s.nasce }),
      // «🧩 Come ci siamo arrivati» (N2, C555): solo la forma { quando: "gg/mm", testo }; le altre le segnala --controlla.
      ...(storiaDi(s).length && { storia: storiaDi(s) }),
      scelte: s?.scelte || scritte.scelte,
      consiglio: s?.consiglio || scritte.consiglio || '',
      // Foto della scheda (C551): { f: nome della copia piccola, d: didascalia, q: «prima» | «dopo» }, solo se la copia c'è.
      foto: (Array.isArray(s?.foto) ? s.foto : []).filter((x) => x?.da)
        .map((x) => ({ f: nomeFotoBacheca(x.da), d: x.dida || '', ...(x.quando && { q: x.quando }) }))
        .filter((x) => existsSync(join(radice, CARTELLA_FOTO, `${x.f}.webp`))),
      // Risposta col tocco: stesso Worker delle domande dell'Atlante («A-» + 8 lettere), fatta dal numero della scheda.
      ...(n && aiuti.risposta && { risposta: aiuti.risposta(n) }),
    };
  });
  return voci;
}
export function bachecaDi(md, opzioni = {}) {
  const voci = vociDi(md, opzioni);
  voci.sort((a, b) => PRIORITA.indexOf(a.priorita) - PRIORITA.indexOf(b.priorita)
    || (a.fraEntro ?? 999) - (b.fraEntro ?? 999) || (b.giorni ?? 0) - (a.giorni ?? 0));
  const conta = (f) => voci.filter(f).length;
  return {
    voci,
    conti: {
      tutte: voci.length,
      ...Object.fromEntries(PRIORITA.map((p) => [p, conta((v) => v.priorita === p)])),
      settimana: conta((v) => (v.giorni ?? 0) >= SETTIMANA),
      scadenza: conta((v) => v.entro),
      veloci: conta((v) => v.minuti && v.minuti <= VELOCE),
      ...Object.fromEntries(TIPI.map((t) => [t, conta((v) => v.tipo === t)])),
      senzaScheda: conta((v) => !v.numero),
      controlli: conta((v) => v.controllo),
    },
  };
}

// 📦 Il pacco (N3, C555): le domande di QUESTO progetto per la Bacheca di tutti i progetti, già unite riga ↔ scheda,
// nell'ordine del file, senza niente che dipende dall'ora (età e urgenza per scadenza le calcola la pagina), uguale al
// byte se niente cambia: il lavoro «Bacheca: invio» parte solo quando cambia questo file.
export const FILE_PACCO = join('atlante', 'bacheca-pacco.json');
export const TETTO_BUSTA = 900_000;
export const PESANTE = 720_000;
// Le schede non si accorciano (Mario 29/11): quando le parole si avvicinano al tetto lo si alza nel Worker di RVC.
const PESANTE_AVVISO = (stima) => `pacco pesante: ${stima.toLocaleString('it-IT')} su ${TETTO_BUSTA.toLocaleString('it-IT')} caratteri di sole parole (le foto viaggiano a parte): avvisa Mario, in RVC si alza MAX_BUSTA_FUORI del Worker; le schede non si accorciano`;
const isoDi = (d) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : null);
// Il centro è il progetto che ha l'Atlante (RVC): lì il pacco non si controlla (si fa a mano solo per la prova dal vivo).
export const centro = (radice = RADICE) => existsSync(join(radice, 'tools', 'atlante', 'genera.mjs'));
// «# RVC 🛎️ · regole del progetto» → { nome: 'RVC', icona: '🛎️' }; senza icona, icona vuota.
export function testaDi(claude) {
  const riga = String(claude || '').split('\n').find((r) => /^#\s+\S/.test(r)) || '';
  const prima = riga.replace(/^#\s+/, '').split(' · ')[0].trim();
  const m = prima.match(/^(.*?)\s+([^\p{L}\p{N}\s]+)$/u);
  return m ? { nome: m[1].trim(), icona: m[2] } : { nome: prima, icona: '' };
}
// Le impronte delle foto: prime 12 cifre di sha256 del file (cambia la foto → cambia il pacco).
export const impronta = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 12);
export function paccoDi(md, { schede = {}, accettate = {}, nome = '', icona = '', kit = '', impronte = {}, adesso = new Date(), radice = RADICE, aiuti = {}, grezzo = false } = {}) {
  const righe = [...righeAspetta(md), ...righeAMano(md)], trovate = schedeDi(righe, schede);
  const voci = vociDi(md, { schede, adesso, radice, aiuti }); // stesso ordine di «righe»
  const fuori = righe.map((r, i) => {
    const [n, s] = trovate[i], v = voci[i];
    const prima = r.testo.split(/📌\s*Di cosa parliamo:?/)[0];
    const entro = s?.entro ? scadenzaDi(s.entro, adesso) : entroDi(r.testo, adesso);
    const voce = {
      numero: n || '',
      fonte: r.fonte,
      ...(dataDi(r.quando, adesso) && { data: isoDi(dataDi(r.quando, adesso)) }),
      segni: r.segni || [],
      segno: r.segno || '',
      chat: r.chat || '',
      titolo: v.titolo,
      tipo: v.tipo,
      ...(v.minuti && { minuti: v.minuti }),
      priorita: s?.priorita && PRIORITA.includes(s.priorita) ? s.priorita : prioritaDi(r, prima, null),
      ...(entro && { entro: isoDi(entro) }),
      testo: v.testo,
      ...(v.perche && { perche: v.perche }),
      ...(v.contesto && { contesto: v.contesto }),
      ...(v.storia && { storia: v.storia }),
      ...(v.tua?.length && { tua: v.tua.map((x) => ({ quando: x.quando || '', testo: x.testo || '' })) }),
      ...(v.nasce && { nasce: v.nasce }),
      scelte: v.scelte || [],
      ...(v.consiglio && { consiglio: v.consiglio }),
      ...(v.foto?.length && { foto: v.foto }),
    };
    return grezzo ? voce : aTetto(voce);
  });
  const chiavi = [...new Set(fuori.flatMap((v) => (v.foto || []).map((x) => x.f)))].filter((k) => impronte[k]).sort();
  const chiuse = chiuseDi(schede);
  return { v: 1, nome, icona, kit, voci: fuori, accettate, ...(chiuse.length && { chiuse }), foto: Object.fromEntries(chiavi.map((k) => [k, impronte[k]])) };
}
export const testoPacco = (p) => `${JSON.stringify(p, null, 1)}\n`;
// 🖼️ Le foto di RVC in una busta a parte (C555 P7): { v: 1, solo: 'foto', foto: { chiave: impronta } } con le sole foto
// delle schede aperte (le stesse del pacco), chiavi in ordine. Solo nel centro: negli altri progetti le foto viaggiano
// già nel loro pacco. Scritto solo se cambia (il lavoro «Bacheca: invio» parte quando cambia).
export const FILE_PACCO_FOTO = join('atlante', 'bacheca-foto-pacco.json');
export const paccoFotoDi = (pacco, dove = {}) => {
  const tutte = { ...(pacco.foto || {}), ...dove };
  // C564: le schede chiuse di RVC viaggiano qui (fuori dai dati del sito, pieni), come le foto.
  return { v: 1, solo: 'foto', ...(pacco.chiuse?.length && { chiuse: pacco.chiuse }), foto: Object.fromEntries(Object.keys(tutte).sort().map((k) => [k, tutte[k]])) };
};
// 📷 Foto «dove lo vedi» delle cose da controllare (C558, Mario 29/11 12:08 «Non mi carichi una foto di dove lo trovo»):
// nella riga del Da fare, dopo «· prova: …», «📷 `archivio/<C>/…png`» (la cosa col cerchio rosso, scritta in alto).
// Solo righe aperte (con «👁 Lo vedi», senza «👁 Visto»). Viaggiano SOLO nella busta delle foto: i dati del sito sono quasi
// pieni (29/11: 1.597K su 1.620K); la scheda «👁 Da controllare» dell'Atlante le mostra appena arrivano (genera.mjs › promesseDi).
export const FOTO_DOVE = /📷\s*`(archivio\/[^`\s]+\.(?:png|jpe?g|webp))`/gu;
export function fotoDoveDi(md) {
  const out = [];
  for (const r of String(md || '').split('\n')) {
    const n = r.match(/^\|\s*(C\d+)\s*\|/)?.[1];
    if (!n || !/👁\s*Lo vedi/u.test(r) || /👁\s*Visto/iu.test(r)) continue;
    const m = [...r.matchAll(FOTO_DOVE)].pop();
    if (m) out.push({ lavoro: n, da: m[1], nome: nomeFotoBacheca(m[1]) });
  }
  return out;
}
// Le impronte delle foto «dove» già fatte (copia in CARTELLA_FOTO): { chiave: impronta }. Quelle senza copia aspettano
// tools/atlante/foto-bacheca.mjs.
export function improntePerDove(md, radice = RADICE) {
  const out = {};
  for (const { nome } of fotoDoveDi(md)) {
    const f = join(radice, CARTELLA_FOTO, `${nome}.webp`);
    if (existsSync(f)) out[nome] = impronta(readFileSync(f));
  }
  return out;
}
// → { testo, scritto } (testo vuoto fuori dal centro). Lo usano --pacco-foto e tools/atlante/foto-bacheca.mjs.
export function scriviPaccoFoto(md, { radice = RADICE, scrivi = true } = {}) {
  if (!centro(radice)) return { testo: '', scritto: false };
  const testo = testoPacco(paccoFotoDi(paccoDelProgetto(md, radice).pacco, improntePerDove(md, radice))), f = join(radice, FILE_PACCO_FOTO);
  if (!scrivi || (existsSync(f) && readFileSync(f, 'utf8') === testo)) return { testo, scritto: false };
  mkdirSync(join(radice, 'atlante'), { recursive: true });
  writeFileSync(f, testo);
  return { testo, scritto: true };
}
// Quanto peserà la busta chiusa per Mario: pacco + foto in base64, × 1,34 (la cifratura in base64).
export function stimaBusta(testo, byteFoto = []) {
  const foto = byteFoto.reduce((t, b) => t + 'data:image/webp;base64,'.length + Math.ceil(b / 3) * 4, 0);
  return Math.ceil((String(testo).length + foto) * 1.34);
}
// Il pacco di questo progetto, letto dai suoi file (CLAUDE.md, VERSIONE del kit, schede, foto).
export function paccoDelProgetto(md, radice = RADICE, { grezzo = false } = {}) {
  const leggi = (f) => (existsSync(join(radice, f)) ? readFileSync(join(radice, f), 'utf8') : '');
  const file = existsSync(join(radice, FILE_SCHEDE)) ? JSON.parse(readFileSync(join(radice, FILE_SCHEDE), 'utf8')) : { schede: {}, _ultimo: 0 };
  const { nome, icona } = testaDi(leggi('CLAUDE.md'));
  const kit = leggi(join('docs', 'kit-progetto', 'VERSIONE')).split('\n')[0].trim();
  const cartella = join(radice, CARTELLA_FOTO), impronte = {};
  if (existsSync(cartella)) for (const f of readdirSync(cartella).filter((x) => x.endsWith('.webp'))) {
    const buf = readFileSync(join(cartella, f)), k = f.replace(/\.webp$/, '');
    impronte[k] = impronta(buf);
  }
  const pacco = paccoDi(md, { schede: file.schede || {}, accettate: file.accettate || {}, nome, icona, kit, impronte, radice, grezzo });
  const testo = testoPacco(pacco);
  // Dal C563 (Worker nuovo) ogni foto viaggia da sola: nella busta restano le parole. Il conto con le foto dentro dava
  // «pesante» falso e diceva «togli foto» (E590: Pronti 01/12, 1.085.013 su 900.000 con una busta di 1 pezzo).
  return { pacco, testo, stima: stimaBusta(testo) };
}


export function leggiSchede(radice = RADICE) {
  const f = join(radice, FILE_SCHEDE);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).schede || {} : {};
}

// Il numero più alto mai dato: quello delle schede e «_ultimo» (resta anche se una scheda vecchia viene tolta).
export const ultimoNumero = (file) => Math.max(Number(file?._ultimo) || 0, ...Object.keys(file?.schede || {}).map((n) => Number(n.slice(1)) || 0));
// E597 (Bacheca 32, 01/12): due chat hanno dato B182 a due schede diverse a pochi minuti (--nuova leggeva solo il file di
// questo contenitore; l'ha visto il conflitto del merge). Prima di scrivere: git fetch del ramo di lavoro e l'ultimo numero
// su GitHub. Senza ramo, senza rete o senza il file su GitHub: null (non si ferma niente).
export function ultimoSuGitHub(radice = RADICE) {
  try {
    const ramo = readFileSync(join(radice, '.claude', 'ramo-di-lavoro.txt'), 'utf8').trim();
    if (!/^[\w./-]+$/.test(ramo)) return null;
    const git = (...a) => execFileSync('git', a, { cwd: radice, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 60_000, stdio: ['ignore', 'pipe', 'ignore'] });
    git('fetch', '-q', 'origin', ramo);
    return ultimoNumero(JSON.parse(git('show', `origin/${ramo}:${FILE_SCHEDE}`)));
  } catch {
    return null;
  }
}
// Il «trova» di una riga: l'inizio del suo testo (dopo data e chat), lungo quanto basta per non stare in un'altra riga.
export function trovaDi(r, righe) {
  const t = r.testo.replace(/\s+/g, ' ');
  for (let n = 30; n <= t.length; n += 10) {
    const pezzo = t.slice(0, n).replace(/\s+\S*$/, '').trim();
    if (pezzo.length >= 24 && righe.filter((x) => x.riga.includes(pezzo)).length === 1) return pezzo;
  }
  return t.slice(0, 80).trim();
}
// Le schede che prendono più di una riga: [[«B138», 2]] (il «trova» è l'inizio anche di una riga nuova).
export function doppieDi(md, schede = {}) {
  const prese = schedeDi([...righeAspetta(md), ...righeAMano(md)], schede).map(([n]) => n).filter(Boolean);
  return [...new Set(prese)].map((n) => [n, prese.filter((x) => x === n).length]).filter(([, q]) => q > 1);
}
// Le bozze per le righe senza scheda, coi numeri liberi dopo l'ultimo.
export function bozzeDi(md, file, adesso = new Date()) {
  const schede = file?.schede || {}, righe = [...righeAspetta(md), ...righeAMano(md)];
  let ultimo = ultimoNumero(file);
  const trovate = schedeDi(righe, schede);
  return righe.filter((r, i) => !trovate[i][0]).map((r) => {
    const [prima] = r.testo.split(/📌\s*Di cosa parliamo:?/);
    const pulito = prima.replace(/`/g, '').replace(/\*\*/g, '').trim();
    ultimo += 1;
    return [`B${ultimo}`, {
      trova: trovaDi(r, righe),
      titolo: corto(pulito.replace(/\s*\([^()]*\)\s*\.?$/, ''), 80),
      tipo: tipoDi(prima),
      minuti: 2,
      contesto: { cosa: '', perche: '', senza: '' },
      // Kit 57 (N2): la data di nascita fa partire i controlli di --controlla; la storia la scrive la chat.
      nata: oggiDi(adesso),
      storia: [],
    }];
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const daFare = join(RADICE, 'docs', 'DA-FARE.md');
  const md = existsSync(daFare) ? readFileSync(daFare, 'utf8') : '';
  const { voci, conti } = bachecaDi(md, { schede: leggiSchede() });
  const chiesto = process.argv[2] || '';
  const riga = (v) => `${v.numero || '—'} · ${v.priorita} · ${v.tipo} · ${v.giorni ?? '?'} g${v.entro ? ` · entro ${v.entro}` : ''} · ${v.segno} ${v.chat} · ${v.titolo}`;
  if (/^B\d+$/i.test(chiesto)) {
    const v = voci.find((x) => x.numero === chiesto.toUpperCase());
    const c = v ? null : chiuseDi(leggiSchede()).find((x) => x.numero === chiesto.toUpperCase());
    console.log(v ? JSON.stringify(v, null, 1) : c ? `${chiesto}: CHIUSA il ${c.chiusa}.\n${JSON.stringify(c, null, 1)}` : `${chiesto}: nessuna scheda con questo numero.`);
  } else if (chiesto === '--titoli') {
    // Per .claude/hooks/avvio-check.py («⚠️ Aspettano te»): numero, titolo semplice e la riga, separati da tabulazioni.
    const righe = righeAspetta(md), trovate = schedeDi(righe, leggiSchede());
    righe.forEach((r, i) => { if (trovate[i][1]?.titolo) console.log(`${trovate[i][0]}\t${trovate[i][1].titolo}\t${r.riga}`); });
  } else if (chiesto === '--controlla') {
    // Zitto e 0 se va tutto bene; sennò 1 e UNA riga (la legge l'hook di fine turno, Kit 57).
    const difetti = difettiDi(md, leggiSchede());
    // 📏 Anche nel centro: le schede di RVC le mostra la stessa pagina.
    // Sul pacco GREZZO (prima di aTetto): la scheda vera va corretta, anche se il pacco che parte è già sistemato.
    difetti.push(...oltreITetti(paccoDelProgetto(md, RADICE, { grezzo: true }).pacco.voci));
    if (!centro()) {
      const { testo, stima } = paccoDelProgetto(md), f = join(RADICE, FILE_PACCO);
      if (!existsSync(f) || readFileSync(f, 'utf8') !== testo) difetti.push('pacco vecchio: lancia node tools/atlante/bacheca.mjs --pacco --scrivi e fai il commit');
      // «Pesante» è un avviso: da solo non ferma (il giro avvisa dal 70 % della busta vera), si dice solo con altri difetti.
      if (difetti.length && stima > PESANTE) difetti.push(PESANTE_AVVISO(stima));
    } else {
      // C564: in RVC le chiuse viaggiano con le foto: una scheda chiusa (o un esito nuovo) rifà la busta delle foto.
      const { testo } = scriviPaccoFoto(md, { scrivi: false }), f = join(RADICE, FILE_PACCO_FOTO);
      if (testo && (!existsSync(f) || readFileSync(f, 'utf8') !== testo)) difetti.push(`${FILE_PACCO_FOTO} vecchio (foto o schede chiuse cambiate): lancia node tools/atlante/bacheca.mjs --pacco-foto --scrivi e fai il commit`);
    }
    if (difetti.length) { console.log(`BACHECA: ${difetti.join(' · ')}`); process.exitCode = 1; }
  } else if (chiesto === '--pacco') {
    const { testo, stima } = paccoDelProgetto(md), f = join(RADICE, FILE_PACCO);
    // Nel centro (RVC) le domande la pagina le legge dai dati del sito: il pacco farebbe partire una busta con le schede
    // al posto di quella delle sole foto (30/11: 21 foto mandate invece di 27). Le foto: --pacco-foto o foto-bacheca.mjs.
    if (centro() && process.argv.includes('--scrivi')) {
      console.error(`In RVC ${FILE_PACCO} non serve (C555 P7): per le foto delle schede node tools/atlante/foto-bacheca.mjs.`);
      process.exitCode = 1;
    } else if (!process.argv.includes('--scrivi')) process.stdout.write(testo);
    else if (existsSync(f) && readFileSync(f, 'utf8') === testo) console.log(`${FILE_PACCO}: uguale, non lo riscrivo.`);
    else { mkdirSync(join(RADICE, 'atlante'), { recursive: true }); writeFileSync(f, testo); console.log(`${FILE_PACCO}: scritto (${testo.length} caratteri). Fai il commit: parte «Bacheca: invio».`); }
    if (process.argv.includes('--scrivi') && stima > PESANTE) console.error(`⚠️ ${PESANTE_AVVISO(stima)}.`);
  } else if (chiesto === '--pacco-foto') {
    const scrivi = process.argv.includes('--scrivi'), { testo, scritto } = scriviPaccoFoto(md, { scrivi });
    if (!testo) { /* fuori dal centro: niente, zitto */ } else if (!scrivi) process.stdout.write(testo);
    else console.log(scritto ? `${FILE_PACCO_FOTO}: scritto (${Object.keys(JSON.parse(testo).foto).length} foto). Fai il commit: parte «Bacheca: invio».` : `${FILE_PACCO_FOTO}: uguale, non lo riscrivo.`);
  } else if (chiesto === '--chiudi') {
    const f = join(RADICE, FILE_SCHEDE), file = JSON.parse(readFileSync(f, 'utf8')), via = senzaRigaDi(md, file.schede || {});
    if (!via.length) console.log('Nessuna scheda da chiudere: ogni scheda aperta ha la sua riga.');
    else if (process.argv.includes('--scrivi')) {
      const oggi = oggiDi();
      for (const n of via) file.schede[n].chiusa = oggi;
      writeFileSync(f, `${JSON.stringify(file, null, 1)}\n`);
      console.log(`Chiuse ${via.join(', ')} (${oggi}) in ${FILE_SCHEDE}. Ora per ognuna com'è finita (C564): node tools/atlante/bacheca.mjs --esito <Bn> risposta|superata|fatta "<risposta di Mario>" "<cosa è successo dopo>" --scrivi; poi il commit.`);
    } else console.log(`Da chiudere (senza più riga): ${via.join(', ')}. Con --scrivi le chiudo.`);
  } else if (chiesto === '--esito') {
    const [n = '', come = '', risposta = '', fatto = ''] = process.argv.slice(3).filter((x) => x !== '--scrivi');
    const N = n.toUpperCase(), f = join(RADICE, FILE_SCHEDE), file = JSON.parse(readFileSync(f, 'utf8')), s = file.schede?.[N];
    const esito = { quando: oggiDi().slice(0, 5), come, risposta: unaRiga(risposta), fatto: unaRiga(fatto) };
    if (!/^B\d+$/.test(N) || !s) { console.error(`${n || '?'}: nessuna scheda con questo numero.`); process.exitCode = 1; }
    else if (!esitoDi({ esito }) || !esito.fatto || (come === 'risposta' && !esito.risposta)) {
      console.error('Uso: node tools/atlante/bacheca.mjs --esito B7 risposta|superata|fatta "<risposta di Mario a parole>" "<cosa è successo dopo, o perché è superata>" [--scrivi]');
      process.exitCode = 1;
    } else if (!process.argv.includes('--scrivi')) console.log(JSON.stringify({ [N]: esito }, null, 1));
    else {
      s.esito = esito;
      writeFileSync(f, `${JSON.stringify(file, null, 1)}\n`);
      console.log(`${N}: esito scritto in ${FILE_SCHEDE}${s.chiusa ? '' : ' (scheda ancora aperta: si chiude quando togli la sua riga, poi --chiudi --scrivi)'}; fai il commit.`);
    }
  } else if (chiesto === '--senza') {
    for (const v of voci.filter((x) => !x.numero)) console.log(riga(v));
  } else if (chiesto === '--nuova') {
    const f = join(RADICE, FILE_SCHEDE), file = JSON.parse(readFileSync(f, 'utf8')), bozze = bozzeDi(md, file);
    // Una riga nuova che contiene il «trova» di una scheda vecchia le prende la scheda (C555, 27/11: «Sezione «Magic Cross
    // Triad»» era l'inizio di due righe): qui lo si dice, invece di «ogni riga ha già la sua scheda».
    const doppie = doppieDi(md, file.schede || {});
    const remoto = bozze.length && process.argv.includes('--scrivi') ? ultimoSuGitHub() : null;
    if (doppie.length) {
      for (const [n, quante] of doppie) console.log(`⚠️ ${n} prende ${quante} righe: il suo «trova» («${file.schede[n].trova}») è troppo corto. Allungalo con parole che ha solo la sua riga, poi rifai --nuova.`);
      process.exitCode = 1;
    } else if (!bozze.length) console.log('Ogni riga ha già la sua scheda.');
    else if (process.argv.includes('--scrivi') && (remoto ?? 0) > ultimoNumero(file)) {
      console.log(`⚠️ Su GitHub l'ultima scheda è B${remoto}, qui B${ultimoNumero(file)}: un'altra chat ne ha aggiunte. Prima git merge di origin, poi rifai --nuova --scrivi (mai due schede con lo stesso numero, E597).`);
      process.exitCode = 1;
    } else if (process.argv.includes('--scrivi')) {
      for (const [n, s] of bozze) file.schede[n] = s;
      file._ultimo = ultimoNumero(file);
      writeFileSync(f, `${JSON.stringify(file, null, 1)}\n`);
      console.log(`Scritte ${bozze.map(([n]) => n).join(', ')} in ${FILE_SCHEDE}: ora titolo semplice e contesto (cosa, perche, senza; scelte con «poi»).`);
    } else console.log(JSON.stringify(Object.fromEntries(bozze), null, 1));
  } else {
    const aperte = senzaRigaDi(md, leggiSchede()).length;
    console.log(`${conti.tutte} cose per Mario · ${conti.urgente} urgenti · ${conti.blocca} bloccano · ${conti.settimana} ferme da una settimana · ${conti.senzaScheda} senza scheda · ${aperte} schede senza riga e non chiuse`);
    for (const v of voci) console.log(riga(v));
  }
}
