"""Assemble the region on the checked-in Monarch runtime without a network step."""
def install(s,read):
 def edit(a,b):
  nonlocal s
  assert s.count(a)==1,(a,s.count(a))
  s=s.replace(a,b)
 edit('var Xa = location.hash','const bedside='+read('factories/region.nexus')+';\nconst craftPlan='+read('factories/bedside.nexus')+';\n'+read('country.js')+'\n'+read('country_art.js')+'\nvar Xa = location.hash')
 edit('if(A.id<=1&&!A.kitchen)return z(-1);','if(A.countrySite||A.id<=1&&!A.kitchen)return z(-1);')
 edit('room.buildRecord=display.models;\n  }else{','''if(room.country)buildKeepsakes(localRoom,mesh,palette,group,display);
    room.buildRecord=display.models;
  }else if(room.countrySite){
    buildCountry(room,mesh,palette,group,surface,lights,display);
    room.buildRecord=display.models;
  }else{''')
 edit(' const inactive=()=>busy',read('journal.js')+'\n const inactive=()=>busy')
 edit('m && (m.nest||C.prepared?.display?.nest) && d.reset()', 'm && (m.nest||C.prepared?.display?.nest||m.field||C.countrySite||e.preview) && d.reset()')
 edit('panes:g.panes,nest:g.nest,portalIndex:', 'panes:g.panes,nest:g.nest,field:!!C.countrySite,journal:C.country,portalIndex:')
 edit('(p("ArrowRight") - p("ArrowLeft")) * m * 1.58','(p("ArrowRight") - p("ArrowLeft")) * m * 1.58 * lookPrefs.gain * (lookPrefs.x?-1:1)')
 edit('(p("KeyE") - p("KeyQ")) * m','(p("KeyE") - p("KeyQ")) * m * lookPrefs.gain * (lookPrefs.y?-1:1)')
 edit('if(!gl||!live||!available()||cam.z<=2.1)return;', """if(!gl||!live||!available()||cam.z<=2.1)return;
  // Do not redraw a second live room when the opening is behind the camera.
  if((-cam.x)*Math.sin(cam.yaw)+(cam.z-2.1)*Math.cos(cam.yaw)<-.44)return;""")
 edit("const width=near>.45?Math.min(960,$('world').width):$('world').width;", """const sourceWidth=$('world').width;
  const width=near>.45?Math.min(sourceWidth,Math.max(320,Math.ceil(900/(near*.935)/16)*16)):sourceWidth;""")
 return s
