import json
def install(s,read):
 def once(x,y):
  nonlocal s
  assert x in s,x
  s=s.replace(x,y,1)
 data=read('factories/rainwindow.nexus')
 spec=json.loads(data)
 assert len(spec['metres'])==len(spec['planes'])==7
 once('const nest=', 'const rainSpec='+data+';\n'+read('windows.js')+'\nconst nest=')
 start=s.index('  function g(p) {',s.index('function ca(A) {'))
 end=s.index('  // A local album',start)
 s=s[:start]+'  function g(p){return rainWindow(A,i,p,c)}\n'+s[end:]
 once('const roomCoatings={','const roomCoatings={rainWindow:[.28,.02,.02,4],')
 once('...bespoke.display,','...bespoke.display,panes:t.sky.planes,')
 return s
