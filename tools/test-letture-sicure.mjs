// v117 (D54 d, letture sicure): lettura della bolla dubbia (meno dell'80% dei prodotti dell'ordine o righe con i conti che non tornano)
// → seconda lettura con un altro lettore, si tiene la migliore, le righe diverse tra le due letture vanno «da controllare a mano».
// Modalità locale, Gemini finto con una risposta diversa per lettore (Flash = f25, Flash-Lite = l25).
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const ctx=await b.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
await ctx.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
await ctx.route('https://jona-notifiche.jona-ristorante-by-ynoy-corp.workers.dev/**',r=>r.fulfill({status:503,json:{error:{message:'overloaded'}}}));
const H='fornitore;codice;nome;unita;prezzo;categoria;quantita;importo';
const R={moz:'Prova;40;MOZZARELLA FIOR DI LATTE;kg;10,00;Latticini;5;50,00',pom:'Prova;;Pomodori ciliegino;pz;2,00;Verdura;3;6,00',
  bas:'Prova;;Basilico fresco;mazzo;4,00;Verdura;2;8,00',oli:'Prova;;Olio extravergine;l;9,00;Altro;1;9,00'};
const tab=(...r)=>[H,...r].join('\n');
// risposta per lettore: testo o numero (codice d'errore)
let T={};const chiamate=[];
await ctx.route('https://generativelanguage.googleapis.com/**',r=>{const m=(r.request().url().match(/models\/([^:]+):/)||[])[1]||'';
  const l=m==='gemini-2.5-flash'?'f25':m==='gemini-2.5-flash-lite'?'l25':m;chiamate.push(l);const v=T[l]??503;
  if(typeof v==='number')return r.fulfill({status:v,contentType:'application/json',body:JSON.stringify({error:{message:'overloaded'}})});
  r.fulfill({contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:v}]}}]})})});
