# D58 (v128): chiude sul database gli accessi personali di chi è disattivato o eliminato. Uso: python3 -I d58-app.py <cartella dell'app>
import sys,os
p=os.path.join(sys.argv[1],'index.html'); s=open(p,encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
F='''/* v128 (D58) chi non lavora più qui: gli accessi personali (password `sv`, Google `gg`) di chi è disattivato si chiudono anche sul database
   (`membri.ok:false, fermo:true`) e tornano da soli alla riattivazione; di chi è eliminato si cancellano. Lo fa l'app di un gestore: subito dopo
   il cambio e al massimo ogni ora, così vale anche senza rete e per chi era già disattivato. Di chi è un accesso NON si legge da `membri.sid`:
   dalla v122 alla v125 poteva portare il nome di chi usava il tablet (E69). Vale `staff.ggu` per Google e l'accesso stesso per la password.
   I telefoni senza accesso personale (`sid` = chi li usa ora, può essere il tablet della cucina) non si toccano. */
const PF={t:0,run:false,poi:false,no:new Set()};
const phPw=u=>[...new Set([u.svh,u.svn&&u.svn.p,u.svo].filter(Boolean))].slice(0,3);
const phUid=(nome,pw)=>svFila(async()=>{const X=svAux();await X.auth.setPersistence('none');
  for(const v of pw){const c=await svIn(X.auth,svMail(nome),v);if(c){const id=c.user.uid;await X.auth.signOut().catch(()=>{});return id}}return''});
function phVia(u){ls('jona_fermi',[...(ls('jona_fermi')||[]).filter(x=>x.id!==u.id),{id:u.id,gg:u.ggu||'',n:u.svu||u.username||'',p:phPw(u)}])}
async function phFermi(subito){
  const me=realU();if(DEMO||!me||me.stato!=='attivo'||!isMgr(me)||!S.db||S.db.kind!=='firebase'||!allLoaded())return;
  if(PF.run){if(subito)PF.poi=true;return}
  const s=S.db.status();if(!s.ready||!s.net){if(subito)PF.t=0;return}if(!subito&&now()-PF.t<36e5)return;PF.run=true;PF.t=now();
  try{const fs=fbInit().fs,c=fs.collection('membri'),M=new Map(),vero=async id=>{const d=await fbTmo(fs.doc('staff/'+id).get({source:'server'}),12000);return d.exists?d.data():null};
    for(const q of await Promise.all(['sv','gg'].map(k=>fbTmo(c.where(k,'==',true).get({source:'server'}),15000))))q.docs.forEach(d=>M.set(d.id,d.data()));
    const tocca=id=>{const m=M.get(id);return!!m&&id!==s.uid&&!m.dev};
    for(const x of ls('jona_fermi')||[]){
      if(!await vero(x.id))for(const id of new Set([x.gg,x.n&&x.p.length?await phUid(x.n,x.p):'']))if(id&&tocca(id)){await fbTmo(fs.doc('membri/'+id).delete(),12000);M.delete(id)}
      ls('jona_fermi',(ls('jona_fermi')||[]).filter(y=>y.id!==x.id))}
    for(const u of Object.values(D().staff)){if(u.stato!=='disattivato'||u.id===me.id)continue;
      const L=[];if(u.ggu&&tocca(u.ggu)&&M.get(u.ggu).ok!==false)L.push(u.ggu);
      if(!PF.no.has(u.id)&&phPw(u).length&&![...M.values()].some(m=>m.sv&&m.sid===u.id&&m.fermo&&m.ok===false)){
        const id=await phUid(u.svu||u.username,phPw(u));if(id&&tocca(id))L.push(id);else PF.no.add(u.id)}
      if(!L.length)continue;const d=await vero(u.id);if(!d||d.stato!=='disattivato')continue;
      for(const id of L){await fbTmo(fs.doc('membri/'+id).update({ok:false,fermo:true,sid:u.id}),12000);M.set(id,Object.assign(M.get(id),{ok:false,fermo:true,sid:u.id}))}}
    for(const [id,m] of M){const u=m.ok===false&&m.fermo&&D().staff[m.sid];if(!u||u.stato==='disattivato')continue;
      const d=await vero(u.id);if(!d||d.stato==='disattivato')continue;PF.no.delete(u.id);await fbTmo(fs.doc('membri/'+id).update({ok:true,fermo:false}),12000)}
  }catch(e){console.warn('accessi fermi',e);PF.t=now()-36e5+3e5}finally{PF.run=false;if(PF.poi){PF.poi=false;phFermi(true)}}
}
'''
a="/* «sempre almeno 2»: rifiuta un cambio che porta sotto 2 le persone che possono ricollegare i telefoni (patch null = "; r(a,F+a)
r("obxTick();waitCheck();mpSave();svTick();svResta();const html=view();","obxTick();waitCheck();mpSave();svTick();svResta();phFermi();const html=view();")
r("{stato:u.stato==='disattivato'?'attivo':'disattivato'});closeSheet();toast(u.stato==='disattivato'?'Profilo riattivato':'Profilo disattivato')}","{stato:u.stato==='disattivato'?'attivo':'disattivato'});phFermi(true);closeSheet();toast(u.stato==='disattivato'?'Profilo riattivato':'Profilo disattivato')}")
r("await del('staff',d.u);toast('Profilo eliminato')}","phVia(u);await del('staff',d.u);phFermi(true);toast('Profilo eliminato')}")
r("upd('staff',u.id,{stato:'disattivato'})),4);toast('Staff disattivato per fine stagione')}","upd('staff',u.id,{stato:'disattivato'})),4);phFermi(true);toast('Staff disattivato per fine stagione')}")
# chi è chiuso e prova a rientrare legge il motivo vero, non «usa il QR code»
r("if(!d||d.ok===false||!d.k)return out('Il tuo accesso di riserva","if(d&&d.fermo&&d.ok===false)return out('Questo profilo è disattivato. Chiedi a Maurizio di riattivarlo.');\n    if(!d||d.ok===false||!d.k)return out('Il tuo accesso di riserva")
r("let d=m.exists?m.data():null,x=null;\n","let d=m.exists?m.data():null,x=null;\n    if(d&&d.fermo&&d.ok===false)return out('Questo profilo è disattivato. Chiedi a Maurizio di riattivarlo.');\n")
open(p,'w',encoding='utf-8').write(s); print('ok D58')
