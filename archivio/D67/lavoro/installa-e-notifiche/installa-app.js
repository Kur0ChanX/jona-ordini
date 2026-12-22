/* installa-app.js · far salvare una web app sulla schermata Home (Android, iPhone, iPad, computer) coi video disegnati dal codice.
   Un file solo, nessuna libreria. GENERATO da archivio/D67/lavoro/d67-modulo.py: non si cambia a mano.
   Uso:  <script>window.INSTALLA_APP={nome:'Nome app',sito:'app.esempio.it',icona:'icona-192.png',colore:'#1F7F86',puo:()=>carrelloVuoto()}</script>
         <script src="installa-app.js"></script><script>InstallaApp.parti()</script>
   InstallaApp.apri() = guida con 4 schede (riga fissa nel menù) · InstallaApp.indietro() = per il tasto indietro del telefono.
   Nomi dei tasti ricontrollati il 22/12/2026: cambiano, vanno riguardati a ogni progetto nuovo. */
(function(){
  /* tutto ciò che cambia da un'app all'altra sta qui: lo passa InstallaApp.avvia({…}) */
  const APP=Object.assign({nome:'La mia app',sito:location.hostname,icona:'icona-192.png',colore:'#1F7F86',suColore:'#fff',carattere:'system-ui,sans-serif',
    vantaggi:['Si apre con un tocco, come le altre app','Ti avvisa quando c\'è una novità per te','Non la perdi tra le pagine del browser'],
    dentro:()=>false,dopoDentro:'Entra una volta col tuo nome utente e la password.',dopoFuori:'',
    puo:()=>true,messaggio:t=>console.log(t),alCambio:()=>{},chiave:'app_inst',giorni:[1,3,7,30],soloSu:'',spazioSotto:'16px'},window.INSTALLA_APP);
  if(!APP.indirizzo)APP.indirizzo=APP.sito.length>16?APP.sito.slice(0,15)+'…':APP.sito;
  const COLORE=APP.colore,GRIGIO='#d9d4cc',SCURO='#1d1d1f';
  const icona=(x,y,l,r)=>`<clipPath id="gi${x}-${y}"><rect x="${x}" y="${y}" width="${l}" height="${l}" rx="${r}"/></clipPath><image href="${APP.icona}" x="${x}" y="${y}" width="${l}" height="${l}" clip-path="url(#gi${x}-${y})"/>`;
  const versioneIOS = ua => { const m = /Version\/(\d+)/.exec(ua); return m ? +m[1] : 0; };
  /* ogni disegno sta in un telefono di 120 × 210 unità */
  const tel = (dentro, testo) => `<svg class="gf-fig" viewBox="0 0 120 210" role="img" aria-label="${testo}">
    <rect x="2" y="2" width="116" height="206" rx="18" fill="${SCURO}"/><rect x="6" y="6" width="108" height="198" rx="14" fill="#fff"/>
    <rect x="44" y="10" width="32" height="8" rx="4" fill="${SCURO}"/>
    <text x="14" y="34" font-size="8" font-weight="700" fill="${COLORE}">${APP.nome}</text>
    <rect x="14" y="42" width="92" height="22" rx="5" fill="#f3ece2"/><rect x="14" y="70" width="60" height="5" rx="2" fill="${GRIGIO}"/>
    <rect x="14" y="80" width="80" height="5" rx="2" fill="${GRIGIO}"/><rect x="14" y="90" width="70" height="5" rx="2" fill="${GRIGIO}"/>
    ${dentro}</svg>`;
  const condividi = (x, y, c = SCURO) => `<path d="M${x} ${y - 5}v7M${x - 3} ${y - 2}l3-3 3 3M${x - 4} ${y}h-1v6h10v-6h-1" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const indirizzo = (x, w, y = 186) => `<rect x="${x}" y="${y - 9}" width="${w}" height="18" rx="9" fill="#eceae6"/>
    ${scritta(x + w / 2, y + 2.5, APP.indirizzo, 6.5, w - 10, 'text-anchor="middle" fill="#555"')}`;
  const scritta = (x, y, t, fs, max, extra = '') => `<text x="${x}" y="${y}" font-size="${fs}" data-max="${max}" ${extra}>${t}</text>`;
  /* accorcia una scritta solo se, col carattere di quel telefono, esce dalla sua larghezza massima (data-max) */
  function stringi(root) {
    if (!root || !root.querySelectorAll) return;
    const caratteri = !document.fonts || document.fonts.status !== 'loading';
    root.querySelectorAll('svg text[data-max]').forEach(t => {
      if (t.dataset.misurata) return;
      let w = 0; try { w = t.getComputedTextLength(); } catch (e) { return; }
      if (!w) return;
      if (w > +t.dataset.max) { t.setAttribute('textLength', t.dataset.max); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      if (caratteri) t.dataset.misurata = '1';
    });
  }
  const barraClassica = () => indirizzo(12, 96, 166) + `<rect x="6" y="178" width="108" height="26" fill="#f6f5f3"/>`
    + [18, 39, 81, 102].map((x, i) => `<rect x="${x - 3}" y="${188}" width="6" height="6" rx="1" fill="${i < 2 ? 'none' : GRIGIO}" stroke="${GRIGIO}"/>`).join('')
    + condividi(60, 190);
  const barraChrome = () => `<rect x="6" y="20" width="108" height="20" fill="#f6f5f3"/>` + indirizzo(12, 80, 30) + condividi(102, 30);
  const rigaHome = y => `<rect class="gv-riga" x="12" y="${y}" width="96" height="22" rx="5" fill="#fff" stroke="${COLORE}" stroke-width="1.5"/>
    ${scritta(16, y + 14, 'Aggiungi alla schermata Home', 5.6, 76, `font-weight="700" fill="${SCURO}"`)}
    <rect x="96" y="${y + 6}" width="9" height="9" rx="2" fill="none" stroke="${SCURO}" stroke-width="1.1"/><path d="M100.5 ${y + 8}v5M98 ${y + 10.5}h5" stroke="${SCURO}" stroke-width="1.1"/>`;
  const rigaFoglio = (t, y, c = '#555') => `<rect x="12" y="${y}" width="96" height="18" rx="5" fill="#fff"/>${scritta(18, y + 12, t, 6.5, 84, `fill="${c}"`)}`;
  const testaFoglio = `<rect x="6" y="60" width="108" height="144" rx="14" fill="#f2f1ef"/><rect x="52" y="64" width="16" height="3" rx="1.5" fill="#c8c4bd"/>`;
  const iconeFoglio = [22, 44, 66, 88].map(x => `<circle cx="${x + 4}" cy="85" r="8" fill="${GRIGIO}"/>`).join('');
  const aggiungi = conInterruttore => `<rect x="6" y="24" width="108" height="180" fill="#f2f1ef"/>
    ${scritta(12, 41, 'Annulla', 7.5, 30, 'fill="#555"')}${scritta(106, 41, 'Aggiungi', 8, 36, 'font-weight="700" text-anchor="end" fill="#0a64d6"')}
    <rect x="12" y="52" width="96" height="34" rx="6" fill="#fff"/>${icona(17,57,24,6)}
    ${scritta(46, 68, APP.nome, 6.5, 58, `fill="${SCURO}"`)}
    ${conInterruttore ? `<rect x="12" y="94" width="96" height="22" rx="6" fill="#fff"/>${scritta(17, 108, 'Apri come app web', 6.5, 64, `fill="${SCURO}"`)}
    <rect x="86" y="99" width="18" height="11" rx="5.5" fill="#34c759"/><circle cx="98.5" cy="104.5" r="4.3" fill="#fff"/>
    ${scritta(94, 127, 'acceso ✓', 6.5, 26, 'font-weight="700" text-anchor="middle" fill="#2a8f3f"')}` : ''}`;
  /* VIDEO = disegno animato, non un file: ogni fotogramma dipende solo dal tempo. Durate in ms, sempre più corte: la prima scena conta di più */
  const DURATE = [4000, 3400, 2900, 2500, 2200], SCORRE = 3200, ENTRA = 350;
  const durata = (i, cosa) => cosa === 'scorri' ? Math.max(SCORRE, DURATE[i]) : DURATE[Math.min(i, DURATE.length - 1)];
  const lento = k => k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  const tra = (a, b, k) => a + (b - a) * k;
  const SCORRE_DI = 66;
  const foglioVideo = () => `${testaFoglio}
    <clipPath id="gv-taglio"><rect x="6" y="74" width="108" height="130"/></clipPath><g clip-path="url(#gv-taglio)"><g class="gv-lista">
    ${iconeFoglio}
    ${['Copia', 'Aggiungi ai preferiti', 'Aggiungi a Note', 'Trova nella pagina', 'Stampa'].map((t, i) => rigaFoglio(t, 98 + i * 22)).join('')}
    ${rigaHome(208)}${rigaFoglio('Modifica azioni…', 234, '#aaa')}</g></g>`;
  const casa = () => `<rect x="6" y="6" width="108" height="198" rx="14" fill="#cfe3ee"/><rect x="44" y="10" width="32" height="8" rx="4" fill="${SCURO}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<rect x="${15 + (i % 4) * 24}" y="${30 + Math.floor(i / 4) * 30}" width="18" height="18" rx="5" fill="${['#7fb069', '#f2b134', '#6c8ead', '#e07a5f', '#9a8c98'][i % 5]}"/>`).join('')}
    <g class="gv-icona" style="transform-box:fill-box;transform-origin:center">${icona(63,90,18,5)}</g>
    ${scritta(72, 116, APP.nome, 5, 40, `class="gv-nome" text-anchor="middle" fill="${SCURO}"`)}
    <rect x="12" y="176" width="96" height="24" rx="10" fill="rgba(255,255,255,.55)"/>
    ${[0, 1, 2, 3].map(i => `<rect x="${18 + i * 24}" y="179" width="18" height="18" rx="5" fill="${['#34c759', '#0a84ff', '#ff9f0a', '#5e5ce6'][i]}"/>`).join('')}`;
  /* ANDROID, Chrome: colori del menu dal tema del telefono */
  const BLU_MENU = '#11295e';
  const TEMA = {
    scuro: { barra: '#202124', linea: '#202124', ico: '#fff', tit: '#e8eaed', url: '#9aa0a6', menu: BLU_MENU, tondi: '#0b1f47', testo: '#fff', sep: '#2c4479', piede: '#aab4cf', dentro: '#0b1f47', sotto: '#c6cde0', segna: '#ffb4b4', tondo: '#202124' },
    chiaro: { barra: '#fff', linea: '#dadce0', ico: '#1f1f1f', tit: '#1f1f1f', url: '#5f6368', menu: '#f3f5fb', tondi: '#dfe3eb', testo: '#1f1f1f', sep: '#dadce0', piede: '#5f6368', dentro: '#fff', sotto: '#5f6368', segna: COLORE, tondo: '#eceae6' } };
  const temaScuro = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  const PUNTINI_V = (x, y, c = '#fff') => [-3.4, 0, 3.4].map(d => `<circle cx="${x}" cy="${y + d}" r="1.1" fill="${c}"/>`).join('');
  const statoAndroid = '<path d="M20 6h80q14 0 14 14H6q0-14 14-14z" fill="#000"/><circle cx="60" cy="13" r="2.4" fill="#333"/>';
  const barraAndroid = (T, testo = true) => `${statoAndroid}<rect x="6" y="20" width="108" height="22" fill="${T.barra}"/><path d="M6 42h108" stroke="${T.linea}" stroke-width=".6"/>
    <path d="M11 28l5 5M16 28l-5 5" stroke="${T.ico}" stroke-width="1.1" stroke-linecap="round"/><path d="M21 29l3 3 3-3" fill="none" stroke="${T.ico}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
    ${testo ? scritta(32, 29.5, APP.nome, 4.6, 54, `fill="${T.tit}"`) + scritta(32, 36.5, APP.sito, 3.8, 54, `fill="${T.url}"`) : ''}
    ${condividi(95, 31, T.tit)}${PUNTINI_V(106, 31, T.ico)}`;
  const menuAndroid = T => `<rect x="34" y="22" width="80" height="122" rx="9" fill="${T.menu}" stroke="${T.sep}" stroke-width=".4"/>
    ${[42, 55, 68, 81, 94].map(x => `<circle cx="${x + 5}" cy="33" r="5.2" fill="${T.tondi}"/>`).join('')}
    ${['Apri nel browser Chrome', 'Trova nella pagina', 'Installa e crea scorciatoia', 'Sito desktop', 'Traduci…', 'Impostazioni del sito']
      .map((t, i) => scritta(40, 53 + i * 13, t, 5, 70, `fill="${T.testo}"`)).join('')}
    <path d="M34 128h80" stroke="${T.sep}" stroke-width=".6"/><circle cx="42" cy="136" r="2.6" fill="#fbbc04"/><circle cx="42" cy="136" r="1.1" fill="#4285f4"/>
    ${scritta(47, 137.5, 'Esecuzione in Chrome', 4, 60, `fill="${T.piede}"`)}`;
  const MENU_INSTALLA_Y = 53 + 2 * 13 - 1.8;
  const rigaMenu = T => `<rect x="37" y="${MENU_INSTALLA_Y - 6}" width="74" height="12" rx="3" fill="none" stroke="${T.segna}" stroke-width="1"/>`;
  const casaAndroid = () => casa() + '<rect x="43" y="9" width="34" height="10" fill="#cfe3ee"/><circle cx="60" cy="13" r="2.4" fill="#333"/>';
  const rigaUni = (T, y, t, s, ico) => `<rect x="20" y="${y + 4}" width="13" height="13" rx="2" fill="${ico}"/>${scritta(38, y + 10, t, 5.6, 58, `fill="${T.testo}"`)}
    ${scritta(38, y + 17, s, 3.9, 58, `fill="${T.sotto}"`)}<path d="M100 ${y + 8}l3 3-3 3" fill="none" stroke="${T.sotto}" stroke-width="1" stroke-linecap="round"/>`;
  const foglioAndroid = T => `<rect x="6" y="42" width="108" height="162" fill="rgba(0,0,0,.38)"/>
    <path d="M6 128q0-8 8-8h92q8 0 8 8v62q0 14-14 14h-80q-14 0-14-14z" fill="${T.menu}"/>
    ${scritta(60, 136, 'Installa e crea scorciatoia', 6, 96, `text-anchor="middle" fill="${T.testo}"`)}
    <rect x="14" y="142" width="92" height="54" rx="9" fill="${T.dentro}"/><path d="M14 169h92" stroke="${T.menu}" stroke-width="1"/>
    ${rigaUni(T, 144, '<tspan font-weight="700">Installa</tspan>', APP.nome, COLORE)}${rigaUni(T, 171, 'Crea scorciatoia', 'Le scorciatoie si aprono in Chrome', '#5f6368')}`;
  /* scena 1 di ogni video: il simbolo da cercare, grande e da solo */
  const cerca = (simbolo, nome, sfondo) => `<rect x="6" y="24" width="108" height="180" fill="rgba(255,255,255,.86)"/>
    <circle class="gv-cerca-onda" cx="60" cy="106" r="30" fill="none" stroke="${COLORE}" stroke-width="2.5" opacity="0"/>
    <g class="gv-cerca" style="transform-box:fill-box;transform-origin:center"><circle cx="60" cy="106" r="28" fill="${sfondo}"/>${simbolo}</g>
    ${scritta(60, 156, nome, 10, 92, `font-weight="700" text-anchor="middle" fill="${SCURO}"`)}`;
  const CONDIVIDI_GRANDE = `<path d="M60 89v22M53 96l7-7 7 7M54 101h-5v19h22v-19h-5" fill="none" stroke="${SCURO}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const PUNTINI_GRANDI = c => [-11, 0, 11].map(d => `<circle cx="60" cy="${106 + d}" r="3.6" fill="${c}"/>`).join('');
  const versioneChrome = ua => { const m = /Chrome\/(\d+)/.exec(ua); return m ? +m[1] : 0; };
  /* quale video: '' = nessun video, passi scritti */
  const DENTRO_APP=/Instagram|FBAN|FBAV|FB_IAB|Line\//;
  const tipoAndroid=ua=>/Android/.test(ua)&&versioneChrome(ua)>=130&&!/SamsungBrowser|MiuiBrowser|XiaoMi|EdgA|OPR\/|OPT\/|YaBrowser|HuaweiBrowser|HeyTap|UCBrowser|Firefox|DuckDuckGo|Brave|; wv\)/.test(ua)&&!DENTRO_APP.test(ua)?'an':'';
  const tipoIPhone=ua=>DENTRO_APP.test(ua)||/FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo/.test(ua)?'':/CriOS/.test(ua)?'cr':versioneIOS(ua)>=26?'26':'18';
  /* COMPUTER: finestra larga 210 × 132. Stesse classi dei video da telefono, così fotogramma() è lo stesso.
     Chrome: icona a destra nell'indirizzo → «Installa»; Edge: stessa posizione, icona con le tre caselle e il «+» */
  const finestra=(dentro,testo)=>`<svg class="gf-fig" viewBox="0 0 210 132" role="img" aria-label="${testo}"><rect x="1" y="1" width="208" height="130" rx="9" fill="${SCURO}"/><rect x="4" y="4" width="202" height="124" rx="7" fill="#fff"/>
    <clipPath id="gv-fin"><rect x="4" y="4" width="202" height="124" rx="7"/></clipPath><g clip-path="url(#gv-fin)">${dentro}</g></svg>`;
  const icoInstalla=(x,y,k=1,c=SCURO)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M1 -4.5h-6v8h11v-3M-2 5.5h5M4 -5.5v6M1.8 -1.6l2.2 2.2 2.2-2.2"/></g>`;
  const icoEdge=(x,y,k=1,c=SCURO)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round"><rect x="-5" y="-5" width="4.4" height="4.4" rx=".8"/><rect x="-5" y=".8" width="4.4" height="4.4" rx=".8"/><rect x=".8" y=".8" width="4.4" height="4.4" rx=".8"/><path d="M3 -5.4v4.6M.7 -3.1h4.6"/></g>`;
  const paginaPC=(ico)=>`<rect x="4" y="4" width="202" height="13" fill="#dfe3e8"/><rect x="10" y="7" width="62" height="10" rx="3" fill="#fff"/>${icona(13,9,6,1.5)}${scritta(22,14,APP.nome,5,46,`fill="${SCURO}"`)}
    <path d="M190 8.5l4 4M194 8.5l-4 4" stroke="#555" stroke-width=".9"/><rect x="4" y="17" width="202" height="16" fill="#fff"/>
    <path d="M14 25h-5M11 22.5L8.5 25l2.5 2.5M24 22.8a3 3 0 1 0 .8 2.4" fill="none" stroke="#777" stroke-width="1" stroke-linecap="round"/>
    <rect x="32" y="19.5" width="152" height="11" rx="5.5" fill="#eceff3"/>${scritta(39,27,APP.sito,5,112,'fill="#444"')}${ico(174,25,.8)}
    ${[-3,0,3].map(d=>`<circle cx="197" cy="${25+d}" r=".9" fill="#555"/>`).join('')}<path d="M4 33h202" stroke="#dadce0" stroke-width=".6"/>
    ${scritta(16,50,APP.nome,9,90,`font-weight="700" fill="${COLORE}"`)}<rect x="16" y="58" width="178" height="18" rx="4" fill="#f3ece2"/>${[84,94,104].map((y,i)=>`<rect x="16" y="${y}" width="${[150,120,165][i]}" height="5" rx="2" fill="${GRIGIO}"/>`).join('')}`;
  const finestraInstalla=()=>`<rect x="92" y="35" width="108" height="62" rx="7" fill="#fff" stroke="#c9ccd1" stroke-width=".8"/>${scritta(100,48,"Installare l'app?",7,92,`font-weight="700" fill="${SCURO}"`)}
    ${icona(100,54,16,4)}${scritta(121,61,APP.nome,6,72,`fill="${SCURO}"`)}${scritta(121,68.5,APP.sito,4.2,72,'fill="#5f6368"')}
    <rect x="124" y="79" width="33" height="13" rx="6.5" fill="${COLORE}"/>${scritta(140.5,87.7,'Installa',6,28,'font-weight="700" text-anchor="middle" fill="#fff"')}<rect x="161" y="79" width="33" height="13" rx="6.5" fill="#fff" stroke="#c9ccd1"/>${scritta(177.5,87.7,'Annulla',6,28,'text-anchor="middle" fill="#444"')}`;
  const cercaPC=(ico,nome)=>`<rect x="4" y="33" width="202" height="95" fill="rgba(255,255,255,.9)"/><circle class="gv-cerca-onda" cx="105" cy="74" r="24" fill="none" stroke="${COLORE}" stroke-width="2.5" opacity="0"/>
    <g class="gv-cerca" style="transform-box:fill-box;transform-origin:center"><circle cx="105" cy="74" r="22" fill="#eceff3"/>${ico(105,74,2.6)}</g>${scritta(105,115,nome,9,190,`font-weight="700" text-anchor="middle" fill="${SCURO}"`)}`;
  const scrivania=()=>`<rect x="4" y="4" width="202" height="124" fill="#cfe3ee"/>${[0,1,2].map(i=>`<rect x="16" y="${14+i*30}" width="16" height="16" rx="4" fill="${['#7fb069','#f2b134','#6c8ead'][i]}"/><rect x="14" y="${33+i*30}" width="20" height="3" rx="1.5" fill="#fff"/>`).join('')}
    <g class="gv-icona" style="transform-box:fill-box;transform-origin:center">${icona(88,40,34,8)}</g>${scritta(105,86,APP.nome,8,80,`class="gv-nome" text-anchor="middle" font-weight="700" fill="${SCURO}"`)}
    <rect x="4" y="114" width="202" height="14" fill="rgba(255,255,255,.7)"/>${[0,1,2,3].map(i=>`<rect x="${78+i*15}" y="116.5" width="9" height="9" rx="2.5" fill="${['#0a84ff','#34c759','#ff9f0a','#5e5ce6'][i]}"/>`).join('')}`;
  const scenePC=tipo=>{const edge=tipo==='pce',ico=edge?icoEdge:icoInstalla;return[
    ['Cerca questo disegno, <b>in alto a destra</b>'+riga2("È dentro la riga dell'indirizzo, in fondo."),paginaPC(ico)+cercaPC(ico,edge?'App disponibile':"Installa l'app"),null,0,'cerca'],
    ['<b>Clicca</b> sul disegno'+riga2(edge?'Non c\'è? <b>…</b> → <b>Altri strumenti</b> → <b>App</b> → <b>Installa questo sito come app</b>.':'Non c\'è? <b>⋮</b> → <b>Trasmetti, salva e condividi</b> → <b>Installa questa pagina come app</b>.'),paginaPC(ico),[174,25],0],
    ['Clicca <b>Installa</b>',paginaPC(ico)+finestraInstalla(),[140,85.5],0],
    [`Fatto! Ora apri <b>${APP.nome}</b> dalla sua icona`+riga2('Se il computer chiede «Aggiungi alla barra», di\' di sì.'),scrivania(),null,0,'icona']]};
  const S0=()=>!!APP.dentro(); /* chi è già entrato nel browser: su iPhone l'app sulla Home chiede di nuovo l'accesso */
  const SCENE = {};
  const conDurate = S => S.map((s, i) => (s[3] = durata(i, s[4]), s));
  const riga2 = t => !t ? '' : `<span class="gv-riga2">${t}</span>`;
  /* una scena = [testo, disegno, dove tocca il dito (o null), durata, cosa si muove] */
  function scene(tipo) {
    const scuro = tipo === 'an' && temaScuro(), chiave = tipo + (scuro ? '-scuro' : '') + (tipo !== 'an' && S0() ? '-io' : '');
    if (SCENE[chiave]) return SCENE[chiave];
    const C = '<b>Condividi</b>', Q = [];
    if (tipo.startsWith('pc')) return (SCENE[chiave] = conDurate(scenePC(tipo)));
    if (tipo === 'an') {
      const T = TEMA[scuro ? 'scuro' : 'chiaro'];
      Q.push(['Cerca questo tasto: <b>tre puntini ⋮</b>' + riga2('Di solito è in alto a destra (o in basso a destra).'), statoAndroid + cerca(PUNTINI_GRANDI(T.ico), 'tre puntini', T.tondo), null, 0, 'cerca'],
        ['Tocca <b>⋮</b> in alto a destra', barraAndroid(T), [106, 31], 0],
        ['Tocca <b>Installa e crea scorciatoia</b>' + riga2('Non c\'è? Scorri in giù il menu.'), barraAndroid(T, false) + menuAndroid(T) + rigaMenu(T), [72, MENU_INSTALLA_Y], 0],
        ['Tocca <b>Installa</b>' + riga2('Se te lo chiede ancora, tocca di nuovo <b>Installa</b>.'), barraAndroid(T) + foglioAndroid(T), [58, 155], 0],
        [`Fatto! Ora apri <b>${APP.nome}</b> dalla sua icona`, casaAndroid(), null, 0, 'icona']);
      return (SCENE[chiave] = conDurate(Q));
    }
    Q.push([`Cerca questo tasto: ${C}` + riga2(tipo === 'cr' ? 'In alto a destra, accanto all\'indirizzo.' : 'Di solito è in basso, al centro.'), cerca(CONDIVIDI_GRANDE, 'Condividi', '#eceae6'), null, 0, 'cerca']);
    if (tipo === 'cr') Q.push([`Tocca ${C} in alto a destra`, barraChrome(), [102, 30], 0]);
    else Q.push([`Tocca ${C}` + riga2('Non c\'è? Tocca <b>⋯</b> o il tasto accanto all\'indirizzo: è lì dentro.'), barraClassica(), [60, 190], 0]);
    Q.push([`<b>Scorri in giù</b> e tocca <b>Aggiungi alla schermata Home</b>` + riga2('Non c\'è? Tocca <b>Mostra altro</b>, o in fondo <b>Modifica azioni</b>.'), foglioVideo(), [100.5, 208 + 10.5 - SCORRE_DI], 0, 'scorri']);
    Q.push([tipo === '18' ? 'Tocca <b>Aggiungi</b> in alto a destra' : 'Lascia <b>acceso</b> «Apri come app web» e tocca <b>Aggiungi</b>', aggiungi(tipo !== '18'), [88, 38], 0]);
    Q.push([`Fatto! Ora apri <b>${APP.nome}</b> dalla sua icona` + riga2(S0() ? APP.dopoDentro : APP.dopoFuori), casa(), null, 0, 'icona']);
    return (SCENE[chiave] = conDurate(Q));
  }
  const SEGNO_FERMO = `<g class="gv-fermo" opacity="0"><circle cx="60" cy="112" r="24" fill="rgba(29,29,31,.72)"/><path d="M52 99v26l22-13z" fill="#fff"/></g>`;
  function video(tipo) {
    const Q = scene(tipo);
    const strati = Q.map(([, d], i) => `<g class="gv-s" opacity="${i ? 0 : 1}">${d}</g>`).join('');
    const dito = `<g class="gv-dito" opacity="0"><circle class="gv-onda" r="7" fill="none" stroke="${COLORE}" stroke-width="2" opacity="0"/>
      <circle class="gv-punta" r="6.5" fill="${COLORE}4d" stroke="#fff" stroke-width="1.6"/></g>`;
    setTimeout(avvia, 0);
    return `<figure class="gv" data-gv="${tipo}">${(tipo.startsWith('pc')?finestra:tel)(strati + dito + (tipo.startsWith('pc')?SEGNO_FERMO.replace('<g ','<g transform="translate(45 -46)" '):SEGNO_FERMO), 'Video: dove toccare per mettere l\'app sulla schermata Home').replace('class="gf-fig"', 'class="gf-fig gv-tel"')}
      <figcaption class="gv-dida"><span class="gf-num gv-num">1</span><span class="gv-testo">${Q[0][0]}</span></figcaption>
      <div class="gv-sotto"><span class="gv-punti">${Q.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>
      <span class="gv-stato">${STATO[0]}</span></div></figure>`;
  }
  const STATO = ['Tocca il video per fermarlo', 'Fermo: tocca per continuare'];
  function segnaStato(el) {
    const fermo = gv.fermo !== null, segno = el.querySelector('.gv-fermo'), stato = el.querySelector('.gv-stato');
    if (segno) segno.setAttribute('opacity', fermo ? 1 : 0);
    if (stato && stato.textContent !== STATO[+fermo]) { stato.textContent = STATO[+fermo]; el.classList.toggle('fermo', fermo); }
  }
  /* disegna il video al tempo t (ms) */
  function fotogramma(el, t) {
    const Q = scene(el.dataset.gv); if (!Q) return;
    const giro = Q.reduce((a, s) => a + s[3], 0);
    let r = ((t % giro) + giro) % giro, i = 0;
    while (r >= Q[i][3]) { r -= Q[i][3]; i++; }
    const [testo, , dito, , cosa] = Q[i];
    const strati = el.querySelectorAll('.gv-s');
    const daCapo = i === 0 && t >= giro && r < ENTRA;
    strati.forEach((g, j) => g.setAttribute('opacity', j === i ? (i ? Math.min(1, r / ENTRA).toFixed(3) : 1) : daCapo && j === Q.length - 1 ? (1 - r / ENTRA).toFixed(3) : j === i - 1 && r < ENTRA ? 1 : 0));
    if (el.dataset.i !== String(i)) {
      el.dataset.i = i;
      const fine = i === Q.length - 1;
      el.querySelector('.gv-num').textContent = fine ? '✓' : i + 1;
      el.querySelector('.gv-testo').innerHTML = testo;
      el.querySelectorAll('.gv-punti i').forEach((p, j) => p.classList.toggle('on', j === i));
      stringi(el);
    }
    segnaStato(el);
    const lista = el.querySelector('.gv-lista'), riga = el.querySelector('.gv-lista .gv-riga');
    if (lista) lista.setAttribute('transform', `translate(0 ${cosa === 'scorri' ? (-SCORRE_DI * lento((r - 500) / 700)).toFixed(2) : 0})`);
    if (riga) riga.setAttribute('fill', cosa === 'scorri' && r > 1950 && r < 2650 ? '#e2e8f0' : '#fff');
    const cg = el.querySelector('.gv-cerca'), co = el.querySelector('.gv-cerca-onda');
    if (cg) { const on = cosa === 'cerca', ko = (r % 1100) / 1100; cg.style.transform = `scale(${on ? (1 + .07 * Math.sin(2 * Math.PI * ko)).toFixed(3) : 1})`;
      co.setAttribute('r', ((el.dataset.gv.startsWith('pc') ? 24 : 30) + 14 * ko).toFixed(2)); co.setAttribute('opacity', on ? (.8 * (1 - ko)).toFixed(2) : 0); }
    const ico = el.querySelector('.gv-icona'), nome = el.querySelector('.gv-nome');
    if (ico) { const k = cosa === 'icona' ? lento((r - 400) / 700) : daCapo ? 1 : 0; ico.style.transform = `scale(${(k * (1 + .25 * Math.sin(Math.PI * k))).toFixed(3)})`; nome.setAttribute('opacity', k.toFixed(2)); }
    const d = el.querySelector('.gv-dito'), onda = el.querySelector('.gv-onda'), punta = el.querySelector('.gv-punta');
    if (!dito) { d.setAttribute('opacity', 0); return; }
    let x, y, vis, tocco; const pc = el.dataset.gv.startsWith('pc');
    if (cosa === 'scorri') {
      if (r < 1300) { const k = lento((r - 500) / 700); x = 60; y = tra(178, 178 - SCORRE_DI, k); vis = r > 300 && r < 1300; tocco = -1; }
      else { const k = lento((r - 1350) / 450); x = tra(60, dito[0], k); y = tra(178 - SCORRE_DI, dito[1], k); vis = r > 1350; tocco = r - 1950; }
    } else { const k = lento((r - 350) / 700); x = tra(pc ? 105 : 60, dito[0], k); y = tra(pc ? 100 : dito[1] > 100 ? 140 : 90, dito[1], k); vis = r > 300; tocco = r - 1200; }
    d.setAttribute('opacity', vis ? Math.min(1, (r - (cosa === 'scorri' ? (r > 1350 ? 1350 : 300) : 300)) / 250).toFixed(2) : 0);
    d.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    const ko = tocco >= 0 && tocco < 700 ? tocco / 700 : -1;
    punta.setAttribute('r', ko >= 0 && ko < .4 ? 5.2 : 6.5);
    onda.setAttribute('r', ko >= 0 ? (7 + 11 * ko).toFixed(2) : 7);
    onda.setAttribute('opacity', ko >= 0 ? (1 - ko).toFixed(2) : 0);
  }
  const gv = { t0: 0, raf: 0, fermo: null, prova: false };
  const ferma = () => gv.fermo === null && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? (gv.fermo = 0, true) : gv.fermo !== null;
  function giro(ora) {
    const els = document.querySelectorAll('.gv');
    if (!els.length) { gv.raf = 0; gv.t0 = 0; gv.fermo = null; return; }
    if (!gv.t0) gv.t0 = ora;
    const t = gv.fermo !== null ? gv.fermo : ora - gv.t0;
    els.forEach(el => fotogramma(el, t));
    gv.raf = requestAnimationFrame(giro);
  }
  function avvia() { ferma(); if (!gv.raf && !gv.prova && document.querySelector('.gv')) gv.raf = requestAnimationFrame(giro); }
  function pausa() {
    const ora = performance.now();
    if (gv.fermo !== null) { gv.t0 = ora - gv.fermo; gv.fermo = null; } else gv.fermo = gv.t0 ? ora - gv.t0 : 0;
    document.querySelectorAll('.gv').forEach(segnaStato);
  }
  let alChiudi=null;
  /* riquadro fisso in cima, sopra la pagina: la persona fa i passi mentre guarda. Un tocco ferma o continua, la ✕ chiude */
  function apriVideo(tipo,op={}){
    if(!tipo)return false;stile();chiudiVideo(true);
    const d=document.createElement('div');d.className='gv-volante';d.setAttribute('role','dialog');d.setAttribute('aria-label','Video: salva l\'app sulla schermata Home');
    d.innerHTML=`<p class="gv-titolo">Salva l'app sul ${tipo.startsWith('pc')?'computer':'telefono'}</p><button type="button" class="icon-btn gv-chiudi" aria-label="Chiudi il video">${X}</button>${video(tipo)}`;
    document.body.appendChild(d);alChiudi=op.alChiudi||null;gv.t0=0;gv.fermo=null;avvia();if(gv.prova)fotogramma(d.querySelector('.gv'),0);APP.alCambio();return true}
  function chiudiVideo(muto){const era=document.querySelectorAll('.gv-volante');era.forEach(d=>d.remove());const f=alChiudi;alChiudi=null;if(era.length&&!muto){if(f)f();APP.alCambio()}}
  document.addEventListener('click',e=>{const t=e.target&&(e.target.closest?e.target:e.target.parentElement);if(!t)return;
    if(t.closest('.gv-chiudi')){chiudiVideo();return}
    if(t.closest('.gv-volante'))pausa()});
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
      :['Tocca i <b>tre puntini ⋮</b> in alto a destra.','Tocca <b>Installa e crea scorciatoia</b> (o <b>Aggiungi a schermata Home</b>).','Tocca <b>Installa</b>. Se te lo chiede ancora, di nuovo <b>Installa</b>.',`Apri <b>${APP.nome}</b> dalla nuova icona.`];
    return br==='safari'?[`Nel Mac, in Safari, clicca ${C} in alto a destra.`,'Clicca <b>Aggiungi al Dock</b>, poi <b>Aggiungi</b>.',`Apri <b>${APP.nome}</b> dal Dock.`]
      :br==='edge'?['Clicca <b>…</b> in alto a destra.','Clicca <b>Altri strumenti</b> → <b>App</b> → <b>Installa questo sito come app</b>.','Clicca <b>Installa</b>.']
      :br==='firefox'||br==='altro'?[`Apri questa pagina con <b>Chrome</b> o <b>Edge</b>: ${APP.sito}`,'Clicca il disegno in fondo alla riga dell\'indirizzo, poi <b>Installa</b>.']
      :['Clicca i <b>tre puntini ⋮</b> in alto a destra.','Clicca <b>Trasmetti, salva e condividi</b> → <b>Installa questa pagina come app</b>.','Clicca <b>Installa</b>.']}
  const SCHEDE=[['iphone','iPhone'],['android','Android'],['ipad','iPad'],['pc','Computer']],VIDEO_DI={iphone:'26',android:'an',ipad:'',pc:'pc'};
  /* foglio con 4 schede: si apre su quella di questo telefono; le altre servono ad aiutare un collega */
  function apri(op={}){stile();chiudiVideo(true);const io=tipoMio();let scelto=op.dev||io.dev;
    foglio(()=>{const dev=scelto,mio=dev===io.dev,v=mio?io.video:VIDEO_DI[dev],br=mio?io.br:dev==='pc'||dev==='android'?'chrome':'safari';
      setTimeout(()=>stringi(document),0);
      return`<div class="grab"></div><div class="sh-h"><div class="sh-t">Salva l'app</div><button type="button" class="icon-btn" data-ia="chiudi" aria-label="Chiudi">${X}</button></div>
  <div class="gi-tabs" role="tablist">${SCHEDE.map(([k,n])=>`<button type="button" class="gi-tab" role="tab" aria-selected="${k===dev}" data-ia="scheda" data-v="${k}">${n}</button>`).join('')}</div>
  ${mio?'':`<p class="muted small" style="margin:10px 0 0">Questi passi sono per ${dev==='pc'?'un computer':'un '+SCHEDE.find(x=>x[0]===dev)[1]}. Tu ora usi ${io.dev==='pc'?'un computer':'un '+SCHEDE.find(x=>x[0]===io.dev)[1]}.</p>`}
  ${v?video(v):''}<h3 class="ph-t">${v?'Gli stessi passi, scritti':'Fai così'}</h3><ol class="ph-ol">${passi(dev,br).map(x=>`<li>${x}</li>`).join('')}</ol>`},v=>{scelto=v})}
  const X='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  let ridisegna=null,primaFuoco=null;
  function foglio(render,scegli){chiudiFoglio(true);primaFuoco=document.activeElement;const v=document.createElement('div');v.className='ia-velo';v.innerHTML='<div class="ia-foglio" role="dialog" aria-modal="true" aria-label="Salva l\'app" tabindex="-1"></div>';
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
  function carta(){if(!puo())return;stile();const d=document.createElement('div');d.className='ia-carta';d.setAttribute('role','dialog');d.setAttribute('aria-label','Salva l\'app');
    d.innerHTML=`<div class="ia-testa"><img src="${APP.icona}" alt="" width="52" height="52"><h2>Vuoi salvare l'app?</h2></div><ul>${APP.vantaggi.map(x=>`<li>${x}</li>`).join('')}</ul>
    <div class="ia-tasti"><button type="button" class="ia-btn" data-ia="no">Non ora</button><button type="button" class="ia-btn pieno" data-ia="si">${ev?'Salva l\'app':'▶ Guarda come si fa'}</button></div>`;
    d.addEventListener('click',e=>{const b=e.target.closest('[data-ia]');if(b)b.dataset.ia==='si'?vai():no()});document.body.appendChild(d)}
  function no(){const n=Number(mem().n||0);mem({n:n+1,poi:Date.now()+APP.giorni[Math.min(n,APP.giorni.length-1)]*864e5});via()}
  async function vai(){via();const e=ev;if(!e){const t=tipoMio();if(!(t.video&&apriVideo(t.video,{alChiudi:()=>mem({poi:Date.now()+864e5})})))apri();return}
    ev=null;try{await e.prompt();const x=await e.userChoice;if(x&&x.outcome!=='accepted')no()}catch(_){apri()}}
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;if(mem().ok)mem({ok:0});if(document.querySelector('.ia-carta')){via();carta()}});
  addEventListener('appinstalled',()=>{ev=null;mem({ok:Date.now()});via();APP.messaggio('Fatto! Ora chiudi questa pagina e apri '+APP.nome+' dalla sua icona.')});
  function parti(){if(su())return;if(navigator.getInstalledRelatedApps)navigator.getInstalledRelatedApps().then(l=>{if(l&&l.length){mem({ok:Date.now()});via()}},()=>{});
    setTimeout(()=>{carta();const t=setInterval(()=>{if(su()||mem().ok)return clearInterval(t);carta()},8000)},2500)}
  /* tasto indietro del telefono: true = c'era qualcosa di aperto ed è stato chiuso */
  const indietro=()=>{if(document.querySelector('.gv-volante')){chiudiVideo();return true}return chiudiFoglio()};
  const CSS=`.gi-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:var(--ia-fondo2);border-radius:12px;padding:4px;gap:4px}.gi-tab{border:0;background:transparent;border-radius:9px;min-height:44px;font:600 15px var(--ia-carattere);color:var(--ia-testo2);min-width:0;padding:0 2px}
.gi-tab[aria-selected="true"]{background:var(--ia-fondo);color:var(--ia-colore);box-shadow:0 1px 3px rgba(0,0,0,.18)}
.gf-num{flex:none;width:30px;height:30px;border-radius:50%;background:var(--ia-colore);color:var(--ia-sucolore);font-weight:700;display:grid;place-items:center}
.gv{margin:14px 0 4px;display:grid;justify-items:center;gap:10px;background:var(--ia-fondo2);border-radius:16px;padding:14px 12px 12px}.gv-tel{width:min(62vw,230px);height:auto;display:block;cursor:pointer}.gv[data-gv^="pc"] .gv-tel{width:min(100%,460px)}
.gv-dida{display:flex;gap:12px;align-items:center;width:100%;min-height:4.6em;font-size:17px;line-height:1.35;margin:0;color:var(--ia-testo)}.gv-riga2{display:block;margin-top:4px;font-size:15px;color:var(--ia-testo2)}
.gv-sotto{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px}.gv-punti{display:flex;gap:6px}.gv-punti i{width:9px;height:9px;border-radius:50%;background:var(--ia-punto)}.gv-punti i.on{background:var(--ia-colore)}
.gv-stato{font-size:14px;color:var(--ia-testo2)}.gv.fermo .gv-stato{color:var(--ia-colore);font-weight:600}
.gv-volante{position:fixed;z-index:49;top:calc(env(safe-area-inset-top,0px) + 6px);left:8px;right:8px;max-width:520px;margin:0 auto;background:var(--ia-fondo);color:var(--ia-testo);border:2px solid var(--ia-colore);border-radius:18px;box-shadow:0 8px 28px rgba(0,0,0,.35);padding:8px 12px 12px;cursor:pointer;animation:gv-entra .25s ease-out}
.gv-volante .gv-titolo{margin:10px 54px 8px 2px;font-size:17px;font-weight:700;color:var(--ia-colore);line-height:1.2}.gv-volante .gv-chiudi{position:absolute;top:4px;right:4px}
.gv-volante .gv{margin:0;padding:0;background:none;grid-template-columns:auto 1fr;grid-template-rows:1fr auto;column-gap:12px;row-gap:8px;align-items:center;justify-items:start}.gv-volante .gv-tel{grid-row:1/3;height:min(33vh,280px);width:auto}
.gv-volante .gv[data-gv^="pc"]{grid-template-columns:1fr}.gv-volante .gv[data-gv^="pc"] .gv-tel{grid-row:auto;width:100%;height:auto}.gv-volante .gv-sotto{flex-direction:column;align-items:flex-start;gap:8px}
@keyframes gv-entra{from{transform:translateY(-16px);opacity:0}}@media (prefers-reduced-motion:reduce){.gv-volante{animation:none}}.ia-velo,.ia-carta,.gv-volante{--ia-colore:${APP.colore};--ia-sucolore:${APP.suColore};--ia-fondo:#fff;--ia-fondo2:#f1efec;--ia-testo:#1d1d1f;--ia-testo2:#55524d;--ia-punto:#b9b2a8;--ia-carattere:${APP.carattere};font-family:var(--ia-carattere);box-sizing:border-box}
.ia-velo *,.ia-carta *,.gv-volante *{box-sizing:border-box}
.ia-velo{position:fixed;inset:0;z-index:48;background:rgba(0,0,0,.5);display:grid;align-items:end;justify-items:center}.ia-foglio{background:var(--ia-fondo);color:var(--ia-testo);width:100%;max-width:560px;max-height:92vh;max-height:92dvh;overflow:auto;border-radius:20px 20px 0 0;padding:8px 16px calc(20px + env(safe-area-inset-bottom,0px));font-size:17px;line-height:1.4;outline:0}
.ia-foglio .grab{width:44px;height:5px;border-radius:3px;background:var(--ia-punto);margin:4px auto 8px}.ia-foglio .sh-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.ia-foglio .sh-t{font-size:22px;font-weight:700}.ia-foglio .ph-t{font-size:18px;margin:14px 0 6px}.ia-foglio .ph-ol{margin:0;padding-left:26px;display:grid;gap:8px}.ia-foglio .muted{color:var(--ia-testo2);font-size:15px}
.ia-velo .icon-btn,.gv-volante .icon-btn{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer;padding:0}.gi-tab{cursor:pointer}.gi-tab,.ia-btn{font-family:inherit}
.ia-carta{position:fixed;z-index:46;left:10px;right:10px;bottom:calc(${APP.spazioSotto} + env(safe-area-inset-bottom,0px));max-width:520px;margin:0 auto;background:var(--ia-fondo);color:var(--ia-testo);border:1.5px solid var(--ia-colore);border-radius:20px;box-shadow:0 12px 34px rgba(0,0,0,.32);padding:16px}
.ia-testa{display:flex;align-items:center;gap:12px}.ia-testa img{border-radius:13px;flex:none}.ia-testa h2{margin:0;font-size:21px;line-height:1.2}.ia-carta ul{list-style:none;margin:12px 0 14px;padding:0;display:grid;gap:6px;font-size:16px}.ia-carta li{display:flex;gap:9px;line-height:1.35}.ia-carta li::before{content:'✓';color:var(--ia-colore);font-weight:700}
.ia-tasti{display:grid;grid-template-columns:1fr 1.6fr;gap:10px}.ia-btn{min-height:50px;border-radius:14px;border:1.5px solid var(--ia-colore);background:transparent;color:var(--ia-colore);font-size:17px;font-weight:600;cursor:pointer;padding:0 10px}.ia-btn.pieno{background:var(--ia-colore);color:var(--ia-sucolore)}
@media (prefers-color-scheme:dark){.ia-velo,.ia-carta,.gv-volante{--ia-fondo:#1f2022;--ia-fondo2:#2b2d30;--ia-testo:#f3f1ee;--ia-testo2:#c4beb5;--ia-punto:#6d6a65}}`;
  function stile(){if(document.getElementById('gv-stile'))return;const s=document.createElement('style');s.id='gv-stile';s.textContent=CSS;document.head.appendChild(s)}
  window.InstallaApp={parti,carta,indietro,apri,chiudiFoglio,apriVideo,chiudiVideo,tipoIPhone,tipoAndroid,tipoMio,video,fotogramma,scene,passi,stringi,aperto:()=>!!document.querySelector('.gv-volante'),
    prova(){gv.prova=true;cancelAnimationFrame(gv.raf);gv.raf=0},stato:()=>({fermo:gv.fermo!==null,raf:!!gv.raf})};
})();
