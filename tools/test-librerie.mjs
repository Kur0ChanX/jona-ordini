// v129 (D70): Excel, Word e PDF sono librerie dentro l'app (lib/), in versioni senza i difetti di sicurezza noti, e funzionano senza rete.
// Percorsi veri: file dell'ordine scaricati e listino importato (.xlsx, .xls, .csv) con la rete spenta; niente chiesto a siti esterni.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { createRequire } from 'node:module';import fs from 'node:fs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const alm=(v,m)=>{const a=String(v).split('.').map(Number),b=m.split('.').map(Number);for(let i=0;i<3;i++)if((a[i]||0)!==b[i])return(a[i]||0)>b[i];return true};
const U='http://localhost:8765/index.html',b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const X=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true}),fuori=[],er=[];
await X.route(u=>!/^(localhost|127\.0\.0\.1)$/.test(new URL(u).hostname),r=>{if(/\.js(\?|$)/.test(r.request().url()))fuori.push(r.request().url());return r.abort()});
await X.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
const p=await X.newPage();p.on('pageerror',e=>er.push(e.message));
await p.goto(U);await p.click('[data-a="formset"][data-v="dev"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await p.fill(`input[data-k="${k}"]`,v);
await p.click('[data-a="setupGo"]');await p.waitForSelector('.testbar');await p.evaluate(()=>makeTestData());
await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000}).catch(()=>{});await p.reload();await p.waitForSelector('.testbar');
const inCopia=()=>p.evaluate(async()=>{const o=[];for(const k of['xlsx','jspdf','jszip'])if(await caches.match(LIB[k].src[0]))o.push(k);return o.join()});
ok(await inCopia()==='','all\'apertura le librerie non pesano: ancora non scaricate');
for(let i=0;i<25&&await inCopia()!=='xlsx,jspdf,jszip';i++)await p.waitForTimeout(1000);
ok(await inCopia()==='xlsx,jspdf,jszip','chi gestisce: dopo l\'apertura sono nella copia del telefono, da sole');
await X.setOffline(true);await p.reload();await p.waitForSelector('.testbar');ok(!await p.evaluate(()=>navigator.onLine),'telefono senza rete, app riaperta');
// i quattro file dell'ordine
const oid=await p.evaluate(async()=>{const f=Object.keys(D().fornitori)[0];await put('ordini','lib1',{fornitoreId:f,fornitoreNome:forn(f).nome,stato:'inviato',creato:Date.now(),inviato:Date.now(),inviatoDa:S.me,metodo:'',richieste:[],
  items:[{key:'a',nome:'Pomodoro «San Marzano» però',codice:'P-1',unita:'kg',prezzo:2.5,qta:4,da:[]},{key:'b',nome:'Olio extravergine',codice:'O-2',unita:'cartone',prezzo:31.9,qta:2,da:[]}]});return'lib1'});
