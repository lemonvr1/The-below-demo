import * as THREE from 'three';

const M=(color,roughness=.92,metalness=0,emissive=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:emissive?0.22:0});
function mesh(geo,material,parent,pos=[0,0,0],scale=[1,1,1]){const o=new THREE.Mesh(geo,material);o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function ellipsoid(parent,material,pos,scale,detail=2){return mesh(new THREE.IcosahedronGeometry(1,detail),material,parent,pos,scale);}
function limb(parent,material,a,b,r1,r2=r1,segments=9){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=mesh(new THREE.CylinderGeometry(r2,r1,d.length(),segments,1),material,parent,A.clone().add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
function claw(parent,material,pos,dir=[0,0,1],length=.24){const o=mesh(new THREE.ConeGeometry(.055,length,7),material,parent,pos,[1,1,1]);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...dir).normalize());return o;}

export function createCreature(kind='wanderer'){
 kind=kind.toLowerCase();const g=new THREE.Group();g.userData.kind=kind;g.userData.phase=Math.random()*Math.PI*2;g.userData.limbs=[];
 const mat=(c,r=.9,m=0,e=0)=>M(c,r,m,e), black=mat(0x080a0a,.72),deep=mat(0x171b19),green=mat(0x315b37),greenLight=mat(0x527d48),red=mat(0xff1717,.22,0,0xff1010),white=mat(0xd8d9d1,.48),flesh=mat(0x68736b),dark=mat(0x101512),bone=mat(0xb7b5a4),mouth=mat(0x030504);
 const L=(a,b,r,material=black,r2=r)=>{const o=limb(g,material,a,b,r,r2,12);g.userData.limbs.push(o);return o};
 const eye=(x,y,z,size=.075)=>ellipsoid(g,red,[x,y,z],[size,size*.72,size*.42],2);
 if(kind==='watcher'){
  // Plain green humanoid: two arms, two legs, unmistakable red eyes.
  ellipsoid(g,green,[0,1.38,0],[.29,.48,.19],3);ellipsoid(g,greenLight,[0,1.96,.015],[.22,.25,.2],3);
  L([-.22,1.65,0],[-.43,1.15,.02],.075,green);L([-.43,1.15,.02],[-.48,.78,.08],.06,green);
  L([.22,1.65,0],[.43,1.15,.02],.075,green);L([.43,1.15,.02],[.48,.78,.08],.06,green);
  L([-.13,1.02,0],[-.17,.48,.02],.095,green);L([-.17,.48,.02],[-.19,.08,.12],.07,green);
  L([.13,1.02,0],[.17,.48,.02],.095,green);L([.17,.48,.02],[.19,.08,.12],.07,green);
  eye(-.085,2.01,.19,.055);eye(.085,2.01,.19,.055);
 }else if(kind==='stalker'){
  // Tall, unnaturally thin black figure with a featureless white head and red eyes.
  ellipsoid(g,black,[0,2.03,0],[.22,.78,.16],3);ellipsoid(g,white,[0,3.02,.015],[.22,.32,.19],3);
  L([-.18,2.55,0],[-.32,1.65,.02],.065);L([-.32,1.65,.02],[-.4,.82,.08],.048);
  L([.18,2.55,0],[.32,1.65,.02],.065);L([.32,1.65,.02],[.4,.82,.08],.048);
  L([-.09,1.48,0],[-.12,.66,.01],.085);L([-.12,.66,.01],[-.14,.08,.12],.06);
  L([.09,1.48,0],[.12,.66,.01],.085);L([.12,.66,.01],[.14,.08,.12],.06);
  eye(-.085,3.05,.19,.045);eye(.085,3.05,.19,.045);
 }else if(kind==='brute'){
  // Huge hunched mass with exaggerated shoulders, arms and muscle groups.
  ellipsoid(g,black,[0,1.42,0],[.9,1.03,.68],3);ellipsoid(g,deep,[0,2.16,-.02],[.53,.52,.48],3);
  for(const side of [-1,1]){
   ellipsoid(g,black,[side*.66,1.94,0],[.53,.57,.52],3);
   ellipsoid(g,deep,[side*.62,1.53,.27],[.36,.42,.26],2);
   ellipsoid(g,black,[side*.48,1.05,0],[.35,.58,.34],2);
   L([side*.78,1.78,0],[side*1.05,.95,.02],.24,black,.19);
   ellipsoid(g,deep,[side*1.05,.87,.12],[.27,.3,.25],2);
   L([side*1.05,.85,.08],[side*1.18,.3,.17],.18,black,.14);
   for(let j=0;j<3;j++)ellipsoid(g,deep,[side*(.3+j*.22),1.55,.43],[.19,.26,.14],2);
   L([side*.36,.8,0],[side*.42,.18,.12],.27,black,.22);
   ellipsoid(g,black,[side*.42,.12,.25],[.32,.15,.42],2);
  }
  ellipsoid(g,mouth,[0,2.16,.43],[.23,.16,.07],2);eye(-.17,2.34,.42,.06);eye(.17,2.34,.42,.06);
  for(let i=0;i<9;i++){const x=(i-4)*.16;ellipsoid(g,deep,[x,1.4+Math.sin(i)*.16,.52],[.11,.24,.1],2)}
 }else if(kind==='screecher'){
  // A twisted, asymmetrical Wanderer with an oversized screaming jaw and stretched limbs.
  ellipsoid(g,flesh,[0,1.42,0],[.34,.65,.28],3);ellipsoid(g,greenLight,[.04,2.12,.015],[.29,.37,.25],3);
  ellipsoid(g,mouth,[.04,1.99,.245],[.2,.31,.09],3);ellipsoid(g,bone,[.04,1.73,.31],[.15,.045,.035],2);
  eye(-.1,2.2,.23,.045);eye(.16,2.2,.23,.045);
  L([-.25,1.72,0],[-.63,1.25,.04],.085,flesh);L([-.63,1.25,.04],[-.84,.65,.12],.055,flesh);
  L([.24,1.72,0],[.53,1.04,-.04],.075,flesh);L([.53,1.04,-.04],[.38,.45,.15],.05,flesh);
  L([-.14,.92,0],[-.29,.45,.02],.12,flesh);L([-.29,.45,.02],[-.34,.08,.16],.07,flesh);
  L([.14,.92,0],[.25,.47,-.04],.09,flesh);L([.25,.47,-.04],[.3,.08,.14],.06,flesh);
  for(let i=0;i<5;i++){const x=(i-2)*.11;ellipsoid(g,bone,[x,2.42,-.05],[.06,.28,.06],1)}
  for(let i=0;i<7;i++){const x=(i-3)*.045;ellipsoid(g,bone,[x,1.8,.34],[.022,.09,.02],1)}
 }else{
  // Wanderer: recognizable scavenger-like humanoid with a hunched back and uneven limbs.
  ellipsoid(g,flesh,[0,1.3,0],[.36,.62,.28],3);ellipsoid(g,greenLight,[0,2.04,.02],[.27,.32,.24],3);
  ellipsoid(g,mouth,[0,1.96,.23],[.13,.11,.055],2);eye(-.11,2.1,.23,.035);eye(.11,2.1,.23,.035);
  ellipsoid(g,deep,[0,1.57,-.22],[.34,.42,.2],2);
  L([-.25,1.65,0],[-.48,1.13,.03],.09,flesh);L([-.48,1.13,.03],[-.58,.56,.12],.065,flesh);
  L([.25,1.65,0],[.43,1.14,.03],.09,flesh);L([.43,1.14,.03],[.55,.58,.12],.065,flesh);
  L([-.14,.85,0],[-.2,.43,.02],.12,flesh);L([-.2,.43,.02],[-.24,.08,.14],.075,flesh);
  L([.14,.85,0],[.2,.43,.02],.12,flesh);L([.2,.43,.02],[.24,.08,.14],.075,flesh);
 }
 g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.roughness=Math.min(.98,o.material.roughness+.025);}});
 return g;
}
export function animateCreature(g,t,dt=0){const p=g.userData.phase||0,k=g.userData.kind;g.position.y=.025+Math.sin(t*(k==='brute'?1.4:2.5)+p)*.025;g.rotation.z=Math.sin(t*1.4+p)*.025;if(g.userData.limbs)g.userData.limbs.forEach((o,i)=>{o.rotation.x=Math.sin(t*(k==='brute'?1.5:3)+p+i*.8)*.07;});}
export function createItem(kind='food'){
 const g=new THREE.Group(), label=String(kind).toLowerCase();
 const box=(w,h,d,c,pos=[0,0,0],r=.8)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),g,pos);
 const cyl=(rt,rb,h,c,pos=[0,0,0],rot=[0,0,0])=>{const o=mesh(new THREE.CylinderGeometry(rt,rb,h,12),M(c,.65),g,pos);o.rotation.set(...rot);return o};
 if(label==='food'){
  box(.34,.22,.25,0x9a7448,[0,0,0]);box(.31,.035,.27,0xb7a27a,[0,.13,0]);box(.08,.025,.02,0x8e3028,[0,.15,.14]);
 }else if(label==='water'){
  cyl(.12,.12,.38,0x527f9a,[0,.03,0]);cyl(.055,.055,.09,0x263f4c,[0,.26,0]);cyl(.07,.07,.035,0xc5d3d0,[0,.31,0]);box(.19,.12,.025,0xd6e4df,[0,.02,.125]);
 }else if(label==='medkit'){
  box(.4,.28,.3,0xd9ded6);box(.1,.19,.025,0x9d302c,[0,0,.16]);box(.22,.07,.03,0x9d302c,[0,0,.16]);box(.27,.025,.025,0x7d8b82,[0,.16,0]);
 }else if(label==='fuel'){
  box(.32,.4,.23,0x6d5436);box(.25,.06,.025,0xc2a36c,[0,.05,.13]);cyl(.065,.065,.07,0x252c28,[0,.23,0]);box(.09,.13,.08,0x252c28,[0,.28,0]);
 }else if(label.includes('flare')){
  cyl(.055,.055,.42,0xb43e31,[0,0,0],[Math.PI/2,0,0]);cyl(.06,.06,.07,0x3a4540,[0,.24,0]);
 }else{
  box(.32,.3,.28,0x8b8068);box(.08,.22,.025,0x1c2922,[0,0,.15]);
 }
 g.userData={pickup:true,kind:label,label:label.toUpperCase()};return g;
}
export function createPlayer(){const g=new THREE.Group(),black=M(0x050706),matte=M(0x0b0f0d);ellipsoid(g,black,[0,1.68,0],[.15,.19,.14],2);mesh(new THREE.CapsuleGeometry(.115,.48,4,7),matte,g,[0,1.23,0]);for(const s of [-1,1]){limb(g,black,[s*.1,1.42,0],[s*.2,.98,0],.035);limb(g,black,[s*.2,.98,0],[s*.23,.66,.01],.03);limb(g,black,[s*.23,.66,.01],[s*.23,.16,.02],.045);mesh(new THREE.BoxGeometry(.13,.08,.25),black,g,[s*.23,.08,.08]);}return g;}

