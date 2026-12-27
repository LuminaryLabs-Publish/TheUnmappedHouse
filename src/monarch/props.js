// All coordinates use metres, local +Z towards the camera.
export function furnish(room,{f,w,box:B,board:W,pole:P,ball:O,ring:R,lamp,picture,halo,rnd}){
 const {brass:g,velvet:v,dark:k,lit,wood}=f,oak='#956448',tea='#ffdeb0',linen='#eee1cb',black='#1b1a28',pi=Math.PI
 const [l,t,r]=room.models
 const colors=[v,k,'#4c624c',g,'#783833','#696591','#613828',tea]
 const stain=a=>colors[a.variant%7]
 function books(x,y,z,n,size){
  for(let j=0;j<n;j++){
   let a=size/n*.91,h=.22+rnd()*.22
   B(x+(j+.5)*size/n,y+h/2,z,a,h,.24,colors[Math.floor(rnd()*8)])
   for(let v of [.18,.76])B(x+(j+.5)*size/n,y+h*v,z+.125,a,.014,.012,g)
  }
 }
 function table(x,z,b,d,h,m){
  for(let i of [-1,1])for(let j of [-1,1]){
    P(x+i*(b/2-.105),h/2,z+j*(d/2-.105),.046+m.feet*.015,.038,h,oak)
    O(x+i*(b/2-.105),h*.25,z+j*(d/2-.105),.068,.087,.068,g)
  }
  W(x,h-.12,z,b*.97,.17,d*.94,stain(m));W(x,h,z,b,.1,d);W(x,h-.065,z,b,.018,d,g)
  for(let i=0;i<m.panels;i++)O(x+((i+.5)/m.panels-.5)*b,h-.13,z+d*.49,.028,.028,.024,g)
 }
 function flora(x,y,z,a,bloom){
   P(x,y+.18*a,z,.18*a,.13*a,.36*a,v);R(x,y+.35*a,z,.176*a,.022,g,pi/2)
   for(let i=0;i<14;i++){
    let ang=rnd()*pi*2,n=rnd(),dx=Math.cos(ang)*(.17+n*.13)*a
    O(x+dx,y+(.54+rnd()*.25)*a,z+Math.sin(ang)*a*.2,.09*a,.32*a,.051*a,i%2?'#558373':'#254c45',-dx*2)
    if(bloom&&i%2===0)O(x+dx,y+(.77+n*.27)*a,z+.12*a,.084*a,.083*a,.074*a,i%3?tea:'#e77c69')
   }
 }
 function candles(x,y,z,n){
   for(let j=0;j<n;j++){let h=.13+(j%3)*.07,u=x+j*.12
    P(u,y+h/2,z,.033,.04,h,tea)
    O(u,y+h+.05,z,.025,.068,.025,'#fff2a1',0,true)
   }halo(x,y+.27,z,53,'#ffad45')
 }
 function cabinet(x,z,b,h,m,type){
   const d=.67+.07*m.trim,back=z-d/2
   W(x,h*.5,back,b,h,.12,k)
   for(let i of [-1,1])W(x+i*(b/2-.04),h*.5,z,.085,h,d)
   for(let j of [0,h]){W(x,j+.09,z,b+.14,.16,d+.07);W(x,j+.155,z,b+.16,.033,d+.086,g)}
   if(type==='clock'){
    W(x,h/2,z,b*.93,h,d*.78,black);W(x,h*.43,z+.32,.7,h*.68,.065,oak)
    P(x,h*.48,z+.39,.02,.025,1.26,g);O(x,.83,z+.42,.21,.24,.032,g)
    O(x,h-.55,z+.38,.48,.48,.065,tea);R(x,h-.55,z+.46,.48,.045,g)
    B(x,h-.41,z+.49,.028,.32,.016,black,null,0,0,-.28);B(x-.11,h-.53,z+.49,.25,.03,.016,black)
    for(let i=0;i<12;i++)O(x+.39*Math.sin(i*pi/6),h-.55+.39*Math.cos(i*pi/6),z+.464,.024,.024,.023,k)
   }else if(type==='cabinet'||type==='locker'){
    for(let i=0;i<m.panels;i++){
     let width=(b-.14)/m.panels,u=x-(b-.14)*.5+width*(i+.5)
     W(u,h*.5,z+.3,width-.012,h-.1,.12,type==='locker'?'#6d838a':oak)
     W(u,h*.52,z+.371,width*.73,h*.79,.035,stain(m))
     O(u,h*.43,z+.43,.04,.052,.04,g)
     for(let k=0;k<4;k++)B(u,h*.81-.055*k,z+.402,width*.54,.025,.01,black)
    }
   }else{
    const n=m.panels+2
    for(let j=0;j<n;j++){
     let y=.17+j*(h-.22)/n
     W(x,y,z,b,.059,d)
     if(type==='bottles'||(type==='rack'&&j%2)){
      for(let i=0;i<6;i++){let u=x+(i-2.5)*b*.13,a=.14+rnd()*.1;P(u,y+a*.5,z,.068,.077,a,colors[i]);P(u,y+a+.035,z,.025,.038,.087,g);B(u,y+.111,z+.077,.1,.085,.015,tea)}
     }else if(j===1||j===3&&type==='rack'){
      candles(x-.4,y+.031,z,3);O(x+.23,y+.15,z,.139,.157,.127,tea)
     }else books(x-b*.42,y+.038,z+.107,10+Math.round(rnd()*4),b*.84)
    }
   }
 }
 let a=room.items[2].x*room.shell.side
 cabinet(a,w+.57,1.35,3.43*l.scale,l,l.kind)
 // Reading table and small curios.
 let u=room.items[3].x*room.shell.side,z=room.items[3].z
 table(u,z,1.66,.91,.88,t);lamp(u-.53,.93,z-.15,t.scale)
 W(u+.16,.953,z+.22,.62,.035,.38,linen)
 for(let i=0;i<5;i++)B(u+.12,.973,z+.12+i*.048,.34-rnd()*.14,.009,.01,k)
 if(t.kind==='globe'){P(u+.16,1.05,z-.1,.06,.15,.21,g);O(u+.16,1.409,z-.1,.286,.286,.286,'#507780');R(u+.16,1.41,z-.1,.317,.018,g)}
 else if(t.kind==='candle')candles(u+.04,.96,z-.1,4)
 else if(t.kind==='books')for(let i=0;i<3;i++){B(u+.28,1.015+.075*i,z-.16,.45,.074,.31,colors[i],null,0,.28*i);B(u+.28,1.019+.075*i,z-.152,.408,.05,.318,tea,null,0,.28*i)}
 else flora(u+.18,.94,z-.14,.66+t.trim*.18,t.kind==='flowers')
 const x=2.57+room.shell.offset,h=r.scale,b=2.19*h
 // Fitted runner and brass inlays belong to the main furnishing.
 B(x,.029,-.67,2.18*h,.015,3.35,stain(r))
 for(let j of [-1,1])for(let i=0;i<r.panels;i++)B(x+j*(.97*h-.042*i),.039,-.67,.012+r.trim*.01,.006,3.17,g)
 for(let i=-1;i<=1;i++)O(x+i*.15,.047,.91,.054,.009,.028+r.feet*.038,g)
 function bed(plain){
  let m=plain?1.5:b,top=.72*h
  W(x,.44,-.69,m,.3,3.04,stain(r))
  for(let j of [-1,1]){
   for(let e of [-1,1]){
    let y=e===-1?1.76:.9
    P(x+j*m*.48,y*.5,-.71+e*1.45,.057,.067,y,oak)
    O(x+j*m*.48,y,-.71+e*1.45,.09,.12,.09,g)
   }
  }
  W(x,1,-2.09,m,1.15,.154);W(x,1.27,-1.98,m*.9,.59,.1,v)
  for(let i=1;i<=r.panels;i++)O(x+m*(i/(r.panels+1)-.5),1.36,-1.899,.047,.045,.02,g)
  B(x,top,-.69,m*.94,.35,2.965,linen)
  for(let j of [-1,1]){O(x+j*m*.223,top+.262,-1.45,m*.236,.184,.48,tea,.09*j);O(x+j*m*.226,top+.31,-1.48,m*.19,.151,.42,linen)}
  B(x,top+.15,-.216,m*.983,.18,2.025,plain?'#86a594':v)
  for(let i=-11;i<=11;i++){
    let col=i%5===0?g:i%3===0?stain(r):v
    B(x+i*m*.042,top+.244,-.224,m*.042,.025,2.04,col)
    B(x+i*m*.042,top+.045,.811,m*.043,.418+.066*Math.cos(i*1.2),.08,col)
  }
  B(x,top+.265,-1.07,m,.054,.29,linen)
  for(let i=0;i<3;i++)B(x,top+.26,.37+i*.059,m,.02,.022,tea)
  W(x,.39,.78,m*1.026,.085,.113,oak)
 }
 switch(r.kind){
  case 'cot':case 'bed':bed(r.kind==='cot');break
  case 'bench':case 'chair':case 'sofa':{
    const q=r.kind==='chair'?1.34:b
    table(x,-.42,q,1.28,.42,r);B(x,1.04,-.9,q,1.29,.3,v)
    O(x,1.56,-.9,q*.5,.35,.19,v)
    for(let i=-1;i<=1;i++){O(x+i*q/3,.655,-.28,q*.199,.19,.66,v);O(x+i*q*.3,1.34,-.72,.045,.047,.04,g)}
    for(let j of [-1,1])O(x+j*q*.48,.84,-.4,.157,.34,.75,oak)
    break}
  case 'organ':case 'piano':
    W(x,.76,-.81,b,1.47,.9,k);W(x,1.52,-.8,b+.04,.12,1)
    for(let j=0;j<27;j++){let u=x+(j-13)*b*.034;B(u,.954,-.11,b*.032,.06,.47,linen);if(j%7!==0&&j%7!==4)B(u+.032,1.02,-.21,.034,.075,.25,black)}
    if(r.kind==='organ')for(let i=-6;i<=6;i++){let a=1.47-Math.abs(i)*.163;P(x+i*.14,1.59+a*.5,-.91,.064,.067,a,g)}
    W(x,1.16,-.301,.583,.341,.03,tea);table(x,.66,.914,.5,.53,r);break
  case 'tank':case 'machine':case 'radio':case 'counter':
    table(x,-.63,b,1.43,.83,r);W(x,1.44,-.59,b*.92,1.176,.94)
    B(x,1.53,-.102,b*.806,.786,.091,r.kind==='tank'?'#36768a':k)
    if(r.kind==='tank')for(let i=0;i<8;i++)O(x+rnd()*1.2-.6,1.28+rnd()*.51,.005,.138,.059,.04,i%2?tea:g)
    else for(let i of [-1,1]){R(x+i*.49,1.53,.01,.28,.047,g);O(x+i*.49,1.53,.018,.19,.19,.068,stain(r))}
    for(let i=-2;i<=2;i++)O(x+i*.16,1.028,.018,.044,.044,.04,g)
    if(r.kind==='counter')books(x-.68,2.05,-.61,9,1.35)
    break
  case 'bath':
    O(x,.68,-.55,1.23*h,.6,.87,linen);O(x,1.014,-.55,1.19,.291,.71,'#375367')
    for(let j of [-1,1])P(x+j*.75,.18,-.165,.094,.13,.34,g);P(x+.84,1.27,-.83,.036,.045,.91,g);break
  case 'canvas':case 'loom':
    for(let j of [-1,1])B(x+j*.5,1.46,-.6,.084,3,.12,oak,wood,0,0,j*.29)
    if(r.kind==='canvas')picture(x,1.75,-.43,1.4,1.95)
    else for(let i=-10;i<=10;i++)B(x+i*.085,1.37,-.37,.08,1.68,.06,colors[Math.abs(i)%6])
    W(x,.8,-.25,1.97,.097,.29);break
  case 'altar':case 'table':case 'crate':
    table(x,-.62,b,1.31,1,r)
    if(r.kind==='crate'){W(x,1.4,-.6,b*.8,.77,1);for(let i of [-1,1])B(x+i*.53,1.41,-.6,.086,.817,1.038,g)}
    else{B(x,1.06,-.58,.66,.042,1.43,v);candles(x-.69,1.087,-.41,r.panels);flora(x+.4,1.05,-.66,h,true)}
    break
  case 'plant':flora(x,.05,-.6,2.66*h,true);break
  case 'telescope':
    for(let j of [-1,1])P(x+.3*j,.85,-.52,.039,.06,1.89,oak,.37*j)
    P(x,1.89,-.54,.23,.12,2.27,g,1.14);O(x,1.76,-.5,.26,.25,.26,k);break
  case 'statue':
    W(x,.49,-.5,1.27,.98,1.27);O(x,1.49,-.5,.61,.65,.38,tea)
    O(x,2.2,-.52,.38,.5,.35,linen);O(x,2.43,-.6,.42,.36,.39,oak)
    B(x,2.26,-.213,.698,.134,.179,v);break
  default:cabinet(x,-.66,b,2.27*h,r,r.kind)
 }
 table(4.42,-1.01,.69,.73,.75,l);lamp(4.42,.8,-1.01)
 flora(-3.84,.04,1.18,1.16,false)
 for(let j=0;j<4;j++)B(-1.04+j*.188,.045,1.46+rnd()*.337,.31,.046,.23,j===0?g:tea,null,0,rnd()*.8)
}
