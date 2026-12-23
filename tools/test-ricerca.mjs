// v131 (C7 U): ricerca unica. Ognuno trova solo ciò che può già vedere; zero letture in più; tocco → posto giusto.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[];
const X=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',timezoneId:'Europe/Rome',deviceScaleFactor:process.env.FOTO?2:1});
await X.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
const p=await X.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));
await p.clock.setFixedTime(new Date('2027-06-20T18:00:00+02:00'));await p.goto('http://localhost:8765/index.html');await p.click('[data-a="formset"][data-v="dev"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await p.fill(`input[data-k="${k}"]`,v);
await p.click('[data-a="setupGo"]');await p.waitForSelector('.testbar');const att=(t=300)=>p.waitForTimeout(t);
await p.evaluate(async()=>{const U=(id,nome,cognome,ruolo,reparto,x)=>put('staff',id,Object.assign({id,nome,cognome,username:id,ruolo,reparto,stato:'attivo',pass:'x',creato:1,telefono:'3330001112'},x));
  await U('gm1','Chef','Rossi','gm','cucina');await U('st1','Luca','Bianchi','staff','cucina',{mansione:'Commis'});await U('st2','Nicolò','Verdi','staff','sala');await U('st3','Vecchio','Collega','staff','sala',{stato:'disattivato'});
  await put('fornitori','fa',{nome:'Pescheria Blu',categoria:'Pesce'});await put('prodotti','orata',{nome:'Orata fresca',codice:'OR1',fornitoreId:'fa',categoria:'Pesce',prezzo:14.5,unita:'kg'});
  for(let i=0;i<8;i++)await put('prodotti','z'+i,{nome:'Zafferano tipo '+i,fornitoreId:'fa',categoria:'Secco',prezzo:1,unita:'kg'});
  const M=(id,c,da,t,k)=>S.db.collection('messaggi').doc(id).set({c,da,t,creato:Date.parse('2027-06-20T10:00:00Z')+k});
  await M('m1','tutti','gm1','Domani arriva l\'orata per tutti <b>ciao</b>',1);await M('m2',chDm('st1','st2'),'st1','Segreto orata fra noi',2);await M('m3','rep_sala','st2','Orata finita in sala',3);await M('m4','rep_cucina','gm1','Orata da pulire in cucina',4);
  const E=(id,g,x)=>[id,Object.assign({t:id,g,da:'gm1',mod:1,vis:'tutti'},x)];
  await put('config','agenda_2027-06',{e:Object.fromEntries([E('e1','2027-06-25',{t:'Cena orata gruppo',h:'20:00'}),E('e2','2027-06-22',{t:'Orata privata del capo',vis:'io'}),E('e3','2027-06-10',{t:'Orata passata'}),E('e4','2027-06-23',{t:'Orata solo sala',vis:'rep',rep:['sala']})])});
  await put('config','app',Object.assign({},cfg(),{funz:Object.assign({},cfg().funz||{},{agenda:true})}))});
const entra=async id=>{await p.evaluate(i=>{while(sheets.length)closeSheet(true);if(CHAT.box)chClose();login(i)},id);await att(500)},barra=()=>p.$('main>.ru-bar');
await entra('gm1');ok(!await barra(),'spenta di partenza: nessuna barra');
await p.evaluate(()=>funzSet('ricerca',1));await att();ok(!!await barra()&&!await p.$('header.top [data-a="ruOpen"]'),'accesa: barra «Cerca» sotto la testata, nessuna icona in più in alto (E35)');
const cerca=async q=>{if(!await p.$('#ru-q')){if(await barra())await p.click('main>.ru-bar');else{await p.fill('#q',q.length>1?q:'zz');await att(120);await p.click('#results .ru-bar')}await att(450)}await p.fill('#ru-q',q);await att(120);return p.$$eval('#ru-ris .ru-r',l=>l.map(x=>x.dataset.v))},testo=()=>p.innerText('#ru-ris'),chiudi=()=>p.evaluate(()=>{while(sheets.length)closeSheet(true)});
let r=await cerca('o');ok(!r.length&&/almeno 2 lettere/.test(await testo()),'una lettera: spiega cosa fare');
r=await cerca('orata');ok(r.join()==='orata,m4,m3,m1,e2,e4,e1,e3'||r.join()==='orata,m4,m3,m1,e2,e1,e4,e3','gestore: prodotto, messaggi dal più nuovo, eventi futuri prima ('+r+')');
ok(!r.includes('m2'),'gestore: la chat privata fra due persone non si trova');ok(/14,50/.test(await testo()),'gestore: vede il prezzo');
if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/ricerca-gestore.png'});
await p.click('#ru-ris [data-v="orata"]');await att(400);ok(await p.evaluate(()=>/Orata fresca/.test(document.querySelector('#sheets .sheet-wrap:last-child').innerHTML)),'tocco sul prodotto: si apre la sua scheda');
await p.evaluate(()=>closeSheet(true));r=await cerca('zafferano');ok(r.length===5&&/tutti e 8/.test(await testo()),'8 risultati: ne mostra 5 e «Vedi tutti»');await p.click('[data-a="ruTutti"]');ok((await p.$$('#ru-ris .ru-r')).length===8,'«Vedi tutti» li mostra');
r=await cerca('nicolo VERDI');ok(r.join()==='st2,m3','accenti, maiuscole e due parole: trova Nicolò e i messaggi che ha scritto');r=await cerca('verdi nicol');ok(r.join()==='st2,m3','parole in ordine diverso');ok(!/333/.test(await testo()),'niente telefono nei risultati');
r=await cerca('collega');ok(r.join()==='st3','gestore: trova anche chi è disattivato');r=await cerca('xyzzy');ok(!r.length&&/Non trovo «xyzzy»/.test(await testo()),'niente trovato: lo dice');
r=await cerca('ciao');ok(r.join()==='m1'&&!await p.$('#ru-ris b b')&&/<b>ciao/.test(await testo()),'un messaggio con codice resta testo');
await cerca('cena orata');await p.click('#ru-ris [data-v="e1"]');await att(500);ok(await p.evaluate(()=>S.ag&&S.ag.g==='2027-06-25'),'tocco sull\'evento: agenda al suo giorno');await chiudi();
await entra('st1');r=await cerca('orata');ok(r.join()==='orata,m4,m2,m1,e1,e3','staff di cucina: la sua chat privata sì; sala, eventi privati e di sala no ('+r+')');ok(!/14,50/.test(await testo()),'staff: niente prezzi');
if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/ricerca-staff.png'});
r=await cerca('collega');ok(!r.length,'staff: chi è disattivato non si trova');
await cerca('orata');await p.click('#ru-ris [data-v="m2"]');await att(500);ok(await p.evaluate(()=>S.chat&&S.chat.c===chDm('st1','st2')),'tocco sul messaggio: la sua chat');await p.evaluate(()=>chClose());await att();
await cerca('nicolò');await p.click('#ru-ris [data-v="st2"]');await att(500);ok(await p.evaluate(()=>S.chat&&S.chat.c===chDm('st1','st2')),'staff, tocco sulla persona: chat con lei');await p.evaluate(()=>chClose());await att();
await cerca('orata');await p.click('#ru-ris [data-v="orata"]');await att(500);ok(await p.evaluate(()=>S.tab==='catalogo'&&S.q==='Orata fresca'&&!sheets.length),'staff, tocco sul prodotto: Catalogo già filtrato');
await entra('st2');r=await cerca('orata');ok(r.includes('m3')&&r.includes('e4')&&!r.includes('m4'),'staff di sala: vede sala, non cucina');await chiudi();
await p.evaluate(()=>funzSet('agenda',0));await att();r=await cerca('orata');ok(!r.some(x=>/^e/.test(x))&&!/Agenda/.test(await testo()),'agenda spenta: nessun evento');await chiudi();
const ms=await p.evaluate(async()=>{const P=D().prodotti,l={};for(let i=0;i<2000;i++)P['k'+i]={id:'k'+i,nome:'Prodotto prova '+i,fornitoreId:'fa'};const t=performance.now();S.ru={q:'prova 19',tutti:'',idx:ruIdx()};const a=performance.now();ruRis();const z=performance.now();for(let i=0;i<2000;i++)delete P['k'+i];S.ru=null;return[a-t,z-a]});ok(ms[0]<400&&ms[1]<60,'2.000 prodotti: apertura '+ms[0].toFixed(0)+' ms, ogni lettera '+ms[1].toFixed(0)+' ms');
await p.evaluate(()=>funzSet('agenda',1));await att();
// staff nel Catalogo: un campo solo, poi «Cerca … in tutta l'app» con la parola già scritta
await entra('st1');ok(await p.evaluate(()=>S.tab==='catalogo'&&!document.querySelector('main>.ru-bar')&&document.querySelectorAll('main input[type=search]').length===1),'staff nel Catalogo: un campo solo, niente doppione');
await p.fill('#q','orata');await att();if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/ricerca-catalogo.png'});await p.click('#results .ru-bar');await att(450);ok(await p.inputValue('#ru-q')==='orata'&&(await p.$$('#ru-ris .ru-r')).length>3,'dal Catalogo: si apre con la parola già cercata');await chiudi();
await p.fill('#q','');await att();ok(!await p.$('#results .ru-bar'),'Catalogo senza parola: nessun tasto in più');
await p.evaluate(()=>{S.me=null;render()});await att();ok(!await p.$('.ru-bar'),'fuori dal profilo: niente ricerca');
// tasto indietro: chiude la scheda aperta sopra e torna ai risultati, poi chiude la ricerca
await entra('gm1');await cerca('orata');await p.click('#ru-ris [data-v="orata"]');await att(450);await p.goBack();await att(450);ok(await p.evaluate(()=>sheets.length===1&&document.querySelector('#ru-q')&&document.querySelectorAll('#ru-ris .ru-r').length>3),'indietro dalla scheda del prodotto: si torna ai risultati');await p.goBack();await att(450);ok(await p.evaluate(()=>!sheets.length&&!!document.querySelector('main>.ru-bar')),'indietro ancora: ricerca chiusa, app aperta');
// sviluppatore con «Vedi come»: prezzi ed eventi come la persona vista, chat private di altri mai
const dev=await p.evaluate(()=>Object.values(D().staff).find(u=>u.ruolo==='dev').id);await entra(dev);const come=async v=>{await p.evaluate(v=>{while(sheets.length)closeSheet(true);S.viewAs=v;render()},v);await att()};
r=await cerca('orata');ok(!r.includes('m2')&&!r.includes('e2')&&/14,50/.test(await testo()),'sviluppatore: prezzi sì, chat privata ed evento «Solo io» di altri no');
await come('staff');r=await cerca('orata');ok(r.includes('orata')&&!r.includes('m2')&&!r.includes('e2')&&!r.includes('e4')&&!/14,50/.test(await testo()),'«Vedi come» staff: niente prezzi, niente evento della sala ('+r+')');await come('');
r=await(async()=>{await entra('gm1');await cerca('collega');return testo()})();ok(/non attivo/.test(r),'gestore: chi è disattivato si riconosce');await chiudi();
// riga in alto con tutte le funzioni accese: nessun tasto fuori, per nessun ruolo (prima l'F&B Manager a 390 px perdeva il profilo)
await p.evaluate(async()=>{await put('staff','fb1',{id:'fb1',nome:'Mauro',cognome:'Prova',username:'fb1',ruolo:'staff',reparto:'fb',stato:'attivo',pass:'x',creato:1});await funzSet('hotel',1)});
for(const id of ['gm1','fb1','st1'])for(const w of [320,360,390,412,430,461]){await p.setViewportSize({width:w,height:760});await entra(id);if(id!=='gm1')await p.evaluate(()=>A.tab({v:'arrivi'}));await att(200);
  const o=await p.evaluate(()=>{const l=[...document.querySelectorAll('header.top button')].map(x=>x.getBoundingClientRect()),b=document.querySelector('main>.ru-bar'),c=b?b.getBoundingClientRect():{};return{fuori:l.filter(x=>x.right>innerWidth+.5||x.left<0).length,sopra:l.filter((x,i)=>i&&x.left<l[i-1].right-.5).length,scorre:document.documentElement.scrollWidth-innerWidth,barra:c.left>=0&&c.right<=innerWidth&&c.height>=48,n:l.length}});
  ok(!o.fuori&&!o.sopra&&o.scorre<=0&&o.barra,id+' a '+w+' px, '+o.n+' tasti in alto e barra: tutto dentro'+(o.fuori||o.sopra||o.scorre>0||!o.barra?' '+JSON.stringify(o):''));
  if(process.env.FOTO&&w===390)await p.screenshot({path:process.env.FOTO+'/scheda-'+id+'.png'})}
ok(!er.length,'nessun errore: '+er.join(' | '));await b.close();
