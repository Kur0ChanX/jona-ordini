// D72: controllo settimanale delle chiavi (lavoro «chiavi» di prove.yml, il lunedì). Dice se rispondono e quando scadono.
// Stampa nomi, date ed esiti: mai una chiave. Uscita 1 = c'è qualcosa da fare; il testo per l'avviso va nel file dato come argomento.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const GIORNO=864e5,AVVISO=30; // giorni prima della scadenza
const chiedi=async(f,u,h)=>{for(let i=0;i<2;i++)try{const r=await f(u,{headers:h,signal:AbortSignal.timeout(15000)}),j=await r.json().catch(()=>({}));if(r.status<500)return{st:r.status,j}}catch(e){}return{st:0,j:{}}};
// ogni voce: { nome, ok, dice }. ok null = il servizio non risponde: non è colpa della chiave, si riprova la settimana dopo
export async function controlla(env,f=fetch,ora=Date.now()){const out=[],metti=(nome,ok,dice)=>out.push({nome,ok,dice});
  const senza=n=>metti(n,false,'manca nei segreti di GitHub');
  if(!env.GEMINI_API_KEY)senza('Gemini');else{const r=await chiedi(f,'https://generativelanguage.googleapis.com/v1beta/models?pageSize=5',{'x-goog-api-key':env.GEMINI_API_KEY});
    if(r.st===200)metti('Gemini',true,'risponde');else if(!r.st||r.st===429)metti('Gemini',null,'Google non risponde adesso');else metti('Gemini',false,'Google la rifiuta (errore '+r.st+'): ne serve una nuova')}
  if(!env.CLOUDFLARE_API_TOKEN)senza('Cloudflare');else{const h={authorization:'Bearer '+env.CLOUDFLARE_API_TOKEN},base='https://api.cloudflare.com/client/v4/';
    let r=await chiedi(f,base+'user/tokens/verify',h);if(r.st>=400&&env.CLOUDFLARE_ACCOUNT_ID){const a=await chiedi(f,base+'accounts/'+env.CLOUDFLARE_ACCOUNT_ID+'/tokens/verify',h);if(a.st===200)r=a}
    const t=r.j.result||{},fine=t.expires_on?Date.parse(t.expires_on):0,gg=Math.ceil((fine-ora)/GIORNO),data=fine?new Date(fine).toLocaleDateString('it-IT',{timeZone:'Europe/Rome'}):'';
    if(!r.st||r.st===429)metti('Cloudflare',null,'Cloudflare non risponde adesso');
    else if(r.st!==200||t.status!=='active')metti('Cloudflare',false,'non è valida ('+(t.status||'errore '+r.st)+'): senza, le versioni nuove non si pubblicano');
    else if(fine&&gg<=AVVISO)metti('Cloudflare',false,'scade il '+data+' (fra '+gg+' giorni): va rinnovata, meglio senza data di fine');
    else metti('Cloudflare',true,fine?'attiva fino al '+data:'attiva, senza scadenza')}
  if(env.SERVER){const r=await chiedi(f,env.SERVER+'/salute',{}),no=['push','gemini','promemoria'].filter(k=>!r.j[k]);
    if(!r.st)metti('Server',null,'il server non risponde adesso');else metti('Server',r.st===200&&!no.length,r.st===200&&!no.length?'acceso, con tutte le chiavi':r.st!==200?'errore '+r.st:'gli manca: '+no.join(', '))}
  return out}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const v=await controlla(process.env);for(const x of v)console.log((x.ok?'OK    ':x.ok===null?'FORSE ':'ROSSO ')+x.nome+': '+x.dice);
  const no=v.filter(x=>x.ok===false);if(no.length){if(process.argv[2])writeFileSync(process.argv[2],no.map(x=>'- **'+x.nome+'**: '+x.dice).join('\n')+'\n');process.exitCode=1}}
