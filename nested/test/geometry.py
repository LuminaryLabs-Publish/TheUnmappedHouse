from browser import *
import hashlib,json
# Invoke the exact scene builders in Chromium using real Canvas textures. Only replace boot.
source=base/'game.html'
seed=sys.argv[1] if len(sys.argv)>1 else 'inspection'
count=int(sys.argv[2]) if len(sys.argv)>2 else 500
source_hash=hashlib.sha256(source.read_bytes()).hexdigest()
program=source.read_text().split('var Xa = location.hash')[0]
harness=base/'qa'/('bedside-geometry-'+seed+'.html')
harness.write_text(program+"""
await Fa();Jr();Zr();
window.geometry=async({d,seed})=>{
 const id=atlas[d].id,data=await Ga(id,seed+'/'+d,{intro:d===0,depth:d,memories:{}});
 const obj={...data,live:{...Na(data)}},cam=d<2?housePose(d?homePlan.entry:homePlan.spawn):d<20?{x:0,y:1,z:6.17,yaw:0,pitch:-.058,fov:72}:obj.home||_E(obj);
 if(d<20){
   obj.country=Bedside.restore(null,20);
   if(d>=2){
     obj.countrySite=true;obj.grid=Bedside.layout(d,seed);
     obj.limit=(x,z)=>Bedside.walk(obj.grid,x,z,obj.country,d)
   }
 }
 const start=performance.now(),p=pa(obj,xt(cam).project,960),s=p.scene,g=p.display;
 const err=[],a=d<20?null:obj.landingDesk;
 if(!g.decor||g.decor.section!==Math.floor(d/20))err.push("section");
 if(!g.panes||g.panes.length!==7)err.push("glass");
 if(a){
   if(Ls(obj,a.x,a.z)||Math.abs(a.x)-a.w<.92)err.push("unprotected footprint");
   if(obj.items.some(o=>Math.abs(a.x-o.x)<a.w+o.width*.5&&Math.abs(a.z-o.z)<a.d+o.depth*.5))err.push("item overlap");
   const st=obj.station;
   if(st&&Math.abs(a.x-st.cx*obj.shell.side)<a.w+1.15&&Math.abs(a.z-st.cz)<a.d+.46)err.push("station overlap");
   if(Math.abs(a.x-cam.x)<a.w+.25&&Math.abs(a.z-cam.z)<a.d+.25)err.push("spawn overlap")
 }
 const ids=new Map(s.resources.map(r=>[r.id,r]));
 for(const r of s.resources)if(r.kind==='geometry'&&(!r.data.positions.every(Number.isFinite)||!r.data.normals.every(Number.isFinite))){err.push("geometry "+r.id);break}
 for(const phase of [0,2,4]){
   obj.live.phase=phase;obj.live.open=phase===4;
   g.animate?.(phase,s,cam,false);
   if(s.draws.some(t=>!t.transform.every(Number.isFinite)||!ids.has(t.geometryId)||!ids.has(t.materialId)))err.push("transform/reference")
 }
 if(d>0&&g.decor.instances<10)err.push("undressed");
 let blocked=0;
 if(d>=20)for(let i=0;i<49;i++)if(!Ls(obj,0,2.13+i*.09))blocked++;
 if(d>=2&&d<20){
   for(let i=0;i<49;i++)if(!Ls(obj,0,2.28+i*.086))blocked++;
   if(g.decor.type!==bedside.places[d].shape)err.push('wrong landmark');
 }
 if(a){
   const table=s.draws.some(t=>Math.abs(t.transform[12]-a.x)<.0001&&Math.abs(t.transform[14]-a.z)<.0001&&Math.abs(t.transform[13]-(g.decor.bay[2]-.033))<.0001);
   if(!table)err.push('mismatched collision body');
 }
 if(blocked)err.push("centre line "+blocked);
 if(d<2)window.parts={name:obj.title,assembly:obj.buildRecord};
 if(d>=20&&g.decor.type!==interiors.sections[Math.floor(d/20)][5])err.push('mismatched collection');
 const totals={};for(const draw of s.draws){
    const k=draw.geometryId.split('-')[0].replace(/cloth[0-9]+/,'surface');
    totals[k]=(totals[k]||0)+1
 }
 let result=[d,id,g.decor.edition,g.decor.type||'home',g.decor.bay||[],g.decor.instances,s.draws.length,s.triangles,Math.round(performance.now()-start),totals,obj.items.map(o=>o.kind),err];
 for(const pane of g.panes){pane.width=1;pane.height=1}
 return result
}
</script></body></html>""")
rows=[];parts=[]
with sync_playwright() as p:
 b=launch(p);g=b.new_page(viewport=dict(width=650,height=428))
 g.on('pageerror',lambda e:print(str(e)[:210]))
 g.goto(harness.as_uri())
 g.wait_for_function('!!window.geometry')
 for d in range(count):
   row=g.evaluate('options=>geometry(options)',dict(d=d,seed=seed));rows.append(row)
   if d<2:parts.append(g.evaluate("window.parts"))
   if row[-1] and sum(bool(q[-1]) for q in rows)<7:print(row)
   if d%50==0:print(d,row[2],row[3],row[-1])
   if d%36==35 and d<count-1:
     g.reload();g.wait_for_function('!!window.geometry')
 b.close()
errors=[row for row in rows if row[-1]]
out={'source':source_hash,'assemblies':parts,'seed':seed,'count':count,'errors':errors,'columns':['depth','roomId','edition','collection','table','detailInstances','draws','triangles','factoryMs','primitives','interactiveItems','findings'],'rows':rows}
(base/'evidence'/('bedside-geometry-'+seed+'.json')).write_text(json.dumps(out))
print(len(errors),'flagged',max(row[7] for row in rows),'max triangles per independent room')
assert not errors

