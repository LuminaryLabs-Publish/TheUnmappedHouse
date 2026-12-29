import {Bedside as b,bedside,atlas,Ga,Na,HM,Ma} from './logic.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const stats={source:createHash('sha256').update(readFileSync('game.html')).digest('hex'),repairs:0,custody:0,bookmark:0,durable:0};
const round=(p,d)=>b.restore(JSON.parse(JSON.stringify(p)),d);
for(let d=0;d<=500;d++){
 const p=b.restore(null,d);
 assert.equal(p.home.length,Math.min(Math.floor(d/4),5));
 assert.equal(Object.keys(p.done).length,Math.min(d,20));
 for(const [k,i] of Object.entries(p.done))assert.equal(i,0);
 if(d>=2&&d<20&&b.craft[d])assert(b.combine(p,b.craft[d]));
 p.notes[d]='I went back for the spare key.';p.look={x:true,y:true,gain:1.3};
 p.pip='perch';p.time+=4;
 assert.deepEqual(round(p,d),p);stats.durable++;
}
for(const [key,d] of [['rain',2],['bridge',5],['shade',10],['dream',12]]){
 const p=b.restore(null,20);
 delete p.pack[key];delete p.pack[key+'-b'];
 const t=round(p,d);assert(b.combine(t,key));stats.repairs++;
 for(let j=0;j<20;j++){
  t.pack[key]='left '+j;
  const q=round(t,j);assert(!b.combine(q,key));assert.equal(q.pack[key],'left '+j);
  assert.equal(q.pack[key+'-a'],'joined');q.pack[key]='case';
  assert(b.combine(q,key));assert(!q.pack[key]);assert(b.combine(q,key));stats.custody++
 }
}
for(let d of [20,40,80,99,199,300,498,499]){
 let data=await Ga(atlas[d].id,'return/'+d,{depth:d,memories:{}});
 let s=(await Ma(data,Na(data),{op:'probe',index:0,rev:0})).state;
 const p=b.restore(null,d);p.savedAtlas={depth:d,state:s};
 let q=round(p,0);assert.deepEqual(q.savedAtlas,{depth:d,state:s});assert(HM.valid(data,q.savedAtlas.state));stats.bookmark++
}
for(let k of ['cup','boat','bird','lamp']){
 const p=b.restore(null,20);
 assert(!b.place(p,k,'exit'));assert(b.place(p,k,'table'));assert(b.place(p,k,'shelf'));
 const q=round(p,0);b.undo(q);assert.equal(q.decor[k],'table')
}
let r=b.restore({schema:1,done:{'999':true},pack:{blanket:'none'},home:[4],resume:99},0);
assert(!r.done[999]&&!r.pack.blanket&&!b.open(r,20)&&!r.resume);
writeFileSync('evidence/visual-10-memory.json',JSON.stringify(stats,null,1));console.log(stats)
