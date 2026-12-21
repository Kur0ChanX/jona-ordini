import {b,mk,U,log,wait,dentro,txt,toasts,rientra,start,staff,apre,cambia} from './base.mjs';
const A=await start();const capo=await A.evaluate(()=>S.me);
for(const id of ['test_u1','test_u2']){await cambia(A,id,'prima1234');await A.waitForTimeout(2000)}
const [n1,n2]=await A.evaluate(()=>[D().staff.test_u1.username,D().staff.test_u2.username]);
const finto=(p,s)=>p.evaluate(s=>{window.ggFinto={sub:'g-'+s,email:s+'@gmail.com',email_verified:true}},s);
// S4 tablet condiviso: Google del dipendente, Esci, entra il capo con la password, Esci, di nuovo Google del dipendente
const T=await mk({v125:1});log('T',await rientra(T,n1,'prima1234'));await dentro(T,'test_u1');await T.waitForTimeout(1500);
await finto(T,'luca');await T.evaluate(()=>ggLink());await T.waitForTimeout(3000);log('collega',await toasts(T));
await T.evaluate(()=>logout());await wait(T,()=>!!document.querySelector('.login'));
await finto(T,'luca');await T.click('.login [data-a="ggEnter"]');await T.waitForTimeout(3500);log('T google 1 → ',await T.evaluate(()=>[S.me,fbInit().auth.currentUser.email]));await dentro(T,'test_u1');await T.waitForTimeout(1500);
await T.evaluate(()=>logout());await wait(T,()=>!!document.querySelector('.login'));await T.fill('#li-u','capo');await T.fill('#li-p','prova1234');await T.click('[data-a="doLogin"]');await T.waitForTimeout(3000);log('ora ci lavora',await T.evaluate(()=>[S.me===D().staff[S.me].id&&D().staff[S.me].ruolo]));
await T.evaluate(()=>logout());
const Z=await mk({v125:1});await Z.goto(Z.U);await wait(Z,()=>!!document.querySelector('.sv-in'));await finto(Z,'luca');await Z.click('[data-a="ggEnter"]');await Z.waitForTimeout(4500);
log('S4 telefono nuovo, Google di Luca → profilo',await Z.evaluate(()=>[S.me,realU()&&realU().ruolo,realU()&&realU().username]));
log('v',await Z.evaluate(()=>APP_VER));await b.close();process.exit(0);
const L=await mk();log('L',await rientra(L,n2,'prima1234'));await dentro(L,'test_u2');await L.waitForTimeout(2500);
await L.ctx.setOffline(true);await cambia(A,'test_u2','dopo56789');await A.waitForTimeout(2500);
const KO={status:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({error:{code:400,message:'TOKEN_EXPIRED',status:'INVALID_ARGUMENT'}})};
await L.ctx.route(/securetoken\.googleapis\.com/,r=>r.fulfill(KO));await L.ctx.route(/accounts:lookup/,r=>r.fulfill(KO));
await L.evaluate(()=>{const u=fbInit().auth.currentUser;(u._delegate||u).stsTokenManager.expirationTime=Date.now()-1000});
await L.ctx.setOffline(false);await L.evaluate(()=>fbInit().fs.disableNetwork().then(()=>fbInit().fs.enableNetwork()));await L.waitForTimeout(6000);
log('S5 dopo',await L.evaluate(()=>[S.db.status().err,S.db.status().ready,!!fbInit().auth.currentUser,(ls('jona_sv_c')||{}).p===D().staff.test_u2.svh]));log('S5 schermo',await txt(L));
await L.evaluate(()=>{put('richieste','prova_x',{utenteId:'test_u2',stato:'inviata',creato:Date.now(),items:[]})});await L.waitForTimeout(3000);log('S5 dopo una scrittura',await txt(L));log('S5 toast',await toasts(L));
await L.waitForTimeout(15000);log('S5 dopo 15 s',await txt(L));
await L.reload();await L.waitForTimeout(5000);log('S5 riaperto',await txt(L));
log('errs',[A.errs,T.errs,L.errs]);await b.close();
