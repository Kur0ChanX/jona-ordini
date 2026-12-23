// D72: riaggancio automatico dei motori di Gemini (worker/src/riaggancio.js) con un Google finto. Nessuna rete, nessuna chiave vera.
import { riaggancio, candidati, diagnosi, testo, LIMITI, AMMESSI } from '../worker/src/riaggancio.js';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const GIUSTO='ORATA 6 KG\nLIMONI 12 PZ\nTOTALE 48,50',R=(st,o)=>new Response(JSON.stringify(o),{status:st}),err=(st,m)=>R(st,{error:{message:m}}),dice=t=>R(200,{candidates:[{content:{parts:[{text:'ragiono',thought:true},{text:t}]}}]});
// un mondo finto: motori {id: funzione(corpo) → risposta}, memoria, avvisi, orologio
function mondo(motori,o={}){const M={motori,t:Date.parse('2026-12-23T03:00:00Z'),st:null,avvisi:[],log:[],elenchi:0,scritture:0,chiave:null,giu:false};
  M.f=async(u,q)=>{if(M.giu)throw new Error('rete');if(M.chiave)return err(M.chiave[0],M.chiave[1]);const m=/models\/([^:?]+):generateContent/.exec(u);
    if(!m){M.elenchi++;return R(200,{models:Object.keys(M.motori).map(n=>({name:'models/'+n,supportedGenerationMethods:/embed/.test(n)?['embedContent']:['generateContent']}))})}
    M.log.push(m[1]);const g=M.motori[m[1]];return g?g(JSON.parse(q.body)):err(404,'models/'+m[1]+' is not found for API version v1beta')};
  M.g=riaggancio(Object.assign({chiave:'finta',leggi:async()=>M.st&&JSON.parse(M.st),scrivi:async s=>{M.scritture++;M.st=JSON.stringify(s)},avvisa:async x=>{M.avvisi.push(x)},f:M.f,ora:()=>M.t},o));
  M.S=()=>JSON.parse(M.st);return M}
