// Each family has a load-bearing section and use-specific wall construction.
// A plan selects one of five footprints and one of four transverse roof systems.
export const sections=[
 ['four-poster','timber',10.8,4.79],['school-arcade','clerestory',6.2,4.65],
 ['reading-balcony','stacks',11.35,5.88],['wash-vault','pipes',10.44,4.62],
 ['meridian-dome','orrery',12.25,6.82],['winter-garden','glasshouse',12.14,5.85],
 ['chamber-stage','acoustic',11.73,5.17],['ward','screens',10.96,4.72],
 ['bath-loggia','ceramic',11.16,4.98],['transmitter','baffle',10.67,5.05],
 ['bay-parlour','oak',11.48,4.72],['sculpture-court','colonnade',12.16,6.14],
 ['north-light','glazing',11.09,5.7],['spinning-loft','sawtooth',12.06,5.23],
 ['engine-hall','gantry',11.91,5.66],['nave','lancet',11.58,6.68],
 ['tidal-tunnel','porthole',10.76,5.1],['market-hall','awning',12.02,5.46],
 ['sanctum','alcove',11.06,5.33],['oak-study','coffer',10.72,4.81],
 ['record-stack','drawers',10.93,5.73],['bell-tower','clockwork',11.02,6.53],
 ['apothecary','niche',10.54,5.22],['train-shed','platform',12.42,6.09],
 ['garret','gable',10.64,4.95]
]
export function floorplan({family,plan}){
 const [name,construction,span,rise]=sections[family]
 const foot=plan%5,roof=Math.floor(plan/5),phase=(family+foot)%5
 const width=span+foot*.17+roof*.081
 const bays=3+roof,arcade=family===1
 const wall=arcade?-14-4.4*roof-.29*foot:-2.59-.34*phase-.27*roof
 const height=rise+.21*roof+.07*foot
 const sides=Array.from({length:4+foot},(_,i)=>{
  const at=i/(3+foot)
  // The inside face is the walk boundary. Return walls fill the change in span.
  return [.06,.15+.54*at,.12+.62*(i%2),.12+.65*Math.sin(Math.PI*at),.1+.72*Number(i===1||i===4)][foot]
 })
 return {shape:arcade?'arcade':name,construction,width,wall,height,roof,foot,sides,
   bays:arcade?bays:3+phase,arch:(family+plan)%4,vault:roof,
   side:plan%2?-1:1,offset:arcade?0:(foot-2)*.055}
}
export function insetAt(s,z){
 const i=Math.max(0,Math.min(s.sides.length-1,Math.floor((z-s.wall)/(7.6-s.wall)*s.sides.length)))
 return s.sides[i]
}
export function buildSection(room,mesh,f){
 const s=room.shell,{width,height:H,wall:w,construction:c,foot,roof,sides}=s
 const {box:b,ring,pole}=mesh,X=width/2,L=7.6-w,D=L/sides.length
 const cream='#d9ceaa',iron='#183042',g=f.brass,oak='#784837',dark=f.dark
 const metal=['pipes','clockwork','gantry','porthole','platform','sawtooth','orrery'].includes(c)
 const glass=['glasshouse','glazing','lancet','sawtooth','platform'].includes(c)
 const beam=metal?iron:dark
 const sill=c==='ceramic'||c==='colonnade'?cream:beam
 const base=mesh.drawCount()
 function post(x,z,h){
  pole(x,h/2,z,.109,.15,h,sill)
  for(let y of [.19,1.13,h-.16])pole(x,y,z,.177,.183,.119,g)
 }
 for(const sign of [-1,1]){
  for(let i=0;i<sides.length;i++){
   const z=w+(i+.5)*D,x=sign*(X-sides[i]),prev=i?sides[i-1]:0
   const skin=metal?'#526073':c==='ceramic'?'#739995':glass?'#364651':'#fff'
   b(x+sign*.052,H*.5,z,.109,H,D+.004,skin,metal||glass||c==='ceramic'?null:f.wallpaper)
   b(sign*(X-(sides[i]+prev)/2),H*.5,z-D/2,.11+Math.abs(sides[i]-prev),H,.109,sill)
   b(x-sign*.04,.48,z,.12,.96,D,sill,f.wood)
   for(let y of [.14,1.01,H-.26])b(x-sign*.11,y,z,.16,.095,D,y===1.01?g:beam)
   const face=x-sign*.17
   b(face,H*.5,z-D/2,.18,H,.19,beam)
   if(c==='stacks'||c==='drawers'||c==='niche'){
    for(let j=0;j<6;j++){
     b(face,1.16+j*.42,z,.25,.057,D*.88,oak)
     for(let k=0;k<(c==='drawers'?3:8);k++){
      const n=c==='drawers'?3:8,span=D*.84/n,p=z+span*(k-(n-1)/2)
      if(c==='niche')pole(face,1.345+j*.42,p,.056,.071,.27,k%3?iron:g)
      else b(face,1.37+j*.42,p,.21,.31-Number(c==='stacks')*.053*(k%3),span*.91,[g,dark,oak,f.velvet][(j+k)%4])
     }
    }
   }else if(glass||c==='screens'||c==='clerestory'){
    b(face,2.56,z,.057,2.76,D*.78,c==='screens'?'#c4d8bb':'#8cc6de',c==='screens'?null:f.sky,0,0,0,true)
    for(let j=-1;j<=1;j++)b(face-sign*.06,2.57,z+j*D*.375,.12,2.84,.057,beam)
    for(let j=0;j<4;j++)b(face-sign*.06,1.2+j*.9,z,.12,.049,D*.8,beam)
   }else if(c==='porthole'||c==='clockwork'||c==='orrery'){
    b(face,2.61,z,.053,1.43,1.43,iron)
    for(let j=0;j<2;j++)pole(face-sign*.04,2.61,z,.68-.09*j,.68-.09*j,.082+j*.061,j?c==='porthole'?'#338597':dark:g,Math.PI/2)
    for(let j=0;j<12;j++){
     let angle=j*Math.PI/6
     b(face-sign*.137,2.61+.5*Math.cos(angle),z+.5*Math.sin(angle),.05,.109,.037,g,null,angle)
    }
   }else if(c==='ceramic'||c==='baffle'||c==='acoustic'||c==='alcove'){
    for(let j=0;j<7;j++){
     b(face,2.39,z+(j-3)*D*.11,.097+.08*(j%2),2.27-(j%3)*.21,D*.099,c==='ceramic'?j%2?cream:'#468690':j%2?f.velvet:sill)
    }
   }else{
    b(face,2.43,z,.08,1.91,D*.64,g)
    b(face-sign*.056,2.43,z,.049,1.81,D*.59,'#fff',f.picture)
   }
  }
 }
 // Continuous floor and roof with true transverse geometry, across the whole depth.
 const tiled=['ceramic','colonnade','niche','screens','pipes','porthole'].includes(c)
 if(tiled){
  for(let j=0;j<12;j++)for(let i=0;i<12;i++)
   b((i-5.5)*width/12,-.05,w+(j+.5)*L/12,width/12-.007,.1,L/12-.007,(i+j)%2?sill:'#57737b')
 }else for(let i=0;i<26;i++)b((i-12.5)*width/26,-.071,(w+7.6)/2,width/26-.006,.14,L,i%3===0?'#805945':'#96624b',f.wood)
 const high=c==='gable'||c==='sawtooth'||c==='lancet'
 const crown=high?1.65:roof===3?.87:0
 for(const j of [-1,1]){
  b(j*X/2,H+crown/2,(w+7.6)/2,Math.hypot(X,crown)+.08,.15,L,glass?'#6e97ae':beam,glass?f.sky:f.wood,0,0,-j*Math.atan2(crown,X),glass)
  for(let k=1;k<=roof+2;k++)b(j*X*k/(roof+3),H+crown*(1-k/(roof+3))-.16,(w+7.6)/2,.121,.24,L,beam)
 }
 b(0,H/2,7.63,width,H+2*crown+.2,.22,'#fff',f.wallpaper)
 if(crown)b(0,H+crown/2,w-.078,width,crown+.1,.16,beam)
 for(let i=0;i<=s.bays;i++){
  const z=w+.27+(L-.55)*i/s.bays
  if(roof===0&&!high)b(0,H-.17,z,width,.28,.18,beam)
  for(const j of [-1,1]){
   const rise=high?1.68:1.06+roof*.21
   if(roof===1||high||roof===3){
    b(j*X*.5,H-.22+crown-rise/2,z,Math.hypot(X,rise),.17,.18,sill,null,0,0,-j*Math.atan2(rise,X))
    if(roof===3)b(j*X*.5,H-.32,z,X,.1,.18,g)
   }else if(roof===2){
    for(let k=0;k<8;k++){
     const a=(k+.5)*Math.PI/16
     b(j*X*Math.sin(a),H-2.08+1.85*Math.cos(a),z,Math.hypot(X*Math.cos(a),1.85*Math.sin(a))*.2,.19,.23,k%3?sill:g,null,0,0,-j*Math.atan2(1.85*Math.sin(a),X*Math.cos(a)))
    }
   }
   if(roof===0)b(j*(X-.8),H-.55,z,.15,1.65,.16,g,null,0,0,-j*.95)
   if(c==='colonnade'||c==='lancet'||c==='alcove')post(j*(X-.98),z,H-.31)
  }
 }
 if(c==='coffer'||c==='oak'||c==='timber'||c==='acoustic'){
  for(let k=0;k<3+foot;k++)b((k-(2+foot)/2)*1.28,H-.27,(w+7.6)/2,.19,.2,L,g)
 }
 if(c==='stacks'||c==='drawers'||c==='gantry'||c==='platform'){
  for(let j of [-1,1]){
   b(j*(X-.87),3.62,(w+7.6)/2,1.66,.17,L,sill)
   b(j*(X-1.65),4.36,(w+7.6)/2,.06,.06,L,g)
   for(let k=0;k<28;k++)b(j*(X-1.65),4,w+k*L/28,.038,.73,.038,g)
  }
 }
 if(metal)for(let j=0;j<4;j++)pole(-X+1.07+j*.26,H-.72-j*.068,(w+7.6)/2,.096,.096,L,j%2?g:beam,0,Math.PI/2)
 if(c==='orrery'||c==='clockwork'||c==='porthole'||c==='alcove'){
  for(let j=0;j<5;j++)ring(0,H-1.05+j*.15,1,1.42+j*.42,.042,j%2?g:iron,Math.PI/2)
 }
 if(c==='awning')for(let k=0;k<26;k++)b((k-12.5)*width/26,H-.82,(w+7.6)/2,width/26,.11,L,k%2?cream:f.velvet)
 return mesh.drawCount()-base
}
