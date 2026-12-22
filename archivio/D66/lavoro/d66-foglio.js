  /* che telefono è, che browser è, quale video va bene ('' = passi scritti) */
  function tipoMio(ua=navigator.userAgent,tocchi=navigator.maxTouchPoints||0){
    if(DENTRO_APP.test(ua))return{dev:/Android/.test(ua)?'android':'iphone',video:'',br:'social'};
    if(/iPhone|iPod/.test(ua))return{dev:'iphone',video:tipoIPhone(ua),br:/CriOS/.test(ua)?'chrome':tipoIPhone(ua)?'safari':'altro'};
    if(/iPad/.test(ua)||/Macintosh/.test(ua)&&tocchi>1)return{dev:'ipad',video:'',br:/CriOS/.test(ua)?'chrome':'safari'};
    if(/Android/.test(ua))return{dev:'android',video:tipoAndroid(ua),br:/SamsungBrowser/.test(ua)?'samsung':/Firefox/.test(ua)?'firefox':'chrome'};
    const br=/Edg\//.test(ua)?'edge':/Firefox/.test(ua)?'firefox':/Chrome\//.test(ua)?'chrome':/Macintosh/.test(ua)&&/Safari/.test(ua)?'safari':'altro';
    return{dev:'pc',video:br==='edge'?'pce':br==='chrome'?'pc':'',br}}
  const C='<b>Condividi</b>',CASA='<b>Aggiungi alla schermata Home</b>',ALTRO='Non c\'è? Tocca <b>Mostra altro</b>, o in fondo <b>Modifica azioni</b>.';
  const SOCIAL=['Sei dentro un\'altra app (Instagram, Facebook…). Tocca i <b>tre puntini</b> in alto a destra.','Scegli <b>Apri nel browser</b> (o <b>Apri in Safari</b>, <b>Apri in Chrome</b>).','Quando la pagina si riapre, torna qui: ti spiego come salvarla.'];
  /* passi scritti: per chi preferisce leggere, per i browser senza video e per aiutare un collega con un telefono diverso */
  function passi(dev,br){
    if(br==='social')return SOCIAL;
    if(dev==='iphone')return br==='altro'?['Apri questa pagina con <b>Safari</b> (o con Chrome): da questo browser l\'app non si può salvare.',`In Safari tocca ${C}, poi ${CASA}.`,'Tocca <b>Aggiungi</b> in alto a destra.']
      :[`Tocca ${C}: il quadrato con la freccia in su. ${br==='chrome'?'È in alto a destra.':'È in basso. Se non c\'è, tocca <b>⋯</b>: è lì dentro.'}`,`Scorri in giù e tocca ${CASA}. ${ALTRO}`,'Lascia acceso <b>Apri come app web</b>, se c\'è. Poi tocca <b>Aggiungi</b>.',`Chiudi il browser e apri <b>${APP.nome}</b> dalla nuova icona.`];
    if(dev==='ipad')return[`Tocca ${C}, in alto a destra: il quadrato con la freccia in su.`,`Tocca ${CASA}. ${ALTRO}`,'Tocca <b>Aggiungi</b>.',`Apri <b>${APP.nome}</b> dalla nuova icona.`];
    if(dev==='android')return br==='samsung'?['Tocca le <b>tre righe</b> in basso a destra.','Tocca <b>Aggiungi pagina a</b>, poi <b>Schermata Home</b>.','Tocca <b>Aggiungi</b>.',`Apri <b>${APP.nome}</b> dalla nuova icona.`]
      :br==='firefox'?['Tocca i <b>tre puntini</b> accanto all\'indirizzo.','Tocca <b>Installa</b> o <b>Aggiungi a schermata Home</b>.',`Conferma e apri <b>${APP.nome}</b> dalla nuova icona.`]
      :['Tocca i <b>tre puntini ⋮</b> in alto a destra.','Tocca <b>Installa e crea scorciatoia</b> (o <b>Aggiungi a schermata Home</b>).','Tocca <b>Installa</b>. Se te lo chiede ancora, di nuovo <b>Installa</b>.',`Apri <b>${APP.nome}</b> dalla nuova icona.`];
    return br==='safari'?[`Nel Mac, in Safari, clicca ${C} in alto a destra.`,'Clicca <b>Aggiungi al Dock</b>, poi <b>Aggiungi</b>.',`Apri <b>${APP.nome}</b> dal Dock.`]
      :br==='edge'?['Clicca <b>…</b> in alto a destra.','Clicca <b>Altri strumenti</b> → <b>App</b> → <b>Installa questo sito come app</b>.','Clicca <b>Installa</b>.']
      :br==='firefox'||br==='altro'?[`Apri questa pagina con <b>Chrome</b> o <b>Edge</b>: ${APP.sito}`,'Clicca il disegno in fondo alla riga dell\'indirizzo, poi <b>Installa</b>.']
      :['Clicca i <b>tre puntini ⋮</b> in alto a destra.','Clicca <b>Trasmetti, salva e condividi</b> → <b>Installa questa pagina come app</b>.','Clicca <b>Installa</b>.']}
  const SCHEDE=[['iphone','iPhone'],['android','Android'],['ipad','iPad'],['pc','Computer']],VIDEO_DI={iphone:'26',android:'an',ipad:'',pc:'pc'};
  /* foglio con 4 schede: si apre su quella di questo telefono; le altre servono ad aiutare un collega */
  function apri(op={}){stile();const io=tipoMio();S.gvDev=op.dev||io.dev;
    openSheet({cls:'tall',gv:1,render(){const dev=S.gvDev,mio=dev===io.dev,v=mio?io.video:VIDEO_DI[dev],br=mio?io.br:dev==='pc'||dev==='android'?'chrome':'safari';
      setTimeout(()=>stringi(document),0);
      return`<div class="grab"></div><div class="sh-h"><div class="sh-t">Salva l'app</div><button type="button" class="icon-btn" data-a="closeSheet" aria-label="Chiudi">${ic('x')}</button></div>
  <div class="gi-tabs" role="tablist">${SCHEDE.map(([k,n])=>`<button type="button" class="gi-tab" role="tab" aria-selected="${k===dev}" data-a="instDev" data-v="${k}">${n}</button>`).join('')}</div>
  ${mio?'':`<p class="muted small" style="margin:10px 0 0">Questi passi sono per ${dev==='pc'?'un computer':'un '+SCHEDE.find(x=>x[0]===dev)[1]}. Tu ora usi ${io.dev==='pc'?'un computer':'un '+SCHEDE.find(x=>x[0]===io.dev)[1]}.</p>`}
  ${v?video(v):''}<h3 class="ph-t">${v?'Gli stessi passi, scritti':'Fai così'}</h3><ol class="ph-ol">${passi(dev,br).map(x=>`<li>${x}</li>`).join('')}</ol>`}})}
  const CSS=`.gi-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:var(--sunk);border-radius:12px;padding:4px;gap:4px}.gi-tab{border:0;background:transparent;border-radius:9px;min-height:44px;font:600 15px var(--font);color:var(--ink2);min-width:0;padding:0 2px}
.gi-tab[aria-selected="true"]{background:var(--surface);color:var(--lagoon);box-shadow:0 1px 3px rgba(0,0,0,.18)}
.gf-num{flex:none;width:30px;height:30px;border-radius:50%;background:var(--lagoon);color:var(--on-lagoon);font-weight:700;display:grid;place-items:center}
.gv{margin:14px 0 4px;display:grid;justify-items:center;gap:10px;background:var(--sunk);border-radius:16px;padding:14px 12px 12px}.gv-tel{width:min(62vw,230px);height:auto;display:block;cursor:pointer}.gv[data-gv^="pc"] .gv-tel{width:min(100%,460px)}
.gv-dida{display:flex;gap:12px;align-items:center;width:100%;min-height:4.6em;font-size:17px;line-height:1.35;margin:0;color:var(--ink)}.gv-riga2{display:block;margin-top:4px;font-size:15px;color:var(--ink2)}
.gv-sotto{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px}.gv-punti{display:flex;gap:6px}.gv-punti i{width:9px;height:9px;border-radius:50%;background:var(--sand)}.gv-punti i.on{background:var(--lagoon)}
.gv-stato{font-size:14px;color:var(--ink2)}.gv.fermo .gv-stato{color:var(--lagoon);font-weight:600}
.gv-volante{position:fixed;z-index:49;top:calc(env(safe-area-inset-top,0px) + 6px);left:8px;right:8px;max-width:520px;margin:0 auto;background:var(--surface);color:var(--ink);border:2px solid var(--lagoon);border-radius:18px;box-shadow:0 8px 28px rgba(0,0,0,.35);padding:8px 12px 12px;cursor:pointer;animation:gv-entra .25s ease-out}
.gv-volante .gv-titolo{margin:10px 54px 8px 2px;font-size:17px;font-weight:700;color:var(--lagoon);line-height:1.2}.gv-volante .gv-chiudi{position:absolute;top:4px;right:4px}
.gv-volante .gv{margin:0;padding:0;background:none;grid-template-columns:auto 1fr;grid-template-rows:1fr auto;column-gap:12px;row-gap:8px;align-items:center;justify-items:start}.gv-volante .gv-tel{grid-row:1/3;height:min(33vh,280px);width:auto}
.gv-volante .gv[data-gv^="pc"]{grid-template-columns:1fr}.gv-volante .gv[data-gv^="pc"] .gv-tel{grid-row:auto;width:100%;height:auto}.gv-volante .gv-sotto{flex-direction:column;align-items:flex-start;gap:8px}
@keyframes gv-entra{from{transform:translateY(-16px);opacity:0}}@media (prefers-reduced-motion:reduce){.gv-volante{animation:none}}`;
  function stile(){if(document.getElementById('gv-stile'))return;const s=document.createElement('style');s.id='gv-stile';s.textContent=CSS;document.head.appendChild(s)}
