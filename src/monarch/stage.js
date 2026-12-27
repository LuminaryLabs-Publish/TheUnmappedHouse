import * as T from '../vendor/webgl.js'
import {createSeededRandom,createFrameSession} from '../vendor/monarch.js'
import {finishes} from './textures.js'
import {furnish} from './props.js'

const pi=Math.PI, dark='#211925',oak='#91604a',cream='#e6c69f'
export function studio(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,alpha:false})
 renderer.setSize(1920,1080,false)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const camera=new T.PerspectiveCamera(35,16/9,.1,35)
 camera.position.set(0,2.5,7.72);camera.lookAt(0,1.8,-.8);camera.updateMatrixWorld()
 let scene,dispose=()=>{},count=0,ready=false
 const frames=createFrameSession({
   submit(packet){renderer.render(scene,camera);return packet.fence},
   present(){ready=true},recover(){renderer.resetState()}
 })
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();frames.lose()})
 canvas.addEventListener('webglcontextrestored',async()=>{await frames.recover();await present()})
 function project([x,y,z]){let p=new T.Vector3(x,y,z).project(camera);return [(p.x+1)*800,(1-p.y)*450]}
 async function present(){
  ready=false;const n=++count
  await frames.run({frameId:'stage'+n,sequence:n,passIds:['diorama']},[{passId:'diorama'}])
 }
 async function load(room){
  dispose()
  scene=new T.Scene();scene.background=new T.Color('#101529')
  const f=finishes(room),{brass:g,velvet:v,wall,dark:ink,wood,lit}=f
  const S=room.shell,s=S.side,w=S.wall,H=S.height,X=S.width/2,rand=createSeededRandom(room.detail),rnd=()=>rand.next()
  const groups=new Map(),lights=[],mats=new Map(),base=new Map()
  // Batch static detailed parts into one draw per finish. Primitive topology is shared until baked.
  function part(key,geo,x,y,z,a,b,c,col,tex,rx=0,ry=0,rz=0,basic=false){
   const name=(tex?.uuid||'solid')+(basic?'bright':'matte')
   if(!groups.has(name)){
    groups.set(name,[])
    const Mat=basic?T.MeshBasicMaterial:T.MeshLambertMaterial
    mats.set(name,new Mat({vertexColors:true,map:tex||null,side:T.DoubleSide}))
   }
   if(!base.has(key))base.set(key,geo().toNonIndexed())
   let mesh=base.get(key).clone()
   if(a*b*c<0)throw Error('negative scale')
   mesh.scale(a,b,c);if(rx)mesh.rotateX(rx);if(ry)mesh.rotateY(ry);if(rz)mesh.rotateZ(rz)
   mesh.translate(x*s,y,z)
   const clr=new T.Color(col),pos=mesh.attributes.position,arr=new Float32Array(pos.count*3)
   for(let i=0;i<pos.count;i++){
     let t=basic?1:(.69+.31*Math.min(1,Math.max(0,pos.getY(i))/.42))*(.91+.09*Math.min(1,Math.abs(pos.getZ(i)-w)))
     clr.toArray(arr,i*3);for(let j=0;j<3;j++)arr[i*3+j]*=t
   }
   mesh.setAttribute('color',new T.BufferAttribute(arr,3));groups.get(name).push(mesh)
  }
  function box(x,y,z,a,b,c,col,tex=null,rx=0,ry=0,rz=0,bright=false){part('b',()=>new T.BoxGeometry(),x,y,z,a,b,c,col,tex,rx,ry*s,rz*s,bright)}
  function board(x,y,z,a,b,c,col=oak){box(x,y,z,a,b,c,col,wood)}
  function ball(x,y,z,a,b,c,col,rz=0,bright=false){part('s',()=>new T.SphereGeometry(1,16,10),x,y,z,a,b,c,col,null,0,0,rz*s,bright)}
  function pole(x,y,z,a,b,h,col,rz=0,rx=0,bright=false,n=16){
   part('p'+a+'/'+b+'/'+n,()=>new T.CylinderGeometry(a,b,1,n),x,y,z,1,h,1,col,null,rx,0,rz*s,bright)
  }
  function ring(x,y,z,a,t,col,rx=0){part('r'+a+'/'+t,()=>new T.TorusGeometry(a,t,6,36),x,y,z,1,1,1,col,null,rx)}
  function halo(x,y,z,size,color){lights.push({at:project([x*s,y,z]),size,color})}
  function lamp(x,y,z,size=1){
   pole(x,y+.04,z,.13,.16,.08,g);pole(x,y+.3*size,z,.033,.06,.58*size,g)
   ball(x,y+.22,z,.12,.18,.12,v);pole(x,y+.6*size,z,.17*size,.32*size,.36*size,'#ffcc86',0,0,true)
   for(let j of [-1,1])ring(x,y+(.6+.18*j)*size,z,(j===-1?.32:.17)*size,.019,g,pi/2)
   ball(x,y+.81*size,z,.035,.05,.035,g);halo(x,y+.62*size,z,165,'#ffa34c')
  }
  function picture(x,y,z,a,b){
   board(x,y,z,a,b,.09,dark);box(x,y,z+.055,a*.94,b*.96,.05,g);box(x,y,z+.09,a*.88,b*.91,.045,dark)
   box(x,y,z+.121,a*.8,b*.85,.025,'#ffffff',f.picture)
  }
  // Panelling, cornice, side returns and plank floor.
  box(0,H/2,w-.067,S.width,H,.12,'#fff',f.wallpaper)
  box(0,H+.02,0,S.width,.15,8,ink,wood)
  for(let j of [-1,1]){
   box(j*X,H/2,0,.15,H,7,'#fff',f.wallpaper)
   for(let y of [.13,1.04,H-.26])board(j*(X-.07),y,0,.2,.13,7,dark)
  }
  for(let i=0;i<24;i++)board((i-11.5)*.46,-.074,.65,.455,.14,7.2,i%3===0?'#805945':'#96624b')
  board(0,.57,w+.035,S.width,1.14,.07,ink)
  for(let i=-8;i<=8;i++)board(i*.64,.59,w+.09,.055,1.04,.085,oak)
  for(let [y,h,d,col] of [[.1,.2,.18,dark],[1.14,.13,.18,oak],[1.23,.025,.155,g],[H-.31,.29,.4,dark],[H-.54,.07,.18,g],[H-.72,.05,.16,oak]])board(0,y,w+.08,S.width,h,d,col)
  for(let k=-S.bays;k<=S.bays;k++)board(k*X/S.bays,H-.13,0,.14,.37,7,dark)
  for(let i=0;i<=S.vault;i++)for(let j of [-1,1])box(j*(X-.34-i*.19),H-.6,w+.26,.13,1.72,.21,oak,wood,0,0,-j*.87)
  box(0,.012,.92,5.94,.02,2.85,'#fff',f.rug)
  for(let i=-35;i<=35;i++)box(i*.083,.02,2.38,.028,.014,.14,cream)
  // The window is a painted night vista, framed by pleated curtains.
  const x=-2.07+S.offset,y=2.54
  box(x,y,w+.11,2.16,3.05,.19,dark)
  box(x,y,w+.23,1.97,2.89,.06,'#f0faff',f.sky,0,0,0,true)
  for(let j=-1;j<=1;j++)board(x+j*.965,y,w+.283,.061,2.98,.068,ink)
  for(let j=-2;j<=2;j++)board(x,y+j*.70,w+.29,2,.056,.06,ink)
  board(x,1.04,w+.24,2.32,.125,.61)
  halo(x,2.72,w+.4,206,'#84c7ff')
  for(let j of [-1,1]){
   for(let k=0;k<6;k++){
    const offset=.93+.057*k
    const tone=[v,'#582a3a','#ae5b50','#422032'][k%4]
    box(x+j*offset,2.93,w+.37+k*.039,.16,2.72,.12,tone,null,0,0,j*.121)
    box(x+j*(offset+.044),.93,w+.39+k*.039,.145,1.42,.13,tone,null,0,0,-j*.087)
   }
   board(x+1.21*j,1.62,w+.55,.46,.1,.26,g)
   pole(x+1.21*j,1.39,w+.74,.025,.04,.43,g)
  }
  board(x,4.29,w+.41,2.96,.078,.095,g)
  // Full-height gilt glass and a gothic crest.
  const cx=S.offset
  board(cx,1.66,w+.21,1.55,3.3,.22,dark)
  box(cx,1.69,w+.34,1.4,3.13,.08,g)
  box(cx,1.69,w+.4,1.34,3.03,.06,ink)
  box(cx,1.69,w+.44,1.19,2.84,.045,'#172434')
  for(let j of [-1,1]){
   for(let k=0;k<3;k++)pole(cx+j*(.67+k*.064),1.77,w+.51,.033,.04,3.32,k%2?g:oak)
   ball(cx+j*.724,3.48,w+.52,.074,.146,.074,g)
  }
  for(let i=0;i<5;i++)box(cx,3.3+i*.058,w+.45,1.8-i*.29,.062,.21,i%2?g:oak)
  ball(cx,3.63,w+.46,.19,.25,.065,g);ring(cx,3.65,w+.56,.144,.029,ink)
  for(let i=0;i<7;i++)box(cx+(i-3)*.112,3.76,w+.55,.022,.54-Math.abs(i-3)*.088,.02,g,null,0,0,-.2*(i-3))
  board(cx,.1,w+.44,1.83,.2,.48)
  picture(2.99,3.04,w+.17,1.25,1.51)
  picture(4.25,2.71,w+.17,.76,1.02)
  // Hanging pendants mark depth in the fixed view.
  function pendant(px,py,pz){
    pole(px,(H+py)/2,pz,.015,.015,H-py,dark)
    pole(px,py,pz,.097,.33,.24,g);ring(px,py-.13,pz,.32,.022,dark,pi/2)
    ball(px,py-.18,pz,.105,.135,.105,'#ffdf91',0,true);halo(px,py-.18,pz,138,'#ffb66c')
  }
  pendant(1.33,3.26,.45)
  if(S.vault>0)pendant(-3.62,3.28,.76)
  furnish(room,{f,w,box,board,pole,ball,ring,lamp,picture,halo,rnd})
  scene.add(new T.HemisphereLight(0xc0d8ff,0xcd9fa2,.88))
  let moon=new T.DirectionalLight(0xb3dbff,1.34)
  moon.position.set(-4*s,6,1);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024)
  Object.assign(moon.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:21});moon.shadow.normalBias=.018;scene.add(moon)
  for(let [px,py,pz,color,intensity] of [[x,2.65,w+.96,0x82ceff,7],[1.35,2.9,.5,0xffb05c,6],[-1.94,1.84,1.05,0xffb667,4],[3.7,1.6,-.5,0xff9456,3.5]]){
    let l=new T.PointLight(color,intensity*room.light,6,1.7);l.position.set(px*s,py,pz);scene.add(l)
  }
  for(let [name,parts] of groups){
   let mesh=new T.Mesh(T.mergeGeometries(parts),mats.get(name))
   mesh.castShadow=!name.endsWith('bright');mesh.receiveShadow=true;scene.add(mesh)
   for(let p of parts)p.dispose()
  }
  for(let geo of base.values())geo.dispose()
  dispose=()=>{scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.shadow?.dispose()});Object.values(f).forEach(t=>t.dispose?.())}
  await present()
  return {anchors:room.items.map(i=>project(i.at)),lights,portal:project([cx*s,1.7,w+.5]),window:project([x*s,y,w+.33]),triangles:renderer.info.render.triangles,ready}
 }
 return {load,project}
}
