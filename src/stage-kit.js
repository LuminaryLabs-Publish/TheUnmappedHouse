import {builder} from './monarch/mesh.js'
import {schoolStage} from './monarch/gl.js'
import {surface} from './monarch/textures.js'

// Keep the school notebook in its own coordinate system, sharing the house's renderer.
function school(scene){
 const mesh=builder(),{box,ball,pole,ring}=mesh
 const wood='#734632',ink='#1e1723',brass='#d29257',mist='#89bbcf'
 const library=scene.id==='library-blank-map',hall=scene.id==='repeating-hallway'
 const back=library?-3.8:hall?-5.2:-3
 for(let i=0;i<22;i++)box(-6.3+i*.6,library?-.05:hall?.23:.1,0,.594,.1,11,i%3===1?'#423038':'#4d393b')
 box(0,2.6,back-.08,18,6,.1,scene.backgroundColor)
 for(const part of [...scene.stage.layers,...scene.stage.props]){
  const [x,y,z]=part.position,col=part.material.colors[0]
  if(part.kind==='cylinder')pole(x,y,z,part.radiusTop,part.radiusBottom,part.height,col)
  else{
   const [a,b,c=.02]=part.size
   box(x,y,z,a,b,c,col,null,...(part.rotation||[]))
  }
 }
 for(let j of [-1,1]){
  box(j*(hall?3.7:5.25),2.3,0,.12,5.6,11,'#34303a')
  for(let y of [.36,1,4])box(0,y,back+.04,13,.075,.1,wood)
 }
 function door(x,y,z,s,col){
  box(x,y,z,1.08*s,2.36*s,.05,col)
  for(let j of [-1,1]){
   box(x+j*.56*s,y,z+.04,.062,2.46*s,.06,brass)
   box(x,y+j*.55*s,z+.033,.82*s,.87*s,.039,ink)
   box(x,y+j*.55*s,z+.058,.75*s,.8*s,.018,col)
  }
  ball(x+.39*s,y,z+.09,.055,.055,.06,brass,0,true)
 }
 if(library){
  for(let x of [-4.2,-2.2]){
   for(let j=0;j<5;j++){
    for(let i=0;i<10;i++){
     const u=x-.69+i*.154,h=.38+.13*Math.sin(i*7+j*13+x)
     box(u,.2+j*.64+h/2,-2.2,.144,h,.24,[wood,'#5b4759','#76553a','#224059'][(i+j)%4])
     box(u,.26+j*.64,-2.073,.133,.02,.015,brass)
    }
    box(x,.16+j*.64,-2.18,1.76,.07,.44,wood)
   }
   for(let j of [-1,1])box(x+j*.825,1.64,-2.19,.1,3.36,.4,wood)
  }
  for(let i of [-1,1])for(let j of [-1,1])box(i*1.26,.34,1.15+j*.62,.12,.7,.12,wood)
  box(3.7,2.35,-3.65,4.18,2.69,.04,'#48728d',null,0,0,0,true)
  ball(2.72,2.88,-3.58,.32,.32,.04,'#fee0ad',0,true)
  door(3.8,2.05,-3.56,.81,'#782e30')
  for(let j=-2;j<=2;j++)box(3.7+j*1.03,2.35,-3.4,.06,2.79,.13,ink)
  for(let j of [-1,0,1])box(3.7,2.35+j*1.34,-3.4,4.25,.081,.13,ink)
  for(let i=0;i<5;i++)box(-.8+i*.15,.91,1,.012,.009,.52,ink,null,0,.18)
  box(-.55,.917,1,.24,.008,.22,'#fff1bc',null,0,.18)
 }else if(hall){
  for(let x of [-2.2,2.25])door(x,1.55,-3.65,1,x<0?'#80302d':wood)
  const plate=surface(480,320,c=>{
   c.fillStyle='#dbcfaa';c.fillRect(0,0,480,320)
   c.font='bold 150px serif';c.fillStyle=ink;c.fillText('212',125,212)
  })
  box(0,1.72,-4.89,.96,.71,.02,'#fff',plate)
  for(let j of [-1,0,1])ball(-3.15+j*.133,2.04,-3.87,.063,.1,.015,ink)
  for(let j=0;j<5;j++){
   box(0,3.9,-4.45+j*1.83,7.42,.14,.16,wood)
   box(0,3.8,-4.45+j*1.83,1.7,.06,.42,'#ffd491',null,0,0,0,true)
   for(let i of [-1,1])box(i*3.6,2,-4.45+j*1.83,.19,3.75,.17,wood)
  }
 }else{
  pole(0,1.11,-.7,.525,.525,.024,mist,0,0,true)
  for(let j=0;j<4;j++)ring(0,1.129,-.7,.1+j*.124,.012,ink,Math.PI/2)
  for(let j=0;j<20;j++)ball(.39*Math.sin(j*9),1.15+j*.05,-.7+.39*Math.cos(j*9),.017,.046,.017,mist,0,true)
  for(let i of [-1,1])box(1.4+i*.54,.66,-1.62,.09,1.04,.22,wood)
  ball(1.4,1.12,-1.42,.53,.05,.16,ink)
  box(-.8,.53,.2,1.02,.67,.68,wood)
  box(-.8,.89,.55,.55,.17,.01,'#f1d692')
  for(let i=0;i<3;i++)box(-.8,.85+i*.04,.56,.32,.012,.01,ink)
 }
 // Close the space behind the original view and along both returns.
 const end=scene.camera.position[2]+1.12
 box(0,-.08,(end+5.5)/2,13,.12,end-5.5,'#472d29')
 box(0,2.7,end,13,5.5,.17,wood)
 for(const k of [-1,1])box(k*6.47,2.7,(end+back)/2,.18,5.5,end-back,scene.backgroundColor)
 box(0,5.41,(end+back)/2,13,.14,end-back,wood)
 for(let i=0;i<6;i++){
  const z=back+.7+(end-back-1.4)*i/5
  box(0,5.18,z,13,.3,.21,ink)
  for(const k of [-1,1])box(k*6.28,2.58,z,.3,5.22,.23,wood)
 }
 return mesh.scene()
}
function bounds(hotspot,project){
 const pts=[]
 for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5])
  pts.push(project(hotspot.position.map((v,i)=>v+hotspot.size[i]*[x,y,z][i])))
 const coords=i=>pts.filter(p=>p[0]!==-8000).map(p=>p[i])
 return {hotspot,left:Math.min(...coords(0)),right:Math.max(...coords(0)),top:Math.min(...coords(1)),bottom:Math.max(...coords(1))}
}
export class StageKit{
 constructor({root,hoverLabel,onHotspot}){
  const frame=root.closest('#aspect-frame'),canvas=document.createElement('canvas')
  root.append(canvas)
  canvas.style.width=canvas.style.height='100%'
  canvas.style.touchAction='none'
  this.screen=schoolStage(canvas,school,(scene,project)=>{
   this.targets=scene.hotspots.map(item=>bounds(item,project))
  })
  this.targets=[]
  const hit=e=>{
   const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*1600/rect.width,y=(e.clientY-rect.top)*900/rect.height
   return this.targets.find(a=>x>=a.left&&x<=a.right&&y>=a.top&&y<=a.bottom)?.hotspot
  }
  canvas.onpointermove=e=>{
   const item=hit(e),rect=frame.getBoundingClientRect()
   hoverLabel.hidden=!item
   if(item){
    hoverLabel.textContent=item.label
    hoverLabel.style.left=e.clientX-rect.left+14+'px'
    hoverLabel.style.top=e.clientY-rect.top+14+'px'
   }
  }
  canvas.onpointerleave=()=>{hoverLabel.hidden=true}
  canvas.onclick=e=>{const item=hit(e);if(item)onHotspot(item)}
 }
 async loadScene(scene){
  this.targets=[]
  await this.screen.load(scene)
 }
}
