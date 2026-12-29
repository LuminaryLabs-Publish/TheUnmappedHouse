from browser import *
import json,hashlib
label=sys.argv[1];source=(base/'game.html').read_text();code=source.replace('   return controller\n }','''   window.walkQA={snap(x,z,yaw,pitch,small,fov=76){
    let c={x,y:small?nest.height:roomFloor(x,z).y,z,yaw,pitch,fov};
    if(small)c=smallPose(c);
    occupyWest(insideDoor(c.x,c.z)&&dormerPose(c).x>=homePlan.envelope[0]);
    stage.dataset.zone=zoneAt(c);renderer.view(c);return [zoneAt(c),c]
   }, path(){
    let c={...parent.home,x:0,yaw:0,z:3.6,pitch:-.258},out=[],last;
    const march=(dx,dz,n)=>{for(let k=0;k<n;k++){controller.track(c,dx,dz);
      const zone=zoneAt(c);if(last!==zone)out.push([zone,+stage.dataset.depth]);last=zone}};
    march(0,-.048,720);march(.04,0,191);
    const outward=dormerPose(c);
    march(-.04,0,193);march(0,.048,730);
    return {out,outward,end:c}
   }};
   return controller
 }''')
assert 'window.walkQA' in code
path=base/'qa'/(label+'.html');path.write_text(code)
dst=base/'qa'/label;dst.mkdir(exist_ok=True)
data={'source':hashlib.sha256(source.encode()).hexdigest(),'samples':[],'errors':[]}
views={'sill':[0,2.12,0,-.06,False],'hall':[-7.02,25,0,-.09,True],'turn':[-7.02,4.5,1.09,-.145,True],'west':[-3.3,3.36,1.54,-.123,True],'back':[-7.02,29.88,3.14159,.185,True],'study':[8.34,3.81,-.44,-.195,False],'kitchen':[1.94,6.12,-2.59,-.32,False],'sitting':[5.36,6.31,1.98,-.234,True],'bath':[4.185,3.95,.34,-.26,True],'entry':[4.06,6.11,-2.91,-.246,False],'landing':[.08,4.965,1.57,-.1,True],'little':[1.94,6.12,-2.59,-.32,True],'bed':[1.015,3.945,.436,-.32,True],'shrink':[0,2.315,0,-.81,False],'out':[1.12,3.94,-.23,-.207,False]}
with sync_playwright() as p:
 b=launch(p);g=get(b,str(path),0,800,450,True)
 g.on('pageerror',lambda e:data['errors'].append(str(e)))
 g.on("console",lambda m:data["errors"].append(m.text) if m.type=="error" else None)
 g.wait_for_selector('#world[data-frame]')
 data['walk']=g.evaluate('walkQA.path()')
 print(data['walk'],flush=True)
 for v in sys.argv[2:] or views:
  serial=g.evaluate('document.querySelector("#world").dataset.frame')
  q=g.evaluate('a=>walkQA.snap(...a)',views[v])
  g.wait_for_function('a=>document.querySelector("#world").dataset.frame!==a',arg=serial)
  gl=g.evaluate('''()=>{const c=document.querySelector("#world"),gl=c.getContext('webgl2');gl.finish();return [gl.getError(),c.width,c.height,+c.dataset.triangles,c.dataset.renderer]}''')
  g.screenshot(path=str(dst/(v+'.jpg')),quality=90)
  print(v,q[0],gl,flush=True);data['samples'].append([v,q,gl])
  if gl[0] or gl[-1]!='NexusGL':data['errors'].append(v)
 b.close()
path.unlink();(base/'evidence'/(label+'.json')).write_text(json.dumps(data,indent=2))
assert not data['errors']
assert [v[0] for v in data['walk']['out']]==['Bedroom','Long Hall','Turn','Bedroom','Turn','Long Hall','Bedroom']

