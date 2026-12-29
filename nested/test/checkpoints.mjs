// Restore checkpoints written by the supplied Rain runtime at each meaningful phase.
import {HM, Ga, Ma, Na, atlas} from './logic.mjs';
import {pathToFileURL} from 'node:url';
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const legacy=await import(pathToFileURL(process.argv[2]));
const result={source:digest('game.html'),originalLogic:digest(process.argv[2]),depths:0,states:0,afterReload:0,savedClues:0,invalidRejected:0};
const memories={};
for(let d=0;d<500;d++){
 const id=atlas[d].id,seed='oldbook/'+d,config={intro:!d,depth:d,memories:{...memories}};
 const a=await legacy.Ga(id,seed,{...config}),b=await Ga(id,seed,{...config});
 let state=legacy.Na(a);
 assert.equal(a.key,b.key);
 const restore=()=>{
    const copy=JSON.parse(JSON.stringify(state));
    assert(HM.valid(b,copy));
    assert(!HM.valid(b,{...copy,phase:9}));
    result.invalidRejected++;result.states++;return copy
 };
 result.depths++;
 assert.equal(restore().phase,Na(b).phase);
 if(!d)continue;
 const m=a.mystery;
 assert.deepEqual(m.pattern,b.mystery.pattern);assert.equal(m.key,b.mystery.key);
 const cycle=async (op,index=0)=>{
   const saved=restore();
   const command={op,index,rev:state.revision};
   const old=await legacy.Ma(a,state,command);
   const current=await Ma(b,saved,command);
   assert.equal(old.event,current.event);
   for(const key of ['open','phase','choice','mark','sequence','pointer','revision'])assert.deepEqual(old.state[key],current.state[key]);
   result.afterReload++;
   state=old.state
 };
 await cycle('probe');await cycle('compare');
 for(const i of m.pattern??[m.key])await cycle('choose',i);
 await cycle('finish');
 assert(restore().open);result.savedClues++;
 memories[m.kind]=m.word;memories.last=state.carry;
 if([19,199,299].includes(d))memories[({19:'thread',199:'light',299:'knocks'})[d]]=['left','centre','right'][m.key]
}
writeFileSync('evidence/'+(process.argv[3]||'checkpoints')+'.json',JSON.stringify(result,null,2));console.log(result);
