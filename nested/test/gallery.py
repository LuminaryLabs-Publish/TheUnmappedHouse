from browser import *
import hashlib,json
name=sys.argv[1] if len(sys.argv)>1 else 'gallery'
depths=[int(x) for x in sys.argv[2:]] or [0,1]+[20*n+4 for n in range(1,25)]
result={'source':hashlib.sha256((base/'game.html').read_bytes()).hexdigest(),'samples':[],'errors':[]}
dst=base/'qa'/name;dst.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=launch(p)
 for d in depths:
  g=get(b,'game.html',d,992,558,motion=True)
  g.on('pageerror',lambda e:result['errors'].append(str(e)))
  g.wait_for_selector('#world[data-frame][data-decor]')
  now=g.evaluate("""()=>{const c=document.querySelector('#world'),stage=document.querySelector('#house'),gl=c.getContext('webgl2');
    gl.finish();const bytes=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    let count=0,y=0,bins=new Set();
    for(let i=0;i<bytes.length;i+=236){count++;y+=.2126*bytes[i]+.7152*bytes[i+1]+.0722*bytes[i+2];bins.add(bytes[i]>>3)}
    return {depth:+stage.dataset.depth,room:document.querySelector('#name').textContent,triangles:+c.dataset.triangles,layer:c.dataset.decor,draw:c.dataset.renderer,gl:gl.getError(),bins:bins.size,mean:Math.round(y/count),prompts:document.querySelectorAll('#pass,.pin:not(.clear)').length,firstPaintMs:Math.round(performance.now())}}""")
  result['samples'].append(now)
  print(d,now['room'],now['layer'],now['mean'],now['gl'])
  if now['gl'] or now['bins']<6 or now['mean']<8 or now['depth']!=d or now['prompts'] or now['draw']!='NexusGL':result['errors'].append(now)
  g.screenshot(path=str(dst/(str(d).zfill(3)+'.jpg')))
  g.close()
 b.close()
(base/'evidence'/(name+'.json')).write_text(json.dumps(result,indent=2))
assert not result['errors'],result['errors']
