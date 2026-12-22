# D66 · ultimo passo della v127: numero, memoria dell'app, Novità, struttura, elenco delle prove.
# Uso, dalla cartella principale del repo e dopo gli altri programmi: python3 -I archivio/D66/lavoro/d66-versione.py <cartella>
import sys,datetime,zoneinfo,shutil,os,json,subprocess
R=sys.argv[1].rstrip('/')+'/'; oggi=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Rome')).strftime('%Y-%m-%d')
def cambia(f,*coppie):
    s=open(R+f,encoding='utf-8').read()
    for a,b in coppie:
        assert s.count(a)==1,(f,s.count(a),a[:60]); s=s.replace(a,b)
    return f,s
FINE='\n' if open(R+'data/news.json',encoding='utf-8').read().endswith('\n') else ''
fatti=[]
NOVITA="""const NEWS=[
  {v:127,data:'"""+oggi+"""',titolo:'Jona sulla schermata Home',
    tutti:['Se apri Jona dal browser, ti chiede se vuoi salvare l\\'app. Un video corto ti mostra dove toccare, su Android, iPhone e computer.','Lo ritrovi quando vuoi nel menù del tuo profilo: «Salva l\\'app sul telefono».','Dopo aver mandato una richiesta puoi farti avvisare quando lo chef risponde: basta un tocco.','La carta delle notifiche dice quanti avvisi non hai ancora letto. Con «Più tardi» torna il giorno dopo.','Notifiche bloccate al computer? Ora i passi per sbloccarle sono quelli del computer.'],
    dev:['D66: `INST` (`beforeinstallprompt`, `appinstalled`), carta `instCarta` dopo 2,5 s, «Non ora» torna dopo 1, 3, 7, 30 giorni (`jona_inst`); modulo `moduli/guida.js` (video disegnati dal codice, 5 tipi: Android, iPhone, iPhone con iOS 26, Chrome ed Edge al computer). Notifiche: `pushOra` nel foglio dopo l\\'invio, `pushAsk` con `pushPersi`, `pushRiprendi` riaccende da sola se il permesso c\\'è già e nessuno le ha spente. Prove `tools/test-guida.mjs` e `tools/test-notifiche.mjs`.']},"""
fatti.append(cambia('index.html',('const APP_VER=126;','const APP_VER=127;'),('const NEWS=[',NOVITA)))
# E55: in NEWS al massimo 20 voci; la più vecchia (v107) passa in cima a data/news.json
s=fatti[0][1]; i=s.index('const NEWS=['); f=s.index('\n];',i); L=s[i:f].split('\n'); t=[k for k,l in enumerate(L) if l.startswith('  {v:')]
assert len(t)==21 and L[t[-1]].startswith('  {v:107,'),(len(t),L[t[-1]][:12])
js='\n'.join(L[t[-1]:]).strip().rstrip(','); voce=json.loads(subprocess.run(['node','-e','process.stdout.write(JSON.stringify(eval("("+require("fs").readFileSync(0,"utf8")+")")))'],input=js,capture_output=True,text=True,check=True).stdout)
testa='\n'.join(L[:t[-1]]).rstrip().rstrip(','); fatti[0]=('index.html',s[:i]+testa+s[f:])
vecchie=json.loads(open(R+'data/news.json',encoding='utf-8').read()); assert vecchie[0]['v']==106,vecchie[0]['v']
fatti.append(('data/news.json',json.dumps([voce]+vecchie,ensure_ascii=False,separators=(',',':'))+FINE))
fatti.append(cambia('sw.js',("const CACHE = 'jona-ordini-v131';","const CACHE = 'jona-ordini-v132';")))
fatti.append(cambia('tools/prova-ci.sh',(' test-push-iphone ',' test-push-iphone test-guida test-notifiche ')))
f='.claude/rules/struttura.md'; s=open(R+f,encoding='utf-8').read(); L=s.split('\n'); c=[i for i,l in enumerate(L) if l.startswith('- v126 ')]; assert len(c)==1 and s.count('`jona_push_k` (chiave pubblica usata)')==1
L.insert(c[0]+1,"- v127 app sulla Home e notifiche (D66): `INST` tiene l'evento `beforeinstallprompt`; `instCarta` = carta «Vuoi salvare l'app?» (la decide `instPuo`; `instVia` la toglie, `instNo` = «Non ora»), `instGo` = finestra vera del browser, altrimenti la guida. `moduli/guida.js` (`Guida.apri`, `apriVideo`, `scene`, `fotogramma`) si carica solo quando serve; si rifà con `archivio/D66/lavoro/d66-mod.py`, mai a mano. Notifiche: un sistema solo, `pushAsk` (carta) + `pushOra` (dopo l'invio di una richiesta) + riga nell'elenco avvisi; insistono e non bloccano mai (Mario). `pushRiprendi` riaccende da sola solo se il permesso c'è già e manca `jona_push_k` (chi le ha spente apposta resta spento).")
s='\n'.join(L).replace('`jona_push_k` (chiave pubblica usata)','`jona_push_k` (chiave pubblica usata; resta anche quando le notifiche si spengono apposta), `jona_push_ask` (quando riproporre le notifiche), `jona_inst` (quando riproporre «Salva l\'app»)')
fatti.append((f,s))
s=open(R+'tools/README.md',encoding='utf-8').read(); L=s.split('\n'); c=[i for i,l in enumerate(L) if 'node tools/test-firebase-buchi.mjs' in l]; assert len(c)==1
L[c[0]+1:c[0]+1]=["- `node tools/test-guida.mjs` (senza emulatore, D66): carta «Vuoi salvare l'app?», guida e video per Android, iPhone e computer, coi nomi di 9 browser finti; allineamenti a 360, 390 e 1366","- `node tools/test-notifiche.mjs` (senza emulatore, D66): quando l'app propone le notifiche, «Più tardi», bloccate, spente apposta, memoria svuotata; servizio push finto, nessuna richiesta ai server veri"]
fatti.append(('tools/README.md','\n'.join(L)))
for f,s in fatti: open(R+f,'w',encoding='utf-8').write(s)
qui=os.path.dirname(os.path.abspath(__file__))
for t in ('test-guida.mjs','test-notifiche.mjs'): shutil.copyfile(qui+'/'+t,R+'tools/'+t)
print('ok versione 127 ·',oggi)
