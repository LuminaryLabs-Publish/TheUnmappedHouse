"""Record side views via built-in walk and drag controls after software resolution settles."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
url=os.environ.get('GAME_URL','http://127.0.0.1:8128/')
root=Path(os.environ.get('CAPTURES','views'))
root.mkdir(exist_ok=True,parents=True)
proxy={'server':os.environ['HTTPS_PROXY']} if url.startswith('https:') and os.getenv('HTTPS_PROXY') else None
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),proxy=proxy,
     args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas'])
 errors=[]
 page=b.new_page(viewport={'width':1280,'height':720},reduced_motion='reduce',has_touch=True)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda e:errors.append(e.text[:240]) if e.type=='error' or 'GL_INVALID' in e.text else None)
 page.add_init_script("""if(!localStorage.getItem('unmapped-house.v2'))localStorage.setItem('unmapped-house.v2',
    JSON.stringify({version:2,depth:0,motion:true,seed:'crossing',memo:[]}))""")
 page.goto(url)
 for depth,id in [(0,0),(2,20)]:
  if depth:
   page.evaluate("""localStorage.setItem('unmapped-house.v2',JSON.stringify({version:2,depth:2,motion:true,seed:'crossing',memo:[]}))""")
   page.reload()
  page.wait_for_selector('[data-room="%d"]'%id)
  def grab(key):
   page.wait_for_function("()=>world.width>480")
   page.wait_for_timeout(450)
   page.screenshot(path=root/('%s-%d.png'%(key,id)))
   return page.evaluate("""()=>[world.dataset.position,Number(world.dataset.frame),world.width,
     Math.round(document.querySelector('[data-slot="0"]').getBoundingClientRect().x)]""")
  a=grab('front')
  def hold(key,until):
   page.keyboard.down(key)
   page.wait_for_function("()=>{const [x,y,z]=world.dataset.position.split(',').map(Number);return "+until+"}")
   page.keyboard.up(key)
  if not id:
   hold('a','x< -2.26')
   hold('w','z<4.5')
   delta=-272
  else:
   hold('w','z<-.9')
   hold('a','x < -1.68')
   delta=-135
  page.mouse.move(743,329)
  page.mouse.down()
  page.mouse.move(743+delta,276,steps=6)
  page.mouse.up()
  page.mouse.move(17,165)
  page.wait_for_timeout(800)
  m=grab('walk')
  assert a[0]!=m[0] and a[1]<m[1] and a[2]==m[2] and a[3]!=m[3]
  assert page.evaluate("JSON.parse(localStorage.getItem('unmapped-house.v2')).state.seen.length===0")
  page.locator('#centre').tap()
  page.wait_for_function('x=>world.dataset.position===x',arg=a[0])
  print(json.dumps(dict(room=id,entrance=a,walk=m,errors=errors)),flush=True)
 assert not errors
 b.close()
