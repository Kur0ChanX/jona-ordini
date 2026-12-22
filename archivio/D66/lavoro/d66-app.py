# D66: carta «Vuoi salvare l'app?» e guida in index.html. Uso: python3 -I d66-app.py <cartella del progetto>. Da lanciare DOPO l'unione della v126.
import sys
R=sys.argv[1].rstrip('/')+'/'
s=open(R+'index.html',encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("function pushAsk(){","""/* D66: app sulla schermata Home. INST.ev = richiesta di installazione del browser (Chrome, Edge, Samsung): con quella basta un tocco; senza, il
   video disegnato di moduli/guida.js. jona_inst = {n: volte «Non ora», poi: quando richiederlo, ok: installata}. La carta sta fuori da #app,
   così un ridisegno non la tocca. Mai sopra un foglio, la chat, un campo che si sta scrivendo, un carrello pieno, un invito in corso. */
const INST={ev:null},INST_GG=[1,3,7,30],INST_SITO='jona-ristorante-by-ynoy-corp.pages.dev';
const instSu=()=>navigator.standalone===true||!!(window.matchMedia&&matchMedia('(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)').matches);
const instSet=o=>ls('jona_inst',Object.assign({},ls('jona_inst'),o));
function instPuo(){const c=ls('jona_inst')||{},a=document.activeElement;
  if(DEMO||S.upd||OLD_URL||instSu()||c.ok||Number(c.poi||0)>now()||sheets.length||CHAT.box||ls('jona_itk')||document.hidden)return false;
  if(location.hostname!==INST_SITO&&!ls('jona_inst_prova'))return false;
  if(S.cart&&S.cart.length||a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return false;
  return!document.querySelector('.salva-carta,.gv-volante')}
function instVia(){document.querySelectorAll('.salva-carta').forEach(d=>d.remove())}
function instCarta(){if(!instPuo())return;const pc=!/Android|iPhone|iPad|iPod/.test(navigator.userAgent)&&!iosDev(),d=document.createElement('div');
  d.className='salva-carta';d.setAttribute('role','dialog');d.setAttribute('aria-label','Salva l\\'app');
  d.innerHTML=`<div class="sc-testa"><img src="jona-icon-192.png" alt="" width="52" height="52"><h2>Vuoi salvare l'app?</h2></div>
  <ul><li>Si apre con un tocco, come le altre app</li><li>Ti avvisa quando c'è una novità per te</li><li>Non la perdi tra le pagine del ${pc?'computer':'telefono'}</li></ul>
  <div class="sc-tasti"><button type="button" class="btn ghost" data-a="instNo">Non ora</button><button type="button" class="btn primary" data-a="instGo">${INST.ev?'Salva l\\'app':'▶ Guarda come si fa'}</button></div>`;
  document.body.appendChild(d)}
const instNo=()=>{const c=ls('jona_inst')||{},n=Number(c.n||0);instSet({n:n+1,poi:now()+INST_GG[Math.min(n,INST_GG.length-1)]*864e5});instVia()};
const instGuida=f=>modLoad('guida').then(f,()=>toast('La guida non si apre senza rete. Riprova tra poco.','warn'));
async function instGo(){instVia();const e=INST.ev;
  if(!e)return instGuida(()=>{const t=Guida.tipoMio();if(!(t.video&&Guida.apriVideo(t.video,{alChiudi:()=>instSet({poi:now()+864e5})})))Guida.apri()});
  INST.ev=null;try{await e.prompt();const x=await e.userChoice;if(x&&x.outcome!=='accepted')instNo()}catch(_){instGuida(()=>Guida.apri())}}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST.ev=e;if((ls('jona_inst')||{}).ok)instSet({ok:0});if(document.querySelector('.salva-carta')){instVia();instCarta()}});
addEventListener('appinstalled',()=>{INST.ev=null;instSet({ok:now()});instVia();toast('Fatto! Ora chiudi questa pagina e apri Jona dalla sua icona.')});
function instAvvia(){if(DEMO||instSu())return;
  if(navigator.getInstalledRelatedApps)navigator.getInstalledRelatedApps().then(l=>{if(l&&l.length){instSet({ok:now()});instVia()}},()=>{});
  setTimeout(()=>{instCarta();const t=setInterval(()=>{if(instSu()||(ls('jona_inst')||{}).ok)return clearInterval(t);instCarta()},8000)},2500)}
function pushAsk(){""")
r("""data-a="${den||iw?'pushHelp':'pushOn'}">${den?'Come fare':'Attiva'}""","""data-a="${iw?'instOpen':den?'pushHelp':'pushOn'}">${iw?'Guarda il video':den?'Come fare':'Attiva'}""")
r("""  <button type="button" class="imp-opt" data-a="logout">${ic('logout')}<div><b>Esci</b>""","""  ${DEMO?'':`<button type="button" class="imp-opt" data-a="instOpen">${ic('download')}<div><b>Salva l'app sul telefono</b><span>Guida con i video: iPhone, Android, iPad e computer</span></div></button>`}
  <button type="button" class="imp-opt" data-a="logout">${ic('logout')}<div><b>Esci</b>""")
r("  closeSheet:()=>closeSheet(),\n","  closeSheet:()=>closeSheet(),instGo:()=>instGo(),instNo:()=>instNo(),instOpen:()=>{closeSheet();instGuida(()=>Guida.apri())},instDev:d=>{S.gvDev=d.v;refreshSheet()},\n")
r("const navCan=()=>!!(CHAT.box||","const navCan=()=>!!(window.Guida&&Guida.aperto()||CHAT.box||")
r("function navBack(){\n","function navBack(){\n  if(window.Guida&&Guida.aperto())return Guida.chiudiVideo();\n")
r(".ph-ol{margin:4px 0 8px;",""".salva-carta{position:fixed;z-index:46;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px));max-width:520px;margin:0 auto;background:var(--surface);color:var(--ink);border:1.5px solid var(--lagoon);border-radius:20px;box-shadow:0 12px 34px rgba(0,0,0,.32);padding:16px;animation:sc-sale .3s ease-out}
.salva-carta .sc-testa{display:flex;align-items:center;gap:12px}.salva-carta img{border-radius:13px;flex:none}.salva-carta h2{margin:0;font:600 21px/1.2 var(--font)}
.salva-carta ul{list-style:none;margin:12px 0 14px;padding:0;display:grid;gap:6px;font-size:16px}.salva-carta li{display:flex;gap:9px;line-height:1.35}.salva-carta li::before{content:'✓';color:var(--lagoon);font-weight:700}
.salva-carta .sc-tasti{display:grid;grid-template-columns:1fr 1.6fr;gap:10px}.salva-carta .btn{width:100%;margin:0;min-height:50px}body:has(.sheet-wrap) .salva-carta{display:none}
@keyframes sc-sale{from{transform:translateY(16px);opacity:0}}@media (prefers-reduced-motion:reduce){.salva-carta{animation:none}}
.ph-ol{margin:4px 0 8px;""")
assert s.count('\nboot();')==1; s=s.replace('\nboot();','\nboot();instAvvia();')
open(R+'index.html','w',encoding='utf-8').write(s)
p=R+'sw.js'; t=open(p,encoding='utf-8').read(); assert t.count("'./moduli/ricette.js',")==1
open(p,'w',encoding='utf-8').write(t.replace("'./moduli/ricette.js',","'./moduli/ricette.js', './moduli/guida.js',"))
print('ok')
