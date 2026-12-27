"""Play all 500 rooms using DOM hit tests and the production factory as oracle."""
import json, os, sys, time
from playwright.sync_api import sync_playwright
URL=os.environ.get("GAME_URL", "http://127.0.0.1:8128/")
COUNT=int(sys.argv[1]) if len(sys.argv)>1 else 500
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':800,'height':450}, reduced_motion='reduce')
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('console',lambda e:errs.append(e.text[:240]) if e.type=='error' else None)
 page.add_init_script("""if(!localStorage.getItem('unmapped-house.v2'))localStorage.setItem('unmapped-house.v2',JSON.stringify({version:2,depth:0,motion:true,memo:[],seed:'crossing'}))""")
 page.goto(URL,wait_until='domcontentloaded')
 page.wait_for_selector('[data-room]',timeout=30000)
 page.evaluate("""async()=>{let {make,itinerary}=await import('./src/monarch/house.js')
 window.course=itinerary('crossing');window.traverse=async i=>{
  let el=document.querySelector('#house'),save=()=>JSON.parse(localStorage.getItem('unmapped-house.v2'))
  async function wait(ok){
   let t=performance.now()
   while(!ok()){if(performance.now()-t>12000)throw Error('timeout '+i+' '+document.querySelector('#line').textContent);await new Promise(r=>setTimeout(r,8))}
  }
  let r=await make(course[i],'crossing/'+i,{intro:i===0,depth:i})
  if(+el.dataset.room!==course[i]||save().state.key!==r.key)throw Error('route '+i)
  function tap(k){
   const b=document.querySelector('[data-slot="'+k+'"]'),rect=b.getBoundingClientRect()
   if(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.closest('button')!==b)throw Error('obscured '+k+' in '+course[i])
   b.click()
  }
  for(let [j,k] of r.path.entries()){tap(k);await wait(()=>save().state.step===j+1)}
  const pass=document.querySelector('#pass')
  if(!save().state.open||pass.hidden)throw Error('passage')
  pass.click()
  await wait(()=>save().depth===i+1&&save().state&&+el.dataset.room!==r.id)
  return r.id
 }}""")
 t=time.monotonic()
 rooms=set()
 for i in range(COUNT):
  rooms.add(page.evaluate("i=>traverse(i)",i))
  if errs:raise RuntimeError(errs)
  if i<5 or (i+1)%25==0:print(i+1,'rendered and solved',round(time.monotonic()-t,1),'s',flush=True)
 assert len(rooms)==COUNT
 if COUNT==500:assert page.get_attribute('#house','data-room')=='0'
 print(json.dumps(dict(rooms=len(rooms),elapsed=round(time.monotonic()-t,1),next=page.locator('#number').inner_text(),errors=errs)))
 b.close()