const legge=()=>dice(GIUSTO),D={contents:[{role:'user',parts:[{text:'ciao'}]}],generationConfig:{temperature:0,thinkingConfig:{thinkingLevel:'minimal'}}},GG=864e5;
// diagnosi: le parole vere di Google
ok(diagnosi(404,'This model models/gemini-2.5-flash is no longer available to new users.')==='spento'&&diagnosi(429,'Quota exceeded … limit: 0, model: gemini-4-neon')==='spento'&&diagnosi(429,'Quota exceeded … limit: 20')==='occupato'&&diagnosi(503)==='occupato'&&diagnosi(0)==='occupato','capisce spento, senza quota gratis, occupato');
ok(diagnosi(400,'API key not valid. Please pass a valid API key.')==='chiave'&&diagnosi(403,'Your API key was reported as leaked.')==='chiave'&&diagnosi(401)==='chiave'&&diagnosi(400,'Thinking level is not supported')==='pensiero'&&diagnosi(400,'Invalid image')==='richiesta','capisce chiave rifiutata, pensiero e domanda sbagliata');
// scelta dei motori
const L=['gemini-4-neon','gemini-4-carbon','gemini-3.1-pro-preview','gemini-helium','gemini-flash-latest','gemini-3.5-flash-lite','gemini-nano-banana-3','gemini-4-live','gemini-radon','gemini-2.0-flash','gemma-4','gemini-omni-1.2-flash'];
ok(candidati(L,false).ordine.join()==='gemini-flash-latest,gemini-helium,gemini-radon,gemini-3.5-flash-lite','chiave senza carta: ammessi, poi il nome mai visto, i Lite per ultimi; mai Pro, Neon, Carbon, immagini, voce');
ok(!candidati(L,true).ordine.includes('gemini-radon')&&candidati(L,null).ignoti.join()==='gemini-radon','chiave con carta (o non si sa): il nome mai visto non entra da solo');
// prima volta: nessuna memoria, funziona subito
let W=mondo({'gemini-flash-latest':legge,'gemini-helium':legge,'gemini-3.5-flash-lite':legge},{carta:false}),r=await W.g.chiama(D);
ok(r.ok&&r.motore==='gemini-flash-latest'&&testo(r.j)===GIUSTO,'prima richiesta di sempre: trova i motori da solo e risponde');
const sc=W.scritture;await W.g.chiama(D);await W.g.chiama(D);ok(W.scritture===sc&&W.elenchi===1,'richieste dopo: nessuna scrittura e nessun elenco in più');
// il motore in uso viene spento
delete W.motori['gemini-flash-latest'];r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-helium'&&W.S().uso==='gemini-helium','motore spento: la stessa richiesta riesce col successivo');
ok(W.avvisi.length===1&&W.avvisi[0].tipo==='motore'&&W.avvisi[0].da==='gemini-flash-latest','un avviso solo, con motore vecchio e nuovo');W.log.length=0;await W.g.chiama(D);ok(W.log.join()==='gemini-helium'&&W.avvisi.length===1,'dopo non riprova quello spento e non ripete l\'avviso');
// nomi tutti nuovi: spariscono tutti i motori conosciuti
W.motori={'gemini-radon':legge,'gemini-radon-lite':legge};W.t+=GG;r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-radon','tutti i nomi cambiati: si riaggancia a uno mai visto, nella stessa richiesta');
// motore nuovo che legge male
W=mondo({'gemini-flash-latest':()=>dice('ORATA 9 KG'),'gemini-helium':legge},{carta:false});await W.g.aggiorna();ok(W.S().uso==='gemini-helium'&&W.S().bocciati['gemini-flash-latest'],'motore che legge male: bocciato, non entra');
W.log.length=0;W.t+=GG;await W.g.aggiorna();ok(!W.log.includes('gemini-flash-latest'),'il giorno dopo non lo riprova');W.motori['gemini-flash-latest']=legge;W.t+=7*GG;await W.g.aggiorna();ok(W.S().buoni[0]==='gemini-flash-latest'&&W.S().uso==='gemini-helium','dopo 7 giorni lo riprova e lo tiene pronto, senza cambiare quello che funziona');
// tetto degli esami
W=mondo(Object.fromEntries(AMMESSI.map(i=>[i,()=>dice('boh')])),{carta:false});await W.g.aggiorna();ok(W.log.length===LIMITI.esamiAlGiorno,'al massimo '+LIMITI.esamiAlGiorno+' esami al giorno ('+W.log.length+')');
await W.g.aggiorna();ok(W.elenchi===1,'elenco una volta al giorno');
// pensiero non accettato
W=mondo({'gemini-helium':b=>b.generationConfig.thinkingConfig?err(400,'Thinking level minimal is not supported for this model.'):legge()},{carta:false});r=await W.g.chiama(D);const n0=W.log.length;await W.g.chiama(D);ok(r.ok&&W.log.length===n0+1,'parametro non accettato: rifà senza e se lo ricorda');
// occupato: passa oltre ma non lo toglie
W=mondo({'gemini-flash-latest':legge,'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=()=>err(503,'overloaded');r=await W.g.chiama(D);ok(r.motore==='gemini-helium'&&W.S().uso==='gemini-flash-latest'&&!W.avvisi.length,'occupato: risponde il successivo, il preferito resta');
// chiave rifiutata, poi rimessa
let ris=0;W=mondo({'gemini-helium':legge},{carta:false,riserva:async()=>{ris++;return{riserva:1}}});await W.g.aggiorna();W.chiave=[403,'Your API key was reported as leaked. Please use another API key.'];r=await W.g.chiama(D);await W.g.chiama(D);
ok(r.ok&&r.motore==='riserva'&&ris===2&&W.avvisi.length===1&&W.avvisi[0].tipo==='chiave','chiave rifiutata: legge la riserva, un avviso solo');W.chiave=null;r=await W.g.chiama(D);ok(r.motore==='gemini-helium'&&W.S().chiave.ok,'chiave nuova: riparte da solo');
W.chiave=[401,'x'];await W.g.chiama(D);ok(W.avvisi.length===2,'se si rompe un\'altra volta avvisa ancora');ok(!/finta/.test(W.st+JSON.stringify(W.avvisi)),'la chiave non finisce mai nella memoria né negli avvisi');
// Google tutto fermo
W.chiave=null;W.giu=true;r=await W.g.chiama(D);ok(r.ok&&r.motore==='riserva','Google fermo: riserva');W=mondo({},{carta:false});W.giu=true;r=await W.g.chiama(D);ok(!r.ok&&r.msg,'senza riserva: errore chiaro, nessun blocco');
// domanda sbagliata: non è colpa del motore
W=mondo({'gemini-flash-latest':legge,'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=()=>err(400,'Invalid image');W.log.length=0;r=await W.g.chiama(D);ok(!r.ok&&r.st===400&&W.log.length===1&&W.S().buoni.length===2,'domanda sbagliata: si ferma lì, nessun motore tolto');
// nome nuovo con la carta: solo avviso
W=mondo({'gemini-helium':legge,'gemini-radon':legge},{carta:true});await W.g.aggiorna();W.t+=GG;await W.g.aggiorna();ok(W.avvisi.length===1&&W.avvisi[0].tipo==='nuovo'&&W.avvisi[0].id==='gemini-radon'&&!W.S().buoni.includes('gemini-radon'),'con la carta: del motore nuovo avvisa una volta, non lo usa');
// memoria rotta
W=mondo({'gemini-helium':legge},{carta:false,leggi:async()=>{throw new Error('database')}});r=await W.g.chiama(D);ok(r.ok,'memoria che non risponde: funziona lo stesso');
