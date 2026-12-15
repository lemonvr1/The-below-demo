import * as THREE from 'three';
import {ecosystemLayout} from './ecosystem18.mjs';
export function createEcosystem18(group,seed){
 const flora=new THREE.Group();group.add(flora);const animals=[];const y=-24;
 const stem=new THREE.CylinderGeometry(.035,.055,.24,6),cap=new THREE.SphereGeometry(.17,8,5,0,Math.PI*2,0,Math.PI/2),leaf=new THREE.ConeGeometry(.08,.45,5),body=new THREE.SphereGeometry(.09,7,5);
 const pale=new THREE.MeshStandardMaterial({color:0x98d9c0}),glow=new THREE.MeshStandardMaterial({color:0x51e5bc,emissive:0x20a886,emissiveIntensity:1.4}),green=new THREE.MeshStandardMaterial({color:0x557b55,emissive:0x112b19}),bug=new THREE.MeshStandardMaterial({color:0x443b61,emissive:0x30224a}),fish=new THREE.MeshStandardMaterial({color:0x8bc7dc,emissive:0x244b65});
 function mesh(g,m,x,h,z){const o=new THREE.Mesh(g,m);o.position.set(x,h,z);flora.add(o);return o;}
 for(const [n,c] of ecosystemLayout(seed).entries()){
  if(n%2===0)for(let k=0;k<3;k++){const x=c.x+c.side*(1.65+k*.22),z=c.z-1.15+k*.25;mesh(stem,pale,x,y+.12,z);const o=mesh(cap,glow,x,y+.24,z);o.scale.setScalar(c.scale);}
  if(n%3===0)for(let k=0;k<3;k++){const o=mesh(leaf,green,c.x-c.side*2+k*.16,y+.2,c.z+1.5);o.rotation.z=(k-1)*.35;}
  if(c.pool||n%5===0){const o=mesh(body,c.pool?fish:bug,c.x,y+.06,c.z);o.scale.set(c.pool?1.8:1.2,.5,.7);animals.push({o,c});}
 }
 return {tick(active,t){flora.visible=active;if(!active)return;for(const {o,c} of animals){const a=t*(c.pool?.6:.35)+c.phase;const r=c.pool?.95:1.15;o.position.set(c.x+Math.cos(a)*r,y+(c.pool?.045:.07),c.z+Math.sin(a)*r);o.rotation.y=-a-Math.PI/2;}}};
}
