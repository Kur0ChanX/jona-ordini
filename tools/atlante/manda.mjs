// 📌 Bacheca di tutti i progetti (C555 N4): chi manda. Gira sul computer di GitHub di OGNI progetto col kit, nel lavoro
// «Bacheca: invio» (.github/workflows/bacheca-invio.yml), quando cambia atlante/bacheca-pacco.json sul ramo di lavoro.
// Legge il pacco (lo scrive `node tools/atlante/bacheca.mjs --pacco --scrivi`), ci mette le foto, lo chiude per Mario
// con la sua chiave pubblica (il Worker non legge niente) e lo manda a POST /atlante/fuori del Worker rvc-atlante con la
// firma di GitHub (OIDC): nessun segreto. Il Worker riconosce il progetto dal repository_id della firma.
// Solo moduli di Node e ./cifra.mjs: lo stesso file va tale e quale negli altri progetti (E554: niente altri import).
// Piano: docs/lavori-in-corso/C555-bacheca-magic.md («Com'è fatto», passo N4).
//
// Uso: node tools/atlante/manda.mjs            → manda (serve il gettone di GitHub: permissions id-token: write)
//      node tools/atlante/manda.mjs --misura   → «busta: N caratteri su 900.000», senza rete e senza mandare
// Foto a parte (C563, Mario 01/12 «si genera un sistema dove contiene tutto quello spazio»): col Worker nuovo ogni foto
// viaggia da sola (POST /atlante/fuori-foto), chiusa per Mario, col nome = impronta dei suoi byte; si caricano solo
// quelle che il Worker non ha già, poi la busta con le sole parole e `fotoId`. Worker vecchio (404): foto dentro, come prima.
// Esce con 0 anche quando non c'è niente da mandare o il repo non è ancora nell'elenco (avviso); con 1 se qualcosa va storto.

import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chiudiPerMario, aB64 } from './cifra.mjs';

const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
// Il sito dell'Atlante: posta.json dice l'indirizzo del Worker (un trasloco del Worker non chiede un kit nuovo).
export const SITO = 'https://rvc-atlante.pages.dev';
export const PUBBLICO = `${SITO}/fuori`; // = PUBBLICO_FUORI di worker/src/atlante.js (il pubblico della firma)
export const TETTO = 900_000; // = MAX_BUSTA_FUORI del Worker (10 pezzi da 90.000)
export const PIENO_AVVISO = 0.7;
export const PIENO = 850_000; // le foto entrano finché la busta resta qui sotto: le domande arrivano sempre
// Gli stessi nomi di tools/atlante/bacheca.mjs (FILE_PACCO, CARTELLA_FOTO): la prova li confronta.
export const FILE_PACCO = join('atlante', 'bacheca-pacco.json');
export const CARTELLA_FOTO = join('atlante', 'bacheca-foto');
// C555 P7: in RVC, senza il pacco delle domande, la busta a parte con le sole foto (= FILE_PACCO_FOTO di bacheca.mjs).
export const FILE_PACCO_FOTO = join('atlante', 'bacheca-foto-pacco.json');
const NUMERO = /^B\d{1,5}$/;
const NOME_FOTO = /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/;
const CHIAVE_VALIDA = /^[A-Za-z0-9_-]{87}$/; // chiave pubblica P-256 «raw» in base64url, come la dà /atlante/chiave
const AGENTE = { 'user-agent': 'rvc-bacheca/1.0' }; // Cloudflare ferma certi agenti di serie (E386)
const mille = (n) => n.toLocaleString('it-IT');

export const MAX_FOTO = 600_000; // = MAX_FOTO_FUORI del Worker: una foto chiusa
// Impronta di una foto = sha256 dei byte del file webp, 32 esadecimali (il telefono di Mario la ricalcola e butta la foto
// se non torna: lucchetto.js › improntaFoto). Chiave = impronta corta della chiave pubblica di Mario (16 esadecimali):
// rifatta la password, il Worker non conta più come «tenute» le foto chiuse con quella vecchia e si ricaricano.
export const improntaDi = (byte) => createHash('sha256').update(byte).digest('hex').slice(0, 32);
export const chiaveFoto = (pubblica) => createHash('sha256').update(pubblica).digest('hex').slice(0, 16);

