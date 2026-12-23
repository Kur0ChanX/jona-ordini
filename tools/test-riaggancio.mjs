// D72: riaggancio automatico dei motori di Gemini (worker/src/riaggancio.js) con un Google finto. Nessuna rete, nessuna chiave vera.
import { riaggancio, candidati, diagnosi, testo, LIMITI, AMMESSI } from '../worker/src/riaggancio.js';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const GIUSTO='ORATA 6 KG\nLIMONI 12 PZ\nTOTALE 48,50',R=(st,o)=>new Response(JSON.stringify(o),{status:st}),err=(st,m)=>R(st,{error:{message:m}}),dice=(t,x)=>R(200,Object.assign({candidates:[{content:{parts:[{text:'ragiono',thought:true},{text:t}]}}]},x));
// un mondo finto: motori {id: funzione(corpo) → risposta}, memoria, avvisi, orologio
function mondo(motori,o={}){const M={motori,t:Date.parse('2026-12-23T03:00:00Z'),st:null,avvisi:[],log:[],elenchi:0,scritture:0,chiave:null,giu:false};
  M.f=async(u,q)=>{if(M.giu)throw new Error('rete');if(M.chiave)return err(M.chiave[0],M.chiave[1]);const m=/models\/([^:?]+):generateContent/.exec(u);
    if(!m){M.elenchi++;return R(200,{models:Object.keys(M.motori).map(n=>({name:'models/'+n,supportedGenerationMethods:/embed/.test(n)?['embedContent']:['generateContent']}))})}
    M.log.push(m[1]);const g=M.motori[m[1]];return g?g(JSON.parse(q.body)):err(404,'models/'+m[1]+' is not found for API version v1beta')};
  M.g=riaggancio(Object.assign({chiave:'finta',leggi:async()=>M.st&&JSON.parse(M.st),scrivi:async s=>{M.scritture++;M.st=JSON.stringify(s)},avvisa:async x=>{M.avvisi.push(x)},f:M.f,ora:()=>M.t},o));
  M.S=()=>JSON.parse(M.st);return M}
