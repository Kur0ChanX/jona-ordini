// D65 (sonda): l'accesso di riserva resta «orfano» se «Collega il tuo Gmail» parte mentre svEnsure lavora? Conta gli esiti con ritardi diversi.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const CFG={apiKey:'fake-key',authDomain:'demo-jona.firebaseapp.com',projectId:'demo-jona',appId:'1:1:web:1'};
for(const u of ['8080/emulator/v1/projects/demo-jona/databases/(default)/documents','9099/emulator/v1/projects/demo-jona/accounts'])await fetch('http://127.0.0.1:'+u,{method:'DELETE'});
const c=await b.newContext({viewport:{width:390,height:800},serviceWorkers:'block'});
await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
await c.addInitScript(cfg=>{localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1'));if(!localStorage.getItem('jona_fb'))localStorage.setItem('jona_fb',JSON.stringify(cfg))},CFG);
const p=await c.newPage();const wait=(f,a,ms=15000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
await p.goto('http://localhost:8765/index.html');await wait(()=>!!document.querySelector('[data-a="formset"][data-v="dev"]'));await p.click('[data-a="formset"][data-v="dev"]');
for(const [k,v] of Object.entries({nome:'Mario',cognome:'Test',username:'mario',pw:'prova1234',pw2:'prova1234'}))await p.fill('input[data-k="'+k+'"]',v);
await p.click('[data-a="setupGo"]');await p.waitForTimeout(1200);await p.evaluate(()=>{fbActivate()});await p.waitForTimeout(300);await p.click('#ask-ok');
await wait(()=>S.db&&S.db.kind==='firebase'&&S.db.status().ready&&realU());await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{const out=[];
  for(const ms of [null,0,15,30,60,120]){const id='orf'+(ms===null?'x':ms);await put('staff',id,{nome:'Prova',cognome:id,username:id,stato:'attivo',ruolo:'staff',reparto:'sala',creato:now()});
    await new Promise(r=>setTimeout(r,300));const e=svEnsure(id,'prima123');if(ms!==null){await new Promise(r=>setTimeout(r,ms));await svNuova()}
    const primo=await Promise.race([e,new Promise(r=>setTimeout(()=>r('fermo'),16000))]);const ok=svOk(D().staff[id]);
    const poi=await svEnsure(id,'seconda456');const A=svAux();await A.auth.setPersistence('none');const c=await svIn(A.auth,svMail(id),await svPw(id,'seconda456'));
    out.push((ms===null?'senza Google':'Google dopo '+ms+' ms')+': primo='+(primo||'interrotto')+' scritto nel profilo='+ok+' · password cambiata='+(poi||'errore')+' → si entra con la nuova: '+(c?'SÌ':'NO'))}
  return out});
console.log(r.join('\n'));await b.close();
