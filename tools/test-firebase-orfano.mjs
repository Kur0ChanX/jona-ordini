// D65 (con l'emulatore): l'accesso di riserva non resta mai «orfano» (creato, ma con una password che il profilo non conosce).
// Prima: «Collega il tuo Gmail» toccato subito dopo l'ingresso, un secondo cambio password ravvicinato o l'app chiusa a metà
// → ogni password nuova rifiutata in silenzio. Ogni caso finisce con la domanda vera: con la password nuova si entra?
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const CFG={apiKey:'fake-key',authDomain:'demo-jona.firebaseapp.com',projectId:'demo-jona',appId:'1:1:web:1'};
for(const u of ['8080/emulator/v1/projects/demo-jona/databases/(default)/documents','9099/emulator/v1/projects/demo-jona/accounts'])await fetch('http://127.0.0.1:'+u,{method:'DELETE'});
const c=await b.newContext({viewport:{width:390,height:800},serviceWorkers:'block'});
await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
await c.addInitScript(cfg=>{localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1'));if(!localStorage.getItem('jona_fb'))localStorage.setItem('jona_fb',JSON.stringify(cfg))},CFG);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));const wait=(f,a,ms=15000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
await p.goto('http://localhost:8765/index.html');await wait(()=>!!document.querySelector('[data-a="formset"][data-v="dev"]'));await p.click('[data-a="formset"][data-v="dev"]');
for(const [k,v] of Object.entries({nome:'Mario',cognome:'Test',username:'mario',pw:'prova1234',pw2:'prova1234'}))await p.fill('input[data-k="'+k+'"]',v);
await p.click('[data-a="setupGo"]');await p.waitForTimeout(1200);await p.evaluate(()=>{fbActivate()});await p.waitForTimeout(300);await p.click('#ask-ok');
await wait(()=>S.db&&S.db.kind==='firebase'&&S.db.status().ready&&realU());await p.waitForTimeout(1500);
const crea=id=>p.evaluate(async id=>{await put('staff',id,{nome:'Prova',cognome:id,username:id,stato:'attivo',ruolo:'staff',reparto:'sala',creato:now()});await new Promise(r=>setTimeout(r,300))},id);
const entra=(id,pw)=>p.evaluate(async([id,pw])=>{const A=svAux();await A.auth.setPersistence('none');return!!await svIn(A.auth,svMail(id),await svPw(id,pw))},[id,pw]);
// 1. «Collega il tuo Gmail» (svNuova) in momenti diversi, poi cambio password
for(const ms of [0,15,30,60]){const id='orf'+ms;await crea(id);
  const r=await p.evaluate(async([id,ms])=>{const e=svEnsure(id,'prima123');await new Promise(r=>setTimeout(r,ms));await svNuova();
    const primo=await Promise.race([e,new Promise(r=>setTimeout(()=>r('fermo'),16000))]);return[primo,await svEnsure(id,'seconda456')]},[id,ms]);
  ok(r[0]==='ok'&&r[1]==='ok'&&await entra(id,'seconda456'),'Google toccato dopo '+ms+' ms: accesso creato, poi la password nuova apre '+JSON.stringify(r))}
// 2. tre password di fila senza aspettare: vale l'ultima
await crea('orfv');const v=await p.evaluate(()=>Promise.all(['uno11111','due22222','tre33333'].map(x=>svEnsure('orfv',x))));
ok(v.every(x=>x==='ok')&&await entra('orfv','tre33333')&&!await entra('orfv','due22222'),'tre cambi di fila: vale l\'ultima password '+JSON.stringify(v));
// 3. app chiusa proprio dopo la creazione dell'accesso, prima di scriverlo nel profilo; poi la password cambia
await crea('orfc');await p.evaluate(async()=>{const A=svAux(),o=A.auth.createUserWithEmailAndPassword;window.__nato=0;
  Object.defineProperty(A.auth,'createUserWithEmailAndPassword',{configurable:true,value:function(...a){return o.apply(this,a).then(()=>{window.__nato=1;return new Promise(()=>{})})}});svEnsure('orfc','prima123')});
ok(await wait(()=>window.__nato===1),'app chiusa a metà: accesso creato, profilo non ancora scritto');await p.reload();
ok(await wait(()=>S.db&&S.db.kind==='firebase'&&S.db.status().ready&&realU()&&!!D().staff.orfc),'app chiusa a metà: riaperta');await p.waitForTimeout(500);
const m=await p.evaluate(()=>svEnsure('orfc','seconda456'));ok(m==='ok'&&await entra('orfc','seconda456'),'app chiusa a metà: la password nuova apre lo stesso ('+m+')');
// 4. cambio password dal profilo con la rete che cade: il lavoro resta segnato (svn) e lo finisce svTick
await crea('orfr');await p.evaluate(()=>svEnsure('orfr','prima123'));
const io=await p.evaluate(()=>S.me);const u=await p.evaluate(async()=>{const x=realU();const o=window.svEnsure;window.svEnsure=async()=>'';S.form=Object.assign(clone(x),{pw:'nuova999',pw2:'nuova999'});await saveProfile(S.me);window.svEnsure=o;return x.username});
ok(await wait(id=>!!svAtt(D().staff[id]),io),'rete caduta: la password voluta resta segnata nel profilo');
await p.evaluate(()=>{svTick.n=0;svTick()});ok(await wait(id=>!svAtt(D().staff[id])&&svOk(D().staff[id]),io)&&await entra(u,'nuova999'),'rete caduta: l\'app finisce da sola, la password nuova apre');
// 5. accesso con una password che nessuno conosce (vecchi orfani): niente silenzio, una riga nella scatola nera
await crea('orfx');const x=await p.evaluate(async()=>{const A=svAux();await A.auth.setPersistence('none');await A.auth.createUserWithEmailAndPassword(svMail('orfx'),'sconosciuta-1');const r=await svEnsure('orfx','prima123');return[r,Object.keys(ERR.seen).some(k=>/orfx/.test(k))]});
ok(x[0]==='vecchia'&&x[1]&&await wait(()=>{const x=D().staff.orfx;return!!x.svn&&!svAtt(x)},null,6000),'password sconosciuta: avviso allo sviluppatore, niente tentativi all\'infinito '+JSON.stringify(x));
// 6. due telefoni cambiano la stessa password nello stesso momento: apre quella scritta nel profilo, non l'altra
const T=await b.newContext({viewport:{width:820,height:1180},serviceWorkers:'block'});
await T.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
await T.addInitScript(cfg=>{localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1'));if(!localStorage.getItem('jona_fb'))localStorage.setItem('jona_fb',JSON.stringify(cfg))},CFG);
const q=await T.newPage();q.on('pageerror',e=>er.push('tablet '+e.message));const waitT=(f,a,ms=20000)=>q.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
await q.goto('http://localhost:8765/index.html');await waitT(()=>!!document.querySelector('.sv-in [data-a="svEnter"]'));
await q.fill('#sv-u',u);await q.fill('#sv-p','nuova999');await q.click('[data-a="svEnter"]');
ok(await waitT(id=>S.db&&S.db.kind==='firebase'&&S.db.status().ready&&S.me===id&&!!D().staff.orfr,io),'tablet: entrato con nome utente e password');
await crea('orfd');await p.evaluate(()=>svEnsure('orfd','prima123'));await waitT(()=>!!(D().staff.orfd||{}).svh);
const cambia=(pg,pw)=>pg.evaluate(async pw=>{S.form=Object.assign(clone(D().staff.orfd),{pw,pw2:pw});await saveProfile('orfd');await svFila(async()=>{})},pw);
for(let g=0;g<6;g++){const [k1,k2]=['capo1111'+g,'luca2222'+g];await Promise.all([cambia(p,k1),cambia(q,k2)]);
  const w=await p.evaluate(async([k1,k2])=>{await new Promise(r=>setTimeout(r,500));const s=(await fbInit().fs.doc('staff/orfd').get({source:'server'})).data();const v=await sha('orfd:'+k1)===s.pass?k1:await sha('orfd:'+k2)===s.pass?k2:'';
    const f=await svEnsure('orfd');return[v,f]},[k1,k2]); // svEnsure senza password = quello che fa svTick sul telefono della persona
  const a=await entra('orfd',k1),b2=await entra('orfd',k2);ok(!!w[0]&&(w[0]===k1?a&&!b2:b2&&!a),'due telefoni insieme, giro '+(g+1)+': apre solo la password del profilo '+JSON.stringify([w,a,b2]));if(g===5)var vince=w[0]}
// 7. tablet condiviso: aperto con l'accesso di Mario, ci lavora un altro; la password di Mario cambia altrove → il tablet resta dentro, con l'altro
await q.evaluate(()=>logout());await waitT(()=>!!document.querySelector('.login'));await q.fill('#li-u','orfd');await q.fill('#li-p',vince);await q.click('[data-a="doLogin"]');
ok(await waitT(()=>S.me==='orfd'),'tablet condiviso: ora ci lavora un altro');
const mem=()=>p.evaluate(async()=>(await fbInit().fs.collection('membri').get({source:'server'})).size),m0=await mem();
await p.evaluate(async id=>{S.form=Object.assign(clone(D().staff[id]),{pw:'mario777',pw2:'mario777'});await saveProfile(id);await svFila(async()=>{})},io);
const h7=await p.evaluate(x=>svPw(x,'mario777'),u);ok(await waitT(h=>(ls('jona_sv_c')||{}).p===h,h7)&&await q.evaluate(()=>S.me)==='orfd','tablet condiviso: password di Mario cambiata altrove, il tablet si aggiorna da solo e resta dell\'altro');
await q.reload();ok(await waitT(()=>typeof S!=='undefined'&&S.db&&S.db.kind==='firebase'&&S.db.status().ready&&S.me==='orfd')&&await mem()===m0,'tablet condiviso: riaperto, stessa persona e nessun telefono in più');
// 8. senza rete: password cambiata offline → il foglio si chiude; al ritorno della rete l'app finisce da sola
await c.setOffline(true);const off=await p.evaluate(async id=>{S.form=Object.assign(clone(D().staff[id]),{pw:'offline88',pw2:'offline88'});return Promise.race([saveProfile(id).then(()=>'chiuso'),new Promise(r=>setTimeout(()=>r('fermo'),5000))])},io);
ok(off==='chiuso','senza rete: il salvataggio non resta appeso ('+off+')');await p.waitForTimeout(800);await c.setOffline(false);
ok(await p.evaluate(async()=>{for(let i=0;i<20;i++){svTick.n=0;svTick();await new Promise(r=>setTimeout(r,700));const me=realU();if(!svAtt(me)&&svOk(me))return true}return false})&&await entra(u,'offline88'),'senza rete: al ritorno la password nuova apre');
ok(!er.length,'nessun errore '+er.join(' | '));await b.close();
