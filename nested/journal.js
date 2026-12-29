 // Shared field controls. A pin can only be used in reach. Seated mode
 // offers the same operations from the notebook, through the same reducer.
 let downAt;
 stage.addEventListener('pointerdown',event=>{downAt=[event.clientX,event.clientY]},{capture:true});
 stage.addEventListener('click',event=>{
  if(event.detail&&event.target.closest('.pin,#touchField')&&downAt&&Math.hypot(event.clientX-downAt[0],event.clientY-downAt[1])>9){
   event.preventDefault();event.stopImmediatePropagation()
  }
 },{capture:true});
 const region=()=>!!w.country&&!w.returned&&w.depth<20;
 let fieldMessage='',focusedField=null,reportTimeout=0,lastField=0;
 const notice=(msg,hold=9800)=>{
  clearTimeout(reportTimeout);fieldMessage=msg;line(msg);
  if(hold)reportTimeout=setTimeout(()=>{if($('line').textContent===msg){line('');fieldMessage=''}},hold)
 };
 function syncCountry(s){
  const p=w.country,d=w.depth;
  s.open=p.done[d]!==undefined;s.phase=s.open?4:p.actions[d]?3:p.actions['seen'+d]?1:0;s.choice=-1;
  s.line=bedside.places[d].goal
 }
 function nextClue(){
  const p=w.country;
  if(Bedside.open(p,20))return 'There is chalk on my pillow. The school is on the other side.';
  if(Bedside.open(p,16))return 'There is a letter in the brass box by the front door.';
  if(Bedside.open(p,12))return 'The spool is ticking. Put it beside the clock in the study.';
  if(Bedside.open(p,4))return !p.home.includes(1)&&!p.home.includes(2)?'Something ticks inside my pillow. A feather stirs at the foot of the quilt.':p.home.includes(1)?'My pillow is ticking.':'A feather lifts the foot of the quilt.';
  return 'Something low in the room has a different light.'
 }
 const fieldButton=(parent,label,fn,id)=>{
   let b=add(parent,'button');b.type='button';b.textContent=label;
   if(id)b.dataset.field=id;b.onclick=fn;return b
 };
 function promptField(text,options){
  const bar=$('verbs');bar.replaceChildren();notice(text,0);
  for(const [name,fn,id] of options)fieldButton(bar,name,fn,id);
  fieldButton(bar,'Back',()=>{notice('');paint()},'back')
 }
 function changed(msg){
  persist();paint();notice(msg);
  sound.event('inspect',storyCameraPosition())
 }
 function storyCameraPosition(){
  const c=storyCamera(renderer.pose());return [c.x,c.y,c.z]
 }
 function waypoint(p,d){
  if(d===0)return [0,.48,2.15];
  if(d===4)return [2.62,.91,2.95];
  if(d===8)return [2.94,1.04,1.38];
  if(d===12)return [11.54,.93,1.64];
  if(d===16)return [4.02,.87,9.99];
  return [2.04,1.05,1.41]
 }
 async function excursion(d,reverse=false){
  if(busy||crossing||!region())return;
  const p=w.country;if(!reverse&&!Bedside.open(p,d))return;
  if(notes.open)notes.close();const snapshot=structuredClone(w);
  busy=true;crossing=true;stage.dataset.travel='true';
  try{
   rememberWest();
   p.time++;
   p.resume=d===0&&reverse?w.depth:0;
   if(d===0)p.last=w.depth;
   if(d===20&&p.savedAtlas){d=p.savedAtlas.depth;w.state=p.savedAtlas.state;delete p.savedAtlas}
   else w.state=null;
   w.depth=d;w.pose=null;w.fieldPose=null;landing=null;scope++;cache=null;
   Bedside.visit(p,d);sound.event('pass',storyCameraPosition());await load();
   if(!display)throw Error('Unable to enter');
   if(d===0)notice(nextClue());
  }catch(e){console.error(e);w=snapshot;cache=null;await load()}
  finally{crossing=false;busy=false;stage.dataset.travel='false';if(display)project(display)}
 }
 function fieldList(){
  const p=w.country,d=w.depth,t=bedside.places[d],items=[];
  const put=(key,label,pos,fn)=>items.push({key,label,pos,fn});
  if(d===0){
   for(let [i,title] of [[4,'Fold down the quilt'],[8,'Listen to the pillow'],[12,'Wind the study clock'],[16,'Turn the brass latch'],[20,'Follow the chalk seam']])
    if(Bedside.open(p,i))put('out'+i,title,waypoint(p,i),()=>excursion(i))
  }
  const g=room.grid;
  if(d>=2){
   put('main',t.stations[0],g.points[0],investigate);
   put('other',p.done[d]!==undefined?'Look again':p.actions[d]?'Finish the crossing':'Look across',g.points[3],completeScene);
   if([4,5,8,16].includes(d))put('friend',d===4?'Pip':d===5?'Mina':d===8?'Senn':'Ione',g.points[5],talk);
  }
  for(const [tool,owner] of Object.entries(p.pack))if(owner==='left '+d){
   put('pickup-'+tool,'Pick up '+Bedside.title(tool),d<2?[4.19,.79,5.21]:g.points[1],()=>{p.pack[tool]='case';changed(Bedside.title(tool)+' is back in the case.')})
  }
  for(let k=0;k<2;k++)put('side'+k,t.stations[k+1],d<2?(d?[[1.39,.94,10.15],[11.57,1,1.65]]:[[-.47,1.14,10.21],[1.41,.94,10.18]])[k]:g.points[k+1],()=>aside(k));
  if(d===5&&p.visits[5]>1&&p.time%2&&p.done[5]!==undefined)put('weather','Listen for rain',g.points[2],()=>notice('The garden is dry. Rest until rain at dusk in the notebook.'));
  if(Bedside.canRecall(p,d))put('echo','Listen again',d<2?[2.54,.6,2.94]:g.points[2].map((x,i)=>i===0?x-.58:x),recall);
  return items
 }
 function fieldVisible(button,c){
  let [x,,z]=button.site,dx=x-c.x,dz=z-c.z;
  return dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw)>.08&&Math.hypot(dx,dz)<(w.markers?4.5:1.45)
 }
 function fieldPins(make,root,bar){
  for(let obj of fieldList()){
   const b=make('',()=>{
    if(inactive())return;
    if(!w.assisted&&Math.hypot(obj.pos[0]-storyCamera(renderer.pose()).x,obj.pos[2]-storyCamera(renderer.pose()).z)>1.52)return notice('A little closer.');
    obj.fn()
   },root);
   b.site=obj.pos;b.field=obj;b.className='pin'+(w.markers?'':' clear');b.tabIndex=-1;b.dataset.site=obj.key;b.setAttribute('aria-label',obj.label);add(b,'span').textContent=obj.label
  }
 }
 notes.addEventListener('close',()=>{if(display&&!busy)project(display)});
 let pointer=add(stage,'button','touchField');
 pointer.hidden=true;pointer.onclick=()=>focusedField?.click();
 function fieldFrame(g){
  const c=storyCamera(g.pose);
  if(notes.open||crossing||busy){pointer.hidden=true;return}
  if(room.countrySite&&!inactive()&&Date.now()-lastField>1400){
   lastField=Date.now();
   if(w.fieldPose?.x!==c.x||w.fieldPose?.z!==c.z||w.fieldPose?.yaw!==c.yaw){w.fieldPose={depth:w.depth,x:c.x,z:c.z,pitch:c.pitch,yaw:c.yaw,fov:c.fov};persist()}
  }
  let best=Infinity;focusedField=null;
  for(let b of $('targets').children)if(b.field){
   let [x,,z]=b.site,dx=x-c.x,dz=z-c.z,r=Math.hypot(dx,dz),score=r-.46*((dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw))/r);
   if(r<=1.48&&score<best&&fieldVisible(b,c)){best=score;focusedField=b}
  }
  pointer.hidden=!focusedField;
  if(focusedField&&pointer.textContent!==focusedField.field.label)pointer.textContent=focusedField.field.label
 }
 function fieldHint(){
  const p=w.country,d=w.depth,t=bedside.places[d];
  if(w.state.open)return notice('Return to the small light at the centre. Walk into the '+atlas[d].exit+'.');
  if(p.actions[d])return notice('Find the low table across the room, beyond the arch.');
  notice(!hints++?t.goal:t.key<0?'Both choices will hold.':t.choices[t.key]+'. Start with the '+t.stations[0]+'.')
 }
 function investigate(){
  const p=w.country,d=w.depth,t=bedside.places[d],k=Bedside.craft[d];
  if(p.done[d]!==undefined)return notice(t.reward+(d===6?(p.done[6]?' The new felt has stopped the draught.':' I recognise my blanket.'):d===10?(p.done[10]?' The baby is still asleep.':' Senn has left a ticket for me.'):d===13?(p.done[13]?' The awake prints are lit.':' The sleeping trail is warm.'):''));

  if(p.actions[d])return notice('The way holds. Cross to the other table.');
  p.actions['seen'+d]=1;paint();
  if(k&&!Bedside.ready(p,k)){
   const [a,b,c]=bedside.tools[k];
   if(!Bedside.ready(p,k+'-a')||!Bedside.ready(p,k+'-b'))return notice('A piece is missing. Recover it in the pencil case.');
   promptField(a+' and '+b.toLowerCase()+'. They look as if they might fit.',[
    ['Make '+c.toLowerCase(),()=>{if(Bedside.combine(p,k)){persist();investigate()}else notice('Check Lost and found in the notebook.')},'craft']]);return
  }
  promptField(t.clue,t.choices.map((s,i)=>[s,()=>{
    const result=Bedside.attempt(p,d,i);
    if(result==='retry'){sound.event('turn',storyCameraPosition());return notice((d===10?'The button lands in the soft tray. ':'It slips back into place. ')+t.clue,0)}
    if(result==='missing')return notice('Check your pencil case and Lost and found. '+(d===9?'I need the rain jar.':d===16?'I need the cup and letter.':'I need the cup.'));
    if(result!=='cross')return;
    p.actions['choice'+d]=i;
    changed(({4:'Follow the stitches up the wall.',5:'Walk across the pencil.',10:'The button is safe. Walk across the shadow.',12:'Step beneath the quilt.',17:'Follow the lit rafter.'})[d]||'Something moved at the far table. Go and look.')
   },'try'+i]))
 }
 function completeScene(){
  const p=w.country,d=w.depth,t=bedside.places[d];
  if(p.done[d]!==undefined)return notice(t.reward+(d===6?(p.done[6]?' The new felt has stopped the draught.':' I recognise my blanket.'):d===10?(p.done[10]?' The baby is still asleep.':' Senn has left a ticket for me.'):d===13?(p.done[13]?' The awake prints are lit.':' The sleeping trail is warm.'):''));

  if(!p.actions[d])return notice('I need to look at the '+t.stations[0]+' first.');
  const decide=i=>{
   if(!Bedside.seal(p,d,i))return;
   if(d===4&&p.pip==='wild')p.pip=i?'with':'perch';
   if(d===19)w.facts.thread=i?'right':'left';
   changed(t.reward+' Look for the little light in the middle of the room.')
  };
  if(d===10)return promptField('The last tram is coming. Upstairs a sleeper stirs.',[['Leave light for the tram',()=>decide(0),'tram'],['Draw the shade',()=>decide(1),'sleeper']]);
  if(d===4)return promptField('A warm ball of feathers settles on my cuff.',[['Offer Pip a perch',()=>decide(1),'perch'],['Travel alone',()=>decide(0),'solo']]);
  decide(p.actions['choice'+d])
 }
 function talk(){
  const d=w.depth,p=w.country;
  if(d===4)return promptField('Pip can scout a high ledge, or stay on the sill.',[['Call Pip',()=>{p.pip='with';changed('A tiny weight on my shoulder.')},'call'],['Leave a perch',()=>{p.pip='perch';changed('Pip learns the way to my kitchen.')},'leave']]);
  const who=d===5?'Mina':d===8?'Senn':'Ione';
  p.favors['talk'+who]=(p.favors['talk'+who]||0)+1;
  const words=d===5?(p.done[6]===0?'They still sleep under your blanket. I left you a spare.':p.done[6]===1?'The little felt lining kept them warm.':'I mend things that are on their way somewhere.'):d===8?(p.done[10]===0?'We caught the very last tram.':p.done[10]===1?'The baby slept through the bell.':'Count the pause too. A rest is a little bit of time.'):(p.done[15]?'I knew the last line before I heard it.':'I kept your letter sealed. The paper still smells of home.');
  changed((residentHere(d,p)?who+' says, “':'A note from '+who+'. “')+words+'”')
 }
 function aside(k){
  let p=w.country,d=w.depth,t=bedside.places[d],task=t.side[k],q=craftPlan.finds[d][k],solved=Bedside.side(p,d,k);
  if(solved)return notice(q[3]);
  let i=(room.grid?.pattern||0)+d+k;
  const answer=()=>{
   if(!Bedside.learn(p,d,k))return;
   if(k===1&&d===10)p.favors.tramTicket='answered';
   if(k===0&&d===17)p.favors.garden='repaired';
   if(d===0&&k===0){for(let part of ['rain-a','rain-b'])if(!p.pack[part])p.pack[part]='case'}
   changed(q[3])
  };
  let opts=[[q[1],answer,'match'],[q[2],()=>notice('Try the other way. '+q[0],0),'miss']];
  if(i%2)opts.reverse();
  promptField(q[0],opts)
 }
 function recall(){
  const p=w.country,d=w.depth;if(!Bedside.canRecall(p,d))return;
  if(!Bedside.side(p,d,2)){
   if(d===8||d===1||d===17){
    const tool=p.pip==='with'?'Send Pip':d===17?'Hook the rain chain':d===8?'Tilt a mirror':'Tap the cup';
    return promptField(bedside.places[d].echo,[[tool,()=>finishRecall(p,d),'listen']])
   }
  }
  finishRecall(p,d)
 }
 function finishRecall(p,d){
  Bedside.learn(p,d,2);
  const detail=d===13?(p.done[13]?' In the dream I heard her singing.':' The watcher saw who left the lamp.'):d===10?(p.done[10]?' The last tram waited.':' One window is still lit.'):'';
  changed(Bedside.memories[d]+detail+(d===6?(p.done[6]?' A drawing on the felt shows the boat.':' A sleeper whispers the story to me.'):d===16?(p.done[15]?' Ione reads the next line.':' The seal is still unbroken.'):''))
 }

 function notebook(){
  const p=w.country,d=w.depth,t=bedside.places[d];
  let page=$('fieldBook')||document.createElement('section');page.id='fieldBook';page.replaceChildren();
  $('map').after(page);pointer.hidden=true;
  const block=(title,key,open=false)=>{
   const a=add(page,'details');a.dataset.chapter=key;
   add(a,'summary').textContent=title;a.open=open;return a
  };
  const refresh=()=>{const y=notes.scrollTop,opened=[...page.querySelectorAll('details[open]')].map(a=>a.dataset.chapter);
   paint();renderer.state();notebook();for(const a of page.children)a.open=opened.includes(a.dataset.chapter);notes.scrollTop=y};
  const task=(a,name,fn,id)=>fieldButton(a,name,()=>{fn();refresh()},id);
  const sentence=(a,t)=>add(a,'p').textContent=t;
  const action=(a,name,fn,key)=>fieldButton(a,name,()=>{notes.close();fn()},key);
  if(region()){
   $('map').textContent=t.name+'   ·   '+Bedside.clock(p);
   $('history').textContent='The Bedside Country   /   '+p.home.length+' of 5 journeys home';
   const trail=block('Where I am','trail',true);
   sentence(trail,d===0?nextClue():d===1?'Something about the pillows looks different in this light.':w.state.open?'The '+atlas[d].exit+' is open.':t.goal);
   sentence(trail,'Approach an object and tap its name, or press F. Turn around with T at home. N closes this book.');
   if(w.assisted){
    for(const obj of fieldList())action(trail,obj.label,obj.fn,'use-'+obj.key);
    if(available())action(trail,first()?'Follow the lamps':'Walk through',()=>void go(),'walk')
   }
   if(d>=2){action(trail,'Take the way home',()=>excursion(0,true),'home');
    if(d%4)action(trail,'Retrace my steps',()=>excursion(d-1,true),'previous')}
   else if(!d&&p.resume>1&&p.resume<20)action(trail,'Resume '+bedside.places[p.resume].name,()=>excursion(p.resume,true),'resume');
   if(p.pip==='with')action(trail,'Ask Pip to scout',()=>notice(d>1?p.actions[d]?'Pip calls from beyond the centre of the room.':'Pip flutters over the '+t.stations[0]+(room.grid.sign>0?' on the right.':' on the left.'):nextClue()),'scout');
   const mapBox=block('My journeys   ·   '+Object.values(p.visits).filter(Boolean).length+' places','map');
   for(const route of bedside.routes){
    if(!Bedside.open(p,route.start))continue;
    add(mapBox,'h3').textContent=route.name+(p.home.includes(route.start/4)?'  ✓':'');
    sentence(mapBox,p.home.includes(route.start/4)?route.returning:route.via);
    for(let j=route.start;j<route.start+4;j++){
     if(!p.visits[j])continue;
     const place=bedside.places[j];sentence(mapBox,(p.done[j]!==undefined?'✓ ':'○ ')+place.name+'   ·   '+[0,1,2].filter(k=>Bedside.side(p,j,k)).length+'/3');
     if(j===d||p.done[j]!==undefined)for(let k=0;k<2;k++)sentence(mapBox,(Bedside.side(p,j,k)?'✓ ':'· ')+place.side[k]);
     if(p.done[j]!==undefined&&p.pack[Bedside.needs[j]])sentence(mapBox,Bedside.side(p,j,2)?Bedside.memories[j]:place.echo);
     if(j===6&&p.done[6]!==undefined)sentence(mapBox,p.done[6]?'Mina lined the cot with felt.':'My blanket is with the sleepers. A spare waits at the fort.');
     if(j===15&&p.done[15]!==undefined)sentence(mapBox,p.done[15]?'Ione read the letter aloud.':'I left Ione’s letter sealed.');
     if(j===19&&p.done[19]!==undefined)sentence(mapBox,p.done[19]?'I took the light to school.':'A place is set for Ione.');
     if(p.notes[j])sentence(mapBox,'“'+p.notes[j]+'”')
    }
   }
   const note=add(mapBox,'textarea','sketch');note.maxLength=350;note.value=p.notes[d]||'';note.placeholder='Leave a note about this place';note.setAttribute('aria-label',note.placeholder);
   note.oninput=()=>{p.notes[d]=note.value;persist()};
   const bag=block('Pencil case & workbench','kit');
   for(const [k,v] of Object.entries(p.pack))if(v!=='joined'){
    if(v==='case')task(bag,Bedside.title(k)+' · put down',()=>p.pack[k]='left '+d,'drop-'+k);
    else task(bag,'Recover '+Bedside.title(k)+' from '+bedside.places[Number(v.split(' ')[1])]?.name,()=>p.pack[k]='case','recover-'+k)
   }
   sentence(bag,'Lost and found brings back anything left behind. You can take a tool apart and fit it together again.');
   for(const [k,[a,b,c]] of Object.entries(bedside.tools)){
    if(Bedside.ready(p,k)||Bedside.ready(p,k+'-a')&&Bedside.ready(p,k+'-b'))task(bag,Bedside.ready(p,k)?'Unmake '+c:a+' + '+b+' → '+c,()=>Bedside.combine(p,k),'build-'+k)
   }
   const rules=block('Things I have learned','skills');
   for(const [j,name] of [[0,'Shrink by approaching a seam. Back away to grow.'],[4,'Climb into the nap.'],[10,'A shutter can make a solid path.'],[12,'A familiar patch can open a dream.']])if(p.done[j]!==undefined)sentence(rules,name);
   if(w.tea===3)sentence(rules,'The missing cup lets me hear rooms through the floorboards.');
   for(const [name,ids] of [['Rain preserves outlines',[2,9,18]],['Shadows bear weight',[10,17]],['Cloth remembers touch',[3,6,12]]]){
    const n=ids.filter(x=>p.done[x]!==undefined).length;if(n)sentence(rules,name+(n>1?'   ✓':'   ?'))
   }
   for(const name of ['Mina','Senn','Ione'])if(p.favors['talk'+name])sentence(rules,name+' · '+p.favors['talk'+name]+' conversations · '+(p.favors[name]||'first meeting'));
   if(p.pip!=='wild')task(rules,p.pip==='with'?'Send Pip to the window':'Call Pip',()=>p.pip=p.pip==='with'?'perch':'with','pip');
   const roomBox=block('Rest & arrange the house','rest');
   for(let i=0;i<4;i++)task(roomBox,(p.time%4===i?'✓ ':'')+Bedside.period[i],()=>{p.time+=((i-p.time%4+4)%4)||4},'time'+i);
   if(d===0){
    sentence(roomBox,'Keep the doorways clear. Choose one stand for each miniature.');
    for(const [k,ok] of [['cup',p.pack.cup],['boat',Bedside.side(p,3,1)],['bird',p.pip!=='wild'],['lamp',p.pack.lamp]])if(ok){
     sentence(roomBox,k+' · '+(p.decor[k]||'store'));
     for(const pos of ['table','shelf','alcove','store'])task(roomBox,pos,()=>{if(!Bedside.place(p,k,pos))p.favors.fit='That space is taken.';else delete p.favors.fit},'place-'+k+'-'+pos)
    }
    if(p.undo.length)task(roomBox,'Undo placement',()=>{Bedside.undo(p);delete p.favors.fit},'undo');
    if(p.favors.fit)sentence(roomBox,p.favors.fit)
   }
  }
  const pref=block('Look & movement','look');
  for(let k of ['x','y'])task(pref,'Invert '+(k==='x'?'horizontal':'vertical')+' · '+(lookPrefs[k]?'on':'off'),()=>lookPrefs[k]=!lookPrefs[k],'look-'+k);
  const label=add(pref,'label');label.textContent='Look sensitivity ';
  const speed=add(label,'input','gain');speed.type='range';speed.min=.35;speed.max=2;speed.step=.05;speed.value=lookPrefs.gain;speed.oninput=()=>{lookPrefs.gain=Number(speed.value);persist()};
  sentence(pref,'Assisted walking below also makes nearby actions available under Where I am.');
  if(!region()&&!w.returned&&w.depth>=20&&w.depth<500)action(pref,'Visit the Core House',()=>{
    p.savedAtlas={depth:w.depth,state:w.state};w.state=null;w.depth=0;w.pose=null;cache=null;Bedside.visit(p,0);load()
  },'visit-home')
  if(region()&&d===0&&p.savedAtlas)action(pref,'Resume the atlas',()=>{w.depth=p.savedAtlas.depth;w.state=p.savedAtlas.state;w.pose=null;cache=null;delete p.savedAtlas;load()},'resume-atlas')
 }

