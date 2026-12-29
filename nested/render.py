"""Reapply the room renderer edits to the recovered NexusGL application."""
def patch(s):
    s=camera(s)
    s=portable(swift(silver(lighting(s))))
    s=portraits(surfaces(s))
    return s

def camera(s):
    # Project both mobile and full displays from a common 1600 x 900 view.
    s=s.replace('reset: l,\n      update(m) {','''reset: l,
      pose() { return i && {...i}; },
      view(next) {
        if (!i) return;
        for (const key of ["x","y","z","yaw","pitch","fov"])
          if (Number.isFinite(next[key])) i[key]=next[key];
        i.pitch=Dr(i.pitch,-1.42,1.42); i.fov=Dr(i.fov,22,88);
        o=null; a=true; c.clear(); d=false;
      },
      update(m) {''')
    s=s.replace('m.target.matches("input")','m.target.matches("input,textarea,select,[contenteditable]")')
    k=s.index('function zt(A, e) {')
    p=s.index('var Jr =',k)
    a=s[k:p]
    a=a.replace('      reset() {','''      pose(){ return a.pose(); },
      project(point){ return p?.project(point)??[-8000,-8000] },
      view(next){
        if(!h||D)return;
        a.view(next); p=xt(a.pose()); J(); u=true; z=true;
      },
      reset() {''')
    a=a.replace('      state() {','      state() { u=true;')
    a=a.replace('let C = p.project;', '''let C = p.project;
    g.project = C;
    g.pose = a.pose();''')
    a=a.replace('M[y] * 2','(M[y]??0.41) * 2').replace('B[y] * 2','(B[y]??0.48) * 2')
    a=a.replace('e.projected(g)','e.projected?.(g)')
    a=a.replace('let S = "room" + ++c;', '''g.animate?.(y, n, C, e.reduced());
    selectLights(C);
    let S = "room" + ++c;''')
    a=a.replace('moving: g.moving,','moving: new Set([...g.moving, ...(g.dynamic??[])]),')
    a=a.replace('g.lean = w && b <= 400','g.lean = false')
    a=a.replace('R = i ? (innerWidth < 850 ? 736 : w ? 960 : 1600) : 640,','R = i ? (w ? 960 : innerWidth < 850 ? 960 : Math.min(1920,Math.max(1280,Math.ceil(innerWidth*devicePixelRatio/16)*16))) : 640,')
    a=a.replace('C + 205','C + 135').replace('b > 400 && Y(i ? 384 : 320)','b > 544 && Y(i ? 544 : 432)')
    a=a.replace('C - Z > (w ? 2600 : 0)','C - Z > (w ? 135 : 0)')
    a=a.replace('U > 46 && b > 640 && Y(b > 960 ? 960 : 640)','U > (innerWidth<850 ? 37 : 23) && b > 736 && Y(b > 1280 ? 1280 : b>960 ? 960 : 736)')
    a=a.replace('U < 23 && b < Math.min(1440, innerWidth) && Y(b < 960 ? 960 : 1440)','U < 15 && b < R && Y(Math.min(R,b<960 ? 960 : b<1280 ? 1280 : R))')
    # Keep all lights in the room description. Budget by actual visible contribution on each camera move.
    start=a.index('        for (let [H, iA] of g.lights.slice')
    stop=a.index('        let U = new Float32Array(',start)
    a=a[:start]+'''        for(const [idx,emitter] of g.lights.entries()){
          emitter.lightId=idx;
          emitter.power=(emitter.color==="#84c7ff"||emitter.color==="#7ae0ff"?-4.6:emitter.size/49)*h.light;
        }
        g.activeLights=new Set();
'''+a[stop:]
    a=a.replace('  function K(C, Q) {','''  function selectLights(cam){
    const active=g.activeLights;
    const ranked=g.lights.map((source)=>{
      const [x,y,z]=source.point, [sx,sy]=source.at||[800,450];
      const distance=(x-cam.x)**2+(y-cam.y)**2+(z-cam.z)**2;
      const visibility=sx>=0&&sx<=1600&&sy>=0&&sy<=900 ? 1 : .56;
      const relevant=h.items?.some((item,idx)=>
        (idx===h.source||idx===h.destination) &&
        (item.x-x)**2+(item.z-z)**2<2.56);
      const score = (source.critical?100:0) + Math.abs(source.power) *
        (relevant?1.32:1) * visibility * (active.has(source.lightId)?1.14:1) / (3+distance);
      return {source,score};
    }).sort((a,b)=>b.score-a.score||a.source.lightId-b.source.lightId);
    const top=ranked.slice(0,6);
    active.clear(); m.lamps.fill(0);
    top.forEach(({source},idx)=>{
      active.add(source.lightId);
      m.lamps.set(source.point,idx*4);
      m.lamps[4*idx+3]=source.power;
    });
    A.dataset.lampCount=top.length+'/'+ranked.length;
  }
  function K(C, Q) {''')
    a=a.replace('h.sign === 0 && h.source === 0 ? 1 : 0', 'h.id===0 || h.sign === 0 && h.source === 0 ? 1 : 0')
    return s[:k]+a+s[p:]

