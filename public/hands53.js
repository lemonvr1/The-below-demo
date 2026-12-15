import * as THREE from 'three';
const palmGeo=new THREE.SphereGeometry(1,10,8), jointGeo=new THREE.SphereGeometry(1,8,6);
export function makeHand53(material){
 const hand=new THREE.Group();const palm=new THREE.Mesh(palmGeo,material);palm.scale.set(.043,.025,.055);palm.position.z=-.035;hand.add(palm);
 const fingers=[];for(let i=0;i<4;i++){const root=new THREE.Group();root.position.set((i-1.5)*.021,0,-.074);hand.add(root);const len=[.043,.051,.048,.037][i];const a=new THREE.Mesh(jointGeo,material);a.scale.set(.010,.010,len*.57);a.position.z=-len*.45;root.add(a);const tip=new THREE.Group();tip.position.z=-len*.85;root.add(tip);const b=new THREE.Mesh(jointGeo,material);b.scale.set(.009,.009,len*.38);b.position.z=-len*.27;tip.add(b);fingers.push({root,tip});}
 const thumb=new THREE.Mesh(jointGeo,material);thumb.scale.set(.012,.013,.029);hand.add(thumb);hand.userData={fingers,thumb};poseHand53(hand,false,false);return hand;
}
export function poseHand53(hand,left,closed){const {fingers,thumb}=hand.userData;for(const {root,tip} of fingers){root.rotation.x=closed?-.95:-.12;tip.rotation.x=closed?-1.1:-.15;}thumb.position.set(left?.044:-.044,-.012,-.035);thumb.rotation.y=left?-.65:.65;thumb.rotation.x=closed?-.7:-.15;}
// Visual-only grip offsets; gameplay interaction rules remain unchanged.
export function alignItem53(item,left=false){const k=item.userData.kind;let x=0,y=-.04,z=-.12;if(k==='water'){y=-.055;z=-.105;}else if(k==='food'||k==='canned food'){y=-.035;z=-.105;}else if(k==='medkit'){x=left?-.055:.055;y=-.18;z=-.10;}else if(k==='fuel'){y=-.28;z=-.10;}else if(k?.includes('backpack')){y=-.24;z=-.14;}else if(k==='flashlight'){y=-.045;z=-.13;}item.position.set(x,y,z);item.quaternion.identity();if(k==='axe'){item.position.set(0,-.025,-.075);item.rotation.y=Math.PI/2;}}
