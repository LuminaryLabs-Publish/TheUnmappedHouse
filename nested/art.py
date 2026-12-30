"""Runtime 3D object and clue assemblies for The Unmapped House."""
def patch(s):
    # Replace the generic clothes trunk, quilt strips and center locker panels.
    k=s.index('function da(')
    j=s.index('function pa(',k)
    part=s[k:j]
    part=part.replace('C(b.kind === "cot");','if (A.family !== 0) C(b.kind === "cot");').replace('case "crate":\n      if','case "crate":\n      if (A.family === 3) break;\n      if')
    s=s[:k]+part+s[j:]
    s=s.replace('let z = E + Z * 0.56;', 'let z = E + Z * 0.56; if (Z===0 && b<3) continue;')
    s=s.replace('function pa(A, e, i = 1280, t = ca(A))',ART+'\nfunction pa(A, e, i = 1280, t = ca(A))')
    k=s.index('function pa(A, e, i = 1280, t = ca(A))')
    j=s.index('// HOUSE_DISPLAY',k)
    part=s[k:j]
    part=part.replace('function z(C) {\n    return {\n      scene: M.scene(),','function z(C) {\n    const bespoke=buildBespokeInterior(A,M,t,E,u);\n    return {\n      scene: bespoke.scene,').replace('display: {\n        moving: D,','display: {\n        ...bespoke.display,\n        moving: D,')
    assert 'bespoke.display' in part
    s=s[:k]+part+s[j:]
    return s
