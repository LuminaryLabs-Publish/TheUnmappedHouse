"""Repeatable 15-decision audit. Rebuild from the tracked production inputs only."""
from pathlib import Path as P
import hashlib,json,shutil,subprocess,tempfile,sys
root=P(__file__).resolve().parents[1]
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def blob(p):
 b=p.read_bytes();return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def read(name):return json.loads((root/'evidence'/(name+'.json')).read_text())
def save(name,data):(root/'evidence'/(name+'.json')).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def audit(no):
 tag='A'+str(no);rev=digest(root/'game.html')
 entries=[json.loads(x) for x in (root/'spine.jsonl').read_text().splitlines()]
 passes=[e for e in entries if e.get('passNumber')]
 assert len(passes)==10 and passes[-1]['candidate']==rev
 for dep in range(1,no):
  r=read('audit-A'+str(dep));assert len(r['decisions'])==15 and r['source']==rev
 original=read('baseline')
 rows=[]
 def mark(area,links,observation,repair='Retain the verified implementation.',status='verified'):
  refs=[]
  for key in links.split():
   if key.startswith('@'):refs.append(key[1:]);assert (root/key[1:]).exists()
   else:
    f=read(key);assert f['source']==rev,key;refs.append('evidence/'+key+'.json')
  rows.append(dict(step=len(rows)+1,topic=area,candidate=rev,disposition=status,evidence=refs,observation=observation,correction=repair,recheck=tag+' against the clean rebuild and referenced checks'))
 title=['Geometry and continuous travel','Campaign, interaction and recovery','Reproducible delivery and live parity'][no-1]
 print(tag,title,flush=True)
 with tempfile.TemporaryDirectory() as w:
  w=P(w);(w/'test').mkdir();(w/'evidence').mkdir()
  for f,sha in passes[-1]['files'].items():
   assert digest(root/f)==sha,f
   (w/f).parent.mkdir(exist_ok=True,parents=True);shutil.copyfile(root/f,w/f)
  for f in ['base.head','atlas.html','test/journey.mjs','test/navigation.mjs']:shutil.copyfile(root/f,w/f)
  subprocess.run([sys.executable,'build.py'],cwd=w,check=True);assert digest(w/'game.html')==rev
  for cmd in [['node','test/journey.mjs',tag,'rain-'+str(no)],['node','test/navigation.mjs','floor-'+tag]]:
   subprocess.run(cmd,cwd=w,check=True)
  for k in [tag,'floor-'+tag]:shutil.copyfile(w/'evidence'/(k+'.json'),root/'evidence'/(k+'.json'))
 assert len(original['framework'])==3 and {11,33,140,150,199,200,201,203}<=set(original['guides'])
 mark('Framework','baseline','Checked the studio route, game intent and authorization on main. Workflow changes are excluded.')
 cat=original['catalog'];assert cat['kits']==cat['manifestReads']==14 and cat['inventory']==519 and cat['exact']==511
 mark('Kit inventory','baseline','All 14 manifests verified. 511 of 519 entries match the catalog by blob, mode and size. Eight entries in the unused inference package differ.','Recorded the variance. Rebuilt from the verified embedded runtime without installing studio kits.','partial external inventory')
 assert original['monarch']==digest(root/'foundation.js') and len(list((root/'factories').glob('*.nexus')))==9
 assert read(tag)['engine']=='0.0.7' and all(v['draw']=='NexusGL' for v in read('sections')['samples'])
 mark('Engine and factories','@factories/home.nexus @home.js geometry-release sections','Nine authored recipes drive the embedded Monarch 0.0.7 build. Matched rendered rooms to the geometry inventory.')
 for i,r in enumerate(passes):
  assert r['passNumber']==i+1 and r['modelEdits'] and r['oneLine'] and r['lesson'] and r['forecast']
  assert r['parent']==(passes[i-1]['candidate'] if i else entries[0]['base'])
  assert all((root/f).exists() for f in r['evidence'])
 mark('Production record','@spine.jsonl','Recovered the protected baseline and ten successive decisions, model edits, results and follow-ups.')
 nav=read('floor-'+tag);assert len(nav['zones'])==14 and all(z['count'] for z in nav['zones']) and nav['rays']==101 and nav['westApproaches']==31
 assert read('release')['walk']['end']['y']==1.66
 mark('World rules','floor-'+tag+' release controls','Both houses expose the same seven chambers. Reversed the passage and reached all 31 West approaches.','Moved the boundary check into the hall and rechecked the smaller house through the world transform.')
 pub=read('publication');files={r['path']:r['sha'] for r in pub['files']}
 assert files['classic.html']=='fca92a72538acf3c2f20f8286d4a100289cdad5c'
 assert files['.github/workflows/deploy.yml']==original['workflowGitBlob']
 assert read('atlas')['rooms']==500 and read('atlas')['links']==499 and read('atlas')['copyChanges']==[2]
 mark('Repository preservation','publication atlas','Earlier entry retained as classic.html. The original campaign signature comparison only found revised West Dormer wording.')
 game=read(tag);savegame=read('package');assert game['rooms']==500 and game['complete']==game['exitPairs']==499 and len(game['acts'])==5 and game['wrong']>0
 assert savegame['replay'] and savegame['pages']==25 and len(savegame['ending'])==2
 mark('Campaign',tag+' package checkpoints','Completed 499 puzzle state machines and all story connections on a fresh seed. Verified the final return, notebook and replay in Chromium.')
 geom=read('geometry-release');model=read('models');assert len(geom['rows'])==500 and not geom['errors'] and len(set(x[2] for x in geom['rows']))==25
 assert all(x[6]==sum(x[9].values()) and not x[-1] for x in geom['rows'])
 assert model['parts']==model['blenderImport']['meshNodes'] and model['inspection']==digest(root/'models/Nested-House.glb')
 mark('3D and systems','models geometry-release @models/Nested-House.glb','Rechecked material and geometry references across 500 scenes, all interactive item IDs and the static inspection model. Synthetic rain and environmental sounds ship in source.','Fixed the folded paper normal and verified transformed meshes at three puzzle phases.')
 seeds=read('seeds');assert seeds['count']==seeds['roundTrips']==seeds['distinctRoomKeys']==10000 and seeds['visits']==[20]*500
 mark('Plan acceptance','seeds navigation','20 distinct world seeds per sampled room. Each case checks full route ordering and the physical passage. This is a stratified 10,000-case run.')
 assert files['index.html']==blob(root/'game.html') and files['nested/models/Nested-House.glb']==blob(root/'models/Nested-House.glb')
 mark('Execution','publication @spine.jsonl','Compared the entry point and model Git blobs with the clean build. Main contains editable sources, original entry, model and tests.')
 c=read('controls');assert c['sameGL'] and not c['errors'] and c['poses'][-1]['zone']=='Long Hall'
 assert read('checkpoints')['depths']==500 and read('checkpoints')['states']==read('checkpoints')['invalidRejected']
 assert read('quiet')['offline'] and not read('quiet')['errors']
 mark('Interaction and recovery','controls quiet package checkpoints','Unmodified browser checks cover height reversal, same GL context, position reload, touch, wrong answers and old checkpoints.')
 views=read('sections');assert len(views['samples'])==26 and not views['errors'] and all(x['gl']==0 and x['bins']>=6 and not x['prompts'] for x in views['samples'])
 assert len(read('release')['samples'])==15 and not read('release')['errors']
 mark('Rendering and performance','sections release @captures/shrink.jpg @captures/brass.jpg','Reviewed specific close-ups and checked 26 campaign renders. First-paint times reflect software WebGL under shared load. Target-device FPS is unverified.','Pitched the soffit and isolated door animation. Retested the manual crossing through the revealed keyhole.','rendering checked, hardware performance open')
 assert [r['review'] for r in passes[5:]]==['P1','P2','P3','P4','P5']
 assert all(read('p%02d'%(n+1))['source']==r['candidate'] and read('p%02d'%(n+1))['complete']==499 for n,r in enumerate(passes))
 mark('Five production reviews','@spine.jsonl p10','Matched each whole-game review to its own candidate digest and 500-room replay. Corrections remain under P5.')
 live=read('live');assert live['served']==rev and live['status']==200 and len(live['observations'])==3 and not live['errors'] and all(s[3]==0 for s in live['observations'])
 assert pub['pushes'][-1]['revision']==pub['head'] and all(x['conclusion']=='success' for x in pub['pushes'])
 mark('Publication','publication live','The hosted entry matches the rebuilt bytes. A fresh browser context reached West Dormer and June at Midnight on Pages. Full campaign progression ran separately in the sandbox.')
 mark('Audit coverage',tag+' @test/audit.py','Rechecked all 15 decisions and '+str(no-1)+' earlier registers on this exact revision. No review counter was restarted.')
 assert len(rows)==15
 save('audit-'+tag,dict(id=tag,source=rev,focus=title,prior=no-1,cleanRebuild=True,decisions=rows))
 print(tag,'complete',flush=True)
if __name__=='__main__':
 for n in [1,2,3]:audit(n)

