function portalMap(c,eye=seamSpec.eye){
 const s=seamSpec,scale=s.scale;
 return {...c,x:c.x/scale,y:s.arrivalY+(c.y-eye)/scale,z:s.arrivalZ+(c.z-s.plane)/scale}
}
// Conservatively project the opening onto the fixed pixel grid. The five-pixel
// gutter covers AA, bilinear taps and rounding at the edges of the portal.
// If the opening straddles the eye plane, let WebGL clip it at full extent.
function portalScissor(mat,[radius,low,high],width,height){
 let left=width,right=0,bottom=height,top=0;
 for(const x of [-radius,radius])for(const y of [low,high]){
  const clip=i=>x*mat[i]+y*mat[4+i]+seamSpec.plane*mat[8+i]+mat[12+i];
  const w=clip(3);
  if(w<=.0001)return [0,0,width,height];
  const px=(1+clip(0)/w)*width*.5,py=(1+clip(1)/w)*height*.5;
  left=Math.min(left,Math.floor(px)-5);
  right=Math.max(right,Math.ceil(px)+5);
  bottom=Math.min(bottom,Math.floor(py)-5);
  top=Math.max(top,Math.ceil(py)+5);
 }
 left=Math.max(0,left);bottom=Math.max(0,bottom);
 right=Math.min(width,right);top=Math.min(height,top);
 return right>left&&top>bottom?[left,bottom,right-left,top-bottom]:null;
}

function spatialPass(gl){
 const prog=gl.createProgram(),tex=gl.createTexture();
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(prog,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 uniform mat4 projection;uniform vec4 box;out vec2 local;
 void main(){
 vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);local=p*2.-1.;
 gl_Position=projection*vec4(local.x*box.x,mix(box.y,box.z,p.y),box.w,1.);
 gl_Position.z=max(gl_Position.z*2.-gl_Position.w,-gl_Position.w*.9999);
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D view;uniform vec2 size;uniform int roundGate;
 in vec2 local;out vec4 outColor;
 void main(){
 if(roundGate==1 && length(local)>1.)discard;
 outColor=texture(view,vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y));
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const loc=Object.fromEntries(['view','roundGate','size','box','projection'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
 gl.useProgram(prog);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,width,height);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
 gl.uniform1i(loc.view,0);
 gl.uniform2f(loc.size,width,height);
 return (target,mat,bounds,circle)=>{
  gl.bindVertexArray(null);gl.useProgram(prog);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  // Room texture uploads always restore the default unpack orientation.
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,target);
  gl.uniform1i(loc.roundGate,+circle);
  gl.uniform4f(loc.box,...bounds,seamSpec.plane);
  gl.uniformMatrix4fv(loc.projection,false,mat);
  gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.CULL_FACE);
  gl.bindTexture(gl.TEXTURE_2D,null)
 }
}