def lighting(s):
    k=s.index('function wr(A) {')
    p=s.index('function kr(',k)
    a=s[k:p]
    a=a.replace('o = 768,','o = A.drawingBufferWidth>=1280?1024:768,')
    a=a.replace('let M = new Map(),\n      B = new Map();','''let M = new Map(),
      B = new Map();
    const anisotropy = A.getExtension("EXT_texture_filter_anisotropic");''')
    a=a.replace('s(A.TEXTURE_MIN_FILTER, A.LINEAR_MIPMAP_LINEAR));','''s(A.TEXTURE_MIN_FILTER, A.LINEAR_MIPMAP_LINEAR));
        if (anisotropy) A.texParameterf(A.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(4,A.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));''')
    a=a.replace('R.length * 20','R.length * 24').replace('20 * z','24 * z').replace('Z < 5; Z++) p(Z + 3, 4, 20','Z < 6; Z++) p(Z + 3, 4, 24')
    a=a.replace('2 : +(O.shading === "unlit")));','''2 : +(O.shading === "unlit")));
        let kind=L.materialId.split("@")[1];
        E.set([O.roughness??.64,O.metallic??.04,O.normalStrength??.02,
          roomCoatings[kind]?.[3]??0],24*z+20);''')
    # Sparse moving updates, then depth pass so a gate or falling object can cast its own shadow.
    start=a.index('      u.revision !== c &&')
    stop=a.index('      (A.viewport(0, 0, A.drawingBufferWidth',start)
    a=a[:start]+'''      let refresh = u.revision!==c;
      if(refresh){ I(M,B); c=u.revision; }
      for (let group of l){
        if(!group.animated) continue;
        let low=Infinity, high=0;
        for(let index=0;index<group.ids.length;++index){
          const id=group.ids[index];
          if(!n.moving.has(id))continue;
          const tr=B[id].transform, offset=index*24;
          for(let j=0;j<16;j++){
            if(group.packed[offset+j]!==Math.fround(tr[j])){
              low=Math.min(low,offset); high=Math.max(high,offset+16);
              group.packed.set(tr,offset);
              if(group.mesh.castsShadow)refresh=true;
              break;
            }
          }
        }
        if(low<high) {
          A.bindBuffer(A.ARRAY_BUFFER,group.instances);
          A.bufferSubData(A.ARRAY_BUFFER,low*4,group.packed,low,high-low);
        }
      }
      if(refresh) {
        A.bindFramebuffer(A.FRAMEBUFFER,d);
        A.viewport(0,0,o,o);
        A.clear(A.DEPTH_BUFFER_BIT);
        k(t,N.shadowProjection,true);
        A.bindFramebuffer(A.FRAMEBUFFER,null);
      }
'''+a[stop:]
    a=a.replace('layout(location=7) in vec4 finish;', '''layout(location=7) in vec4 finish;
layout(location=8) in vec4 coating;
flat out vec4 layer;''').replace('st=uv;tint=finish;', 'st=uv;tint=finish;layer=coating;').replace('flat in vec4 tint;', 'flat in vec4 tint;\nflat in vec4 layer;')
    a=a.replace('float grain=noise(floor(P*215.));','''float footprint=max(length(dFdx(P)),length(dFdy(P)));
 float fine=1.-smoothstep(.002,.024,footprint);
 float grain=mix(.5,noise(floor(P*215.)),.26+.74*fine);''')
    a=a.replace('vec3 sp=(shadeClip*vec4(P+n*.02,1.)).xyz;', '''float rough=layer.x, metal=layer.y;
   // Derive a small-scale relief normal from material and world-space grain.
   float roughNoise=(grain-.5)*.18;
   vec3 wind=vec3(noise(floor(P.zyx*228.)),noise(floor(P.yxz*131.)),grain)-.5;
   if(layer.w==1.) { // brushed timber
     float line=sin(P.y*84.+P.z*24.+3.*sin(P.x*5.+P.z*2.));
     base*=1.+line*.046*fine; wind.y+=line*.74;
   }else if(layer.w==2.) { // fabric
     vec2 cloth=sin(vec2(P.x+P.z,P.y-P.z)*335.);
     base*=1.+dot(cloth,vec2(.065,.04))*fine;
     wind.xy+=cloth*.72;
   }else if(layer.w==3.) { // water, glass
     wind.x+=sin(P.y*75.+P.x*14.+clock*1.38)*.55;
   }
   rough=clamp(rough+roughNoise,.15,.985);
   n=normalize(n+wind*layer.z*fine);
   vec3 sp=(shadeClip*vec4(P+n*.016,1.)).xyz;''')
    a=a.replace('float polish=textured==1?.24:.11;', '''float nv=max(.05,dot(n,v));
   float a2=rough*rough; a2*=a2;
   float k=(rough+1.)*(rough+1.)*.125;
   vec3 f0=mix(vec3(.042),min(base,vec3(.96)),metal);
   vec3 env=mix(vec3(.32,.18,.11),vec3(.28,.48,.78),.5+.5*reflect(-v,n).y);
   vec3 fresnel=f0+(1.-f0)*pow(sat(1.-nv),5.);
   spec=env*fresnel*(1.-rough*.87)*(.42+.55*metal);''')
    a=a.replace('float shine=sat(dot(n,normalize(l+v)));\n     spec+=energy*pow(shine,42.)*ndl*(.042+polish*rim*rim);','''vec3 H=normalize(l+v);
     float nh=sat(dot(n,H));
     float den=nh*nh*(a2-1.)+1.;
     float D=a2/(3.14159*den*den+.00001);
     float vis=.25/((nv*(1.-k)+k)*(ndl*(1.-k)+k));
     float vh=sat(dot(v,H));
     vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
     spec+=energy*min(vec3(.65),F*(D*vis))*ndl;''')
    a=a.replace('lit=(base*diffuse+spec)*ao;','''lit=(base*diffuse*(1.-.64*metal)+spec)*ao;
   if(layer.w==2.)lit+=base*rim*rim*.26;''')
    return s[:k]+a+s[p:]
