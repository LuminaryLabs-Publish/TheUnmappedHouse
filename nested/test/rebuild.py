"""Rebuild from a disposable source-only copy and reopen the six static review files."""
import json,hashlib,shutil,tempfile,struct,subprocess,sys,math
from pathlib import Path
base=Path(__file__).resolve().parents[1]
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
prod=digest(base/'game.html')
report=dict(source=prod,inputs={},exports=[],independentBuilds=[],workflow='9461fdbeb8985b3a5d3b406e0c9238b8eeedf5f4')
for i in range(2):
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);(root/'test').mkdir()
  for f in [*base.glob('*.py'),*base.glob('*.js'),*base.glob('*.glsl'),base/'game.css',base/'engine.lock.json',base/'base.head',base/'atlas.html',*base.glob('factories/*.nexus')]:
   t=root/f.relative_to(base);t.parent.mkdir(exist_ok=True)
   shutil.copyfile(f,t);report['inputs'][str(f.relative_to(base))]=digest(t)
  subprocess.run([sys.executable,'-B','build.py'],cwd=root,check=True)
  subprocess.run(['node','--check','test/logic.mjs'],cwd=root,check=True)
  got=digest(root/'game.html');report['independentBuilds'].append(got);assert prod==got
if '--source' in sys.argv:
 print('source rebuilds',len(report['independentBuilds']),prod);sys.exit()
allSlots=[];parts=0;names=[]
for f in sorted((base/'models').glob('Bedside-*.glb')):
 data=f.read_bytes()
 hdr=struct.unpack_from('<4sIIII',data,0);assert hdr[:3]==(b'glTF',2,len(data)) and hdr[4]==0x4e4f534a
 doc=json.loads(data[20:20+hdr[3]])
 manifest=json.loads((base/'evidence'/('bedside-models-'+f.stem.split('-')[1]+'.json')).read_text())
 assert manifest['source']==prod and digest(f)==manifest['inspection']
 allSlots+=manifest['indices'];parts+=manifest['parts']
 for node in doc['nodes']:
  if 'matrix' in node:assert len(node['matrix'])==16 and all(map(math.isfinite,node['matrix']))
  if 'mesh' in node:assert 0<=node['mesh']<len(doc['meshes'])
 for ref in doc['scenes'][0]['nodes']:names.append(doc['nodes'][ref]['name'])
 for view in doc['bufferViews']:assert 0<=view.get('byteOffset',0)<doc['buffers'][0]['byteLength'] and view.get('byteOffset',0)+view['byteLength']<=doc['buffers'][0]['byteLength']
 report['exports'].append(dict(file=f.name,hash=digest(f),parts=manifest['parts'],groups=len(manifest['groups']),slots=manifest['indices']))
assert allSlots==list(range(20))
assert names==[x['name'] for x in json.loads((base/'factories/region.nexus').read_text())['places']]
report.update(parts=parts,assemblies=names)
(base/'evidence/bedside-rebuild.json').write_text(json.dumps(report,indent=1,ensure_ascii=False)+'\n')
print(len(names),'assemblies',parts,'parts',prod)