const pg=await ctx.newPage();
const errs=[];pg.on('pageerror',e=>errs.push('pageerror: '+e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const wait=ms=>pg.waitForTimeout(ms);
const fino=async(f,arg,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){if(await pg.evaluate(f,arg))return true;await wait(200)}return false};
await pg.goto('http://localhost:8765/index.html');
await pg.click('[data-a="formset"][data-v="dev"]');
for(const [k,v] of [['nome','Mario'],['cognome','Rossi'],['username','mario'],['pw','password123'],['pw2','password123']])await pg.fill(`input[data-k="${k}"]`,v);
await pg.click('[data-a="setupGo"]');
await pg.waitForSelector('.testbar');
await pg.evaluate(()=>ls('jona_gemini_key','FINTA'));
// ordine con 4 prodotti, poi una bolla in coda letta da sola
const ordine=id=>pg.evaluate(async id=>{const fid=Object.keys(D().fornitori)[0];
  await put('ordini',id,{fornitoreId:fid,stato:'inviato',inviato:now()-3600e3,creato:now()-7200e3,aggiornato:now(),richieste:[],
    items:[{key:'k1',nome:'Mozzarella fior di latte',codice:'040',unita:'kg',prezzo:10,qta:5,da:[]},
      {key:'k2',nome:'Pomodori ciliegino',codice:'',unita:'pz',prezzo:2,qta:3,da:[]},
      {key:'k3',nome:'Basilico fresco',codice:'',unita:'mazzo',prezzo:4,qta:2,da:[]},
      {key:'k4',nome:'Olio extravergine',codice:'',unita:'l',prezzo:9,qta:1,da:[]}]})},id);
const leggi=async id=>{chiamate.length=0;await ordine(id);
  await pg.evaluate(async id=>{const me=realU();await codaAdd({id:'c_'+id,tipo:'bolla',oid:id,fid:D().ordini[id].fornitoreId,foto:'QUFBQQ==',creato:now(),da:me.id,daNome:fullName(me),st:'coda',n:0})},id);
  ok(await fino(id=>!!(D().ordini[id].bolla&&D().ordini[id].bolla.righe)&&!CODA.list.length,id),id+': bolla letta e coda vuota');
  return pg.evaluate(id=>D().ordini[id].bolla,id)};
const avviso=id=>pg.evaluate(id=>(Object.values(D().notifiche).filter(n=>n.tipo==='bolla'&&n.rif===id)[0]||{}),id);
const righe=id=>pg.evaluate(id=>{delete S.rcv[id];const R=rcvState(id);bolInR(R,D().ordini[id]);return R.lines.map(L=>(L.st||'-')+(L.bdc?'!':''))},id);

// 1. lettura buona (4 su 4, conti giusti): una sola chiamata, niente seconda lettura
T={f25:tab(R.moz,R.pom,R.bas,R.oli),l25:tab(R.moz)};
let B=await leggi('o1');
ok(chiamate.join()==='f25'&&B.lett==='f25'&&!B.lett2&&!(B.dc||[]).length,'lettura buona: solo Flash, niente seconda lettura '+chiamate.join());

// 2. Flash legge 2 prodotti su 4 (sotto l'80%): Flash-Lite rilegge e li trova tutti → vince Flash-Lite, i 2 letti da uno solo «da controllare a mano»
T={f25:tab(R.moz,R.pom),l25:tab(R.moz,R.pom,R.bas,R.oli)};
B=await leggi('o2');
ok(chiamate.join()==='f25,l25'&&B.lett==='l25'&&B.lett2==='f25'&&B.righe.length===4,'2 su 4: seconda lettura con Flash-Lite, tenuta la migliore (4 righe) '+chiamate.join());
ok(JSON.stringify(B.dc)==='[2,3]','2 su 4: basilico e olio (letti da uno solo) da controllare a mano '+JSON.stringify(B.dc));
let n=await avviso('o2');
ok(/2 prodotti da controllare a mano \(due letture diverse\): Basilico fresco, Olio extravergine/.test(n.testo)&&!/non sono sulla bolla/.test(n.testo),'avviso ai gestori: «2 prodotti da controllare a mano», non «non sulla bolla» '+n.testo);
ok((await righe('o2')).join()==='ok,ok,-!,-!','controllo merce: mozzarella e pomodori segnati, basilico e olio lasciati a mano');
await pg.evaluate(()=>{viewAs('staff')}).catch(()=>{});
await pg.evaluate(()=>receiveSheet('o2'));await wait(300);
const tx=await pg.textContent('.sheet');
ok(/letta da Gemini 2\.5 Flash-Lite e ricontrollata da Gemini 2\.5 Flash/.test(tx)&&/2 da controllare a mano/.test(tx)&&(tx.match(/Da controllare a mano: le due letture sono diverse/g)||[]).length===2,'foglio: «ricontrollata da», «2 da controllare a mano» e la scritta sulle 2 righe');
await pg.evaluate(()=>closeSheet());

// 3. Flash legge tutto ma 2 righe hanno i conti che non tornano (quantità sbagliata): Flash-Lite giusta → vince, quelle 2 da controllare
T={f25:tab(R.moz.replace(';5;50',';6;50'),R.pom.replace(';3;6',';8;6'),R.bas,R.oli),l25:tab(R.moz,R.pom,R.bas,R.oli)};
B=await leggi('o3');
ok(chiamate.join()==='f25,l25'&&B.lett==='l25'&&B.righe[0].q===5&&JSON.stringify(B.dc)==='[0,1]','conti che non tornano: tenuta Flash-Lite (q 5), mozzarella e pomodori da controllare '+JSON.stringify(B.dc));

// 4. lettura dubbia, il secondo lettore non risponde: resta la prima, niente righe da controllare, riga nella scatola nera
T={f25:tab(R.moz,R.pom)};
B=await leggi('o4');
ok(B.lett==='f25'&&!B.lett2&&!(B.dc||[]).length&&B.righe.length===2,'secondo lettore guasto: resta la lettura di Flash');
ok(await pg.evaluate(()=>JSON.stringify(Object.keys(ERR.seen)).includes('Seconda lettura non riuscita')),'scatola nera: «Seconda lettura non riuscita»');
n=await avviso('o4');
ok(/2 prodotti ordinati non sono sulla bolla/.test(n.testo),'avviso come prima: 2 non sulla bolla');

// 5. le due letture uguali: niente da controllare, «ricontrollata da»
T={f25:tab(R.moz,R.pom,R.bas),l25:tab(R.moz,R.pom,R.bas)};
B=await leggi('o5');
ok(B.lett==='f25'&&B.lett2==='l25'&&!(B.dc||[]).length,'letture uguali (3 su 4): resta Flash, ricontrollata da Flash-Lite, niente da controllare');
ok((await righe('o5')).join()==='ok,ok,ok,-','letture uguali: 3 segnati, olio da toccare');

// 6. listino (senza ordine): dubbio solo per i conti che non tornano
ok(await pg.evaluate(()=>{const r=codaRighe(`fornitore;codice;nome;unita;prezzo;categoria;quantita;importo
P;;A;kg;2,00;X;3;6,00
P;;B;kg;2,00;X;3;9,00
P;;C;kg;2,00;X;1;2,00`),it={tipo:'listino'};return letDubbia(it,r)&&!letDubbia(it,r.filter(x=>x.nome!=='B'))&&letPunti(it,r)<letPunti(it,r.filter(x=>x.nome!=='B'))}),'listino: 1 riga storta su 3 → dubbio; si preferisce la lettura senza righe storte');

// ===== v132 (B57, Mario 24/12/2026 «b57 1»): se legge Cloudflare (riserva: scambia prezzo e quantità) tutte le righe sono «da controllare» =====
// Con la chiave sul telefono Cloudflare non si chiama: i lettori qui sono finti (V: lettore, o foto → lettore → testo; niente = 503)
await pg.evaluate(()=>{window.V={};gemCall=async(b,l)=>{const f=b.contents[0].parts[1].inline_data.data,t=(V[f]||V)[l];return t?{txt:t,lettore:l}:{st:503,err:'occupato'}}});
const lettori=v=>pg.evaluate(v=>{window.V=v},v);
const scambio=[R.moz.replace('10,00;Latticini;5','5,00;Latticini;10'),R.pom,R.bas,R.oli];
// 7. Google fermo, Cloudflare legge tutte e 4 le righe ma scambia prezzo e quantità della mozzarella (5 × 10 → 10 × 5: il conto torna lo stesso)
await lettori({cf:tab(...scambio)});B=await leggi('c1');
ok(B.lett==='cf'&&JSON.stringify(B.dc)==='[0,1,2,3]','Cloudflare da solo: tutte e 4 le righe da controllare '+JSON.stringify([B.lett,B.dc]));
ok((await righe('c1')).join()==='-!,-!,-!,-!','Cloudflare: nel controllo merce niente è segnato da solo');
n=await avviso('c1');
ok(/: da controllare a mano$/.test(n.titolo)&&/scambiare prezzo e quantità/.test(n.testo)&&!/prezzo diverso|quantità minore|corrisponde/.test(n.titolo+n.testo),'avviso: «da controllare a mano», nessun «prezzo diverso» inventato '+n.titolo+' | '+n.testo);
await pg.evaluate(()=>{delete S.rcv.c1;receiveSheet('c1')});await wait(300);let t7=await pg.innerText('.sheet');
ok(/Controlla a mano tutti i prodotti, con la bolla davanti/.test(t7)&&(t7.match(/Da controllare: sulla bolla forse /g)||[]).length===4&&!/le due letture/.test(t7)&&t7.indexOf('Controlla a mano tutti')<t7.indexOf('È arrivato tutto'),'foglio: avviso in alto, prima di «È arrivato tutto», e «Da controllare: sulla bolla forse…» su 4 righe');
// chi controlla tocca i prodotti e invia: il prezzo scambiato non diventa «prezzo diverso»
await pg.evaluate(async()=>{S.rcv.c1.lines.forEach(L=>{L.st='ok'});await confirmReceipt('c1')});await wait(300);
const c1=await pg.evaluate(()=>{const o=D().ordini.c1;return{r:!!o.ricevuto,pd:o.prezziDiversi||0,h:bolRiga(o,o.ricezione,0)}});
ok(c1.r&&!c1.pd&&/da controllare a mano \(lettore di riserva\): forse 10 kg a 5,00/.test(c1.h.replace(/\s/g,' ')),'controllo inviato: 0 prezzi diversi, la riga resta «da controllare» '+JSON.stringify(c1));
// 8. un prodotto che Cloudflare non trova: «non lo trovo», non «Non è sulla bolla»
await lettori({cf:tab(R.moz,R.pom)});B=await leggi('c2');await pg.evaluate(()=>{delete S.rcv.c2;receiveSheet('c2')});await wait(300);t7=await pg.innerText('.sheet');
ok(B.lett==='cf'&&(t7.match(/Da controllare: sulla bolla non lo trovo/g)||[]).length===2&&!/Non è sulla bolla/.test(t7),'Cloudflare ne trova 2 su 4: gli altri «non lo trovo», da controllare');
await pg.evaluate(()=>closeSheet());
// 9. Google legge 2 righe su 4, Cloudflare tutte: tiene Google, da controllare solo ciò che ha visto Cloudflare
await lettori({f25:tab(R.moz,R.pom),cf:tab(...scambio)});B=await leggi('c3');
ok(B.lett==='f25'&&B.lett2==='cf'&&JSON.stringify(B.dc)==='[0,2,3]','Google + Cloudflare: resta Google; da controllare le righe diverse o lette da uno solo '+JSON.stringify([B.lett,B.lett2,B.dc]));
// 10. listino di 2 foto: la prima la legge Google, la seconda Cloudflare → solo le righe della seconda senza spunta
await lettori({QQ1:{f25:tab(R.moz,R.pom)},QQ2:{cf:tab(R.bas,R.oli,'Prova;;Consegna;;3,00;Altro;1;3,00')}});
await pg.evaluate(async()=>{const me=realU(),fid=Object.keys(D().fornitori)[0];for(const i of [0,1])await codaAdd({id:'g1_'+i,tipo:'listino',grp:'g1',idx:i,tot:2,fid,foto:'QQ'+(i+1),creato:now(),da:me.id,daNome:fullName(me),st:'coda',n:0})});
ok(await fino(()=>codaRisList().some(x=>x.grp==='g1')),'listino di 2 foto letto');
ok(await pg.evaluate(()=>JSON.stringify(codaRisList().find(x=>x.grp==='g1').cfr))==='[{"a":2,"b":5}]','le righe della seconda foto (2-4) sono segnate come lette da Cloudflare');
n=await pg.evaluate(()=>Object.values(D().notifiche).find(n=>n.tipo==='listino'&&n.rif==='g1')||{});
ok(/2 righe da controllare col foglio davanti/.test(n.testo),'avviso del listino: quante righe controllare '+n.testo);
await pg.evaluate(()=>codaRisApri('g1'));await wait(400);
const rv=()=>pg.evaluate(()=>S.rev.items.map(i=>(i.sel?'v':'-')+(i.cf?'!':'')).join());
ok(await rv()==='v,v,-!,-!,-!','«Controlla e salva»: spuntate solo le righe di Google '+await rv());
let t10=await pg.innerText('.sheet');
ok(/2 righe da controllare: le ha lette il lettore di riserva/.test(t10)&&(t10.match(/da controllare: lettore di riserva/g)||[]).length===2&&/Salva 2 nel listino/.test(t10)&&await pg.evaluate(()=>[...document.querySelectorAll('.rv')].map(x=>x.classList.contains('off')).join())==='false,false,false,false,true','avviso in alto, pillola sulle 2 righe (leggibili, non sbiadite; la spesa sì), «Salva 2 nel listino»');
await pg.click('#rv-2-s');await wait(200);t10=await pg.innerText('.sheet');
ok(await rv()==='v,v,v!,-!,-!'&&(t10.match(/da controllare: lettore di riserva/g)||[]).length===1&&/Salva 3 nel listino/.test(t10),'spuntata dopo il controllo: la pillola sparisce e la riga si salva');
// scegliere il fornitore per tutte non rimette le spunte alle righe da controllare né alle spese
await pg.evaluate(()=>{S.rev.items.forEach(i=>{i.fid='';i.sel=false});refreshSheet()});await pg.selectOption('#rv-all-f',{index:1});await wait(200);
ok(await rv()==='v,v,-!,-!,-!','fornitore per tutte le righe: quelle da controllare restano senza spunta '+await rv());
await pg.evaluate(()=>{S.rev=null;closeSheet()});
// inglese dello staff: ogni scritta sulla bolla letta (riserva, due letture) ha la sua traduzione
const nonTradotte=await pg.evaluate(async()=>{await modLoad('lingua');lgDiz(await(await fetch('lingue/en.json')).json());const out=[];
  for(const id of ['c2','o2']){delete S.rcv[id];receiveSheet(id);await new Promise(r=>setTimeout(r,300));
    const w=document.createTreeWalker(document.querySelector('.sheet'),NodeFilter.SHOW_TEXT);let t,v=0;while(t=w.nextNode()){const x=t.nodeValue.trim();if(/bolla|letture|lettore|segnat|da controllare|tocca tu/i.test(x)){v++;if(lgFrase(x)==null)out.push(x)}}
    if(v<4)out.push(id+': solo '+v+' scritte');closeSheet()}return out});
ok(!nonTradotte.length,'inglese: tradotte tutte le scritte della bolla letta '+JSON.stringify(nonTradotte));
// 11. letture di prima della v132 (senza intervalli): se una foto l'ha letta Cloudflare, nel dubbio tutte
ok(await pg.evaluate(()=>{const a=letCf([{l:'f25'},{l:'cf'}]),b=letCf([{l:'f25'},{l:'l25'}]),c=letCf([{l:'f25'},{l:'cf',ko:true}]);return a(0)&&a(9)&&!b(0)&&!c(0)}),'letture vecchie: nel dubbio tutte; senza Cloudflare nessuna');

ok(!errs.length,'nessun errore JS '+errs.join(' | '));
await b.close();
