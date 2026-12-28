// A bounded one-room lookahead. Never commit a speculative image, clue or save.
export function gallery(canvas,width){
 let worker,local,serial=0,next,last
 const pending=new Map()
 canvas.width=width;canvas.height=width*9/16
 const ctx=canvas.getContext('2d',{alpha:false})
 function close(){
  worker?.terminate();worker=null
  for(const finish of pending.values())finish(null)
  pending.clear()
 }
 if(location.protocol!=='file:'&&globalThis.Worker&&globalThis.OffscreenCanvas){
  try{
   worker=new Worker(new URL('./raster.js',import.meta.url),{type:'module'})
   worker.onerror=e=>{e.preventDefault();close()}
   worker.onmessage=({data})=>{
    if(data.error){close();return}
    pending.get(data.ticket)?.(data)
    pending.delete(data.ticket)
   }
  }catch{close()}
 }
 function request(room){
  return new Promise(resolve=>{
   const ticket=++serial
   pending.set(ticket,resolve)
   worker.postMessage({ticket,room,width})
  })
 }
 function present(bitmap){
  ctx.drawImage(bitmap,0,0)
  canvas.dataset.renderer='NexusGL'
 }
 canvas.addEventListener('contextrestored',()=>{
  if(last){present(last);canvas.dispatchEvent(new Event('repaint'))}
 })
 return {
  prepare(room){
   if(!worker||next?.key===room.key)return
   next?.job.then(data=>data?.bitmap.close())
   next={key:room.key,job:request(room)}
  },
  async load(room){
   this.prepare(room)
   const ready=next?.key===room.key?next.job:null
   next=null
   const image=await ready
   if(image){
    present(image.bitmap)
    last?.close();last=image.bitmap
    canvas.dataset.delivery='worker'
    return image.display
   }
   last?.close();last=null
   if(!local)local=(await import('./stage.js')).studio(canvas,width)
   canvas.dataset.delivery='direct'
   return local.load(room)
  }
 }
}
