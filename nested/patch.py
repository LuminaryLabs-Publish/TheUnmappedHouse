def patch(s,read):
 a=s.index('function zt(A, e)');b=s.index('var Jr =',a)
 z=s[a:b].replace('a = zs(A.parentElement, e.inactive)',"""a=e.preview?{enter(r){this.c=r.home??_E(r)},update(){return {p:this.c}},pose(){return this.c}}:zs(A.parentElement,e.inactive)""")
 z=z.replace('function x(C) {','function x(C) {if(e.preview)return;').replace('pose(){ return a.pose(); },','''drawPortal(cam,time){a.c=cam;k=time;K(cam,true)},pose(){ return a.pose(); },''')
 z=z.replace('d.submitFrame(S),','d.submitFrame(S),e.portal?.(i,C,p.projection,y),')
 z=z.replace('(k = 0),\n          (v = 0),','(k = C.portalTime??0),\n          (v = 0),')
 s=s[:a]+z+s[b:]
 s=s.replace('var Xa = location.hash','const seamSpec='+read('factories/portal.nexus')+';\n'+read('portal.js')+'\nvar Xa = location.hash')
 s=s.replace('60 / 59.9','60 / 59.998').replace('6 / 59.9)','0.12 / 59.998)')
 s=s.replace('in vec3 P,N;', 'uniform float portalLimit;\nin vec3 P,N;')
 a=s.index('in vec3 P,N;',s.index('gl_Position=clip*vec4(P,1.);'))
 b=s.index('void main(){',a)+len('void main(){')
 s=s[:b]+'if(P.z>portalLimit) discard;'+s[b:]
 s=s.replace('A.useProgram(w.program),','A.useProgram(w.program),A.uniform1f(A.getUniformLocation(w.program,"portalLimit"),A.canvas.limitZ||100.),')
 s=s.replace('s = m.home ?? _E(m)), l(),','s = m.home ?? _E(m)), l(), m.landing&&Object.assign(i,m.landing),')
 s=s.replace("((t = m), (s = m.home", "const held=m.landing?[...c]:[];((t = m), (s = m.home").replace("m.landing&&Object.assign(i,m.landing)", "held.forEach(key=>c.add(key)),m.landing&&Object.assign(i,m.landing)")
 return s

