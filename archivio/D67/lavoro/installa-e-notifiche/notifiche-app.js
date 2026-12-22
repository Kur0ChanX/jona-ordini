/* notifiche-app.js · far accendere le notifiche nel momento giusto, senza mai bloccare l'app.
   Un file solo, nessuna libreria. Va insieme a installa-app.js (su iPhone le notifiche esistono solo nell'app sulla Home).
   L'app passa le sue funzioni in window.NOTIFICHE_APP, prima di questo file:
     nome            nome dell'app
     chi()           id di chi è entrato, '' se nessuno
     chiave()        → Promise: la chiave pubblica del server delle notifiche (VAPID)
     salva(sub,chi)  → Promise: scrive sul database l'iscrizione di questo telefono (stesso endpoint = stessa riga)
     togli(endpoint) → Promise: la cancella
     prova(sub)      → Promise: il server manda una notifica vera a questo telefono (facoltativa)
     persi()         quanti avvisi non letti: lo STESSO numero della campanella
     installa()      apre la guida, di solito ()=>InstallaApp.apri()
     messaggio(testo,tipo) · alCambio() = ridisegna l'app
   Uso: NotificheApp.parti() dopo l'accesso · .carta() = HTML della carta in cima ('' se non serve)
        .serveAdesso(domanda, perche) = HTML da mettere subito dopo un gesto che aspetta una risposta · .spegni() · .attive()
   I tasti dentro l'HTML funzionano da soli (data-na). Il service worker con «push» e «notificationclick» lo mette l'app. */
