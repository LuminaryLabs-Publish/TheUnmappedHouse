"""Compare equivalent full-size views. Pass a label and the standalone HTML path."""
from browser import *
from statistics import median
import hashlib,json,base64
from PIL import Image,ImageChops,ImageStat
label,source=sys.argv[1:3]
html=pathlib.Path(source).read_bytes()
report={"source":hashlib.sha256(html).hexdigest(),"label":label,"shots":{},"turns":[]}
directory=base/'qa'/label
directory.mkdir(parents=True,exist_ok=True)
expose='let renderer=zt('
assert html.count(expose.encode())==1
path=directory/'probe.html'
path.write_bytes(html.replace(expose.encode(),b'let renderer=window.probeCamera=zt('))
def sample(page):
    c=page.evaluate("""async()=>{const world=document.querySelector('#world'),gl=world.getContext('webgl2');
    const cam=window.probeCamera, pose=cam.pose(), px=new Uint8Array(4);
    const finish=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    const samples=[],size=new Set();
    finish();
    for(const x of [0,1,2,3,4,5,6,7,8,9,10,11,12,13]){
      const previous=world.dataset.frame, start=performance.now();
      cam.view({...pose,yaw:pose.yaw+.043*x});
      while(world.dataset.frame===previous && performance.now()-start<12000)
        await new Promise(requestAnimationFrame);
      if(world.dataset.frame===previous) throw Error("No view update");
      finish();
      const ms=Math.round(performance.now()-start);
      size.add(world.width+'x'+world.height);
      samples.push(ms);
    }
    return {room:+document.querySelector('#house').dataset.room,drawSize:[...size],
      gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
      ms:samples,gl:gl.getError(),renderer:world.dataset.renderer}
    }""")
    assert c['drawSize']==['960x540'] and not c['gl'] and c['renderer']=='NexusGL',c
    c['warmMedianMs']=median(c['ms'][2:])
    print(c,flush=True)
    report["turns"].append(c)
def shot(page,key):
    image=page.evaluate("""()=>{let c=document.getElementById('world');return c.toDataURL().split(',')[1]}""")
    data=base64.b64decode(image)
    (directory/(key+".png")).write_bytes(data)
    stats=dict(pngSha256=hashlib.sha256(data).hexdigest())
    if len(sys.argv)>3:
        other=base/'qa'/sys.argv[3]/(key+'.png')
        a=Image.open(directory/(key+'.png')).convert('RGB')
        b=Image.open(other).convert('RGB')
        assert a.size==b.size==(960,540)
        d=ImageChops.difference(a,b)
        stats.update(meanAbsoluteError=round(sum(ImageStat.Stat(d).mean)/3,6),maxError=max(x[1] for x in d.getextrema()))
        print(key,stats['meanAbsoluteError'],stats['maxError'],flush=True)
    report['shots'][key]=stats
with sync_playwright() as p:
    b=launch(p)
    for depth in (0,10):
        page=get(b,str(path),depth,800,450,True)
        page.wait_for_selector('#world[data-position]')
        shot(page,str(depth)+'-start')
        sample(page)
        shot(page,str(depth)+'-turn')
        page.close()
    b.close()
path.unlink()
report.update(method="Chromium with reduced motion, seeded room entry. Same 14 successive views, each synchronized by a pixel read. Median of last 12, including browser scheduling. No rendering code replaced.")
(base/'evidence'/(label+'.json')).write_text(json.dumps(report,indent=2)+'\n')
