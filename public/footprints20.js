import * as THREE from 'three';
import {snowDepth19} from './snow19.mjs';
export function createFootprints20(scene,world){
 const limit=160, geometry=new THREE.PlaneGeometry(.14,.29), dummy=new THREE.Object3D(), tracks=new Map(), marks=[];
 const canvas=document.createElement('canvas');canvas.width=32;canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.beginPath();ctx.ellipse(16,22,11,19,0,0,Math.PI*2);ctx.fill();ctx.fillRect(8,44,16,15);ctx.globalCompositeOperation='destination-out';for(let y=9;y<38;y+=7)ctx.fillRect(5,y,22,2);
 const texture=new THREE.CanvasTexture(canvas), material=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const mesh=new THREE.InstancedMesh(geometry,material,limit);mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);
 function step(id,p,enabled,day,minute,weather){const old=tracks.get(id);if(!enabled||!old){tracks.set(id,{x:p.x,z:p.z,d:0,side:1});return;}const dx=p.x-old.x,dz=p.z-old.z,d=Math.hypot(dx,dz);old.x=p.x;old.z=p.z;if(d>3){old.d=0;return;}old.d+=d;if(old.d<.72||d<.001)return;old.d%=.72;old.side*=-1;
 const x=p.x-dz/d*.09*old.side,z=p.z+dx/d*.09*old.side,y=world.surfaceHeight21(x,z);if(p.y<-.5||Math.abs(p.y-y)>.55||world.waterDepth21(x,z)>0)return;const region=world.biomeAt(x,z),snow=snowDepth19(world.worldSeed,region,day,minute)>.12;const mud=region==='swamp'||weather==='rain'||weather==='storm';if(!snow&&!mud)return;
 marks.push({x,y:y+.035,z,a:Math.atan2(dx,dz),age:0,color:new THREE.Color(snow?0x788998:0x493b2a)});if(marks.length>limit)marks.shift();}
 function tick(dt,weather){for(const m of marks)m.age+=dt*(weather==='rain'||weather==='storm'||weather==='snow'?3:1);while(marks.length&&marks[0].age>=90)marks.shift();mesh.count=marks.length;marks.forEach((m,i)=>{dummy.position.set(m.x,m.y,m.z);dummy.rotation.set(-Math.PI/2,0,-m.a);const s=Math.max(.01,1-Math.max(0,m.age-60)/30);dummy.scale.set(s,s,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,m.color);});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
 return {step,tick,forget:id=>tracks.delete(id)};
}
