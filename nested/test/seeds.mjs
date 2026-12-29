// Sample 20 distinct world seeds per room. Every seed also traverses
// the three physical segments and checks its full 500-entry route.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {Ga,Ya,HM,Na,Ma,atlas,roomFloor,hallPlan,nest,homePlan,hallWalk,homeWalk,clearLine} from './logic.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const from=+(process.argv[2]||0),count=+(process.argv[3]||10000);
const budget={source:sha(read('game.html')),start:from,count,scope:'One seeded campaign room, complete route ordering, scale and three nested passage segments per seed',visits:Array(500).fill(0),unlocked:0,opening:0,repeats:0,steps:0,roundTrips:0};
const x=homePlan.envelope[0]-hallPlan.leg,z=hallPlan.arrival,keys=new Set();
for(let j=from;j<from+count;j++){
 let seed='lantern-'+String(j).padStart(5,'0'),d=j%500;
 const route=Ya(seed,0);assert.equal(new Set(route).size,500);
 assert(route.every((v,k)=>v===atlas[k].id));
 let id=route[d],cfg={depth:d,intro:d===0,memories:{}},r=await Ga(id,seed+'/'+d,cfg);
 assert.equal(r.id,id);assert.equal(r.title,atlas[d].title);
 keys.add(r.key);budget.visits[d]++;
 if(j%29===0){const replay=await Ga(id,seed+'/'+d,cfg);assert.deepEqual(replay,r);budget.repeats++}
 const a=.236*Math.sin(3.883222*j+.056);
 const line=(a,b,f)=>assert(clearLine(a,b,f)&&clearLine(b,a,f),seed);
 line([a,3.05],[a,2.1],homeWalk);line([x+a,nest.entranceZ],[x+a,z+a],hallWalk);line([x+a,z+a],[0,z+a],hallWalk);line([a*.6,3.84],[a*.6,2.1001],hallWalk);
 let prev=1;
 for(let k=0;k<=32;k++){
    const v=roomFloor(a,3.1-k/32);
    assert(v.scale<=prev&&v.pace>0&&Number.isFinite(v.y));prev=v.scale
 }
 assert(Math.abs(prev-nest.scale)<1e-8);budget.roundTrips++;
 let state=Na(r);assert(HM.valid(r,state));
 if(!d){budget.opening++;continue}
 const act=async(op,index=0)=>{
   const res=await Ma(r,state,{op,index,rev:state.revision});
   state=JSON.parse(JSON.stringify(res.state));assert(HM.valid(r,state));budget.steps++;return res.event
 };
 await act('probe');await act('compare');
 for(const i of r.mystery.pattern??[r.mystery.key])await act('choose',i)
 assert.equal(state.phase,3);assert.equal(await act('finish'),'open');budget.unlocked++;
 if((j+1)%500===0)console.log(j+1,budget.unlocked,'complete')
}
assert.equal(keys.size,count);budget.distinctRoomKeys=keys.size;budget.ledger=sha(Array.from(keys).join('\n'));
if(count===10000)assert(budget.visits.every(n=>n===20));
write('evidence/'+(process.argv[4]||(count===10000?'bedside-seeds':'sample-'+from))+'.json',JSON.stringify(budget,null,2))

