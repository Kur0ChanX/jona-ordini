#!/usr/bin/env node
// 📮 Posta di ritorno della 📌 Bacheca comune (K2, C555, Kit 57). Negli altri progetti le risposte che Mario tocca nella
// Bacheca di RVC arrivano nel repo di RVC, in atlante/risposte-fuori/<proprietario>--<repo>.json (lavoro «Atlante:
// risposte di Mario»): questo strumento le legge con la chiave del kit (tools/scarica-kit.py --leggi, 8 s) e le dà alla
// chat del progetto all'avvio (.claude/hooks/avvio-check.py › risposte_bacheca). Nel centro (RVC, ha genera.mjs) esce
// zitto: lì le legge tools/atlante/risposte.mjs. Dal file prende SOLO numero, scelta, ora e il testo libero di Mario
// (sempre fra «», al massimo 500 caratteri): titolo, chat e scelte vengono dalle schede del progetto (rapporto 04, MEDIA 10).
// Uso:
//   node tools/atlante/posta.mjs nuove               → una riga per ogni risposta nuova a una scheda aperta
//   node tools/atlante/posta.mjs accetta B7 "<breve>" → atlante/bacheca.json › accettate.B7, poi rifà il pacco
// Uscita: 0 riuscito · 1 errore (rete, chiave, file storto, niente da accettare: il motivo su stderr). Prova:
// tests/atlante-posta.test.js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bachecaDi, centro, FILE_PACCO, FILE_SCHEDE, paccoDelProgetto } from './bacheca.mjs';

const RADICE = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
export const CARTELLA = 'atlante/risposte-fuori';
const NUMERO = /^B\d{1,5}$/;
const SCELTA = /^([1-9]|altro|dopo)$/;
const NON_HO_CAPITO = /non ho capito/i;

// «proprietario/repo» in minuscolo dall'indirizzo di origin (https, ssh o proxy locale): le ultime due parti.
export function repoDi(indirizzo) {
  const parti = String(indirizzo || '').trim().replace(/\.git$/i, '').replace(/\/+$/, '').split(/[/:]/).filter(Boolean);
  if (parti.length < 2) return '';
  const repo = `${parti.at(-2)}/${parti.at(-1)}`.toLowerCase();
  return /^[a-z0-9_.-]{1,100}\/[a-z0-9_.-]{1,100}$/.test(repo) && !repo.split('/').some((x) => x === '.' || x === '..') ? repo : '';
}
export const fileDelRepo = (repo) => `${CARTELLA}/${repo.replace('/', '--')}.json`;

// Le risposte buone del file, con i soli campi che servono (gli altri si buttano: il file arriva da fuori).
export function pulisci(file) {
  const lista = Array.isArray(file?.risposte) ? file.risposte : [];
  return lista.filter((r) => typeof r?.n === 'string' && NUMERO.test(r.n) && typeof r.s === 'string' && SCELTA.test(r.s)
    && Number.isSafeInteger(r.quando) && r.quando > 0
    && (r.s !== 'altro' || (typeof r.testo === 'string' && r.testo.trim() && [...r.testo].length <= 500)))
    .map((r) => ({ n: r.n, s: r.s, testo: r.s === 'altro' ? r.testo : '', quando: r.quando }));
}

const quandoRoma = (ms) => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(ms));
const oraRoma = (ms) => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' }).format(new Date(ms));
// Il testo di Mario fra «»: una riga sola, senza «» dentro (così nessuno può chiudere le virgolette e scrivere fuori).
const parole = (t) => `«${[...String(t || '').replace(/\s+/g, ' ').replace(/[«»]/g, '"').trim()].slice(0, 500).join('')}»`;