(function(){
  const A=Object.assign({nome:'La mia app',chi:()=>'',chiave:async()=>'',salva:async()=>{},togli:async()=>{},prova:null,persi:()=>0,installa:()=>{},messaggio:t=>console.log(t),alCambio:()=>{},memoria:'app_not',piuTardi:1,dopoSpente:7,colore:'#1F7F86',suColore:'#fff'},window.NOTIFICHE_APP);
  const GG=864e5,ua=navigator.userAgent;
  /* memoria: {id: endpoint acceso qui, u: di chi, k: chiave usata (resta anche da spente: è il segno «spente apposta»), poi: quando richiedere} */
  const mem=o=>{let c={};try{c=JSON.parse(localStorage.getItem(A.memoria))||{}}catch(e){}if(o){c=Object.assign(c,o);try{localStorage.setItem(A.memoria,JSON.stringify(c))}catch(e){}}return c};
  const ios=()=>/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;
  const suHome=()=>navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)').matches;
  const iosWeb=()=>ios()&&!suHome(),pc=()=>!/Android/.test(ua)&&!ios();
  const puo=()=>isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  const permesso=()=>puo()?Notification.permission:'no',attive=()=>permesso()==='granted'&&!!mem().id,bloccate=()=>!iosWeb()&&permesso()==='denied';
  const byte=t=>{t=t.replace(/-/g,'+').replace(/_/g,'/');return Uint8Array.from(atob(t+'='.repeat((4-t.length%4)%4)),c=>c.charCodeAt(0))};
  const pronto=()=>navigator.serviceWorker.ready;
  let vai=false;
  /* due tocchi veloci = una domanda sola. zitto = si riaccendono da sole, senza parole */
  async function accendi(zitto){if(vai)return false;vai=true;try{return await accendi1(zitto)}finally{vai=false;A.alCambio()}}
  async function accendi1(zitto){const di=(t,k)=>{if(!zitto)A.messaggio(t,k);return false};
    if(iosWeb()){if(!zitto)A.installa();return false}
    if(!puo())return di('Qui le notifiche non si possono accendere: prova con Chrome.','errore');
    if(!A.chi())return di('Prima entra col tuo profilo.','attenzione');
    const p=await Notification.requestPermission();
    if(p==='default')return di('Non ancora attive: la domanda si è chiusa prima. Tocca di nuovo e poi scegli «Consenti».','attenzione');
    if(p!=='granted'){if(!zitto)aiuto();return false}
    let k='';try{k=await A.chiave()}catch(e){}
    if(!k)return di('Serve la connessione: controlla la rete e riprova.','errore');
    let sub=null;try{const r=await pronto();sub=await r.pushManager.getSubscription();if(sub&&mem().k!==k){await sub.unsubscribe();sub=null}
      const fai=()=>r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:byte(k)});
      if(!sub)try{sub=await fai()}catch(e){await new Promise(z=>setTimeout(z,1500));sub=await fai()}
    }catch(e){return di('Il telefono non riesce ad accenderle ('+(e&&e.name||'errore')+'). Riprova tra poco.','errore')}
    try{await A.salva(JSON.parse(JSON.stringify(sub)),A.chi())}catch(e){return di('Non riesco a salvare: controlla la connessione e riprova.','errore')}
    mem({id:sub.endpoint,u:A.chi(),k,poi:0});
    if(!zitto){A.messaggio('Notifiche attive su questo telefono','bene');if(A.prova)A.prova(sub).catch(()=>{})}return true}
  async function spegni(){const id=mem().id;mem({id:'',poi:Date.now()+A.dopoSpente*GG});try{const s=await(await pronto()).pushManager.getSubscription();if(s)await s.unsubscribe()}catch(e){}
    if(id)A.togli(id).catch(()=>{});A.messaggio('Notifiche spente su questo telefono','bene');A.alCambio()}
  /* a ogni accesso e a ogni ritorno sull'app: memoria svuotata → si riaccendono; tablet passato a un altro → gli avvisi seguono chi è entrato */
  let fermo=0;async function allinea(){if(!A.chi()||permesso()!=='granted'||Date.now()<fermo)return;const m=mem();
    if(!m.id&&!m.k){fermo=Date.now()+6e5;await accendi(true);return}
    if(m.id&&m.u!==A.chi()){try{const s=await(await pronto()).pushManager.getSubscription();if(s){await A.salva(JSON.parse(JSON.stringify(s)),A.chi());mem({u:A.chi()})}else mem({id:'',k:''})}catch(e){}A.alCambio()}}
  function parti(){stile();allinea().catch(()=>{});if(parti.gia)return;parti.gia=1;document.addEventListener('visibilitychange',()=>{if(!document.hidden)allinea().catch(()=>{})});
    if(navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:'notifications'}).then(p=>{p.onchange=()=>{fermo=0;allinea().catch(()=>{});A.alCambio()}},()=>{})}
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const DISEGNO=()=>`<svg viewBox="0 0 220 104" role="img" aria-label="La finestra del telefono: tocca Consenti"><rect x="1" y="1" width="218" height="102" rx="16" fill="var(--na-fondo)" stroke="var(--na-testo2)" stroke-opacity=".35"/><path d="M110 14a8 8 0 0 0-8 8v6l-3 4h22l-3-4v-6a8 8 0 0 0-8-8zm-3 21a3 3 0 0 0 6 0z" fill="var(--na-colore)"/><text x="110" y="55" text-anchor="middle" font-size="${Math.min(11.5,390/(A.nome.length+23)).toFixed(1)}" fill="var(--na-testo)">${esc(A.nome)} vuole inviarti notifiche</text><text x="58" y="85" text-anchor="middle" font-size="12" fill="var(--na-testo2)">Non consentire</text><rect x="116" y="68" width="92" height="26" rx="13" fill="var(--na-colore)"/><text x="162" y="85" text-anchor="middle" font-size="13" font-weight="700" fill="var(--na-sucolore)">Consenti</text></svg>`;
  const serve=()=>!!A.chi()&&!attive()&&(puo()||iosWeb());
  /* nel momento in cui servono: il disegno di «Consenti» funziona anche da tasto, i meno pratici toccano quello */
  function serveAdesso(domanda,perche){if(!serve())return'';const w=iosWeb(),b=bloccate();
    return`<div class="na-box na-ora"><b>${esc(domanda||'Vuoi sapere quando ti rispondono?')}</b><p>${w?'Su iPhone gli avvisi arrivano solo all\'app salvata sulla schermata Home. È facile: guarda il video.':b?'Qui gli avvisi sono bloccati. Si sbloccano in un minuto.':esc(perche||'Ti suona il telefono appena c\'è la risposta. Il telefono te lo chiede così:')}</p>${w||b?'':`<button type="button" class="na-dis" data-na="si" aria-hidden="true" tabindex="-1">${DISEGNO()}</button>`}<button type="button" class="na-btn pieno" data-na="${w?'home':b?'aiuto':'si'}">${w?'Guarda il video':b?'Come si sbloccano':'Avvisami quando risponde'}</button></div>`}
  function carta(){if(!serve()||Number(mem().poi||0)>Date.now())return'';const w=iosWeb(),b=bloccate(),n=Number(A.persi())||0;
    return`<div class="na-box na-carta" role="status"><b>${w?'Salva l\'app per ricevere gli avvisi':b?'Notifiche bloccate':n>1?n+' avvisi da leggere':'Accendi le notifiche'}</b><p>${w?'Su iPhone arrivano solo all\'app sulla schermata Home. Ti spiego come.':b?'Su questo telefono sono bloccate. Ti spiego come sbloccarle.':'Ti arrivano subito, anche con l\'app chiusa. Tocca «Attiva», poi «Consenti».'}</p><div class="na-tasti"><button type="button" class="na-btn" data-na="poi">Più tardi</button><button type="button" class="na-btn pieno" data-na="${w?'home':b?'aiuto':'si'}">${w?'Guarda il video':b?'Come si fa':'Attiva'}</button></div></div>`}
  /* «Non consentire» è quasi definitivo: l'app non può richiederlo, si sblocca solo a mano */
  const PASSI={pc:['In alto, a sinistra dell\'indirizzo, clicca il disegno delle <b>informazioni sul sito</b>.','Con Chrome accendi <b>Notifiche</b>. Con Edge clicca <b>Impostazioni sito</b>, poi in <b>Notifiche</b> scegli <b>Consenti</b>.','Chiudi e riapri l\'app.'],
    ios:['Apri <b>Impostazioni</b> → <b>Notifiche</b>.',()=>`Scorri e premi <b>${esc(A.nome)}</b>, poi accendi <b>Consenti notifiche</b>.`,'Chiudi del tutto l\'app e riaprila dall\'icona.'],
    android:['Tieni premuto il dito sull\'icona dell\'app → <b>Informazioni app</b> (o la <b>i</b>).','Premi <b>Notifiche</b> e accendi <b>Consenti notifiche</b>.',()=>`Non c'è? Apri <b>Chrome</b> → <b>⋮</b> → <b>Impostazioni</b> → <b>Impostazioni sito</b> → <b>Notifiche</b>, poi <b>${esc(location.hostname)}</b> → <b>Consenti</b>.`,'Chiudi del tutto l\'app e riaprila.']};
  let prima=null;function aiuto(){chiudi();stile();prima=document.activeElement;const v=document.createElement('div');v.className='na-velo';
    v.innerHTML=`<div class="na-foglio" role="dialog" aria-modal="true" aria-label="Notifiche bloccate" tabindex="-1"><h2>Notifiche bloccate</h2><p>L'app non può chiederlo di nuovo: si sbloccano a mano, così.</p><ol>${PASSI[pc()?'pc':ios()?'ios':'android'].map(x=>`<li>${typeof x==='function'?x():x}</li>`).join('')}</ol><div class="na-tasti"><button type="button" class="na-btn" data-na="chiudi">Chiudi</button><button type="button" class="na-btn pieno" data-na="si">Riprova</button></div></div>`;
    v.addEventListener('keydown',e=>{if(e.key==='Escape')chiudi()});document.body.appendChild(v);v.firstChild.focus({preventScroll:true});A.alCambio()}
  function chiudi(){const v=document.querySelector('.na-velo');if(!v)return false;v.remove();if(prima&&prima.isConnected)prima.focus({preventScroll:true});return true}
  document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target:null;if(!t)return;if(t.classList.contains('na-velo'))return void chiudi();const b=t.closest('[data-na]');if(!b)return;const k=b.dataset.na;
    if(k==='si'){chiudi();accendi()}else if(k==='home')A.installa();else if(k==='aiuto')aiuto();else if(k==='chiudi')chiudi();else if(k==='poi'){mem({poi:Date.now()+A.piuTardi*GG});A.alCambio()}});
  const CSS=()=>`.na-box,.na-velo{--na-colore:${A.colore};--na-sucolore:${A.suColore};--na-fondo:#fff;--na-fondo2:#f1efec;--na-testo:#1d1d1f;--na-testo2:#55524d;color:var(--na-testo);font-size:16px;line-height:1.4}.na-box,.na-box *,.na-velo *{box-sizing:border-box}
.na-box{background:var(--na-fondo2);border-radius:18px;padding:16px;margin:12px 0}.na-box b{font-size:18px;line-height:1.3}.na-box p{margin:8px 0 12px}.na-ora{text-align:center}.na-dis{display:block;width:min(100%,280px);margin:0 auto 14px;padding:0;border:0;background:none;cursor:pointer}.na-dis svg{display:block;width:100%}
.na-btn{min-height:50px;width:100%;border-radius:14px;border:1.5px solid var(--na-colore);background:transparent;color:var(--na-colore);font-family:inherit;font-size:17px;font-weight:600;cursor:pointer;padding:0 10px}.na-btn.pieno{background:var(--na-colore);color:var(--na-sucolore)}.na-tasti{display:grid;grid-template-columns:1fr 1.4fr;gap:10px}
.na-velo{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.5);display:grid;align-items:end;justify-items:center}.na-foglio{background:var(--na-fondo);width:100%;max-width:560px;max-height:92vh;max-height:92dvh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 16px calc(20px + env(safe-area-inset-bottom,0px));outline:0}.na-foglio h2{margin:0 0 6px;font-size:22px}.na-foglio ol{padding-left:26px;display:grid;gap:8px;margin:0 0 16px}
@media (prefers-color-scheme:dark){.na-box,.na-velo{--na-fondo:#1f2022;--na-fondo2:#2b2d30;--na-testo:#f3f1ee;--na-testo2:#c4beb5}}`;
  function stile(){if(document.getElementById('na-stile'))return;const s=document.createElement('style');s.id='na-stile';s.textContent=CSS();document.head.appendChild(s)}
  window.NotificheApp={parti,accendi,spegni,attive,bloccate,carta,serveAdesso,aiuto,indietro:chiudi,allinea};
})();
