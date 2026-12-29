import {Bedside,bedside,craftPlan as plan,buildCountry,childSpecs} from './logic.mjs'
import assert from 'node:assert/strict'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {createHash} from 'node:crypto'
const cfg=JSON.parse(read('factories/dresser.nexus')),pin=plan.pin;
function seat(copy){
 if(copy.pivot!==cfg.pivot||copy.leaves!==2||copy.body!==1.1||Math.abs(copy.pin-pin.seat)>pin.maxRepair)return null;
 if(Math.abs(copy.pin-pin.seat)>pin.tolerance)return {...copy,pin:pin.seat};
 return copy
}
const good={pivot:cfg.pivot,leaves:2,body:childSpecs.body,pin:pin.seat};
assert.equal(seat(good),good);
assert.deepEqual(seat({...good,pin:pin.seat+.003}),good);
for(const fault of [{pivot:.57},{leaves:1},{body:.86},{pin:.048}])assert.equal(seat({...good,...fault}),null);
let min=1;
for(let i=0;i<=180;i++)for(let sign of [1,-1]){
 let a=(sign>0?cfg.ajar:cfg.latched)*(1-i/180)+cfg.swing*i/180;
 let free=cfg.pivot-Math.cos(a)*.571-.034*Math.sin(a);
 assert(free>.001);min=Math.min(min,free);
 if(i===180)assert(free>childSpecs.collision)
}
const rows=[];
for(let d=2;d<20;d++){
 const p=Bedside.restore(null,20),grid=Bedside.layout(d,'rain'),room={id:d,country:p,grid},points=[],motions=[],draws=[],surfaceCount=[],lights=[],display={};
 function solid(...v){assert(v.slice(0,3).every(Number.isFinite));draws.push(v)}
 function group(build,fn){let a=draws.length;build();motions.push([a,draws.length,fn])}
 function surf(x,y,z,n,k,fn,c){solid(x,y,z,n,k,c);for(let a=0;a<=n;a++)for(let b=0;b<=k;b++)assert(fn(a/n,b/k).every(Number.isFinite));surfaceCount.push(n*k*2)}
 buildCountry(room,{pole:solid,box:solid,ring:solid,ball:solid,drawCount:()=>draws.length},{},group,surf,lights,display);
 for(let [a,z,fn] of motions)for(let i=a;i<z;i++)for(let time of [0,.4,1.2]){
  const raw=Array(12).fill(0).concat(draws[i].slice(0,3),1);let mat=raw.slice();fn(mat,raw,{time,still:false,camera:{x:0,y:1,z:6}});assert(mat.every(Number.isFinite))
 }
 assert.equal(display.models.reduce((n,x)=>n+x[2],0),draws.length);
 assert(lights.length<=6&&lights.every(l=>l.point.every(Number.isFinite)));
 rows.push({id:d,name:bedside.places[d].name,parts:draws.length,lights:lights.length,surfaces:surfaceCount.length,motions:motions.length,signature:createHash('sha256').update(JSON.stringify(draws)).digest('hex')})
}
assert.equal(new Set(rows.map(r=>r.signature)).size,18);
const log={rows,hingeSamples:362,minimumLeafHalfGap:min,injectedOffset:.003,seat:pin.seat,protectedRejections:4,unchangedClean:true};
write('evidence/visual-10-joinery.json',JSON.stringify(log,null,1));
console.log('geometry checked',rows.length,'local assemblies',rows.reduce((a,b)=>a+b.parts,0),'draw records')
