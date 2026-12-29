from browser import *
import hashlib,json
path=pathlib.Path(sys.argv[1]).resolve() if len(sys.argv)>1 else base/'game.html'
assert path.read_bytes()==(base/'game.html').read_bytes()
report={'source':hashlib.sha256(path.read_bytes()).hexdigest(),'external':[],'errors':[]}
with sync_playwright() as p:
 b=launch(p)
 g=b.new_page(viewport={'width':1000,'height':563},reduced_motion='reduce')
 g.set_default_timeout(120000)
 g.context.set_offline(True)
 g.on('pageerror',lambda e:report['errors'].append(str(e)))
 g.on('request',lambda r:report['external'].append(r.url) if r.url.startswith(('https:','http:')) else None)
 g.goto(path.as_uri())
 g.wait_for_selector('#house[data-depth="0"]')
 g.wait_for_selector('#world[data-decor][data-frame]')
 assert not g.locator('#pass').count()
 initial=g.evaluate("""()=>{const c=document.querySelector('#world'),gl=c.getContext('webgl2');gl.finish();
 return {buttons:[...document.querySelectorAll('header button')].map(b=>b.id),entryUI:document.querySelector('#line').textContent,assisted:document.querySelector('#assisted').checked,choices:document.querySelectorAll('#verbs button').length,targets:document.querySelectorAll('#targets button:not([hidden])').length,layer:c.dataset.decor,renderer:c.dataset.renderer,gl:gl.getError(),frame:c.dataset.frame}}""")
 assert not any(initial[k] for k in ['entryUI','assisted','choices','targets','gl'])
 assert initial['renderer']=='NexusGL' and set(initial['buttons'])=={'book','sound'}
 assert not g.locator('#hint').is_visible() and not g.locator('#number').is_visible()
 g.keyboard.press('g')
 g.wait_for_timeout(240)
 assert g.locator('#house').get_attribute('data-travel')!='true'
 g.keyboard.press('h');g.wait_for_function("document.querySelector('#line').textContent.length>0")
 report['firstHint']=g.locator('#line').text_content()
 assert 'dresser' not in report['firstHint'].lower()
 g.keyboard.press('h')
 report['requestedDirection']=g.locator('#line').text_content()
 assert 'dresser' in report['requestedDirection'].lower()
 g.keyboard.press('n');g.wait_for_selector('#notes[open]')
 assert g.locator('#assisted').is_visible()
 assert g.locator('#hint').is_visible()
 g.keyboard.press('Escape');g.wait_for_selector('#notes',state='hidden')
 g.reload();g.wait_for_selector('#house[data-depth="0"]')
 assert not g.locator('#line').text_content()
 assert not report['errors'] and not report['external']
 report.update(opening=initial,reloaded=True,offline=True)
 print(report)
 (base/'evidence/bedside-quiet.json').write_text(json.dumps(report,indent=2))
 b.close()
