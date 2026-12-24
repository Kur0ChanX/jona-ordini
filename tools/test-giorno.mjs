// C7 R: «Il mio giorno». Orologio finto (giovedì 10/6/2027), percorsi veri: carta, foglio, ogni riga porta al suo posto.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { controllaAllineamenti } from './allineamenti.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[];
const X=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',timezoneId:'Europe/Rome',deviceScaleFactor:process.env.FOTO?2:1});
await X.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
const p=await X.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));
const ora=t=>p.clock.setFixedTime(new Date(t+':00+02:00')),att=(t=300)=>p.waitForTimeout(t),N=t=>String(t||'').replace(/\s+/g,' ').trim();
await ora('2027-06-10T09:30');await p.goto('http://localhost:8765/index.html');await p.click('[data-a="formset"][data-v="dev"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await p.fill(`input[data-k="${k}"]`,v);
await p.click('[data-a="setupGo"]');await p.waitForSelector('.testbar');
await p.evaluate(async()=>{
  const U=(id,nome,ruolo,reparto,x)=>put('staff',id,Object.assign({id,nome,cognome:'Prova',username:id,ruolo,reparto,stato:'attivo',pass:'x',creato:1},x));
  await U('gm1','Marta','gm','cucina',{contratto:{libero:true}});await U('fb1','Paolo','staff','fb',{contratto:{libero:true}});
  await U('st1','Luca','staff','cucina');await U('st2','Anna','staff','cucina');await U('st3','Sara','staff','sala');
  await put('fornitori','fa',{nome:'Pescheria Blu',categoria:'Pesce',oraLimite:'11:00'});await put('fornitori','fb',{nome:'Ortofrutta Verde',categoria:'Verdura',giorniOrdine:[3],oraLimite:'12:00'});
  await put('fornitori','fc',{nome:'Cantina Rossa',categoria:'Vini',giorniOrdine:[4]});await put('fornitori','fd',{nome:'Forno Oro',categoria:'Pane'});
  window.ORD=(id,f,x)=>put('ordini',id,Object.assign({fornitoreId:f,fornitoreNome:forn(f).nome,stato:'inviato',creato:now()-864e5,inviato:now()-864e5,items:[{key:id,pid:'',nome:'Orata',prezzo:10,qta:2,unita:'kg',da:[]}]},x));
  window.CFG=(id,v)=>D().config[id]?upd('config',id,v):put('config',id,v)});
const chiudi=()=>p.evaluate(()=>{while(sheets.length)closeSheet(true)});
const entra=async id=>{await chiudi();await p.evaluate(i=>login(i),id);await att(500)};
const tab=async v=>{await chiudi();await p.evaluate(v=>A.tab({v}),v);await att()};
const carta=async()=>N(await p.evaluate(()=>(document.querySelector('.gi-c')||{}).innerText));
const apri=async()=>{await tab('richieste');await p.click('.gi-c');await att(450);return N(await p.innerText('#sheets .sheet'))};
const riga=t=>p.click(`#sheets .gi-r:has-text("${t}")`),conta=s=>p.evaluate(s=>document.querySelectorAll(s).length,s);
const foto=async n=>{if(process.env.FOTO){await att(5600);await p.screenshot({path:process.env.FOTO+'/giorno-'+n+'.png'})}};

await entra('gm1');await p.evaluate(()=>upd('config','app',{funz:{agenda:true,ritardi:true}}));await att();
const lun='2027-06-07';await p.evaluate(l=>put('config','orari_'+l,{tp:{st1:['','','','08:00-15:00','','',''],st2:['','','','18:00-23:00','','',''],st3:['','','','07:00-09:00','','','']},pub:1,resp:{fb1:['','','','09:00-17:00','','','']}}),lun);await tab('richieste');
ok(!await conta('.gi-c')&&await conta('.rs-strip')===1&&await conta('.ag-strip')===1,'spenta di partenza: le strisce di prima, nessuna carta');
await p.click('[data-a="meMenu"]');await att(350);await p.click('#sheets [data-a="settings"]');await att(450);await p.click('[data-a="funzSet"][data-k="giorno"][data-v="1"]');await att();
await tab('richieste');ok(await conta('.gi-c')===1&&!await conta('.rs-strip')&&!await conta('.ag-strip'),'accesa: una carta al posto delle due strisce');
await tab('invii');ok(!await conta('.gi-c')&&await conta('.rs-strip')===1,'nelle altre schede tutto come prima');

// Ortofrutta: oggi si ordina (giovedì). Cantina: domani. La carta conta quello che c'è.
ok(/Il mio giorno 1 ordine da fare$/.test(await(tab('richieste').then(carta))),'fornitore da ordinare oggi: contato ('+await carta()+')');
await p.evaluate(async()=>{const E=(id,t,g,x)=>({[id]:Object.assign({k:'ev',t,g,vis:'tutti',da:'gm1',cr:1,r:''},x)});
  await put('config','agenda_2027-06',{e:Object.assign(E('e1','Matrimonio Bianchi','2027-06-10',{h:'19:30',cop:80}),E('e2','Colazione gruppo','2027-06-11',{h:'08:00'}),E('e3','Segreto','2027-06-10',{vis:'io',da:'fb1'}))});
  await ORD('o1','fa',{stato:'aperto',inviato:0});await ORD('o2','fd',{consegna:'2027-06-10',fascia:'pomeriggio'});await ORD('o3','fa',{consegna:'2027-06-09',fascia:'mattina'});
  await ORD('o4','fd',{consegna:'2027-06-10',fascia:'mattina',ricevuto:now()});await ORD('o5','fd',{consegna:'2027-06-11'});await ORD('o6','fd',{consegna:'2027-05-20'});
  await put('richieste','r1',{utenteId:'st1',utenteNome:'Luca',reparto:'cucina',items:[{pid:'',nome:'Sale',qta:1,urgente:true}],stato:'inviata',creato:now()})});await tab('richieste');
let c=await carta();ok(c==='Il mio giorno 1 consegna in ritardo · 1 richiesta · 2 ordini da fare · 1 consegna · 1 evento','carta: conti giusti ('+c+')');
ok(await conta('.gi-c.ko')===1,'con un ritardo la carta lo segna in rosso');await foto('carta');
let t=await apri();await foto('foglio');
ok(t.indexOf('Consegna in ritardo da ieri')<t.indexOf('richiesta da approvare')&&t.indexOf('richiesta da approvare')<t.indexOf('Ordine pronto')&&t.indexOf('Ordine pronto')<t.indexOf('Oggi si ordina'),'ordine: ritardo, richieste, poi ordini per ora limite');
ok(/Con prodotti urgenti · Luca/.test(t)&&/Ordine pronto da mandare, entro le 11:00/.test(t)&&/Oggi si ordina, entro le 12:00/.test(t),'urgenze e ore limite scritte');
ok(/Forno Oro Pomeriggio · in arrivo/.test(t)&&/Forno Oro Mattina · arrivata/.test(t),'consegne di oggi: in arrivo e arrivate');
ok(/19:30 · Matrimonio Bianchi 80 coperti/.test(t)&&!/Segreto/.test(t),'evento coi coperti; il «Solo io» di un altro non si vede');
ok(/Paolo P\. Responsabile, in servizio fino alle 17:00 Scrivi/.test(t)&&/Cucina: 1 adesso Luca P\. · Dopo: Anna P\. 18:00/.test(t)&&!/Sara/.test(t),'chi c\'è: responsabile, reparto, chi arriva dopo; chi ha finito no');
ok(/Domani.*1 consegna Forno Oro.*08:00 · Colazione gruppo/.test(t),'domani: consegna ed evento');ok(!/€/.test(t),'nessun prezzo');
await p.$eval('#sheets .sheet',x=>x.scrollTo(0,9999));await att(200);ok(await p.evaluate(()=>{const s=document.querySelector('#sheets .sheet');return s.scrollTop>0&&s.querySelector('.sh-h').getBoundingClientRect().top<=s.getBoundingClientRect().top+.5}),'scorrendo il titolo sta in cima: niente testo che spunta sopra');await foto('foglio-fondo');

// ogni riga porta al suo posto
const inTab=()=>p.evaluate(()=>S.tab+'|'+sheets.length);
await riga('richiesta da approvare');await att();ok(await inTab()==='richieste|0','richieste → Richieste');
await apri();await riga('Ordine pronto');await att();ok(await inTab()==='invii|0','ordine pronto → Invii');
await apri();await riga('Oggi si ordina');await att(450);ok(/Ortofrutta Verde/.test(await p.innerText('#sheets')),'oggi si ordina → ordine diretto di quel fornitore');
await apri();await riga('Consegna in ritardo');await att(450);ok(/Pescheria Blu/.test(await p.innerText('#sheets .sheet-wrap:last-child'))&&await p.evaluate(()=>sheets.length)===2,'ritardo → Controllo merce sopra il foglio');
await p.evaluate(()=>closeSheet(true));ok(/Il mio giorno/.test(await p.innerText('#sheets')),'chiuso il controllo si torna al giorno');
await riga('Colazione gruppo');await att(450);ok(await p.evaluate(()=>S.ag&&S.ag.g)==='2027-06-11','evento di domani → agenda sul giorno giusto');
await apri();await riga('Cucina: 1 adesso');await att();ok(await inTab()==='staff|0'&&await p.evaluate(()=>S.staffSub)==='orari','reparto → Staff, Orari');
await apri();await riga('Paolo P.');await att(500);ok(await conta('.cht')===1,'responsabile → chat');await p.evaluate(()=>{const x=document.querySelector('.cht [data-a="chClose"],.cht [aria-label="Indietro"],.cht [aria-label="Chiudi"]');if(x)x.click()});await att(400);
await apri();await p.click('#sheets [data-a="agNtQ"]');await att(500);await p.fill('#ag-nt','Chiamare il pescivendolo');await p.press('#ag-nt','Enter');await att(400);await tab('richieste');
c=await carta();ok(/1 appunto$/.test(c),'«Appunto» raggiungibile e contato ('+c+')');

// le cose cambiano: la carta segue
await p.evaluate(async()=>{await upd('ordini','o1',{stato:'inviato',inviato:now()});await upd('ordini','o3',{ricevuto:now()});await upd('richieste','r1',{stato:'approvata'})});await att();
c=await carta();ok(c==='Il mio giorno 1 ordine da fare · 1 consegna · 1 evento · 1 appunto'&&!await conta('.gi-c.ko'),'mandato, controllato, approvato: spariscono ('+c+')');
await ora('2027-06-10T12:05');await p.evaluate(()=>deadlineTick());await att();c=await carta();ok(!/ordine da fare/.test(c),'passata l\'ora limite: non è più una cosa da fare, anche ad app aperta ('+c+')');
await ora('2027-06-10T19:05');await p.evaluate(()=>deadlineTick());await att();ok(/1 consegna in ritardo · 1 evento/.test(await carta()),'consegna del pomeriggio non arrivata: passa fra i ritardi');
await apri();await ora('2027-06-11T00:01');await p.evaluate(()=>deadlineTick());await att();t=N(await p.innerText('#sheets .sheet'));ok(/Venerdì 11 giugno/.test(t)&&/08:00 · Colazione gruppo/.test(t.split('Domani')[0]),'mezzanotte col foglio aperto: diventa il giorno nuovo');

// interruttori spenti, giorno vuoto, altri ruoli
await ora('2027-06-10T09:30');await p.evaluate(()=>upd('config','app',{funz:{giorno:true}}));t=await apri();ok(!/Agenda di oggi|Appunt|ritardo/.test(t)&&/Consegne di oggi/.test(t),'agenda e ritardi spenti: niente eventi né ritardi, le consegne restano');
await ora('2027-08-04T10:00');await tab('richieste');ok(await carta()==='Il mio giorno Tutto a posto per oggi','giorno vuoto: lo dice');t=await apri();ok(/Niente da fare adesso/.test(t)&&!/Chi c'è|Consegne|Domani/.test(t),'giorno vuoto: nessuna sezione vuota');
await ora('2027-06-10T09:30');await p.evaluate(()=>upd('config','app',{funz:{giorno:true,agenda:true,ritardi:true}}));
for(const id of ['st1','fb1']){await entra(id);ok(!await conta('.gi-c')&&(id!=='st1'||await conta('.rs-strip')===1),id+': niente carta, strisce di prima')}
// «Per te in agenda» aspetta una risposta: resta fuori dalla carta
await entra('gm1');await p.evaluate(()=>upd('config','agenda_2027-06',{'e.e9':{k:'info',t:'Riunione',g:'2027-06-10',h:'15:00',vis:'tutti',da:'fb1',cr:now(),mod:now(),r:''}}));await tab('richieste');
const nv=await p.evaluate(()=>agNuovi(meU()).length);ok(await conta('.gi-c')===1&&await conta('.ag-nuovo')===(nv?1:0),'«Per te in agenda» ('+nv+') resta fuori dalla carta');
for(const id of await p.evaluate(()=>Object.values(D().staff).filter(isDev).map(u=>u.id))){await entra(id);ok(await conta('.gi-c')===1,'sviluppatore: carta in Fornitori');await p.click('.gi-c');await att(400);ok(!/Consegne di oggi|Ordine pronto/.test(await p.innerText('#sheets')),'sviluppatore: niente righe verso schede che non ha')}
await entra('gm1');for(const w of [320,390,1366]){await p.setViewportSize({width:w,height:760});await apri();const f=await p.evaluate(()=>{const s=document.querySelector('#sheets .sheet'),q=document.querySelector('.gi-c');return[s.scrollWidth-s.clientWidth,q.scrollWidth-q.clientWidth,document.documentElement.scrollWidth-innerWidth]});ok(f.every(x=>x<=0),w+' px: niente fuori dallo schermo '+f);
  if(w>320){/* solo i pezzi nuovi: la testata (.sh-h) è quella di tutti i fogli, col suo scarto di 2 px di sempre */const al=[...await controllaAllineamenti(p,{zona:'#sheets .gi-r, #sheets .gi-a'})];await chiudi();await att(350);al.push(...await controllaAllineamenti(p,{zona:'.gi-c'}));ok(!al.length,w+' px: allineamenti a posto '+JSON.stringify(al).slice(0,300))}}
ok(!er.length,'nessun errore: '+er.join(' | '));await b.close();
