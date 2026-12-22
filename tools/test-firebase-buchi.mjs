// D65 (v126, con l'emulatore): i buchi del rientro trovati dalla revisione del 22/12. Ogni prova qui sotto era ROSSA prima della correzione.
// 1 Google su tablet condiviso apre sempre il profilo giusto · 2 cambio password da un telefono con la v125 · 3 il gestore cambia la password
// di un altro e il lavoro resta a metà · 4 password vera non cambiata: nessun falso «pronto» · 5 accesso cancellato dalla console · 6 telefono
// in sottofondo da più di un'ora · 7 cambiato solo il nome utente · 8 schermata neutra se il telefono lo usa un altro · 9 Gmail non collegato
// su un tablet già dentro: il tablet resta collegato. Uso: node tools/test-firebase-buchi.mjs [numeri, es. 1,9]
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

if(fai(1)||fai(9)){await persona('b1','luca');const T=await mk();await rientra(T,'luca','prima1234');await dentro(T,'b1');
  await T.waitForTimeout(1500);await google(T,'luca');await T.evaluate(()=>ggLink());ok(await wait(T,()=>D().staff.b1&&D().staff.b1.gg==='luca@gmail.com'),'1: Luca collega il suo Gmail '+await toasts(T)+' '+(await txt(T)).slice(0,80));
  await T.evaluate(()=>logout());await wait(T,()=>!!document.querySelector('.login'));await google(T,'luca');await T.click('.login [data-a="ggEnter"]');await T.waitForTimeout(1500);await dentro(T,'b1');
  await accedi(T,'capo','prova1234');ok(await dentro(T,capo),'1: stesso tablet, ora entra il gestore con la password');await T.waitForTimeout(1500);
  if(fai(1)){const Z=await mk();await Z.goto(U);await wait(Z,()=>!!document.querySelector('.sv-in'));await google(Z,'luca');await Z.click('[data-a="ggEnter"]');await wait(Z,()=>typeof S!=='undefined'&&S.db&&S.db.status&&S.db.status().ready&&typeof realU==='function'&&!!realU());
    ok(await dentro(Z,'b1',4000),'1: telefono nuovo, il Google di Luca apre Luca e non il gestore ('+await chi(Z)+')');
    // dati già sporcati da una versione vecchia: il sid sbagliato non conta più e si ripara
    await A.evaluate(async capo=>{const g=D().staff.b1.ggu;await fbInit().fs.doc('membri/'+g).update({sid:capo})},capo);
    const Y=await mk();await Y.goto(U);await wait(Y,()=>!!document.querySelector('.sv-in'));await google(Y,'luca');await Y.click('[data-a="ggEnter"]');await wait(Y,()=>typeof S!=='undefined'&&S.db&&S.db.status&&S.db.status().ready&&typeof realU==='function'&&!!realU());
    ok(await dentro(Y,'b1',4000),'1: dato già sporco: apre comunque Luca ('+await chi(Y)+')');
    ok(await A.evaluate(async()=>(await fbInit().fs.doc('membri/'+D().staff.b1.ggu).get({source:'server'})).data().sid)==='b1','1: dato sporco riparato');await Z.ctx.close();await Y.ctx.close()}
  if(fai(9)){const Q=await mk();await Q.goto(U);const k=await A.evaluate(()=>ls('jona_key'));await Q.goto(U+'#k='+k);await Q.reload();await wait(Q,()=>S.db&&S.db.status&&S.db.status().wait==='attesa');
    const u=await Q.evaluate(()=>S.db.status().uid);await A.evaluate(u=>fbInit().fs.doc('membri/'+u).update({ok:true}),u);await wait(Q,()=>S.db.status().ready&&!!document.querySelector('.login'),null,20000);
    await google(Q,'nessuno');await pulisci(Q);await Q.click('.login [data-a="ggEnter"]');await wait(Q,()=>/non è ancora collegato/.test($('#toasts').innerText));
    ok(await Q.evaluate(()=>(fbInit().auth.currentUser||{}).uid)===u,'9: Gmail non collegato: il tablet tiene il suo accesso');
    await Q.reload();ok(await wait(Q,()=>S.db&&S.db.status&&S.db.status().ready&&!!document.querySelector('.login'),null,15000),'9: riaperto, è ancora collegato '+(await txt(Q)).slice(0,60));await Q.ctx.close()}
  await T.ctx.close()}

