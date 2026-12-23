// v129 (C7 K): riepilogo del lunedì. Orologio finto, percorsi veri (Impostazioni, Notifiche, Storico); il server finto risponde come il Worker (`fatti`).
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[];
const X=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',timezoneId:'Europe/Rome',deviceScaleFactor:process.env.FOTO?2:1});
await X.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
const p=await X.newPage();p.on('pageerror',e=>er.push(e.message));const ora=t=>p.clock.setFixedTime(new Date(t+':00+02:00'));
await ora('2027-06-20T18:00');await p.goto('http://localhost:8765/index.html');await p.click('[data-a="formset"][data-v="dev"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await p.fill(`input[data-k="${k}"]`,v);
await p.click('[data-a="setupGo"]');await p.waitForSelector('.testbar');
const att=()=>p.waitForTimeout(250),tick=async()=>{await p.evaluate(()=>deadlineTick());await att()},avvisi=()=>p.evaluate(()=>Object.values(D().notifiche).filter(n=>n.tipo==='riepilogo').map(n=>n.titolo+' · '+n.testo).join(' | '));
await p.evaluate(async()=>{const U=(id,nome,ruolo)=>put('staff',id,{id,nome,cognome:'Prova',username:id,ruolo,reparto:'cucina',stato:'attivo',pass:'x',creato:1});await U('gm1','Chef','gm');await U('gm2','Vice','gm');await U('st1','Luca','staff');await put('fornitori','fa',{nome:'Pescheria Blu',categoria:'Pesce'})});
await p.evaluate(()=>login('gm1'));await att();
const imp=async()=>{await p.evaluate(()=>{while(sheets.length)closeSheet(true);const x=document.createElement('button');x.dataset.a='settings';document.querySelector('#app').append(x);x.click();x.remove()});await p.waitForTimeout(400)};
await ora('2027-06-21T09:30');await tick();ok(await avvisi()==='','spenta di partenza: nessun avviso');
await ora('2027-06-20T18:00');await imp();ok(!await p.$('#av-rie'),'spenta: niente ora da scegliere');await p.evaluate(()=>document.querySelector('[data-a="funzSet"][data-k="riepilogo"][data-v="1"]').click());await att();
ok(await p.evaluate(()=>funzOn('riepilogo')&&document.querySelector('#av-rie').value==='09:00'),'Impostazioni → Funzioni: si accende, ora di partenza 9:00');
// settimana vuota: niente
await ora('2027-06-21T09:30');await tick();ok(await avvisi()==='','settimana vuota: niente avviso');
await p.evaluate(async()=>{const t=new Date(2027,5,17,11).getTime();await put('ordini','o1',{fornitoreId:'fa',stato:'inviato',creato:t,inviato:t,inviatoDa:'gm1',ricevuto:t+864e5,ricevutoNome:'Luca',differenze:1,richieste:[],items:[{key:'a',nome:'Orata',unita:'kg',prezzo:20,qta:3,da:[]}]})});
await ora('2027-06-21T08:59');await tick();ok(await avvisi()==='','lunedì 8:59: non ancora');
await p.evaluate(()=>login('st1'));await att();await ora('2027-06-21T09:00');await tick();ok(await avvisi()==='','lo staff non lo fa partire');
await p.evaluate(()=>login('gm1'));await att();await p.evaluate(()=>Promise.all([deadlineTick(),deadlineTick()]));await tick();
ok(await avvisi()==='Riepilogo della settimana · Dal 14 al 20 giugno. Lo trovi in Storico.','lunedì 9:00: un avviso solo ('+await avvisi()+')');
ok(await p.evaluate(()=>!/€|\d,\d\d/.test(D().notifiche['rie_2027-06-21'].testo)&&D().notifiche['rie_2027-06-21'].a==='gestori'),'solo a chi gestisce, senza cifre di spesa');
// dalla notifica al riepilogo giusto
const apri=async()=>{await p.evaluate(()=>{while(sheets.length)closeSheet(true);$('#toasts').innerHTML='';notifSheet()});await p.waitForTimeout(400)};
await apri();if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/rie-notifica.png'});await p.click('[data-a="rieOpen"]');await p.waitForTimeout(400);
const wk=await p.innerText('.panel.wk');ok(await p.evaluate(()=>S.tab==='storico'&&!sheets.length&&document.querySelector('.panel.wk [data-v="1"]').getAttribute('aria-pressed')==='true')&&/14 giu/.test(wk)&&/60,00/.test(wk)&&/1 su 1/.test(wk),'«Apri il riepilogo»: Storico sulla settimana scorsa, coi numeri giusti');
if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/rie-storico.png'});
ok(await p.evaluate(()=>usoInfo('riepilogo').n===1),'conta d\'uso: aprirlo si conta');
await p.evaluate(()=>del('notifiche','rie_2027-06-21'));await att();await tick();ok(await avvisi()==='','notifica pulita: non torna');
await p.reload();await p.waitForTimeout(900);await tick();ok(await avvisi()==='','app riaperta: non torna');
// settimana dopo, chi apre tardi
await p.evaluate(async()=>{const t=new Date(2027,5,23,11).getTime();await put('ordini','o2',{fornitoreId:'fa',stato:'inviato',creato:t,inviato:t,richieste:[],items:[]})});
await ora('2027-07-01T10:00');await tick();ok(await avvisi()==='','aperta il giovedì: troppo tardi, niente avviso');await ora('2027-06-30T10:00');await tick();ok(/Dal 21 al 27 giugno/.test(await avvisi()),'aperta il mercoledì: arriva ancora');
ok(await p.evaluate(()=>rieMsg('2027-07-05')[1])==='Dal 28 giugno al 4 luglio. Lo trovi in Storico.','settimana a cavallo di due mesi');
await ora('2027-07-06T10:00');await apri();ok(!await p.$('[data-a="rieOpen"]'),'avviso vecchio: niente tasto verso la settimana sbagliata');
// ora scelta dalle Impostazioni
await imp();await p.fill('#av-rie','10:30');await p.dispatchEvent('#av-rie','change');await att();ok(await p.evaluate(()=>cfg().rie==='10:30'&&new Date(rieAt('2027-07-05')).getHours()===10),'ora cambiata dalle Impostazioni');
await p.evaluate(()=>upd('config','app',{rie:''}));await att();
// piano per il server
await p.evaluate(async()=>{const t=new Date(2027,6,7,11).getTime();await put('ordini','o3',{fornitoreId:'fa',stato:'inviato',creato:t,inviato:t,richieste:[],items:[]});PUSH.subs={a:{u:'gm1',sub:{endpoint:'g1'}},b:{u:'st1',sub:{endpoint:'s'}},c:{u:'gm2',sub:{endpoint:'g2'}}}});await att();
const piano=()=>p.evaluate(()=>JSON.parse(agPlan()).ev);await ora('2027-07-09T12:00');ok((await piano()).length===0,'venerdì: troppo presto per il server');await ora('2027-07-11T12:00');const pl=await piano();
ok(pl.length===1&&pl[0].k.startsWith('rie|2027-07-12|')&&new Date(pl[0].at).toISOString()==='2027-07-12T07:00:00.000Z'&&pl[0].subs.map(s=>s.endpoint).join()==='g1,g2'&&/Dal 5 all?'?/.test(pl[0].x)&&pl[0].x.length<=80,'domenica: il server lo manda lunedì alle 9, solo a chi gestisce ('+(pl[0]?pl[0].x:'manca')+')');
// niente doppioni fra server e telefono: server finto che risponde come il Worker
await p.evaluate(()=>{window.__f=[];window.__push=[];window.__fatti=[];window.__su=true;S.db.kind='firebase';const st=S.db.status;S.db.status=()=>Object.assign({},st?st():{},{ready:true});
  window.pushWatch=()=>{};window.algTok=async()=>'x';window.pushPost=async(l,t)=>{__push.push(t)};PUSH.ld=true;
  const f0=window.fetch;window.fetch=async(u,o)=>{if(!/\/agenda$/.test(String(u)))return f0(u,o);if(!__su)throw new Error('giù');__f.push(JSON.parse(o.body).ev.map(e=>e.k));return new Response(JSON.stringify({ok:true,avvisi:1,fatti:__fatti}),{status:200})}});ok(await p.evaluate(()=>pushFb()),'server finto agganciato');
const prova=async(quando,fatti,su)=>{await ora(quando);await p.evaluate(async([fatti,su])=>{__push.length=0;__fatti=fatti;__su=su;agSrv.retry=0;agSrv.ft=0;rieTick.v='';await del('notifiche','rie_2027-07-12').catch(()=>{});await upd('config','app',{rieU:''})},[fatti,su]);await att();await tick();return p.evaluate(()=>__push.join())};
const K='rie|2027-07-12|'+Date.parse('2027-07-12T07:00:00Z');
ok(await prova('2027-07-12T14:00',[K],true)==='','il server l\'ha già mandato: il telefono non lo ripete');
ok(await prova('2027-07-12T14:00',[],true)==='Riepilogo della settimana','il server non l\'ha mandato: lo manda il telefono, una volta');
ok(await prova('2027-07-12T09:05',[],true)==='','ore 9:05: lo sta per mandare il server, il telefono aspetta');
ok(await p.evaluate(()=>__f.length>0),'il telefono ha chiesto al server prima di avvisare');
ok(await prova('2027-07-12T14:00',[],false)==='Riepilogo della settimana','server fermo: lo manda il telefono');
ok(!er.length,'nessun errore di pagina'+(er[0]?': '+er[0].slice(0,160):''));await b.close();