def surfaces(s):
    s=s.replace('let e = (t) =>\n      Array.isArray(t)\n        ? t.reduce((o, a) => o + e(a), 0)','let e = (t) => ArrayBuffer.isView(t) ? t.byteLength : Array.isArray(t) ? t.reduce((o, a) => o + e(a), 0)')
    # Preserve typed bytes through Nexus resource validation. Byte arrays already satisfy integer and range checks.
    s=s.replace('s = Ne(t.rgba, "rgba", 4, a * d * 4);\n    s.forEach((l) => bA(l, "RGBA", 0, 255));','''s;
    if(t.rgba instanceof Uint8Array || t.rgba instanceof Uint8ClampedArray) {
      if(t.rgba.length!==a*d*4)throw TypeError("rgba has invalid length");
      s=new Uint8Array(t.rgba);
    } else {
      s=Ne(t.rgba,"rgba",4,a*d*4); s.forEach(l=>bA(l,"RGBA",0,255));
    }''')
    s=s.replace('function ht(A = 1, e = () => [1, 1, 1]) {','''// Per-finish roughness, metalness, microrelief and texture response.
const roomCoatings={
 brass:[.33,.79,.06,0], iron:[.48,.68,.15,0], wood:[.51,.015,.11,1],
 cloth:[.89,0,.21,2], paper:[.77,0,.055,0], chalk:[.925,0,.185,0],
 paint:[.59,0,.065,0], glass:[.185,.12,.012,3], water:[.21,.03,.08,3], wax:[.38,.01,.03,0]
};
const roomFinishes = new Map();
function refineCoating(color,texture,form){
 if(texture?.surface) return texture.surface;
 if(!roomFinishes.size){
   for(const [wall,dark,velvet,brass] of Ey??[]){
      roomFinishes.set(brass,"brass"); roomFinishes.set(velvet,"cloth"); roomFinishes.set(wall,"paint");
   }
   for(const c of ["#eee1cb","#ffdeb0","#f8e5c1","#efdfbe"])roomFinishes.set(c,"paper");
   for(const c of ["#956448","#91604a","#734632","#452822"])roomFinishes.set(c,"wood");
 }
 return roomFinishes.get(color)??(form==="ring"?"brass":"paint");
}
function ht(A = 1, e = () => [1, 1, 1]) {''')
    s=s.replace('    let E = w ? [1.6, 1.42, 1.3] : e(n, g, m),','''    const [base,tag]=typeof u==="string"?u.split("@"):[u];
    const kind=tag||refineCoating(base,D,l);
    const [roughness,metallic,normalStrength]=roomCoatings[kind]||roomCoatings.paint;
    let E = w ? [1.6, 1.42, 1.3] : e(n, g, m),''')
    s=s.replace('tint: bg(u).map((L, O) => (L * Math.round(E[O] * 24)) / 24),\n        shading: w ? "unlit" : "reference",','''tint: bg(base).map((L, O) => Math.min(w?2:1,(L * Math.round(E[O] * 24)) / 24)),
        shading: w ? "unlit" : "pbr", roughness,metallic,normalStrength,''')
    s=s.replace('let L = "finish" + o.size;', 'let L = "finish" + o.size + "@" + kind;')
    s=s.replace('      width: o.width,\n      height: o.height,\n      rgba: a.getImageData(0, 0, o.width, o.height).data,','''      width:o.width,height:o.height,
      rgba:a.getImageData(0,0,o.width,o.height).data,''')
    s=s.replace('  let o = ga();\n  ((o.width = Math.round(A * 0.29)), (o.height = Math.round(e * 0.29)));','''  if(A<=512 && e<=512)return {width:A,height:e,rgba:t.getContext("2d").getImageData(0,0,A,e).data};
  const ratio=Math.min(1,640/Math.max(A,e));
  let o = ga();
  ((o.width = Math.round(A * ratio)), (o.height = Math.round(e * ratio)));''')
    s=s.replace('  l.repeat = [4.6, 2];', '  l.repeat = [4.6, 2]; l.surface="paper";')
    s=s.replace('  return {\n    wall: t,\n    dark: o,','''  n.surface="cloth";h.surface="wood";m.surface="paper";
  return {
    wall: t,
    dark: o,''')
    return s

