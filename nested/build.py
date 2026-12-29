from pathlib import Path
import os,json,re
os.chdir(Path(__file__).parent)
def read(file,default=None):
 p=Path(file)
 if default!=None and not p.exists(): return default
 return p.read_text()
s=read("foundation.js")
pin=json.loads(read("engine.lock.json"))
runtime=read('engine.js')+"\nconst ct="+json.dumps(pin["branch"]+"@"+pin["commit"][:12])+";\nconst {hashSeed:ui,createSeededRandom:Ce,shuffleSeeded:lt}=Monarch;\n"
s=s.replace('// MONARCH_RUNTIME',runtime)
def change(x,y):
 global s
 assert x in s,x[:80]
 s=s.replace(x,y,1)
def cut(x,y,body):
 global s
 a=s.index(x);b=s.index(y,a)
 s=s[:a]+body+s[b:]
# Restore the editable producer definitions and use them directly for both builds.
a=s.index('async function va(A)');b=s.index('async function Ga(',a)
if not Path('factories/room.nexus').exists():
 import subprocess
 for k in ('room','inspect'):
  recipe=subprocess.check_output(['node','-e',s[a:b]+'va("'+k+'").then(r=>console.log(JSON.stringify(r)))'],text=True)
  Path('factories/'+k+'.nexus').write_text(json.dumps(json.loads(recipe),indent=2))
recipes={k:json.loads(read('factories/'+k+'.nexus')) for k in ['room','inspect']}
cut('async function va(A)','async function Ga(', 'async function va(name) {return '+json.dumps(recipes)+'[name]}\n')
cut('  return (\n    (!A.path.every','async function va(','  return e;\n}\n')
change('    ((Ra = Monarch.createSequence({','    HM.configure();\n    ((Ra = Monarch.createSequence({')
change('"house.1."','"house.3."')
change('function fa(A) {','function fa(A) { if(!ya(A))return; Vt.inert=false; Ny.disabled=false; requestAnimationFrame(()=>Ny.focus());')
change('async function My() {','async function My() { if(!ya(wA)||Vt.inert||!Vt.classList.contains("open"))return; Vt.inert=true; Ny.disabled=true;')
change('    Ny.addEventListener','    Vt.inert=true; Ny.disabled=true; Ny.addEventListener')
change('    await Ea.loadScene(wA),\n    qt(),','    await Ea.loadScene(wA),\n    qt(), Or.querySelector("button")?.focus(),')
change('A.code === "KeyR" && (localStorage.removeItem(Lr), location.reload())','A.code === "KeyR" && !A.repeat && confirm("Reset the school notebook?") && (localStorage.removeItem(Lr), location.reload())')
change('    return { ...ua(), ...JSON.parse(localStorage.getItem(Lr) || "{}") };','''    let v={ ...ua(), ...JSON.parse(localStorage.getItem(Lr) || "{}") };
    if(!Array.isArray(v.clues)||!Array.isArray(v.log)||!Array.isArray(v.route)||!v.inspected)return ua();
    v.clues=[...new Set(v.clues.filter(x=>Me.some(r=>r.requiresToComplete.includes(x))))];
    let stop=Me.find(r=>!r.requiresToComplete.every(c=>v.clues.includes(c)));
    if(stop)v.sceneId=stop.id;
    return v;''')
import render
s=render.patch(s)
if Path('art.py').exists() and not os.environ.get('NOART'):
 import art
 s=art.patch(s)
if Path('world.py').exists():
 import world
 s=world.patch(s)
