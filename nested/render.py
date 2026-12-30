"""Assemble authored view controls, finishes and the room art library."""
def patch(s):
    s=camera(s)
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
        o=null; a=false; c.clear(); d=false;
      },
      update(m) {''')
    s=s.replace('m.target.matches("input")','m.target.matches("input,textarea,select,[contenteditable]")')
    return s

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
