// D72: riaggancio automatico dei motori di Gemini (worker/src/riaggancio.js) con un Google finto. Nessuna rete, nessuna chiave vera.
import { riaggancio, candidati, diagnosi, testo, LIMITI, AMMESSI, LENTI } from '../worker/src/riaggancio.js';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const FATT='412;6,000;11,50\n087;12,000;1,85\n530;24;1,32\n219;5,000;8,90\n764;25,000;0,78',GIUSTO='ORATA 6 KG\nLIMONI 12 PZ\nTOTALE 48,50\n'+FATT,R=(st,o)=>new Response(JSON.stringify(o),{status:st}),err=(st,m)=>R(st,{error:{message:m}}),dice=(t,x)=>R(200,Object.assign({candidates:[{content:{parts:[{text:'ragiono',thought:true},{text:t}]}}]},x));
// un mondo finto: motori {id: funzione(corpo) → risposta}, memoria, avvisi, orologio
function mondo(motori,o={}){const M={motori,t:Date.parse('2026-12-23T03:00:00Z'),st:null,avvisi:[],log:[],elenchi:0,scritture:0,chiave:null,giu:false};
  M.f=async(u,q)=>{if(M.giu)throw new Error('rete');if(M.chiave)return err(M.chiave[0],M.chiave[1]);const m=/models\/([^:?]+):generateContent/.exec(u);
    if(!m){M.elenchi++;return R(200,{models:Object.keys(M.motori).map(n=>({name:'models/'+n,supportedGenerationMethods:/embed/.test(n)?['embedContent']:['generateContent']}))})}
    M.log.push(m[1]);const g=M.motori[m[1]];return g?g(JSON.parse(q.body)):err(404,'models/'+m[1]+' is not found for API version v1beta')};
  M.g=riaggancio(Object.assign({chiave:'finta',lenti:[],leggi:async()=>M.st&&JSON.parse(M.st),scrivi:async s=>{M.scritture++;M.st=JSON.stringify(s)},avvisa:async x=>{M.avvisi.push(x)},f:M.f,ora:()=>M.t},o));
  M.S=()=>JSON.parse(M.st);return M}
