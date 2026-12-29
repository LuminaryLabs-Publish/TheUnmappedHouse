from browser import *
import hashlib,json
with sync_playwright() as p:
 b=launch(p);g=b.new_page(viewport=dict(width=390,height=844),has_touch=True,reduced_motion='reduce')
 g.set_default_timeout(90000)
 errors=[];g.on('pageerror',lambda err:errors.append(str(err)))
 g.goto((base/'game.html').as_uri())
 g.wait_for_selector('#house[data-depth="0"]')
 assist(g,True)
 g.wait_for_selector('#house[data-depth="1"]')
 g.wait_for_function('Number(document.querySelector("#world").dataset.position.split(",")[2])<1.86')
 def snap(name):
  g.wait_for_timeout(350)
  d=g.locator('#world').evaluate('e=>{let gl=e.getContext("webgl2");gl.finish();return [e.dataset.position,e.dataset.yaw,e.dataset.delivery,gl.getError()]}')
  print(name,d,flush=True);g.screenshot(path='qa/'+name+'.jpg');return d
 west=snap("portrait")
 g.locator('#turnAround').tap()
 g.wait_for_function('Math.cos(Number(document.querySelector("#world").dataset.yaw))<-.98')
 bedroom=snap("portrait_reverse")
 assert west[0]==bedroom[0] and west[2]==bedroom[2]=='webgl2' and west[3]==bedroom[3]==0 and not errors
 (base/'evidence/bedside-touch.json').write_text(json.dumps(dict(source=hashlib.sha256((base/'game.html').read_bytes()).hexdigest(),touch=True,viewport=[390,844],columns=['eye','yaw','delivery','glError'],inward=west,outward=bedroom,errors=errors),indent=2))
 b.close()
