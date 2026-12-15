// Camera-local streaming selection; no changes to authoritative world state.
export function selectCells16(cells,x,z,range,padding=0,size=48){
 const r=range+padding, result=new Set();
 for(let i=Math.floor((x-r)/size);i<=Math.floor((x+r)/size);i++)for(let j=Math.floor((z-r)/size);j<=Math.floor((z+r)/size);j++){
 const group=cells.get(`${i},${j}`);if(group)for(const e of group)if(Math.hypot(e.center.x-x,e.center.z-z)<=range+e.radius)result.add(e);
 }return result;
}