// Le righe per la chat (Fable 29/11, punto 4): 1-9 = falla e accettala; «dopo» (Ho sbagliato) = nessuna riga; «altro» con
// «non ho capito» = riscrivi il contesto, senza chiudere; ogni altro «altro» = un suo messaggio.
export function righeDi(risposte, { schede = {}, accettate = {}, voci = [] } = {}) {
  const perNumero = new Map(voci.filter((v) => v.numero).map((v) => [v.numero, v]));
  const fuori = [];
  for (const r of risposte) {
    const s = schede[r.n];
    if (!s || s.chiusa || r.s === 'dopo') continue;
    if (Number(accettate[r.n]?.risposta) >= r.quando) continue;
    const v = perNumero.get(r.n) || {};
    const titolo = String(s.titolo || v.titolo || '').replace(/[«»]/g, '"');
    const chat = v.chat || '', diChat = chat ? `, chat ${chat}` : '';
    const testa = `${r.n} «${titolo}» (${quandoRoma(r.quando)})${diChat}`;
    const chiudi = `togli la riga da «0. Aspetta Mario», node tools/atlante/bacheca.mjs --chiudi --scrivi, com'è finita con node tools/atlante/bacheca.mjs --esito ${r.n} risposta "<risposta di Mario>" "<cosa è successo dopo>" --scrivi e accettala (node tools/atlante/posta.mjs accetta ${r.n} "…")`;
    if (r.s === 'altro' && NON_HO_CAPITO.test(r.testo)) {
      fuori.push(`Mario non ha capito la ${testa}, scrive: ${parole(r.testo)}. Se è della tua chat: riscrivi il contesto più semplice in atlante/bacheca.json (solo fatti dei documenti) e accettala (node tools/atlante/posta.mjs accetta ${r.n} "riscritta"); la riga resta in «0. Aspetta Mario», niente --chiudi.`);
    } else if (r.s === 'altro') {
      fuori.push(`Mario ha risposto dalla 📌 Bacheca alla ${testa}: nessun numero, scrive: ${parole(r.testo)}. Leggilo come un suo messaggio: se decide, falla, ${chiudi}; se chiede, rispondi in chat e accettala senza chiudere.${chat ? ` Se non è della tua chat lasciala alla chat ${chat}.` : ''}`);
    } else {
      const scelta = (Array.isArray(v.scelte) ? v.scelte : Array.isArray(s.scelte) ? s.scelte : []).find((x) => String(x?.k) === r.s);
      fuori.push(`Mario ha risposto dalla 📌 Bacheca alla ${testa}: scelta ${r.s}${scelta?.t ? ` ${parole(scelta.t)}` : ''}. Se la ${r.n} è della tua chat: falla, ${chiudi}; sennò lasciala alla chat ${chat || 'giusta'}.`);
    }
  }
  return fuori;
}

