// All brushwork is generated from the local room key, on an independent stream.
// Each surface uses the same NexusGL draw and depth path as the existing props.
function brush(w,h,surface,draw){
 const t=hi(w,h,draw);t.surface=surface;return t
}
function leavesAt(c,x,y,s,a,col,shape=0){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 c.fillStyle=col;c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(-.54,-.11,-.28,-.76,0,-1);
 c.bezierCurveTo(.16,-.55,.45,-.24,0,0);c.fill();
 c.strokeStyle='#24201d46';c.lineWidth=.032;c.beginPath();c.moveTo(0,0);c.lineTo(0,-.77);c.stroke();
 c.restore()
}
function rosette(c,x,y,size,n,color,hub){
 // Mum's off-centre signature is only apparent at arm's length.
 for(let j=0;j<n;j++)leavesAt(c,x,y,j===1&&size>=20?size*.69:size,2*Math.PI*j/n,color);
 c.fillStyle=hub;c.beginPath();c.arc(x,y,size*.221,0,Math.PI*2);c.fill()
}
function decorateFabrics(room,rug,paper){
 const rng=Ce(room.seed+'/wool'),s=interiors.sections[Math.floor((room.depth%500)/20)];
 function decorate(p,fn){
   const w=p.width,h=p.height,b=ga();b.width=w;b.height=h;
   const c=b.getContext('2d',{willReadFrequently:true});
   c.putImageData(new ImageData(new Uint8ClampedArray(p.rgba),w,h),0,0);
   fn(c,w,h);p.rgba=c.getImageData(0,0,w,h).data
 }
 decorate(rug,(c,w,h)=>{
   c.save();
   for(let i=0;i<7;i++){
     const q=11+5*i;c.lineWidth=i===2?4:1;
     c.strokeStyle=i%2?'#37273ecc':'#ffdfa6bc';
     c.setLineDash(i%3?[4,2]:[]);c.strokeRect(q,q,w-q*2,h-2*q)
   }
   for(let i=0;i<12;i++)for(let j=0;j<2;j++)rosette(c,56+i*(w-112)/11,j?h-33:33,i%2?8:10,8,'#e9b369ae','#7e3630');
   for(let j=-2;j<=2;j++)for(let i=-4;i<=4;i++){
    const x=w/2+i*54,y=h/2+j*48;
    rosette(c,x,y,15,8,'#ffc67f59','#ffc88296');
    for(let d of [-1,1])leavesAt(c,x+18*d,y+6,10,d*1.12,'#abbaa272')
   }
   c.restore();c.globalAlpha=.095;
   for(let i=0;i<h;i+=2){c.fillStyle=i%4?'#120811':'#fff2ce';c.fillRect(0,i,w,1)}
 });
 decorate(paper,(c,w,h)=>{
   for(let i=0;i<8;i++)for(let k=0;k<4;k++){
     const x=i*64+32,y=k*128+64;
     for(let j of [-1,1]){
       leavesAt(c,x+j*9,y+22,20,j*.83,s[2]+'41');
       leavesAt(c,x+j*8,y-18,15,Math.PI-j*.78,'#a6c7ab4d')
     }
     rosette(c,x,y+58,8,4,'#eabe782e','#fff7c257')
   }
   for(let i=0;i<76;i++){
    c.fillStyle=i%2?'#d9cbb50b':'#130b170d';c.fillRect(rng.next()*w,0,.3+rng.next(),h)
   }
 })
}
function marquetry(room,profile,flipped){
 return brush(352,448,'wood',(c,w,h)=>{
   const rng=Ce(room.grain+'/rosewood');
   const fade=c.createLinearGradient(0,0,w,h);
   fade.addColorStop(0,'#83472c');fade.addColorStop(.43,'#a75d37');fade.addColorStop(1,'#693628');
   c.fillStyle=fade;c.fillRect(0,0,w,h);
   for(let i=0;i<480;i++){
     c.strokeStyle=i%3?'#3e15171a':'#ffbe8521';
     let x=rng.next()*w;c.beginPath();c.moveTo(x,0);
     c.bezierCurveTo(x+13,180,x-22,315,x,h);c.stroke()
   }
   if(flipped){c.translate(w,0);c.scale(-1,1)}
   for(const k of [11,16,27]){
     c.strokeStyle=k===16?'#49241c':'#ebb875';c.lineWidth=k===27?1.8:3;c.strokeRect(k,k,w-2*k,h-2*k)
   }
   for(let j of [-1,1])for(let k of [-1,1]){
      rosette(c,w/2+j*137,h/2+k*186,17,8,'#daa05c','#723d26')
   }
   c.translate(176,218);
   c.lineWidth=5;c.strokeStyle='#613126';c.beginPath();c.ellipse(0,0,110,151,0,0,Math.PI*2);c.stroke();
   c.lineWidth=2;c.strokeStyle='#e6ba70';c.stroke();
   for(let j of [-1,1]){
    c.beginPath();c.moveTo(0,134);c.bezierCurveTo(j*69,74,j*125,-39,j*25,-128);c.stroke();
    for(let k=0;k<12;k++){
      const a=(k-5.5)*.215;
      leavesAt(c,j*76*Math.cos(a),117*Math.sin(a),k%3?26:21,j*(k%2?.53:-.72)-a*j,k%2?'#ccb67b':'#c58753')
    }
   }
   for(let j of [0,1,2])rosette(c,0,(j-1)*65,j===1?47:23,8,j===1?'#efb269':'#ce9558','#6b3b33');
   for(let i=0;i<52;i++){c.fillStyle='#f9deac34';c.fillRect(14+rng.next()*14,rng.next()*h,1,rng.next()*18)}
 })
}
// A two-colour family photograph under warm varnish.
function keepsake(r,profile){
 return brush(320,384,'paper',(c,w,h)=>{
   let rng=Ce(r.grain+'/photo');const blue=profile[1],coral=profile[2];
   c.fillStyle='#e5cca1';c.fillRect(0,0,w,h);
   c.save();c.beginPath();c.rect(18,16,284,319);c.clip();
   const g=c.createLinearGradient(0,0,0,338);g.addColorStop(0,blue);g.addColorStop(.7,'#eeb784');g.addColorStop(1,'#edc899');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   const dot=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()};
   dot(212,91,46,46,'#ffe5b0');
   for(let l=0;l<3;l++)for(let j=0;j<16;j++){
     let y=147+38*l+29*rng.next();c.fillStyle=['#92665e','#784846',blue][l];
     c.fillRect(j*22,y,24,220);c.beginPath();c.moveTo(j*22,y+1);c.lineTo(j*22+11,y-rng.next()*33);c.lineTo(j*22+24,y+1);c.fill();
     if(j%3===1)c.fillStyle='#ffe1a9',c.fillRect(j*22+6,y+6,5,8)
   }
   for(let i=0;i<68;i++)dot(14+284*rng.next(),300*rng.next(),1.1,1.1,'#fbe1bda1');
   c.strokeStyle='#3b2730';c.lineWidth=7;c.beginPath();c.moveTo(28,316);c.quadraticCurveTo(54,182,29,6);c.stroke();
   for(let i=0;i<54;i++)leavesAt(c,rng.next()*121,rng.next()*103,10+25*rng.next(),rng.next()*6.28,blue);
   for(let j of [0,1]){
     let x=j?193:123,y=j?246:197,k=j?.7:1;
     c.save();c.translate(x,y);c.scale(k,k);
     dot(0,0,23,27,'#3e2833');dot(-12,-12,16,15,'#372331');
     c.fillStyle=j?'#efd091':coral;c.beginPath();c.moveTo(-21,22);c.quadraticCurveTo(2,9,21,22);c.lineTo(37,144);c.lineTo(-38,144);c.fill();
     c.fillStyle='#602f2c';c.fillRect(-22,19,44,8);
     c.strokeStyle=j?'#efd091':coral;c.lineCap='round';c.lineWidth=13;c.beginPath();c.moveTo(j?-17:17,32);c.lineTo(j?-42:41,j?55:86);c.stroke();c.restore()
   }
   c.restore();c.font='italic 22px Georgia';c.textAlign='center';c.fillStyle='#723e32';c.fillText('Mum & me',159,364)
 })
}
function noteCard(r,profile){
 return brush(384,280,'paper',(c,w,h)=>{
   c.fillStyle='#f2dfb7';c.fillRect(0,0,w,h);
   for(let i=35;i<h;i+=36){c.fillStyle='#75543a43';c.fillRect(0,i,w,1)}
   c.translate(27,42);c.rotate(-.039);c.fillStyle='#503b3e';c.font='italic 29px Georgia,serif';
   c.fillText('Dear Nara,',0,22);c.fillText(profile[4],4,91,325);c.fillText('Love, Mum',109,164);
   c.strokeStyle=profile[1];c.lineWidth=2;c.beginPath();c.moveTo(22,214);c.quadraticCurveTo(62,179,62,133);c.stroke();
   for(let k of [-1,1])leavesAt(c,54,178,28,k*.97,profile[1]);rosette(c,61,128,22,9,profile[2],'#704339')
 })
}

