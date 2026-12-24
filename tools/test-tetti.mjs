// C7 J: tetto di spesa per reparto. Orologio finto, percorsi veri (Impostazioni, Invii, Consumi e costi, Notifiche). Solo avvisi, mai un blocco.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[];
const X=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',timezoneId:'Europe/Rome',deviceScaleFactor:process.env.FOTO?2:1});
await X.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
const p=await X.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));
const ora=t=>p.clock.setFixedTime(new Date(t+':00+02:00')),att=(t=300)=>p.waitForTimeout(t),N=t=>t.replace(/\u00a0/g,' ');
await ora('2027-06-10T10:00');await p.goto('http://localhost:8765/index.html');await p.click('[data-a="formset"][data-v="dev"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await p.fill(`input[data-k="${k}"]`,v);
await p.click('[data-a="setupGo"]');await p.waitForSelector('.testbar');
await p.evaluate(async()=>{
  const U=(id,ruolo,reparto)=>put('staff',id,{id,nome:id,cognome:'Prova',username:id,ruolo,reparto,stato:'attivo',pass:'x',creato:1});
  await U('gm1','gm','cucina');await U('gm2','gm','cucina');await U('st1','staff','cucina');await U('fb1','staff','fb');
  await put('fornitori','fa',{nome:'Pescheria Blu',categoria:'Pesce'});
  window.ORD=(id,g,righe)=>put('ordini',id,{fornitoreId:'fa',fornitoreNome:'Pescheria Blu',stato:'inviato',creato:Date.parse(g),inviato:Date.parse(g),
    items:righe.map(([nome,prezzo,qta,da],i)=>({key:id+i,pid:'',nome,prezzo,qta,unita:'kg',da:da.map(([r,q])=>({n:'Luca Bianchi',r,q}))}))})});
const chiudi=()=>p.evaluate(()=>{while(sheets.length)closeSheet(true)});
const entra=async id=>{await chiudi();await p.evaluate(i=>login(i),id);await att(500)};
const tick=async()=>{await p.evaluate(()=>deadlineTick());await att()};
const avvisi=()=>p.evaluate(()=>Object.values(D().notifiche).filter(n=>n.tipo==='tetto').map(n=>n.titolo).sort().join(' | '));
const imp=async()=>{await chiudi();await p.click('[data-a="meMenu"]');await att(350);await p.click('#sheets [data-a="settings"]');await att(450)};
const consumi=async()=>{await chiudi();await p.evaluate(()=>A.tab({v:'storico'}));await att();await p.click('[data-a="rpOpen"]');await att(450);const t=await p.$('.sheet.rp .tet');return t?N(await t.innerText()):''};
const invii=async()=>{await chiudi();await p.evaluate(()=>A.tab({v:'invii'}));await att();return N(await p.$$eval('.tet-i',l=>l.map(x=>x.innerText).join(' | ')))};
const val=k=>p.evaluate(k=>(cfg().tetti||{})[k],k),scrivi=async(k,v)=>{await imp();await p.fill('#tet-'+k,v);await p.press('#tet-'+k,'Tab');await att()};
const foto=async n=>{if(process.env.FOTO){await att(5600);await p.screenshot({path:process.env.FOTO+'/tetti-'+n+'.png'})}};

await entra('gm1');await p.evaluate(()=>ORD('o1','2027-06-02T10:00:00+02:00',[['Orata',10,300,[['cucina',2],['sala',1]]]]));await att();
// Mario 24/12/2026: «se però decidono di non mettere un tetto, comunque il grafico dei consumi te li fa vedere lo stesso»
const grafico=()=>p.evaluate(()=>{const s=document.querySelector('.sheet.rp');return{tot:/Spesa totale/.test(s.innerText)&&/3\.?000,00\s€/.test(s.querySelector('.rp-kt.big b').innerText),val:s.querySelector('.rp-kt.big b').innerText,g:!!s.querySelector('.rp-res svg')&&s.querySelector('.rp-res svg').getBoundingClientRect().height>40,righe:s.querySelectorAll('.rp-t tbody tr').length}}),vede=g=>g.tot&&g.g&&g.righe===1;
ok(await consumi()===''&&await invii()==='','spenta di partenza: niente in Consumi e in Invii');
await consumi();let gr=await grafico();ok(vede(gr),'tetto spento: grafico, spesa e prodotti si vedono lo stesso '+JSON.stringify(gr));
await imp();ok(!await p.$('#tet-cucina'),'spenta: niente caselle');
const avviso=async v=>{await p.evaluate(()=>{$('#toasts').innerHTML=''});await p.click(`[data-a="funzSet"][data-k="tetti"][data-v="${v}"]`);await p.waitForFunction(()=>$('#toasts').lastElementChild,null,{timeout:5000}).catch(()=>{});return p.evaluate(()=>$('#toasts').lastElementChild?.textContent||'')};
const avv=[await avviso(1),await avviso(0),await avviso(1)];await att();ok(avv[0]==='Accesa: Tetto di spesa'&&avv[1]==='Spenta: Tetto di spesa','avviso «Accesa: …» e «Spenta: …», mai «Tetto di spesa accesa» '+JSON.stringify(avv));
ok((await p.$$('.tet-s input')).length===5,'accesa: una casella per ogni reparto');
await consumi();ok(/Nessun tetto scritto: i consumi si vedono lo stesso/.test(await p.innerText('.sheet.rp')),'accesa senza importi: dice dove scriverli');gr=await grafico();ok(vede(gr),'accesa senza importi: grafico, spesa e prodotti si vedono lo stesso '+JSON.stringify(gr));
await scrivi('cucina','5.000');ok(await val('cucina')===5000,'«5.000» = cinquemila, non cinque');
await scrivi('cucina','abc');ok(await val('cucina')===5000,'scritta sbagliata: resta il tetto di prima');
await scrivi('cucina','2.500,00 €');ok(await val('cucina')===2500,'«2.500,00 €» = 2500');
await scrivi('sala','2000');ok(await val('sala')===2000&&await val('cucina')===2500,'i reparti non si cancellano tra loro');
if(process.env.FOTO){await imp();await p.$eval('#tet-cucina',x=>x.scrollIntoView({block:'center'}));await foto('impostazioni')}

let t=await consumi();
ok(/Tetto di giugno/.test(t)&&/Cucina\s*2\.000 €\s*di 2\.500 €/.test(t)&&/Sala\s*1\.000 €\s*di 2\.000 €/.test(t),'reparti divisi come le quantità chieste (2 su 3 e 1 su 3)');
ok(/80% · restano 500 €/.test(t)&&/50% · restano 1\.000 €/.test(t),'percentuale e quanto resta');
ok(!/Di questo passo/.test(t),'un ordine solo: nessuna stima (spaventerebbe per niente)');
await tick();ok(await avvisi()==='Cucina: 80% del tetto di giugno','80%: un avviso solo, per la Cucina');
ok(!/€/.test(await p.evaluate(()=>Object.values(D().notifiche).filter(n=>n.tipo==='tetto').map(n=>n.titolo+n.testo).join())),'nell\'avviso niente euro (si legge sul telefono bloccato)');
await tick();await entra('gm2');await tick();ok((await avvisi()).split(' | ').length===1,'secondo gestore e secondo giro: nessun doppione');

await p.evaluate(()=>put('ordini','aperto_fa',{fornitoreId:'fa',fornitoreNome:'Pescheria Blu',stato:'aperto',creato:now(),richieste:[],items:[{key:'a',pid:'',nome:'Branzino',prezzo:20,qta:30,unita:'kg',da:[{n:'Luca Bianchi',r:'cucina',q:30}]},{key:'b',pid:'',nome:'Limoni',prezzo:2,qta:10,unita:'kg',da:[{n:'Luca Bianchi',r:'sala',q:10}]}]}));
t=await invii();ok(/Cucina: con gli ordini pronti arriva a 2\.600 €, oltre il tetto di 2\.500 €/.test(t)&&!/Sala/.test(t),'Invii: avvisa prima di mandare, solo il reparto che passa la soglia');
ok(await p.$('[data-a="osent"]')&&!await p.$('[data-a="osent"][disabled]'),'l\'ordine si può mandare lo stesso: nessun blocco');await foto('invii');
await p.click('[data-a="osent"]');await att(400);await p.click('#ask-ok');await att(600);
await p.evaluate(()=>ORD('o3','2027-06-10T09:00:00+02:00',[['Prezzemolo',null,5,[['cucina',5]]],['Ghiaccio',3,20,[]]]));await att();
await p.evaluate(()=>ORD('o4','2027-06-05T09:00:00+02:00',[['Limoni',2,5,[['sala',5]]]]));await att();
await tick();ok(/Cucina: tetto di giugno raggiunto/.test(await avvisi()),'mandato l\'ordine, 100%: secondo avviso');
t=await consumi();ok(/104% · superato di 100 €/.test(t),'tetto superato: dice di quanto');ok(/Sala[^]*Di questo passo circa 3\.\d{3} € a fine mese \(stima\)/.test(t),'3 ordini e più di 7 giorni: stima a fine mese');
ok(/1 riga senza prezzo non è contata: la spesa vera è più alta/.test(t),'righe senza prezzo dichiarate');ok(/60 € di ordini senza reparto/.test(t),'ordini senza reparto dichiarati');await foto('consumi');

const n0=(await avvisi()).split(' | ').length;
await p.evaluate(()=>{const o=Object.values(D().ordini).find(o=>o.items.some(l=>l.nome==='Branzino'));return upd('ordini',o.id,{ricevuto:now(),ricezione:{righe:[{nome:'Branzino',arr:10},{nome:'Limoni',arr:10}]}})});
t=await consumi();ok(/Cucina\s*2\.200 €/.test(t),'consegna controllata: conta quello che è arrivato');
await tick();ok((await avvisi()).split(' | ').length===n0,'sceso dal 100% all\'88%: niente avviso in più');
await scrivi('cucina','2.600');await tick();ok(/Cucina: 84% del tetto/.test(await avvisi()),'tetto cambiato: l\'avviso può tornare');
await imp();await p.selectOption('#tet-av','50');await att();await tick();ok(/Sala: 51% del tetto/.test(await avvisi()),'soglia portata al 50%: avvisa anche la Sala');
await chiudi();await p.evaluate(()=>notifSheet());await att(400);ok((await p.$$('#sheets [data-a="rpOpen"]')).length>0,'dalla notifica si apre Consumi e costi');

await ora('2027-07-01T09:00');t=await consumi();ok(/Tetto di luglio/.test(t)&&/Cucina\s*0 €/.test(t),'mese nuovo: riparte da zero');
const pr=await avvisi();await tick();ok(await avvisi()===pr,'mese nuovo senza ordini: nessun avviso');
await scrivi('cucina','');await ora('2027-06-30T09:00');await consumi();ok(/Spesa totale/.test(await p.innerText('.sheet.rp'))&&await p.$('.sheet.rp .rp-res svg'),'tetto solo per la Sala: il grafico mostra tutti i consumi');await ora('2027-07-01T09:00');t=await consumi();ok(await val('cucina')===0&&/Sala/.test(t)&&!/Cucina/.test(t),'casella vuota = nessun tetto');
for(const id of ['st1','fb1']){await entra(id);const h=await p.evaluate(()=>({t:document.querySelectorAll('.tet,.tet-i').length,n:myNotifs(meU()).filter(n=>n.tipo==='tetto').length}));ok(!h.t&&!h.n,id+': niente tetti e niente avvisi')}

await ora('2027-06-10T10:00');await entra('gm1');await scrivi('cucina','99.999');await scrivi('resp','1234567');
for(const w of [320,390]){await p.setViewportSize({width:w,height:760});await consumi();const f=()=>p.evaluate(()=>{const s=[...document.querySelectorAll('#sheets .sheet')].pop();return s.scrollWidth-s.clientWidth});const c=await f();await imp();const i=await f();ok(c<=0&&i<=0,w+' px: barre e caselle dentro il foglio ('+c+', '+i+')')}
// più di 300 ordini nel mese: finché mancano quelli vecchi, niente cifra a metà
const v=await p.evaluate(()=>{const O=D().ordini,g=Date.parse('2027-06-09T10:00:00+02:00');for(let i=0;i<310;i++)O['x'+i]={id:'x'+i,stato:'inviato',creato:g+i,inviato:g+i,fornitoreId:'fa',items:[{nome:'A',prezzo:1,qta:1,da:[{r:'cucina',q:1}]}]};
  for(const o of Object.values(O))if(o.creato<g)o.creato=g;S.rpOldFrom=null;S.rpOldList=null;const a=tetBox(),t0=performance.now();tetCalc();return{a,ms:performance.now()-t0}});
ok(/Scarico gli ordini/.test(v.a)&&!/€/.test(v.a),'ordini vecchi ancora da scaricare: nessuna cifra a metà');ok(v.ms<60,'310 ordini: conto in '+v.ms.toFixed(0)+' ms');
ok(!er.length,'nessun errore: '+er.join(' | '));await b.close();
