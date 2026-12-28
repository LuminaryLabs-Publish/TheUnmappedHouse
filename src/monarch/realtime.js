import {createNexusGLProvider} from '../vendor/nexusgl.js'
import {gpu} from './gpu.js'
import {sunlight} from './mesh.js'
import {navigatorFor,view} from './navigation.js'
import {assemble} from './stage.js'

export function liveStage(canvas,options){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 let raster=gl?gpu(gl):null
 const cpu=gl?null:canvas.getContext('2d',{alpha:false})
 const control=navigatorFor(canvas.parentElement,options.inactive)
 const provider=createNexusGLProvider({backend:'wasm',memoryBudgetBytes:192*1024**2,
  raster:gl?{submit:packet=>raster.submit(packet)}:undefined})
 const ready=provider.initialize()
 let serial=0,raf,room,scene,display,environment,eye,previous=0,time=0,force=false,lost=false
 const boxW=[.69,1.02,.73,.86,1.27],boxH=[1.53,1.32,1.2,.54,.76]
 const info=gl?.getExtension('WEBGL_debug_renderer_info')
 const soft=!gl||!!(info&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))
 const sharp=gl?(innerWidth<850?736:soft?960:1600):640
 let size=sharp,fence=null,settle=0,lastFrame=-1000,needsView=false
 function pending(){
  if(!fence)return false
  if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return true
  gl.deleteSync(fence);fence=null
  return false
 }
 let windowMs=0,frames=0
 function resize(w){
  size=w;canvas.width=w;canvas.height=w*9/16;force=true
 }
 resize(size)
 function project(){
  const point=eye.project
  if(options.projectScene)return options.projectScene(room,point)
  display.anchors=room.items.map(a=>point(a.at))
  display.portal=display.anchors[0];display.window=display.anchors[1]
  for(const l of display.lights)l.at=point(l.point)
  display.ranges=room.items.map((a,i)=>{
   const [x,y,z]=a.at,[u,v]=display.anchors[i]
   const factor=Math.abs(point([x,y+1,z])[1]-v)
   return [u,v,Math.max(46,Math.min(380,boxW[i]*2*factor)),Math.max(46,Math.min(425,boxH[i]*2*factor))]
  })
  display.scale=Math.min(2,display.ranges[0][3]/332)
  display.camera=eye.camera;display.revision=(display.revision||0)+1
  options.projected(display)
 }
 function draw(p,changed){
  if(changed){eye=view(p);project()}
  display.lean=soft&&size<=400
  const t=options.reduced()?0:time
  environment.gate=options.open()?2:room.sign===0&&room.source===0?1:0
  for(const [i,base] of display.movingBase){
   const d=scene.draws[i].transform
   d[12]=base[12]+.057*Math.sin(t*1.6+base[14])*(room.shell.height-base[13])
   if(base[5]>.78)d[4]=base[4]-.057*Math.sin(t*1.6+base[14])*base[5]
  }
  const id='room'+(++serial)
  raster?.tick(t)
  try{
   provider.beginFrame({frameId:id,width:size,height:canvas.height,quality:gl?'native':'gaussian-half',clear:[14,18,31,255],
    view:{projection:eye.projection,camera:eye.camera,...environment.sun},
    light:{intensity:.86,sky:.27,fill:.32,specular:.094}})
   provider.executePass({frameId:id,passId:'world',kind:'render',sequence:0},scene.draws)
   provider.submitFrame(id)
   if(gl){
    if(fence)gl.deleteSync(fence)
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()
   }
   if(cpu){
    const image=provider.getCompletedFrame()
    cpu.putImageData(new ImageData(new Uint8ClampedArray(image.pixels.buffer,image.pixels.byteOffset,image.pixels.length),size,canvas.height),0,0)
   }
  }catch(e){provider.cancelFrame();throw e}
  canvas.dataset.frame=serial
  canvas.dataset.position=eye.camera.map(v=>v.toFixed(3)).join(',')
  force=false
 }
 function loop(now){
  if(lost||!room)return
  const dt=Math.min(.09,Math.max(0,(now-previous)*.001));previous=now
  if(!document.hidden&&!options.paused()){
   const {p,changed}=control.update(dt)
   if(!options.reduced())time+=dt
   if(changed)needsView=true
   if(soft&&changed)settle=now+205
   if(pending()){raf=requestAnimationFrame(loop);return}
   if(soft&&settle&&now<settle&&size>400)resize(gl?384:320)
   if(soft&&!changed&&settle&&now>=settle){settle=0;resize(sharp)}
   if(needsView||force||(!options.reduced()&&now-lastFrame>(soft?2600:0))){
    lastFrame=now
    draw(p,needsView);needsView=false
    if(gl&&!soft&&!options.reduced()&&++frames>=16){
     const cost=(now-windowMs)/frames
     if(cost>46&&size>640)resize(size>960?960:640)
     if(cost<23&&size<Math.min(1440,innerWidth))resize(size<960?960:1440)
     frames=0;windowMs=now
    }
   }
  }
  raf=requestAnimationFrame(loop)
 }
 const suspend=()=>{lost=true;cancelAnimationFrame(raf);canvas.dispatchEvent(new Event('surfacegone'))}
 const restore=()=>{
  if(gl){fence=null;raster=gpu(gl)}
  if(!room){lost=false;canvas.dispatchEvent(new Event('repaint'));return}
  raster?.configure(environment);lost=false;draw(control.update(0).p,true)
  canvas.dispatchEvent(new Event('repaint'));raf=requestAnimationFrame(loop)
 }
 canvas.addEventListener(gl?'webglcontextlost':'contextlost',e=>{e.preventDefault();suspend()})
 canvas.addEventListener(gl?'webglcontextrestored':'contextrestored',restore)
 return {
  reset(){needsView=false;control.reset();if(room&&!lost){if(size!==sharp&&soft)resize(sharp);settle=0;eye=view(control.update(0).p);project();force=true}},
  state(){const g=options.open()?2:room?.sign===0&&room?.source===0?1:0;if(g!==environment?.gate)force=true},
  suspend(){cancelAnimationFrame(raf);room=null},
  async load(r){
   cancelAnimationFrame(raf);await ready
   room=r;needsView=false;control.enter(r);const {p}=control.update(0);eye=view(p)
   const built=(options.build??assemble)(r,eye.project,size);display=built.display;scene=built.scene
   display.movingBase=[...display.moving].map(i=>[i,scene.draws[i].transform.slice()])
   display.live=!!gl;display.overlayWidth=soft?640:1280
   const lamps=new Float32Array(24)
   for(const [i,l] of display.lights.slice(0,6).entries()){
    lamps.set([...l.point,(l.color==='#84c7ff'||l.color==='#7ae0ff'?-4.6:l.size/49)*room.light],i*4)
   }
   const feet=new Float32Array(room.items.slice(1).flatMap(a=>[a.x,a.z,a.width*.43,a.depth*.41]))
   environment={lamps,feet,moving:display.moving,portalIndex:display.portalIndex,sun:sunlight(r.shell.side,gl?size:400)}
   raster?.configure(environment)
   provider.replaceResources(scene.resources)
   if(soft&&size!==sharp)resize(sharp)
   time=0;frames=0;settle=0;draw(p,true);lastFrame=performance.now()
   canvas.dataset.renderer='NexusGL';canvas.dataset.delivery=gl?'webgl2':'wasm'
   canvas.dataset.shape=r.shell.shape;canvas.dataset.triangles=scene.triangles
   previous=windowMs=performance.now()
   raf=requestAnimationFrame(loop)
   return display
  }
 }
}
