"""Measure the delivered canvas on idle, turns, layout changes and context restoration."""
import hashlib,json
from browser import *

file=base/'game.html'
report=dict(source=hashlib.sha256(file.read_bytes()).hexdigest(),traces=[],errors=[])
with sync_playwright() as pp:
 b=launch(pp)
 for depth,w,h in [(0,1280,720),(10,412,835)]:
  g=get(b,'game.html',depth,w,h,False)
  g.on('pageerror',lambda e: report['errors'].append(str(e)))
  g.on('console',lambda m: report['errors'].append(m.text) if m.type=='error' else None)
  g.wait_for_selector('#world[data-frame]')
  g.evaluate("""()=>{
    const c=document.querySelector('#world'),gl=c.getContext('webgl2');
    window.records=[];window.changes=[];
    function read(){records.push([+c.dataset.frame,c.width,c.height,
      gl.drawingBufferWidth,gl.drawingBufferHeight,+c.dataset.yaw,c.dataset.pbr,c.dataset.quality])}
    new MutationObserver(read).observe(c,{attributes:true,attributeFilter:['data-frame']});
    new MutationObserver(rows=>rows.forEach(row=>changes.push(row.attributeName)))
      .observe(c,{attributes:true,attributeFilter:['width','height']});
    read();
  }""")
  g.keyboard.down("ArrowRight")
  g.wait_for_function('records.length>=20')
  g.keyboard.up("ArrowRight")
  g.set_viewport_size(dict(width=850,height=520))
  g.wait_for_function('records.length>=23')
  g.keyboard.press('t')
  g.wait_for_function('records.length>=26')
  row=g.evaluate("""()=>{
    const c=document.querySelector('#world'),gl=c.getContext('webgl2');
    return {measurements:records.length,resizes:changes.slice(),sizes:[...new Set(records.map(r=>r.slice(1,5).join('/')))],
     yaws:new Set(records.map(r=>r[5])).size,profile:[...new Set(records.map(r=>r.slice(6).join('/')))],
     slots:+c.dataset.batches,meshUploads:+c.dataset.meshUploads,visible:+c.dataset.visible,
     culled:+c.dataset.culled,error:gl.getError(),renderer:c.dataset.renderer}
  }""")
  row.update(depth=depth,viewport=[w,h])
  assert row['sizes']==['960/540/960/540'] and row['resizes']==[] and len(row['profile'])==1,row
  assert row['yaws']>=16 and not row['error'] and row['renderer']=='NexusGL',row
  assert row['meshUploads']<=row['slots'] and row['slots']>0
  if depth==10:
   row['restored']=g.evaluate("""async()=>{
     const c=document.querySelector('#world'),gl=c.getContext('webgl2');
     const ext=gl.getExtension('WEBGL_lose_context');
     if(!ext)return 'unsupported';
     await new Promise((resolve,reject)=>{
       const timeout=setTimeout(()=>reject(Error('restore timeout')),45000);
       c.addEventListener('webglcontextlost',()=>setTimeout(()=>ext.restoreContext(),300),{once:true});
       c.addEventListener('repaint',()=>{clearTimeout(timeout);resolve()},{once:true});
       ext.loseContext();
     });
     gl.finish();
     return !gl.isContextLost()&&gl.getError()===0&&gl.drawingBufferWidth===960&&gl.drawingBufferHeight===540&&!changes.length
   }""")
   assert row['restored'] in [True,'unsupported']
  report['traces'].append(row)
  print(row,flush=True)
  g.close()
 b.close()
assert not report['errors'],report['errors']
(base/'evidence/sharp-motion.json').write_text(json.dumps(report,indent=2)+'\n')