// Le chiavi delle foto nell'ordine delle voci (prima voce, sua prima foto…), senza doppioni, solo quelle del pacco.
export function ordineFoto(pacco) {
  const note = pacco?.foto && typeof pacco.foto === 'object' ? pacco.foto : {};
  // Busta delle sole foto (P7): tutte le sue foto, in ordine di chiave.
  const tutte = pacco?.solo === 'foto' ? Object.keys(note).sort()
    : (pacco?.voci || []).flatMap((v) => (Array.isArray(v?.foto) ? v.foto : []).map((x) => x?.f));
  return [...new Set(tutte)].filter((k) => typeof k === 'string' && Object.hasOwn(note, k));
}

// Il pacco che viaggia: `foto` = { chiave: data URI } delle sole foto dentro; ogni voce perde le foto che non viaggiano
// (mancanti o lasciate fuori), così la pagina non cerca mai una foto che non c'è; `fotoFuori` = quante ne ha tolte il tetto.
export function paccoCon(pacco, foto, fotoFuori = 0) {
  const voci = (pacco.voci || []).map((v) => {
    if (!Array.isArray(v?.foto)) return v;
    const { foto: lista, ...resto } = v;
    const restano = lista.filter((x) => Object.hasOwn(foto, x?.f));
    return restano.length ? { ...resto, foto: restano } : resto;
  });
  return { ...pacco, voci, foto, ...(fotoFuori > 0 && { fotoFuori }) };
}

// Il pacco con le foto a parte: niente foto dentro, `fotoId` = { chiave: impronta } delle sole foto che il Worker ha;
// le voci perdono le foto che non ci sono; `fotoFuori` = quante il Worker non ha preso (spazio pieno, troppo grandi).
export function paccoAParte(pacco, fotoId, fotoFuori = 0) {
  return { ...paccoCon(pacco, fotoId, fotoFuori), foto: {}, fotoId };
}

const uriDi = (byte) => `data:image/webp;base64,${Buffer.from(byte).toString('base64')}`;

// La busta chiusa per Mario (testo: JSON.stringify di ciò che dà chiudiPerMario, cifra.mjs). `letture` = { chiave: byte
// del file, o null se manca }. Tutte le foto se ci stanno; sennò, nell'ordine delle voci, le più che restano sotto `pieno`
// (la grandezza cresce con le foto: ricerca a metà, la busta si misura vera, mai a stima).
export async function bustaDi(pacco, letture, pubblica, { pieno = PIENO } = {}) {
  const ordine = ordineFoto(pacco);
  const mancanti = ordine.filter((k) => !letture[k]);
  const presenti = ordine.filter((k) => letture[k]);
  const uri = Object.fromEntries(presenti.map((k) => [k, uriDi(letture[k])]));
  const chiudi = async (n) => {
    const foto = Object.fromEntries(presenti.slice(0, n).map((k) => [k, uri[k]]));
    return JSON.stringify(await chiudiPerMario(JSON.stringify(paccoCon(pacco, foto, presenti.length - n)), pubblica));
  };
  let n = presenti.length, busta = await chiudi(n);
  if (busta.length > pieno && n > 0) {
    // su = quante foto ci stanno di sicuro (0: nessuna, le domande vanno comunque), giu = il massimo ancora possibile;
    // `busta` è sempre quella chiusa con `su` foto.
    let su = 0, giu = n - 1;
    busta = await chiudi(0);
    while (su < giu) {
      const m = Math.ceil((su + giu) / 2);
      const prova = await chiudi(m);
      if (prova.length <= pieno) { su = m; busta = prova; } else giu = m - 1;
    }
    n = su;
  }
  return { busta, voci: (pacco.voci || []).length, foto: n, fotoFuori: presenti.length - n, mancanti };
}

