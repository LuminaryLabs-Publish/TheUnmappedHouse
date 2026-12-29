// Architectural plan in house metres. Both homes evaluate these exact same joints.
function buildHome(room,mesh,palette,group,surface,lights,display){
 let ax=0,az=0;
 const anchored=fn=>(x,y,z,...v)=>fn(x+ax,y,z+az,...v);
 const B=anchored(mesh.box),N=anchored(mesh.ball),P=anchored(mesh.pole),R=anchored(mesh.ring),mini=room.id===1,pi=Math.PI,both=[-1,1];
 const H=homePlan.height,[L,F,U,Z]=homePlan.envelope;
 const wood='#88472f@wood',dark='#542d27@wood',gold='#dfac59@brass',pale='#f4dfbd@paper',tea='#463236@wood',green='#305357@paint',red='#9d3935@cloth',blue='#38536b@cloth',linen='#ead2a7@cloth',milk='#ecdbb2@porcelain';
 const W=(x,y,z,w,h,d,c=wood)=>B(x,y,z,w,h,d,c,palette.wood);
 const A=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>B(x,y,z,w,h,d,c,null,rx,ry,rz);
 const glow=(x,y,z,r,k=1)=>{N(x,y,z,r,r*k,r,'#ffe2a0',0,true)};
 const hoop=(x,y,z,r,b,c=gold)=>R(x,y,z,r,b,c,pi/2);
 const parts=display.models=[];
 function model(name,fn){
   const a=mesh.drawCount();ax=az=0;fn();ax=az=0;parts.push([name,a,mesh.drawCount()-a])
 }
 const finish=(name,fn)=>model(name,fn);
 function shade(x,y,z,r){
   light(x+ax,y-.36*r,z+az,r>.3?67:r>.28?43:57);
   // Bound silk shade with a rolled rim and twelve stitched ribs.
   for(let i=0;i<12;i++){
     const a=i*pi/6;
     surface(x+ax,y,z+az,1,3,(u,v)=>{
       const t=a+.018*(u-.5),rad=r*(1.009-.42*v);
       return [rad*Math.sin(t),r*(v-.5)*.88,rad*Math.cos(t)]
     },'#f6c686@cloth',null,i>0)
   }
   P(x,y,z,r*.58,r,r*.88,'#ffbb6d',0,0,true,24);
   hoop(x,y-.44*r,z,r,.011);hoop(x,y+.44*r,z,r*.58,.008);glow(x,y-.41*r,z,.089)
 }
 function light(x,y,z,s=88){lights.push({point:[x,y,z],size:s,color:'#ffc779'})}
 function table(x,z,w,d,h=.8){
   W(x,h-.04,z,w,.08,d);
   W(x,h-.081,z,w+.008,.015,d+.008,dark);
   W(x,h-.021,z,w+.004,.006,d+.004,gold);
   for(const i of both)for(const j of both){
     A(x+i*(w*.5-.077),h-.17,z+j*(d*.5-.022),.124,.137,.025,wood);
     N(x+i*(w*.5-.077),h-.151,z+j*(d*.5-.006),.017,.017,.008,gold)
   }
   W(x,h-.14,z,w-.06,.13,d-.06,dark);
   for(const i of both)for(const j of both){
    let X=x+i*(w*.5-.08),D=z+j*(d*.5-.08);
    P(X,(h-.18)*.5,D,.044,.034,h-.18,wood);P(X,.066,D,.052,.052,.075,gold);
   }
 }
 function lamp(x,y,z){
   P(x,y+.02,z,.124,.137,.04,gold);N(x,y+.175,z,.111,.158,.111,green);
   P(x,y+.32,z,.025,.033,.232,gold);shade(x,y+.485,z,.267);N(x,y+.62,z,.024,.034,.024,gold)
 }
 function books(x,y,z,count=4){
   for(let i=0;i<count;i++){
    const ix=x+.018*Math.sin(i*2);
    W(ix,y+.036+i*.073,z,.378,.063,.273,pale);
    for(let k of both)A(ix,y+.036+i*.073+.033*k,z,.394,.009,.283,[green,red,dark,blue][i%4]);
    A(ix,y+.036+i*.073,z+.139,.396,.073,.014,[green,red,dark,blue][i%4]);
    A(ix+.112,y+.036+i*.073,z+.148,.009,.067,.005,gold)
   }
 }
 function cup(x,y,z){
  P(x,y+.01,z,.146,.119,.018,milk);hoop(x,y+.022,z,.127,.004);
  P(x,y+.097,z,.091,.072,.147,milk);P(x,y+.173,z,.083,.083,.004,tea);
  R(x+.088,y+.1,z,.048,.012,milk);hoop(x,y+.17,z,.092,.005)
 }
 function plant(x,y,z,s=1){
   P(x,y+.16*s,z,.17*s,.126*s,.32*s,'#bf6a45@porcelain');
   hoop(x,y+.311*s,z,.17*s,.012*s);P(x,y+.31*s,z,.164*s,.16*s,.01*s,tea);
   for(let j=0;j<9;j++){
    let a=j*2.41,r=.095*s,h=.18*s+.06*s*(j%3);
    N(x+r*Math.sin(a),y+.334*s+h*.64,z+r*Math.cos(a),.081*s,h,.068*s,j%2?'#567757@paint':'#819950@paint',-.49*Math.sin(a))
   }
 }
 function portrait(x,y,z,w,h,k=0){
   W(x,y,z,w,h,.062,dark);A(x,y,z+.036,w-.032,h-.032,.014,gold);
   B(x,y,z+.047,w-.058,h-.058,.01,pale,keepsake(room,interiors.sections[k]));
 }
 function hanging(x,z){
   P(x,H-.207,z,.013,.017,.416,gold);
   shade(x,H-.525,z,.307);N(x,H-.713,z,.102,.073,.102,'#ffe1ac',0,true);
 }
 function wall(x,z,length,axis=0,c='#ccab88'){
   if(length<.001)return;
   const row=(y,h,t,col,tex)=>B(x,y,z,axis?t:length,h,axis?length:t,col,tex);
   row(H/2,H,.088,c,palette.wallpaper);
   row(.394,.788,.118,green,palette.wood);
   for(const [y,h,t,col] of [[.071,.142,.159,dark],[.748,.073,.149,wood],[.801,.021,.159,gold],[H-.075,.153,.181,dark],[H-.158,.04,.149,wood]])row(y,h,t,col,palette.wood);
   const count=Math.ceil(length/.62);
   for(let i=1;i<count;i++){
     const k=length*(i/count-.5);W(x+(axis?0:k),.431,z+(axis?k:0),axis?.145:.026,.583,axis?.026:.145,dark)
   }
 }
 function sash(x,z,w,sign=1){
   const y=1.776,h=1.807;
   W(x,1.78,z+sign*.089,.105,.112,.075,wood);
   A(x,1.781,z+sign*.132,.112,.093,.018,gold);
   P(x+.021,1.812,z+sign*.159,.016,.019,.137,gold,pi/2);
   P(x,2.838,z+.172*sign,.022,.022,w+.376,gold,pi/2);
   for(let i of both){
     N(x+i*(w/2+.188),2.838,z+.172*sign,.044,.053,.054,gold);
     W(x+i*w*.492,2.819,z+.092*sign,.035,.084,.19,dark)
   }
   W(x,.44,z,w,.88,.12,dark);W(x,2.91,z,w,.46,.119,wood);
   B(x,y,z,w,h,.065,'#e3f6ff',palette.sky,0,0,0,true);
   for(let j of [-1,0,1])W(x+j*(w-.045)*.5,y,z+.05*sign,.057,h+.128,.078,dark);
   for(let i=0;i<4;i++)W(x,y+h*(i/3-.5),z+.053*sign,w,.047,.082,dark);
   W(x,.827,z+.062*sign,w+.14,.087,.259,wood);
   W(x,2.796,z+.088*sign,w+.25,.113,.193,dark);
   for(let d of both){
    for(let k=0;k<5;k++){
     const a=x+d*(w*.5-.114+.061*k);
     A(a,2.786,z+sign*.172,.023,.108,.029,gold);
     P(a,1.766,z+sign*(.133+.032*Math.sin(2*k)),.066,.071,1.963,k%2?'#964333@cloth':'#73303a@cloth',0,0,false,9)
    }
    W(x+d*w*.5,1.38,z+sign*.227,.331,.061,.049,gold)
   }
 }
 model('interior casework',()=>{
  B((L+U)/2,-.06,(F+Z)/2,U-L,.12,Z-F,'#99604b@floorboard',palette.wood);
  A((L+U)/2,H+.066,(F+Z)/2,U-L+.14,.132,Z-F+.14,'#d9baa7@paper');
  for(let i of both){
    A(6.18,H+1.07,6.35+2.805*i,14.95,.172,6.06,'#473541@wood',i*.343);
    W(6.18,H+.029,6.35+5.659*i,15.02,.19,.185,dark)
  }
  W(6.18,H+2.104,6.35,14.98,.13,.205,wood);
  const horizontal=(a,b,z)=>wall((a+b)/2,z,b-a);
  function vertical(a,b,x){wall(x,(b+a)*.5,b-a,1)}
  vertical(F,Z,U);
  if(mini){vertical(F,hallPlan.arrival-.815,L);vertical(hallPlan.arrival+.815,Z,L);A(L,2.776,hallPlan.arrival,.117,.65,1.64,wood)}
  else vertical(F,Z,L);
  for(const [x,a,b] of homePlan.partitions)vertical(a,b,x);
  for(let z of [5.55,7.45]){
   let prev=L;
   for(const [_,x,w] of homePlan.doors.filter(k=>k[0]===z)){
    horizontal(prev,x-w/2,z);prev=x+w/2;A(x,2.738,z,w,.728,.109,'#c99b82');
    for(const d of both)W(x+d*w/2,1.201,z,.087,2.402,.176,dark);
    W(x,2.37,z,w+.19,.124,.181,wood);W(x,.016,z,w,.032,.154,gold);
   }
   horizontal(prev,U,z)
  }
  horizontal(L,-.57,F);W(0,1.84,F,1.14,2.52,.09,dark);
  if(mini)W(0,.292,F,1.14,.585,.104,dark);
  horizontal(.57,.988,F);sash(2.017,F,2.058);horizontal(3.046,6.025,F);sash(6.553,F,1.056);
  horizontal(7.081,10.404,F);sash(11.443,F,2.078);horizontal(12.482,U,F);
  horizontal(L,-.11,Z);sash(.916,Z,2.052,-1);horizontal(1.942,9.48,Z);sash(11.029,Z,3.098,-1);horizontal(12.578,U,Z);
  for(const [wall,x,width] of homePlan.doors){
    for(const i of both){
      W(x+width*.5*i,1.134,wall,.114,2.297,.188,dark);
      W(x+width*.5*i,.166,wall,.146,.331,.216,wood)
    }
    for(let y of [.242,1.14,2.087])P(x-width*.5+.061,y,wall,.013,.015,.084,gold)
  }
  for(let k=0;k<3;k++)hanging(.74+k*5.35,6.49);
  for(let x of [6.52,10.94,1.18,10.62])hanging(x,x===6.52||x===10.94?3.06:10.118);
  B(6.18,.011,6.5,13.2,.016,.904,'#bc7753@cloth',palette.rug);
  B(10.77,.01,10.3,3.77,.018,2.675,'#d39464@cloth',palette.rug)
 });
 model('dresser and joinery',()=>{
    crossingArt(room,mesh,palette,group,surface,lights);
    if(!mini)for(let j of both){
      W(.504*j,.427,2.051,.054,.803,.049,dark);
      group(()=>{glow(.504*j,.33,2.091,craftPlan.wick);hoop(.504*j,.306,2.091,.041,.006,gold)},(m,b,v)=>{
       if(!v.still)m[13]+=.004*Math.sin(2.35*v.time+j*.4)
      })
    }
    fitRoom(room,mesh,palette,group,surface,lights,display);
 });
 model('rain bed',()=>{
   const x=2.51;
   plant(1.618,.888,.926,.484);
   for(let i=0;i<5;i++){
    W(x-.6+.3*i,1.354,1.062,.024,.499,.024,wood);
   }
   W(x,1.654,1.012,1.739,.083,.159,dark);
   for(let i of both)for(let j=0;j<3;j++)W(x+i*(.732-.026*j),.636,3.184,.018,.429,.027,gold);
   W(x,.404,2.05,1.706,.284,2.204,dark);
   W(x,.924,1.01,1.74,1.43,.101);
   W(x,.595,3.123,1.759,.691,.105,wood);
   W(x,.956,3.123,1.755,.061,.143,dark);
   W(x,.98,3.123,1.731,.031,.122,wood);
   for(let k=-1;k<=1;k++){
    W(x+.494*k,.63,3.188,.456,.405,.035,dark);
    W(x+.494*k,.63,3.215,.415,.362,.031,wood);
    A(x+.494*k,.63,3.237,.061,.061,.008,gold,0,0,.785)
   }
   for(let j of both)for(let a of both){
     W(x+j*.59,.255,2.04+a*.723,.129,.125,.134,dark);
     P(x+j*.59,.103,2.04+a*.723,.047,.064,.204,gold)
   }
   for(let i of both)for(let j of both){
    let h=j===1?1.136:1.83,X=x+i*.827,D=2.062+j*1.081;
    P(X,h*.5,D,.058,.061,h,dark);N(X,h,D,.09,.103,.09,gold);
    hoop(X,h-.135,D,.064,.013)
   }
   A(x,.632,2.043,1.591,.257,2.05,linen);
   const key=room.mystery.key;
   const pillow=(j,t)=>group(()=>{
     N(x+.395*j,.878,1.386,.403,.176,.374,linen,j*.045);
     N(x+.395*j,.964,1.41,.142,.091,.141,'#cbc097@cloth');
    },(m,b,v)=>{if(mini&&v.phase>=1){m[13]+=(t!==key?.129:-.041)*v.echo;m[5]*=1+(t!==key?.175:-.31)*v.echo}});
   pillow(-1,0);pillow(1,1);
   group(()=>{
    surface(x,.842,2.219,32,28,(u,v)=>[(u-.5)*1.77,.026*Math.sin(48*u+6*v)+.018*Math.sin(13*v+8*u)-.308*Math.pow(Math.abs(u*2-1),14)-.182*Math.pow(1-v,10),(.5-v)*1.652],red,palette.rug);
    for(let i of both)A(x+i*.825,.615,2.23,.069,.315,1.59,red);
    surface(x,.864,1.744,38,9,(u,v)=>[(u-.5)*1.77,.029*Math.sin(48*u+6*(.8+.12*v))+.041*Math.sin(pi*v)-.298*Math.pow(Math.abs(u*2-1),14),(.5-v)*.221],linen);
    for(let i=0;i<21;i++)A(x+.072*(i-10),.875+.023*Math.sin(48*(i*.041+.094)+4.35),1.847,.049,.014,.021,gold)

   },(m,b,v)=>{if(mini)m[13]+=.117*v.lift});
   table(1.225,1.223,.647,.637,.818);
   group(()=>lamp(1.23,.818,1.17),(m,b,v)=>{
    if(mini&&v.alt&&v.phase>0)m[12]+=.153*v.lift
   });
   if(mini)group(()=>{
    const a=key===0?2.114:2.906;
    R(a,.969,1.717,.05,.011,gold,pi/2);
    P(a+.138,.969,1.717,.015,.014,.193,gold,pi/2);
    for(let g of [.202,.229])A(a+g,.967,1.711,.017,.024,.053,gold)
   },(m,b,v)=>{
    if(v.phase<2||v.open)m[13]=-48;
    else m[13]+=-.106+.077*v.release
   });
   B(.748,.014,3.39,2.56,.023,1.221,'#c99673@cloth',palette.rug);
   portrait(3.293,1.968,.87,.385,.678)
 });
 model('bath and study',()=>{ax=1.8;
   A(4.75,.305,1.418,1.939,.573,.806,milk);A(4.75,.588,1.418,1.772,.023,.649,'#81bbc2@glass');
   ax=2.2;A(5.552,.404,2.55,.622,.807,.985,green);N(5.524,.883,2.55,.331,.126,.394,milk);
   W(6.35,1.38,2.396,.501,2.748,2.695,dark);
   for(let j=0;j<6;j++)W(6.61,.32+.43*j,2.396,.077,.056,2.687,wood);
   ax=3.35;table(8.19,1.592,2,.931);lamp(7.511,.8,1.534);books(8.704,.802,1.63);ax=3.6;plant(9.34,0,3.709,1.41)
 });
 model('kitchen and entry',()=>{az=2.8;
   W(-.614,.45,7.36,.636,.908,2.994,green);W(.831,.45,8.771,3.185,.908,.601,green);
   W(-.614,.934,7.36,.704,.067,3.069);W(.789,.934,8.791,3.411,.068,.684);
   if(!mini){
    P(-.475,1.085,7.421,.101,.087,.228,'#76adb4@glass');
    P(-.475,1.205,7.421,.091,.091,.029,gold)
   }
   table(1.08,7.38,1.464,.881);cup(.746,.8,7.41);
   if(!mini){
     cup(1.406,.8,7.39);P(1.447,1.009,7.39,.009,.008,.236,gold,-.263);
     N(1.479,1.126,7.39,.014,.023,.012,gold)
   }else{
     hoop(1.406,.807,7.39,.116,.005,'#643225@wood');
     hoop(1.406,.809,7.39,.108,.003,'#d38e64@glass');
     for(let i=0;i<3;i++)N(1.531+.047*i,.808,7.437+.042*i,.015-.003*i,.005,.021,'#cf9965@glass')
   }
   ax=1.1;table(2.92,7.19,.486,1.534,.467);
   ax=1.65;W(3.671,1.197,9.065,1.148,2.398,.105,dark);
   for(let h of [.58,1.759])W(3.67,h,8.993,.894,.96,.045);
   N(4.104,1.031,8.93,.049,.053,.043,gold)
 });
 model('fireside',()=>{ax=3.6;az=2.8;
   W(9,.297,7.58,1,.438,2.388,dark);
   A(9.342,.782,7.58,.307,1.014,2.324,blue);
   for(let i of [-1,0,1]){
    N(9.161,.964,7.58+i*.682,.133,.51,.453,blue,-.114);
    for(let j of both)N(9.033,1.127,7.58+i*.687+.162*j,.02,.04,.04,gold)
   }
   for(let k of [-1,0,1])N(8.859,.544,7.58+.691*k,.486,.146,.437,blue);
   for(let k of both)N(8.952,.633,7.58+1.136*k,.531,.314,.16,red);
   table(6.99,7.62,.978,1.338,.57);books(6.93,.571,7.327,3);ax=2.2;plant(5.34,0,8.75,1.46)
 });
 const iron='#47393b@iron',chalk='#ede2c5@chalk';
 function paper(x,y,z,n=4){
  for(let i=0;i<n;i++)A(x+i*.007,y+.004*i,z,.32,.004,.228,pale,0,.033*i);
  for(let i=0;i<6;i++)A(x+.011,y+n*.004,z-.077+i*.028,.204-.025*(i%3),.002,.004,iron);
  A(x+.168,y+n*.004+.007,z,.012,.014,.216,'#a9402d@paint',0,-.36)
 }
 function tap(x,y,z){
  P(x,y+.139,z,.022,.032,.278,gold);
  P(x,y+.268,z+.076,.025,.025,.164,gold,0,pi*.5);
  P(x,y+.241,z+.151,.028,.024,.068,gold);
  for(let i of both){P(x+.123*i,y+.042,z,.023,.035,.084,gold);N(x+.123*i,y+.09,z,.047,.022,.025,milk)}
 }
 function chair(x,z){
  W(x,.464,z,.504,.057,.463);
  for(let i of both)for(let j of both)P(x+i*.19,j===1?.46:.231,z+j*.169,.021,.027,j===1?.922:.462,dark);
  for(let i=0;i<3;i++)W(x,.718+i*.093,z+.17,.448,.055,.027);
  A(x,.518,z,.465,.068,.433,green)
 }
 model('bedroom writing table',()=>{ax=1.4;az=1.3;
  table(2.828,3.933,.64,.416,.745);
  paper(2.908,.748,3.904);plant(2.656,.749,3.937,.616);chair(2.814,3.579);
  W(2.828,.585,3.711,.537,.129,.042,dark);N(2.828,.586,3.678,.027,.025,.024,gold);
  P(2.741,1.131,3.939,.006,.008,.201,green);
  for(let i=0;i<7;i++){const a=pi*i*2/7;N(2.741+.042*Math.cos(a),1.228+.042*Math.sin(a),3.94,.03,.031,.014,'#f5b090@cloth')}
  N(2.741,1.221,3.912,.036,.036,.026,gold)
 });
 model('study shelves and pens',()=>{ax=2.2;
  for(let j=0;j<5;j++)for(let i=0;i<19;i++){
   let h=.207+.112*(.51+.49*Math.sin(i*7.52+j*4)),z=1.218+i*.13,y=.35+.43*j;
   W(6.652,y+h*.5,z,.191,h,.111,[red,blue,dark,green,linen][(i*3+j)%5]);
   for(let b of [.041,h-.054])A(6.75,y+b,z,.008,.009,.095,gold)
  }
  for(let i of [1.049,2.624,3.735])W(6.667,1.35,i,.192,2.675,.055);
  ax=3.35;paper(8.088,.805,1.664);chair(8.139,2.18);
  P(8.428,.89,1.471,.087,.072,.18,blue);
  for(let i of [-1,0,1])P(8.428+i*.047,1.013,1.47,.01,.011,.246,gold,-.267*i);
  portrait(9.217,1.819,.843,.604,.797,2)
 });
 model('bath fixtures',()=>{ax=1.8;
  tap(5.274,.594,1.216);ax=2.2;tap(5.6,.972,2.28);
  W(5.904,1.674,2.529,.077,.937,.707,wood);
  A(5.856,1.671,2.529,.027,.859,.619,'#90bac4@glass');
  for(let i of both)W(5.821,1.67+.428*i,2.531,.057,.035,.666,gold);
  ax=1.4;P(3.757,1.603,2.738,.026,.026,.974,gold,0,pi*.5);
  for(let i of both){
    W(3.673,1.603,2.738+.461*i,.171,.052,.067,gold);
    for(let j=0;j<7;j++)A(3.779+.021*Math.cos(2*j),1.216,2.738+.209*i+.048*(j-3),.063,.799,.059,i===1?blue:linen)
  }
  ax=1.8;for(let i of both)for(let j of both)N(4.75+i*.826,.081,1.418+j*.306,.077,.072,.082,gold)
 });
 model('stove sink and tea set',()=>{az=2.8;
  A(.594,.978,8.759,.781,.02,.469,iron);
  A(.594,.99,8.759,.679,.014,.376,'#86acb1@glass');
  P(.54,1.114,8.984,.025,.029,.258,gold);P(.54,1.226,8.891,.024,.024,.198,gold,0,pi/2);
  for(let i=0;i<4;i++){
   W(-.275,.465,6.294+i*.724,.065,.765,.652,dark);
   W(-.233,.465,6.294+i*.724,.049,.674,.581,green);
   N(-.189,.628,6.451+i*.724,.031,.041,.032,gold);
   W(-.208+i*.743,.466,8.452,.697,.767,.064,wood);
   W(-.208+i*.743,.466,8.413,.615,.676,.033,green);
   N(-.012+i*.743,.654,8.382,.029,.033,.035,gold);
  }
  A(-.593,.978,7.002,.617,.041,1.111,iron);
  for(let j of both){hoop(-.609,1.004,7.002+.247*j,.182,.016,gold);hoop(-.609,1.006,7.002+.247*j,.097,.016,iron)}
  N(-.616,1.143,7.251,.165,.178,.172,'#b7452b@paint');P(-.616,1.291,7.251,.086,.126,.032,gold);
  R(-.616,1.326,7.251,.146,.022,iron);P(-.447,1.197,7.251,.044,.073,.166,red,-.86);
  for(let j=0;j<4;j++)P(1.752,.993+j*.039,8.782,.201,.145,.043,milk);
  plant(2.139,.976,8.848,.872);
  for(let i of both){
    A(1.113+i*.045,.81,7.41,.022,.012,.211,gold);
    N(1.113+i*.045,.819,7.298,.036,.013,.056,gold)
  }
 });
 model('boots and coat pegs',()=>{ax=1.1;az=2.8;
   W(2.676,1.794,7.197,.069,.163,1.791,dark);
   for(let j of [-1,0,1]){
     const z=7.197+j*.621;
     P(2.784,1.796,z,.024,.039,.21,gold,pi/2);N(2.885,1.796,z,.046,.046,.046,gold);
     for(let i of both){
      N(3.063,.113,z+i*.105,.205,.089,.081,j===1?red:dark);
      P(2.959,.213,z+i*.105,.087,.082,.221,j===1?red:dark)
     }
   }
   for(let i=-3;i<=3;i++)A(2.849+.021*Math.sin(2*i),1.243,7.192+i*.063,.141,1.016,.081,blue,0,0,-.024*i);
   N(2.869,1.683,7.192,.131,.148,.275,green)
 });
 model('fireside lamps and cushions',()=>{ax=3.6;az=2.8;
   for(let j of both){
    table(8.996,7.535+1.384*j,.599,.537,.641);lamp(8.996,.641,7.535+1.384*j);
    N(8.929,.891,7.574+.729*j,.211,.31,.345,j===1?green:linen,.314);
   }
   cup(7.07,.574,7.951);portrait(8.541,1.739,5.747,.972,.743,3)
 });
 light(-.298,.44,2.28,31);
 for(const [x,z] of [[2.017,1.028],[6.553,1.03],[11.443,1.03],[.916,11.66],[11.029,11.66]])
   lights.push({point:[x,2.08,z],size:68,color:'#84c7ff'});
 if(mini){
  display.sites={probe:[2.46,.924,2.27],alt:[1.22,1.3,1.23],compare:[2.49,1.08,1.396],answers:[[2.12,1.142,1.419],[2.89,1.142,1.419]],final:[0,1.02,2.188]};
  model('keyhole',()=>group(()=>{
    for(let i=0;i<20;i++){
      const t=i*pi/10;
      A(.349*Math.sin(t),1.012+.349*Math.cos(t),2.112,.021,.021,.011,wood,0,0,-t)
    }
    for(const z of [2.035,2.075])R(0,1.012,z,.335,.038,gold);
    for(let i of both)A(i*.143,.838,2.076,.089,.297,.036,gold,0,0,i*.29)
  },(m,b,v)=>{if(!v.open)m[13]=-40}));
  model('lantern passage',()=>buildHall({B,W,A,N,P,R,shade,glow,palette,wood,gold,red,green,dark,H,room,pi,plant,portrait}))
 }
 display.decor.instances=mesh.drawCount();
}

