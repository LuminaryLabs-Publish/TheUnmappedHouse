   // Varnished wood, open weave, brushed metal and cool glazed ceramics.
   float rough=layer.x, metal=layer.y;
   float roughNoise=(grain-.5)*.11;
   vec3 wind=vec3(noise(floor(coord.zyx*228.)),noise(floor(coord.yxz*131.)),grain)-.5;
   if(finishId==1.){
     vec3 axis=abs(n.y)>.65?coord.zyx:coord.yxz;
     float band=axis.x*98.+1.35*sin(axis.y*5.+axis.z*2.)+.63*sin(axis.y*13.+axis.x*8.);
     float swirl=fibre(axis*vec3(18.,1.4,3.))*5.;
     float fibres=sin(band+swirl)+.33*sin(band*3.32+swirl);
     float line=mix(.16,fine,.94)*fibres;
     base*=vec3(1.)+line*vec3(.056,.075,.089);
     roughNoise+=line*.032;
     wind+=(abs(n.y)>.65?vec3(0.,0.,1.):vec3(0.,1.,0.))*line*.42;
   }else if(finishId==2.){
     vec2 cloth=sin(vec2(coord.x+coord.z,coord.y-coord.z)*365.);
     base*=1.+dot(cloth,vec2(.064,.051))*fine;
     wind.xy+=cloth*.62;
   }else if(finishId==3.){
     wind.x+=sin(coord.y*75.+coord.x*14.+clock*1.38)*.55;
   }else if(metal>.55){
     wind.y+=.7*sin(450.*coord.y+6.*coord.x);
     roughNoise+=.04*fine*wind.y;
   }
   rough=clamp(rough+roughNoise,.18,.985);
   n=normalize(n+wind*layer.z*fine);
   vec3 sp=(shadeClip*vec4(P+n*.012*objectScale,1.)).xyz;
   float occ=1.;
   if(west){
     occ=.27+.46*smoothstep(2.,7.6,coord.z);
   }else if(max(abs(sp.x),abs(sp.y))<.99){
     vec3 sc=vec3(sp.xy*.5+.5,sp.z-.00076);
     vec2 t=vec2(1.3)/vec2(textureSize(shadow,0));
     occ=.2*(texture(shadow,sc)+texture(shadow,sc+vec3(t.x,t.y,0.))+
             texture(shadow,sc+vec3(-t.x,t.y,0.))+texture(shadow,sc+vec3(t.x,-t.y,0.))+
             texture(shadow,sc-vec3(t,0.)));
   }
   float floorY=sat(coord.y*2.5);
   vec3 ambient=mix(vec3(.13,.086,.073),vec3(.245,.29,.424),n.y*.5+.5);
   float ao=1.;
   if(coord.y<.38){
     float ground=1.-smoothstep(.045,.38,coord.y);
     if(nestFrame.x==0.)for(int i=0;i<4;++i){
       vec4 shape=west?westFeet[i]:feet[i];
       float factor=footing(coord.xz-shape.xy,shape.zw,.51);
       ao*=mix(1.,.39+.61*factor,ground);
     }
     if(nestFrame.x>0.){
       vec2 pos=coord.xz;
       float soft=1.;
       soft*=.26+.74*footing(pos-vec2(0.,1.45),vec2(.719,.64),.28);
       soft*=.39+.61*footing(pos-vec2(2.51,2.053),vec2(.848,1.092),.41);
       soft*=.4+.6*footing(pos-vec2(1.23,1.21),vec2(.309,.333),.241);
       soft*=.38+.62*footing(pos-vec2(6.99,7.62),vec2(.50,.657),.31);
       soft*=.33+.67*footing(pos-vec2(9.,7.58),vec2(.5,1.19),.293);
       soft*=.38+.62*footing(pos-vec2(1.08,7.38),vec2(.68,.426),.385);
       soft*=.28+.72*footing(pos-vec2(4.75,1.418),vec2(.896,.383),.234);
       soft*=.49+.51*smoothstep(.04,.256,min(abs(pos.y-4.25),abs(pos.y-5.65)));
       ao*=mix(1.,soft,ground);
     }
   }
   vec3 indirect=ambient*(.65+.35*floorY);
   if(nestFrame.x>0.){
     if(west){
       indirect+=vec3(.185,.095,.054)*smoothstep(2.,7.6,coord.z)*(.5+.5*n.z);
     }else{
       indirect+=vec3(.069,.032,.015)*max(.0,-n.y);
     }
   }
   vec3 diffuse=indirect+vec3(.36,.57,.81)*sat(dot(key,n))*occ;
