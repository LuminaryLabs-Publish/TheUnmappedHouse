// Build real, scale-aware UVs while the dimensions still describe local metres.
// Preserve all authored images (pictures, book pages, glass and badges).
function finishBox(size, surface, radius) {
 const positions=[],normals=[],uvs=[],indices=[], tile=fidelity.tiles[surface];
 const half=size.map(v=>v*.5), interior=half.map(v=>v-radius);
 const faces=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]];
 const axis=v=>v.findIndex(a=>a!==0);
 for(const normal of faces) {
   const U=normal[1]?[1,0,0]:ut([0,1,0],normal),V=ut(normal,U);
   const u=axis(U),v=axis(V),w=size[u],h=size[v],start=positions.length/3;
   const cuts=len=>radius?[-len/2,-len/2+radius,len/2-radius,len/2]:[-len/2,len/2];
   const rows=cuts(h),cols=cuts(w);
   for(const [row,b] of rows.entries())for(const [col,a] of cols.entries()){
     let p=normal.map((n,k)=>n*half[k]+U[k]*a+V[k]*b),N=normal;
     if(radius){
       const q=p.map((t,k)=>Math.sign(t)*Math.min(Math.abs(t),interior[k]));
       N=Qt(p.map((t,k)=>t-q[k]));
       p=q.map((val,k)=>val+radius*N[k])
     }
     // inverse transpose in the shared vertex shader reconstructs the metre normal.
     normals.push(...Qt(N.map((t,k)=>t*size[k])));
     positions.push(...p.map((n,k)=>n/size[k]));
     const x=p[u]*U[u],y=p[v]*V[v];
     if(tile){
       // Grain runs with the rail. Follow the longest face direction on wide boards.
       const rotate=(surface==="oak"||surface==="runner")&&h>w;
       let s=rotate?y:x,t=rotate?-x:y;
       uvs.push(.5+s/tile[0],.5-t/tile[1])
     }else uvs.push(.5+x/w,.5-y/h);
     if(row&&col){
       const i=start+row*cols.length+col,j=i-cols.length-1;
       indices.push(j,j+1,i,i,i-1,j)
     }
   }
 }
 return {positions,normals,uvs,indices,castsShadow:true,twoSidedShadow:true}
}
function formSpec(size,tex,c,lit){
 const min=Math.min(...size),max=Math.max(...size);
 if(min<1e-5)return null;
 let tile=tex?.tile;
 if(tile==='rug')tile=max/size.slice().sort((a,b)=>a-b)[1]>3?'runner':null;
 const soft=!lit&&min>=.032&&min<.34&&max<=2.35&&(!tex||tile==='oak')&&/@(wood|brass|porcelain|cloth|paint)$/.test(c);
 if(!soft&&!tile)return null;
 const radius=soft?Math.min(min*.116,fidelity.edgeRadius):0;
 return {tile,radius,key:[tile||'round',...size.map(n=>Math.round(n*1e5)),Number(soft)].join('-')}
}
function roomSun(side,width,house){
 const setup=so(side,width);
 if(house){
   setup.lightDirection=Qt([-.49,.77,-.54]);
   setup.shadowProjection=focusSun([5.5,.9,6.2],8.5,setup.lightDirection)
 }
 return setup
}
function focusSun(focus,radius,dir){
 return oo(focus.map((v,i)=>v+dir[i]*13),focus,1/radius,true)
}
function shadowTarget(gl,size){
 const depth=gl.createTexture(),frame=gl.createFramebuffer(),t=gl.TEXTURE_2D;
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(t,depth);
 gl.texStorage2D(t,1,gl.DEPTH_COMPONENT24,size,size);
 for(let arg of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(t,arg,gl.LINEAR);
 for(let arg of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(t,arg,gl.CLAMP_TO_EDGE);
 gl.texParameteri(t,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(t,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,t,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Incomplete miniature depth target");
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
 return {depth,frame,dispose(){gl.deleteTexture(depth);gl.deleteFramebuffer(frame)}}
}
// Resolve the final color after any depth-tested doorway. No history or temporal jitter.
function edgeFilter(gl){
 const prog=gl.createProgram(),tex=gl.createTexture(),T=gl.TEXTURE_2D;
 let w=0,h=0;
 gl.bindTexture(T,tex);
 gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(let e of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,e,gl.CLAMP_TO_EDGE);
 for(const [stage,source] of [[gl.VERTEX_SHADER,edgeVS],[gl.FRAGMENT_SHADER,edgeFS]]){
   const s=gl.createShader(stage);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(prog,s);gl.deleteShader(s)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 return {resolve(){
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,tex);
   if(w!==gl.drawingBufferWidth||h!==gl.drawingBufferHeight){
     w=gl.drawingBufferWidth;h=gl.drawingBufferHeight;gl.texImage2D(T,0,gl.RGB,w,h,0,gl.RGB,gl.UNSIGNED_BYTE,null)
   }
   gl.copyTexSubImage2D(T,0,0,0,0,0,w,h);
   gl.useProgram(prog);gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)
 },dispose(){gl.deleteProgram(prog);gl.deleteTexture(tex)}}
}

// Map world metres into the local depth projection for the nested home only.
function smallProjectionInverse(clip){
 const a=Array.from(clip);
 for(let k=0;k<12;k++)a[k]/=nestScale;
 for(let j=0;j<4;j++)a[12+j]-=a[j]*nestX+a[4+j]*nestY+a[8+j]*nestZ;
 return a
}

// Bake soft floor contacts from the actual local support geometry, separately for
// each home. Shadow maps still handle changes above the floor and moving props.
function groundMap(gl,resources,draws,world){
 const n=768,scale=n/48,pixels=new Uint8Array(n*n*2).fill(255),cache=new Map();
 for(const [index,d] of draws.entries()){
   if(world.moving.has(index)||d.transform[13]<-15)continue;
   const small=world.nest&&index>=world.nest.offset?1:0;
   let bounds=cache.get(d.geometryId);
   if(!bounds){
      const g=resources.get(d.geometryId).data;
      if(!g.castsShadow)continue;
      bounds=[0,0,0];
      for(let i=0;i<g.positions.length;i++)bounds[i%3]=Math.max(bounds[i%3],Math.abs(g.positions[i]));
      cache.set(d.geometryId,bounds)
   }
   const m=d.transform,s=small?nestScale:1;
   const [x,y,z]=[0,1,2].map(k=>(m[12+k]-(small?[nestX,nestY,nestZ][k]:0))/s);
   const [w,h,l]=[0,1,2].map(k=>(Math.abs(m[k])*bounds[0]+Math.abs(m[k+4])*bounds[1]+Math.abs(m[k+8])*bounds[2])/s);
   const gap=Math.max(0,y-h);
   if(gap>.17||h<.025||Math.min(w,l)<.009||y<.02||w*l>3.5)continue;
   const r=.093+gap*1.15+.041*Math.min(2,h*2),opacity=(.58-gap*2.25)*(h<.1?.75:1.);
   const a=x+22,b=z+15;
   for(let j=Math.max(0,Math.floor((b-l-r)*scale));j<Math.min(n,(b+l+r)*scale);j++){
     const dz=Math.max(0,Math.abs((j+.5)/scale-b)-l);
     for(let i=Math.max(0,Math.floor((a-w-r)*scale));i<Math.min(n,(a+w+r)*scale);i++){
       const dx=Math.max(0,Math.abs((i+.5)/scale-a)-w),f=Math.min(1,(dz*dz+dx*dx)/(r*r)),k=(j*n+i)*2+small;
       pixels[k]=Math.min(pixels[k],255*(1-opacity*(1-f)*(1-f)))
     }
   }
 }
 const t=gl.createTexture(),T=gl.TEXTURE_2D;
 gl.activeTexture(gl.TEXTURE5);gl.bindTexture(T,t);
 gl.texImage2D(T,0,gl.RG8,n,n,0,gl.RG,gl.UNSIGNED_BYTE,pixels);
 gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,p,gl.CLAMP_TO_EDGE);
 gl.generateMipmap(T);gl.activeTexture(gl.TEXTURE0);return t
}
// Batch in small static regions. Derive conservative world bounds from the mesh
// itself (rings and draped cloth are not unit boxes). Never cull an animated batch
// by its rest pose. The GL near clip used by this engine is 0, not -w.
function drawExtent(data,instances){
 const local=[0,0,0],v=data.positions;
 for(let i=0;i<v.length;i++)local[i%3]=Math.max(local[i%3],Math.abs(v[i]));
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<instances.length;i+=24)for(let j=0;j<3;j++){
   const k=i+j,delta=local[0]*Math.abs(instances[k])+local[1]*Math.abs(instances[k+4])+local[2]*Math.abs(instances[k+8])+.00075;
   min[j]=Math.min(min[j],instances[k+12]-delta);
   max[j]=Math.max(max[j],instances[k+12]+delta)
 }
 return {min,max}
}
function viewPlanes(m){
 const row=r=>[m[r],m[r+4],m[r+8],m[r+12]],w=row(3);
 const edge=(r,sign)=>w.map((x,i)=>x+sign*m[r+i*4]);
 return [edge(0,1),edge(0,-1),edge(1,1),edge(1,-1),row(2),edge(2,-1)]
}
function visibleBound(planes,{min,max}){
 for(const p of planes){
   let s=p[3];
   for(let j=0;j<3;j++)s+=p[j]*(p[j]<0?min[j]:max[j]);
   if(s<0)return false
 }
 return true
}
