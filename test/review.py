"""Replay school, entry, five chapters, ending and next cycle from fresh storage.
Checkpoints are independent probes, not a substitute for the full journey test.
"""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv("GAME_URL", "http://127.0.0.1:8128/")
name = sys.argv[1]
mode = int(name[-1])
seed = "review-" + name
path = Path(os.getenv("CAPTURES", "../captures")) / name
path.mkdir(exist_ok=True, parents=True)
errors, frames, records = [], [], []
proxy = {"server": os.environ["HTTPS_PROXY"]} if url.startswith("https:") and os.getenv("HTTPS_PROXY") else None
viewport = {"width": 800, "height": 450}
if name in ("P3", "A1"):
    viewport = {"width": 1280, "height": 720}
elif name in ("P4", "A2"):
    viewport = {"width": 390, "height": 844}

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME"), proxy=proxy,
        args=["--no-sandbox","--disable-accelerated-2d-canvas"]+(["--disable-webgl"] if name=="P4" else ["--enable-unsafe-swiftshader","--use-angle=swiftshader"]))
    page = browser.new_page(viewport=viewport, has_touch=True, reduced_motion="reduce" if mode != 3 else "no-preference")
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text[:200]) if e.type == "error" or "GL_INVALID" in e.text or "WebGL: INVALID" in e.text else None)
    page.set_default_timeout(45000)
    def capture(key):
        # Wait for a presented world. The GPU can still be rendering after submission.
        page.wait_for_function("""()=>{
          const c=document.createElement('canvas'),a=document.querySelector('#stage canvas, #world')
          c.width=48;c.height=27
          const t=c.getContext('2d');t.drawImage(a,0,0,48,27)
          return t.getImageData(0,0,48,27).data.some((v,i)=>i%4!==3&&v>96)
        }""")
        page.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))")
        page.screenshot(path=path / (key + ".png"))
        frames.append(key)
    def action(locator):
        if mode == 4 or name == "A2":
            locator.tap()
        elif mode == 5 or name == "A3":
            locator.press("Enter")
        else:
            locator.click()
    page.goto(url + "prologue.html", wait_until="domcontentloaded")
    for i in range(3):
        page.wait_for_selector(".inspect-button")
        assert page.get_attribute("#stage canvas", "data-renderer") == "NexusGL"
        page.wait_for_function("()=>getComputedStyle(document.querySelector('#interlude')).opacity==='0'")
        capture("school-" + str(i))
        for j in range(3):
            action(page.locator(".inspect-button").nth(j))
        page.wait_for_selector("#interlude.open")
        action(page.locator("#continue-button"))
    page.wait_for_selector('[data-room="0"]')
    page.keyboard.press("n")
    assert "9 clues" in page.inner_text("#history")
    page.keyboard.press("Escape")
    depths = [0, 99, 199, 299, 399, 499]
    if mode == 2:
        depths[1:5] = [41, 155, 247, 354]
    for depth in depths:
        page.evaluate("""([seed,depth,motion])=>localStorage.setItem('unmapped-house.v2',
            JSON.stringify({version:2,depth,seed,motion,memo:[]}))""", [seed,depth,mode != 3])
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("[data-room]")
        assert page.get_attribute("#world", "data-renderer") == "NexusGL"
        delivery = page.get_attribute("#world", "data-delivery")
        assert delivery == ("wasm" if name == "P4" else "webgl2")
        action(page.locator("#sound"))
        assert page.get_attribute("#sound", "aria-pressed") == "true"
        capture("room-%03d" % (depth+1))
        route = []
        for step in range(1 if depth == 0 else 2):
            page.keyboard.press("h")
            slot = page.evaluate("""()=>[...document.querySelectorAll('[data-slot]')].find(
              b=>document.querySelector('#line').textContent.toLowerCase().endsWith(' '+b.textContent.toLowerCase()+'.'))?.dataset.slot""")
            assert slot is not None, (depth, step, page.inner_text("#line"))
            if not step:
                action(page.locator('[data-slot="%d"]' % ((int(slot)+1)%5)))
                assert page.is_hidden("#pass")
            action(page.locator('[data-slot="%s"]' % slot))
            page.wait_for_function("n=>JSON.parse(localStorage.getItem('unmapped-house.v2')).state?.step===n", arg=step+1)
            route.append(int(slot))
        page.wait_for_selector("#pass")
        if depth == 0:
            page.reload(wait_until="domcontentloaded")
            page.wait_for_selector("#pass:focus")
        if depth == 499:
            assert "GO HOME" in page.inner_text("#pass").upper()
        action(page.locator("#pass"))
        page.wait_for_function("""d=>{const s=JSON.parse(localStorage.getItem('unmapped-house.v2'));return s.depth===d&&!!s.state}""",arg=depth+1)
        page.keyboard.press("n")
        assert page.locator("#leaves li").count() == (depth+1)//100
        page.keyboard.press("Escape")
        records.append([depth+1,route,delivery])
        print(name, records[-1], flush=True)
    assert page.get_attribute("#house", "data-room") == "0"
    capture("room-501")
    assert not errors, errors
    browser.close()
print(json.dumps(dict(review=name,seed=seed,viewport=viewport,schoolClues=9,records=records,returnRoom=501,captures=len(frames),errors=errors)))
