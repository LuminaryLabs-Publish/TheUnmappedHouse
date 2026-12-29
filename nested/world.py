def patch(s):
    k='const scene=mesh.scene();'
    if k not in s: raise Exception('scene hook')
    s=s.replace(k,'''if(room.dressing){
      const {x,z}=room.dressing;
      P(x*side,.65,z,.16,.09,1.3,gold); N(x*side,1.3,z,.16,.22,.16,ivory)
    }
    weatherInGlass(room,mesh,group);
    if(!display.sites)buildChapterArt(room,mesh,palette,display,halo,group);
    /* close ordinary */ const scene=mesh.scene();''',1)
    return s.replace('if (A.limit) return A.limit(e, i);','''if (A.limit) return A.limit(e, i);
  if(A.station && Math.abs(A.station.cx*A.shell.side-e)<1.39 && Math.abs(i-A.station.cz)<.61)return false;''')
