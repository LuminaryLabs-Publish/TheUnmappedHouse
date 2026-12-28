// Local-space indexed meshes. One resource per shape, one transform per placed part.
const {sin,cos,PI}=Math,tau=2*PI
const unit=v=>v.map(x=>x/Math.hypot(...v))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0)
function lens(eye,target,scale,ortho=false){
 const f=unit(eye.map((v,i)=>target[i]-v)),r=unit(cross(f,[0,1,0])),u=cross(r,f)
 const row=(axis,k)=>[...axis.map(v=>v*k),-dot(axis,eye)*k]
 const rows=[row(r,scale*(ortho?1:9/16)),row(u,scale),row(f,ortho?1/32:60/59.9),ortho?[0,0,0,1]:row(f,1)]
 if(!ortho)rows[2][3]-=6/59.9
 return Array.from({length:16},(_,i)=>rows[i%4][i>>2])
}
export function camera(eye=[0,2.5,7.72],target=[0,1.8,-.8],fov=35){
 const projection=lens(eye,target,1/Math.tan(PI*fov/360))
 function project([x,y,z]){
  const at=i=>projection[i]*x+projection[i+4]*y+projection[i+8]*z+projection[i+12]
  return at(3)<.08?[-8000,-8000]:[800*(1+at(0)/at(3)),450*(1-at(1)/at(3))]
 }
 return {camera:eye,projection,project}
}
export function sunlight(side,width){
 const lightDirection=unit([-4*side,6,2])
 return {lightDirection,shadowProjection:lens(lightDirection.map(v=>v*13),[0,0,0],1/6.5,true),
  shadowResolution:width>=1280?1024:512,shadowBias:.0006,shadowFilterRadius:0,closedBackFaces:false,exposure:1.42}
}
function matrix(x,y,z,a,b,c,rx,ry,rz){
 const i=cos(rx),j=sin(rx),k=cos(ry),l=sin(ry),m=cos(rz),n=sin(rz)
 if(!(a*b*c>0))throw Error('Invalid scale')
 return [a*k*m,a*k*n,-a*l,0,b*(j*l*m-i*n),b*(j*l*n+i*m),b*j*k,0,
  c*(i*l*m+j*n),c*(i*l*n-j*m),c*i*k,0,x,y,z,1]
}
function geometry(type,a,b,n,repeat){
 const positions=[],normals=[],uvs=[],indices=[]
 const vertex=(p,normal,u,v)=>{positions.push(...p);normals.push(...normal);uvs.push(u,v)}
 function grid(cols,rows,point){
  const offset=positions.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows
   const [p,d]=point(u,v)
   vertex(p,d,u*repeat[0],(1-v)*repeat[1])
   if(i&&j){
    let t=offset+j*(cols+1)+i,q=t-cols-2
    if(type!=='sphere'||j>1)indices.push(q,q+1,t)
    if(type!=='sphere'||j<rows)indices.push(t,t-1,q)
   }
  }
 }
 if(type==='box'){
  for(const d of [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]]){
   const right=d[1]?[1,0,0]:cross([0,1,0],d),up=cross(d,right)
   grid(1,1,(u,v)=>[d.map((x,i)=>x*.5+right[i]*(u-.5)+up[i]*(v-.5)),d])
  }
 }else if(type==='sphere'){
  grid(16,10,(u,v)=>{
   const h=PI*(v-.5),p=[sin(tau*u)*cos(h),sin(h),cos(tau*u)*cos(h)]
   return [p,p]
  })
 }else if(type==='ring'){
  grid(36,6,(u,v)=>{
   const x=cos(tau*u),y=sin(tau*u),r=a+b*cos(tau*v)
   return [[x*r,y*r,b*sin(tau*v)],[x*cos(tau*v),y*cos(tau*v),sin(tau*v)]]
  })
 }else{
  grid(n,1,(u,v)=>{
   const x=sin(tau*u),z=cos(tau*u),r=b+v*(a-b)
   return [[r*x,v-.5,r*z],unit([x,b-a,z])]
  })
  for(let sign of [1,-1]){
   const r=sign===1?a:b,d=[0,sign,0],k=positions.length/3
   if(!r)continue
   vertex([0,.5*sign,0],d,.5,.5)
   for(let j=0;j<=n;j++){
    const t=tau*j*sign/n,x=sin(t),z=cos(t)
    vertex([x*r,.5*sign,z*r],d,.5+.5*x,.5+.5*z)
    if(j)indices.push(k,k+j,k+j+1)
   }
  }
 }
 return {positions,normals,uvs,indices,castsShadow:true,twoSidedShadow:true}
}
function linear(color){
 const hex=typeof color==='number'?color.toString(16).padStart(6,'0'):color.slice(1)
 const full=hex.length===3?[...hex].map(x=>x+x).join(''):hex
 return [0,2,4].map(i=>{const v=parseInt(full.slice(i,i+2),16)/255;return v<.04045?v/12.92:((v+.055)/1.055)**2.4})
}
export function builder(side=1,shade=()=>[1,1,1]){
 const table=new Map(),textures=new Map(),materials=new Map(),draws=[]
 let triangles=0
 function part(type,params,x,y,z,a,b,c,col,tex,rx,ry,rz,bright){
  const repeat=tex?.repeat||[1,1],geometryId=[type,...params,...repeat,Number(bright)].join('-')
  if(!table.has(geometryId)){
   const data=geometry(type,...params,repeat)
   data.castsShadow=!bright
   table.set(geometryId,{id:geometryId,kind:'geometry',data})
  }
  if(tex&&!textures.has(tex)){
   const id='tex'+textures.size,{width,height,rgba}=tex
   textures.set(tex,id)
   table.set(id,{id,kind:'texture',data:{width,height,rgba,filter:'bilinear'}})
  }
  const glow=bright?[1.6,1.42,1.3]:shade(x,y,z),tint=linear(col).map((v,i)=>v*Math.round(glow[i]*24)/24)
  const material={tint,shading:bright?'unlit':'reference'}
  if(tex)material.colorTexture=textures.get(tex)
  const key=JSON.stringify(material)
  if(!materials.has(key)){
   const id='finish'+materials.size
   materials.set(key,id);table.set(id,{id,kind:'material',data:material})
  }
  draws.push({geometryId,materialId:materials.get(key),transform:matrix(x*side,y,z,a,b,c,rx,ry*side,rz*side)})
  triangles+=table.get(geometryId).data.indices.length/3
 }
 const plain=[0,0,0]
 return {
  box(x,y,z,a,b,c,col,tex=null,rx=0,ry=0,rz=0,bright=false){part('box',plain,x,y,z,a,b,c,col,tex,rx,ry,rz,bright)},
  ball(x,y,z,a,b,c,col,rz=0,bright=false){part('sphere',plain,x,y,z,a,b,c,col,null,0,0,rz,bright)},
  pole(x,y,z,a,b,h,col,rz=0,rx=0,bright=false,n=16){part('pole',[a,b,n],x,y,z,1,h,1,col,null,rx,0,rz,bright)},
  ring(x,y,z,a,t,col,rx=0){part('ring',[a,t,0],x,y,z,1,1,1,col,null,rx,0,0,false)},
  drawCount(){return draws.length},
  scene(){return {resources:[...table.values()],draws,triangles}}
 }
}
