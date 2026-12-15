import * as THREE from 'three';
import {expandedCaveLayout as caveLayout} from './cave-layout22.mjs';
export function createCaves37(scene,world){
 const x0=20,z0=-18,Y=-24;
 const cells=caveLayout(world.worldSeed ?? 903);
 const keys=new Set(cells.map(c=>c.join(','))), group=new THREE.Group();scene.add(group);
 const rock=new THREE.MeshStandardMaterial({color:0x393633,roughness:1,flatShading:true});
 const floor=new THREE.MeshStandardMaterial({color:0x51483d,roughness:1});
 const tex=document.createElement("canvas");tex.width=tex.height=128;const ctx=tex.getContext("2d");let r=123;for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){r=(Math.imul(r,1664525)+1013904223)>>>0;const v=110+(r%100);ctx.fillStyle=`rgb(${v},${v},${v})`;ctx.fillRect(x,y,2,2);}const map=new THREE.CanvasTexture(tex);rock.map=map;floor.map=map;
 const marker=new THREE.MeshBasicMaterial({color:0x83d4bd});
 function box(w,h,d,x,y,z,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);group.add(m);return m;}
 function inside(x,z,r=0){return [[-r,-r],[-r,r],[r,-r],[r,r]].every(([a,b])=>keys.has([Math.floor((x+a-x0+3)/6),Math.floor((z+b-z0+3)/6)].join(',')));}
 for(const [i,j] of cells){const x=x0+i*6,z=z0+j*6;box(6.04,.4,6.04,x,Y-.2,z,floor);box(6.04,.5,6.04,x,Y+3.8,z,rock);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!keys.has([i+a,j+b].join(',')))box(a?.35:6.04,4.2,b?.35:6.04,x+a*2.85,Y+1.8,z+b*2.85,rock);}
 const surface={x:x0,z:z0,y:world.height(x0,z0)};
 const entrance=box(1.2,1.8,.45,x0,surface.y+.9,z0,marker);const exit=box(1.2,1.8,.3,x0,Y+.9,z0+2.5,marker);
 const crystal=new THREE.MeshStandardMaterial({color:0x69c6d3,emissive:0x194b58,roughness:.35});const pool=new THREE.MeshStandardMaterial({color:0x245e69,roughness:.24,metalness:.25});
 for(let n=2;n<cells.length;n++){const [i,j]=cells[n],x=x0+i*6,z=z0+j*6;if(n%4===0){const m=new THREE.Mesh(new THREE.CircleGeometry(1.65,20),pool);m.rotation.x=-Math.PI/2;m.position.set(x,Y+.025,z);group.add(m);}if(n%3===0){for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.ConeGeometry(.16+k*.05,.55+k*.2,5),crystal);m.position.set(x+1.8+k*.25,Y+.3,z-1.7);group.add(m);}}if(n%2===0){const m=new THREE.Mesh(new THREE.ConeGeometry(.32,1.1,5),rock);m.rotation.z=Math.PI;m.position.set(x+1.3,Y+3.05,z+1.2);group.add(m);}if(n%8===0){const l=new THREE.PointLight(0x91a8a2,2,12);l.position.set(x,Y+2.6,z);group.add(l);}}
 const height=world.height,blocked=world.blocked;
 world.height=(x,z,p)=>Number.isFinite(p)&&Math.abs(p-Y)<3?Y:height(x,z,p);
 world.blocked=(x,y,z,r=.25)=>Math.abs(y-Y)<3?!inside(x,z,r+.18):blocked(x,y,z,r);
 return {surface,entrance,exit,inside:(p)=>Math.abs(p.y-Y)<3,entry:new THREE.Vector3(x0,Y,z0),returnPoint:new THREE.Vector3(x0,surface.y,z0+2),group};
}
