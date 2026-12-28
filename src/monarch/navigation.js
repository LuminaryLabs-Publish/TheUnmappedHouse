import {insetAt} from './plans.js'
import {camera} from './mesh.js'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const roomOffset=r=>[1.12,1.53,1.86,1.34,1.62][(r.family+r.plan)%5]
export function startPose(r){
 const s=r.shell
 if(s.shape==='arcade')return {x:.16*s.side,y:1.87,z:5.84,yaw:-.013*s.side,pitch:-.048,fov:56+(s.width-6.2)*6}
 const off=roomOffset(r)
 return {x:-off*s.side,y:2.12+(r.plan%3)*.084,z:6.28,yaw:off*.137*s.side,pitch:-.075,fov:47+(s.width>11.8?2:0)}
}
export function view(p){
 const {x,y,z,pitch,yaw,fov}=p
 return camera([x,y,z],[x+Math.sin(yaw),y+Math.tan(pitch),z-Math.cos(yaw)],fov)
}
export function canStand(r,x,z){
 if(r.limit)return r.limit(x,z)
 const s=r.shell
 if(z<s.wall+1.12||z>(s.shape==='arcade'?6.45:7.03)||Math.abs(x)>s.width/2-.55)return false
 if(s.shape==='arcade'){
  if(z<1.2&&x*s.side>s.width/2-1.23)return false
 }else{
  if(Math.abs(x)>s.width/2-insetAt(s,z)-.63)return false
  if(['lancet','colonnade','alcove'].includes(s.construction)&&Math.abs(x)>s.width/2-1.44)return false
 }
 for(const a of r.items)if(Math.abs(x-a.x)<a.width*.5+.32&&Math.abs(z-a.z)<a.depth*.5+.32)return false
 if(s.shape!=='arcade'&&((Math.abs(x-4.42*s.side)<.7&&Math.abs(z+1.01)<.78)||(Math.abs(x+3.84*s.side)<.79&&Math.abs(z-1.18)<.7)))return false
 return true
}
export function navigatorFor(element,inactive){
 let p,r,drag,dirty=true,blockClick=false,home
 const held=new Set()
 function reset(){if(home){p={...home};held.clear();dirty=true}}
 const valid=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE']
 window.addEventListener('keydown',e=>{
  if(inactive()||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input'))return
  if(e.code==='Home'||e.code==='KeyC'){e.preventDefault();reset()}
  if(valid.includes(e.code)){e.preventDefault();held.add(e.code)}
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('blur',()=>{held.clear();drag=null})
 element.addEventListener('pointerdown',e=>{
  if(!p||!e.isPrimary||e.button!==0||inactive())return
  blockClick=false
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw:p.yaw,pitch:p.pitch}
 })
 element.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!blockClick&&Math.hypot(dx,dy)<5)return
  blockClick=true
  if(!element.hasPointerCapture(e.pointerId))element.setPointerCapture(e.pointerId)
  p.yaw=drag.yaw-dx*2.35/element.clientWidth
  p.pitch=clamp(drag.pitch+dy*1.34/element.clientHeight,-1.16,1.16)
  dirty=true
 })
 for(const type of ['pointercancel','pointerup'])window.addEventListener(type,()=>{drag=null})
 element.addEventListener('click',e=>{
  if(blockClick&&e.detail){e.stopImmediatePropagation();blockClick=false}
 },true)
 function move(dx,dz){
  if(canStand(r,p.x+dx,p.z))p.x+=dx
  if(canStand(r,p.x,p.z+dz))p.z+=dz
  dirty=true
 }
 element.addEventListener('wheel',e=>{
  if(!p||inactive())return
  e.preventDefault()
  p.fov=clamp(p.fov+e.deltaY*.035,27,72);dirty=true
 },{passive:false})
 for(const b of document.querySelectorAll('[data-walk]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.walk)}
  b.onlostpointercapture=()=>held.delete(b.dataset.walk)
  b.onclick=e=>{if(!e.detail){held.add(b.dataset.walk);setTimeout(()=>held.delete(b.dataset.walk),250)}}
 }
 const centre=document.querySelector('#centre')
 if(centre)centre.onclick=reset
 return {
  enter(room){r=room;home=room.home??startPose(room);reset();drag=null;blockClick=false},
  reset,
  update(dt){
   const down=k=>Number(held.has(k))
   if(held.size&&!inactive()){
    p.yaw+=(down('ArrowRight')-down('ArrowLeft'))*dt*1.58
    p.pitch=clamp(p.pitch+(down('KeyE')-down('KeyQ'))*dt,-1.16,1.16)
    const f=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown'),s=down('KeyD')-down('KeyA')
    const speed=2.65*dt/Math.max(1,Math.hypot(f,s)),u=Math.sin(p.yaw),v=Math.cos(p.yaw)
    move((f*u+s*v)*speed,(s*u-f*v)*speed)
   }
   const changed=dirty;dirty=false
   return {p,changed}
  }
 }
}
