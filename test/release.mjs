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
const records=readFileSync('docs/production/spine.jsonl','utf8').trim().split('\n').map(line=>JSON.parse(line))
const reviews=records.filter(r=>r.review)
assert.deepEqual(reviews.map(r=>r.review),['P1','P2','P3','P4','P5'])
const register=readFileSync('docs/production/audits.md','utf8').split(/^## A[123] · /m).slice(1)
assert.equal(register.length,3)
assert.deepEqual(records.filter(r=>r.audit).map(r=>r.audit),['A1','A2','A3'])
for(const section of register){
 const decisions=[...section.matchAll(/^\| (\d\d) [^|\n]+ \| [^|\n]+ \|$/gm)].map(m=>Number(m[1]))
 assert.deepEqual(decisions,Array.from({length:15},(_,i)=>i+1))
}
const runs=JSON.parse(readFileSync('docs/production/browser.json','utf8'))
for(const key of ['campaign','release']){
 const {result}=runs[key]
 assert.equal(result.rooms,500)
 assert.match(result.next,/^ROOM 501 /)
 assert.deepEqual(result.errors,[])
}
assert.equal(runs.release.revision,expected.source)
for(const [i,r] of reviews.entries()){
 assert.equal(r.review,'P'+(i+1))
 for(const field of ['from','issue','changes','checks','next'])assert(r[field])
}
console.log('Release hashes, ten stages, five reviews, two browser traversals and 45 audit decisions confirmed. Live status is separate.')
