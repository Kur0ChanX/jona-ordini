// Atlante RVC (C272): il lucchetto. Chiavi dalla password di Mario, chiusura e apertura dei dati.
// Solo Web Crypto (crypto.subtle), senza import: lo stesso file gira in Node 22 (GitHub e Claude chiudono i dati)
// e nel browser del telefono di Mario (li apre). Piano e perché: docs/piani-finiti/C272-atlante-app.md § 2.
//
// Password → PBKDF2-SHA256 (lento apposta) → HKDF → «accesso» (va al Worker per farsi riconoscere)
//                                                  + «avvolgi» (chiude la chiave privata; il Worker non la vede mai).
// Dati → gzip → chiave nuova a ogni pubblicazione (ECDH P-256 usa e getta con la chiave pubblica di Mario → HKDF → AES-GCM 256).
// Impronta (C282) → passkey del telefono con l'estensione PRF (32 byte, sempre uguali per quella passkey) → HKDF → AES-GCM
//                    che chiude la chiave privata sul telefono: senza il dito non si riapre.

const sottile = globalThis.crypto.subtle;
const testo = new TextEncoder();
const VERSIONE = 1;
export const GIRI = 600_000; // PBKDF2-SHA256: il minimo consigliato da OWASP
const GIRI_MASSIMI = 10 * GIRI; // un Worker manomesso non può bloccare il telefono con milioni di giri
export const LUNGHEZZA_MINIMA = 12;
const CURVA = { name: 'ECDH', namedCurve: 'P-256' };
const AAD_CHIAVE = testo.encode('atlante-chiave-v1');
const AAD_DATI = testo.encode('atlante-dati-v1');
const AAD_IMPRONTA = testo.encode('atlante-impronta-v1');

// base64url senza «=», come nel Worker (worker/src/index.js › b64u).
export const aB64 = (buf) => {
  const b = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const daB64 = (s) => {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(s + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
};
const concat = (...parti) => {
  const out = new Uint8Array(parti.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parti) { out.set(p, i); i += p.length; }
  return out;
};
const casuali = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));

// Errore con un codice (per la pagina) e un messaggio semplice da mostrare a Mario, mai dettagli tecnici.
function errore(codice, messaggio) {
  const e = new Error(messaggio);
  e.codice = codice;
  return e;
}

// '' se va bene, sennò la frase da mostrare. Conta i caratteri veri (una lettera accentata o un'emoji = 1).
export function controllaPassword(password) {
  const n = [...String(password ?? '').normalize('NFC')].length;
  return n >= LUNGHEZZA_MINIMA ? '' : `La password deve avere almeno ${LUNGHEZZA_MINIMA} caratteri`;
}

// Le due chiavi della password. NFC: la stessa password scritta su iPhone e su Android dà gli stessi byte.
export async function chiaviDaPassword(password, sale, giri = GIRI) {
  if (!Number.isInteger(giri) || giri < GIRI || giri > GIRI_MASSIMI) throw errore('sicurezza', 'Atlante non sicuro: non aprirlo e avvisa Claude');
  const sale8 = daB64(sale);
  if (sale8.length < 16) throw errore('sicurezza', 'Atlante non sicuro: non aprirlo e avvisa Claude');
  const base = await sottile.importKey('raw', testo.encode(String(password).normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const lenta = await sottile.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sale8, iterations: giri }, base, 256);
  const radice = await sottile.importKey('raw', lenta, 'HKDF', false, ['deriveBits', 'deriveKey']);
  const per = (uso) => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: testo.encode(uso) });
  const accesso = aB64(await sottile.deriveBits(per('atlante-accesso-v1'), radice, 256));
  const avvolgi = await sottile.deriveKey(per('atlante-avvolgi-v1'), radice, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
  return { accesso, avvolgi };
}

