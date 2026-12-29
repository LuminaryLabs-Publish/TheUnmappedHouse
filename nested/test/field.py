"""Use the real F-key path in the live renderer at known walkable positions. No assisted actions."""
from browser import *
import hashlib,json
source=(base/'game.html').read_bytes()
copy=base/'qa/field-run-next.html';copy.write_bytes(source)
res=dict(source=hashlib.sha256(source).hexdigest(),assisted=False,errors=[],observations=[],checkpointPlacement=True)
with sync_playwright() as pp:
 b=launch(pp)
 g=get(b,copy,2,768,432);g.on('pageerror',lambda e:res['errors'].append(str(e)))
 g.set_default_timeout(95000)
 def at(x,z):
  g.evaluate("""([x,z])=>{
    const raw=JSON.parse(localStorage.getItem('house.bedside.1'));
    raw.fieldPose={x,z,depth:2,yaw:0,pitch:-.08,fov:66};
    sessionStorage.preload=JSON.stringify(raw)
  }""",[x,z])
  g.add_init_script("if(sessionStorage.preload){localStorage.setItem('house.bedside.1',sessionStorage.preload);delete sessionStorage.preload}")
  g.reload();g.wait_for_selector('#house[data-room="2"]')
  g.wait_for_selector('#touchField:visible')
  pose=g.evaluate('''()=>[world.dataset.position, touchField.textContent,world.getContext("webgl2").getError(),JSON.parse(localStorage.getItem("house.bedside.1")).assisted]''')
  print(pose,flush=True);res['observations'].append(pose);assert pose[2:]==[0,False]
 seed='crossing'
 h=105
 for ch in seed:h=((h^ord(ch))*16777619)&0xffffffff
 sign=1 if h&1 else -1
 at(sign*2.76,5.19)
 g.keyboard.press('f');g.wait_for_selector('[data-field="craft"]')
 g.locator('[data-field="craft"]').click();g.locator('[data-field="try0"]').click()
 assert g.locator('[data-field="try1"]').is_visible()
 g.locator('[data-field="try1"]').click()
 at(-sign*2.54,-3.90+1.09)
 g.keyboard.press('f');g.wait_for_function("JSON.parse(localStorage.getItem('house.bedside.1')).country.done[2]!==undefined")
 assert '2' in g.evaluate("JSON.parse(localStorage.getItem('house.bedside.1')).country.done")
 g.keyboard.press('Home')
 g.wait_for_selector('[data-portal="3"]',state='attached')
 g.wait_for_function('Math.abs(+world.dataset.position.split(",")[0])<.01')
 # Complete an actual unassisted forward crossing. Release only on the other side.
 g.keyboard.down('w')
 try:g.wait_for_selector('#house[data-room="3"]',timeout=165000)
 finally:g.keyboard.up('w')
 out=g.evaluate('''()=>[house.dataset.room,world.dataset.position,world.getContext('webgl2').getError()]''')
 print(out,flush=True);res['walked']=out;assert out[0]=='3' and out[-1]==0 and not res['errors']
 (base/'evidence/bedside-field.json').write_text(json.dumps(res,indent=1));b.close()
copy.unlink()
