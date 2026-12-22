# D66: notifiche che invogliano e insistono, senza mai bloccare l'app. Uso: python3 -I d66-notifiche.py <cartella>. Dopo d66-app.py.
import sys
R=sys.argv[1].rstrip('/')+'/'
s=open(R+'index.html',encoding='utf-8').read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:80]); s=s.replace(a,b)
# 1. accendere: richiesta chiusa da sola non è un «no», senza rete lo dice, due tocchi = uno; zitto = ripresa automatica
r("""async function pushOn(){
  const fail=m=>{toast(m,'err');pushHelp();return false};""","""async function pushOn(zitto){if(pushOn.go)return false;pushOn.go=1;try{return await pushOn1(zitto)}finally{pushOn.go=0}}
async function pushOn1(zitto){
  const toast=(m,t)=>{if(!zitto)window.toast(m,t)},fail=m=>{toast(m,'err');if(!zitto)pushHelp();return false};""")
r("""  if(await Notification.requestPermission()!=='granted')return fail('Notifiche bloccate: segui la guida per consentirle.');
  const {chiave}=await(await fetch(PUSH_URL+'/chiave')).json();
""","""  const per=await Notification.requestPermission();
  if(per==='default'){toast('Non ancora attive: la domanda del telefono si è chiusa prima. Tocca di nuovo e poi scegli «Consenti».','warn');return false}
  if(per!=='granted')return fail('Notifiche bloccate: segui la guida per consentirle.');
  let chiave='';try{chiave=(await(await fetch(PUSH_URL+'/chiave')).json()).chiave}catch(e){}
  if(!chiave){toast('Serve la connessione: controlla la rete e riprova.','err');return false}
""")
r("async function pushOff(){const id=ls('jona_push');ls('jona_push',null);","""/* permesso già dato ma qui mai accese (memoria svuotata, «Consenti» toccato più tardi dal menù del browser): si accendono da sole.
   jona_push_k resta dopo «Spegni»: chi le ha spente apposta non se le ritrova accese. */
function pushRiprendi(){if(!pushOk()||Notification.permission!=='granted'||ls('jona_push')||ls('jona_push_k')||!pushFb()||!realU()||now()<(pushRiprendi.n||0))return;
  pushRiprendi.n=now()+6e5;pushOn(true).then(r=>{if(r)schedule()},()=>{})}
if(navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:'notifications'}).then(p=>{p.onchange=()=>{pushRiprendi.n=0;pushRiprendi();schedule()}},()=>{});
// dopo il «sì»: una notifica vera, così si vede subito come avvisa
async function pushEcco(){for(let i=0;i<20&&!PUSH.subs[ls('jona_push')];i++)await new Promise(r=>setTimeout(r,300));const id=ls('jona_push'),p=PUSH.subs[id];
  if(p)pushPost([[id,p]],'Notifiche accese','Così ti avvisa Jona, anche con l\\'app chiusa.').catch(()=>{})}
async function pushOff(){const id=ls('jona_push');ls('jona_push',null);ls('jona_push_ask',now()+7*864e5);""")
r("pushWatch();toast('Notifiche attive su questo telefono');schedule();return true}","pushWatch();toast('Notifiche attive su questo telefono');if(!zitto)pushEcco();schedule();return true}")
r("ls('jona_push_ask',now()+3*864e5)","ls('jona_push_ask',now()+864e5)")
r("function pushWatch(){if(PUSH.on","function pushWatch(){pushRiprendi();if(PUSH.on")
# 2. il motivo vero: quanti avvisi sta leggendo in ritardo
r("const den=pushDenied(),iw=iosWeb();\n  return`<div class=\"obx push-ask\"","const den=pushDenied(),iw=iosWeb(),k=pushPersi();\n  return`<div class=\"obx push-ask\"")
r(":den?'Notifiche bloccate':'Attiva le notifiche'}</b>",":den?'Notifiche bloccate':k>1?k+' avvisi da leggere':'Attiva le notifiche'}</b>")
r(":'Così ti arrivano gli avvisi anche con l\\'app chiusa. Basta un tocco.'}",":k>1?'Con le notifiche accese ti arrivano subito, anche con l\\'app chiusa. Tocca «Attiva», poi «Consenti».':'Così ti arrivano gli avvisi anche con l\\'app chiusa. Tocca «Attiva», poi «Consenti».'}")
r("function pushAsk(){","""// avvisi degli ultimi 7 giorni non ancora letti: quelli che il telefono non ha fatto suonare
const pushPersi=()=>{const me=meU();return me?myNotifs(me).filter(n=>!n.letta&&n.da!==me.id&&now()-(n.creato||0)<7*864e5).length:0};
// disegno della finestra del telefono: si sa già cosa toccare. Chi tocca il «Consenti» disegnato apre la domanda vera
const PUSH_FIG=`<svg class="push-fig" viewBox="0 0 220 104" role="img" aria-label="La finestra del telefono: tocca Consenti"><rect x="1" y="1" width="218" height="102" rx="16" fill="var(--sunk)" stroke="var(--line)"/><path d="M110 14a8 8 0 0 0-8 8v6l-3 4h22l-3-4v-6a8 8 0 0 0-8-8zm-3 21a3 3 0 0 0 6 0z" fill="var(--lagoon)"/><text x="110" y="55" text-anchor="middle" font-size="11.5" fill="var(--ink)">Jona vuole inviarti notifiche</text><text x="58" y="85" text-anchor="middle" font-size="12" fill="var(--muted)">Non consentire</text><rect x="116" y="68" width="92" height="26" rx="13" fill="var(--lagoon)"/><text x="162" y="85" text-anchor="middle" font-size="13" font-weight="700" fill="var(--on-lagoon)">Consenti</text></svg>`;
/* nel momento in cui servono: subito dopo aver mandato una richiesta. '' = già accese o qui non si può */
function pushOra(){if(pushActive()||!pushFb()||!(pushOk()||iosWeb()))return'';const den=pushDenied(),iw=iosWeb();
  return`<div class="push-ora"><b>${ic('bell')} Vuoi sapere quando lo chef risponde?</b><p>${iw?'Su iPhone gli avvisi arrivano solo all\\'app salvata sulla schermata Home. È facile: guarda il video.':den?'Su questo telefono gli avvisi sono bloccati. Si sbloccano in un minuto.':'Ti suona il telefono appena approva o rifiuta. Il telefono te lo chiede così:'}</p>${iw||den?'':`<button type="button" class="push-figb" data-a="pushOn" aria-hidden="true" tabindex="-1">${PUSH_FIG}</button>`}
  <button type="button" class="btn primary block big" data-a="${iw?'instOpen':den?'pushHelp':'pushOn'}">${iw?'Guarda il video':den?'Come si sbloccano':'Avvisami quando risponde'}</button></div>`}
function pushAsk(){""")
r("""<h2>Inviato allo chef</h2><p class="muted">Riceverai una notifica quando approva o rifiuta la richiesta.</p><div class="btns col"><button type="button" class="btn primary block" data-a="closeSheet">Continua</button></div></div>`});""",
"""<h2>Inviato allo chef</h2>${pushActive()?'<p class="muted">Ti suona il telefono quando approva o rifiuta la richiesta.</p>':'<p class="muted">Trovi la risposta in «I miei ordini».</p>'+pushOra()}<div class="btns col"><button type="button" class="btn ${!pushActive()&&pushOra()?'ghost':'primary'} block" data-a="closeSheet">${!pushActive()&&pushOra()?'Più tardi':'Continua'}</button></div></div>`});""")
# 3. dove si guardano gli avvisi: riga fissa finché sono spente
r("""<div class="sh-t">Notifiche</div><button type="button" class="icon-btn" data-a="closeSheet" aria-label="Chiudi">${ic('x')}</button></div>
  ${ns.length?""","""<div class="sh-t">Notifiche</div><button type="button" class="icon-btn" data-a="closeSheet" aria-label="Chiudi">${ic('x')}</button></div>
  ${!pushActive()&&pushFb()&&(pushOk()||iosWeb())?`<div class="push-riga">${ic('bell')}<span>Su questo telefono non suonano: le vedi solo aprendo l'app.</span><button type="button" class="btn primary sm" data-a="${iosWeb()?'instOpen':pushDenied()?'pushHelp':'pushOn'}">${iosWeb()?'Guarda il video':pushDenied()?'Come fare':'Attiva'}</button></div>`:''}
  ${ns.length?""")
r(".salva-carta{position:fixed;",""".push-ora{margin:16px 0 4px;padding:16px;border-radius:18px;background:var(--lagoon-soft);text-align:center}.push-ora b{font-size:18px;line-height:1.3}.push-ora p{margin:8px 0 12px;font-size:16px;line-height:1.4;color:var(--ink)}.push-figb{display:block;width:min(100%,280px);margin:0 auto 14px;padding:0;border:0;background:none}.push-fig{display:block;width:100%}
.push-riga{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:12px 14px;border-radius:14px;background:var(--lagoon-soft);font-size:15px;line-height:1.35}.push-riga span{flex:1}.push-riga .btn{flex:none}
.salva-carta{position:fixed;""")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok notifiche')