const legge=()=>dice(GIUSTO),come=(v,x)=>()=>dice(GIUSTO,Object.assign({modelVersion:v},x)),tipi=W=>W.avvisi.map(x=>x.tipo).join(),D={contents:[{role:'user',parts:[{text:'ciao'}]}],generationConfig:{temperature:0,thinkingConfig:{thinkingLevel:'minimal'}}},GG=864e5;
// diagnosi: le parole vere di Google
ok(diagnosi(404,'This model models/gemini-2.5-flash is no longer available to new users.')==='spento'&&diagnosi(429,'Quota exceeded … limit: 0, model: gemini-4-neon')==='spento'&&diagnosi(429,'Quota exceeded … limit: 20, check your plan and billing details')==='occupato'&&diagnosi(503)==='occupato'&&diagnosi(0)==='occupato','capisce spento, senza quota gratis, occupato');
ok(diagnosi(400,'API key not valid. Please pass a valid API key.')==='chiave'&&diagnosi(403,'Your API key was reported as leaked.')==='chiave'&&diagnosi(401)==='chiave'&&diagnosi(400,'User location is not supported for the API use.')==='chiave'&&diagnosi(429,'Your prepayment credits are depleted.')==='chiave'&&diagnosi(400,'Thinking level is not supported')==='pensiero'&&diagnosi(400,'Invalid image')==='richiesta','capisce chiave o progetto fermato, pensiero e domanda sbagliata');
LIMITI.riprova503=5; // nelle prove l'attesa vera (2,5 s) non serve
// scelta dei motori
const L=['gemini-4-neon','gemini-4-carbon','gemini-3.1-pro-preview','gemini-helium','gemini-flash-latest','gemini-3.5-flash-lite','gemini-nano-banana-3','gemini-4-live','gemini-radon','gemini-2.0-flash','gemma-4','gemini-omni-1.2-flash'];
ok(candidati(L,false).ordine.join()==='gemini-flash-latest,gemini-helium,gemini-radon','senza carta: ammessi, poi il nome mai visto; mai Pro, Neon, Carbon, Lite, immagini, voce');
ok(candidati(L,false,true).ordine.pop()==='gemini-3.5-flash-lite','i Lite solo se il progetto li vuole, per ultimi');
ok(!candidati(L,true).ordine.includes('gemini-radon')&&candidati(L,null).ignoti.join()==='gemini-radon','chiave con carta (o non si sa): il nome mai visto non entra da solo');
// prima volta: nessuna memoria, funziona subito
let W=mondo({'gemini-flash-latest':legge,'gemini-helium':legge},{carta:false}),r=await W.g.chiama(D);
ok(r.ok&&r.motore==='gemini-flash-latest'&&testo(r.j)===GIUSTO&&W.log.length===2,'prima richiesta di sempre: un esame solo, poi risponde');
W.t+=GG;await W.g.aggiorna();ok(W.S().buoni.length===2,'la notte dopo prepara anche il motore di scorta');
const sc=W.scritture,el=W.elenchi;await W.g.chiama(D);await W.g.chiama(D);ok(W.scritture===sc&&W.elenchi===el,'richieste dopo: nessuna scrittura e nessun elenco in più');
// il motore in uso viene spento
delete W.motori['gemini-flash-latest'];r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-helium'&&W.S().uso==='gemini-helium','motore spento: la stessa richiesta riesce col successivo');
ok(W.avvisi.length===1&&W.avvisi[0].tipo==='motore'&&W.avvisi[0].da==='gemini-flash-latest','un avviso solo, con motore vecchio e nuovo');W.log.length=0;await W.g.chiama(D);ok(W.log.join()==='gemini-helium'&&W.avvisi.length===1,'dopo non riprova quello spento e non ripete l\'avviso');
W.motori={'gemini-radon':legge,'gemini-radon-lite':legge};W.t+=GG;r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-radon','tutti i nomi cambiati: si riaggancia a uno mai visto, nella stessa richiesta');
// motore nuovo che legge male
W=mondo({'gemini-flash-latest':()=>dice('ORATA 9 KG'),'gemini-helium':legge},{carta:false});await W.g.aggiorna();ok(W.S().uso==='gemini-helium'&&W.S().bocciati['gemini-flash-latest'],'motore che legge male: bocciato, non entra');
W.log.length=0;W.t+=GG;await W.g.aggiorna();ok(!W.log.includes('gemini-flash-latest'),'il giorno dopo non lo riprova');W.motori['gemini-flash-latest']=legge;W.t+=7*GG;await W.g.aggiorna();ok(W.S().buoni[0]==='gemini-flash-latest'&&W.S().uso==='gemini-helium','dopo 7 giorni lo riprova e lo tiene pronto, senza cambiare quello che funziona');
// il motore in uso peggiora: riesame ogni 7 giorni
W.motori['gemini-helium']=()=>dice('ORATA 9 KG');W.avvisi.length=0;W.t+=GG;await W.g.aggiorna();ok(W.S().uso==='gemini-helium','riesame non ogni giorno');W.t+=7*GG;await W.g.aggiorna();ok(W.S().uso==='gemini-flash-latest'&&/legge-male/.test(tipi(W))&&/motore/.test(tipi(W)),'il motore in uso comincia a leggere male: se ne accorge, cambia e avvisa');
W=mondo({'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-helium']=()=>dice('boh');W.t+=8*GG;await W.g.aggiorna();r=await W.g.chiama(D);ok(r.ok&&tipi(W)==='legge-male','se è l\'unico resta in servizio, con l\'avviso');
// Google sposta le richieste su un altro motore senza dirlo
W=mondo({'gemini-flash-latest':come('gemini-3.8-flash'),'gemini-helium':come('gemini-helium')},{carta:true});await W.g.aggiorna();W.motori['gemini-flash-latest']=come('gemini-4-carbon');r=await W.g.chiama(D);const r2=await W.g.chiama(D);
ok(r.ok&&r2.motore==='gemini-helium'&&W.avvisi[0].tipo==='spostato'&&W.avvisi[0].a==='gemini-4-carbon','spostato su un motore a pagamento: dalla richiesta dopo ne usa un altro, e avvisa');
W=mondo({'gemini-flash-latest':come('gemini-3.8-flash'),'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=come('gemini-3.5-flash-lite');await W.g.chiama(D);ok((await W.g.chiama(D)).motore==='gemini-helium','spostato su un Lite: cambia anche senza carta');
W=mondo({'gemini-flash-latest':come('gemini-3.8-flash'),'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=come('gemini-5-flash');await W.g.chiama(D);W.log.length=0;W.t+=GG;await W.g.aggiorna();ok(W.log.includes('gemini-flash-latest')&&W.S().uso==='gemini-flash-latest','spostato su uno nuovo della stessa fascia: lo riesamina la notte e resta');
// va in pensione: cambia prima
W=mondo({'gemini-flash-latest':come('a'),'gemini-helium':come('b')},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=come('a',{modelStatus:{modelStage:'LEGACY',retirementTime:'2027-01-20T00:00:00Z'}});await W.g.chiama(D);W.t+=GG;await W.g.aggiorna();ok(W.S().uso==='gemini-helium'&&tipi(W)==='pensione,motore','motore che va in pensione: cambia prima che si spenga');
// tetto degli esami
W=mondo(Object.fromEntries(AMMESSI.map(i=>[i,legge])),{carta:false});await W.g.aggiorna();ok(W.log.length===LIMITI.esamiAlGiorno,'al massimo '+LIMITI.esamiAlGiorno+' esami al giorno ('+W.log.length+')');
await W.g.aggiorna();ok(W.elenchi===1,'elenco una volta al giorno');
W=mondo(Object.fromEntries([...AMMESSI.map(i=>[i,()=>dice('boh')]),['gemini-radon',legge]]),{carta:false});await W.g.aggiorna();ok(W.S().uso==='gemini-radon','senza nessun motore buono ne prova di più, finché ne trova uno');
// pensiero non accettato
W=mondo({'gemini-helium':b=>b.generationConfig.thinkingConfig?err(400,'Thinking level minimal is not supported for this model.'):legge()},{carta:false});r=await W.g.chiama(D);const n0=W.log.length;await W.g.chiama(D);ok(r.ok&&W.log.length===n0+1,'parametro non accettato: rifà senza e se lo ricorda');
// occupato: passa oltre ma non lo toglie, e per un po' lo mette in fondo
W=mondo({'gemini-flash-latest':legge,'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=()=>err(503,'overloaded');r=await W.g.chiama(D);ok(r.motore==='gemini-helium'&&W.S().uso==='gemini-flash-latest'&&!W.avvisi.length,'occupato: risponde il successivo, il preferito resta');
W.log.length=0;await W.g.chiama(D);ok(W.log.join()==='gemini-helium','per 3 minuti non fa perdere tempo su quello lento');W.motori['gemini-flash-latest']=legge;W.t+=4*6e4;r=await W.g.chiama(D);ok(r.motore==='gemini-flash-latest','poi torna al preferito');
W.motori['gemini-flash-latest']=()=>R(429,{error:{message:'Quota exceeded … limit: 20',details:[{violations:[{quotaId:'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}]}});await W.g.chiama(D);W.t+=30*6e4;W.log.length=0;await W.g.chiama(D);ok(W.log.join()==='gemini-helium','richieste del giorno finite: usa un altro motore e riprova dopo un\'ora');
// sovraccarico che va e viene (visto dal vivo il 23/12/2026)
const salta=(...k)=>{let n=0;return b=>k.includes(n++)?err(503,'high demand'):legge(b)};
W=mondo({'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-helium']=salta(0);W.log.length=0;r=await W.g.chiama(D);ok(r.ok&&!r.riserva&&W.log.length===2&&!W.avvisi.length,'un motore solo e sovraccarico: riprova dopo poco e risponde, senza avvisi');
W=mondo({'gemini-flash-latest':legge,'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=salta(0,1,2,3);W.motori['gemini-helium']=salta(0);W.log.length=0;r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-helium'&&W.log.join()==='gemini-flash-latest,gemini-helium,gemini-flash-latest,gemini-helium','due motori sovraccarichi: prima li prova tutti, poi il secondo giro');
W.motori['gemini-flash-latest']=W.motori['gemini-helium']=()=>err(503,'high demand');W.log.length=0;r=await W.g.chiama(D,{riserve:false});ok(!r.ok&&r.st===503&&W.log.length===4,'sovraccarico che non passa: due giri e basta ('+W.log.length+' richieste)');
W.log.length=0;r=await W.g.chiama(D,{totale:6000});ok(!r.ok&&W.log.length===2,'poco tempo rimasto: niente secondo giro');
W=mondo({'gemini-flash-latest':salta(0,1),'gemini-helium':()=>err(503,'high demand'),'gemini-4-hydrogen':legge,'gemini-3.8-flash':legge,'gemini-3.6-flash':legge},{carta:false});await W.g.aggiorna();ok(W.S().buoni.join()==='gemini-flash-latest,gemini-4-hydrogen,gemini-3.8-flash'&&W.S().esami.n===3&&!W.S().bocciati['gemini-helium'],'esami di notte col sovraccarico: riprova, non lo boccia, e prepara lo stesso 3 motori ('+W.S().buoni+')');
// chiave rifiutata, poi rimessa
let ris=0;const RIS=[{nome:'rotta',usa:async()=>{throw new Error('410')}},{nome:'altra',usa:async()=>{ris++;return{candidates:[{content:{parts:[{text:GIUSTO}]}}]}}}];
W=mondo({'gemini-helium':legge},{carta:false,riserve:RIS});await W.g.aggiorna();ok(tipi(W)==='riserva-rotta'&&W.avvisi[0].nome==='rotta','prova anche le riserve: di quella spenta avvisa prima che serva');W.avvisi.length=0;ris=0;
W.chiave=[403,'Your API key was reported as leaked. Please use another API key.'];r=await W.g.chiama(D);await W.g.chiama(D);
ok(r.ok&&r.riserva&&r.motore==='altra'&&ris===2&&tipi(W)==='chiave,riserva','chiave rifiutata: risponde la prima riserva viva, avvisi una volta sola');W.chiave=null;r=await W.g.chiama(D);ok(r.motore==='gemini-helium'&&W.S().chiave.ok,'chiave nuova: riparte da solo');
W.chiave=[401,'x'];await W.g.chiama(D);ok(W.avvisi.filter(x=>x.tipo==='chiave').length===2,'se si rompe un\'altra volta avvisa ancora');ok(!/finta/.test(W.st+JSON.stringify(W.avvisi)),'la chiave non finisce mai nella memoria né negli avvisi');
// avviso non consegnato
let giu=true;const presi=[];W=mondo({'gemini-helium':legge},{carta:false,avvisa:async x=>{if(giu)throw new Error('rete');presi.push(x.tipo)}});await W.g.aggiorna();W.chiave=[401,'x'];await W.g.chiama(D);giu=false;await W.g.chiama(D);ok(presi[0]==='chiave','avviso non consegnato: lo rimanda alla richiesta dopo');
// Google tutto fermo
W=mondo({'gemini-helium':legge},{carta:false,riserve:RIS});await W.g.aggiorna();W.giu=true;r=await W.g.chiama(D);ok(r.ok&&r.riserva,'Google fermo: riserva');W=mondo({},{carta:false});W.giu=true;r=await W.g.chiama(D);await W.g.chiama(D);ok(!r.ok&&r.msg&&tipi(W)==='fermo','tutto fermo e senza riserva: errore chiaro e un avviso');
// domanda sbagliata: non è colpa del motore
W=mondo({'gemini-flash-latest':legge,'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=()=>err(400,'Tool is not supported');r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-helium','un motore non accetta la domanda: prova il successivo');
W.motori['gemini-helium']=W.motori['gemini-flash-latest'];W.log.length=0;r=await W.g.chiama(D);ok(!r.ok&&r.st===400&&W.log.length===2&&W.S().buoni.length===2,'due motori d\'accordo: la domanda è sbagliata, nessun motore tolto');
// nome nuovo con la carta: solo avviso
W=mondo({'gemini-helium':legge,'gemini-radon':legge},{carta:true});await W.g.aggiorna();W.t+=GG;await W.g.aggiorna();ok(W.avvisi.length===1&&W.avvisi[0].tipo==='nuovo'&&W.avvisi[0].id==='gemini-radon'&&!W.S().buoni.includes('gemini-radon'),'con la carta: del motore nuovo avvisa una volta, non lo usa');
// esame del progetto
W=mondo({'gemini-flash-latest':()=>dice('no'),'gemini-helium':()=>dice('{"ok":1}')},{carta:false,esame:{corpo:D,giusto:t=>JSON.parse(t).ok===1}});await W.g.aggiorna();ok(W.S().uso==='gemini-helium'&&W.S().bocciati['gemini-flash-latest'],'esame scelto dal progetto; una risposta storta non lo ferma');
// memoria rotta, in lettura e in scrittura
W=mondo({'gemini-helium':legge},{carta:false,leggi:()=>{throw new Error('database')},scrivi:async()=>{throw new Error('database')}});r=await W.g.chiama(D);ok(r.ok,'memoria che non risponde: funziona lo stesso');
