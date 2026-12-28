import {createNexusGLProvider} from '../vendor/nexusgl.js'
import {createFrameSession} from '../vendor/monarch.js'
import {sunlight} from './mesh.js'

// Render a complete 3D still on entry. Ambient motion and controls stay independent of raster time.
export function presenter(canvas,width){
 const provider=createNexusGLProvider({backend:'wasm',memoryBudgetBytes:192*1024**2})
 const height=width*9/16
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d',{alpha:false})
 let sequence=0,frame
 function paint(){
  const image=provider.getCompletedFrame()
  if(!image||image.width!==width||image.height!==height)throw Error('No completed NexusGL frame')
  ctx.putImageData(new ImageData(new Uint8ClampedArray(image.pixels.buffer,image.pixels.byteOffset,image.pixels.length),width,height),0,0)
  if(canvas.dataset)canvas.dataset.renderer='NexusGL'
 }
 canvas.addEventListener('contextrestored',()=>{if(sequence){paint();canvas.dispatchEvent(new Event('repaint'))}})
 const frames=createFrameSession({
  submit(packet){
   const {scene,camera,side}=frame,frameId='stage'+sequence
   provider.replaceResources(scene.resources)
   try{
    provider.beginFrame({frameId,width,height,quality:'guided-half',clear:[16,21,41,255],
     view:{projection:camera.projection,camera:camera.camera,...sunlight(side,width)},
     light:{color:[.83,.91,1],intensity:.72,fill:.32,sky:.22,skyGradient:.12,specular:.035,specularPower:24}})
    provider.executePass({frameId,passId:'diorama',kind:'render',sequence:0},scene.draws)
    provider.submitFrame(frameId)
   }catch(e){provider.cancelFrame();throw e}
   return packet.fence
  },present:paint,recover:paint
 })
 return {async draw(scene,camera,side=1){
  await provider.initialize()
  frame={scene,camera,side}
  try{
   await frames.run({frameId:'stage'+(++sequence),sequence,passIds:['diorama']},[{passId:'diorama'}])
   return provider.getDiagnostics()
  }finally{frame=null}
 },dispose:()=>provider.dispose()}
}
