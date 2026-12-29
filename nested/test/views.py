from browser import *
from PIL import Image
import json,hashlib
label=sys.argv[1];out=base/'qa'/label;out.mkdir(exist_ok=True)
with sync_playwright() as pp:
 b=launch(pp);rows=[]
 for d in map(int,sys.argv[2:]):
  page=get(b,'game.html',d,w=880,h=495);page.wait_for_timeout(950)
  name=str(d).zfill(2);page.screenshot(path=out/(name+'.jpg'),quality=89)
  state=page.evaluate("""()=>[house.dataset.room,world.dataset.frame,world.dataset.renderer,document.querySelectorAll('[data-site]').length,localStorage.getItem('house.bedside.1')?.length]""")
  print(name,state,flush=True);rows.append(state);page.close()
 b.close();(out/'states.json').write_text(json.dumps(rows))
