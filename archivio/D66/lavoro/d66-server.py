# D66 · dopo d66-testi.py: se il server delle notifiche non risponde, l'app non lo richiama a ogni cambio di dati ma al massimo una volta al minuto.
# Chi tocca un tasto (leggi foto, Gemini) lo chiede sempre subito. Uso: python3 -I archivio/D66/lavoro/d66-server.py <cartella>
import sys
R=sys.argv[1].rstrip('/')+'/'
def cambia(f,*coppie):
    s=open(R+f,encoding='utf-8').read()
    for a,b in coppie:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(R+f,'w',encoding='utf-8').write(s)
cambia('index.html',
 ("pushWatch();gemSrvOk();codaWatch()","pushWatch();gemSrvOk(true);codaWatch()"),
 ("const gemSrv={ok:null,p:null};","const gemSrv={ok:null,p:null,poi:0}; // poi: server che non risponde, da solo l'app riprova dopo un minuto"),
 ("function gemSrvOk(){if(gemSrv.ok!==null)return Promise.resolve(gemSrv.ok);if(!pushFb())return Promise.resolve(false);","function gemSrvOk(calma){if(gemSrv.ok!==null)return Promise.resolve(gemSrv.ok);if(!pushFb()||calma&&now()<gemSrv.poi)return Promise.resolve(false);"),
 ("if(gemSrv.ok)refreshSheet();return gemSrv.ok}).catch(()=>false)","if(gemSrv.ok)refreshSheet();return gemSrv.ok}).catch(()=>{gemSrv.poi=now()+60000;return false})"))
cambia('tools/test-gemini-server.mjs',("ok(errs.length===0,'no page errors '","""// v127: server che non risponde → da sola l'app riprova una volta al minuto, chi tocca un tasto subito
{const r=await pg.evaluate(async()=>{const f=window.fetch,d=S.db,g={...gemSrv};let n=0;window.fetch=u=>{if(String(u).endsWith('/salute')){n++;return Promise.reject(new TypeError('giu'))}return f(u)};
  S.db={kind:'firebase',status:()=>({ready:true})};Object.assign(gemSrv,{ok:null,p:null,poi:0});for(let i=0;i<10;i++)await gemSrvOk(true);const calmo=n;await gemSrvOk();const tasto=n;gemSrv.poi=0;await gemSrvOk(true);
  const dopo=n;window.fetch=f;S.db=d;Object.assign(gemSrv,g);return{calmo,tasto,dopo}});ok(r.calmo===1&&r.tasto===2&&r.dopo===3,'server giù: 10 cambi di dati = 1 domanda, un tocco chiede subito, dopo un minuto riprova '+JSON.stringify(r))}
ok(errs.length===0,'no page errors '"""))
print('ok server')
