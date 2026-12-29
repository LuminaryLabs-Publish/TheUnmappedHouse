// One space in bedroom metres. Convert only at the authored boundary
// for dormer interactions, acoustic sources, materials and physics.
const hx=homePlan.envelope[0]-hallPlan.leg,hz=hallPlan.arrival;
const nestScale=nest.scale,nestX=-hx*nestScale, nestY=nest.floor, nestZ=nest.lip-nest.entranceZ*nestScale;
function smallPoint([x,y,z]){
 return [nestX+x*nestScale,nestY+y*nestScale,nestZ+z*nestScale]
}
function smallPose(c){
 const [x,y,z]=smallPoint([c.x,c.y,c.z]);
 return {...c,x,y,z}
}
function dormerPose(c){
 return {...c,x:(c.x-nestX)/nestScale,y:(c.y-nestY)/nestScale,z:(c.z-nestZ)/nestScale}
}
function smallProjection(p){
 const t=Array.from(p);
 for(let j=0;j<4;j++)t[12+j]+=p[j]*nestX+p[4+j]*nestY+p[8+j]*nestZ;
 for(let j=0;j<12;j++)t[j]*=nestScale;
 return t
}
function rebaseMiniature(target,t){
 for(let j=0;j<15;j++)target[j]=t[j]*nestScale;
 target[12]+=nestX;target[13]+=nestY;target[14]+=nestZ;target[15]=1
}
function mergeInterior(parent,child,width){
 const shared=ca(parent);
 const upper=pa(parent,xt(parent.home).project,width,shared);
 const lower=pa(child,xt(child.home).project,width,shared);
 const {scene:outer,display:g}=upper,{scene:inner,display:d}=lower;
 const offset=outer.draws.length;
 const same=new Set();
 const common=new Map(outer.resources.map(r=>[r.id,r.data]));
 for(const r of inner.resources){
   const m=common.get(r.id);
   if(m&&(r.kind==='texture'&&r.data.rgba===m.rgba||r.kind==='geometry'&&!r.id.startsWith('cloth')&&m.positions.length===r.data.positions.length&&m.positions.every((v,i)=>v===r.data.positions[i])&&m.indices.every((v,i)=>v===r.data.indices[i])))same.add(r.id)
 }
 const key=id=>same.has(id)?id:'west.'+id;
 // Room-local factory names may be reused. Isolate all their resources,
 // including geometry, texture references and per-instance finishes.
 for(const r of inner.resources){
   if(same.has(r.id))continue;
   let data=r.data;
   if(r.kind==='material'){
     data={...data};
     if(data.colorTexture)data.colorTexture=key(data.colorTexture);
   }
   outer.resources.push({id:key(r.id),kind:r.kind,data})
 }
 for(const src of inner.draws){
   const transform=new Array(16);
   rebaseMiniature(transform,src.transform);
   outer.draws.push({geometryId:key(src.geometryId),materialId:key(src.materialId),transform})
 }
 outer.triangles+=inner.triangles;
 const animateOuter=g.animate;
 const actors=new Set([...d.dynamic,...d.moving]);
 const sway=[...d.moving].map(index=>[index,inner.draws[index].transform.slice()]);
 for(const idx of actors)g.dynamic.add(offset+idx);
 g.animate=(t,scene,cam,still)=>{
   animateOuter?.(t,scene,cam,still);
   for(const [i,orig] of sway){
     const m=inner.draws[i].transform,s=.057*Math.sin(t*1.6+orig[14]);
     m[12]=orig[12]+s*(child.shell.height-orig[13]);
     if(orig[5]>.78)m[4]=orig[4]-s*orig[5]
   }
   d.animate?.(t,inner,dormerPose(cam),still);
   const eye=dormerPose(cam);
   // Approach continuously in cabinet-local coordinates without advancing
   // the light selection behind the near entrance plane.
   const pick={x:eye.x,y:eye.y,z:Math.min(nest.entranceZ,eye.z)};
   if(cam.z>=nest.lip){
     const a=approachScale(cam.x,cam.z).t;
     pick.x=hx+(eye.x-hx)*a;pick.y=1+(eye.y-1)*a
   }
   fillNestLights(pick);
   for(const idx of actors)rebaseMiniature(scene.draws[offset+idx].transform,inner.draws[idx].transform)
 };
 const lamps=new Float32Array(24);
 const sources=d.lights.map((l,id)=>({id,kind:"point",range:7,position:l.point,
   watts:(l.color==='#84c7ff'||l.color==='#7ae0ff'?-3.9:l.size/49)*child.light}));
 function fillNestLights(cam){
   const center=[cam.x,cam.y,cam.z];
   if(sources.length){
     const bulb=sources.find(l=>l.position[1]<1.34&&Math.abs(l.position[2]-1.17)<.01);
     if(bulb)bulb.position[0]=1.23+(child.live.alt&&child.live.phase>0?.153*(child.live.lift??0):0)
   }
   const within=Monarch.lightCulling(sources,{center,radius:2.5});
   const score=i=>{let a=sources[i];return Math.abs(a.watts)/(3+a.position.reduce((d,n,k)=>d+(n-center[k])**2,0))};
   lamps.fill(0);
   within.sort((a,b)=>score(b)-score(a)).slice(0,6).forEach((j,i)=>{
     const l=sources[j];lamps.set([...l.position,l.watts],4*i)
   })
 }
 fillNestLights({x:hx,y:1,z:nest.entranceZ});
 const feet=child.items.slice(1,5).flatMap(it=>[it.x,it.z,it.width*.43,it.depth*.41]);
 g.nest={panes:d.panes,lamps,feet:new Float32Array(feet),offset,mirror:d.portalIndex<0?-1:d.portalIndex+offset};
 g.sites=d.sites;
 return upper
}
// All lengths are in bedroom metres. Size and height follow the same
// spatial curve regardless of direction or FPS.
function approachScale(x,z){
 const d=Math.max(0,z-nest.lip);
 const distance=Math.hypot(Math.max(0,Math.abs(x)-.43),d);
 const u=1-distance/nest.reach,t=softProgress(u);
 const scale=1-(1-nestScale)*t;
 const drop=nest.height*(1-nestScale)-nestY;
 const y=nest.height-drop*t;
 // Aim just inside the opening and level out at the small eye height.
 const rise=y-(nestY+nest.height*nestScale),run=d+.228;
 const aim=-Math.atan2(rise,run)-.09*t;
 // Include the vertical and angular travel in the path length.
 // Ease the pace ahead of the half metre without shrinking early.
 const dt=softSlope(u)/nest.reach;
 const vertical=drop*dt;
 const angular=dt?((run*vertical-rise)/(rise*rise+run*run)-.09*dt):0;
 const brake=1.95*ease((.93-Math.abs(x))/.5)*ease(1+(nest.reach-distance)/.78)*(1-t);
 const pace=1/Math.hypot(1/scale,brake,vertical*1.42,.34*angular*t);
 return {scale,t,y,pace,distance,aim}
}
function insideDoor(x,z){
 return z<nest.lip && (z<homePlan.envelope[1]||Math.abs(x)<.55)
}
function roomFloor(x,z){
 if(insideDoor(x,z))return {t:1,scale:nestScale,y:nestY+nest.height*nestScale,pace:nestScale,aim:-.09};
 if(z<nest.lip||Math.abs(x)>.90)return {t:0,scale:1,y:nest.height,pace:1,aim:-.258};
 return approachScale(x,z)
}
function cabinetApproach(cam,q){
 if(insideDoor(cam.x,cam.z))return -.00666*ease((cam.z-1.86)/.24)*ease((Math.cos(cam.yaw)-.4)/.57);
 const facing=ease((Math.cos(cam.yaw)-.4)/.57);
 const centered=ease((.94-Math.abs(cam.x))/.54);
 return facing*centered*ease((3.95-cam.z)/1.65)*(.072+q.aim)*.37
}
function housePose([x,y,z,yaw,pitch,fov]){return {x,y,z,yaw,pitch,fov}}
function zoneAt(c){
 const {x,z}=insideDoor(c.x,c.z)?dormerPose(c):c;
 return homePlan.rooms.find(([name,a,b,u,v])=>x>=a&&x<=u&&z>=b&&z<=v)?.[0]||(z>hz+.9?'Long Hall':'Turn')
}
function homeWalk(x,z,mini=false){
 const [a,b,u,v]=homePlan.envelope;
 const rad=nest.walkingRadius;
 if(x<a+rad&&!(mini&&x>=a&&Math.abs(z-hz)<.602)||x>u-rad||z<b+rad||z>v-rad)return false;
 if(homePlan.partitions.some(([p,f,k])=>Math.abs(x-p)<.221&&z>f-.185&&z<k+.185))return false;
 for(const wall of [5.55,7.45]){
  if(Math.abs(z-wall)<.222&&!homePlan.doors.some(([q,c,w])=>q===wall&&Math.abs(x-c)<w*.5-.203))return false
 }
 if(homePlan.obstacles.some(([i,j,w,d])=>Math.abs(x-i)<w+rad&&Math.abs(z-j)<d+rad))return false;
 const t=Math.abs(x);
 if(t<.883&&z<2.761){
   if(z<nest.lip)return false;
   if(mini)return z>=2.361||t<.389;
   if(t>.441-.15*roomFloor(x,z).scale-.04*ease((z-2.46)/.3))return false
 }
 return true
}
function hallWalk(x,z){
 const w=hallPlan.width/2, L=homePlan.envelope[0],taper=Math.max(0,z-(nest.entranceZ-hallPlan.throat))/hallPlan.throat;
 const r=w-.341+3.35*taper;

 if(x>=L)return homeWalk(x,z,true);
 if(z>nest.entranceZ+.00001||z<hz-.553)return false;
 if(x>hx&&Math.abs(z-hz)<(w-.342))return true;
 return Math.abs(x-hx)<r
}
function allowedFloor(parent,child,x,z){
 if(insideDoor(x,z))return hallWalk((x-nestX)/nestScale,(z-nestZ)/nestScale);
 return homeWalk(x,z,false)
}
// Assist queries the same free floor as the walking controller. No path through solid walls.
function clearLine(a,b,free){
 const [x,z]=a,dx=b[0]-x,dz=b[1]-z,n=Math.ceil(Math.hypot(dx,dz)/.025)||1;
 for(let i=1;i<=n;i++)if(!free(x+dx*i/n,z+dz*i/n))return false;
 return true
}
function routeTo(start,end,free){
 if(clearLine(start,end,free))return [end];
 const pending=[start],visited=new Set(),grid=.135;
 let path=null;
 for(let j=0;j<pending.length&&j<12500;j++){
   const node=pending[j], [x,z]=node;
   if(Math.hypot(x-end[0],z-end[1])<.33&&clearLine(node,end,free)){path=node;break}
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const a=x+dx*grid,b=z+dz*grid,k=Math.round(a/grid)+256*Math.round(b/grid);
     if(visited.has(k)||!free(a,b)||!free(x+dx*grid/2,z+dz*grid/2))continue;
     visited.add(k);pending.push([a,b,node])
   }
 }
 if(!path)throw Error('No accessible route from this position');
 const points=[end],route=[];
 for(let k=path;k;k=k[2])points.push(k);
 for(let j=points.length-1;j>0;){
  let i=0;while(i<j-1&&!clearLine(points[j],points[i],free))i++;
  route.push(points[i].slice(0,2));j=i
 }
 return route
}
