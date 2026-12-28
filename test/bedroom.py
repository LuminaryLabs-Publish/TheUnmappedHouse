"""Walk, turn and restore the actual WebGL2 context. Inspect the projected mirror after recovery."""
import os,json
from playwright.sync_api import sync_playwright
url=os.getenv("GAME_URL","http://127.0.0.1:8128/")
proxy={"server":os.environ["HTTPS_PROXY"]} if url.startswith("https:") and os.getenv("HTTPS_PROXY") else None
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROME"),proxy=proxy,
        args=["--no-sandbox","--disable-accelerated-2d-canvas","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":960,"height":540},reduced_motion="reduce",has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(20000)
    page.goto(url,wait_until="domcontentloaded")
    page.wait_for_selector('[data-room="0"]')
    assert page.get_attribute('#world','data-delivery')=='webgl2'
    def state():
        return page.evaluate("""()=>{
          const c=document.createElement('canvas'); c.width=48;c.height=27
          const ctx=c.getContext('2d');ctx.drawImage(world,0,0,48,27)
          const pixels=ctx.getImageData(0,0,48,27).data
          const btn=document.querySelector('[data-slot="0"]').getBoundingClientRect()
          return {eye:world.dataset.position,frame:+world.dataset.frame,mirror:Math.round(btn.x+btn.width/2),
            width:world.width,rgb:pixels.reduce((v,x,i)=>i%4===3?v:Math.imul(v^x,16777619),2166136261)}
        }""")
    home=state()
    page.keyboard.down("d")
    page.wait_for_function("x=>Math.abs(Number(world.dataset.position.split(',')[0])-x)>.69",arg=float(home['eye'].split(',')[0]))
    page.keyboard.up("d")
    page.wait_for_timeout(750)
    moved=state()
    assert home["eye"]!=moved["eye"] and abs(home["mirror"]-moved["mirror"])>20 and home["rgb"]!=moved["rgb"]
    page.keyboard.down("ArrowRight")
    page.wait_for_function("()=>document.querySelector('[data-slot=\"0\"]').getBoundingClientRect().x < -10")
    page.keyboard.up("ArrowRight")
    page.wait_for_timeout(650)
    turned=state()
    assert turned["rgb"]!=moved["rgb"]
    page.locator("#centre").tap()
    page.wait_for_function("home=>world.dataset.position===home",arg=home['eye'])
    page.wait_for_timeout(850)
    reset=state()
    assert reset["rgb"]==home["rgb"] and reset["mirror"]==home["mirror"], (home,reset)
    page.evaluate("window.loss=world.getContext('webgl2').getExtension('WEBGL_lose_context'); loss.loseContext()")
    page.wait_for_selector('#view[inert]')
    page.wait_for_timeout(450)
    page.evaluate("loss.restoreContext()")
    page.wait_for_selector('#view:not([inert])')
    restored=state()
    assert restored["rgb"]==home["rgb"] and restored['frame']>reset["frame"]
    page.locator('[data-slot="0"]').tap()
    page.wait_for_selector('#pass')
    assert not errors,errors
    print(json.dumps(dict(home=home,strafe=moved,turn=turned,reset=reset,restore=restored,solved=True,errors=errors)))
    b.close()
