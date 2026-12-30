"""Match the clipped and unclipped portal using a fully loaded campaign doorway."""
from browser import *
import base64,hashlib,json
from PIL import Image,ImageChops,ImageStat
from io import BytesIO
html=(base/'game.html').read_bytes()
report=dict(source=hashlib.sha256(html).hexdigest(),errors=[],views=[])
# Enable the room exit and expose the camera for exact poses. Leave both renderers intact.
hook=b' function preheat(){'
assert html.count(hook)==1
code=html.replace(hook,b"""
 window.portalQA=async ()=>{
   const scissor=portalScissor;
   w.state.open=true;
   preheat();
   if(!await cache.value)throw Error('missing preview');
   return true;
 };
 const naturalClip=portalScissor;
 window.moveQA=(x,z,yaw,pitch,clip)=>{
   portalScissor=clip?naturalClip:()=>[0,0,nextCanvas.width,nextCanvas.height];
   nextCanvas.portalRect=null;
   const before=$('world').dataset.frame;
   renderer.view({x,y:1,z,yaw,pitch,fov:68});
   return before;
 };
 window.portalState=()=>{
   const gl=$('world').getContext('webgl2'),pg=nextCanvas.getContext('webgl2');
   const shot=$('world').toDataURL('image/png').split(',')[1];
   return {size:[nextCanvas.width,nextCanvas.height,pg.drawingBufferWidth,pg.drawingBufferHeight],
      scissor:nextCanvas.portalRect,error:[gl.getError(),pg.getError()],shot};
 };
"""+hook)
copy=base/'qa'/'door-grid.html';copy.write_bytes(code)
with sync_playwright() as pp:
 b=launch(pp)
 g=get(b,copy,20,800,450,True)
 g.on('pageerror',lambda e:report['errors'].append(str(e)))
 g.on('console',lambda m:report['errors'].append(m.text) if m.type=='error' else None)
 g.wait_for_selector('#world[data-frame]')
 g.evaluate('portalQA()')
 for args in [[0,6.1,0,0],[.22,3.7,-.12,-.02],[.04,2.55,.01,-.06],[0,2.16,0,0]]:
  shots=[]
  for use in [False,True]:
   before=g.evaluate('a=>moveQA(...a)',args+[use])
   g.wait_for_function("f=>document.querySelector('#world').dataset.frame!==f",arg=before)
   d=g.evaluate('portalState()')
   im=Image.open(BytesIO(base64.b64decode(d.pop('shot')))).convert('RGB')
   assert d['size']==[960,540,960,540] and d['scissor'] and d['error']==[0,0],d
   shots.append(im)
  diff=ImageChops.difference(*shots)
  row=dict(d,pose=args,meanError=sum(ImageStat.Stat(diff).mean)/3,maxError=max(x[1] for x in diff.getextrema()))
  report['views'].append(row)
  print(row,flush=True)
  assert row['meanError']<.01
 b.close()
copy.unlink()
assert not report['errors'] and report['views'][0]['scissor'][2]<300
(base/'evidence/sharp-portal.json').write_text(json.dumps(report,indent=2)+'\n')
