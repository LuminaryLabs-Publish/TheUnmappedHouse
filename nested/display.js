// One drawing buffer per view. Keep the original startup density through movement,
// camera glides, scene loads and GPU stalls. Test cameras may request a small atlas tile.
function startupWidth(viewport,density,webgl,software) {
  if(!webgl)return 640;
  if(software||viewport<850)return 960;
  return Math.min(1920,Math.max(1280,Math.ceil(viewport*density/16)*16));
}

function zt(canvas,options) {
  const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,preserveDrawingBuffer:true});
  const info=gl?.getExtension("WEBGL_debug_renderer_info");
  const software=!gl||!!info&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const width=options.preview&&options.previewWidth ||
    startupWidth(innerWidth,devicePixelRatio,!!gl,software);
  const height=width*9/16;
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;

  const fallback=gl?null:canvas.getContext("2d",{alpha:false});
  let raster=gl?createHouseRaster(gl,software):null;
  const provider=Monarch.createNexusGLProvider({
    backend:"wasm",maxResourceBytes:96*1024**2,
    memoryBudgetBytes:(options.preview?144:320)*1024**2,
    raster:gl?{submit:frame=>raster.submit(frame)}:undefined
  });
  const ready=provider.initialize();
  const camera=options.preview?{
    enter(r){this.c=r.home??_E(r)},update(){return {p:this.c}},pose(){return this.c}
  }:zs(canvas.parentElement,options.inactive);
  let room,scene,display,settings,view,animation,frame=0,clock=0;
  let fence=null,lost=false,dirty=false,moved=false,previous=0,lastPaint=0;
  const hitWidth=[.69,1.02,.73,.86,1.27],hitHeight=[1.53,1.32,1.2,.54,.76];

  function inFlight(){
    if(!fence)return false;
    if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return true;
    gl.deleteSync(fence);
    fence=null;
    return false;
  }

  function project(pose){
    view=xt(pose);
    const point=view.project;
    display.project=point;
    display.pose=camera.pose();
    if(options.projectScene)return options.projectScene(room,point);
    display.anchors=room.items.map(item=>point(item.at));
    [display.portal,display.window]=display.anchors;
    for(const light of display.lights)light.at=point(light.point);
    display.ranges=room.items.map(({at:[x,y,z]},i)=>{
      const [u,v]=display.anchors[i];
      const unit=Math.abs(point([x,y+1,z])[1]-v);
      return [u,v,Math.max(46,Math.min(380,(hitWidth[i]??.41)*2*unit)),
        Math.max(46,Math.min(425,(hitHeight[i]??.48)*2*unit))];
    });
    display.scale=Math.min(2,display.ranges[0][3]/332);
    display.camera=view.camera;
    display.revision=(display.revision||0)+1;
    options.projected?.(display);
  }

  function selectLights(cam){
    // Reuse a sorted scratch list. Other systems keep the original emitter order.
    const active=display.activeLights, ranked=display.ranked;
    for(const source of ranked){
      const [x,y,z]=source.point,[sx,sy]=source.at||[800,450];
      const distance=(x-cam.x)**2+(y-cam.y)**2+(z-cam.z)**2;
      const visibility=sx>=0&&sx<=1600&&sy>=0&&sy<=900?1:.56;
      const relevant=room.items?.some((item,index)=>
        (index===room.source||index===room.destination)&&(item.x-x)**2+(item.z-z)**2<2.56);
      source.priority=(source.critical?100:0)+Math.abs(source.power)*(relevant?1.32:1)*
        visibility*(active.has(source.lightId)?1.14:1)/(3+distance);
    }
    ranked.sort((a,b)=>b.priority-a.priority||a.lightId-b.lightId);
    active.clear();
    settings.lamps.fill(0);
    for(let i=0;i<Math.min(6,ranked.length);i++){
      const source=ranked[i];
      active.add(source.lightId);
      settings.lamps.set(source.point,i*4);
      settings.lamps[4*i+3]=source.power;
    }
  }

  function draw(pose,updateView){
    if(updateView)project(pose);
    const still=options.reduced(),time=still?0:clock;
    for(const [id,base] of display.movingBase){
      const tr=scene.draws[id].transform;
      const wave=.057*Math.sin(time*1.6+base[14]);
      tr[12]=base[12]+wave*(room.shell.height-base[13]);
      if(base[5]>.78)tr[4]=base[4]-wave*base[5];
    }
    display.animate?.(time,scene,pose,still);
    selectLights(pose);
    const frameId="room"+ ++frame;
    raster?.tick(time);
    try {
      provider.beginFrame({
        frameId,width,height,quality:"native",clear:[14,18,31,255],
        view:{projection:view.projection,camera:view.camera,...settings.sun},
        light:{intensity:.86,sky:gl?.27:.48,fill:gl?.32:.42,specular:.094}
      });
      provider.executePass({frameId,passId:"world",kind:"render",sequence:0},scene.draws);
      provider.submitFrame(frameId);
      options.portal?.(gl,pose,view.projection,time);
      raster?.resolve();
      if(gl && !options.preview){
        if(fence)gl.deleteSync(fence);
        fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
        gl.flush();
      }else if(fallback){
        const {pixels}=provider.getCompletedFrame();
        const bytes=new Uint8ClampedArray(pixels.buffer,pixels.byteOffset,pixels.length);
        fallback.putImageData(new ImageData(bytes,width,height),0,0);
      }
    }catch(error){
      provider.cancelFrame();
      throw error;
    }
    const meta=canvas.dataset;
    meta.leaves=display.decor?.leaves?.toFixed(3)||"";
    meta.yaw=pose.yaw;
    meta.pitch=pose.pitch;
    meta.position=view.camera.map(v=>v.toFixed(3)).join(",");
    meta.frame=frame;
    dirty=false;
  }

  function schedule(){
    if(!options.preview && !lost && room)animation=requestAnimationFrame(tick);
  }
  function tick(now){
    if(lost||!room)return;
    // A busy GPU delays submission without changing the projection or pixel grid.
    if(display.nest&&inFlight())return schedule();
    const maxStep=display.nest?(software?.085:.052):.09;
    const dt=Math.min(maxStep,Math.max(0,(now-previous)*.001));
    previous=now;
    if(!document.hidden&&!options.paused()){
      const {p,changed}=camera.update(dt);
      const still=options.reduced();
      if(!still)clock+=dt;
      moved||=!!changed;
      const animate=!still&&now-lastPaint>(software?135:0);
      if((moved||dirty||animate)&&!inFlight()){
        draw(p,moved);
        moved=false;
        lastPaint=now;
      }
    }
    schedule();
  }

  canvas.addEventListener(gl?"webglcontextlost":"contextlost",event=>{
    event.preventDefault();
    lost=true;
    fence=null;
    cancelAnimationFrame(animation);
    canvas.dispatchEvent(new Event("surfacegone"));
  });
  canvas.addEventListener(gl?"webglcontextrestored":"contextrestored",()=>{
    if(gl)raster=createHouseRaster(gl,software);
    lost=false;
    if(room){
      raster?.configure(settings);
      draw(camera.update(0).p,true);
      previous=lastPaint=performance.now();
      schedule();
    }
    canvas.dispatchEvent(new Event("repaint"));
  });

  return {
    drawPortal(pose,time){
      if(lost||!room)return;
      camera.c=pose;
      clock=time;
      draw(pose,true);
    },
    pose(){return camera.pose()},
    project(point){return view?.project(point)??[-8000,-8000]},
    view(next){
      if(!room||lost)return;
      camera.view(next);
      project(camera.pose());
      dirty=true;
      moved=false;
    },
    reset(){
      moved=false;
      camera.reset();
      if(room&&!lost){
        project(camera.update(0).p);
        dirty=true;
      }
    },
    state(){dirty=true},
    suspend(){
      cancelAnimationFrame(animation);
      room=null;
    },
    async load(next){
      cancelAnimationFrame(animation);
      await ready;
      if(settings&&(settings.nest||next.prepared?.display?.nest||settings.field||next.countrySite||options.preview))
        provider.reset();
      if(options.preview)canvas.portalRect=null;
      room=next;
      moved=false;
      camera.enter(room);
      const pose=camera.update(0).p;
      view=xt(pose);
      const prepared=next.prepared??(options.build??pa)(room,view.project,width);
      delete next.prepared;
      display=prepared.display;
      scene=prepared.scene;
      display.movingBase=[...display.moving].map(id=>[id,scene.draws[id].transform.slice()]);
      display.live=!!gl;
      display.lean=false;
      display.overlayWidth=software?640:1280;
      display.activeLights=new Set();
      display.ranked=display.lights.slice();
      for(const [id,source] of display.lights.entries()){
        source.lightId=id;
        source.power=(source.color==="#84c7ff"||source.color==="#7ae0ff"?-4.6:source.size/49)*room.light;
      }
      const feet=room.items.slice(1).flatMap(item=>[item.x,item.z,item.width*.43,item.depth*.41]);
      settings={
        lamps:new Float32Array(24),feet:new Float32Array(feet),gate:0,
        moving:new Set([...display.moving,...(display.dynamic??[])]),panes:display.panes,
        nest:display.nest,field:!!room.countrySite,journal:room.country,portalIndex:display.portalIndex,
        sun:roomSun(room.shell.side,gl?width:400,!!display.nest)
      };
      raster?.configure(settings);
      provider.replaceResources(scene.resources);
      clock=room.portalTime??0;
      draw(pose,true);
      const meta=canvas.dataset;
      meta.decor=display.decor?.edition||"original";
      meta.renderer="NexusGL";
      meta.pbr=gl?(display.nest?"dual-scale":"room"):"fallback";
      meta.monarch=ct;
      meta.delivery=gl?"webgl2":"wasm";
      meta.shape=room.shell.shape;
      meta.triangles=scene.triangles;
      meta.lampCount=Math.min(6,display.lights.length)+"/"+display.lights.length;
      previous=lastPaint=performance.now();
      schedule();
      return display;
    }
  };
}
