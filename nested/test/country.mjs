import {Bedside as b,bedside as region,atlas,childSpecs,homeWalk,craftPlan as art,nest,roomFloor} from './logic.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const n=Number(process.argv[2]||32),name=process.argv[3]||'routes';
const hash=x=>createHash('sha256').update(x).digest('hex');
const result={source:hash(readFileSync('game.html')),distinctSeeds:n,scope:'Regional state machine and geometry, deterministic route checks independent of WebGL',routes:0,returns:0,discoveries:0,restores:0,failuresRecovered:0,layouts:0,portals:0,placements:0,orders:[0,0],outcomes:{},crossings:0};
assert.equal(region.places.length,20);assert.equal(art.finds.flat().length,40);
assert.equal(nest.reach,1);assert.equal(childSpecs.body,1.1);assert.equal(childSpecs.eyes,1);
assert.equal(atlas[20].title,'The Hallway That Repeats');
for(let j=0;j<20;j++)assert.equal(region.places[j].name,atlas[j].title);
for(let i=0;i<500;i++){
 const p=b.restore(null,i);assert.equal(Object.keys(p.done).length,Math.min(i,20));
 assert.equal(b.open(p,20),i>=20)
}
const outcomes=new Set();
function testPath(d,seed,p){
 const g=b.layout(d,seed),W=(x,z)=>b.walk(g,x,z,p,d),points=g.points;
 result.layouts++;
 assert(W(0,6.17));
 for(let s of [-1,1])assert(!W(s*1.6,-.16));
 for(const [x,,z] of points.slice(0,4))assert(!W(x,z));
 for(let j=0;j<2;j++){
   const [x,,z]=points[j];assert(W(x,z+1.03));
 }
 if([4,5,10,12,17].includes(d)){assert(!W(0,0));result.crossings++}
 return (current)=>{p=current;
   for(const [x,,z] of points.slice(2,4))assert(W(x,z+.94));
   for(let k=0;k<17;k++)assert(W(0,-.7+.06*k));
   for(let j of [-1,1])for(let i=0;i<26;i++)assert(W(j*.91,2.8-i*.132));
   for(let k=0;k<29;k++)assert(W(0,6.17-k*.132));
   result.portals++
 }
}
for(let j=0;j<n;j++){
 const seed='country-'+j;
 let p=b.stock(),order=j%2?[0,2,1,3,4]:[0,1,2,3,4];
 result.orders[j%2]++;
 const reload=d=>{const x=b.restore(JSON.parse(JSON.stringify(p)),d);if(j<32)assert.deepEqual(x,p);p=x;result.restores++};
 assert(!b.open(p,4)&&!b.open(p,8));
 for(const tr of order){
  const start=tr*4;
  assert(b.open(p,start));
  if(tr===1||tr===2)assert(!b.open(p,12));
  for(let d=start;d<start+4;d++){
   const t=region.places[d];b.visit(p,d);
   for(let k of [0,1]){assert(b.learn(p,d,k));assert(!b.learn(p,d,k));result.discoveries++}
   if(d<2){assert(b.finish(p,d,0));continue}
   const cross=testPath(d,seed,p);
   let key=t.key>=0?t.key:(d===6?j>>1:d===15?j>>2:d===19?j>>3:j>>5)&1;
   if(b.craft[d]){
    let k=b.craft[d];
    assert.equal(b.attempt(p,d,key),'craft');
    assert(b.combine(p,k));assert(b.ready(p,k));
    assert(b.combine(p,k));assert(!b.ready(p,k));assert(b.combine(p,k));
    if(j<32){p.pack[k]='left '+d;reload(d);assert(!b.combine(p,k));p.pack[k]='case'}
   }
   if(t.key>=0){
    assert.equal(b.attempt(p,d,(key+1)%t.choices.length),'retry');assert(!p.actions[d]);result.failuresRecovered++
   }
   assert.equal(b.attempt(p,d,key),'cross');p.actions['choice'+d]=key;
   cross(p);if(j<32||d===15)reload(d);
   if(d===4)p.pip=j&16?'with':'perch';
   assert(b.seal(p,d,d===10?j%2:key));assert(!b.seal(p,d,key));
   assert.equal(b.next(d),d%4===3?0:d+1);
  }
  b.returning(p,start+3);b.visit(p,0);result.returns++;
  if(j<32)reload(0);
 }
 assert(b.open(p,20));assert.deepEqual(p.order,order);assert.equal(Object.keys(p.done).length,20);
 let key=[j%2,p.done[6],p.done[15],p.done[19],Number(p.pip==='with')].join('');
 outcomes.add(key);result.outcomes[key]=(result.outcomes[key]||0)+1;
 for(let d=0;d<20;d++){
  b.visit(p,d);
  if(d===5){p.time|=1;assert(!b.canRecall(p,d));p.time++}
  if(d===18){assert(!b.canRecall(p,d));assert(b.place(p,'cup','shelf'))}
  assert(b.canRecall(p,d),region.places[d].name);assert(b.learn(p,d,2));result.discoveries++
 }
 assert.equal(Object.keys(p.found).length,60);
 assert(b.place(p,'lamp','table'));assert(!b.place(p,'bird','table'));assert(!b.place(p,'lamp','door'));b.undo(p);assert.equal(p.decor.lamp,'store');result.placements++;
 result.routes++;
}
if(n>=32)assert.equal(outcomes.size,32);
writeFileSync('evidence/bedside-'+name+'.json',JSON.stringify(result,null,1)+'\n');
console.log('verified',result.routes,'journeys',result.returns,'returns',result.discoveries,'discoveries',result.layouts,'layouts',result.restores,'restores')
