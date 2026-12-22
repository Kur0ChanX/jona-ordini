# D67 · ricava da guida.js di Jona (D66) il modulo generico installa-app.js: niente nomi, colori o funzioni di Jona.
# Uso, dalla cartella principale del repo: python3 -I archivio/D67/lavoro/d67-modulo.py   (dopo ogni cambio di d66-mod.py)
import re
s=open('archivio/D66/lavoro/guida.js',encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
i=s.index('(function(){'); s=s[i:]
s=re.sub(r"  const APP=\{nome:'Jona Ordini'[^\n]*\n","""  /* tutto ciò che cambia da un'app all'altra sta qui: lo passa InstallaApp.avvia({…}) */
  const APP=Object.assign({nome:'La mia app',sito:location.hostname,icona:'icona-192.png',colore:'#1F7F86',suColore:'#fff',carattere:'system-ui,sans-serif',
    vantaggi:['Si apre con un tocco, come le altre app','Ti avvisa quando c\\'è una novità per te','Non la perdi tra le pagine del browser'],
    dentro:()=>false,dopoDentro:'Entra una volta col tuo nome utente e la password.',dopoFuori:'',
    puo:()=>true,messaggio:t=>console.log(t),alCambio:()=>{},chiave:'app_inst',giorni:[1,3,7,30],soloSu:'',spazioSotto:'16px'},window.INSTALLA_APP);
  if(!APP.indirizzo)APP.indirizzo=APP.sito.length>16?APP.sito.slice(0,15)+'…':APP.sito;
""",s,count=1)
r("const S0=()=>!!S.me;","const S0=()=>!!APP.dentro();")
r("S0() ? 'Entra una volta col tuo nome utente e la password.' : 'Se chiede un codice, è nel messaggio d\\'invito.'","S0() ? APP.dopoDentro : APP.dopoFuori")
r("const riga2 = t => `","const riga2 = t => !t ? '' : `")
r("navSync()","APP.alCambio()",2)
r("${ic('x')}","${X}",2)
# il foglio con le 4 schede: prima lo apriva l'app, ora se lo fa da solo
r("function apri(op={}){stile();const io=tipoMio();S.gvDev=op.dev||io.dev;\n    openSheet({cls:'tall',gv:1,render(){const dev=S.gvDev,","function apri(op={}){stile();chiudiVideo(true);const io=tipoMio();let scelto=op.dev||io.dev;\n    foglio(()=>{const dev=scelto,")
r('data-a="closeSheet"','data-ia="chiudi"'); r('data-a="instDev"','data-ia="scheda"')
r(""".join('')}</ol>`}})}""",""".join('')}</ol>`},v=>{scelto=v})}
  const X='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  let ridisegna=null,primaFuoco=null;
  function foglio(render,scegli){chiudiFoglio(true);primaFuoco=document.activeElement;const v=document.createElement('div');v.className='ia-velo';v.innerHTML='<div class="ia-foglio" role="dialog" aria-modal="true" aria-label="Salva l\\'app" tabindex="-1"></div>';
    const f=v.firstChild;ridisegna=()=>{f.innerHTML=render();avvia()};
    v.addEventListener('click',e=>{const b=e.target.closest('[data-ia]');if(e.target===v||b&&b.dataset.ia==='chiudi')return chiudiFoglio();if(b&&b.dataset.ia==='scheda'){scegli(b.dataset.v);gv.t0=0;gv.fermo=null;return ridisegna()}if(e.target.closest('.gv'))pausa()});
    v.addEventListener('keydown',e=>{if(e.key==='Escape')chiudiFoglio()});document.body.appendChild(v);gv.t0=0;gv.fermo=null;ridisegna();f.focus({preventScroll:true});APP.alCambio()}
  function chiudiFoglio(muto){const v=document.querySelector('.ia-velo');if(!v)return false;v.remove();if(primaFuoco&&primaFuoco.focus)primaFuoco.focus({preventScroll:true});if(!muto)APP.alCambio();return true}
  /* la carta «Vuoi salvare l'app?» e la richiesta del browser (Chrome, Edge, Samsung: con quella basta un tocco) */
  const mem=o=>{let c={};try{c=JSON.parse(localStorage.getItem(APP.chiave))||{}}catch(e){}if(o){c=Object.assign(c,o);try{localStorage.setItem(APP.chiave,JSON.stringify(c))}catch(e){}}return c};
  let ev=null;const su=()=>navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)').matches;
  function puo(){const c=mem(),a=document.activeElement;if(su()||c.ok||Number(c.poi||0)>Date.now()||document.hidden||APP.soloSu&&location.hostname!==APP.soloSu)return false;
    if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||document.querySelector('.ia-carta,.gv-volante,.ia-velo'))return false;return!!APP.puo()}
  const via=()=>document.querySelectorAll('.ia-carta').forEach(d=>d.remove());
  function carta(){if(!puo())return;stile();const d=document.createElement('div');d.className='ia-carta';d.setAttribute('role','dialog');d.setAttribute('aria-label','Salva l\\'app');
    d.innerHTML=`<div class="ia-testa"><img src="${APP.icona}" alt="" width="52" height="52"><h2>Vuoi salvare l'app?</h2></div><ul>${APP.vantaggi.map(x=>`<li>${x}</li>`).join('')}</ul>
    <div class="ia-tasti"><button type="button" class="ia-btn" data-ia="no">Non ora</button><button type="button" class="ia-btn pieno" data-ia="si">${ev?'Salva l\\'app':'▶ Guarda come si fa'}</button></div>`;
    d.addEventListener('click',e=>{const b=e.target.closest('[data-ia]');if(b)b.dataset.ia==='si'?vai():no()});document.body.appendChild(d)}
  function no(){const n=Number(mem().n||0);mem({n:n+1,poi:Date.now()+APP.giorni[Math.min(n,APP.giorni.length-1)]*864e5});via()}
  async function vai(){via();const e=ev;if(!e){const t=tipoMio();if(!(t.video&&apriVideo(t.video,{alChiudi:()=>mem({poi:Date.now()+864e5})})))apri();return}
    ev=null;try{await e.prompt();const x=await e.userChoice;if(x&&x.outcome!=='accepted')no()}catch(_){apri()}}
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;if(mem().ok)mem({ok:0});if(document.querySelector('.ia-carta')){via();carta()}});
  addEventListener('appinstalled',()=>{ev=null;mem({ok:Date.now()});via();APP.messaggio('Fatto! Ora chiudi questa pagina e apri '+APP.nome+' dalla sua icona.')});
  function parti(){if(su())return;if(navigator.getInstalledRelatedApps)navigator.getInstalledRelatedApps().then(l=>{if(l&&l.length){mem({ok:Date.now()});via()}},()=>{});
    setTimeout(()=>{carta();const t=setInterval(()=>{if(su()||mem().ok)return clearInterval(t);carta()},8000)},2500)}
  /* tasto indietro del telefono: true = c'era qualcosa di aperto ed è stato chiuso */
  const indietro=()=>{if(document.querySelector('.gv-volante')){chiudiVideo();return true}return chiudiFoglio()};""")
# colori e carattere: variabili proprie, così il modulo non tocca quelle dell'app (e viceversa)
a=s.index('  const CSS=`')+len('  const CSS=`'); b=s.index('`;',a); css=s[a:b]
nomi={'lagoon':'colore','on-lagoon':'sucolore','surface':'fondo','sunk':'fondo2','ink':'testo','ink2':'testo2','sand':'punto','font':'carattere'}
for x in sorted(nomi,key=len,reverse=True): css=css.replace('var(--%s)'%x,'var(--ia-%s)'%nomi[x])
assert 'var(--' not in css.replace('var(--ia-',''),'variabile di Jona rimasta'
css+=""".ia-velo,.ia-carta,.gv-volante{--ia-colore:${APP.colore};--ia-sucolore:${APP.suColore};--ia-fondo:#fff;--ia-fondo2:#f1efec;--ia-testo:#1d1d1f;--ia-testo2:#55524d;--ia-punto:#b9b2a8;--ia-carattere:${APP.carattere};font-family:var(--ia-carattere);box-sizing:border-box}
.ia-velo *,.ia-carta *,.gv-volante *{box-sizing:border-box}
.ia-velo{position:fixed;inset:0;z-index:48;background:rgba(0,0,0,.5);display:grid;align-items:end;justify-items:center}.ia-foglio{background:var(--ia-fondo);color:var(--ia-testo);width:100%;max-width:560px;max-height:92vh;max-height:92dvh;overflow:auto;border-radius:20px 20px 0 0;padding:8px 16px calc(20px + env(safe-area-inset-bottom,0px));font-size:17px;line-height:1.4;outline:0}
.ia-foglio .grab{width:44px;height:5px;border-radius:3px;background:var(--ia-punto);margin:4px auto 8px}.ia-foglio .sh-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.ia-foglio .sh-t{font-size:22px;font-weight:700}.ia-foglio .ph-t{font-size:18px;margin:14px 0 6px}.ia-foglio .ph-ol{margin:0;padding-left:26px;display:grid;gap:8px}.ia-foglio .muted{color:var(--ia-testo2);font-size:15px}
.ia-velo .icon-btn,.gv-volante .icon-btn{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer;padding:0}.gi-tab{cursor:pointer}.gi-tab,.ia-btn{font-family:inherit}
.ia-carta{position:fixed;z-index:46;left:10px;right:10px;bottom:calc(${APP.spazioSotto} + env(safe-area-inset-bottom,0px));max-width:520px;margin:0 auto;background:var(--ia-fondo);color:var(--ia-testo);border:1.5px solid var(--ia-colore);border-radius:20px;box-shadow:0 12px 34px rgba(0,0,0,.32);padding:16px}
.ia-testa{display:flex;align-items:center;gap:12px}.ia-testa img{border-radius:13px;flex:none}.ia-testa h2{margin:0;font-size:21px;line-height:1.2}.ia-carta ul{list-style:none;margin:12px 0 14px;padding:0;display:grid;gap:6px;font-size:16px}.ia-carta li{display:flex;gap:9px;line-height:1.35}.ia-carta li::before{content:'✓';color:var(--ia-colore);font-weight:700}
.ia-tasti{display:grid;grid-template-columns:1fr 1.6fr;gap:10px}.ia-btn{min-height:50px;border-radius:14px;border:1.5px solid var(--ia-colore);background:transparent;color:var(--ia-colore);font-size:17px;font-weight:600;cursor:pointer;padding:0 10px}.ia-btn.pieno{background:var(--ia-colore);color:var(--ia-sucolore)}
@media (prefers-color-scheme:dark){.ia-velo,.ia-carta,.gv-volante{--ia-fondo:#1f2022;--ia-fondo2:#2b2d30;--ia-testo:#f3f1ee;--ia-testo2:#c4beb5;--ia-punto:#6d6a65}}"""
s=s[:a]+css+s[b:]
r("window.Guida={apri,","window.InstallaApp={parti,carta,indietro,apri,chiudiFoglio,")
testa="""/* installa-app.js · far salvare una web app sulla schermata Home (Android, iPhone, iPad, computer) coi video disegnati dal codice.
   Un file solo, nessuna libreria. GENERATO da archivio/D67/lavoro/d67-modulo.py: non si cambia a mano.
   Uso:  <script>window.INSTALLA_APP={nome:'Nome app',sito:'app.esempio.it',icona:'icona-192.png',colore:'#1F7F86',puo:()=>carrelloVuoto()}</script>
         <script src="installa-app.js"></script><script>InstallaApp.parti()</script>
   InstallaApp.apri() = guida con 4 schede (riga fissa nel menù) · InstallaApp.indietro() = per il tasto indietro del telefono.
   Nomi dei tasti ricontrollati il 22/12/2026: cambiano, vanno riguardati a ogni progetto nuovo. */
"""
s=testa+s
via=[x for x in ('Jona','jona','openSheet','closeSheet','refreshSheet','navSync','S.gvDev','S.me','toast(',"ic('",'Ynoy','YNOY','--lagoon') if x in s]
assert not via,via
open('archivio/D67/lavoro/installa-e-notifiche/installa-app.js','w',encoding='utf-8').write(s); print(len(s.encode()),'byte')