def portraits(s):
    start=s.index('  let m = hi(384, 520,')
    end=s.index('  n.surface="cloth";',start)
    s=s[:start]+'''  // A local album of six signed prints. Pick by room and wall order, without consuming the puzzle stream.
  let printNo=0;
  function nextPrint(){
    const edition=((A.id||0)*7+(A.plan||0)+printNo++)%6;
    return albumPrint(edition,A.family||0);
  }
'''+s[end:]
    s=s.replace('n.surface="cloth";h.surface="wood";m.surface="paper";','n.surface="cloth";h.surface="wood";').replace('    picture: m,\n    sky: g(', '    get picture(){return nextPrint()},\n    sky: g(')
    return s.replace('function ca(A) {','''const houseAlbum = new Map();
function albumPrint(no,family){
  const idx=no+6*(family%4);
  if(houseAlbum.has(idx))return houseAlbum.get(idx);
  const page=hi(256,352,(p,w,h)=>{
    const rand=Ce("album"+idx),r=()=>rand.next();
    const night=["#142338","#102b35","#391e35","#222438"][family%4],
          dusk=["#a55539","#749583","#a46572","#b47a44"][family%4],
          gold="#ecc184",ink="#111422",pearl="#ffebca";
    function line(x,y,x2,y2,col=gold,sw=2){
      p.strokeStyle=col;p.lineWidth=sw;p.beginPath();p.moveTo(x,y);p.lineTo(x2,y2);p.stroke();
    }
    function egg(x,y,rx,ry,col,ang=0){
      p.fillStyle=col;p.beginPath();p.ellipse(x,y,rx,ry,ang,0,Math.PI*2);p.fill();
    }
    function poly(col,...pts){
      p.fillStyle=col;p.beginPath();
      for(let [x,y] of pts)p.lineTo(x,y);
      p.closePath();p.fill();
    }
    function ring(x,y,rad,col=gold,sw=2){
      p.strokeStyle=col;p.lineWidth=sw;p.beginPath();p.arc(x,y,rad,0,Math.PI*2);p.stroke();
    }
    let wash=p.createLinearGradient(0,30,0,315);
    wash.addColorStop(0,night);wash.addColorStop(.74,dusk);wash.addColorStop(1,ink);
    p.fillStyle=wash;p.fillRect(0,0,w,h);
    for(let j=0;j<200;j++)egg(18+r()*220,22+r()*276,r()*1.3,.9,"#efbc823f");
    if(no===0){
      // The west wing, impossibly lit at midnight.
      egg(155,106,59,59,gold);ring(155,106,66);
      for(let j=0;j<7;j++){
        let x=j*33+16,y=165+r()*57;
        poly(night,[x-22,298],[x-22,y],[x,y-30],[x+22,y],[x+22,298]);
      }
      for(let [x,y,b] of [[69,205,67],[120,154,62],[180,196,44]]){
        poly(ink,[x-b/2,298],[x-b/2,y],[x,y-53],[x+b/2,y],[x+b/2,298]);
        line(x-b/2,y,x,y-53);line(x,y-53,x+b/2,y);
        for(let j=0;j<2;j++)for(let k=0;k<2;k++){
          p.fillStyle=(k+j)%2?gold:dusk;p.fillRect(x-b*.26+k*b*.35,y+8+j*24,7,13);
        }
      }
      for(let j=0;j<37;j++){const x=24+r()*215,y=235+r()*62;line(x,y,x-8,y+26,"#c9987247",1)}
    }else if(no===1){
      // Nocturnal butterfly, with brass pin and four eyespots.
      ring(128,155,95);ring(128,155,86,gold,1);egg(128,154,50,50,night);
      for(let k of [-1,1]){
        for(let j=0;j<5;j++){
          egg(128+k*(53-j*4),131+j*5,55-j*4,27-j*2,j%2?dusk:gold,-.53*k);
          egg(128+k*(43-j*3),199-j*2,34-j*4,49-j*4,j%2?dusk:gold,-.42*k);
        }
        egg(128+k*64,123,11,14,ink);egg(128+k*64,121,5,6,pearl);
        egg(128+k*40,204,16,14,night);egg(128+k*42,202,7,6,gold);
        line(128,140,128+24*k,96,gold,2);
      }
      egg(128,173,9,42,ink);line(128,204,128,277,gold,2);ring(128,277,5);
    }else if(no===2){
      // Pressed stems arranged alongside the disappearing wing.
      egg(128,163,86,113,night);
      for(let k=0;k<5;k++){
        let x=45+39*k,y=87+r()*88;
        line(131,280,x,y);
        for(let j=2;j<9;j++){
          let u=j/10,d=j%2?-1:1;
          egg(131+(x-131)*u+d*9,280+(y-280)*u,13,5,j%2?dusk:gold,-d*.55);
        }
        for(let j=0;j<6;j++)egg(x+11*Math.cos(j*1.047),y+11*Math.sin(j*1.047),10,5,pearl,j*1.047);
        egg(x,y,7,7,gold);
      }
      egg(130,271,26,7,dusk);line(101,272,158,272);
    }else if(no===3){
      ring(128,161,89);ring(128,161,76);egg(128,161,66,66,gold);
      egg(152,139,60,60,night);
      for(let j=0;j<12;j++){
        let x=Math.cos(j*.523599),y=Math.sin(j*.523599);
        line(128+68*x,161+68*y,128+86*x,161+86*y,gold,3);
        egg(128+97*x,161+97*y,3,3,pearl);
      }
      line(128,161,160,125,ink,4);line(128,161,152,208,ink,4);
      egg(128,161,6,6,dusk);
      for(let j=0;j<3;j++)egg(95+j*33,282,5-j,5-j,pearl);
    }else if(no===4){
      egg(128,136,77,91,gold);
      egg(132,120,44,61,ink);egg(161,151,30,18,ink);
      poly(ink,[108,149],[143,136],[154,199],[196,227],[211,291],[45,291],[54,224],[96,195]);
      egg(120,95,62,35,ink);egg(91,142,37,66,ink,.38);
      line(95,198,128,255,gold,4);line(128,255,156,198,gold,4);
      egg(128,257,9,11,dusk);ring(128,255,10);
      line(45,122,210,122,dusk,6);line(45,119,210,119,gold,2);
    }else{
      // Crossing the lake.
      egg(82,113,43,43,pearl);
      for(let y=190;y<=289;y+=4){
        p.fillStyle=y%8===2?night:ink;p.fillRect(22,y,212,4);
        line(47+r()*27,y,103+r()*14,y,gold,1);
      }
      for(let j=0;j<16;j++){
        let x=28+j*13,y=130+r()*64;
        poly(ink,[x-12,194],[x,y-36],[x+12,194]);
      }
      poly(dusk,[144,227],[209,227],[198,241],[153,241]);line(176,228,176,178);
      poly(pearl,[172,182],[172,221],[145,221]);poly(gold,[181,196],[181,221],[200,221]);
    }
    p.fillStyle=night;p.fillRect(0,299,256,53);p.fillRect(0,0,17,352);p.fillRect(239,0,17,352);
    p.strokeStyle=gold;p.lineWidth=3;p.strokeRect(10,10,236,332);p.lineWidth=1;p.strokeRect(17,17,222,282);
    line(51,320,97,320);line(159,320,205,320);
    for(let i=0;i<=no;i++)line(128-no*4+i*8,311,128-no*4+i*8,329,pearl,3);
    for(let n=0;n<1450;n++){p.fillStyle=r()<.4?"#ffeeda28":"#03020819";p.fillRect(r()*256,r()*352,.5+r()*2,1)}
  });
  page.surface="paper";
  houseAlbum.set(idx,page);
  return page;
}
function ca(A) {''')

