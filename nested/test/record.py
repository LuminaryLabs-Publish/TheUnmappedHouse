from pathlib import Path as P
import json,hashlib,sys
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
out=P("spine.jsonl")
rev=sha(P('game.html'))
data=[
 ("Shared shell","Duplicate layouts drift","Two fully furnished, walkable homes at the same anchors","shell,bed,entry,study,bath,desk,kitchen,sofa,dresser,hall"),
 ("Passage","Approach and return catch at the jamb","No snap or obstruction either way","bend,mouth,crown,sill,boards"),
 ("Furniture","Sparse rooms break the illusion","Fittings, tools and personal effects hold up close","bath,study,entry,desk,kitchen,sofa"),
 ("Materials and light","The same light flattens every surface","Distinct surfaces, warm pools, cool window edges","bed,window,quilt,lamp,book,glass"),
 ("Exploration","Leaving the bedroom strands assisted walkers","Both navigation modes work from any chamber","door,desk,dresser,handle"),
 ("P1 · Discovery","The secret is too obvious or hard to read","Play begins quietly, paired cues reward exploration","sill,drawer,shoes,cup"),
 ("P2 · Controls","Loss of bearing or saved progress","Reverse and reload preserve the physical journey","turn,coat,brass,steps"),
 ("P3 · Campaign","Later spaces lose material variety","All 25 collections show dimensional detail","keepsake,frame,table,shelf"),
 ("P4 · Resilience","Repeated detail exhausts memory or GPU","Bounded meshes and durable saves across journeys","trim,joinery,leaves,lights"),
 ("P5 · Delivery","The package loses live interactions","The same game opens offline and from main","door,case,runner,window")
]
def manifest():
 result={}
 for path in sorted([*P('factories').glob('*'),*P().glob('*.js'),*P().glob('*.glsl'),*P().glob('*.py'),P('game.css')]):
  result[str(path)]=sha(path)
 return result
if len(sys.argv)==1:
 out.write_text(json.dumps(dict(goal="Discover a full smaller house through the dresser. Ship reversible exploration with 500 campaign rooms.",base="9ad9d2dc07885a90067da509796063fad7141754ef135706426b9ffd94fbcef4",authority="main, LuminaryLabs-Publish/TheUnmappedHouse, no workflow edits",plan=data,track="Guide 200 / 203",acceptance="7+7 walkable spaces, one route, 10000 seeds, 5 full production reviews and 3 independent rechecks",dependencies="Hearth source, embedded Monarch 0.0.7, 9 recipes, NexusGL. 10 passes then A1–A3."))+'\n')
else:
 i=int(sys.argv[1]);log=[json.loads(t) for t in out.read_text().splitlines()];assert len(log)==i
 files=manifest();prev=log[-1].get("files",{});changed=[k for k in files if files[k]!=prev.get(k)]
 tag='p%02d'%i;path='evidence/'+tag+'.json';report=json.loads(P(path).read_text());assert report['source']==rev and report['rooms']==500 and report['complete']==499
 focus,forecast,target,_=data[i-1]
 models=sys.argv[2].split(','); assert models and any(t in changed for t in ['art.py','home.js','path.js','objects.js','windows.js','world.js'])
 entry=dict(passNumber=i,review='P'+str(i-5) if i>5 else None,focus=focus,forecast=forecast,goal=target,parent=log[-1].get('candidate',log[0]['base']),candidate=rev,oneLine=sys.argv[3],modelEdits=models,lesson=sys.argv[4],evidence=[path,*sys.argv[5:]],checked="500 rooms / 499 puzzle completions, failure, recovery and serialization",next=data[i][0] if i<10 else 'A1',changed=changed,files=files)
 for f in entry['evidence']:assert P(f).exists(),f
 with out.open('a') as f:f.write(json.dumps(entry,ensure_ascii=False)+'\n')
 print(tag,entry['oneLine'],rev[:12])

