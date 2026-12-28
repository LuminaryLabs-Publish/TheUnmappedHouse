// One resident NexusGL provider. Only transfer the completed image back to the window.
import {studio} from './stage.js'
let screen,canvas
self.onmessage=async({data:{ticket,width,room}})=>{
 try{
  if(!screen){
   canvas=new OffscreenCanvas(width,width*9/16)
   screen=studio(canvas,width)
  }
  const display=await screen.load(room)
  const bitmap=canvas.transferToImageBitmap()
  self.postMessage({ticket,display,bitmap},[bitmap])
 }catch(e){self.postMessage({ticket,error:String(e.message||e)})}
}
