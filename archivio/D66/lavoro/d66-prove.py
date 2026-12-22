# D66: prove vecchie aggiornate al comportamento nuovo e voluto delle notifiche. Uso: python3 -I d66-prove.py <cartella>.
# Prima partivano col permesso già dato: ora in quel caso l'app le accende da sola, quindi la domanda va simulata davvero («da chiedere», poi «Consenti»).
import sys
R=sys.argv[1].rstrip('/')+'/tools/'
PER="if(window.Notification){Object.defineProperty(Notification,'permission',{configurable:true,get:()=>localStorage.getItem('__per')||'default'});Notification.requestPermission=async()=>{localStorage.setItem('__per','granted');return'granted'}}"
def f(nome,L):
    s=open(R+nome,encoding='utf-8').read()
    for a,b in L:
        assert s.count(a)==1,(nome,s.count(a),a[:70]); s=s.replace(a,b)
    open(R+nome,'w',encoding='utf-8').write(s)
inizio="localStorage.setItem('jona_fb_emu',JSON.stringify('127.0.0.1'));"
f('test-firebase-push.mjs',[(inizio+"if(cfg&&",PER+inizio+"if(cfg&&"),
 ("ls('jona_push_ask')>Date.now()+2.9*864e5),'Più tardi: avviso nascosto per 3 giorni')","Math.abs(ls('jona_push_ask')-Date.now()-864e5)<6e4),'Più tardi: avviso nascosto fino a domani')"),
 ("'avviso di nuovo visibile dopo i 3 giorni'","'avviso di nuovo visibile il giorno dopo'"),
 ("«Più tardi» lo nasconde per 3 giorni","«Più tardi» lo nasconde fino a domani")])
# test-coda: 1 rosso su 10 corse senza causa trovata (22/12): se ricapita, la riga DIAGNOSI dice cosa mancava
f('test-coda.mjs',[("ok(await fino(B,()=>{const it=CODA.list[0];return it&&it.st==='errore'&&!it.busy}),'B: Gemini","const _q=await fino(B,()=>{const it=CODA.list[0];return it&&it.st==='errore'&&!it.busy});if(!_q)console.log('DIAGNOSI '+await B.evaluate(()=>JSON.stringify({coda:CODA.list.map(x=>({st:x.st,busy:x.busy,err:x.err})),fogli:document.querySelectorAll('.sheet-wrap').length,testo:(document.querySelector('.sheet-wrap:last-child')||{}).innerText||'',ordine:!!D().ordini.test_o1,avvisi:document.querySelector('#toasts').innerText,srv:gemSrv.ok}).slice(0,900))+' letture '+JSON.stringify(letture).slice(0,300));\nok(_q,'B: Gemini")])
# test-coda: l'avviso ai gestori si scrive dopo la bolla, la prova lo leggeva senza aspettarlo (1 rosso su 7 corse, 22/12)
f('test-coda.mjs',[("const na=await A.evaluate(()=>Object.values(D().notifiche).filter(n=>n.tipo==='bolla')[0]);","await fino(A,()=>Object.values(D().notifiche).some(n=>n.tipo==='bolla'));const na=await A.evaluate(()=>Object.values(D().notifiche).filter(n=>n.tipo==='bolla')[0]);")])
s=open(R+'test-firebase-approva-arrivi.mjs',encoding='utf-8').read(); assert s.count(inizio)>=1; open(R+'test-firebase-approva-arrivi.mjs','w',encoding='utf-8').write(s.replace(inizio,PER+inizio)); print('ok prove')
