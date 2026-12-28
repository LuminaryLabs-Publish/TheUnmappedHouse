import {floorplan,schoolItems} from './architecture.js'
import {createSequence,hashSeed,createSeededRandom,shuffleSeeded} from '../vendor/monarch.js'
import {families,index} from './catalog.js'
export {families,index}
const slots=['glass','window','left','desk','right']
export const signs=[
 ['A door in the glass','A red door stands where there is no wall.','Look for a tiny, lit doorway.'],
 ['Borrowed time','The hands move backwards.','Watch the direction of the clock hands.'],
 ['Returning rain','Drops of rain are climbing back into the clouds.','Find the water falling upwards.'],
 ['An open eye','Something here blinks when I look away.','Watch for a slow blink.'],
 ['The second moon','The moon has followed me indoors.','Find the crescent inside the room.'],
 ['Unwritten letters','The pages of my notebook are escaping.','Look for paper folding in midair.'],
 ['A hole in the sky','A little sky is turning inside the house.','Look for stars in orbit.'],
 ['Coming unstitched','A red thread is sewing the air shut.','Find the moving stitches.'],
 ['The lost key','The key turns in a lock I cannot see.','Look for a floating brass key.'],
 ['Wrong reflection','A white moth is flying through solid matter.','Watch for wings passing through an object.']
]
export const names={glass:'mirror',window:'window',shelf:'bookcase',cabinet:'cabinet',locker:'locker',desk:'writing desk',bed:'bed',piano:'piano',table:'table',bench:'bench',altar:'altar',sofa:'sofa',stove:'stove',plant:'fern',tank:'aquarium',bath:'bathtub',counter:'counter',clock:'longcase clock',canvas:'easel',rack:'display rack',crate:'trunk',chair:'armchair',cot:'cot',organ:'organ',machine:'machine',loom:'loom',statue:'statue',telescope:'telescope',radio:'radio',bottles:'medicine chest',globe:'globe',vase:'vase',candle:'candelabrum',books:'journal',flowers:'flowers'}
export const choose=(list,n)=>list[(n>>>0)%list.length]
const code=(d,s)=>hashSeed([d.seed,d.id,s,d.tune[s]??0].join('/'))
const streams=(d,s)=>createSeededRandom(code(d,s))
const mod=(x,n)=>((x%n)+n)%n
const word=(n,dimension)=> (hashSeed('plan'+n+':'+dimension)%1000)/1000
const plans=['books','vase','globe','candle','flowers']
const side=['shelf','cabinet','locker','clock','rack','bottles']
export function models(id) {
 const r=index[id]
 const secondary=side.filter(k=>k!==r.type)
 return [r.family===1?'locker':r.plan%4===0?r.left:choose(secondary,id+Math.floor(r.plan/4)),plans[r.plan%5],r.type].map((kind,j)=>({
    kind,serial:id*3+j,variant:(id+j*7)%11,panels:2+((r.plan+j)%4),scale:0.9+word(id,j)*.17,trim:word(id,10+j),feet:word(id,20+j)
 }))
}
const operations={
 architecture(d){
  if(!Number.isInteger(d.id)||!index[d.id])throw RangeError('Unknown room')
  const p=index[d.id],r=streams(d,'shell'),scheme=floorplan(p)
  // Seeded trim and height are independent of the authored plan.
  if(d.id===0){
   scheme.width=10.45+.65*r.next();scheme.height=4.65+.65*r.next();scheme.bays=3;scheme.wall=-2.45-.35*r.next()
  }else if(d.id!==20)scheme.height+=r.next()*.14
  return {...d,...p,house:families[p.family].name,shell:scheme}
 },
 objects(d){return {...d,models:models(d.id),detail:code(d,'objects')}},
 interior(d){
  const {side:s,wall:w,offset:o}=d.shell
  const [l,t,r]=d.models,drift=streams(d,'interior').next()*.14
  // Ground and wall anchor, nonoverlapping footprint, then viewpoint for inspection.
  const loc=(kind,x,z,width,depth,y,front)=>({kind,name:names[kind],x:x*s,z,width,depth,at:[x*s,y,front]})
  return {...d,items:d.shell.shape==="arcade"?schoolItems(d.shell,loc,d.models):[
   loc('glass',o,w+.29,1.67,.54,1.92,w+.4),
   loc('window',-2.07+o,w+.19,2.16,.36,2.6,w+.27),
   loc(l.kind,-4.08,w+.58,1.51,.96,1.62,w+1.08),
   loc(t.kind,-2.43+drift,.58+.12*(d.plan%3),1.68,1.09,1.24,.91),
   loc(r.kind,2.57+o,-.69,2.76,3.26,['bed','cot','bath','bench','sofa','chair','table','altar'].includes(r.kind)?.92:1.48,.48)
  ]}
 },
 materials(d){return {...d,palette:d.id===0&&!d.tune.paint?0:(code(d,'paint')+d.family)%8,pattern:code(d,'pattern')%6,grain:code(d,'surface')}},
 atmosphere(d){return {...d,weather:code(d,'weather')%4,light:.88+streams(d,'light').next()*.3}},
 anomaly(d){
  const rule=d.force??(d.intro?0:(d.id*73+code(d,'haunting'))%250)
  if(!Number.isInteger(rule)||rule<0||rule>=250)throw RangeError('Unknown haunting')
  const sign=Math.floor(rule/25),source=Math.floor(rule/5)%5,destination=rule%5
  return {...d,rule,source,destination,sign,clue:signs[sign]}
 },
 interaction(d){
  // Five possible sources and five destinations per sign. A self-loop asks for a second look.
  const same=d.source===d.destination, target=d.items[d.destination].name
  const chapter=Math.floor((d.depth%500)/100)
  const hidden=chapter>0&&!same
  const clues=['Look into your own eyes.','Follow the rain to its source.',d.family===1?'Check the tall doors opposite the rain.':'A tall shadow beside the rain.','Find the ink under the lamp.','Go across the mirror from the little desk.']
  const riddles=[
   'Where do you find a face that moves when you do?',
   'What keeps the storm outside without hiding it?',
   d.family===1?'A tall keeper faces the windows.':'A tall keeper stands guard beside the rain.',
   'Leave a note where the lamp warms the page.',
   'Leave the window behind. Cross the glass to the far side.'
  ]
  const instruction=hidden?(chapter>=3?riddles:clues)[d.destination]:same?'Look again at the '+target+'.': 'The '+target+' is answering. Touch it.'
  const path=d.intro?[0]:[d.source,d.destination]
  return {...d,path,instruction,hidden,chapter,labels:d.items.map(i=>i.name)}
 },
 audio(d){return {...d,audio:{pan:d.items[d.source].x/5,drip:0.4+streams(d,'sound').next()*1.5,wind:125+code(d,'sound')%255}}},
 integration(d){return {...d,key:[1,d.seed,d.id,d.rule,Number(d.intro)].join('.'),entry:d.title,exit:'glass'}},
 validate(d){const errors=validate(d);if(errors.length)throw Error(errors.join('; '));return d},
 inspect({room:r,state:s,slot:k}){
  if(!Number.isInteger(k)||!r.items[k]||s.key!==r.key||s.open)return {room:r,state:s,event:'ignored'}
  let match=k===r.path[s.step],step=s.step+Number(match),open=step===r.path.length
  return {room:r,state:{...s,step,open,seen:[...new Set([...s.seen,k])]},event:open?'open':match?'found':'look',slot:k}
 },
 remember({room:r,state:s,event,slot}){
  if(event==='ignored')return {state:s,event}
  const line=event==='open'?r.clue[1]+' The mirror opens.':event==='found'?r.clue[1]+' '+r.instruction:
   ['The glass is cold. My reflection is a moment late.','Rain on the outside. My breath on the inside.','Someone left a mark here, years before I was born.','A faint smell of ink and damp paper.','I almost remember this place.'][slot]
  const response=event==='look'&&s.step?line+' '+r.instruction:line
  return {state:{...s,line:response,log:[...s.log,response].slice(-6)},event}
 }
}
export const initial=r=>({key:r.key,open:false,step:0,log:[],line:'',seen:[]})
export function validate(d){
 let errors=[]
 if(d.items.length!==5||new Set(d.labels).size!==5)errors.push('anchors')
 for(const [k,a] of d.items.entries()){
  if(!a.name||!a.at.every(Number.isFinite)||Math.abs(a.x)+a.width/2>d.shell.width/2||a.z-a.depth/2<d.shell.wall-.001)errors.push('extent '+k)
  for(const b of d.items.slice(0,k))if(Math.abs(b.x-a.x)<(a.width+b.width)*.5&&Math.abs(b.z-a.z)<(a.depth+b.depth)*.5)errors.push('collision')
 }
 if(!d.path.every(i=>d.items[i])||d.path[0]!==d.source||d.path.at(-1)!==d.destination||d.exit!=='glass')errors.push('exit')
 return errors
}
async function documentSource(name){
 let url=new URL('../../factories/'+name+'.nexus',import.meta.url)
 return JSON.parse(url.protocol==='file:'&&typeof window==='undefined'?await (await import('node:fs/promises')).readFile(url,'utf8'):await (await fetch(url)).text())
}
export const runtime=createSequence({resolve:id=>{
 const run=operations[id.replace(/^house\./,'')]
 if(run&&Object.values(operations).includes(run))return {id,version:'1',fingerprint:'house.1.'+id,inputs:{data:'object'},outputs:{data:'object'},execute:({data})=>({data:run(data)})}
}})
export const roomFactory=runtime.prepare(await documentSource('room'))
const inspection=runtime.prepare(await documentSource('inspect'))
export const params=(id,seed,opts={})=>({data:{id,seed:String(seed),depth:0,tune:{},intro:false,...opts}})
export async function make(id,seed,opts){return (await roomFactory.run(params(id,seed,opts))).data}
export async function act(room,state,slot){return (await inspection.run({data:{room,state,slot}})).data}
export function itinerary(seed,cycle=0){
 const rng=createSeededRandom(seed+'/route/'+cycle)
 // Each 25-room gallery uses each family once. Bookends anchor the story and
 // keep the last family of a map distinct from the first family of the next.
 const order=families.map((f,i)=>{
  const ids=f.rooms.map((_,j)=>i*20+j)
  if(i<4)return [ids[0],...shuffleSeeded(rng,ids.slice(1))]
  if(i===24)return [...shuffleSeeded(rng,ids.slice(0,-1)),ids.at(-1)]
  return shuffleSeeded(rng,ids)
 })
 const deck=[]
 for(let k=0;k<20;k++){
  const first=k===0?[0,2,1,3]:[],last=k===19?[24]:[]
  let middle=shuffleSeeded(rng,order.map((_,i)=>i).filter(i=>!first.includes(i)&&!last.includes(i)))
  if(!first.length&&middle[0]===Math.floor(deck.at(-1)/20))middle.push(middle.shift())
  for(const family of [...first,...middle,...last])deck.push(order[family][k])
 }
 return deck
}
export {slots}
