// Raster extension for the NexusGL graphics language kit. No second scene graph.
// Opaque indexed instances share a VAO by mesh and texture. This surface owns its context.
const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in mat4 world;
layout(location=7) in vec4 finish;
uniform mat4 clip;
out vec3 P,N;
out vec2 st;
flat out vec4 tint;
void main(){
 P=(world*vec4(position,1.)).xyz;
 N=normalize(transpose(inverse(mat3(world)))*normal);
 st=uv;tint=finish;gl_Position=clip*vec4(P,1.);
 gl_Position.z=gl_Position.z*2.-gl_Position.w;
}`
const surface=`#version 300 es
precision highp float;
in vec3 P,N;
in vec2 st;
flat in vec4 tint;
uniform mat4 shadeClip;
uniform vec3 eye,key;
uniform vec4 lamps[6];
uniform vec4 feet[4];
uniform float clock,gate;
uniform sampler2D image;
uniform highp sampler2DShadow shadow;
uniform int textured;
out vec4 color;
float noise(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float sat(float a){return clamp(a,0.,1.);}
vec3 tone(vec3 v){return clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0.,1.);}
void main(){
 vec3 v=eye-P;
 float distanceEye=length(v);v/=distanceEye;
 vec3 n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 paint=textured==1?texture(image,st).rgb:vec3(1.);
 vec3 base=tint.rgb*paint*paint;
 float grain=noise(floor(P*215.));
 float rim=1.-abs(dot(v,n));
 vec3 lit;
 if(tint.w>1.5){
   // A recessed passage with a view-dependent vanishing point inside the gilt glass.
   vec2 ray=vec2(st.x-.5,.5-st.y);
   vec2 q=abs(ray);
   vec2 aim=vec2(-v.x*.21,-v.y*.09);
   float span=max(q.x,q.y);
   vec3 corridor=vec3(.014,.012,.037)+vec3(.061,.072,.11)*rim;
   if(gate>.5){
    for(int i=1;i<12;i++){
     float depth=float(i)*.071;
     vec2 a=abs(ray-aim*depth);
     float edge=abs(max(a.x,a.y)-.5*(1.-depth));
     corridor+=vec3(.42,.076,.043)*(1.-smoothstep(.001,.005,edge));
    }
    vec2 u=abs(ray-aim*.82);
    float door=max(u.x*1.3,u.y);
    corridor+=vec3(.31,.039,.018)*(.36/(door+.04)-.52);
    if(door<.137)corridor=gate>1.5?vec3(3.,1.8,.64):door>.124?vec3(1.9,.59,.16):vec3(.54,.029,.021);
    if(length((ray-aim*.82-vec2(.068,-.015))*vec2(.5,1.))<.009)corridor=vec3(2.,1.5,.18);
   }else corridor+=vec3(.06,.087,.132)*smoothstep(.55,.6,fract((ray.x+ray.y*3.+v.x)*.63));
   lit=corridor;
 }else if(tint.w>0.5){
   lit=base*(1.04+.037*sin(clock*2.8));
   if(textured==1){
     float seed=noise(vec3(floor(st.x*153.),5.,1.));
     float streak=fract(st.y*2.-clock*(.39+seed*.6)+seed*6.);
     lit+=vec3(.18,.32,.4)*smoothstep(.95,1.,streak)*step(.7,seed);
   }
 }else{
   vec3 sp=(shadeClip*vec4(P+n*.02,1.)).xyz;
   float occ=1.;
   if(max(abs(sp.x),abs(sp.y))<.995)occ=texture(shadow,vec3(sp.xy*.5+.5,sp.z-.00065));
   float floorY=sat(P.y*2.5);
   vec3 ambient=mix(vec3(.12,.074,.064),vec3(.21,.27,.44),n.y*.5+.5);
   float ao=1.;
   if(P.y<.16){
     for(int i=0;i<4;++i){
       vec4 shape=feet[i];
       vec2 delta=max(abs(P.xz-shape.xy)-shape.zw,vec2(0.));
       ao*=.32+.68*smoothstep(0.,.44,length(delta));
     }
   }
   vec3 indirect=ambient*(.55+.45*floorY);
   vec3 diffuse=indirect+vec3(.43,.64,.92)*sat(dot(key,n))*occ;
   vec3 spec=vec3(0.);
   float polish=textured==1?.24:.11;
   for(int i=0;i<6;i++){
     vec4 lamp=lamps[i];
     vec3 delta=lamp.xyz-P;
     float dist=dot(delta,delta)+.015;
     vec3 l=delta*inversesqrt(dist);
     vec3 energy=lamp.w<0.?vec3(.34,.69,1.):vec3(1.,.468,.167);
     energy*=abs(lamp.w)*(.988+.012*sin(clock*3.+lamp.x))/(.5+dist);
     float ndl=sat(dot(l,n));
     diffuse+=energy*(ndl+.09);
     float shine=sat(dot(n,normalize(l+v)));
     spec+=energy*pow(shine,42.)*ndl*(.042+polish*rim*rim);
   }
   lit=(base*diffuse+spec)*ao;
   lit+=base*rim*rim*.093;
 }
 float fog=1.-exp(-.00142*distanceEye*distanceEye);
 vec3 film=mix(lit,vec3(.092,.129,.23),fog*.74);
 color=vec4(sqrt(tone(max(vec3(0.),film*(.95+.1*grain))))+(grain-.5)*.013,1.);
}`
// Compact moving view on software devices. Keep the doorway, textures and orientation.
const movingSurface=surface.slice(0,surface.indexOf(' float grain='))+`
 float ndl=max(0.,dot(n,key));
 vec3 light=vec3(.28,.24,.32)+vec3(.34,.43,.62)*ndl;
 for(int i=0;i<6;i++){
  vec3 d=lamps[i].xyz-P;
  float energy=abs(lamps[i].w)/(.85+dot(d,d));
  light+=energy*(lamps[i].w<0.?vec3(.2,.38,.69):vec3(.59,.22,.056));
 }
 vec3 rgb=base*(tint.w>.5?vec3(1.7):light);
 if(tint.w>1.5&&gate>.5){
  vec2 q=abs(st-.5);
  rgb=max(q.x*1.32,q.y)<.14?(gate>1.5?vec3(2.,1.,.3):vec3(.9,.065,.02)):vec3(.15,.018,.034);
 }
 color=vec4(sqrt(rgb/(.56+rgb)),1.);
}`
const caster=`#version 300 es
precision highp float;
in vec3 P;
void main(){if(P.y>4.2)discard;}`

function pipeline(gl,fragment){
 const program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,source);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 const uniform=name=>gl.getUniformLocation(program,name)
 return {program,...Object.fromEntries('clip shadeClip eye key clock gate lamps feet textured image shadow'.split(' ').map(name=>[name,uniform(name)]))}
}
export function gpu(gl){
 const full=pipeline(gl,surface),fast=pipeline(gl,movingSurface),depth=pipeline(gl,caster)
 const side=768,atlas=gl.createTexture(),target=gl.createFramebuffer()
 // A depth comparison texture must never also be the default colour sampler.
 gl.activeTexture(gl.TEXTURE1)
 gl.bindTexture(gl.TEXTURE_2D,atlas)
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,side,side)
 const set=(name,value)=>gl.texParameteri(gl.TEXTURE_2D,name,value)
 for(const x of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])set(x,gl.LINEAR)
 for(const x of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])set(x,gl.CLAMP_TO_EDGE)
 set(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);set(gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
 gl.bindFramebuffer(gl.FRAMEBUFFER,target)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,atlas,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('NexusGL shadow buffer')
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
 let revision=-1,groups=[],release=[],environment,seconds=0
 function buffer(type,data){
  const handle=gl.createBuffer();gl.bindBuffer(type,handle);gl.bufferData(type,data,gl.STATIC_DRAW)
  release.push(()=>gl.deleteBuffer(handle))
  return handle
 }
 function field(i,size,stride,offset,step=0){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,stride*4,offset*4)
  gl.vertexAttribDivisor(i,step)
 }
 function upload(resources,draws){
  release.forEach(fn=>fn());release=[];groups=[]
  const tex=new Map(),batches=new Map()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D,null)
  for(const {id,kind,data} of resources.values())if(kind==='texture'){
   const t=gl.createTexture();tex.set(id,t);release.push(()=>gl.deleteTexture(t))
   gl.bindTexture(gl.TEXTURE_2D,t)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,data.width,data.height,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(data.rgba))
   gl.generateMipmap(gl.TEXTURE_2D);set(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  }
  for(const [i,draw] of draws.entries()){
   const m=resources.get(draw.materialId).data,g=resources.get(draw.geometryId).data
   const key=draw.geometryId+'/'+m.colorTexture
   if(!batches.has(key))batches.set(key,{ids:[],mesh:g,texture:tex.get(m.colorTexture),animated:false})
   const batch=batches.get(key)
   batch.ids.push(i)
   if(environment.moving.has(i))batch.animated=true
  }
  for(const batch of batches.values()){
   const {mesh:g,ids}=batch,vao=gl.createVertexArray()
   gl.bindVertexArray(vao);release.push(()=>gl.deleteVertexArray(vao))
   for(const [i,arr] of [g.positions,g.normals,g.uvs].entries()){
    buffer(gl.ARRAY_BUFFER,new Float32Array(arr));field(i,i===2?2:3,0,0)
   }
   buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.indices))
   const packed=new Float32Array(ids.length*20)
   ids.forEach((id,j)=>{
    const d=draws[id],m=resources.get(d.materialId).data
    packed.set(d.transform,20*j);packed.set(m.tint,20*j+16);packed[20*j+19]=id===environment.portalIndex?2:Number(m.shading==='unlit')
   })
   const instances=buffer(gl.ARRAY_BUFFER,packed)
   for(let i=0;i<5;i++)field(i+3,4,20,4*i,1)
   groups.push({...batch,instances,packed,vao,count:g.indices.length})
  }
  groups.reverse()
  gl.bindVertexArray(null)
 }
 function render(pass,clip,shadow){
  gl.useProgram(pass.program)
  gl.uniformMatrix4fv(pass.clip,false,clip)
  for(const group of groups){
   if(shadow&&!group.mesh.castsShadow)continue
   gl.bindVertexArray(group.vao)
   if(!shadow){
    gl.uniform1i(pass.textured,group.texture?1:0)
    if(group.texture)gl.bindTexture(gl.TEXTURE_2D,group.texture)
   }
   gl.drawElementsInstanced(gl.TRIANGLES,group.count,gl.UNSIGNED_INT,0,group.ids.length)
  }
  gl.bindVertexArray(null)
 }
 return {
  configure(env){
   // Clear unused contact shadows between scenes, including rooms with no props.
   const feet=new Float32Array(16).fill(-1000)
   feet.set(env.feet.subarray(0,16))
   environment=env
   environment.feet=feet
  },
  tick(t){seconds=t},
  submit(packet){
   const {frame,resources,draws}=packet,{view}=frame,main=frame.width<=480?fast:full
   if(packet.revision!==revision){
    upload(resources,draws);revision=packet.revision
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,side,side)
    gl.clear(gl.DEPTH_BUFFER_BIT);render(depth,view.shadowProjection,true)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   for(const group of groups)if(group.animated){
    group.ids.forEach((id,j)=>{if(environment.moving.has(id))group.packed.set(draws[id].transform,20*j)})
    gl.bindBuffer(gl.ARRAY_BUFFER,group.instances);gl.bufferSubData(gl.ARRAY_BUFFER,0,group.packed)
   }
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
   gl.clearColor(.025,.036,.075,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.useProgram(main.program)
   gl.uniform3fv(main.eye,view.camera);gl.uniform3fv(main.key,view.lightDirection)
   gl.uniform4fv(main.lamps,environment.lamps);gl.uniform4fv(main.feet,environment.feet)
   gl.uniform1f(main.clock,seconds);gl.uniform1f(main.gate,environment.gate);gl.uniformMatrix4fv(main.shadeClip,false,view.shadowProjection)
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform1i(main.shadow,1)
   gl.activeTexture(gl.TEXTURE0);gl.uniform1i(main.image,0)
   render(main,view.projection,false)
  },
  invalidate(){revision=-1},
  dispose(){release.forEach(fn=>fn());gl.deleteProgram(full.program);gl.deleteProgram(fast.program);gl.deleteProgram(depth.program);gl.deleteFramebuffer(target);gl.deleteTexture(atlas)}
 }
}