ART=r"""
function buildBespokeInterior(room,mesh,palette,halo,lights){
  const {box:B,pole:P,ball:N,ring:R}=mesh, {side,offset,wall,width,height}=room.shell;
  const kind=room.family, half=width/2, home=2.57+offset, edge=kind===1?7:7.52;
  const gold='#ce9952@brass', teak='#75412d@wood', enamel='#47737a@paint', ink='#1e2530@iron', ivory='#efdcad@paper', red='#b92939@cloth', white='#fff2c8@chalk', water='#60b3c4@water', wood=palette.wood, both=[-1,1], pi=Math.PI;
  const key=room.mystery?.key??0, local=(x,y,z)=>[x*side,y,z];
  const display={dynamic:new Set()}, motion=[], surfaces=[];
  const art=(x,y,z,w,h,d,color,rx=0,ry=0,rz=0,glow=false)=>B(x,y,z,w,h,d,color,null,rx,ry,rz,glow);
  const line=(x,y,z,w,h,d,color)=>B(x,y,z,w,h,d,color,wood);
  // Allocate a contiguous group of solid objects and animate from its original pose.
  function group(build,fn){
    const first=mesh.drawCount();
    build();
    for(let i=first;i<mesh.drawCount();i++){display.dynamic.add(i);motion.push([i,fn]);}
  }
  const hide=(m,visible)=>{if(!visible)m[13]=-50;};
  const visible=(build,show)=>group(build,(m,b,v)=>hide(m,show(v)));
  function surface(x,y,z,n,m,f,color,tex=null,join=false,uv=null){
    if(!join)B(x,y,z,1,1,1,color,tex);
    const {positions,normals,uvs,indices}=join?surfaces.at(-1).data:{positions:[],normals:[],uvs:[],indices:[]};
    const firstVertex=positions.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,t=.0001, p=f(u,v), a=f(u+t,v), b=f(u,v+t);
      const nrm=Qt(ut(a.map((q,k)=>q-p[k]),b.map((q,k)=>q-p[k])));
      positions.push(...p);normals.push(...nrm);if(uv)uvs.push(...uv(p));else uvs.push(u,1-v);
      const k=firstVertex+i+j*(n+1);if(i&&j)indices.push(k-n-2,k-n-1,k,k,k-1,k-n-2);
    }
    if(join)return;
    const id='cloth'+surfaces.length;
    surfaces.push({i:mesh.drawCount()-1,id,data:{positions,normals,uvs,indices,castsShadow:true,twoSidedShadow:true}});
  }
  if(room.id<=1&&!room.kitchen){
    const localRoom={...room,shell:{...room.shell,side:1,offset:0}};
    buildHome(localRoom,mesh,palette,group,surface,lights,display);
    room.buildRecord=display.models;
  }else{
  // Arrival wall, threshold, a broken outline where the bedroom door used to be.
  const reveal=kind===0;
  const trim=kind===1?'#294657@paint':palette.dark;
  if(room.id!==1){
  line(0,.16,edge-.047,width,.19,.095,trim);
  line(0,height-.28,edge-.096,width,.21,.19,trim);
  for(const d of both){
    line(d*(half/2+.54),.89,edge-.068,half-1.07,.065,.13,gold);
    line(d*(half/2+.54),.49,edge-.033,half-1.07,.79,.067,trim);
    for(let i=0;i<5;i++)line(d*(1.26+i*(half-1.24)/5),.48,edge-.096,.045,.8,.047,teak);
    if(reveal){
      for(let k=0;k<9;k++){
        const z=k+room.plan+d;
        if(z%7!==0)art(d*.97,.21+k*.349,edge-.025,.025+.009*Math.sin(k*8),.332-.063*Math.sin(z),.035,'#876552',0,0,.016*Math.cos(z));
      }
      for(let k=0;k<5;k++)art(d*(.14+k*.174),3.285,edge-.029,.159,.034,.034,'#977960',0,0,.047*Math.cos(k));
    }else{
      line(d*.53,1.65,edge-.1,1.034,3.3,.185,trim);
      line(d*1.1,1.73,edge-.16,.127,3.5,.22,teak);
      line(d*.95,1.71,edge-.208,.046,3.31,.07,gold);
      for(let k=0;k<2;k++){
        const y=.86+1.53*k;
        line(d*.52,y,edge-.212,.76,1.26,.063,teak);
        if(!k)line(d*.52,y,edge-.254,.65,1.15,.051,trim);
        else{
          B(d*.52,y,edge-.252,.65,1.15,.04,'#685845',palette.sky,0,0,0,true);
          line(d*.52,y,edge-.28,.036,1.16,.049,trim);
          line(d*.52,y,edge-.289,.65,.045,.049,trim);
        }
      }
      N(d*.159,1.31,edge-.29,.059,.065,.061,gold);
    }
  }
  if(!reveal)line(0,3.46,edge-.21,2.51,.23,.25,trim);
  for(let i=0;i<4;i++)line(0,.009+i*.006,edge-.35+i*.08,1.98,.022,.073,i===3?gold:teak);
  if(reveal){
    N(.71,1.21,edge-.03,.067,.087,.045,'#31232b');
    for(let i=0;i<5;i++) art(.07+i*.125,1.228+.048*Math.sin(i*5),edge-.025,.12,.012,.03,teak,0,0,.05*i);
  }
  }
  if(kind===0){
    const x=home,z=-.67, velvet=palette.velvet+'@cloth', linen='#dec8a7@cloth', silk='#b18f64@cloth';
    const quiltPattern=hi(384,384,(ctx,w,h)=>{
      ctx.fillStyle='#f5e5e1';
      ctx.fillRect(0,0,w,h);
      for(let i=-1;i<=9;i++)for(let j=-1;j<=9;j++){
        const a=48*i+(j%2)*24,b=j*48;
        ctx.save();ctx.translate(a,b);ctx.rotate(.7854);
        ctx.lineWidth=1.45;ctx.strokeStyle='#714754';ctx.setLineDash([4,2]);ctx.strokeRect(-13,-13,26,26);
        ctx.fillStyle='#c5986b';
        for(let d=0;d<4;d++){ctx.beginPath();ctx.ellipse(0,6,2.3,4.7,0,0,6.3);ctx.fill();ctx.rotate(pi*.5)}
        ctx.restore();
      }
    });
    const ticking=hi(256,192,(ctx,w,h)=>{
      ctx.fillStyle='#e6d9cd';ctx.fillRect(0,0,w,h);
      for(const a of [0,1])for(let i=0;i<3;i++){
        ctx.strokeStyle=['#b7947d','#efc89a','#997959'][i];ctx.lineWidth=1+i;
        ctx.strokeRect(a?11+i*5:0,7+i*3,a?w-22-i*10:w,h-14-i*6)
      }
    });
    const wing=i=>(i?1:-1)*side;
    display.sites={probe:local(x,1.054,.164),compare:local(offset,1.38,wall+.61),answers:[0,1].map(i=>local(x+.535*wing(i),1.19,-1.41)),final:local(offset,2.11,wall+.53)};
    display.sites.alt=local(4.42,1.37,-1.01);
    const lampDraws=mesh.scene().draws;
    const source=lights.find(v=>Math.abs(v.point[0]-4.42*side)<.01);
    for(let i=0;i<lampDraws.length;i++){
      const t=lampDraws[i].transform;
      if(Math.abs(t[12]-4.42*side)>.001 || t[13]<.8 || Math.abs(t[14]+1.01)>.002)continue;
      display.dynamic.add(i);
      motion.push([i,(m,b,v)=>{
        m[12]-=side*.172*v.alt*v.lift;m[14]+=.18*v.alt*v.lift;
        if(source){source.point[0]=m[12];source.point[2]=m[14];}
      }]);
    }
    // Join the four-poster frame and carve the edge.
    for(const d of both){
      for(const q of [-2.08,.85]){
        for(const y of [.17,.51,2.91,3.27])P(x+d*1.13,y,q,.067,.075,.055,gold);
        P(x+d*1.13,.26,q,.076,.09,.41,teak);
      }
      line(x+1.056*d,.457,z,.125,.287,3.055,teak);
      line(x+1.064*d,.59,z,.12,.027,3.04,gold);
      // Swag meets the two rails. Folds catch the bedside light.
      surface(x+d*1.114,3.35,z,42,6,(u,v)=>{
        let h=(1-v)*(.16+.39*Math.pow(Math.sin(pi*u)**2,.8));
        return [(d*.05+.032*Math.sin(20*pi*u+v))*(1.2-v*.5),-h,-d*(u-.5)*3.05];
      },velvet);
    }
    line(x,.436,z,2.12,.31,3.02,teak);
    line(x,.48,.83,2.279,.16,.119,gold);
    line(x,.509,.85,2.29,.088,.132,teak);
    line(x,1,-2.06,2.24,1.31,.15,teak);
    N(x,1.568,-2.061,1.084,.32,.087,teak);
    N(x,1.541,-1.981,.999,.277,.073,velvet);
    line(x,1.29,-1.96,2.068,.523,.104,velvet);
    for(let i=-3;i<=3;i++)N(x+i*.26,1.48+.097*Math.cos(i*.59),-1.898,.029,.031,.021,gold);
    line(x,3.36,-2.08,2.26,.093,.096,teak);
    art(x,.727,z,2.057,.281,2.914,linen);
    const hill=(u,v)=>Math.exp(-u*u-v*v);
    // A continuous quilt of stitched lozenges, rounded side rails and falling hem.
    const quilt=(u,v)=>{
      let a=u*2-1, dz=1.088-v*1.982, drape=Math.pow(Math.abs(a),18), lip=Math.exp(-v*32);
      return [a*(1.19-.06*drape),.017*Math.cos(a*pi*6)*Math.cos(v*pi*10)-.39*drape-.47*lip+.025*Math.sin(16*a+v*4)+.03*Math.cos(24*a-6*v)+.018*Math.sin(v*19-a*2),dz-.026*lip+.012*Math.cos(a*27)*lip];
    };
    group(()=>{
      surface(x,.998,z+.507,58,48,quilt,velvet,quiltPattern);
      for(let i of [.119,.164,.816,.861])surface(x,1.006,z+.507,58,2,(u,v)=>quilt(u,i+v*.012),silk);
      surface(x,1.008,z+.507,51,5,(u,v)=>quilt(u,.91+v*.1),linen);
    },(m,b,v)=>{m[13]+=v.lift*.096*(1-v.alt);m[14]+=v.lift*.198*(1-v.alt);});
    for(let i=0;i<2;i++){
      const pos=x+.535*wing(i), hollow=i!==key;
      group(()=>{
        surface(pos,1.039,-1.45,34,26,(u,v)=>{
          const a=2*u-1,b=2*v-1;
          return [.515*a*(1-.073*b*b),.164-.157*(a**4+b**4)+.104*b-(hollow?.144:0)*hill(2.2*a,2.1*b)+.01*Math.sin(a*19+b*8),-.426*b*(1-.081*a*a)];
        },linen,ticking);
        N(pos,.931,-1.45,.506,.094,.408,linen);
      },(m,b,v)=>{m[13]+=(i===key?v.release:.22*v.miss)*.407;m[14]-=.095*(i===key?v.release:0)});
      if(i===key) visible(()=>{
        art(pos,1.019,-1.217,.526,.024,.243,velvet);
        R(pos-.121,1.066,-1.217,.087,.024,'#ffe197@brass',pi/2);
        P(pos+.046,1.066,-1.217,.019,.023,.231,'#ffe197@brass',pi/2);
        for(let j=0;j<2;j++)art(pos+.087+.053*j,1.068,-1.181,.027,.039,.072,"#ffe197@brass");
      },v=>v.phase===3);
    }
    // The mirror is a small spatial double with a second compression in the linen.
    const Z=wall+.511;
    const refract=(m,b,v)=>{m[12]+=v.parallax*(.5+(b[14]-Z)*1.4);hide(m,!v.open)};
    group(()=>{
      art(offset,1.17,Z,1.065,.789,.017,'#1b354d@glass');
      N(offset,1.564,Z+.012,.432,.174,.031,'#482e39@cloth');
      art(offset,1.388,Z+.04,.907,.382,.021,'#634252@cloth');
      for(let j=-2;j<=2;j++)N(offset+j*.151,1.608-.014*(j*j),Z+.063,.013,.013,.012,gold);
      for(const d of both){
        P(offset+.483*d,1.291,Z+.084,.02,.024,.92,gold);
        N(offset+.483*d,1.759,Z+.084,.039,.052,.034,gold);
        P(offset+.496*d,.933,Z+.223,.018,.021,.412,gold);
        N(offset+.496*d,1.142,Z+.223,.031,.045,.03,gold);
      }
      surface(offset,1.051,Z+.146,34,22,(u,v)=>[(u-.5)*(1.01-.125*v),.41*(v-.5)+.011*Math.cos(u*29+v),.1-.174*v],velvet,quiltPattern);
      for(const y of [-.111,.131])art(offset,1.044+y,Z+.155-.4*y,.911,.017,.026,silk);
      line(offset,.836,Z+.238,1.025,.081,.048,teak);
    },refract);
    for(let i=0;i<2;i++){
      const pos=offset+.217*wing(i);
      const sheet=hi(160,96,(ctx,w,h)=>{
        ctx.fillStyle='#cfc5b4';ctx.fillRect(0,0,w,h);
        ctx.strokeStyle='#97786d';ctx.lineWidth=2;ctx.strokeRect(4,4,w-8,h-8);
        const g=ctx.createRadialGradient(80,42,6,80,42,36);
        g.addColorStop(0,i===key?'#514b55':'#846762');g.addColorStop(.83,'#d8c7ad');g.addColorStop(1,'#d4c7ae');
        ctx.fillStyle=g;ctx.fillRect(43,6,74,77);
      });
      group(()=>{
        surface(pos,1.364,Z+.119,24,16,(u,v)=>{
          const a=u*2-1,b=v*2-1;
          return [.211*a*(1-.062*b*b),.143*b*(1-.06*a*a),.052-.034*(a**4+b**4)-.066*hill(2.24*a,1.77*b)];
        },'#d7c9ae@cloth',sheet);
      },(m,b,v)=>{
        refract(m,b,v);
        m[13]+=(i===key?-.038*v.echo+.095*v.release:0);
      });
      if(i===key)group(()=>{
        for(let k=-1;k<2;k++)art(pos+k*.044,1.225+.018*Math.abs(k),Z+.199,.014,k===0?.088:.049,.012,'#ffe499',0,0,.18*k,true);
      },(m,b,v)=>{refract(m,b,v);if(!v.phase)m[13]=-50;});
    }
    for(let k=0;k<6;k++)art(x+.764-k*.111,.012,1.455+k*.016,.096,.018,.017,'#bc9662',0,.083*k);
    halo(x-1.06,2.05,-.82,74,'#ffaf65');
  }
  if(kind===1){
    const window=-half+.26,locker=half-.825, bay=i=>-1-i*4.4;
    display.sites={probe:local(window+.16,1.215,bay(0)),compare:local(window+.08,1.96,bay(1)),answers:[0,1,2].map(i=>local(locker-.05,1.49,bay(i))),final:local(locker-.405,1.416,bay(key)+.213)};
    display.sites.alt=local(window+.18,1.694,bay(0));
    // A returning ribbon and fresh chalk on the opposite face of a pane.
    for(let i=0;i<3;i++){
      const z=bay(i);
      const latch=window+.045;
      art(latch,1.688,z,.076,.27,.08,gold);
      for(const d of both)P(latch+.08,1.707,z+d*.114,.02,.021,.273,gold,0,pi/2);
      for(const d of both){
        group(()=>art(latch+.08,1.542,z+.087*d,.02,.34,.072,red,-.46*d),
          (m,b,v)=>{
            const a=-d*(.46+.42*v.alt*v.lift+.11*Math.sin(v.time*2.9+z)*Number(!v.still));
            m[5]=Math.cos(a)*.34;m[6]=Math.sin(a)*.34;
            m[9]=-Math.sin(a)*.072;m[10]=Math.cos(a)*.072;
            m[13]=1.697-.17*Math.cos(a);m[14]=z-.17*Math.sin(a);
          });
        N(latch+.09,1.707,z+.058*d,.05,.044,.088,red);
      }
      N(latch+.089,1.7,z,.061,.071,.047,gold);
      for(let j=0;j<=i;j++){
        P(window+.152,1.155,z-.34+j*.125,.035,.038,.096,gold);
        art(locker-.049,2.484,z+.105*(j-i/2),.025,.127,.041,gold);
      }
      if(i===0)visible(()=>{
        for(const d of both)art(window+.139,1.22,z+d*.056,.018,.115,.03,white,.88*d,0,0,true);
      },v=>v.phase>0);
      if(i===key)visible(()=>{
        for(const d of both)art(window-.076,2.024,z+.37+d*.095,.015,.284,.041,white,.77*d,0,0,true);
        art(window-.079,1.925,z+.37,.017,.041,.359,white,0,0,0,true);
      },v=>v.phase>=1);
      // The center door is hollow behind the enamel panel. Rotate face, hinge and handle together.
      art(half-.121,1.356,z,.16,2.57,.543,ink);
      for(const d of both){
        art(half-.434,1.369,z+.264*d,.719,2.61,.029,'#163243@iron');
        art(half-.434,1.37+d*1.299,z,.731,.034,.553,ink);
        P(locker-.021,1.36+d*.857,z+.254,.028,.028,.17,gold);
      }
      line(half-.46,1.012,z,.667,.055,.526,teak);
      line(half-.46,2.213,z,.667,.055,.526,teak);
      for(let j=0;j<3;j++)art(half-.472,1.069+.070*j,z,.42,.063,.363,j===1?ivory:'#79343c@cloth',0,j*.072);
      if(i===key){
        P(half-.48,1.658,z,.11,.195,.198,gold);
        P(half-.48,1.828,z,.03,.05,.142,teak);
        N(half-.477,1.513,z,.06,.065,.06,gold);
        visible(()=>N(half-.573,1.642,z,.057,.067,.057,'#ffc756',0,true),v=>v.phase>=3);
      }
      group(()=>{
        art(locker,1.39,z,.048,2.55,.505,enamel);
        for(let j=0;j<4;j++)art(locker-.035,2.25-.069*j,z,.028,.038,.306,ink);
        art(locker-.032,1.85,z,.014,.146,.278,gold);
        art(locker-.047,1.85,z,.014,.11,.219,ivory);
        for(let j=0;j<=i;j++)art(locker-.059,1.85,z+.052*(j-i/2),.008,.067,.018,ink);
        for(const d of both)art(locker-.047,1.416+d*.149,z-.142,.088,.043,.079,gold);
        P(locker-.092,1.416,z-.142,.028,.028,.312,gold);
      },(m,b,v)=>{
        const a=side*(i===key?v.release*1.242:i===v.choice?v.miss*.52:0);
        const c=Math.cos(a),s=Math.sin(a), ox=locker*side,oz=z+.254;
        m[12]=ox+(b[12]-ox)*c+(b[14]-oz)*s;m[14]=oz-(b[12]-ox)*s+(b[14]-oz)*c;
        for(const j of [0,4,8]){m[j]=b[j]*c+s*b[j+2];m[j+2]=-b[j]*s+c*b[j+2]}
      });
    }
  }
  if(kind===3){
    const x=home,z=-.56,y=.681;
    const well=i=>x+(i-1)*.705*side;
    const drip=well(key), map=wall+.595;
    display.sites={probe:local(x,y+.29,z),compare:local(x,2.732,z),answers:[0,1,2].map(i=>local(well(i),1.087,z)),final:local(x,2.244,map+.118)};
    display.sites.alt=local(x+.588,.731,z+.224);
    // Shallow riveted drip tray and a set of three overhead taps.
    for(const d of both){
      line(x+d*.992,.327,z,.097,.65,1.16,teak);
      line(x,.734,z+d*.514,2.304,.114,.043,ink);
    }
    line(x,.628,z,2.312,.11,1.011,teak);
    art(x,.692,z,2.273,.027,.953,water);
    P(x,2.901,z,.065,.065,2.481,gold,pi/2);
    P(x+1.159,(height+2.903)/2,z,.063,.063,height-2.903,gold);
    for(let i=0;i<3;i++){
      P(well(i),2.824,z,.069,.08,.277,gold);
      P(well(i),2.696,z,.116,.116,.079,ink);
      P(well(i),2.653,z,.083,.083,.038,gold);
      R(well(i),.724,z,.265,.011,gold,pi/2);
      for(let k=0;k<=i;k++)art(well(i)+.053*(k-i/2),.749,z+.549,.017,.055,.014,ivory);
    }
    group(()=>{
      N(drip,height-.046,z,.38,.052,.442,'#213846@water');
      N(drip+.284,height-.044,z-.234,.229,.046,.321,'#24384a@water');
      P(drip,(height+2.952)/2,z,.111,.111,height-2.952,water);
    },(m,b,v)=>hide(m,v.phase<3));
    // Rolled enamel, real open interior, swing handle and contact ring.
    group(()=>{
      P(x,.934,z,.285,.221,.451,'#3f7e85@paint',0,0,false,28);
      P(x,1.166,z,.271,.271,.021,ink,0,0,false,28);
      P(x,1.18,z,.228,.238,.013,'#397b87@water',0,0,false,28);
      for(let j of [0,1])R(x,.717+.437*j,z,.222+.065*j,.017,ivory,pi/2);
      for(let d of both)N(x+d*.26,1.087,z,.026,.047,.049,gold);
      for(let i=0;i<9;i++){
        let a=(i+.5)*pi/9;
        art(x+Math.cos(a)*.291,1.097+.292*Math.sin(a),z,.016,.113,.018,i===4?teak:gold,0,0,a);
      }
      for(let i=0;i<7;i++){
        let a=(i-3)*.378;
        N(x+.274*Math.sin(a),1.087,z+.274*Math.cos(a),.014,.016,.015,gold);
      }
    },(m,b,v)=>{
      const a=v.lift*(1-v.alt)*(1-v.release)*.176;
      const c=Math.cos(a),s=Math.sin(a),dx=b[12]-x*side+.216,dy=b[13]-.719;
      m[12]=x*side-.216+dx*c-dy*s+v.bucket*.705;
      m[13]=.719+dx*s+dy*c;
      m[14]=b[14]+.21*(1-v.release);
      for(const j of [0,4,8]){m[j]=b[j]*c-b[j+1]*s;m[j+1]=b[j]*s+b[j+1]*c;}
    });
    for(let j=0;j<4;j++)group(()=>R(x+.619,.736,z+.249,.064+.058*j,.007,'#9cc8dc@water',pi/2),
       (m,b,v)=>{const k=1+.158*Math.sin(v.time*4+j);m[0]*=k;m[8]*=k;m[10]*=k;
          hide(m,(v.alt&&v.lift>0&&v.phase<3)||v.miss>0);});
    for(let j=0;j<6;j++)group(()=>N(x,.713,z,.014,.024,.014,'#96d7ed@water',0,true),
       (m,b,v)=>{m[12]=x*side+v.bucket*.705+Math.sin(j)*(.22+.14*v.miss);
          m[13]=.761+v.miss*(.16+.295*(j%3)/3);
          m[14]=z+.23+Math.cos(j)*(.22+.14*v.miss);hide(m,v.miss>.09);});

    halo(drip,1.871,z+.31,107,'#84c7ff');
    for(let i=0;i<19;i++){
      const phase=(i*.6171)%1,a=pi*2*i*.38,r=.088+.107*(i%5)/4;
      group(()=>N(drip+r*Math.cos(a),1.29+phase*1.267,z+r*Math.sin(a),.016,.042+i%3*.013,.016,'#a9e9fc@water',0,true),(m,b,v)=>{
        m[13]=1.236+((phase+v.time*.6)%1)*1.38;
        m[12]=b[12]+Math.sin(v.time*3.17+i*3)*.037;
        if(v.phase>=3)m[13]=-50;
      });
    }
    visible(()=>{for(let d of both)art(drip+.063*d,2.248,z+.125,.026,.177,.025,white,0,0,.81*d,true)},v=>v.still&&v.phase<3);
    for(let i=0;i<5;i++)group(()=>R(drip,.716,z,.074+.036*i,.007,'#a3cee4@water',pi/2),(m,b,v)=>{
      const k=1+.125*Math.cos(v.time*5+i);m[0]=k;m[9]=b[9]*k;m[10]=b[10]*k;
    });
    // West-wing map unfurls from damp paper. Water spreads from the chosen drip.
    line(x,2.29,map,2.032,1.686,.12,teak);
    const mapInk=hi(448,354,(ctx,w,h)=>{
      ctx.fillStyle='#d0ba88';ctx.fillRect(0,0,w,h);
      ctx.lineWidth=1;ctx.strokeStyle='#9c8b6c';
      for(let i=0;i<w;i+=16){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke()}
      for(let i=0;i<h;i+=16){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke()}
      ctx.strokeStyle='#483544';ctx.lineWidth=3;
      ctx.strokeRect(11,12,w-22,h-24);ctx.strokeRect(16,17,w-32,h-34);
      ctx.fillStyle='#443039';ctx.font='bold 17px Georgia';ctx.fillText('W E S T   /   '+(room.plan+1),36,47);
      for(let i=0;i<7;i++){
        let sx=64+48*i;
        for(let j=0;j<3;j++){
          if(i===3)continue;
          const sy=62+j*82;
          ctx.strokeRect(sx,sy,47,76);
          if((j+i)%3===0)ctx.strokeRect(sx+7,sy+7,33,22);
          else{ctx.beginPath();ctx.arc(sx,sy+73,17,-pi/2,0);ctx.stroke()}
        }
      }
      ctx.beginPath();ctx.arc(383,42,17,0,pi*2);ctx.stroke();
      ctx.fillRect(380,20,5,44);
      ctx.strokeStyle='#a33d2f';ctx.lineWidth=3;ctx.setLineDash([7,6]);ctx.beginPath();
      for(let j=0;j<13;j++)ctx.lineTo(31+j*31,184+31*Math.floor(Math.sin(j*.78)*1.45));ctx.stroke();
    });
    B(x,2.29,map+.074,1.911,1.553,.025,'#f4ebd4@paper',mapInk);
    for(const d of both)P(x,2.29+d*.751,map+.115,.042,.042,2.079,gold,pi/2);
    surface(x,1.553,map+.102,14,7,(a,b)=>[1.876*(a-.5),.142*b,.094*(1-b)**2+.021*Math.sin(a*15)*(1-b)],'#e8d59a@paper');
    visible(()=>{
      N(drip,2.642,map+.116,.175,.164,.015,water);
      art(x,2.24,map+.122,.623,1.111,.027,'#237080@water');
      art(x,2.255,map+.144,.513,.961,.012,'#468791@water');
      for(let j=0;j<2;j++)art(x,2.025+.453*j,map+.166,.412,.328,.015,'#215269@water');
      for(let d of both)art(x+d*.31,2.25,map+.141,.052,1.127,.034,ink);
      art(x,2.811,map+.14,.672,.049,.032,ink);
      N(x+.163,2.187,map+.198,.033,.031,.031,gold);
      art(x-.527,2.138,map+.15,.416,.067,.036,water);
    },v=>v.phase>=3);
  }
  const scene=mesh.scene();
  for(const {i,id,data} of surfaces){
    scene.resources.push({id,kind:"geometry",data});
    scene.draws[i].geometryId=id;
    scene.triangles+=data.indices.length/3-12;
  }
  if(motion.length){
    for(const item of motion)item.push(scene.draws[item[0]].transform.slice());
    let start=0, prior=-1, previous=-1, priorAlt=-1;
    display.animate=(time,s,camera,still)=>{
      const live=room.live||{}, phase=live.phase??0,choice=live.choice??-1;
      const alt=Number(live.probeIndex===1),changed=phase!==prior||choice!==previous||alt!==priorAlt, fresh=prior<0;
      if(changed){start=fresh||still?time-2:time;previous=choice;prior=phase;priorAlt=alt;}
      const elapsed=Math.max(0,time-start), smooth=q=>Math.min(1,Math.max(0,q))**2*(3-2*Math.min(1,Math.max(0,q)));
      const lift=phase>0?(phase===1?smooth(elapsed*4):1):0;
      const release=phase>=3?(phase===3?smooth(elapsed*2.67):1):0;
      const echo=phase>=1?(phase===1?smooth((elapsed-.276)*3.96):1):0;
      const miss=choice>=0&&choice!==key?(still?.49:Math.sin(Math.min(1,elapsed*1.47)*pi)):0;
      const bucket=phase>=3?(key-1)*release:choice<0?0:(choice-1)*miss;
      const v={time,still,camera,lift,echo,release,phase,choice,bucket,miss,alt,open:phase>=4,parallax:Math.max(-.042,Math.min(.042,((camera?.x||0)-offset*side)*.022))};
      for(const [i,fn,b] of motion){
        const m=s.draws[i].transform;
        for(let j=0;j<16;j++)m[j]=b[j];
        fn(m,b,v);
      }
    }
  }
  return {scene,display};
}
"""
