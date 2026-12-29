// Interactive evidence. Dimensions are in centimetres around each item's floor contact.
// All transforms are evaluated from the original bind pose even after a save or view change.
function drawRelic(room,mesh,i,x,y,z,group){
 const family=room.family,side=room.shell.side,key=room.mystery.key,selected=i===key,pi=Math.PI, turn=pi/2;
 const brass='#d39b52@brass', ivory='#e7ce96@paper', walnut='#713c2e@wood', ink='#252334@iron', 
  iron='#536478@iron', wax='#e6bb89@wax', chalk='#e9e5c5@chalk', rust='#ab4432@paint',
  teal='#307573@paint', blue='#368fa3@water', leaf='#6c9855@paint', plum='#663045@cloth', cream='#f8dcb1@cloth',
  gold='#ffd067@brass', night='#1b354a@paint', jewel='#61d3db@glass', tint=[teal,plum,rust,night][(room.plan+i)%4];
 const twin=[-1,1];
 const B=(a,b,c,w,h,d,color,rz=0,rx=0,ry=0,lit=false)=>mesh.box(x+a*.01,y+b*.01,z+c*.01,w*.01,h*.01,d*.01,color,null,rx,ry,rz,lit);
 const N=(a,b,c,w,h,d,color,rz=0,lit=false)=>mesh.ball(x+a*.01,y+b*.01,z+c*.01,w*.01,h*.01,d*.01,color,rz,lit);
 const P=(a,b,c,top,bot,h,color,rz=0,rx=0,seg=12)=>mesh.pole(x+a*.01,y+b*.01,z+c*.01,top*.01,bot*.01,h*.01,color,rz,rx,false,seg);
 const R=(a,b,c,w,t,color,rx=0)=>mesh.ring(x+a*.01,y+b*.01,z+c*.01,w*.01,t*.01,color,rx);
 function drive(build,path,pivotX=0,pivotY=0){
   group(build,(m,b,v)=>{
     const moving=selected&&v.phase>0;
     const delay=moving?v.echo:0, success=moving?v.release:0;
     const wave=moving&&!v.still&&v.phase<3?Math.sin(v.time*3+i):0;
     const [dx=0,dy=0,dz=0,angle=0]=path(delay,success,wave,v);
     const cx=(x+pivotX*.01)*side,cy=y+pivotY*.01;
     const sin=Math.sin(angle*side),cos=Math.cos(angle*side);
     m[12]=cx+(b[12]-cx)*cos-(b[13]-cy)*sin+dx*.01*side;
     m[13]=cy+(b[12]-cx)*sin+(b[13]-cy)*cos+dy*.01;
     m[14]=b[14]+dz*.01;
     for(const j of [0,4,8]){m[j]=b[j]*cos-b[j+1]*sin;m[j+1]=b[j]*sin+b[j+1]*cos}
   });
 }
 const marked=(draw,from=1)=>{if(selected)group(draw,(m,b,v)=>{if(v.phase<from)m[13]=-50;});};
 const plinth=(h=4)=>{P(0,h/2,0,14,17,h,walnut);P(0,h+.6,0,15,15,1.2,brass)};
 const dial=(a,b,c,r)=>{P(a,b,c,r,r,2,night,0,turn);R(a,b,c+1,r,.86,brass);N(a,b,c+2,1.8,1.8,1,brass)};
 const lattice=(h)=>{for(const d of twin){B(d*19,h*.5,0,3,h,7,walnut);B(0,d===1?h-2:2,0,41,4,8,brass)}};
 const page=(a,b,c,w,h)=>{
   B(a,b,c,w,h,2,ivory);
   for(let k=0;k<4;k++)B(a-.8,b+h*.28-k*h*.13,c+1.2,w*(k===3?.49:.72),.85,.5,ink)
 };
 switch(family){
   case 2:{ // The interrupted shelf
     lattice(50);
     for(const d of twin){
       for(let j=0;j<2;j++){
         let h=28+5*((j+i+(d>0?1:0))%3);
         B(d*(9.5+j*4.8),h/2+4,0,4.35,h,12,j?walnut:tint);
         for(let q of [8,h-2])B(d*(9.5+j*4.8),q,6.25,4.22,1,1,brass)
       }
     }
     drive(()=>{B(0,24,0,11,39,13,ink);B(0,24,7,9,11,1,ivory);B(0,24,8,6.5,8,1,tint)},(d,s)=>[0,6*d-4*s,6*d+6*s,-.073*d],0,6);
     marked(()=>B(0,10,7,8,1.3,2,gold,0,0,0,true));break;
   }
   case 4:{ // Armillary
     plinth();P(0,13,0,2,4,17,brass);dial(0,33,0,16);
     R(0,33,0,17,.89,gold,turn*.8);
     for(let k=0;k<6;k++)N(9*Math.sin(k*2),33+11*Math.cos(k),2,.65,.65,.49,ivory);
     drive(()=>{B(0,39,4,1.6,14,1,brass);N(0,45,5,3,3,2,gold,0,true);
       B(0,45,5,9,.94,1,ivory);B(0,45,5,.94,9,1,ivory)},(d,s,w)=>[0,0,s*7,-1.22*d+.12*w+.7*s],0,33);break;
   }
   case 5:{ // Night bloom
     P(0,8,0,12,8,16,tint);P(0,16,0,13,13,3,brass);P(0,29,0,.86,1.14,23,leaf);
     for(const d of twin)N(6*d,27,0,4,10,3,leaf,-d*.87);
     for(let j=0;j<7;j++){
       let a=2*pi*j/7;
       drive(()=>N(Math.sin(a)*6,41+Math.cos(a)*6,2,3.8,6,2.3,cream,-a),
        (d,s,w)=>[Math.sin(a)*(4*d+w*.75),Math.cos(a)*(4*d+w*.75),s*6-d*2]);
     }
     N(0,41,5,5,5,4,gold);marked(()=>R(0,41,6,5.7,1,rust));break;
   }
   case 6:{ // Piano action
     B(0,10,0,41,20,24,ink);B(0,32,-7,41,28,7,walnut);
     for(let j=-3;j<=3;j++){
       B(j*5.4,20,5,5,4,18,ivory);
       B(j*5.4,33,-2,1,21,1,brass);
       if(![-1,3].includes(j))B(j*5.4+2.6,23,1,2.4,3,9,ink)
     }
     drive(()=>{B(0,33,4,2,21,3,teal);B(0,43,4,7,5,6,cream)},(d,s,w)=>[0,4*d+2*w,6*d+4*s,.41*d-.68*s+w*.23],0,24);
     break;
   }
   case 7:{ // Ward cot, drawn screen, turned cover
     lattice(49);B(0,13,7,38,8,20,cream);
     for(const d of twin)B(16*d,6,11,3,12,4,brass);
     N(-10,19,9,7,4,8,ivory);
     for(let k=0;k<6;k++)B(-14+5*k,33,-2,4.7,24,4,k%2?teal:blue);
     drive(()=>{B(7,18,10,19,6,19,tint);B(7,12,18,19,10,3,tint);B(7,10,19.6,19,1.7,1,cream)},(d,s,w)=>[-9*d,3*d+5*s+w,0,.16*d],0,19);
     marked(()=>B(13,21,12,4,2,4,gold));break;
   }
   case 8:{ // Bath and tap
     P(0,11,0,18,14,20,teal);P(0,21,0,19,19,2,ivory);
     P(-11,32,-9,2,2,32,brass);P(-5.5,47,-9,2,2,12,brass,turn);
     P(0,44,-9,2.4,2.4,6,brass);
     drive(()=>{P(0,23,0,16,15,3,blue);R(0,24,0,9,.48,jewel,turn)},(d,s,w)=>[0,10*d-9*s+w]);
     for(let k=0;k<3;k++)N(0,30+k*4,-8,1.26,1.8,1.26,jewel);
     dial(-11,33,-3,4);break;
   }
   case 9:{ // Reels and listening needle
     B(0,23,0,42,46,16,walnut);B(0,24,8,37,37,2,ink);
     for(const d of twin){
       dial(d*9,33,11,7.6);
       drive(()=>{for(let k=0;k<3;k++)B(d*9,33,12.5,1,12,1,ivory,pi*k/3)},(r,s,w)=>[0,0,2*s,r*.55+.42*w],d*9,33);
     }
     B(0,15,10,29,10,2,ivory);
     drive(()=>B(0,15,12,1.3,10,2,rust,-.08),(d,s,w)=>[0,0,0,.98*d-.26*s+.34*w],0,10);break;
   }
   case 10:{ // Cup and saucer
     plinth(8);P(0,12,0,18,14,4,ivory);R(0,14,0,16,.77,brass,turn);
     drive(()=>{P(-2,24,0,13,7,19,cream);P(-2,34,0,12,12,1,walnut);
       R(-2,34,0,13,.88,brass,turn);R(12,26,0,6,1.7,cream);P(-2,16,0,8,8,4,ivory)},
       (d,s,w)=>[0,9*d+4*s+w,0,-.21*d+.48*s],0,24);
     marked(()=>R(0,15.5,0,9,.89,rust,turn));break;
   }
   case 11:{ // The turned bust
     plinth(8);P(0,14,0,10,12,10,ink);
     drive(()=>{N(0,25,0,14,7,7,ivory);P(0,32,0,4,6,13,ivory);
       N(0,41,0,8,10,8,ivory);N(0,46,-1,8.8,6,8.8,iron);
       N(1,40,7,1.6,2.6,2.4,ivory);
       for(const d of twin)N(d*3,42,7,1.1,.8,.6,ink)},
       (d,s)=>[0,4*s,0,-.26*d+.55*s],0,23);
     marked(()=>B(4,17,6,18,2,9,night,.61));break;
   }
   case 12:{ // Easel with wet brush
     for(const d of twin)B(9*d,24.5*Math.cos(.26)+1.5*Math.sin(.26),0,3,49,3,walnut,.26*d);
     B(0,17,3,41,3,9,walnut);B(0,33,1,34,28,3,ivory);
     N(-4,35,3,8,7,1,tint);
     drive(()=>{B(6,27,6,1.6,34,2,brass,-.24);N(11,44,6,2.5,5,2,tint,-.24)},
       (d,s)=>[-7*d,-6*d,5*s,.51*s],6,27);
     marked(()=>N(3,28,4,7,5,1,blue,.5));break;
   }
   case 13:{ // Operating loom
     lattice(51);
     for(let j=-4;j<=4;j++)B(3.5*j,25,1,1.6,41,2,j%2?tint:cream);
     drive(()=>{P(0,24,5,1.42,1.42,33,gold,turn);N(0,25,7,7,2.41,2,walnut)},
       (d,s,w)=>[0,13*d-20*s+w*4,4*s]);
     marked(()=>B(0,27,3.5,2.4,38,1,rust));break;
   }
   case 14:{ // Coupled drive wheels
     lattice(47);dial(-6,16,4,10);dial(7,35,4,8);
     for(const d of twin)B(.5+d*10,26,4,2,25,3,ink,-.61);
     drive(()=>{for(let k=0;k<3;k++)B(-6,16,6,1.67,17,2,brass,k*pi/3);
       B(-6,16,8,3,15,1,rust)},(d,s,w)=>[0,0,0,1.23*d-.65*s+w*1.05],-6,16);
     drive(()=>N(11,12,9,3,5,3,rust),(d,s)=>[0,s*11]);break;
   }
   case 15:{ // Pipe organ and book
     B(0,9,0,40,18,14,walnut);
     for(let j=-3;j<=3;j++){
       const h=34-Math.abs(j)*6;
       P(j*5.4,17+h/2,-3,2.27,2.27,h,j%2?brass:iron);
       B(j*5.4,15+h,-.71,2.7,1.84,.83,ink)
     }
     for(const d of twin)B(9*d,17,7,18,3,17,ivory,.12*d,-.34);
     drive(()=>B(0,29,2,5.3,20,2,tint),(d,s,w)=>[0,8*d-12*s+w*3,3*s]);
     marked(()=>B(0,20,7,2.7,1.7,16,gold,0,-.35));break;
   }
   case 16:{ // Crossing the divider
     lattice(45);B(0,22,-8,36,37,3,blue);B(0,23,0,1.5,38,13,jewel);
     drive(()=>{
       N(-8,25,2,8,5,3,ivory);N(-4,26,5,1.2,1.2,.71,ink);
       for(const q of twin)N(-17,25+2*q,2,3.5,1.7,1.2,gold,-q*.53);
     },(d,s,w)=>[d*16-8*s,2*w-6*s,1+s*4]);
     for(let j=0;j<5;j++)N(3+2*j,12+5*j,2,1,1,1,jewel);
     break;
   }
   case 17:{ // The tipping balance
     plinth();P(0,23,0,1.7,3,38,brass);N(0,41,0,3,3,3,gold);
     drive(()=>{
       B(0,38,1,36,2,3,brass);
       for(const d of twin){
         B(14*d,28,1,1,18,1,iron);
         P(14*d,18,1,6,3,3,brass);
         B(14*d,21,1,9,2,6,d===1?ivory:iron);
       }
     },(d,s,w)=>[0,0,s*5,.295*d-.5*s+w*.052],0,29);
     marked(()=>B(9,6,8,13,1.2,6,ink));break;
   }
   case 18:{ // Origami crane and offering
     B(0,6,0,38,12,26,walnut);B(0,7,13,31,7,1,brass);
     drive(()=>{
       B(0,7,14,28,5,1,tint);N(0,7,15,1.6,1.6,1.6,brass);
     },(d,s)=>[0,0,4*s]);
     N(0,20,0,10,6,6,ivory);
     B(10,27,0,3,20,3,ivory,-.48);B(16,36,0,9,3,3,rust,-.32);
     for(const q of twin)drive(()=>P(q*9,26,0,.26,7.3,21,cream,-q*.67,0,3),
       (d,s,w)=>[0,7*d+2*w,0,q*(.52*d-.95*s)],q*9,26);
     marked(()=>B(4,21,8,3,14,2,gold,.48));break;
   }
   case 19:{ // Essay and pressure marks
     B(0,20,-4,35,40,7,tint);page(0,21,1,30,35);
     drive(()=>{B(1,25,5,23,26,1.6,cream);B(-6,25,6,1,21,.5,rust)},
       (d,s)=>[d*5,11*d-8*s,s*2,-.12*d],0,23);
     marked(()=>{for(let j=0;j<3;j++)B(0,9+3*j,3,19-j*3,1,.5,ink);});break;
   }
   case 20:{ // Travelling drawer
     B(0,22,-3,39,44,22,walnut);
     for(let j=0;j<3;j++)drive(()=>{
       B(0,8+14*j,8,35,12,11,tint);B(0,9+14*j,13.8,17,6,1,brass);
       B(0,9+14*j,14.5,15,4,.6,ivory);B(0,5+14*j,16,10,2,2,ink)
     },(d,s)=>[0,0,j===1?d*2+s*2:0]);
     marked(()=>{B(0,24,18,16,2,1,rust);B(0,27,18,2,7,1,rust)});break;
   }
   case 21:{ // Bell and pendulum
     lattice(52);
     P(0,38,0,7,14,18,brass);N(0,44,0,8,6,8,brass);P(0,29,0,15,15,2,gold);
     drive(()=>{P(0,21,0,1.3,1.3,18,ink);N(0,13,0,4,4,4,gold)},
       (d,s,w)=>[0,s*5,0,-.73*d+1.49*s+.154*w],0,29);
     marked(()=>B(10,8,0,10,1.3,7,ink));break;
   }
   case 22:{ // Glass vial and embossed seal
     P(0,15,0,12,12,29,tint);P(0,33,0,5,12,8,tint);
     P(0,41,0,5,5,9,tint);P(0,46,0,6,6,3,brass);
     P(0,16,0,12.5,12.5,13,ivory);
     drive(()=>P(0,50,0,5,5,6,walnut),(d,s)=>[0,4*s,0]);
     drive(()=>{P(0,16,14,6,6,2,plum,0,turn,6);B(0,16,16,2,9,1,gold)},
       (d,s)=>[0,0,2*s,1.317*d-1.3*s],0,16);
     marked(()=>B(0,16,16,8,1.8,1.3,gold));break;
   }
   case 23:{ // Ticket punch
     B(0,4,0,36,8,27,iron);
     for(const q of twin)B(q*14,23,-3,4,38,6,teal);
     page(0,26,1,24,32);
     drive(()=>{B(0,45,3,35,5,6,ink);P(0,39,6,3,3,9,brass)},
       (d,s)=>[0,-8*d+6*s]);
     marked(()=>{N(0,24,2.4,3,3,.62,ink);B(0,17,3,16,1.36,1,rust)});break;
   }
   case 24:{ // The folded paper house
     B(0,16,0,34,31,25,ivory);B(0,32,0,22,21,22,ivory,pi*.25);
     for(const d of twin){
       B(d*10.2,37,0,27,3,31,tint,-d*.595);
       B(10*d,22,13,7,8,1,night);B(10*d,22,14,.68,8,1,brass);
       B(10*d,22,14,7,1,1,brass);
     }
     B(10,42,-4,6,16,6,walnut);B(0,9,13,11,17,1,night);
     N(0,34,11,3.3,3.3,1,jewel);
     drive(()=>{B(0,9,14,10,17,1.2,rust);N(3,9,15,1.25,1.25,1,gold)},
       (d,s,w)=>[-5*d-6*s,0,1,0]);
     marked(()=>B(0,9,13.6,8,15,.6,gold,0,0,0,true));break;
   }
 }
}