// La busta con le foto a parte. `tenute` = impronte che il Worker ha già (con questa chiave); `carica(impronta, busta)`
// → [stato, corpo] di POST /atlante/fuori-foto. Le foto nuove si caricano una per una; una rifiutata (spazio pieno,
// troppo grande, errore) resta fuori col perché e le domande vanno lo stesso.
export async function bustaAParte(pacco, letture, pubblica, { tenute = [], carica }) {
  const ordine = ordineFoto(pacco);
  const mancanti = ordine.filter((k) => !letture[k]);
  const imp = Object.fromEntries(ordine.filter((k) => letture[k]).map((k) => [k, improntaDi(letture[k])]));
  const ci = new Set(tenute), rifiutate = new Map(); // chiave della foto → perché
  let caricate = 0;
  for (const k of Object.keys(imp)) {
    const i = imp[k];
    if (ci.has(i)) continue;
    const gia = [...rifiutate.keys()].find((x) => imp[x] === i); // stessa foto con due nomi: un tentativo solo
    if (gia) { rifiutate.set(k, rifiutate.get(gia)); continue; }
    const busta = JSON.stringify(await chiudiPerMario(uriDi(letture[k]), pubblica));
    if (busta.length > MAX_FOTO) { rifiutate.set(k, `troppo grande: ${mille(busta.length)} caratteri, massimo ${mille(MAX_FOTO)}`); continue; }
    const [s, r] = await carica(i, busta);
    if (s === 200 && r.ok) { ci.add(i); if (!r.tenuta) caricate += 1; } else rifiutate.set(k, String(r.errore || `il Worker risponde ${s || 'niente'}`).slice(0, 120));
  }
  const fotoId = Object.fromEntries(Object.entries(imp).filter(([, i]) => ci.has(i)));
  const fuori = Object.keys(imp).length - Object.keys(fotoId).length;
  const busta = JSON.stringify(await chiudiPerMario(JSON.stringify(paccoAParte(pacco, fotoId, fuori)), pubblica));
  return { busta, voci: (pacco.voci || []).length, foto: Object.keys(fotoId).length, fotoFuori: fuori, mancanti, caricate, rifiutate, fotoId, imp };
}

// Il corpo di POST /atlante/fuori (forma controllata dal Worker: `formaFuori` di worker/src/atlante.js). `fotoId` (foto a
// parte) → `foto` = le impronte usate: il Worker toglie quelle che nessuna busta usa più.
export function corpoDi({ pacco, busta, quando, commit, fotoId }) {
  const aperte = [...new Set((pacco.voci || []).map((v) => v?.numero).filter((n) => typeof n === 'string' && NUMERO.test(n)))];
  return { v: 1, quando, commit, kit: typeof pacco.kit === 'string' ? pacco.kit : '', aperte, busta,
    ...(fotoId && { foto: [...new Set(Object.values(fotoId))] }) };
}

// Ora e nome del commit del pacco: `quando` = ora del commit (non dell'invio), così un invio vecchio arrivato tardi
// non copre uno più nuovo (il Worker tiene il più nuovo).
export function commitDi(radice = RADICE, env = process.env) {
  const git = (...a) => execFileSync('git', ['-C', radice, ...a], { encoding: 'utf8' }).trim();
  const quando = Number(git('log', '-1', '--format=%ct')) * 1000;
  const commit = (env.GITHUB_SHA || git('rev-parse', 'HEAD')).slice(0, 7);
  return { quando, commit };
}

