import json
def install(s,read):
 def patch(a,b):
  nonlocal s
  assert a in s, a
  s=s.replace(a,b,1)
 patch("M = ht(n, (C, Q, y) => {","M = ht(n, (C, Q, y) => {if(A.id<=1&&!A.kitchen)return [.884,.883,.956];")
 patch("memoryBudgetBytes: 192 * 1024 ** 2,","memoryBudgetBytes: (e.preview?144:320) * 1024 ** 2,")
 # Preserve the silhouette on hero pieces. Tiny hardware uses a compact profile.
 patch('function yg(A, e, i, t, o) {','function yg(A, e, i, t, o,compact=false) {')
 patch('h(16, 10, (n, g) => {','h(compact?9:16, compact?6:10, (n, g) => {')
 patch('h(36, 6, (n, g) => {','h(compact?16:36, compact?4:6, (n, g) => {')
 patch('b = [l, ...h, ...R, Number(w)].join("-");','''compact=l==="sphere"&&Math.max(p,I,k)<.122||l==="ring"&&h[0]<.154,
      b = [compact?"detail"+l:l,...h,...R,Number(w)].join("-");''')
 patch('let L = yg(l, ...h, R);','let L = yg(l, ...h, R,compact);')
 patch('let Q = Math.min(g?.nest ? .046 : .09,','let Q = Math.min(g?.nest ? (w ? .085 : .052) : .09,')
 recipe=json.loads(read('factories/interior.nexus'))
 assert len(recipe['sections'])==(1 if recipe['scope']==2 else 25)
 patch('const rainSpec=',"const interiors="+json.dumps(recipe)+";\n"+read("objects.js")+"\nconst rainSpec=")
 patch('crossingArt(room,mesh,palette,group,surface,lights);','''crossingArt(room,mesh,palette,group,surface,lights);
    if(room.depth%500<interiors.scope)fitRoom(room,mesh,palette,group,surface,lights,display);
    }
    ''')
 patch('const roomCoatings={','const roomCoatings={porcelain:[.22,.025,.018,5],floorboard:[.49,.01,.09,6],')
 patch('n.surface="cloth";h.surface="wood";','n.surface="cloth";h.surface="wood";if(A.depth%500<interiors.scope)decorateFabrics(A,n,l);')
 patch('const v={time,still,camera,','const v={time,still,camera,')
 patch('(A.dataset.yaw = C.yaw)', '''(A.dataset.decor = g.decor?.edition||"original"),(A.dataset.leaves=g.decor?.leaves?.toFixed(3)||""),(A.dataset.yaw = C.yaw)''')
 patch('vec3 indirect=ambient*(.65+.35*floorY);',read('bounce.glsl'))
 patch('if(finishId==1.){','if(finishId==1.||finishId==6.){')
 patch('if(finishId==2.)lit+=base*rim*rim*.26;', '''if(finishId==2.)lit+=base*rim*rim*.26;
   if(finishId==5.){
     vec3 glaze=reflect(-v,n);
     float sheen=pow(sat(dot(glaze,normalize(vec3(-.51,.63,.59)))),12.);
     lit+=vec3(.19,.27,.32)*sheen*(.27+.73*rim);
   }''')
 patch('v % 3 === 0 ? "#805945" : "#96624b"', '(v % 3 === 0 ? "#805945" : "#96624b")+(A.depth%500<interiors.scope?"@floorboard":"")')
 patch("if (A.limit) return A.limit(e, i);",'''if (A.landingDesk&&Math.abs(e-A.landingDesk.x)<A.landingDesk.w+.159&&Math.abs(i-A.landingDesk.z)<A.landingDesk.d+.159)return false;
  if (A.limit) return A.limit(e, i);''')
 patch("  if (h.shape === \"arcade\")\n    return z(Vs(A,", "  if(A.id<=1&&!A.kitchen)return z(-1);\n  if (h.shape === \"arcade\")\n    return z(Vs(A,")
 patch('    n = h.side,\n    g = h.wall,','    n = A.id<=1&&!A.kitchen?1:h.side,\n    g = h.wall,')
 return s
