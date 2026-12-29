from browser import *
import json,traceback
steps=int(sys.argv[1]) if len(sys.argv)>1 else 500
name=sys.argv[2] if len(sys.argv)>2 else 'walk'
start=int(sys.argv[3]) if len(sys.argv)>3 else 0
seed=sys.argv[4] if len(sys.argv)>4 else 'crossing'
where=sys.argv[5] if len(sys.argv)>5 else 'game.html'
dst=base/'qa'/name;dst.mkdir(exist_ok=True)
# Observe only public-facing story text and actions. No path, answer or factory access.
script=r"""async(pos)=>{
 const qs=x=>document.querySelector(x),text=()=>qs('#line').textContent, stage=qs('#house');
 if(!qs('#assisted').checked){
   qs('#book').click();if(!qs('#assisted').checked)qs('#assisted').click();qs('#close').click()
 }
 const all=()=>[...document.querySelectorAll('#verbs [data-verb]')];
 async function settle(cond){
   let end=performance.now()+75000;
   while(!cond()){
    if(performance.now()>end)throw Error('missed transition '+text()+' / '+qs('#verbs').innerText);
    await new Promise(r=>setTimeout(r,8))
   }
 }
 const click=async i=>{
   const btn=all()[i];if(!btn)throw Error('missing control '+i+' '+text());
   btn.click();for(let i=0;i<80&&btn.isConnected;i++)await Promise.resolve();
   if(btn.isConnected)await settle(()=>!btn.isConnected)
 };
 let id=Number(stage.dataset.room),name=qs('#name').textContent;
 if(pos===0){
 document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG',bubbles:true}));await settle(()=>stage.dataset.depth==='1'&&stage.dataset.travel==='false');return {pos,id,name}}
 if(qs('#notes').open)qs('#close').click();
 for(let j=0;j<10;j++){
   let btn=qs('.examine[data-slot="'+j%5+'"]');if(!btn)break;btn.click();
   for(let i=0;i<48&&btn.isConnected;i++)await Promise.resolve();
 }
 if(stage.dataset.step!='0'||qs('#pass'))throw Error('inspection bypass');
 await click(0);const prior=text();await click(0);
 qs('#describe')?.click();const line=text(),labels=all().map(b=>b.textContent);
 const posOf=(s)=>['I','II','III'].indexOf(s);
 const nums=s=>[...s.matchAll(/\b(I{1,3})\b/g)].map(m=>posOf(m[1]));
 let keys=nums(line), seq=[];
 if(line.includes('Turn the pointer')){
  let [to,from]=keys;seq=to===from?[2]:[(to-from+3)%3===1?1:0,2];
 }else if(line.includes('Disconnect'))seq=[0,1,2].filter(k=>k!==keys[0]);
 else if(line.includes('mark on')||line.includes('Touch its old'))seq=[nums(prior).at(-1),keys[0]];
 else if(line.includes('seen from behind'))seq=[keys[0],labels.length-1-keys[0]];
 else if(line.includes('from the back'))seq=keys.reverse();
 else if(keys.length)seq=keys;
 else{
  const wd=line.match(/\b(left|centre|right|near|middle|far)\b/i)?.[0].toLowerCase();
  const choices=labels.length===2?['left','right']:line.includes('pane')?['near','middle','far']:['left','centre','right'];
  seq=[choices.indexOf(wd)];
 }
 for(const k of seq)await click(k);
 if(stage.dataset.step!=='3')throw Error('failed evidence '+JSON.stringify({pos,id,line,labels,seq,now:text()}));
 await click(0);if(stage.dataset.step!=='4')throw Error('puzzle did not unlock');
 document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG',bubbles:true})); await settle(()=>Number(stage.dataset.depth)===pos+1&&stage.dataset.travel==="false");
 return {pos,id,name,line,seq,delivery:qs('#world').dataset.delivery,triangles:Number(qs('#world').dataset.triangles)}
}"""

with sync_playwright() as p:
 b=launch(p);page=get(b,stage=where,dep=start,w=800,h=450)
 with (dst/'journey.jsonl').open('w') as f:
  for pos in range(start,start+steps):
   if pos%100==0 or pos in (1,2,20,60,499):page.screenshot(path=str(dst/f'{pos}.jpg'))
   data=page.evaluate(script,pos);f.write(json.dumps(data)+'\n');f.flush()
   if pos%25==0:print(pos,data['name'],flush=True)
  if start+steps==500:
   page.screenshot(path=str(dst/'kitchen.jpg'));page.locator('#book').click();page.wait_for_selector('#notes[open]');print('home',page.locator('#map').inner_text())
   page.screenshot(path=str(dst/'home.jpg'))
 b.close()
