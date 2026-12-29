// Pane axes are gradients of the box UVs, expressed per world metre.
flat in vec3 paneU,paneV;
uniform highp sampler2DArray outside;
uniform float bedWeather,rainTime;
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
 // Thin beads adhere to the glass. Only the sightline behind a bead bends.
 vec2 units=vec2(length(U),length(V));
 vec2 millimetres=(st-.5)/max(units,vec2(.01))*1000.;
 vec2 grid=millimetres/vec2(26.,79.);
 float lane=floor(grid.x);
 float seed=fract(sin(lane*135.49)*4358.);
 grid.y-=rainTime*(.096+seed*.178)+seed*23.;
 vec2 bead=(fract(grid)-.5)*vec2(1.,2.);
 bead.x+=.29*sin(floor(grid.y)*37.+lane);
 float opacity=(1.-smoothstep(.027,.13,length(bead)))*smoothstep(.35,.79,seed);
 opacity*=1.-smoothstep(.007,.022,max(length(dFdx(local)),length(dFdy(local))));
 if(mod(bedWeather,2.)>.5)opacity=0.;
 vec3 col=vec3(0.);
 for(int j=0;j<7;j++){
   float z=rainZ[j];
   vec2 pos=(centre+z*(slope+homeOff/a))/(1.+z/a);
   vec2 tap=vec2(.5)+pos*vec2(@extent@);
   if(j<6)tap+=bead*opacity*.055;
   if(j==4||j==5)tap.x+=.0018*(1.-smoothstep(.23,.68,tap.y))*sin(rainTime*.63+tap.y*9.+float(j));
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
 col=mix(col,col*.84+vec3(.27,.37,.48)*smoothstep(-.03,.089,-bead.y),opacity);
 float grazing=1.-abs(dot(v,normal));
 return col+vec3(.067,.084,.121)*grazing*grazing;
}