// Prima volta (sul telefono di Mario): coppia di chiavi nuova, privata chiusa con la password.
// perServer va al Worker (accesso compreso, che il Worker tiene solo come impronta); privata resta nel telefono.
export async function nuovaRegistrazione(password) {
  const corta = controllaPassword(password);
  if (corta) throw errore('corta', corta);
  const sale = aB64(casuali(16));
  const { accesso, avvolgi } = await chiaviDaPassword(password, sale);
  const coppia = await sottile.generateKey(CURVA, true, ['deriveBits']);
  const iv = casuali(12);
  const chiusa = {
    v: VERSIONE, sale, giri: GIRI,
    pubblica: aB64(await sottile.exportKey('raw', coppia.publicKey)),
    privataChiusa: aB64(await sottile.wrapKey('pkcs8', coppia.privateKey, avvolgi, { name: 'AES-GCM', iv, additionalData: AAD_CHIAVE })),
    iv: aB64(iv),
  };
  // La privata esportabile non esce da qui: si riapre subito non esportabile (e così si prova che la chiusura funziona).
  const privata = await apriPrivata(avvolgi, chiusa);
  return { perServer: { ...chiusa, accesso }, privata };
}

// Riapre la chiave privata, NON esportabile: nessuno script può copiarla fuori dal telefono.
// Esportabile solo per un attimo, per accendere l'impronta (C282): subito richiusa col dito, mai salvata così.
export async function apriPrivata(avvolgi, { privataChiusa, iv }, esportabile = false) {
  try {
    return await sottile.unwrapKey('pkcs8', daB64(privataChiusa), avvolgi, { name: 'AES-GCM', iv: daB64(iv), additionalData: AAD_CHIAVE },
      CURVA, esportabile, ['deriveBits']);
  } catch {
    throw errore('password', 'Password sbagliata');
  }
}

// Su un telefono nuovo: password + quello che manda il Worker (sale, giri, privata chiusa) → chiave privata.
export async function apriConPassword(password, chiusa) {
  const { accesso, avvolgi } = await chiaviDaPassword(password, chiusa.sale, chiusa.giri);
  return { accesso, privata: await apriPrivata(avvolgi, chiusa) };
}

// C282: la chiave che dà l'impronta (uscita PRF della passkey) chiude e riapre la privata sul telefono.
async function chiaveImpronta(uscita) {
  const u = new Uint8Array(uscita ?? 0);
  if (u.length < 32) throw errore('impronta', 'L\'impronta non apre l\'Atlante: usa la password');
  const radice = await sottile.importKey('raw', u, 'HKDF', false, ['deriveKey']);
  return sottile.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: AAD_IMPRONTA }, radice,
    { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
}

export async function chiudiConImpronta(privataEsportabile, uscita) {
  const iv = casuali(12);
  const chiusa = await sottile.wrapKey('pkcs8', privataEsportabile, await chiaveImpronta(uscita), { name: 'AES-GCM', iv, additionalData: AAD_IMPRONTA });
  return { chiusa: aB64(chiusa), iv: aB64(iv) };
}

// Riapre la privata col dito, NON esportabile. Dito di un'altra passkey o byte cambiato = errore, mai una chiave sbagliata.
export async function apriConImpronta(uscita, { chiusa, iv }) {
  const chiave = await chiaveImpronta(uscita);
  try {
    return await sottile.unwrapKey('pkcs8', daB64(chiusa), chiave, { name: 'AES-GCM', iv: daB64(iv), additionalData: AAD_IMPRONTA },
      CURVA, false, ['deriveBits']);
  } catch {
    throw errore('impronta', 'L\'impronta non apre l\'Atlante: usa la password');
  }
}

async function chiaveDati(privata, pubblicaAltro, epk, sale) {
  const condiviso = await sottile.deriveBits({ name: 'ECDH', public: pubblicaAltro }, privata, 256);
  const radice = await sottile.importKey('raw', condiviso, 'HKDF', false, ['deriveKey']);
  return sottile.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: sale, info: concat(AAD_DATI, epk) }, radice,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// gzip prima di chiudere (i testi dell'Atlante diventano ~5 volte più piccoli: il Worker gratuito ha pochi ms di calcolo
// e D1 tiene i dati a pezzi da 90.000 caratteri). CompressionStream c'è in Node 22 e nei browser.
const passa = async (byte, flusso) => new Uint8Array(await new Response(new Blob([byte]).stream().pipeThrough(flusso)).arrayBuffer());

