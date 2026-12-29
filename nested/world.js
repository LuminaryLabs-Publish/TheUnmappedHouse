// A sighting cabinet grows out of the room's architecture. The active evidence
// remains in the depth buffer, even with motion and all screen markers off.
function buildChapterArt(r,mesh,palette,display,halo,group) {
 const {box,ball,pole,ring}=mesh, {side}=r.shell,m=r.mystery;
 const {cx,cz,height,layout}=r.station;
 const gold='#cb9e5d@brass',dark='#201922@wood',ink='#0d222c@paint',ivory='#edd3a3@paper',blush='#973d36@cloth';
 const wood=palette.wood, tints=[ink,'#20423b@paint','#472537@cloth','#422c30@wood','#1b2942@paint'];
 const X=k=>cx+(k-1)*.68*side, Y=height, z=cz, at=(x,y,d)=>[x*side,y,d];
 const article=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,wood);
 const consoleTop=[cx*side,Y+.30,cz+.1];
 display.sites={probe:r.items[4].at,compare:consoleTop,answers:[0,1,2].map(i=>at(X(i),Y+.017,cz+.345)),final:at(cx,Y+.45,cz+.09)};
 if(r.family===2||r.family===20||r.family===19)display.sites.probe=r.items[3].at;
 const family=r.family;
 const format=[4,3,2,1,2,1,4,0,3,4,1,2,0,4,3,2,3,0,1,0,0,4,3,2,1][family];
 const base=Y-.012;
 const arch=tints[(r.family+layout)%5];
 if(format===2){
  for(let i=0;i<3;i++){
   const x=X(i);
   pole(x,base*.5,z,.146,.223,base,'#cbc1ad@paint',0,0,false,8);
   for(let y of [.05,.136,base-.099])pole(x,y,z,.24,.269,.084,ink,0,0,false,8);
   ring(x,Y-.12,z,.25,.02,gold,Math.PI/2)
  }
 }else if(format===3){
  for(let side of [-1,1]){
   pole(cx+side*.836,Y/2,z,.076,.108,Y,ink);
   for(let y of [.16,Y-.185])pole(cx+side*.836,y,z,.127,.129,.065,gold);
   ring(cx+side*.836,Y*.48,z,.225,.046,gold);
   pole(cx+side*.836,.062,z,.26,.3,.106,ink);
  }
  for(let y of [.208,.295])pole(cx,y,z,.039,.04,1.717,'#b27241@brass',Math.PI/2)
 }else if(format===0){
  article(cx,Y*.49,z-.12,2.21,Y*.98,.52,dark);
  for(let i=0;i<3;i++){
   article(X(i),Y*.52,z+.158,.624,Y*.78,.06,arch);
   box(X(i),Y*.52,z+.2,.50,Y*.68,.028,dark);
   ball(X(i),Y*.79,z+.24,.031,.031,.043,gold)
  }
 }else{
  for(let a of [-1,1])for(let b of [-1,1]){
   pole(cx+a*.94,Y/2,z+b*.19,.046,.063,Y,dark);
   for(let y of [.12,Y-.16])pole(cx+a*.94,y,z+b*.19,.071,.071,.061,gold);
  }
  article(cx,.18,z,2.05,.06,.53,dark)
 }
 article(cx,Y-.055,z,2.25,.11,.64,'#96654b@wood');
 box(cx,Y-.093,z+.33,2.24,.016,.032,gold);
 if(format===0||format===4)box(cx,Y+.42,z-.273,2.13,.875,.07,arch);
 for(let j=0;j<4;j++){
   if(format===2||format===1||format===3)continue;
   const x=cx+(j-1.5)*.68;
   pole(x,Y+.426,z-.216,.028,.039,.88,gold);
   if(j===0||j===3){
    pole(x,Y+.41,z+.218,.038,.047,.91,dark);ball(x,Y+.89,z+.21,.068,.078,.068,gold)
   }
 }
 for(let i=0;i<3;i++){
  const x=X(i), tint=tints[(i+r.family)%5];
  if(format===0||format===4)box(x,Y+.4,z-.221,.607,.763,.015,ink);
  if(format===4){
    for(let a=0;a<6;a++)box(x+(a-2.5)*.082,Y+.54,z-.207,.026,.34+.11*Math.sin(a*.61),.022,gold)
  }
  if(format===2)ring(x,Y+.353,z-.195,.306,.022,gold);
  if(format===3){
    for(let k of [-1,1]){
     pole(x+k*.296,Y+.33,z-.16,.027,.031,.708,ink);
     pole(x+k*.296,Y+.685,z-.16,.034,.038,.067,gold)
    }
    pole(x,Y+.688,z-.16,.025,.025,.59,gold,Math.PI/2)
  }
  if(format===1){
   for(let t of [-1,1]){
    pole(x+t*.28,Y+.26,z-.183,.018,.025,.54,gold);
    box(x+t*.14,Y+.602,z-.183,.32,.035,.053,gold,null,0,0,-t*.462)
   }
  }
  drawRelic(r,mesh,i,x,Y+.024,z,group);
  // The pins and lip have actual depth, including the reverse side.
  for(const edge of [-1,1]){
    box(x,Y-.044,z+.345*edge,.298,.144,.011,gold);
    box(x,Y-.043,z+.354*edge,.28,.123,.012,ink);
    for(const k of [-1,1])box(x+.119*k,Y-.043,z+.363*edge,.015,.017,.011,gold,null,0,0,.785)
  }
  // Embossed index strokes remain intelligible without colour.

  for(let k=0;k<=i;k++)box(x+(k-i/2)*.046,Y-.043,z+.365,.015,.076,.012,gold);
  if(i===m.key)group(()=>{
    for(let sign of [-1,1])box(x+sign*.046,Y+.702,z+.10,.118,.022,.028,'#ffc979@brass',null,0,0,sign*.57,true)
  },(M,B,v)=>{if(!v.phase)M[13]=-100;else M[13]+=v.echo*.029});
  group(()=>{ball(x,Y+.79,z+.153,.028,.027,.027,'#ffe69d@brass',0,true)},
  (M,B,v)=>{
    let live=r.live||{};
    const show=m.skill==='align'?i===live.pointer:
          v.phase>=3?i===m.key:(live.sequence||[]).includes(i)||v.phase===1&&i===m.reference&&m.skill==='memory';
    if(!show)M[13]=-55
  })
 }
 group(()=>{
  if(format===2||format===1||format===3){
    for(let x of [X(0),X(1),X(2)])ball(x,Y+.011,z,.265,.026,.217,arch);
    return
  }
  article(cx,Y+.926,z,2.276,.104,.616,arch);
  box(cx,Y+.869,z+.3,2.21,.024,.025,gold);
  for(const a of [-1,1])box(cx+a*.442,Y+.995,z,.88,.046,.316,gold,null,0,0,-a*.128);
  ring(cx,Y+1.065,z+.21,.118,.019,gold)
 },(M,B,v)=>M[13]+=.25*v.release);
 halo(cx,Y+.50,cz+.66,63,'#ffd097');
}

