// The assembly can move only optional dressing. Nothing here changes a clue,
// route, camera, or protected pose. Return a receipt outside the mutable scene.
function qualifyDressing(r,layout,allowance=3) {
 const {anchor,prop}=layout,limit=Math.min(3,Math.max(0,allowance));
 const blocked=p=>Math.abs(p.x-anchor.x)<p.radius+.25&&p.z>anchor.z&&p.z-anchor.z<1.45;
 const result={status:'clean',layout,attempts:[],remaining:limit};
 if(!prop||!blocked(prop))return result;
 if(prop.locked||prop.role!=='dressing'){result.status='refused';return result}
 for(const step of [-1,1,0]){
   if(result.attempts.length>=limit)break;
   const candidate={...prop,x:prop.x+step*(prop.radius+.58),z:prop.z+(step?0:1.52)};
   const reason=Math.abs(candidate.x)+prop.radius>r.shell.width/2-.72||candidate.z>5.75?'shell':
       blocked(candidate)?'sightline':
       r.items.some(item=>Math.abs(item.x-candidate.x)<item.width/2+prop.radius&&Math.abs(item.z-candidate.z)<item.depth/2+prop.radius)?'contact':'ok';
   result.attempts.push({x:candidate.x,z:candidate.z,reason});result.remaining--;
   if(reason==='ok'){result.status='repaired';result.layout={anchor,prop:candidate};return result}
 }
 result.status='unresolved';return result
}
function qualifyAssembly(r) {
 const site=r.items[4],anchor={x:site.x,z:site.z+site.depth/2};
 if(r.family===1){anchor.x=r.shell.side*(r.shell.width/2-1.42);anchor.z=-1}
 const prop={x:anchor.x,z:anchor.z+.6,radius:.18,role:'dressing',locked:false};
 const fixture=r.tune.fixture;
 if(fixture==='protected')prop.locked=true;
 const receipt=qualifyDressing(r,{anchor,prop:fixture?prop:null});
 if(receipt.status==='refused'||receipt.status==='unresolved')throw Error('Protected sightline: '+JSON.stringify(receipt));
 return {...r,dressing:receipt.layout.prop,receipt}
}