const legge=()=>dice(GIUSTO),come=(v,x)=>()=>dice(GIUSTO,Object.assign({modelVersion:v},x)),tipi=W=>W.avvisi.map(x=>x.tipo).join(),D={contents:[{role:'user',parts:[{text:'ciao'}]}],generationConfig:{temperature:0,thinkingConfig:{thinkingLevel:'minimal'}}},GG=864e5;
// diagnosi: le parole vere di Google
ok(diagnosi(404,'This model models/gemini-2.5-flash is no longer available to new users.')==='spento'&&diagnosi(429,'Quota exceeded … limit: 0, model: gemini-4-neon')==='spento'&&diagnosi(429,'Quota exceeded … limit: 20, check your plan and billing details')==='occupato'&&diagnosi(503)==='occupato'&&diagnosi(0)==='occupato','capisce spento, senza quota gratis, occupato');
ok(diagnosi(400,'API key not valid. Please pass a valid API key.')==='chiave'&&diagnosi(403,'Your API key was reported as leaked.')==='chiave'&&diagnosi(401)==='chiave'&&diagnosi(400,'User location is not supported for the API use.')==='chiave'&&diagnosi(429,'Your prepayment credits are depleted.')==='chiave'&&diagnosi(400,'Thinking level is not supported')==='pensiero'&&diagnosi(400,'Invalid image')==='richiesta','capisce chiave o progetto fermato, pensiero e domanda sbagliata');
LIMITI.riprova503=5; // nelle prove l'attesa vera (2,5 s) non serve
// scelta dei motori
const L=['gemini-4-neon','gemini-4-carbon','gemini-3.1-pro-preview','gemini-flash-latest','gemini-helium','gemini-3.5-flash-lite','gemini-nano-banana-3','gemini-4-live','gemini-radon','gemini-2.0-flash','gemma-4','gemini-omni-1.2-flash'];
ok(candidati(L,false).ordine.join()==='gemini-helium,gemini-flash-latest,gemini-radon','senza carta: ammessi, poi il nome mai visto; mai Pro, Neon, Carbon, Lite, immagini, voce');
ok(candidati(L,false,true).ordine.pop()==='gemini-3.5-flash-lite','i Lite solo se il progetto li vuole, per ultimi');
ok(!candidati(L,true).ordine.includes('gemini-radon')&&candidati(L,null).ignoti.join()==='gemini-radon','chiave con carta (o non si sa): il nome mai visto non entra da solo');
// prima volta: nessuna memoria, funziona subito
let W=mondo({'gemini-helium':legge,'gemini-flash-latest':legge},{carta:false}),r=await W.g.chiama(D);
ok(r.ok&&r.motore==='gemini-helium'&&testo(r.j)===GIUSTO&&W.log.length===2,'prima richiesta di sempre: un esame solo, poi risponde');
W.t+=GG;await W.g.aggiorna();ok(W.S().buoni.length===2,'la notte dopo prepara anche il motore di scorta');
const sc=W.scritture,el=W.elenchi;await W.g.chiama(D);await W.g.chiama(D);ok(W.scritture===sc&&W.elenchi===el,'richieste dopo: nessuna scrittura e nessun elenco in più');
// il motore in uso viene spento
delete W.motori['gemini-helium'];r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-flash-latest'&&W.S().uso==='gemini-flash-latest','motore spento: la stessa richiesta riesce col successivo');
ok(W.avvisi.length===1&&W.avvisi[0].tipo==='motore'&&W.avvisi[0].da==='gemini-helium','un avviso solo, con motore vecchio e nuovo');W.log.length=0;await W.g.chiama(D);ok(W.log.join()==='gemini-flash-latest'&&W.avvisi.length===1,'dopo non riprova quello spento e non ripete l\'avviso');
W.motori={'gemini-radon':legge,'gemini-radon-lite':legge};W.t+=GG;r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-radon','tutti i nomi cambiati: si riaggancia a uno mai visto, nella stessa richiesta');
// motore nuovo che legge male
W=mondo({'gemini-helium':()=>dice('ORATA 9 KG'),'gemini-flash-latest':legge},{carta:false});await W.g.aggiorna();ok(W.S().uso==='gemini-flash-latest'&&W.S().bocciati['gemini-helium'],'motore che legge male: bocciato, non entra');
W.log.length=0;W.t+=GG;await W.g.aggiorna();ok(!W.log.includes('gemini-helium'),'il giorno dopo non lo riprova');W.motori['gemini-helium']=legge;W.t+=7*GG;await W.g.aggiorna();ok(W.S().buoni[0]==='gemini-helium'&&W.S().uso==='gemini-helium'&&W.avvisi.pop().tipo==='migliore','dopo 7 giorni lo riprova: ora legge bene, è il preferito e torna in uso');
// il motore in uso peggiora: riesame ogni 7 giorni
W.motori['gemini-helium']=()=>dice('ORATA 9 KG');W.avvisi.length=0;W.t+=GG;await W.g.aggiorna();ok(W.S().uso==='gemini-helium','riesame non ogni giorno');W.t+=7*GG;await W.g.aggiorna();ok(W.S().uso==='gemini-flash-latest'&&/legge-male/.test(tipi(W))&&/motore/.test(tipi(W)),'il motore in uso comincia a leggere male: se ne accorge, cambia e avvisa');
W=mondo({'gemini-flash-latest':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=()=>dice('boh');W.t+=8*GG;await W.g.aggiorna();r=await W.g.chiama(D);ok(r.ok&&tipi(W)==='legge-male','se è l\'unico resta in servizio, con l\'avviso');
// Google sposta le richieste su un altro motore senza dirlo
W=mondo({'gemini-helium':come('gemini-3.8-flash'),'gemini-flash-latest':come('gemini-flash-latest')},{carta:true});await W.g.aggiorna();W.motori['gemini-helium']=come('gemini-4-carbon');r=await W.g.chiama(D);const r2=await W.g.chiama(D);
ok(r.ok&&r2.motore==='gemini-flash-latest'&&W.avvisi[0].tipo==='spostato'&&W.avvisi[0].a==='gemini-4-carbon','spostato su un motore a pagamento: dalla richiesta dopo ne usa un altro, e avvisa');
W=mondo({'gemini-helium':come('gemini-3.8-flash'),'gemini-flash-latest':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-helium']=come('gemini-3.5-flash-lite');await W.g.chiama(D);ok((await W.g.chiama(D)).motore==='gemini-flash-latest','spostato su un Lite: cambia anche senza carta');
W=mondo({'gemini-helium':come('gemini-3.8-flash'),'gemini-flash-latest':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-helium']=come('gemini-5-flash');await W.g.chiama(D);W.log.length=0;W.t+=GG;await W.g.aggiorna();ok(W.log.includes('gemini-helium')&&W.S().uso==='gemini-helium','spostato su uno nuovo della stessa fascia: lo riesamina la notte e resta');
// va in pensione: cambia prima
W=mondo({'gemini-helium':come('a'),'gemini-flash-latest':come('b')},{carta:false});await W.g.aggiorna();W.motori['gemini-helium']=come('a',{modelStatus:{modelStage:'LEGACY',retirementTime:'2027-01-20T00:00:00Z'}});await W.g.chiama(D);W.t+=GG;await W.g.aggiorna();ok(W.S().uso==='gemini-flash-latest'&&tipi(W)==='pensione,motore','motore che va in pensione: cambia prima che si spenga');
// tetto degli esami
W=mondo(Object.fromEntries(AMMESSI.map(i=>[i,legge])),{carta:false});await W.g.aggiorna();ok(W.log.length===LIMITI.esamiAlGiorno,'al massimo '+LIMITI.esamiAlGiorno+' esami al giorno ('+W.log.length+')');
await W.g.aggiorna();ok(W.elenchi===1,'elenco una volta al giorno');
W=mondo(Object.fromEntries([...AMMESSI.map(i=>[i,()=>dice('boh')]),['gemini-radon',legge]]),{carta:false});await W.g.aggiorna();ok(W.S().uso==='gemini-radon','senza nessun motore buono ne prova di più, finché ne trova uno');
// pensiero non accettato
W=mondo({'gemini-flash-latest':b=>b.generationConfig.thinkingConfig?err(400,'Thinking level minimal is not supported for this model.'):legge()},{carta:false});r=await W.g.chiama(D);const n0=W.log.length;await W.g.chiama(D);ok(r.ok&&W.log.length===n0+1,'parametro non accettato: rifà senza e se lo ricorda');
// occupato: passa oltre ma non lo toglie, e per un po' lo mette in fondo
W=mondo({'gemini-helium':legge,'gemini-flash-latest':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-helium']=()=>err(503,'overloaded');r=await W.g.chiama(D);ok(r.motore==='gemini-flash-latest'&&W.S().uso==='gemini-helium'&&!W.avvisi.length,'occupato: risponde il successivo, il preferito resta');
W.log.length=0;await W.g.chiama(D);ok(W.log.join()==='gemini-flash-latest','per 3 minuti non fa perdere tempo su quello lento');W.motori['gemini-helium']=legge;W.t+=4*6e4;r=await W.g.chiama(D);ok(r.motore==='gemini-helium','poi torna al preferito');
W.motori['gemini-helium']=()=>R(429,{error:{message:'Quota exceeded … limit: 20',details:[{violations:[{quotaId:'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}]}});await W.g.chiama(D);W.t+=30*6e4;W.log.length=0;await W.g.chiama(D);ok(W.log.join()==='gemini-flash-latest','richieste del giorno finite: usa un altro motore e riprova dopo un\'ora');
// sovraccarico che va e viene (visto dal vivo il 23/12/2026)
const salta=(...k)=>{let n=0;return b=>k.includes(n++)?err(503,'high demand'):legge(b)};
W=mondo({'gemini-flash-latest':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=salta(0);W.log.length=0;r=await W.g.chiama(D);ok(r.ok&&!r.riserva&&W.log.length===2&&!W.avvisi.length,'un motore solo e sovraccarico: riprova dopo poco e risponde, senza avvisi');
W=mondo({'gemini-helium':legge,'gemini-flash-latest':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-helium']=salta(0,1,2,3);W.motori['gemini-flash-latest']=salta(0);W.log.length=0;r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-flash-latest'&&W.log.join()==='gemini-helium,gemini-flash-latest,gemini-helium,gemini-flash-latest','due motori sovraccarichi: prima li prova tutti, poi il secondo giro');
W.motori['gemini-helium']=W.motori['gemini-flash-latest']=()=>err(503,'high demand');W.log.length=0;r=await W.g.chiama(D,{riserve:false});ok(!r.ok&&r.st===503&&W.log.length===4,'sovraccarico che non passa: due giri e basta ('+W.log.length+' richieste)');
W.log.length=0;r=await W.g.chiama(D,{totale:6000});ok(!r.ok&&W.log.length===2,'poco tempo rimasto: niente secondo giro');
W=mondo({'gemini-helium':salta(0,1),'gemini-flash-latest':()=>err(503,'high demand'),'gemini-4-hydrogen':legge,'gemini-3.8-flash':legge,'gemini-3.6-flash':legge},{carta:false});await W.g.aggiorna();ok(W.S().buoni.join()==='gemini-helium,gemini-4-hydrogen,gemini-3.8-flash'&&W.S().esami.n===3&&!W.S().bocciati['gemini-flash-latest'],'esami di notte col sovraccarico: riprova, non lo boccia, e prepara lo stesso 3 motori ('+W.S().buoni+')');
// chiave rifiutata, poi rimessa
let ris=0;const RIS=[{nome:'rotta',usa:async()=>{throw new Error('410')}},{nome:'altra',usa:async()=>{ris++;return{candidates:[{content:{parts:[{text:GIUSTO}]}}]}}}];
W=mondo({'gemini-flash-latest':legge},{carta:false,riserve:RIS});await W.g.aggiorna();ok(tipi(W)==='riserva-rotta'&&W.avvisi[0].nome==='rotta','prova anche le riserve: di quella spenta avvisa prima che serva');W.avvisi.length=0;ris=0;
W.chiave=[403,'Your API key was reported as leaked. Please use another API key.'];r=await W.g.chiama(D);await W.g.chiama(D);
ok(r.ok&&r.riserva&&r.motore==='altra'&&ris===2&&tipi(W)==='chiave,riserva','chiave rifiutata: risponde la prima riserva viva, avvisi una volta sola');W.chiave=null;r=await W.g.chiama(D);ok(r.motore==='gemini-flash-latest'&&W.S().chiave.ok,'chiave nuova: riparte da solo');
W.chiave=[401,'x'];await W.g.chiama(D);ok(W.avvisi.filter(x=>x.tipo==='chiave').length===2,'se si rompe un\'altra volta avvisa ancora');ok(!/finta/.test(W.st+JSON.stringify(W.avvisi)),'la chiave non finisce mai nella memoria né negli avvisi');
// avviso non consegnato
let giu=true;const presi=[];W=mondo({'gemini-flash-latest':legge},{carta:false,avvisa:async x=>{if(giu)throw new Error('rete');presi.push(x.tipo)}});await W.g.aggiorna();W.chiave=[401,'x'];await W.g.chiama(D);giu=false;await W.g.chiama(D);ok(presi[0]==='chiave','avviso non consegnato: lo rimanda alla richiesta dopo');
// Google tutto fermo
W=mondo({'gemini-flash-latest':legge},{carta:false,riserve:RIS});await W.g.aggiorna();W.giu=true;r=await W.g.chiama(D);ok(r.ok&&r.riserva,'Google fermo: riserva');W=mondo({},{carta:false});W.giu=true;r=await W.g.chiama(D);await W.g.chiama(D);ok(!r.ok&&r.msg&&tipi(W)==='fermo','tutto fermo e senza riserva: errore chiaro e un avviso');
// domanda sbagliata: non è colpa del motore
W=mondo({'gemini-helium':legge,'gemini-flash-latest':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-helium']=()=>err(400,'Tool is not supported');r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-flash-latest','un motore non accetta la domanda: prova il successivo');
W.motori['gemini-flash-latest']=W.motori['gemini-helium'];W.log.length=0;r=await W.g.chiama(D);ok(!r.ok&&r.st===400&&W.log.length===2&&W.S().buoni.length===2,'due motori d\'accordo: la domanda è sbagliata, nessun motore tolto');
// nome nuovo con la carta: solo avviso
W=mondo({'gemini-flash-latest':legge,'gemini-radon':legge},{carta:true});await W.g.aggiorna();W.t+=GG;await W.g.aggiorna();ok(W.avvisi.length===1&&W.avvisi[0].tipo==='nuovo'&&W.avvisi[0].id==='gemini-radon'&&!W.S().buoni.includes('gemini-radon'),'con la carta: del motore nuovo avvisa una volta, non lo usa');
// esame del progetto
W=mondo({'gemini-helium':()=>dice('no'),'gemini-flash-latest':()=>dice('{"ok":1}')},{carta:false,esame:{corpo:D,giusto:t=>JSON.parse(t).ok===1}});await W.g.aggiorna();ok(W.S().uso==='gemini-flash-latest'&&W.S().bocciati['gemini-helium'],'esame scelto dal progetto; una risposta storta non lo ferma');
// D72, Mario 25/12: «l'equivalente nuovo di flash, pensiero medio, non pro e non lite … devi farlo tu»
const visto=[];W=mondo({'gemini-helium':b=>{visto.push(JSON.stringify(b.generationConfig.thinkingConfig));return legge()}},{carta:false});await W.g.aggiorna();
await W.g.chiama(D);await W.g.chiama({contents:D.contents,generationConfig:{thinkingConfig:{thinkingBudget:0}}});await W.g.chiama({contents:D.contents});ok(visto.length===4&&visto.every(x=>x==='{"thinkingLevel":"medium"}'),'pensiero medio per tutti, qualunque cosa chieda il telefono (minimo, spento o niente)');
W=mondo({'gemini-helium':legge,'gemini-flash-latest':legge,'gemini-4-hydrogen':legge},{carta:false});await W.g.aggiorna();ok(W.S().uso==='gemini-helium'&&!W.avvisi.length,'parte dal Flash più nuovo');
Object.assign(W.motori,{'gemini-radon':legge,'gemini-radon-lite':legge,'gemini-5-pro':legge,'gemini-5-neon':legge,'gemini-helium-rapido':legge});W.t+=GG;W.log.length=0;await W.g.aggiorna();
ok(W.S().uso==='gemini-radon'&&W.log.filter(x=>x==='gemini-radon').length===2&&W.avvisi.length===1&&W.avvisi[0].tipo==='migliore'&&W.avvisi[0].da==='gemini-helium','esce un Flash nuovo: due esami, poi passa a quello da solo e lo scrive una volta');
W.log.length=0;r=await W.g.chiama(D);ok(r.motore==='gemini-radon'&&W.log.length===1,'la richiesta dopo usa già quello nuovo');W.t+=GG;await W.g.aggiorna();W.t+=GG;await W.g.aggiorna();
ok(W.S().uso==='gemini-radon'&&!W.S().buoni.some(i=>/lite|pro$|neon/.test(i))&&W.S().buoni.at(-1)==='gemini-helium-rapido','mai Pro, Neon o Lite; la variante di un motore noto resta in fondo ('+W.S().buoni+')');
W.motori['gemini-xenon']=legge;W.t+=GG;await W.g.aggiorna();ok(W.S().uso==='gemini-xenon'&&W.S().buoni[1]==='gemini-radon','ne esce un altro: vince l\'ultimo uscito, quello di prima resta di scorta');
const scambia=()=>dice('412;11,50;6,000\n087;1,85;12,000\n530;1,32;24\n219;8,90;5,000\n764;0,78;25,000');
W=mondo({'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-radon']=scambia;W.t+=GG;await W.g.aggiorna();ok(W.S().uso==='gemini-helium'&&W.S().bocciati['gemini-radon']&&!W.avvisi.length,'motore nuovo che scambia quantità e prezzo: non entra');
let k=0;W=mondo({'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-radon']=()=>k++?scambia():legge();W.t+=GG;await W.g.aggiorna();ok(W.S().uso==='gemini-helium'&&W.S().bocciati['gemini-radon'],'legge bene una volta e male la seconda: non entra');
W=mondo({'gemini-helium':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-radon']=()=>err(429,'Quota exceeded … limit: 0, model: gemini-radon');W.t+=GG;await W.g.aggiorna();ok(W.S().uso==='gemini-helium'&&W.S().morti['gemini-radon']&&!W.avvisi.length,'motore nuovo solo a pagamento: Google lo rifiuta, resta quello gratuito');
W=mondo({'gemini-helium':legge,'gemini-flash-latest':legge,'gemini-4-hydrogen':b=>b.generationConfig.thinkingConfig.thinkingLevel==='medium'?legge():err(400,'Thinking level')},{carta:false});
W.st=JSON.stringify({v:2,uso:'gemini-flash-latest',buoni:['gemini-flash-latest','gemini-4-hydrogen','gemini-helium'],senzaPensiero:{'gemini-4-hydrogen':true},visti:['gemini-helium','gemini-flash-latest','gemini-4-hydrogen'],elencoT:W.t});
r=await W.g.chiama(D);ok(r.motore==='gemini-helium'&&!Object.keys(W.S().senzaPensiero).length&&W.S().livello==='medium'&&!W.avvisi.length,'memoria di prima (v130-v132): passa a Helium alla prima richiesta, senza aspettare la notte');
W=mondo({'gemini-flash-latest':come('gemini-3.8-flash'),'gemini-4-hydrogen':legge},{carta:false});await W.g.aggiorna();W.motori['gemini-flash-latest']=come('gemini-4-pro');await W.g.chiama(D);ok((await W.g.chiama(D)).motore==='gemini-4-hydrogen','Google sposta le richieste su un Pro: cambia, anche senza carta');
for(const x of [FATT,FATT.replace(/,000/g,''),FATT.replace(/;/g,' ; ').replace(/,/g,'.'),'codice;quantità;prezzo\n'+FATT.replace('087','87')]){W=mondo({'gemini-helium':()=>dice(x)},{carta:false});await W.g.aggiorna();ok(W.S().buoni.length===1,'esame: accetta le scritture giuste «'+x.split('\n').at(-1)+'»')}
W=mondo({'gemini-helium':()=>dice(FATT.replace('530;24;1,32\n',''))},{carta:false});await W.g.aggiorna();ok(!W.S().buoni.length,'esame: una riga saltata non passa');
// motori lenti (misura del 25/12: Helium legge bene, ma 3 foto su 7 oltre 2 minuti; Hydrogen 8 su 8 in 6-20 s)
const {lentoMs,veloceMs}=LIMITI;LIMITI.lentoMs=40;LIMITI.veloceMs=40;const piano=async()=>{await new Promise(z=>setTimeout(z,60));return legge()},notteDi=async W=>{W.t+=GG;W.log.length=0;await W.g.aggiorna()};
ok(LENTI.join()==='gemini-helium,gemini-flash-latest'&&AMMESSI.every(i=>/^gemini-/.test(i)&&!/pro|lite|neon|argon|carbon/.test(i)),'elenchi di partenza: Helium preferito ma lento, nessun Pro né Lite');
W=mondo({'gemini-helium':piano,'gemini-4-hydrogen':legge,'gemini-flash-latest':legge,'gemini-3.8-flash':legge},{carta:false,lenti:LENTI});
W.st=JSON.stringify({v:2,uso:'gemini-flash-latest',buoni:['gemini-flash-latest','gemini-helium','gemini-4-hydrogen','gemini-3.8-flash'],visti:['gemini-helium','gemini-flash-latest','gemini-4-hydrogen','gemini-3.8-flash'],elencoT:W.t,esaminati:{'gemini-4-hydrogen':W.t}});
r=await W.g.chiama(D);ok(r.motore==='gemini-4-hydrogen'&&W.log.length===1&&!W.avvisi.length,'memoria della v132: la prima richiesta usa Hydrogen, nessuno aspetta Helium');
await notteDi(W);await notteDi(W);await notteDi(W);await notteDi(W);ok(W.S().uso==='gemini-4-hydrogen'&&W.log.filter(i=>i==='gemini-helium').length===1&&!W.avvisi.length,'Helium ancora lento: un esame a notte, resta dietro, nessun avviso');
W.motori['gemini-helium']=legge;await notteDi(W);await notteDi(W);ok(W.S().uso==='gemini-4-hydrogen','due notti veloci: non basta');
await notteDi(W);ok(W.S().uso==='gemini-helium'&&W.avvisi.length===1&&W.avvisi[0].tipo==='migliore','tre notti veloci di fila: passa a Helium da solo e lo scrive una volta');
W.motori['gemini-helium']=piano;await W.g.chiama(D);ok(W.S().uso==='gemini-helium','una richiesta lenta sola (foto pesante): resta');W.motori['gemini-helium']=legge;await W.g.chiama(D);W.motori['gemini-helium']=piano;await W.g.chiama(D);ok(W.S().uso==='gemini-helium','lenta, veloce, lenta: resta');
r=await W.g.chiama(D);W.log.length=0;const rl=await W.g.chiama(D);ok(r.ok&&rl.motore==='gemini-4-hydrogen'&&W.log.length===1&&W.avvisi.at(-1).tipo==='lento'&&W.avvisi.at(-1).da==='gemini-helium','due lente di fila: dalla richiesta dopo usa Hydrogen, e avvisa');
W.motori['gemini-helium']=legge;for(let i=0;i<5;i++)await notteDi(W);ok(W.S().uso==='gemini-4-hydrogen','ci è ricascato: ora servono 6 notti');await notteDi(W);ok(W.S().uso==='gemini-helium','alla sesta torna');
W=mondo({'gemini-4-hydrogen':piano},{carta:false,lenti:LENTI});await W.g.aggiorna();await W.g.chiama(D);await W.g.chiama(D);r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-4-hydrogen'&&!W.avvisi.length,'unico motore, anche se lento: resta in servizio');
W=mondo({'gemini-helium':legge},{carta:false,lenti:LENTI});r=await W.g.chiama(D);ok(r.ok&&r.motore==='gemini-helium','se c\'è solo Helium lo usa lo stesso');
W=mondo({'gemini-4-hydrogen':legge},{carta:false,lenti:LENTI});await W.g.aggiorna();W.motori['gemini-radon']=piano;await notteDi(W);ok(W.S().uso==='gemini-4-hydrogen'&&W.S().buoni.includes('gemini-radon')&&!W.avvisi.length,'motore nuovo che legge bene ma è lento: aspetta dietro');W.motori['gemini-radon']=legge;for(let i=0;i<3;i++)await notteDi(W);ok(W.S().uso==='gemini-radon'&&tipi(W)==='migliore','diventato veloce: passa in cima da solo');
W=mondo({'gemini-helium':legge,'gemini-4-hydrogen':legge},{carta:false,lenti:LENTI});await W.g.aggiorna();W.motori['gemini-helium']=()=>err(503,'high demand');await notteDi(W);W.motori['gemini-helium']=legge;await notteDi(W);await notteDi(W);ok(W.S().uso==='gemini-4-hydrogen','una notte sovraccarico: il conto riparte');await notteDi(W);ok(W.S().uso==='gemini-helium','poi tre notti buone e passa');
Object.assign(LIMITI,{lentoMs,veloceMs});
// memoria rotta, in lettura e in scrittura
W=mondo({'gemini-flash-latest':legge},{carta:false,leggi:()=>{throw new Error('database')},scrivi:async()=>{throw new Error('database')}});r=await W.g.chiama(D);ok(r.ok,'memoria che non risponde: funziona lo stesso');
