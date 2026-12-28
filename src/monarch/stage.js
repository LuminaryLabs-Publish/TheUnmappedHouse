import {buildSection} from './plans.js'
import {arcade} from './architecture.js'
import {builder,camera} from './mesh.js'
import {createSeededRandom} from '../vendor/monarch.js'
import {finishes} from './textures.js'
import {furnish} from './props.js'

const pi=Math.PI, dark='#211925',oak='#91604a',cream='#e6c69f'
export function viewpoint(){return camera()}
export function assemble(room,project,width=1280,f=finishes(room)){
  const {brass:g,velvet:v,wall,dark:ink,wood,lit}=f
  const S=room.shell,s=S.side,w=S.wall,H=S.height,X=S.width/2,rand=createSeededRandom(room.detail),rnd=()=>rand.next()
  const lights=[],moving=new Set()
  // Indirect pools of warm lamplight and cold light through the window.
  const mesh=builder(s,(px,py,pz)=>{
   const pool=(a,b,c)=>room.light/(1+(px-a)**2+(py-b)**2+(pz-c)**2)
   const cool=pool(-2.07+S.offset,2.65,w+.96)
   const warm=pool(1.35,2.9,.5)+pool(-1.94,1.84,1.05)+pool(3.7,1.6,-.5)
   const contact=(.69+.31*Math.min(1,Math.max(0,py)/.42))*(.91+.09*Math.min(1,Math.abs(pz-w)))
   return [.9+warm*2.55+cool*.25,.76+warm*.72+cool*.8,.83+warm*.12+cool*1.4].map(k=>contact*k)
  })
  const {box,ball,pole,ring}=mesh
  function board(x,y,z,a,b,c,col=oak){box(x,y,z,a,b,c,col,wood)}
  function halo(x,y,z,size,color){lights.push({point:[x*s,y,z],at:project([x*s,y,z]),size,color})}
  function lamp(x,y,z,size=1){
   pole(x,y+.04,z,.13,.16,.08,g);pole(x,y+.3*size,z,.033,.06,.58*size,g)
   ball(x,y+.22,z,.12,.18,.12,v);pole(x,y+.6*size,z,.17*size,.32*size,.36*size,'#ffcc86',0,0,true)
   for(let j of [-1,1])ring(x,y+(.6+.18*j)*size,z,(j===-1?.32:.17)*size,.019,g,pi/2)
   ball(x,y+.81*size,z,.035,.05,.035,g);halo(x,y+.62*size,z,165,'#ffa34c')
  }
  function picture(x,y,z,a,b){
   board(x,y,z,a,b,.09,dark);box(x,y,z+.055,a*.94,b*.96,.05,g);box(x,y,z+.09,a*.88,b*.91,.045,dark)
   box(x,y,z+.121,a*.8,b*.85,.025,'#ffffff',f.picture)
  }
  function complete(portalIndex){
   return {scene:mesh.scene(),display:{moving,portalIndex,anchors:room.items.map(i=>project(i.at)),lights,portal:project(room.items[0].at),window:project(room.items[1].at)}}
  }
  if(S.shape==='arcade')return complete(arcade(room,{mesh,f,halo,lamp}))

  // Panelling, cornice, side returns and plank floor.
  box(0,H/2,w-.067,S.width,H,.12,'#fff',f.wallpaper)
  buildSection(room,mesh,f)
  if(room.family===0){
    for(let j of [-1,1]){
     const u=2.57+S.offset+j*1.13
     for(const z of [-2.08,.85]){
      pole(u,1.73,z,.04,.062,3.46,oak)
      ball(u,3.47,z,.088,.115,.088,g)
     }
     board(u,3.36,-.6,.081,.088,3.1)
    }
    board(2.57+S.offset,3.36,.85,2.31,.122,.12,dark)
    board(2.57+S.offset,3.29,.85,2.31,.022,.11,g)
  }
  board(0,.57,w+.035,S.width,1.14,.07,ink)
  for(let i=-8;i<=8;i++)board(i*.64,.59,w+.09,.055,1.04,.085,oak)
  for(let [y,h,d,col] of [[.1,.2,.18,dark],[1.14,.13,.18,oak],[1.23,.025,.155,g],[H-.31,.29,.4,dark],[H-.54,.07,.18,g],[H-.72,.05,.16,oak]])board(0,y,w+.08,S.width,h,d,col)

  for(let i=0;i<=S.vault;i++)for(let j of [-1,1])box(j*(X-.34-i*.19),H-.6,w+.26,.13,1.72,.21,oak,wood,0,0,-j*.87)
  const circular=['orrery','clockwork','porthole','pipes','gantry'].includes(S.construction)
  const trefoil=['lancet','glasshouse','alcove','glazing','acoustic','colonnade'].includes(S.construction)
  if(circular){
   for(let i=0;i<5;i++)ring(0,.018,.45,.92+i*.26,.012,i%2?ink:g,pi/2)
   for(let i=0;i<24;i++)box(1.57*Math.sin(i*pi/12),.022,.45+1.57*Math.cos(i*pi/12),.039,.012,i%3?.093:.42,g,null,0,i*pi/12)
  }else if(trefoil){
   box(0,.012,1.7,1.76,.02,10.15,'#fff',f.rug)
   for(let j of [-1,1])box(j*.84,.023,1.7,.029,.012,10.15,g)
  }else{
   box(0,.012,.92,5.94,.02,2.85,'#fff',f.rug)
   for(let i=-35;i<=35;i++)box(i*.083,.02,2.38,.028,.014,.14,cream)
  }
  // Keep the rain as a story landmark. The surrounding opening uses the room's structure.
  const x=-2.07+S.offset,y=2.54
  if(circular){
   const r=.99
   box(x,y,w+.14,2.02,2.02,.14,dark)
   box(x,y,w+.23,r*1.94,r*1.94,.06,'#bcfaff',f.sky,0,0,0,true)
   for(let j=0;j<32;j++){
    const t=(j+.5)*pi/16
    box(x+1.15*Math.sin(t),y+1.15*Math.cos(t),w+.31,.26,.54,.11,ink,null,0,0,-t)
    if(j%2)ball(x+1.04*Math.sin(t),y+1.04*Math.cos(t),w+.441,.048,.048,.037,g)
   }
   for(const r of [.87,.94,1.16])ring(x,y,w+.392,r,.04,g)
   for(const j of [-1,1])board(x+j*.26,y,w+.29,.046,1.74,.075,ink)
   for(const j of [-1,1])board(x,y+j*1.38,w+.25,2.1,.14,.41,ink)
  }else if(trefoil){
   for(let i=-1;i<=1;i++){
    const u=x+.639*i,h=i?2.38:3.21
    box(u,1.12+h/2,w+.17,.66,h,.16,ink)
    box(u,1.12+h/2,w+.275,.525,h-.11,.06,i?'#8eb3e8':'#ffe7bb',f.sky,0,0,0,true)
    for(let j=0;j<7;j++)board(u,1.12+h*j/7,w+.337,.566,.033,.048,g)
    for(let j of [-1,1])box(u+j*.166,1.26+h,w+.31,.05,.524,.11,g,null,0,0,j*.71)
    ring(u,h+.79,w+.398,.247,.033,g)
   }
   board(x,1.04,w+.24,2.32,.125,.61)
  }else{
   box(x,y,w+.11,2.16,3.05,.19,dark)
   box(x,y,w+.23,1.97,2.89,.06,'#f0faff',f.sky,0,0,0,true)
   for(let j=-1;j<=1;j++)board(x+j*.965,y,w+.283,.061,2.98,.068,ink)
   for(let j=-2;j<=2;j++)board(x,y+j*.70,w+.29,2,.056,.06,ink)
   board(x,1.04,w+.24,2.32,.125,.61)
   board(x,4.29,w+.41,2.96,.078,.095,g)
  }
  halo(x,2.72,w+.4,206,'#84c7ff')
  if([0,2,6,7,10,12,15,18,19,24].includes(room.family))for(let j of [-1,1]){
   for(let k=0;k<6;k++){
    const offset=.93+.057*k
    const tone=[v,'#582a3a','#ae5b50','#422032'][k%4]
    box(x+j*offset,2.93,w+.37+k*.039,.16,2.72,.12,tone,null,0,0,j*.121)
    box(x+j*(offset+.044),.93,w+.39+k*.039,.145,1.42,.13,tone,null,0,0,-j*.087)
   }
   board(x+1.21*j,1.62,w+.55,.46,.1,.26,g)
   pole(x+1.21*j,1.39,w+.74,.025,.04,.43,g)
  }
  // Full-height gilt glass and a gothic crest.
  const cx=S.offset
  board(cx,1.66,w+.21,1.55,3.3,.22,dark)
  box(cx,1.69,w+.34,1.4,3.13,.08,g)
  box(cx,1.69,w+.4,1.34,3.03,.06,ink)
  box(cx,1.69,w+.44,1.19,2.84,.045,'#172434')
  const portalIndex=mesh.drawCount()-1
  for(let j of [-1,1]){
   for(let k=0;k<3;k++)pole(cx+j*(.67+k*.064),1.77,w+.51,.033,.04,3.32,k%2?g:oak)
   ball(cx+j*.724,3.48,w+.52,.074,.146,.074,g)
  }
  if(circular){
   ring(cx,3.76,w+.596,.461,.066,ink)
   ring(cx,3.76,w+.657,.383,.034,g)
   for(let j=0;j<12;j++)box(cx+.3*Math.sin(j*pi/6),3.76+.3*Math.cos(j*pi/6),w+.61,.051,.17,.095,g,null,0,0,-j*pi/6)
   pole(cx,3.76,w+.596,.173,.177,.147,g,0,pi/2)
  }else if(trefoil){
   for(let j of [-1,1])for(let k=0;k<3;k++)box(cx+j*(.395+.04*k),3.89,w+.54,.081,1.29,.13,k%2?ink:g,null,0,0,j*.68)
   ring(cx,3.75,w+.6,.21,.038,g)
  }else{
  for(let i=0;i<5;i++)box(cx,3.3+i*.058,w+.45,1.8-i*.29,.062,.21,i%2?g:oak)
  ball(cx,3.63,w+.46,.19,.25,.065,g);ring(cx,3.65,w+.56,.144,.029,ink)
  for(let i=0;i<7;i++)box(cx+(i-3)*.112,3.76,w+.55,.022,.54-Math.abs(i-3)*.088,.02,g,null,0,0,-.2*(i-3))
  }
  board(cx,.1,w+.44,1.83,.2,.48)
  // Five wall constructions and four portal profiles share the same clear passage.
  const wing=[0,1,2,3,4,4,0,1,1,3,0,4,2,0,3,4,1,2,4,0,2,3,1,3,2][room.family]
  const top=3.92-.09*S.vault
  if(wing===0){
   picture(2.99,3.04,w+.17,1.25,1.51)
   picture(4.25,2.71,w+.17,.76,1.02)
  }else if(wing===1){
   // Wainscot tiling, notice board and hand-pinned scraps.
   for(let j=0;j<6;j++)for(let i=0;i<9;i++)box(1.19+i*.444,1.46+.416*j,w+.04,.432,.401,.055,j%2?wall:ink)
   board(3.31,top-.78,w+.13,2.52,1.49,.09,oak)
   box(3.31,top-.78,w+.19,2.39,1.36,.055,ink)
   for(let j=0;j<7;j++){
    let dx=2.45+j%4*.547,dy=top-.47-Math.floor(j/4)*.626
    box(dx,dy,w+.24,.39,.5,.014,j%2?cream:'#dca376',null,0,0,rnd()*.2-.1)
    for(let q=0;q<4;q++)box(dx,dy+.05-q*.059,w+.254,.28-rnd()*.093,.019,.009,oak)
    ball(dx,dy+.19,w+.259,.024,.024,.026,v)
   }
  }else if(wing===2){
   for(let i=0;i<4;i++){
    let h=1.57+i*.694
    board(3.05,h,w+.24,3.81,.11,.45)
    for(let j=0;j<24;j++){
     let b=1.33+j*.148,a=.28+.26*rnd()
     board(b,h+.057+a/2,w+.19,.136,a,.285,[v,ink,g,wall,oak][Math.floor(rnd()*5)])
     box(b,h+.14,w+.344,.13,.019,.019,g)
    }
   }
   for(let a of [1.14,3.05,4.96])board(a,2.53,w+.26,.11,2.89,.52)
  }else if(wing===3){
   // Exposed service pipes, shutoff wheels and brass clamps.
   for(let i=0;i<5;i++){
    let u=2.16+i*.56
    pole(u,H/2,w+.19,.104,.104,H,i%2?g:ink)
    for(let j of [.9,2.51,3.84])pole(u,j,w+.19,.14,.14,.13,oak)
    if(i%2){ring(u,2.93,w+.408,.31,.036,g);for(let j=0;j<3;j++)box(u,2.93,w+.411,.037,.61,.049,g,null,0,0,j*pi/3)}
   }
   for(let i=0;i<3;i++)pole(3.11,1.75+i*.194,w+.375,.072,.072,4.02,g,pi/2)
  }else{
   for(let i=0;i<3;i++){
    const u=1.93+i*1.22
    box(u,2.36,w+.08,1.18,3.45,.09,'#bedbed',f.sky,0,0,0,true)
    for(let j of [-1,0,1])board(u+j*.54,2.37,w+.21,.073,3.48,.11,ink)
    for(let j=0;j<5;j++)board(u,1.17+j*.61,w+.21,1.2,.053,.14,ink)
    ring(u,3.51,w+.3,.44,.045,g)
   }
   board(3.14,1.09,w+.23,3.86,.23,.5)
  }
  if(S.arch===1){
    for(let i=-8;i<=8;i++)box(cx+.93*Math.sin(i*pi/16),3.22+.93*Math.cos(i*pi/16),w+.57,.18,.16,.18,i%2?g:oak,wood,0,0,-i*pi/16)
  }else if(S.arch===2){
    for(let j of [-1,1])for(let i=0;i<3;i++)box(cx+j*.49,3.71+i*.1,w+.56,.11,1.41,.14,i%2?g:oak,wood,0,0,j*pi/4)
  }else if(S.arch===3){
    for(let j of [-1,1]){
     pole(cx+j*.89,1.87,w+.62,.085,.12,3.74,ink)
     for(let i of [.29,2.99,3.67])pole(cx+j*.89,i,w+.62,.134,.134,.087,g)
    }
    for(let i=0;i<3;i++)board(cx,3.76+i*.1,w+.55,2.31-.22*i,.104,.3,i%2?g:ink)
  }
  // Pendant transforms are updated inside the live NexusGL pass.
  function pendant(px,py,pz){
    const start=mesh.drawCount()
    pole(px,(H+py)/2,pz,.015,.015,H-py,dark)
    pole(px,py,pz,.097,.33,.24,g);ring(px,py-.13,pz,.32,.022,dark,pi/2)
    ball(px,py-.18,pz,.105,.135,.105,'#ffdf91',0,true);halo(px,py-.18,pz,138,'#ffb66c');for(let i=start;i<mesh.drawCount();i++)moving.add(i)
  }
  pendant(room.family===0?.72:1.33,3.26,.45)
  if(S.vault>0)pendant(-3.62,3.28,.76)
  if(S.vault===2)for(let j of [-1,1])box(2.76+j*.97,3.82,w+.69,.13,3.04,.22,oak,wood,0,0,j*.89)
  if(S.vault===3)for(let i=0;i<12;i++)board(3.08,2+i*.184,w+.61,3.91,.065,.14,ink)
  furnish(room,{f,w,box,board,pole,ball,ring,lamp,picture,halo,rnd})
  return complete(portalIndex)
}
