import {make,act,initial,itinerary,index} from './house.js'
import {gallery} from './gallery.js'
import {haunt} from './haunt.js'
import {createEventSurface,hashSeed} from '../vendor/monarch.js'
import {Sound} from './audio.js'
import {scenes} from '../story-data.js'
const $=id=>document.getElementById(id), audio=new Sound(),key='unmapped-house.v2',oldKey='the-unmapped-house.stage-prototype.v1'
const input=createEventSurface({kind:'event',name:'inspect'})
let store=true,archive=0
function read(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
function blank(seed){return {version:2,seed,depth:0,state:null,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,memo:[]}}
function validState(st,r){
 if(!st||st.key!==r.key||!Number.isInteger(st.step)||st.step<0||st.step>r.path.length||st.open!==(st.step===r.path.length))return false
 if(typeof st.line!=='string'||!Array.isArray(st.log)||!st.log.every(x=>typeof x==='string')||!Array.isArray(st.seen))return false
 return st.seen.length<=5&&st.seen.every(x=>Number.isInteger(x)&&r.items[x])&&r.path.slice(0,st.step).every(i=>st.seen.includes(i))
}
let data=read(key)
if(data?.version!==2||!Number.isSafeInteger(data.depth)||data.depth<0||data.depth>=Number.MAX_SAFE_INTEGER||typeof data.seed!=='string'||!data.seed.trim()||data.seed.length>48||!Array.isArray(data.memo)||!data.memo.every(x=>typeof x==='string'))data=blank('rain-'+Math.random().toString(36).slice(2,8))
archive=read(oldKey)?.clues?.length||0
if(!Number.isFinite(data.volume)||data.volume<0||data.volume>1)data.volume=.75
audio.level(data.volume)
$('volume').value=Math.round(data.volume*100)
$('volume').oninput=()=>{data.volume=Number($('volume').value)/100;audio.level(data.volume);save()}
document.addEventListener('visibilitychange',()=>audio.level(data.volume))
let stage,r,display,busy=true,stop=()=>{},moving=false,deck,cycle=-1
const spans=[[10,42],[15,37],[11.5,28],[19,22],[27,34]]
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{store=false;if(!$('number').textContent.endsWith(' / unsaved'))$('number').textContent+=' / unsaved'}}
function line(str){$('line').textContent=str}
function render(){
 stop();stop=haunt(r,display,data.state,data.motion)
 $('pass').hidden=!data.state.open
 $('pass').firstChild.textContent=data.depth===499?'Go home ':data.depth===500?'Explore again ':'Step through '
 $('targets').inert=data.state.open
 for(let [i,x] of [...$('targets').children].entries())x.setAttribute('aria-label',r.labels[i]+(i===r.source&&!data.state.step?', '+r.clue[1]:'')+(data.state.seen.includes(i)?', inspected':''))
 line(data.state.line||opening())
}
const chapters=['Nara, the library map has a room where our house should be.','The rooms are rearranging themselves behind me.','The walls sound like a school bell.','I remember a house with no front door.','The last page has my name on it.']
const fragments=['Ink gathers on a blank square.','The line becomes a staircase.','A second hand has been drawing alongside mine.','The address on the map is mine.','I can fold the house back into the paper.']
const pages=[
 'The school had no west wing. I drew one in the margin, and the next morning my house was gone.',
 'Every light left burning marks a room that someone still remembers. If I follow them, I might find our door.',
 'The same pencil strokes appear on both sides of the paper. Someone at home is drawing a path back to me.',
 'I turn the page over. A child is asleep at a desk in the library. I recognize my own uniform.',
 'I draw the front door where the blank square was. Mum opens it. The rain has stopped. On my desk, a fresh map waits.'
]
function mapEntry(){
 const mapped=Math.min(5,Math.floor(data.depth/100))
 return (mapped===5?'Home again · Endless map '+(cycle+1):mapped+' of 5 map fragments')+' — '+(pages[mapped-1]||chapters[0])
}
function opening(){
 const n=data.depth%index.length
 if(!data.depth)return 'There is no door behind me. So why can I see one?'
 if(!n)return 'I am home. And yet the mirror holds another house.'
 if(n===499)return 'My address is here. One last mark will put the house back on the map.'
 const named=scenes.find(x=>x.title===r.title)
 if(named)return named.openingText
 return n%100===0?chapters[Math.floor(n/100)]:[
   'The map won’t let me leave until I find what’s wrong.',
   'Something in this room is breaking the rules.',
   'A line of wet ink leads straight into the '+r.house.toLowerCase()+'.',
   'I know this place. At least, I thought I did.',
   'Someone wrote “'+r.title+'” in the margin. The ink is still wet.',
   'Which detail doesn’t belong?',
   'The rooms keep changing. The rain sounds exactly the same.',
   'My pencil has started drawing on its own.'
  ][hashSeed(r.key)%8]
}
function fail(error){
 console.error(error);line('The room could not load. Reload to resume.')
 $('lens').style.opacity=1;busy=false
}
async function load(){
 busy=true;stop()
 try{
  const seq=Math.floor(data.depth/index.length)
  if(cycle!==seq){deck=itinerary(data.seed,seq);cycle=seq}
  const id=deck[data.depth%index.length]
  r=await make(id,data.seed+'/'+data.depth,{intro:data.depth===0,depth:data.depth})
  if(!validState(data.state,r))data.state=initial(r)
  display=await stage.load(r)
  $('lens').style.transform=data.motion?'none':''
  $('name').textContent=r.title
  $('number').textContent='Room '+String(data.depth+1).padStart(3,'0')+'  /  '+r.house
  $('targets').replaceChildren(...display.anchors.map(([x,y],i)=>{
    let b=document.createElement('button'),tag=document.createElement('span')
    b.dataset.slot=i;tag.textContent=r.labels[i];b.append(tag)
    Object.assign(b.style,{left:x/16+'%',top:y/9+'%',width:spans[i][0]+'%',height:spans[i][1]+'%'})
    b.onclick=()=>input.publish(i);return b
  }))
  save();render();$('lens').style.opacity=1;audio.room(r)
  $('house').dataset.room=id;busy=false
  if(data.state.open)$('pass').focus({preventScroll:true})
  // Speculation is a pure factory read, never a route or save mutation.
  const depth=data.depth+1,seed=data.seed,turn=Math.floor(depth/index.length)
  const nextId=(cycle===turn?deck:itinerary(seed,turn))[depth%index.length]
  if($('world').dataset.delivery==='worker'){
   make(nextId,seed+'/'+depth,{depth}).then(next=>{
    if(data.seed===seed&&data.depth===depth-1)stage.prepare(next)
   }).catch(error=>console.warn('Room lookahead skipped',error))
  }
 }catch(e){fail(e)}
}
input.subscribe(async i=>{
 if(busy||data.state.open)return
 busy=true
 try{
  let change=await act(r,data.state,i)
  data.state=change.state
  let memory=scenes.find(s=>s.title===r.title)?.hotspots[[2,1,2,0,1][i]]
  if(memory&&change.event==='look'&&!data.state.step)data.state.line=data.state.log[data.state.log.length-1]=memory.text
  audio.hit(change.event==='look'?132:554,.87,r.items[i].x/5)
  save();render()
  if(change.event==='open')$('pass').focus({preventScroll:true})
 }finally{busy=false}
})
$('pass').onclick=async()=>{
 if(busy||!data.state?.open)return
 busy=true;stop();audio.hit(94,1.2)
 $('lens').style.opacity=.1;$('pass').hidden=true
 data.depth++
 let n=data.depth%index.length
 data.memo=[...data.memo,r.title+' — '+r.clue[0]].slice(-8)
 if(n%100===0){data.memo.push(fragments[(n||index.length)/100-1]);line(pages[(n||index.length)/100-1])}
 data.state=null;save()
 if(!data.motion)await new Promise(res=>setTimeout(res,n%100?390:4900))
 await load()
}
$('hint').onclick=()=>{
 if(!r||busy)return
 line(data.state.open?'The mirror is open. Step through.':data.state.step?r.instruction+' Find the '+r.labels[r.destination]+'.':r.clue[2]+' Check the '+r.labels[r.source]+'.')
}
$('sound').onclick=()=>{
 if(!globalThis.AudioContext){line('Sound is unavailable. Every clue has a visual cue.');return}
 audio.toggle(!audio.on);$('sound').setAttribute('aria-pressed',String(audio.on));if(r)audio.room(r);audio.hit(389,.39)}