export function buildWorld(scene){
 const ground=M(0x26372c), moss=M(0x354a37), trunk=M(0x46382c), bark=M(0x302a23), foliage=[M(0x294331),M(0x36513a),M(0x203729),M(0x40533a)], rock=M(0x566058), concrete=M(0x626963), steel=M(0x283630,.55,.35), amber=M(0xb68a4e,.55,.25), glass=M(0x819b91,.22,.25);
 scene.background=new THREE.Color(0x7c8a80);scene.fog=new THREE.FogExp2(0x7c8a80,.0105);
 scene.add(new THREE.HemisphereLight(0xcbd9ce,0x263127,1.2));const sun=new THREE.DirectionalLight(0xffe7c6,2.15);sun.position.set(-32,58,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-85;sun.shadow.camera.right=85;sun.shadow.camera.top=85;sun.shadow.camera.bottom=-85;scene.add(sun);
 const floor=mesh(new THREE.PlaneGeometry(260,260),ground,scene,[0,-.05,0]);floor.rotation.x=-Math.PI/2;
 // Irregular ground cover, fallen branches and layered forest canopy.
 for(let i=0;i<360;i++){const x=(Math.random()-.5)*210,z=(Math.random()-.5)*210;const patch=mesh(new THREE.CircleGeometry(.35+Math.random()*2.2,7),Math.random()>.5?moss:foliage[0],scene,[x,.002,z]);patch.rotation.x=-Math.PI/2;patch.rotation.z=Math.random()*Math.PI;}
 for(let i=0;i<150;i++){const x=(Math.random()-.5)*190,z=(Math.random()-.5)*190;if(Math.abs(x)<15&&z>16&&z<47)continue;const h=4+Math.random()*7,r=.16+Math.random()*.16,tree=new THREE.Group();mesh(new THREE.CylinderGeometry(r*.65,r*1.7,h*.72,9),trunk,tree,[0,h*.36,0]);for(let j=0;j<4;j++){const rr=1.35-j*.12;ellipsoid(tree,foliage[Math.floor(Math.random()*foliage.length)],[((Math.random()-.5)*.6),h*.58+j*.62,(Math.random()-.5)*.5],[rr,rr*(1.05+Math.random()*.25),rr],2);}for(let j=0;j<3;j++){const branch=limb(tree,bark,[0,h*.48,0],[(Math.random()-.5)*2,h*.68,(Math.random()-.5)*1.5],.055,.025,6);}tree.position.set(x,0,z);tree.rotation.y=Math.random()*6.28;scene.add(tree);}
 for(let i=0;i<72;i++){const r=.35+Math.random()*1.15;const m=mesh(new THREE.DodecahedronGeometry(r,1),rock,scene,[(Math.random()-.5)*170,r*.45,(Math.random()-.5)*170],[1,.55+Math.random()*.5,.9]);m.rotation.set(Math.random(),Math.random(),Math.random());}
 for(let i=0;i<36;i++){const x=(Math.random()-.5)*150,z=(Math.random()-.5)*150;if(Math.abs(x)<13&&z>20&&z<44)continue;const branch=mesh(new THREE.CylinderGeometry(.035,.07,1.5,6),bark,scene,[x,.12,z]);branch.rotation.set(Math.random()*.3,Math.random()*3,Math.PI/2+(Math.random()-.5)*.4);}
 // SITE 09 exterior, warning lights, vents and service equipment.
 const bunker=new THREE.Group();mesh(new THREE.BoxGeometry(14,4.4,11),concrete,bunker,[0,1.9,0]);mesh(new THREE.BoxGeometry(14.5,.38,11.5),steel,bunker,[0,4.1,0]);mesh(new THREE.BoxGeometry(3.2,2.8,.3),steel,bunker,[0,1.35,5.62]);mesh(new THREE.BoxGeometry(2.5,.13,.1),amber,bunker,[0,2.85,5.82]);
 for(const s of [-1,1]){mesh(new THREE.BoxGeometry(.28,3.4,.28),steel,bunker,[s*6.1,1.7,5.1]);mesh(new THREE.BoxGeometry(1.5,.3,.65),steel,bunker,[s*4.7,3.25,-5.2]);for(let j=0;j<4;j++)mesh(new THREE.BoxGeometry(.08,.08,.7),glass,bunker,[s*4.7,3.3+j*.09,-5.2]);}
 // SITE 09 visual pass: concrete panel seams, hazard markings, entrance signage and pipework.
 for(let side of [-1,1]){mesh(new THREE.BoxGeometry(.08,3.5,.08),amber,bunker,[side*6.8,1.85,5.78]);mesh(new THREE.BoxGeometry(.75,.16,.08),amber,bunker,[side*5.2,.45,5.78]);}
 mesh(new THREE.BoxGeometry(3.2,.38,.12),steel,bunker,[0,3.55,5.72]);mesh(new THREE.BoxGeometry(2.65,.08,.05),amber,bunker,[0,3.55,5.81]);
 for(let i=0;i<5;i++)mesh(new THREE.BoxGeometry(.1,.08,.8),steel,bunker,[-4.8+i*.22,2.55,-5.58]);
 const warning=new THREE.PointLight(0xd18a3e,1.3,8);warning.position.set(0,3.1,6.1);bunker.add(warning);bunker.position.set(0,0,30);scene.add(bunker);
 const ramp=mesh(new THREE.BoxGeometry(7,.3,11),concrete,scene,[0,-.12,39]);ramp.rotation.x=.12;const door=mesh(new THREE.BoxGeometry(2.3,2.8,.22),steel,scene,[0,1.45,35.65]);door.userData.door=true;
 const interior=new THREE.Group();mesh(new THREE.BoxGeometry(24,.4,24),concrete,interior,[0,-2.3,0]);mesh(new THREE.BoxGeometry(24,.35,24),steel,interior,[0,3.8,0]);for(const [x,z,w,d] of [[-12,0,.4,24],[12,0,.4,24],[0,-12,24,.4],[0,12,24,.4]])mesh(new THREE.BoxGeometry(w,6,d),concrete,interior,[x,.7,z]);
 for(let x of [-8,-2,4,9]){mesh(new THREE.BoxGeometry(2.4,.18,1.2),steel,interior,[x,-.08,-5]);mesh(new THREE.BoxGeometry(.08,.9,.08),amber,interior,[x,.4,-5]);}
 // Interior detail pass: control desk, storage racks, pipes, floor markings and wall consoles.
 mesh(new THREE.BoxGeometry(3.6,1.05,.9),steel,interior,[0,.45,8.7]);mesh(new THREE.BoxGeometry(3.2,.12,.7),amber,interior,[0,1.02,8.7]);
 for(let i=0;i<4;i++){mesh(new THREE.BoxGeometry(.65,.32,.06),glass,interior,[-1.2+i*.8,1.25,8.25]);}
 for(let side of [-1,1]){mesh(new THREE.CylinderGeometry(.09,.09,18,10),steel,interior,[side*10.8,2.7,0],[0,0,Math.PI/2]);for(let z=-8;z<=8;z+=4)mesh(new THREE.BoxGeometry(.35,.65,.35),amber,interior,[side*10.5,1.5,z]);}
 for(let z=-9;z<=9;z+=3)mesh(new THREE.BoxGeometry(.045,.012,1.2),amber,interior,[-8.8,-2.08,z]);
 // Generator, bunks, storage shelves and ceiling lamps.
 mesh(new THREE.BoxGeometry(2.4,1.7,1.4),steel,interior,[-7,.65,6]);mesh(new THREE.CylinderGeometry(.48,.48,.16,16),amber,interior,[-7,1.55,6]);for(let i=0;i<3;i++){mesh(new THREE.BoxGeometry(3,.16,.9),steel,interior,[7,.2+i*.85,-7]);mesh(new THREE.BoxGeometry(.12,.8,.12),concrete,interior,[5.55,.45+i*.85,-7]);}for(const x of [-8,0,8]){const l=new THREE.PointLight(0xb9d2b5,.65,9);l.position.set(x,3.2,0);interior.add(l);mesh(new THREE.BoxGeometry(1.1,.08,.25),glass,interior,[x,3.45,0]);}
 // Multi-room Site 09 interior: habitat, operations/security, medical, storage and generator wing.
 const wallMat=concrete, trim=amber;
 // cross-partitions with open doorways leave a walkable connected layout
 for(const z of [-4,4]){mesh(new THREE.BoxGeometry(24,5.8,.3),wallMat,interior,[0,.6,z]);mesh(new THREE.BoxGeometry(3.2,3.1,.34),steel,interior,[0,.45,z]);}
 for(const x of [-4,4]){mesh(new THREE.BoxGeometry(.3,5.8,24),wallMat,interior,[x,.6,0]);mesh(new THREE.BoxGeometry(.34,3.1,3.1),steel,interior,[x,.45,0]);}
 // medical station, supply racks, security monitors and camera control panel
 mesh(new THREE.BoxGeometry(3.2,1.1,.85),steel,interior,[-8,.5,-7]);mesh(new THREE.BoxGeometry(2.8,.08,.7),amber,interior,[-8,1.08,-7]);
 for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.65,.42,.08),glass,interior,[-8.9+i*.9,1.38,-7.43]);
 for(let i=0;i<4;i++){mesh(new THREE.BoxGeometry(1.5,.14,.75),steel,interior,[8,.25+i*.65,7]);mesh(new THREE.BoxGeometry(.1,2.8,.1),concrete,interior,[7.2,1.1,7]);mesh(new THREE.BoxGeometry(.1,2.8,.1),concrete,interior,[8.8,1.1,7]);}
 const security=mesh(new THREE.BoxGeometry(2.6,1.55,.22),steel,interior,[8,1.3,-8]);security.userData.securityPanel=true;
 for(let i=0;i<4;i++){const led=mesh(new THREE.SphereGeometry(.09,8,8),i===0?M(0x4dba70):amber,interior,[7.2+i*.5,1.65,-7.86]);}
 for(const x of [-9,-3,3,9]){const pipe=mesh(new THREE.CylinderGeometry(.07,.07,18,8),steel,interior,[x,3.2,0]);pipe.rotation.z=Math.PI/2;}
 interior.position.set(0,-4,30);interior.visible=true;scene.add(interior);
 const objects=[];function addPickup(kind,x,y,z){const g=createItem(kind);g.position.set(x,y,z);g.userData.persistentId=`${kind}-${x}-${z}`;scene.add(g);objects.push(g);}
 [['food',-5,.4,20],['water',6,.4,12],['medkit',-8,.4,4],['fuel',9,.4,31],['food',12,.4,-9],['water',-14,.4,-18]].forEach(a=>addPickup(...a));
 return {bunker,interior,door,securityPanel:security,objects};
}
