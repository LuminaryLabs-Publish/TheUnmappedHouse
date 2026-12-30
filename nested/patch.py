def patch(s,read):
 s=s.replace('var Xa = location.hash','const seamSpec='+read('factories/portal.nexus')+';\n'+read('portal.js')+'\nvar Xa = location.hash')
 s=s.replace('60 / 59.9','60 / 59.998').replace('6 / 59.9)','0.12 / 59.998)')
 s=s.replace('s = m.home ?? _E(m)), l(),','s = m.home ?? _E(m)), l(), m.landing&&Object.assign(i,m.landing),')
 s=s.replace("((t = m), (s = m.home", "const held=m.landing?[...c]:[];((t = m), (s = m.home").replace("m.landing&&Object.assign(i,m.landing)", "held.forEach(key=>c.add(key)),m.landing&&Object.assign(i,m.landing)")
 return s

