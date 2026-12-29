// D72/D73: riaggancio provato coi motori VERI di Gemini. Gira su GitHub (prova-motori.yml) col segreto GEMINI_API_KEY; mai in locale.
// Fa: elenco dei motori, esami, una fattura vera (docs/img/listini), motore inventato, chiave sbagliata, riserva. Circa 10 richieste gratuite.
// Stampa solo nomi, tempi ed esiti: mai la chiave.
import { readFileSync } from 'node:fs';
import { riaggancio, elenco, candidati, testo } from '../worker/src/riaggancio.js';
const K=process.env.GEMINI_API_KEY;if(!K){console.log('manca GEMINI_API_KEY');process.exit(2)}
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1},via=x=>String(x).split(K).join('***').slice(0,220);
// una fetch che racconta: motore, esito, tempo, motore che ha risposto davvero, stato di pensione
// 429: quale limite è finito, al giorno o al minuto (`quotaId`), senza altro
const quota=j=>{const v=((j.error||{}).details||[]).flatMap(d=>d.violations||[]).map(x=>x.quotaId+' = '+x.quotaValue);return v.length?'| limite: '+via(v.join(', ')):''};
const visti=[]; // esito di ogni richiesta: 0 = nessuna risposta
const f=async(u,q)=>{const t=Date.now(),m=/models\/([^:?]+):/.exec(u),r=await fetch(u,q).catch(x=>{console.log('  ·',m?m[1]:'elenco','NESSUNA RISPOSTA dopo',(Date.now()-t)+' ms');if(m)visti.push(0);throw x});if(m){visti.push(r.status);const j=await r.clone().json().catch(()=>({}));console.log('  ·',m[1],r.status,(Date.now()-t)+' ms','| risponde:',j.modelVersion||'-','| stato:',JSON.stringify(j.modelStatus||'-'),j.error?'| '+via(j.error.message):'',quota(j))}return r};
// Google sovraccarico su TUTTI i motori (25/12 09:42) non dice niente sul nostro codice: si riprova, al massimo 3 volte. Verde solo se riesce davvero
const PAUSA=+(process.env.PAUSA_MS||45000),occupati=()=>{const v=visti.filter(x=>x!==404);return v.length>0&&v.every(x=>x===0||x===503||x===429)};
const conPazienza=async fai=>{for(let i=1;;i++){visti.length=0;const r=await fai();if((r.ok&&!r.riserva)||i===3||!occupati())return r;console.log('  Google sovraccarico su tutti i motori: riprovo fra '+PAUSA/1000+' s ('+i+' di 2)');await new Promise(z=>setTimeout(z,PAUSA))}};
const nuovo=(o={})=>{const M={st:null,avvisi:[]};M.g=riaggancio(Object.assign({chiave:K,leggi:async()=>M.st&&JSON.parse(M.st),scrivi:async s=>{M.st=JSON.stringify(s)},avvisa:async x=>{M.avvisi.push(x);console.log('  avviso:',via(JSON.stringify(x)))},f},o));M.S=()=>JSON.parse(M.st);return M};
const e=await elenco(K);ok(e.st===200&&e.ids.length>0,'elenco dei motori: '+e.ids.length+' '+via(e.msg));
const c=candidati(e.ids,null,true);console.log('  gemini in elenco:',e.ids.filter(i=>/^gemini-/.test(i)).join(' '));console.log('  ammessi presenti:',c.ordine.join(' '),'| mai visti:',c.ignoti.join(' ')||'nessuno');
const W=nuovo();await W.g.aggiorna();const s=W.S();ok(s.buoni.length>=2,'almeno 2 motori buoni: '+s.buoni.join(' ')+' | bocciati: '+(Object.keys(s.bocciati).join(' ')||'nessuno')+' | spenti: '+(Object.keys(s.morti).join(' ')||'nessuno'));
// una fattura vera: 6 codici coi loro prezzi, trascritti a mano (gli stessi di prova-lettori.py)
const F={contents:[{role:'user',parts:[{text:'Fattura di un fornitore. Per ogni riga scrivi solo: codice;prezzo unitario (con la virgola). Niente altro.'},{inline_data:{mime_type:'image/jpeg',data:readFileSync(new URL('../docs/img/listini/mariano-fattura-13960-2026-09-08.jpg',import.meta.url)).toString('base64')}}]}],generationConfig:{thinkingConfig:{thinkingLevel:'low'}}};
const VERO={'457':'4,95','040':'9,90','405':'1,45','027':'1,45','603':'1,55','1172':'2,95'};
const r=await conPazienza(()=>W.g.chiama(F)),x=r.ok?testo(r.j):'',giuste=Object.entries(VERO).filter(([k,p])=>new RegExp('(^|\\n)\\W*'+k+'\\D{1,4}'+p.replace(',','[.,]')).test(x)).length;ok(r.ok&&giuste===6,'fattura vera: '+giuste+' righe giuste su 6, motore '+(r.motore||via(r.msg)));
// guasto vero: nello stato c'è un motore che non esiste
const guasta=()=>{const z=W.S();z.uso='gemini-inventato-9';delete z.morti['gemini-inventato-9'];z.pausa={};W.st=JSON.stringify(z)},T={contents:[{role:'user',parts:[{text:'Rispondi solo: pronto'}]}]},r2=await conPazienza(()=>{guasta();return W.g.chiama(T)});ok(r2.ok&&!r2.riserva&&W.avvisi.some(a=>a.tipo==='motore'),'motore inventato: la stessa richiesta riesce con '+r2.motore);
// chiave sbagliata: la riserva risponde
const V=nuovo({chiave:'AIza-sbagliata-apposta',riserve:[{nome:'finta',usa:async()=>({candidates:[{content:{parts:[{text:'riserva'}]}}]})}]});const r3=await V.g.chiama(T);ok(r3.ok&&r3.riserva&&V.avvisi.some(a=>a.tipo==='chiave'),'chiave sbagliata: riconosciuta, risponde la riserva');
