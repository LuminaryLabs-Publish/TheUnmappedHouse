// Pane axes are gradients of the box UVs, expressed per world metre.
flat in vec3 paneU,paneV;
uniform highp sampler2DArray outside;
uniform float bedWeather;
const float rainZ[7]=float[7](@layers@);
vec3 rainPaint(vec3 v,vec3 normal,vec3 local,float unit,bool west){
 vec3 U=paneU*unit,V=paneV*unit;
 // Off-axis projection matches the painted composition at the authored sightline.
 // Small-room observers and large-room observers use the very same ray.
 vec3 anchor=abs(normal.z)>.75
     ?(normal.z<0.?vec3(0.,.32,1.94):vec3(0.,1.82,west?4.64:6.23))
     :vec3(0.,1.82,local.z);
 vec3 toHome=anchor-local;
 float a=dot(toHome,normal);
 vec2 centre=st-.5;
 vec2 homeOff=centre+vec2(dot(toHome,U),dot(toHome,V));
 if(a<.35){a=5.;homeOff=vec2(0.);}
 vec2 slope=-vec2(dot(v,U),dot(v,V))/max(dot(v,normal),.05);
 vec3 col=vec3(0.);
 for(int j=0;j<7;j++){
   float z=rainZ[j];
   vec2 pos=(centre+z*(slope+homeOff/a))/(1.+z/a);
   vec2 tap=vec2(.5)+pos*vec2(@extent@);
   // There is only one moon. Branches thin out beyond the painted margin.
   if(j==0)tap.x=clamp(tap.x,.002,.998);
   vec4 c=texture(outside,vec3(tap,float(j+(west&&textureSize(outside,0).z>7?7:0))));
   if(j==4||j==5)c*=1.-smoothstep(.43,.5,abs(tap.x-.5));
   if(j==6&&mod(bedWeather,2.)>.5)c*=.06;
   col=c.rgb+col*(1.-c.a);
 }
 if(bedWeather==1.)col*=vec3(.52,.61,.92);
 if(bedWeather==2.)col=mix(col,vec3(.47,.45,.63),.18);
 if(bedWeather==3.)col=mix(col*vec3(1.16,1.04,.94),vec3(.96,.79,.53),.21);
 return col;
}
