"""Resume at chapter boundaries. Verify the transition, fragment, hint and next cycle."""
import os
from playwright.sync_api import sync_playwright
url=os.environ.get('GAME_URL','http://127.0.0.1:8128/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-accelerated-2d-canvas','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':800,'height':450},reduced_motion='reduce')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda e:errors.append(e.text[:150]) if e.type=='error' else None)
 page.set_default_timeout(60000)
 page.goto(url,wait_until='domcontentloaded')
 page.wait_for_selector('[data-room]')
 for n in range(99,500,100):
  page.evaluate("""depth=>localStorage.setItem('unmapped-house.v2',JSON.stringify({version:2,depth,seed:'paulownia',motion:true,memo:[]}))""",n)
  page.reload(wait_until='domcontentloaded')
  page.wait_for_selector('[data-room]')
  for i in range(2):
   page.keyboard.press('h')
   hint=page.inner_text('#line').lower()
   match=page.evaluate("""hint=>[...document.querySelectorAll('[data-slot]')].find(b=>hint.endsWith(' '+b.textContent.toLowerCase()+'.'))?.dataset.slot""",hint)
   assert match is not None,(n,hint)
   page.evaluate("k=>document.querySelectorAll('[data-slot]')[k].click()",int(match))
   page.wait_for_function('step=>JSON.parse(localStorage.getItem("unmapped-house.v2")).state.step===step',arg=i+1)
  if n==499:assert 'GO HOME' in page.inner_text('#pass').upper()
  page.evaluate("document.getElementById('pass').click()")
  page.wait_for_function('()=>JSON.parse(localStorage.getItem("unmapped-house.v2")).state!==null')
  page.keyboard.press('n')
  assert page.locator('#leaves li').count()==(n+1)//100
  if n==499:assert 'Home again' in page.inner_text('#map') and page.get_attribute('#house','data-room')=='0'
  print('Recovered',n+1,page.inner_text('#map')[:26],flush=True)
 assert not errors,errors
 b.close()
