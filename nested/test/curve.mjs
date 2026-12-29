// Use the production motion, collisions and checkpoint reader. Replace DOM, audio and state writers.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8'),recipe=k=>JSON.parse(read('factories/'+k+'.nexus'));
const main=read('main.js'),path=read('path.js'),nest=recipe('dormer'),house=recipe('home'),hall=recipe('hallway');
const pick=(src,a,b)=>{const j=src.indexOf(a),k=src.indexOf(b,j);assert(j>=0&&k>j);return src.slice(j,k)};
const make=new Function('nest','homePlan','hallPlan',pick(path,'const ease=', 'function crossingArt')+read('dormer.js')+
 `const controller={},parent={},child={},suite={parent,child},stage={dataset:{}},w={motion:false,tea:3,depth:0};
 let inside=false,solved=false;
 const inWest=()=>inside,occupyWest=flag=>{inside=flag;w.depth=+flag},available=()=>solved,
 Dr=(a,b,c)=>Math.min(c,Math.max(b,a)),checkpoint=()=>{},live=false;
 `+pick(main,'function recoverSpot','function rememberWest')+pick(main,'controller.track=','return controller')+
 'return {roomFloor,controller,softProgress,softSlope,threshold,allowedFloor,recoverSpot,smallPose,occupyWest,zoneAt,open:()=>solved=true}');
const {roomFloor,controller,softProgress,softSlope,threshold,allowedFloor,recoverSpot,smallPose,occupyWest,zoneAt,open}=make(nest,house,hall);
const results={source:createHash('sha256').update(read('game.html')).digest('hex'),samples:10001,turns:[],checkpoints:[]};
let prev=0;
for(let k=0;k<=10000;k++){
 const u=k/10000,t=softProgress(u),a=roomFloor(0,nest.lip+nest.reach*(1-u));
 assert(t>=prev&&t<=1&&a.pace>0&&a.pace<=a.scale+1e-10);
 assert(Math.abs(softProgress(1-u)+t-1)<1e-12);
 assert(Math.abs(a.scale-1+(1-nest.scale)*t)<1e-12);
 assert(Math.abs(threshold(0,nest.lip+nest.reach*(1-u)).t-t)<1e-12);
 prev=t;
}
assert.equal(softSlope(0),0);assert.equal(softSlope(1),0);
for(const dt of [1/144,1/90,1/60,1/30,.046]){
 let cases=0,maxDistanceError=0,minZ=10;
 for(const x of [-.15,0,.15])for(let i=1;i<=32;i++){
  const p={x,y:nest.height,z:3.18,yaw:0,pitch:-.258,fov:76};
  const dz=1.8*dt,steps=Math.ceil(2.96*i/32/dt);
  for(let j=0;j<steps;j++)controller.track(p,0,-dz);
  const stayed={...p};
  assert(allowedFloor(null,null,p.x,p.z));minZ=Math.min(minZ,p.z);
  controller.track(p,0,0);assert.deepEqual(stayed,p);
  p.yaw=Math.PI;p.pitch=.114;
  for(let j=0;j<steps;j++)controller.track(p,0,dz);
  maxDistanceError=Math.max(maxDistanceError,Math.abs(p.z-3.18));
  assert.equal(p.y,nest.height);assert.equal(p.pitch,.114);
  assert.equal(p.x,x);cases++;
 }
 assert(minZ<nest.lip);assert(maxDistanceError<.00005);
 results.turns.push({stepSeconds:dt,cases,minZ,maxDistanceError});
}
const hx=house.envelope[0]-hall.leg;
const small=(x,z)=>smallPose({x,y:nest.height,z});
for(const [point,depth,pos] of [
 ['room',0,{x:0,z:3.10}],['sill',0,{x:0,z:2.1}],
 ['hall',0,small(hx,26)],['before bend',0,small(hx,4.7)],
 ['after bend',0,small(hx+1.5,hall.arrival)],['west',1,small(0,3.84)],
 ['solved',1,small(0,2.36)]]){
 occupyWest(!!depth);if(point==='solved')open();
 const raw={depth,x:pos.x,z:pos.z,pitch:-.145,yaw:0,fov:75};
 const q=recoverSpot(JSON.parse(JSON.stringify(raw)));assert(q,point);
 for(const k of ['x','z','pitch','yaw','fov'])assert.equal(q[k],raw[k]);
 assert(Number.isFinite(q.y));assert(!recoverSpot({...raw,depth:1-depth}));assert(!recoverSpot({...raw,yaw:NaN}));
 results.checkpoints.push({point,depth,zone:zoneAt(q),position:[q.x,q.y,q.z]});
}
results.cases=results.turns.reduce((n,x)=>n+x.cases,0);
console.log(results);
writeFileSync('evidence/'+(process.argv[2]||'bedside-curve')+'.json',JSON.stringify(results,null,2)+'\n');