// Chi pubblica (GitHub o Claude) chiude i dati con la sola chiave pubblica di Mario: niente password, niente segreti.
export async function chiudiPerMario(dati, pubblica) {
  const chiaro = await passa(typeof dati === 'string' ? testo.encode(dati) : new Uint8Array(dati), new CompressionStream('gzip'));
  const sua = await sottile.importKey('raw', daB64(pubblica), CURVA, false, []);
  const usaGetta = await sottile.generateKey(CURVA, false, ['deriveBits']);
  const epk = new Uint8Array(await sottile.exportKey('raw', usaGetta.publicKey));
  const sale = casuali(16);
  const iv = casuali(12);
  const chiave = await chiaveDati(usaGetta.privateKey, sua, epk, sale);
  const cifrato = await sottile.encrypt({ name: 'AES-GCM', iv, additionalData: AAD_DATI }, chiave, chiaro);
  return { v: VERSIONE, epk: aB64(epk), sale: aB64(sale), iv: aB64(iv), dati: aB64(cifrato) };
}

// Il telefono apre la busta con la sua privata. Un solo byte cambiato (o una busta non sua) = errore, mai dati a metà.
export async function apriBusta(busta, privata) {
  if (busta?.v !== VERSIONE) throw errore('versione', 'Atlante nuovo: ricarica la pagina');
  try {
    const epk = daB64(busta.epk);
    const sua = await sottile.importKey('raw', epk, CURVA, false, []);
    const chiave = await chiaveDati(privata, sua, epk, daB64(busta.sale));
    const chiaro = await sottile.decrypt({ name: 'AES-GCM', iv: daB64(busta.iv), additionalData: AAD_DATI }, chiave, daB64(busta.dati));
    return await passa(chiaro, new DecompressionStream('gzip'));
  } catch {
    throw errore('rovinato', 'Dati rovinati: riprova più tardi');
  }
}

export const apriBustaTesto = async (busta, privata) => new TextDecoder().decode(await apriBusta(busta, privata));

// C271 · Cassaforte delle password: radice = ECDH della privata di Mario con la SUA pubblica. La sa calcolare solo chi ha
// la privata (il telefono di Mario aperto): chi ha solo la pubblica (GitHub, Claude, il Worker) non legge la cassaforte e
// non ne scrive una falsa (i dati dell'Atlante invece li chiude GitHub con la pubblica). La pubblica arriva dal server:
// prima un giro «chiudi e riapri» con la privata, perché un Worker manomesso potrebbe darne un'altra di cui sa il segreto.
// Piano: docs/lavori-in-corso/C271-cassaforte.md.
const AAD_CASSAFORTE = testo.encode('atlante-cassaforte-v1');
export async function radiceCassaforte(privata, pubblica) {
  try {
    await apriBusta(await chiudiPerMario(casuali(16), pubblica), privata);
  } catch {
    throw errore('chiave', 'La chiave del server non è la tua: cassaforte chiusa per sicurezza');
  }
  const sua = await sottile.importKey('raw', daB64(pubblica), CURVA, false, []);
  const condiviso = await sottile.deriveBits({ name: 'ECDH', public: sua }, privata, 256);
  return sottile.importKey('raw', condiviso, 'HKDF', false, ['deriveKey']);
}
// Chiave nuova a ogni salvataggio (sale nuovo), come i dati dell'Atlante.
const chiaveCassaforte = (radice, sale) => sottile.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: sale, info: AAD_CASSAFORTE },
  radice, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);

export async function chiudiCassaforte(cassa, radice) {
  const chiaro = await passa(testo.encode(JSON.stringify(cassa)), new CompressionStream('gzip'));
  const sale = casuali(16);
  const iv = casuali(12);
  const cifrato = await sottile.encrypt({ name: 'AES-GCM', iv, additionalData: AAD_CASSAFORTE }, await chiaveCassaforte(radice, sale), chiaro);
  return { v: VERSIONE, sale: aB64(sale), iv: aB64(iv), dati: aB64(cifrato) };
}

// Un byte cambiato, una busta dei dati dell'Atlante o di un'altra password: errore, mai una cassaforte a metà.
export async function apriCassaforte(busta, radice) {
  if (busta?.v !== VERSIONE) throw errore('versione', 'Cassaforte di una versione nuova: ricarica la pagina');
  try {
    const chiaro = await sottile.decrypt({ name: 'AES-GCM', iv: daB64(busta.iv), additionalData: AAD_CASSAFORTE },
      await chiaveCassaforte(radice, daB64(busta.sale)), daB64(busta.dati));
    return JSON.parse(new TextDecoder().decode(await passa(chiaro, new DecompressionStream('gzip'))));
  } catch {
    throw errore('rovinato', 'Cassaforte rovinata o di un\'altra password');
  }
}