def silver(s):
    # A view through the aperture itself. The camera reflected about the pane defines
    # the off-axis frustum. The miniature is in front of the glass and stays a clue.
    s=s.replace('clip shadeClip eye key clock gate lamps feet textured image shadow','clip shadeClip eye key clock gate lamps feet textured image shadow silver')
    s=s.replace('uniform sampler2D image;\nuniform highp sampler2DShadow shadow;','uniform sampler2D image;\nuniform sampler2D silver;\nuniform highp sampler2DShadow shadow;')
    s=s.replace('   lit=corridor;', '''   vec3 reflection=texture(silver,vec2(st.x,1.-st.y)).rgb;
   float shell=smoothstep(.35,.5,max(q.x,q.y));
   lit=corridor + reflection*reflection*vec3(.44,.55,.65)*(gate>.5?.51:1.)*(1.-shell*.36);
   lit+=vec3(.028,.051,.075)*pow(1.-abs(dot(n,v)),3.);''')
    s=s.replace(' float fog=1.-exp(-.00142*distanceEye*distanceEye);',''' // Integrate a short pocket of suspended dust about each lamp, clipped to the first surface.
 for(int i=0;i<6;i++){
   vec4 lamp=lamps[i]; if(abs(lamp.w)<.02)continue;
   vec3 toLight=eye-lamp.xyz;
   float depth=dot(toLight,v);
   vec3 miss=toLight-depth*v;
   float d2=dot(miss,miss);
   float vis=smoothstep(0.,.36,depth)*(1.-smoothstep(-.06,.37,depth-distanceEye));
   float warm=.055/(.08+d2)*(.93+.07*sin(clock*2.8+lamp.y));
   float cool=.062/(.68+d2);
   lit+=vis*abs(lamp.w)*(lamp.w<0.?vec3(.076,.18,.27)*cool:vec3(.17,.071,.021)*warm);
 }
 float fog=1.-exp(-.00142*distanceEye*distanceEye);''')
    i=s.index('function wr(A) {')
    j=s.index('var VE,',i)
    a=s[i:j]
    a=a.replace('  let c = -1,','''  const reflected=br(A,`#version 300 es
precision highp float;
in vec3 P,N;
in vec2 st;
flat in vec4 tint;
uniform sampler2D image;
uniform int textured;
uniform vec4 lamps[6];
out vec4 color;
void main(){
  vec3 n=normalize(N);
  vec3 tex=textured==1?texture(image,st).rgb:vec3(1.);
  vec3 light=vec3(.26,.285,.35);
  for(int i=0;i<6;i++){
    vec3 offset=lamps[i].xyz-P;
    float r2=dot(offset,offset);
    light+=abs(lamps[i].w)*(.07+max(dot(n,offset*inversesqrt(r2+.01)),0.))/
       (.71+r2)*(lamps[i].w<0.?vec3(.33,.52,.9):vec3(1.,.54,.28));
  }
  vec3 value=tint.rgb*tex*tex*(tint.w>.5?vec3(1.45):light);
  color=vec4(sqrt(value/(.49+value)),1.);
}`);
  const width=176,height=384, silver=A.createTexture(), holder=A.createFramebuffer(), depth=A.createRenderbuffer();
  A.activeTexture(A.TEXTURE2);
  A.bindTexture(A.TEXTURE_2D,silver);
  A.texStorage2D(A.TEXTURE_2D,1,A.RGBA8,width,height);
  for(const property of [A.TEXTURE_MIN_FILTER,A.TEXTURE_MAG_FILTER])s(property,A.LINEAR);
  for(const property of [A.TEXTURE_WRAP_S,A.TEXTURE_WRAP_T])s(property,A.CLAMP_TO_EDGE);
  A.bindRenderbuffer(A.RENDERBUFFER,depth);
  A.renderbufferStorage(A.RENDERBUFFER,A.DEPTH_COMPONENT16,width,height);
  A.bindFramebuffer(A.FRAMEBUFFER,holder);
  A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,silver,0);
  A.framebufferRenderbuffer(A.FRAMEBUFFER,A.DEPTH_ATTACHMENT,A.RENDERBUFFER,depth);
  const reflectionOK=A.checkFramebufferStatus(A.FRAMEBUFFER)===A.FRAMEBUFFER_COMPLETE;
  A.bindFramebuffer(A.FRAMEBUFFER,null);
  A.bindRenderbuffer(A.RENDERBUFFER,null);
  A.activeTexture(A.TEXTURE0);
  let priorEye=null, lastReflection=-1, reflectedRevision=-1;
  function reflect(pane,view,rev){
    if(!pane||!reflectionOK)return;
    const tr=pane.transform, [ex,ey,ez]=view.camera;
    const px=tr[12],py=tr[13],pz=tr[14]+tr[10]*.5;
    const dist=ez-pz, rz=pz-dist;
    if(dist<=.1)return;
    const cam=view.projection;
    const project=(i)=>px*cam[i]+py*cam[i+4]+pz*cam[i+8]+cam[i+12];
    if(project(3)<0||Math.abs(project(0))>project(3)+4||Math.abs(project(1))>project(3)+6)return;
    if(rev===reflectedRevision&&priorEye&&Math.hypot(ex-priorEye[0],ey-priorEye[1],ez-priorEye[2])<.002&&
      n.gate===priorEye[3]&&Math.abs(g-lastReflection)<.29)return;
    priorEye=[ex,ey,ez,n.gate];reflectedRevision=rev;lastReflection=g;
    const sx=2*dist/tr[0],sy=2*dist/tr[5],dx=2*(ex-px)/tr[0],dy=2*(ey-py)/tr[5];
    const near=dist+.29,far=dist+68, dz=far/(far-near);
    const clip=[sx,0,0,0,0,sy,0,0,dx,dy,dz,1,-sx*ex-dx*rz,-sy*ey-dy*rz,-dz*(rz+near),-rz];
    A.bindFramebuffer(A.FRAMEBUFFER,holder);
    A.viewport(0,0,width,height);
    A.clearColor(.035,.047,.082,1); A.clear(A.COLOR_BUFFER_BIT|A.DEPTH_BUFFER_BIT);
    A.useProgram(reflected.program);
    A.uniform1i(reflected.image,0);
    A.uniform4fv(reflected.lamps,n.lamps);
    A.activeTexture(A.TEXTURE0); A.cullFace(A.FRONT);
    k(reflected,clip,false);
    A.cullFace(A.BACK); A.bindFramebuffer(A.FRAMEBUFFER,null);
  }
  let c = -1,''')
    a=a.replace('      (A.viewport(0, 0, A.drawingBufferWidth','''      reflect(B[n.portalIndex],N,u.revision);
      (A.viewport(0, 0, A.drawingBufferWidth''')
    a=a.replace('A.uniform1i(w.shadow, 1),','''A.uniform1i(w.shadow, 1),
        A.activeTexture(A.TEXTURE2), A.bindTexture(A.TEXTURE_2D,silver), A.uniform1i(w.silver,2),''')
    a=a.replace('A.deleteProgram(t.program),','''A.deleteProgram(t.program),
        A.deleteProgram(reflected.program),A.deleteTexture(silver),
        A.deleteRenderbuffer(depth),A.deleteFramebuffer(holder),''')
    return s[:i]+a+s[j:]

