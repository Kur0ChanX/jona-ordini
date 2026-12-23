import json,glob,collections,sys
G='/tmp/claude-0/s/308895995554/scratchpad/giro/'
tj=json.load(open(G+'tasti.json')); non=set(tj['nonProvati']); tutti=set(tj['keys']); visti=set(); sos=collections.OrderedDict(); n=0
for f in sorted(glob.glob(G+'*.json')):
    if f.endswith('tasti.json'): continue
    d=json.load(open(f)); print(f.split('/')[-1][:-5],d['mie'],d['fuori'],len(d['ris']),end=' · '); n+=len(d['ris'])
    for r in d['ris']:
        a=r['a'].split('|')[0]; visti.add(a); ev=[e for e in r.get('ev',[]) if not e.startswith('·')]; to=[t for t in r.get('toast',[]) if t.startswith('err')]
        if (r['esito']!='ok' and r.get('sel')!='true') or ev or to:
            sos.setdefault((a,r['esito'][:60],tuple(ev)[:1],tuple(to)[:1]),[]).append(f"{d['ROLE']}:{r['tab']}>{'>'.join(r['via'])}>{r['a']} «{r.get('t','')}»")
print('\ntocchi',n,'· azioni toccate',len(visti&tutti),'su',len(tutti),'· dei 116 mai provati toccati',len(non&visti),'· restano',len(non-visti))
for k,v in sos.items(): print('*',k[0],'|',k[1],'|',(k[2] or ('',))[0][:150],'|',(k[3] or ('',))[0][:110],'|',v[0][:140],'x',len(v))
if len(sys.argv)>1: print('RESTANO:',' '.join(sorted(non-visti)))
