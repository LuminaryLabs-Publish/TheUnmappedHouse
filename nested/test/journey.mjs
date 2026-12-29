// The production room and action compilers, run headlessly. This exercises the
// real state transitions, including memory across acts. Pixel checks are separate.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import crypto from 'node:crypto'
import {atlas,Ya,HM,Ga,Ma,Na,threshold,ct} from './logic.mjs'
const [name='route',seed='rainfall',count='1']=process.argv.slice(2);
const sha=data=>crypto.createHash('sha256').update(data).digest('hex')
const result={source:sha(fs.readFileSync('game.html')),engine:ct,seed,count:+count,rooms:0,complete:0,exitPairs:0,wrong:0,restored:0,attempts:0,distinctKeys:0,sections:{},skills:{},acts:[],coverage:[]};
const seen=new Set();
for(let map=0;map<+count;map++){
 const key=seed+'-'+map,route=Ya(key,0),memories={},order=[];
 assert.equal(new Set(route).size,500)
 for(let d=0;d<500;d++){
   const id=route[d],meta=atlas[d];
   const room=await Ga(id,key+'/'+d,{intro:!d,depth:d,memories:{...memories}})
   assert.equal(room.title,meta.title);assert.equal(room.id,id)
   if(d){assert.equal(atlas[d-1].exit,meta.entry);result.exitPairs++}
   order.push(room.key);seen.add(room.key)
   result.sections[meta.section]=(result.sections[meta.section]||0)+1
   result.rooms++;
   if(!d)continue;
   const m=room.mystery;
   result.skills[m.skill]=(result.skills[m.skill]||0)+1
   let state=Na(room)
   const act=async(op,index=0)=>{
     const old=state,res=await Ma(room,state,{op,index,rev:state.revision})
     state=res.state;result.attempts++;
     assert(HM.valid(room,state),[room.id,op,state.phase].join(' '));
     return res.event
   }
   assert.equal(await act('finish'),'ignored')
   await act('probe',m.again&&d%2?1:0);await act('compare')
   if((map+d)%3===0){
      const bad=m.skill==='isolate'?m.key: m.skill==='align'?null:((m.pattern?.[0]??m.key)+1)%m.n;
      if(bad!==null){assert.equal(await act('choose',bad),'wrong');result.wrong++;await act('compare')}
   }
   for(const i of m.pattern??[m.key]){
     state=JSON.parse(JSON.stringify(state));assert(HM.valid(room,state));result.restored++;
     await act('choose',i)
   }
   assert.equal(state.phase,3,'clue at '+d)
   assert.equal(await act('finish'),'open')
   assert(state.open);result.complete++
   assert.equal(await act('finish'),'ignored')
   memories[m.kind]=m.word;memories.last=state.carry;
   if([19,199,299].includes(d))memories[({19:'thread',199:'light',299:'knocks'})[d]]=['left','centre','right'][m.key]
   if(d%100===99)result.acts.push([map,d+1,room.title,state.phase])
   for(const x of [-.15,0,.15]){
     let last=1;
     for(let i=0;i<=20;i++){const t=threshold(x,2.6-i/40);assert(t.scale<=last&&t.scale>0);last=t.scale}
   }
 }
 assert(memories.knocks&&memories.light&&memories.thread)
 result.coverage.push(sha(JSON.stringify(order)))
 if(map%5===0)console.log(name,map,result.rooms)
}
result.distinctKeys=seen.size
assert.equal(result.rooms,+count*500);assert.equal(result.complete,+count*499)
assert.equal(Object.keys(result.sections).length,25)
fs.writeFileSync('evidence/'+name+'.json',JSON.stringify(result,null,2))
console.log(name,result.rooms,result.complete,result.wrong,result.restored,result.distinctKeys)
