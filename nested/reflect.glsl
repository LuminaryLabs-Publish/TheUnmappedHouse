#version 300 es
precision highp float;
uniform float portalLimit;
in vec3 P,N;
in vec2 st;
flat in vec4 tint;
flat in vec4 layer;
uniform vec3 eye,nestFrame;
uniform sampler2D image;
#include "window"
uniform int textured;
uniform vec4 lamps[6];
out vec4 color;
void main(){
  vec3 n=normalize(N);
  vec3 tex;
  if(layer.w==4.||layer.w==12.){
    bool west=layer.w>7.5;
    float unit=west?nestFrame.x:1.;
    vec3 coord=(P-(west?vec3(@houseX@,nestFrame.yz):vec3(0.)))/unit;
    vec3 v=normalize(eye-P);
    tex=rainPaint(v,dot(n,v)<0.?-n:n,coord,unit,west);
  }else tex=textured==1?texture(image,st).rgb:vec3(1.);
  vec3 light=vec3(.26,.285,.35);
  for(int i=0;i<6;i++){
    vec3 offset=lamps[i].xyz-P;
    float r2=dot(offset,offset);
    light+=abs(lamps[i].w)*(.07+max(dot(n,offset*inversesqrt(r2+.01)),0.))/
       (.71+r2)*(lamps[i].w<0.?vec3(.33,.52,.9):vec3(1.,.54,.28));
  }
  vec3 value=tint.rgb*tex*tex*(tint.w>.5?vec3(1.45):light);
  color=vec4(sqrt(value/(.49+value)),1.);
}
