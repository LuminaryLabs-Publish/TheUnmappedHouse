// A warm bounce under the wainscot, cool spill from the sash and
// short-range contact at the joints. Distance is always in local metres.
   vec3 indirect=ambient*(.62+.38*floorY);
   if(west&&coord.x< -1.05){
     float bay=abs(mod(coord.z-2.36,4.8)-2.4);
     float pool=1.-smoothstep(.1,2.5,bay+.12*abs(coord.y-1.85));
     indirect+=vec3(.31,.148,.055)*(.23+.74*pool)+vec3(.071,.089,.105);
   }
   if(nestFrame.x>0.&&coord.x>=-1.05){
     vec2 p=coord.xz;
     float nearPane=min(abs(p.y-.78),abs(p.y-11.95));
     indirect+=vec3(.08,.17,.32)*(1.-smoothstep(.25,2.9,nearPane))*(.64+.36*n.y);
     float dx=abs(mod(p.x-.74+2.675,5.35)-2.675);
     float pools=length(vec2(dx,p.y-6.49));
     pools=min(pools,min(length(p-vec2(1.18,10.118)),length(p-vec2(6.52,3.06))));
     float falloff=1.-smoothstep(.04,2.69,pools);
     indirect+=vec3(.38,.183,.08)*falloff*falloff*(.84+.38*n.y);
   }
   float under=smoothstep(.03,.46,coord.y)*(1.-smoothstep(.46,2.24,coord.y));
   indirect+=vec3(.083,.047,.021)*under*(1.-.67*n.y);
   float wash=1.-smoothstep(.3,3.7,abs(coord.x+2.08)+.46*abs(coord.z+2.65));
   indirect+=vec3(.025,.062,.10)*wash*sat(n.y-.35*n.z+.25);
   if(finishId==1.||finishId==6.){
      float bands=sin(213.*coord.y+2.7*sin(16.*coord.x+6.*coord.z));
      rough=clamp(rough+(.034*bands-.057)*fine,.3,.85);
      float a=fibre(coord*vec3(2.5,7.,1.9));
      base*=mix(vec3(.81,.74,.64),vec3(1.12,1.08,1.055),a);
      if(finishId==6.){
        vec2 panel=coord.zx*vec2(4.4,.586);
        panel.y+=floor(panel.x)*.345;
        vec2 uv=fract(panel), border=min(uv,1.-uv)/vec2(4.4,.586);
        float gap=min(border.x,border.y);
        float cut=1.-smoothstep(.0006,.004+footprint*.48,gap);
        float fade=1.-smoothstep(.003,.023,footprint);
        base*=.9+.14*noise(vec3(floor(panel),1.));
        base*=1.-cut*.63*fade;
        n=normalize(n+vec3(sign(uv.y-.5),0.,sign(uv.x-.5))*cut*fade*.17);
      }
   }
   if(finishId==2.){
     vec2 stitch=sin((vec2(coord.x+coord.z,coord.y-coord.z)*vec2(920.,863.)));
     float detail=1.-smoothstep(.001,.005,footprint);
     base*=1.+detail*(.092*stitch.x*stitch.y+.052*stitch.x);
   }
   if(nestFrame.x>0.&&!west){
     float nearCase=1.-smoothstep(.0,.28,abs(coord.z-2.109));
     float bevel=1.-smoothstep(.24,.313,abs(abs(coord.x)-.319));
     float raised=1.-smoothstep(.198,.283,abs(coord.y-1.196));
     if(coord.y>.76&&abs(coord.x)<.73&&n.z>.55)
        ao*=1.-nearCase*(1.-raised*bevel)*.18;
     if(coord.z<2.31&&coord.z>.83&&abs(coord.x)<.64&&coord.y<.71)
       ao*=.69+.31*smoothstep(.02,.25,.58-abs(coord.x));
   }
