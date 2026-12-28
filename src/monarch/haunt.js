import {createSeededRandom} from '../vendor/monarch.js'
const tau=Math.PI*2
export function haunt(r,stage,state,still){
 let bed=document.querySelector('#light'),air=document.querySelector('#air')
 const width=stage.overlayWidth||1600
 for(const layer of [bed,air])if(layer.width!==width){
  layer.width=width;layer.height=width*9/16
 }
 for(const layer of [bed,air])layer.getContext('2d',{willReadFrequently:true}).setTransform(width/1600,0,0,width/1600,0,0)
 let c=bed.getContext('2d',{willReadFrequently:true}),rnd=createSeededRandom(r.grain),next=()=>rnd.next()
 function arc(x,y,a,fill,stroke){
  c.beginPath();c.arc(x,y,a,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}
 }
 function glow(x,y,a,col,strength){
  let g=c.createRadialGradient(x,y,0,x,y,a)
  g.addColorStop(0,col+'ed');g.addColorStop(.28,col+'7a');g.addColorStop(1,col+'00')
  c.save();c.globalAlpha=strength;c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2);c.restore()
 }
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(x,y,u,v,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 let [wx,wy]=stage.window,[gx,gy]=stage.portal
 function paint(){
 c.clearRect(0,0,1600,900)
 c.save();c.globalCompositeOperation='screen'
 let beam=c.createLinearGradient(wx,wy-140,wx+80,848);beam.addColorStop(0,'#95eaff25');beam.addColorStop(1,'#71bef102')
 c.fillStyle=beam
 if(!stage.live)for(let i=0;i<5;i++){
  let x=wx+(i-2)*44,dx=r.shell.side*320;c.beginPath();c.moveTo(x,wy-106);c.lineTo(x+33,wy-106);c.lineTo(x+dx+106,875);c.lineTo(x+dx,875);c.fill()
 }
 c.restore()
 for(let p of stage.lights)if(p.at[0]>-200&&p.at[0]<1800&&p.at[1]>-200&&p.at[1]<1100)glow(...p.at,p.size*1.26,p.color,.65)
 // Receding passage inside the mirror. It exists only as a reflection.
 }
 function passage(x,y,width,height,open){
  c.save();c.translate(x,y);c.scale(width/146,height/337)
  rect(-73,-168,146,337,'#16182b')
  for(let j=0;j<9;j++){
   let u=70-j*5.5,h=u*2.18
   rect(-u,-h,2*u,h*2,'#120e21');c.strokeStyle='rgba(222,120,99,'+(.12+j*.038)+')';c.lineWidth=1.25;c.strokeRect(-u,-h,2*u,h*2)
   line(-u,h,u,h,'#89464355',2)
  }
  glow(0,15,101,open?'#ffcf73':'#e8312f',.79)
  rect(-28,-53,56,112,open?'#fff4c5':'#ffc684')
  if(!open){
   rect(-26,-51,48,108,'#a42626')
   for(let i of [0,1]){rect(-21,-44+i*47,38,42,'#e74832');rect(-19,-42+i*47,33,38,'#661727')}
   arc(14,3,3.25,'#ffde90')
  }
  c.beginPath();c.moveTo(-26,59);c.lineTo(27,59);c.lineTo(72,168);c.lineTo(-66,168);c.fillStyle=open?'#ffc374a8':'#ff56283a';c.fill()
  c.restore()
 }
 let open=state.open
 function backdrop(){
 if(stage.painted!==open||stage.lastRevision!==stage.revision){
 stage.lastRevision=stage.revision;
 stage.painted=open
 paint()
 if(stage.live){
  if(open)glow(gx,gy,136*stage.scale,'#ffc478',.4)
 }else if(open||r.sign===0&&r.source===0){
  passage(gx,gy,146,343,open)
  glow(gx,gy+152,181,open?'#ffcf74':'#fc362d',open?.69:.31)
 }else{
  let sheen=c.createLinearGradient(gx-76,gy-100,gx+66,gy+145)
  sheen.addColorStop(0,'#88afc936');sheen.addColorStop(.53,'#5f7c8d33');sheen.addColorStop(.54,'#829dba53');sheen.addColorStop(1,'#060a143b')
  rect(gx-72,gy-163,144,322,sheen)
 }
 const m=c.createRadialGradient(810,422,197,803,426,882)
 m.addColorStop(0,'#060b1800');m.addColorStop(.72,'#04051c2c');m.addColorStop(1,'#030410b5');rect(0,0,1600,900,m)
 // Retain the textured layer. Only small moving clues and motes redraw.
 if(stage.live)return
 if(!stage.grain){
  const film=document.createElement('canvas')
  film.width=1600;film.height=900
  const buffer=film.getContext('2d'),pixels=buffer.createImageData(1600,900)
  for(let j=0;j<33000;j++){
   let i=4*Math.floor(next()*1600*900)
   pixels.data.set(next()>.5?[242,201,129,16]:[0,0,16,34],i)
  }
  buffer.putImageData(pixels,0,0)
  stage.grain=film
 }
 c.drawImage(stage.grain,0,0)
 }
 }
 rnd=createSeededRandom(r.grain+'/dust')
 const dust=Array.from({length:64},()=>[next()*1600,next()*900,next()])
 const gold='#ffe3ab',ember='#ff8460'
 let request,last=-1
 function draw(time){
  if(!still||stage.ranges)request=requestAnimationFrame(draw)
  if(stage.lean){
   if(!bed.hidden){bed.hidden=air.hidden=true;stage.lastRevision=-1}
   return
  }
  if(bed.hidden)bed.hidden=air.hidden=false
  if(last>=0&&stage.lastRevision===stage.revision&&(still||time-last<(stage.live?83:41)))return
  ;[wx,wy]=stage.window;[gx,gy]=stage.portal
  const [ax,ay]=stage.anchors[r.source]
  c=bed.getContext('2d',{willReadFrequently:true})
  backdrop()
  last=last<0?0:time;let t=still?1.55:time*.001
  c=air.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,1600,900)
  for(let [x,y,a] of dust){
   c.globalAlpha=.29+.29*Math.sin(t+y)
   arc(x+Math.cos(t*.34+y)*23,(y+900-(t*9*(1+a))%900)%900,.35+a*1.3,gold)
  }
  c.globalAlpha=1
  if(!stage.live&&r.weather!==1)for(let i=0;i<75;i++){
    let x=wx+Math.sin(7*i)*94,y=wy-143+((t*273+738*i)%289)
    line(x,y,x+1,y+12,'#c1ebff59',1.2)
  }
  if(open){glow(gx,gy,193,'#ffae63',.44+Math.sin(t*2)*.095);return}
  if(state.step){
    if(r.hidden){glow(ax,ay,74,ember,.55);return}
    let [dx,dy]=stage.anchors[r.destination]
    if(dx===-8000)return
    if(ax!==-8000){c.save();c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(800,183,dx,dy);c.setLineDash([3,11]);c.lineDashOffset=-20*t;c.lineWidth=2;c.strokeStyle='#ffcf9588';c.stroke();c.restore()}
    glow(dx,dy,70,ember,.76);arc(dx,dy,24+4*Math.sin(4*t),null,gold);return
  }
  c.save();c.translate(ax,ay)
  const size=[1,1,.83,.83,.71][r.chapter]
  c.scale(size,size)
  if((r.sign||r.source)&&r.chapter<4) {glow(0,0,75,'#713435',.58);c.shadowColor='#14050a';c.shadowBlur=5;c.lineWidth=2.8}
  switch(r.sign){
   case 0: if(r.source)passage(0,0,62,123,false);glow(0,13,67,ember,.37+.19*Math.cos(t*2));break
   case 1:arc(0,0,41,'#1d1a27',gold);for(let j=0;j<12;j++){c.rotate(tau/12);rect(-1,-37,2,6,gold)}c.rotate(-t*2);line(0,0,0,-29,gold,3);line(0,0,21,10,ember,4);break
   case 2:for(let j=0;j<21;j++){let x=Math.sin(7*j)*44,y=60-(t*73+j*71)%119;line(x,y,x,y-13,'#aeeeff',1.7);arc(x,y-13,2.5,gold)}break
   case 3:{let h=23*(.14+.86*Math.min(1,Math.abs(Math.sin(t))*3));c.scale(1,h/24);c.beginPath();c.moveTo(-49,0);c.quadraticCurveTo(0,-45,49,0);c.quadraticCurveTo(0,45,-49,0);c.fillStyle=gold;c.fill();arc(0,0,21,'#b93229');arc(Math.sin(t)*7,0,11,black());arc(3,-6,4,'white');break}
   case 4:c.rotate(Math.sin(t)*.28);arc(0,0,36,gold);arc(14,-10,30,'#252b45');glow(-23,9,53,gold,.56);break
   case 5:for(let j=0;j<3;j++){c.save();c.translate((j-1)*34,Math.sin(t*2+j*2)*19);c.rotate(t+j);rect(-14,-20,28,40,gold);for(let i=0;i<4;i++)rect(-11,-12+i*5,17,1,black());c.restore()}break
   case 6:arc(0,0,24,'#10131a',ember);c.rotate(t);for(let i=0;i<13;i++){c.rotate(tau/13);arc(39+7*Math.sin(i),0,i%2?3:1.8,gold)}break
   case 7:for(let i=-4;i<=4;i++){let y=i*11,x=5+Math.sin(4*t+i)*4;line(-x-12,y,x+12,y+12,ember,3);line(-x-12,y+12,x+12,y,'#ed4134',2)}break
   case 8:c.rotate(t*.9);arc(0,-28,16,null,gold);line(0,-12,0,39,gold,5);rect(0,30,15,8,gold);rect(0,19,9,7,gold);break
   case 9:c.translate(Math.cos(t)*29,Math.sin(t*2)*21);for(let j of [-1,1]){c.save();c.scale(j*(.64+.34*Math.sin(t*13)),1);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(38,-57,67,-17,23,3);c.bezierCurveTo(39,33,10,34,0,3);c.fillStyle=gold;c.fill();arc(28,-12,5,ember);c.restore()}break
  }
  c.restore()
 }
 function black(){return '#251324'}
 draw(1600)
 return ()=>cancelAnimationFrame(request)
}
