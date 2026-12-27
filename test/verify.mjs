import {make,act,initial,validate,itinerary,index,families,models} from '../src/monarch/house.js'
import assert from 'node:assert/strict'
assert.equal(index.length,500)
assert.equal(families.length,25)
assert(families.every(f=>f.rooms.length===20))
assert.equal(new Set(index.map(x=>x.title)).size,500)
const recipes=index.flatMap((_,i)=>models(i))
assert.equal(new Set(recipes.map(({serial,...m})=>JSON.stringify(m))).size,1500)
const rooms=Array(500).fill(0),rules=Array(250).fill(0),seeds=new Set(),quick=process.argv.includes('--quick')
let n=0,actions=0
for(let k=0;k<(quick?1:20);k++){
 const seed='atlas-'+k,deck=itinerary(seed,k%2)
 assert.equal(new Set(deck).size,500)
 assert.deepEqual(deck,itinerary(seed,k%2))
 assert.equal(deck[0],0);assert.equal(deck.at(-1),499)
 for(let i=0;i<500;i++){
  const id=deck[i],key=seed+'/'+(500*(k%2)+i),opts={intro:k%2===0&&i===0,depth:500*(k%2)+i}
  assert.notEqual(index[id].family,index[deck[(i+499)%500]].family)
  const r=await make(id,key,opts)
  assert.deepEqual(validate(r),[])
  assert.deepEqual(await make(id,key,opts),r)
  assert(Math.abs(r.audio.pan)<=1)
  if(k===0){
   const painted=await make(id,key,{...opts,tune:{paint:3,light:1,sound:2}})
   for(const field of ['items','models','shell','rule','path'])assert.deepEqual(r[field],painted[field])
   assert.notEqual(r.light,painted.light)
  }
  let st=initial(r)
  let wrong=await act(r,st,(r.source+1)%5);actions++
  assert(!wrong.state.open&&wrong.event==='look'&&wrong.state.step===0)
  st=wrong.state
  for(const target of r.path){
   st=(await act(r,structuredClone(st),target)).state;actions++
  }
  assert(st.open)
  assert.equal((await act(r,st,r.source)).event,'ignored');actions++
  rooms[id]++;rules[r.rule]++;n++;seeds.add(key)
 }
}
assert.equal(n,seeds.size)
assert.equal(Math.min(...rooms),quick?1:20)
if(!quick)assert(Math.min(...rules)>0)
console.log(JSON.stringify({uniqueSeeds:n,distinctRooms:rooms.filter(Boolean).length,seedsPerRoom:rooms[0],distinctRecipes:recipes.length,anomalyCombinations:rules.filter(Boolean).length,minPerCombination:Math.min(...rules),routes:n/500,actions,deterministicReplays:n,layerIsolation:500,failures:0}))
