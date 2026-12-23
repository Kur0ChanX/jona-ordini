// Robot del giro: tocca ogni tasto (data-a) una volta per ruolo, dati finti, rete bloccata. Uso: node robot.mjs <ruolo> <parte>/<parti> <secondi> <uscita.json>
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import http from 'http';import fs from 'fs';import path from 'path';
const [,,ROLE,PART,SEC,OUT]=process.argv;const [pi,pn]=PART.split('/').map(Number);const FINE=Date.now()+SEC*1000;
const R='/home/user/jona-ordini',T={'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/json','.mp4':'video/mp4','.png':'image/png'};
const srv=http.createServer((q,r)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const URL0=`http://localhost:${srv.address().port}/index.html`;
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',locale:'it-IT',timezoneId:'Europe/Rome'});
await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='localhost'){ext.add(u.hostname);return r.abort()}if(u.pathname.endsWith('/firebase-config.js'))return r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'});return r.continue()});
const ext=new Set();let ev=[];
await ctx.addInitScript(()=>{window.__f=[];window.open=u=>{__f.push('apre '+String(u).slice(0,60));return null};window.print=()=>__f.push('stampa');navigator.share=async d=>{__f.push('condividi')};navigator.canShare=()=>true;navigator.clipboard&&(navigator.clipboard.writeText=async()=>{__f.push('copia')})});
const pg=await ctx.newPage();pg.setDefaultTimeout(8000);
pg.on('pageerror',e=>ev.push('ERRORE '+e.message));pg.on('console',m=>{const t=m.text();if(/ERR_|Failed to load|Failed to fetch|NetworkError/.test(t))return;if(m.type()==='error')ev.push('console '+t.slice(0,200));if(m.type()==='warning'&&/Error/.test(t))ev.push('avviso '+t.slice(0,240))});
pg.on('filechooser',()=>ev.push('· scelta file'));pg.on('dialog',d=>{ev.push('· finestra '+d.type());d.dismiss().catch(()=>{})});pg.on('download',()=>ev.push('· scarica'));
const w=ms=>pg.waitForTimeout(ms);
await pg.goto(URL0);await pg.click('[data-a="formset"][data-v="dev"]');
for(const [k,v] of [['nome','Mario'],['cognome','Rossi'],['username','mario'],['pw','password123'],['pw2','password123']])await pg.fill(`input[data-k="${k}"]`,v);
await pg.click('[data-a="setupGo"]');await pg.waitForSelector('.testbar');await w(300);
const VUOTO=!!process.env.VUOTO;if(!VUOTO){await pg.evaluate(()=>makeTestData());await w(900);}
await pg.evaluate(async()=>{await funzSet('agenda',true);await funzSet('hotel',true);await funzSet('proponi',true);await put('config','agenda_'+today().slice(0,7),{tipo:'agenda',e:{giro:{t:'Gruppo di prova',g:today(),h:'20:00',da:S.me.id,ts:now()}}})});await w(400);
// dati in più: ordini aperti, spediti, ricevuti con differenze, chat, vino, bar (forme prese da test-report, test-bolla, test-v27)
if(!VUOTO)await pg.evaluate(async()=>{const ago=(d,h=10)=>{const x=new Date();x.setHours(h,0,0,0);x.setDate(x.getDate()-d);return x.getTime()};
 const L=(pid,nome,unita,prezzo,qta,da)=>({key:pid,pid,nome,codice:'',unita,prezzo,qta,da:da.map(([n,r,q])=>({n,r,q}))});
 const O=(id,d,items,x={})=>put('ordini',id,Object.assign({fornitoreId:'mariano',fornitoreNome:'F.lli Mariano',stato:'inviato',items,richieste:[],creato:ago(d,9),inviato:ago(d),inviatoDa:S.me,metodo:''},x));
 await O('gr_1',1,[L('mar17','Zucchine','kg',2.5,6,[['Luca Bianchi','cucina',6]]),L('mar12','Basilico','pz',0.8,5,[['Anna Verdi','sala',5]])]);
 await O('gr_2',5,[L('mar17','Zucchine','kg',2.5,6,[['Luca Bianchi','cucina',6]])],{ricevuto:ago(4),ricevutoDa:S.me,ricevutoNome:'Mario Rossi',differenze:1,ricezione:{righe:[{nome:'Zucchine',codice:'',unita:'kg',qta:6,arr:5,motivo:'quantita'}],note:'',foto:''}});
 await O('gr_3',9,[L('mar03','Melone retato','pz',3,2,[['Anna Verdi','sala',2]])]);
 await O('gr_4',0,[L('mar17','Zucchine','kg',2.5,50,[['Luca Bianchi','cucina',50]])],{stato:'aperto'});
 const io=S.me.id;await put('messaggi','m1',{c:'tutti',da:io,t:'Stasera 80 coperti',creato:now()-6e5}).catch(()=>{});await put('messaggi','m2',{c:'tutti',da:'u_prova',t:'Va bene',creato:now()-3e5}).catch(()=>{});
 await put('config','cantina',{v:{v1:{n:'Vermentino di prova',cant:'Cantina finta',ann:'2024',tipo:'bianco',q:5,min:2,pv:30,pc:12}}}).catch(()=>{});
});await w(400);
const SNAP=await pg.evaluate(()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage[k]]))));
const impr=()=>pg.evaluate(()=>{let h=0;const s=document.body.innerHTML.replace(/<div class="toast[\s\S]*?<\/div>/g,'');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;let l=0;const t=JSON.stringify(localStorage);for(let i=0;i<t.length;i++)l=(l*31+t.charCodeAt(i))|0;return{h,l,n:sheets.length,f:__f.length,sy:scrollY,ae:document.activeElement?.tagName+(document.activeElement?.dataset?.k||'')}}).catch(()=>null);
const base=async tab=>{await pg.evaluate(s=>{localStorage.clear();for(const [k,v] of Object.entries(JSON.parse(s)))localStorage[k]=v},SNAP).catch(()=>{});await pg.goto(URL0);await pg.waitForFunction(()=>typeof S!=='undefined'&&S.me&&!S.splash&&document.querySelector('.testbar'),null,{timeout:9000});
 await pg.evaluate(r=>document.querySelector(`[data-a="viewAs"][data-v="${r}"]`).click(),ROLE);await w(120);await pg.evaluate(t=>{S.tab=t;render()},tab);await w(160)};
const lista=()=>pg.evaluate(()=>{const top=sheets.length?sheets[sheets.length-1].el:document;const o=[];const seen={};for(const e of top.querySelectorAll('[data-a]')){if(e.closest('.testbar'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(e).visibility==='hidden')continue;const v=e.dataset.v||e.dataset.t||e.dataset.k||'';const a=e.dataset.a+(v&&v.length<13&&!/\d{3}|[A-Z].*[a-z].*[A-Z0-9]/.test(v)?'|'+v:'');seen[a]=(seen[a]||0)+1;if(seen[a]>1)continue;o.push({a,t:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,40),sel:e.getAttribute('aria-current')||e.getAttribute('aria-selected')||e.getAttribute('aria-pressed')||'',dis:!!e.disabled})}return o});
const tocca=a=>pg.evaluate(a=>{const top=sheets.length?sheets[sheets.length-1].el:document;const e=[...top.querySelectorAll(`[data-a="${a.split('|')[0]}"]`)].find(e=>(!a.includes('|')||[e.dataset.v,e.dataset.t,e.dataset.k].includes(a.split('|')[1]))&&!e.closest('.testbar')&&e.getBoundingClientRect().width);if(!e)return false;e.click();return true},a).catch(()=>true);
await base('home');const tabs=(await pg.$$eval('nav [data-a="tab"]',a=>a.map(x=>x.dataset.v)));
const mie=tabs.filter((_,i)=>i%pn===pi);
const SALTA=new Set(['tab','viewAs',...(pi>0||ROLE==='dev'?['news','chatOpen','notifs','jonaOpen','agOpen','htOpen']:[]),...(pi>0?['meMenu']:[])]);const visti={},ris=[];const coda=mie.map(t=>({tab:t,via:[]}));let sporco=true,corrente='';let fuori='finito';
const vai=async(tab,via)=>{const k=tab+'>'+via.join('>');if(sporco||k!==corrente){if(sporco)await base(tab);else{await pg.evaluate(t=>{while(sheets.length)closeSheet(true);S.tab=t;render()},tab);await w(100)}for(const a of via){await tocca(a);await w(230)}}corrente=k;sporco=false};
while(coda.length){const {tab,via}=coda.shift();
 try{await vai(tab,via);const L=await lista();
  for(const x of L){if(SALTA.has(x.a.split('|')[0])||visti[x.a]||x.dis)continue;if(Date.now()>FINE){fuori='tempo scaduto';coda.length=0;break}visti[x.a]=1;
   await vai(tab,via);ev=[];const p=await impr();const ok=await tocca(x.a);if(!ok){ris.push({tab,via,...x,esito:'non trovato al ritorno'});sporco=true;continue}
   await w(330);const q=await impr();const st=await pg.evaluate(()=>({f:__f.slice(),toast:[...document.querySelectorAll('#toasts .toast')].map(t=>t.className.replace('toast','').replace(' in','').trim()+':'+t.textContent.slice(0,140)),n:sheets.length})).catch(()=>({f:['ricarica'],toast:[],n:0}));
   const ferma=p&&q&&p.h===q.h&&p.l===q.l&&p.n===q.n&&p.f===q.f&&p.sy===q.sy&&p.ae===q.ae&&!st.toast.length&&!ev.length;
   ris.push({tab,via,a:x.a,t:x.t,sel:x.sel,esito:ferma?'nessun effetto':'ok',ev:[...ev],toast:st.toast,f:p?st.f.slice(p.f):st.f});
   if(via.length<5&&q&&p&&(q.n>p.n||(q.n===p.n&&q.h!==p.h&&q.n>0)||(via.length<3&&q.h!==p.h)))coda.push({tab,via:[...via,x.a]});
   corrente='';sporco=!p||!q||q.l!==p.l||st.f.includes('ricarica');await pg.evaluate(()=>document.querySelectorAll('#toasts .toast').forEach(t=>t.remove())).catch(()=>{});
   if(ris.length%10===0)fs.writeFileSync(OUT,JSON.stringify({ROLE,PART,mie,fuori:'in corso',ris,ext:[...ext]}));}
 }catch(e){ris.push({tab,via,a:'(robot)',esito:'robot: '+String(e.message).split('\n')[0].slice(0,160)});sporco=true}}
fs.writeFileSync(OUT,JSON.stringify({ROLE,PART,mie,fuori,ris,ext:[...ext]}));console.log(ROLE,PART,mie.join(','),fuori,'tasti',ris.length);
await b.close();srv.close();
