from browser import *
import hashlib,json
artifact=sys.argv[1] if len(sys.argv)>1 else "controls"
report={'source':hashlib.sha256((base/'game.html').read_bytes()).hexdigest(),'errors':[],'poses':[]}
with sync_playwright() as p:
 b=launch(p);page=get(b,'game.html',0,784,441,False)
 page.set_default_timeout(180000)
 page.on('pageerror',lambda e:report['errors'].append(str(e)))
 page.on('console',lambda m:report['errors'].append(m.text) if m.type=='error' else None)
 page.wait_for_selector('#world[data-position]')
 def pose():
  v=page.evaluate("""()=>{const c=document.querySelector('#world'),s=document.querySelector('#house');return {zone:s.dataset.zone,scale:+s.dataset.scale,xyz:c.dataset.position.split(',').map(Number),yaw:+c.dataset.yaw,step:+s.dataset.step,frame:c.dataset.frame,gl:c.getContext('webgl2').getError()}}""")
  print(v,flush=True);report['poses'].append(v);assert not v['gl'];return v
 pose()
 page.evaluate("""()=>{window.ctx0=document.querySelector('#world').getContext('webgl2');window.seq=[];new MutationObserver(()=>seq.push([+document.querySelector('#house').dataset.scale,Math.round(performance.now())])).observe(document.querySelector('#house'),{attributes:true,attributeFilter:['data-scale']})}""")
 page.keyboard.down('w')
 page.wait_for_function("Number(document.querySelector('#house').dataset.scale)<.68")
 page.keyboard.up('w');a=pose()
 page.keyboard.down('s');page.wait_for_function("Number(document.querySelector('#house').dataset.scale)>.999")
 page.keyboard.up('s');pose()
 report['reverse']=page.evaluate("seq")
 report['sameGL']=page.evaluate("document.querySelector('#world').getContext('webgl2')===ctx0")
 assert report['sameGL']
 page.keyboard.down('w');page.wait_for_function("document.querySelector('#house').dataset.zone==='Long Hall'")
 page.keyboard.up('w');page.wait_for_timeout(600);c=pose()
 assert c['scale']<.1
 page.reload();page.wait_for_selector('#world[data-position]');d=pose()
 assert d['zone']=='Long Hall' and d['scale']<.1 and max(abs(m-n) for m,n in zip(c['xyz'],d['xyz']))<.08
 page.keyboard.press('t');page.wait_for_function("Math.cos(+document.querySelector('#world').dataset.yaw)<-.7");e=pose();assert e['xyz']==d['xyz']
 assert not report['errors'];(base/'evidence'/(artifact+'.json')).write_text(json.dumps(report,indent=2))
 b.close()
