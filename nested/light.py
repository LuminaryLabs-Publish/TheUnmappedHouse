from pathlib import Path
def shade(s):
 def once(a,b):
  nonlocal s
  assert a in s, a[:48]
  s=s.replace(a,b,1)
 once('(n(0, a / 2, 7.63,','(A.id!==1 && n(0, a / 2, 7.63,')
 once('portalIndex: g.portalIndex,','nest:g.nest,portalIndex: g.portalIndex,')
 once('(A.dataset.frame = c)', '(A.dataset.yaw = C.yaw),(A.dataset.pitch = C.pitch),(A.dataset.frame = c)')
 once('clip shadeClip eye key clock gate lamps feet textured image shadow silver','clip shadeClip eye key clock gate lamps feet textured image shadow silver nestFrame westLights westFeet')
 once('roomCoatings[kind]?.[3]??0],24*z+20);','(roomCoatings[kind]?.[3]??0)+(n.nest&&Z>=n.nest.offset?8:0)],24*z+20);')
 once('A.uniform4fv(w.feet, n.feet),','''A.uniform4fv(w.feet, n.feet),
        A.uniform3f(w.nestFrame,n.nest?nestScale:0,nestY,nestZ),
        n.nest && (A.uniform4fv(w.westLights,n.nest.lamps),A.uniform4fv(w.westFeet,n.nest.feet)),''')
 once('void main(){if(P.z>portalLimit) discard;\n vec3 v=eye-P;',Path('illumination.glsl').read_text())
 once('max(length(dFdx(P)),length(dFdy(P)))','max(length(dFdx(coord)),length(dFdy(coord)))')
 once('noise(floor(P*215.))','noise(floor(coord*215.))')
 start=s.index('   float rough=layer.x')
 end=s.index('   vec3 spec=vec3(0.);',start)
 s=s[:start]+Path('rough.glsl').read_text()+s[end:]
 a=s.index('   vec3 spec=vec3(0.);',start)
 b=s.index('      (qE =',a)
 span=s[a:b].replace('lamp=lamps[i]','lamp=west?westLights[i]:lamps[i]').replace('lamp.xyz-P','lamp.xyz-coord').replace('eye-lamp.xyz','ex-lamp.xyz').replace('layer.w==2.','finishId==2.').replace('vec4 lamp=lamps','vec4 lamp=lamps')
 span=span.replace('vec3 d=lamps[i].xyz-P;','vec4 lgt=west?westLights[i]:lamps[i];vec3 d=lgt.xyz-coord;').replace('lamps[i].w','lgt.w')
 span=span.replace('base*diffuse*(1.-.64*metal)','base*diffuse*(1.-.80*metal)*(1.-.3*fresnel)').replace('float dist=dot(delta,delta)+.015;', 'float dist=dot(delta,delta)+.034;').replace('float a2=rough*rough;', 'float a2=rough*rough;')
 span=span.replace('float nh=sat(dot(n,H));','float nh=sat(dot(n,H));float spread=a2+.024/(.15+dist);').replace('nh*nh*(a2-1.)','nh*nh*(spread-1.)').replace('D=a2/(3.14159','D=spread/(3.14159')
 span=span.replace('float fog=1.-exp(-.00142*distanceEye*distanceEye);','float fog=1.-exp(-.00142*pow(min(distanceEye,west?9.:50.),2.));')
 s=s[:a]+span+s[b:]
 once('w = D.width <= 480 ? i : e;', 'w = D.width <= 480 && !n.nest ? i : e;')
 # Release the previous WASM scene before staging the next independent room.
 once('await s, (h = C), (z = !1), a.enter(C)', 'await s, m && (m.nest||C.prepared?.display?.nest) && d.reset(), (h = C), (z = !1), a.enter(C)')
 once('A.dataset.delivery = i ? "webgl2" : "wasm"', 'A.dataset.pbr = i ? (g.nest?"dual-scale":"room"):"fallback",A.dataset.delivery = i ? "webgl2" : "wasm"')


 # A quiet material transition on focus instead of dropping BRDF terms on CPU movement.
 once('if(shadowDirty && w!==i) {','if(shadowDirty && w!==i && (!cpu || refresh && (g-lastShadow>.46 || lastShadow<0 || g<lastShadow))) { lastShadow=g;')
 once('let shadowDirty=false;', 'let lastShadow=-1,shadowDirty=false;')
 once('if(refresh){ I(M,B); c=u.revision; }','if(refresh){ lastShadow=-1;I(M,B); c=u.revision; }')
 once('let Q = Math.min(0.09, Math.max(0, (C - I) * 0.001));','''if(g?.nest && L()){l=requestAnimationFrame(x);return}
    let Q = Math.min(g?.nest ? .046 : .09, Math.max(0, (C-I)*.001));''')
 once('view(next){\n        if(!h||D)return;','view(next,glide=false){\n        if(!h||D)return;')
 once('a.view(next); if(w&&b!==R)Y(R); F=0;', '''a.view(next);
        if(w && glide && b>480)Y(i?480:432);
        if(w && !glide && b!==R)Y(R);
        F=glide?performance.now()+180:0;''')
 once('i.pitch=Dr(i.pitch,-1.42,1.42); i.fov=Dr(i.fov,22,88);','i.followTilt=next.followTilt||0; i.pitch=Dr(i.pitch,-1.42,1.42); i.fov=Dr(i.fov,22,88);')
 return s
