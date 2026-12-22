// D66 (v127): le notifiche si propongono nel momento giusto, insistono e non bloccano mai. Va in tools/ con la v127. Senza emulatore: database e servizio push finti.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { controllaAllineamenti } from './allineamenti.mjs';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[],fuori=new Set();
const PC='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36',AN='Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Mobile Safari/537.36',IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';
const t0=Date.now(),ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m+(process.env.TEMPI?' · '+((Date.now()-t0)/1000).toFixed(1)+' s':''));if(!c)process.exitCode=1};
const mk=async(o={})=>{const c=await b.newContext({viewport:o.ua===PC?{width:1366,height:844}:{width:390,height:844},deviceScaleFactor:process.env.FOTO?2:1,userAgent:o.ua||AN,serviceWorkers:'block'}),inv=[];
  // niente internet: tutto ciò che non è finto qui sotto si ferma (la prova non deve mai parlare coi server veri)
  await c.route(u=>u.hostname!=='localhost',r=>{if(process.env.FOTO&&/^fonts\./.test(new URL(r.request().url()).hostname))return r.continue();fuori.add(new URL(r.request().url()).hostname);return r.abort()});
  await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
  await c.route('https://jona-notifiche.jona-ristorante-by-ynoy-corp.workers.dev/**',r=>{const u=r.request().url(),h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(o.giu)return r.abort();
    if(u.endsWith('/chiave'))return r.fulfill({headers:h,json:{chiave:'BElx'.repeat(21)+'AAA'}});if(r.request().method()==='POST')inv.push(r.request().postDataJSON());return r.fulfill({headers:h,json:{inviati:1}})});
  await c.addInitScript(o=>{window.__chiesto=0;window.__per=o.per||'default';if(!('Notification' in window))window.Notification=function(){};if(!('PushManager' in window))window.PushManager=function(){};
    Object.defineProperty(Notification,'permission',{configurable:true,get:()=>window.__per});
    Notification.requestPermission=async()=>{window.__chiesto++;await new Promise(r=>setTimeout(r,150));if(window.__per==='default'&&o.dice&&o.dice!=='default')window.__per=o.dice;return window.__per};
    let sub=null;const pm={getSubscription:async()=>sub,subscribe:async()=>sub={endpoint:'https://push.finto/'+Math.random(),unsubscribe:async()=>{sub=null;return true},toJSON(){return{endpoint:this.endpoint,keys:{}}}}};
    Object.defineProperty(navigator,'serviceWorker',{configurable:true,get:()=>({ready:Promise.resolve({pushManager:pm}),register:async()=>({}),addEventListener(){},controller:null,getRegistrations:async()=>[]})});
    localStorage.setItem('jona_inst',JSON.stringify({poi:Date.now()+1e10}));for(const [k,v] of Object.entries(o.mem||{}))if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v))},{per:o.per,dice:o.dice,mem:o.mem});
  const p=await c.newPage();p.inv=inv;p.on('pageerror',e=>er.push(e.message));await p.goto('http://localhost:8765/index.html');
  await p.click('[data-a="formset"][data-v="dev"]');for(const [k,v] of Object.entries({nome:'Luca',cognome:'Prova',username:'luca',pw:'prova1234',pw2:'prova1234'}))await p.fill('input[data-k="'+k+'"]',v);
  await p.click('[data-a="setupGo"]');await p.waitForSelector('.testbar');
  await p.evaluate(()=>{const doc={};let cb=null;const giro=()=>cb&&cb({docs:Object.entries(doc).map(([id,d])=>({id,data:()=>d}))});window.__doc=doc;
    const vuota=()=>{const q={where:()=>q,orderBy:()=>q,limit:()=>q,get:async()=>({docs:[],empty:true,size:0,exists:false,data:()=>null}),onSnapshot:()=>()=>{},doc:()=>({...q,set:async()=>{},update:async()=>{},delete:async()=>{}}),add:async()=>({})};return q};
    const push={doc:id=>({set:async d=>{doc[id]=d;giro()},delete:async()=>{delete doc[id];giro()}}),onSnapshot:f=>{cb=f;setTimeout(giro,50);return()=>{}}};
    window.fbInit=()=>({auth:{currentUser:{uid:'finto',isAnonymous:true,providerData:[],getIdToken:async()=>''}},fs:{collection:n=>n==='push'?push:vuota(),doc:()=>vuota()}});
    const st=S.db.status?S.db.status():{};S.db.status=()=>({...st,ready:true,pend:0});S.db.kind='firebase';pushWatch();render()});
  await p.waitForTimeout(300);return p};
