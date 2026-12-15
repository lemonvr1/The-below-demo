import * as THREE from 'three';
export function createMountain48(scene,world){
 const X=35,Z=-215,Y=-32, surfaceZ=Z+25;
 const group=new THREE.Group();scene.add(group);
 const rock=new THREE.MeshStandardMaterial({color:0x66615b,roughness:1,flatShading:true});
 const concrete=new THREE.MeshStandardMaterial({color:0x555c60,roughness:.9});
 const steel=new THREE.MeshStandardMaterial({color:0x34464b,metalness:.45,roughness:.6});
 const glow=new THREE.MeshBasicMaterial({color:0x9bd9c8});
 const box=(w,h,d,x,y,z,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);group.add(m);return m;};
 // Faceted mountain mass, with a broad cliff facing the approach.
 const rings=[[30,25,-3],[27,22,13],[21,17,39],[12,10,62],[3,3,76]], verts=[], indices=[], N=16;
 for(let j=0;j<rings.length;j++){const [rx,rz,h]=rings[j];for(let i=0;i<N;i++){const a=i*2*Math.PI/N, f=1+.09*Math.sin(i*7+j*3);verts.push(X+Math.cos(a)*rx*f,h+Math.sin(i*5+j)*1.5,Z+Math.sin(a)*rz*f);}}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;indices.push(a,b,a+N,b,b+N,a+N);}for(let i=1;i<N-1;i++){indices.push(4*N,4*N+i,4*N+i+1);indices.push(0,i+1,i);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();rock.side=THREE.DoubleSide;group.add(new THREE.Mesh(geo,rock));
 const sy=world.height(X,surfaceZ);box(12,9,3,X,sy+4.5,surfaceZ-1.7,rock);const entrance=box(3,3,.35,X,sy+1.5,surfaceZ+.05,steel);box(2.5,.18,.25,X,sy+3.2,surfaceZ+.25,glow);
 // Underground instance is directly below the mountain; continuous walkable cells.
 const cells=[[0,2],[0,1],[0,0],[-1,0],[1,0],[-1,-1],[0,-1],[1,-1],[0,-2]];
 const keys=new Set(cells.map(c=>c.join(',')));const size=6;
 const inside=(x,z,r=0)=>[[-r,-r],[-r,r],[r,-r],[r,r]].every(([a,b])=>keys.has(`${Math.floor((x+a-X+3)/6)},${Math.floor((z+b-Z+3)/6)}`));
 for(const [i,j] of cells){const x=X+i*size,z=Z+j*size;box(6.04,.4,6.04,x,Y-.2,z,concrete);box(6.04,.5,6.04,x,Y+3.75,z,concrete);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!keys.has(`${i+a},${j+b}`))box(a?.35:6.04,4.2,b?.35:6.04,x+a*2.85,Y+1.75,z+b*2.85,concrete);box(1.5,.12,.35,x,Y+3.45,z,glow);}
 for(const [i,j] of [[0,1],[-1,0],[1,-1],[0,-2]]){const l=new THREE.PointLight(0xaad8ce,12,10);l.position.set(X+i*6,Y+3,Z+j*6);group.add(l);}
 // Decorative fixtures stay along edges of rooms.
 for(const [i,j] of [[-1,0],[1,0],[-1,-1],[1,-1]])box(1.4,.8,2,X+i*6-1.8,Y+.4,Z+j*6,steel);
 const exit=box(2.4,2.5,.2,X,Y+1.25,Z+14.65,steel);box(2,.15,.2,X,Y+2.8,Z+14.5,glow);
 const oldHeight=world.height,oldBlocked=world.blocked;
 const underground=p=>Number.isFinite(p)&&Math.abs(p-Y)<2;
 world.height=(x,z,p)=>underground(p)?Y:oldHeight(x,z,p);
 world.blocked=(x,y,z,r=.25)=>underground(y)?!inside(x,z,r+.18):((y>-5&&Math.abs(x-X)<27+r&&z>Z-23-r&&z<surfaceZ-.3+r)||oldBlocked(x,y,z,r));
 return {entrance,exit,inside:p=>underground(p.y)&&inside(p.x,p.z),entry:new THREE.Vector3(X,Y,Z+12),returnPoint:new THREE.Vector3(X,world.height(X,surfaceZ+2),surfaceZ+2),destinations:[['CLIFFSIDE ENTRANCE',X,surfaceZ+2],['ENTRY TUNNEL',X,Z+12,Y],['CENTRAL HALL',X,Z,Y],['LIVING QUARTERS',X-6,Z,Y],['STORAGE',X+6,Z,Y],['GENERATOR ROOM',X-6,Z-6,Y],['OPERATIONS',X+6,Z-6,Y],['REAR CHAMBER',X,Z-12,Y]]};
}
