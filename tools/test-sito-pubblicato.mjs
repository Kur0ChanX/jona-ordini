// E77: cosa finisce davvero sul sito. Esegue il passo «Prepara i file dell'app» di cloudflare-pages.yml in una cartella a parte e guarda i file.
// Controlla: nessun documento interno, solo tipi di file dell'app, tutti i file che sw.js mette in copia, moduli compresi.
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync } from 'fs';
import { execFileSync } from 'child_process';
import { tmpdir } from 'os';
import { join, extname, dirname, relative } from 'path';
import { fileURLToPath } from 'url';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const yml=readFileSync(join(ROOT,'.github/workflows/cloudflare-pages.yml'),'utf8');
const m=yml.match(/- name: Prepara i file dell'app\n\s+run: \|\n((?: {10}.*\n)+)/);
ok(!!m,'trovato il passo «Prepara i file dell\'app»');
const SITO=join(mkdtempSync(join(tmpdir(),'jona-sito-')),'sito');
execFileSync('bash',['-e','-c',m[1].replace(/\bsito\b/g,SITO)],{cwd:ROOT,stdio:['ignore','ignore','inherit']});
const giro=d=>readdirSync(d).flatMap(f=>{const p=join(d,f);return statSync(p).isDirectory()?giro(p):[relative(SITO,p)]});
const file=giro(SITO);
const doc=file.filter(f=>/\.(md|txt|py|mjs|ya?ml|sh)$/i.test(f));
ok(!doc.length,'nessun documento interno sul sito'+(doc.length?': '+doc.join(', '):''));
const TIPI=new Set(['.html','.js','.json','.webmanifest','.png','.jpg','.svg','.mp4','.ico','.webp','.woff2']);
const strani=file.filter(f=>f!=='_headers'&&!TIPI.has(extname(f)));
ok(!strani.length,'solo tipi di file dell\'app'+(strani.length?': '+strani.join(', '):''));
const lista=[...(readFileSync(join(ROOT,'sw.js'),'utf8').match(/FILES\s*=\s*\[([\s\S]*?)\]/)||['',''])[1].matchAll(/['"]([^'"]+)['"]/g)].map(x=>x[1].replace(/^\.?\//,'')).filter(Boolean);
const manca=lista.filter(f=>!existsSync(join(SITO,f)));
ok(lista.length>10&&!manca.length,'ci sono tutti i '+lista.length+' file della copia del telefono'+(manca.length?', mancano: '+manca.join(', '):''));
