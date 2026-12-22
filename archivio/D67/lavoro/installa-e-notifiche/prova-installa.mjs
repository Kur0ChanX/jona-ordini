// Prova di installa-app.js su una pagina qualunque. Uso: node prova-installa.mjs [cartella foto]
// Copiandola in un progetto: cambia PAGINA (la pagina dell'app) e NOME. Browser finti: la Home vera si prova solo su telefoni veri.
import http from 'http';import fs from 'fs';import path from 'path';import { fileURLToPath } from 'url';import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const QUI=path.dirname(fileURLToPath(import.meta.url)),PAGINA='esempio.html',NOME='Bottega Prova',FOTO=process.argv[2];
const srv=http.createServer((q,r)=>{const f=path.join(QUI,path.basename(new URL(q.url,'http://x').pathname));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('.js')?'application/javascript':'text/html; charset=utf-8'});r.end(e?'':d)})});await new Promise(ok=>srv.listen(0,ok));
const URLP='http://localhost:'+srv.address().port+'/'+PAGINA,b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[];let rossi=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)rossi++};
const UA={android:'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',samsung:'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36',
 iphone26:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',iphone18:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
 iphoneChrome:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1',instagram:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 390.0',
 pcChrome:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',pcEdge:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0',firefox:'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:143.0) Gecko/20100101 Firefox/143.0'};
const mk=async(ua,mem,larga)=>{const c=await b.newContext({userAgent:UA[ua],viewport:larga||/^pc|fire/.test(ua)?{width:1366,height:800}:{width:390,height:844},deviceScaleFactor:FOTO?2:1});if(mem)await c.addInitScript(m=>{if(!localStorage.getItem('app_inst'))localStorage.setItem('app_inst',JSON.stringify(m))},mem);
  const p=await c.newPage();p.on('pageerror',e=>er.push(ua+': '+e.message));await p.goto(URLP);return p};
const carta=(p,t=4500)=>p.waitForSelector('.ia-carta',{timeout:t}).then(()=>true,()=>false),mem=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('app_inst')||'{}'));
const foto=async(p,n)=>{if(FOTO)await p.screenshot({path:path.join(FOTO,n+'.png')})};
// 1. ogni browser ha la sua strada
for(const [ua,video] of [['android','an'],['iphone26','26'],['iphone18','18'],['iphoneChrome','cr'],['pcChrome','pc'],['pcEdge','pce'],['samsung',''],['instagram',''],['firefox','']]){const p=await mk(ua);const c=await carta(p);if(ua==='android')await foto(p,'carta');
  if(c)await p.click('.ia-carta [data-ia="si"]');await p.waitForTimeout(250);const r=await p.evaluate(()=>({v:(document.querySelector('.gv-volante .gv')||{dataset:{}}).dataset.gv||'',passi:document.querySelectorAll('.ia-foglio li').length,t:document.body.innerText}));
  ok(c&&r.v===video&&(video?true:r.passi>=2),ua+': '+(video?'video «'+video+'»':'passi scritti ('+r.passi+')'));if(/^(android|pcChrome)$/.test(ua)){await p.waitForTimeout(700);await foto(p,'video-'+ua)}
  if(video){await p.click('.gv-chiudi');const m=await mem(p);ok(!await p.$('.gv-volante')&&Math.round((m.poi-Date.now())/36e5)===24,ua+': chiuso il video, torna domani')}await p.context().close()}
