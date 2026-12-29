// All dimensions here are metres in the child's local room. Each dynamic
// group keeps its own base transforms when the two interiors are merged.
function residentHere(d,p){return (p.time+d)%4!==1}
function bedBird({box:B,ball:N,pole:P},x,y,z,small=false){
 const ink='#211c2a@iron',red='#b9573a@cloth',wing='#755047@cloth';
 for(let f of [-1,1])P(x+.034*f,y+.03,z,.009,.009,.06,'#c39a59@brass');
 N(x,y+.122,z,.111,.109,.132,red);
 N(x,y+.224,z,.093,.092,.097,wing);
 for(let f of [-1,1]){
  N(x+f*.049,y+.237,z+.079,.014,.014,.013,ink);
  N(x+f*.105,y+.13,z-.029,.042,.076,craftPlan.wing,wing,-f*.15);
  N(x+f*.051,y+.242,z+.09,.004,.004,.004,'#fff4cf',0,true)
 }
 N(x,y+.207,z+.113,.035,.022,.048,'#e4ab64@brass');
 B(x,y+.139,z-.17,.09,.036,.166,wing,null,.29)
}
function buildKeepsakes(r,m,palette,group,display){
 const {box:B,ball:N,pole:P,ring:R}=m,p=r.country,pi=Math.PI;
 const W='#86452d@wood',I='#f2dfb3@porcelain',G='#d59f53@brass',J='#427175@paint',T='#df9764@cloth',a=m.drawCount();
 const show=(cond,fn)=>group(fn,v=>{if(!cond())v[13]=-66});
 function mug(x,y,z){P(x,y+.076,z,.078,.094,.152,I);R(x+.104,y+.091,z,.043,.013,I);R(x,y+.152,z,.09,.006,G,pi/2);P(x,y+.154,z,.079,.079,.005,'#794536@wood')}
 function lamp(x,y,z){
  P(x,y+.04,z,.106,.083,.08,G);P(x,y+.13,z,.021,.032,.18,G);P(x,y+.24,z,.141,.071,.151,T);N(x,y+.21,z,.068,.084,.068,'#ffe3a0',0,true)
 }
 function clock(x,y,z){
  P(x,y+.19,z,.177,.177,.089,W,0,pi/2);R(x,y+.19,z+.05,.168,.016,G);P(x,y+.19,z+.049,.143,.143,.01,I,0,pi/2);
  for(let i=0;i<12;i++)N(x+.123*Math.cos(i*pi/6),y+.19+.123*Math.sin(i*pi/6),z+.065,.009,.01,.01,W);
  B(x+.027,y+.216,z+.075,.012,.115,.013,W,null,0,0,-.72);
  show(()=>p.home.includes(2),()=>B(x-.029,y+.24,z+.081,.011,.12,.011,G,null,0,0,.51))
 }
 clock(11.51,.8,1.467);
 show(()=>Object.values(p.pack).includes('left '+r.id),()=>{
  B(4.252,.815,5.151,.273,.106,.162,J);B(4.252,.877,5.151,.284,.023,.179,G);
  N(4.252,.843,5.063,.015,.018,.018,G)
 });
 if(!r.id){
  B(4.018,.628,9.991,.393,.312,.492,W,palette.wood);
  B(4.018,.801,9.991,.409,.048,.519,G);
  R(4.018,.653,10.245,.062,.016,G);
  for(let x of [3.893,4.143])P(x,.814,9.752,.014,.014,.09,G,pi/2);
  show(()=>p.home.includes(3),()=>{
   B(4.01,.844,10.046,.261,.027,.16,I,null,0,.12);
   if(!p.done[15])P(4.01,.862,10.046,craftPlan.escutcheon,craftPlan.escutcheon,.009,'#993635@cloth')
  });
  show(()=>p.home.includes(0),()=>{
    mug(1.653,.97,11.598);
    for(let i=0;i<8;i++)N(2.62+.017*i,.874,2.852+i*.018,.044,.022,.089,I,.25);
    R(2.958,1.006,1.444,.064,.008,G,pi/2)
  });
  for(let state of [0,1])show(()=>p.done[6]===state,()=>{
   for(let k=0;k<14;k++)B(1.85+.101*k,.866,2.665,.074,.019,.074,state?J:I,null,0,.785);
   if(!state)B(2.445,.867,2.417,.338,.017,.29,T,palette.rug)
  });
  show(()=>p.home.includes(1),()=>{P(11.98,.917,1.83,.084,.084,.222,T);for(let i of [.82,1.03])P(11.98,i,1.83,.106,.106,.032,W)});
  show(()=>p.home.includes(2),()=>R(11.61,.819,1.859,.11,.007,J,pi/2));
  show(()=>p.home.includes(3),()=>{B(7.17,.044,6.497,1.26,.033,.74,T,palette.rug);lamp(12.58,.643,11.49)});
  show(()=>p.home.includes(4),()=>{
   for(let i of [-1,1])B(2.084+i*.033,1.024,1.47,.019,.016,.135,I,null,0,i*.46);
   if(p.done[19]===0)lamp(1.164,.806,10.273)
  });
  show(()=>p.pip==='perch',()=>bedBird(m,1.315,.97,11.584));
  for(const [name,x,y,z] of [['table',10.84,.574,10.55],['shelf',.07,.973,11.533],['alcove',3.995,.828,9.849]]){
   for(const k of ['cup','boat','bird','lamp'])show(()=>p.decor[k]===name,()=>{
    if(k==='cup')mug(x,y,z);
    if(k==='bird')bedBird(m,x,y,z);
    if(k==='lamp')lamp(x,y,z);
    if(k==='boat'){
     P(x,y+.053,z,.079,.134,.083,J);B(x,y+.168,z,.013,.233,.014,W);
     B(x+.054,y+.199,z,.102,.09,.011,I,null,0,0,.17)
    }
   })
  }
 }
 display.models.push(['heirlooms',a,m.drawCount()-a])
}
function buildCountry(r,m,palette,group,surface,lights,display){
 const {box:B,ball:N,pole:P,ring:R}=m,p=r.country,d=r.id,t=bedside.places[d],g=r.grid;
 const pi=Math.PI,both=[-1,1],L=g.span,F=g.back,H=g.high,S=g.sign;
 const gold='#d7a75d@brass',oak='#985439@wood',walnut='#4c2930@wood',cream='#efdeb7@paper',linen='#ead9b3@cloth',rose='#b44b43@cloth',teal='#336266@paint',sky='#9bcade@glass',ink='#29253a@iron',wax='#ffda96',paper='#fff0cb@paper',tint=t.tint+'@cloth';
 const beam=(x,y,z,w,h,a,c=oak,rot=0)=>B(x,y,z,w,h,a,c,palette.wood,0,0,rot);
 const model=(name,fn)=>{const i=m.drawCount();fn();display.models.push([name,i,m.drawCount()-i])};
 const show=(cond,fn)=>group(fn,mat=>{if(!cond())mat[13]=-55});
 const on=()=>p.done[d]!==undefined||p.actions[d],height=z=>Bedside.height(p,d,0,z);
 const raised=[4,5,10,12,17].includes(d);
 const glow=(x,y,z,r)=>N(x,y,z,r,r*1.3,r,wax,0,true);
 function lamp(x,y,z,s=1){
  P(x,y+.05*s,z,.122*s,.083*s,.1*s,gold);
  N(x,y+.16*s,z,.09*s,.138*s,.09*s,teal);
  P(x,y+.348*s,z,.185*s,.103*s,.16*s,linen);
  R(x,y+.267*s,z,.176*s,.012*s,gold,pi/2);glow(x,y+.278*s,z,.07*s);
  N(x,y+.437*s,z,.028*s,.032*s,.028*s,gold)
 }
 function spool(x,y,z,s=1,c=rose){
  for(let i of [.017,.274])P(x,y+i*s,z,.127*s,.127*s,.034*s,oak);
  P(x,y+.145*s,z,.101*s,.101*s,.225*s,c);for(let i=0;i<5;i++)R(x,y+s*(.073+.033*i),z,.1*s,.007*s,linen,pi/2)
 }
 function clock(x,y,z,s){
  P(x,y,z,.54*s,.54*s,.126*s,walnut,0,pi/2);
  P(x,y,z+.069*s,.501*s,.501*s,.02*s,cream,0,pi/2);
  R(x,y,z+.083*s,.51*s,.024*s,gold);
  for(let j=0;j<12;j++){let a=j*pi/6;B(x+.432*s*Math.sin(a),y+.432*s*Math.cos(a),z+.091*s,.023*s,.09*s,.016*s,ink,null,0,0,-a)}
  for(let a of [-.62,1.51])B(x-.138*s*Math.sin(a),y+.138*s*Math.cos(a),z+.114*s,.024*s,.29*s,.024*s,ink,null,0,0,a);
  N(x,y,z+.137*s,.042*s,.042*s,.026*s,gold)
 }
 function book(x,y,z,c,a=0){
  for(const [h,k,v] of [[.014,.028,c],[.061,.068,paper],[.108,.026,c]])B(x,y+h,z,.5,k,.33,v,null,0,a)
 }
 function windowBay(x,z,w,h){
  B(x,h/2+.73,z,w,h,.075,'#e2ebff',palette.sky,0,0,0,true);
  for(let i of [-1,0,1])beam(x+w*i/2,h/2+.73,z+.07,.087,h+.19,.145,walnut);
  for(let i of [0,.63,1])beam(x,h*i+.73,z+.08,w+.21,.084,.152,walnut);
  beam(x,.64,z+.16,w+.39,.108,.46);
  for(let j of both)surface(x+j*w*.51,h/2+.7,z+.21,20,22,(u,v)=>[(u-.5)*.86+j*.23*Math.sin(pi*v),h*(v-.5),.074*Math.cos(u*pi*9)+.026*Math.sin(12*v)],tint);
 }
 function arch(x,z,w,h){
  for(let j of both){
   beam(x+j*w,.5*h,z,.184,h,.244,walnut);
   for(let y of [.12,h-.09])beam(x+j*w,y,z,.257,.146,.316);
  }
  for(let j=0;j<craftPlan.spokes;j++){
    let a=(j+.5)*pi/craftPlan.spokes;
    beam(x+w*Math.cos(a),h+w*Math.sin(a),z,3.2*w/craftPlan.spokes,.117,.242,j%4===1?gold:oak,a-pi/2)
  }
 }
 display.models=[];display.decor={section:0,edition:'Bedside',type:t.shape,instances:0};display.sites={probe:g.points[0],answers:g.points.slice(0,3),compare:g.points[1],final:g.points[4]};
 model('room • '+t.name,()=>{
  const len=7.44-F,cz=F+len/2;
  B(0,-.08,cz,L*2,.16,len,'#8d5441@floorboard',palette.wood);
  B(0,H,cz,L*2,.17,len,'#523846@wood',palette.wood);
  for(let j of both){
   const z=j<0?F:7.44;
   B(0,H/2,z,L*2,H,.129,t.tint+'@paint',palette.wallpaper);
   B(j*L,H/2,cz,.14,H,len,t.tint+'@paint',palette.wallpaper);
   for(let [y,h,col] of [[.42,.86,teal],[.16,.28,walnut],[.874,.11,oak],[.976,.028,gold],[H-.18,.25,walnut]]){
    beam(0,y,z-j*.104,L*2,h,.18,col);beam(j*(L-.12),y,cz,.175,h,len,col)
   }
   for(let x=-L+.5;x<L;x+=.64)beam(x,.424,z-.202*j,.048,.75,.045,walnut);
   for(let zz=F+.3;zz<7.43;zz+=.72)beam(j*(L-.22),.424,zz,.048,.75,.04,walnut);
   for(let i=0;i<3;i++){
    let zz=F+1.12+i*3.14;
    beam(j*(L-.19),H*.5,zz,.26,H,.235,walnut);
    beam(j*(L-1.23),H-.68,zz,2.94,.17,.178,oak,j*.46)
   }
  }
  for(let i=0;i<4;i++)beam(0,H-.17,F+1.12+i*3.14,2*L,.25,.24,walnut);
  for(let i=0;i<33;i++)beam(-L+i*(2*L/33),.002,cz,.008,.005,len,walnut);
  const pathWidth=[3.04,4.64,2.37,3.87,4.146][d%5];
  B(0,.015,4.28,pathWidth,.027,5.317,d%3===1?linen:d%3===2?tint:'#b38564@cloth',palette.rug);
  for(let j of both)B(j*(pathWidth/2-.03),.032,4.28,.023,.006,5.22,gold);
  for(let i of both)windowBay(i*L*.48,F+.144,L*.58,Math.min(H-1.14,3.29));
  if(d%3===0)arch(0,F+.26,1.06,1.92);
  if([4,5,10,12,17].includes(d))arch(0,-.19,1.37,2.1);
  else if(d%2){
   for(let j of both){beam(j*1.41,H/2,-.2,.22,H,.221,walnut);beam(j*1.914,H-.767,-.2,1.597,.19,.223,oak,j*.72)}
   beam(0,H-.42,-.2,4.54,.248,.21,oak)
  }
  for(let j of both){
    const x=j*(L*.52);
    beam(x,.058,-.16,L*.48,.094,.582);
    for(let i=0;i<9;i++)P(x+(i-4)*.29,.49,-.16,.036,.021,.83,oak);
    beam(x,.936,-.16,2.79,.1,.128,walnut);beam(x,.992,-.16,2.807,.014,craftPlan.rail,gold)
  }
  for(let j of both){
   const x=j*1.7;
   P(x,H-.57,1.12,.017,.017,1.14,gold);P(x,H-1.19,1.12,.269,.099,.28,tint);
   glow(x,H-1.34,1.12,.111);lights.push({point:[x,2.31,1.08],size:88,color:'#ffc076'})
  }
  lights.push({point:[0,1.7,F+.9],size:116,color:'#94c7ff'});
  for(let j of [0,1,3]){const [x,,z]=g.points[j];lights.push({point:[x-.39,1.49,z],size:67,color:'#ffd497'})}
 });
 model('seam • '+atlas[d].exit,()=>{
  const form=atlas[d].exit;
  const w=craftPlan.trim;
  const cloth=form==='folded cuff'||form==='quilt valley'||form==='pillow seam';
  if(cloth){
   // Recess the linen return behind the live aperture. Let each cushion
   // overlap the next at the actual contact, including its rear face.
   for(let j of both)B(j*.497,.875,1.749,.263,.605,.386,form==='folded cuff'?linen:tint,palette.rug);
   B(0,.647,1.773,1.168,.166,.443,tint,palette.rug)
  }
  if(form==='brass keyhole'){
   P(0,.319,1.784,.42,.228,.627,walnut);P(0,.053,1.784,.558,.52,.09,gold);
   for(let k=0;k<3;k++)R(0,.998,2.021-.11*k,.482,.091,k===1?oak:gold);
   for(let i=0;i<16;i++){const a=pi*i/8;N(.483*Math.cos(a),.998+.483*Math.sin(a),2.113,.017,.017,.016,walnut)}
   for(let i of both)beam(.162*i,.596,2.04,.077,.412,.09,gold,i*.288)
  }else if(form==='open drawer'){
   for(let k=0;k<2;k++){
    beam(0,.173+.333*k,1.787,1.4,.322,.57,walnut);
    beam(0,.186+.333*k,2.074,1.28,.252,.032,oak);
    for(let j of both)N(j*.39,.18+k*.333,2.126,.053,.05,.049,gold)
   }
   for(let j of both)beam(.601*j,.982,1.82,.196,.638,.54,walnut);
   beam(0,1.341,1.805,1.446,.103,.612,oak);
   for(let k=0;k<3;k++)book(.13*k-.264,1.402+k*.124,1.829,k%2?teal:tint,.189*k)
  }else if(form==='folded cuff'){
   for(let i=0;i<4;i++){
    const y=.101+i*.184;
    N(0,y,1.801,.709,.176,.321,i%2?tint:linen);
    R(0,y,1.801,.222,.009,gold,pi/2)
   }
   for(let j of both){
    N(.579*j,.928,1.822,.167,.324,.278,linen);
    for(let k=0;k<4;k++)N(.583*j,.781+k*.096,2.083,.023,.024,.021,rose)
   }
   N(0,1.298,1.8,.654,.127,.277,tint);
   for(let j of both){P(j*.394,1.286,2.064,.081,.081,.044,cream,0,pi/2);
    for(let l of both)N(j*.394+.03*l,1.286,2.087,.01,.01,.007,walnut)}
  }else{
   const pillow=form==='pillow seam';
   for(let i=0;i<3;i++)N(0,.126+.241*i,1.784,.791-i*.037,.201,.349,pillow?linen:i%2?rose:tint);
   for(let j of both)N(j*.562,.991,1.793,.201,.391,.318,pillow?linen:tint,j*.13);
   surface(0,1.236,1.794,36,18,(u,v)=>[(u-.5)*1.443,.171*Math.sin(u*pi)+.028*Math.sin(14*v),(.5-v)*.686],pillow?linen:rose,palette.rug);
   for(let i=0;i<17;i++)N((i-8)*.076,1.27+.151*Math.sin(pi*i/16),2.126,.022,.012,.012,pillow?rose:linen)
  }
  show(()=>p.done[d]===undefined,()=>{
    B(0,.993,1.932,.758,.493,.029,form==='brass keyhole'?ink:tint,palette.rug);
    for(let j of both)N(j*.058,1,1.969,w,w,w,gold);
    for(let k=0;k<=6;k++)B(0,.804+k*.052,1.952,.014,.031,.012,cream)
  });
  show(()=>p.done[d]!==undefined,()=>{
   for(let j of both)glow(j*.367,.967,2.082,.041)
  })
 });
 if(raised)model('bridge • '+t.shape,()=>{
  const rise=d===4||d===17?.62:d===12?.085:.14;
  B(0,-.002,-.165,L*2-.28,.013,1.396,ink);
  group(()=>{
   B(0,rise*.5,(-.54+F)*.5,L*2-.26,rise,-.54-F,tint,palette.rug);
   for(let i=0;i<17;i++){
    let z=.967-i*.096,y=rise*softProgress((1.02-z)/1.56);
    B(0,y-.023,z,2.08,.064,.114,d===10?ink:d===5?'#d19743@wood':tint);
    for(let j of both)N(j*.927,y+.009,z,.037,.027,.038,gold)
   }
   for(let j of both)for(let i=0;i<9;i++){
    let z=.955-.19*i,y=rise*softProgress((1.02-z)/1.56);
    B(j*1.01,y+.016,z,craftPlan.edge,.046,.193,d===10?sky:gold,null,Math.atan((rise*softProgress((1.02-z+.09)/1.56)-rise*softProgress((1.02-z-.09)/1.56))/.18))
   }
   if(d===5){for(let j of both)P(j*.87,.218,-.146,.072,.072,1.54,'#e49e43@wood',0,pi/2)}
   if(d===12)surface(0,1.62,-.172,36,13,(u,v)=>[(u-.5)*2.56,.273*Math.sin(pi*u)+.08*Math.sin(v*pi*5),v*1.37-.68],rose,palette.rug)
  },mat=>{if(!on())mat[13]=-55})
 });


 function bench(x,z,k){
   const y=.734;
   for(let j of both)for(let i of both){
    P(x+j*.669,.35,z+i*.293,.046,.068,.7,walnut);
    N(x+j*.669,.59,z+i*.293,.084,.089,.082,oak)
   }
   beam(x,.653,z,1.449,.132,.67,walnut);
   beam(x,y,z,1.58,.085,.79,oak);
   beam(x,y+.04,z,1.49,.015,.693,gold);
   B(x,y+.056,z,1.454,.021,.669,tint,palette.rug);
   lamp(x-.587,.802,z-.131,.79);
   if(k===1||k===2){
    const i=k-1;
    book(x+.37,.799,z,teal,.154);
    group(()=>{
     for(let j of both)B(x+.18*j,.852,z,.378,.047,.439,cream,null,0,0,.14*j);
     for(let l=0;l<7;l++)B(x+.177,.885,z+.04*(l-3),.191+.055*Math.sin(l*d),.008,.009,walnut,null,0,0,.14)
    },(mat,b,v)=>{if(Bedside.side(p,d,i))mat[13]+=.074});
    if((d+i)%4===0)spool(x+.095,.928,z,.58);
    else if((d+i)%4===1)clock(x,.997,z,.327);
    else if((d+i)%4===2)for(let j of both)N(x+.061*j,.953,z,.079,.032,.081,rose,j*.32);
    else{P(x,.969,z,.091,.123,.156,cream);R(x+.124,.978,z,.044,.015,gold)}
    show(()=>Bedside.side(p,d,i),()=>glow(x+.342,.973,z,.034))
   }
   if(k===3){
    B(x,.894,z,.64,.176,.41,walnut,palette.wood);
    group(()=>{B(x,1.008,z,.69,.069,.442,oak,palette.wood);beam(x,1.055,z,.49,.019,.276,gold)},mat=>{if(on()){mat[13]+=.19;mat[14]-=.193}});
    show(()=>on(),()=>{glow(x,1.039,z+.052,.071);R(x+.092,1.119,z+.08,.058,.015,gold)})
   }
 }
 function exhibit(x,z){
  const y=.806;
  switch(t.shape){
   case 'rain':case 'ice':{
    P(x,y+.189,z,.179,.147,.375,sky);P(x,y+.402,z,.163,.17,.061,gold);
    for(let h of [.036,.236,.346])R(x,y+h,z,.175-.1*h,.017,cream,pi/2);
    for(let i=0;i<16;i++)group(()=>N(x+.17*Math.sin(i*8),1.34+i*.114,z+.13*Math.cos(i*6),.017,d===2?.047:.023,.017,'#abe5ff',0,true),(a,b,v)=>{if(!v.still)a[13]=1.28+(i*.114+v.time*.76)%1.92});
    if(d===18)for(let i=0;i<9;i++)B(x+.4*Math.cos(i*4),y+.071,z+.119*Math.sin(i*3),.123,.14,.104,'#bddde1@glass',null,.15,i,.13);
    break
   }
   case 'pocket':case 'cot':case 'slippers':case 'nurse':{
    if(d===13)for(let j of both){N(x+j*.178,y+.106,z,.148,.105,.263,teal);N(x+j*.178,y+.179,z-.058,.086,.048,.127,ink);N(x+j*.178,y+.184,z+.114,.124,.079,.133,teal)}
    else{
     N(x,y+.138,z,.524,.173,.298,linen);
     for(let j of both)N(x+j*.24,y+.29,z-.161,.181,.074,.114,paper,-j*.152);
     surface(x,y+.296,z+.064,34,23,(u,v)=>[(u-.5)*.939,.016*Math.sin(u*42+v*6)-.127*Math.pow(Math.abs(2*u-1),6)-.075*(1-v)**6,(.5-v)*.423],d===6&&p.done[6]===1?teal:rose,palette.rug);
     for(let i=0;i<14;i++)B(x+(i-6.5)*.056,y+.311,z,.028,.014,.012,cream)
    }break
   }
   case 'nest':{
    for(let j=0;j<11;j++)R(x,y+.012+j*.024,z,.148+j*.021,.028,j%2?oak:gold,pi/2+.04*Math.sin(j));
    for(let j of both)N(x+j*.09,y+.187,z,.086,.149,.092,cream,j*.31);
    break
   }
   case 'pencil':{
    for(let j of both)spool(x+j*.291,y,z,.9,j>0?rose:teal);
    P(x,y+.31,z,.049,.049,1.09,'#e4a541@wood',pi/2,0,false,6);
    P(x-.487,y+.31,z,.054,.054,.107,gold,pi/2);
    P(x+.61,y+.31,z,0,.05,.148,cream,pi/2);break
   }
   case 'moon':case 'clock':case 'roof':{
    if(d===8)clock(x,y+.386,z,.72);
    else{R(x,y+.4,z,.358,.038,gold);P(x,y+.4,z,.325,.325,.076,d===7?cream:sky,0,pi/2);N(x-.12,y+.477,z+.069,.206,.23,.032,tint)}
    break
   }
   case 'window':case 'city':case 'frames':{
    for(let j=-1;j<=1;j++){
     beam(x+.291*j,y+.286,z,.271,.56,.079,walnut);
     B(x+.291*j,y+.296,z+.049,.211,.47,.026,j===1&&d===9?wax:sky,null,0,0,0,true);
     if(d===14)B(x+.291*j,y+.302,z+.063,.151,.22,.02,rose)
    }
    if(d===10)for(let i=0;i<6;i++)beam(x+(i-2.5)*.134,y+.079,z+.168,.103,.18+.088*Math.cos(i*5),.099,teal);
    break
   }
   case 'sail':case 'fort':{
    for(let j of both)beam(x+.203*j,y+.31,z,.038,.752,.041,walnut,j*.595);
    surface(x,y+.319,z,36,12,(u,v)=>[(u-.5)*.939,.311-.62*Math.abs(u*2-1)+.032*Math.sin(v*17),v*.49-.245],linen,palette.rug);
    break
   }
   case 'diary':case 'lamp':{
    for(let i=0;i<3;i++)book(x,y+i*.124,z,i%2?teal:rose,i*.18);
    if(d===19){lamp(x,y+.37,z,.91);R(x+.293,1.283,z,.081,.019,gold);P(x+.293,1.128,z,.019,.019,.186,gold)}
    else{B(x,1.192,z,.33,.016,.227,cream,null,0,-.22);P(x,1.207,z,.043,.043,.022,rose)}
   }
  }
 }
 for(let k=0;k<4;k++){
  const [x,,z]=g.points[k];
  model(k===3?'keepsake chest':t.stations[k],()=>{
   group(()=>{bench(x,z,k);if(!k)exhibit(x,z)},(mat,b,v)=>{if(z<0&&raised)mat[13]+=height(z)})
  })
 }
 model('landmark • '+t.name,()=>{
  // A different ceiling line and focus for each room. High parts sit
  // above every walking envelope, including the raised rear deck.
  const h=H-.31,z=F+.557;
  const cable=(x,base,Z)=>P(x,(base+h)/2,Z,.011,.012,Math.max(.01,h-base),gold);
  if([2,9,18].includes(d)){
   for(let i=0;i<23;i++){
    const x=Math.sin(2.03*i)*(L-1.13),zz=F+1.5+(i*2.723)%(5.6-F),y=H-.54-.83*(i%7)/7;
    cable(x,y,zz);
    if(d===2){R(x,y,zz,.124,.014,gold,pi/2);N(x,y-.121,zz,.063,.127,.063,sky)}
    if(d===9){for(let j of both)N(x+j*.085,y,zz,.109,.06,.05,linen,j*.48);P(x,y,zz,.014,.014,.199,walnut)}
    if(d===18)P(x,y-.218,zz,.003,.105,.552,'#b5d8e1@glass',0,0,false,6)
   }
  }
  if(d===4||d===5||d===13){
   for(let j of both)for(let k=0;k<4;k++){
    const x=j*(1.92+.51*k),zz=1.121+k*1.61;
    cable(x,2.701,zz);
    if(d===4)for(let u=0;u<7;u++)R(x,2.463+u*.058,zz,.164+.056*u,.049,u%2?oak:gold,pi/2+Math.cos(u)*.04);
    if(d===5){
      P(x,2.732,zz,.076,.076,1.16,j>0?rose:teal,pi/2,0,false,6);
      P(x-.511,2.732,zz,.083,.083,.17,gold,pi/2);P(x+.671,2.732,zz,0,.071,.19,cream,pi/2)
    }
    if(d===13){N(x,2.432,zz,.181,.136,.428,teal);N(x,2.516,zz-.11,.112,.083,.2,ink);N(x,2.543,zz+.22,.167,.105,.196,teal)}
   }
  }
  if(d===3||d===6||d===11||d===12||d===17){
   for(let j of both)for(let k=0;k<5;k++){
    const zz=F+1.4+k*2.24;
    if(d===17||d===12)beam(j*L*.476,H-.842,zz,L*1.019,.168,.241,walnut,-j*.315);
    else surface(j*L*.52,H-.65,zz,34,23,(u,v)=>[L*.93*(u-.5),-.573*Math.sin(pi*u)+.081*Math.sin(18*v)+.11*Math.sin(k*3+u*5),(.5-v)*2.16],k%2||d===11?linen:tint,d===3?palette.rug:null)
   }
  }
  if(d===7){
   N(0,2.774,z,.918,.918,.147,'#fff1bb',0,true);
   N(.32,2.937,z+.115,.758,.754,.166,tint);
   for(let i=0;i<19;i++){const x=Math.sin(2.43*i)*(L-.72),y=H-1.21+.67*Math.cos(3*i),zz=.74+i*.218;
    cable(x,y,zz);B(x,y,zz,.109,.109,.043,wax,null,0,0,pi/4,true)}
  }
  if(d===8){clock(0,2.116,z,2.4);P(0,1.15,z+.42,.019,.02,1.86,gold);N(0,.486,z+.424,.211,.242,.104,gold)}
  if(d===10)for(let k=0;k<19;k++){
   let x=(k-9)*.46,top=.96+.493*Math.sin(k*13)+.821;
   beam(x,top*.5,F+.339,.405,top,.214,k%2?teal:walnut);
   for(let i=1;i<4;i++)for(let j of both)B(x+j*.091,top*(.12+i*.21),F+.46,.07,.117,.016,(i+k)%3?wax:sky,null,0,0,0,true)
  }
  if(d===14||d===15||d===16||d===19)for(let k=0;k<5;k++){
   const zz=F+1.018+2.012*k,at=H-.904-.104*(k%3);
   cable(0,at,zz);
   if(d===14){for(let i of both){beam(.65*i,at,zz,.067,1,.099,gold);beam(0,at+i*.49,zz,1.31,.059,.095,gold)}}
   if(d===15){for(let i of both)B(.29*i,at,zz,.61,.081,.583,paper,null,0,0,i*.4)}
   if(d===16){P(0,at,zz,.217,.089,.232,gold);glow(0,at-.14,zz,.06)}
   if(d===19){R(0,at,zz,.202,.041,gold);P(0,at-.325,zz,.037,.037,.413,gold);B(.063,at-.481,zz,.164,.088,.052,gold)}
  }
 });

 model('brass inscription',()=>{
  const [x,,z]=g.points[3];
  group(()=>{
   B(x,.918,z+.218,.171,.097,.024,gold);
   N(x,.922,z+.233,craftPlan.escutcheon,.024,.013,ink);
   B(x,.894,z+.234,.019,.034,.009,ink);
   for(let j of both)N(x+j*.073,.92,z+.231,.006,.006,.004,walnut)
  },mat=>{if(raised)mat[13]+=height(z)})
 });
 model('left case',()=>{
   const [x,,z]=g.points[1];
   show(()=>Object.values(p.pack).includes('left '+d),()=>{
    B(x-.309,.903,z+.217,.268,.103,.172,teal);B(x-.309,.964,z+.217,.273,.022,.176,gold);
    N(x-.309,.929,z+.129,.018,.018,.018,gold)
   })
 });
 model('consequences',()=>{
  if(d===10){
   const z=F+.59;
   beam(0,.931,z,2.86,.084,.244,walnut);
   group(()=>{
    beam(0,1.119,z,.759,.277,.169,rose);
    for(let i=-2;i<=2;i++)B(i*.139,1.15,z+.098,.093,.121,.014,wax,null,0,0,0,true);
    for(let i of both)N(.219*i,.989,z+.078,.07,.071,.035,ink)
   },(a,b,v)=>{a[12]+=p.done[d]===1?-.985:v.still?0:Math.sin(v.time*.84)*.921});
   show(()=>p.done[d]===1,()=>B(0,1.73,z-.13,2.47,1.18,.064,tint,palette.rug))
  }
  if(d===13)for(let j of both)for(let k=0;k<8;k++){
   const x=j*(1.39+.089*k+.217*(k%2)),z=4.37-.834*k;
   show(()=>p.done[d]===undefined||p.done[d]===(j>0?1:0),()=>N(x,.045,z,.092,.014,.169,j<0?gold:linen))
  }
  if(d===6)for(let j of both)show(()=>p.done[6]===(j>0?1:0),()=>{
    const [x,,z]=g.points[0];B(x,1.134,z+.137,.68,.019,.184,j>0?teal:rose,palette.rug)
  });
  if(d===15||d===16)show(()=>p.done[15]!==undefined,()=>{
   const [x,,z]=g.points[0];B(x+.42,.84,z+.139,.24,.016,.176,cream,null,0,.274);
   if(!p.done[15])P(x+.42,.859,z+.139,.033,.033,.021,rose)
  });
  if(d===5||d===17)for(let k=-2;k<=2;k++){
   const x=k*.32,z=F+.534;
   P(x,.204,z,.081,.134,.32,oak);
   show(()=>Bedside.side(p,5,2)||Bedside.side(p,17,2),()=>{P(x,.531,z,.008,.008,.39,teal);N(x,.743,z,.062,.067,.063,rose)})
  }
  show(()=>Bedside.side(p,d,2),()=>{let [x,,z]=g.points[2];R(x+.417,1.302,z,.083,.019,gold);glow(x+.417,1.308,z,.051)})
 });
 model('inhabitant',()=>{
  const [x,,z]=g.points[5];
  if(d===4||p.pip!=='wild'){
   beam(x,.852,z,.48,.049,.33);
   P(x,.43,z,.04,.038,.84,walnut);
   show(()=>d===4||p.pip==='with',()=>bedBird(m,x,.88,z))
  }
  if([5,8,16].includes(d)){
   const shift=d===5?rose:d===8?teal:linen;
   show(()=>residentHere(d,p),()=>{
    for(let j of both){
     N(x+.152*j,.102,z+.082,.122,.09,.23,walnut);
     P(x+.15*j,.254,z,.081,.11,.32,ink);
     P(x+.335*j,.808,z,.108,.135,.453,shift,.389*j);
     for(let k=0;k<4;k++)N(x+j*(.37+k*.031),.487+Math.abs(k-1.6)*.01,z+.07,.022,.056,.032,'#bb825e@cloth',j*.12);
     N(x+j*.343,.567,z+.103,.041,.061,.045,'#d9996b@cloth',-j*.26);
     N(x+.421*j,.586,z+.043,.097,.113,.11,'#c68968@cloth')
    }
    P(x,.696,z,.344,.261,.811,shift);
    for(let i=0;i<4;i++)N(x,.566+i*.142,z+.324-.014*i,.032,.033,.036,gold);
    N(x,1.352,z,.293,.322,.279,'#d39772@cloth');
    N(x,1.51,z-.042,.334,.237,.298,d===16?linen:walnut);
    for(let j of both){R(x+.104*j,1.373,z+.282,.087,.011,gold);N(x+.104*j,1.379,z+.263,.025,.031,.024,ink)}
    N(x,1.312,z+.277,.051,.041,.042,'#b96e54@wood');
    N(x,1.203,z+.243,.059,.012,.02,rose);
    for(let j of both){
     N(x+j*.174,1.298,z+.207,.063,.026,.021,'#bb6856@cloth');
     N(x+j*.302,1.335,z,.046,.083,.067,'#b77854@cloth');
     for(let k=0;k<4;k++)N(x+j*(.051+.068*k),1.546+.041*Math.sin(k*2),z+.195,.074,.082,.081,d===16?linen:walnut)
    }
    if(d===8)P(x,1.784,z,.328,.216,.224,teal);
    if(d===16)B(x,1.732,z,.432,.189,.324,linen);
    if(d===5)R(x,1.644,z,.237,.044,rose,pi/2);
    R(x,1.064,z,.242,.052,tint,pi/2)
   });
   show(()=>!residentHere(d,p),()=>{beam(x,.45,z,.071,.9,.053);B(x,1,z,.383,.276,.042,paper);R(x,1.07,z+.03,.037,.013,rose)})
  }
 });
 model('architecture • '+t.shape,()=>{
  for(let j of both){
   let x=j*(L-.624);
   switch(d){
    case 2:case 9:case 10:case 18:
     for(let k=0;k<5;k++){
      const z=F+1+k*1.81;
      B(x,H*.51,z,.087,H*.678,1.594,'#dfedff',palette.sky,0,0,0,true);
      for(let m of both)beam(x,H*.52,z+.79*m,.205,H*.81,.107,oak);
      for(let y of [.85,1.98,H-.61])beam(x,y,z,.164,.112,1.68,walnut)
     }break
    case 3:case 6:case 7:case 11:case 12:
     for(let k=0;k<5;k++){
      let z=F+1.14+2.05*k;
      surface(x-j*.118,H*.56,z,36,23,(u,v)=>[.113*Math.sin(u*32+v*2)-j*.17*Math.sin(pi*v),H*(v-.5)*.76,(u-.5)*1.93*j],k%2?linen:tint,palette.rug);
      if(d===6||d===3)N(x-j*.14,.501,z,.436,.294,.889,linen)
     }break
    case 4:case 17:
     for(let k=0;k<10;k++){
      let z=F+.8+k*1.07;
      beam(j*L*.5,H-.66,z,L*1.06,.159,.173,oak,j*-.255);
      beam(x,H*.49,z,.129,H*.91,.139,walnut)
     }break
    case 8:case 14:case 15:case 16:case 19:case 13:case 5:
     for(let k=0;k<4;k++){
      let z=F+1.432+k*2.327;
      for(let iy=0;iy<4;iy++){
       let y=.18+iy*.74;beam(x,y,z,.72,.075,2.16,walnut);
       for(let a=-3;a<=3;a++){
        let c=[teal,tint,rose,oak,linen][(k+iy+a+g.pattern+5)%5],v=.432+.124*Math.sin(a*8+2.3*iy);
        if((d===5||d===13)&&a===0)spool(x,y+.05,z+a*.279,1.04,c);
        else B(x,y+.048+v/2,z+a*.26,.381,v,.217,c)
       }
      }
      if(d===8)clock(x,3.24,z,.674)
     }
   }
  }
 });
 display.decor.instances=m.drawCount()
}

