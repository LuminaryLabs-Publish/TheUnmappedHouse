const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
// Integral of a smoothstep at each shoulder. Value, velocity and acceleration
// are continuous at rest and across the straight part of the curve.
const shoulder=.235;
function softProgress(u){
 if(u<=0)return 0;
 if(u>=1)return 1;
 const edge=Math.min(u,1-u);
 if(edge>=shoulder)return (u-shoulder*.5)/(1-shoulder);
 const v=edge/shoulder,k=shoulder*v*v*v*(1-.5*v)/(1-shoulder);
 return u>.5?1-k:k
}
function softSlope(u){
 return ease(Math.min(u,1-u)/shoulder)/(1-shoulder)
}
function threshold(x,z,eye=.92){
 const distance=Math.hypot(Math.max(0,Math.abs(x)-.18),z-2.1),t=softProgress(1-distance/.5);
 return {distance,t,scale:1-.89*t,y:1.82+(eye-1.82)*t}
}
function crossingArt(room,mesh,palette,group,surface,lights){
 const {box,pole,ball,ring}=mesh,side=room.shell.side;
 const oak='#6a392b@wood',edge='#b67a49@wood',gold='#efb869@brass',red='#cc3033@cloth',night='#271925@paint',ivory='#f2cd99@cloth';
 const B=(x,y,z,w,h,d,c,angle=0)=>box(x*side,y,z,w,h,d,c,c===oak?palette.wood:null,angle);
 if(room.kitchen){
  B(0,1.8,2.4,9,5,.18,'#ad744b@wood');
  B(0,2.04,2.56,3.42,2.48,.11,oak);
  box(0,2.05,2.65,3.2,2.26,.05,'#edf3ff',palette.sky,0,0,0,true);
  for(let x of [-1.62,-.55,.55,1.62])B(x,2.05,2.73,.058,2.32,.08,oak);
  B(0,2.02,2.73,3.25,.052,.09,oak);
  B(0,1.0,2.81,3.74,.13,.46,edge);
  for(let j of [-1,1]){
   for(let i=0;i<9;i++)pole(j*(1.65+i*.077),2.14,2.9,.074,.084,2.97,i%2?'#782d33@cloth':red);
   B(j*1.97,1.47,2.96,.78,.12,.14,gold);
   B(j*1.18,1.22,3.26,.81,1.43,.13,oak);
   B(j*1.18,1.25,3.35,.67,1.20,.09,'#355657@paint')
  }
  B(0,.87,4.14,3.82,.15,1.81,oak);
  B(0,.957,4.14,1.25,.024,1.77,red);
  for(let j of [-1,1]){
   let x=.89*j;
   pole(x,.98,4.22,.32,.29,.053,ivory);
   pole(x,1.157,4.22,.215,.166,.31,j>0?ivory:'#7cabac@paint');
   pole(x,1.315,4.22,.183,.182,.007,'#432011@wood');
   ring(x,1.317,4.22,.202,.013,gold,Math.PI/2);
   ring(x+j*.228,1.16,4.22,.108,.026,ivory);
   B(j*.24,.998,4.26,.477,.034,.7,ivory);
   for(let k of [-1,1])B(j*.24+.1*k,1.018,4.25,.012,.01,.21,oak);
   B(j*.24,1.019,4.155,.21,.01,.012,red)
  }
  ring(.55,1.003,4.44,.063,.009,'#d8e2eb@brass',Math.PI/2);
  pole(0,2.38,3.45,.132,.461,.37,gold);
  ball(0,2.16,3.45,.108,.143,.108,'#ffe5ac',null,true);
  pole(0,3.02,3.45,.019,.019,1.1,oak);
  return
 }
 const first=room.id<=1;
 const seam=atlas[room.depth%500],label=seam.exit;
 // Only resident objects belong on this side of the sill.
 if(room.depth>0&&!first){
  if(room.id===1){

   for(let j of [-1,1]){
    B(j*4.61,1.39,2.18,.158,2.78,8.18,oak);
    for(let k=0;k<4;k++)B(j*4.5,.28+.74*k,2.18,.079,.087,8.18,edge);
    B(j*4.49,2.82,2.18,.32,.082,8.18,gold)
   }
   // Turned, lidded lacquer keepsake tins. No trail between rooms.
   for(let [x,z,h] of [[-3.14,3.11,2.09],[3.85,2.47,1.78]]){
    let X=x*side;
    for(let y of [.093,h])pole(X,y,z,.743,.743,.173,oak,0,0,false,32);
    pole(X,h+.092,z,.29,.29,.025,edge);
    pole(X,h/2,z,.664,.664,h-.107,x>0?'#284750@paint':'#643b35@paint',0,0,false,36);
    for(let j of [.15,.26,.81,.86])ring(X,h*j,z,.668,.012,gold,Math.PI/2);
    for(let i=0;i<20;i++){
       let a=i*Math.PI/10;
       box(X+.666*Math.cos(a),h*.52,z+.666*Math.sin(a),.012,.091,.034,gold,null,0,-a,.23)
    }
    ball(X,h+.132,z,.134,.102,.134,gold)
   }
   for(let [x,z,col] of [[1.48,3.5,ivory],[-1.82,2.71,gold]]){
    let X=x*side;
    pole(X,.105,z,.595,.61,.126,col);
    ring(X,.178,z,.542,.037,edge,Math.PI/2);
    for(let j of [-1,1])for(let k of [-1,1])pole(X+j*.122,.172,z+k*.125,.063,.063,.009,night)
   }
   for(let j=0;j<3;j++){
    let x=(2.32+.46*j)*side,h=2.51+.38*j;
    pole(x,h/2,3.47,.028,.028,h,'#bdb7a8@brass');ball(x,h,3.47,.157,.157,.157,[red,gold,ivory][j])
   }
  }else if(room.id===2){
   for(let j=0;j<2;j++)ring(0,1.85,4.09-.16*j,2.09,.17,gold)
  }
 }
 group(()=>{
 if(!first){
 const water=/water|wet|soap|drip|rain|tide|pool|bath|dew|bubble|glass|moon|star|lens|sky|window|paint|tile|mirror/.test(label);
 const round=/ring|keyhole|eye|loop|hinge|clock|coil|bubble|dial|knob|lens|gear|pipe|rim|cup|mouth|core|shell|bell/.test(label);
 const cloth=/cuff|cloth|quilt|ribbon|thread|blanket|lace|seam|shirt|towel|fold|cot|curtain|pillow|felt/.test(label);
 const door=label==='front door',hue=water?'#56879e@glass':cloth?'#9d3b43@cloth':door?red:'#97613b@wood';
 B(0,.365,1.82,1.04,.73,.46,oak);
 B(0,.706,1.83,1.20,.065,.60,gold);
 B(0,.81,1.98,.74,.034,.39,ivory);

 B(0,.425,2.057,.892,.371,.04,'#78432b@wood');
 for(const j of [-1,1])B(0,.425+j*.161,2.083,.835,.013,.014,edge);
 if(round){
 for(let z of [1.77,1.89,2.01])ring(0,1.02,z,.345,.052,z===2.01?gold:hue);
 for(let i=0;i<20;i++){let a=i*Math.PI/10;ball(.35*Math.cos(a),1.02+.35*Math.sin(a),2.056,.018,.018,.018,gold)}
 if(label==='brass keyhole')for(let i of [-1,1])box(.176*i,.81,2.055,.11,.33,.07,gold,null,0,0,i*.28)
 }else if(cloth){
 for(let i=-10;i<=10;i++){
 let a=i*.062;B(a,1.05+.29*Math.cos(a*4)+.024*Math.sin(i*3),1.877,.076,.081,.44,i%4? hue:ivory);
 }
 }else{
 for(let i of [-1,1]){
 B(i*.42,1.04,1.88,.088,.77,.23,hue);
 B(i*.368,1.04,2.01,.013,.76,.026,gold);
 if(door)box(i*.36,1.075,1.77,.43,.68,.053,red,null,0,i*.99,0);
 }
 B(0,1.44,1.88,.986,.10,.24,hue);
 for(let i=-3;i<=3;i++)B(.11*i,1.44,2.009,.013,.074,.03,gold);
 if(water)for(let i=0;i<10;i++)ball(.33*Math.sin(i*7),.875+.05*i,1.84,.02,.045,.02,'#9dd3fd@water')
 }
 // A round aperture needs a recessed round backing, not a projecting card.
 if(round)ball(0,1.02,1.782,.324,.324,.012,night);
 else B(0,1.05,1.59,.794,.65,.02,night);
 return
 }

 // Round each edge by projecting a gridded face onto a filleted solid.
 function panel(x,y,z,w,h,d,r,c,angle=0){
  const half=[w/2,h/2,d/2],core=half.map(v=>v-r),co=Math.cos(angle),si=Math.sin(angle);
  function coord(u,k){
   return u<.375?-half[k]+r*u/.375:u>.625?half[k]-r*(1-u)/.375:core[k]*(u-.5)/.125
  }
  for(let k=0;k<3;k++)for(let sign of [-1,1]){
   const i=(k+1)%3,j=(k+2)%3;
   surface(x*side,y,z,8,8,(u,v)=>{
    const p=[];p[k]=half[k]*sign;p[i]=coord(u,i)*sign;p[j]=coord(v,j);
    const q=p.map((v,l)=>Math.max(-core[l],Math.min(core[l],v))),n=p.map((v,l)=>v-q[l]);
    const len=Math.hypot(...n),[a,b,c]=q.map((v,l)=>v+r*n[l]/len);
    return [a*co-c*si,b,a*si+c*co]
   },c,c===oak?palette.wood:null,k>0||sign>0)
  }
 }
 const maple='#a5613b@wood',honey='#d99755@wood',pine='#78402c@wood';
 panel(0,1.102,.82,1.42,1.076,.12,.04,oak);
 panel(0,.022,1.453,1.42,.044,1.294,.017,pine);
 panel(0,1.64,1.461,1.57,.135,1.397,.053,maple);
 panel(0,1.552,1.455,1.48,.055,1.338,.022,honey);
 panel(0,.811,1.457,1.44,.104,1.287,.036,maple);
 for(const j of [-1,1]){
  panel(j*.64,.80,1.455,.158,1.6,1.29,.045,pine);
group(()=>{
  panel(j*.318,1.194,2.056,.618,.687,.102,.034,maple);
  panel(j*.318,1.197,2.107,.515,.574,.045,.02,honey);
  panel(j*.318,1.197,2.129,.476,.534,.039,.018,pine);
  ball(j*.112,1.13,2.162,.048,.063,.019,oak);
  ball(j*.112,1.13,2.193,.036,.036,.04,gold);
  ring(j*.112,1.13,2.174,.041,.0047,honey);
  for(let k of [-1,1]){
    B(j*.318,1.197+.218*k,2.15,.375,.008,.005,honey);
    B(j*.318+.19*k,1.197,2.15,.008,.439,.005,honey);
    for(let l of [-1,1])B(j*.318+.19*k,1.197+.219*l,2.155,.026,.026,.005,gold,Math.PI/4)
  }
},(m,b,v)=>{if(room.id===1&&v.open)m[13]=-50});
  for(let y of [.121,.476])pole(j*.59,y,2.082,.021,.021,.123,gold);
 }
 // A slim maple nosing finishes the base of the cabinet. No fabric bridge.
 panel(0,.023,2.087,1.131,.046,.061,.009,maple);
 B(0,.024,2.119,1.078,.008,.003,honey);
 const goldwork='#dca253@brass',velour='#425e63@cloth',ink='#2c3546@cloth';
 const point=(x,y,z,size,color='#ffb763')=>lights.push({point:[x,y,z],size,color});
 for(const j of [-1,1]){
   for(let y of [.121,.476]){
     B(j*.552,y,2.106,.055,.079,.011,gold);
     for(let k of [-1,1])ball(j*.545*side,y+.024*k,2.115,.008,.008,.004,goldwork);
     for(let k of [-1,0,1])pole(j*.588*side,y+k*.031,2.1,.018,.018,.027,goldwork);
   }
   B(j*.496,.635,2.045,.122,.226,.106,oak);
   B(j*.502,.296,2.023,.12,.513,.11,pine);
   B(j*.439,.301,2.084,.012,.535,.014,goldwork);
   B(j*.515,.539,2.047,.172,.026,.119,honey);
   B(j*.51,.062,2.048,.163,.042,.111,honey);
 }
 panel(0,.666,2.026,1.12,.19,.139,.023,pine);
 panel(0,.568,2.036,1.092,.036,.118,.013,honey);
 // Short carved scallops frame a genuinely open aperture.
 for(const j of [-1,1])for(let k=0;k<8;k++){
   const a=(k+.5)*Math.PI/16;
   B(j*(.328+.115*Math.sin(a)),.441+.116*Math.cos(a),2.086,.025,.025,.03,honey,-j*a);
 }
 // The brass escutcheon, orrery and well-worn books link the cabinet to the house.
 for(let x of [-.42,.42])for(let k=0;k<4;k++)B(x+(k-1.5)*.048,.672,2.099,.009,.047,.009,goldwork,(k-1.5)*.32);
 ring(0,.672,2.111,.052,.006,gold);
 ball(0,.672,2.11,.015,.021,.013,gold);
 for(let i=0;i<3;i++){
   const x=-.34+i*.021, y=1.73+i*.083;
   panel(x,y,1.69,.468-i*.025,.072,.34,.013,[velour,'#ad6041@cloth',ink][i]);
   B(x+.009,y,1.862,.41-i*.024,.042,.009,ivory);
 }
 pole(.327*side,1.742,1.756,.132,.102,.074,oak);
 pole(.327*side,1.822,1.756,.026,.023,.095,gold);
 ring(.327*side,1.966,1.756,.147,.012,goldwork);
 ring(.327*side,1.966,1.756,.141,.007,goldwork,1.09);
 ball(.327*side,1.966,1.756,.076,.076,.076,'#679998@paint');
 if(first){
   for(const i of [-1,1]){
    panel(.604*i,.081,1.937,.17,.16,.167,.024,oak);
    panel(.604*i,.081,.912,.17,.16,.167,.024,oak);
    B(.537*i,.335,1.442,.053,.442,1.057,pine);
    B(.505*i,.118,1.443,.013,.024,1.034,honey);
    for(const k of [-1,1])ball(.506*i,.109,2.019+.038*k,.006,.008,.006,gold);
   }
   B(0,.056,2.067,.862,.006,.028,honey);
   return
 }
 // Long sight line back to the rainy window, framed by curtains and wainscot.
 const blue='#394151@paint';
 B(0,-.024,2.22,8,.026,10.425,oak);
 B(.12,2.52,7.332,3.7,3.69,.12,oak);
 box(.12*side,2.53,7.25,3.43,3.42,.047,'#f7faff',palette.sky,0,0,0,true);
 for(let j=-2;j<=2;j++){
    B(.12+.841*j,2.53,7.214,.052,3.43,.075,blue);
    B(.12,2.53+.84*j,7.21,3.4,.057,.071,blue);
 }
 B(.12,.435,7.267,3.55,.774,.071,oak);
 for(let k=-2;k<=2;k++){B(.12+k*.661,.438,7.213,.54,.55,.049,maple);B(.12+k*.661,.438,7.18,.49,.5,.032,pine)}
 B(.12,.825,7.128,3.902,.122,.411,maple);
 for(let j of [-1,1]){
   for(let i=0;i<10;i++)pole((.12+j*(1.557+i*.083))*side,2.306,7.055+.04*Math.cos(i*3),.09,.092,4.14,i%2?'#873d3e@cloth':'#a85443@cloth');
   B(.12+j*1.932,1.62,6.945,.985,.128,.115,honey);
   for(let i=0;i<4;i++){
     const x=2.812+i*.66;
     B(j*x,.651,7.199,.64,1.29,.125,oak);
     B(j*x,.631,7.11,.51,.921,.091,pine);
   }
   B(j*4,1.276,7.106,2.975,.105,.16,maple);
 }
 point(.2,2.31,6.59,142,'#84c7ff');
 // An armchair on the return sight line.
 panel(2,.384,4.792,1.36,.48,1.205,.167,velour);
 panel(2,1.03,5.313,1.35,1.41,.39,.176,velour);
 panel(2,.664,4.691,1.171,.194,.882,.092,'#628084@cloth');
 for(const j of [-1,1]){
   panel(2+j*.605,.722,4.763,.241,.713,1.214,.113,velour);
   for(let z of [4.37,5.17])pole((2+j*.49)*side,.146,z,.047,.069,.279,oak);
   for(let k=0;k<3;k++)ball((2+.264*(k-1))*side,1.326+.212*j,5.107,.032,.032,.016,honey)
 }
 panel(1.82,1.022,4.934,.598,.521,.245,.114,'#c47739@cloth');
 for(let i=0;i<4;i++){
   const x=-1.758+.054*Math.sin(5*i),h=.084+i*.17;
   panel(x,h,4.365,1.21,.171,.941,.031,[ink,pine,velour,'#853e38@cloth'][i]);
   B(x+.034,h,3.895,1.084,.106,.016,'#debb81@paper');
   for(let l=-2;l<=2;l++)B(x+.034,h+l*.019,3.884,1.06,.002,.004,'#97734e@paper');
   for(let j of [-1,1])B(x-.566,h+j*.057,3.889,.058,.007,.006,goldwork);
 }
 pole(-1.762*side,.756,4.322,.31,.196,.176,goldwork);
 ball(-1.762*side,.991,4.322,.242,.312,.242,'#738789@paint');
 pole(-1.762*side,1.297,4.322,.032,.032,.31,gold);
 pole(-1.762*side,1.632,4.322,.256,.521,.596,'#ffc885',0,0,true);
 ring(-1.762*side,1.34,4.322,.527,.018,honey,Math.PI/2);
 point(-1.762,1.295,4.201,119);
 point(.75,.992,2.931,31);
 },(m,b,v)=>{if(!first&&!v.open)m[13]=-40})
}
const leaves=[
'One petal is a little shorter than the others. Mum sewed the same flower on my cuff.',
'My name is on the roll twice. Pencil for the girl at the desk. Chalk for me.',
'The blank square is the size of my room. Even the closet fits.',
'The west wing shows through the damp paper. I know that crooked W.',
'I drew another room so Mum would know where to find me after school.',
'I let the water out. Our bathroom light is still burning underneath.',
'The kitchen window stays put when I move. All the other lights slide away.',
'The fern in Mum’s chipped mug has turned its leaves towards home.',
'Two teas every rainy afternoon. She kept the receipts.',
'I hold the page against the kitchen window. Now I can carry the light.',
'I play our three knocks on the black keys. Someone gets the last one wrong, then tries again.',
'She starts to say my name, then leaves space for me to answer.',
'I stop the gears. The little brass shuttle keeps tapping.',
'One last petal grows under the silent loom. The short one.',
'I draw half a window. A hand wearing Mum’s silver ring draws the rest.',
'I get younger in every picture. The last one is still warm.',
'I remember the sick bay. I counted the drops until Mum came.',
'The date on this bottle is the day I drew the wing.',
'Two drawings, one sheet. The rain pressed them together.',
'That girl asleep at the library desk is me. I leave a pressed flower under her hand.',
'The marks I rubbed off the window fit the stars over our roof.',
'Three minutes. That’s how long it took her to answer.',
'The ticket says Home. The punched hole is my blank square.',
'Turn it over. The wall was a door, drawn from the other side.',
'I finish the line and knock three times. Mum is already turning the handle.'
];
