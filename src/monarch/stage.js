import * as T from '../vendor/webgl.js'
import {createSeededRandom,createFrameSession} from '../vendor/monarch.js'
import {finishes} from './textures.js'
import {furnish} from './props.js'

const pi=Math.PI, dark='#211925',oak='#91604a',cream='#e6c69f'
export function studio(canvas,width=1920){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,alpha:false})
 renderer.setSize(width,width*9/16,false)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const {camera,project}=viewpoint()
 let scene,dispose=()=>{},count=0,ready=false
 const frames=createFrameSession({
   submit(packet){renderer.render(scene,camera);return packet.fence},
   present(){ready=true},recover(){renderer.resetState()}
 })
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();frames.lose()})
 canvas.addEventListener('webglcontextrestored',async()=>{await frames.recover();await present();canvas.dispatchEvent(new Event('repaint'))})
 async function present(){
  ready=false;const n=++count
  await frames.run({frameId:'stage'+n,sequence:n,passIds:['diorama']},[{passId:'diorama'}])
 }
 async function load(room){
  // Keep matching GPU programs resident until the replacement scene is drawn.
  const release=dispose,next=assemble(room,project,width)
  scene=next.scene;dispose=next.dispose
  try{await present()}finally{release()}
  return {...next.display,triangles:renderer.info.render.triangles,ready}
 }
 return {load,project}
}
export function viewpoint(){
 const camera=new T.PerspectiveCamera(35,16/9,.1,35)
 camera.position.set(0,2.5,7.72);camera.lookAt(0,1.8,-.8);camera.updateMatrixWorld()
 function project([x,y,z]){let p=new T.Vector3(x,y,z).project(camera);return [(p.x+1)*800,(1-p.y)*450]}
 return {camera,project}
}
export function assemble(room,project,width=1920,f=finishes(room)){
  const scene=new T.Scene();scene.background=new T.Color('#101529')
  const {brass:g,velvet:v,wall,dark:ink,wood,lit}=f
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
   if(!(a*b*c>0))throw Error('negative scale')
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
  // Five wall constructions and four portal profiles share the same clear passage.
  const wing=[0,1,2,3,4,4,0,1,1,3,0,4,2,0,3,4,1,2,4,0,2,3,1,3,2][room.family]
  const top=3.92-.09*S.vault
  if(wing===0){
   picture(2.99,3.04,w+.17,1.25,1.51)
   picture(4.25,2.71,w+.17,.76,1.02)
  }else if(wing===1){
   // Wainscot tiling, notice board and hand-pinned scraps.
   for(let j=0;j<6;j++)for(let i=0;i<9;i++)box(1.19+i*.444,1.46+.416*j,w+.04,.432,.401,.055,j%2?wall:ink)
   board(3.31,top-.78,w+.13,2.52,1.49,.09,oak)
   box(3.31,top-.78,w+.19,2.39,1.36,.055,ink)
   for(let j=0;j<7;j++){
    let dx=2.45+j%4*.547,dy=top-.47-Math.floor(j/4)*.626
    box(dx,dy,w+.24,.39,.5,.014,j%2?cream:'#dca376',null,0,0,rnd()*.2-.1)
    for(let q=0;q<4;q++)box(dx,dy+.05-q*.059,w+.254,.28-rnd()*.093,.019,.009,oak)
    ball(dx,dy+.19,w+.259,.024,.024,.026,v)
   }
  }else if(wing===2){
   for(let i=0;i<4;i++){
    let h=1.57+i*.694
    board(3.05,h,w+.24,3.81,.11,.45)
    for(let j=0;j<24;j++){
     let b=1.33+j*.148,a=.28+.26*rnd()
     board(b,h+.057+a/2,w+.19,.136,a,.285,[v,ink,g,wall,oak][Math.floor(rnd()*5)])
     box(b,h+.14,w+.344,.13,.019,.019,g)
    }
   }
   for(let a of [1.14,3.05,4.96])board(a,2.53,w+.26,.11,2.89,.52)
  }else if(wing===3){
   // Exposed service pipes, shutoff wheels and brass clamps.
   for(let i=0;i<5;i++){
    let u=2.16+i*.56
    pole(u,H/2,w+.19,.104,.104,H,i%2?g:ink)
    for(let j of [.9,2.51,3.84])pole(u,j,w+.19,.14,.14,.13,oak)
    if(i%2){ring(u,2.93,w+.408,.31,.036,g);for(let j=0;j<3;j++)box(u,2.93,w+.411,.037,.61,.049,g,null,0,0,j*pi/3)}
   }
   for(let i=0;i<3;i++)pole(3.11,1.75+i*.194,w+.375,.072,.072,4.02,g,pi/2)
  }else{
   for(let i=0;i<3;i++){
    const u=1.93+i*1.22
    box(u,2.36,w+.08,1.18,3.45,.09,'#bedbed',f.sky,0,0,0,true)
    for(let j of [-1,0,1])board(u+j*.54,2.37,w+.21,.073,3.48,.11,ink)
    for(let j=0;j<5;j++)board(u,1.17+j*.61,w+.21,1.2,.053,.14,ink)
    ring(u,3.51,w+.3,.44,.045,g)
   }
   board(3.14,1.09,w+.23,3.86,.23,.5)
  }
  if(S.arch===1){
    for(let i=-8;i<=8;i++)box(cx+.93*Math.sin(i*pi/16),3.22+.93*Math.cos(i*pi/16),w+.57,.18,.16,.18,i%2?g:oak,wood,0,0,-i*pi/16)
  }else if(S.arch===2){
    for(let j of [-1,1])for(let i=0;i<3;i++)box(cx+j*.49,3.71+i*.1,w+.56,.11,1.41,.14,i%2?g:oak,wood,0,0,j*pi/4)
  }else if(S.arch===3){
    for(let j of [-1,1]){
     pole(cx+j*.89,1.87,w+.62,.085,.12,3.74,ink)
     for(let i of [.29,2.99,3.67])pole(cx+j*.89,i,w+.62,.134,.134,.087,g)
    }
    for(let i=0;i<3;i++)board(cx,3.76+i*.1,w+.55,2.31-.22*i,.104,.3,i%2?g:ink)
  }
  // Hanging pendants mark depth in the fixed view.
  function pendant(px,py,pz){
    pole(px,(H+py)/2,pz,.015,.015,H-py,dark)
    pole(px,py,pz,.097,.33,.24,g);ring(px,py-.13,pz,.32,.022,dark,pi/2)
    ball(px,py-.18,pz,.105,.135,.105,'#ffdf91',0,true);halo(px,py-.18,pz,138,'#ffb66c')
  }
  pendant(1.33,3.26,.45)
  if(S.vault>0)pendant(-3.62,3.28,.76)
  if(S.vault===2)for(let j of [-1,1])box(2.76+j*.97,3.82,w+.69,.13,3.04,.22,oak,wood,0,0,j*.89)
  if(S.vault===3)for(let i=0;i<12;i++)board(3.08,2+i*.184,w+.61,3.91,.065,.14,ink)
  furnish(room,{f,w,box,board,pole,ball,ring,lamp,picture,halo,rnd})
  scene.add(new T.HemisphereLight(0xc0d8ff,0xcd9fa2,.88))
  let moon=new T.DirectionalLight(0xb3dbff,1.34)
  moon.position.set(-4*s,6,1);moon.castShadow=true;moon.shadow.mapSize.setScalar(width>=1280?1024:512)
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
  const dispose=()=>{scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.shadow?.dispose()});Object.values(f).forEach(t=>t.dispose?.())}
  return {scene,dispose,display:{anchors:room.items.map(i=>project(i.at)),lights,portal:project([cx*s,1.7,w+.5]),window:project([x*s,y,w+.33])}}
}
