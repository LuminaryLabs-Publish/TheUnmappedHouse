"""Validate context restoration, preferences and accessible input against served or standalone source."""
from playwright.sync_api import sync_playwright
import os
url=os.getenv('GAME_URL','http://127.0.0.1:8128/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-webgl','--disable-accelerated-2d-canvas'])
 page=b.new_page(viewport={'width':800,'height':450},has_touch=True)
 page.set_default_timeout(45000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda e:errors.append(e.text[:180]) if e.type=='error' else None)
 page.goto(url,wait_until='domcontentloaded')
 page.wait_for_selector('[data-room]')
 page.locator('#sound').tap()
 page.locator('#book').tap()
 page.locator('#motion').check()
 page.locator('#volume').fill('42')
 page.locator('#close').tap()
 # Simulate loss of a 2D presentation surface after erasing its pixels.
 before=page.evaluate('world.toDataURL()')
 page.evaluate('''()=>{const c=document.getElementById("world")
 c.getContext('2d').clearRect(0,0,c.width,c.height)
 c.dispatchEvent(new Event("contextlost"))}''')
 page.wait_for_selector('#view[inert]')
 assert page.evaluate('world.toDataURL()')!=before
 page.evaluate("world.dispatchEvent(new Event('contextrestored'))")
 page.wait_for_selector('#view:not([inert])')
 assert page.evaluate('world.toDataURL()')==before
 page.locator('[data-slot="2"]').tap()
 assert not page.is_visible('#pass')
 page.locator('[data-slot="0"]').tap()
 page.wait_for_selector('#pass')
 page.reload(wait_until='domcontentloaded')
 page.wait_for_selector('#pass')
 page.keyboard.press('n')
 assert page.is_checked('#motion')
 assert page.input_value('#volume')=='42'
 page.keyboard.press('Escape')
 page.locator('#pass').tap()
 page.wait_for_selector('[data-room="40"]')
 print('Simulated presentation recovery, volume, motion, touch, incorrect and correct targets, resume, transition passed',flush=True)
 if url.startswith('file:'):
  page.keyboard.press('n')
  page.locator('#notes a').first.click()
  page.wait_for_selector('.inspect-button')
  page.locator('a').first.click()
  page.wait_for_selector('[data-room="40"]')
  print('Standalone prologue and return passed',flush=True)
 assert not errors,errors
 b.close()
