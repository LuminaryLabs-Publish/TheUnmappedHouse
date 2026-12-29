"""Instrument the actual RAF submission rate during a turn. ANGLE software results are diagnostic only."""
from browser import *
import json,hashlib
result=dict(source=hashlib.sha256((base/'game.html').read_bytes()).hexdigest(),context='Sandbox ANGLE SwiftShader, '+('isolated check' if 'isolated' in sys.argv[-1] else 'concurrent production checks')+'. Not a device benchmark.',samples=[])
with sync_playwright() as pp:
 b=launch(pp)
 for d in (0,10):
  g=get(b,'game.html',d,800,450,True)
  g.wait_for_selector('#world[data-position]')
  g.keyboard.down('ArrowRight')
  v=g.evaluate("""async()=>{
    const gl=world.getContext('webgl2'), ext=gl.getExtension('WEBGL_debug_renderer_info');
    let times=[],before=world.dataset.frame,t0=performance.now(),previous=t0;
    while(times.length<8&&performance.now()-t0<48000){
     await new Promise(resolve=>requestAnimationFrame(resolve));
     if(world.dataset.frame!==before){let now=performance.now();times.push(Math.round(now-previous));previous=now;before=world.dataset.frame}
    }
    gl.finish();return {submitted:world.dataset.visible,culled:world.dataset.culled,room:house.dataset.room,gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),width:world.width,height:world.height,frames:times.length,intervalsMs:times,gl:gl.getError(),triangles:Number(world.dataset.triangles)}
   }""")
  g.keyboard.up('ArrowRight');assert v['frames']>0 and v['gl']==0
  print(v,flush=True);result['samples'].append(v);g.close()
 b.close()
(base/'evidence'/((sys.argv[1] if len(sys.argv)>1 else 'bedside-frameprobe')+'.json')).write_text(json.dumps(result,indent=1))
