"""Measure and compare a direct and a speculative render of the same bedroom.
Times include scheduling and resource preparation. This is a still, not an FPS test.
"""
import json, os
from playwright.sync_api import sync_playwright

url = os.getenv("GAME_URL", "http://127.0.0.1:8128/")
proxy = {"server":os.environ["HTTPS_PROXY"]} if url.startswith("https:") and os.getenv("HTTPS_PROXY") else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv('CHROME'), proxy=proxy,
        args=['--no-sandbox','--disable-webgl','--disable-accelerated-2d-canvas'])
    page = b.new_page(viewport={'width':960,'height':540}, reduced_motion="reduce")
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    # No game preload competing with the experiment.
    page.goto(url+'src/vendor/NEXUS-LICENSE.txt')
    result = page.evaluate("""async base=>{
      const load=path=>import(new URL('src/monarch/'+path+'.js',base))
      const [{gallery},{studio},{make}]=await Promise.all(['gallery','stage','house'].map(load))
      const canvas=()=>document.createElement('canvas'),a=canvas(),b=canvas()
      const worker=gallery(a,960),direct=studio(b,960),timings=[]
      let first,display,last
      for(let i=0;i<6;i++){
        const room=await make(0,'crossing/'+i,{intro:true}),start=performance.now()
        display=await worker.load(room)
        timings.push(Math.round(performance.now()-start))
        if(i===0)first=room
        if(display.diagnostics.backend!=='wasm'||display.diagnostics.abiVersion!==2||
           display.diagnostics.abortedTransactions!==0||display.diagnostics.serial!==i+1)
           throw Error('wrong provider or transaction failure')
      }
      const pixels=c=>c.getContext('2d').getImageData(0,0,960,540).data
      const snapshot=pixels(a)
      worker.prepare(first)
      const compare=await direct.load(first)
      const untouched=pixels(a).every((v,i)=>v===snapshot[i])
      const begin=performance.now()
      last=await worker.load(first)
      const handoff=performance.now()-begin
      const A=pixels(a),B=pixels(b)
      let sum=0,changed=0
      for(let i=0;i<A.length;i++){
        sum+=Math.abs(A[i]-B[i])
        if(A[i]!==snapshot[i])changed++
      }
      direct.dispose()
      return {timesMs:timings,afterDirectRenderWaitMs:+handoff.toFixed(2),untouched,changed,
       meanChannelDifference:sum/A.length,heapBytes:display.diagnostics.runtimeHeapBytes,
       delivery:a.dataset.delivery,renderer:a.dataset.renderer,triangles:last.triangles,
       sameProjection:JSON.stringify(last.anchors)===JSON.stringify(compare.anchors)}
    }""", url)
    print(json.dumps(result))
    assert result['renderer']=='NexusGL' and result['delivery']=='worker'
    assert result['untouched'] and result['changed']>500 and result['sameProjection']
    assert result['meanChannelDifference']<1 and not errors, errors
    b.close()
