// C7 H: più lingue. App dimostrativa vista come Staff: spenta = identica, inglese in ogni scheda, prodotti e messaggi intatti, niente frasi dimenticate.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';import fs from 'fs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
// 1 · dizionari: stessi numeri e pezzi variabili dell'italiano, tradotti davvero, mai il nome del creatore
const radice=new URL('..',import.meta.url).pathname;
for(const f of fs.readdirSync(radice+'lingue')){const d=JSON.parse(fs.readFileSync(radice+'lingue/'+f,'utf8')),ko=[],n=(s,x)=>s.split(x).length;
  for(const[k,v]of Object.entries(d)){if(k==='@date')continue;if(typeof v!=='string'||!v.trim()||n(k,'#')!==n(v,'#')||n(k,'{}')!==n(v,'{}'))ko.push(k)}
  ok(!ko.length&&d['@date']&&Object.keys(d['@date']).length>=35,f+': '+(Object.keys(d).length-1)+' frasi coi pezzi giusti '+ko.join(' | ').slice(0,200))}
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[];
const X=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',locale:'en-GB',timezoneId:'Europe/Rome',deviceScaleFactor:process.env.FOTO?2:1});
await X.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
let giu=false,presi=0;await X.route('**/lingue/*.json',r=>{presi++;return giu?r.abort():r.continue()});
const p=await X.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>er.push(e.message));const att=(t=250)=>p.waitForTimeout(t);
await p.goto('http://localhost:8765/index.html#demo');await att(1200);await p.evaluate(()=>A.demoGo({}));await p.waitForSelector('.nav');await att(1500);
const vedi=v=>p.evaluate(v=>{while(sheets.length)closeSheet(true);S.viewAs=v;render()},v).then(()=>att());
const chiudi=()=>p.evaluate(()=>{while(sheets.length)closeSheet(true)}),tab=async t=>{await chiudi();await p.evaluate(t=>A.tab({v:t}),t);await att()};
const schermo=()=>p.evaluate(()=>document.querySelector('#app').innerText.replace(/\s+/g,' ')),TAB=['catalogo','carrello','arrivi','miei','orari'];
const giro=async()=>{const r={};for(const t of TAB){await tab(t);r[t]=await p.evaluate(()=>document.querySelector('#app main').innerHTML.replace(/\d+ (secondi|minuti?) fa/g,'').replace(/<button[^>]*data-a="chatOpen"[^]*?<\/button>/g,''))}return r};
const foto=async n=>{if(process.env.FOTO){await att(5600);await p.screenshot({path:process.env.FOTO+'/lingue-'+n+'.png'})}};

// 2 · spenta: niente scelta, niente osservatore, niente da scaricare
await vedi('staff');const prima=await giro();await p.click('[data-a="meMenu"]');await att(400);
ok(!await p.$('[data-a="lgSet"]')&&!presi&&await p.evaluate(()=>!LG.ob),'spenta: nessuna scelta e nessun file scaricato');
// 3 · accesa: propone la lingua del telefono, non cambia da sola
await chiudi();await p.evaluate(()=>upd('config','app',{funz:Object.assign({},cfg().funz,{lingue:true})}));await tab('catalogo');
ok(/Do you want to read the app in English/.test(await schermo())&&/Catalogo/.test(await schermo())&&!presi,'accesa: propone l\'inglese e resta in italiano');await foto('domanda');
await p.click('.lg-c [data-v="en"]');await p.waitForFunction(()=>LG.ob);await att();
let t=await schermo();ok(/Catalogue/.test(t)&&/Your usual items|All products/.test(t)&&!/Do you want/.test(t),'scelto l\'inglese: tradotto subito, la domanda sparisce');
ok(await p.evaluate(()=>realU().lingua)==='en'&&await p.evaluate(()=>document.documentElement.lang)==='en','scelta salvata nel profilo');await foto('catalogo');
// 4 · nomi dei prodotti, messaggi, date, numeri
const nomi=await p.evaluate(()=>prods().map(x=>x.nome)),diz=JSON.parse(fs.readFileSync(radice+'lingue/en.json','utf8'));ok(!nomi.some(n=>diz[n]!=null),'nessun prodotto ha il nome uguale a una frase tradotta');
const F=await p.evaluate(()=>[['3 articoli'],['Giovedì 10 giugno'],['10 mar'],['mar 10 giu'],['Pomeriggio · in arrivo'],['Cuoco, Cucina'],['Cuoco, Giulia'],['Aggiungi Menta'],['1.234,5 kg · Pesce'],['Frase mai vista'],['Oggi, mercoledì 23 dicembre'],['Arrivi il lunedì'],['Prevista giovedì 10 giugno'],['4 articoli, ordinato ieri 15:10']].map(([x])=>x+'='+lgFrase(x)));
ok(F.join('|')==='3 articoli=3 items|Giovedì 10 giugno=Thursday 10 June|10 mar=10 Mar|mar 10 giu=Tue 10 Jun|Pomeriggio · in arrivo=Afternoon · on its way|Cuoco, Cucina=Cook, Kitchen|Cuoco, Giulia=null|Aggiungi Menta=Add Menta|1.234,5 kg · Pesce=1.234,5 kg · Fish|Frase mai vista=null|Oggi, mercoledì 23 dicembre=Today, Wednesday 23 December|Arrivi il lunedì=null|Prevista giovedì 10 giugno=Expected Thursday 10 June|4 articoli, ordinato ieri 15:10=4 items, ordered yesterday 15:10','frasi, numeri, date e pezzi: '+F.join('|'));
await p.evaluate(()=>toast('Aggiunto al carrello'));await att(100);ok(await p.innerText('#toasts .toast:last-child')==='Added to the cart','anche gli avvisi a comparsa');
ok(await p.evaluate(async()=>{const s=document.createElement('select');s.innerHTML='<option>Cucina</option><option value="x">Sala</option>';document.body.appendChild(s);await new Promise(r=>setTimeout(r,30));const r=s.value+'|'+s.options[0].text+'|'+s.options[1].value;s.remove();return r})==='Cucina|Kitchen|x','menù a tendina: si legge tradotto, si salva in italiano');
await p.evaluate(()=>chOpen('tutti'));await att(700);ok(await p.evaluate(()=>{const m=chAll().filter(m=>m.c==='tutti'&&m.t),x=document.querySelector('.cht').innerText;return m.length>0&&m.slice(-2).every(m=>x.includes(m.t.split('\n')[0]))}),'i messaggi restano come sono scritti');await foto('chat');await p.evaluate(()=>chClose());
// 5 · nessuna frase dimenticata nelle schede: resta in italiano solo ciò che è scritto da persone o viene dai listini
await p.evaluate(()=>{LG.manca=new Set();LG.fatti=new WeakMap()});
const NO=/^(demoOut|logout|sdel|demoGo|viewAs|testAs|closeSheet|lgSet|news|fopen)$/;
for(const s of TAB){await tab(s);const az=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#app [data-a]')].map(e=>e.dataset.a))]);
  for(const a of az){if(NO.test(a))continue;await tab(s);await p.evaluate(a=>{const e=document.querySelector('#app [data-a="'+a+'"]');if(e)e.click()},a);await att(300);await p.evaluate(()=>{if(CHAT.box)chClose()})}}