if(fai(2)){await persona('b2','anna');await cambia('b2','media5678');await fermo(A);
  // quello che scrive la v125: pass, poi svh e svo, mai svn; e finisce lei il lavoro sull'accesso
  await A.evaluate(async()=>{const h=await svPw('anna','dopo56789'),v=await svPw('anna','media5678');await svFila(async()=>{const X=svAux();await X.auth.setPersistence('none');const c=await svIn(X.auth,svMail('anna'),v);
    await fbInit().fs.doc('staff/b2').update({pass:await sha('b2:dopo56789')});await fbInit().fs.doc('staff/b2').update({svh:h,svu:'anna',svo:v});await c.user.updatePassword(h)})});
  await wait(A,async()=>D().staff.b2.svh===await svPw('anna','dopo56789'));await A.evaluate(()=>svEnsure('b2'));
  ok(await apre('anna','dopo56789')&&!await apre('anna','media5678'),'2: password cambiata da un telefono con la v125: resta quella nuova');
  const L=await mk();const m=await rientra(L,'anna','dopo56789');ok(await dentro(L,'b2'),'2: telefono svuotato: entra con la nuova ('+m+')');await L.ctx.close()}

if(fai(3)){await persona('b3','piero');await A.ctx.route(/accounts:signInWithPassword/,r=>r.abort());await pulisci(A);await cambia('b3','dopo56789');
  ok(await wait(A,()=>/non apre ancora/.test($('#toasts').innerText),null,20000),'3: lavoro a metà: il gestore legge la verità ('+await toasts(A)+')');
  ok(await A.evaluate(()=>!svOk(D().staff.b3)&&!!svAtt(D().staff.b3)),'3: la scheda non dice «pronto»');await A.ctx.unroute(/accounts:signInWithPassword/);
  const Z=await mk();const v=await rientra(Z,'piero','prima1234');ok(/password di prima/.test(v),'3: con la password di prima: usa la nuova ('+v+')');
  const n=await rientra(Z,'piero','dopo56789');ok(await dentro(Z,'b3'),'3: e la nuova ora apre, senza aspettare nessuno ('+n+')');await Z.ctx.close();
  await persona('b3b','rita');await A.ctx.route(/accounts:signInWithPassword/,r=>r.abort());await cambia('b3b','dopo56789');await fermo(A);await A.ctx.unroute(/accounts:signInWithPassword/);
  await A.evaluate(()=>fbInit().fs.doc('staff/b3b').update({'svn.t':Date.now()-12e4}));await A.reload();await dentro(A,capo);ok(await A.evaluate(async()=>{for(let i=0;i<20;i++){svTick.n=0;svTick();await new Promise(r=>setTimeout(r,500));if(svOk(D().staff.b3b))return true}return false})&&await apre('rita','dopo56789'),'3: riaperta l\'app del gestore, il lavoro di un altro si finisce da solo')}

if(fai(4)){await persona('b4','sara');await A.ctx.route(/accounts:update/,r=>r.abort());await cambia('b4','dopo56789');await fermo(A);
  ok(await A.evaluate(()=>!svOk(D().staff.b4)&&!!svAtt(D().staff.b4)),'4: password vera non cambiata: resta «da finire», mai «pronto»');await A.ctx.unroute(/accounts:update/);
  ok(await A.evaluate(()=>svEnsure('b4'))==='ok'&&await apre('sara','dopo56789')&&await A.evaluate(()=>svOk(D().staff.b4)||new Promise(r=>setTimeout(()=>r(svOk(D().staff.b4)),1500))),'4: al giro dopo è a posto')}

