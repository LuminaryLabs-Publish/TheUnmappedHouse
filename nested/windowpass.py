import json
def install(s,read):
 def once(x,y):
  nonlocal s
  assert x in s,x
  s=s.replace(x,y,1)
 data=read('factories/rainwindow.nexus')
 spec=json.loads(data)
 assert len(spec['metres'])==len(spec['planes'])==7
 shader=read('window.glsl').replace('@layers@',','.join(str(float(z)) for z in spec['metres'])).replace('@extent@',','.join(str(p/f) for p,f in zip(spec['picture'],spec['extent'])))
 once('const nest=', 'const rainSpec='+data+';\n'+read('windows.js')+'\nconst nest=')
 start=s.index('  function g(p) {',s.index('function ca(A) {'))
 end=s.index('  // A local album',start)
 s=s[:start]+'  function g(p){return rainWindow(A,i,p,c)}\n'+s[end:]
 once('const roomCoatings={','const roomCoatings={rainWindow:[.28,.02,.02,4],')
 once('...bespoke.display,','...bespoke.display,panes:t.sky.planes,')
 once('nest:g.nest,portalIndex: g.portalIndex','panes:g.panes,nest:g.nest,portalIndex: g.portalIndex')
 once('silver nestFrame westLights westFeet','silver nestFrame westLights westFeet outside bedWeather')
 once('function wr(A) {','function wr(A) {\n  let exterior;')
 once('(A.activeTexture(A.TEXTURE0), A.bindTexture(A.TEXTURE_2D, null));','''exterior=outsideTexture(A,n.nest&&n.panes!==n.nest.panes?[n.panes,n.nest.panes]:[n.panes]);
    const oldSky=exterior;
    h.push(()=>A.deleteTexture(oldSky));
    (A.activeTexture(A.TEXTURE0), A.bindTexture(A.TEXTURE_2D, null));''')
 once('A.uniform4fv(w.feet, n.feet),','''A.uniform4fv(w.feet, n.feet),
        A.activeTexture(A.TEXTURE3),A.bindTexture(A.TEXTURE_2D_ARRAY,exterior),A.uniform1i(w.outside,3),A.uniform1f(w.bedWeather,n.journal?n.journal.time%4:0),''')
 once('flat out vec4 layer;', 'flat out vec4 layer;\nflat out vec3 paneU,paneV;')
 once('st=uv;tint=finish;layer=coating;', '''st=uv;tint=finish;layer=coating;
 paneU=vec3(0.);paneV=vec3(0.);
 if(coating.w==4.||coating.w==12.){
   vec3 tangent=abs(normal.y)>.99?vec3(1.,0.,0.):cross(vec3(0.,1.,0.),normal);
   vec3 u=mat3(world)*tangent, down=mat3(world)*(-cross(normal,tangent));
   paneU=u/max(dot(u,u),.000001);paneV=down/max(dot(down,down),.000001);
 }
 ''')
 once('// Room-local metres',shader+'\n// Room-local metres')
 once('vec3 paint=textured==1?', 'vec3 paint=finishId==4.?rainPaint(v,n,coord,objectScale,west):textured==1?')
 # Match the geometry reflected by the silvered glass. The reflected eye
 # shares the resident texture array and never needs its own copies.
 once('in vec2 st;\nflat in vec4 tint;\nuniform sampler2D image;', '''in vec2 st;
flat in vec4 tint;
flat in vec4 layer;
uniform vec3 eye,nestFrame;
uniform sampler2D image;
'''+shader)
 once('vec3 tex=textured==1?texture(image,st).rgb:vec3(1.);','''vec3 tex;
  if(layer.w==4.||layer.w==12.){
    bool west=layer.w>7.5;
    float unit=west?nestFrame.x:1.;
    vec3 coord=(P-(west?vec3(houseX,nestFrame.yz):vec3(0.)))/unit;
    vec3 v=normalize(eye-P);
    tex=rainPaint(v,dot(n,v)<0.?-n:n,coord,unit,west);
  }else tex=textured==1?texture(image,st).rgb:vec3(1.);''')
 once('A.uniform1i(reflected.image,0);','''A.uniform1i(reflected.image,0);
    A.uniform3f(reflected.eye,ex,ey,rz);
    A.uniform3f(reflected.nestFrame,n.nest?nestScale:0,nestY,nestZ);
    A.activeTexture(A.TEXTURE3);A.bindTexture(A.TEXTURE_2D_ARRAY,exterior);
    A.uniform1i(reflected.outside,3);A.uniform1f(reflected.bedWeather,n.journal?n.journal.time%4:0);''')
 return s
