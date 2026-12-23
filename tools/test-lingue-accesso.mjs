// C7 H, secondo pezzo: la lingua prima di entrare (accesso, telefono in attesa, invito) e gli avvisi ad app chiusa (sw.js). Senza Firebase; col database: test-firebase-lingue.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1},er=[],U='http://localhost:8765/index.html';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--enable-features=NetworkService']});
const mk=async(o={})=>{const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',locale:'en-GB',timezoneId:'Europe/Rome',deviceScaleFactor:process.env.FOTO?2:1,...o});
  await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));return p};
const p=await mk(),att=(t=250)=>p.waitForTimeout(t),schermo=()=>p.evaluate(()=>document.querySelector('#app').innerText.replace(/\s+/g,' '));
const foto=async n=>{if(process.env.FOTO){await p.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'||a.effect.getTiming().iterations===Infinity));await p.screenshot({path:process.env.FOTO+'/accesso-'+n+'.png'})}};
await p.goto(U);await p.waitForSelector('[data-a="setupGo"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await p.fill('input[data-k="'+k+'"]',v);
await p.click('[data-a="setupGo"]');await p.waitForFunction(()=>realU());
await p.evaluate(async()=>{for(const[id,n]of[['s1','Ana'],['s2','Luca']])await put('staff',id,{nome:n,cognome:'Prova',username:n.toLowerCase(),ruolo:'staff',reparto:'sala',mansione:'Cameriere',foto:'',stato:'attivo',pass:await sha(id+':prova1234'),creato:Date.now()})});
const esci=async()=>{await p.evaluate(()=>logout());await p.waitForSelector('.login')},entra=async u=>{await p.fill('#li-u',u);await p.fill('#li-p','prova1234');await p.click('[data-a="doLogin"]');await p.waitForSelector('.nav');await att(500)};
// 1 · spenta: la schermata di accesso non cambia e il telefono non segna niente
await esci();ok(/Accedi/.test(await schermo())&&!await p.$('.lg-m')&&await p.evaluate(()=>localStorage.getItem('jona_lg')===null&&!MOD.lingua),'spenta: accesso come prima, niente segnato né scaricato');
// 2 · accesa: proposta, scelta, ritorno
await p.evaluate(()=>upd('config','app',{funz:{lingue:true}}));await att();ok(/Do you want to read the app in English/.test(await schermo())&&/Accedi/.test(await schermo()),'accesa: la propone sopra l\'accesso, che resta in italiano');await foto('domanda');
const g0=await p.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),m=q('.lg-m'),c=q('.wall-card');return{su:m.top-q('.wall-sub').bottom,giu:c.top-m.bottom,sx:m.left-c.left,dx:m.right-c.right}});
ok(g0.su>=12&&g0.giu>=12&&Math.abs(g0.sx)<1&&Math.abs(g0.dx)<1,'proposta staccata e larga come il riquadro: '+JSON.stringify(g0));
await p.click('.lg-m [data-v="en"]');await p.waitForFunction(()=>LG.ob);await att();let t=await schermo();
ok(/Sign in/.test(t)&&/Username/.test(t)&&/Create your profile/.test(t)&&!/Accedi|Nome utente/.test(t)&&!!await p.$('.lg-b.lg-m'),'accesso in inglese, coi due pulsanti per tornare');await foto('inglese');
const g=await p.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),l=c=>{const m=c.match(/[\d.]+/g).map(Number);return m[3]===0?null:(m[0]+m[1]+m[2])/3},c=[...document.querySelectorAll('.lg-m .chip')].map(e=>[e.getAttribute('aria-pressed'),l(getComputedStyle(e).backgroundColor)]);return{su:q('.lg-m').top-q('.wall-sub').bottom,giu:q('.wall-card').top-q('.lg-m').bottom,c}});
ok(g.su>=12&&g.giu>=12&&g.c.every(([s,x])=>s==='true'?x>200:x===null),'pulsanti staccati da scritta e riquadro, la lingua scelta è quella piena: '+JSON.stringify(g));
await p.click('.lg-m [data-v="it"]');await att();ok(/Accedi/.test(await schermo())&&await p.evaluate(()=>!LG.ob),'un tocco e torna in italiano');await p.click('.lg-m [data-v="en"]');await p.waitForFunction(()=>LG.ob);
// 3 · entrando, la scelta passa nel profilo; chi ne ha già una tiene la sua; chi gestisce resta in italiano
await entra('ana');ok(await p.evaluate(()=>realU().lingua)==='en'&&/Catalogue/.test(await schermo()),'chi entra senza lingua: la scelta passa nel suo profilo');
ok(await p.evaluate(()=>idbKv('lingua'))==='en'&&await p.evaluate(()=>!ls('jona_lg').n),'segnata anche per gli avvisi');
await esci();ok(/Sign in/.test(await schermo()),'uscita: l\'accesso resta in inglese');
await p.evaluate(()=>upd('staff','s2',{lingua:'it'}));await entra('luca');ok(await p.evaluate(()=>realU().lingua)==='it'&&/Catalogo/.test(await schermo())&&await p.evaluate(()=>idbKv('lingua'))==null,'chi ha già scelto l\'italiano lo ritrova, avvisi compresi');
await esci();ok(/Accedi/.test(await schermo()),'dopo di lui l\'accesso è in italiano');
await p.click('.lg-m [data-v="en"]');await p.waitForFunction(()=>LG.ob);await entra('capo');ok(/Richieste|Fornitori/.test(await schermo())&&await p.evaluate(()=>!LG.ob&&!realU().lingua),'chi gestisce entra in italiano, il suo profilo non cambia');
// 4 · tutte le schermate prima dell'ingresso, col database finto: nessuna frase dimenticata, niente fuori dallo schermo
await esci();await p.click('.lg-m [data-v="en"]');await p.waitForFunction(()=>LG.ob);
const M=await p.evaluate(async()=>{LG.manca=new Set();const d=document.createElement('div');d.id='app2';document.body.appendChild(d);const vero=S.db,largo=[];
  const r={nuovo:true,sid:'x',nome:'Ana',cognome:'Prova',username:'ana.prova'},s0={ready:false,net:true,wait:'si',req:null,reqOk:false},casi=[];
  const fb=(s,f)=>{const x=Object.assign({},s0,s);S.db=Object.assign({},vero,{kind:'firebase',status:()=>x});try{casi.push(f(x))}finally{S.db=vero}};
  fb({},wallFb);fb({req:r},wallFb);fb({req:r,reqOk:true},wallFb);PHS.t=1;fb({req:Object.assign({},r,{nuovo:false})},wallFb);PHS.t=0;fb({wait:'no'},wallFb);
  fb({wait:'',err:'fb_perm'},wallFb);fb({wait:'',err:'fb_slow'},wallFb);fb({wait:'',net:false},wallFb);fb({wait:'',step:'iscrizione'},wallFb);fb({wait:''},wallFb);fb({wait:'',err:'sv_pw'},wallFb);fb({},screenJoin);fb({ready:true},screenLogin);
  S.joinForce=1;fb({},screenJoin);S.joinForce=0;casi.push(screenLogin(),screenWait(r));
  ls('jona_itk','t');IT.t='t';for(const st of['load','err','no','ok']){IT.st=st;IT.d=r;casi.push(screenInvite())}ls('jona_itk',null);IT.t='';
  for(const h of casi){d.innerHTML=h;await new Promise(r=>setTimeout(r,20));const x=[...d.querySelectorAll('.btn,h1,.lbl')].find(e=>e.scrollWidth-e.clientWidth>1);if(x)largo.push(x.innerText)}
  d.remove();for(const n of[true,false]){S.db=Object.assign({},vero,{status:()=>s0});phoneSheet(n);S.db=vero;await new Promise(r=>setTimeout(r,60));closeSheet(true)}
  const io=/^(Jona Ristorante|By YNOY CORP|by|AP|A|ana\.prova|Ana Prova|Chef|Sous chef|Chef de partie|Chef de rang|Pizzaiolo|Maître|Runner|Hostess|Sommelier|Bartender|Barback|F&B manager)$/;return{n:casi.length,manca:[...LG.manca].filter(x=>!io.test(x)),largo}});
