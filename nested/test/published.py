"""Verify a public Pages build against the exact offline candidate, without altering the site."""
from browser import *
from pathlib import Path
import hashlib,json
url='https://luminarylabs-publish.github.io/TheUnmappedHouse/'
expected=hashlib.sha256((base/'game.html').read_bytes()).hexdigest()
report=dict(source=expected,live=url,errors=[],responses=[],observations=[])
solve=(base/'test/run.py').read_text().split('script=r"""')[1].split('"""')[0]
with sync_playwright() as p:
 b=launch(p)
 options={}
 if os.getenv('HTTPS_PROXY'):
  options['proxy']={'server':os.getenv('HTTPS_PROXY')}
  options['ignore_https_errors']=True
 g=b.new_page(**options,viewport=dict(width=800,height=450),reduced_motion='reduce')
 g.set_default_timeout(145000)
 g.on('pageerror',lambda e:report['errors'].append(str(e)))
 g.on('response',lambda r:report['responses'].append([r.status,r.url]))
 real=g.goto(url+'?check='+expected[:16])
 report['status']=real.status;data=real.body();report['served']=hashlib.sha256(data).hexdigest()
 print('received',real.status,len(data),report['served'],flush=True)
 assert real.status==200 and report['served']==expected
 g.wait_for_selector('#world[data-frame]')
 for i in range(3):
  g.wait_for_selector('#house[data-depth="'+str(i)+'"]')
  s=g.evaluate("""()=>{const h=document.querySelector('#house'),w=document.querySelector('#world'),gl=w.getContext('webgl2');gl.finish();return [h.dataset.room,w.dataset.renderer,w.dataset.frame,gl.getError(),document.querySelector('#name').textContent]}""")
  assert s[1]=='NexusGL' and s[3]==0
  report['observations'].append(s);print(s,flush=True)
  if i<2:report[str(i)]=g.evaluate(solve,i)
 assert not report['errors']
 (base/'evidence/bedside-live.json').write_text(json.dumps(report,indent=2))
 b.close()
