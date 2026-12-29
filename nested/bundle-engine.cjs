// Regenerate once per engine pin with esbuild 0.25.12. No changes to upstream files.
const fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto"), esbuild=require('esbuild');
process.chdir(__dirname);
const pin=JSON.parse(fs.readFileSync('engine.lock.json'));
const root="monarch/", kit=root+"kits/render/graphics-language-kit/", files=kit+"runtime/artifacts/";
for(const [name,expected] of Object.entries(pin.blobs)){
 const b=fs.readFileSync(root+name),sha=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest('hex');
 if(sha!==expected)throw Error(name+" drifted");
}
const inline=Object.fromEntries(["manifest.json","nexusgl.wasm","nexusgl.mjs"].map(k=>[k,fs.readFileSync(files+k).toString("base64")]));
function splice(s,from,to){if(s.split(from).length!==2)throw Error('Engine API changed at '+from);return s.replace(from,()=>to)}
esbuild.build({entryPoints:["engine-entry.js"],platform:'browser',format:'iife',globalName:'Monarch',target:'es2022',
 bundle:true,external:["node:*"],minify:true,define:{"import.meta.url":JSON.stringify("https://house.invalid/embedded/")},
 outfile:"engine.js",plugins:[{name:"house",setup(build){
  build.onResolve({filter:/^nexusengine\/domains\/render\/(frame|pass|resource)-schema$/},args=>({
   path:path.resolve(root+'src/core-domains/render/contracts/kits/render-'+args.path.split('/').pop()+'-kit/contracts.js')
  }));
  build.onLoad({filter:/graphics-language-kit\/runtime\/loader\.js$/},args=>{
   let s=splice(fs.readFileSync(args.path,'utf8'),'await create({ wasmBinary,','await create({ locateFile:name=>name, instantiateWasm:(imports,receive)=>{const mod=new WebAssembly.Module(wasmBinary), inst=new WebAssembly.Instance(mod,imports);receive(inst,mod);return inst.exports}, wasmBinary,');
   // Serve the three pinned assets in memory. Keep upstream manifest checks.
   s=splice(s,'async function bytes(url) {','const embedded='+JSON.stringify(inline)+';\nasync function bytes(url){\n const encoded=embedded[url.pathname.split("/").pop()];if(encoded)return Uint8Array.from(atob(encoded),b=>b.charCodeAt(0));');
   s=splice(s,'await import(new URL("nexusgl.mjs", base).href)','await import("data:text/javascript;base64,"+embedded["nexusgl.mjs"])');
   return {contents:s}
  });
  // Canvas ImageData is already clamped. Check its byte length, keep an
  // owned copy and charge its actual bytes instead of millions of boxed numbers.
  build.onLoad({filter:/graphics-language-kit\/contracts\.js$/},args=>{
   const slow='const rgba = array(d.rgba, "rgba", 4, width * height * 4); rgba.forEach(v => integer(v, "RGBA", 0, 255));';
   return {contents:splice(fs.readFileSync(args.path,'utf8'),slow,
    'let rgba;if(d.rgba instanceof Uint8ClampedArray || d.rgba instanceof Uint8Array){if(d.rgba.length!==width*height*4)throw RangeError("texture length");rgba=new Uint8Array(d.rgba)}else{'+slow.slice(6)+'}')}
  });
  build.onLoad({filter:/graphics-language-kit\/provider\.js$/},args=>{
   // Same normalized packet and WASM resource transaction for both render targets.
   const marker="const destination=frames.acquireDestination";
   const budgeted=splice(fs.readFileSync(args.path,'utf8'),'const count=x=>Array.isArray(x)?','const count=x=>ArrayBuffer.isView(x)?x.byteLength:Array.isArray(x)?');
   return {contents:splice(budgeted,marker,
    'if(options.raster){stage(frame,draws);timings.updateMs=now()-start;options.raster.submit({frame,draws,resources,revision});timings.renderMs=now()-start-timings.updateMs;return {frameId:id,status:"completed",serial:++serial,providerId:"nexusgl"};}\n'+marker)}
  });
 }}]}).catch(()=>process.exitCode=1);
