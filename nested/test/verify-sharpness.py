"""Reconcile the full-resolution comparison and the 500 room render records.
Run in nested/ after the probes. Supply the old checkout's nested/ for paired views.
"""
import hashlib,json,sys
from pathlib import Path
from statistics import median
from PIL import Image,ImageChops,ImageStat

def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def read(name):
    return json.loads(Path(name).read_text())
def receipt(name,expected):
    data=read('evidence/'+name+'.json')
    assert data["source"]==expected,name
    return data
old=Path(sys.argv[1])
original=sha(old/'game.html')
current=sha('game.html')
assert original!=current
def case(name):return receipt('sharp-'+name,current)
reference=receipt('visual-rooms',original)
oldTour=read(old/'evidence/sharp-old.json')
tour=case('views')
assert oldTour['source']==original and not oldTour['errors'] and not tour['errors']
assert oldTour['samples']==tour['samples'] and tour['walk']==oldTour['walk']
report=dict(source=current,baseline=original,views={},timing=[],limits=[
  'Software WebGL in sandbox Chromium. Physical desktop and mobile frame rates remain unmeasured.',
  'The room atlas uses a separate 224 by 126 QA camera. It checks renders and scene structure at one viewpoint per entry.',
  'Full resolution during motion draws four times as many pixels as the earlier software movement mode.'
])
for name,pose,frame in tour['samples']:
    assert frame[1:3]==[960,540] and frame[0]==0 and frame[-1]=='NexusGL'
    a=old/'qa/sharp-old'/(name+'.jpg')
    b=Path('qa/sharp-views')/(name+'.jpg')
    diff=ImageChops.difference(Image.open(a).convert('RGB'),Image.open(b).convert('RGB'))
    error=sum(ImageStat.Stat(diff).mean)/3
    report['views'][name]=dict(baseline=sha(a),candidate=sha(b),error=error)
    assert error==0,(name,error)
previous=[receipt('sharp-'+prefix+'before',original) for prefix in ('','repeat-')]
candidate=[case(prefix+'after') for prefix in ('','repeat-')]
for probe in previous+candidate:
    assert all(turn['drawSize']==['960x540'] and not turn['gl'] and len(turn['ms'])==14 for turn in probe['turns'])
    for k,shot in probe['shots'].items():
        assert shot['pngSha256']==previous[0]['shots'][k]['pngSha256']
for i in (0,1):
    def series(group):return [ms for run in group for ms in run['turns'][i]['ms'][2:]]
    a,b=series(previous),series(candidate)
    ma,mb=median(a),median(b)
    report['timing'].append(dict(roomIndex=previous[0]['turns'][i]['room'],resolution=[960,540],
        method="Two 14-frame trials per build. Exclude the first two frames of each and pool the remaining 24 synchronized intervals.",
        beforeMedianMs=ma,afterMedianMs=mb,medianReductionPercent=round(100*(1-mb/ma),2),
        beforeP95ms=sorted(a)[22],afterP95ms=sorted(b)[22]))
report['keyboard']=[]
for a,b in zip(receipt('fixed-before-isolated',original)['samples'],case('input-isolated')['samples']):
    assert (a['width'],a['height'])==(480,270) and (b['width'],b['height'])==(960,540)
    assert not a['gl'] and not b['gl']
    report['keyboard'].append(dict(roomIndex=a['room'],oldMotion='480x270',fixedMotion='960x540',
        oldMedianMs=median(a['intervalsMs'][1:]),fixedMedianMs=median(b['intervalsMs'][1:]),
        method="ArrowRight through eight submitted frames, first excluded. Different pixel counts."))
rows={}
for path in Path('qa/release10').glob('*.jsonl'):
    for r in map(json.loads,path.read_text().splitlines()):
        assert r['d'] not in rows and r['source']==current and not r['errors']
        assert sha('qa/release10/%03d.jpg'%r['d'])==r['pixels']
        rows[r['d']]=r
assert sorted(rows)==list(range(500))
assert len({r['id'] for r in rows.values()})==500
differences=[]
for row in reference['rooms']:
    r=rows[row['d']]
    assert all(row[k]==r[k] for k in ('id','triangles','models','tiles','draws'))
    if row['pixels']!=r['pixels']:differences.append(dict(index=r['d'],pixels=r['pixels']))
report['atlas']=dict(seed=reference['seed'],reference="evidence/visual-rooms.json",count=len(rows),
                     distinct=len({r['pixels'] for r in rows.values()}),unchanged=len(rows)-len(differences),
                     differences=differences,errors=0)
assert report['atlas']['distinct']==500
traces=case('motion')['traces']
assert all(len(t['sizes'])==1 and not t['resizes'] and not t['error'] for t in traces)
assert case('controls')['sameGL'] and not case('controls')['errors']
assert len(case('grid')['rows'])==9 and len(case('portal')['views'])==4
assert case('route')['complete']==499 and case('seeds')['count']==10000
assert case('checkpoints')['states']==3488 and case('atlas')['links']==499
assert case('uv')['count']==1008 and case('curve')['cases']==480
assert receipt('bedside-sharp-region',current)['returns']==5000
pilot=receipt('bedside-sharp-live',current)
assert pilot['finished'] and len(pilot['save']['done'])==20 and not pilot['errors']
report['checks']=dict(entries=500,connections=499,regionalStateJourneys=1000,assistedOpening=20,
    seeds=10000,oldCheckpoints=3488,keyboardReversal=True,reload=True,resizeAndRestore=traces,
    portals=case('portal')['views'])
print(report['timing'],report['keyboard'])
print("Atlas matches",report['atlas']['unchanged'],"of",len(rows),"differences",str(differences)[:170])
Path('evidence/sharp-summary.json').write_text(json.dumps(report,indent=2)+'\n')
