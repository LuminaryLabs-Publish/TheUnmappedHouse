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
 sub('const nestScale=nest.scale','const footprints=new Float32Array([[0,1.45,.65,.62],...homePlan.obstacles].flat());\nconst nestScale=nest.scale')
 return s

def raster(read,offset):
 """Only layout constants and explicit shader includes vary by build."""
 rain=json.loads(read('factories/rainwindow.nexus'))
 parameters={
   '@layers@':','.join(str(float(z)) for z in rain['metres']),
   '@extent@':','.join(str(p/f) for p,f in zip(rain['picture'],rain['extent'])),
   '@houseX@':str(offset)
 }
 def shader(name):
  code=read(name+'.glsl')
  for key,value in parameters.items():code=code.replace(key,value)
  for line in code.splitlines():
   if line.lstrip().startswith('#include "'):
    code=code.replace(line,shader(line.split('"')[1]).rstrip())
  return code
 sources={name:shader(name) for name in ['vertex','room','shadow','reflect']}
 sources['reflection']=sources.pop('reflect')
 return ''.join('const '+name+'Shader='+json.dumps(source)+';\n' for name,source in sources.items())+"""
const portalShader=roomShader.replace("#version 300 es","#version 300 es\\n#define CLIP_ENTRANCE");
"""+read('raster.js')
