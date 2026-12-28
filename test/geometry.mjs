// Exercise the actual mesh builders and camera. No texture raster or WASM draw in this test.
import {assemble,viewpoint} from '../src/monarch/stage.js'
import {schemes} from '../src/monarch/textures.js'
import {make,index} from '../src/monarch/house.js'
import assert from 'node:assert/strict'
const {project}=viewpoint()
let triangles=[],meshes=0,instances=0,anchors=0
for(let id=0;id<index.length;id++){
 const room=await make(id,'contact/'+id)
 const [wall,dark,velvet,brass,lit]=schemes[room.palette]
 const f={wall,dark,velvet,brass,lit}
 for(let name of ['rug','wood','wallpaper','sky','picture'])f[name]={uuid:name}
 const {scene,display}=assemble(room,project,1440,f)
 const table=new Map(scene.resources.map(item=>[item.id,item]))
 const geometries=scene.resources.filter(item=>item.kind==='geometry')
 for(const {data} of geometries){
  assert(data.positions.every(Number.isFinite)&&data.normals.every(Number.isFinite))
  assert(data.indices.every(i=>Number.isInteger(i)&&i>=0&&i<data.positions.length/3))
  assert.equal(data.normals.length,data.positions.length)
  assert.equal(data.uvs.length*3,data.positions.length*2)
 }
 let n=0
 for(const draw of scene.draws){
  assert.equal(draw.transform.length,16)
  assert(draw.transform.every(Number.isFinite))
  assert.equal(table.get(draw.materialId).kind,'material')
  n+=table.get(draw.geometryId).data.indices.length/3
 }
 assert(n>5000&&n===scene.triangles&&geometries.length<scene.draws.length)
 triangles.push(n)
 meshes=Math.max(meshes,geometries.length);instances=Math.max(instances,scene.draws.length)
 for(let [i,[x,y]] of display.anchors.entries()){
  assert(x>55&&x<1545&&y>125&&y<746)
  for(let [u,v] of display.anchors.slice(0,i))assert(Math.hypot(x-u,y-v)>125)
  anchors++
 }

}
console.log(JSON.stringify({meshesBuiltForRooms:triangles.length,projectedTargets:anchors,minTriangles:Math.min(...triangles),maxTriangles:Math.max(...triangles),maxMeshes:meshes,maxInstances:instances}))
