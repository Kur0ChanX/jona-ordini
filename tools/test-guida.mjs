// D66 (v127): carta «Vuoi salvare l'app?», video disegnati e foglio con 4 schede. Va in tools/ con la v127. Senza emulatore.
import { chromium, webkit } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { existsSync } from 'fs';
import { controllaAllineamenti } from './allineamenti.mjs';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),U='http://localhost:8765/index.html',er=[];
const UA={an:'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Mobile Safari/537.36',
  sam:'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36',
  ios:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',
  cr:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/155.0.0.0 Mobile/15E148 Safari/604.1',
  ig:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 400.0',
  pc:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36',
  edge:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36 Edg/155.0.0.0',
  mac:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15',
  ff:'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0'};
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
// v129: iPhone e Mac col motore vero di Safari (WebKit), che c'è solo su GitHub; in locale restano su Chromium
let wk='';try{wk=webkit.executablePath()}catch(e){}
const WK=!!wk&&existsSync(wk),bw=WK?await webkit.launch():null,SAF=['ios','cr','ig','mac'];
if(!WK){if(process.env.CI)ok(false,'WebKit non installato su GitHub');else console.log('SALTATA motore di Safari: WebKit non è su questo computer (gira su GitHub)')}
const mk=async(ua,o={})=>{const c=await (bw&&SAF.includes(ua)?bw:b).newContext({viewport:/Mobile/.test(UA[ua])?{width:390,height:800}:{width:1280,height:800},userAgent:UA[ua],serviceWorkers:'block'});
  await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
  await c.addInitScript(o=>{if(!o.vero)localStorage.setItem('jona_inst_prova','1');if(o.inst&&!localStorage.getItem('jona_inst'))localStorage.setItem('jona_inst',JSON.stringify(o.inst))},o);
  const p=await c.newPage();p.on('pageerror',e=>er.push(ua+': '+e.message));await p.goto(U+(o.q||''));return p};
const wait=(p,f,a,ms=6000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
const carta=(p,ms)=>wait(p,()=>!!document.querySelector('.salva-carta'),null,ms);
const inst=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('jona_inst')||'{}'));
// 1. Android: carta, video, tasto indietro
const A=await mk('an');ok(await carta(A),'Android: la carta compare da sola');
ok(/Vuoi salvare l'app/.test(await A.innerText('.salva-carta'))&&/Guarda come si fa/.test(await A.innerText('.salva-carta')),'Android senza richiesta del browser: propone il video');
await A.click('[data-a="instGo"]');ok(await wait(A,()=>document.querySelector('.gv-volante .gv')?.dataset.gv==='an'),'Android: parte il video giusto');
ok(await A.evaluate(()=>!document.querySelector('.salva-carta')),'col video la carta sparisce');
const t1=await A.innerText('.gv-testo');ok(await wait(A,t=>document.querySelector('.gv-testo').innerText!==t,t1,8000),'il video va avanti da solo');
await A.click('.gv-tel');const f1=await A.innerText('.gv-testo');await A.waitForTimeout(4500);ok(await A.innerText('.gv-testo')===f1&&/Fermo/.test(await A.innerText('.gv-stato')),'un tocco lo ferma');
await A.goBack().catch(()=>{});ok(await wait(A,()=>!document.querySelector('.gv-volante')),'tasto indietro: chiude il video');ok(A.url().includes('index.html'),'e resta nell\'app');
ok((await inst(A)).poi>Date.now()+8e7,'visto il video: torna a chiederlo domani');
// 2. «Non ora»: 1, 3, 7, 30 giorni
const N=await mk('an');await carta(N);for(const g of [1,3,7,30,30]){await N.evaluate(()=>{const c=ls('jona_inst')||{};ls('jona_inst',{...c,poi:0});instCarta()});await N.click('[data-a="instNo"]');const c=await inst(N);ok(Math.round((c.poi-Date.now())/864e5)===g&&await N.evaluate(()=>!document.querySelector('.salva-carta')),'«Non ora»: torna dopo '+g+' giorni')}
await N.reload();ok(!await carta(N,4000),'riaperta subito dopo: niente carta');
// 3. il browser sa installare da solo: un tocco, niente video
const P=await mk('an');await carta(P);await P.evaluate(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.CHIESTO=1;return Promise.resolve()};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)});
ok(/Salva l'app/.test(await P.innerText('.salva-carta [data-a="instGo"]')),'con la richiesta del browser: tasto «Salva l\'app»');await P.click('[data-a="instGo"]');
ok(await wait(P,()=>window.CHIESTO===1)&&!await P.$('.gv-volante'),'apre la finestra del browser, senza video');await P.evaluate(()=>dispatchEvent(new Event('appinstalled')));
ok((await inst(P)).ok>0&&/dalla sua icona/.test(await P.innerText('#toasts')),'installata: lo dice e non chiede più');await P.reload();ok(!await carta(P,4000),'installata: niente carta alla riapertura');
// 4. quale guida per quale telefono
for(const [ua,v] of [['ios','26'],['cr','cr'],['an','an'],['sam',''],['ig',''],['pc','pc'],['edge','pce'],['mac',''],['ff','']]){const p=await mk(ua);await p.evaluate(()=>modLoad('guida'));
  const t=await p.evaluate(()=>Guida.tipoMio());ok(t.video===v,ua+': '+(v?'video '+v:'passi scritti')+' '+JSON.stringify(t));
  await p.evaluate(()=>Guida.apri());await p.waitForTimeout(150);ok(await p.locator('.sheet .ph-ol li').count()>=(ua==='ff'?2:3)&&!!await p.$('.sheet .gv')===!!v,ua+': foglio con i passi'+(v?' e il video':''));await p.context().close()}
