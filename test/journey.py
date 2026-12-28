"""Play all 500 rooms using DOM hit tests and the production factory as oracle."""
import json, os, sys, time, hashlib
from playwright.sync_api import sync_playwright
URL=os.environ.get("GAME_URL", "http://127.0.0.1:8128/")
COUNT=int(sys.argv[1]) if len(sys.argv)>1 else 500
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME'),proxy={'server':os.environ['HTTPS_PROXY']} if URL.startswith('https:') and os.getenv('HTTPS_PROXY') else None,args=['--no-sandbox','--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':800,'height':450}, reduced_motion='reduce')
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('console',lambda e:errs.append(e.text[:240]) if e.type=='error' or 'GL_INVALID' in e.text or 'WebGL: INVALID' in e.text else None)
 page.add_init_script("""if(!localStorage.getItem('unmapped-house.v2'))localStorage.setItem('unmapped-house.v2',JSON.stringify({version:2,depth:0,motion:true,memo:[],seed:'crossing'}))""")
 with page.expect_response(lambda r:r.url.endswith('/src/monarch/gpu.js'),timeout=35000) as surface:
  page.goto(URL,wait_until='domcontentloaded')
 digest=hashlib.sha256(surface.value.body()).hexdigest()
 print('GPU surface',digest,flush=True)
 page.wait_for_selector('[data-room]',timeout=30000)
 page.evaluate("""async()=>{let {make,itinerary}=await import('./src/monarch/house.js')
 const frames=new Set(),world=document.querySelector('#world')
 const thumb=document.createElement('canvas');thumb.width=64;thumb.height=36
 const ctx=thumb.getContext('2d',{willReadFrequently:true})
 window.course=itinerary('crossing');window.traverse=async i=>{
  let el=document.querySelector('#house'),save=()=>JSON.parse(localStorage.getItem('unmapped-house.v2'))
  async function wait(ok){
   let t=performance.now()
   while(!ok()){if(performance.now()-t>12000)throw Error('timeout '+i+' '+document.querySelector('#line').textContent);await new Promise(r=>setTimeout(r,8))}
  }
  let r=await make(course[i],'crossing/'+i,{intro:i===0,depth:i})
  if(+el.dataset.room!==course[i]||save().state.key!==r.key)throw Error('route '+i)
  if(world.dataset.renderer!=='NexusGL'||world.dataset.delivery!=='webgl2')throw Error('provider '+i)
  ctx.drawImage(world,0,0,64,36)
  const rgb=ctx.getImageData(0,0,64,36).data
  let hash=0,peak=0
  for(let j=0;j<rgb.length;j+=4){
   let value=rgb[j]+rgb[j+1]+rgb[j+2]
   hash=(Math.imul(hash,31)+value)|0;peak=Math.max(peak,value)
  }
  if(peak<160||frames.has(hash))throw Error('blank or stale frame '+i)
  frames.add(hash)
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
  if os.getenv('CONTACT') and (i==0 or (i+1)%20==0):
   page.screenshot(path=os.environ['CONTACT']+'/room%03d.png'%(i+2))
  if i<5 or (i+1)%25==0:print(i+1,'rendered and solved',round(time.monotonic()-t,1),'s',flush=True)
 assert len(rooms)==COUNT
 if COUNT==500:assert page.get_attribute('#house','data-room')=='0'
 print(json.dumps(dict(rooms=len(rooms),uniqueFrames=len(rooms),renderer='NexusGL',raster='WebGL2',gpu=digest,elapsed=round(time.monotonic()-t,1),next=page.locator('#number').inner_text(),errors=errs)))
 b.close()
