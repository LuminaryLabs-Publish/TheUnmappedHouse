#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in mat4 world;
layout(location=7) in vec4 finish;
layout(location=8) in vec4 coating;
flat out vec4 layer;
flat out vec3 paneU,paneV;
uniform mat4 clip;
out vec3 P,N;
out vec2 st;
flat out vec4 tint;
void main(){
 P=(world*vec4(position,1.)).xyz;
 N=normalize(transpose(inverse(mat3(world)))*normal);
 st=uv;tint=finish;layer=coating;
 paneU=vec3(0.);paneV=vec3(0.);
 if(coating.w==4.||coating.w==12.){
   vec3 tangent=abs(normal.y)>.99?vec3(1.,0.,0.):cross(vec3(0.,1.,0.),normal);
   vec3 u=mat3(world)*tangent, down=mat3(world)*(-cross(normal,tangent));
   paneU=u/max(dot(u,u),.000001);paneV=down/max(dot(down,down),.000001);
 }
 gl_Position=clip*vec4(P,1.);
 gl_Position.z=gl_Position.z*2.-gl_Position.w;
}
