"""Check the real, reduced-motion source and destination drawings, then resolve all rules."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-accelerated-2d-canvas'])
 page=b.new_page(viewport={'width':800,'height':450},reduced_motion='reduce')
 page.goto(os.getenv('GAME_URL','http://127.0.0.1:8128/'),wait_until='domcontentloaded')
 page.wait_for_selector('[data-room]',timeout=60000)
 result=page.evaluate("""async()=>{
  const {make,act,initial}=await import('./src/monarch/house.js')
  const {haunt}=await import('./src/monarch/haunt.js')
  const {viewpoint}=await import('./src/monarch/stage.js')
  const {project}=viewpoint()
  let active=0,links=0
  const context=document.getElementById('air').getContext('2d')
  function energy([x,y]){
   const pixels=context.getImageData(x-55,y-55,110,110).data
   let n=0
   for(let i=3;i<pixels.length;i+=4)n+=Number(pixels[i]>75)
   return n
  }
  for(let i=0;i<250;i++){
   const room=await make(0,'access',{force:i})
   const anchors=room.items.map(item=>project(item.at))
   const stage={anchors,window:anchors[1],portal:anchors[0],lights:[]}
   let state=initial(room)
   haunt(room,stage,state,true)()
   if(room.source===0&&room.sign===0){
    // The full-height portal is painted on the retained light layer, behind the dust.
    const [x,y]=stage.portal
    const [red,green,blue,alpha]=document.getElementById('light').getContext('2d').getImageData(x,y,1,1).data
    if(alpha<150||red<=green||red<=blue)throw Error('missing red door '+i)
   }else if(energy(anchors[room.source])<70)throw Error('invisible source '+i)
   active++
   state=(await act(room,state,room.source)).state
   if(state.open)throw Error('early exit '+i)
   haunt(room,stage,state,true)()
   if(energy(anchors[room.destination])<90)throw Error('invisible destination '+i)
   state=(await act(room,state,room.destination)).state
   if(!state.open)throw Error('closed exit '+i)
   links++
  }
  return {active,links}
 }""")
 print(result,flush=True)
 b.close()
