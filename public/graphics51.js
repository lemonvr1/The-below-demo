import * as THREE from 'three';
// Render-only spatial index. Never remove gameplay objects or change visibility flags.
export function createGraphics51(scene,world){
 const cells=new Map(), entries=[]; const size=48;
 for(const obj of [...world.terrainChunks26,...world.trees]){
  obj.updateWorldMatrix(true,true);const box=new THREE.Box3().setFromObject(obj);if(box.isEmpty())continue;
  const center=box.getCenter(new THREE.Vector3()),radius=box.getSize(new THREE.Vector3()).length()/2;
  const key=`${Math.floor(center.x/size)},${Math.floor(center.z/size)}`;
  if(!cells.has(key))cells.set(key,[]);const e={obj,center,radius};cells.get(key).push(e);entries.push(e);
 }
 const eye=new THREE.Vector3();let range=144;const sun=scene.children.find(o=>o.isDirectionalLight);
 if(sun)scene.add(sun.target);
 function configure(q,d){range=Number(d)||({Low:96,Medium:144,High:192,Ultra:288}[q]||144);range=Math.max(96,Math.min(320,range));}
 function render(renderer,cam,main=false,underwater=false){
  cam.getWorldPosition(eye);const hidden=[];const shadowChanges=[];const lodChanges=[];
  // Temporarily hide distant static chunks per camera, preserving original state for simulation and other feeds.
  for(const group of cells.values())for(const e of group){if(!e.obj.visible)continue;const dist=Math.hypot(e.center.x-eye.x,e.center.z-eye.z);if(dist>range+e.radius){e.obj.visible=false;hidden.push(e.obj);}else if(main&&dist>55+e.radius){e.obj.traverse(o=>{if(o.castShadow){o.castShadow=false;shadowChanges.push(o);}});}}
  for(const e of entries){const lod=e.obj.userData.forest52;if(!lod||!e.obj.visible)continue;const far=Math.hypot(e.obj.position.x-eye.x,e.obj.position.z-eye.z)>65;lodChanges.push([lod,lod.near.visible,lod.far.visible]);lod.near.visible=!far;lod.far.visible=far;}
  const oldFog=scene.fog;const oldBackground=scene.background;const oldFar=cam.far;
  if(main){cam.far=range+65;cam.updateProjectionMatrix();if(eye.y>-.5&&scene.background?.isColor)scene.fog=new THREE.Fog(scene.background,range*.65,range);if(sun){const x=Math.round(eye.x/4)*4,z=Math.round(eye.z/4)*4;sun.target.position.set(x,0,z);const a=scene.userData.sunAngle53??1;sun.position.set(x+Math.cos(a)*65,Math.max(12,Math.abs(Math.sin(a))*65),z-18);sun.target.updateMatrixWorld();sun.shadow.camera.left=-58;sun.shadow.camera.right=58;sun.shadow.camera.top=58;sun.shadow.camera.bottom=-58;sun.shadow.camera.updateProjectionMatrix();}}
  if(underwater){scene.background=new THREE.Color(0x16445d);scene.fog=new THREE.FogExp2(0x16445d,.13);}
  try{renderer.render(scene,cam); }finally{for(const [lod,n,f] of lodChanges){lod.near.visible=n;lod.far.visible=f;}for(const o of hidden)o.visible=true;for(const o of shadowChanges)o.castShadow=true;scene.fog=oldFog;scene.background=oldBackground;if(main){cam.far=oldFar;cam.updateProjectionMatrix();}}
 }
 return {configure,render};
}
