// Exercise the production provider with reduced output dimensions only.
// Do not add interactive work to the frame while readback is pending.
const sampled=document.createElement("canvas");
sampled.width=224;sampled.height=126;
const live=zt(sampled,{preview:true,previewWidth:224,paused:()=>true,reduced:()=>true,open:()=>false});
const ctx=sampled.getContext("webgl2");
window.draftFrame=async(obj,prepared,cam)=>{
 obj.home=cam;obj.prepared=prepared;
 await live.load(obj);live.suspend();
 const err=ctx.getError();
 if(err||ctx.isContextLost()||!sampled.dataset.monarch||sampled.dataset.renderer!=="NexusGL")throw Error("renderer "+err);
 return sampled.toDataURL("image/jpeg",.90).split(",")[1]
}