def swift(s):
    # A motion preset for CPU WebGL2. Keep every interactive instance and UV.
    a=s.index('function wr(A) {')
    j=s.index('function kr(',a)
    w=s[a:j]
    w=w.replace('  let e = br(A, fr),','''  const debug=A.getExtension("WEBGL_debug_renderer_info");
  const cpu=!!debug&&/swiftshader|llvmpipe|software/i.test(A.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  let e = br(A, fr),''')
    w=w.replace('o = A.drawingBufferWidth>=1280?1024:768,','o = cpu?416:A.drawingBufferWidth>=1280?1024:768,')
    w=w.replace('let priorEye=null,', 'let shadowDirty=false; let priorEye=null,')
    w=w.replace('          mesh: b,','''          mesh: b,
          shape: w.geometryId.split("-")[0],''')
    w=w.replace('      m(A.ELEMENT_ARRAY_BUFFER, new Uint32Array(w.indices));','''      const full=m(A.ELEMENT_ARRAY_BUFFER, new Uint32Array(w.indices));
      let lite=null,liteCount=0;
      if(cpu && (N.shape==="sphere" || N.shape==="ring")){
        const short=[];
        const [cols,rows,step]=N.shape==="sphere"?[16,10,2]:[36,6,3];
        for(let row=0;row<rows;row+=2){
          for(let col=0;col<cols;col+=step){
            const prev=row*(cols+1)+col,next=prev+2*(cols+1);
            if(row||N.shape!=="sphere")short.push(prev,prev+step,next+step);
            if(row+2<rows||N.shape!=="sphere")short.push(next+step,next,prev);
          }
        }
        lite=m(A.ELEMENT_ARRAY_BUFFER,new Uint32Array(short));
        liteCount=short.length;
      }''')
    w=w.replace('        count: w.indices.length,','        count: w.indices.length, full,lite,liteCount,')
    w=w.replace('(A.bindVertexArray(B.vao),','''(A.bindVertexArray(B.vao),
        B.lite && A.bindBuffer(A.ELEMENT_ARRAY_BUFFER,u===i?B.lite:B.full),''')
    w=w.replace('          B.count,','          u===i && B.lite ? B.liteCount : B.count,')
    w=w.replace('      if(refresh) {','''      shadowDirty=shadowDirty||refresh;
      if(shadowDirty && w!==i) {
        shadowDirty=false;''')
    w=w.replace('      reflect(B[n.portalIndex],N,u.revision);','      if(w!==i)reflect(B[n.portalIndex],N,u.revision);')
    w=w.replace('  float ndl=max(0.,dot(n,key));','  float ndl=max(0.,dot(n,key));')
    start=w.index(' float ndl=max(0.,dot(n,key));')
    end=w.index('`),\n      (qE =',start)
    w=w[:start]+''' float ndl=max(0.,dot(n,key));
 vec3 light=vec3(.185,.175,.23)+vec3(.26,.38,.55)*ndl;
 if(tint.w<.5){
   for(int i=0;i<6;i++){
     vec3 d=lamps[i].xyz-P;
     float r2=dot(d,d)+.015;
     float energy=abs(lamps[i].w)*(.09+sat(dot(n,d)*inversesqrt(r2)))/(.5+r2);
     light+=energy*(lamps[i].w<0.?vec3(.34,.69,1.):vec3(1.,.468,.167));
   }
 }
 vec3 rgb=base*(tint.w>.5?vec3(1.07):light);
 if(tint.w>1.5){
  vec2 q=abs(st-.5);
  rgb=vec3(.028,.042,.08);
  if(gate>.5) {
    float shape=max(q.x,q.y);
    float frame=1.-smoothstep(.01,.095,abs(fract(shape*18.)-.5));
    rgb+=max(q.x*1.32,q.y)<.14?(gate>1.5?vec3(2.,1.,.3):vec3(.9,.065,.02)):vec3(.145,.014,.031)+vec3(.41,.14,.06)*frame;
  }
 }
 color=vec4(sqrt(tone(rgb)),1.);
}'''+w[end:]
    s=s[:a]+w+s[j:]
    # Never route deliberate inspection commands through motion resolution.
    s=s.replace('o=null; a=true; c.clear(); d=false;', 'o=null; a=false; c.clear(); d=false;')
    s=s.replace('a.view(next); p=xt(a.pose()); J(); u=true; z=true;', 'a.view(next); if(w&&b!==R)Y(R); F=0; p=xt(a.pose()); J(); u=true; z=false;')
    s=s.replace('b > 544 && Y(i ? 544 : 432)','b > 480 && Y(i ? 480 : 432)')
    return s