const wait=(p,f,a,ms=5000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
const attive=p=>wait(p,()=>pushActive()&&!!__doc[JSON.parse(localStorage.getItem('jona_push'))]);
const carta=p=>p.evaluate(()=>document.querySelector('.push-ask')?.innerText||'');
const fermo=p=>p.waitForFunction(()=>{const e=document.querySelector('.sheet'),y=e?Math.round(e.getBoundingClientRect().top):0,u=window.__y===y;window.__y=y;return u&&document.getAnimations().every(a=>a.playState!=='running'||a.effect.getTiming().iterations===Infinity)},null,{polling:200,timeout:6000}).catch(()=>{});
// 1. il tocco giusto: attive, salvate, notifica vera subito
const A=await mk({dice:'granted'});ok(/Tocca «Attiva», poi «Consenti»/.test(await carta(A)),'la carta dice cosa toccare');
await A.dblclick('.push-ask [data-a="pushOn"]');ok(await attive(A),'«Attiva»: iscritto e salvato');ok(await A.evaluate(()=>__chiesto)===1,'due tocchi veloci: una domanda sola');
ok(await wait(A,()=>!document.querySelector('.push-ask')),'accese: la carta sparisce');for(let i=0;i<30&&!A.inv.length;i++)await A.waitForTimeout(200);ok(A.inv.length===1&&A.inv[0].titolo==='Notifiche accese','arriva subito una notifica vera, una sola');
// 2. spente apposta: non si riaccendono da sole
await A.evaluate(()=>pushOff());await A.waitForTimeout(400);await A.evaluate(()=>{pushRiprendi.n=0;pushWatch();render()});await A.waitForTimeout(700);
ok(await A.evaluate(()=>!localStorage.getItem('jona_push')||localStorage.getItem('jona_push')==='null'),'spente dal profilo: restano spente');ok(!await carta(A),'e per 7 giorni non insiste');
// 3. domanda chiusa, no, senza rete
const C=await mk({dice:'default'});await C.click('.push-ask [data-a="pushOn"]');ok(await wait(C,()=>/Non ancora attive/.test(document.querySelector('#toasts').innerText))&&!await C.$('.sheet'),'domanda chiusa senza scegliere: lo dice, niente «bloccate»');ok(!!await carta(C),'e si può riprovare');
const D=await mk({dice:'denied'});await D.click('.push-ask [data-a="pushOn"]');ok(await wait(D,()=>!!document.querySelector('.sheet')),'«Non consentire»: si apre la guida');await D.evaluate(()=>{while(sheets.length)closeSheet(true);render()});ok(/bloccate/.test(await carta(D)),'poi la carta spiega come sbloccarle');
const tab=await D.evaluate(()=>S.tab);await D.locator('[data-a="tab"]:not([aria-current="page"])').first().click();ok(await wait(D,t=>S.tab!==t,tab)&&!await D.$('.wall'),'col «no» l\'app resta tutta usabile');
const G=await mk({dice:'granted',giu:true});await G.click('.push-ask [data-a="pushOn"]');ok(await wait(G,()=>/Serve la connessione/.test(document.querySelector('#toasts').innerText)),'senza rete: lo dice');ok(!await G.evaluate(()=>pushActive()),'e non finge che siano accese');
// 4. «Più tardi»: domani
const L=await mk();await L.click('[data-a="pushLater"]');ok(!await carta(L)&&await L.evaluate(()=>Math.round((JSON.parse(localStorage.getItem('jona_push_ask'))-Date.now())/36e5))===24,'«Più tardi»: torna domani');
// 5. avvisi persi
const M=await mk();await M.evaluate(async()=>{for(let i=0;i<3;i++)await put('notifiche','np'+i,{a:S.me,titolo:'Prova '+i,testo:'',letta:false,creato:now()-i*36e5,da:'altro'});await put('notifiche','vecchia',{a:S.me,titolo:'Vecchia',testo:'',letta:false,creato:now()-9*864e5,da:'altro'});render()});
// lo schermo si ridisegna al fotogramma dopo il dato: si aspetta il numero, poi carta e campanella si leggono nello stesso istante
await wait(M,()=>/^\d/.test((document.querySelector('.push-ask b')||{}).textContent||''));
{const r=await M.evaluate(()=>[document.querySelector('.push-ask b').textContent,(document.querySelector('[data-a="notifs"] .dot')||{}).textContent||'niente']);ok(r[0]==='4 avvisi da leggere'&&r[1]==='4','dice quanti avvisi non ha letto, stesso numero della campanella (carta «'+r[0]+'», campanella «'+r[1]+'»)')}
if(process.env.FOTO)await wait(M,()=>!document.querySelector('#toasts').children.length,null,12000),await M.screenshot({path:process.env.FOTO+'/n-carta.png'});
await M.click('[data-a="notifs"]');ok(/non suonano/.test(await M.innerText('.sheet .push-riga'))&&await M.locator('.sheet .notif').count()===4,'elenco delle notifiche: riga «Attiva» e avvisi tutti leggibili');
// 6. subito dopo aver mandato una richiesta
let np=0;const invia=async p=>{await p.evaluate(n=>{const pr=Object.values(D().prodotti)[n];S.cart=[{pid:pr.id,qta:1}];window.sendAnim=async()=>{};return Promise.race([sendCart(),new Promise((_,no)=>setTimeout(()=>no(new Error('sendCart ferma')),6000))])},np++);await p.waitForSelector('.sheet .done',{timeout:8000});await fermo(p)};
const R=await mk({dice:'granted'});await invia(R);ok(/Vuoi sapere quando lo chef risponde/.test(await R.innerText('.sheet'))&&!!await R.$('.sheet .push-fig')&&/Più tardi/.test(await R.innerText('.sheet')),'dopo l\'invio: domanda, disegno e «Più tardi»');
if(process.env.FOTO)await R.screenshot({path:process.env.FOTO+'/n-invio.png'});
ok(await R.evaluate(()=>{const a=document.querySelector('.sheet [data-a="pushOn"]').getBoundingClientRect(),z=document.querySelector('.sheet [data-a="closeSheet"].btn').getBoundingClientRect();return a.top>0&&z.bottom<=innerHeight&&a.height>=44&&z.height>=44}),'i due tasti si vedono senza scorrere');
ok(await R.evaluate(()=>document.querySelector('.push-fig').closest('[data-a]')?.dataset.a)==='pushOn','anche il «Consenti» disegnato funziona da tasto');
for(const w of [360,390,1366]){await R.setViewportSize({width:w,height:844});await fermo(R);const g=await controllaAllineamenti(R,{zona:'.sheet'});ok(!g.length,'allineamenti a '+w+' px '+JSON.stringify(g).slice(0,300))}await R.setViewportSize({width:390,height:844});await fermo(R);
await R.click('.sheet .push-figb');ok(await attive(R)&&await wait(R,()=>!document.querySelector('.sheet')),'un tocco: accese e foglio chiuso');await invia(R);ok(!await R.$('.sheet .push-ora')&&/Ti suona il telefono/.test(await R.innerText('.sheet')),'già accese: non lo chiede più');
// 7. memoria svuotata col permesso già dato: da sole, in silenzio. Chi le aveva spente con una versione vecchia: no
const V=await mk({per:'granted'});ok(await attive(V)&&!V.inv.length&&!await V.$('.sheet'),'permesso già dato, memoria vuota: si riaccendono da sole, in silenzio');
const Z=await mk({per:'granted',mem:{jona_push_k:'vecchia'}});await Z.waitForTimeout(600);ok(!await Z.evaluate(()=>pushActive())&&!!await carta(Z),'spente a mano con una versione vecchia: chiede, non le riaccende');
// 7 bis. bloccate al computer: passi del computer, non quelli di Android
const W=await mk({per:'denied',ua:PC});await W.click('.push-ask [data-a="pushHelp"]');await W.waitForSelector('.sheet .ph-ol');const wt=await W.innerText('.sheet');ok(/Su questo computer/.test(wt)&&/a sinistra dell'indirizzo/.test(wt)&&/Non disturbare/.test(wt)&&!/Android/.test(wt),'bloccate al computer: passi del computer');
await W.click('.sheet [data-a="pushAll"]');ok(/Computer/.test(await W.innerText('.sheet .ph-brands [aria-pressed="true"]')),'«Ho un altro problema»: già sul computer');
const X=await mk({per:'denied'});await X.click('.push-ask [data-a="pushHelp"]');await X.waitForSelector('.sheet .ph-ol');ok(/Su questo telefono/.test(await X.innerText('.sheet'))&&/Android/.test(await X.innerText('.sheet')),'bloccate su Android: i passi di prima');
const mf=await X.evaluate(()=>fetch('manifest.webmanifest').then(r=>r.json()));ok(mf.related_applications?.[0]?.platform==='webapp'&&mf.related_applications[0].id==='https://jona-ristorante-by-ynoy-corp.pages.dev/'&&mf.id==='./','manifest: Chrome può dire se è già installata');
// 8. iPhone nel browser: prima il video
const I=await mk({ua:IOS});ok(/Guarda il video/.test(await carta(I)),'iPhone nel browser: porta al video');await I.click('.push-ask [data-a="instOpen"]');ok(await wait(I,()=>!!document.querySelector('.sheet .gv'))&&await I.evaluate(()=>__chiesto)===0,'il video si apre, nessuna domanda a vuoto');
await I.evaluate(()=>{while(sheets.length)closeSheet(true)});await invia(I);ok(/Guarda il video/.test(await I.innerText('.sheet .push-ora')),'anche dopo l\'invio');
ok(![...fuori].some(h=>/workers\.dev|pages\.dev/.test(h)),'nessuna richiesta ai server veri di Jona ('+[...fuori].join(', ')+')');
ok(!er.length,'nessun errore '+er.join(' | '));await b.close();
