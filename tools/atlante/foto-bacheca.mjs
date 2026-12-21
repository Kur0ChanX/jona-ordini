// 📌 Bacheca (C518, Mario 19/11 18:4x «aggiungi anche foto … e video … il prima e dopo, che sia effettivamente il prima
// e dopo … il video pochi … i secondi che servono»): le foto e i video di una scheda (atlante/bacheca.json › schede › foto,
// voci { da: "archivio/…", dida: "…", quando?: "prima" | "dopo" }) diventano copie piccole in atlante/bacheca-foto/<nome>.webp,
// che genera.mjs mette nei dati cifrati del sito (come le foto delle Basi, dentro il tetto TETTO_FOTO_BACHECA).
//   foto (png, jpg, webp) → webp larga al massimo 480 px (640 px se è larga: confronti di fianco, PC);
//   video (mp4, webm)     → webp animata (si muove da sola, senza tasti né audio): al massimo SECONDI_VIDEO secondi,
//                           360 px, pochi fotogrammi al secondo; «da» può dire dove comincia: «archivio/x.mp4#3» = dal 3° secondo.
// Uso: node tools/atlante/foto-bacheca.mjs  (rifà solo quelle che mancano o sono più vecchie dell'originale; --tutte le rifà).
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
// CARTELLA, origineDi e nomeFotoBacheca stanno in bacheca.mjs (C551): l'hook d'avvio copia da solo bacheca.mjs nella sua
// prova (tools/test-avvio-check.py), quindi bacheca.mjs non importa altri file del progetto.
export { CARTELLA_FOTO as CARTELLA, origineDi, nomeFotoBacheca } from './bacheca.mjs';
import { CARTELLA_FOTO as CARTELLA, origineDi, nomeFotoBacheca, scriviPaccoFoto, FILE_PACCO_FOTO, fotoDoveDi, centro } from './bacheca.mjs';
export const SECONDI_VIDEO = 8;
// Tetto per copia (Mario 29/11 23:05 «Guarda foto e non ci sono foto»: la busta di un altro progetto era piena e 5 foto
// sono rimaste fuori). Se la copia esce più pesante, si rifà più piccola, un gradino alla volta, finché ci sta: così una
// foto grande o un video lungo non tolgono il posto alle altre. Ultimo gradino: la si tiene com'è e lo si dice.
export const TETTO_COPIA = { foto: 60_000, video: 150_000 };
export const GRADINI = {
  foto: [[560, 420, 50], [480, 360, 40], [400, 300, 32], [320, 240, 25]], // [larga, alta, qualità]
  video: [[360, 8, SECONDI_VIDEO, 45], [300, 6, 6, 35], [240, 5, 4, 30], [200, 4, 3, 25]], // [px, fotogrammi/s, secondi, qualità]
};

// Tutte le foto chieste dalle schede: [{ scheda, da, nome }].
export function fotoChieste(schede = {}) {
  return Object.entries(schede).flatMap(([n, s]) => (Array.isArray(s?.foto) ? s.foto : [])
    .filter((f) => f?.da).map((f) => ({ scheda: n, da: f.da, nome: nomeFotoBacheca(f.da) })));
}

export function fai(radice, { da, nome }, tutte) {
  const { file, inizio, video, foto } = origineDi(da);
  const sorgente = join(radice, file), uscita = join(radice, CARTELLA, `${nome}.webp`);
  if (!existsSync(sorgente)) return `❌ ${da}: il file non c'è`;
  if (!video && !foto) return `❌ ${da}: né foto né video`;
  const gradini = GRADINI[video ? 'video' : 'foto'], tetto = TETTO_COPIA[video ? 'video' : 'foto'];
  // Copia già fatta, più nuova dell'originale e dentro il tetto: resta (una copia pesante fatta prima del tetto si rifà).
  if (!tutte && existsSync(uscita) && statSync(uscita).mtimeMs >= statSync(sorgente).mtimeMs && statSync(uscita).size <= tetto) return '';
  let g = 0;
  for (; g < gradini.length; g += 1) {
    const argomenti = video ? argomentiVideo(gradini[g], inizio) : argomentiFoto(gradini[g]);
    execFileSync('ffmpeg', ['-y', '-v', 'error', ...argomenti.prima, '-i', sorgente, ...argomenti.dopo, uscita], { stdio: ['ignore', 'ignore', 'pipe'] });
    if (statSync(uscita).size <= tetto) break;
  }
  const kb = Math.round(statSync(uscita).size / 1024);
  if (g >= gradini.length) return `⚠️ ${nome}.webp (${kb} KB): ancora oltre ${tetto / 1000} KB anche alla misura più piccola; taglia l'originale`;
  return `✓ ${nome}.webp (${kb} KB${g ? `, rimpicciolita ${g} ${g === 1 ? 'volta' : 'volte'}` : ''}${video ? `, animata ${gradini[g][2]} s al massimo` : ''})`;
}

// Foto larghe (confronti PRIMA/DOPO messi di fianco, schermate del PC): più larghe delle alte, sennò le due metà non si leggono.
export function argomentiFoto([larga, alta, q]) {
  return { prima: [], dopo: ['-vf', `scale='if(gt(iw/ih,0.7),min(${larga},iw),min(${alta},iw))':-2:flags=lanczos`, '-c:v', 'libwebp', '-q:v', String(q), '-compression_level', '6', '-frames:v', '1'] };
}
export function argomentiVideo([px, fps, secondi, q], inizio = 0) {
  return { prima: ['-ss', String(inizio), '-t', String(secondi)], dopo: ['-vf', `fps=${fps},scale='min(${px},iw)':-2:flags=lanczos`, '-c:v', 'libwebp_anim', '-loop', '0', '-q:v', String(q), '-compression_level', '6', '-an'] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const schede = JSON.parse(readFileSync(join(RADICE, 'atlante', 'bacheca.json'), 'utf8')).schede || {};
  const daFare = join(RADICE, 'docs', 'DA-FARE.md'), md = existsSync(daFare) ? readFileSync(daFare, 'utf8') : '';
  // 📷 C558: nel centro (RVC) anche le foto «dove lo vedi» delle cose da controllare (righe del Da fare), una copia per
  // foto anche se due righe la usano. Negli altri progetti la scheda «da controllare» non c'è.
  const doppie = new Set(), chieste = [...fotoChieste(schede), ...(centro(RADICE) ? fotoDoveDi(md) : [])].filter((f) => !doppie.has(f.nome) && doppie.add(f.nome));
  mkdirSync(join(RADICE, CARTELLA), { recursive: true });
  for (const f of chieste) { const r = fai(RADICE, f, process.argv.includes('--tutte')); if (r) console.log(r); }
  // Copie che nessuna scheda chiede più: via (pesano sul tetto dei dati del sito).
  const usati = new Set(chieste.map((f) => `${f.nome}.webp`));
  for (const x of readdirSync(join(RADICE, CARTELLA)).filter((y) => y.endsWith('.webp') && !usati.has(y))) {
    unlinkSync(join(RADICE, CARTELLA, x));
    console.log(`🗑 ${x}: nessuna scheda né cosa da controllare la usa più`);
  }
  console.log(`${chieste.length} foto della Bacheca e delle cose da controllare in ${CARTELLA}.`);
  // C555 P7: in RVC anche l'elenco delle foto che viaggiano nella busta a parte (negli altri progetti non fa niente).
  const { scritto } = scriviPaccoFoto(md, { radice: RADICE });
  if (scritto) console.log(`${FILE_PACCO_FOTO}: scritto. Fai il commit: parte «Bacheca: invio».`);
}