// Il pacco e i byte delle sue foto, dai file del progetto. Pacco che manca = niente da mandare (null).
export function leggiPacco(radice = RADICE) {
  const file = join(radice, FILE_PACCO), soloFoto = join(radice, FILE_PACCO_FOTO);
  if (!existsSync(file) && existsSync(soloFoto)) {
    const p = JSON.parse(readFileSync(soloFoto, 'utf8'));
    if (p?.v !== 1 || p.solo !== 'foto' || !p.foto || typeof p.foto !== 'object') throw new Error(`${FILE_PACCO_FOTO} non è la busta delle foto (v 1, solo «foto»): rifalla con node tools/atlante/bacheca.mjs --pacco-foto --scrivi`);
    // C564: con le foto viaggiano le schede chiuse di RVC (le aperte stanno nei dati del sito).
    return conLetture({ v: 1, solo: 'foto', nome: '', icona: '', kit: '', voci: [], accettate: {}, ...(Array.isArray(p.chiuse) && p.chiuse.length && { chiuse: p.chiuse }), foto: p.foto }, radice);
  }
  if (!existsSync(file)) return null;
  const pacco = JSON.parse(readFileSync(file, 'utf8'));
  if (pacco?.v !== 1 || !Array.isArray(pacco.voci)) throw new Error(`${FILE_PACCO} non è un pacco della Bacheca (v 1 con le voci): rifallo con node tools/atlante/bacheca.mjs --pacco --scrivi`);
  return conLetture(pacco, radice);
}
function conLetture(pacco, radice) {
  const letture = {};
  for (const k of ordineFoto(pacco)) {
    const f = join(radice, CARTELLA_FOTO, `${k}.webp`);
    letture[k] = NOME_FOTO.test(k) && !k.includes('..') && existsSync(f) ? readFileSync(f) : null;
  }
  return { pacco, letture };
}

// [stato, corpo]; 0 = nessuna risposta.
async function chiama(fetcher, url, opzioni = {}) {
  let r;
  try {
    r = await fetcher(url, { ...opzioni, headers: { ...AGENTE, ...(opzioni.headers || {}) } });
  } catch {
    return [0, {}];
  }
  let b = {};
  try { b = await r.json(); } catch { /* risposta non JSON: conta lo stato */ }
  return [r.status, b && typeof b === 'object' ? b : {}];
}

// Solo https, senza percorso: l'indirizzo arriva da fuori (posta.json) e ci va la firma di GitHub.
export function workerValido(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.pathname === '/' && !u.search && !u.hash && !u.username && !u.password ? u.origin : '';
  } catch {
    return '';
  }
}

// Il gettone OIDC di GitHub per il pubblico della Bacheca (vale pochi minuti, mai scritto nel registro).
async function gettone(env, fetcher) {
  const url = env.ACTIONS_ID_TOKEN_REQUEST_URL, chiave = env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!url || !chiave) throw new Error('manca il gettone di GitHub: il lavoro deve avere «permissions: id-token: write» (gira solo sul computer di GitHub)');
  const [s, b] = await chiama(fetcher, `${url}${url.includes('?') ? '&' : '?'}audience=${encodeURIComponent(PUBBLICO)}`, { headers: { authorization: `bearer ${chiave}` } });
  if (s !== 200 || typeof b.value !== 'string' || !b.value) throw new Error(`GitHub non dà il gettone (${s || 'nessuna risposta'})`);
  return b.value;
}

