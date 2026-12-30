// Link only the programs used by this view. Uniform lookup stays outside the frame loop.
function linkRoomShader(gl,fragmentSource){
  const program=gl.createProgram();
  for(const [stage,source] of [[gl.VERTEX_SHADER,vertexShader],[gl.FRAGMENT_SHADER,fragmentSource]]){
    const shader=gl.createShader(stage);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const result={program};
  for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
    const name=gl.getActiveUniform(program,i).name.replace(/\[0\]$/,"");
    result[name]=gl.getUniformLocation(program,name);
  }
  return result;
}

function createHouseRaster(gl, cpu) {
  let exterior;
  const quality=Monarch.createQualityProfile(fidelity.profiles[cpu?'software':innerWidth<850?'compact':'desktop']);
  const rig=Monarch.describeSceneLights(fidelity.lights).map(v=>Monarch.ambientLight(v));
  const edges=edgeFilter(gl);
  gl.canvas.dataset.quality=quality.id;
  // Only the renderer behind a doorway cuts fragments at its entrance.
  // A solid foreground lets depth testing reject hidden work before shading.
  const main=linkRoomShader(gl,gl.canvas.limitZ?portalShader:roomShader);
  const depthProgram=linkRoomShader(gl,shadowShader);
  const size=quality.shadows;
  const sunMap=shadowTarget(gl,size);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  const parameter=(property,value)=>gl.texParameteri(gl.TEXTURE_2D,property,value);
  const reflected=linkRoomShader(gl,reflectionShader);
  const width=176,height=384, silver=gl.createTexture(), holder=gl.createFramebuffer(), depth=gl.createRenderbuffer();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D,silver);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,width,height);
  for(const property of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])parameter(property,gl.LINEAR);
  for(const property of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])parameter(property,gl.CLAMP_TO_EDGE);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height);
  gl.bindFramebuffer(gl.FRAMEBUFFER,holder);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,silver,0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  const reflectionOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  gl.activeTexture(gl.TEXTURE0);
  let shadowFloor=null,westMap=null,westMatrix=null; let priorEye=null, lastReflection=-1, reflectedRevision=-1;
  function reflect(pane,view,rev){
    if(!pane||!reflectionOK)return;
    const tr=pane.transform, [ex,ey,ez]=view.camera;
    const px=tr[12],py=tr[13],pz=tr[14]+tr[10]*.5;
    const dist=ez-pz, rz=pz-dist;
    if(dist<=.1)return;
    const cam=view.projection;
    const project=(i)=>px*cam[i]+py*cam[i+4]+pz*cam[i+8]+cam[i+12];
    if(project(3)<0||Math.abs(project(0))>project(3)+4||Math.abs(project(1))>project(3)+6)return;
    if(rev===reflectedRevision&&priorEye&&Math.hypot(ex-priorEye[0],ey-priorEye[1],ez-priorEye[2])<.002&&
      settings.gate===priorEye[3]&&Math.abs(time-lastReflection)<.29)return;
    priorEye=[ex,ey,ez,settings.gate];reflectedRevision=rev;lastReflection=time;
    const sx=2*dist/tr[0],sy=2*dist/tr[5],dx=2*(ex-px)/tr[0],dy=2*(ey-py)/tr[5];
    const near=dist+.29,far=dist+68, dz=far/(far-near);
    const clip=[sx,0,0,0,0,sy,0,0,dx,dy,dz,1,-sx*ex-dx*rz,-sy*ey-dy*rz,-dz*(rz+near),-rz];
    gl.bindFramebuffer(gl.FRAMEBUFFER,holder);
    gl.viewport(0,0,width,height);
    gl.clearColor(.035,.047,.082,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(reflected.program);
    gl.uniform1i(reflected.image,0);
    gl.uniform3f(reflected.eye,ex,ey,rz);
    gl.uniform3f(reflected.nestFrame,settings.nest?nestScale:0,nestY,nestZ);
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,exterior);
    gl.uniform1f(reflected.rainTime,time);gl.uniform1i(reflected.outside,3);gl.uniform1f(reflected.bedWeather,settings.journal?settings.journal.time%4:0);
    gl.uniform4fv(reflected.lamps,settings.lamps);
    gl.activeTexture(gl.TEXTURE0); gl.cullFace(gl.FRONT);
    drawBatches(reflected,clip);
    gl.cullFace(gl.BACK); gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  let revision=-1, batches=[], animated=[], sceneDisposers=[], settings, time=0;
  const aniso=gl.getExtension("EXT_texture_filter_anisotropic");
  const samples=aniso?Math.min(cpu?2:quality.lodBias?4:8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1;
  function buffer(target,data,dynamic=false){
    const id=gl.createBuffer();
    gl.bindBuffer(target,id);
    gl.bufferData(target,data,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    sceneDisposers.push(()=>gl.deleteBuffer(id));
    return id;
  }
  function attribute(location,channels,stride,offset,divisor=0){
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location,channels,gl.FLOAT,false,stride*4,offset*4);
    gl.vertexAttribDivisor(location,divisor);
  }
  function meshBuffers(mesh,shape){
    const attributes=[mesh.positions,mesh.normals,mesh.uvs].map(values=>
      buffer(gl.ARRAY_BUFFER,new Float32Array(values)));
    const compact=mesh.positions.length/3<65535;
    const Index=compact?Uint16Array:Uint32Array;
    const indexType=compact?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
    const full=buffer(gl.ELEMENT_ARRAY_BUFFER,new Index(mesh.indices));
    let lite=null,liteCount=0;
    // Only secondary shadow and reflection views use the compact index set.
    if((cpu||quality.lodBias>0)&&(shape==="sphere"||shape==="ring")){
      const short=[];
      const [cols,rows,step]=shape==="sphere"?[16,10,2]:[36,6,3];
      for(let row=0;row<rows;row+=2){
        for(let col=0;col<cols;col+=step){
          const prev=row*(cols+1)+col,next=prev+2*(cols+1);
          if(row||shape!=="sphere")short.push(prev,prev+step,next+step);
          if(row+2<rows||shape!=="sphere")short.push(next+step,next,prev);
        }
      }
      lite=buffer(gl.ELEMENT_ARRAY_BUFFER,new Index(short));
      liteCount=short.length;
    }
    return {attributes,indexType,full,lite,liteCount,count:mesh.indices.length};
  }
  function releaseScene(){
    for(const dispose of sceneDisposers)dispose();
    batches=[];animated=[];sceneDisposers=[];
  }
  function upload(resources,draws){
    releaseScene();
    const textures=new Map(), groups=new Map(), geometry=new Map();
    const panes=settings.nest&&settings.panes!==settings.nest.panes?
      [settings.panes,settings.nest.panes]:[settings.panes];
    exterior=outsideTexture(gl,panes);
    shadowFloor=groundMap(gl,resources,draws,settings);
    sceneDisposers.push(()=>{gl.deleteTexture(shadowFloor);gl.deleteTexture(exterior)});
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,null);
    for(const {id,kind,data} of resources.values()){
      if(kind!=="texture")continue;
      const texture=gl.createTexture();
      textures.set(id,texture);
      sceneDisposers.push(()=>gl.deleteTexture(texture));
      const bytes=ArrayBuffer.isView(data.rgba)
        ?new Uint8Array(data.rgba.buffer,data.rgba.byteOffset,data.rgba.byteLength):new Uint8Array(data.rgba);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,data.width,data.height,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      gl.generateMipmap(gl.TEXTURE_2D);
      parameter(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,samples);
    }
    for(const [index,draw] of draws.entries()){
      const material=resources.get(draw.materialId).data;
      const mesh=resources.get(draw.geometryId).data;
      const small=!!settings.nest&&index>=settings.nest.offset;
      const stride=4.5*(small?nestScale:1);
      const moving=settings.moving.has(index);
      const cell=moving?"moving":Math.floor(draw.transform[12]/stride)+","+Math.floor(draw.transform[14]/stride);
      const key=draw.geometryId+"/"+material.colorTexture+":"+Number(small)+":"+cell;
      if(!groups.has(key))groups.set(key,{
        ids:[],mesh,small,shape:draw.geometryId.replace(/^west[.]/,"").split("-")[0],
        texture:textures.get(material.colorTexture),moving
      });
      groups.get(key).ids.push(index);
    }
    // gl geometry can appear in many cells with different materials. Upload once.
    for(const group of groups.values()){
      const {mesh,ids}=group;
      const vao=gl.createVertexArray();
      gl.bindVertexArray(vao);
      sceneDisposers.push(()=>gl.deleteVertexArray(vao));
      if(!geometry.has(mesh))geometry.set(mesh,meshBuffers(mesh,group.shape));
      const gpu=geometry.get(mesh);
      gpu.attributes.forEach((id,i)=>{
        gl.bindBuffer(gl.ARRAY_BUFFER,id);
        attribute(i,i===2?2:3,0,0);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gpu.full);
      const packed=new Float32Array(ids.length*24);
      ids.forEach((id,i)=>{
        const draw=draws[id], material=resources.get(draw.materialId).data;
        const kind=draw.materialId.split("@")[1];
        packed.set(draw.transform,i*24);
        packed.set(material.tint,i*24+16);
        packed[i*24+19]=id===settings.portalIndex?2:Number(material.shading==="unlit");
        packed.set([material.roughness??.64,material.metallic??.04,material.normalStrength??.02,
          (roomCoatings[kind]?.[3]??0)+(group.small?8:0)],i*24+20);
      });
      const instances=buffer(gl.ARRAY_BUFFER,packed,group.moving);
      for(let i=0;i<6;i++)attribute(i+3,4,24,4*i,1);
      const batch={...group,instances,bounds:group.moving?null:drawExtent(mesh,packed),
        packed:group.moving?packed:null,vao,gpu,usingLite:false};
      batches.push(batch);
      if(group.moving)animated.push(batch);
    }
    batches.reverse();
    gl.canvas.dataset.meshUploads=geometry.size;
    gl.canvas.dataset.batches=batches.length;
    gl.bindVertexArray(null);
  }

  function drawBatches(program,projection,shadow=0,eye=null){
    gl.useProgram(program.program);
    gl.uniformMatrix4fv(program.clip,false,projection);
    const planes=viewPlanes(projection);
    const primary=program===main;
    // From the outer room only the hall is visible through the cabinet. Its right
    // turn hides the miniature house. Retain every batch touching the corridor.
    const beforeHall=primary&&settings.nest&&eye[2]>=nest.lip;
    const farJamb=beforeHall?nestX+homePlan.envelope[0]*nestScale:Infinity;
    let skipped=0,submitted=0,previousTexture=null,textured=-1;
    for(const batch of batches){
      if(shadow&&(!batch.mesh.castsShadow||batch.small!==(shadow===2)))continue;
      const bounds=batch.bounds;
      if(bounds&&(!visibleBound(planes,bounds)||(batch.small&&bounds.min[0]>farJamb))){
        skipped+=batch.ids.length;
        continue;
      }
      submitted+=batch.ids.length;
      gl.bindVertexArray(batch.vao);
      const {gpu,texture}=batch;
      const lite=!!gpu.lite&&!primary;
      if(lite!==batch.usingLite){
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,lite?gpu.lite:gpu.full);
        batch.usingLite=lite;
      }
      if(!shadow){
        const mode=texture?1:0;
        if(textured!==mode){gl.uniform1i(program.textured,mode);textured=mode}
        if(texture&&previousTexture!==texture){
          gl.bindTexture(gl.TEXTURE_2D,texture);
          previousTexture=texture;
        }
      }
      gl.drawElementsInstanced(gl.TRIANGLES,lite?gpu.liteCount:gpu.count,gpu.indexType,0,batch.ids.length);
    }
    if(primary){
      gl.canvas.dataset.visible=submitted;
      gl.canvas.dataset.culled=skipped;
    }
    gl.bindVertexArray(null);
  }
  return {
    resolve(){edges.resolve();if(gl.canvas.portalRect)gl.disable(gl.SCISSOR_TEST)},
    configure(next) {
      const feet=new Float32Array(16).fill(-1e3);
      feet.set(next.feet.subarray(0,16));
      settings=next;
      settings.feet=feet;
      priorEye=null;
      revision=-1;
    },
    tick(seconds){time=seconds},
    submit({frame,resources,draws,revision:nextRevision}){
      const {view}=frame;
      const fresh=nextRevision!==revision;
      if(fresh){upload(resources,draws);revision=nextRevision}
      let sunChanged=fresh, westChanged=fresh;
      for(const group of animated){
        let low=Infinity, high=0;
        for(let index=0;index<group.ids.length;index++){
          const tr=draws[group.ids[index]].transform,offset=index*24;
          for(let j=0;j<16;j++){
            if(group.packed[offset+j]!==Math.fround(tr[j])){
              low=Math.min(low,offset);high=offset+16;
              group.packed.set(tr,offset);
              if(group.mesh.castsShadow){
                if(group.small)westChanged=true;
                else sunChanged=true;
              }
              break;
            }
          }
        }
        if(low<high){
          gl.bindBuffer(gl.ARRAY_BUFFER,group.instances);
          gl.bufferSubData(gl.ARRAY_BUFFER,low*4,group.packed,low,high-low);
        }
      }
      if(sunChanged||westChanged){
        gl.viewport(0,0,size,size);
        gl.useProgram(depthProgram.program);
        if(sunChanged){
          gl.bindFramebuffer(gl.FRAMEBUFFER,sunMap.frame);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.uniform2f(depthProgram.ceiling,settings.nest?2.89:4.2,-1.);
          drawBatches(depthProgram,view.shadowProjection,1);
        }
        if(settings.nest&&westChanged){
          westMap??=shadowTarget(gl,size);
          westMatrix=focusSun([3.,.96,7.2],11.6,view.lightDirection);
          gl.bindFramebuffer(gl.FRAMEBUFFER,westMap.frame);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.uniform2f(depthProgram.ceiling,nestY+2.89*nestScale,nestY-.09*nestScale);
          drawBatches(depthProgram,smallProjectionInverse(westMatrix),2);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      }
      reflect(draws[settings.portalIndex],view,revision);
      if(gl.canvas.portalRect){
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(...gl.canvas.portalRect);
      }
      (gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight),
        gl.clearColor(0.025, 0.036, 0.075, 1),
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT),
        gl.useProgram(main.program),gl.uniform1f(main.portalLimit,gl.canvas.limitZ||100.),
        gl.uniform3fv(main.eye, view.camera),
        gl.uniform3fv(main.key, view.lightDirection),
        gl.uniform3fv(main.skyHue,rig[0]),gl.uniform3fv(main.lampHue,rig[1]),gl.uniform3fv(main.ceilingHue,rig[2]),
        gl.uniform1f(main.exposure,fidelity.exposure),
        gl.uniform4fv(main.contacts,footprints),
        gl.activeTexture(gl.TEXTURE5),gl.bindTexture(gl.TEXTURE_2D,shadowFloor),gl.uniform1i(main.ground,5),
        gl.activeTexture(gl.TEXTURE4),gl.bindTexture(gl.TEXTURE_2D,settings.nest?westMap?.depth??sunMap.depth:sunMap.depth),
        gl.uniform1i(main.smallShadow,4),gl.uniformMatrix4fv(main.smallClip,false,westMatrix||view.shadowProjection),
        gl.uniform4fv(main.lamps, settings.lamps),
        gl.uniform4fv(main.feet, settings.feet),
        gl.activeTexture(gl.TEXTURE3),gl.bindTexture(gl.TEXTURE_2D_ARRAY,exterior),gl.uniform1i(main.outside,3),gl.uniform1f(main.bedWeather,settings.journal?settings.journal.time%4:0),
        gl.uniform3f(main.nestFrame,settings.nest?nestScale:0,nestY,nestZ),
        settings.nest && (gl.uniform4fv(main.westLights,settings.nest.lamps),gl.uniform4fv(main.westFeet,settings.nest.feet)),
        gl.uniform1f(main.clock, time),gl.uniform1f(main.rainTime,time),
        gl.uniform1f(main.gate, settings.gate),
        gl.uniformMatrix4fv(main.shadeClip, !1, view.shadowProjection),
        gl.activeTexture(gl.TEXTURE1),
        gl.bindTexture(gl.TEXTURE_2D, sunMap.depth),
        gl.uniform1i(main.shadow, 1),
        gl.activeTexture(gl.TEXTURE2), gl.bindTexture(gl.TEXTURE_2D,silver), gl.uniform1i(main.silver,2),
        gl.activeTexture(gl.TEXTURE0),
        gl.uniform1i(main.image, 0),
        drawBatches(main,view.projection,0,view.camera));
    },
    invalidate() {
      revision=-1;
    },
    dispose() {
      (releaseScene(),
        edges.dispose(),westMap?.dispose(),gl.deleteProgram(main.program),
        gl.deleteProgram(depthProgram.program),
        gl.deleteProgram(reflected.program),gl.deleteTexture(silver),
        gl.deleteRenderbuffer(depth),gl.deleteFramebuffer(holder),
        sunMap.dispose());
    },
  };
}
