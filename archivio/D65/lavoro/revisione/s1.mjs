import {b,mk,U,log,wait,dentro,txt,toasts,rientra,start,staff,apre,cambia} from './base.mjs';
const A=await start();
// S1 v125 mista
log('nome',await A.evaluate(()=>D().staff.test_u1.username));
await cambia(A,'test_u1','prima1234');await A.waitForTimeout(2500);log('S1 dopo v126',await staff(A,'test_u1'));
const L=await mk();log('L',await rientra(L,'test1','prima1234'));log('L dentro',await dentro(L,'test_u1'));
await L.waitForTimeout(3000);
const M=await mk({v125:1});log('M125',await rientra(M,'capo','prova1234'));const capo=await A.evaluate(()=>S.me);log('M dentro',[await dentro(M,capo),await M.evaluate(()=>APP_VER)]);
await M.waitForTimeout(1500);
await cambia(M,'test_u1','dopo56789');await M.waitForTimeout(500);
for(let i=0;i<8;i++){await L.waitForTimeout(1500);log(' t'+i,await staff(A,'test_u1'))}
log('svAtt su L',await L.evaluate(()=>[!!svAtt(realU()),svTick.n-Date.now(),svTick.go]));
await L.evaluate(()=>0);await L.reload();log('L riaperto',await dentro(L,'test_u1'));await L.waitForTimeout(6000);
log('S1 dopo riapertura L',await staff(A,'test_u1'));
log('apre nuova / vecchia',[await apre(A,'test1','dopo56789'),await apre(A,'test1','prima1234')]);
const Z=await mk();log('Z nuova',await rientra(Z,'test1','dopo56789'));log('Z vecchia',await rientra(Z,'test1','prima1234'));
log('errs',[A.errs,L.errs,M.errs]);await b.close();
