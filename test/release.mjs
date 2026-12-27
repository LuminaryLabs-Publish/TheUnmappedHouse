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
assert.equal(new Set(reviews.map(r=>r.review)).size,reviews.length)
for(const [i,r] of reviews.entries()){
 assert.equal(r.review,'P'+(i+1))
 for(const field of ['from','issue','changes','checks','next'])assert(r[field])
}
console.log('Assets, workflow and ordered stages agree with the release. Reviews in this checkout:',reviews.map(r=>r.review).join(', '))
