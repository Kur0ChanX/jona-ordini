// v123 (D60 «Entra con Google», con l'emulatore): la finestra di Google non si può toccare, quindi la prova usa la credenziale finta
// dell'emulatore (window.ggFinto → signInWithCredential); tutto il resto è il codice vero.
// D: porta dello sviluppatore (Gmail non collegato → fuori; scritto nel campo «dev» della chiave → dentro nel profilo dev, senza approvazioni).
// L: Luca collega il suo Gmail dalla striscia → telefono svuotato → «Entra con Google» → di nuovo Luca. X: Gmail sconosciuto → fuori, chiave non leggibile.
// G: Luca cambia Gmail → il vecchio non apre più il profilo. I: iPhone con l'app sulla Home → niente pulsante Google.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const _nc=b.newContext.bind(b);b.newContext=async o=>{const c=await _nc(o);await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));return c};
const CFG={apiKey:'fake-key',authDomain:'demo-jona.firebaseapp.com',projectId:'demo-jona',appId:'1:1:web:1'};
const mk=async(cfg,o)=>{const c=await b.newContext(Object.assign({viewport:{width:390,height:800},serviceWorkers:'block'},o||{}));
  await c.addInitScript(cfg=>{localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1'));if(cfg&&!localStorage.getItem('jona_fb'))localStorage.setItem('jona_fb',JSON.stringify(cfg))},cfg);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.cons=[];p.on('console',m=>{if(!/warn|error/.test(m.type()))return;Promise.all(m.args().map(h=>h.evaluate(x=>x instanceof Error?(x.code||'')+' '+x.message:String(x)).catch(()=>'?'))).then(v=>p.cons.push((v.join(' ').trim()||m.text()).slice(0,240)))});p.ctx=c;return p};
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const txt=async(p,sel='#app')=>(await p.locator(sel).innerText()).replace(/\s+/g,' ');
const wait=(p,f,a,ms=8000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
const toasts=p=>p.evaluate(()=>$('#toasts').innerText);
const FS='http://127.0.0.1:8080/v1/projects/demo-jona/databases/(default)/documents';
await fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-jona/databases/(default)/documents',{method:'DELETE'}).catch(()=>{});
await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-jona/accounts',{method:'DELETE'}).catch(()=>{});
const finto=(p,sub,email)=>p.evaluate(([sub,email])=>{window.ggFinto={sub,email,email_verified:true}},[sub,email]);
const dentro=(p,id,ms=25000)=>wait(p,id=>S.db&&S.db.kind==='firebase'&&S.db.status&&S.db.status().ready&&S.me===id&&meU()&&meU().id===id,id,ms);

const A=await mk(CFG);
await A.goto('http://localhost:8765/index.html');await A.waitForTimeout(3000);
await A.click('[data-a="formset"][data-v="dev"]');
for(const [k,v] of Object.entries({nome:'Mario',cognome:'Test',username:'mario',pw:'prova1234',pw2:'prova1234'}))await A.fill('input[data-k="'+k+'"]',v);
await A.click('[data-a="setupGo"]');await A.waitForTimeout(1200);
await A.evaluate(()=>{fbActivate()});await A.waitForTimeout(300);await A.click('#ask-ok');
let pronto=false;for(let i=0;i<3&&!pronto;i++)pronto=await wait(A,()=>S.db&&S.db.kind==='firebase'&&S.db.status().ready,null,15000);
ok(pronto,'A (sviluppatore) collegato');
await wait(A,()=>realU()&&isDev(realU()),null,15000);await A.evaluate(()=>makeTestData());await wait(A,()=>!!D().staff.test_u1&&!!D().staff.test_u2,null,15000);await A.waitForTimeout(1500);
const devId=await A.evaluate(()=>S.me);
const nStaff=()=>A.evaluate(()=>Object.keys(D().staff).length);const n0=await nStaff();

// D. porta dello sviluppatore
const W3=await mk(CFG);await W3.goto('http://localhost:8765/index.html');
ok(await wait(W3,()=>!!document.querySelector('.sv-in [data-a="ggEnter"]'),null,15000),'D: telefono nuovo: «Entra con Google» in «Avevi già l\'app?»');
let t=await txt(W3);ok(/Rientra nel tuo profilo con un tocco/.test(t)&&/oppure con nome utente e password/.test(t)&&!!(await W3.$('.sv-in [data-a="svEnter"]')),'D: Google in cima, nome utente e password restano sotto');
await finto(W3,'g-mario','mario.dev@gmail.com');await W3.click('[data-a="ggEnter"]');
ok(await wait(W3,()=>/non è ancora collegato/.test($('#toasts').innerText),null,15000)&&await W3.evaluate(()=>!ls('jona_key')&&!S.me),'D: Gmail non collegato e senza «dev» → resta fuori '+await toasts(W3));
const r=await fetch(FS+'/chiave/ristorante?updateMask.fieldPaths=dev',{method:'PATCH',headers:{'content-type':'application/json',authorization:'Bearer owner'},body:JSON.stringify({fields:{dev:{stringValue:'Mario.Dev@gmail.com'}}})});
ok(r.ok,'D: campo «dev» scritto nella chiave (come dalla console)');
let t0=Date.now();await W3.evaluate(()=>{$('#toasts').innerHTML=''});await W3.click('[data-a="ggEnter"]');
ok(await dentro(W3,devId),'D: con il Gmail dello sviluppatore entra nel profilo dev, senza approvazioni ('+Math.round((Date.now()-t0)/1000)+' s) '+await W3.evaluate(()=>JSON.stringify([S.me,ls('jona_me'),$('#toasts').innerText])));
ok(await nStaff()===n0,'D: nessun profilo nuovo');
ok(await wait(A,id=>D().staff[id].gg==='mario.dev@gmail.com'&&!!D().staff[id].ggu,devId,10000),'D: il profilo dev ora ha il Gmail collegato (staff.gg)');
await W3.reload();ok(await dentro(W3,devId,15000),'D: riaperta, resta nel suo profilo');

// L. Luca collega il suo Gmail
await A.evaluate(()=>logout());await A.waitForTimeout(500);
await A.fill('#li-u','test1');await A.fill('#li-p','prova123');await A.click('[data-a="doLogin"]');
ok(await wait(A,()=>S.me==='test_u1',null,15000),'L: Luca entra sul telefono A');
await A.evaluate(()=>{ls('jona_gg_on',null);return ggProbe()});
ok(await wait(A,()=>{render();return!!document.querySelector('.gg-ask [data-a="ggLink"]')},null,15000),'L: compare «Collega il tuo Gmail» '+await A.evaluate(()=>{const me=realU();return JSON.stringify([ggNeed(),me&&me.stato,me&&me.gg,S.wallMode,ls('jona_gg_on'),ls('jona_gg_dopo'),S.db.status().ready,ggIosApp(),!!document.querySelector('.sv-ask'),S.tab])}));
await finto(A,'g-luca','luca@gmail.com');await A.click('.gg-ask [data-a="ggLink"]');
ok(await wait(A,()=>/Da ora entri anche con Google/.test($('#toasts').innerText),null,80000),'L: «Fatto! Da ora entri anche con Google» '+await toasts(A)+' · console: '+A.cons.slice(-4).join(' | '));
ok(await wait(A,()=>D().staff.test_u1.gg==='luca@gmail.com'&&!document.querySelector('.gg-ask')),'L: profilo collegato, la striscia sparisce');
ok(await A.evaluate(async()=>{const q=await fbInit().fs.collection('membri').where('sid','==','test_u1').get({source:'server'});return q.docs.some(d=>d.data().gg===true&&d.data().ok===true&&d.data().mail==='luca@gmail.com')}),'L: membri del Gmail approvato (gg)');
await A.evaluate(()=>profileSheet(S.me));await A.waitForTimeout(500);t=await txt(A,'.sheet');
ok(/Rientro con Google/.test(t)&&/Collegato: luca@gmail\.com/.test(t)&&/Cambia Gmail/.test(t),'L: nel proprio profilo «Collegato: luca@gmail.com» e «Cambia Gmail»');
await A.evaluate(()=>closeSheet());

const W=await mk(CFG);await W.goto('http://localhost:8765/index.html');await wait(W,()=>!!document.querySelector('[data-a="ggEnter"]'),null,15000);
await finto(W,'g-luca','luca@gmail.com');t0=Date.now();await W.click('[data-a="ggEnter"]');
ok(await dentro(W,'test_u1'),'L: telefono svuotato → «Entra con Google» → di nuovo Luca ('+Math.round((Date.now()-t0)/1000)+' s) '+await W.evaluate(()=>JSON.stringify([S.me,$('#toasts').innerText])));
ok(await nStaff()===n0,'L: nessun profilo nuovo');

// X. Gmail sconosciuto
const W2=await mk(CFG);await W2.goto('http://localhost:8765/index.html');await wait(W2,()=>!!document.querySelector('[data-a="ggEnter"]'),null,15000);
await finto(W2,'g-x','sconosciuto@gmail.com');await W2.click('[data-a="ggEnter"]');
ok(await wait(W2,()=>/non è ancora collegato/.test($('#toasts').innerText),null,15000)&&await W2.evaluate(()=>!ls('jona_key')&&!S.me),'X: Gmail sconosciuto → resta fuori');
ok(await W2.evaluate(async()=>{const F=fbInit();await F.auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(JSON.stringify(window.ggFinto)));
  let a=false,c=false;try{await F.fs.doc('chiave/ristorante').get({source:'server'})}catch(e){a=/permission/i.test(e.code||e.message)}
  try{await F.fs.collection('staff').get({source:'server'})}catch(e){c=/permission/i.test(e.code||e.message)}await F.auth.signOut();return a&&c}),'X: un Gmail qualunque non legge né la chiave né i dati');

// G. Luca cambia Gmail: il vecchio non apre più il profilo
await A.evaluate(()=>profileSheet(S.me));await A.waitForTimeout(400);
await finto(A,'g-luca2','luca.nuovo@gmail.com');await A.click('.sheet [data-a="ggLink"]');
ok(await wait(A,()=>D().staff.test_u1.gg==='luca.nuovo@gmail.com',null,15000),'G: Gmail cambiato nel profilo');
await A.evaluate(()=>closeSheet());
const W4=await mk(CFG);await W4.goto('http://localhost:8765/index.html');await wait(W4,()=>!!document.querySelector('[data-a="ggEnter"]'),null,15000);
await finto(W4,'g-luca','luca@gmail.com');await W4.click('[data-a="ggEnter"]');
ok(await wait(W4,()=>/non è ancora collegato/.test($('#toasts').innerText),null,15000)&&await W4.evaluate(()=>!S.me),'G: con il Gmail vecchio resta fuori');
await W4.evaluate(()=>{$('#toasts').innerHTML=''});await finto(W4,'g-luca2','luca.nuovo@gmail.com');await W4.click('[data-a="ggEnter"]');
ok(await dentro(W4,'test_u1'),'G: con il Gmail nuovo rientra come Luca');

// P (v124): telefono in attesa (QR riscansionato) → «Avevi già l'app?» → «Entra con Google» → Luca, e la richiesta in attesa sparisce
const link=await A.evaluate(()=>inviteLink());
const P=await mk(null);await P.goto(link);
ok(await wait(P,()=>S.db&&S.db.status().wait==='attesa'&&!!document.querySelector('.ph-rie [data-a="ggEnter"]'),null,20000),'P: telefono in attesa: «Avevi già l\'app?» con «Entra con Google» '+await txt(P).catch(()=>''));
const pUid=await P.evaluate(()=>fbInit().auth.currentUser&&fbInit().auth.currentUser.uid);
await P.click('.ph-rie [data-a="phPass"]');
ok(await wait(P,()=>!!document.querySelector('.sv-in [data-a="svEnter"]')&&!!document.querySelector('[data-a="phBack"]'),null,8000),'P: «Rientra con nome utente e password» apre il modulo, con «Indietro»');
await P.click('[data-a="phBack"]');
ok(await wait(P,()=>!!document.querySelector('.ph-rie'),null,8000),'P: «Indietro» torna alla schermata di attesa');
await finto(P,'g-luca2','luca.nuovo@gmail.com');t0=Date.now();await P.click('.ph-rie [data-a="ggEnter"]');
ok(await dentro(P,'test_u1'),'P: dal telefono in attesa «Entra con Google» → di nuovo Luca ('+Math.round((Date.now()-t0)/1000)+' s) '+await P.evaluate(()=>JSON.stringify([S.me,$('#toasts').innerText])));
ok(await A.evaluate(async u=>!(await fbInit().fs.doc('membri/'+u).get({source:'server'})).exists,pUid),'P: la richiesta in attesa di quel telefono è sparita (niente telefono fantasma per i gestori)');
ok(await nStaff()===n0,'P: nessun profilo nuovo');
// E (21/12, foto di Mario): dopo «Esci» la schermata «Accedi» ha «Entra con Google» in cima e riporta nel profilo
await P.evaluate(()=>logout());
ok(await wait(P,()=>!!document.querySelector('.login [data-a="ggEnter"]'),null,8000)&&/oppure con nome utente e password/.test(await txt(P)),'E: dopo «Esci», in «Accedi» c\'è «Entra con Google» in cima');
await finto(P,'g-luca2','luca.nuovo@gmail.com');t0=Date.now();await P.click('.login [data-a="ggEnter"]');
ok(await dentro(P,'test_u1'),'E: da «Accedi» «Entra con Google» → di nuovo Luca ('+Math.round((Date.now()-t0)/1000)+' s)');

// scheda del gestore: Google collegato, e non è un telefono
await A.evaluate(()=>logout());await A.waitForTimeout(500);
await A.fill('#li-u','mario');await A.fill('#li-p','prova1234');await A.click('[data-a="doLogin"]');await wait(A,id=>S.me===id,devId,15000);
await A.evaluate(()=>{MPL.test_u1=null;profileSheet('test_u1')});await A.waitForTimeout(1500);t=await txt(A,'.sheet');
ok(/Rientro con Google: collegato/.test(t),'gestore: nella scheda di Luca «Rientro con Google: collegato»');
ok(await A.evaluate(()=>!(MPL.test_u1&&MPL.test_u1.l.some(x=>x.gg))),'gestore: l\'accesso Google non compare tra i telefoni');
await A.evaluate(()=>closeSheet());

// I. iPhone con l'app sulla Home: niente Google, resta nome utente e password
const I=await mk(CFG,{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'});
await I.ctx.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true})});
await I.goto('http://localhost:8765/index.html');await wait(I,()=>!!document.querySelector('.sv-in'),null,15000);
ok(!(await I.$('[data-a="ggEnter"]'))&&!!(await I.$('[data-a="svEnter"]')),'I: iPhone con l\'app sulla Home: niente «Entra con Google», resta «Rientra»');

// I2 (D65): iPhone con l'app sulla Home e password dimenticata: da Safari con Google si mette la password nuova, poi si rientra nell'app sulla Home
const sos=await I.$('.sv-in [data-a="iosSos"]');ok(!!sos,'I2: «Non ricordo la password» sotto «Rientra»');
if(sos){await sos.click();await I.waitForTimeout(400)}
t=sos?await txt(I,'.sheet'):'';
ok(/In Safari sì/.test(t)&&/Entra con Google/.test(t)&&/Modifica profilo/.test(t)&&/chef/.test(t),'I2: i passi da Safari, e cosa fare senza Gmail collegato');
ok(await I.evaluate(()=>{const a=document.querySelector('.sheet a[href^="x-safari-"]');return!!a&&a.getAttribute('href')==='x-safari-'+location.origin+'/'}),'I2: pulsante «Apri in Safari» con l\'indirizzo giusto');
if(sos)await I.evaluate(()=>closeSheet());
const SF=await mk(CFG,{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
SF.note=[];SF.on('console',m=>{if(/salvagente|google|sv_|membri/i.test(m.text()))SF.note.push(m.text().slice(0,220))});await SF.goto('http://localhost:8765/index.html');await wait(SF,()=>!!document.querySelector('.sv-in [data-a="ggEnter"]'),null,15000);
ok(!(await SF.$('[data-a="iosSos"]')),'I2: in Safari c\'è Google, niente guida');
await finto(SF,'g-luca2','luca.nuovo@gmail.com');await SF.click('[data-a="ggEnter"]');ok(await dentro(SF,'test_u1'),'I2: in Safari «Entra con Google» → Luca');
await SF.evaluate(()=>{for(const n of ['svEnsure','svIn','svTick','svProbe','upd']){const o=window[n];window[n]=function(...a){const t=Math.round(performance.now());const r=o.apply(this,a);Promise.resolve(r).then(v=>console.warn('salvagente '+t+'→'+Math.round(performance.now())+' '+n+'('+a.map(x=>typeof x==='string'?x.slice(0,14):x&&typeof x==='object'?Object.keys(x).join('+').slice(0,60):typeof x).join(',')+')='+(v&&typeof v==='object'?'oggetto':v)),e=>console.warn('salvagente '+n+' ERRORE '+(e.code||e.message)));return r}}});await SF.evaluate(()=>{while(sheets.length)closeSheet(true)});await SF.click('[data-a="meMenu"]');await SF.click('.sheet [data-a="myProfile"]');await SF.waitForTimeout(400);
await SF.fill('.sheet input[data-k="pw"]','nuova5678');await SF.fill('.sheet input[data-k="pw2"]','nuova5678');await SF.click('.sheet [data-a="psaveProfile"]');
ok(await wait(SF,()=>svOk(D().staff.test_u1)&&!sheets.length,null,20000),'I2: password nuova salvata da Safari '+SF.note.join(' ¦ ')+await SF.evaluate(()=>JSON.stringify({sv:svOk(D().staff.test_u1),svu:D().staff.test_u1.svu||'',u:D().staff.test_u1.username,fogli:sheets.length,on:ls('jona_sv_on'),avvisi:[...document.querySelectorAll('#toasts .toast')].map(x=>x.innerText)})));
await SF.waitForTimeout(2500);const lu=await SF.evaluate(()=>D().staff.test_u1.username);
await I.fill('#sv-u',lu);await I.fill('#sv-p','nuova5678');await I.click('[data-a="svEnter"]');
ok(await dentro(I,'test_u1'),'I2: nell\'app sulla Home entra con la password nuova → Luca di prima');
await I.evaluate(()=>{while(sheets.length)closeSheet(true)});await I.evaluate(()=>profileSheet('test_u1'));await I.waitForTimeout(400);t=await txt(I,'.sheet');
ok(/Rientro con Google/.test(t)&&/luca\.nuovo@gmail\.com/.test(t)&&!(await I.$('.sheet [data-a="ggLink"]')),'I2: nel profilo vede il Gmail collegato, senza il pulsante che lì non funziona');
await I.evaluate(()=>{closeSheet();logout()});ok(await wait(I,()=>!!document.querySelector('.login [data-a="iosSos"]'),null,8000),'I2: la guida c\'è anche in «Accedi»');
for(const [n,p] of [['A',A],['W',W],['W2',W2],['W3',W3],['W4',W4],['I',I],['SF',SF]])ok(p.errs.length===0,n+': nessun errore '+p.errs.join(' | '));
await b.close();
