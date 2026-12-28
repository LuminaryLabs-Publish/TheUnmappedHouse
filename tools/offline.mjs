// Bundle the production HTML entry points into one file. No remote scripts, fetches or worker.
import fs from 'node:fs'
import {build} from 'esbuild'
import {resolve} from 'node:path'
const read=file=>fs.readFileSync(file,'utf8')
const out=process.argv[2]
if(!out||!out.endsWith('.html')||fs.existsSync(out))throw Error('Pass a fresh .html output path')
const factoryData=Object.fromEntries(['room','inspect'].map(n=>[n,JSON.parse(read('factories/'+n+'.nexus'))]))
const options={bundle:true,minify:true,write:false,format:'esm',platform:'browser',external:['node:*'],target:'es2022',legalComments:'inline'}
function documentParts(filename){
 const text=read(filename)
 const body=text.match(/<body>([\s\S]+?)<script type="module"/)[1]
 const css=read(text.match(/<link rel="stylesheet" href="([^"]+)"/)[1])
 return {body:body.replaceAll('./prologue.html','#school').replaceAll('./index.html','#house'),css}
}
const book=documentParts('prologue.html'),game=documentParts('index.html')
const program=`
 const school=location.hash==='#school'
 const page=school?${JSON.stringify(book)}:${JSON.stringify(game)}
 window.addEventListener('hashchange',()=>location.reload())
 document.body.innerHTML=page.body
 let style=document.createElement('style')
 style.textContent=page.css
 document.head.append(style)
 if(school)await import('./src/game.js')
 else await import('./src/monarch/play.js')
`
const result=await build({...options,stdin:{contents:program,resolveDir:resolve('.')},plugins:[{name:'inline-local-assets',setup(b){
 b.onLoad({filter:/\/monarch\/house\.js$/},({path})=>{
  const original=read(path)
  const start=original.indexOf('async function documentSource('),end=original.indexOf('export const runtime=',start)
  if(start<0||end<0)throw Error('Factory loader moved')
  return {contents:original.slice(0,start)+'async function documentSource(name){return '+JSON.stringify(factoryData)+'[name]}\n'+original.slice(end)}
 })
 b.onLoad({filter:/\/src\/game\.js$/},({path})=>({contents:read(path).replace("location.assign('./index.html')","location.hash='house'")}))
}}]})
const legal=['NEXUS'].map(n=>read('src/vendor/'+n+'-LICENSE.txt')).join('\n')
let html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>The Unmapped House</title><!--\n'+legal+'\n--><body><script type="module">'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
for(let n of ['NEXUS'])html=html.replaceAll('./src/vendor/'+n+'-LICENSE.txt','data:text/plain;charset=utf-8,'+encodeURIComponent(read('src/vendor/'+n+'-LICENSE.txt')))
fs.writeFileSync(out,html,{flag:'wx'})
console.log(out,Buffer.byteLength(html))
