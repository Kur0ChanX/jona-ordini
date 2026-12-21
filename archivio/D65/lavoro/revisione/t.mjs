import {b,mk,U,log,wait,dentro,txt,toasts,rientra,start} from './base.mjs';
const A=await start();const M=await mk({v125:1});M.on('console',m=>console.log('  c',m.text().slice(0,300)));M.on('requestfailed',r=>console.log('  rf',r.url().slice(0,120)));
log('M125',await rientra(M,'capo','prova1234'));await M.waitForTimeout(3000);log('t',await toasts(M));await b.close();
