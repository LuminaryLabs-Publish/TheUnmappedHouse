"""Exercise memory, prologue progression, sound, keyboard, reset and responsive layout."""
import os
from playwright.sync_api import sync_playwright
base=os.environ.get("GAME_URL", "http://127.0.0.1:8128/")
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 errors=[]
 page=b.new_page(viewport={'width':800,'height':450},reduced_motion='reduce')
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda e:errors.append(e.text[:180]) if e.type=='error' else None)
 page.set_default_timeout(60000)
 page.goto(base+'prologue.html',wait_until="domcontentloaded")
 for i in range(3):
  page.wait_for_selector('.inspect-button')
  page.evaluate("document.querySelectorAll('.inspect-button').forEach(x=>x.click())")
  page.wait_for_selector('#interlude.open')
  if not i:
   page.reload(wait_until="domcontentloaded")
   page.wait_for_selector('#interlude.open')
  page.evaluate("document.querySelector('#continue-button').click()")
 page.wait_for_selector('[data-room="0"]')
 print('School, reload and return passed',flush=True)
 page.keyboard.press('h')
 assert 'mirror' in page.inner_text('#line')
 page.keyboard.press('n')
 assert '9 clues' in page.inner_text('#history')
 page.keyboard.press('Escape')
 page.evaluate("document.querySelector('#sound').click()")
 assert page.get_attribute('#sound','aria-pressed')=='true'
 page.focus('[data-slot="0"]')
 page.keyboard.press('Enter')
 page.wait_for_selector('#pass')
 page.reload(wait_until="domcontentloaded")
 page.wait_for_selector('#pass:focus')
 page.keyboard.press('Enter')
 page.wait_for_selector('[data-room="40"]')
 page.set_viewport_size(dict(width=390,height=844))
 page.keyboard.press('r')
 page.fill('#seed','rainwalk')
 page.on('dialog', lambda x:x.accept())
 page.press('#seed','Enter')
 page.wait_for_selector('[data-room="0"]')
 assert page.evaluate('JSON.parse(localStorage.getItem("unmapped-house.v2")).seed')=='rainwalk'
 page.evaluate("""let k='unmapped-house.v2',v=JSON.parse(localStorage.getItem(k));v.state.log=null;localStorage.setItem(k,JSON.stringify(v))""")
 page.reload(wait_until='domcontentloaded')
 page.wait_for_selector('[data-room]')
 assert page.evaluate("JSON.parse(localStorage.getItem('unmapped-house.v2')).state.log.length===0")
 print('Hints, keyboard, sound, state, phone layout, seed reset and repair passed',flush=True)
 b.close()
 assert not errors,errors
