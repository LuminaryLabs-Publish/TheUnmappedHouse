"""Export a static, rescaled inspection copy of the two editable Nexus homes."""
from browser import *
import struct,json,base64,hashlib,math
country='--bedside' in sys.argv
span=list(map(int,sys.argv[2:])) if country else [0,1]
if country and not span:span=list(range(20))
code=(base/'game.html').read_text().split('var Xa = location.hash')[0]
temp=base/'qa'/('catalog-'+str(span[0])+'.html')
temp.write_text(code+"const usingCountry="+json.dumps(country)+";"+"""
await Fa();Jr();ji();Zr();
window.collect=async d=>{
 let data=await Ga(d,'crossing/'+d,{intro:!d,depth:d,memories:{}}),obj={...data,live:Na(data)},cam=housePose(d?homePlan.entry:homePlan.spawn);
 if(usingCountry){
  obj.country=Bedside.restore(null,20);obj.country.pip='with';obj.country.time=(4-d%4)%4;
  obj.country.decor={cup:'table',bird:'shelf',boat:'alcove'};
  if(d>=2){obj.countrySite=true;obj.grid=Bedside.layout(d,'crossing')}
 }
 const {scene:s,display:g}=pa(obj,xt(cam).project,960);
 g.animate(0,s,cam,true);
 const records=[];
 for(let r of s.resources){
  if(r.kind==='texture'){
   const {width:w,height:h,rgba}=r.data,c=document.createElement('canvas'),a=document.createElement('canvas');
   c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.putImageData(new ImageData(new Uint8ClampedArray(rgba),w,h),0,0);
   let f=Math.min(1,384/Math.max(w,h));a.width=Math.ceil(w*f);a.height=Math.ceil(h*f);
   const b=a.getContext('2d');b.drawImage(c,0,0,a.width,a.height);
   records.push({id:r.id,kind:'texture',data:a.toDataURL('image/jpeg',.89).split(',')[1]})
  }else records.push(r)
 }
 return {name:data.title,records,draws:s.draws,models:g.models,moving:[...g.dynamic],nest:[nestX,nestY,nestZ,nestScale],doors:homePlan.doors,collision:homePlan.obstacles}
}
</script></body></html>""")
with sync_playwright() as pp:
 b=launch(pp);p=b.new_page();p.on('pageerror',lambda e:print(e));p.goto(temp.as_uri());p.wait_for_function('!!window.collect')
 rooms=[p.evaluate('d=>collect(d)',d) for d in span];b.close()
temp.unlink()
doc=dict(asset=dict(version='2.0',generator='The Unmapped House / NexusGL static model review'),scene=0,scenes=[dict(nodes=[])],nodes=[],buffers=[],bufferViews=[],accessors=[],meshes=[],textures=[],images=[],materials=[])
buf=bytearray()
def push(name,item):
 doc[name].append(item);return len(doc[name])-1
def payload(b):
 while len(buf)%4:buf.append(0)
 begin=len(buf);buf.extend(b);return push('bufferViews',dict(buffer=0,byteOffset=begin,byteLength=len(b)))