cut('function Sa(A, e, i, t) {','var Wy = {};','')
# Keep the existing route function, renderer, handheld prologue and campaign records.
cut('function Hy(A, e) {','var Xa = location.hash',read('repair.js')+'\n'+read('encounters.js')+'\n'+read('stories.js','')+'\n'+read('relics.js','')+'\n'+read('world.js','')+'\n')
import atlas
s=atlas.patch(s)
change("const scene=mesh.scene();","crossingArt(room,mesh,palette,group,surface,lights);const scene=mesh.scene();")
change("let I = a;\n        return ((a = !1), { p: i", "if(t?.approach)t.approach(i);let I = a;\n        return ((a = !1), { p: i")
change("D = (2.65 * m)", "D = (childSpecs.speed * m * (t.speed||1))")
change("function n(m, p) {\n    (Ls(t,", "function n(m, p) {\n    if(t.track?.(i,m,p)){a=true;return} (Ls(t,")
change("m.gate = e.open() ? 2 : h.id===0 || h.sign === 0 && h.source === 0 ? 1 : 0;", "m.gate=0;")
change("let y = (e.build ?? pa)(C, p.project, b);","let y = C.prepared??(e.build ?? pa)(C,p.project,b);delete C.prepared;")
change('var Xa = location.hash',read('sound.js','class HouseSound {on=false;level(){} room(){} toggle(){} tick(){} event(){} unlock(){}}')+'\n'+read('hud.js')+'\n'+read('main.js','')+'\nvar Xa = location.hash')
import patch
s=patch.patch(s,read)
s=s.replace('const seamSpec=', 'const nest='+read('factories/dormer.nexus')+';\n'+read('dormer.js')+'\nconst seamSpec=')
s=s.replace('const nest=', 'const homePlan='+read('factories/home.nexus')+';const hallPlan='+read('factories/hallway.nexus')+';const cabinetPlan='+read('factories/dresser.nexus')+';\n'+read('home.js')+'\nconst nest=')
import light
s=light.shade(s)
import windowpass
s=windowpass.install(s,read)
import hearth
s=hearth.install(s,read)
cfg=json.loads(read('factories/hallway.nexus'))
offset=(cfg['leg']-json.loads(read('factories/home.nexus'))['envelope'][0])*json.loads(read('factories/dormer.nexus'))['scale']
s=s.replace('vec3(houseX,','vec3('+str(offset)+',')

s=s.replace('const homePlan=', 'const childSpecs='+read("factories/player.nexus")+';const homePlan=')
s=s.replace('o.yaw - (p * 2.35)', 'o.yaw + (p * 2.35 * lookPrefs.gain * (lookPrefs.x?-1:1))').replace('o.pitch + (I * 1.34)', 'o.pitch - (I * 1.34 * lookPrefs.gain * (lookPrefs.y?-1:1))')
s=s.replace('let moveSet=', 'let lookPrefs={gain:1,x:false,y:false};let moveSet=')
s=s.replace('y: 2.12 + (A.plan % 3) * 0.084','y: childSpecs.eyes').replace('y: 1.87,','y: childSpecs.eyes,')
import country_build
s=country_build.install(s,read)
import fidelity
s=fidelity.install(s,read)
Path('test/logic.mjs').write_text(s.split('var Xa = location.hash')[0]+'''\nawait Fa(); Jr(); export {visibleBound,viewPlanes,drawExtent,finishBox,formSpec,fidelity,atlas,threshold,HM,qualifyDressing,Ga,Ma,Ya,Da,me,Na,pa,xt,ht,kr,Ls,ui,ca,va,ct,homePlan,hallPlan,nest,housePose,insideDoor,smallPose,dormerPose,homeWalk,hallWalk,roomFloor,allowedFloor,zoneAt,cabinetApproach,routeTo,clearLine,Bedside,bedside,craftPlan,childSpecs,buildCountry};\n''')
change('Xa ? await wa().then(() => Yy) : await Va().then(() => Wy);','Xa ? await wa() : await houseBoot();')
change('Wa.textContent = qa.css;', 'Wa.textContent = qa.css + (Xa ? "" : '+json.dumps(read('game.css',''))+');')
cut('<button id="pass" hidden>', '</footer>', '<div id="verbs"></div>\n')
# Remove the legacy entry control styles from the embedded CSS as well.
change('small,.stamp,#name,#pass{','small,.stamp,#name{')
s=re.sub(r'#pass(?: span)?\{[^}]*\}', '', s)
change('Entering the house','')
change('Find the one detail that breaks the rules. Follow it to the mirror.', 'Notice what changes when you test the room. Select a marked object or use the actions below the scene to inspect it from a seated view. Some observations need to be compared. A wrong guess can always be retried.')
change('<p><label>Sound level','''<p><label><input id="assisted" type="checkbox"> Assisted walking</label><br><small>When a route is clear, press G or double-tap the view to walk it.</small></p>
<p><label><input id="captionToggle" type="checkbox"> Sound captions</label> · <label><input id="markers" type="checkbox"> Object markers</label></p>
<p><label>Movement <select id="keys"><option value="wasd">WASD</option><option value="esdf">ESDF</option><option value="ijkl">IJKL</option></select></label></p>
<p><label>Sound level''')
change('c.add(m.code)', 'c.add(houseKey(m.code))')
change('h.includes(m.code)', 'h.includes(houseKey(m.code))')
change('c.delete(m.code)', 'c.delete(houseKey(m.code))')
Path('game.html').write_text(read('base.head')+'<script type="module">'+s.replace('</script','<\\/script')+'</script></body></html>')

