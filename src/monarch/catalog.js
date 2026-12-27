// The reference room is kept first in a new notebook.
export const families = [{name:'At home',type:'bed',left:'shelf',rooms:['The Rain Bedroom']}]
export const index = families.flatMap((f,family)=>f.rooms.map((title,plan)=>({title,plan,family,type:f.type,left:f.left})))
