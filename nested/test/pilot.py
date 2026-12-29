"""Run the shipped page with DOM controls, including travel, recipes and checkpoint reload."""
from browser import *
import json,hashlib
label=sys.argv[1];reverse='reverse' in sys.argv;w,h=(412,835) if 'small' in sys.argv else (736,414)
book=json.loads((base/'factories/region.nexus').read_text())['places']
trace=dict(source=hashlib.sha256((base/'game.html').read_bytes()).hexdigest(),order='ACBDE' if reverse else 'ABCDE',browser='Chromium / ANGLE SwiftShader',viewport=[w,h],rooms=[],errors=[],assisted=True)
with sync_playwright() as pp:
 b=launch(pp)
 if 'pages' in sys.argv:
  opts=dict(viewport=dict(width=w,height=h),reduced_motion='reduce')
  if os.getenv('HTTPS_PROXY'):opts.update(proxy={'server':os.getenv('HTTPS_PROXY')},ignore_https_errors=True)
  page=b.new_page(**opts)
  url='https://luminarylabs-publish.github.io/TheUnmappedHouse/?story='+trace['source'][:16]
  data=page.goto(url,timeout=90000)
  trace['served']=hashlib.sha256(data.body()).hexdigest();trace['url']=url
  assert data.status==200 and trace['source']==trace['served']
  page.wait_for_selector('#house[data-room]',timeout=90000)
 else:
  copy=base/'qa'/(label+'-copy.html');copy.write_bytes((base/'game.html').read_bytes())
  page=get(b,copy,None,w,h,True)
 page.on('pageerror',lambda e:trace['errors'].append(str(e)))
 page.on('console',lambda m:trace['errors'].append(m.text) if m.type=='error' else None)
 def run(js,*a):return page.evaluate(js,*a)
 def press(selector):
  run('''sel=>{const q=document.querySelector(sel);if(!q)throw Error('Missing '+sel+' '+document.querySelector('#line').textContent+' '+document.querySelector('#verbs').innerText);q.click()}''',selector)
 def field(name):press('[data-field="'+name+'"]')
 def action(name):
  press('#book');field('use-'+name)
 def state():return run("JSON.parse(localStorage.getItem('house.bedside.1'))")
 def check(d):
  page.wait_for_function("d=>+house.dataset.depth===d&&house.dataset.travel!=='true'&&!notes.open",arg=d,timeout=120000)
  r=run("()=>[+house.dataset.room,world.dataset.renderer,+world.dataset.triangles,world.getContext('webgl2').getError(),house.dataset.outings]")
  print(d,r,flush=True);assert r[0]==d and r[3]==0 and r[1]=='NexusGL'
  trace['rooms'].append(r)
 def go(d):
  press('#book');field('walk');check(d)
 try:
  check(0);press('#book');press('#assisted');press('#close')
  go(1)
  for op in ['probe','compare','choose']:
   press('[data-verb="'+op+'"]')
   page.wait_for_timeout(40)
  if not run("!!document.querySelector('[data-verb=finish]')"):press('[data-verb=compare]');page.wait_for_timeout(55);press('[data-verb=choose][data-index="1"]')
  press('[data-verb=finish]');go(2)
  for group in ([0,2,1,3,4] if reverse else range(5)):
   if group:
    action('out'+str(4*group));check(4*group)
   for d in range(max(4*group,2),4*group+4):
    if d in (4,5,8,16):action('friend')
    if d==4:field('leave' if reverse else 'call')
    action('side0');field('miss');field('match')
    action('side1');field('match')
    action('main')
    if d in (2,5,10,12):field('craft')
    key=book[d]['key']
    if key>=0:field('try'+str((key+1)%3))
    field('try'+str(key if key>=0 else int(reverse)))
    if d in [3,10,15]:
     page.reload();page.wait_for_selector('#house[data-room]');check(d)
    action('other')
    if d==4:field('solo' if reverse else 'perch')
    if d==10:field('sleeper' if reverse else 'tram')
    assert str(d) in state()['country']['done'],(d,state())
    go(d+1 if d%4!=3 else 0)
   if group==0:
    press('#book');field('place-cup-table');field('undo');field('drop-rain');field('recover-rain');press('#close')
  assert len(state()['country']['done'])==20
  action('out4');check(4);action('echo')
  press('#book');field('home');check(0)
  action('out20');check(20)
  trace['finished']=True;trace['save']=state()['country']
 finally:
  print('end',run('[house.dataset.depth,line.textContent,verbs.innerText]'),trace['errors'])
  (base/'evidence'/('bedside-'+label+'.json')).write_text(json.dumps(trace,indent=1));b.close()
if 'pages' not in sys.argv:copy.unlink()
assert not trace['errors']
