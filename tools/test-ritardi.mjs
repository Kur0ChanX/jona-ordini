// v129 (C7 O): consegne in ritardo. Orologio finto; percorsi veri: Impostazioni → Funzioni, Arrivi, Controllo merce, Agenda.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[];
const X=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',timezoneId:'Europe/Rome',deviceScaleFactor:process.env.FOTO?2:1});
await X.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
const p=await X.newPage();p.on('pageerror',e=>er.push(e.message));const ora=t=>p.clock.setFixedTime(new Date(t+':00+02:00'));
await ora('2027-06-16T10:00');await p.goto('http://localhost:8765/index.html');await p.click('[data-a="formset"][data-v="dev"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await p.fill(`input[data-k="${k}"]`,v);
await p.click('[data-a="setupGo"]');await p.waitForSelector('.testbar');
await p.evaluate(async()=>{await put('staff','gm1',{id:'gm1',nome:'Chef',cognome:'Prova',username:'chef',ruolo:'gm',reparto:'cucina',mansione:'Chef',stato:'attivo',pass:'x',creato:1});
  await put('staff','st1',{id:'st1',nome:'Luca',cognome:'Prova',username:'luca',ruolo:'staff',reparto:'cucina',stato:'attivo',pass:'x',creato:1});
  for(const[id,n]of[['fa','Pescheria Blu'],['fb','Orto Verde'],['fc','Caseificio Alba'],['fd','Forno Nuovo'],['fe','Cantina Vecchia']])await put('fornitori',id,{nome:n,categoria:'Altro',telefono:id==='fa'?'0789000000':''});
  const O=(id,f,consegna,fascia,x)=>put('ordini',id,Object.assign({fornitoreId:f,stato:'inviato',consegna,fascia,creato:now(),inviato:now()-864e5,inviatoDa:'gm1',richieste:[],items:[{key:'a',nome:'Prodotto '+id,unita:'kg',prezzo:2,qta:1,da:[]}]},x));
  await O('o1','fa','2027-06-16','mattina');await O('o2','fb','2027-06-16','pomeriggio');await O('o3','fc','2027-06-15','mattina');await O('o4','fd','','');await O('o5','fe','2027-06-01','mattina')});
await p.evaluate(()=>login('gm1'));await p.waitForTimeout(300);
const arrivi=async()=>{await p.evaluate(()=>{while(sheets.length)closeSheet(true);S.tab='arrivi';render()});await p.waitForTimeout(150);return p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('[data-a="rcvOpen"]')].map(e=>[e.dataset.o,(e.querySelector('.st.ko')||{innerText:''}).innerText])))};
const tick=()=>p.evaluate(()=>deadlineTick()),avvisi=()=>p.evaluate(()=>Object.values(D().notifiche).filter(n=>n.tipo==='ritardo').map(n=>n.rif).sort().join());
// spenta di partenza
await tick();let a=await arrivi();ok(!Object.values(a).some(Boolean)&&await avvisi()==='','spenta di partenza: nessun segno e nessun avviso');
// si accende dalle Impostazioni
await p.evaluate(()=>S.db&&document.querySelector('[data-a="settings"]')?.click());if(!await p.$('[data-a="funzSet"][data-k="ritardi"]')){await p.evaluate(()=>{const x=document.createElement('button');x.dataset.a='settings';document.querySelector('#app').append(x);x.click();x.remove()});await p.waitForTimeout(400)}
await p.evaluate(()=>document.querySelector('[data-a="funzSet"][data-k="ritardi"][data-v="1"]').click());await p.waitForTimeout(300);ok(await p.evaluate(()=>funzOn('ritardi')),'Impostazioni → Funzioni: si accende');
// ore 10: solo quella di ieri; quella di 15 giorni fa ha il segno ma non l'avviso
a=await arrivi();ok(a.o1===''&&a.o2===''&&a.o4==='','ore 10: quelle di oggi e quella senza giorno non sono in ritardo');ok(a.o3==='in ritardo da ieri'&&a.o5==='in ritardo da 15 giorni','ieri e 15 giorni fa: segno rosso ('+a.o3+' · '+a.o5+')');
await tick();ok(await avvisi()==='o3','un avviso per quella di ieri, niente avvisi per le vecchie ('+await avvisi()+')');
const st=await p.evaluate(()=>{const r=document.querySelector('[data-o="o5"] .row-i').getBoundingClientRect(),q=document.querySelector('[data-o="o1"] .row-i').getBoundingClientRect();return[r.width,q.width]});ok(Math.abs(st[0]-st[1])<2,'il segno non stringe il testo della riga ('+st.map(Math.round).join(' e ')+' px)');
if(process.env.FOTO){await p.evaluate(()=>{$('#toasts').innerHTML=''});await p.screenshot({path:process.env.FOTO+'/arrivi.png'})}
// ore 13: mattina in ritardo, pomeriggio no; ore 19 anche il pomeriggio
await ora('2027-06-16T12:59');a=await arrivi();ok(a.o1==='','ore 12:59: la consegna del mattino non è ancora in ritardo');
await ora('2027-06-16T13:00');a=await arrivi();ok(a.o1==='in ritardo'&&a.o2==='','ore 13: in ritardo quella del mattino, non quella del pomeriggio');
await p.evaluate(()=>{$('#toasts').innerHTML=''});await Promise.all([tick(),tick()]);await tick();const ts=await p.evaluate(()=>[...$('#toasts').children].map(e=>e.innerText.trim()).join(' | '));ok(ts==='Consegna in ritardo: Pescheria Blu','e a schermo esce una volta sola ('+ts+')');ok(await avvisi()==='o1,o3','un avviso solo per ordine, anche se il controllo parte più volte insieme');
const n=await p.evaluate(()=>D().notifiche['rit_o1_2027-06-16']);ok(n&&n.a==='gestori'&&/Pescheria Blu/.test(n.titolo)&&/mattina/.test(n.testo)&&/Non risulta/.test(n.testo),'avviso ai gestori: '+(n?n.titolo+' · '+n.testo:'manca'));
await p.evaluate(()=>del('notifiche','rit_o1_2027-06-16'));await p.waitForTimeout(100);await tick();ok(await avvisi()==='o3','notifica pulita: l\'avviso non torna');
await ora('2027-06-16T19:00');a=await arrivi();ok(a.o2==='in ritardo','ore 19: in ritardo anche quella del pomeriggio');
// giorno spostato dal controllo merce
await p.click('[data-a="rcvOpen"][data-o="o1"]');await p.waitForSelector('#rit-g');ok(await p.evaluate(()=>usoInfo('ritardi').n===1),'conta d\'uso: aprire una consegna in ritardo si conta');const box=await p.innerText('.sheet .banner');ok(/In ritardo/.test(box)&&/Chiama Pescheria Blu/.test(box),'Controllo merce: riquadro col ritardo e «Chiama»');
if(process.env.FOTO){await p.evaluate(()=>{$('#toasts').innerHTML=''});await p.screenshot({path:process.env.FOTO+'/controllo.png'})}
await p.fill('#rit-g','2027-06-17');await p.dispatchEvent('#rit-g','change');await p.waitForFunction(()=>D().ordini.o1.consegna==='2027-06-17');a=await arrivi();ok(a.o1==='','spostata a domani: non è più in ritardo');
await ora('2027-06-17T13:05');await tick();ok((await avvisi()).split(',').includes('o1'),'il giorno nuovo passa: riparte un avviso');
// arrivata
await p.evaluate(async()=>{await confirmReceipt('o2',true)}).catch(()=>{});await p.waitForTimeout(300);if(!await p.evaluate(()=>!!D().ordini.o2.ricevuto))await p.evaluate(()=>upd('ordini','o2',{ricevuto:now(),ricevutoNome:'Luca Prova'}));a=await arrivi();ok(!('o2' in a),'controllata: esce dalle attese');
// agenda
await p.evaluate(()=>upd('config','app',{'funz.agenda':true}));await p.waitForTimeout(150);
const ag=async(g,v)=>p.evaluate(([g,v])=>{S.ag=Object.assign(S.ag||{},{v,g,sel:g,q:'',nt:''});const d=document.createElement('div');d.innerHTML=agSheet();return d.innerText.replace(/\s+/g,' ')},[g,v]);
ok(/Consegna: Pescheria Blu.*in ritardo/.test(await ag('2027-06-17','oggi')),'agenda, giorno: la consegna attesa si vede');ok(/Consegna: Orto Verde.*arrivata/.test(await ag('2027-06-16','sett')),'agenda, settimana: quella arrivata è segnata');ok(!/Consegna:/.test(await ag('2027-06-20','oggi')),'giorno senza consegne: niente riga');
// avviso ad app chiusa: piano per il server, solo gestori
const pl=await p.evaluate(async()=>{await upd('ordini','o4',{consegna:'2027-06-18',fascia:'mattina'});await new Promise(r=>setTimeout(r,200));PUSH.subs={a:{u:'gm1',sub:{endpoint:'g'}},b:{u:'st1',sub:{endpoint:'s'}}};return JSON.parse(agPlan()).ev.filter(e=>e.k.startsWith('rit|'))});
const di=pl.map(e=>e.k.split('|')[1]+' '+new Date(e.at).toISOString().slice(0,16)).join();
// alle 13:05 c'è ancora quella scaduta alle 13 (il server guarda gli ultimi 20 minuti); quelle vecchie no
ok(di==='o1 2027-06-17T11:00,o4 2027-06-18T11:00'&&pl.every(e=>e.subs.length===1&&e.subs[0].endpoint==='g'),'app chiusa: il server avvisa domani alle 13, solo chi gestisce ('+di+')');
ok(await p.evaluate(()=>ritMsg({fornitoreId:'fa',consegna:'2027-09-29',fascia:'pomeriggio'})[1].length<=80),'il testo più lungo sta nel limite del server (80 lettere)');
// lo staff vede il segno ma non sposta il giorno
await p.evaluate(()=>{PUSH.subs={};login('st1')});await p.waitForTimeout(200);a=await arrivi();ok(a.o1==='in ritardo','lo staff vede il segno in Arrivi');await p.click('[data-a="rcvOpen"][data-o="o1"]');await p.waitForTimeout(300);ok(!await p.$('#rit-g'),'lo staff non può spostare la consegna');
// ore scelte dal ristorante e fascia salvata all'invio
ok(await p.evaluate(async()=>{await upd('config','app',{rit:{m:'11:00',p:'20:00'}});await new Promise(r=>setTimeout(r,200));return new Date(ritAt({consegna:'2027-06-18',fascia:'mattina'})).getHours()===11&&new Date(ritAt({consegna:'2027-06-18',fascia:''})).getHours()===20}),'ore diverse da config/app.rit');
await p.evaluate(async()=>{while(sheets.length)closeSheet(true);login('gm1');await put('ordini','ap',{fornitoreId:'fa',stato:'aperto',creato:now(),richieste:[],items:[{key:'z',nome:'Orata',unita:'kg',qta:3,da:[]}]});await new Promise(r=>setTimeout(r,200));Object.assign(metaOf(D().ordini.ap),{consegna:'2027-06-19',fascia:'pomeriggio'})});
const nome=await p.evaluate(()=>{const f=[...document.scripts].map(s=>s.textContent).join('\n').match(/async function (\w+)\(oid\)\{\s*const o=D\(\)\.ordini\[oid\];if\(!o\)return;const f=forn\(o\.fornitoreId\);\s*animPrefetch/);return f&&f[1]});
await p.evaluate(n=>{(0,eval)(n)('ap')},nome);await p.waitForSelector('#ask-ok');await p.click('#ask-ok');await p.waitForFunction(()=>!D().ordini.ap,null,{timeout:8000}).catch(()=>{});
ok(await p.evaluate(()=>Object.values(D().ordini).some(o=>o.consegna==='2027-06-19'&&o.fascia==='pomeriggio'&&o.stato==='inviato')),'all\'invio la fascia resta nell\'ordine');
ok(!er.length,'nessun errore di pagina'+(er[0]?': '+er[0].slice(0,160):''));await b.close();
