# D58 (v128): chiude sul database gli accessi personali di chi è disattivato o eliminato. Uso: python3 -I d58-app.py <cartella dell'app>
import sys,os
p=os.path.join(sys.argv[1],'index.html'); s=open(p,encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
F='''/* v128 (D58) chi non lavora più qui: gli accessi personali (password `sv`, Google `gg`) di chi è disattivato o eliminato si chiudono anche sul
   database (`membri.ok:false, fermo:true`); chi torna attivo rientra da solo. Lo fa l'app di un gestore: subito dopo il cambio e al massimo ogni ora,
   così vale anche senza rete e per chi era già disattivato. Il profilo si rilegge dal server prima di toccare un accesso: mai su dati a metà.
   I telefoni senza accesso personale (`sid` = chi li usa ora, può essere il tablet della cucina) non si toccano. */
const PF={t:0,run:false,poi:false};
async function phFermi(subito){
  const me=realU();if(DEMO||!me||me.stato!=='attivo'||!isMgr(me)||!S.db||S.db.kind!=='firebase'||!allLoaded())return;
  if(PF.run){if(subito)PF.poi=true;return}
  const s=S.db.status();if(!s.ready||!s.net||(!subito&&now()-PF.t<36e5))return;PF.run=true;PF.t=now();
  try{const fs=fbInit().fs,c=fs.collection('membri'),M=new Map();
    for(const q of await Promise.all(['sv','gg'].map(k=>fbTmo(c.where(k,'==',true).get({source:'server'}),15000))))q.docs.forEach(d=>M.set(d.id,d.data()));
    for(const [id,m] of M){if(id===s.uid||m.dev||!m.sid||m.sid===me.id)continue;
      const via=u=>!u||u.stato==='disattivato',v=via(D().staff[m.sid]);if(v?m.ok===false:!(m.ok===false&&m.fermo))continue;
      const d=await fbTmo(fs.doc('staff/'+m.sid).get({source:'server'}),12000);if(via(d.exists?d.data():null)!==v)continue;
      await fbTmo(fs.doc('membri/'+id).update(v?{ok:false,fermo:true}:{ok:true,fermo:false}),12000)}
  }catch(e){PF.t=now()-36e5+6e4}finally{PF.run=false;if(PF.poi){PF.poi=false;phFermi(true)}}
}
'''
a="/* «sempre almeno 2»: rifiuta un cambio che porta sotto 2 le persone che possono ricollegare i telefoni (patch null = "; r(a,F+a)
r("obxTick();waitCheck();mpSave();svTick();svResta();const html=view();","obxTick();waitCheck();mpSave();svTick();svResta();phFermi();const html=view();")
r("{stato:u.stato==='disattivato'?'attivo':'disattivato'});closeSheet();toast(u.stato==='disattivato'?'Profilo riattivato':'Profilo disattivato')}","{stato:u.stato==='disattivato'?'attivo':'disattivato'});phFermi(true);closeSheet();toast(u.stato==='disattivato'?'Profilo riattivato':'Profilo disattivato')}")
r("await del('staff',d.u);toast('Profilo eliminato')}","await del('staff',d.u);phFermi(true);toast('Profilo eliminato')}")
r("upd('staff',u.id,{stato:'disattivato'})),4);toast('Staff disattivato per fine stagione')}","upd('staff',u.id,{stato:'disattivato'})),4);phFermi(true);toast('Staff disattivato per fine stagione')}")
open(p,'w',encoding='utf-8').write(s); print('ok D58')
