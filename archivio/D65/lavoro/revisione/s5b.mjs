import {b,mk,U,log,wait,dentro,txt,toasts,rientra,start,cambia} from './base.mjs';
const A=await start();await cambia(A,'test_u2','prima1234');await A.waitForTimeout(2000);
const L=await mk();log('L',await rientra(L,'test2','prima1234'));await dentro(L,'test_u2');await L.waitForTimeout(2500);
const KO={status:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({error:{code:400,message:'TOKEN_EXPIRED',status:'INVALID_ARGUMENT'}})};
await L.ctx.route(/securetoken\.googleapis\.com/,r=>r.fulfill(KO));await L.ctx.route(/accounts:lookup/,r=>r.fulfill(KO));
L.on('console',m=>/auth|token|permission/i.test(m.text())&&console.log('  c',m.text().slice(0,200)));
await L.evaluate(()=>fbInit().fs.disableNetwork());await cambia(A,'test_u2','dopo56789');await A.waitForTimeout(2000);
log('stato',await L.evaluate(async()=>{const a=fbInit().auth,u=a.currentUser;const x=u._delegate||u;x.stsTokenManager.expirationTime=Date.now()-1000;let e1='ok';try{await u.getIdToken()}catch(e){e1=e.code}return[e1,!!a.currentUser]}));
await L.evaluate(()=>fbInit().fs.enableNetwork());
await A.evaluate(()=>upd('staff','test_u2',{mansione:'PROVA-NUOVA'}));
for(let i=0;i<4;i++){await L.waitForTimeout(4000);log('s'+(i*4+4),await L.evaluate(()=>[S.db.status().err,S.db.status().ready,!!fbInit().auth.currentUser,D().staff.test_u2.mansione]))}
log('schermo',(await txt(L)).slice(0,120));
await L.evaluate(()=>{put('richieste','prova_x',{utenteId:'test_u2',stato:'inviata',creato:Date.now(),items:[]})});await L.waitForTimeout(10000);log('dopo scrittura',(await txt(L)).slice(0,200));log('toast',await toasts(L));
await b.close();
