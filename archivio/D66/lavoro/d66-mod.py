# costruisce moduli/guida.js dai pezzi copiati, adattati a Jona
import re, sys
src=open('archivio/D66/lavoro/da-pronti-in-tavola/guida-video.js',encoding='utf-8').read()
L=src.split('\n')
def riga(ini,n=1):
    k=[i for i,x in enumerate(L) if x.startswith(ini)]; assert len(k)==1,(ini,len(k)); return '\n'.join(L[k[0]:k[0]+n])
def blocco(ini,fine):
    a=[i for i,x in enumerate(L) if x.startswith(ini)]; assert len(a)==1,(ini,len(a))
    b=next(i for i in range(a[0],len(L)) if L[i].startswith(fine)); return '\n'.join(L[a[0]:b+1])
def sost(t,a,b,n=1):
    assert t.count(a)==n,(a,t.count(a)); return t.replace(a,b)
testa='''/* Jona Ordini · Guida «salva l'app sulla schermata Home» coi video disegnati dal codice (D66, v127).
   Caricato da index.html con modLoad('guida') al primo instOpen o instVideo: usa openSheet, closeSheet, ic, esc, S, INST, instDev, instSu, guard, toast.
   Restano in index.html: INST, instSu, instDev, la carta «Vuoi salvare l'app?» e le azioni inst* in A.
   I video non sono file: ogni fotogramma dipende solo dal tempo, vanno senza rete e pesano zero. */
(function(){
  const APP={nome:'Jona Ordini',indirizzo:'jona-ristorante…',sito:'jona-ristorante-by-ynoy-corp.pages.dev',colore:'#1F7F86',icona:'jona-icon-192.png'};
  const COLORE=APP.colore,GRIGIO='#d9d4cc',SCURO='#1d1d1f';
  const icona=(x,y,l,r)=>`<clipPath id="gi${x}-${y}"><rect x="${x}" y="${y}" width="${l}" height="${l}" rx="${r}"/></clipPath><image href="${APP.icona}" x="${x}" y="${y}" width="${l}" height="${l}" clip-path="url(#gi${x}-${y})"/>`;'''
P=[testa]
P.append(riga('  const versioneIOS'))
P.append(blocco('  /* ogni disegno sta in un telefono','    ${dentro}</svg>`;'))
P.append(blocco('  const condividi =','  const condividi ='))
P.append(blocco('  const indirizzo =','    ${scritta(x + w / 2'))
P.append(blocco('  const scritta =','  }'))
b=blocco('  const barraClassica','  const barraChrome')
b=sost(b,"(q = 1) =>","() =>",2); b=sost(b," + (q ? qui(60, 190) : '')",""); b=sost(b," + (q ? qui(102, 30) : '')","")
P.append(b)
P.append(blocco('  const rigaHome','  const iconeFoglio'))
a=blocco('  const aggiungi =',"    ${q ? qui(87")
a=sost(a,'(conInterruttore, q = 1)','conInterruttore'); a=sost(a,"\n    ${q ? qui(87, 38, 8, 20, true) : ''}`;","`;")
a=sost(a,'<rect x="17" y="57" width="24" height="24" rx="6" fill="${COLORE}"/>\n    <text x="29" y="73" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">${APP.sigla}</text>','${icona(17,57,24,6)}\n    ')
P.append(a)
v=blocco('  /* VIDEO = disegno animato','  const rigaMenu')
v=sost(v,'<rect x="63" y="90" width="18" height="18" rx="5" fill="${COLORE}"/>\n    <text x="72" y="102" font-size="7" font-weight="700" text-anchor="middle" fill="#fff">${APP.sigla}</text></g>','${icona(63,90,18,5)}</g>')
P.append(v)
P.append(blocco('  const casaAndroid','    ${rigaUni(T, 144'))
P.append(blocco('  /* scena 1 di ogni video','  const versioneChrome'))
P.append("""  /* quale video: '' = nessun video, passi scritti */
  const DENTRO_APP=/Instagram|FBAN|FBAV|FB_IAB|Line\\//;
  const tipoAndroid=ua=>/Android/.test(ua)&&versioneChrome(ua)>=130&&!/SamsungBrowser|MiuiBrowser|XiaoMi|EdgA|OPR\\/|OPT\\/|YaBrowser|HuaweiBrowser|HeyTap|UCBrowser|Firefox|DuckDuckGo|Brave|; wv\\)/.test(ua)&&!DENTRO_APP.test(ua)?'an':'';
  const tipoIPhone=ua=>DENTRO_APP.test(ua)||/FxiOS|EdgiOS|OPT\\/|OPiOS|DuckDuckGo/.test(ua)?'':/CriOS/.test(ua)?'cr':versioneIOS(ua)>=26?'26':'18';""")
