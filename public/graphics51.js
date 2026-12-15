import * as THREE from 'three';
import {selectCells16} from './streaming16.mjs';
// Render-only spatial index. Never remove gameplay objects or change visibility flags.
export function createGraphics51(scene,world){
 const cells=new Map(), entries=[]; const size=48;let maxRadius=0;const terrain=new Set(world.terrainChunks26);const lastUsed=new Map();let lastSweep=0;
 for(const obj of new Set([...world.terrainChunks26,...world.trees,...world.staticAssets16])){
  obj.updateWorldMatrix(true,true);const box=new THREE.Box3().setFromObject(obj);if(box.isEmpty())continue;
  const center=box.getCenter(new THREE.Vector3()),radius=box.getSize(new THREE.Vector3()).length()/2;
  maxRadius=Math.max(maxRadius,radius);const key=`${Math.floor(center.x/size)},${Math.floor(center.z/size)}`;
  if(!cells.has(key))cells.set(key,[]);const e={obj,center,radius};cells.get(key).push(e);entries.push(e);
 }
 const eye=new THREE.Vector3();let previous=null;let range=64, pressure=0;const sun=scene.children.find(o=>o.isDirectionalLight);
 if(sun)scene.add(sun.target);
 function configure(q,d,level=0){pressure=level;range=Number(d)||({Low:40,Medium:64,High:96,Ultra:144}[q]||64);range=Math.max(32,Math.min(144,range));}
 function render(renderer,cam,main=false,underwater=false){
  cam.getWorldPosition(eye);const hidden=[];const shadowChanges=[];const lodChanges=[];const now=performance.now();const active=selectCells16(cells,eye.x,eye.z,range,maxRadius,size);
  if(main){if(previous){const dt=Math.max(.016,(now-previous.t)/1000),dx=(eye.x-previous.x)/dt,dz=(eye.z-previous.z)/dt,speed=Math.hypot(dx,dz);if(speed>1&&speed<100){const lead=Math.min(48,speed*1.5);for(const e of selectCells16(cells,eye.x+dx/speed*lead,eye.z+dz/speed*lead,range,maxRadius,size))active.add(e);}}previous={x:eye.x,z:eye.z,t:now};}
  // Temporarily hide distant static chunks per camera, preserving original state for simulation and other feeds.
  for(const e of entries){if(!e.obj.visible)continue;const dist=Math.hypot(e.center.x-eye.x,e.center.z-eye.z);if(!active.has(e)){e.obj.visible=false;hidden.push(e.obj);}else {if(terrain.has(e.obj))lastUsed.set(e.obj,now);if(main&&dist>(pressure>=2?25:55)+e.radius){e.obj.traverse(o=>{if(o.castShadow){o.castShadow=false;shadowChanges.push(o);}});}}}
  for(const e of active){const lod=e.obj.userData.forest52;if(!lod||!e.obj.visible)continue;const far=Math.hypot(e.obj.position.x-eye.x,e.obj.position.z-eye.z)>(pressure>=2?38:65);lodChanges.push([lod,lod.near.visible,lod.far.visible]);lod.near.visible=!far;lod.far.visible=far;}
  const oldFog=scene.fog;const oldBackground=scene.background;const oldFar=cam.far;
  if(main){if(!renderer.xr.isPresenting){cam.far=range+30;cam.updateProjectionMatrix();}if(eye.y>-.5&&scene.background?.isColor)scene.fog=new THREE.Fog(scene.background,scene.userData.weather22==='fog'?5:range*.65,scene.userData.weather22==='fog'?Math.min(45,range):range);if(sun){const x=Math.round(eye.x/4)*4,z=Math.round(eye.z/4)*4;sun.target.position.set(x,0,z);const a=scene.userData.sunAngle53??1;sun.position.set(x+Math.cos(a)*65,Math.max(12,Math.abs(Math.sin(a))*65),z-18);sun.target.updateMatrixWorld();sun.shadow.camera.left=-58;sun.shadow.camera.right=58;sun.shadow.camera.top=58;sun.shadow.camera.bottom=-58;sun.shadow.camera.updateProjectionMatrix();}}
  if(underwater){const look=scene.userData.waterLook22||{color:0x16445d,density:.13};scene.background=new THREE.Color(look.color);scene.fog=new THREE.FogExp2(look.color,look.density);}
  // Release GPU buffers of long-idle terrain only; CPU geometry remains for collision and re-upload.
  if(main&&now-lastSweep>2000){lastSweep=now;let budget=4;for(const [obj,t] of lastUsed){if(budget&&now-t>20000){obj.geometry.dispose();lastUsed.delete(obj);budget--;}}}
  try{renderer.render(scene,cam); }finally{for(const [lod,n,f] of lodChanges){lod.near.visible=n;lod.far.visible=f;}for(const o of hidden)o.visible=true;for(const o of shadowChanges)o.castShadow=true;scene.fog=oldFog;scene.background=oldBackground;if(main&&!renderer.xr.isPresenting){cam.far=oldFar;cam.updateProjectionMatrix();}}
 }
 return {configure,render};
}
