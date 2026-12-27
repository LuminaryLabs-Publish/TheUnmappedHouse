import {make,act,itinerary,initial,index} from '../src/monarch/house.js'
import assert from 'node:assert/strict'
import {scenes} from '../src/story-data.js'
let last=null
for(let k=0;k<100;k++){
 const d=itinerary('memory',k)
 assert.equal(new Set(d).size,500)
 assert.notEqual(d[0],last)
 assert.equal(index[d[0]].title,'The Rain Bedroom')
 assert.deepEqual(d.slice(1,4).map(i=>index[i].title),scenes.map(s=>s.title))
 for(let n=0;n<20;n++)assert.equal(new Set(d.slice(n*25,n*25+25).map(i=>index[i].family)).size,25)
 last=d.at(-1)
 assert.equal(index[last].title,'The Way Home')
}
for(let n=0;n<250;n++){
 const r=await make(n,'arc',{force:n,depth:n+200})
 const f=(await act(r,initial(r),r.source)).state
 const after=(await act(r,f,(r.destination+1)%5)).state
 assert(!after.open&&after.line.includes(r.instruction)&&after.step===1)
 assert((await act(r,after,r.destination)).state.open)
 const next=await make(n+1,'arc')
 assert.equal((await act(next,f,0)).event,'ignored')
}
console.log('100 cycles, 2000 complete family sets, 250 clue repairs and stale room rejection passed')
