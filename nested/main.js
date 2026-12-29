const hb = id=>document.getElementById(id);
let moveSet='wasd';
function houseKey(code){let i=moveSet.indexOf(code.replace('Key','').toLowerCase());return i>=0?'Key'+'WASD'[i]:/^Key[WASD]$/.test(code)&&moveSet!=='wasd'?'Unmapped':code}
function houseVisible(r,cam,p){
 if(!p||!cam)return false;
 if(r.id===1&&!r.kitchen)return cam.x<4.98&&cam.z<5.55&&cam.x>=-1.02&&(p[0]-cam.x)*Math.sin(cam.yaw)-(p[2]-cam.z)*Math.cos(cam.yaw)>.095;
 const dx=p[0]-cam.x,dz=p[2]-cam.z;
 if(dx*Math.sin(cam.yaw)-dz*Math.cos(cam.yaw)<=.16)return false;
 for (const item of r.items) {
   const halfW=item.width*.46,halfD=item.depth*.45;
   if(Math.abs(p[0]-item.x)<halfW+.3&&Math.abs(p[2]-item.z)<halfD+.3)continue;
   const h=['bed','bench','table','cot','desk','crate','sofa','bath'].includes(item.kind)?1.1:item===r.items[3]?1.49:2.95;
   for(let f=.02;f<.98;f+=.02)if(cam.y+(p[1]-cam.y)*f<h &&
    Math.abs(cam.x+dx*f-item.x)<halfW&&Math.abs(cam.z+dz*f-item.z)<halfD)return false;
 }
 return true
}
function houseAngle(r,point,detail,step){
 let [x,y,z]=point, hall=r.family===1;
 let target=[x,y,z],distance=detail?2.3:3.45;
 if(step===2&&r.family===0)target=[(2.57+r.shell.offset)*r.shell.side,1.17,-1.45];
 if(step===2&&r.family===3)target=[(2.57+r.shell.offset)*r.shell.side,1.45,-.62];
 if(hall&&step===1)target=[x,1.77,-1-4.4*r.mystery.key];
 let pos=hall?[0,1.82,Math.min(5.8,target[2]+(step===0?1.45:.22))]:[target[0]*.82,Math.max(1.7,target[1]+.88),Math.min(6.5,target[2]+distance)];
 if(r.family===0&&(step===0||step===2))pos=[2.14*r.shell.side,2.66,1.94];
 if(!Ls(r,pos[0],pos[2])){
   let candidates=[];
   for(let z1=r.shell.wall+1.3;z1<7;z1+=.48)for(let x1=-4;x1<=4;x1+=.54){
     if(!Ls(r,x1,z1)||z1<target[2]+.42)continue;
     let yaw=Math.atan2(target[0]-x1,z1-target[2]);
     if(!houseVisible(r,{x:x1,y:pos[1],z:z1,yaw},target))continue;
     candidates.push([Math.hypot(x1-pos[0],z1-pos[2]),x1,z1]);
   }
   candidates.sort((a,b)=>a[0]-b[0]);if(candidates.length){pos[0]=candidates[0][1];pos[2]=candidates[0][2]}
 }
 const dx=target[0]-pos[0],dz=pos[2]-target[2];
 return {x:pos[0],y:pos[1],z:pos[2],yaw:Math.atan2(dx,dz),pitch:Math.atan2(target[1]-pos[1],Math.hypot(dx,dz))-.026,fov:hall&&step===2?69:detail?39:50}
}
async function houseBoot(){
 await Fa();Jr();ji();Zr();
 const classic=location.hash==='#classic',$=hb,saveKey=classic?'house.atlas.1':'house.bedside.1',prior=classic?'house.atlas.0':'house.atlas.1',notes=$('notes'),stage=$('house');
 quietHouse(stage);
 const fragments=['I drew a west wing so Mum would know where to find me after school.','The last light in the water is our kitchen window. I rubbed its pattern into this page.','Three taps. A pause. Three taps back. I know that little silver ring.','The girl asleep in the library is me. The rain has soaked through both sides of our drawing.','It was never a wall. Mum drew the other half of an open door.'];
 const acts=['The House Inside the Cabinet','Lights Left On','The Other Pencil','The Girl at the Desk','Leave a Light for Me'];
 let stable=true,room,display,busy=true,blocked=false,map=[],cycle=-1,hints=0,captionTimer=0;
 const validProfile=w=>w&&[2,3,4].includes(w.version)&&(w.version!==4||w.country?.schema===1)&&Number.isSafeInteger(w.depth)&&w.depth>=0&&w.depth<Number.MAX_SAFE_INTEGER-1&&typeof w.seed==='string'&&w.seed.trim().length&&w.seed.length<=48;
 function fresh(seed){return{version:classic?3:4,seed,depth:0,state:null,memo:[],motion:matchMedia('(prefers-reduced-motion: reduce)').matches,volume:.7,captions:false,markers:false,assisted:false,keys:'wasd',facts:{}}}
 let saved=Oa(saveKey),old=Oa(saveKey+'.previous');
 if(!validProfile(old))old=Oa(prior);
 if(!validProfile(old))old=Oa('house.atlas.0');
 let input=validProfile(saved)?saved:validProfile(old)?old:null;
 let w=fresh(input?.seed||'rain-'+Math.random().toString(36).slice(2,8)),legacy=null;
 if(input){w.pose=input.pose;w.tea=Number.isInteger(input.tea)?input.tea&3:0;if(input.west&&typeof input.west.key==='string'&&input.west.state)w.west=input.west;w.depth=input.depth;w.returned=input.returned===true&&w.depth>0&&w.depth%500===0; w.memo=Array.isArray(input.memo)?input.memo.filter(v=>typeof v==='string').slice(-12):[];
   if(input.version===2)legacy=input.state;else w.state=input.state;
   if(Number.isFinite(input.volume))w.volume=Dr(input.volume,0,1);
   for(let key of ['motion','markers','captions','assisted'])if(typeof input[key]==='boolean')w[key]=input[key];
   if(['wasd','esdf','ijkl'].includes(input.keys))w.keys=input.keys;
   if(input.facts&&typeof input.facts==='object'&&!Array.isArray(input.facts))w.facts=Object.fromEntries(Object.entries(input.facts).filter(([k,v])=>/^[A-Za-z]{2,16}$/.test(k)&&typeof v==='string'&&(k==='last'?v.length<=300:['left','centre','right','near','middle','far'].includes(v))));
 }
 if(!classic){
  w.country=Bedside.restore(input?.country,w.depth);
  lookPrefs=w.country.look;
  if(!input||input.version!==4||!w.country.visits[w.depth])Bedside.visit(w.country,w.depth);
  if(input?.version<4&&w.depth>=2&&w.depth<20&&w.state?.open)Bedside.finish(w.country,w.depth,0);
  if(input?.version===4)w.fieldPose=input.fieldPose;
 }
 moveSet=w.keys;document.querySelector('.walk span').textContent=w.keys.toUpperCase()+' to walk · Drag to look';
 function persist(){rememberWest();try{const raw=JSON.stringify(w),last=localStorage.getItem(saveKey);
 if(last!==raw){if(last&&validProfile(Oa(saveKey)))try{localStorage.setItem(saveKey+'.previous',last)}catch{}
 localStorage.setItem(saveKey,raw)}stable=true}catch{stable=false}stage.dataset.saved=String(stable);if(w.country){stage.dataset.outings=w.country.home.join('');stage.dataset.finds=Object.keys(w.country.found).length}$('number').textContent='Room '+String(w.depth+1).padStart(3,'0')+'  /  '+room.house+(stable?'':'  /  unsaved')}
 const line=text=>{$('line').textContent=text};
 function add(parent,tag,id){const x=document.createElement(tag);if(id)x.id=id;parent.append(x);return x}
 let caption=add(stage,'div','caption');caption.setAttribute('role','status');
 let sound=new HouseSound(text=>{if(!w.captions)return;caption.textContent=text;clearTimeout(captionTimer);captionTimer=setTimeout(()=>caption.textContent='',2700)});
 sound.level(w.volume);
 const inactive=()=>busy||w.returned||crossing||notes.open||blocked;
 let nextCanvas=null,other=null,live=null,pass=null,landing=null;
 function adjacent(){
  if(!other){
   nextCanvas=document.createElement('canvas');
   nextCanvas.limitZ=seamSpec.arrivalZ+.005;
   other=zt(nextCanvas,{preview:true,paused:()=>true,reduced:()=>w.motion,open:()=>false})
  }
  return other
 }
 $('world').addEventListener('webglcontextrestored',()=>pass=null);
 const eye=()=>seamSpec.eye;
 function through(c){
  const a=portalMap(c,eye());
  if(!region()||Bedside.next(w.depth)!==0)return a;
  const dest=housePose(homePlan.spawn),u=a.z-seamSpec.arrivalZ;
  return {...a,x:dest.x+a.x*Math.cos(dest.yaw)-u*Math.sin(dest.yaw),
   z:dest.z+a.x*Math.sin(dest.yaw)+u*Math.cos(dest.yaw),yaw:a.yaw+dest.yaw,pitch:a.pitch+dest.pitch}
 }
 function showPortal(gl,cam,projection,time){
  if(first())return;
  if(inWest()){cam=dormerPose(cam);projection=smallProjection(projection)}
  if(!gl||!live||!available()||cam.z<=2.1)return;
  const dest=through(cam);
  const near=cam.z-2.1;
  const width=near>.45?Math.min(960,$('world').width):$('world').width;
  if(nextCanvas.width!==width){nextCanvas.width=width;nextCanvas.height=width*9/16}
  other.drawPortal(dest,time);live.portalTime=time;
  pass??=spatialPass(gl);
  const round=/ring|keyhole|eye|loop|hinge|clock|coil|bubble|dial|knob|lens|gear|pipe|rim|cup|mouth|core|shell|bell/.test(current().exit);
  pass(nextCanvas,projection,round?[.272,.75,1.29]:seamSpec.bounds,round);
  stage.dataset.portal=String(live.id)
 }
 let renderer=zt($('world'),{portal:showPortal,projected:g=>project(g),inactive,paused:()=>notes.open||blocked,reduced:()=>w.motion,open:()=>w.state?.open});

 // Two independently saved story states, one physical scene and controller.
 let suite=null;
 const inWest=()=>!!suite&&room===suite.child;
 function storyCamera(c){return inWest()?dormerPose(c):c}
 function setView(c){renderer.view(inWest()?smallPose(c):c,crossing&&!w.motion)}
 const turnButton=add(document.querySelector('.walk'),'button','turnAround');
 turnButton.type='button';turnButton.title='Turn around (T)';turnButton.setAttribute('aria-label','Turn around');
 turnButton.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5 3 10l5 5M3 10h12a5 5 0 1 1 0 10h-2"/></svg>';
 turnButton.onclick=()=>{
   if(inactive()||!display)return;
   const c=renderer.pose();
   const yaw=c.yaw+Math.PI;
   const tilt=(!w.motion&&c.z>=nest.lip)?cabinetApproach({...c,yaw},roomFloor(c.x,c.z)):0;
   const lookingOut=insideDoor(c.x,c.z)&&Math.cos(yaw)<-.5;
   renderer.view({...c,yaw,pitch:lookingOut?.114:(inWest()?-.09:-.072+tilt),followTilt:tilt})
 };
 let lastSpot=0;
 function checkpoint(c,force=false){
   if(force&&room?.countrySite&&c&&!busy&&!crossing){w.fieldPose={depth:w.depth,x:c.x,z:c.z,yaw:c.yaw,pitch:c.pitch,fov:c.fov};persist();return}
   if(!suite||!c||busy||crossing||w.returned)return;
   if(!force&&performance.now()-lastSpot<660)return;
   lastSpot=performance.now();
   const {x,z,pitch,yaw,fov}=c;
   if([x,z,pitch,yaw,fov].every(Number.isFinite)&&allowedFloor(suite.parent,suite.child,x,z)){
    w.pose={depth:w.depth,x,z,pitch,yaw,fov};persist()
   }
 }
 window.addEventListener('pagehide',()=>checkpoint(renderer.pose(),true));
 window.addEventListener('keyup',()=>{if(!notes.open)checkpoint(renderer.pose(),true)});
 function recoverSpot(v){
   if(!v||v.depth!==w.depth)return;
   const {x,z,pitch,yaw,fov}=v;
   if(![x,z,pitch,yaw,fov].every(Number.isFinite)||Math.abs(yaw)>100000||!allowedFloor(suite.parent,suite.child,x,z))return;
   const c={x,y:roomFloor(x,z).y,z,yaw,pitch:Dr(pitch,-1.32,1.32),fov:Dr(fov,27,84)};
   const little=insideDoor(x,z)&&dormerPose(c).x>=homePlan.envelope[0];
   if(inWest()!==little)return;
   if(little&&available()){
     const q=dormerPose(c),s=threshold(q.x,q.z);
     if(s.t>0)c.y=nestY+nestScale*(s.y)
   }
   return c
 }
 function rememberWest(){
   if(inWest())w.west={key:room.key,state:w.state}
 }
 function updateLabel(){
   stage.dataset.room=room.id;stage.dataset.depth=w.depth;
   stage.dataset.entry=current().entry;stage.dataset.exit=current().exit;
   $('name').textContent=room.title;
   stage.dataset.travel='false';
   document.querySelector('.walk span').textContent=w.keys.toUpperCase()+' to walk · T to turn around'
 }
 function occupyWest(enter){
   if(!suite||enter===inWest())return;
   rememberWest();
   if(enter){
     if(!suite.visited)w.memo=[...w.memo,room.title+' · '+current().exit].slice(-8);
     suite.visited=true;
     if(region()){Bedside.finish(w.country,0,0);Bedside.visit(w.country,1)}
   }else{
     suite.westState=w.state;
     live=null;cache=null;scope++;delete stage.dataset.portal
   }
   room=enter?suite.child:suite.parent;
   w.depth=suite.base+(enter?1:0);
   w.state=enter?suite.westState:suite.outerState;
   Object.assign(suite.controller.home,enter?smallPose(room.home):room.home);
   updateLabel();hints=0;caption.textContent='';
   if(!enter&&region())Bedside.visit(w.country,0);fieldMessage='';
   sound.room(room);paint();
   sound.event('pass',enter?[0,.8,7.6]:[0,.24,2.1]);
 }
 async function makeInterior(){
   const baseDepth=w.depth-w.depth%500;
   const fetchRoom=async id=>{
     const depth=baseDepth+id;
     const raw=await Ga(id,w.seed+'/'+depth,{intro:depth===0,depth,memories:w.facts});
     return adopt(raw,Na(raw))
   };
   const parent=room.id===0?room:await fetchRoom(0);
   const child=room.id===1?room:await fetchRoom(1);
   const savedWest=w.west?.key===child.key&&HM.valid(child,w.west.state);
   const westState=room===child?w.state:savedWest?w.west.state:Na(child);
   const outerState=room===parent?w.state:Na(parent);
   child.home=housePose(homePlan.entry);
   Object.assign(child.live,westState);Object.assign(parent.live,outerState);
   const controller={...parent,home:room===child?smallPose(child.home):{...parent.home}};
   controller.prepared=mergeInterior(parent,child,$('world').width);
   suite={base:baseDepth,parent,child,controller,outerState,westState,visited:room===child||!!savedWest};
   stage.dataset.layout='shared';stage.dataset.zone='Bedroom';stage.dataset.scale=room===child?nestScale.toFixed(3):'1.000';
   stage.dataset.travel='false';
   const resumed=room.landing||recoverSpot(w.pose);delete room.landing;
   if(resumed){
    controller.landing=resumed;stage.dataset.zone=zoneAt(resumed);
    stage.dataset.scale=roomFloor(resumed.x,resumed.z).scale.toFixed(4)
   }
   controller.track=(c,dx,dz)=>{
     if(!dx&&!dz)return true;
     const oldTilt=w.motion?0:cabinetApproach(c,roomFloor(c.x,c.z));
     const pieces=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.012));
     let q;
     for(let j=0;j<pieces;j++){
       // Implicit midpoint samples prevent a big step in and a short
       // step back across the same steep part of the scale field.
       let speed=roomFloor(c.x,c.z).pace;
       if(c.z>=nest.lip-.02&&c.z<nest.lip+1.85){
         for(let n=0;n<3;n++)speed=roomFloor(c.x+dx*speed/(2*pieces),c.z+dz*speed/(2*pieces)).pace;
       }
       const here=dormerPose(c),inGate=inWest()&&available()&&here.z<3.11&&here.z>2.08&&Math.abs(here.x)<.71;
       if(inGate)speed*=threshold(here.x,here.z).scale;
       const X=c.x+dx*speed/pieces;
       let Z=c.z+dz*speed/pieces;
       if(allowedFloor(parent,child,X,c.z))c.x=X;
       // Follow a narrowing side smoothly, even when walking back at the edge.
       if(c.z<2.768&&c.z>1.68&&Math.abs(c.x)<.425&&Math.abs(dz)>0&&!allowedFloor(parent,child,c.x,Z)){
        const center=Math.sign(c.x)*Math.max(0,Math.abs(c.x)-Math.abs(c.z-Z)*1.33);
        if(allowedFloor(parent,child,center,Z))c.x=center
       }
       if(inWest()&&available()&&Math.abs(c.x-nestX)<.71*nestScale&&here.z>=2.08&&here.z<3.11){
         Z=Math.max(Z,nestZ+nestScale*(Math.abs(c.x-nestX)<.17*nestScale&&live?2.1001:2.19));
         c.z=Z
       }else if(allowedFloor(parent,child,c.x,Z))c.z=Z;
     }
     const small=insideDoor(c.x,c.z);
     q=roomFloor(c.x,c.z);
     c.y=q.y;
     const tilt=w.motion?0:cabinetApproach(c,q);
     c.pitch=Dr(c.pitch+tilt-oldTilt,-1.32,1.32);
     c.followTilt=tilt;
     occupyWest(small&&dormerPose(c).x>=homePlan.envelope[0]);
     const zone=zoneAt(c);if(stage.dataset.zone!==zone)stage.dataset.zone=zone;
     if(zone==='Kitchen'){
       const q=inWest()?dormerPose(c):c,flag=inWest()?2:1;
       if(!(w.tea&flag)&&Math.hypot(q.x-1.38,q.z-10.19)<1.54){w.tea=(w.tea||0)|flag;persist()}
     }
     if(inWest()&&available()){
       const local=dormerPose(c);
       const t=threshold(local.x,local.z);
       if(t.t>0){
        c.y=nestY+nestScale*(t.y);q.scale*=t.scale;
        if(local.z<2.101&&Math.abs(local.x)<.17&&live&&!inactive())void go(true)
       }
     }
     checkpoint(c);
     const scale=q.scale.toFixed(4);
     if(stage.dataset.scale!==scale)stage.dataset.scale=scale;
     return true
   };
   return controller
 }
 async function walkLegs(path,mini=false){
   for(const [x,z,heading] of path){
     let prev=renderer.pose();if(mini)prev=dormerPose(prev);
     const dx=x-prev.x,dz=z-prev.z,span=Math.hypot(dx,dz);
     const angle=heading??Math.atan2(dx,-dz),off=angle-prev.yaw;
     const yawDiff=Math.atan2(Math.sin(off),Math.cos(off));
     await tween(Math.max(320,span*556,Math.abs(yawDiff)*295),t=>{
       const c={...prev,x:prev.x+dx*t,z:prev.z+dz*t,yaw:prev.yaw+yawDiff*ease(t*Math.max(1,span*1.5)),pitch:prev.pitch+(-.136-prev.pitch)*ease(t*3)};
       c.y=mini?nest.height:roomFloor(c.x,c.z).y;
       renderer.view(mini?smallPose(c):c,!w.motion);
     })
   }
 }
 async function followCabinet(){
   const start=renderer.pose();
   if(!insideDoor(start.x,start.z)){
     if(start.z>2.73||Math.abs(start.x)>.426)await walkLegs(routeTo([start.x,start.z],[0,3.146],homeWalk));
     const from=renderer.pose(),span=from.z-nest.lip,samples=[0],steps=512;
     for(let j=1;j<=steps;j++)samples.push(samples[j-1]+span/steps/roomFloor(0,from.z-span*(j-.5)/steps).pace);
     await tween(Math.max(500,556*samples[steps]),t=>{
       let j=1,d=t*samples[steps];
       while(j<steps&&samples[j]<d)j++;
       const u=(j-1+(d-samples[j-1])/(samples[j]-samples[j-1]||1))/steps;
       const z=from.z-span*u,x=from.x*(1-ease(u*2)),q=roomFloor(x,z);
       const yaw=Math.atan2(Math.sin(from.yaw),Math.cos(from.yaw))*(1-ease(t*3));
       const pitch=-.072+cabinetApproach({x,z,yaw:0},q)+(from.pitch+.072-cabinetApproach(from,roomFloor(from.x,from.z)))*(1-ease(t*3));
       renderer.view({x,y:q.y,z,yaw,pitch,fov:from.fov},!w.motion);stage.dataset.scale=q.scale.toFixed(4)
     })
   }
   let c=dormerPose(renderer.pose());
   if(c.x<hx+.56){
     if(c.z>hz+.58)await walkLegs([[hx,Math.max(hz+.6,c.z-Math.min(3.95,Math.abs(c.x-hx))),0],[hx,hz,0]],true);
     else await walkLegs([[hx,hz,0]],true);
     await walkLegs([[hx,hz,Math.PI/2]],true)
   }
   await walkLegs([[.02,hz,Math.PI/2],[.02,nest.spawnZ,0]],true);
   stage.dataset.zone='Bedroom';stage.dataset.scale=nestScale.toFixed(4);
   renderer.view(smallPose(suite.child.home));occupyWest(true)
 }
 function frame(){if(display) sound.tick(storyCamera(renderer.pose()),inactive());requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 function sites(){let q=room.items;return display.sites??{probe:q[4].at,compare:q[0].at,answers:[q[2].at,q[3].at,q[4].at],final:q[0].at}}
 function commands(){
   const s=w.state,m=room.mystery,v=sites();
   if(s.phase===0)return [['probe',m.probe,v.probe],...(m.again?[['probe',m.again,v.alt||v.probe,1]]:[])];
   if(s.phase===1)return [['compare',m.compare,v.compare]];
   if(s.phase===2)return m.answers.map((name,i)=>['choose',name,v.answers[i],i]);
   if(s.phase===3)return [['finish',m.finish,v.final]];
   return []
 }
 function project(g){
   if(!g?.pose||!room)return;
   if(suite){
    const zone=zoneAt(g.pose);
    if(stage.dataset.zone!==zone)stage.dataset.zone=zone;
    const size=roomFloor(g.pose.x,g.pose.z).scale;
    if(!inWest()&&stage.dataset.scale!==size.toFixed(4))stage.dataset.scale=size.toFixed(4)
   }
   if(region())fieldFrame(g);else pointer.hidden=true;
   for(const button of $('targets').children){
    let [x,y]=g.project(inWest()?smallPoint(button.site):button.site);
    const show=Number.isFinite(x+y)&&x>20&&x<1580&&y>60&&y<825&&(button.field?fieldVisible(button,storyCamera(g.pose)):houseVisible(room,storyCamera(g.pose),button.site));
    button.hidden=!show;
    if(show){button.style.left=x/16+'%';button.style.top=y/9+'%'}
   }
 }
 function point(cmd,step,detail=false){
   let target=cmd[2]; if(!target)return;
   if(inWest()){setView(step===3?room.home:{x:1.979,y:1,z:3.814,yaw:.248,pitch:-.001,fov:52});return}
   const config=houseAngle(room,target,detail,step);
   if(room.station&&step>0){
    const st=room.station;
    const zz=Math.min(6.89,st.cz+2.65);
    Object.assign(config,{x:st.cx*room.shell.side,y:st.height+.71,z:zz,yaw:0,pitch:-.117,fov:39});
   }
   if(step===2&&room.family===1)config.fov=48;
   setView(config)
 }
 function paint(focus=false){
   let s=w.state,m=room.mystery;
   if(room.countrySite)syncCountry(s);
   if(region()&&inWest()&&s.open)Bedside.finish(w.country,1,0);
   Object.assign(room.live,s);renderer.state();
   let describe=false;
   if(s.phase===2&&s.choice<0){
     const prompt={bed:'One pillow keeps its shape in the glass. Which one?',hall:'Look for chalk on the outside. Which locker faces that pane?',rain:'One pipe is drinking the rain. Where should the bucket go?',compare:'Find the changed object. Its seal is written below.',isolate:'Disconnect both still objects. Leave the moving one alone.',parallax:'Mark the moving object. Then choose its place as seen from behind.'};
     const question=inWest()?"Which pillow stayed pressed down?":m.pattern&&['bed','hall','rain'].includes(m.kind)?null:prompt[m.kind]||prompt[m.skill];
     describe=!!question&&!w.captions;
     if(describe)line(question+(m.skill==='compare'&&m.sigils?' '+m.sigils.join('  ·  '):''));
   }
   if(!describe)line(s.line);
   if(inWest()&&s.phase===1&&/mirror|glass/i.test(s.line))line(m.found);
   stage.dataset.step=s.phase;stage.dataset.section=current().section;stage.dataset.still=String(w.motion);
   const root=$('targets'),bar=$('verbs');bar.replaceChildren();root.replaceChildren();
   function make(label,action,parent=bar){
     let b=add(parent,'button');b.type='button';b.textContent=label;b.onclick=action;return b;
   }
   if(region())fieldPins(make,root,bar);
   if(room.countrySite){
    if(s.open)preheat();
    line(fieldMessage||'');project(display);persist();return
   }
   const revision=s.revision;
   if(w.returned){
    $('staff').hidden=false;$('name').textContent='Leave a Light for Me';
    line('Mum turns the notebook around. “I left it open for you.” On the table, two cups are still warm.');
    make('Read the last page',()=>$('book').click());
    persist();$('number').textContent='Home · 500 rooms';return
   }
   if(!s.open&&!first()){
    if(!inWest())for(const [idx,site] of room.items.entries()){
      const b=make('',()=>{if(!inactive()&&houseVisible(room,storyCamera(renderer.pose()),site.at))act({op:'inspect',index:idx,rev:revision})},root);
      b.site=site.at;b.className='examine';b.tabIndex=-1;b.dataset.slot=idx;
      b.setAttribute('aria-label','Examine '+site.name);add(b,'span').textContent=site.name;
    }
    for(const cmd of commands()){
     let [op,label,site,index=0]=cmd;
     const action=()=>act({op,index,rev:revision},cmd);
     const b=make(label,action);b.dataset.verb=op;b.dataset.index=index;
     if(!site||!inWest()&&op==='probe'&&index===1)continue;
     let dot=make('',()=>{if(houseVisible(room,storyCamera(renderer.pose()),site))action()},root);
     dot.className='pin'+(w.markers?'':' clear');dot.setAttribute('aria-label',label);dot.tabIndex=-1;dot.site=site;
     add(dot,'span').textContent=label
    }
    if(describe){let a=make('Describe',()=>{line(inWest()?m.clue.replaceAll('{at}',m.word):s.line);a.setAttribute('aria-pressed','true')});a.id='describe';a.title='Describe the physical evidence'}
    if(s.phase>0){let r=make('↶',()=>act({op:'reset',rev:revision}));r.setAttribute('aria-label','Repeat experiment');r.title='Repeat experiment'}
   }
   if(first())line(fieldMessage||'');
   else if(room.id===1&&s.phase===0)line('');
   if(s.open&&!first()){
     line(w.depth%20===19?leaves[Math.floor(w.depth%500/20)]:'');
     preheat()
   }else if(focus)bar.querySelector('button')?.focus({preventScroll:true});
   project(display);persist()
 }
 async function act(action,cmd){
  if(inactive()||w.state.open)return;
  const focus=$('verbs').contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  busy=true;
  try{
   const prev=w.state, res=await Ma(room,prev,action);
   if(res.event==='ignored')return;
   w.state=res.state;let q=sites(),n=w.state.phase,m=room.mystery;
   const event=res.event==='turn'?'inspect':res.event==='found'?({bed:'pillow',hall:'locker',rain:'bucket'}[m.kind]||'map'):res.event;
   const source=cmd?.[2]||room.items[action.index??0].at;
   sound.event(event,source,{id:room.key+'/'+w.state.revision,mirror:q.compare});
   if(res.event==='open'){
    w.facts[m.kind]=m.word;w.facts['last']=w.state.carry;
    if([19,199,299].includes(w.depth%500))w.facts[({19:'thread',199:'light',299:'knocks'})[w.depth%500]]=['left','centre','right'][m.key];
   }
   if(action.op==='reset')renderer.reset();
   else if(cmd){
    if(res.event==='open'){alignAfterPuzzle();renderer.reset()}
    else if(res.event==='wrong')point(cmd,prev.phase,true);
    else if(res.event==='found'&&room.family===3)point(['finish',null,q.final],3,true);
    else if(res.event==='found')point(cmd,prev.phase,true);
    else if(res.event==='evidence'||res.event==='turn')point(cmd,1,true);
    else point(cmd,prev.phase);
   }
   hints=0;paint(focus)
  }catch(err){console.error(err);line('That action was interrupted. Try again.')}finally{busy=false}
 }
 async function load(){
  busy=true;fieldMessage='';focusedField=null;suite=null;stage.dataset.layout='single';live=null;scope++;delete stage.dataset.portal;display=null;renderer.suspend();caption.textContent='';hints=0;
  try{
   let run=Math.floor(w.depth/500);
   if(cycle!==run){map=Ya(w.seed,run);cycle=run}
   let id=map[w.depth%500];
   const staged=cache?.key===w.seed+'/'+w.depth?await cache.value:null;cache=null;
   const data=staged?.data??await Ga(id,w.seed+'/'+w.depth,{intro:w.depth===0,depth:w.depth,memories:w.facts});
   if(!HM.valid(data,w.state)){
    const incomplete=w.state||legacy?.step;
    w.state=Na(data);
    if(legacy?.open&&legacy?.key?.startsWith('1.'+data.seed+'.'+id+'.')&&legacy.step===(w.depth?2:1)){
     Object.assign(w.state,{open:true,phase:4,mark:data.mystery.stamp,choice:data.mystery.key,line:'This passage was already unlocked in my notebook.'})
    }else if(incomplete)w.state.line='Your notes are safe. Look again here. '+w.state.line;
   }
   legacy=null;room=staged?.obj??adopt(data,w.state);
   if(room.countrySite){syncCountry(w.state);Object.assign(room.live,w.state);
    const c=w.fieldPose;
    if(!landing&&c&&c.depth===w.depth&&[c.x,c.z,c.yaw,c.pitch,c.fov].every(Number.isFinite)&&room.limit(c.x,c.z)){
      landing={x:c.x,z:c.z,y:1+Bedside.height(w.country,w.depth,c.x,c.z),yaw:c.yaw,pitch:Dr(c.pitch,-1.29,1.29),fov:Dr(c.fov,40,84)}
    }
   }
   bindRoom();if(landing){room.landing=landing;landing=null}
   const paired=!w.returned&&(id===0||id===1);
   const target=paired?await makeInterior():room;
   display=await renderer.load(target);
   if(suite)delete target.landing;
   $('name').textContent=room.title;
   $('lens').style.opacity=1;
   sound.room(room);paint();
   stage.dataset.room=id;
   stage.dataset.depth=w.depth;
   if(!room.countrySite&&w.state.phase===0&&!first()&&id!==1){
     const d=w.depth%500;
     if(d===20&&w.country?.done?.[19]!==undefined)line(w.country.done[19]?'My lamp casts two shadows in the school corridor.':'The smell of Ione’s tea follows me to school.');
     else line((d%100===0?fragments[Math.floor(d/100)-1]+' ':d%20===0?current().section+' · ':'')+w.state.line)
   }
   if(suite)updateLabel();else document.querySelector('.walk span').textContent=w.keys.toUpperCase()+' to walk · Drag to look';
  }catch(err){console.error(err);line('The room could not load. Reload to recover the last checkpoint.');$('lens').style.opacity=1}
  finally{busy=false;if(display&&!crossing)project(display)}
 }
 let crossing=false,cache=null,scope=0;
 const current=()=>atlas[w.depth%500];
 const first=()=>w.depth%500===0;
 const available=()=>!w.returned&&(first()||w.state?.open);
 function preheat(){
   const d=region()?Bedside.next(w.depth):w.depth+1,key=w.seed+'/'+d;
   if(cache?.key===key)return; const serial=++scope;
   const facts={...w.facts};
   cache={key,value:Ga(atlas[d%500].id,key,{depth:d,memories:facts}).then(async data=>{
    let obj=adopt(data,Na(data));
    if(d===0){obj.home=housePose(homePlan.spawn)}
    else if(d%500===0){obj.kitchen=true;obj.home={x:0,y:1.91,z:6.35,pitch:-.22,yaw:0,fov:52}}
    const p=xt(obj.home??_E(obj));
    if(serial!==scope)return null;
    const prepared=pa(obj,p.project,$('world').width);obj.prepared=prepared;
    await adjacent().load(obj);obj.prepared=prepared;
    if(serial!==scope)return null;
    live=obj;renderer.state();
    return {obj,data}
   }).catch(err=>{console.error(err);cache=null;return null})}
 }
 function adopt(data,state){
  let obj={...data,live:{...state}};
  if(!classic&&data.depth>=0&&data.depth<20&&!w.returned){
    obj.country=w.country;
    if(obj.id>=2){
     obj.countrySite=true;obj.grid=Bedside.layout(obj.id,w.seed);
     obj.home={x:0,y:1,z:6.17,yaw:0,pitch:-.058,fov:72};
     obj.limit=(x,z)=>Bedside.walk(obj.grid,x,z,w.country,obj.id);
     if(w.country.done[obj.id]!==undefined)Object.assign(obj.live,{phase:4,open:true})
    }
  }
  if(w.returned&&obj.id===0){obj.kitchen=true;obj.home={x:0,y:1.91,z:6.35,pitch:-.22,yaw:0,fov:52};return obj}
  if(obj.id===0)obj.home=housePose(homePlan.spawn);
  return obj
 }
 // The ordinary framing is asymmetrical. Once the puzzle is solved, give
 // forward-only players a clear sightline at standing height without any UI.
 function alignAfterPuzzle(){
   if(room.id<=1)return;
   Object.assign(room.home,{x:0,y:nest.height,yaw:0,pitch:-.209});
   room.speed=1;stage.dataset.scale='1'
 }
 function bindRoom(){
  stage.dataset.scale='1';room.speed=1;stage.dataset.exit=current().exit;stage.dataset.entry=current().entry;
  if(room.id<=1)return;
  room.home={...(room.home||_E(room))};
  if(w.state?.open)alignAfterPuzzle();
  Object.defineProperties(room,{
   track:{value:(cam,dx,dz)=>{
    if(!available())return false;
    if(Math.abs(cam.x)<.7&&cam.z>=2.09&&cam.z<3.11&&(cam.z<2.32||dz<0||Math.abs(dx)<.0001)){
      const q=threshold(cam.x,cam.z,eye()),limit=.32-seamSpec.collisionRadius*q.scale;
      const clearance=.69;
      cam.x=Dr(cam.x+dx,-Math.max(clearance,Math.abs(cam.x)),Math.max(clearance,Math.abs(cam.x)));
      const aligned=Math.abs(cam.x)<Math.min(.17,limit);
      cam.z=Math.max(aligned&&live?2.1001:2.18,cam.z+dz);return true
    }
    if(Math.abs(cam.x+dx)<.72&&cam.z+dz<2.12&&cam.z+dz>1.05)return true;
    return false
   }},
   approach:{value:cam=>{
    if(room.countrySite&&(!available()||cam.z<1.9))cam.y=1+Bedside.height(w.country,w.depth,cam.x,cam.z);
    if(!available()||inactive()||crossing)return;
    const q=threshold(cam.x,cam.z,eye());
    if(q.t>0||room.speed<1){
      cam.y=q.y;room.speed=q.scale;stage.dataset.scale=q.scale.toFixed(3);
      if(cam.z<2.101&&Math.abs(cam.x)<.17&&live&&!inactive())void go(true)
    }
   }}
  });
 }
 function tween(ms,fn){
  if(w.motion){fn(1);return Promise.resolve()}
  return new Promise(resolve=>{let last=performance.now(),elapsed=0,shown=-1;
  function step(now){
   const serial=$('world').dataset.frame;
   if(suite&&(serial===shown||blocked||document.hidden)){
    requestAnimationFrame(step);return
   }
   // On a slow GPU, wait for the preceding pose to be submitted. The
   // shrinking corridor must not disappear during one long frame.
   elapsed+=Math.min(suite?88:170,Math.max(0,now-last));
   last=now;shown=serial;
   let t=Math.min(1,elapsed/ms);fn(suite&&first()?softProgress(t):ease(t));if(t>=1)resolve();else requestAnimationFrame(step)
  }requestAnimationFrame(step)})
 }
 async function go(walked=false){
   if(inactive()||crossing||!available())return;
   crossing=true;busy=true;stage.dataset.travel='true';
   const old={...w,country:w.country?structuredClone(w.country):undefined,facts:{...w.facts},memo:[...w.memo]};
   try{
    if(suite&&first()){await followCabinet();return}
    if(!cache)preheat();
    if(!await cache.value)throw Error('The next room could not load');
    if(!walked&&!w.motion){
     if(inWest()){
       const c=dormerPose(renderer.pose());
       if(c.z>2.73||Math.abs(c.x)>.4)await walkLegs(routeTo([c.x,c.z],[0,3.146],(x,z)=>homeWalk(x,z,true)),true)
     }
     const from=storyCamera(renderer.pose());
     await tween(1350,t=>{
      const x=from.x*(1-t),z=from.z+(2.1001-from.z)*t,q=threshold(x,z);
      setView({x,z,y:q.y,yaw:from.yaw*(1-t),pitch:from.pitch*(1-t)-.18*Math.sin(Math.PI*q.t),fov:from.fov+(55-from.fov)*t});
      stage.dataset.scale=q.scale.toFixed(3)
     })
    }
    const c=walked?storyCamera(renderer.pose()):{x:0,y:eye(),z:2.1,yaw:0,pitch:0,fov:55};
    landing=through({...c,z:2.1});
    sound.event('pass',[0,eye(),2.1]);
    w.memo=[...w.memo,room.title+' · '+current().exit].slice(-8);
    if(w.depth%500===499)w.returned=true;
    const target=region()?Bedside.next(w.depth):w.depth+1;
    let message='';
    if(region()){
      if(target===0){
       message=Bedside.returning(w.country,w.depth);cache=null;
       w.country.resume=0
      }
      Bedside.visit(w.country,target)
    }
    w.pose=null;w.fieldPose=null;w.depth=target;w.state=null;
    await load();if(message)notice(message);
    if(!display)throw Error('restore');
   }catch(err){console.error(err);w=old;cache=null;await load()}
   finally{crossing=false;busy=false;stage.dataset.travel='false';if(display)project(display);if(w.returned)$('staff').hidden=false;}
 }

 // Assistance is opt-in, lives with accessibility preferences, and never
 // skips a puzzle. Manual exploration has no travel button or route markers.
 const assist=()=>{if(w.assisted&&available()&&!inactive())void go()};
 let lastTap=null;
 $('lens').addEventListener('pointerup',ev=>{
   if(!w.assisted||!ev.isPrimary||ev.target.closest('button')||inactive())return;
   if(downAt&&Math.hypot(ev.clientX-downAt[0],ev.clientY-downAt[1])>9){lastTap=null;return}
   if(lastTap&&ev.timeStamp-lastTap.t<360&&Math.hypot(ev.clientX-lastTap.x,ev.clientY-lastTap.y)<28){
     lastTap=null;assist()
   }else lastTap={x:ev.clientX,y:ev.clientY,t:ev.timeStamp}
 });
 $('help').after($('hint'));$('hint').textContent='Ask for a hint';
 $('hint').onclick=()=>{
  if(notes.open)notes.close();
  if(w.returned){$('book').click();return}if(inactive())return;const s=w.state,m=room.mystery;
  if(room.countrySite){fieldHint();return}
  if(region()&&first()&&w.country.home.length){notice(nextClue());return}
  if(available()){
   if(first()&&insideDoor(renderer.pose().x,renderer.pose().z))line('Follow the lamps to the last picture. Turn right.');
   else if(first())line(hints++===0?'Something low in the room has a different light.':'Walk close to the gap between the lower dresser doors.');
   else line('Look carefully at the '+current().exit+'. Walk toward its centre.');
   return
  }
  let answer=m.pattern?m.pattern.map(x=>m.answers[x]).join(' · '):m.answers[m.key];
  if(m.pattern&&s.sequence.length)answer=(m.skill==='isolate'?m.pattern.filter(x=>!s.sequence.includes(x)):m.pattern.slice(s.sequence.length)).map(x=>m.answers[x]).join(' · ');
  if(m.skill==='align')answer=(s.pointer===m.key?'':m.answers[(m.key-s.pointer+3)%3===1?1:0]+' · ')+m.answers[2];
  const hint=[...m.hint,s.phase===2?'Try '+answer+'.':commands()[0][1]+'.'];
  line(hint[Math.min(2,hints++)]);point(commands()[s.phase===2?Math.floor(m.n/2):0],s.phase)
 };
 $('sound').onclick=()=>{
  sound.toggle(!sound.on);$('sound').setAttribute('aria-pressed',String(sound.on));
  if(sound.on)sound.event('inspect',room.items[0].at);else caption.textContent=''
 };
 const nextMap=document.createElement('button');nextMap.id='nextMap';$('history').after(nextMap);
 nextMap.onclick=()=>{notes.close();w.west=null;w.tea=0;w.pose=null;w.returned=false;w.facts={};w.state=null;cache=null;load()};
 $('book').onclick=()=>{
   if(busy||crossing||!room)return;
   const clues=Oa('the-unmapped-house.stage-prototype.v1')?.clues?.length||0;
   $('history').textContent=w.depth+' rooms mapped. '+(w.returned?'Home':current().section)+(clues?' '+clues+' school clues kept.':'');
   const returned=w.returned===true;
   const nth=Math.floor((w.depth%500)/100);
   nextMap.hidden=!returned;
   nextMap.textContent='Explore map '+(cycle+1)+'  →';
   notes.classList.toggle('returning',returned);
   notes.querySelector('h1').textContent=returned?'Welcome home, Nara':'My notebook';
   $('map').textContent=returned?fragments[4]:(cycle?'Map '+(cycle+1)+'  ·  ':'')+nth+' of 5 fragments · '+(w.facts.last||'The map begins with a blank square.');
   $('history').after($('map'));
   function list(id,lines){$(id).replaceChildren();for(const msg of lines)add($(id),'li').textContent=msg}
   if(w.tea){
    const clue=w.tea===3?'Two cups at home. In the smaller kitchen there was only one. The ring beside it was still wet.':w.tea===1?'Mum left both cups on the table. Mine still had the spoon in it.':'Someone picked up a cup just before I arrived.';
    $('map').textContent+='  ·  '+clue
   }
   $('fragments').hidden=w.depth<100;
   list('leaves',fragments.slice(0,returned?5:nth));
   let memory=$('memory')||document.createElement('p');memory.id='memory';$('map').after(memory);
   memory.textContent=[['Flower',w.facts.thread],['Window',w.facts.light],['Knocks',w.facts.knocks]].filter(x=>x[1]).map(x=>x.join(' · ')).join('   /   ');list('log',[...w.memo.slice(-3),...w.state.log.slice(-3)]);
   $('assisted').checked=w.assisted;$('motion').checked=w.motion;$('captionToggle').checked=w.captions;$('markers').checked=w.markers;
   $('volume').value=w.volume*100;$('keys').value=w.keys;$('seed').value=w.seed;
   $('saved').textContent=stable?'Saved on this device. Starting a new map replaces this journey.':'Storage unavailable. This session is temporary.';
   const journey=$('journey')||document.createElement('details');journey.id='journey';journey.replaceChildren();$('map').after(journey);
   add(journey,'summary').textContent=acts[Math.floor(w.depth%500/100)]+' · '+current().section;
   for(let d=19;d<=(returned?499:w.depth%500-1);d+=20){
    const x=atlas[d];add(journey,'p').textContent=x.section+' — '+leaves[Math.floor(d/20)]+' '+x.bridge
   }
   add(journey,'p').textContent=returned?'The last page smells of tea.':room.title+'. '+(first()?'Rain keeps time on the glass.':'I mark this page for later.');
   if(returned)$('map').textContent='Mum opens the door. Two warm cups, one silver ring, the stripe of light across my bed. “I left it open for you.” The rain stops.';
   if(w.country)notebook();
   notes.showModal();notes.scrollTop=0
 };
 $('close').onclick=()=>notes.close();$('credits').onclick=()=>{$('staff').hidden=!$('staff').hidden};
 $('volume').oninput=()=>{w.volume=Number($('volume').value)/100;sound.level(w.volume);persist()};
 $('keys').onchange=()=>{moveSet=w.keys=$('keys').value;document.querySelector('.walk span').textContent=w.keys.toUpperCase()+(suite?' to walk · T to turn around':' to walk · Drag to look');persist()};
 for(const [id,k] of [['assisted','assisted'],['motion','motion'],['captionToggle','captions'],['markers','markers']])$(id).onchange=()=>{w[k]=$(id).checked;caption.textContent='';paint();if(w.country&&notes.open)notebook()};
 $('travel').onsubmit=async ev=>{ev.preventDefault();const name=$('seed').value.trim();if(!name||!confirm('Replace the current map and start at the bedroom?'))return;w={...w,seed:name,west:null,tea:0,pose:null,returned:false,depth:0,state:null,facts:{},memo:[]};if(w.country){w.country=Bedside.stock();Bedside.visit(w.country,0);lookPrefs=w.country.look;w.fieldPose=null}cycle=-1;cache=null;notes.close();$('staff').hidden=true;await load()};
 window.addEventListener('keydown',ev=>{
  if(ev.repeat||ev.altKey||ev.metaKey||ev.ctrlKey||ev.target.matches('input,select,textarea'))return;
  if((ev.code==='KeyF'&&moveSet!=='esdf'||ev.code==='Enter'&&ev.target===document.body)&&focusedField&&!inactive()){focusedField.click();return}
  if(ev.code==='KeyG'&&w.assisted&&!notes.open){assist();return}
  if(ev.code==='KeyT'&&suite&&!inactive()){turnButton.click();return}
  if(ev.code==='KeyN')notes.open?notes.close():$('book').click();
  else if(ev.code==='KeyH'&&!notes.open)$('hint').click();
  else if(ev.code==='KeyR'&&!notes.open){$('book').click();$('seed').focus()}
  else if(!inactive()&&ev.code==='Escape')renderer.reset()
 });
 $('world').addEventListener('surfacegone',()=>{blocked=true;$('view').inert=true;line('Restoring the room…')});
 $('world').addEventListener('repaint',()=>{blocked=false;$('view').inert=false;if(display)paint()});
 await load();
}
