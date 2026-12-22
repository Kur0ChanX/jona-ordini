import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
export const R='/tmp/claude-0/s/308895995554/scratchpad/revisione';
const V125=fs.readFileSync(R+'/v125.html','utf8');
export const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const CFG={apiKey:'fake-key',authDomain:'demo-jona.firebaseapp.com',projectId:'demo-jona',appId:'1:1:web:1'};
export const mk=async(o={})=>{const c=await b.newContext({viewport:{width:390,height:800},serviceWorkers:'block'});
  await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
  
  await c.addInitScript(cfg=>{localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1'));if(!localStorage.getItem('jona_fb'))localStorage.setItem('jona_fb',JSON.stringify(cfg))},CFG);
  const p=await c.newPage();p.ctx=c;if(o.v125)p.U='http://localhost:8766/index.html';p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return p};
export const U='http://localhost:8765/index.html';
export const log=(k,v)=>console.log(k,typeof v==='string'?v:JSON.stringify(v));
export const wait=(p,f,a,ms=15000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
export const dentro=(p,id,ms=25000)=>wait(p,id=>typeof S!=='undefined'&&S.db&&S.db.kind==='firebase'&&S.db.status().ready&&S.me===id&&!!realU(),id,ms);
export const txt=async p=>(await p.locator('#app').innerText()).replace(/\s+/g,' ').slice(0,260);
export const toasts=p=>p.evaluate(()=>$('#toasts').innerText.replace(/\s+/g,' '));
export const rientra=async(p,u,pw)=>{if(!await p.$('.sv-in')){await p.goto(p.U||U);await wait(p,()=>!!document.querySelector('.sv-in'))}
  await p.evaluate(()=>{$('#toasts').innerHTML=''});await p.fill('#sv-u',u);await p.fill('#sv-p',pw);await p.click('[data-a="svEnter"]');
  await wait(p,()=>/corretti|Bentornato|prima|valido|vale|disattivato|Troppi|connessione/.test($('#toasts').innerText),null,15000);return toasts(p)};
export async function start(){
  for(const u of ['8080/emulator/v1/projects/demo-jona/databases/(default)/documents','9099/emulator/v1/projects/demo-jona/accounts'])await fetch('http://127.0.0.1:'+u,{method:'DELETE'});
  const A=await mk();await A.goto(U);await wait(A,()=>!!document.querySelector('[data-a="formset"][data-v="dev"]'));await A.click('[data-a="formset"][data-v="dev"]');
  for(const [k,v] of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await A.fill('input[data-k="'+k+'"]',v);
  await A.click('[data-a="setupGo"]');await A.waitForTimeout(1200);await A.evaluate(()=>{fbActivate()});await A.waitForTimeout(300);await A.click('#ask-ok');
  await wait(A,()=>S.db&&S.db.kind==='firebase'&&S.db.status().ready&&realU());await A.waitForTimeout(1000);
  await A.evaluate(()=>makeTestData());await wait(A,()=>!!D().staff.test_u1&&!!D().staff.test_u2);await A.waitForTimeout(1200);
  await A.evaluate(()=>svEnsure(S.me,'prova1234'));return A}
export const staff=(A,id)=>A.evaluate(async id=>{const d=(await fbInit().fs.doc('staff/'+id).get({source:'server'})).data();const s=x=>x?String(x).slice(0,6):x;return{pass:s(d.pass),svh:s(d.svh),svu:d.svu,svo:s(d.svo),svn:d.svn&&{p:s(d.svn.p),x:d.svn.x},svs:(d.svs||[]).map(s)}},id);
export const apre=(A,u,pw)=>A.evaluate(([u,pw])=>svFila(async()=>{const X=svAux();await X.auth.setPersistence('none');return!!await svIn(X.auth,svMail(u),await svPw(u,pw))}),[u,pw]);
export const cambia=async(p,id,pw)=>{await p.evaluate(id=>profileSheet(id),id);await p.waitForTimeout(400);await p.fill('.sheet input[data-k="pw"]',pw);await p.fill('.sheet input[data-k="pw2"]',pw);await p.click('.sheet [data-a="psaveProfile"]')};
