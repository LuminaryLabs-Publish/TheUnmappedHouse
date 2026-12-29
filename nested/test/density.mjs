import {finishBox,formSpec,fidelity,nest,ct} from './logic.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
let worst=0,count=0;
for(const ratio of [1,nest.scale])for(const surface of Object.keys(fidelity.tiles)){
 const [mx,my]=fidelity.tiles[surface];
 for(const d of [[14.4,.12,11.2],[1.8,2.65,.08],[.15,.23,1.2],[.05,.05,.09],[.2,3.1,2.89],[.157,.34,2.14],[.024,.036,.14]])for(const r of [0,.0025]){
   const g=finishBox(d,surface,r),n=r?4:2;
   for(let f=0;f<6;f++){
     let i=f*n*n+(r?n+1:0);
     for(let j of [1,n]){
       let metres=Math.hypot(...d.map((k,a)=>(g.positions[(i+j)*3+a]-g.positions[i*3+a])*k*ratio))/ratio;
       let mapped=Math.hypot(mx*(g.uvs[(i+j)*2]-g.uvs[i*2]),my*(g.uvs[(i+j)*2+1]-g.uvs[i*2+1]));
       worst=Math.max(worst,Math.abs(metres-mapped));count++;
     }
   }
 }
}
assert(worst<1e-10);
for(const kind of ['rainWindow','paper','porcelain'])assert(!formSpec([1,.12,1.9],{surface:kind},'#ffffff',false))
const evidence={source:createHash('sha256').update(readFileSync('game.html')).digest('hex'),engine:ct,count,worstErrorMetres:worst,tiles:fidelity.tiles,ratios:[1,nest.scale]};
console.log(count,worst);writeFileSync('evidence/'+(process.argv[2]||'visual-density')+'.json',JSON.stringify(evidence,null,2))