// Tutto il giro. Restituisce { codice, righe }: righe per il registro (::warning:: e ::error:: le mostra GitHub).
export async function manda({ radice = RADICE, env = process.env, fetcher = fetch, misura = false, commit = () => commitDi(radice, env) } = {}) {
  const righe = [];
  const fine = (codice, riga) => { if (riga) righe.push(riga); return { codice, righe }; };
  let letto;
  try {
    letto = leggiPacco(radice);
  } catch (e) {
    return fine(1, `::error::${e.message}`);
  }
  if (!letto) return fine(0, `Niente da mandare: manca ${FILE_PACCO} (lo scrive node tools/atlante/bacheca.mjs --pacco --scrivi).`);
  const { pacco, letture } = letto;

  let pubblica, worker;
  if (misura) {
    // Per misurare basta una chiave qualsiasi: la grandezza della busta non dipende dalla chiave.
    const c = await globalThis.crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    pubblica = aB64(new Uint8Array(await globalThis.crypto.subtle.exportKey('raw', c.publicKey)));
  } else {
    const [sp, posta] = await chiama(fetcher, `${SITO}/posta.json`);
    worker = sp === 200 ? workerValido(posta.worker) : '';
    if (!worker) return fine(1, `::error::Il sito dell'Atlante non dice dove sta il Worker (${SITO}/posta.json: ${sp || 'nessuna risposta'}).`);
    const [sc, k] = await chiama(fetcher, `${worker}/atlante/chiave`);
    if (sc === 404 || (sc === 503 && k.errore === 'atlante spento')) return fine(0, `::warning::Atlante ${sc === 404 ? 'senza password' : 'spento'}: Bacheca non mandata.`);
    if (sc !== 200 || !CHIAVE_VALIDA.test(k.pubblica || '')) return fine(1, `::error::Il Worker non dà la chiave di Mario (${sc || 'nessuna risposta'}).`);
    // La chiave scritta nel sito (dal repo di RVC, cambia solo con un commit) vince: una registrazione rifatta da altri
    // sul Worker non riceve le domande dei progetti (come carica.mjs con atlante/chiave-pubblica.txt).
    if (CHIAVE_VALIDA.test(posta.chiave || '') && posta.chiave !== k.pubblica) {
      return fine(1, '::error::La chiave del Worker NON è quella di Mario scritta nel sito dell\'Atlante: Bacheca non mandata. Se Mario ha rifatto la password, il sito si aggiorna col prossimo giro «Atlante»; se no, avvisare Mario subito.');
    }
    pubblica = k.pubblica;
  }

  const avvisi = (b) => {
    for (const f of b.mancanti) righe.push(`::warning::Foto mancante: ${join(CARTELLA_FOTO, `${f}.webp`)} (la voce va senza)`);
    if (b.rifiutate) for (const [f, perche] of b.rifiutate) righe.push(`::warning::Foto non arrivata: ${join(CARTELLA_FOTO, `${f}.webp`)} (${perche}): la voce va senza`);
    else if (b.fotoFuori) righe.push(`::warning::${b.fotoFuori} foto lasciate fuori: pacco pieno`);
  };
  if (misura) {
    const b = await bustaDi(pacco, letture, pubblica);
    avvisi(b);
    return fine(0, `busta: ${mille(b.busta.length)} caratteri su ${mille(TETTO)} · ${b.voci} voci · foto: ${b.foto} dentro, ${b.fotoFuori} fuori, ${b.mancanti.length} mancanti`);
  }

  // Il gettone vale pochi minuti: con tante foto da caricare si richiede dopo 4 minuti.
  let firma, presa, dati;
  const firmaFresca = async () => {
    if (!firma || Date.now() - presa > 240_000) { firma = await gettone(env, fetcher); presa = Date.now(); }
    return firma;
  };
  try {
    await firmaFresca();
    dati = commit();
  } catch (e) {
    return fine(1, `::error::${e.message}`);
  }
  const conFirma = async (url, op = {}) => chiama(fetcher, url, { ...op, headers: { authorization: `Bearer ${await firmaFresca()}`, ...(op.body && { 'content-type': 'application/json' }) } });
  const chiave = chiaveFoto(pubblica);
  const carica = (impronta, busta) => conFirma(`${worker}/atlante/fuori-foto`, { method: 'POST', body: JSON.stringify({ impronta, chiave, busta }) });
  let b, st, t;
  try {
    [st, t] = await conFirma(`${worker}/atlante/fuori-foto-tenute?k=${chiave}`);
    // Worker nuovo: foto a parte. Vecchio (404), o che non risponde: foto dentro come prima (l'invio dirà il resto).
    b = st === 200 && Array.isArray(t.tenute) ? await bustaAParte(pacco, letture, pubblica, { tenute: t.tenute, carica })
      : await bustaDi(pacco, letture, pubblica);
  } catch (e) {
    return fine(1, `::error::${e.message}`);
  }
  avvisi(b);
  if (b.busta.length > TETTO) return fine(1, `::error::Busta troppo grande: ${mille(b.busta.length)} caratteri, massimo ${mille(TETTO)} (anche senza foto): accorcia le schede.`);
  // Tetto ampio che avvisa (C564, Preferenze di Mario): dal 70 % lo dice il giro e la pagina lo mostra nel progetto.
  if (b.busta.length > TETTO * PIENO_AVVISO) righe.push(`::warning::Busta piena al ${Math.round((b.busta.length / TETTO) * 100)} % (${mille(b.busta.length)} su ${mille(TETTO)} caratteri): avvisa Mario, in RVC si alza MAX_BUSTA_FUORI del Worker prima che si riempia.`);

  const invia = () => conFirma(`${worker}/atlante/fuori`, { method: 'POST', body: JSON.stringify(corpoDi({ pacco, busta: b.busta, ...dati, fotoId: b.fotoId })) });
  let s, r;
  try {
    [s, r] = await invia();
    if (s === 409 && Array.isArray(r.mancano) && b.fotoId) {
      // Foto tolte da un invio parallelo fra il controllo e la busta: si ricaricano e si rimanda, una volta.
      const tenute = Object.values(b.fotoId).filter((i) => !r.mancano.includes(i));
      b = await bustaAParte(pacco, letture, pubblica, { tenute, carica });
      avvisi(b);
      [s, r] = await invia();
    }
  } catch (e) {
    return fine(1, `::error::${e.message}`);
  }
  if (s === 200 && r.ok && r.tenuto) return fine(0, 'Bacheca non cambiata: il Worker ne ha già una più nuova (tenuta quella).');
  if (s === 200 && r.ok) {
    return fine(0, `Bacheca mandata: ${b.voci} voci, ${r.pezzi} pezzi${b.fotoId ? ` · foto a parte: ${b.foto} (${b.caricate} nuove${r.tolte ? `, ${r.tolte} vecchie tolte` : ''})` : ''}`);
  }
  if (s === 409) return fine(1, `::error::Il Worker non trova ${r.mancano?.length ?? '?'} foto appena caricate: Bacheca non mandata (riprova col lancio a mano).`);
  if (s === 403 && r.errore === 'repo non in elenco') {
    return fine(0, `::warning::Repo non ancora nell'elenco della Bacheca: in RVC aggiungere a FUORI_REPO di worker/wrangler-atlante.toml la voce "${r.repository_id}" (${r.repository}).`);
  }
  if (s === 403 && r.errore === 'ramo') return fine(1, `::error::Ramo sbagliato: il Worker vuole gli invii dal ramo ${r.atteso}.`);
  if (s === 401) return fine(1, `::error::Firma di GitHub rifiutata: ${r.perche || r.errore || 'senza motivo'} (pubblico atteso ${PUBBLICO}).`);
  if (s === 413) return fine(1, `::error::Busta troppo grande: ${mille(r.arrivati ?? b.busta.length)} caratteri, massimo ${mille(r.massimo ?? TETTO)}.`);
  if (s === 400) return fine(1, `::error::Il Worker rifiuta la forma del corpo: campo «${r.campo || '?'}».`);
  if (!s) return fine(1, '::error::Il Worker non risponde: Bacheca non mandata (riprova col lancio a mano).');
  return fine(1, `::error::Il Worker risponde ${s}: ${String(r.errore || '').slice(0, 200) || 'senza motivo'}.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { codice, righe } = await manda({ misura: process.argv.includes('--misura') });
  for (const r of righe) console.log(r);
  process.exitCode = codice;
}
