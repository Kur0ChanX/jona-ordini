// Traduzione di una frase (C7 H). Un posto solo: lo usano index.html (le schermate, con modLoad) e sw.js (gli avvisi ad app chiusa, con importScripts).
// Dizionario `lingue/<l>.json`: {frase italiana: traduzione}, «#» = un numero, «{}» = un pezzo variabile, «@date» = parole delle date.
var LGD={d:null,pz:[],memo:new Map()},LG_NUM=/\d+(?:[.,:]\d+)*/g;
function lgFrase(k){if(LGD.memo.has(k))return LGD.memo.get(k);let r=lgCerca(k);if(LGD.memo.size>4000)LGD.memo.clear();LGD.memo.set(k,r);return r}
// la frase intera: uguale, oppure con i pezzi variabili
function lgIntera(k){const D=LGD.d,N=k.match(LG_NUM)||[];let i=0;const t=D[k.replace(LG_NUM,'#')];if(t!=null)return t.replace(/#/g,()=>N[i++]??'#');
  for(const[re,v]of LGD.pz){const m=re.exec(k);if(m){i=1;return v.replace(/#|\{\}/g,()=>{const x=m[i++];return lgData(x)||(/\d |↔|; /.test(x)&&lgFrase(x))||x})}}
  return null}
function lgCerca(k){const t=lgIntera(k);if(t!=null)return t;
  // «Lunedì: 10:00–16:00 ↔ Riposo» (cambio turno) e «Pane: manca; Sale: manca» (consegna)
  if(k.includes(' ↔ ')&&!k.includes(' · ')){const p=k.split(/( ↔ |: )/),q=p.map((x,j)=>j%2?null:lgFrase(x));return q.some(x=>x!=null)?p.map((x,j)=>q[j]??x).join(''):null}
  if(k.includes('; ')){const p=k.split('; '),q=p.map(lgFrase);return q.some(x=>x!=null)?p.map((x,j)=>q[j]??x).join('; '):null}
  // «Pomeriggio · in arrivo»: ogni pezzo per conto suo; «Cuoco, Cucina»: solo se li conosco tutti
  if(k.includes(' · ')){const p=k.split(' · '),q=p.map(x=>lgFrase(x.trim()));return q.some(x=>x!=null)?p.map((x,j)=>q[j]??x).join(' · '):null}
  if(k.includes(', ')){const q=k.split(', ').map(lgFrase);if(q.every(x=>x!=null))return q.join(', ')}
  const c=/^([^\p{L}\p{N}«(]+)(.+)$/u.exec(k);if(c){const q=lgFrase(c[2]);if(q!=null)return c[1]+q}
  return lgData(k)}
// date: solo se ogni parola è di una data («Giovedì 10 giugno»)
function lgData(k){const g=LGD.d['@date']||{},w=k.match(/\p{L}+/gu)||[];if(w.length&&w.length<6&&w.every(x=>g[x.toLowerCase()]!=null)&&w.some(x=>g[x.toLowerCase()]!==x))return k.replace(/\p{L}+/gu,(x,o)=>{const z=x.toLowerCase(),y=/\d\s*$/.test(k.slice(0,o))&&g[z+'#']||g[z];return/^\p{Lu}/u.test(x)?y[0].toUpperCase()+y.slice(1):y});
  return null}
function lgDiz(d){LGD.d=d;LGD.memo.clear();const x=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  LGD.pz=Object.keys(d).filter(k=>k.includes('{}')).sort((a,b)=>b.length-a.length).map(k=>[new RegExp('^'+k.split(/(#|\{\})/).map(y=>y==='#'?'(\\d+(?:[.,:]\\d+)*)':y==='{}'?'(.+?)':x(y)).join('')+'$'),d[k]])}
// un avviso {titolo,testo,tag}: si traduce solo se il titolo è una frase dell'app. Così un messaggio della chat (titolo = chi scrive) resta com'è.
// Agenda (tag «ag_…»): il titolo lo ha scritto una persona, si traduce solo «Tra 30 minuti…»
function lgAvviso(d){const ag=/^ag_/.test(d.tag||''),t=ag?null:lgIntera(d.titolo||'');if(t==null&&!ag)return d;return Object.assign({},d,{titolo:t??d.titolo,testo:lgFrase(d.testo||'')??d.testo})}
