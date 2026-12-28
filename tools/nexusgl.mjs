// Package the official provider for static hosts and file:// without a separate WASM request.
// Keep the kit's ABI, target and artifact digest validation intact.
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
const engine=resolve(process.env.ENGINE||'../engine')
const git=(...args)=>execFileSync('git',['-C',engine,...args],{encoding:'utf8'}).trim()
const pin='7f5f0125d267c2b42e067b9f914b9d0c8bec60b3'
if(git('rev-parse','HEAD')!==pin||git('status','--porcelain','--','kits/render','src'))throw Error('Expected clean Monarch 0.0.7 '+pin)
const kit=resolve(engine,'kits/render/graphics-language-kit')
const files=['manifest.json','nexusgl.mjs','nexusgl.wasm']
const archive=Object.fromEntries(files.map(file=>[file,readFileSync(resolve(kit,'runtime/artifacts',file),'base64')]))
await build({
  entryPoints:[resolve(kit,'provider.js')],outfile:'src/vendor/nexusgl.js',
  minify:true,format:'esm',platform:'neutral',external:['node:*'],bundle:true,
  banner:{js:'// Nexus Engine (Monarch) 0.0.7 NexusGL '+pin+' | see NEXUS-LICENSE.txt'},
  plugins:[{name:'embed-verified-wasm',setup(b){
    // The house adds an output path to the pinned provider. Keep validation, scene
    // transactions, WASM residency, transforms and frame ordering in NexusGL.
    // Only the final raster and presentation move to the dedicated GPU surface.
    b.onLoad({filter:/graphics-language-kit\/provider\.js$/},({path})=>{
      const anchor='const destination=frames.acquireDestination'
      const contents=readFileSync(path,'utf8').replace(anchor,`
        if (options.raster) {
          stage(frame,draws)
          timings.updateMs=now()-start
          const at=now()
          options.raster.submit({frame,draws,resources,revision})
          timings.renderMs=now()-at
          serial++
          return {frameId:id,status:'completed',serial,providerId:'nexusgl'}
        }
        `+anchor)
      if(!contents.includes('options.raster.submit'))throw Error('Review provider changes')
      return {contents}
    })
    b.onLoad({filter:/runtime\/loader\.js$/},({path})=>{
      const source=readFileSync(path,'utf8')
      const contents=source.replace('async function bytes(url) {',
        'import createModule from "./artifacts/nexusgl.mjs";const archive='+JSON.stringify(archive)+';async function bytes(url){const asset=archive[url.pathname.split("/").pop()];if(asset)return Uint8Array.from(atob(asset),c=>c.charCodeAt(0));')
        .replace('import(new URL("nexusgl.mjs", base).href)',"Promise.resolve({default:createModule})")
        .replace("const m = await create({ wasmBinary,", "const binaryModule = await WebAssembly.compile(wasmBinary); const m = await create({ instantiateWasm(imports,ready){ready(new WebAssembly.Instance(binaryModule,imports))},")
      if(!contents.includes('const archive=')||!contents.includes('default:createModule'))throw Error('Review loader changes')
      return {contents}
    })
  }}]
})
