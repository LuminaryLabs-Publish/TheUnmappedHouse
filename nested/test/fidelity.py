"""Record one verified visual pass. Requires the tour and both game route receipts."""
from pathlib import Path
import sys,json,hashlib
from PIL import Image,ImageStat
n=int(sys.argv[1]);label='visual-%02d'%n
goal,lesson,change,nextstep=sys.argv[2:6]
def hashfile(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()
sha=hashfile('game.html')
files=['evidence/'+f+'.json' for f in (label,label+'-route','bedside-'+label)]
t,r,b=[json.loads(Path(f).read_text()) for f in files]
assert all(d['source']==sha for d in [r,b,t])
assert r['rooms']==r['distinctKeys']==500 and r['complete']==r['exitPairs']==499 and len(r['sections'])==25
assert b['routes']>=32 and b['returns']==b['routes']*5 and not t['errors']
assert [v[0] for v in t['walk']['out']]==['Bedroom','Long Hall','Turn','Bedroom','Turn','Long Hall','Bedroom']
samples=[]
for key,pose,(err,w,h,count,provider) in t['samples']:
 assert not err and provider=='NexusGL'
 path=Path('qa')/label/(key+'.jpg')
 im=Image.open(path).convert('L');stats=ImageStat.Stat(im)
 assert stats.stddev[0]>10 and 12<stats.mean[0]<226
 samples.append([key,round(stats.mean[0],2),round(stats.stddev[0],2),hashfile(path)])
assert samples
assets={p:hashfile(p) for p in ['factories/fidelity.nexus','home.js','objects.js','country_art.js','finish.js','dormer.js','fidelity.py','light.py','rough.glsl','bounce.glsl','edges.glsl','window.glsl','illumination.glsl','windows.js']}
entry=dict(id=label,source=sha,model=change,pairedHomeTriangles=count,files=assets,views=samples)
def upsert(path,d):
 p=Path(path);all=p.read_text().splitlines() if p.is_file() else []
 previous=[json.loads(a) for a in all]
 if n>1:assert any(x.get('id')=='visual-%02d'%(n-1) for x in previous)
 if any(x.get('id')==d['id'] for x in previous):assert previous[-1]['id']==d['id'];all.pop()
 p.write_text('\n'.join(all+[json.dumps(d,ensure_ascii=False)])+'\n')
upsert('models/visual-ledger.jsonl',entry)
stage='initial' if n==1 else 'P'+str(n-1) if n<=6 else 'release check' if n==7 else 'A'+str(n-7)
event=dict(id=label,parent='Fidelity basis' if n==1 else 'visual-%02d'%(n-1),review=stage,source=sha,engine=r['engine'],focus=goal,decision=change,oneLine=lesson,proof=files+['models/visual-ledger.jsonl']+sys.argv[6:],coverage=[r['rooms'],r['complete'],b['routes'],b['returns'],len(samples)],next=nextstep)
for p in event['proof']:assert Path(p).is_file(),p
upsert('spine.jsonl',event)
print(label,stage,sha[:10],lesson)
