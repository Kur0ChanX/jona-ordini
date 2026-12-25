// D72: quanto ci mette ogni motore di Gemini, e per quale domanda. Serve a separare «Google sovraccarico» da «domanda che lo manda in stallo».
// Gira su GitHub (prova-motori.yml, a mano con «cosa: tempi»), circa 9 richieste gratuite. Motori insieme, domande una dopo l'altra. Mai la chiave a schermo.
import { readFileSync } from 'node:fs';
import { ESAME, testo } from '../worker/src/riaggancio.js';
const K=process.env.GEMINI_API_KEY;if(!K){console.log('manca GEMINI_API_KEY');process.exit(2)}
const MOT=(process.env.MOTORI||'gemini-4-hydrogen,gemini-helium,gemini-3.6-flash').split(','),MAX=70000,p=(t,...x)=>[{role:'user',parts:[{text:t},...x]}];
const foto={inline_data:{mime_type:'image/jpeg',data:readFileSync(new URL('../docs/img/listini/mariano-fattura-13960-2026-09-08.jpg',import.meta.url)).toString('base64')}};
const DOM={'solo testo, medio':[p('Rispondi solo: pronto'),'medium'],'foto vera, medio':[p('Fattura di un fornitore. Per ogni riga scrivi solo: codice;prezzo unitario (con la virgola). Niente altro.',foto),'medium'],'esame, medio':[ESAME.corpo.contents,'medium'],'esame, basso':[ESAME.corpo.contents,'low']};
await Promise.all(MOT.map(async m=>{for(const[n,[contents,thinkingLevel]]of Object.entries(DOM)){const t=Date.now();let e;
  try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':K},body:JSON.stringify({contents,generationConfig:{temperature:0,thinkingConfig:{thinkingLevel}}}),signal:AbortSignal.timeout(MAX)}),j=await r.json().catch(()=>({})),u=j.usageMetadata||{};
    e=r.status+(r.ok?' · pensati '+(u.thoughtsTokenCount||0)+' · scritti '+(u.candidatesTokenCount||0)+(/esame/.test(n)?' · giusto '+ESAME.giusto(testo(j),j):''):' · '+String((j.error||{}).message||'').split(K).join('***').replace(/\s+/g,' ').slice(0,420))}
  catch(x){e='NESSUNA RISPOSTA'}
  console.log(new Date().toISOString().slice(11,19),m,'|',n,'|',((Date.now()-t)/1000).toFixed(1)+' s','|',e)}}));
