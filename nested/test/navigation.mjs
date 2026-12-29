import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {homePlan,hallPlan,nest,housePose,homeWalk,hallWalk,roomFloor,allowedFloor,dormerPose,smallPose,routeTo,clearLine,cabinetApproach,zoneAt} from './logic.mjs';
const result={source:createHash("sha256").update(read("game.html")).digest('hex'),zones:[],scale:[],rays:0};
const p=housePose(homePlan.spawn), h=homePlan.envelope[0]-hallPlan.leg, z=hallPlan.arrival;
const clear=(x,z)=>allowedFloor(null,null,x,z);
for(const mini of [false,true]){
 const free=(x,z)=>{const c=mini?smallPose({x,z,y:nest.height}):{x,z}; return clear(c.x,c.z)};
 for(const [name,a,b,c,d] of homePlan.rooms){
   let count=0;
   for(let x=a+.26;x<c;x+=.597)for(let y=b+.289;y<d;y+=.587)if(free(x,y)){
    let point=[x,y];assert(homeWalk(x,y,mini));
    for(const target of routeTo(point,[0,3.146],free)){assert(clearLine(point,target,free));point=target}
    count++
   }
   assert(count,[name,mini].join());result.zones.push({mini,name,count})
 }
}
for(let i=-15;i<=15;i++){
   const m=i/100;
   assert(clearLine([m,3.84],[m,2.1001],hallWalk));
}
result.westApproaches=31;
let size=0;
for(let i=0;i<=500;i++){
 const t=roomFloor(0,2.1+i*.001);
 assert(t.scale>=size&&t.pace>0&&Number.isFinite(t.aim));size=t.scale;
 if(i%10===0)result.scale.push([i,t.scale,t.pace,t.y])
}
assert.equal(size,1);assert(Math.abs(result.scale[0][1]-.096)<1e-7);
for(let i=0;i<=100;i++){
 const x=-.24+i*.0048;
 assert(clearLine([x,3.1],[x,2.10],clear),x.toString());
 assert(clearLine([h+x,z],[h+x,nest.entranceZ],hallWalk));
 assert(clearLine([h,z+x],[0,z+x],hallWalk));
 result.rays++
}
for(let x=-.342;x<.342;x+=.074)for(let y=-.34;y<.34;y+=.062)assert(!clearLine([h+x,nest.entranceZ],[0,z+y],hallWalk));
assert.equal(zoneAt(p),'Bedroom');assert.equal(zoneAt(smallPose(p)),'Bedroom');
assert.equal(allowedFloor(null,null,p.x,p.z),true)
assert(Math.abs(dormerPose(smallPose(p)).x-p.x)<1e-9);
assert.equal(hallPlan.run+z,nest.entranceZ);
result.timing=[22,28,34].map(m=>({metres:m,seconds:(m+hallPlan.leg)/2.65}));
result.seconds=result.timing[1].seconds;
console.log('open samples',result.zones.reduce((n,z)=>n+z.count,0),'zones',result.zones.length,'rays',result.rays);
write('evidence/'+(process.argv[2]||'navigation')+'.json',JSON.stringify(result,null,2))