// 2. «Non ora»: 1, 3, 7, 30, 30 giorni
{const g=[];for(let n=0;n<5;n++){const p=await mk('android',{n,poi:0});await carta(p);await p.click('.ia-carta [data-ia="no"]');const m=await mem(p);g.push(Math.round((m.poi-Date.now())/864e5));await p.context().close()}ok(g.join()==='1,3,7,30,30','«Non ora»: torna dopo '+g.join(', ')+' giorni')}
// 3. richiesta del browser: un tocco, e se la persona dice no non insiste
for(const esito of ['accepted','dismissed']){const p=await mk('android');await p.evaluate(x=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.chiesto=(window.chiesto||0)+1};e.userChoice=Promise.resolve({outcome:x});dispatchEvent(e);window.ferma=e.defaultPrevented},esito);await carta(p);
  const t=await p.innerText('.ia-carta .pieno');await p.click('.ia-carta .pieno');await p.waitForTimeout(150);const m=await mem(p);ok(t==='Salva l\'app'&&await p.evaluate(()=>window.chiesto===1&&window.ferma)&&(esito==='accepted'?!m.poi:m.n===1),'un tocco ('+esito+')');
  if(esito==='accepted'){await p.evaluate(()=>dispatchEvent(new Event('appinstalled')));ok((await mem(p)).ok>0&&(await p.innerText('#msg')).includes(NOME),'installata: lo dice e non chiede più')}await p.context().close()}
// 4. dove NON deve comparire
{const p=await mk('android',{ok:1});ok(!await carta(p,3500),'già installata: nessuna carta');await p.context().close();
 const q=await mk('android');await q.focus('#cerca');ok(!await carta(q,3500),'mentre si scrive: nessuna carta');await q.context().close();
 const s=await mk('android');await s.evaluate(()=>{window.piena=true});ok(!await carta(s,3500),'l\'app dice «non ora» (puo): nessuna carta');await s.context().close()}
// 5. foglio con 4 schede, tasto indietro, Esc
{const p=await mk('iphone26',{poi:Date.now()+1e10});await p.click('#guida');const n=[];for(const k of ['iphone','android','ipad','pc']){await p.click('.gi-tab[data-v="'+k+'"]');n.push(await p.locator('.ia-foglio li').count());if(k==='android')await foto(p,'foglio')}ok(n.every(x=>x>=2),'4 schede coi passi ('+n+')');
 ok(await p.evaluate(()=>{const s=document.querySelector('.ia-foglio');return s.scrollWidth<=s.clientWidth&&document.documentElement.scrollWidth<=innerWidth}),'niente esce di lato');
 ok(await p.evaluate(()=>InstallaApp.indietro()&&!document.querySelector('.ia-velo')&&!InstallaApp.indietro()),'tasto indietro: chiude il foglio, poi lascia fare all\'app');
 await p.click('#guida');await p.keyboard.press('Escape');ok(!await p.$('.ia-velo')&&await p.evaluate(()=>document.activeElement.id)==='guida','Esc chiude e torna al tasto di prima');
 await p.click('#guida');await p.click('.ia-foglio .gv');ok(/Fermo/.test(await p.innerText('.gv-stato')),'un tocco ferma il video');await p.context().close()}
// 6. i colori dell'app non si mescolano (la pagina d'esempio ha variabili rosse apposta) e niente lampi bianchi
{const p=await mk('android',{poi:Date.now()+1e10});ok(await p.evaluate(()=>{InstallaApp.apri();const s=getComputedStyle(document.querySelector('.ia-foglio'));return s.backgroundColor!=='rgb(255, 0, 0)'&&s.color!=='rgb(255, 0, 0)'}),'colori suoi, non quelli della pagina');
 for(const v of ['an','18','26','cr','pc','pce'])ok(await p.evaluate(v=>{InstallaApp.prova();InstallaApp.chiudiFoglio();InstallaApp.apriVideo(v);const e=document.querySelector('.gv'),G=InstallaApp.scene(v).reduce((a,s)=>a+s[3],0);for(let t=0;t<2*G;t+=100){InstallaApp.fotogramma(e,t);if(![...e.querySelectorAll('.gv-s')].some(g=>+g.getAttribute('opacity')===1))return false}return e.innerHTML.includes('Bottega Prova')},v),'video '+v+': sempre pieno, col nome giusto');await p.context().close()}
ok(!er.length,'nessun errore di pagina '+er.slice(0,3).join(' | '));console.log('rossi',rossi);await b.close();srv.close();process.exit(rossi?1:0);
