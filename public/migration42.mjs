const destinations={spring:[-90,70],summer:[90,110],autumn:[120,-90],winter:[-110,-100]};
export function migrationTarget42(season,kind,id=''){const [x,z]=destinations[season]||destinations.spring;let hash=0;for(const c of String(id))hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;const angle=(hash%360)*Math.PI/180;const radius=kind==='rabbit'?28:15;return {x:x+Math.cos(angle)*radius,z:z+Math.sin(angle)*radius};}
export function migrationHeading42(x,z,target,angle){const dx=target.x-x,dz=target.z-z;return Math.hypot(dx,dz)>12?Math.atan2(dx,dz):angle;}
