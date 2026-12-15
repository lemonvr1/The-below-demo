import * as THREE from 'three';
export function createCaves37(scene,world){
 const x0=20,z0=-18,Y=-24;
 const cells=[[0,0],[0,-1],[0,-2],[0,-3],[-1,-2],[-2,-2],[1,-3],[2,-3],[2,-4]];
 const keys=new Set(cells.map(c=>c.join(','))), group=new THREE.Group();scene.add(group);
 const rock=new THREE.MeshStandardMaterial({color:0x393633,roughness:1,flatShading:true});
 const floor=new THREE.MeshStandardMaterial({color:0x51483d,roughness:1});
 const marker=new THREE.MeshBasicMaterial({color:0x83d4bd});
 function box(w,h,d,x,y,z,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);group.add(m);return m;}
 function inside(x,z,r=0){return [[-r,-r],[-r,r],[r,-r],[r,r]].every(([a,b])=>keys.has([Math.floor((x+a-x0+3)/6),Math.floor((z+b-z0+3)/6)].join(',')));}
 for(const [i,j] of cells){const x=x0+i*6,z=z0+j*6;box(6.04,.4,6.04,x,Y-.2,z,floor);box(6.04,.5,6.04,x,Y+3.8,z,rock);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!keys.has([i+a,j+b].join(',')))box(a?.35:6.04,4.2,b?.35:6.04,x+a*2.85,Y+1.8,z+b*2.85,rock);}
 const surface={x:x0,z:z0,y:world.height(x0,z0)};
 const entrance=box(1.2,1.8,.45,x0,surface.y+.9,z0,marker);const exit=box(1.2,1.8,.3,x0,Y+.9,z0+2.5,marker);
 for(const [i,j] of [[0,-1],[-2,-2],[2,-4]]){box(.25,.25,.25,x0+i*6,Y+2.8,z0+j*6,marker);const l=new THREE.PointLight(0x91a8a2,3,8);l.position.set(x0+i*6,Y+2.6,z0+j*6);group.add(l);}
 const height=world.height,blocked=world.blocked;
 world.height=(x,z,p)=>Number.isFinite(p)&&Math.abs(p-Y)<2?Y:height(x,z,p);
 world.blocked=(x,y,z,r=.25)=>Math.abs(y-Y)<2?!inside(x,z,r+.18):blocked(x,y,z,r);
 return {surface,entrance,exit,inside:(p)=>Math.abs(p.y-Y)<2,entry:new THREE.Vector3(x0,Y,z0),returnPoint:new THREE.Vector3(x0,surface.y,z0+2),group};
}