const M=await p.evaluate(()=>{const io=new Set();const agg=x=>{if(x&&typeof x==='object')Object.values(x).forEach(agg);else if(typeof x==='string')io.add(x.toLowerCase())};agg(D());return[...LG.manca].filter(k=>{const x=k.toLowerCase();for(const y of io)if(y.length>2&&(y.includes(x)||x.includes(y)&&y.length>x.length*.45))return false;const m=chAll().some(m=>m.t&&k.includes(m.t.slice(0,30)));return!m&&!k.split(', ').every(y=>io.has(y.toLowerCase()))})});
ok(!M.length,'nessuna frase dimenticata: '+M.length+' '+M.join(' | ').slice(0,1500));
// 6 · niente fuori dallo schermo, foto
for(const w of [320,390]){await p.setViewportSize({width:w,height:760});const f=[];for(const s of TAB){await tab(s);const x=await p.evaluate(()=>Math.max(document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('.nav button,.btn')].map(e=>e.scrollWidth-e.clientWidth)));if(x>0)f.push(s+' '+x)}ok(!f.length,w+' px in inglese: niente fuori dallo schermo '+f)}
await p.setViewportSize({width:390,height:844});await tab('arrivi');await foto('arrivi');await tab('orari');await p.click('[data-a="meMenu"]');await att(400);await foto('profilo');
// 7 · chi gestisce resta in italiano; ritorno all'italiano = schermate identiche a prima
await vedi('gm');ok(/Richieste/.test(await schermo())&&await p.evaluate(()=>!LG.ob),'chi gestisce: italiano, osservatore spento');
await vedi('staff');await p.waitForFunction(()=>LG.ob);await p.click('[data-a="meMenu"]');await att(400);await p.click('#sheets [data-a="lgSet"][data-v="it"]');await att(400);
ok(/Modifica profilo/.test(await p.innerText('#sheets'))&&await p.evaluate(()=>!LG.ob&&document.documentElement.lang==='it'),'torna in italiano anche il foglio aperto');
const dopo=await giro(),div=TAB.filter(x=>prima[x]!==dopo[x]).map(x=>{let i=0;while(prima[x][i]===dopo[x][i])i++;return x+': «'+prima[x].slice(i-40,i+60)+'» → «'+dopo[x].slice(i-40,i+60)+'»'});ok(!div.length,'schermate identiche a prima '+div.slice(0,2).join(' || '));
// 8 · senza rete e mai scaricata: resta in italiano, poi si riprende
giu=true;await p.evaluate(()=>lgSet('en'));await att(400);ok(/Catalogo/.test(await tab('catalogo').then(schermo))&&await p.evaluate(()=>!LG.ob),'senza rete: resta in italiano, niente errori');
giu=false;await p.evaluate(()=>{LG.ri=0;render()});await p.waitForFunction(()=>LG.ob);ok(true,'torna la rete: si traduce da sola');
ok(!er.length,'nessun errore: '+er.join(' | '));await b.close();
