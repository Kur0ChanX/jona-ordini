/* Guida «salva l'app sulla schermata Home» coi video disegnati dal codice. Copia ripulita: vedi LEGGIMI.md.
   Prima di questo file: window.GUIDA_APP = { nome, sigla, indirizzo, sito, colore }. */
(function () {
  const APP = Object.assign({ nome: 'NOME APP', sigla: 'NA', indirizzo: 'indirizzo-app…', sito: 'indirizzo-app.example', colore: '#334155' }, window.GUIDA_APP);
  const COLORE = APP.colore, GRIGIO = '#d9d4cc', SCURO = '#1d1d1f';
  const versioneIOS = ua => { const m = /Version\/(\d+)/.exec(ua); return m ? +m[1] : 0; };
  /* ogni disegno sta in un telefono di 120 × 210 unità */
  const tel = (dentro, testo) => `<svg class="gf-fig" viewBox="0 0 120 210" role="img" aria-label="${testo}">
    <rect x="2" y="2" width="116" height="206" rx="18" fill="${SCURO}"/><rect x="6" y="6" width="108" height="198" rx="14" fill="#fff"/>
    <rect x="44" y="10" width="32" height="8" rx="4" fill="${SCURO}"/>
    <text x="14" y="34" font-size="8" font-weight="700" fill="${COLORE}">${APP.nome}</text>
    <rect x="14" y="42" width="92" height="22" rx="5" fill="#f3ece2"/><rect x="14" y="70" width="60" height="5" rx="2" fill="${GRIGIO}"/>
    <rect x="14" y="80" width="80" height="5" rx="2" fill="${GRIGIO}"/><rect x="14" y="90" width="70" height="5" rx="2" fill="${GRIGIO}"/>
    ${dentro}</svg>`;
  /* cerchio che pulsa e freccia sul tasto (x, y = centro del tasto) */
  const qui = (x, y, r = 9, largo = 0, sotto = false) => `<ellipse class="gf-pulsa" cx="${x}" cy="${y}" rx="${largo || r}" ry="${r}" fill="none" stroke="${COLORE}" stroke-width="2.5"/>
    <g class="gf-freccia">${sotto
      ? `<path d="M${x + largo + 16} ${y}h-12" stroke="${COLORE}" stroke-width="3.5" stroke-linecap="round"/><path d="M${x + largo + 9} ${y - 6}l-7 6 7 6" fill="none" stroke="${COLORE}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="M${x} ${y - r - 22}v14" stroke="${COLORE}" stroke-width="3.5" stroke-linecap="round"/><path d="M${x - 6} ${y - r - 10}l6 7 6-7" fill="none" stroke="${COLORE}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`;
  const condividi = (x, y, c = SCURO) => `<path d="M${x} ${y - 5}v7M${x - 3} ${y - 2}l3-3 3 3M${x - 4} ${y}h-1v6h10v-6h-1" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const indirizzo = (x, w, y = 186) => `<rect x="${x}" y="${y - 9}" width="${w}" height="18" rx="9" fill="#eceae6"/>
    ${scritta(x + w / 2, y + 2.5, APP.indirizzo, 6.5, w - 10, 'text-anchor="middle" fill="#555"')}`;
  const tondo = (x, y, simbolo) => `<circle cx="${x}" cy="${y}" r="9" fill="#eceae6"/>${simbolo}`;
  const PUNTINI = (x, y, r = 1.1) => [-3.6, 0, 3.6].map(d => `<circle cx="${x + d}" cy="${y}" r="${r}" fill="${SCURO}"/>`).join('');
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
  const ICO_PAGINA = (x, y) => `<rect x="${x - 4}" y="${y - 5}" width="8" height="10" rx="1.5" fill="none" stroke="${SCURO}" stroke-width="1.2"/><path d="M${x - 2} ${y - 2}h4M${x - 2} ${y + 1}h4" stroke="${SCURO}" stroke-width="1"/>`;
  const ICO_SCHEDE = (x, y) => `<rect x="${x - 4}" y="${y - 3}" width="8" height="8" rx="1.5" fill="none" stroke="${SCURO}" stroke-width="1.2"/><path d="M${x - 2} ${y - 5}h6v6" fill="none" stroke="${SCURO}" stroke-width="1.2"/>`;
  /* le barre dei browser: iOS 27 e 26 «Compatta», Safari classico, Chrome su iPhone (q = 0: senza cerchio, nel video tocca il pallino) */
  const barra27 = (q = 1) => tondo(19, 186, ICO_PAGINA(19, 186)) + indirizzo(32, 56) + tondo(101, 186, ICO_SCHEDE(101, 186)) + (q ? qui(19, 186) : '');
  const barra26 = (q = 1) => tondo(19, 186, `<path d="M21 182l-4 4 4 4" fill="none" stroke="${SCURO}" stroke-width="1.4" stroke-linecap="round"/>`) + indirizzo(32, 56)
    + tondo(101, 186, PUNTINI(101, 186)) + (q ? qui(101, 186) : '');
  const barraClassica = (q = 1) => indirizzo(12, 96, 166) + `<rect x="6" y="178" width="108" height="26" fill="#f6f5f3"/>`
    + [18, 39, 81, 102].map((x, i) => `<rect x="${x - 3}" y="${188}" width="6" height="6" rx="1" fill="${i < 2 ? 'none' : GRIGIO}" stroke="${GRIGIO}"/>`).join('')
    + condividi(60, 190) + (q ? qui(60, 190) : '');
  const barraChrome = (q = 1) => `<rect x="6" y="20" width="108" height="20" fill="#f6f5f3"/>` + indirizzo(12, 80, 30) + condividi(102, 30) + (q ? qui(102, 30) : '');
  const MENU_L = 86, menuX = sinistra => sinistra ? 10 : 24;
  const menu = (sinistra, q = 1) => {
    const x = menuX(sinistra), L = MENU_L, righe = ['Condividi', 'Aggiungi segnalibro', 'Trova nella pagina', 'Modalità lettura'];
    return `<rect x="${x}" y="98" width="${L}" height="72" rx="10" fill="#fff" stroke="${GRIGIO}"/>`
      + righe.map((t, i) => scritta(x + 7, 114 + i * 16, t, 6.5, i ? L - 14 : L - 28, `font-weight="${i ? 400 : 700}" fill="${i ? '#555' : SCURO}"`)
        + (i ? `<path d="M${x + 4} ${103.5 + i * 16}h${L - 8}" stroke="#eee"/>` : condividi(x + L - 10, 112))).join('')
      + (sinistra ? tondo(19, 186, ICO_PAGINA(19, 186)) : tondo(101, 186, PUNTINI(101, 186)))
      + indirizzo(32, 56) + (q ? qui(x + L - 10, 111, 8) : '');
  };
  const rigaHome = y => `<rect class="gv-riga" x="12" y="${y}" width="96" height="22" rx="5" fill="#fff" stroke="${COLORE}" stroke-width="1.5"/>
    ${scritta(16, y + 14, 'Aggiungi alla schermata Home', 5.6, 76, `font-weight="700" fill="${SCURO}"`)}
    <rect x="96" y="${y + 6}" width="9" height="9" rx="2" fill="none" stroke="${SCURO}" stroke-width="1.1"/><path d="M100.5 ${y + 8}v5M98 ${y + 10.5}h5" stroke="${SCURO}" stroke-width="1.1"/>`;
  const rigaFoglio = (t, y, c = '#555') => `<rect x="12" y="${y}" width="96" height="18" rx="5" fill="#fff"/>${scritta(18, y + 12, t, 6.5, 84, `fill="${c}"`)}`;
  const testaFoglio = `<rect x="6" y="60" width="108" height="144" rx="14" fill="#f2f1ef"/><rect x="52" y="64" width="16" height="3" rx="1.5" fill="#c8c4bd"/>`;
  const iconeFoglio = [22, 44, 66, 88].map(x => `<circle cx="${x + 4}" cy="85" r="8" fill="${GRIGIO}"/>`).join('');
  const foglio = () => `${testaFoglio}${iconeFoglio}
    ${['Copia', 'Aggiungi ai preferiti'].map((t, i) => rigaFoglio(t, 98 + i * 22)).join('')}
    ${rigaHome(142)}${rigaFoglio('Modifica azioni…', 168, '#aaa')}
    <path d="M112 196v-26" stroke="${COLORE}" stroke-width="2" stroke-linecap="round" class="gf-scorri"/><path d="M108 174l4-5 4 5" fill="none" stroke="${COLORE}" stroke-width="2" class="gf-scorri"/>
    ${qui(100.5, 152.5, 8)}`;
  const aggiungi = (conInterruttore, q = 1) => `<rect x="6" y="24" width="108" height="180" fill="#f2f1ef"/>
    ${scritta(12, 41, 'Annulla', 7.5, 30, 'fill="#555"')}${scritta(106, 41, 'Aggiungi', 8, 36, 'font-weight="700" text-anchor="end" fill="#0a64d6"')}
    <rect x="12" y="52" width="96" height="34" rx="6" fill="#fff"/><rect x="17" y="57" width="24" height="24" rx="6" fill="${COLORE}"/>
    <text x="29" y="73" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">${APP.sigla}</text>${scritta(46, 68, APP.nome, 6.5, 58, `fill="${SCURO}"`)}
    ${conInterruttore ? `<rect x="12" y="94" width="96" height="22" rx="6" fill="#fff"/>${scritta(17, 108, 'Apri come app web', 6.5, 64, `fill="${SCURO}"`)}
    <rect x="86" y="99" width="18" height="11" rx="5.5" fill="#34c759"/><circle cx="98.5" cy="104.5" r="4.3" fill="#fff"/>
    ${scritta(94, 127, 'acceso ✓', 6.5, 26, 'font-weight="700" text-anchor="middle" fill="#2a8f3f"')}` : ''}
    ${q ? qui(87, 38, 8, 20, true) : ''}`;
  /* guida a figure ferme: [testo, disegno] per ogni passo */
  function passiIPhone(ua) {
    const v = versioneIOS(ua), chrome = /CriOS/.test(ua), nuovo = v >= 26;
    const C = '<b>Condividi</b>';
    const p = [];
    if (/Instagram|FBAN|FBAV/.test(ua)) return { passi: [['Sei dentro Instagram o Facebook: tocca <b>⋯</b> in alto a destra e scegli <b>Apri nel browser</b>. Poi segui i passi che vedrai.',
      tel(`<rect x="6" y="20" width="108" height="20" fill="#f6f5f3"/>${PUNTINI(102, 30, 1.4)}` + qui(102, 30), 'Tasto con tre puntini in alto a destra')]], v, chrome: true };
    if (chrome) p.push([`Tocca ${C} in alto a destra, vicino all'indirizzo.`, tel(barraChrome(), 'Tasto Condividi in alto a destra')]);
    else if (v >= 27) p.push([`Tocca il tasto <b>a sinistra dell'indirizzo</b>, in basso.`, tel(barra27(), 'Tasto a sinistra dell\'indirizzo')],
      [`Tocca ${C}.`, tel(menu(true), 'Menu con Condividi')]);
    else if (v === 26) p.push([`Tocca <b>⋯</b> in basso a destra.`, tel(barra26(), 'Tasto con tre puntini in basso a destra')],
      [`Tocca ${C}.`, tel(menu(false), 'Menu con Condividi')]);
    else p.push([`Tocca ${C} in basso, al centro.`, tel(barraClassica(), 'Tasto Condividi in basso al centro')]);
    p.push([`<b>Scorri in giù</b> e tocca <b>Aggiungi alla schermata Home</b>.<br><small class="tenue">Non c'è? In fondo tocca <b>Modifica azioni</b> e aggiungilo.</small>`,
      tel(foglio(), 'Elenco con Aggiungi alla schermata Home')]);
    p.push([chrome ? 'Se vedi «Apri come app web», lascialo <b>acceso</b>. Poi tocca <b>Aggiungi</b> in alto a destra.' : nuovo ? 'Lascia <b>acceso</b> «Apri come app web» e tocca <b>Aggiungi</b> in alto a destra.' : 'Tocca <b>Aggiungi</b> in alto a destra.',
      tel(aggiungi(nuovo || chrome), 'Finestra Aggiungi')]);
    return { passi: p, v, chrome };
  }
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
    <g class="gv-icona" style="transform-box:fill-box;transform-origin:center"><rect x="63" y="90" width="18" height="18" rx="5" fill="${COLORE}"/>
    <text x="72" y="102" font-size="7" font-weight="700" text-anchor="middle" fill="#fff">${APP.sigla}</text></g>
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
  /* quale video: vuoto = nessun video, passi scritti */
  const tipoAndroid = ua => /Android/.test(ua) && versioneChrome(ua) >= 130
    && !/SamsungBrowser|MiuiBrowser|XiaoMi|EdgA|OPR\/|OPT\/|YaBrowser|HuaweiBrowser|HeyTap|UCBrowser|Firefox|DuckDuckGo|Brave|; wv\)|Instagram|FBAN|FBAV|FB_IAB|Line\//.test(ua) ? 'an' : '';
  const tipoVideo = ua => /Instagram|FBAN|FBAV/.test(ua) ? '' : /CriOS/.test(ua) ? 'cr' : versioneIOS(ua) >= 27 ? '27' : versioneIOS(ua) === 26 ? '26' : '18';
  const SCENE = {};
  const conDurate = S => S.map((s, i) => (s[3] = durata(i, s[4]), s));
  const riga2 = t => `<span class="gv-riga2">${t}</span>`;
  /* una scena = [testo, disegno, dove tocca il dito (o null), durata, cosa si muove] */
  function scene(tipo) {
    const scuro = tipo === 'an' && temaScuro(), chiave = tipo + (scuro ? '-scuro' : '');
    if (SCENE[chiave]) return SCENE[chiave];
    const C = '<b>Condividi</b>', S = [];
    if (tipo === 'an') {
      const T = TEMA[scuro ? 'scuro' : 'chiaro'];
      S.push(['Cerca questo tasto: <b>tre puntini ⋮</b>' + riga2('Di solito è in alto a destra (o in basso a destra).'), statoAndroid + cerca(PUNTINI_GRANDI(T.ico), 'tre puntini', T.tondo), null, 0, 'cerca'],
        ['Tocca <b>⋮</b> in alto a destra', barraAndroid(T), [106, 31], 0],
        ['Tocca <b>Installa e crea scorciatoia</b>' + riga2('Non c\'è? Scorri in giù il menu.'), barraAndroid(T, false) + menuAndroid(T) + rigaMenu(T), [72, MENU_INSTALLA_Y], 0],
        ['Tocca <b>Installa</b>' + riga2('Se te lo chiede ancora, tocca di nuovo <b>Installa</b>.'), barraAndroid(T) + foglioAndroid(T), [58, 155], 0],
        [`Fatto! Ora apri <b>${APP.nome}</b> dalla sua icona`, casaAndroid(), null, 0, 'icona']);
      return (SCENE[chiave] = conDurate(S));
    }
    S.push([`Cerca questo tasto: ${C}` + riga2(tipo === 'cr' ? 'In alto a destra, accanto all\'indirizzo.' : 'Di solito è in basso, al centro.'), cerca(CONDIVIDI_GRANDE, 'Condividi', '#eceae6'), null, 0, 'cerca']);
    if (tipo === 'cr') S.push([`Tocca ${C} in alto a destra`, barraChrome(0), [102, 30], 0]);
    else S.push([`Tocca ${C}` + riga2('Non c\'è? Tocca <b>⋯</b> o il tasto accanto all\'indirizzo: è lì dentro.'), barraClassica(0), [60, 190], 0]);
    S.push([`<b>Scorri in giù</b> e tocca <b>Aggiungi alla schermata Home</b>`, foglioVideo(), [100.5, 208 + 10.5 - SCORRE_DI], 0, 'scorri']);
    S.push([tipo === '18' ? 'Tocca <b>Aggiungi</b> in alto a destra' : 'Lascia <b>acceso</b> «Apri come app web» e tocca <b>Aggiungi</b>', aggiungi(tipo !== '18', 0), [88, 38], 0]);
    S.push([`Fatto! Ora apri <b>${APP.nome}</b> dalla sua icona`, casa(), null, 0, 'icona']);
    return (SCENE[chiave] = conDurate(S));
  }
  const SEGNO_FERMO = `<g class="gv-fermo" opacity="0"><circle cx="60" cy="112" r="24" fill="rgba(29,29,31,.72)"/><path d="M52 99v26l22-13z" fill="#fff"/></g>`;
  function videoIPhone(ua = navigator.userAgent, forzato) {
    const tipo = forzato || tipoVideo(ua); if (!tipo) return '';
    const S = scene(tipo);
    const strati = S.map(([, d], i) => `<g class="gv-s" opacity="${i ? 0 : 1}">${d}</g>`).join('');
    const dito = `<g class="gv-dito" opacity="0"><circle class="gv-onda" r="7" fill="none" stroke="${COLORE}" stroke-width="2" opacity="0"/>
      <circle class="gv-punta" r="6.5" fill="${COLORE}4d" stroke="#fff" stroke-width="1.6"/></g>`;
    setTimeout(avvia, 0);
    return `<figure class="gv" data-gv="${tipo}">${tel(strati + dito + SEGNO_FERMO, 'Video: dove toccare per mettere l\'app sulla schermata Home').replace('class="gf-fig"', 'class="gf-fig gv-tel"')}
      <figcaption class="gv-dida"><span class="gf-num gv-num">1</span><span class="gv-testo">${S[0][0]}</span></figcaption>
      <div class="gv-sotto"><span class="gv-punti">${S.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>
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
    const S = scene(el.dataset.gv); if (!S) return;
    const giro = S.reduce((a, s) => a + s[3], 0);
    let r = ((t % giro) + giro) % giro, i = 0;
    while (r >= S[i][3]) { r -= S[i][3]; i++; }
    const [testo, , dito, , cosa] = S[i];
    const strati = el.querySelectorAll('.gv-s');
    strati.forEach((g, j) => g.setAttribute('opacity', j === i ? Math.min(1, r / ENTRA).toFixed(3) : j === i - 1 && r < ENTRA ? 1 : 0));
    if (el.dataset.i !== String(i)) {
      el.dataset.i = i;
      const fine = i === S.length - 1;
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
      co.setAttribute('r', (30 + 14 * ko).toFixed(2)); co.setAttribute('opacity', on ? (.8 * (1 - ko)).toFixed(2) : 0); }
    const ico = el.querySelector('.gv-icona'), nome = el.querySelector('.gv-nome');
    if (ico) { const k = cosa === 'icona' ? lento((r - 400) / 700) : 0; ico.style.transform = `scale(${(k * (1 + .25 * Math.sin(Math.PI * k))).toFixed(3)})`; nome.setAttribute('opacity', k.toFixed(2)); }
    const d = el.querySelector('.gv-dito'), onda = el.querySelector('.gv-onda'), punta = el.querySelector('.gv-punta');
    if (!dito) { d.setAttribute('opacity', 0); return; }
    let x, y, vis, tocco;
    if (cosa === 'scorri') {
      if (r < 1300) { const k = lento((r - 500) / 700); x = 60; y = tra(178, 178 - SCORRE_DI, k); vis = r > 300 && r < 1300; tocco = -1; }
      else { const k = lento((r - 1350) / 450); x = tra(60, dito[0], k); y = tra(178 - SCORRE_DI, dito[1], k); vis = r > 1350; tocco = r - 1950; }
    } else { const k = lento((r - 350) / 700); x = tra(60, dito[0], k); y = tra(dito[1] > 100 ? 140 : 90, dito[1], k); vis = r > 300; tocco = r - 1200; }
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
  let alChiudi = null;
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  /* riquadro fisso in cima alla pagina; un tocco ferma o continua, la ✕ chiude. Sta fuori dalla parte che l'app ridisegna */
  function apriVolante(op = {}) {
    const v = videoIPhone(op.ua || navigator.userAgent, op.tipo); if (!v) return false;
    chiudiVolante(true);
    const d = document.createElement('div');
    d.className = 'gv-volante'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Video: salva l\'app sulla schermata Home');
    d.innerHTML = `<p class="gv-titolo">Salva l'app sul telefono</p>
      <button type="button" class="gv-chiudi" aria-label="Chiudi il video">${X}</button>${v}`;
    document.body.appendChild(d);
    alChiudi = op.alChiudi || null;
    gv.t0 = 0; gv.fermo = null;
    avvia();
    if (gv.prova) fotogramma(d.querySelector('.gv'), 0);
    return true;
  }
  function chiudiVolante(muto) {
    document.querySelectorAll('.gv-volante').forEach(d => d.remove());
    const f = alChiudi; alChiudi = null;
    if (!muto && f) f();
  }
  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target : e.target.parentElement; if (!t) return;
    if (t.closest('.gv-chiudi')) { chiudiVolante(); return; }
    if (t.closest('.gv-volante, .gv')) pausa();
  });
  function guidaIPhone(ua = navigator.userAgent) {
    if (!tipoVideo(ua)) {
      const { passi } = passiIPhone(ua);
      setTimeout(() => stringi(document), 0);
      return `<ol class="gf-passi">${passi.map(([t, f], i) => `<li class="gf-passo"><div class="gf-testo"><span class="gf-num">${i + 1}</span><div>${t}</div></div>${f}</li>`).join('')}</ol>`;
    }
    return `<button type="button" class="btn pieno grande gv-apri" data-a="gv-apri">▶ Guarda come si fa</button>
      <p class="gf-nota">Un video ti mostra dove toccare: <b>Condividi</b> → <b>Aggiungi alla schermata Home</b>. Poi trovi <b>${APP.nome}</b> tra le app del telefono.</p>`;
  }
  window.GuidaIPhone = { guidaIPhone, passiIPhone, versioneIOS, videoIPhone, fotogramma, scene, tipoVideo, tipoAndroid, apriVolante, chiudiVolante, stringi,
    prova: () => { gv.prova = true; cancelAnimationFrame(gv.raf); gv.raf = 0; }, stato: () => ({ fermo: gv.fermo !== null, raf: !!gv.raf }) };
})();
