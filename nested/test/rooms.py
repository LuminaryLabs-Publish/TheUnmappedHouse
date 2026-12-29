"""Combine full production geometry checks and a real, low-resolution color readback per assembly."""
from browser import *
from PIL import Image,ImageStat,ImageDraw
import json,hashlib,io,base64
seed=sys.argv[1];start=int(sys.argv[2]);end=int(sys.argv[3])
assert 0<=start<end<=500
folder=base/'qa'/seed;folder.mkdir(exist_ok=True)
content=(base/'game.html').read_bytes()
checksum=hashlib.sha256(content).hexdigest()
harness=folder/(str(start)+'.html')
# Reuse the checks directly so that reachability, lights, materials and movement
# are evaluated on the very same objects sent to the graphics provider.
code=(base/'test/geometry.py').read_text().split('harness.write_text(program+"""')[1].split('</script>')[0]
code=code.replace("cam=obj.home||_E(obj)","cam=d<2?housePose(d?homePlan.entry:homePlan.spawn):d<20?{x:0,y:1,z:6.17,yaw:0,pitch:-.058,fov:72}:obj.home||_E(obj)")
code=code.replace("window.geometry=",(base/'test/atlas-preview.js').read_text()+"\nwindow.geometry=")
code=code.replace(" for(const pane of g.panes)", """
 const tiles={};
 for(const {id,kind,data} of s.resources)if(kind==="geometry"){
   if(data.uvs&&(!data.uvs.every(Number.isFinite)||data.uvs.length*3!==data.positions.length*2))err.push("UV "+id);
   const family=id.split("-")[1];
   if(!fidelity.tiles[family])continue;
   const dimensions=id.split("-").slice(2,5).map(x=>+x/1e5);
   const [w,h]=fidelity.tiles[family];
   if(!dimensions.every(n=>n>0))err.push("size "+id);
   tiles[family]=(tiles[family]||0)+1;
   if(data.positions.length===72)for(let j=0;j<24;j+=4)for(const k of [1,2]){
     const dist=Math.hypot(...dimensions.map((n,c)=>n*(data.positions[3*(j+k)+c]-data.positions[3*j+c])));
     const m=Math.hypot(w*(data.uvs[2*(j+k)]-data.uvs[2*j]),h*(data.uvs[2*(j+k)+1]-data.uvs[2*j+1]));
     if(Math.abs(m-dist)>.00005)err.push('density '+id);
   }
 }
 obj.live.phase=0;obj.live.open=false;
 const shot=await draftFrame(obj,p,cam);
 for(const pane of g.panes)""").replace("return result","return [result,tiles,shot]")
program=content.decode().split('var Xa = location.hash')[0]
# Match the production full shading path even at preview size.
assert 'R = i ? (w ? 960' in program and 'w = D.width <= 480 && !n.nest ? i : e;' in program
program=program.replace('R = i ? (w ? 960','R = e.preview?224:i ? (w ? 960').replace('w = D.width <= 480 && !n.nest ? i : e;','w = e;')
harness.write_text(program+code+'</script></body></html>')
records=[]
out=folder/(str(start)+'.jsonl')
with sync_playwright() as p, out.open('w') as f:
 b=launch(p);g=b.new_page(viewport=dict(width=720,height=405))
 g.set_default_timeout(90000)
 g.on('pageerror',lambda e:print(str(e)[:190]))
 g.on("console",lambda m:print(m.text[:200]) if m.type in ['warning','error'] else None)
 for d in range(start,end):
  if (d-start)%24==0:
   if d!=start:g.goto('about:blank')
   g.goto(harness.as_uri());g.wait_for_function('!!window.geometry')
  t=time.monotonic()
  item,tiles,shot=g.evaluate("options=>geometry(options)",dict(d=d,seed=seed))
  data=base64.b64decode(shot)
  (folder/('%03d.jpg'%d)).write_bytes(data)
  im=Image.open(io.BytesIO(data)).convert('L');stats=ImageStat.Stat(im)
  avg,std=round(stats.mean[0],2),round(stats.stddev[0],2)
  if std<5 or avg<6 or avg>249:item[-1].append('flat frame')
  entry=dict(source=checksum,d=d,id=item[1],title=item[2],models=item[9],draws=item[6],triangles=item[7],tiles=tiles,luma=avg,contrast=std,pixels=hashlib.sha256(data).hexdigest(),errors=item[-1])
  print(json.dumps(entry),file=f,flush=True);records.append(entry)
  if d%10==0 or item[-1]:print(d,avg,std,tiles,item[-1][:5],round(time.monotonic()-t,2),flush=True)
 b.close()
harness.unlink()
assert not any(r["errors"] for r in records)
