"""Probe only the Rain Bedroom and the repeating hallway before expanding the route."""
import os, json, time, pathlib, statistics
from playwright.sync_api import sync_playwright
out=pathlib.Path(os.environ.get("CAPTURES","live3"))
url=os.environ.get("GAME_URL","http://127.0.0.1:8128/")
args=['--no-sandbox','--disable-accelerated-2d-canvas']
args+=['--disable-webgl'] if os.getenv('CPU') else ['--use-angle=swiftshader','--enable-unsafe-swiftshader']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=args,proxy={'server':os.environ['HTTPS_PROXY']} if url.startswith('https') and os.getenv('HTTPS_PROXY') else None)
 page=b.new_page(viewport={'width':1280,'height':720})
 page.on('console',lambda e:print(e.type,e.text[:300],flush=True) if e.type in ('error','warning') else None)
 page.on('pageerror',lambda e:print('ERROR',str(e)[:300],e.stack[:280],flush=True))
 page.set_default_timeout(18000)
 page.add_init_script("if(!localStorage.getItem('unmapped-house.v2'))localStorage.setItem('unmapped-house.v2',JSON.stringify({version:2,depth:0,motion:false,seed:'crossing',memo:[]}))")
 for depth,rid in [(0,0),(2,20)]:
  start=time.monotonic()
  if depth:
   page.evaluate("localStorage.setItem('unmapped-house.v2',JSON.stringify({version:2,depth:2,motion:false,seed:'crossing',memo:[]}))")
   page.reload(wait_until='domcontentloaded')
  else: page.goto(url,wait_until='domcontentloaded')
  page.wait_for_selector('[data-room="%s"]'%rid)
  print('load',time.monotonic()-start,page.evaluate('[world.width,{...world.dataset}]'),flush=True)
  page.wait_for_timeout(360)
  page.screenshot(path=out/('front%d.png'%rid))
  page.keyboard.down('w')
  initial=page.evaluate('[Number(world.dataset.frame),performance.now()]')
  times=page.evaluate("""()=>new Promise(resolve=>{const a=[];function tick(t){a.push(t);if(a.length<310&&t-a[0]<4000)requestAnimationFrame(tick);else resolve(a)}requestAnimationFrame(tick)})""")
  final=page.evaluate('[Number(world.dataset.frame),performance.now()]')
  print('Actual draws per second',round(1000*(final[0]-initial[0])/(final[1]-initial[1]),2),flush=True)
  page.keyboard.up('w')
  page.mouse.move(755,280);page.mouse.down();page.mouse.move(595,270,steps=4);page.mouse.up()
  page.screenshot(path=out/('move%d.png'%rid))
  spans=[round(v-u,1) for u,v in zip(times,times[1:])]
  print('elapsed',rid,'ms',len(spans),'median',statistics.median(spans),'fps',round(1000*len(spans)/sum(spans),1),page.evaluate('[world.width,{...world.dataset}]'),flush=True)
  page.keyboard.press('c')
  page.wait_for_timeout(650)
  print('hit checks',page.evaluate("""()=>[...document.querySelectorAll('[data-slot]')].map(b=>{const r=b.getBoundingClientRect();return [b.textContent,Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b]})"""),flush=True)
  for j in range(1 if not depth else 2):
   page.keyboard.press('h')
   k=page.evaluate("""()=>[...document.querySelectorAll('[data-slot]')].find(b=>document.querySelector('#line').textContent.toLowerCase().endsWith(' '+b.textContent.toLowerCase()+'.')).dataset.slot""")
   page.locator('[data-slot="'+k+'"]').click()
  page.wait_for_selector('#pass')
  print('solved',rid,flush=True)
 b.close()
