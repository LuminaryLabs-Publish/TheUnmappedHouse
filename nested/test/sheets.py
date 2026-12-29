"""Collate 500 independently rendered production frames into numbered hundred-room sheets."""
from pathlib import Path
import hashlib,json,subprocess,sys,collections
seed='release10';folder=Path('qa')/seed
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
digest=sha('game.html')
byId={}
for f in sorted(folder.glob('*.jsonl')):
 for line in f.read_text().splitlines():
  row=json.loads(line);i=row['d']
  assert row['source']==digest and 0<=row['id']<500
  assert row['pixels']==sha(folder/('%03d.jpg'%i))
  assert not row['errors'],(i,row['errors'])
  assert 5<row['luma']<250 and row['contrast']>5
  assert row['models']['box']>0 and row['tiles'].get('oak',0)>0
  byId[i]=row
print('Coverage',len(byId),'distinct frames',len(set(r['pixels'] for r in byId.values())))
if len(byId)<500:sys.exit(2)
assert set(byId.keys())==set(range(500))
rows=[byId[k] for k in range(500)]
assert len(set(r["id"] for r in rows))==500
counts=collections.Counter()
for r in rows:counts.update(r['tiles'])
photos={}
for a in range(0,500,100):
 dest=Path('captures')/('visual-%03d-%03d.jpg'%(a+1,a+100))
 subprocess.run(['montage',*[folder/('%03d.jpg'%i) for i in range(a,a+100)],'-tile','10x10','-background','#111522','-geometry','224x126+1+1','-quality','88',dest],check=True)
 photos[str(dest)]=sha(dest)
result=dict(source=digest,seed=seed,method='One 224x126 full shading frame using the production NexusGL provider per 0-based atlas entry. The harness supplies the scene and local camera, disables motion, checks three phases for transform/reference integrity and checks clearance. It does not traverse every room with controls.',count=len(rows),distinctFrames=len(set(r['pixels'] for r in rows)),sheetOrder='Room 001 starts at top left. Read across, then down.',sheets=photos,geometryFamilies=dict(counts),errors=sum(len(x['errors']) for x in rows),luminance=[min(r['luma'] for r in rows),max(r['luma'] for r in rows)],minimumContrast=min(r['contrast'] for r in rows))
print(result['count'],result['distinctFrames'],result['luminance'],result['minimumContrast'],dict(counts))
for r in rows:r.pop('source')
Path('evidence/visual-rooms.json').write_text(json.dumps({**result,'rooms':rows},ensure_ascii=False)+'\n')
