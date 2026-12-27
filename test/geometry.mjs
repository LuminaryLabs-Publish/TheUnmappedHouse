// Exercise the actual mesh builders and camera. No texture raster or WebGL draw in this test.
import {assemble,viewpoint} from '../src/monarch/stage.js'
import {schemes} from '../src/monarch/textures.js'
import {make,index} from '../src/monarch/house.js'
import assert from 'node:assert/strict'
const {project}=viewpoint()
let triangles=[],batches=0,anchors=0
for(let id=0;id<index.length;id++){
 const room=await make(id,'contact/'+id)
 const [wall,dark,velvet,brass,lit]=schemes[room.palette]
 const f={wall,dark,velvet,brass,lit}
 for(let name of ['rug','wood','wallpaper','sky','picture'])f[name]={uuid:name}
 const {scene,display,dispose}=assemble(room,project,1920,f)
 let n=0,draws=0
 scene.traverse(o=>{
  if(!o.geometry)return
  const geo=o.geometry
  geo.computeBoundingBox()
  const {min,max}=geo.boundingBox
  for(let v of [min,max])assert([v.x,v.y,v.z].every(Number.isFinite))
  n+=geo.attributes.position.count/3
  draws++
 })
 assert(n>5000&&draws<=9)
 triangles.push(n);batches=Math.max(batches,draws)
 for(let [i,[x,y]] of display.anchors.entries()){
  assert(x>55&&x<1545&&y>125&&y<746)
  for(let [u,v] of display.anchors.slice(0,i))assert(Math.hypot(x-u,y-v)>125)
  anchors++
 }
 dispose()
}
console.log(JSON.stringify({meshesBuiltForRooms:triangles.length,projectedTargets:anchors,minTriangles:Math.min(...triangles),maxTriangles:Math.max(...triangles),maxBatches:batches}))