if(fai(5)){await persona('b5','ugo');await A.evaluate(()=>svFila(async()=>{const X=svAux();await X.auth.setPersistence('none');const c=await svIn(X.auth,svMail('ugo'),await svPw('ugo','prima1234'));await c.user.updatePassword('sconosciuta-99');await X.auth.signOut()}));
  await cambia('b5','dopo56789');await fermo(A);ok((await staff('b5')).svn.x===1&&!await A.evaluate(()=>svOk(D().staff.b5)),'5: accesso con password sconosciuta: segnato, non «pronto»');
  await A.evaluate(()=>svFila(async()=>{const X=svAux();const c=await X.auth.signInWithEmailAndPassword(svMail('ugo'),'sconosciuta-99');await c.user.delete()}));
  ok(await A.evaluate(()=>svEnsure('b5'))==='ok'&&await apre('ugo','dopo56789')&&!await apre('ugo','prima1234'),'5: cancellato dalla console, rinasce con la password NUOVA')}

if(fai(6)){await persona('b6','nino');const L=await mk();await rientra(L,'nino','prima1234');await dentro(L,'b6');await L.waitForTimeout(1500);let accesso=0;
  const f=r=>accesso?r.continue():r.fulfill(KO);await L.ctx.route(/securetoken\.googleapis\.com/,f);await L.ctx.route(/accounts:lookup/,f);
  await L.evaluate(()=>fbInit().fs.disableNetwork());await cambia('b6','dopo56789');await fermo(A);
  // il server vero rifiuta la chiave scaduta e Firestore ne chiede una nuova (l'emulatore no: la chiede la prova, a rete ancora chiusa)
  await L.evaluate(async()=>{const u=fbInit().auth.currentUser;(u._delegate||u).stsTokenManager.expirationTime=Date.now()-1000;await u.getIdToken().catch(()=>{});
    await fbInit().fs.enableNetwork();document.dispatchEvent(new Event('visibilitychange'))});
  ok(await wait(L,()=>/La tua password è cambiata/.test(document.querySelector('#app').innerText),null,12000),'6: telefono fermo da più di un\'ora: lo dice subito ('+(await txt(L)).slice(0,50)+')');
  accesso=1;if(await L.$('.sv-in')){await rientra(L,'nino','dopo56789');ok(await dentro(L,'b6'),'6: con la password nuova è di nuovo dentro')}else ok(false,'6: niente schermata per rientrare');await L.ctx.close()}

if(fai(7)){await persona('b7','test7');await pulisci(A);await cambia('b7','',{username:'luca.nuovo'});await fermo(A);
  ok(/nome di prima/.test(await toasts(A)),'7: cambiato solo il nome utente: avviso a chi lo cambia ('+await toasts(A)+')');
  const Z=await mk();const m=await rientra(Z,'test7','prima1234');ok(await dentro(Z,'b7'),'7: col nome di prima e la sua password rientra ('+m+')');
  await Z.evaluate(()=>{S.sv={u:realU().username,p:'prima1234'};return svSave()});await fermo(Z);const Y=await mk();await rientra(Y,'luca.nuovo','prima1234');ok(await dentro(Y,'b7'),'7: riscritta la password nell\'app, entra col nome nuovo');await Z.ctx.close();await Y.ctx.close()}

if(fai(8)){await persona('b8','ada');await persona('b8b','ivo');const T=await mk();await rientra(T,'ada','prima1234');await dentro(T,'b8');await accedi(T,'ivo','prima1234');await dentro(T,'b8b');
  await T.evaluate(async()=>{ls('jona_sv_c',Object.assign(ls('jona_sv_c'),{p:'vecchia'}));await fbInit().auth.signOut()});await T.reload();await wait(T,()=>!!document.querySelector('.sv-in'));
  const t=await txt(T);ok(!/password è cambiata/.test(t)&&await T.evaluate(()=>$('#sv-u').value)==='','8: lo usa un altro: niente «La tua password è cambiata» e nome vuoto ('+t.slice(0,70)+')');
  await rientra(T,'ivo','prima1234');ok(await dentro(T,'b8b'),'8: rientra chi lo stava usando');await T.ctx.close()}
ok(!er.length,'nessun errore '+er.join(' | '));await b.close();
