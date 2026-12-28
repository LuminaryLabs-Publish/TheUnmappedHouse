import {createSeededRandom} from '../vendor/monarch.js'
const surfaceCanvas=()=>typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas')
export const schemes=[
 ['#385461','#223040','#903a40','#bc8054','#fec784'],
 ['#4c6262','#1c3032','#395271','#ca9855','#ffd58e'],
 ['#645367','#302838','#71425b','#c7834b','#ffae64'],
 ['#737265','#292f3d','#234850','#bf9758','#bff3f1'],
 ['#465478','#2e2640','#623850','#ad7941','#ffa475'],
 ['#4c6b65','#21303c','#b96739','#cd965a','#f3d282'],
 ['#785159','#3a2c36','#483549','#ad8963','#c6e1fc'],
 ['#5e5c53','#2d3536','#86372b','#b8935c','#eac385']
]
export function surface(w,h,paint){
 const c=surfaceCanvas();c.width=w;c.height=h
 paint(c.getContext('2d',{willReadFrequently:true}),w,h)
 const out=surfaceCanvas()
 out.width=Math.round(w*.29);out.height=Math.round(h*.29)
 const ctx=out.getContext('2d',{willReadFrequently:true})
 ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0,out.width,out.height)
 return {width:out.width,height:out.height,rgba:ctx.getImageData(0,0,out.width,out.height).data}
}
export function finishes(r){
 let rng=createSeededRandom(r.grain),rnd=()=>rng.next(),[wall,dark,velvet,brass,lit]=schemes[r.palette]
 function grain(c,w,h,n=8){
  let im=c.getImageData(0,0,w,h),p=im.data
  for(let j=0;j<p.length;j+=4){let g=(rnd()-.5)*n;p[j]+=g;p[j+1]+=g;p[j+2]+=g}
  c.putImageData(im,0,0)
 }
 const wallpaper=surface(512,512,(c,w,h)=>{
  c.fillStyle=wall;c.fillRect(0,0,w,h)
  c.fillStyle='#17122338';c.strokeStyle='#dec99540';c.lineWidth=1.8
  for(let j=0;j<8;j++){
   c.fillRect(j*64,0,1.6,512)
   for(let k=0;k<4;k++){
    c.save();c.translate(j*64+32,64+k*128);c.beginPath()
    c.moveTo(0,-58);c.quadraticCurveTo(11,-14,30,0);c.quadraticCurveTo(11,14,0,58);c.quadraticCurveTo(-11,14,-30,0);c.quadraticCurveTo(-10,-14,0,-58);c.stroke()
    c.fillStyle='#e7c68833'
    for(let i=0;i<4+r.pattern;i++){c.rotate(Math.PI*2/(4+r.pattern));c.beginPath();c.ellipse(0,11,4,9,0,0,Math.PI*2);c.fill()}
    c.restore()
   }
  }grain(c,w,h,18)
 })
 wallpaper.repeat=[4.6,2]
 let wood=surface(512,128,(c,w,h)=>{
  c.fillStyle='#c4a396';c.fillRect(0,0,w,h)
  for(let i=0;i<260;i++){c.strokeStyle=rnd()<.6?'#37172038':'#ffeab933';let y=rnd()*h;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(170,y-3,310,y+rnd()*8,512,y);c.stroke()}
  grain(c,w,h,15)
 })
 let rug=surface(1024,600,(c,w,h)=>{
  c.fillStyle=velvet;c.fillRect(0,0,w,h)
  for(let i of [7,15,34,48,55,86,94]){c.strokeStyle=i===34?dark:brass;c.lineWidth=i===34?22:3;c.strokeRect(i,i,w-2*i,h-2*i)}
  c.translate(w/2,h/2)
  for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
   c.fillStyle=brass;c.beginPath();c.arc(i*88,j*78,4,0,7);c.fill()
   c.strokeStyle='#ebbc785c';c.beginPath();c.moveTo(i*88-44,j*78);c.lineTo(i*88,j*78+39);c.lineTo(i*88+44,j*78);c.stroke()
  }
  for(let l=0;l<3;l++){c.beginPath();for(let i=0;i<=32;i++){let a=i*Math.PI/16,s=(i%2?1:.7)*(1-l*.3);c.lineTo(245*s*Math.cos(a),185*s*Math.sin(a))}c.fillStyle=[dark,brass,velvet][l];c.fill();c.strokeStyle='#f8cf8b';c.stroke()}
  grain(c,w,h,22)
 })
 function vista(day){
  return surface(640,960,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,day?'#9c7163':'#182949');g.addColorStop(.52,day?'#ffdea5':'#9bdaef');g.addColorStop(1,'#395970');c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<200;i++){c.fillStyle='#fff9daaa';c.fillRect(rnd()*w,rnd()*h*.55,rnd()*3,2)}
   c.fillStyle='#fff7cf';c.shadowColor='#fffacd';c.shadowBlur=55;c.beginPath();c.arc(412,176,71,0,7);c.fill();c.shadowBlur=0
   for(let t=0;t<3;t++){
    c.fillStyle=['#597897','#385571','#192941'][t]
    for(let i=0;i<34;i++){
     let x=i*21,y=390+t*136+rnd()*110
     c.fillRect(x,y,44,510);c.beginPath();c.moveTo(x-8,y);c.lineTo(x+20,y-rnd()*130);c.lineTo(x+51,y);c.fill()
     if(rnd()>.5){c.save();c.fillStyle='#f6ba75';c.fillRect(x+6,y+16,8,14);c.restore()}
    }
   }
   c.strokeStyle='#101d2e';function twig(x,y,a,d,n){
    let u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;c.lineWidth=n*n*.35;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
    if(n>1){twig(u,v,a-.55*rnd(),d*.81,n-1);twig(u,v,a+.73*rnd(),d*.74,n-1)}
   }
   twig(-30,670,-1.19,120,9);twig(653,640,-2.28,125,8)
   c.strokeStyle='#e0faff47';c.lineWidth=1.7
   for(let i=0;i<450;i++){let x=rnd()*w,y=rnd()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y+4+rnd()*34);c.stroke()}
   grain(c,w,h,11)
  })
 }
 let picture=surface(384,520,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#3e4554');g.addColorStop(.65,'#b58369');g.addColorStop(1,dark);c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#d8bb83';c.beginPath();c.arc(192,170,113,0,7);c.fill()
  c.fillStyle='#19182a';for(let [x,y,a,b] of [[184,202,76,100],[198,137,48,47],[200,467,149,157],[182,313,37,55]]){c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()}
  c.fillStyle='#b07552';c.beginPath();c.ellipse(150,207,42,64,0,0,7);c.fill()
  c.fillStyle='#181220';c.fillRect(61,193,257,18);c.fillStyle='#aa8746';c.fillRect(193,328,9,19);grain(c,w,h,45)
 })
 return {wall,dark,velvet,brass,lit,wood,rug,wallpaper,picture,sky:vista(r.weather===1&&r.id!==0)}
}