s=blocco('  const SCENE = {};','  }')
# prima blocco si ferma alla prima riga «  }»: è la fine di scene()
s=sost(s,"""S.push([`<b>Scorri in giù</b> e tocca <b>Aggiungi alla schermata Home</b>`,""","""S.push([`<b>Scorri in giù</b> e tocca <b>Aggiungi alla schermata Home</b>` + riga2('Non c\\'è? Tocca <b>Mostra altro</b>, o in fondo <b>Modifica azioni</b>.'),""")
s=sost(s,"aggiungi(tipo !== '18', 0)","aggiungi(tipo !== '18')"); s=sost(s,"barraChrome(0)","barraChrome()"); s=sost(s,"barraClassica(0)","barraClassica()")
s=sost(s,"""S.push([`Fatto! Ora apri <b>${APP.nome}</b> dalla sua icona`, casa(), null, 0, 'icona']);""","""S.push([`Fatto! Ora apri <b>${APP.nome}</b> dalla sua icona` + riga2(typeof S0 === 'function' && S0() ? 'Entra una volta col tuo nome utente e la password.' : 'Se chiede un codice, è nel messaggio d\\'invito.'), casa(), null, 0, 'icona']);""")
s=sost(s,"chiave = tipo + (scuro ? '-scuro' : '')","chiave = tipo + (scuro ? '-scuro' : '') + (tipo !== 'an' && S0() ? '-io' : '')")
s=s.replace("typeof S0 === 'function' && S0()","S0()")
P.append(open('archivio/D66/lavoro/d66-pc.js',encoding='utf-8').read().rstrip('\n'))
P.append("  const S0=()=>!!S.me; /* chi è già entrato nel browser: su iPhone l'app sulla Home chiede di nuovo l'accesso */")
P.append(s.replace("const C = '<b>Condividi</b>', S = [];","const C = '<b>Condividi</b>', Q = [];\n    if (tipo.startsWith('pc')) return (SCENE[chiave] = conDurate(scenePC(tipo)));").replace('S.push(','Q.push(').replace('conDurate(S)','conDurate(Q)'))
r=blocco('  const SEGNO_FERMO','  function avvia()')
r=sost(r,'function videoIPhone(ua = navigator.userAgent, forzato) {\n    const tipo = forzato || tipoVideo(ua); if (!tipo) return \'\';','function video(tipo) {')
r=sost(r,'${tel(strati + dito + SEGNO_FERMO,','${(tipo.startsWith(\'pc\')?finestra:tel)(strati + dito + (tipo.startsWith(\'pc\')?SEGNO_FERMO.replace(\'<g \',\'<g transform="translate(45 -46)" \'):SEGNO_FERMO),')
r=sost(r,"let x, y, vis, tocco;","let x, y, vis, tocco; const pc = el.dataset.gv.startsWith('pc');")
r=sost(r,"x = tra(60, dito[0], k); y = tra(dito[1] > 100 ? 140 : 90, dito[1], k); vis = r > 300; tocco = r - 1200; }","x = tra(pc ? 105 : 60, dito[0], k); y = tra(pc ? 100 : dito[1] > 100 ? 140 : 90, dito[1], k); vis = r > 300; tocco = r - 1200; }")
r=sost(r,"(30 + 14 * ko)","((el.dataset.gv.startsWith('pc') ? 24 : 30) + 14 * ko)")
r=r.replace('const S = scene(','const Q = scene(').replace('S.map(','Q.map(').replace('S[0][0]','Q[0][0]').replace('if (!S) return','if (!Q) return').replace('S.reduce(','Q.reduce(').replace('S[i]','Q[i]').replace('S.length','Q.length')
P.append(r)
P.append(blocco('  function pausa()','  }'))
P.append('''  let alChiudi=null;
  /* riquadro fisso in cima, sopra la pagina: la persona fa i passi mentre guarda. Un tocco ferma o continua, la ✕ chiude */
  function apriVideo(tipo,op={}){
    if(!tipo)return false;stile();chiudiVideo(true);
    const d=document.createElement('div');d.className='gv-volante';d.setAttribute('role','dialog');d.setAttribute('aria-label','Video: salva l\\'app sulla schermata Home');
    d.innerHTML=`<p class="gv-titolo">Salva l'app sul ${tipo.startsWith('pc')?'computer':'telefono'}</p><button type="button" class="icon-btn gv-chiudi" aria-label="Chiudi il video">${ic('x')}</button>${video(tipo)}`;
    document.body.appendChild(d);alChiudi=op.alChiudi||null;gv.t0=0;gv.fermo=null;avvia();if(gv.prova)fotogramma(d.querySelector('.gv'),0);navSync();return true}
  function chiudiVideo(muto){const era=document.querySelectorAll('.gv-volante');era.forEach(d=>d.remove());const f=alChiudi;alChiudi=null;if(era.length&&!muto){if(f)f();navSync()}}
  document.addEventListener('click',e=>{const t=e.target&&(e.target.closest?e.target:e.target.parentElement);if(!t)return;
    if(t.closest('.gv-chiudi')){chiudiVideo();return}
    if(t.closest('.gv-volante'))pausa()});''')
