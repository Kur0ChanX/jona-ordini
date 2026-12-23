// D72: controllo settimanale delle chiavi con servizi finti. Nessuna rete, nessuna chiave vera.
import { controlla } from './controlla-chiavi.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const ORA=Date.parse('2026-12-28T04:00:00Z'),ENV={GEMINI_API_KEY:'SEGRETA-G',CLOUDFLARE_API_TOKEN:'SEGRETA-C',CLOUDFLARE_ACCOUNT_ID:'acc',SERVER:'https://s'};
const J=(st,o)=>new Response(JSON.stringify(o),{status:st});
const giro=async(o={},env=ENV)=>{const f=async u=>{const k=u.includes('googleapis')?'g':u.includes('/accounts/')?'a':u.includes('cloudflare')?'c':'s',x=o[k];if(x==='rete')throw new Error('rete');if(x)return J(...x);
  return k==='s'?J(200,{push:true,gemini:true,promemoria:true}):k==='g'?J(200,{models:[]}):J(200,{result:{status:'active'}})};const v=await controlla(env,f,ORA);return Object.assign(v,{di:n=>v.find(x=>x.nome===n)})};
let v=await giro();ok(v.length===3&&v.every(x=>x.ok)&&/senza scadenza/.test(v.di('Cloudflare').dice),'tutto a posto');
v=await giro({c:[200,{result:{status:'active',expires_on:'2027-01-20T00:00:00Z'}}]});ok(v.di('Cloudflare').ok===false&&/20\/0?1\/2027 \(fra 23 giorni\)/.test(v.di('Cloudflare').dice),'scade fra 23 giorni: avvisa con la data');
v=await giro({c:[200,{result:{status:'active',expires_on:'2027-12-20T00:00:00Z'}}]});ok(v.di('Cloudflare').ok&&/fino al 20\/12\/2027/.test(v.di('Cloudflare').dice),'scade fra un anno: nessun avviso');
v=await giro({c:[401,{}],a:[401,{}]});ok(v.di('Cloudflare').ok===false,'Cloudflare rifiutata');v=await giro({c:[401,{}]});ok(v.di('Cloudflare').ok,'chiave dell\'account (non della persona): riconosciuta');
v=await giro({c:[200,{result:{status:'expired'}}]});ok(v.di('Cloudflare').ok===false&&/expired/.test(v.di('Cloudflare').dice),'Cloudflare già scaduta');
v=await giro({g:[403,{error:{message:'leaked'}}]});ok(v.di('Gemini').ok===false,'Gemini rifiutata');
v=await giro({g:'rete',c:'rete',s:[503,{}]});ok(v.every(x=>x.ok===null),'servizi fermi: nessun falso allarme sulle chiavi');
v=await giro({s:[200,{push:true,gemini:false,promemoria:true}]});ok(v.di('Server').ok===false&&/gli manca: gemini/.test(v.di('Server').dice),'server senza una chiave');
v=await giro({},{});ok(v.length===2&&v.every(x=>x.ok===false&&/manca/.test(x.dice)),'segreti mancanti');
v=await giro({c:[401,{}],a:[401,{}],g:[400,{}]});ok(!/SEGRETA/.test(JSON.stringify(v)),'le chiavi non finiscono mai nel testo');