def acc(v,n,typ):
 kind='I' if typ==5125 else 'f';b=struct.pack('<'+str(len(v))+kind,*v)
 s=dict(bufferView=payload(b),componentType=typ,count=len(v)//n,type=['','SCALAR','VEC2','VEC3'][n])
 if n==3:s.update(min=[min(v[k::3]) for k in range(n)],max=[max(v[k::3]) for k in range(n)])
 return push('accessors',s)
groups=[];geo={};textures={};surfaces={};links={};numhidden=0
def node(**data):return push('nodes',dict(**data))
for d,room in zip(span,rooms):
 x,y,z,scale=room['nest']
 root=node(name=room['name'],children=[],translation=[x,y,z] if d==1 else [((d-2)%5)*17,0,20+((d-2)//5)*17] if d>1 else [0,0,0],scale=[scale]*3 if d==1 else [1]*3)
 doc['scenes'][0]['nodes'].append(root)
 table={r['id']:r['data'] for r in room['records']}
 for r in room['records']:
  if r['kind']!='texture':continue
  value=r['data']
  if value not in textures:textures[value]=push('textures',dict(source=push('images',dict(bufferView=payload(base64.b64decode(value)),mimeType="image/jpeg"))))
 for name,offset,count in room['models']:
  key=str(d+1)+'-'+name.replace(' ','-');slot=node(name=key,children=[]);doc['nodes'][root]['children'].append(slot)
  low=[math.inf]*3;high=[-math.inf]*3;styles=set();moving=0;total=0;faces=0
  for j in range(offset,offset+count):
   draw=room['draws'][j];gid=draw['geometryId'];mid=draw['materialId'];M=draw['transform'];m=table[mid];g=table[gid]
   if M[13]<-15:numhidden+=1;continue
   assert all(map(math.isfinite,M))
   short=(d,gid)
   if short not in geo:
    assert max(g['indices'])<len(g['positions'])//3
    geo[short]=dict(attributes=dict(POSITION=acc(g['positions'],3,5126),NORMAL=acc(g['normals'],3,5126),TEXCOORD_0=acc(g['uvs'],2,5126)),indices=acc(g['indices'],1,5125))
   tag=mid.split('@')[-1];styles.add(tag)
   mat=(d,mid)
   if mat not in surfaces:
    finish=dict(baseColorFactor=[min(1,max(0,k)) for k in m['tint'][:3]]+[1],metallicFactor=m.get('metallic',0),roughnessFactor=m.get('roughness',.7))
    if 'colorTexture' in m:finish.update(baseColorTexture=dict(index=textures[table[m['colorTexture']]]))
    surfaces[mat]=push('materials',dict(name=tag,pbrMetallicRoughness=finish,doubleSided=True))
   pair=(short,mat)
   if pair not in links:links[pair]=push('meshes',dict(name=gid,primitives=[dict(**geo[short],material=surfaces[mat])]))
   varied=j in room['moving'];moving+=int(varied);total+=1;faces+=len(g['indices'])//3
   item=node(name=key+'-'+str(j-offset+1),matrix=M,mesh=links[pair],extras=dict(source=gid,moving=varied))
   doc['nodes'][slot]['children'].append(item)
   for vi in range(0,len(g['positions']),3):
    a,b,c=g['positions'][vi:vi+3]
    for k in range(3):
     val=M[12+k]+a*M[k]+b*M[4+k]+c*M[8+k];high[k]=max(high[k],val);low[k]=min(low[k],val)
  if total:
   groups.append(dict(id=key,parent=room['name'],source=('country_art.js / ' if d>1 or name=='heirlooms' else 'home.js / ')+name,localMin=[round(v,5) for v in low],dimensions=[round(a-b,5) for a,b in zip(high,low)],materials=sorted(styles),solids=total,triangles=faces,movingParts=moving,glbGroup=slot))
  else:
   doc['nodes'][root]['children'].remove(slot);doc['nodes'][slot].pop('children')
while len(buf)%4:buf.append(0)
doc['buffers']=[dict(byteLength=len(buf))]
meta=json.dumps(doc,separators=(',',':'),allow_nan=False).encode()
while len(meta)%4:meta+=b' '
size=28+len(meta)+len(buf)
dest=base/'models';dest.mkdir(exist_ok=True);stem='Bedside-'+str(span[0]+1).zfill(3) if country else 'Nested-House';f=dest/(stem+'.glb')
f.write_bytes(struct.pack('<4sIIII',b'glTF',2,size,len(meta),0x4e4f534a)+meta+struct.pack('<II',len(buf),0x004e4942)+buf)
raw=f.read_bytes();assert len(raw)==size
review=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
for mesh in review['meshes']:
 for prim in mesh['primitives']:
  for k in [prim['indices'],*prim['attributes'].values()]:
   a=review['accessors'][k];v=review['bufferViews'][a['bufferView']]
   assert v['byteOffset']+v['byteLength']<=len(buf) and a['count']>0
assert all(min(g['dimensions'])>0 for g in groups)
catalog=dict(source=hashlib.sha256((base/'game.html').read_bytes()).hexdigest(),inspection=hashlib.sha256(raw).hexdigest(),units="metres before uniform parent scale",miniature=rooms[1]['nest'] if 1 in span and len(rooms)>1 else None,indices=span,collision=rooms[0]['collision'] if 0 in span else [],doorPivots=rooms[0]['doors'] if 0 in span else [],groups=groups,parts=sum(g['solids'] for g in groups),meshMaterialPairs=len(links),omittedHidden=numhidden,static=True)
(base/'evidence'/('bedside-models-'+str(span[0]+1).zfill(3)+'.json' if country else 'models.json')).write_text(json.dumps(catalog,indent=2))
print(len(groups),catalog['parts'],size)