// 5. foglio: 4 schede, per aiutare un collega
const F=await mk('ios');await F.evaluate(()=>modLoad('guida').then(()=>Guida.apri()));for(const [k,n] of [['android','Android'],['ipad','iPad'],['pc','computer'],['iphone','']]){await F.click(`[data-a="instDev"][data-v="${k}"]`);
  ok(await F.getAttribute(`[data-v="${k}"]`,'aria-selected')==='true'&&(n?new RegExp('per un '+n).test(await F.innerText('.sheet')):!/Questi passi sono per/.test(await F.innerText('.sheet'))),'scheda '+k)}
ok(await F.evaluate(()=>[...document.querySelectorAll('.gi-tab')].every(x=>x.scrollWidth<=x.clientWidth&&x.offsetHeight>=44)),'schede: scritte intere e tasti grandi');
// niente lampo bianco: a ogni istante c'è una scena piena, anche al primo fotogramma e quando ricomincia
{const p=await mk('an');await p.evaluate(()=>modLoad('guida'));for(const v of ['an','26','cr','pc','pce']){const r=await p.evaluate(v=>{Guida.prova();document.querySelectorAll('.gv-volante').forEach(x=>x.remove());Guida.apriVideo(v);const e=document.querySelector('.gv'),G=Guida.scene(v).reduce((a,s)=>a+s[3],0),op=t=>{Guida.fotogramma(e,t);return[...e.querySelectorAll('.gv-s')].map(g=>+g.getAttribute('opacity'))};
    let male=[];for(let t=0;t<2*G;t+=50)if(!op(t).some(x=>x===1))male.push(t);const a=op(G+1),b=op(G+175);return{male,ultima:a[a.length-1],meta:b[b.length-1]}},v);ok(!r.male.length&&r.ultima>.98&&r.meta>.4&&r.meta<.6,'video '+v+': nessun lampo bianco, l\'ultima scena sfuma sulla prima '+JSON.stringify(r).slice(0,120))}await p.context().close()}
// allineamenti misurati: carta, video che vola, foglio
for(const [ua,ws] of [['an',[360,390]],['ios',[390]],['pc',[1366]]])for(const w of ws){const p=await mk(ua);await p.setViewportSize({width:w,height:844});await carta(p);await p.waitForTimeout(700);
  let g=await controllaAllineamenti(p,{zona:'.salva-carta'});ok(!g.length,ua+' '+w+' px: carta allineata '+JSON.stringify(g).slice(0,260));
  await p.click('[data-a="instGo"]');await wait(p,()=>!!document.querySelector('.gv-volante'));await p.waitForTimeout(700);g=await controllaAllineamenti(p,{zona:'.gv-volante'});ok(!g.length,ua+' '+w+' px: video allineato '+JSON.stringify(g).slice(0,260));
  await p.evaluate(()=>{document.querySelector('.gv-volante')?.remove();Guida.apri()});await p.waitForTimeout(900);g=await controllaAllineamenti(p,{zona:'.sheet'});ok(!g.length,ua+' '+w+' px: foglio allineato '+JSON.stringify(g).slice(0,260));await p.context().close()}
// 6. mai dove non serve
const V=await mk('an',{vero:1});ok(!await carta(V,4500),'altro indirizzo (prove, anteprima): niente carta');
const D=await mk('an',{q:'#demo'});ok(!await carta(D,4500),'demo: niente carta');
const I=await mk('ios');await I.evaluate(()=>{ls('jona_inst',{poi:Date.now()+1e9})});await I.reload();ok(!await carta(I,4000),'rimandata: niente carta');
await I.evaluate(()=>{ls('jona_inst',null);const i=document.createElement('input');i.id='zz';document.body.appendChild(i);i.focus();instCarta()});ok(!await I.$('.salva-carta'),'chi sta scrivendo non viene interrotto');
ok(!er.length,'nessun errore '+er.join(' | '));await b.close();if(bw)await bw.close();