// Il file delle risposte di questo progetto, dal ramo di RVC (chiave del kit). 404 = nessun file ancora (progetto appena
// collegato, il lavoro delle risposte non è ancora passato): null, non è un errore. Altro errore: eccezione col motivo.
export function leggiDaRvc(percorso, { radice = RADICE } = {}) {
  try {
    return execFileSync('python3', ['-I', join(radice, 'tools', 'scarica-kit.py'), '--leggi', percorso],
      { cwd: radice, encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    if (e.status === 4) return null;
    const motivo = String(e.stdout || '').trim().split('\n').pop() || (e.code === 'ETIMEDOUT' || e.signal ? 'oltre 8 s' : e.message);
    throw new Error(`risposte della Bacheca non lette: ${motivo.slice(0, 200)}`);
  }
}

function repoDelProgetto(radice) {
  try {
    return repoDi(execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: radice, encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch {
    return '';
  }
}
const leggiJson = (f) => JSON.parse(readFileSync(f, 'utf8'));

// Le risposte del file letto da RVC (null = nessun file). File storto: eccezione.
function risposteDi(testo) {
  if (testo === null) return [];
  let file;
  try {
    file = JSON.parse(testo);
  } catch {
    throw new Error('risposte della Bacheca non lette: file storto');
  }
  return pulisci(file);
}

export function nuove({ radice = RADICE, leggi = leggiDaRvc, repo = repoDelProgetto(radice) } = {}) {
  if (centro(radice)) return [];
  const fs = join(radice, FILE_SCHEDE);
  const file = existsSync(fs) ? leggiJson(fs) : { schede: {} };
  const schede = file.schede || {};
  if (!Object.values(schede).some((s) => !s?.chiusa)) return []; // niente schede aperte: niente rete
  if (!repo) throw new Error('risposte della Bacheca non lette: origin senza proprietario/repo');
  const risposte = risposteDi(leggi(fileDelRepo(repo), { radice }));
  if (!risposte.length) return [];
  const md = existsSync(join(radice, 'docs', 'DA-FARE.md')) ? readFileSync(join(radice, 'docs', 'DA-FARE.md'), 'utf8') : '';
  return righeDi(risposte, { schede, accettate: file.accettate || {}, voci: bachecaDi(md, { schede, radice }).voci });
}

// accettate.B7 = { quando: adesso, risposta: il «quando» della risposta di Mario, breve } (come risposte.mjs accetta),
// poi il pacco rifatto (la pagina mostra «accettata»). Niente scritto se manca la risposta, se è «Ho sbagliato» o se la
// lettura fallisce.
export function accetta(n, breve, { radice = RADICE, leggi = leggiDaRvc, repo = repoDelProgetto(radice), adesso = Date.now() } = {}) {
  if (centro(radice)) throw new Error('Nel centro (RVC) le risposte si accettano con node tools/atlante/risposte.mjs accetta');
  if (!NUMERO.test(String(n || ''))) throw new Error(`Numero di scheda storto: «${n}» (forma B7)`);
  if (!repo) throw new Error('risposte della Bacheca non lette: origin senza proprietario/repo');
  const r = risposteDi(leggi(fileDelRepo(repo), { radice })).find((x) => x.n === n);
  if (!r) throw new Error(`Nessuna risposta col tocco alla ${n}: se Mario ha risposto in chat basta togliere la riga, node tools/atlante/bacheca.mjs --chiudi --scrivi e --esito ${n} risposta "<risposta di Mario>" "<cosa è successo dopo>" --scrivi`);
  if (r.s === 'dopo') throw new Error(`Mario ha ritirato la risposta alla ${n} (Ho sbagliato, ${oraRoma(r.quando)}): niente da accettare. Se l'avevi già fatta diglielo in chat e lascia la riga in «0. Aspetta Mario».`);
  const fs = join(radice, FILE_SCHEDE);
  const file = existsSync(fs) ? leggiJson(fs) : { schede: {} };
  const voce = { quando: adesso, risposta: r.quando, breve: [...String(breve || '').trim()].slice(0, 300).join('') };
  file.accettate = { ...(file.accettate || {}), [n]: voce };
  mkdirSync(join(radice, 'atlante'), { recursive: true });
  writeFileSync(fs, `${JSON.stringify(file, null, 1)}\n`);
  const md = existsSync(join(radice, 'docs', 'DA-FARE.md')) ? readFileSync(join(radice, 'docs', 'DA-FARE.md'), 'utf8') : '';
  const { testo } = paccoDelProgetto(md, radice), fp = join(radice, FILE_PACCO);
  const rifatto = !existsSync(fp) || readFileSync(fp, 'utf8') !== testo;
  if (rifatto) writeFileSync(fp, testo);
  return { voce, rifatto };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [modo, n, breve] = process.argv.slice(2);
  try {
    if (modo === 'nuove') {
      for (const riga of nuove()) console.log(riga);
    } else if (modo === 'accetta') {
      const { voce, rifatto } = accetta(n, breve);
      console.log(`Accettata ${n}: «${voce.breve}». Ora commit e push di ${FILE_SCHEDE}${rifatto ? ` e ${FILE_PACCO} (parte «Bacheca: invio»)` : ''}.`);
    } else {
      console.error('Uso: node tools/atlante/posta.mjs nuove  |  accetta B7 "<in breve>"');
      process.exitCode = 2;
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
