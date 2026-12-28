// Check the release without rewriting its evidence. Run from the repository root.
import {readFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const files=['index.html','prologue.html',...['src','factories','.github'].flatMap(root=>
 readdirSync(root,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>(e.parentPath+'/'+e.name).replaceAll('\\','/')))].sort()
const expected=JSON.parse(readFileSync('docs/production/release.json','utf8'))
assert.deepEqual(files,Object.keys(expected.files))
for(const file of files)assert.equal(digest(file),expected.files[file],file)
if(process.argv[2])assert.equal(digest(process.argv[2]),expected.portable,'portable build')
const stages=JSON.parse(readFileSync('factories/room.nexus','utf8')).steps
assert.deepEqual(stages.map(s=>s.id),['architecture','objects','interior','materials','atmosphere','anomaly','interaction','audio','integration','validate'])
for(let i=0;i<stages.length;i++){
 assert.equal(stages[i].use,'house.'+stages[i].id)
 assert.equal(stages[i].bind.data,(i?stages[i-1].id:'input')+'.data')
}
// A historic render pass cannot satisfy this renderer's release checks.
const read=name=>readFileSync('docs/production/'+name,'utf8')
const records=read('realtime.jsonl').trim().split('\n').map(line=>JSON.parse(line))
const reviews=records.filter(r=>/^P\d+$/.test(r.stage))
const audits=records.filter(r=>/^A\d+$/.test(r.stage))
assert.deepEqual(reviews.map(r=>r.stage),['P1','P2','P3','P4','P5'])
assert.deepEqual(audits.map(r=>r.stage),['A1','A2','A3'])
for(const entry of [...reviews,...audits]){
 for(const field of ['from','issue','plan','changes','checks','next'])assert(entry[field],entry.stage+' '+field)
 const result=entry.result
 assert.equal(entry.source,expected.source)
 assert.equal(entry.course.seed,result.seed)
 assert.equal(entry.course.rooms,500)
 assert.equal(entry.course.walks,500)
 assert.equal(entry.course.steps,999)
 assert.equal(entry.course.wrong,999)
 assert.equal(entry.course.returnRoom,501)
 assert.equal(entry.course.chapters.length,5)
 assert.equal(result.captures,10)
 for(const [n,route,provider] of result.records){
  assert.equal(provider,entry.stage==='P4'?'wasm':'webgl2')
  if(n%100===0)assert.deepEqual(route,entry.course.chapters[n/100-1][2])
 }
 assert.equal(result.review,entry.stage)
 assert.equal(result.schoolClues,9)
 assert.equal(result.records.length,6)
 assert.equal(result.returnRoom,501)
 assert.deepEqual(result.errors,[])
}
const blocks=read('realtime.md').split(/^## A[123] · /m).slice(1)
assert.equal(blocks.length,3)
for(const block of blocks){
 const rows=[...block.matchAll(/^\| (\d\d) [^|\n]+ \| [^|\n]+ \|$/gm)].map(m=>Number(m[1]))
 assert.deepEqual(rows,Array.from({length:15},(_,i)=>i+1))
}
const runs=JSON.parse(read('realtime-browser.json'))
const assets=files.filter(p=>/^(src\/(monarch|vendor)\/|factories\/|src\/story-data.js$|index.html$)/.test(p))
const campaign=Object.fromEntries(assets.map(p=>[p,digest(p)]))
assert.equal(createHash('sha256').update(JSON.stringify(campaign)).digest('hex'),expected.campaign)
for(const run of [runs.local,runs.live]){
 assert.equal(run.campaign,expected.campaign)
 assert.equal(run.result.rooms,500)
 assert.equal(run.result.uniqueFrames,500)
 assert.equal(run.result.renderer,'NexusGL')
 assert.equal(run.result.raster,'WebGL2')
 assert.equal(run.result.gpu,digest('src/monarch/gpu.js'))
 assert.match(run.result.next,/^ROOM 501 /)
 assert.deepEqual(run.result.errors,[])
}
assert.equal(runs.publicFiles.runtime,expected.source)
assert.equal(runs.publicFiles.files,files.filter(p=>!p.startsWith('.github/')).length)
assert(runs.publicFiles.rootMatchesIndex)
const {home,strafe,turn,reset,restore,solved,errors}=runs.compare
assert.notEqual(home.rgb,strafe.rgb)
assert.notEqual(strafe.rgb,turn.rgb)
assert.notEqual(home.eye,strafe.eye)
assert(Math.abs(home.mirror-strafe.mirror)>20)
assert.equal(home.rgb,reset.rgb)
assert.equal(home.rgb,restore.rgb)
assert(solved)
assert.deepEqual(errors,[])
assert.equal(runs.sides.length,2)
for(const shot of runs.sides){
 assert.notEqual(shot.entrance[0],shot.walk[0])
 assert.equal(shot.entrance[2],shot.walk[2])
 assert.deepEqual(shot.errors,[])
}
assert.equal(JSON.parse(read('geometry.json')).distinctShellMeshes,500)
assert.equal(JSON.parse(read('geometry.json')).constructionFamilies,25)
assert.equal(JSON.parse(read('seeds.json')).failures,0)
assert.equal(JSON.parse(read('seeds.json')).deterministicReplays,10000)
assert.equal(JSON.parse(read('geometry.json')).projectedTargets,2500)
assert.equal(JSON.parse(read('seeds.json')).uniqueSeeds,10000)
for(const p of files.filter(p=>p.startsWith('src/')&&p.endsWith('.js')))
 assert.doesNotMatch(readFileSync(p,'utf8'),/WebGLRenderer|vendor\/webgl\.js|THREE\./)
console.log('Runtime hashes, factory stages, five reviews, 45 audit decisions and both 500-room NexusGL traversals verified against the saved evidence. Run test/pages.py to check the live bytes again.')
