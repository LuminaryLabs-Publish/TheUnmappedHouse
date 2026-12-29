// Bedside Country. Pure journal mutations are shared by NexusGL interactions and the route checks.
const Bedside=(()=>{
 const places=bedside.places, routes=bedside.routes, tools=bedside.tools;
 const period=['Rain at dusk','Clear midnight','Rain before dawn','Pale morning'];
 const craft={2:'rain',5:'bridge',10:'shade',12:'dream'};
 const needs=['cup','climb','hour','dream','shade','rain','dream','hour','climb','shade','climb','spool','lamp','hour','rain','thaw','ending','lamp','cup','ending'];
 const memories=[
 'Under my bed there is a kitchen just big enough for the missing cup.',
 'Two taps, a rest, one more. Someone on the other side has learned our call.',
 'Beyond the dry basin a courtyard opens. Ione has hung our towels up to dry.',
 'Inside the little boat a paper girl is sleeping with a cup in her lap.',
 'The shadow on the nest has both wings. A bird has drawn the way to the tram.',
 'The pencil carries June rain into six acorn pots. Mina saves me the first seed.',
 'A whole bed came downriver in a paper boat. Nobody wanted to wake its passenger.',
 'A second moon follows the first by one stitch. Mina can stitch a clock after all.',
 'A minute hand is caught in the rafters. Senn winds back the evening for us.',
 'The moth has slept here every winter since the bed went missing.',
 'Behind the curtain my own reflection is still waiting on the other bank.',
 'I hear Ione in the clothesline. “I can hear you walking above me.”',
 'Someone with a silver ring folded the spare blanket into a boat.',
 'The other trail runs beside mine. For a while we were both awake.',
 'The landing above me is shorter. A woman’s feet are keeping pace with mine.',
 'The first draft ends with my name. The second leaves room to write one myself.',
 'We drink tea without speaking. It takes the whole hour.',
 'The rain chain ends in six acorn pots on our own windowsill.',
 'The two winters answer in time. A chair scrapes on our side of the wall.',
 'Ione left a second satchel at the school door. The pocket is exactly cup-shaped.'
 ];
 const names={cup:'Listening cup',key:'Brass key',patch:'Pocket loop',climb:'Stitched holds',lining:'Mended blanket',spool:'Moon spool',torch:'Tram torch',pane:'Cool glass',hour:'Borrowed hour',trail:'Slipper tracks',measure:'Frame measure',letter:'Letter to Ione',lamp:'Ione’s lamp',rafter:'Silver mirror',thaw:'Spare key',ending:'Chalk mark'};
 const stock=()=>({schema:1,done:{},visits:{},found:{},actions:{},pack:{},home:[],notes:{},order:[],favors:{},time:0,pip:'wild',look:{gain:1,x:false,y:false},last:0,undo:[],decor:{},prefix:0,resume:0});
 const index=(d)=>d%500;
 function restore(s,depth){
  let p=stock(),valid=s?.schema===1;
  if(valid){
   for(const k of ['done','visits','found','actions','pack','notes','favors','decor']){
    const v=s[k];if(v&&typeof v==='object'&&!Array.isArray(v))p[k]=Object.fromEntries(Object.entries(v).filter(([a,b])=>/^[\w.-]{1,40}$/.test(a)&&((typeof b==='string'&&b.length<=500)||Number.isSafeInteger(b)||b===true)))
   }
   for(const k of ['time','last','prefix','resume'])if(Number.isSafeInteger(s[k])&&s[k]>=0)p[k]=s[k];
   for(const k of ['order','home'])p[k]=Array.isArray(s[k])?[...new Set(s[k].filter(d=>Number.isInteger(d)&&d>=0&&d<5))]:[];
   p.undo=Array.isArray(s.undo)?s.undo.filter(a=>Array.isArray(a)&&a.length===2&&['bird','lamp','cup','boat'].includes(a[0])).slice(-12):[];
   if(Number.isInteger(s.savedAtlas?.depth)&&s.savedAtlas.depth>=20&&s.savedAtlas.depth<500)p.savedAtlas=s.savedAtlas;
   p.look={x:s.look?.x===true,y:s.look?.y===true,gain:Number.isFinite(s.look?.gain)?Math.min(2,Math.max(.35,s.look.gain)):1};
   if(['perch','with'].includes(s.pip))p.pip=s.pip
  }else{
   // Preserve the atlas cursor and seed. Old players retain the way forward.
   p.prefix=Math.min(depth,20);
   for(let d=0;d<p.prefix;d++){p.visits[d]=1;finish(p,d,0);if(d%4===3)returning(p,d)}
  }
  for(let [k,v] of Object.entries(p.done)){
   if(!/^([0-9]|1[0-9])$/.test(k)||!Number.isInteger(v)||v<0||v>2)delete p.done[k]
  }
  for(let [k,v] of Object.entries(p.pack))if(typeof v!=='string'||!(/^(case|joined|left (?:[0-9]|1[0-9]))$/.test(v)))delete p.pack[k];
  for(const k in p.decor)if(!['cup','boat','bird','lamp'].includes(k)||!['store','shelf','table','alcove'].includes(p.decor[k]))delete p.decor[k];
  for(const k of Object.keys(p.visits))if(!Number.isSafeInteger(p.visits[k])||p.visits[k]<0)delete p.visits[k];
  for(let i=0;i<20;i++){
   const result=p.done[i]!==undefined;
   if(result&&!craft[i])take(p,places[i].gift);
   const k=craft[i];if(!k||(!result&&depth!==i))continue;
   if(p.pack[k]==='joined')delete p.pack[k];
   if(!p.pack[k]&&!p.pack[k+'-a']&&!p.pack[k+'-b']&&result)p.pack[k]='case';
   for(const part of [k+'-a',k+'-b']){
    if(p.pack[k])p.pack[part]='joined';
    else if(!p.pack[part]||p.pack[part]==='joined')p.pack[part]='case'
   }
  }
  for(const i of [0,1,2,3,4])if(p.home.includes(i)&&p.done[4*i+3]===undefined)p.home=p.home.filter(a=>a!==i);
  if(p.time>10000000)p.time%=4;
  if(p.resume>=20||!p.visits[p.resume])p.resume=0;
  return p
 }
 function open(p,d){
  const a=p.home.includes(0),b=p.home.includes(1),c=p.home.includes(2);
  return d===0||((d===4||d===8)&&a)||(d===12&&b&&c)||(d===16&&p.home.includes(3))||(d===20&&p.home.includes(4))
 }
 function returning(p,d){
  const i=Math.floor(d/4);if(!p.home.includes(i)){p.home.push(i);p.order.push(i)}
  p.last=d;p.time++;return routes[i].returning
 }
 function next(d){return d<20&&d%4===3?0:d+1}
 function ready(p,k){return p.pack[k]==='case'}
 function take(p,k){if(!p.pack[k])p.pack[k]='case'}
 function visit(p,d){
  if(d>=20)return;
  p.visits[d]=(p.visits[d]||0)+1;
  if(craft[d]){const t=craft[d];take(p,t+'-a');take(p,t+'-b')}
 }
 function combine(p,k){
  if(!tools[k])return false;
  if(ready(p,k)){delete p.pack[k];p.pack[k+'-a']=p.pack[k+'-b']='case';return true}
  if(p.pack[k]||!ready(p,k+'-a')||!ready(p,k+'-b'))return false;
  p.pack[k+'-a']=p.pack[k+'-b']='joined';take(p,k);return true
 }
 function title(k){let [id,s]=k.split('-');return tools[id]?.[s==='a'?0:s==='b'?1:2]||names[k]||k}
 function finish(p,d,i){
  if(p.done[d]!==undefined)return false;
  p.done[d]=i;
  if(!craft[d])take(p,places[d].gift);
  else if(!p.pack[craft[d]]){visit(p,d);combine(p,craft[d])}
  if(d===6)p.favors.Mina=i?'felt':'lent';
  if(d===6&&!i)p.favors.blanket='cot';
  if(d===12&&p.favors.blanket==='cot')p.favors.blanket='spare';
  if(d===13)p.favors.trail=i?'watcher':'sleeper';
  if(d===19)p.favors.light=i?'school':'tea';
  if(d===15)p.favors.Ione=i?'read':'sealed';
  if(d===10)p.favors.Senn=i?'sleep':'tram';
  p.time++;return true
 }
 function attempt(p,d,i){
  const loc=places[d];if(!loc||p.done[d]!==undefined)return 'settled';
  if(craft[d]&&!ready(p,craft[d]))return 'craft';
  if(d===9&&!ready(p,'rain')||d===16&&(!ready(p,'cup')||!ready(p,'letter'))||d===18&&!ready(p,'cup'))return 'missing';
  if(!Number.isInteger(i)||!loc.choices[i]||loc.key>=0&&loc.key!==i)return 'retry';
  p.actions[d]=1;return 'cross'
 }
 function seal(p,d,i){
  if(!p.actions[d]||p.done[d]!==undefined)return false;
  if(d!==10&&d!==5&&d!==4&&d!==12&&d!==17)i=p.actions['choice'+d]??places[d].key;
  return finish(p,d,i)
 }
 const side=(p,d,k)=>p.found[d+'.'+k]===true;
 function learn(p,d,k){
  if(side(p,d,k))return false;
  p.found[d+'.'+k]=true;
  if(k===2)p.time++;
  return true
 }
 function canRecall(p,d){
  const prior=p.visits[d]>1&&p.done[d]!==undefined;
  return prior&&ready(p,needs[d])&&
   (d!==5||p.time%2===0)&&(d!==17||side(p,d,0))&&(d!==18||p.decor.cup&&p.decor.cup!=='store')
 }
 function place(p,k,where){
  if(!['cup','lamp','boat','bird'].includes(k)||!['table','alcove','shelf','store'].includes(where))return false;
  if(where!=='store'&&Object.values(p.decor).includes(where))return false;
  p.undo.push([k,p.decor[k]||'store']);p.undo=p.undo.slice(-12);p.decor[k]=where;return true
 }
 function undo(p){let last=p.undo.pop();if(last)p.decor[last[0]]=last[1]}
 function layout(d,seed){
  let h=103+d;for(let s of seed)h=Math.imul(h^s.charCodeAt(),16777619)>>>0;
  let sign=(h&1)?1:-1,span=5.4+d%3*.68,back=-3.96-(d%4)*.72;
  return {span,back,sign,high:3.8+d%4*.59,pattern:h%3,points:[[sign*(2.38+.19*(d%4)),.93,3.54+(d%3)*.31],[-sign*(span-1.5),.92,5.35],[sign*(span-1.5),.92,back+1.6],[-sign*2.54,.94,back+1.5],[0,.91,2.1],[-sign*2.62,1.2,3.6]]}
 }
 function walk(g,x,z,p,d){
  if(Math.abs(x)>g.span-1.151||z>7.09||z<g.back+.42)return false;
  if(Math.abs(x)<.792&&z<2.27&&z>1.292)return false;
  if(Math.abs(x)>1.071&&Math.abs(z+.16)<.278)return false;
  if(d===8&&z<g.back+1.35&&Math.abs(x)<.56)return false;
  if([4,5,8,16].includes(d)&&Math.hypot(x-g.points[5][0],z-g.points[5][2])<.543)return false;
  if(g.points.slice(0,4).some(([a,,b])=>Math.abs(x-a)<.99&&Math.abs(z-b)<.61))return false;
  if([4,5,10,12,17].includes(d)&&z>-.72&&z<.39){
    if(!p.actions[d]&&p.done[d]===undefined)return false;
    if(Math.abs(x)>1.02)return false
  }
  return true
 }
 function height(p,d,x,z){
  if(![4,5,10,12,17].includes(d)||!p.actions[d]&&p.done[d]===undefined)return 0;
  const u=softProgress((1.02-z)/1.56);
  return (d===4||d===17?.62:d===12?.085:.14)*u
 }
 const clock=p=>period[p.time%4];
 return {stock,restore,open,visit,returning,next,attempt,seal,finish,combine,ready,title,side,learn,canRecall,place,undo,layout,walk,height,clock,craft,memories,needs,period}
})();