$('book').onclick=()=>{
 if(!r||busy)return
 $('history').textContent=data.depth+' rooms mapped. '+(archive?archive+' clues kept from the school notebook.':'')
 $('map').textContent=mapEntry()
 $('fragments').hidden=data.depth<100
 $('leaves').replaceChildren(...pages.slice(0,Math.floor(data.depth/100)).map(t=>{let item=document.createElement('li');item.textContent=t;return item}))
 $('log').replaceChildren(...[...data.memo.filter(Boolean).slice(-4),...data.state.log.slice(-3)].map(t=>{let e=document.createElement('li');e.textContent=t;return e}))
 $('seed').value=data.seed;$('motion').checked=data.motion
 $('saved').textContent=store?'This map saves automatically. A new map replaces this journey.':'Storage unavailable. This session is temporary.'
 $('notes').showModal()
}
$('credits').onclick=()=>{$('staff').hidden=!$('staff').hidden}
$('close').onclick=()=>$('notes').close()
$('motion').onchange=()=>{data.motion=$('motion').checked;save();render();$('lens').style.transform=data.motion?'none':''}
$('travel').onsubmit=e=>{
 e.preventDefault()
 if(!$('seed').value.trim()||!confirm('Replace the current map and start at the bedroom?'))return
 const next=blank($('seed').value.trim());next.motion=data.motion;next.volume=data.volume
 data=next;cycle=-1;$('notes').close();load()
}
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return
 if(e.code==='KeyN')$('notes').open?$('notes').close():$('book').click()
 else if(!$('notes').open&&e.code==='KeyH')$('hint').click()
 else if(!$('notes').open&&e.code==='KeyR'){$('book').click();$('seed').focus()}
})
$('view').onpointermove=e=>{
 if(data.motion||e.pointerType==='touch'||moving)return
 moving=true;requestAnimationFrame(()=>{moving=false
 $('lens').style.setProperty('--dx',(.5-e.clientX/innerWidth)*1.2+'%')
 $('lens').style.setProperty('--dy',(.5-e.clientY/innerHeight)*1.3+'%')
 })
}
$('world').addEventListener('contextlost',()=>{
 stop();$('view').inert=true;$('pass').disabled=true
 line('The image faded. Restoring your room…')
})
$('world').addEventListener('repaint',()=>{
 $('view').inert=false;$('pass').disabled=false
 if(display&&data.state)render()
})
try{stage=gallery($('world'),innerWidth<850?800:1440);await load()}catch(e){fail(e)}
