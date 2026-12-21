import {b,mk,U,log,wait,dentro,txt,toasts,rientra,start,staff,apre,cambia} from './base.mjs';
const A=await start();
await cambia(A,'test_u1','prima1234');await A.waitForTimeout(2500);
// S2 gestore cambia la password di un altro, accessi non raggiungibili / app chiusa subito
await A.ctx.route(/accounts:signInWithPassword/,r=>r.abort());
await A.evaluate(()=>{$('#toasts').innerHTML=''});await cambia(A,'test_u1','dopo56789');await A.waitForTimeout(1500);log('S2 messaggio al gestore',await toasts(A));
await A.ctx.unroute(/accounts:signInWithPassword/);await A.reload();log('A riaperta',await dentro(A,await A.evaluate(()=>ls('jona_me'))));
for(let i=0;i<4;i++){await A.evaluate(()=>{svTick.n=0;ls('jona_sv_t',null);svTick()});await A.waitForTimeout(1500)}
log('S2 dopo 4 svTick del gestore',await staff(A,'test_u1'));log('S2 attesa segnata',await A.evaluate(()=>!!svAtt(D().staff.test_u1)));
const Z=await mk();log('S2 nuova',await rientra(Z,'test1','dopo56789'));log('S2 vecchia',await rientra(Z,'test1','prima1234'));
log('S2 scheda',await A.evaluate(()=>/Rientro da solo con la password: <b>(.*?)<\/b>/.exec(svOk(D().staff.test_u1)?'Rientro da solo con la password: <b>pronto</b>':'')[1]));
// S3 updatePassword non riesce (dopo che svh e' gia' scritto)
const chiuso=await mk();await A.evaluate(()=>svEnsure('test_u2','prima1234'));await A.waitForTimeout(500);
await cambia(A,'test_u2','prima1234');await A.waitForTimeout(2500);const n2=await A.evaluate(()=>D().staff.test_u2.username);
await A.ctx.route(/accounts:update/,r=>r.abort());await cambia(A,'test_u2','dopo56789');await A.waitForTimeout(2500);await A.ctx.unroute(/accounts:update/);
log('S3 staff',await staff(A,'test_u2'));log('S3 svAtt/svOk',await A.evaluate(()=>[!!svAtt(D().staff.test_u2),svOk(D().staff.test_u2)]));
log('S3 nuova/vecchia apre',[await apre(A,n2,'dopo56789'),await apre(A,n2,'prima1234')]);
log('S3 nuova',await rientra(Z,n2,'dopo56789'));log('S3 vecchia',await rientra(Z,n2,'prima1234'));
// S7 cambio del solo nome utente
await A.evaluate(()=>svEnsure('test_u1','dopo56789'));log('S7 prima',await apre(A,'test1','dopo56789'));
await A.evaluate(()=>profileSheet('test_u1'));await A.waitForTimeout(400);await A.fill('.sheet input[data-k="username"]','luca.nuovo');await A.click('.sheet [data-a="psaveProfile"]');await A.waitForTimeout(2500);
log('S7 staff',await staff(A,'test_u1'));log('S7 nome nuovo',await rientra(Z,'luca.nuovo','dopo56789'));log('S7 nome vecchio',await rientra(Z,'test1','dopo56789'));
log('errs',[A.errs,Z.errs]);await b.close();
