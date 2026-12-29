function portalMap(c,eye=seamSpec.eye){
 const s=seamSpec,scale=s.scale;
 return {...c,x:c.x/scale,y:s.arrivalY+(c.y-eye)/scale,z:s.arrivalZ+(c.z-s.plane)/scale}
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
 const u=n=>gl.getUniformLocation(prog,n);
 return (target,mat,bounds,circle)=>{
  gl.bindVertexArray(null);gl.useProgram(prog);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,target);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);
  gl.uniform1i(u('view'),0);gl.uniform1i(u('roundGate'),+circle);
  gl.uniform2f(u('size'),gl.drawingBufferWidth,gl.drawingBufferHeight);
  gl.uniform4f(u('box'),...bounds,seamSpec.plane);gl.uniformMatrix4fv(u('projection'),false,mat);
  gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.CULL_FACE);
  gl.bindTexture(gl.TEXTURE_2D,null)
 }
}
