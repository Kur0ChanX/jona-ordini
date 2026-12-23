// C7 H, secondo pezzo, con l'emulatore e le regole vere: un telefono nuovo in attesa sa se le lingue sono accese (pubblico/porta), si registra in inglese ed entra in inglese; la «entrata libera» resta chiusa.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),U='http://localhost:8765/index.html',er=[];
const CFG={apiKey:'fake-key',authDomain:'demo-jona.firebaseapp.com',projectId:'demo-jona',appId:'1:1:web:1'},ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',locale:'en-GB'});
  await c.route(u=>u.hostname!=='localhost'&&u.hostname!=='127.0.0.1',r=>r.abort());await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
  await c.addInitScript(cfg=>{localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1'));if(!localStorage.getItem('jona_fb'))localStorage.setItem('jona_fb',JSON.stringify(cfg))},CFG);const p=await c.newPage();p.on('pageerror',e=>er.push(e.message));return p};
const wait=(p,f,a,ms=20000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false),txt=p=>p.evaluate(()=>document.querySelector('#app').innerText.replace(/\s+/g,' '));
for(const u of ['8080/emulator/v1/projects/demo-jona/databases/(default)/documents','9099/emulator/v1/projects/demo-jona/accounts'])await fetch('http://127.0.0.1:'+u,{method:'DELETE'});
const A=await mk();await A.goto(U);await wait(A,()=>!!document.querySelector('[data-a="formset"][data-v="dev"]'));await A.click('[data-a="formset"][data-v="dev"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await A.fill('input[data-k="'+k+'"]',v);
await A.click('[data-a="setupGo"]');await A.waitForTimeout(1000);await A.evaluate(()=>{fbActivate()});await A.waitForTimeout(300);await A.click('#ask-ok');
ok(await wait(A,()=>typeof S!=='undefined'&&typeof realU==='function'&&S.db&&S.db.kind==='firebase'&&S.db.status().ready&&realU(),null,30000),'gestore collegato');await A.waitForTimeout(800);
const porta=()=>A.evaluate(async()=>{const d=await fbInit().fs.doc('pubblico/porta').get({source:'server'});return d.exists?d.data():null}),link=await A.evaluate(()=>inviteLink());
const aspetta=async f=>{for(let i=0;i<40;i++){const d=await porta();if(f(d))return d;await A.waitForTimeout(250)}return porta()};
// 1 · spenta: niente scritto; il telefono nuovo vede la schermata di sempre
ok(await porta()===null,'spenta: nessun documento in più');
const N=await mk();await N.goto(link);ok(await wait(N,()=>/Benvenuto!/.test(document.querySelector('#app').innerText)),'telefono nuovo in attesa');await N.waitForTimeout(1500);ok(!await N.$('.lg-m'),'spenta: nessuna proposta');await N.context().close();
// 2 · accesa: il telefono del gestore lo scrive da solo, la porta resta chiusa
await A.evaluate(()=>funzSet('lingue',true));let d=await aspetta(d=>d&&d.lingue===true);ok(d&&d.lingue===true&&d.fino===0,'accesa: segnata per i telefoni in attesa, entrata libera chiusa');
const B=await mk();await B.goto(link);ok(await wait(B,()=>!!document.querySelector('.lg-m [data-v="en"]')),'telefono nuovo in inglese: proposta sopra «Benvenuto!»');
await B.click('.lg-m [data-v="en"]');ok(await wait(B,()=>/Welcome!/.test(document.querySelector('#app').innerText)&&/create my profile/.test(document.querySelector('#app').innerText)),'schermata in inglese');
await B.click('[data-a="phNew"]');await B.waitForTimeout(500);ok(/Create your profile/.test(await B.innerText('#sheets'))&&/Ask for approval/.test(await B.innerText('#sheets')),'modulo in inglese');
for(const[k,v]of Object.entries({nome:'Ana',cognome:'Prova',username:'ana.prova',pw:'prova1234',pw2:'prova1234'}))await B.fill('#sheets input[data-k="'+k+'"]',v);
await B.click('[data-a="phSend"]');ok(await wait(B,()=>/Request sent|Sending the request/.test(document.querySelector('#app').innerText)),'richiesta mandata: '+(await txt(B)).slice(0,60));
ok(await wait(A,()=>PH.list.some(x=>x.req&&x.req.nome==='Ana')),'la richiesta arriva al gestore (porta chiusa: non è entrata da sola)');
await A.evaluate(()=>phApprove(PH.list.find(x=>x.req&&x.req.nome==='Ana').id));
ok(await wait(B,()=>realU()&&!!document.querySelector('.nav')&&/Catalogue/.test(document.querySelector('.nav').innerText)),'approvata: entra ed è in inglese');
ok(await wait(A,()=>Object.values(D().staff).some(u=>u.nome==='Ana'&&u.lingua==='en')),'lingua salvata nel suo profilo, sul database');
// 3 · aprire e chiudere l'entrata libera non perde le lingue, e le lingue non aprono la porta
await A.evaluate(()=>S.db.phone.porta(Date.now()+36e5));d=await porta();ok(d.lingue===true&&d.fino>Date.now(),'entrata libera aperta: le lingue restano');
await A.evaluate(()=>funzSet('lingue',false));d=await aspetta(d=>d.lingue===false);ok(d.lingue===false&&d.fino>Date.now(),'lingue spente: la porta non cambia');
await A.evaluate(()=>S.db.phone.porta(0));d=await porta();ok(d.fino===0&&d.lingue===false,'porta chiusa');
ok(await wait(B,()=>/Catalogo/.test(document.querySelector('.nav').innerText)&&!LG.ob),'lingue spente: Ana torna in italiano');
const C=await mk();await C.goto(link);await wait(C,()=>/Benvenuto!/.test(document.querySelector('#app').innerText));
ok(await C.evaluate(async()=>{try{await fbInit().fs.doc('pubblico/porta').update({lingue:true});return'scritto'}catch(e){return e.code}})==='permission-denied','un telefono in attesa non può cambiarla');
ok(!er.length,'nessun errore: '+er.join(' | '));await b.close();
