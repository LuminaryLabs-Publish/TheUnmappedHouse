from browser import *
from pathlib import Path
import json,hashlib
target=Path(sys.argv[1] if len(sys.argv)>1 else 'game.html').resolve()
assert target.read_bytes()==Path('game.html').read_bytes()
solve=Path('test/run.py').read_text().split('script=r"""')[1].split('"""')[0]
result={'source':hashlib.sha256(target.read_bytes()).hexdigest()}
with sync_playwright() as p:
 b=launch(p)
 errors=[]
 page=get(b,str(target),1,w=960,h=540,motion=True)
 page.set_default_timeout(210000);page.on('pageerror',lambda err:errors.append(str(err)))
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 assert page.locator('#name').text_content()=='West Dormer'
 page.locator('#verbs button').first.click();page.wait_for_selector('#house[data-step="1"]')
 page.reload();page.wait_for_selector('#house[data-depth="1"][data-step="1"]')
 result['resume']=True
 page.locator('#verbs button').first.click();page.wait_for_selector('#house[data-step="2"]')
 page.locator('#describe').click();line=page.locator('#line').inner_text()
 i=int('right pillow' in line)
 page.locator('[data-verb=choose]').nth(1-i).click()
 page.wait_for_selector('#house[data-step="1"]');assert page.locator('#pass').is_hidden()
 page.locator('[data-verb=compare]').click();page.locator('[data-verb=choose]').nth(i).click();page.locator('[data-verb=finish]').click()
 page.wait_for_selector('#house[data-step="4"]');page.wait_for_selector('#house[data-portal]');page.wait_for_timeout(600);page.screenshot(path='qa/brass.jpg')
 print('starting keyhole',page.locator('#world').get_attribute('data-position'),flush=True)
 page.keyboard.down('w')
 for j in range(60):
  page.wait_for_timeout(580)
  print('step',page.evaluate('''()=>[document.querySelector('#world').dataset.position,document.querySelector('#house').dataset.depth,document.querySelector('#house').dataset.scale]'''),flush=True)
  if page.locator('#house').get_attribute('data-depth')=='2':break
 page.wait_for_selector('#house[data-depth="2"][data-travel="false"]')
 page.keyboard.up('w')
 result['keyhole']=page.locator('#name').inner_text()
 print(result['keyhole'],flush=True);page.close()
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
 page.set_default_timeout(210000);page.on('pageerror',lambda err:errors.append(str(err)))
 page.goto(target.as_uri());assist(page,True);page.wait_for_selector('#house[data-depth="1"]')
 print('assisted touch')
 result['touch']=page.locator('#name').inner_text()
 page.screenshot(path='qa/mobile.jpg');page.close()
 page=get(b,str(target),498);page.set_default_timeout(210000);page.on('pageerror',lambda err:errors.append(str(err)))
 result['ending']=[]
 for d in [498,499]:
  result['ending'].append(page.evaluate(solve,d));print('finished',d+1)

 page.reload();page.wait_for_selector('#house[data-depth="500"]')
 assert 'warm' in page.locator('#line').inner_text()
 page.screenshot(path='qa/kitchen.jpg')
 page.locator('#book').click();assert page.locator('#leaves li').count()==5
 result['pages']=page.locator('#journey p').count()-1
 assert result['pages']==25
 page.locator('#nextMap').click();page.wait_for_selector('#house[data-depth="500"][data-layout="shared"]')
 assert not page.locator('#line').inner_text() and not page.locator('#pass').count()
 result['replay']=True
 assert not errors,errors
 result['errors']=errors
 Path('evidence/package.json').write_text(json.dumps(result,indent=2))
 b.close();print('passed')
