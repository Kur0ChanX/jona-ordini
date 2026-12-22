# D58 · ultimo passo della v128: numero, memoria dell'app, Novità, struttura, elenco delle prove.
# Uso, dalla cartella principale e DOPO d58-app.py: python3 -I archivio/D58/lavoro/d58-versione.py <cartella>
import sys,datetime,zoneinfo,shutil,os,json,subprocess
R=sys.argv[1].rstrip('/')+'/'; oggi=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Rome')).strftime('%Y-%m-%d')
def cambia(f,*coppie):
    s=open(R+f,encoding='utf-8').read()
    for a,b in coppie:
        assert s.count(a)==1,(f,s.count(a),a[:60]); s=s.replace(a,b)
    return f,s
FINE='\n' if open(R+'data/news.json',encoding='utf-8').read().endswith('\n') else ''
NOVITA="""const NEWS=[
  {v:128,data:'"""+oggi+"""',titolo:'Chi non lavora più qui non entra più',
    chef:['Disattivi una persona? Si chiudono anche i suoi accessi con password e Google. Quando la riattivi, rientra da sola nel suo profilo.','Se il suo telefono era stato approvato a mano, l\\'app ti chiede se scollegarlo. Il tablet usato da più persone lascialo collegato.','Nella scheda di chi è già disattivato trovi il tasto «Scollega questo telefono».','Per eliminare un profilo ora serve la connessione: così si scollegano anche i suoi telefoni.'],
    dev:['D58: `phFermi` (app di un gestore, dopo il cambio e al massimo ogni ora) mette `membri.ok:false, fermo:true` sugli accessi `sv` e `gg` di chi è disattivato, li riapre alla riattivazione, li cancella per chi è eliminato (`jona_fermi` = eliminati ancora da chiudere). Il padrone si ricava da `staff.ggu` o entrando con l\\'accesso, mai da `membri.sid`. `phChiedi` / `phChiudi` per i telefoni anonimi. Corretto `ask`: con due domande di fila il tasto della seconda non rispondeva. Prova `tools/test-firebase-fermo.mjs`.']},"""
fatti=[cambia('index.html',('const APP_VER=127;','const APP_VER=128;'),('const NEWS=[',NOVITA))]
# E55: in NEWS al massimo 20 voci; la più vecchia (v108) passa in cima a data/news.json
s=fatti[0][1]; i=s.index('const NEWS=['); f=s.index('\n];',i); L=s[i:f].split('\n'); t=[k for k,l in enumerate(L) if l.startswith('  {v:')]
assert len(t)==21 and L[t[-1]].startswith('  {v:108,'),(len(t),L[t[-1]][:12])
js='\n'.join(L[t[-1]:]).strip().rstrip(','); voce=json.loads(subprocess.run(['node','-e','process.stdout.write(JSON.stringify(eval("("+require("fs").readFileSync(0,"utf8")+")")))'],input=js,capture_output=True,text=True,check=True).stdout)
testa='\n'.join(L[:t[-1]]).rstrip().rstrip(','); fatti[0]=('index.html',s[:i]+testa+s[f:])
vecchie=json.loads(open(R+'data/news.json',encoding='utf-8').read()); assert vecchie[0]['v']==107,vecchie[0]['v']
fatti.append(('data/news.json',json.dumps([voce]+vecchie,ensure_ascii=False,separators=(',',':'))+FINE))
fatti.append(cambia('sw.js',("const CACHE = 'jona-ordini-v132';","const CACHE = 'jona-ordini-v133';")))
fatti.append(cambia('tools/prova-ci.sh',(' test-firebase-buchi ',' test-firebase-buchi test-firebase-fermo ')))
f='.claude/rules/struttura.md'; L=open(R+f,encoding='utf-8').read().split('\n'); c=[i for i,l in enumerate(L) if l.startswith('- v127 ')]; assert len(c)==1
L.insert(c[0]+1,"- v128 chi non lavora più qui (D58): `phFermi` (gestori; dopo `stoggle`, `sdel`, `endSeason` e al massimo ogni ora da `render`) chiude sul database gli accessi `sv` e `gg` di chi è disattivato (`membri.ok:false, fermo:true`) e li riapre alla riattivazione; eliminato = `membri` cancellato (`jona_fermi` sul telefono = eliminati ancora da chiudere). Di chi è un accesso: `staff.ggu` o entrare con l'accesso (`phUid`), MAI `membri.sid` (E69). Telefoni anonimi (approvati a mano): `phSuoiTel` li trova, `phChiedi` chiede uno per uno, `phChiudi` = tasto nella scheda di chi è disattivato. `sdel` vuole la rete. `ask` ha un 6° parametro (testo del tasto «no»).")
fatti.append((f,'\n'.join(L)))
L=open(R+'tools/README.md',encoding='utf-8').read().split('\n'); c=[i for i,l in enumerate(L) if 'node tools/test-firebase-buchi.mjs' in l]; assert len(c)==1
L.insert(c[0]+1,"- `node tools/test-firebase-fermo.mjs [1|2]` (con l'emulatore, D58): chi è disattivato o eliminato non legge più i dati dal suo telefono, riattivato rientra da solo; accessi col nome sbagliato, tablet condiviso, telefoni approvati a mano, senza rete, fine stagione (1 = accessi personali, 2 = il resto)")
fatti.append(('tools/README.md','\n'.join(L)))
for f,s in fatti: open(R+f,'w',encoding='utf-8').write(s)
qui=os.path.dirname(os.path.abspath(__file__)); shutil.copyfile(qui+'/test-firebase-fermo.mjs',R+'tools/test-firebase-fermo.mjs')
print('ok versione 128 ·',oggi)