function weatherInGlass(r,mesh,group){
 const {box,ball}=mesh,{side,wall,offset,width,construction}=r.shell;
 const rng=Ce(r.seed+'/vitreous'), hall=r.family===1;
 const aperture=['gantry','clockwork','pipes','orrery','porthole'].includes(construction)?.72:1;
 for(let j=0;j<(hall?36:23);j++){
  const spot=(rng.next()-.5)*1.54*aperture,
        x=hall?-width/2+.25:-2.07+offset+spot,
        z=hall?-1-4.4*(j%3)+spot:wall+.314,
        y=2.61+aperture*2.51*(rng.next()-.5),
        speed=.39+rng.next()*.68;
  group(()=>box(x,y,z,.006,.038+.086*rng.next(),.006,'#86aaca@water',null,0,0,.121,true),
    (m,b,v)=>{if(!v.still)m[13]=2.61+aperture*(1.24-((y+speed*v.time)%2.48))})
 }
 for(let i=0;i<15;i++){
   const x=(rng.next()-.5)*5.7,y=.62+2.4*rng.next(),z=-.9+3.8*rng.next();
   group(()=>box(x,y,z,.009,.009,.009,'#d1ae70@brass',null,0,0,.81,true),
     (m,b,v)=>{m[12]=b[12]+.12*Math.cos(i+v.time*.27);m[13]=b[13]+.089*Math.sin(i+v.time*.57)})
 }
}
