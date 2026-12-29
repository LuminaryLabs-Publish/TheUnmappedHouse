import json,re,html
from pathlib import Path
def routes():
 s=Path('atlas.html').read_text()
 rows=[]
 for a in s.split('<article>')[1:]:
  title,body,bridge=re.search('<h3>(.*?)</h3><p>(.*?)</p><b>Crossing</b> &nbsp;(.*?)<details>',a).groups()
  for id,row in re.findall('<tr data-id="(.*?)">(.*?)</tr>',a):
   num,name,entry,exit=re.findall('<td>(.*?)</td>',row)
   rows.append(dict(id=int(id),title=html.unescape(name),entry=entry,exit=exit,section=title,story=body,bridge=bridge))
 assert len(set(x['id'] for x in rows))==500 and all(x['exit']==y['entry'] for x,y in zip(rows,rows[1:]))
 return rows
def patch(s):
 t=routes()
 js=Path('path.js').read_text()
 return s[:s.index('function Ya(A, e = 0)')]+ 'const atlas='+json.dumps(t)+';\n'+js+'\nfunction Ya(){return atlas.map(x=>x.id)}\n'+s[s.index('function Ya(A, e = 0)'):].replace('function Ya(A, e = 0)','function legacyRoute(A,e=0)',1)
