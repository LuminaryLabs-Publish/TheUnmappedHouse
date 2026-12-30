#version 300 es
precision highp float;
uniform float portalLimit;
in vec3 P,N;
in vec2 st;
flat in vec4 tint;
flat in vec4 layer;
uniform mat4 shadeClip;
uniform vec3 eye,key;
uniform vec4 lamps[6];
uniform vec4 feet[4];
uniform float clock,gate;
uniform sampler2D image;
uniform sampler2D silver;
uniform highp sampler2DShadow shadow;
uniform int textured;
out vec4 color;
float noise(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float sat(float a){return clamp(a,0.,1.);}
vec3 tone(vec3 v){return clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0.,1.);}
#include "window"
#include "illumination"

 float distanceEye=length(v);v/=distanceEye;
 vec3 n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 paint=finishId==4.?rainPaint(v,n,coord,objectScale,west):textured==1?texture(image,st).rgb:vec3(1.);
 vec3 base=tint.rgb*paint*paint;
 float footprint=max(length(dFdx(coord)),length(dFdy(coord)));
 float fine=1.-smoothstep(.002,.024,footprint);
 float grain=mix(.5,noise(floor(coord*215.)),.065+.935*fine);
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
   vec3 reflection=texture(silver,vec2(st.x,1.-st.y)).rgb;
   float shell=smoothstep(.35,.5,max(q.x,q.y));
   lit=corridor + reflection*reflection*vec3(.44,.55,.65)*(gate>.5?.51:1.)*(1.-shell*.36);
   lit+=vec3(.028,.051,.075)*pow(1.-abs(dot(n,v)),3.);
 }else if(tint.w>0.5){
   lit=base*(1.04+.037*sin(clock*2.8));
   if(textured==1){
     float seed=noise(vec3(floor(st.x*153.),5.,1.));
     float streak=fract(st.y*2.-clock*(.39+seed*.6)+seed*6.);
     lit+=vec3(.18,.32,.4)*smoothstep(.95,1.,streak)*step(.7,seed);
   }
 }else{
#include "rough"
   vec3 spec=vec3(0.);
   float nv=max(.05,dot(n,v));
   float a2=rough*rough; a2*=a2;
   float k=(rough+1.)*(rough+1.)*.125;
   vec3 f0=mix(vec3(.042),min(base,vec3(.96)),metal);
   vec3 env=mix(vec3(.32,.18,.11),vec3(.28,.48,.78),.5+.5*reflect(-v,n).y);
   vec3 fresnel=f0+(1.-f0)*pow(sat(1.-nv),5.);
   spec=env*fresnel*(1.-rough*.87)*(.42+.55*metal);
   for(int i=0;i<6;i++){
     vec4 lamp=west?westLights[i]:lamps[i];
     vec3 delta=lamp.xyz-coord;
     float dist=dot(delta,delta)+.034;
     vec3 l=delta*inversesqrt(dist);
     vec3 energy=lamp.w<0.?vec3(.34,.69,1.):lampHue;
     energy*=abs(lamp.w)*(.988+.012*sin(clock*3.+lamp.x))/(.5+dist);
     float ndl=sat(dot(l,n));
     diffuse+=energy*(ndl+.09);
     vec3 H=normalize(l+v);
     float nh=sat(dot(n,H));float spread=a2+.024/(.15+dist);
     float den=nh*nh*(spread-1.)+1.;
     float D=spread/(3.14159*den*den+.00001);
     float vis=.25/((nv*(1.-k)+k)*(ndl*(1.-k)+k));
     float vh=sat(dot(v,H));
     vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
     spec+=energy*min(vec3(.65),F*(D*vis))*ndl;
   }
   lit=(base*diffuse*(1.-.80*metal)*(1.-.3*fresnel)+spec)*ao;
   if(finishId==2.)lit+=base*rim*rim*.26;
   if(finishId==5.){
     vec3 glaze=reflect(-v,n);
     float sheen=pow(sat(dot(glaze,normalize(vec3(-.51,.63,.59)))),12.);
     lit+=vec3(.19,.27,.32)*sheen*(.27+.73*rim);
   }
   lit+=base*rim*rim*.093;
 }
 // Integrate a short pocket of suspended dust about each lamp, clipped to the first surface.
 for(int i=0;i<6;i++){
   vec4 lamp=west?westLights[i]:lamps[i]; if(abs(lamp.w)<.02)continue;
   vec3 toLight=ex-lamp.xyz;
   float depth=dot(toLight,v);
   vec3 miss=toLight-depth*v;
   float d2=dot(miss,miss);
   float vis=smoothstep(0.,.36,depth)*(1.-smoothstep(-.06,.37,depth-distanceEye));
   float warm=.055/(.08+d2)*(.93+.07*sin(clock*2.8+lamp.y));
   float cool=.062/(.68+d2);
   lit+=vis*abs(lamp.w)*(lamp.w<0.?vec3(.076,.18,.27)*cool:vec3(.17,.071,.021)*warm);
 }
 float fog=1.-exp(-.00142*pow(min(distanceEye,west?9.:50.),2.));
 vec3 film=mix(lit,vec3(.092,.129,.23),fog*.74);
 color=vec4(sqrt(tone(max(vec3(0.),film*exposure*(.959+.081*grain))))+(grain-.5)*.013,1.);
}
