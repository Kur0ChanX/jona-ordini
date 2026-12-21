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
ok(x[0]==='vecchia'&&x[1]&&await wait(()=>!D().staff.orfx.svn,null,6000),'password sconosciuta: avviso allo sviluppatore, niente tentativi all\'infinito '+JSON.stringify(x));
ok(!er.length,'nessun errore '+er.join(' | '));await b.close();