// Room-space joinery and dressing. All measurements are metres at the room's own scale.
function fitRoom(r,mesh,palette,group,surface,lights,display){
 const depth=r.depth%500,section=Math.floor(depth/20),profile=interiors.sections[section];
 const rng=Ce(r.seed+'/keepsakes'),rand=()=>rng.next(),pi=Math.PI;
 const {side,wall,width,height,offset}=r.shell,{box,pole,ball,ring}=mesh;
 const {oak,walnut,edge,maple,brass,cream,green,blue,pearl}=interiors.craft;
 const cloth=profile[1]+'@cloth',clay=profile[2]+'@porcelain',both=[-1,1];
 const entry=mesh.drawCount();
 const decor=display.decor={edition:profile[0],section,keepsake:profile[3],leaves:0};
 const B=(x,y,z,w,h,d,col,tex=null,a=0,b=0,c=0)=>box(x*side,y,z,w,h,d,col,tex,a,b*side,c*side);
 const W=(x,y,z,w,h,d,col=oak)=>B(x,y,z,w,h,d,col,palette.wood);
 const P=(x,y,z,a,b,h,col,bright=false,k=12)=>pole(x*side,y,z,a,b,h,col,0,0,bright,k);
 const T=(x,y,z,a,b,c,col,angle=0)=>ball(x*side,y,z,a,b,c,col,angle*side);
 const hoop=(x,y,z,a,b,col,flat=false)=>ring(x*side,y,z,a,b,col,flat?pi/2:0);
 const surf=(x,y,z,nu,nv,f,col,tex=null,join=false,uv=null)=>surface(x*side,y,z,nu,nv,f,col,tex,join,uv);
 function print(x,y,z,w,h,printTex,frame=oak){
    W(x,y,z,w,h,.045,frame);
    B(x,y,z+.026,w-.026,h-.026,.008,brass);
    B(x,y,z+.032,w-.038,h-.038,.007,'#fffaf1',printTex);
    for(let j of both){
      W(x+j*(w-.014)/2,y,z+.019,.014,h,.051,oak);
      W(x,y+j*(h-.012)/2,z+.019,w,.012,.051,oak)
    }
 }
 function cup(x,y,z,k){
    P(x,y+.008*k,z,.124*k,.121*k,.016*k,pearl);
    hoop(x,y+.018*k,z,.107*k,.005*k,brass,true);
    P(x,y+.074*k,z,.082*k,.056*k,.112*k,clay);
    P(x,y+.13*k,z,.079*k,.079*k,.004*k,'#3d2421@glass');
    hoop(x,y+.134*k,z,.083*k,.005*k,pearl,true);
    hoop(x+.086*k,y+.081*k,z,.037*k,.009*k,clay);
    for(let n of [-1,1])hoop(x,y+(.086+n*.01)*k,z,(.072+n*.0024)*k,.0018*k,brass,true)
 }
 function turned(x,z,y,k,col){
   P(x,y+.085*k,z,.047*k,.059*k,.17*k,col);
   for(let i=0;i<4;i++)P(x,y+(.023+.04*i)*k,z,.067*k,.063*k,.015*k,i===2?brass:col)
 }
 function smallBook(x,y,z,w,h,d,col){
    W(x,y+h*.5,z,w*.974,h*.82,d*.95,cream);
    for(let j of both)B(x,y+h*(.5+.455*j),z,w,h*.09,d,col);
    B(x,y+h*.5,z+d*.49,w,h,d*.08,col);
    for(let j of both)B(x+j*w*.38,y+h*.5,z+d*.536,w*.009,h,.004,brass)
 }
 // Cornice profiles sit on the actual wall segments, including stepped bays.
 if(r.id>1||r.kitchen){
 const end=r.family===1?7:7.6;
 const size=(end-wall)/r.shell.sides.length;
 const cap=r.family===1?'#21424a@paint':walnut;
 for(let d of both)for(let [i,recess] of r.shell.sides.entries()){
   const x=d*(width/2-(r.family===1?0:recess)), z=wall+(i+.5)*size;
   for(let [dy,ext,h,col] of [[.13,.21,.055,edge],[.209,.151,.114,cap],[.278,.116,.026,brass],[.316,.09,.05,cap],[height-.128,.088,.054,oak],[height-.184,.074,.018,edge]]){
     W(x-d*ext/2,height-dy,z,ext,h,size-.003,col)
   }
   for(let j=0;j<Math.min(10,Math.floor(size/.22));j++){
    W(x-d*.155,height-.212,z-size/2+.14+j*size/Math.min(10,Math.floor(size/.22)),.057,.084,.099,edge)
   }
 }
 // Thin brass fixings at skirting board laps and a quiet picture rail.
 if(r.family!==1){
   W(0,height-.785,wall+.074,width,.039,.123,maple);
   W(0,height-.81,wall+.115,width,.011,.025,brass);
   for(let k=-7;k<=7;k++)if(Math.abs(k*.64)<width/2-.12){
     B(k*.64,.115,wall+.176,.036,.036,.018,brass,null,0,0,pi/4)
   }
 }
 }
 if(r.id<=1&&!r.kitchen){
   const cfg=cabinetPlan;
   // The ajar door is a real rigid body rotating about its hinge. The doors
   // are fully clear before the half-metre threshold, even on the way back.
   for(const j of both){
     const face=marquetry(r,profile,j===-1),pivot=j*cfg.pivot,z=cfg.lip,x=j*.293;
     group(()=>{
       W(x,.402,z,.57,.703,.063,oak);
       W(x,.402,z+.035,.5,.628,.025,edge);
       B(x,.402,z+.051,.458,.589,.016,'#ffead1',face);
       B(x,.402,z-.034,.5,.64,.008,'#c99a73',face);
       for(let k of both){
         W(x+.256*k,.402,z+.044,.033,.681,.026,maple);
         W(x,.402+.328*k,z+.045,.536,.026,.03,maple);
         B(x+.235*k,.402,z+.061,.005,.601,.006,brass);
         B(x,.402+k*.302,z+.061,.474,.005,.006,brass);
         for(let y of [.102,.697])T(x+k*.24,y,z+.068,.009,.009,.004,brass)
       }
       for(const y of [.151,.657]){
         B(j*.526,y,z+.065,.093,.036,.009,brass);
         for(let u of [.493,.532])B(j*u,y,z+.072,.009,.009,.005,walnut)
       }
       hoop(j*.082,.418,z+.065,.042,.006,brass);
       T(j*.082,.418,z+.077,.019,.021,.034,walnut);
       T(j*.082,.418,z+.099,.029,.029,.021,brass);
       hoop(j*.082,.383,z+.112,.035,.004,brass)
     },(m,b,v)=>{
       const cam=v.camera;
       const dist=Math.hypot(Math.max(0,Math.abs(cam.x)-.41),Math.max(0,cam.z-nest.lip));
       const opening=r.id===1?0:softProgress((cfg.start-dist)/(cfg.start-cfg.stop));
       decor.leaves=opening;
       const initial=r.id===1?0:j<0?cfg.latched:cfg.ajar;
       const angle=j*(initial+(cfg.swing-initial)*opening),c=Math.cos(angle),s=Math.sin(angle);
       // Both leaves fit beneath the escutcheon with a 5 mm clearance.
       m[13]=.048+(b[13]-.048)*.703;
       for(const u of [1,5,9])m[u]=b[u]*.703;
       m[12]=pivot+c*(b[12]-pivot)+s*(b[14]-z);
       m[14]=z-s*(b[12]-pivot)+c*(b[14]-z);
       for(const u of [0,4,8]){m[u]=b[u]*c+b[u+2]*s;m[u+2]=b[u+2]*c-b[u]*s}
     });
     const pin=craftPlan.pin;
     for(const q of [.127,.478]){
       const yy=q-pin.length*.5+pin.seat;
       for(let i of [-1,0,1])mesh.pole(pivot,yy+i*pin.length/3,z,pin.radius+.005,pin.radius+.005,pin.length/3-pin.gap,brass);
       for(let i of both)T(pivot,yy+i*pin.length*.51,z,.013,.006,.013,brass)
     }
     for(let i=0;i<3;i++){
       W(j*(.672+i*.016),.843,2.098,.014,1.391,.033,i%2?edge:maple)
     }
group(()=>{
     for(let k of [-1,1]){
       B(j*.318+.169*k,1.196,2.151,.006,.39,.006,edge);
       B(j*.318,1.196+.192*k,2.152,.34,.006,.006,edge)
     }
     B(j*.318,1.197,2.15,.317,.356,.005,'#f1cfad',face);
},(m,b,v)=>{if(r.id===1&&v.open)m[13]=-50});
     for(let l=0;l<3;l++)P(j*.575,.149+l*.007,2.11,.021,.021,.004,brass)
   }
   const top=1.7075;
   // Pressed, scalloped runner with an embroidered selvedge.
   const fabric=brush(512,336,'cloth',(c,w,h)=>{
      c.fillStyle='#d6b583';c.fillRect(0,0,w,h);
      for(let k=0;k<4;k++){c.strokeStyle=k%2?'#694834':'#8b5144';c.lineWidth=2;c.setLineDash(k===0?[3,3]:[]);
       c.strokeRect(6+k*4,5+k*4,w-12-k*8,h-10-8*k)}
      for(let i=0;i<11;i++)for(let j of [37,h-37])rosette(c,36+i*44,j,13,8,profile[1],profile[2])
   });
   surf(0,top+.004,1.657,36,18,(u,v)=>[(u-.5)*1.254,.002*Math.sin(u*33)*Math.cos(v*16),(.5-v)*.741],cream,fabric);
   print(-.039,top+.215,1.284,.34,.418,keepsake(r,profile));
   B(-.027,top+.182,1.127,.038,.381,.018,walnut,null,.73);
   cup(.608,top+.007,1.895,.868);
   // Open invitation, folded corner and the faint mark left by a previous cup.
   B(-.047,top+.013,1.911,.28,.005,.202,cream,null,0,-.09);
   B(-.047,top+.017,1.911,.28,.202,.004,'#fff5dc',noteCard(r,profile),-pi/2);
   hoop(.339,top+.009,1.962,.058,.0022,'#ac774e@wood',true);
   if(r.id<=1){decor.instances=mesh.drawCount()-entry;return}
   // Four feet, rounded ottoman and visible hand-set upholstery studs.
   for(let k of both)for(let j of both)turned(1.31+j*.186,3.097+k*.181,0,.92,oak);
   P(1.31,.204,3.097,.303,.278,.112,oak,false,36);
   P(1.31,.368,3.097,.349,.291,.271,cloth,false,36);
   T(1.31,.512,3.097,.365,.093,.365,cloth);
   for(let h of [.257,.475,.505])hoop(1.31,h,3.097,h<.32?.303:.353,.008,edge,true);
   for(let i=0;i<24;i++){
     const a=i*pi/12;T(1.31+.345*Math.cos(a),.479,3.097+.345*Math.sin(a),.008,.008,.008,brass)
   }
   for(let i=0;i<3;i++)smallBook(1.303,.603+.045*i,3.108,.335-.018*i,.045,.213,[maple,blue,cloth][i]);
   // A pleated lampshade with a stitched lower edge on the reading lamp.
   for(let i=0;i<32;i++){
     const a=i*pi/16;
     const x=-1.762+.389*Math.cos(a),z=4.322+.389*Math.sin(a);
     B(x,1.632,z,.007,.651,.007,'#ffd495@cloth',null,-.418,pi/2-a)
   }
   for(let n of [-1,1]){
    hoop(-1.762,.99+n*.139,4.322,.216,.009,brass,true)
   }
   for(let i=0;i<4;i++){
     const x=-1.758+.054*Math.sin(5*i),h=.084+i*.17;
     B(x,h,4.839,.48,.088,.014,walnut);
     for(let d of both)B(x+d*.233,h,4.849,.009,.086,.009,brass)
   }
   // The back curtains respond to the same draught as the window.
   for(let j of both)group(()=>{
     surf(.12+j*1.96,2.287,6.908,32,20,(u,v)=>[
       (u-.5)*.743*(1.12-.37*Math.sin(v*3.2)),
       (v-.5)*4.12+.026*Math.cos(u*pi*8)*(1-v),
       .052*Math.sin(u*25+.65*v)-.064*Math.sin(v*pi)],'#8f4244@cloth');
     W(.12+j*1.96,1.674,6.764,.734,.058,.098,brass);
   },(m,b,v)=>{if(!v.still){m[4]=.009*Math.sin(.65*v.time+j);m[12]=b[12]-2*m[4]}})
 }

 if(r.id===1){
   // An old travelling writing desk, tucked into the paneled wall.
   for(let d of both){
     const x=d*3.925,z=4.737;
     for(let j of both)for(let h of both){
       P(x+j*.416,.438,z+h*.29,.042,.059,.856,oak);
       P(x+j*.416,.076,z+h*.29,.066,.062,.075,brass)
     }
     W(x,.781,z,.962,.153,.68,oak);
     W(x,.871,z,1.052,.084,.779,maple);
     W(x,.779,z+.354,.821,.114,.036,edge);
     T(x,.777,z+.39,.024,.024,.022,brass);
     if(d<0){
       cup(x+.242,.913,z+.133,1.14);
       print(x-.163,1.147,z-.176,.378,.466,keepsake(r,profile))
     }else{
       for(let i=0;i<3;i++)smallBook(x+.142,.915+.083*i,z-.014,.49-.023*i,.082,.31,[maple,blue,cloth][i]);
       cup(x-.267,.913,z+.115,1.12)
     }
   }
   for(let j of both){
     const x=j*4.389;
     for(let k=0;k<7;k++){
       const z=5.515-k*1.038;
       W(x,1.523,z,.052,2.762,.081,maple);
       for(let y of [.207,2.728])W(x-j*.034,y,z,.089,.165,.151,brass)
     }
   }
 }
 if(r.family===0){
   const X=(2.57+offset)*side;
   // Pinched duvet border, corner pleats, mattress welt and a hand-mended patch.
   for(let d of both){
     W(X,.749+d*.074,.803,2.073,.014,.032,cream);
     for(let i=0;i<12;i++)B(X+d*1.069,.386,.69-i*.227,.016,.031,.026,brass)
   }
   for(let j of both)for(const z of [-2.08,.85]){
     for(let i=0;i<5;i++)P(X+j*1.13,2.843+.058*i,z,.077+.011*Math.cos(i*1.6),.066,.041,i%2?brass:oak)
   }
   for(let i=0;i<36;i++)B(X+(i-17.5)*.058,.603,.919,.031,.006,.004,'#d9bc7a@cloth');
 }
 // Each section owns its own collection. The shared fitting has a stable
 // footprint and remains outside the walkable centre and the observation sites.
 fitCollection({r,profile,rand,side,wall,width,height,depth,section,cloth,clay,palette,
    mesh,lights,B,W,P,T,hoop,surf,turned,smallBook,print,cup,group,decor});
 decor.instances=mesh.drawCount()-entry
}
function fitCollection(q){
 const {r,profile,rand,side,wall,width,height,depth,cloth,clay,mesh,lights,B,W,P,T,hoop,surf,turned,smallBook,print,cup,group,decor}=q;
 const {oak,walnut,edge,maple,brass,cream,green,blue,pearl}=interiors.craft;
 if(r.kitchen)return;
 if(depth<2){
    if(!depth){
      B(-.306,1.958,1.684,.229,.002,.149,cream,null,0,.2);
      P(-.399,1.964,1.702,.018,.017,.009,'#852a27@wax')
    }
    return
 }
 const type=profile[5],family=r.family===1,pi=Math.PI;
 // Reserve a free bay opposite the main clue. Never obstruct the direct route,
 // an existing object or the viewing position at the puzzle table.
 const half=family?.51:.619, reach=.348, station=r.station;
 let anchor;
 const candidates=family?[[-1.62,3.983],[1.64,3.866],[-1.61,.83],[1.87,.66]]:[
   [-1.912,3.42],[-2.164,3.92],[2.06,3.63],[-2.2,4.33],[2.29,4.42],[-2.884,4.395],[3.31,4.45],[-3.32,3.45],[-3.45,4.85]
 ];
 const begin=Math.floor(rand()*4);
 for(let i=0;i<candidates.length;i++){
   const [a,b]=candidates[(i+begin)%candidates.length],x=a*side,z=b+.116*(rand()-.5);
   const close=(p,q,u,v)=>Math.abs(x-p)<u+half+.115&&Math.abs(z-q)<v+reach+.144;
   if(station&&(close(station.cx*side,station.cz,1.164,.52)||close(station.cx*side,station.cz+2.65,.245,.245)))continue;
   if(r.items.some(o=>close(o.x,o.z,o.width*.5,o.depth*.5)))continue;
   if(close(r.home?.x||0,r.home?.z||6.1,.42,.55))continue;
   if(Math.abs(x)+half>width*.5-.45)continue;
   anchor={x,z,w:half,d:reach};break
 }
 if(!anchor)anchor={x:-1.72*side,z:4.744,w:half,d:reach};
 r.landingDesk=anchor;
 const {x,z}=anchor;
 const style=(depth+r.plan+Math.floor(rand()*4))%4;
 const y=.747+style*.072+.051*rand();
 decor.bay=[x,z,y,style];decor.type=type;
 // Three inlay families share a footprint, so they can never displace the puzzle.
 const inlay=(Math.floor(depth/20)+style)%3;
 for(let j of [-1,1]){
  const v=x+j*(half-.069);
  for(let k of [-1,1]){
    W(v,.052,z+k*.23,.113,.027,.109,oak);
    P(v,.059,z+k*.23,.042,.054,.039,brass);
  }
  W(v,y-.023,z+.347,.116,.049,.026,edge);
  for(let h of [-1,1])B(v+.036*h,y-.023,z+.364,.008,.014,.006,brass);
  for(let k=0;k<3;k++)B(v-j*(.102+k*.039),y-.03,z+.356,.018,.019,.006,k===inlay?brass:maple,null,0,0,.785)
 }
 const wood=style===2?green:style===1?maple:walnut;
 // Drawers, stretcher rails, side panels, bobbin legs, and a raised edge.
 if(style===0||style===2){
    W(x,.48*y,z,half*1.84,y*.82,.598,wood);
    W(x,.093,z,half*1.93,.056,.64,maple);
    for(let k of [-1,1]){
      W(x+k*half*.875,y*.471,z+.291,.059,y*.76,.091,edge);
      W(x+k*half*.409,y*.474,z+.319,half*.756,y*.661,.027,wood);
      B(x+k*half*.409,y*.474,z+.34,half*.663,y*.566,.015,'#ffe4c4',marquetry(r,profile,k>0));
      T(x+k*half*.128,y*.53,z+.375,.021,.022,.026,brass)
    }
    for(let d of [-1,1])for(let j of [-1,1])P(x+d*.8*half,.043,z+j*.23,.053,.062,.086,walnut)
 }else{
    for(let d of [-1,1])for(let j of [-1,1]){
      const xx=x+half*d*.8,zz=z+j*.251;
      P(xx,(y-.086)/2,zz,.048,.032,y-.086,wood);
      turned(xx,zz,.003,.916,wood);
      for(let h of [.22,y-.225,y-.204])P(xx,h,zz,.054,.052,.019,h===.22?brass:edge)
    }
    W(x,y-.145,z,half*1.778,.156,.571,wood);
    W(x,y-.147,z+.291,half*1.342,.116,.028,maple);
    T(x,y-.14,z+.327,.027,.027,.026,brass);
    W(x,.208,z,1.78*half,.044,.528,wood);
    for(let i=0;i<2+depth%2;i++)smallBook(x-.04+i*.037,.23+.069*i,z,.47-.02*i,.069,.267,i===1?cloth:edge)
 }
 W(x,y-.074,z,half*1.907,.043,.635,edge);
 W(x,y-.033,z,2*half,.066,.696,wood);
 B(x,y-.029,z+.35,half*1.96,.007,.007,brass);
 // Cap the actual rail ends, including the underside visible while shrinking.
 for(const dir of [-1,1]){
   const fx=x+dir*(half-.047);
   B(fx,y-.034,z+.35,.059,.052,.008,edge);
   for(const side of [-1,1])T(fx+side*.017,y-.034,z+.357,.0055,.006,.004,brass);
 }
 W(x,y-.061,z+.346,half*1.89,.009,.012,maple);
 // Linen is tucked slightly off centre, with a rolled hem, pulled threads
 // and alternating lengths of fringe. It bends over the lip of the top.
 const tx=x+(x>0?.114:-.114);
 const selvedge=brush(240,480,'cloth',(c,w,h)=>{
    c.fillStyle=profile[1];c.fillRect(0,0,w,h);
    for(let j=0;j<6;j++){
      c.strokeStyle=j%2?'#f3cf82':'#362130';c.lineWidth=j%3?1:3;
      c.setLineDash(j%2?[5,3]:[]);c.strokeRect(6+3*j,6+3*j,w-12-6*j,h-12-6*j)
    }
    for(let k=0;k<6;k++)rosette(c,38+33*k,h-45,14,7,profile[2],'#efce8a')
    for(let k=0;k<h;k+=3){c.fillStyle='#f9db9412';c.fillRect(0,k,w,1)}
 });
 surf(tx,y+.005,z,22,27,(u,v)=>{
   const h=Math.max(0,.245-v)/.245;
   return [(u-.5)*.493,.0018*Math.sin(u*37+v*3)-h*.194,.356-Math.max(0,v-.245)*.85+.004*h*Math.sin(u*18)]
 },'#fff7dd',selvedge);
 for(let j=0;j<19;j++)B(tx-.231+j*.026,y-.207,z+.356,.009,.038+rand()*.014,.007,j%2?cream:cloth)
 const s=x+(x>0?.191:-.191),base=y+.008,b=z-.032;
 const second=x+(x>0?-.241:.241);
 // Faded tide mark beside the saucer, an opened letter and a pressed leaf.
 hoop(second,y+.001,z-.097,.089,.0034,'#764934@wood',true);
 B(second,y+.004,z+.144,.31,.208,.003,'#f2e6c3',noteCard(r,profile),-pi/2,0,.07);
 P(second+.091,y+.011,z+.181,.021,.022,.01,'#942b28@wax');
 for(let i=0;i<5;i++){
    const theta=i*1.25664;
    T(second+.091+Math.cos(theta)*.01,y+.017,z+.181+Math.sin(theta)*.01,.004,.003,.004,brass);
 }
 // Folded corners cast a shadow even in an oblique, nearly level view.
 surf(second-.151,y+.006,z+.066,6,4,(u,v)=>[.058*u,.011*(1-u)*(1-v),.058*(1-.988*u)*(1-v)],cream);
 B(second-.056,y+.015,z+.246,.129,.011,.012,edge,null,0,.092);
 B(second+.017,y+.015,z+.24,.019,.011,.012,brass,null,0,.092);
 const addLight=(x,y,z,level)=>lights.push({point:[x,y,z],size:level,color:'#f6bd80'});
 function candle(xx,zz,h){
    P(xx,base+.023,zz,.08,.094,.045,brass);
    P(xx,base+h*.5+.04,zz,.037,.043,h,'#ecd3a1@wax');
    hoop(xx,base+h+.041,zz,.035,.008,cream,true);
    P(xx,base+h+.053,zz,.004,.004,.028,walnut);
    group(()=>P(xx,base+h+.082,zz,.002,.016,.053,'#ffdda1',true,8),
    (m,t,v)=>{if(!v.still)m[4]+=.008*Math.sin(v.time*5+xx)})
 }
 function bouquet(xx,zz){
   P(xx,base+.112,zz,.105,.088,.222,clay);
   T(xx,base+.209,zz,.105,.083,.105,clay);
   P(xx,base+.288,zz,.049,.062,.09,clay);
   for(let h of [.049,.112,.331])hoop(xx,base+h,zz,h>.27?.051:.096,.006,brass,true);
   for(let i=0;i<7;i++){
     const a=i*2.4,t=.28+.13*rand(),dx=.19*Math.sin(a),dz=.121*Math.cos(a);
     const tip=base+.326+t;
     const scale=Math.hypot(t,dx,dz);
     B(xx+.5*dx,base+.326+.5*t,zz+.5*dz,.006,scale,.006,'#67713f@paint',null,Math.atan2(Math.hypot(dx,dz),t),Math.atan2(dx,dz));
     T(xx+dx,tip,zz+dz,.047,.058,.044,i%3===0?cream:clay);
     T(xx+dx,tip,zz+dz+.038,.018,.018,.014,brass);
     T(xx+dx*.66,base+.32+t*.68,zz+dz*.68,.036,.062,.023,green,dx>0?-.68:.68)
   }
 }
 function clock(xx,yy,zz){
    W(xx,yy+.233,zz,.409,.462,.219,walnut);
    T(xx,yy+.456,zz,.205,.144,.11,walnut);
    for(let h of [.032,.076])W(xx,yy+h,zz,.482-h,.039,.268,edge);
    const face=brush(286,286,'paper',(c,w,h)=>{
      c.fillStyle='#eddbb6';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.fillStyle='#442823';c.textAlign='center';c.font='21px Georgia';
      for(let i=0;i<60;i++){c.fillRect(-1,-132,2,i%5?6:13);c.rotate(pi/30)}
      for(let i=1;i<=12;i++)c.fillText(i,101*Math.sin(i*pi/6),8-101*Math.cos(i*pi/6));
      for(let a of [r.plan*.43,-1.3]){c.save();c.rotate(a);c.fillRect(-3,-86,6,103);c.restore()}
    });
    T(xx,yy+.319,zz+.112,.171,.171,.009,pearl);
    surf(xx,yy+.319,zz+.124,48,6,(u,v)=>{let a=u*pi*2,t=.163*(1-.999*v);return [t*Math.cos(a),t*Math.sin(a),0]},cream,face,false,([x,y])=>[.5+x/.326,.5-y/.326]);
    hoop(xx,yy+.319,zz+.128,.165,.016,brass)
 }
 if(type==='lamp'){
    P(s,base+.023,b,.138,.152,.046,brass);T(s,base+.176,b,.117,.157,.117,clay);
    P(s,base+.335,b,.026,.038,.168,brass);
    P(s,base+.49,b,.119,.225,.223,'#ffc97a',true,28);
    for(let j of [-1,1])hoop(s,base+.49+.111*j,b,j>0?.12:.228,.01,edge,true);
    T(s,base+.622,b,.031,.039,.031,brass);addLight(s,base+.375,b+.044,43)
 }else if(type==='tea'){
    P(s,base+.118,b,.112,.141,.208,pearl);T(s,base+.209,b,.121,.051,.119,pearl);
    T(s,base+.274,b,.026,.026,.026,brass);hoop(s-.119,base+.136,b,.074,.014,brass);
    B(s+.15,base+.153,b,.041,.188,.044,pearl,null,0,0,-.68);cup(second,base,b-.117,.878);
 }else if(type==='candle'){
    candle(s,b,.38);candle(s+.146,b+.137,.199);candle(s-.139,b+.044,.25);
    addLight(s,base+.415,b,33)
 }else if(type==='vase'||type==='poppy'){bouquet(s,b)
 }else if(type==='print'){print(s,base+.249,b,.378,.496,keepsake(r,profile));cup(second,base,b-.132,.779)
 }else if(type==='clock'){clock(s,base,b)
 }else if(type==='globe'){
    P(s,base+.036,b,.132,.15,.071,walnut);P(s,base+.1,b,.022,.047,.113,brass);
    T(s,base+.375,b,.194,.194,.194,green);hoop(s,base+.375,b,.219,.011,brass);
    for(let k=-2;k<=2;k++)hoop(s,base+.375+k*.057,b,Math.sqrt(.194**2-(k*.057)**2),.003,brass,true);
    for(let k=0;k<8;k++)T(s+.039*Math.sin(k*1.6),base+.375+.027*k-.103,b+.156,.066,.047,.044,clay,.72*k)
 }else if(type==='ship'){
    W(s,base+.027,b,.375,.054,.113,oak);
    T(s,base+.11,b,.231,.073,.085,clay);
    P(s,base+.304,b,.008,.011,.382,walnut);
    for(const j of [-1,1])surf(s,base+.179,b,8,8,(u,v)=>[j*.173*(j<0?1-u:u)*(1-v*.98),v*(j<0?.223:.282),.043*Math.sin(pi*u)*(1-v)],cream);
 }else if(type==='radio'||type==='case'){
    W(s,base+.177,b,.492,.35,.235,oak);
    for(let d of [-1,1]){
       B(s+d*.174,base+.177,b+.121,.024,.344,.012,brass);
       T(s+d*.147,base+.098,b+.143,.023,.023,.021,brass)
    }
    if(type==='radio'){
      B(s,base+.203,b+.124,.29,.134,.013,walnut);
      for(let j=-5;j<=5;j++)B(s+j*.026,base+.203,b+.136,.008,.129,.01,edge)
    }else{hoop(s,base+.348,b,.077,.011,walnut);B(s,base+.145,b+.126,.167,.095,.015,cream,null,0,0,.267)}
 }else if(type==='fruit'){
    P(s,base+.083,b,.223,.135,.163,edge);
    for(let i=0;i<6;i++)hoop(s,base+.03+i*.025,b,.152+i*.014,.009,walnut,true)
    for(let i=0;i<6;i++){
      let a=i*pi*.4;T(s+(i===5?0:.12)*Math.cos(a),base+(i===5?.257:.193),b+(i===5?0:.12)*Math.sin(a),.076,.082,.071,i%2?clay:'#a05536@porcelain')
    }
 }else if(type==='jar'){
    for(let k of [-1,0,1]){
      let xx=s+.143*k,t=.172+.094*rand();
      P(xx,base+t/2,b,.063,.064,t,pearl);P(xx,base+t+.026,b,.059,.066,.053,green);
      hoop(xx,base+t,b,.062,.005,brass,true);B(xx,base+t*.52,b+.064,.064,.067,.004,cloth)
    }
 }else if(type==='ink'){
    P(s,base+.107,b,.084,.068,.217,clay);
    hoop(s,base+.219,b,.084,.008,brass,true);
    for(let k=-3;k<=3;k++){B(s+.03*k,base+.277,b,.012,.362,.012,k%2?brass:green,null,0,0,-.124*k)}
    smallBook(second,base,b-.111,.321,.044,.231,blue)
 }else if(type==='tempo'){
    W(s,base+.034,b,.262,.066,.194,walnut);
    P(s,base+.284,b,.056,.148,.445,edge,false,4);
    B(s,base+.29,b+.099,.023,.398,.013,brass,null,0,0,.069);
    B(s,base+.365,b+.112,.069,.045,.015,brass)
 }else if(type==='cogs'){
    W(s,base+.032,b,.462,.064,.352,maple);
    for(let i=0;i<3;i++){let xx=s+(i-1)*.136,zz=b+(i%2?-.054:.068);
      hoop(xx,base+.075,zz,.066,.013,brass,true);
      for(let j=0;j<12;j++)B(xx+.078*Math.sin(j*pi/6),base+.076,zz+.078*Math.cos(j*pi/6),.017,.021,.017,brass)
    }
 }else{
    for(let i=0;i<3+(depth%3);i++){
      let xx=s+.034*Math.sin(i*4);
      if(type==='linen'){
       B(xx,base+.037+i*.073,b,.36,.073,.285,i%2?cloth:'#e6cc9e@cloth');
       B(xx+.113,base+.037+i*.073,b+.144,.027,.073,.003,cream)
      }else smallBook(xx,base+.07*i,b,.411-.039*(i%2),.068,.296,[edge,cloth,blue][i%3])
    }
 }
 if(['print','tea','ink'].includes(type))return;
 if(type!=='case'&&depth%3===1){cup(second,base,b-.126,.784);return}
 if(type!=='lamp'&&type!=='candle'&&depth%4===2){
   candle(second,b-.136,.184);addLight(second,base+.265,b-.136,19)
 }
}
