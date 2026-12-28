// Exercise the actual mesh builders and camera. No texture raster or WASM draw in this test.
import {createHash} from 'node:crypto'
import {startPose,view,canStand} from '../src/monarch/navigation.js'
import {buildSection,floorplan} from '../src/monarch/plans.js'
import {builder} from '../src/monarch/mesh.js'
import {arcade} from '../src/monarch/architecture.js'
import {assemble} from '../src/monarch/stage.js'
import {schemes} from '../src/monarch/textures.js'
import {make,index} from '../src/monarch/house.js'
import assert from 'node:assert/strict'
const shells=new Set(),sections=new Set(),bad=[]
let triangles=[],meshes=0,instances=0,anchors=0
for(let id=0;id<index.length;id++){
 const room=await make(id,'contact/'+id)
 const pose=startPose(room),{project}=view(pose)
 assert(canStand(room,pose.x,pose.z))
 const [wall,dark,velvet,brass,lit]=schemes[room.palette]
 const f={wall,dark,velvet,brass,lit}
 for(let name of ['rug','wood','wallpaper','sky','picture'])f[name]={uuid:name}
 // Compare the authored construction on its own. Normalize handedness, seeded
 // width/height, materials and the corridor prop variant before fingerprinting.
 const mesh=builder(1)
 const canonical={shell:floorplan(room),plan:0}
 canonical.shell.side=1
 if(canonical.shell.shape==='arcade')arcade(canonical,{mesh,f,lamp(){},halo(){}})
 else buildSection(canonical,mesh,f)
 const isolated=mesh.scene().draws.map(d=>[d.geometryId,...d.transform.map(v=>Math.round(v*100))])
 const hash=createHash('sha256').update(JSON.stringify(isolated)).digest('hex')
 assert(!shells.has(hash),'reused geometry '+id)
 shells.add(hash);sections.add(room.shell.construction)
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
  if(!(x>55&&x<1545&&y>125&&y<746))bad.push([id,i,x,y])
  for(let [u,v] of display.anchors.slice(0,i))if(Math.hypot(x-u,y-v)<=125)bad.push([id,i,Math.round(Math.hypot(x-u,y-v))])
  anchors++
 }

}
if(bad.length){console.log(bad.length,bad.slice(0,24));process.exitCode=1}
assert.equal(shells.size,500);assert.equal(sections.size,25)
console.log(JSON.stringify({distinctShellMeshes:shells.size,constructionFamilies:sections.size,meshesBuiltForRooms:triangles.length,projectedTargets:anchors,minTriangles:Math.min(...triangles),maxTriangles:Math.max(...triangles),maxMeshes:meshes,maxInstances:instances}))
