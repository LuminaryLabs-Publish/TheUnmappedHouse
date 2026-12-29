from playwright.sync_api import sync_playwright
import time,os,sys,pathlib
base=pathlib.Path(__file__).parent.parent.absolute()
(base/'qa').mkdir(exist_ok=True)
def launch(p):
 return p.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium' if pathlib.Path('/tmp/chromium').exists() else '/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-accelerated-2d-canvas','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
def get(b,stage='game.html',dep=0,w=1120,h=630,motion=True,sch=False):
 page=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce' if motion else 'no-preference')
 page.on('pageerror',lambda e:print('ERROR',str(e)[:350],flush=True))
 page.on('console',lambda e:print(e.type,e.text[:500],flush=True) if e.type=='error' else None)
 page.set_default_timeout(150000)
 if dep is not None:
  page.add_init_script("try{if(!sessionStorage.fake){localStorage.clear();sessionStorage.fake=1;localStorage.setItem('house.atlas.1',JSON.stringify({version:3,seed:'crossing',memo:[],state:null,motion:"+str(motion).lower()+",depth:"+str(dep)+"}))}}catch{}")
 page.goto((base/stage).as_uri()+('#school' if sch else ''))
 page.wait_for_selector('#scene-title' if sch else '#house[data-room]')
 return page

def assist(g,touch=False):
 g.wait_for_selector('#house[data-room]')
 assert not g.locator('#pass').count()
 g.locator('#book').click()
 g.locator('#assisted').check()
 g.locator('#close').click()
 if touch:
  for _ in range(2):g.touchscreen.tap(191,282)
 else:g.keyboard.press('g')