function buildHall({B,W,A,N,P,R,shade,glow,palette,wood,gold,red,green,dark,pi,plant,portrait}){
 const {width,height:h,run,leg,throat,lamps,arrival:z,paint,paper}=hallPlan;
 const l=homePlan.envelope[0],x=l-leg,r=width/2,end=z+run,j=end-throat;
 function panel(a,b,c,d){
   const u=(a+c)*.5,v=(b+d)*.5,w=Math.hypot(a-c,b-d),angle=-Math.atan2(d-b,c-a);
   for(const [y,t,th,col,map] of [[h/2,h,.096,paper,palette.wallpaper],[.424,.848,.126,paint,palette.wood],[.072,.144,.18,dark],[.866,.081,.17,wood],[.931,.021,.194,gold],[h-.081,.162,.183,dark],[h-.17,.025,.197,wood]])
    B(u,y,v,w+.025,t,th,col,map,0,angle)
 }
 function deck(a,b,c,d){
   B((a+c)/2,-.043,(b+d)/2,c-a,.086,d-b,'#aa7047@floorboard',palette.wood);
   if(d!==end)A((a+c)/2,h+.04,(b+d)/2,c-a,.08,d-b,'#ccad8d')
 }
 deck(x-r-.05,z-r-.05,x+r+.05,j);deck(x+r+.05,z-r-.05,l,z+r+.05);
 deck(x-4.26,j,x+4.26,end);
 // The oak soffit slopes up to the drawer rail.
 const lift=2.76, slope=Math.atan2(lift,throat);
 A(x,h+lift/2+.055,j+throat/2,8.524,.106,Math.hypot(throat,lift),dark,-slope);
 for(const sign of [-1,1]){
   const side=sign*(4.26-r);
   A(x+sign*(r+4.26)*.5,h+lift*.5,(j+end)*.5,.11,lift+.07,Math.hypot(throat,side),wood,0,Math.atan2(side,throat))
 }
 for(let k=1;k<4;k++){
   const at=k/4;
   A(x,h+at*lift-.013,j+at*throat,(r+(4.26-r)*at)*2,.081,.111,wood,-slope)
 }
 panel(x-r,z-r,x-r,j);panel(x+r,z+r,x+r,j);
 panel(x-r,z-r,l,z-r);panel(x+r,z+r,l,z+r);
 for(const i of [-1,1])panel(x+i*r,j,x+i*4.26,end);
 for(let k=0;k<11;k++){
   let v=z+1.42+k*2.36;
   W(x,h-.132,v,width,.214,.142,dark);
   W(x,h-.239,v,width-.064,.019,.102,wood);
   for(let i of [-1,1])A(x+i*.721,h-.319,v,.117,.318,.116,wood,0,0,-i*.724);
   for(const i of [-1,1]){
     W(x+i*.789,1.302,v,.122,2.604,.124,wood);
     W(x+i*.789,2.36,v,.19,.117,.232,gold);
   }
 }
 for(const a of lamps){const v=end-a;
   const extra=Math.max(0,(v-j)/throat)*lift;P(x,h-.12+extra/2,v,.015,.017,.24+extra,gold);shade(x,2.306,v,.286)
 }
 shade(x+3.6,2.306,z,.28);P(x+3.6,h-.12,z,.015,.017,.24,gold);
 // Close boards across the grain. Leave the centre clear.
 for(let i=0;i<94;i++){
   const v=z-.76+.295*i;
   let span=v>j?width+6.7*(v-j)/throat:width;
   W(x,.005,v,span,.009,.291,i%4===1?'#955637@wood':'#844733@wood')
 }
 for(let i=0;i<17;i++)W(x+r+.153+i*.299,.005,z,.295,.009,1.79,'#925239@wood');
 for(const s of [-1,1]){
   W(l-.094,1.228,z+s*.821,.145,2.455,.082,dark);
   W(l-.125,.274,z+s*.821,.162,.547,.119,wood);
   W(l-.142,2.364,z+s*.821,.147,.136,.164,gold)
 }
 for(const q of [6.53,19.9]){
   A(x+.786,.481,q,.078,.598,1.189,green);
   for(let i=-6;i<=6;i++)A(x+.721,.48,q+.089*i,.082,.544,.053,'#bc8460@iron');
   for(let i of [-1,1]){
    P(x+.75,.43,q+.624*i,.019,.019,.824,gold);
    N(x+.75,.837,q+.624*i,.047,.028,.047,'#924439@paint')
   }
 }
 W(l-.079,2.498,z,.179,.126,1.837,dark);
 W(l-.083,.018,z,.173,.036,1.645,gold);
 for(let y of [.224,1.134,2.197]){
   P(l-.194,y,z+.798,.019,.019,.145,gold);
   A(l-.191,y,z+.846,.019,.096,.101,gold)
 }
 W(l+1.014,1.187,z+.783,1.547,2.371,.069,dark);
 for(let y of [.638,1.794]){
  W(l+1.014,y,z+.747,1.22,.896,.029,wood);
  W(l+1.014,y,z+.722,1.075,.742,.025,dark)
 }
 N(l+1.639,1.087,z+.679,.053,.053,.048,gold);
 for(let k=0;k<4;k++){
   const X=x+1.53+k*1.138;
   for(let s of [-1,1]){
     W(X,1.26,z+s*.832,.102,2.524,.095,wood);
     W(X,.474,z+s*.809,.148,.748,.106,green);
     W(X,.867,z+s*.809,.164,.046,.124,gold)
   }
   W(X,h-.113,z,.135,.151,width,dark)
 }
 portrait(x,1.68,z-r+.061,.814,1.024,1);W(x,1.061,z-r+.108,1.083,.047,.136,wood)
}
