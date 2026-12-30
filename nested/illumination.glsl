// Room-local metres keep fibres and microfacets at the authored texel density.
// Each fragment has the same world-space clip, depth and light visibility.
uniform vec3 nestFrame,skyHue,lampHue,ceilingHue;
uniform float exposure;
uniform mat4 smallClip;
uniform highp sampler2DShadow smallShadow;
uniform sampler2D ground;
uniform vec4 contacts[20];
float penumbra(highp sampler2DShadow atlas, vec3 sp,float bias){
  vec3 sc=vec3(sp.xy*.5+.5,sp.z-bias);
  vec2 t=vec2(1.15)/vec2(textureSize(atlas,0));
  float a=texture(atlas,sc)*.32+.17*(texture(atlas,sc+vec3(t,0.))+texture(atlas,sc-vec3(t,0.))
    +texture(atlas,sc+vec3(t.x,-t.y,0.))+texture(atlas,sc+vec3(-t.x,t.y,0.)));
  return mix(a,1.,smoothstep(.89,.998,max(abs(sp.x),abs(sp.y))));
}
uniform vec4 westLights[6], westFeet[4];
float footing(vec2 q,vec2 b,float falloff){
  return smoothstep(0.,falloff,length(max(abs(q)-b,vec2(0.))));
}
float fibre(vec3 p){
  vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(noise(a),noise(a+vec3(1,0,0)),f.x),
                 mix(noise(a+vec3(0,1,0)),noise(a+vec3(1,1,0)),f.x),f.y),
             mix(mix(noise(a+vec3(0,0,1)),noise(a+vec3(1,0,1)),f.x),
                 mix(noise(a+vec3(0,1,1)),noise(a+vec3(1)),f.x),f.y),f.z);
}
void main(){
 #ifdef CLIP_ENTRANCE
 if(P.z>portalLimit)discard;
 #endif
 bool west=layer.w>7.5;
 float finishId=west?layer.w-8.:layer.w;
 float objectScale=west?nestFrame.x:1.;
 vec3 origin=west?vec3(@houseX@,nestFrame.y,nestFrame.z):vec3(0.);
 vec3 coord=(P-origin)/objectScale;
 vec3 ex=(eye-origin)/objectScale;
 vec3 v=ex-coord;