ok(M.n>=20&&!M.manca.length,M.n+' schermate prima dell\'ingresso, nessuna frase dimenticata: '+M.manca.join(' | ').slice(0,1200));ok(!M.largo.length,'testi inglesi dentro i pulsanti '+M.largo);
// 5 · avvisi: frasi vere, e messaggi della chat mai toccati
const A=await p.evaluate(()=>[['Richiesta approvata','2 articoli verranno ordinati'],['Ordinato a Metro','I tuoi articoli sono stati ordinati, consegna giovedì 10 giugno'],['Consegna Metro: manca qualcosa che avevi chiesto','Pane: manca; Sale: arrivati 2 su 5'],['Orari pubblicati: 21 – 27 dicembre','5 giorni di lavoro. Apri «Orari» per vederli.'],['Orari cambiati: 21 – 27 dicembre','Cambia: lunedì, martedì. Apri «Orari» per vederli.'],['Cambio turno: Luca te lo chiede','Lunedì: Riposo ↔ 10:00–16:00. Apri «Orari» per rispondere.'],['Cambio turno approvato','Lunedì: 10:00–16:00 ↔ nessun turno · Martedì: Ferie ↔ 18:00–23:30'],['Tra un\'ora inizi il turno','Lunedì 18:00–23:30'],['Richieste per Metro entro le 11:00','Manda allo chef le richieste per Metro entro le 11:00.'],['Luca','Oggi'],['Luca · Sala','Riposo'],['Riposo','Tra 30 minuti','ag_1']].map(([titolo,testo,tag])=>{const x=lgAvviso({titolo,testo,tag});return x.titolo+' > '+x.testo}));
const V=['Request approved > 2 items will be ordered','Ordered from Metro > Your items have been ordered, delivery Thursday 10 June','Delivery Metro: something you asked for is missing > Pane: missing; Sale: arrived 2 out of 5','Shifts published: 21 – 27 December > 5 working days. Open “Shifts” to see them.','Shifts changed: 21 – 27 December > Changed: Monday, Tuesday. Open “Shifts” to see them.','Shift swap: Luca is asking you > Monday: Day off ↔ 10:00–16:00. Open “Shifts” to answer.','Shift swap approved > Monday: 10:00–16:00 ↔ no shift · Tuesday: Holiday ↔ 18:00–23:30','Your shift starts in an hour > Monday 18:00–23:30','Requests for Metro by 11:00 > Send your requests for Metro to the chef by 11:00.','Luca > Oggi','Luca · Sala > Riposo','Riposo > In 30 minutes'];
const D=V.map((v,i)=>v===A[i]?'':A[i]).filter(Boolean);ok(!D.length,'12 avvisi tradotti giusti, chat e titoli dell\'agenda intatti '+D.join(' || '));
// 6 · l'avviso vero ad app chiusa: service worker acceso, notifica letta dal telefono
const q=await mk({serviceWorkers:'allow'});await q.context().grantPermissions(['notifications'],{origin:'http://localhost:8765'});await q.goto(U);await q.evaluate(()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready));await q.waitForTimeout(1500);
const cdp=await q.context().newCDPSession(q);let reg='';cdp.on('ServiceWorker.workerRegistrationUpdated',e=>{for(const r of e.registrations)if(!r.isDeleted)reg=r.registrationId});await cdp.send('ServiceWorker.enable');await q.waitForTimeout(500);
const avviso=async(d,lingua)=>{await q.evaluate(async l=>{for(const n of await(await navigator.serviceWorker.ready).getNotifications())n.close();await idbKv('lingua',l)},lingua);await cdp.send('ServiceWorker.deliverPushMessage',{origin:'http://localhost:8765',registrationId:reg,data:JSON.stringify(d)});
  for(let i=0;i<30;i++){await q.waitForTimeout(150);const n=await q.evaluate(async()=>(await(await navigator.serviceWorker.ready).getNotifications()).map(n=>n.title+' > '+n.body));if(n.length)return n.join('|')}return'nessuna'};
const R=[await avviso({titolo:'Richiesta approvata',testo:'2 articoli verranno ordinati'},'en'),await avviso({titolo:'Richiesta approvata',testo:'2 articoli verranno ordinati'},null),await avviso({titolo:'Luca',testo:'Oggi'},'en'),await avviso({titolo:'Richiesta approvata',testo:'1 articolo verrà ordinato'},'xx')];
ok(R.join('|')==='Request approved > 2 items will be ordered|Richiesta approvata > 2 articoli verranno ordinati|Luca > Oggi|Richiesta approvata > 1 articolo verrà ordinato','avviso vero ad app chiusa: inglese, italiano, chat, lingua senza file: '+R.join(' | '));
ok(!er.length,'nessun errore: '+er.join(' | '));await b.close();
