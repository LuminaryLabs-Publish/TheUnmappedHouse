#version 300 es
precision highp float;
in vec3 P;
uniform vec2 ceiling;
void main(){if(P.y>ceiling.x || P.y<ceiling.y) discard;}
