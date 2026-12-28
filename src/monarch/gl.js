import {liveStage} from './realtime.js'

// Reuse the live renderer and free camera for the three hand-authored school memories.
export function schoolStage(canvas,school,projectScene){
 const paused=()=>!!document.querySelector('#interlude.open')
 const stage=liveStage(canvas,{
  inactive:paused,paused,open:()=>false,reduced:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,
  projectScene,
  build(room){
   return {scene:school(room),display:{moving:new Set(),portalIndex:-1,lights:[
    {point:[2.87,3.69,-1.38],size:196,color:'#84c7ff'},
    {point:[-1,3.39,2.17],size:168,color:'#ffc384'}
   ]}}
  }
 })
 return {load(scene){
  const {position:[x,y,z],lookAt:[tx,ty,tz],fov}=scene.camera
  const home={x,y,z,fov,yaw:Math.atan2(tx-x,z-tz),pitch:Math.atan2(ty-y,Math.hypot(tx-x,tz-z))}
  const limit=(u,v)=>Math.abs(u)<5.83&&v<z+.53&&v>-2.38&&!scene.stage.props.some(a=>{
   const [w,,d]=a.size??[.85,1,.85]
   return Math.abs(u-a.position[0])<w/2+.31&&Math.abs(v-a.position[2])<d/2+.31
  })
  return stage.load({...scene,home,limit,items:[],light:1,shell:{side:1,shape:scene.id}})
 }}
}
