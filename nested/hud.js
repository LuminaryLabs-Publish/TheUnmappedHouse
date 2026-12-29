// Keep the whole notebook and assistive actions available. Let the view
// take the screen while the player is walking or dragging the camera.
function quietHouse(stage){
 const pick=s=>stage.querySelector(s);
 const title=pick('.brand'),rule=pick('.rule');
 pick('header').prepend(rule);
 pick('.stamp').before(title);
 pick('#help').textContent+=' Press T to turn around in the bedroom or West Dormer.';
 const keys=new Set(),pointers=new Set();
 let timer=0;
 function show(){
   clearTimeout(timer);delete stage.dataset.moving;
 }
 function walking(){
   clearTimeout(timer);
   if(keys.size||pointers.size)stage.dataset.moving='true';
   else timer=setTimeout(show,320)
 }
 function release(){
   keys.clear();pointers.clear();show()
 }
 const motionKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE'];
 window.addEventListener('keydown',e=>{
   if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||pick('#notes').open)return;
   if(motionKeys.includes(houseKey(e.code))){keys.add(e.code);walking()}
   else if(['Tab','KeyH','KeyN','Escape'].includes(e.code))release()
 });
 window.addEventListener('keyup',e=>{if(keys.delete(e.code))walking()});
 window.addEventListener('blur',release);
 stage.addEventListener('pointerdown',e=>{
   if(e.target.closest('[data-walk]')){pointers.add(e.pointerId);walking()}
   else if(e.target.closest('button'))show()
 },true);
 stage.addEventListener('pointermove',e=>{
   if(e.buttons&&e.target.closest('#lens')&&!pointers.has(e.pointerId)){
      pointers.add(e.pointerId);walking()
   }
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
   window.addEventListener(event,e=>{if(pointers.delete(e.pointerId))walking()},true)
 }
 pick('#lens').addEventListener('wheel',()=>{stage.dataset.moving='true';walking()},{passive:true});
 pick('footer').addEventListener('focusin',()=>{if(!keys.size&&!pointers.size)show()})
}
