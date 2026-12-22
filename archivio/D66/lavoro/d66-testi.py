# D66: testi vecchi e buchi vicini. Uso: python3 -I d66-testi.py <cartella>. Dopo d66-app.py e d66-notifiche.py.
# Tasti del computer: guide ufficiali lette il 22/12/2026 (support.google.com/chrome/answer/3220216 e 114662, support.microsoft.com «Gestire le notifiche dei siti Web in Microsoft Edge» e «Notifiche e modalità Non disturbare in Windows»).
import sys,json
R=sys.argv[1].rstrip('/')+'/'
s=open(R+'index.html',encoding='utf-8').read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:80]); s=s.replace(a,b)
# 1. notifiche bloccate al computer: prima mostrava i passi di Android
r("const PUSH_DENY={iphone:[","""const pcDev=()=>!/Android|iPhone|iPad|iPod/.test(navigator.userAgent)&&!iosDev();
const PUSH_DENY={pc:['Apri Jona in <b>Chrome</b> o <b>Edge</b>. Se la usi dalla sua icona, apri lo stesso programma con cui l\\'hai installata.','In alto, <b>a sinistra dell\\'indirizzo</b>, clicca il disegno delle <b>informazioni sul sito</b>.','Con Chrome accendi <b>Notifiche</b>. Con Edge clicca <b>Impostazioni sito</b>, poi in <b>Notifiche</b> scegli <b>Consenti</b>.','Ricarica la pagina, oppure chiudi e riapri Jona.','Non arriva ancora niente? In Windows: <b>Start</b> → <b>Impostazioni</b> → <b>Sistema</b> → <b>Notifiche</b>. Devono essere accese, e <b>Non disturbare</b> spento.'],
  iphone:[""")
r("""const ios=/iPhone|iPad/.test(navigator.userAgent);return`<div class="grab"></div><div class="sh-h"><div class="sh-t">Notifiche bloccate</div>""","""const ios=iosDev(),pc=pcDev();return`<div class="grab"></div><div class="sh-h"><div class="sh-t">Notifiche bloccate</div>""")
r("<p>Su questo telefono le notifiche di Jona sono <b>bloccate</b> (forse hai premuto","<p>Su questo ${pc?'computer':'telefono'} le notifiche di Jona sono <b>bloccate</b> (forse hai premuto")
r("""<h3 class="ph-t">${ios?'iPhone':'Android'}</h3><ol class="ph-ol">${PUSH_DENY[ios?'iphone':'android']""","""<h3 class="ph-t">${ios?'iPhone':pc?'Computer':'Android'}</h3><ol class="ph-ol">${PUSH_DENY[ios?'iphone':pc?'pc':'android']""")
r("/* v100: su iPhone/iPad le notifiche esistono solo","PUSH_HELP.push(['pc','Computer',PUSH_DENY.pc]);\n/* v100: su iPhone/iPad le notifiche esistono solo")
r("if(!S.pushBrand)S.pushBrand=","if(!S.pushBrand)S.pushBrand=pcDev()?'pc':")
r("Scegli il tuo telefono</h3>","Scegli il tuo telefono o computer</h3>")
# 2. iPhone nel browser: il video in cima ai passi scritti
r("""  <ol class="ph-ol">${PUSH_INST.map(""","""  <div class="btns col" style="margin:0 0 14px"><button type="button" class="btn primary block" data-a="instOpen">Guarda il video</button></div>
  <ol class="ph-ol">${PUSH_INST.map(""")
r("Scorri e premi <b>Aggiungi alla schermata Home</b>. Se c\\'è l\\'interruttore","Scorri e premi <b>Aggiungi alla schermata Home</b> (non c\\'è? premi prima <b>Mostra altro</b>). Se c\\'è l\\'interruttore")
# 3. nome nuovo del tasto di Chrome su Android
r("<b>Aggiungi a schermata Home</b> (o <b>Installa app</b>) e apri Jona","<b>Installa e crea scorciatoia</b> (o <b>Aggiungi a schermata Home</b>) e apri Jona")
open(R+'index.html','w',encoding='utf-8').write(s)
# 4. manifest: Chrome sa dire se Jona è già installata
m=json.load(open(R+'manifest.webmanifest',encoding='utf-8')); u='https://jona-ristorante-by-ynoy-corp.pages.dev/'
t=open(R+'manifest.webmanifest',encoding='utf-8').read().rstrip(); assert 'related_applications' not in t and t.endswith('}')
t=t[:-1].rstrip()+',\n  "related_applications": [\n    { "platform": "webapp", "url": "'+u+'manifest.webmanifest", "id": "'+u+'" }\n  ]\n}\n'
assert {k:v for k,v in json.loads(t).items() if k!='related_applications'}==m
open(R+'manifest.webmanifest','w',encoding='utf-8').write(t); print('ok testi')
