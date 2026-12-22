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
if(fai(1)){
// 1. telefono personale: disattivata → chiuso, riattivata → riaperto da solo
await persona('b1','luca');const T=await mk();await rientra(T,'luca','prima1234');ok(await dentro(T,'b1'),'1: Luca è dentro col suo telefono');
ok(await legge(T)==='legge','1: da attivo legge i dati');
await azione('stoggle','b1');ok((await staff('b1')).stato==='disattivato','1: il gestore disattiva Luca');await T.waitForTimeout(2500);
console.log('schermata: '+await txt(T));r=await legge(T);ok(r!=='legge','1: disattivato, il telefono di Luca NON legge più i dati ('+r+')');
r=await scrive(T);ok(r!=='scrive','1: e non può più scrivere ('+r+')');
await azione('stoggle','b1');ok((await staff('b1')).stato==='attivo','1: il gestore riattiva Luca');await T.waitForTimeout(3000);
ok(await legge(T)==='legge','1: riattivato, il telefono torna a leggere da solo');
// 2. eliminata: chiuso per sempre
await persona('b2','sara');const V=await mk();await rientra(V,'sara','prima1234');ok(await dentro(V,'b2'),'2: Sara è dentro col suo telefono');
await azione('sdel','b2');ok(!(await staff('b2')),'2: il gestore elimina Sara');await V.waitForTimeout(2500);r=await legge(V);ok(r!=='legge','2: eliminata, il telefono di Sara NON legge più i dati ('+r+')');await V.reload();await V.waitForTimeout(4000);console.log('schermata eliminata, app riaperta: '+await txt(V));
// documenti scritti come amministratore dell'emulatore (le regole non lasciano creare quello di un altro telefono)
const doc=async(id,o)=>{const f={};for(const[k,v]of Object.entries(o))f[k]=typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?{integerValue:String(v)}:{stringValue:v};
  const q=await fetch('http://127.0.0.1:8080/v1/projects/demo-jona/databases/(default)/documents/membri/'+id,{method:'PATCH',headers:{authorization:'Bearer owner','content-type':'application/json'},body:JSON.stringify({fields:f})});if(!q.ok)throw Error('doc '+q.status)};
const okDi=id=>A.evaluate(async id=>{const d=await fbInit().fs.doc('membri/'+id).get({source:'server'});return d.exists?d.data().ok:'manca'},id);
// 3. telefono senza accesso personale (tablet della cucina): l'ultimo che l'ha usato è disattivato, ma il tablet resta collegato
await persona('b3','gino');await doc('tablet',{k:'x',ok:true,sid:'b3',creato:1,ua:'tablet'});await azione('stoggle','b3');await A.waitForTimeout(1500);
ok(await okDi('tablet')===true,'3: il tablet condiviso resta collegato');
const m3=()=>A.evaluate(async()=>(await fbInit().fs.collection('membri').where('sid','==','b3').get({source:'server'})).docs.map(d=>d.data()).filter(x=>x.sv).map(x=>x.ok+'/'+x.fermo).join());
ok(await m3()==='false/true','3: il suo accesso personale invece è chiuso ('+await m3()+')');
// 4. disattivato da una versione vecchia (nessuno ha chiuso l'accesso): ci pensa il controllo da solo
await persona('b4','ada');await A.evaluate(()=>upd('staff','b4',{stato:'disattivato'}));await A.waitForTimeout(800);await A.evaluate(()=>{if(typeof PF!=='undefined')PF.t=0;render()});await A.waitForTimeout(2500);
ok((await A.evaluate(async()=>(await fbInit().fs.collection('membri').where('sid','==','b4').get({source:'server'})).docs.map(d=>d.data()).filter(x=>x.sv).map(x=>x.ok).join()))==='false','4: chi era già disattivato viene chiuso dal controllo da solo');
// 5. accesso personale di Eva con `sid` sbagliato (lo scrivevano le versioni prima della D65: chi usava il tablet): disattivo l'altra persona, Eva resta dentro
await persona('b5','eva');await persona('b6','ugo');const E=await mk();await rientra(E,'eva','prima1234');ok(await dentro(E,'b5'),'5: Eva è dentro col suo telefono');
await A.evaluate(async()=>{const q=await fbInit().fs.collection('membri').where('sid','==','b5').get({source:'server'});for(const d of q.docs)if(d.data().sv)await d.ref.update({sid:'b6'})});
await azione('stoggle','b6');ok((await staff('b6')).stato==='disattivato','5: il gestore disattiva Ugo');await E.waitForTimeout(2000);r=await legge(E);const u6=await A.evaluate(async()=>(await fbInit().fs.collection('membri').where('sid','==','b6').get({source:'server'})).docs.map(d=>d.data().ok+'/'+d.data().fermo).join());ok(/false\/true/.test(u6),'5: e l\'accesso vero di Ugo è chiuso ('+u6+')');ok(r==='legge','5: Eva, attiva, resta dentro anche se il suo accesso portava il nome di Ugo ('+r+')');
// 6. cosa vede chi è chiuso quando riapre l'app, e il rientro vero dopo la riattivazione
await persona('b7','ivo');const I=await mk();await rientra(I,'ivo','prima1234');ok(await dentro(I,'b7'),'6: Ivo è dentro');await azione('stoggle','b7');await I.waitForTimeout(1500);
await I.reload();await I.waitForTimeout(5000);console.log('schermata chiuso, app riaperta: '+await txt(I));
await azione('stoggle','b7');await I.waitForTimeout(4000);console.log('schermata riattivato: '+await txt(I));ok(await dentro(I,'b7',8000),'6: riattivato, Ivo è di nuovo nel suo profilo senza fare niente');
await azione('stoggle','b7');await A.waitForTimeout(1500);const J=await mk();r=await rientra(J,'ivo','prima1234');ok(/disattivato/.test(r),'6: disattivato e telefono nuovo: legge il motivo vero ('+r+')');
// 7. Google: vale `ggu` del profilo, non `sid`
await persona('b8','leo');await persona('b9','mia');await A.evaluate(()=>upd('staff','b9',{gg:'mia@gmail.com',ggu:'gmia'}));await doc('gmia',{k:'x',ok:true,gg:true,sid:'b8',mail:'mia@gmail.com',creato:1});
await azione('stoggle','b8');await A.waitForTimeout(1500);ok(await okDi('gmia')===true,'7: disattivo Leo, il Google di Mia (col nome di Leo) resta aperto');
await azione('stoggle','b9');await A.waitForTimeout(1500);ok(await okDi('gmia')===false,'7: disattivo Mia, il suo Google si chiude');
await azione('stoggle','b9');await A.waitForTimeout(1500);ok(await okDi('gmia')===true,'7: riattivo Mia, il suo Google si riapre');
await azione('sdel','b9');await A.waitForTimeout(1500);ok(await okDi('gmia')==='manca','7: elimino Mia, il suo Google non c\'è più');
}
if(fai(2)){
// 7b. accesso che non si apre (password sconosciuta): l'app ci prova una volta, non a ogni apertura
await persona('e1','max');await A.evaluate(()=>upd('staff','e1',{svh:'sbagliata',svn:null,svo:null}));await A.waitForTimeout(500);let giri=0;const conta=q=>{if(/signInWithPassword/.test(q.url())&&/max/.test(q.postData()||''))giri++};A.on('request',conta);
await azione('stoggle','e1');await A.waitForTimeout(1500);const primo=giri;for(let i=0;i<2;i++){await A.evaluate(()=>{PF.t=0;render()});await A.waitForTimeout(1500)}A.off('request',conta);ok(primo===1&&giri===1,'7b: accesso che non si apre: un tentativo, poi basta ('+primo+', '+giri+')');
const tocca=async(u,id)=>{await A.evaluate(([u,id])=>{const b=document.createElement('button');b.dataset.a='phChiudi';b.dataset.u=u;b.dataset.id=id;document.querySelector('#app').append(b);b.click();b.remove()},[u,id]);await wait(A,()=>[...document.querySelectorAll('.sh-t')].some(e=>/Scollegare/.test(e.innerText)),null,5000);await A.evaluate(()=>[...document.querySelectorAll('#ask-ok')].pop().click());await A.waitForTimeout(1200)};
await A.evaluate(()=>{delete MPL.e1;mpRow('e1')});await A.waitForTimeout(900);const eid=await A.evaluate(()=>(/data-id="([^"]+)"/.exec(mpRow('e1'))||[])[1]||'');if(eid)await tocca('e1',eid);
ok(eid&&await A.evaluate(async id=>(await fbInit().fs.doc('membri/'+id).get({source:'server'})).data().ok,eid)===false,'7b: ma nella sua scheda c\'è il tasto, e il gestore lo scollega');
// 8. telefono approvato a mano, senza accesso personale: decide il gestore
const link=await A.evaluate(()=>inviteLink());
const okDi2=id=>A.evaluate(async id=>{const d=await fbInit().fs.doc('membri/'+id).get({source:'server'});return d.exists?d.data().ok:'manca'},id);
const aMano=async(id,nome)=>{const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36',serviceWorkers:'block'});await c.addInitScript(()=>localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1')));
  await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'})); // mai la configurazione vera
  const p=await c.newPage();p.ctx=c;p.on('pageerror',e=>er.push(e.message));await p.goto(link);await wait(p,()=>typeof S!=='undefined'&&S.db&&S.db.kind==='firebase'&&S.db.status().wait==='attesa');const uid=await p.evaluate(()=>fbInit().auth.currentUser.uid);
  for(let i=0;i<20&&await okDi2(uid)==='manca';i++)await A.waitForTimeout(250);
  await A.evaluate(([uid,id])=>fbInit().fs.doc('membri/'+uid).update({ok:true,sid:id,visto:Date.now()}),[uid,id]);await dentro(p,id);p.uid=uid;return p};