P.append(open('archivio/D66/lavoro/d66-foglio.js',encoding='utf-8').read().rstrip('\n'))
P.append('''  window.Guida={apri,apriVideo,chiudiVideo,tipoIPhone,tipoAndroid,tipoMio,video,fotogramma,scene,passi,stringi,aperto:()=>!!document.querySelector('.gv-volante'),
    prova(){gv.prova=true;cancelAnimationFrame(gv.raf);gv.raf=0},stato:()=>({fermo:gv.fermo!==null,raf:!!gv.raf})};
})();''')
out='\n'.join(P)+'\n'
for x in ('APP.sigla','qui(','GUIDA_APP','NOME APP','tipoVideo','PUNTINI('):
    assert x not in out,x
def cambia(a,b):
    global out
    assert out.count(a)==1,(out.count(a),a[:70]); out=out.replace(a,b)
# niente lampo bianco: la prima scena è piena da subito e, quando il video ricomincia, l'ultima sfuma sopra la prima
cambia("strati.forEach((g, j) => g.setAttribute('opacity', j === i ? Math.min(1, r / ENTRA).toFixed(3) : j === i - 1 && r < ENTRA ? 1 : 0));",
"const daCapo = i === 0 && t >= giro && r < ENTRA;\n    strati.forEach((g, j) => g.setAttribute('opacity', j === i ? (i ? Math.min(1, r / ENTRA).toFixed(3) : 1) : daCapo && j === Q.length - 1 ? (1 - r / ENTRA).toFixed(3) : j === i - 1 && r < ENTRA ? 1 : 0));")
cambia("const k = cosa === 'icona' ? lento((r - 400) / 700) : 0; ico.style","const k = cosa === 'icona' ? lento((r - 400) / 700) : daCapo ? 1 : 0; ico.style")
assert 'tre puntini ⋮' in out; out=out.replace('tre puntini ⋮','tre puntini\u00a0⋮')  # i tre puntini non vanno a capo da soli
open(sys.argv[1] if len(sys.argv)>1 else 'archivio/D66/lavoro/guida.js','w',encoding='utf-8').write(out); print(len(out.encode()))
