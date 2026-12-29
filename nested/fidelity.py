"""Apply the house display adapter to the authored browser and validation entries."""
import json
def install(s,read):
 def sub(a,b):
  nonlocal s
  assert s.count(a)==1,(a[:70],s.count(a))
  s=s.replace(a,b)
 sub('function ht(A = 1,',"""
const fidelity="""+read("factories/fidelity.nexus")+""";
const edgeVS="#version 300 es\\nvoid main(){vec2 a=vec2(gl_VertexID<<1&2,gl_VertexID&2);gl_Position=vec4(a*2.-1.,0.,1.);}";
const edgeFS="""+json.dumps(read("edges.glsl"))+";\n"+read("finish.js")+'\nfunction ht(A = 1,')
 sub('l.repeat = [4.6, 2]; l.surface="paper";','l.tile="damask"; l.surface="paper";')
 sub('n.surface="cloth";h.surface="wood";','n.tile="rug";h.tile="oak";n.surface="cloth";h.surface="wood";')
 sub('let R = D?.repeat || [1, 1],','let spec=l==="box"&&formSpec([p,I,k],D,u,w), R = D?.repeat || [1, 1],')
 sub('b = [compact?"detail"+l:l,','b = spec?"box-"+spec.key+"-"+Number(w):[compact?"detail"+l:l,')
 sub('let L = yg(l, ...h, R,compact);','let L = spec?finishBox([p,I,k],spec.tile,spec.radius):yg(l, ...h, R,compact);')
 sub('let z = JSON.stringify(Z);','let z = kind+JSON.stringify(Z);')
 sub('A.dataset.delivery =','A.dataset.monarch=ct,A.dataset.delivery =')
 sub('sun: so(C.shell.side, i ? b : 400),','sun: roomSun(C.shell.side, i ? b : 400,!!g.nest),')
 sub('let e = br(A, fr),','''const quality=Monarch.createQualityProfile(fidelity.profiles[cpu?'software':innerWidth<850?'compact':'desktop']);
  const rig=Monarch.describeSceneLights(fidelity.lights).map(v=>Monarch.ambientLight(v));
  const edges=edgeFilter(A);
  A.canvas.dataset.quality=quality.id;
  let e = br(A, fr),''')
 sub('o = cpu?416:A.drawingBufferWidth>=1280?1024:768,','o = quality.shadows,')
 sub('let lastShadow=-1,','let shadowFloor=null,westMap=null,westMatrix=null; let lastShadow=-1,')
 sub('E = w.geometryId + "/" + R.colorTexture;', '''small=!!n.nest&&N>=n.nest.offset,
        size=small?nestScale:1,
        cell=n.moving.has(N)?"moving":Math.floor(w.transform[12]/(size*4.5))+","+Math.floor(w.transform[14]/(size*4.5)),
        E = w.geometryId + "/" + R.colorTexture+":"+Number(small)+":"+cell;''')
 sub('shape: w.geometryId.split("-")[0],','small,shape: w.geometryId.replace(/^west[.]/,"").split("-")[0],')
 sub('(M && !B.mesh.castsShadow) ||','(M && (!B.mesh.castsShadow || B.small!==(M===2))) ||')
 sub('in vec3 P;\nvoid main(){if(P.y>4.2)discard;}', '''in vec3 P;
uniform vec2 ceiling;
void main(){if(P.y>ceiling.x || P.y<ceiling.y) discard;}''')
 sub('k(t,N.shadowProjection,true);','''A.useProgram(t.program);
        A.uniform2f(t.ceiling,n.nest?2.89:4.2,-1.);
        k(t,N.shadowProjection,true);
        if(n.nest){
          westMap??=shadowTarget(A,o);
          westMatrix=focusSun([3.,.96,7.2],11.6,N.lightDirection);
          A.bindFramebuffer(A.FRAMEBUFFER,westMap.frame);
          A.clear(A.DEPTH_BUFFER_BIT);
          A.uniform2f(t.ceiling,nestY+2.89*nestScale,nestY-.09*nestScale);
          k(t,smallProjectionInverse(westMatrix),2);
        }''')
 sub('westFeet outside bedWeather"','westFeet outside bedWeather ceiling smallShadow smallClip lampHue skyHue ceilingHue exposure contacts ground rainTime"')
 sub('A.uniform3fv(w.key, N.lightDirection),','''A.uniform3fv(w.key, N.lightDirection),
        A.uniform3fv(w.skyHue,rig[0]),A.uniform3fv(w.lampHue,rig[1]),A.uniform3fv(w.ceilingHue,rig[2]),
        A.uniform1f(w.exposure,fidelity.exposure),
        A.uniform4fv(w.contacts,footprints),
        A.activeTexture(A.TEXTURE5),A.bindTexture(A.TEXTURE_2D,shadowFloor),A.uniform1i(w.ground,5),
        A.activeTexture(A.TEXTURE4),A.bindTexture(A.TEXTURE_2D,n.nest?westMap?.depth??a:a),
        A.uniform1i(w.smallShadow,4),A.uniformMatrix4fv(w.smallClip,false,westMatrix||N.shadowProjection),''')
 sub('A.deleteProgram(e.program),','edges.dispose(),westMap?.dispose(),A.deleteProgram(e.program),')
 sub('    configure(u) {','    resolve(){edges.resolve()},\n    configure(u) {')
 sub('d.submitFrame(S),e.portal?.(i,C,p.projection,y),','d.submitFrame(S),e.portal?.(i,C,p.projection,y),t?.resolve(),')
 sub('const nestScale=nest.scale','const footprints=new Float32Array([[0,1.45,.65,.62],...homePlan.obstacles].flat());\nconst nestScale=nest.scale')
 sub(":vec3(1.,.468,.167);",":lampHue;")
 sub("film*(.95+.1*grain)","film*exposure*(.959+.081*grain)")
 sub("const oldSky=exterior;","const oldSky=exterior, ground=groundMap(A,u,D,n);shadowFloor=ground;h.push(()=>A.deleteTexture(ground));")
 sub("(!cpu || refresh && (g-lastShadow>.46 || lastShadow<0 || g<lastShadow))","(refresh || g-lastShadow>(cpu?.24:.066) || lastShadow<0 || g<lastShadow)")
 sub('Math.min(4,A.getParameter(anisotropy.', 'Math.min(cpu?2:quality.lodBias?4:8,A.getParameter(anisotropy.')
 sub('float grain=mix(.5,noise(floor(coord*215.)),.26+.74*fine);','float grain=mix(.5,noise(floor(coord*215.)),.065+.935*fine);')
 sub('A.uniform1f(w.clock, g),','A.uniform1f(w.clock, g),A.uniform1f(w.rainTime,g),')
 sub('A.uniform1i(reflected.outside,3);','A.uniform1f(reflected.rainTime,g);A.uniform1i(reflected.outside,3);')
 sub("instances: F,","instances: F, bounds:N.animated?null:drawExtent(w,E),")
 sub("for (let B of l)\n      (M &&", """const planes=viewPlanes(D);
    let skipped=0,submitted=0;
    for (let B of l){
      if(B.bounds&&!visibleBound(planes,B.bounds)){skipped+=B.ids.length;continue}
      submitted+=B.ids.length;
      (M &&""")
 sub("B.ids.length,\n        ));","""B.ids.length,
        ));
    }
    if(u===e||u===i){
      A.canvas.dataset.visible=String(submitted);
      A.canvas.dataset.culled=String(skipped)
    }""")
 sub("if(cpu && (N.shape===", "if((cpu||quality.lodBias>0) && (N.shape===")
 sub("u===i?B.lite:B.full","(u===i||M||u===reflected)?B.lite:B.full")
 sub("u===i && B.lite ?", "(u===i||M||u===reflected) && B.lite ?")
 sub("R = i ? (w ? 960","R = e.preview&&e.previewWidth ? e.previewWidth : i ? (w ? 960")
 sub("w = D.width <= 480 && !n.nest ? i : e;","w = D.width <= 480 && !n.nest && !n.inspect ? i : e;")
 sub("field:!!C.countrySite","inspect:!!e.previewWidth,field:!!C.countrySite")
 return s
