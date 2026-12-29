// Committed room facts are resolved *before* the ten Monarch operations.
// Controls request verbs. Only a tested relationship can open a passage.
const HM = (() => {
 const pilots={
  0:{kind:'bed',skill:'compare',start:'There’s one hollow in the quilt. In the glass, someone is still lying down.',
  probe:'Lift the quilt',again:'Move the lamp',compare:'Look in the mirror',answers:['Left pillow','Right pillow'],finish:'Turn the key in the glass',
  found:'The linen settles at once. Something in the mirror takes a second breath.',
  clue:'The {at} side still holds its shape in the glass. The bed itself is empty.',
  wrong:'That pillow springs back. In the glass, the other hollow is still deep.',
  reward:'A cold brass key rests in the seam. The red door has no handle.',
  done:'The key turns in my reflection. I trace the missing side of the bed.',
  hint:['Watch the bed and its reflection after lifting the quilt.','Find the hollow that stays pressed down.']},
  1:{kind:'hall',skill:'remember',start:'The same courtyard passes three times. A torn ribbon has caught on every latch.',
  probe:'Mark the sill',again:'Trace the ribbon',compare:'Walk one bay',answers:['Near locker','Middle locker','Far locker'],finish:'Lift the latch',
  found:'I leave chalk on the inside of the glass. A dry tap answers further down.',
  clue:'The {at} pane carries my chalk on the outside. The lockers face the windows.',
  wrong:'Through the vent I see only the courtyard. I need the bay with chalk outside.',
  reward:'The chalk fits the slit. Something behind the latch has gone quiet.',
  done:'A school bell rings inside my bedroom. The chalk has copied itself onto the map.',
  hint:['Leave a mark, then compare all three windows.','Match the outside chalk with the locker opposite it.']},
  3:{kind:'rain',skill:'cause',start:'A storm is trapped in a janitor’s bucket. Its rain falls up.',
  probe:'Tip the bucket',again:'Touch the puddle',compare:'Follow the leak',answers:['Slide left','Slide to centre','Slide right'],finish:'Unfold the wet map',
  found:'Water rises from the puddle. One pipe is drinking the drops.',
  clue:'Only the {at} pipe is wet. The paper is dry on the opposite wall.',
  wrong:'A small splash. The ceiling stays damp and the map stays dry.',
  reward:'The leak stops. Damp paper curls away from the wall, revealing a door.',
  done:'I draw the west wing into my notebook. The school never had one.',
  hint:['Look for water moving away from the bucket.','Slide the bucket beneath the wet pipe.']}
 };
 const at=(k,n)=>k==='hall'?['near','middle','far']:n===2?['left','right']:['left','centre','right'];
 function resolve(input) {
   const row=me[input.id], act=Math.floor(input.depth%500/100);
   let book=pilots[row.family] || chapterDesign(row,input,act);
   if(input.id===1)book={...book,
    start:'One pillow has a hollow in it.',
    compare:'Compare the pillows',finish:'Turn the brass key',
    found:'The bed sighs. Only one pillow springs back.',
    clue:'The {at} pillow stays pressed down. Something catches the light in its seam.',
    wrong:'That one filled with air. Look for the hollow.',
    reward:'A little brass key, warm from the pillow. It fits the upper doors of the dresser.',
    done:'The key turned. Beyond the brass rim, I saw a room lit by a different moon.',
    hint:['Watch how the pillows settle.','Find the one that stays pressed down.']};
   const n=book.answers.length, key=input.force??ni(input,'evidence')%n;
   if(pilots[row.family]&&input.depth%20!==0){
    const variant=input.depth%4,roman=i=>['I','II','III'][i],other=(key+1)%n;
    const pattern=variant===1?[key]:variant===2?[other,key]:variant===3?[key,n-1-key]:[other,key,other,key];
    let extra=variant===2?' I leave a mark on '+roman(other)+'.':'';
    if(variant!==1){
     let clue=variant===2?'The mark has reached '+roman(key)+'. Touch its old position, then its new one.':variant===3?'From here '+roman(key)+' moves with me. Mark it, then mark its place seen from behind.':'The marks read '+pattern.map(roman).join(' → ')+'. Repeat them from left to right.';
     book={...book,pattern,skill:variant===2?'memory':variant===3?'parallax':'sequence',found:book.found+extra,clue,answers:book.answers.map((v,i)=>roman(i)+' · '+v),wrong:'The mark fades. I can compare again.'+extra,hint:[book.found+extra,clue]}
    }
   }
   if(!Number.isInteger(key)||key<0||key>=n)throw Error('Unusable evidence');
   return {...book,key,n,act,variant:row.plan,word:at(book.kind,n)[key],
    stamp:[input.id,act,book.kind,key,ni(input,'evidence')].join('-')};
 }
 function blank(r){return {key:r.key,phase:0,pointer:r.mystery.initial??0,probeIndex:0,choice:-1,open:false,seen:[],log:[],line:r.mystery.start,revision:0,mark:-1,sequence:[],carry:''}}
 function valid(r,s){
   if (!s || s.key!==r.key || !Number.isInteger(s.phase)||s.phase<0||s.phase>4||!Number.isSafeInteger(s.revision)||s.revision<0||s.open!==(s.phase===4)||typeof s.line!=='string'||!Array.isArray(s.sequence)||!Array.isArray(s.log)||!s.log.every(x=>typeof x==='string')||!Array.isArray(s.seen)||!s.seen.every(x=>Number.isInteger(x)&&r.items[x])|| !Number.isInteger(s.choice)||s.choice< -1||s.choice>=r.mystery.n)return false;
   if(s.phase>=1&&s.mark!==r.mystery.stamp)return false;
   if(!Number.isInteger(s.pointer)||s.pointer<0||s.pointer>2||s.sequence.length>8||
      !s.sequence.every(i=>Number.isInteger(i)&&i>=0&&i<r.mystery.n))return false;
   if(s.phase===2&&s.sequence.length){
    const path=r.mystery.pattern;
    if(!path||s.sequence.length>=path.length)return false;
    if(r.mystery.skill==='isolate'?s.sequence.includes(r.mystery.key):s.sequence.some((x,i)=>path[i]!==x))return false
   }
   return s.phase<3||s.choice===r.mystery.key
 }
 function transit({room:r,state:s,slot:a}) {
   const m=r.mystery, stay={state:s,event:'ignored'};
   if(!valid(r,s)||s.open||a==null)return stay;
   if(Number.isInteger(a))a={op:'inspect',index:a};
   if(a.rev!=null&&a.rev!==s.revision)return stay;
   const i=a.index;
   function emit(event,line,delta={}){
    return {event,state:{...s,revision:s.revision+1,line,...delta},line};
   }
   if(a.op==='inspect'&&Number.isInteger(i)&&r.items[i]){
    const lines=['The mirror is cool. The shape of a door waits inside it.','Rain runs down the outer pane.','The grain is worn smooth at hand height.','My notes are damp at the corners.','There is a spot here that the dust avoids.'];
    return emit('look',r.items[i].name+'  ·  '+lines[i],{seen:[...new Set([...s.seen,i])]});
   }
   if(a.op==='reset')return emit('reset',m.start,{...blank(r),revision:s.revision+1,log:s.log});
   if(a.op==='probe'&&s.phase<=1)return emit('test',m.found,{phase:1,probeIndex:a.index??0,mark:m.stamp,choice:-1});
   if(a.op==='compare'&&s.phase===1){
      const line=m.clue.replaceAll('{at}',m.word);
      return emit('evidence',line,{phase:2,choice:-1});
   }
   if(s.phase===2&&a.op==='choose'&&Number.isInteger(i)&&i>=0&&i<m.n){
      if(m.pattern)return applyPattern(r,s,i,emit);
      if(i!==m.key)return emit('wrong',m.wrong,{choice:i,phase:1});
      return emit('found',m.reward,{choice:i,phase:3});
   }
   if(s.phase===3&&a.op==='finish'&&s.mark===m.stamp&&s.choice===m.key)
     return emit('open',m.done,{phase:4,open:true,carry:m.carry||m.done});
   return stay
 }
 function remember(res){
   if(res.event==='ignored'||res.event==='look')return {event:res.event,state:res.state};
   return {event:res.event,state:{...res.state,log:[...res.state.log,res.line].slice(-7)}}
 }
 function configure(){
   const original={...Da};
   Da.architecture=input=>original.architecture({...input,mystery:resolve(input)});
   Da.objects=r=>({...original.objects(r),hero:r.mystery.kind});
   Da.interior=r=>{let o=original.interior(r);return pilots[r.family]?o:designInterior(o)};
   Da.atmosphere=r=>({...original.atmosphere(r),focal:r.mystery.kind});
   Da.anomaly=r=>({...r,source:4,destination:0,sign:-1,rule:r.mystery.stamp,clue:[r.mystery.kind,r.mystery.start]});
   Da.interaction=r=>({...r,chapter:r.mystery.act,labels:r.items.map(x=>x.name),verbs:['probe','compare','choose','finish']});
   Da.audio=r=>({...original.audio(r),surface:r.shell.construction});
   Da.integration=r=>({...r,key:[3,r.seed,r.id,r.rule].join('.'),entry:atlas[r.depth%500].entry,exit:atlas[r.depth%500].exit});
   Da.validate=r=>{
      const issues=Zy(r);
      if(!r.mystery||r.mystery.kind!==r.hero||r.rule!==r.mystery.stamp||!r.mystery.answers[r.mystery.key]||r.focal!==r.hero||r.exit!==atlas[r.depth%500].exit||r.entry!==atlas[r.depth%500].entry||r.id!==atlas[r.depth%500].id||r.entry===r.exit)issues.push('story mismatch');
      if(issues.length)throw Error(issues.join(' / ')+' in '+r.id);
      return qualifyAssembly(r);
   };
   Da.inspect=transit;Da.remember=remember;Na=blank;
 }
 return {configure,valid,transit,remember,blank,resolve};
})();
