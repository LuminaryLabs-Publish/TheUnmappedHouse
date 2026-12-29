// Keep the original painted window composition at the reference eye.
// Each transparent layer continues beyond the frame so a sidestep uncovers new paint.
function rainWindow(room,rand,dusk,grain){
 const [W,H]=rainSpec.extent,[w,h]=rainSpec.picture;
 const sampling=typeof innerWidth!=="undefined" && innerWidth<720 ? .5 : .7;
 const pad=(W-w)/2;
 const planes=rainSpec.planes.map(()=>{
   const canvas=ga();
   canvas.width=W*sampling;canvas.height=H*sampling;
   const b=canvas.getContext('2d');
   b.setTransform(sampling,0,0,sampling,pad*sampling,(H-h)*.5*sampling);
   return b
 });
 const out=Ce(String(room.grain)+'/rain/overscan'), extra=()=>out.next();
 const sky=planes[0],wash=sky.createLinearGradient(0,0,0,h);
 wash.addColorStop(0,dusk?'#9c7163':'#182949');
 wash.addColorStop(.52,dusk?'#ffdea5':'#9bdaef');wash.addColorStop(1,'#395970');
 sky.fillStyle=wash;sky.fillRect(-pad,-H/2,W,2*H);
 sky.fillStyle='#fff9daaa';
 for(let n=0;n<200;n++)sky.fillRect(rand()*w,rand()*h*.55,rand()*3,2);
 for(let n=0;n<230;n++)sky.fillRect(n%2?-pad*extra():w+pad*extra(),extra()*h*.59-100,extra()*3,2);
 sky.fillStyle='#fff7cf';sky.shadowColor='#fffacd';sky.shadowBlur=55*sampling;
 sky.beginPath();sky.arc(412,176,71,0,7);sky.fill();sky.shadowBlur=0;
 for(let row=0;row<3;row++){
   const ctx=planes[row+1],ink=['#597897','#385571','#192941'][row];
   function house(col,random){
     const x=col*21,y=390+row*136+random()*110,peak=y-random()*130;
     ctx.fillStyle=ink;ctx.fillRect(x,y,44,H);
     ctx.beginPath();ctx.moveTo(x-8,y);ctx.lineTo(x+20,peak);ctx.lineTo(x+51,y);ctx.fill();
     if(random()>.5){
       ctx.fillStyle='#f6ba75';ctx.fillRect(x+6,y+16,8,14)
     }
     // Subdued panes on the newly revealed lower floors.
     for(let level=1;level<=6;level++){
       if(extra()<.43){
        ctx.fillStyle=extra()<.5?'#e2bc843e':'#101e313a';
        ctx.fillRect(x+6,y+16+40*level,8,13)
       }
     }
   }
   for(let k=-18;k<48;k++)house(k,k<0||k>=34?extra:rand)
 }
 function tree(ctx,x,y,a,length,order){
   const u=x+Math.cos(a)*length,v=y+Math.sin(a)*length;
   ctx.lineWidth=order*order*.35;ctx.lineCap='round';ctx.strokeStyle='#101d2e';
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
   if(order>1){
     tree(ctx,u,v,a-.55*rand(),length*.81,order-1);
     tree(ctx,u,v,a+.73*rand(),length*.74,order-1)
   }
 }
 tree(planes[5],-30,670,-1.19,120,9);
 tree(planes[4],653,640,-2.28,125,8);
 for(let layer of [4,5]){
   const trunk=planes[layer],x=layer===4?653:-30;
   trunk.beginPath();trunk.moveTo(x,660);
   trunk.bezierCurveTo(x,748,x+(x>0?55:-45),908,x,1160);
   trunk.lineWidth=layer===4?29:34;trunk.stroke()
 }
 const rain=planes[6];
 rain.strokeStyle='#e0faff47';rain.lineWidth=1.7;
 for(let n=0;n<450;n++){
   let x=rand()*w,y=rand()*h;
   rain.beginPath();rain.moveTo(x,y);rain.lineTo(x+2,y+4+rand()*34);rain.stroke()
 }
 if(room.depth%500<interiors.scope){
   // Pinned beads of water build up near the cooler edges of the glass.
   const fog=rain.createRadialGradient(w*.48,h*.43,110,w*.48,h*.43,538);
   fog.addColorStop(0,'#e7ecff00');fog.addColorStop(.67,'#c1d6eb07');fog.addColorStop(1,'#cfe1eb4a');
   rain.fillStyle=fog;rain.fillRect(0,0,w,h);
   for(let n=0;n<820;n++){
     const x=extra()*w,y=extra()*h,r=.48+extra()**3*3.1;
     if(x>99&&x<w-110&&y<h*.79&&extra()>.14)continue;
     rain.beginPath();rain.ellipse(x,y,r,r*1.47,-.07,0,6.283);
     rain.fillStyle='#21394c4c';rain.fill();
     rain.beginPath();rain.arc(x-r*.28,y-r*.75,.54*r,0,6.283);
     rain.fillStyle='#edffffb8';rain.fill()
   }
 }
 // Opaque fallback for the WASM raster. Each
 // NexusGL colour pass samples the transparent, independently projected layers.
 const plate=hi(w,h,(ctx,b,c)=>{
   for(const p of planes)ctx.drawImage(p.canvas,-pad,-(H-h)/2,W,H);
   grain(ctx,b,c,11)
 });
 plate.surface='rainWindow';
 plate.planes=planes.map(ctx=>ctx.canvas);
 return plate
}

// One mipmapped array per resident scene, including a separate sky for West Dormer.
function outsideTexture(gl,sets){
 const tex=gl.createTexture(),first=sets[0][0];
 const target=gl.TEXTURE_2D_ARRAY;
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(target,tex);
 const levels=1+Math.floor(Math.log2(Math.max(first.width,first.height)));
 gl.texStorage3D(target,levels,gl.RGBA8,first.width,first.height,sets.length*rainSpec.planes.length);
 const pm=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL),flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
 try{
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   let i=0;
   for(const set of sets)for(const p of set){
     gl.texSubImage3D(target,0,0,0,i++,first.width,first.height,1,gl.RGBA,gl.UNSIGNED_BYTE,p)
   }
   gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);
   gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.generateMipmap(target);
   gl.canvas.dataset.windowLayers=String(rainSpec.planes.length);
 }finally{
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);
   gl.activeTexture(gl.TEXTURE0)
 }
 return tex
}
