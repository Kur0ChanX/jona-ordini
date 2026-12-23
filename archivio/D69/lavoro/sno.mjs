// D58 (v128, con l'emulatore): chi viene disattivato o eliminato non legge più i dati dal suo telefono; riattivato, rientra da solo.
// I passi veri del gestore: scheda della persona → «Disattiva» o «Elimina».
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const SOLO=(process.argv[2]||'').split(',').filter(Boolean),fai=n=>!SOLO.length||SOLO.includes(String(n));
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),U='http://localhost:8765/index.html',er=[];
const CFG={apiKey:'fake-key',authDomain:'demo-jona.firebaseapp.com',projectId:'demo-jona',appId:'1:1:web:1'};
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:800},serviceWorkers:'block'});
  await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
  await c.addInitScript(cfg=>{localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1'));if(!localStorage.getItem('jona_fb'))localStorage.setItem('jona_fb',JSON.stringify(cfg))},CFG);
  const p=await c.newPage();p.ctx=c;p.on('pageerror',e=>er.push(e.message));return p};
const wait=(p,f,a,ms=15000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
const dentro=(p,id,ms=25000)=>wait(p,id=>typeof S!=='undefined'&&S.db&&S.db.kind==='firebase'&&S.db.status().ready&&S.me===id&&!!realU(),id,ms);
const txt=async p=>(await p.locator('#app').innerText()).replace(/\s+/g,' ').slice(0,300);
const toasts=p=>p.evaluate(()=>$('#toasts').innerText.replace(/\s+/g,' '));
const pulisci=p=>p.evaluate(()=>{$('#toasts').innerHTML=''});
const rientra=async(p,u,pw)=>{if(!await p.$('.sv-in')){await p.goto(U);await wait(p,()=>!!document.querySelector('.sv-in'))}
  await pulisci(p);await p.fill('#sv-u',u);await p.fill('#sv-p',pw);await p.click('[data-a="svEnter"]');
  await wait(p,()=>/corretti|Bentornato|prima|valido|vale|disattivato|Troppi|connessione/.test($('#toasts').innerText));return toasts(p)};
const accedi=async(p,u,pw)=>{await p.evaluate(()=>logout());await wait(p,()=>!!document.querySelector('.login'));await p.fill('#li-u',u);await p.fill('#li-p',pw);await p.click('[data-a="doLogin"]')};
const chi=p=>p.evaluate(()=>typeof realU==='function'&&realU()?realU().username:'nessuno').catch(()=>'?');
const google=(p,s)=>p.evaluate(s=>{window.ggFinto={sub:'g-'+s,email:s+'@gmail.com',email_verified:true}},s);
const staff=(id)=>A.evaluate(async id=>(await fbInit().fs.doc('staff/'+id).get({source:'server'})).data(),id);
const fermo=p=>p.evaluate(()=>svFila(async()=>{}));
const apre=(u,pw)=>A.evaluate(([u,pw])=>svFila(async()=>{const X=svAux();await X.auth.setPersistence('none');return!!await svIn(X.auth,svMail(u),await svPw(u,pw))}),[u,pw]);
const cambia=async(id,pw,o={})=>{await A.evaluate(([id,pw,o])=>{S.form=Object.assign(clone(D().staff[id]),{pw,pw2:pw},o);return saveProfile(id)},[id,pw,o])};
const persona=(id,u)=>A.evaluate(async([id,u])=>{await put('staff',id,{id,nome:'P'+u,cognome:'Prova',username:u,ruolo:'staff',reparto:'cucina',mansione:'',foto:'',stato:'attivo',pass:await sha(id+':prima1234'),creato:Date.now()});for(let i=0;i<40&&!D().staff[id];i++)await new Promise(r=>setTimeout(r,100));if(await svEnsure(id,'prima1234')!=='ok')throw new Error('accesso di '+u+' non creato');for(let i=0;i<40&&!(D().staff[id]||{}).svh;i++)await new Promise(r=>setTimeout(r,100))},[id,u]);
for(const u of ['8080/emulator/v1/projects/demo-jona/databases/(default)/documents','9099/emulator/v1/projects/demo-jona/accounts'])await fetch('http://127.0.0.1:'+u,{method:'DELETE'});
const A=await mk();await A.goto(U);await wait(A,()=>!!document.querySelector('[data-a="formset"][data-v="dev"]'));await A.click('[data-a="formset"][data-v="dev"]');
for(const [k,v] of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await A.fill('input[data-k="'+k+'"]',v);
await A.click('[data-a="setupGo"]');await A.waitForTimeout(1000);await A.evaluate(()=>{fbActivate()});await A.waitForTimeout(300);await A.click('#ask-ok');
ok(await wait(A,()=>typeof S!=='undefined'&&typeof realU==='function'&&S.db&&S.db.kind==='firebase'&&S.db.status().ready&&realU(),null,30000),'gestore collegato');await A.waitForTimeout(800);
const capo=await A.evaluate(()=>S.me);await A.evaluate(()=>svEnsure(S.me,'prova1234'));
const KO={status:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({error:{code:400,message:'TOKEN_EXPIRED',status:'INVALID_ARGUMENT'}})};
const legge=p=>p.evaluate(async()=>{try{await fbInit().fs.collection('ordini').limit(1).get({source:'server'});return'legge'}catch(e){return e.code||String(e)}});
const scrive=p=>p.evaluate(async()=>{try{await fbInit().fs.doc('config/provaFermo').set({t:Date.now()});return'scrive'}catch(e){return e.code||String(e)}});
const azione=async(nome,id,tel='lascia')=>{await A.evaluate(([n,id])=>{const b=document.createElement('button');b.dataset.a=n;b.dataset.u=id;b.id='prova-az';document.querySelector('#app').append(b);b.click();b.remove()},[nome,id]);
  // legge e tocca nello stesso istante, così un foglio che si sta chiudendo non confonde; titoli = le domande viste
  const titoli=[];for(let i=0;i<(tel==='chiudi'?32:14);i++){await A.waitForTimeout(250);
    const v=await A.evaluate(tel=>{const k=[...document.querySelectorAll('#ask-ok')].pop();if(!k||k.dataset.fatto)return'';let e=k;while(e&&!e.querySelector('.sh-t'))e=e.parentElement;if(!e)return'';const t=e.innerText.replace(/\s+/g,' ');k.dataset.fatto=1;
      if(/Scollegare anche/.test(t)&&tel!=='chiudi')k.parentElement.querySelector('[data-a="closeSheet"]').click();else k.click();return t},tel);
    if(v){titoli.push(v);if(/Scollegare anche/.test(v))break}}
  await A.waitForTimeout(800);return titoli.join(' // ')};
let r;
const membri=()=>A.evaluate(async()=>(await fbInit().fs.collection('membri').get({source:'server'})).docs.map(d=>{const x=d.data();return{id:d.id.slice(0,5),ok:x.ok,sv:!!x.sv,gg:!!x.gg,sid:x.sid||'',fermo:!!x.fermo}}));
// telefono già collegato (qui: quello di Luca, che esce), dove Nina si registra da sola
await persona('b1','luca');const T=await mk();await rientra(T,'luca','prima1234');ok(await dentro(T,'b1'),'Luca è dentro col suo telefono');
await T.evaluate(()=>logout());await T.waitForTimeout(1500);
console.log('prima della registrazione',JSON.stringify(await membri()));
await T.evaluate(async()=>{S.form={nome:'Nina',cognome:'Nuova',username:'nina',pw:'prova1234',pw2:'prova1234',reparto:'sala',mansione:'Cameriere'};await createProfile('self')});await T.waitForTimeout(2500);
console.log('avvisi: '+await toasts(T));const id=await A.evaluate(()=>(Object.values(D().staff).find(u=>u.username==='nina')||{}).id);ok(!!id,'Nina è in attesa: '+(id?(await staff(id)).stato:'non trovata'));
console.log('in attesa',JSON.stringify(await membri()));console.log('schermata: '+(await txt(T)).slice(0,160));
if(id){const d=await azione('sno',id);console.log('domanda: '+d);await T.waitForTimeout(3000);ok(!(await staff(id)),'il gestore rifiuta Nina');
console.log('dopo il rifiuto',JSON.stringify(await membri()));console.log('il telefono (di Luca) '+await legge(T));console.log('schermata: '+(await txt(T)).slice(0,160));
const a=await apre('nina','prova1234').catch(e=>String(e).slice(0,80));console.log('accesso personale di Nina aperto? '+a)}
console.log('errori pagina',er.length,er[0]||'');await b.close();
