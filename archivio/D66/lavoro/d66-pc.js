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
