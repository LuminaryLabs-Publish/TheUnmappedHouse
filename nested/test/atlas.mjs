// Check the deterministic production recipes independent of WebGL.
import {Ga,Na,Ya,atlas,HM} from './logic.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const hash=data=>createHash('sha256').update(data).digest('hex');
const seed='crossing',route=Ya(seed,0);
assert.equal(route.length,500);assert.equal(new Set(route).size,500);
const original=process.argv[2]?await import(pathToFileURL(process.argv[2])):null;
const signatures=[],copyChanges=[];
const compatible = data => JSON.stringify(data).replaceAll("the light and the thread","the light and the flower").replaceAll(" · thread "," · flower ");
for(let depth=0;depth<route.length;depth++){
 const id=route[depth],cfg={intro:depth===0,depth,memories:{}};
 const key=seed+'/'+depth;
 const room=await Ga(id,key,cfg);
 const state=Na(room);
 assert.equal(room.title,atlas[depth].title);
 assert.equal(room.id,id);
 if(depth)assert.equal(atlas[depth].entry,atlas[depth-1].exit);
 assert(HM.valid(room,state));
 const sig=hash(JSON.stringify([room,state]));
 if(original){
   const before=await original.Ga(id,key,{intro:depth===0,depth,memories:{}});
   const prior=[before,original.Na(before)];
   if(before.home&&before.home.y!==room.home?.y){assert.equal(room.home.y,1);assert(before.home.y>=1.86&&before.home.y<=2.3);before.home.y=1}
   if(sig!==hash(JSON.stringify(prior)))copyChanges.push(depth+1);
   if(id===1){
    const priorShape=JSON.parse(compatible(prior).replaceAll(prior[0].mystery.start,room.mystery.start));
    const current=JSON.parse(JSON.stringify([room,state]));
    for(const k of ['start','found','compare','clue','wrong','reward','done','hint','finish'])priorShape[0].mystery[k]=current[0].mystery[k];
    priorShape[1].line=current[1].line;
    assert.deepEqual(priorShape,current);
   }else assert.equal(sig,hash(compatible(prior)),depth+' outside the approved story edits');
 }
 signatures.push(sig)
}
const result={source:hash(readFileSync('game.html')),seed,rooms:signatures.length,links:signatures.length-1,signature:hash(signatures.join('')),comparedWithOriginal:Boolean(original),copyChanges};
if(!original){
 const expected=JSON.parse(readFileSync('evidence/bedside-atlas.json'));
 assert.equal(result.signature,expected.signature)
}else writeFileSync('evidence/bedside-atlas.json',JSON.stringify(result,null,2)+'\n');
console.log(result)
