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

const W=ms=>pg.waitForTimeout(ms);const cl=async(sel)=>{await pg.evaluate(s=>{const top=sheets.length?sheets[sheets.length-1].el:document;const e=top.querySelector(s);if(!e)throw Error('manca '+s);e.click()},sel);await W(450)};
const prem=a=>pg.evaluate(a=>[...sheets[sheets.length-1].el.querySelectorAll(`[data-a="${a}"]`)].filter(e=>e.getAttribute('aria-pressed')==='true').map(e=>e.innerText.trim()).join(','),a);
try{await pg.evaluate(()=>{document.querySelector('[data-a="viewAs"][data-v="gm"]').click()});await W(300);await pg.evaluate(()=>{S.tab='fornitori';render()});await W(300);
await cl('[data-a="brOpen"]');await W(900);await cl('[data-a="brV"][data-v="inv"]');await cl('[data-a="brNew"]');
console.log('formato di partenza',await prem('brfCl'));await cl('[data-a="brfCl"][data-v="100"]');console.log('dopo 100 cl:',await prem('brfCl'));
console.log('aperta di partenza',await prem('brfAp'));await pg.evaluate(()=>{[...sheets[sheets.length-1].el.querySelectorAll('[data-a="brfAp"]')].find(e=>/⅓/.test(e.innerText)).click()});await W(450);console.log('dopo ⅓:',await prem('brfAp'));}catch(e){console.log('bar',e.message.slice(0,160))}
try{await pg.evaluate(()=>{while(sheets.length)closeSheet(true);S.tab='storico';render()});await W(300);await cl('[data-a="rpOpen"]');await W(600);
const righe=()=>pg.evaluate(()=>[...sheets[sheets.length-1].el.querySelectorAll('[data-a="rpProd"]')].map(e=>e.innerText.trim()).join(' | '));console.log('prodotti:',await righe());await cl('[data-a="rpProd"]');console.log('dopo il tocco:',await righe(),'· filtro',await pg.evaluate(()=>rpState().q));}catch(e){console.log('report',e.message.slice(0,160))}
console.log('eventi',ev.join(' / ').slice(0,300));await b.close();srv.close();
