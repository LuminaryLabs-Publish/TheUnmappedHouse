   // Varnished wood, open weave, brushed metal and cool glazed ceramics.
   float rough=layer.x, metal=layer.y;
   float roughNoise=(grain-.5)*.11;
   // Broad satin highlights across a folded hem, softer at high incidence.
   if(finishId==2.){
     float nap=pow(1.-sat(dot(v,n)),3.);
     base=mix(base,base*vec3(1.21,1.14,1.09)+vec3(.012,.007,.005),nap);
   }
   vec3 wind=vec3(noise(floor(coord.zyx*228.)),noise(floor(coord.yxz*131.)),grain)-.5;
   if(finishId==1.){
     vec3 axis=abs(n.y)>.65?coord.zyx:coord.yxz;
     if(textured==1)axis=vec3(st.y*.32,st.x*1.28,0.);
     float band=axis.x*98.+1.35*sin(axis.y*5.+axis.z*2.)+.63*sin(axis.y*13.+axis.x*8.);
     float swirl=fibre(axis*vec3(18.,1.4,3.))*5.;
     float fibres=sin(band+swirl)+.33*sin(band*3.32+swirl);
     float line=fine*fibres;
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
   float curvature=min(.14,.22*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));
   rough=clamp(sqrt(pow(max(.02,rough+roughNoise*fine),2.)+curvature),.195,.985);
   n=normalize(n+wind*layer.z*fine);
   float bias=.00045+.00066*(1.-max(0.,dot(n,key)));
   vec3 sp=((west?smallClip:shadeClip)*vec4((west?coord:P)+n*.014,1.)).xyz;
   float occ=west?penumbra(smallShadow,sp,bias):penumbra(shadow,sp,bias);
   float floorY=sat(coord.y*2.5);
   vec3 ambient=mix(vec3(.13,.086,.073),ceilingHue,n.y*.5+.5);
   float ao=1.;
   vec2 uvGround=(coord.xz+vec2(22.,15.))/48.;
   vec2 support=texture(ground,uvGround).rg;
   ao*=mix(west?support.y:support.x,1.,smoothstep(.012,.24,coord.y));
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
       for(int j=0;j<20;++j){
         vec4 f=contacts[j];
         if(all(lessThan(abs(pos-f.xy),f.zw+.41)))soft*=.61+.39*footing(pos-f.xy,f.zw*.91,.26);
       }
       soft*=.68+.32*smoothstep(.02,.24,min(abs(pos.y-5.55),abs(pos.y-7.45)));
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
   vec3 diffuse=indirect+skyHue*sat(dot(key,n))*occ;
