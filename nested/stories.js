// Each family supplies a real experiment, the evidence it produces, an embodied
// operation and a specific change carried back into the map.
const houseChapters={
2:['paper','align','The library map has a blank square where my house should be.','Lay down the tracing','Compare the shelf gaps','shelf','The torn edge of the paper continues into one empty shelf.','Slide the shelf','A corridor grows from the edge of my tracing.'],
4:['orrery','parallax','One star moves with the glass.','Rotate the sight ring','Change sightlines','star','The fixed stars slide past. One stays caught on the lens.','Cover the lens','A brass lid swings away from the night sky.'],
5:['petals','isolate','A flower opens where the light cannot reach.','Pull the blind','Check the shadows','pot','One blossom keeps opening in the dark.','Turn the pot','Roots slip out of a crack in the floor.'],
6:['ivory','sequence','A silent piano is still playing in the lid.','Dampen the strings','Follow the hammers','key','The reflected hammers rise without striking a string.','Lower the felt','The last hammer strikes a lock inside the lid.'],
7:['cot','memory','Someone has drawn a curtain around an empty cot.','Close the screens','Look behind the folds','cot','One crease travels through the curtain into a blanket.','Pull the blanket','A neat square of light remains on the mattress.'],
8:['basin','isolate','My feet are dry. The water is above the rim.','Pull the plug','Watch the waterline','valve','One basin fills even as the drain empties.','Close the inlet','Three red tiles sink beneath my feet.'],
9:['wire','sequence','My voice arrives a little before I speak.','Stop the tape','Read the needles','switch','The level needles answer before the tape moves.','Rewind the message','I hear my mother calling through the static.'],
10:['tea','memory','The place has been set for someone who has already gone.','Turn the cup handles','Cross the parlour','cup','Only one saucer remembers the wet ring.','Set the place','A chair draws itself up to the table.'],
11:['bust','parallax','One of the sculptures casts a shadow towards the lamp.','Shade the lamp','Circle the plinth','bust','A stone face follows the light instead of the shadow.','Rotate the plinth','The marble tilts. A stair opens in the base.'],
12:['brush','compare','The rinse water has gone colourless.','Wash the brushes','Compare the swatches','brush','New pigment blooms on a dry brush.','Touch the canvas','A wet rectangle fills the empty frame.'],
13:['warp','sequence','The loom has no treadle left to press.','Stop the shuttle','Trace the strands','thread','The weave moves past a stationary shuttle.','Release the heddle','A red seam runs all the way to the door.'],
14:['gear','isolate','Someone pulled the emergency stop. The shadows kept turning.','Cut the power','Check the drive belts','drive','A belt still turns when the motor is dark.','Throw the isolator','The last wheel stops. The house starts again.'],
15:['reed','sequence','The choir is gone. The hymn is still breathing.','Fold a hymnal page','Read the shutters','reed','The organ breathes the creases of the paper.','Close the shutter','The folded page settles into a little roof.'],
16:['fin','parallax','There is a fish on the dry side of the glass.','Stand by the divider','Look along the glass','sluice','One fish crosses a solid seam.','Lift the sluice','The dry channel fills with reflected rooms.'],
17:['token','compare','The lightest note casts the heaviest shadow.','Balance the notes','Watch the pans','note','An empty pan sinks beneath a paper shadow.','Turn over the note','My address is printed where the value should be.'],
18:['crane','memory','A paper crane waits at an empty shrine.','Fold the paper','Return to the shrine','crane','Only one wing keeps the crease.','Lift the offering','A drawer opens beneath the folded wing.'],
19:['desk','align','Someone wrote a whole essay without ink.','Lay down clean paper','Follow the indentation','page','The last line continues past a margin.','Lift the missing page','The letters rise from the wood. They spell my name.'],
20:['file','align','The street ends in the middle of the records office.','Unroll the floor plan','Trace the missing street','drawer','A road continues into the grain of a drawer.','Pull the drawer','An address slips beneath the archive door.'],
21:['bell','sequence','One of the bells has a shadow that strikes early.','Catch the ropes','Read the clappers','bell','A silent strike precedes the visible one.','Catch the clapper','The missing hour falls into my hand.'],
22:['seal','compare','Every label is correct. One seal is quite wrong.','Raise the bottles','Compare their seals','seal','One glass seal stands proud of its own shadow.','Fit the recess','The embossed mark opens a panel in the cabinet.'],
23:['punch','memory','My return ticket has been punched on the wrong day.','Punch the ticket','Cross the underpass','platform','A hole like mine appears in a destination board.','Board the train','The windows fill with the lights of home.'],
24:['house','align','A little house is hidden behind the family books.','Trace the bookplate','Compare the rooflines','house','A tiny address lies inside the shadow of a roof.','Lift the roof','The house folds down to the size of my palm.']
};
const houseNames=['Left','Centre','Right'];
function chapterDesign(row,input,act){
 const [kind,type,start,probe,compare,noun,found,finish,done]=houseChapters[row.family];
 const key=input.force??ni(input,'evidence')%3, salt=ni(input,'trace'), letters=['I','II','III'];
 const old=input.memories||{}, reprise=input.depth%20!==0, finale=input.id===499;
 // After the teaching group, rotate the six deductions without disturbing the
 // original map order. Every 25-room block includes a full turn of the cycle.
 const rotation=['align','memory','sequence','isolate','parallax','compare'];
 const mode=finale?'home':!reprise?type:rotation[(input.depth+2*act)%6];
 // Preserve a specific cue across the comparison and into the following act.
 const trace=(key+1+salt%2)%3, third=3-key-trace;
 const names=houseNames.map(s=>s+' '+noun);
 let pattern=[key], answers=names, clue, extra='', reward='The '+noun+' gives way. Something behind it has come loose.', opening=start;
 const remember={left:0,near:0,centre:1,middle:1,right:2,far:2};
 const memory=remember[old[act===1?'rain':act===2?'bed':'hall']]??(salt%3);
 const glyph=n=>letters[n], ord=list=>list.map(glyph).join(' → ');
 const place=houseNames[key].toLowerCase();
 // Labelled positions and before/after facts are available to nonvisual players too.
 let code=mode, lettersAt=lt(Ce(input.seed+'/inscription'),['Arch','Feather','Moon']);
 if(mode==='align'){
    if(act>0)extra=['',' The damp west-wing line is still on '+glyph(memory)+'.',' The bedside light rests over '+glyph(memory)+'.',' A school mark is on '+glyph(memory)+'.',' My old drawing begins at '+glyph(memory)+'.'][act];
    const offset=(key+3-memory)%3;
    code='align'; answers=['Turn left','Turn right','Press the seal'];
    pattern=Array(offset===2?1:offset).fill(offset===2?0:1).concat(2);
    clue='The notch is on '+glyph(key)+'. Turn the pointer from '+glyph(memory)+' to meet it, then press. The dial wraps.';
 }else if(mode==='sequence'){
    pattern=act<2?[trace,key]:act===2?[trace,third,key]:[trace,key,third,key];
    clue='The marks read '+ord(pattern)+'. '+(act===3?'Read from the back of the page.':'Repeat them from left to right.');
    if(act===3)pattern=pattern.reverse();
 }else if(mode==='isolate'){
    pattern=[Math.min(trace,third),Math.max(trace,third)];
    clue='Only '+glyph(key)+' moves. Disconnect the two still ones, in either order.';
    answers=letters.map(x=>'Disconnect '+x)
 }else if(mode==='parallax'){
    pattern=[key,2-key];
    clue='From here '+glyph(key)+' moves with me. Mark it, then mark its place seen from behind.';
 }else if(mode==='memory'){
    pattern=[trace,key];
    extra=' I leave a mark on '+glyph(trace)+'.';
    clue='The mark has reached '+glyph(key)+'. Touch its old position, then its new one.';
 }else if(mode==='home'){
    const homeKeys=[remember[old.knocks]??0,remember[old.light]??1,remember[old.thread]??2];
    pattern=[...homeKeys,key];answers=['Fold left','Fold centre','Fold right'];
    opening='My house is a blank square. The knocks, the light and the flower are the folds that bring it back.';
    clue='Knocks '+glyph(homeKeys[0])+' · light '+glyph(homeKeys[1])+' · flower '+glyph(homeKeys[2])+' · door '+glyph(key)+'. Fold in that order.';
 }else{
    answers=lettersAt;
    clue='The '+place+' '+noun+' changed. Choose the seal beneath it. '+lettersAt.join('  ·  ')+'.';
 }
 const intro=act>0&&input.depth%25<3?['','An old wet mark reappears. ','The lamp remembers my hand. ','A second pencil writes backwards. ','The child at the desk is me. '][act]:'';
 return {kind,skill:mode,pattern,answers,initial:memory,sigils:lettersAt,reference:trace,
    start:intro+opening,probe,compare,found:found+extra,clue,
    wrong:'The '+noun+' settles back. The room lets me try the comparison again.'+extra,
    reward:finale?'The five pieces meet. All that is missing is a front door.':reward,
    finish:finale?'Finish the door and knock three times':finish,
    done:finale?'Mum opens the door. The rain has stopped.':done,
    hint:[found+extra,clue],carry:finale?'A fresh map waits.':done};
}
function applyPattern(r,s,i,emit){
 const m=r.mystery,seq=[...s.sequence,i],mode=m.skill;
 const state={sequence:seq,choice:i}, bad=()=>emit('wrong',m.wrong,{phase:1,sequence:[],choice:i});
 const end=()=>emit('found',m.reward,{phase:3,sequence:seq,choice:m.key});
 if(mode==='align'){
  const p=s.pointer??m.initial;
  if(i===2)return p===m.key?end():emit('wrong','The seal springs back. Check the position of the notch, then try again.',{phase:1,sequence:[],pointer:m.initial,choice:i});
  const pointer=(p+(i?1:2))%3;
  return emit('turn','Pointer '+['I','II','III'][pointer]+'  ·  '+m.clue,{pointer,choice:i,sequence:[]})
 }
 if(mode==='isolate'){
  if(i===m.key)return bad();
  if(s.sequence.includes(i))return emit('turn','That line is already disconnected. '+m.clue,{});
  if(seq.length===2)return end()
 }else if(i!==m.pattern[s.sequence.length])return bad();
 else if(seq.length===m.pattern.length)return end();
 const line=mode==='parallax'?'Now look from behind. Left and right change places.':mode==='memory'?'I recognise the first mark. Where did it travel? '+m.clue:m.clue;
 return emit('turn',seq.map(k=>['I','II','III'][k]).join(' · ')+'   /   '+line,state)
}
function designInterior(o){
 // Move the actual writing table, not just its hit rectangle. Vary the reveal
 // and the furniture attachment independently of its paint and lighting.
 const sh=o.shell,roll=(o.plan+o.family)%5,item=o.items[3];
 const drift=((ni(o,'staging')%23)-11)*.012;
 const [cx,cz]=[[-2.12,.36],[-2.35,1.28],[-1.65,2.2],[-2.72,2.35],[-2.22,3.13]][roll];
 item.x=(cx+drift)*sh.side;item.z=cz;item.at=[item.x,1.24,cz+.12];
 o.arrival=roll;
 const [sx,sz,sy]=[[2.59,1.74,1.02],[3.08,3.25,1.26],[1.95,2.64,1.15],[2.41,4.35,1.07],[1.62,3.39,1.23]][roll];
 o.station={cx:sx,cz:sz+drift,height:sy,layout:roll};
 o.home=_E(o);o.home.z=6.85;
 if(roll===3||roll===4){o.home.x=-.81*sh.side;o.home.yaw=.20*sh.side;o.home.fov=58}
 return o
}
