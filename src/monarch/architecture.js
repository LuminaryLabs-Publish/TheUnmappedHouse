export {floorplan} from './plans.js'
export function schoolItems(s,loc,models){
 const [l,t,r]=models,X=s.width/2
 return [
  loc('glass',0,s.wall+.3,1.65,.6,1.76,s.wall+.58),
  loc('window',-X+.17,-1,.32,2.9,2.27,-1),
  loc(l.kind,X-.5,-1,.85,2.86,1.64,-1),
  loc(t.kind,-X+.95,2.46,1.72,.98,1.19,2.76),
  loc(r.kind,X-.7,2.07,1.06,2.78,.91,2.28)
 ]
}
export function arcade(r,{mesh,f,halo,lamp}){
 const {box:b,pole,ball,ring}=mesh,{width,height:H,wall:w,bays}=r.shell
 const X=width/2,end=7,z0=(end+w)/2,L=end-w,brass='#ba8a51',iron='#173040',dark='#1d2531',paper='#e2bc87'
 function trim(x,y,z,a,h,d,col=iron){b(x,y,z,a,h,d,col,f.wood)}
 b(0,H/2,w-.08,width,H,.16,'#4c6572')
 b(0,H/2,end+.08,width,H,.16,'#334756')
 b(0,H+.1,z0,width,.2,L,'#534f51')
 b(0,-.13,z0,width,.2,L,dark)
 for(let i=0;i<8;i++)for(let j=0;j<Math.ceil(L/.77);j++)
  b((i-3.5)*width/8,-.017,end-(j+.5)*.77,width/8-.006,.032,.764,(i+j)%2?'#51545b':'#999080')
 for(let sign of [-1,1]){
  b(sign*(X+.06),H/2,z0,.12,H,L,'#686f70')
  b(sign*(X-.02),.58,z0,.07,1.16,L,'#244652')
  for(let y of [.17,1.15,3.69,4.21])trim(sign*(X-.08),y,z0,.14,.1,L,y===1.15?brass:iron)
  for(let i=0;i<3;i++)b(sign*(1.27+i*.055),.012,z0,.036,.014,L,i===1?brass:iron)
 }
 for(let j=0;j<bays;j++){
  const z=-1-j*4.4
  for(let k=0;k<r.shell.foot;k++){
   const x=(k-(r.shell.foot-1)/2)*.92
   trim(x,H-.2,z,.21,.28,4.4,brass)
  }
  for(const dir of [-1,1]){
   if(r.shell.foot===1||r.shell.foot===4)trim(dir*(X-.57),3.23,z,.83,.14,4.42)
   if(r.shell.foot>=2){
    const rise=.3*r.shell.foot
    b(dir*(X-.74),3.64,z-1.75,.14,1.56+rise,.22,brass,f.wood,0,0,dir*.92)
   }
  }
  b(-X+.09,2.33,z,.09,2.81,3.2,iron)
  b(-X+.15,2.33,z,.045,2.59,3.02,'#d0eafa',f.sky,0,0,0,true)
  for(let i=-2;i<=2;i++)trim(-X+.205,2.34,z+i*.75,.096,2.66,.052)
  for(let i=-2;i<=2;i++)trim(-X+.208,2.34+i*.64,z,.1,.054,3.09)
  trim(-X+.22,1.04,z,.46,.14,3.32,brass)
  halo(-X+.35,2.56,z,135,'#7ae0ff')
  for(let i=-2;i<=2;i++){
   const p=z+i*.56
   b(X-.42,1.38,p,.74,2.65,.554,iron)
   b(X-.8,1.42,p,.051,2.47,.516,i%2?'#487076':'#536575')
   for(let j=0;j<4;j++)b(X-.836,2.26-.065*j,p,.024,.038,.316,dark)
   b(X-.856,1.33,p-.16,.072,.21,.046,brass)
   b(X-.837,1.91,p,.019,.09,.164,paper)
  }
  const q=z+1.81
  for(let sign of [-1,1]){
   trim(sign*(X-.195),1.8,q,.32,3.6,.3)
   for(let y of [.24,1.08,3.21])trim(sign*(X-.195),y,q,.43,.12,.45,brass)
   for(let i=0;i<5;i++){
    const angle=(i+.5)*.314
    b(sign*(X-1.47+1.26*Math.sin(angle)),3.15+1.26*Math.cos(angle),q,.43,.22,.32,i===2?brass:iron,f.wood,0,0,-sign*angle)
   }
  }
  trim(0,4.42,q,width-2.66,.23,.36)
  pole(0,4.05,z,.023,.023,1.12,iron)
  pole(0,3.55,z,.12,.37,.25,brass)
  ball(0,3.4,z,.22,.185,.22,'#ffdf96',0,true);halo(0,3.4,z,142,'#ffc277')
 }
 // A raised freestanding bench and a teacher's desk preserve both front clues.
 const bx=X-.71,dx=-X+.95
 for(let j of [-1,1]){
  for(let i of [-1,1])trim(dx+i*.69,.46,2.46+j*.33,.09,.92,.09)
  trim(bx,.31,2.07+j*1.1,.84,.62,.089)
 }
 trim(dx,.92,2.46,1.68,.13,.93,'#a96743')
 trim(dx,.69,2.8,1.61,.34,.088,'#744438');lamp(dx-.41,1,2.38,.76)
 for(let i=0;i<4;i++)b(dx+.3,1+.064*i,2.46,.54,.056,.33,i%2?paper:iron,null,0,.07*i)
 if(r.plan%5===1)pole(dx+.3,1.46,2.46,.11,.19,.44,brass)
 if(r.plan%5===2)ball(dx+.3,1.48,2.46,.22,.22,.22,'#4d8d89')
 if(r.plan%5===3){pole(dx+.3,1.43,2.46,.06,.06,.38,paper);ball(dx+.3,1.66,2.46,.04,.09,.04,paper,0,true)}
 if(r.plan%5===4)for(let k=-2;k<3;k++)ball(dx+.29+k*.07,1.41,2.46,.048,.23,.057,k%2?paper:'#a3363a',-k*.23)
 for(let i=0;i<6;i++)trim(bx-.39+i*.146,.65,2.07,.133,.084,2.65,'#a15d38')
 for(let j=0;j<4;j++)trim(bx+.38,.79+j*.16,2.07,.081,.14,2.68,'#9a5939')
 for(let i of [-1,1])trim(bx+.39,.98,2.07+i*1.14,.068,.86,.079)
 for(let i of [-1,1])trim(i*.886,1.77,w+.29,.2,3.52,.32,brass)
 trim(0,3.52,w+.27,2.04,.16,.39)
 ring(0,3.94,w+.22,.305,.043,brass)
 b(0,1.75,w+.34,1.65,3.41,.21,iron)
 b(0,1.76,w+.48,1.49,3.23,.12,'#243347')
 return mesh.drawCount()-1
}
