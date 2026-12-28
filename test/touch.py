"""Hold the walk control, turn with a drag, recenter and solve using touch alone."""
import os,json
from playwright.sync_api import sync_playwright
url=os.getenv('GAME_URL','http://127.0.0.1:8128/')
proxy={'server':os.environ['HTTPS_PROXY']} if url.startswith('https:') and os.getenv('HTTPS_PROXY') else None
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),proxy=proxy,
  args=['--no-sandbox','--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url)
 page.wait_for_selector('[data-room="0"]')
 session=page.context.new_cdp_session(page)
 def touch(action,x=0,y=0):
  points=[] if action=='End' else [dict(x=x,y=y,id=1)]
  session.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=points))
 def state():
  return page.evaluate("""()=>({position:world.dataset.position,mirror:Math.round(document.querySelector('[data-slot="0"]').getBoundingClientRect().x)})""")
 start=state()
 r=page.locator('[data-walk="KeyW"]').bounding_box()
 touch('Start',r['x']+r['width']/2,r['y']+r['height']/2)
 page.wait_for_function("()=>Number(world.dataset.position.split(',')[2])<5")
 touch('End')
 page.wait_for_timeout(480)
 forward=state()
 touch('Start',205,410)
 for n in range(1,7):touch('Move',205-n*12,410-n)
 touch('End')
 page.wait_for_timeout(750)
 drag=state()
 assert forward['position']==drag['position'] and abs(forward['mirror']-drag['mirror'])>40
 assert page.evaluate("JSON.parse(localStorage.getItem('unmapped-house.v2')).state.seen.length===0")
 page.locator('#centre').tap()
 page.wait_for_function('p=>p===world.dataset.position',arg=start['position'])
 page.locator('[data-slot="0"]').tap()
 page.wait_for_selector('#pass')
 page.locator('#pass').tap()
 page.wait_for_selector('[data-room="40"]')
 assert not errors
 print(json.dumps(dict(start=start,walk=forward,drag=drag,advanced=True,errors=errors)))
 b.close()
