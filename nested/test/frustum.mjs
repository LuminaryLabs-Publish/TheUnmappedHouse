import {visibleBound,viewPlanes,drawExtent,xt,smallPose,housePose,homePlan,ct} from './logic.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const report={source:createHash("sha256").update(readFileSync("game.html")).digest('hex'),engine:ct,samples:0,visibleCorners:0,rejected:0};
let seed=385;
function rnd(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
for(let j=0;j<100;j++){
 let cam=housePose(homePlan.spawn);
 cam.yaw=(rnd()-.5)*6.28;cam.pitch=rnd()-.5;cam.fov=27+rnd()*58;
 if(j%2)cam=smallPose({...cam,x:-7,z:2+29*rnd()});
 const m=xt(cam).projection,fr=viewPlanes(m);
 for(let k=0;k<200;k++){
  const s=new Float32Array(24);
  for(let r=0;r<3;r++){for(let t=0;t<3;t++)s[t*4+r]=rnd()-.5;s[12+r]=(rnd()-.48)*(r===1?4:18)}
  const bounds=drawExtent({positions:[.5,.5,.5]},s);
  const use=visibleBound(fr,bounds);
  let any=false;
  for(let p=0;p<8;p++){
    const v=[0,1,2].map(i=>s[i+12]+s[i]*(p&1?.5:-.5)+s[i+4]*(p&2?.5:-.5)+s[i+8]*(p&4?.5:-.5));
    const [x,y,z,w]=[0,1,2,3].map(i=>v[0]*m[i]+v[1]*m[i+4]+v[2]*m[i+8]+m[i+12]);
    if(Math.abs(x)<=w&&Math.abs(y)<=w&&z>=0&&z<=w)any=true
  }
  if(any){assert(use);report.visibleCorners++}
  if(!use)report.rejected++;
  report.samples++
 }
}
assert(report.rejected>100&&report.visibleCorners>100);console.log(report);
writeFileSync('evidence/'+(process.argv[2]||'visual-frustum')+'.json',JSON.stringify(report,null,2))