def portable(s):
    # The provider's WASM backend cannot sample a WebGL framebuffer. Retain physical cues
    # and the red passage with a locally generated surface material, even with WebGL disabled.
    k=s.index('function zt(A, e) {')
    p=s.index('var Jr =',k)
    a=s[k:p]
    a=a.replace('quality: i ? "native" : "gaussian-half"', 'quality: i||b>=640 ? "native" : "gaussian-half"')
    a=a.replace('light: { intensity: 0.86, sky: 0.27, fill: 0.32, specular: 0.094 }', 'light: { intensity: 0.86, sky: i ? .27 : .48, fill: i ? .32 : .42, specular: 0.094 }')
    a=a.replace('    g.animate?.(y, n, C, e.reduced());','''    if(!i && g.portalMaterials)n.draws[g.portalIndex].materialId=g.portalMaterials[m.gate];
    g.animate?.(y, n, C, e.reduced());''')
    a=a.replace('        let S = new Float32Array(24);','''        if(!i && g.portalIndex>=0 && n.draws[g.portalIndex]){
          g.portalMaterials=[n.draws[g.portalIndex].materialId];
          for(const stage of [1,2]){
            let picture=hi(128,256,(ctx,w,h)=>{
              const gradient=ctx.createRadialGradient(w/2,h/2,6,w/2,h/2,108);
              gradient.addColorStop(0,stage===2?"#fff3a5":"#e94921");
              gradient.addColorStop(1,"#241325");ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
              ctx.strokeStyle="#ffc9a586";ctx.lineWidth=1.6;
              for(let i=2;i<48;i+=5)ctx.strokeRect(i,i*2,w-2*i,h-4*i);
              ctx.fillStyle=stage===2?"#ffe4a8":"#b02921";
              ctx.fillRect(50,94,28,68);ctx.strokeStyle="#ffe5a6";ctx.strokeRect(50,94,28,68);
              ctx.fillStyle="#ffffd9";ctx.fillRect(73,129,3,5);
            });
            const key="threshold-"+stage;
            n.resources.push({id:key+"-art",kind:"texture",data:{...picture,filter:"bilinear"}},
              {id:key,kind:"material",data:{shading:"unlit",tint:[1,1,1],colorTexture:key+"-art"}});
            g.portalMaterials.push(key);
          }
        }
        let S = new Float32Array(24);''')
    return s[:k]+a+s[p:]