await p.waitForFunction(()=>!!D().ordini.lib1);
const file=async k=>{const[d]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.evaluate(([o,k])=>{downloadOrder(o,k)},[oid,k])]);return{n:d.suggestedFilename(),b:fs.readFileSync(await d.path())}};
const F={};for(const k of['xlsx','docx','pdf','modulo'])try{F[k]=await file(k)}catch(e){F[k]={n:'',b:Buffer.alloc(0)};console.log(k,e.message.slice(0,120))}
const leggi=(buf,t='array')=>p.evaluate(([a,t])=>{const w=XLSX.read(new Uint8Array(a),{type:t});return XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1})},[[...buf],t]);
const r=await leggi(F.xlsx.b);ok(/\.xlsx$/.test(F.xlsx.n)&&r.some(x=>x[1]==='Pomodoro «San Marzano» però'&&x[2]===4&&x[5]===10)&&r.some(x=>x[4]==='Totale stimato'&&x[5]===73.8),'senza rete: Excel dell\'ordine giusto (righe, quantità, totale 73,80)');
const doc=await p.evaluate(async a=>(await(await JSZip.loadAsync(new Uint8Array(a))).file('word/document.xml').async('string')),[...F.docx.b]).catch(e=>'');
ok(/San Marzano/.test(doc)&&/Totale stimato/.test(doc),'senza rete: Word dell\'ordine giusto');
for(const k of['pdf','modulo'])ok(F[k].b.subarray(0,5).toString()==='%PDF-'&&F[k].b.length>2500&&/%%EOF\s*$/.test(F[k].b.toString('latin1')),`senza rete: ${k==='pdf'?'PDF':'modulo'} dell'ordine creato (${F[k].b.length} byte)`);
if(process.env.USCITA)for(const k in F)fs.writeFileSync(`${process.env.USCITA}/${k}.${k==='modulo'?'pdf':k}`,F[k].b);
// il listino importato: .xlsx, il vecchio .xls e .csv, dal pulsante vero
const righe=[['Listino di prova'],[],['Codice','Descrizione','U.M.','Prezzo'],['A1','Farina di prova 25 kg','PZ',18.9],['A2','Però accentato è così','KG',1.25]];
const crea=t=>p.evaluate(([r,t])=>{const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet(r),'L');return[...new Uint8Array(XLSX.write(w,{bookType:t,type:'array'}))]},[righe,t]);
const casi={xlsx:Buffer.from(await crea('xlsx')),xls:Buffer.from(await crea('biff8')),csv:Buffer.from('Codice;Descrizione;U.M.;Prezzo\nA1;Farina di prova 25 kg;PZ;18,90\nA2;Però accentato è così;KG;1,25\n')};
for(const[t,buf]of Object.entries(casi)){
  await p.evaluate(()=>{while(sheets.length)closeSheet(true);S.rev=null;S.tab='fornitori';render()});await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelector('[data-a="impOpen"],[data-a="imp"]').click());await p.waitForTimeout(500);
  const[ch]=await Promise.all([p.waitForEvent('filechooser',{timeout:8000}),p.click('.sheet [data-a="impPick"][data-k="xls"]')]);await ch.setFiles({name:'listino.'+t,mimeType:'application/octet-stream',buffer:buf});
  await p.waitForFunction(()=>S.rev&&S.rev.items.length,null,{timeout:8000}).catch(()=>{});
  const it=await p.evaluate(()=>S.rev?S.rev.items.map(x=>[x.codice,x.nome,x.unita,x.prezzo].join('|')).join(' / '):'');
  ok(it==='A1|Farina di prova 25 kg|pz|18.9 / A2|Però accentato è così|kg|1.25',`senza rete: listino .${t} letto giusto${it?'':' (niente)'}`)}
// versioni: mai più sotto quelle corrette (CVE-2023-30533 e CVE-2024-22363 di SheetJS; avvisi di jsPDF fino al 17/03/2026)
const V=await p.evaluate(()=>({x:XLSX.version,p:(window.jspdf.jsPDF.version||''),z:JSZip.version}));
ok(alm(V.x,'0.20.2'),'Excel in versione sicura: '+V.x);ok(alm(V.p,'4.2.1'),'PDF in versione sicura: '+V.p);ok(alm(V.z,'3.10.1'),'Word: '+V.z);
const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');ok(await p.evaluate(()=>Object.values(LIB).every(l=>l.src.every(s=>s.startsWith('lib/')))),'tutte le librerie stanno in lib/');
ok(!/https?:\/\/(cdnjs|cdn\.|unpkg)|<script[^>]+src="https?:/.test(src)&&!fuori.length,'nessuna libreria chiesta a siti esterni'+(fuori[0]?' ('+fuori[0].slice(0,80)+')':''));
// chi non gestisce non le scarica
await X.setOffline(false);await p.evaluate(async()=>{while(sheets.length)closeSheet(true);for(const k of await caches.keys()){const c=await caches.open(k);for(const l of['xlsx','jspdf','jszip'])await c.delete(LIB[l].src[0])}
  await put('staff','st1',{id:'st1',nome:'Luca',cognome:'Prova',username:'luca',ruolo:'staff',reparto:'cucina',stato:'attivo',pass:'x',creato:Date.now()});login('st1');await libScorta()});await p.waitForTimeout(500);
ok(await inCopia()==='','lo staff non le scarica: l\'app resta leggera');
ok(!er.length,'nessun errore di pagina'+(er[0]?': '+er[0].slice(0,140):''));await b.close();
