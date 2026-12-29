"""Regenerate measurements on a clean candidate. Prior receipts are immutable."""
import json,hashlib,subprocess,sys
from pathlib import Path
n=int(sys.argv[1])
assert 1<=n<=10
def run(*args):
 r=subprocess.run(args,check=True,stdout=subprocess.PIPE,text=True)
 return r.stdout.strip()[-160:]
def digest(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def data(name):return json.loads(Path('evidence/bedside-'+name+'.json').read_text())
run(sys.executable,'build.py')
sha=digest('game.html')
run('node','--check','test/logic.mjs')
run('node','test/country.mjs','10000' if '--full' in sys.argv else '64','routes')
run('node','test/joinery.mjs')
run('node','test/memory.mjs')
run('node','test/curve.mjs')
run('node','test/navigation.mjs','bedside-navigation')
run('node','test/journey.mjs','bedside-legacy','bedside-'+str(n),'1')
run('node','test/atlas.mjs')
legacy=data('legacy');curve=data('curve');homes=data('navigation');join=data('joinery');routes=data('routes')
assert all(t['source']==sha for t in [legacy,curve,homes,routes])
assert sum(t['count'] for t in homes['zones'])>=600 and len(homes['zones'])==14 and curve['cases']==480
assert legacy['complete']==499 and routes['portals']==18*routes['routes']
parts={str(p):digest(p) for p in sorted([*Path('factories').glob('*.nexus'),Path('home.js'),Path('objects.js'),Path('country_art.js'),Path('country.js'),Path('dormer.js'),Path('path.js')])}
report=dict(candidate=sha,passNumber=n,atlas=digest('evidence/bedside-atlas.json'),rooms=legacy['rooms'],unlocked=legacy['complete'],wrongRecovered=legacy['wrong'],stateRoundTrips=legacy['restored'],seed=legacy['seed'],regional=routes,scaleSamples=curve['samples'],reversals=curve['cases'],restoredPoses=len(curve['checkpoints']),homes=len(homes['zones']),walkable=sum(t['count'] for t in homes['zones']),modelDigest=hashlib.sha256(json.dumps(parts,sort_keys=True).encode()).hexdigest(),components=parts,geometry=join)
assert digest('game.html')==sha
dest=Path('evidence/bedside-pass-%02d.json'%n);dest.write_text(json.dumps(report,indent=1)+'\n')
print(n,sha[:12],report['modelDigest'][:12],legacy['rooms'],routes['routes'],report['walkable'],report['reversals'])