await persona('c1','teo');const M1=await aMano('c1');ok(await legge(M1)==='legge','8: Teo è dentro con un telefono approvato a mano');
let q=await azione('stoggle','c1','lascia');ok(/Scollegare anche il telefono/.test(q)&&/Android/.test(q)&&/Lascia collegato/.test(q),'8: disattivo Teo, l\'app chiede del suo telefono ('+q.slice(0,190)+')');
ok(await legge(M1)==='legge','8: «Lascia collegato»: il telefono resta collegato');
await A.evaluate(()=>{delete MPL.c1;mpRow('c1')});await A.waitForTimeout(900);ok(await A.evaluate(()=>/Scollega questo telefono/.test(mpRow('c1'))),'8: nella scheda di Teo c\'è il tasto per chiuderlo dopo');
await A.evaluate(uid=>{const b=document.createElement('button');b.dataset.a='phChiudi';b.dataset.u='c1';b.dataset.id=uid;document.querySelector('#app').append(b);b.click();b.remove()},M1.uid);await A.waitForTimeout(900);if(await A.$('#ask-ok'))await A.click('#ask-ok');await A.waitForTimeout(1200);
r=await legge(M1);ok(r!=='legge','8: tocco «Scollega questo telefono»: non legge più ('+r+')');await M1.reload();await M1.waitForTimeout(3500);console.log('schermata a mano chiuso: '+await txt(M1));
await azione('stoggle','c1');await A.waitForTimeout(1500);r=await legge(M1);ok(r==='legge','8: riattivo Teo, il telefono torna da solo ('+r+')');
await persona('c2','pia');const M2=await aMano('c2');q=await azione('sdel','c2','chiudi');await A.waitForTimeout(1200);r=await legge(M2);ok(!(await staff('c2'))&&r!=='legge','8: elimino Pia e chiudo il suo telefono: non legge più ('+r+') '+(r==='legge'?q+' '+await toasts(A):''));
await persona('c4','rea');const M3=await aMano('c4'),M4=await aMano('c4');
await A.evaluate(()=>{const b=document.createElement('button');b.dataset.a='stoggle';b.dataset.u='c4';document.querySelector('#app').append(b);b.click();b.remove()});const viste=[];
for(let i=0;i<60&&viste.length<2;i++){await A.waitForTimeout(60);if(await A.evaluate(n=>{const k=[...document.querySelectorAll('#ask-ok')].pop();if(!k||k.dataset.fatto)return 0;k.dataset.fatto=1;(n?k:k.parentElement.querySelector('[data-a="closeSheet"]')).click();return 1},viste.length))viste.push(i)}
await A.waitForTimeout(1500);const du=[await legge(M3),await legge(M4)];ok(viste.length===2&&du.filter(x=>x==='legge').length===1,'8: due telefoni, due domande di fila: uno lasciato e uno chiuso ('+du.join()+')');
// 9. senza rete: eliminare si ferma e lo dice; disattivare si completa al ritorno della rete
await persona('c3','noa');const N=await mk();await rientra(N,'noa','prima1234');await dentro(N,'c3');await A.ctx.setOffline(true);await A.waitForTimeout(500);await pulisci(A);
const u3=await A.evaluate(()=>!!D().staff.c3);await azione('stoggle','c3');await A.waitForTimeout(500);await A.ctx.setOffline(false);for(let i=0;i<30&&await legge(N)==='legge';i++)await N.waitForTimeout(500);r=await legge(N);ok(u3&&r!=='legge','9: disattivata senza rete, al ritorno della rete il telefono si chiude ('+r+')');
// 10. fine stagione: tutti chiusi in un colpo, il gestore no
await persona('d1','uno');await persona('d2','due');const F1=await mk();await rientra(F1,'uno','prima1234');await dentro(F1,'d1');await azione('endSeason','');await A.waitForTimeout(4000);
const att=await A.evaluate(async()=>(await fbInit().fs.collection('membri').where('sv','==',true).get({source:'server'})).docs.map(d=>d.data()).filter(x=>x.ok!==false).map(x=>(D().staff[x.sid]||{}).username||x.sid));
r=await legge(F1);ok(r!=='legge'&&att.every(x=>x==='capo'),'10: fine stagione, restano aperti solo i gestori ('+att.join()+', '+r+')');
}
ok(await legge(A)==='legge','il telefono del gestore continua a leggere');
ok(!er.length,'nessun errore in pagina '+er.slice(0,2).join(' | '));await b.close();process.exit();
