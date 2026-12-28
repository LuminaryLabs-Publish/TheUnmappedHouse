// Exercise all production room and inspection sequences on the same seed as review.py.
// This deliberately does not count these logic runs as browser renders.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {itinerary,make,act,initial,validate} from '../src/monarch/house.js'
import {view,startPose,canStand} from '../src/monarch/navigation.js'

const pass=process.argv[2]
assert.match(pass,/^(P[1-5]|A[1-3])$/)
const seed='review-'+pass,deck=itinerary(seed),chapters=[],hash=createHash('sha256')
let steps=0,walks=0,wrong=0
assert.equal(new Set(deck).size,500)
for(let depth=0;depth<500;depth++){
 const id=deck[depth],room=await make(id,seed+'/'+depth,{depth,intro:!depth})
 assert.deepEqual(validate(room),[])
 const start=startPose(room)
 const forward=d=>[start.x+Math.sin(start.yaw)*d,start.z-Math.cos(start.yaw)*d]
 assert(canStand(room,start.x,start.z))
 for(let n=1;n<=10;n++)assert(canStand(room,...forward(.1*n)),id+' entrance')
 assert(!canStand(room,...forward(55)))
 for(const a of room.items)assert(!canStand(room,a.x,a.z))
 const pose=view(start),side=view({...start,x:start.x-.25})
 for(const item of room.items){
  const [x,y]=pose.project(item.at)
  assert(x>=0&&x<1600&&y>=0&&y<900)
  assert(Math.abs(side.project(item.at)[0]-x)>1)
 }
 walks++
 let state=initial(room)
 for(const k of room.path){
  const test=await act(room,state,(k+1)%5)
  assert.equal(test.state.step,state.step)
  assert.equal(test.state.open,false)
  wrong++
  const resumed=JSON.parse(JSON.stringify(test.state))
  state=(await act(room,resumed,k)).state
  steps++
 }
 assert(state.open)
 assert.equal((await act(room,state,room.source)).event,'ignored')
 hash.update(JSON.stringify([id,room.key,room.path,state.step]))
 if(depth%100===99)chapters.push([depth+1,id,room.path])
}
assert.equal(itinerary(seed,1)[0],0)
console.log(JSON.stringify({pass,seed,rooms:deck.length,walks,steps,wrong,chapters,returnRoom:501,digest:hash.digest('hex')}))
