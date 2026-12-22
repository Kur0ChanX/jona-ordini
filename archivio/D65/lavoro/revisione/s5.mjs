import {b,mk,U,log,wait,dentro,txt,toasts,rientra,start,staff,apre,cambia} from './base.mjs';
const A=await start();await cambia(A,'test_u2','prima1234');await A.waitForTimeout(2000);
const L=await mk();const n2='test2';log('L',await rientra(L,n2,'prima1234'));await dentro(L,'test_u2');await L.waitForTimeout(2500);
let accesso=0,cambio=1,no=0;const KO={status:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({error:{code:400,message:'TOKEN_EXPIRED',status:'INVALID_ARGUMENT'}})};
const f=r=>cambio>accesso?(no++,r.fulfill(KO)):r.continue();
await L.ctx.route(/securetoken\.googleapis\.com/,f);await L.ctx.route(/accounts:lookup/,f);
await L.ctx.route(/accounts:signInWithPassword/,async r=>{const x=await r.fetch();if(x.ok())accesso=2;await r.fulfill({response:x})});
await L.evaluate(()=>fbInit().fs.disableNetwork());
await cambia(A,'test_u2','dopo56789');await A.waitForTimeout(2500);
await L.evaluate(()=>{const u=fbInit().auth.currentUser;(u._delegate||u).stsTokenManager.expirationTime=Date.now()-1000;return fbInit().fs.enableNetwork()});
const st=()=>L.evaluate(async()=>[S.db.status().err,S.db.status().ready,S.db.status().pend,!!fbInit().auth.currentUser,(ls('jona_sv_c')||{}).p===await svPw('test2','dopo56789')]);
for(let i=0;i<6;i++){await L.waitForTimeout(3000);log(' '+(i*3+3)+'s no='+no,await st())}
await L.evaluate(()=>{put('richieste','prova_x',{utenteId:'test_u2',stato:'inviata',creato:Date.now(),items:[]})});
for(let i=0;i<4;i++){await L.waitForTimeout(3000);log(' scr '+(i*3+3)+'s no='+no,await st())}
log('S5 schermo',await txt(L));log('toast',await toasts(L));
await L.reload();await L.waitForTimeout(5000);log('S5 riaperto',await txt(L));
log('S5 nuova',await rientra(L,'test2','dopo56789'));log('dentro',await dentro(L,'test_u2'));await L.waitForTimeout(3000);log('scrittura arrivata',await A.evaluate(async()=>(await fbInit().fs.doc('richieste/prova_x').get({source:'server'})).exists));
log('errs',L.errs);
// S6 accesso cancellato dalla console dopo x:1 con svh vecchio presente
await A.evaluate(()=>{});await cambia(A,'test_u1','prima1234');await A.waitForTimeout(2500);
await A.evaluate(()=>svFila(async()=>{const X=svAux();await X.auth.setPersistence('none');const c=await X.auth.signInWithEmailAndPassword(svMail('test1'),await svPw('test1','prima1234'));await c.user.updatePassword('sconosciuta-99');await X.auth.signOut()}));
await cambia(A,'test_u1','dopo56789');await A.waitForTimeout(3500);log('S6 vecchia',await staff(A,'test_u1'));
await A.evaluate(()=>svFila(async()=>{const X=svAux();const c=await X.auth.signInWithEmailAndPassword(svMail('test1'),'sconosciuta-99');await c.user.delete()}));
log('S6 svTick (svEnsure senza password)',await A.evaluate(()=>svEnsure('test_u1')));log('S6 dopo',await staff(A,'test_u1'));log('S6 nuova/vecchia',[await apre(A,'test1','dopo56789'),await apre(A,'test1','prima1234')]);
// S8 tablet condiviso: chiuso mentre cambia la password di A, ci lavora B
await A.evaluate(()=>svEnsure('test_u1','dopo56789'));
const T=await mk();log('T',await rientra(T,'test2','dopo56789'));await dentro(T,'test_u2');await T.evaluate(()=>logout());await wait(T,()=>!!document.querySelector('.login'));await T.fill('#li-u','test1');await T.fill('#li-p','dopo56789');await T.click('[data-a="doLogin"]');await dentro(T,'test_u1');
await T.evaluate(async()=>{const c=ls('jona_sv_c');ls('jona_sv_c',Object.assign(c,{p:'vecchia'}));await fbInit().auth.signOut()});await T.reload();await T.waitForTimeout(4000);log('S8 schermo per B',await txt(T));log('S8 nome scritto',await T.evaluate(()=>[$('#sv-u').value,ls('jona_me')]));
log('S8 B scrive solo la sua password',await (async()=>{await T.fill('#sv-p','dopo56789x');await T.click('[data-a="svEnter"]');await T.waitForTimeout(2000);return toasts(T)})());
await b.close();
