// D72 (v133): i motori di Gemini cambiano da soli. Una riga dei motori è un'informazione, non un «errore nuovo»; il motore in uso si vede nelle Impostazioni.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { controllaAllineamenti } from './allineamenti.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),er=[];
const X=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',timezoneId:'Europe/Rome',deviceScaleFactor:process.env.FOTO?2:1});
await X.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));
const p=await X.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.click('[data-a="formset"][data-v="dev"]');
for(const[k,v]of Object.entries({nome:'Capo',cognome:'Prova',username:'capo',pw:'prova1234',pw2:'prova1234'}))await p.fill(`input[data-k="${k}"]`,v);
await p.click('[data-a="setupGo"]');await p.waitForSelector('.testbar');
const metti=(l,g)=>p.evaluate(([l,g])=>{ERR.at=now();ERR.list=l;ERR.mot=g;render()},[l,g]),N=t=>t.replace(/\s+/g,' ');
const T=Date.parse('2026-12-25T03:17:00Z')+9e9,mot=m=>({t:T,u:'server',v:'',m,s:'',p:'motori',n:1}),G={uso:'gemini-4-hydrogen',t:Date.parse('2026-12-25T03:17:00Z'),pensiero:'medium'};
await metti([mot('Flash più nuovo pronto: gemini-radon.')],G);ok(await p.locator('.err-strip').count()===0,'motore cambiato da solo: nessuna striscia «errori nuovi»');
await metti([mot('Flash più nuovo pronto: gemini-radon.'),mot('URGENTE · Google rifiuta la chiave Gemini (403)')],G);ok(/1 errore nuovo/.test(N(await p.locator('.err-strip').innerText())),'chiave rifiutata: la striscia c\'è, e conta solo quella');
await metti([{t:T,u:'x',v:'133',m:'boom',s:'',p:'richieste',n:1}],G);ok(/1 errore nuovo/.test(N(await p.locator('.err-strip').innerText())),'errore vero di un telefono: come prima');
await p.click('.err-strip');await p.waitForSelector('.sheet');let t=N(await p.locator('.sheet').innerText());ok(/Errori e avvisi/.test(t)&&/Usa gemini-4-hydrogen, pensiero medio/.test(t)&&/25 dic, 04:17/.test(t),'nel foglio si vede il motore in uso, il pensiero e l\'ultimo controllo');
await metti([mot('Riga del server')],G);await p.evaluate(()=>refreshSheet());t=N(await p.locator('.sheet').innerText());ok(/server · motori/.test(t)&&!/v\?/.test(t),'riga del server senza «v?»');
await p.evaluate(()=>closeSheet());await p.waitForTimeout(400);
const apri=()=>p.evaluate(()=>{const f=[...document.querySelectorAll('[data-a]')].find(x=>x.dataset.a==='settings');if(f)f.click();else (typeof settingsSheet==='function'?settingsSheet:openSettings)()});
await apri();await p.waitForSelector('.sheet [data-a="errOpen"]');t=N(await p.locator('.sheet').innerText());ok(/Gemini ?Usa gemini-4-hydrogen, pensiero medio/.test(t),'Impostazioni dello sviluppatore: riga Gemini col motore in uso');
let al=await controllaAllineamenti(p,{zona:'.setrow:has([data-a="errOpen"])'});ok(!al.length,'riga Gemini: allineamenti a posto '+JSON.stringify(al).slice(0,300));
if(process.env.FOTO){await p.locator('.sheet [data-a="errOpen"]').scrollIntoViewIfNeeded();await p.waitForTimeout(400);await p.screenshot({path:process.env.FOTO+'/impostazioni.png'})}
await p.click('.sheet [data-a="errOpen"]');await p.waitForTimeout(500);ok(/Errori e avvisi/.test(await p.locator('.sheet').last().innerText()),'il tasto apre l\'elenco anche senza errori nuovi');
if(process.env.FOTO){await metti([{...mot('Flash più nuovo pronto: gemini-4-hydrogen. L\'ho provato, legge bene ed è veloce: ora uso quello, al posto di gemini-flash-latest. Non devi fare niente.'),t:G.t}],G);await p.evaluate(()=>refreshSheet());await p.waitForTimeout(300);await p.screenshot({path:process.env.FOTO+'/avvisi.png'})}
await p.evaluate(()=>closeSheet());await p.waitForTimeout(400);await p.evaluate(()=>{ERR.mot=null;const u=D().staff[S.me];u.ruolo='admin';render()});
await apri().catch(()=>{});await p.waitForTimeout(400);ok(await p.locator('.sheet [data-a="errOpen"]').count()===0,'chi gestisce ma non è sviluppatore non vede la riga Gemini');
ok(!er.length,'nessun errore: '+er.join(' | '));await b.close();
