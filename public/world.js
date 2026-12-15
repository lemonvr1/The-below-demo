import * as THREE from 'three';

const M=(color,roughness=.92,metalness=0,emissive=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:emissive?0.22:0});
// Patch 18: shared, deterministic lightweight surface textures.
const textures18=new Map();
function surface18(kind){
 if(textures18.has(kind))return textures18.get(kind);
 const n=512,c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d');let seed=8129;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const data=ctx.createImageData(n,n),tau=Math.PI*2;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const u=x/n*tau,w=y/n*tau,grain=(rnd()-.5)*22,cloud=Math.sin(3*u+2*Math.sin(2*w))*Math.cos(4*w-u),fine=Math.sin(19*u+3*Math.sin(5*w))*Math.cos(17*w);const micro=Math.sin(47*u+4*Math.sin(13*w))*Math.cos(43*w+2*Math.sin(7*u)), mottled=Math.sin(7*u+3*Math.sin(5*w))*Math.cos(9*w+u);let v=220+grain;
 switch(kind){
 case 'bark':v=185+38*Math.sin(23*u+2*Math.sin(3*w))+20*cloud+12*micro+10*mottled+grain;break;
 case 'ground':v=200+24*cloud+18*fine+15*micro+12*mottled+grain;break;
 case 'leaf':v=210+17*cloud+22*fine+12*micro+grain;break;
 case 'stone':v=205+25*cloud+17*fine+13*micro+15*mottled+grain;break;
 case 'concrete':v=220+15*cloud+10*mottled+8*micro+grain-(rnd()<.035?45:0);break;
 case 'brick':{const row=Math.floor(y/64),xx=(x+(row%2)*64)%128;v=(y%64<5||xx<5)?145:222+14*cloud+grain;break;}
 case 'steel':v=225+10*Math.sin(90*w)+12*cloud+5*micro+grain*.4;break;
 case 'fabric':v=218+12*Math.sin(64*u)*Math.sin(64*w)+grain*.5;break;
 case 'water':v=225+19*Math.sin(9*w+2*Math.sin(3*u))+8*fine;break;
 }
 const i=(y*n+x)*4;data.data[i]=data.data[i+1]=data.data[i+2]=Math.max(0,Math.min(255,v));data.data[i+3]=255;
 }ctx.putImageData(data,0,0);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=2;textures18.set(kind,t);return t;
}
export function setTextureQuality19(q,maxAnisotropy){const a=Math.min(maxAnisotropy||1,({Low:1,Medium:2,High:4,Ultra:8}[q]||1));for(const t of textures18.values()){if(t.anisotropy!==a){t.anisotropy=a;t.needsUpdate=true;}}}
function textured18(mat,kind){mat.map=surface18(kind);if(['bark','stone','concrete','brick','ground'].includes(kind)){mat.bumpMap=mat.map;mat.bumpScale=kind==='ground'?.045:.075;}return mat;}
// Scale UVs by physical dimensions for large surfaces without extra geometry.
function tile18(geo){const uv=geo.attributes.uv;if(!uv)return;const p=geo.parameters||{};if(geo.type==='BoxGeometry'){const dims=[[p.depth,p.height],[p.depth,p.height],[p.width,p.depth],[p.width,p.depth],[p.width,p.height],[p.width,p.height]];for(let i=0;i<uv.count;i++){const d=dims[Math.floor(i/4)];if(d)uv.setXY(i,uv.getX(i)*Math.max(1,d[0]/2),uv.getY(i)*Math.max(1,d[1]/2));}}else if(geo.type==='PlaneGeometry'){for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.max(1,p.width/2),uv.getY(i)*Math.max(1,p.height/2));}uv.needsUpdate=true;}
function mesh(geo,material,parent,pos=[0,0,0],scale=[1,1,1]){if(material.map)tile18(geo);const o=new THREE.Mesh(geo,material);o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function ellipsoid(parent,material,pos,scale,detail=2){return mesh(new THREE.IcosahedronGeometry(1,detail),material,parent,pos,scale);}
function limb(parent,material,a,b,r1,r2=r1,segments=9){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=mesh(new THREE.CylinderGeometry(r2,r1,d.length(),segments,1),material,parent,A.clone().add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
function claw(parent,material,pos,dir=[0,0,1],length=.24){const o=mesh(new THREE.ConeGeometry(.055,length,7),material,parent,pos,[1,1,1]);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...dir).normalize());return o;}

export function createCreature(kind='wanderer'){
 kind=kind.toLowerCase();const g=new THREE.Group();g.userData.kind=kind;g.userData.phase=Math.random()*Math.PI*2;g.userData.limbs=[];
 const mat=(c,r=.9,m=0,e=0)=>M(c,r,m,e), black=mat(0x080a0a,.72),deep=mat(0x171b19),green=mat(0x315b37),greenLight=mat(0x527d48),red=mat(0xff1717,.22,0,0xff1010),white=mat(0xd8d9d1,.48),flesh=mat(0x68736b),dark=mat(0x101512),bone=mat(0xb7b5a4),mouth=mat(0x030504);
 const L=(a,b,r,material=black,r2=r)=>{const o=limb(g,material,a,b,r,r2,12);g.userData.limbs.push(o);return o};
 const eye=(x,y,z,size=.075)=>ellipsoid(g,red,[x,y,z],[size,size*.72,size*.42],2);
 if(kind==='lurker'){ellipsoid(g,deep,[0,0,0],[.55,.32,1.1],2);ellipsoid(g,green,[0,0,.8],[.35,.25,.5],2);for(const side of [-1,1]){ellipsoid(g,green,[side*.55,0,0],[.65,.08,.35],1);eye(side*.2,.1,-.8,.045);}ellipsoid(g,deep,[0,0,1.25],[.12,.45,.4],1);}else if(kind==='watcher'){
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
export function animateCreature(g,t,dt=0){const p=g.userData.phase||0,k=g.userData.kind;g.position.y=(g.userData.baseY||0)+.025+Math.sin(t*(k==='brute'?1.4:2.5)+p)*.025;g.rotation.z=Math.sin(t*1.4+p)*.025;if(g.userData.limbs)g.userData.limbs.forEach((o,i)=>{o.rotation.x=Math.sin(t*(k==='brute'?1.5:3)+p+i*.8)*.07;});}
export function createItem(kind='food'){
 const g=new THREE.Group(), label=String(kind).toLowerCase();
 const box=(w,h,d,c,pos=[0,0,0],r=.8)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),g,pos);
 const cyl=(rt,rb,h,c,pos=[0,0,0],rot=[0,0,0])=>{const o=mesh(new THREE.CylinderGeometry(rt,rb,h,12),M(c,.65),g,pos);o.rotation.set(...rot);return o};
 if(Object.hasOwn({potatoes:1,carrots:1,onions:1,mushrooms:1,rice:1,beans:1,tomatoes:1},label)){const colors={potatoes:0x997044,carrots:0xe67e22,onions:0xe3d6b2,mushrooms:0xa78b70,rice:0xe6e2d4,beans:0x854e38,tomatoes:0xc93832};for(let i=0;i<3;i++)ellipsoid(g,M(colors[label]),[(i-1)*.09,0,0],[.07,.065,.07],2);}else if(['roasted potatoes', 'roasted carrots', 'roasted onions', 'mushroom stew', 'rice bowl', 'bean stew', 'tomato soup'].includes(label)){cyl(.19,.12,.09,0xd1d4c8);cyl(.16,.13,.045,0xa96b39,[0,.06,0]);}else if(['raw food','cooked food'].includes(label)){ellipsoid(g,M(label==='raw food'?0xa94b48:0x75452e),[0,0,0],[.19,.045,.13],2);ellipsoid(g,M(0xe5c7a1),[.11,.015,0],[.065,.025,.11],1);if(label==='cooked food')for(let i=-1;i<=1;i++)box(.018,.008,.17,0x493222,[i*.075,.043,0]);}else if(['food','canned food'].includes(label)){cyl(.115,.115,.24,0x9aabb0);cyl(.12,.12,.018,0xcbd1d1,[0,.125,0]);cyl(.12,.12,.018,0xcbd1d1,[0,-.125,0]);cyl(.117,.117,.15,0xd6a34d);box(.13,.07,.015,0x557c43,[0,0,.117]);}else if(['grilled salmon','roasted vegetables','survivor stew','cooked food'].includes(label)){cyl(.19,.16,.05,0xd1d4c8);box(.24,.09,.16,label==='roasted vegetables'?0x65934b:label==='grilled salmon'?0xc77b51:0x8b5434,[0,.07,0]);}else if(label==='vegetables'){box(.22,.16,.22,0x679a45);}else if(label==='meal kit'){box(.3,.2,.24,0xa38b51);}else if(label==='food'){
  box(.34,.22,.25,0x9a7448,[0,0,0]);box(.31,.035,.27,0xb7a27a,[0,.13,0]);box(.08,.025,.02,0x8e3028,[0,.15,.14]);
 }else if(label==='water'){
  cyl(.12,.12,.38,0x527f9a,[0,.03,0]);cyl(.055,.055,.09,0x263f4c,[0,.26,0]);cyl(.07,.07,.035,0xc5d3d0,[0,.31,0]);box(.19,.12,.025,0xd6e4df,[0,.02,.125]);for(let i=0;i<4;i++)cyl(.123,.123,.012,0x416d87,[0,-.13+i*.025,0]);
 }else if(label==='medkit'){
  box(.4,.28,.3,0xd9ded6);box(.1,.19,.025,0x9d302c,[0,0,.16]);box(.22,.07,.03,0x9d302c,[0,0,.16]);box(.27,.025,.025,0x7d8b82,[0,.19,0]);for(const x of [-.12,.12])box(.025,.055,.035,0x7d8b82,[x,.16,0]);
 }else if(label==='fuel'){
  box(.32,.4,.23,0x6d5436);box(.25,.06,.025,0xc2a36c,[0,.05,.13]);cyl(.065,.065,.07,0x252c28,[0,.23,0]);box(.16,.035,.08,0x252c28,[0,.29,0]);for(const x of [-.065,.065])box(.03,.09,.08,0x252c28,[x,.245,0]);
 }else if(label==='fishing pole'){cyl(.025,.035,1.15,0x99734a,[0,.45,0]);cyl(.045,.045,.24,0x303c40,[0,-.05,0]);box(.13,.13,.08,0x75848a,[.08,.12,0]);}else if(label==='salmon'){ellipsoid(g,M(0xc47865),[0,0,0],[.24,.09,.07],2);box(.1,.16,.035,0x687c83,[.25,0,0]);}else if(label==='wood plank'){box(.65,.08,.18,0x99734a); }else if(label==='axe'){box(.07,.48,.07,0x98734b);box(.23,.15,.08,0x9ba8a5,[.08,.2,0]);}else if(['bat','bladed bat','sword','machete','knife'].includes(label)){const len=label==='knife'?.28:.65;box(.08,.2,.08,0x40536b);box(.12,len,.09,0x77b7db,[0,len/2+.1,0]);box(.19,.07,.12,0xffcc55,[0,.12,0]);}else if(label==='foam refill'){box(.25,.2,.2,0xffcc55);}else if(label.startsWith('foam ')||label==='arcade blaster'){
   ellipsoid(g,M(label==='foam orb'?0xa66bdf:0x35b9bd),[0,.09,0],[.15,.13,.23],2);box(.12,.16,.13,0x65b9e7,[0,-.08,.08]);cyl(.12,.12,.09,0xffbb44,[0,.09,-.22],[Math.PI/2,0,0]);box(.19,.05,.12,0xf4e45a,[0,.22,0]);
  }else if(label.includes('backpack')){box(.38,.06,.22,0x596e50,[0,-.21,0]);box(.045,.42,.22,0x596e50,[-.167,0,0]);box(.045,.42,.22,0x596e50,[.167,0,0]);box(.29,.42,.04,0x596e50,[0,0,-.09]);box(.29,.42,.04,0x596e50,[0,0,.09]);box(.29,.23,.09,0x344b38,[0,-.07,.14]);const hinge=new THREE.Group();hinge.position.set(0,.22,-.11);g.add(hinge);mesh(new THREE.BoxGeometry(.38,.045,.22),M(0x596e50),hinge,[0,0,.11]);g.userData.lid19=hinge;for(const x of [-.11,.11]){box(.045,.32,.035,0x263a2c,[x,0,-.135]);box(.065,.045,.04,0x92958a,[x,-.05,-.16]);}
  }else if(label==='flashlight'){cyl(.07,.07,.28,0x38484c,[0,0,0],[Math.PI/2,0,0]);cyl(.1,.1,.07,0xe3d9a0,[0,0,-.15],[Math.PI/2,0,0]);
  }else if(label.includes('flare')){
  cyl(.055,.055,.42,0xb43e31,[0,0,0],[Math.PI/2,0,0]);cyl(.06,.06,.07,0x3a4540,[0,.24,0]);
 }else{
  box(.32,.3,.28,0x8b8068);box(.08,.22,.025,0x1c2922,[0,0,.15]);
 }
 g.traverse(o=>{if(o.isMesh&&!o.material.map)textured18(o.material,label.includes('backpack')?'fabric':label==='wood plank'?'bark':'steel');});
 g.userData={...g.userData,pickup:true,kind:label,label:label.toUpperCase()};return g;
}
export function createPlayer(){const g=new THREE.Group(),black=M(0x050706),matte=M(0x526d83);const head=new THREE.Group();head.position.y=1.68;g.add(head);g.userData.head18=head;const skin=M(0xe5b99b),pants=M(0x35465c);ellipsoid(head,skin,[0,0,0],[.15,.19,.14],2);const white=M(0xf5f5ef),iris=M(0x252d35),hair=M(0x392b24);for(const side of [-1,1]){ellipsoid(head,white,[side*.055,.025,-.125],[.032,.025,.018],1);ellipsoid(head,iris,[side*.055,.025,-.141],[.013,.015,.008],1);}ellipsoid(head,M(0x965e55),[0,-.065,-.131],[.038,.009,.009],1);ellipsoid(head,hair,[0,.112,.025],[.153,.093,.143],2);mesh(new THREE.CapsuleGeometry(.115,.48,4,7),matte,g,[0,1.23,0]);for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(s*.13,.95,0);g.add(leg);limb(leg,pants,[0,0,0],[0,-.78,0],.075);mesh(new THREE.BoxGeometry(.15,.12,.27),black,leg,[0,-.85,-.06]);(g.userData.legs17||=[]).push(leg);}g.userData.appearance30={skin,shirt:matte,pants,hair};return g;}

export function buildWorld(scene){
 const ground=M(0x26372c), moss=M(0x354a37), trunk=M(0x46382c), bark=M(0x302a23), foliage=[M(0x294331),M(0x36513a),M(0x203729),M(0x40533a)], rock=M(0x566058), concrete=M(0x626963), steel=M(0x283630,.55,.35), amber=M(0xb68a4e,.55,.25), glass=M(0x819b91,.22,.25);
 for(const [mat,kind] of [[ground,'ground'],[moss,'ground'],[trunk,'bark'],[bark,'bark'],[rock,'stone'],[concrete,'concrete'],[steel,'steel'],[amber,'steel'],...foliage.map(m=>[m,'leaf'])])textured18(mat,kind);
 scene.background=new THREE.Color(0x7c8a80);scene.fog=null;
 scene.add(new THREE.HemisphereLight(0xcbd9ce,0x263127,1.2));const sun=new THREE.DirectionalLight(0xffe7c6,2.15);sun.position.set(-32,58,25);sun.castShadow=true;sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;sun.shadow.mapSize.set(512,512);sun.shadow.camera.left=-85;sun.shadow.camera.right=85;sun.shadow.camera.top=85;sun.shadow.camera.bottom=-85;scene.add(sun);
 const worldSeed=903; let seed=worldSeed;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const riverX=z=>-55+12*Math.sin(z/35);const lakes=[{x:85,z:125,r:18},{x:-185,z:-155,r:22}];const wet=(x,z,pad=0)=>(Math.abs(z)<=240+pad&&Math.abs(x-riverX(z))<3+pad)||lakes.some(l=>Math.hypot(x-l.x,z-l.z)<l.r+pad);const trees=[];const floor=mesh(new THREE.PlaneGeometry(260,260),ground,scene,[0,-.05,0]);floor.rotation.x=-Math.PI/2;floor.visible=false;
 // Irregular ground cover, fallen branches and layered forest canopy.
 for(let i=0;i<360;i++){const x=(random()-.5)*210,z=(random()-.5)*210;const patch=mesh(new THREE.CircleGeometry(.35+random()*2.2,7),random()>.5?moss:foliage[0],scene,[x,.002,z]);patch.position.y+=hill(x,z);patch.rotation.x=-Math.PI/2;patch.rotation.z=random()*Math.PI;}
 const forestClear=(x,z)=>((Math.hypot(x/45,(z-43)/32)<1)||(Math.abs(x)<15&&z>5&&z<47)||wet(x,z,2)||[[165,-100],[-165,105],[165,105],[-165,-75]].some(([a,b])=>Math.abs(x-a)<52&&Math.abs(z-b)<34)||[[92,-185],[115,65],[-110,-65],[65,-125],[-115,145],[125,145]].some(([a,b])=>Math.hypot(x-a,z-b)<16));
 const crownGeo=new THREE.IcosahedronGeometry(1,1), trunkGeo=new THREE.CylinderGeometry(.65,1.5,1,8);
 // Preserve existing world RNG consumption and tree IDs; server uses the same seed.
 const forestSeed52=seed; seed=903;
 const pineGeo52=new THREE.ConeGeometry(1,1,9,1), farPine52=new THREE.ConeGeometry(1,1,6,1);
 for(let i=0;i<520;i++){
  const x=(random()-.5)*440,z=(random()-.5)*440;if(forestClear(x,z))continue;
  const v=Math.abs((Math.sin(i*127.1)*43758.5453)%1),small=i%5===0,h=small?3+v*5:25+v*25,r=small?.12+v*.12:.25+v*.18,tree=new THREE.Group();
  mesh(trunkGeo,trunk,tree,[0,h*.48,0],[r,h*.96,r]);
  const near=new THREE.Group(),far=new THREE.Group();tree.add(near,far);far.visible=false;
  for(let j=0;j<7;j++){const f=j/7,rr=(small? .8+v*.6:5.8+v*2.2)*(1-f*.86),y=h*(.39+f*.60);const crown=mesh(pineGeo52,foliage[(i+j)%4],near,[Math.sin(i+j*2)*rr*.12,y,Math.cos(i+j)*rr*.12],[rr,h*.23,rr*.85]);crown.rotation.y=j*2.4;}
  for(let j=0;j<3;j++){const rr=(small? .8+v*.6:6+v*2)*(1-j*.28);mesh(farPine52,foliage[(i+j)%4],far,[0,h*(.53+j*.17),0],[rr,h*.34,rr]);}
  tree.position.set(x,0,z);tree.rotation.y=i*2.39996;scene.add(tree);tree.userData.treeId=i;tree.userData.harvestable52=small;tree.userData.forest52={near,far};trees.push(tree);
 }
 // Restore downstream generation to the original checkpoint 51 RNG sequence.
 seed=forestSeed52;for(let i=0;i<1040;i++)random();


 const rocks16=[];for(let i=0;i<72;i++){const r=.35+random()*1.15;const m=mesh(new THREE.DodecahedronGeometry(r,1),rock,scene,[(random()-.5)*170,r*.45,(random()-.5)*170],[1,.55+random()*.5,.9]);m.rotation.set(random(),random(),random());if(forestClear(m.position.x,m.position.z)){scene.remove(m);continue;}rocks16.push({mesh:m,r:r*.8});}
 for(let i=0;i<36;i++){const x=(random()-.5)*150,z=(random()-.5)*150;if(Math.abs(x)<13&&z>20&&z<44)continue;const branch=mesh(new THREE.CylinderGeometry(.035,.07,1.5,6),bark,scene,[x,.12,z]);branch.position.y+=hill(x,z);branch.rotation.set(random()*.3,random()*3,Math.PI/2+(random()-.5)*.4);}
 // SITE 09 exterior, warning lights, vents and service equipment.
 const bunker=new THREE.Group(),interior=new THREE.Group(),colliders=[],doors=[];scene.add(bunker,interior);
 function wall(x,y,z,w,h,d){const o=mesh(new THREE.BoxGeometry(w,h,d),concrete,scene,[x,y,z]);colliders.push(o);return o;}
 // Underground room and enclosed staircase extending north.
 mesh(new THREE.BoxGeometry(16,.3,14),concrete,scene,[0,-6.15,30]);
 wall(-8,-3.5,27.6,.3,5,9.2);wall(-8,-3.5,35.9,.3,5,2.2);wall(8,-3.5,27.6,.3,5,9.2);wall(8,-3.5,35.9,.3,5,2.2);wall(0,-3.5,37,16,5,.3);wall(-4.75,-3.5,23,6.5,5,.3);wall(4.75,-3.5,23,6.5,5,.3);
 mesh(new THREE.BoxGeometry(16,.3,14),steel,scene,[0,-.25,30]);
 for(let i=0;i<24;i++){let y=-6+(i+1)*.25,z=23-(i+.5)*.5;mesh(new THREE.BoxGeometry(3,.25,.5),concrete,scene,[0,y-.125,z]);}
 wall(-1.65,-2.7,17,.3,7,12);wall(1.65,-2.7,17,.3,7,12);
 mesh(new THREE.BoxGeometry(3.6,.3,12),steel,scene,[0,1.1,17]);
 // Close the vertical seam between the room walls and ceiling.
 for(const [x,z,w,d] of [[-8,30,.3,14],[8,30,.3,14],[0,37,16,.3],[-4.75,23,6.5,.3],[4.75,23,6.5,.3],[-16,33.5,.3,7],[16,33.5,.3,7],[-12,30,8,.3],[12,30,8,.3],[-12,37,8,.3],[12,37,8,.3]])wall(x,-.55,z,w,.95,d);
 // Ground is hidden over the stairwell by replacing the original plane with four slabs.
 // Continuous surface across the playable map, with only the two stair openings cut out.
 scene.remove(floor);floor.geometry.dispose();
 // Single continuous terrain surface, with exact stairwell openings.
 const cuts=(lo,hi,extra)=>[...new Set([...Array.from({length:261},(_,i)=>lo+i*2),...extra,hi])].sort((a,b)=>a-b);
 const xs=cuts(-260,260,[-1.5,1.5,90.5,93.5]),zs=cuts(-260,260,[11,23,-182,-170]);
 const terrainChunks26=[];
 // Seal the terrain perimeter and keep the walkable world inside its mesh.
 ground.side=THREE.DoubleSide;
 // Independent indexed meshes let Three.js cull terrain per camera, including security feeds.
 for(let j0=0;j0<zs.length-1;j0+=24)for(let i0=0;i0<xs.length-1;i0+=24){
 const xx=xs.slice(i0,Math.min(i0+25,xs.length)),zz=zs.slice(j0,Math.min(j0+25,zs.length));
 const tv=[],ti=[],tu=[],tn=[];for(const z of zz)for(const x of xx){tv.push(x,bed(x,z)-.025,z);tu.push(x/2,z/2);const n=new THREE.Vector3(bed(x-.1,z)-bed(x+.1,z),.2,bed(x,z-.1)-bed(x,z+.1)).normalize();tn.push(n.x,n.y,n.z);}
 for(let j=0;j<zz.length-1;j++)for(let i=0;i<xx.length-1;i++){const x=(xx[i]+xx[i+1])/2,z=(zz[j]+zz[j+1])/2;if((Math.abs(x-92)<1.5&&z>-182&&z<-170))continue;const a=j*xx.length+i,b=a+xx.length;ti.push(a,b,a+1,a+1,b,b+1);}
 const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(tv,3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(tu,2));tg.setAttribute('normal',new THREE.Float32BufferAttribute(tn,3));tg.setIndex(ti);tg.computeBoundingSphere();const chunk=new THREE.Mesh(tg,ground);chunk.receiveShadow=true;scene.add(chunk);terrainChunks26.push(chunk);
 }



 function gate(z,y,id){const o=mesh(new THREE.BoxGeometry(2.8,2.7,.2),steel,scene,[0,y+1.35,z]);o.userData={door:true,id,baseY:y+1.35,open:false};doors.push(o);colliders.push(o);const button=mesh(new THREE.BoxGeometry(.24,.24,.16),M(0x22ff44),scene,[1.32,y+1.15,z+.22]);button.userData={doorButton:o};return o;}
 const door=gate(23,-6,'deep');gate(11,0,'surface');wall(-2.1,2,11,.9,4,1.4);wall(2.1,2,11,.9,4,1.4);wall(0,3.65,11,5.1,.8,1.4);sign('SITE 09',0,3.35,10.25,Math.PI);
 // Interior partitions with open passages.
 function sign(text,x,y,z,rotation=0){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#172823';ctx.fillRect(0,0,512,128);ctx.fillStyle='#e2f0df';ctx.font='bold 34px sans-serif';ctx.textAlign='center';const lines=text.split('|');lines.forEach((line,i)=>ctx.fillText(line,256,45+i*43));const m=new THREE.Mesh(new THREE.PlaneGeometry(2.5,.62),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=rotation;scene.add(m);}
 for(const side of [-1,1]){const x=side*3.8;for(const [z,name,desc] of [[26.5,side<0?'MEDICAL':'GENERATOR',side<0?'HEALING SUPPLIES':'POWER AND CHARGING'],[33.5,side<0?'STORAGE':'OPERATIONS',side<0?'SUPPLY STORAGE':'SECURITY AND COMMS']]){for(const dz of [-2.5,2.5])wall(x,-4.5,z+dz,.2,3,2);const d=wall(x,-4.65,z,.22,2.7,3);d.userData={door:true,id:name.toLowerCase(),baseY:-4.65,open:false};doors.push(d);for(const q of [-1,1]){const button=mesh(new THREE.BoxGeometry(.16,.24,.24),M(0x22ff44),scene,[x+q*.2,-4.8,z+1.65]);button.userData={doorButton:d};}sign(name+'|'+desc,x-side*.18,-2.95,z,-side*Math.PI/2);}wall(side*5.9,-4.5,30,4.2,3,.2);}
 // Separate rear rooms with open entrances from the central corridor.
 // Rear extensions with independent button doors.
 // B1 side wings retired; B2 retains kitchen and workshop.
 wall(-8,-3.5,33.5,.3,5,7);wall(8,-3.5,33.5,.3,5,7);
 const security=doors[0];for(const x of [-5,0,5]){const l=new THREE.PointLight(0xd9e8d5,2,13);l.position.set(x,-2,30);scene.add(l);}
 function bed(x,z){const base=hill(x,z);let depth=0;for(const l of lakes){const d=Math.hypot(x-l.x,z-l.z)/l.r;depth=Math.max(depth,7*Math.max(0,1-d*d));}if(Math.abs(z)<=240)depth=Math.max(depth,1.2*Math.max(0,1-Math.pow((x-riverX(z))/3,2))*Math.min(1,(240-Math.abs(z))/4));return depth>0?Math.min(base,-depth):base;}
 function hill(x,z){
 const mound=(cx,cz,r,h)=>{const d=Math.hypot(x-cx,z-cz)/r;return d<1?h*(1+Math.cos(Math.PI*d))/2:0;};
 const base=mound(55,-85,30,9)+mound(35,-215,34,22)+mound(-105,205,35,19)+mound(225,5,25,15)+mound(0,65,25,10)+mound(92,-230,24,13);
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 let mask=smooth((Math.hypot(x,z-12)-42)/18);
 for(const [a,b] of [[165,-100],[-165,105],[165,105],[-165,-75]])mask=Math.min(mask,smooth(Math.max(Math.abs(x-a)-54,Math.abs(z-b)-36)/15));
 for(const [a,b] of [[92,-185],[115,65],[-110,-65],[65,-125],[-115,145],[125,145]])mask=Math.min(mask,smooth((Math.hypot(x-a,z-b)-25)/12));
 mask=Math.min(mask,smooth((Math.abs(x-riverX(z))-7)/12));for(const l of lakes)mask=Math.min(mask,smooth((Math.hypot(x-l.x,z-l.z)-l.r-4)/12));
 const wave=2.4*Math.sin(x*.045+worldSeed)*Math.cos(z*.052)+1.1*Math.sin(x*.12+z*.08)+.55*Math.cos(z*.21-x*.13);
 const relief=mound(55,-85,32,12)+mound(-105,205,38,24)+mound(225,5,30,27)+mound(92,-230,24,15)-mound(-20,-115,30,5)-mound(35,180,25,4);
 const massif=(cx,cz,rx,rz,h)=>{const d=Math.hypot((x-cx)/rx,(z-cz)/rz);return h*Math.pow(Math.max(0,1-d),.62);};
 const site=massif(0,43,45,32,105);const secretMountain=massif(92,-191,31,28,92);const shelterFlat=Math.abs(x-92)<8&&z>=-177&&z<=-161; if(shelterFlat)return 0; // north edge at z=11, above the existing entrance
 return base+mask*(wave+relief+1.2*Math.sin(x*.17)*Math.sin(z*.13))+site+secretMountain+massif(-65,-215,44,40,115)+massif(65,215,48,38,125)+massif(225,-5,29,45,100);
 }
 for(const t of trees)t.position.y=hill(t.position.x,t.position.z);for(const r of rocks16)r.mesh.position.y+=hill(r.mesh.position.x,r.mesh.position.z);
 // Batched low-poly understory, deterministic and outside water/POIs.
 const bushes16=[];const shrubs=new THREE.InstancedMesh(crownGeo,foliage[0],420), dummy=new THREE.Object3D();let shrubCount=0;for(let i=0;i<900&&shrubCount<420;i++){const x=(random()-.5)*440,z=(random()-.5)*440;if(forestClear(x,z))continue;const size=.35+random()*.65;bushes16.push({x,z,r:size*1.4});dummy.position.set(x,hill(x,z)+size*.4,z);dummy.scale.set(size*1.4,size*.65,size);dummy.rotation.y=random()*6.28;dummy.updateMatrix();shrubs.setMatrixAt(shrubCount++,dummy.matrix);}shrubs.count=shrubCount;shrubs.instanceMatrix.needsUpdate=true;scene.add(shrubs);
 // Remove decorative ground patches over stairs; lift remaining forest details.
 for(const o of [...scene.children]){if(!o.isMesh)continue;const {x,z}=o.position;if(o.geometry.type==='CircleGeometry'&&o.position.y===.002){if((Math.abs(x)<2&&z>10&&z<24)||(Math.abs(x-92)<2&&z>-183&&z<-169)){scene.remove(o);o.geometry.dispose();}else o.position.y=hill(x,z)+.035;}else if(o.geometry.type==='DodecahedronGeometry'||(o.geometry.type==='CylinderGeometry'&&o.position.y===.12))o.position.y+=hill(x,z);}

 const rv=[],ri=[];for(let i=0;i<=120;i++){const z=-240+i*4,x=riverX(z);rv.push(x-3,.045,z,x+3,.045,z);if(i<120){const a=i*2;ri.push(a,a+2,a+1,a+1,a+2,a+3);}}const rg=new THREE.BufferGeometry();rg.setAttribute("position",new THREE.Float32BufferAttribute(rv,3));rg.setIndex(ri);rg.computeVertexNormals();const rm=textured18(M(0x387d91,.3),'water');rm.map=rm.map.clone();rm.map.needsUpdate=true;const riverUV=[];for(let i=0;i<=120;i++)riverUV.push(0,i*2,3,i*2);rg.setAttribute("uv",new THREE.Float32BufferAttribute(riverUV,2));rm.side=THREE.DoubleSide;rm.transparent=false;rm.opacity=1;rm.depthWrite=true;rm.roughness=.32;const riverMesh=new THREE.Mesh(rg,rm);riverMesh.receiveShadow=true;scene.add(riverMesh);
 const cityFloors15=[];
 // B2 is an enclosed service level beneath B1. Lift transfer is button-operated.
 mesh(new THREE.BoxGeometry(16,.3,14),concrete,scene,[0,-12.15,30]);
 mesh(new THREE.BoxGeometry(16,.3,14),steel,scene,[0,-6.45,30]);
 wall(-8,-9.25,30,.3,5.5,14);wall(8,-9.25,30,.3,5.5,14);
 wall(0,-9.25,23,16,5.5,.3);wall(0,-9.25,37,16,5.5,.3);
 for(const x of [-5,0,5]){const l=new THREE.PointLight(0xffe8c0,18,9);l.position.set(x,-7,30);scene.add(l);}
 // Partition farming and utility spaces with a central passage.
 wall(-5.25,-9.25,30,5.2,5.5,.2);wall(5.25,-9.25,30,5.2,5.5,.2);
 function surface22(x,z){const find=(a,n)=>{let lo=0,hi=a.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(a[m]<=n)lo=m;else hi=m;}return lo;};const i=find(xs,x),j=find(zs,z),a=xs[i],b=xs[i+1],c=zs[j],d=zs[j+1],u=(x-a)/(b-a),v=(z-c)/(d-c);const h00=bed(a,c),h10=bed(b,c),h01=bed(a,d),h11=bed(b,d);return u+v<=1?h00+u*(h10-h00)+v*(h01-h00):h11+(1-u)*(h01-h11)+(1-v)*(h10-h11);}
 function height(x,z,previous){if(Number.isFinite(previous)&&previous<-9&&Math.abs(x)<8&&z>=23&&z<=37)return -12;for(const f of cityFloors15){const dx=x-f.x,dz=(z-f.z)*f.front;if(Math.abs(dx)<3.85&&Math.abs(dz)<3.85){if(!Number.isFinite(previous))return 0;const ramp=dx>1.65&&dz>=-3.5&&dz<=3.5;const h=ramp?Math.max(0,Math.min(4,(dz+3.5)*4/7)):previous>=3.65?4:0;return h;}}if(Math.abs(x-92)<1.5&&z<=-170&&z>=-182&&(!Number.isFinite(previous)||previous<3))return (z+170)*.5;if(Math.abs(x-92)<9&&z<-182&&z>=-202&&Number.isFinite(previous)&&previous< -4)return -6;return Math.abs(x)<1.5&&z>=11&&z<23&&(!Number.isFinite(previous)||previous<3)? -6+(23-z)*.5:Math.abs(x)<8&&z>=23&&z<=37&&(!Number.isFinite(previous)||previous<1)?-6:surface22(x,z);}
 function blocked(x,y,z,r=.25){return !Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||Math.abs(x)+r>=259||Math.abs(z)+r>=259||rocks16.some(a=>Math.abs(y-a.mesh.position.y)<1.6&&Math.hypot(x-a.mesh.position.x,z-a.mesh.position.z)<a.r+r)||colliders.some(o=>{if(o.userData.open)return false;const q=o.geometry.parameters;return Math.abs(x-o.position.x)<q.width/2+r&&Math.abs(z-o.position.z)<q.depth/2+r&&y+1.5>o.position.y-q.height/2&&y<o.position.y+q.height/2;});}
 const beds23=[];for(const x of [-5.8,5.8]){const b=new THREE.Group();b.position.set(x,-6,24.5);scene.add(b);mesh(new THREE.BoxGeometry(1.05,.3,2),M(0x52636a),b,[0,.2,0]);mesh(new THREE.BoxGeometry(1,.18,1.95),M(0xd8d7c5),b,[0,.44,0]);mesh(new THREE.BoxGeometry(.94,.09,1.25),M(0x537b88),b,[0,.57,.3]);mesh(new THREE.BoxGeometry(.7,.12,.4),M(0xf1eee1),b,[0,.57,-.65]);beds23.push(b);}
 const objects=[];function addPickup(kind,x,y,z){const g=createItem(kind);g.position.set(x,y,z);g.userData.persistentId=`${kind}-${x}-${z}`;scene.add(g);objects.push(g);}
 [['food',-5,.4,20],['water',6,.4,12],['medkit',-8,.4,4],['fuel',9,.4,31],['food',12,.4,-9],['water',-14,.4,-18]].forEach(a=>addPickup(...a));
 
 addPickup('medical materials',-5.8,-5.6,25);addPickup('raw food',-2,-5.6,34);addPickup('canned food',-5.8,-5.6,33);addPickup('medkit',-6,-5.6,27);
 addPickup('fishing pole',riverX(0)+4,.4,0);
 for(let z=-220;z<=220;z+=25)addPickup('water',riverX(z)+3.8,.4,z);
 const campsites=[{x:115,z:65},{x:-110,z:-65},{x:65,z:-125}],miniBunkers=[{x:-115,z:145},{x:125,z:145}];const lakeMat=rm.clone();lakeMat.map=surface18("water");for(const l of lakes){const m=mesh(new THREE.CircleGeometry(l.r,96),lakeMat,scene,[l.x,.055,l.z]);m.rotation.x=-Math.PI/2;m.castShadow=false;m.receiveShadow=true;const uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*l.r,uv.getY(i)*l.r);uv.needsUpdate=true;}
 const vehicles25=[]; const cities=[{x:165,z:-100,kind:"abandoned"},{x:-165,z:105,kind:"abandoned"},{x:165,z:105,kind:"normal"},{x:-165,z:-75,kind:"normal"}];
 const decay=M(0x554b3c),board=M(0x776047),weed=M(0x526044),clean=M(0xaaa99a);
 // Patch 18.1: two expanded, deterministic street grids.
 for(const {x,z,kind} of cities){
  const abandoned=kind==="abandoned";
  for(const rz of [-28,0,28])mesh(new THREE.BoxGeometry(100,.08,7),steel,scene,[x,.04,z+rz]);
  for(const rx of [-48,48])mesh(new THREE.BoxGeometry(7,.08,63),steel,scene,[x+rx,.04,z]);
  for(const dx of [-36,-18,0,18,36])for(const dz of [-19,-9,9,19]){
   const a=x+dx,b=z+dz,front=dz===-19?-1:dz===-9?1:dz===9?-1:1;
   // Distinct deterministic architectural styles; all details face the street.
   const style=(Math.round((dx+36)/18)+Math.round((dz+19)/9))%5;
   const facade=textured18(M([0x8a7765,0x596b73,0x777d80,0x6a7163,0x9b927e][style]),style===0||style===4?'brick':'concrete');
   const trim=M([0x4d514b,0x303d42,0x414c52,0x454c46,0x66554a][style]);
   const part=(w,h,d,xx,yy,zz,mat=facade)=>mesh(new THREE.BoxGeometry(w,h,d),mat,scene,[a+xx,yy,b+front*zz]);
   for(const xx of [-4,4])wall(a+xx,2,b,.25,4,8).material=facade;
   wall(a,2,b-front*4,8,4,.25).material=facade;
   for(const xx of [-2.75,2.75])wall(a+xx,2,b+front*4,2.5,4,.25).material=facade;
   part(3,1.2,.25,0,3.4,4);
    const door15=wall(a,1.35,b+front*4,2.9,2.7,.18);door15.material=trim;door15.userData={door:true,id:`city15-${a}-${b}`,baseY:1.35,open:false};doors.push(door15);
    for(const side of [-1,1]){const button=part(.24,.24,.16,1.65,1.2,4+side*.25,M(0x22ff44));button.userData.doorButton=door15;}
    cityFloors15.push({x:a,z:b,front});
    part(5.6,.18,8,-1.2,3.91,0,trim);part(2.4,.18,.5,2.8,3.91,3.75,trim);
    for(let i=0;i<20;i++)part(2.15,.2,.35,2.75,(i+1)*.2-.1,-3.325+i*.35,trim);
    
    const shelf=wall(a-3.35,.65,b, .65,1.3,2);shelf.material=abandoned?decay:clean;
    part(1.2,.75,.8,-1.8,.375,-2,abandoned?board:clean);

    sign(abandoned?'FIELD NOTES | SHELTER ABANDONED':'FIELD NOTES | SUPPLY STATION',a-1.5,5.5,b-front*3.8,front===1?0:Math.PI);

   const h=[8,3,12,2,2][style]+random()*1.5;
   const top=Math.max(7.2,4+h);for(const xx of [-4,4])wall(a+xx,(4+top)/2,b,.25,top-4,8).material=facade;for(const zz of [-4,4])wall(a,(4+top)/2,b+zz,8,top-4,.25).material=facade;part(8.25,.22,8.25,0,top,0,trim);
   for(let y=5;y<4+h;y+=2)for(const xx of [-2,2]){
    part(style===2?2.5:1.3,.85,.06,xx,y,4.04,glass);
    if(style===0)part(2,.13,.65,xx,y-.65,4.32,trim);
   }
   if(style===1){for(const xx of [-2.7,2.7])part(1.8,1.6,.06,xx,1.8,4.15,glass);part(7,.18,.85,0,3.05,4.4,trim);sign('MARKET',a,3.5,b+front*4.18,front===1?0:Math.PI);}
   if(style===3){part(3,.25,.9,0,3.05,4.45,trim);sign('DEPOT',a,3.5,b+front*4.18,front===1?0:Math.PI);}
   if(style===4){const roof=mesh(new THREE.CylinderGeometry(0,5.9,2,4),trim,scene,[a,5+h,b]);roof.rotation.y=Math.PI/4;}
   if(abandoned){
    for(const xx of [-2.8,2.8]){part(1.2,.65,.08,xx,1.65,4.22,decay);const plank=part(1.5,.18,.12,xx,1.65,4.31,board);plank.rotation.z=xx<0?.28:-.28;}
    part(.65,.45,.55,-3.4,.25,4.6,weed);part(.45,.32,.4,3.4,.18,4.6,weed);
   }else{part(7,.12,.35,0,3.85,4.2,clean);}
   addPickup('food',a,.4,b);addPickup('water',a+1,.4,b);
  }
  // Patch 18.1 street furniture and deterministic abandoned vehicles.
  const pavement=M(0x85877d), marking=M(0xc6bfa1), rubber=M(0x202322), carGlass=M(0x52666b,.35);
  const carPaint=[M(0x6e4740),M(0x59696a),M(0x8b8572),M(0x414e42)];
  const detail=(w,h,d,xx,yy,zz,mat)=>mesh(new THREE.BoxGeometry(w,h,d),mat,scene,[xx,yy,zz]);
  for(const rz of [-28,0,28]){
   for(const side of [-1,1])detail(86,.12,1,x,.07,z+rz+side*4,pavement);
   for(let dx=-40;dx<=40;dx+=8)detail(3,.015,.09,x+dx,.09,z+rz,marking);
   for(const side of [-1,1])for(let dx=-36;dx<=36;dx+=12)detail(.08,.015,1.65,x+dx,.09,z+rz+side*2.35,marking);
   for(const dx of [-30,-6,24]){
    const side=dx===-6?-1:1, a=x+dx,b=z+rz+side*2.35;
    const type=(dx+rz+100)%3, length=type===0?4.4:3.7, paint=carPaint[(dx+rz+100)%4];
    const before25=scene.children.length; const body=detail(length,.65,1.55,a,.55,b,paint);
    if(abandoned){detail(.8,.035,.65,a+.8,.89,b,decay);detail(.5,.12,.45,a-1,.13,b+.95,weed);}colliders.push(body);
    detail(type===0?2.5:1.85,type===0?.95:.65,1.35,a-.2,1.05,b,paint);
    detail(.06,.42,1.2,a+.75,1.12,b,carGlass);
    for(const q of [-1,1])for(const k of [-1,1]){const wheel=mesh(new THREE.CylinderGeometry(.31,.31,.19,8),rubber,scene,[a+q*1.18,.32,b+k*.76]);wheel.rotation.x=Math.PI/2;}
    for(const k of [-1,1])detail(.05,.17,.28,a+length/2,.62,b+k*.49,marking);
    const id=vehicles25.length; const g=new THREE.Group();g.position.set(a,0,b);scene.add(g);for(const part of scene.children.slice(before25).filter(o=>o!==g))g.attach(part);colliders.splice(colliders.indexOf(body),1);vehicles25.push({id,g,x:a,z:b,yaw:0,fuel:40,driver:null,passenger:null,working:id%10===0});
   }
   if(abandoned)for(const dx of [-22,12,34]){detail(.85,.018,.13,x+dx,.095,z+rz+.8,decay);detail(.35,.18,.45,x+dx,.17,z+rz-3.8,weed);}
   for(const dx of [-39,39]){const a=x+dx,b=z+rz+4;detail(.12,3.8,.12,a,1.9,b,steel);detail(.65,.12,.25,a,3.8,b-.22,steel);}
  }
  for(let i=trees.length-1;i>=0;i--){const t=trees[i];if(Math.abs(t.position.x-x)<52&&Math.abs(t.position.z-z)<34){scene.remove(t);trees.splice(i,1);}}
 }
 for(const [x,z] of [[115,65],[-110,-65],[65,-125]]){
  mesh(new THREE.ConeGeometry(2.5,2.4,4),moss,scene,[x,1.2,z]);
  addPickup('medkit',x+3,.4,z);addPickup('water',x+4,.4,z);
 }
 for(const [x,z] of [[-115,145],[125,145]]){
  const y=hill(x,z); mesh(new THREE.BoxGeometry(2,.3,2),steel,scene,[x,y+.15,z]);
  for(const [dx,dz,w,d] of [[-5,0,.3,10],[5,0,.3,10],[0,-5,10,.3],[0,5,10,.3],[-3,0,4,.25],[3,0,4,.25]])wall(x+dx,-15.5,z+dz,w,3,d);
  mesh(new THREE.BoxGeometry(10,.3,10),concrete,scene,[x,-17.15,z]);
  mesh(new THREE.BoxGeometry(10,.3,10),concrete,scene,[x,-13.85,z]);
  const lamp=new THREE.PointLight(0xb9c8ad,12,12);lamp.position.set(x,-14.3,z);scene.add(lamp);
  addPickup('fuel',x-2,-16.6,z-3);addPickup('medkit',x+2,-16.6,z-3);addPickup('food',x-2,-16.6,z+3);addPickup('water',x+2,-16.6,z+3);
 }

 // Secret shelter foundation: separate surface-access structure.
 const secret={x:92,z:-170};
 for(const [x,z,w,d] of [[87.75,-170,5.5,14],[96.25,-170,5.5,14],[92,-166.5,3,7]])mesh(new THREE.BoxGeometry(w,.2,d),concrete,scene,[x,-.065,z]);
 wall(85,1.7,-170,.3,3.4,14);wall(99,1.7,-170,.3,3.4,14);wall(87.75,1.7,-177,5.5,3.4,.3);wall(96.25,1.7,-177,5.5,3.4,.3);
 wall(87.7,1.7,-163,5.4,3.4,.3);wall(96.3,1.7,-163,5.4,3.4,.3);
 mesh(new THREE.BoxGeometry(14,.3,14),steel,scene,[92,3.5,-170]);
 const secretGate=wall(92,1.35,-163,3,2.7,.3);secretGate.userData={door:true,id:'secret17',baseY:1.35,open:false};doors.push(secretGate);
 const keypad=mesh(new THREE.BoxGeometry(.32,.4,.18),M(0x22aa66),scene,[94,1.3,-162.7]);keypad.userData={doorButton:secretGate};
 const rockShell=M(0x626660);for(const side of [-1,1])mesh(new THREE.BoxGeometry(5,12,15),rockShell,scene,[92+side*9,6,-170]);mesh(new THREE.BoxGeometry(23,8,15),rockShell,scene,[92,7.8,-170]);
 sign('RESTRICTED SHELTER',92,3,-162.8);sign('FIELD ARCHIVE | ACCESS RECORDS',92,2,-176.8);
 for(const [x,z,n,d] of [[147,-113,1,5],[165,-113,2,8],[-183,92,3,9],[-165,92,4,3]])sign('ARCHIVE '+n+' | DIGIT '+d,x,1.8,z+3.7);
 for(const x of [88,96]){const l=new THREE.PointLight(0xb8d5c9,2,10);l.position.set(x,2.8,-170);scene.add(l);}

 // Underground archive: enclosed ramp, central hall and four accessible rooms.
 const archiveStart=scene.children.length;
 for(let i=0;i<24;i++){const z=-170-(i+.5)*.5,y=-(i+.5)*.25;mesh(new THREE.BoxGeometry(3,.25,.5),concrete,scene,[92,y-.125,z]);}
 for(const x of [90.35,93.65])wall(x,-2,-176,.3,8,12);
 mesh(new THREE.BoxGeometry(3.6,.3,12),steel,scene,[92,1.8,-176]);
 for(const [x,z,w,d] of [[83,-192,.3,20],[101,-192,.3,20],[92,-202,18,.3],[87.25,-182,6.5,.3],[96.75,-182,6.5,.3]])wall(x,-.55,z,w,.95,d);
 mesh(new THREE.BoxGeometry(18,.3,20),concrete,scene,[92,-6.15,-192]);
 mesh(new THREE.BoxGeometry(18,.3,20),steel,scene,[92,-.25,-192]);
 for(const x of [83,101])wall(x,-3.5,-192,.3,5,20);
 wall(92,-3.5,-202,18,5,.3);for(const x of [87.25,96.75])wall(x,-3.5,-182,6.5,5,.3);
 for(const side of [-1,1]){const x=92+side*3;for(const [z,name] of [[-187,side<0?'MEDICAL':'SECURITY'],[-197,side<0?'STORAGE':'RESEARCH']]){for(const dz of [-3.25,3.25])wall(x,-3.5,z+dz,.25,5,3.5);sign(name,x-side*.16,-3,z,Math.PI/2);mesh(new THREE.BoxGeometry(2,.9,.7),steel,scene,[92+side*6,-5.55,z]);}wall(92+side*6,-3.5,-192,6,5,.25);}
 for(const z of [-185,-192,-199]){const l=new THREE.PointLight(0xc0d8ce,2,12);l.position.set(92,-2,z);scene.add(l);}
 sign('ARCHIVE LEVEL | SITE UNKNOWN',92,-3,-201.8);
 // Lift archive floor and interior fixtures, keeping full headroom above ground.
 for(const o of scene.children.slice(archiveStart)){if(o.geometry?.type==='BoxGeometry'&&o.geometry.parameters.height===.25&&o.position.z>-182){o.position.y=(o.position.z+170)*.25-.125;}else if(o.position.z<=-182){o.position.y+=3;}else if(o.geometry?.parameters?.height===8){o.position.y+=1.5;}}
 // Industrial rock shoulders outside the two entrances, clear of access paths.
 for(const [cx,cz] of [[0,11],[92,-163]])for(const side of [-1,1]){const x=cx+side*5.5;mesh(new THREE.DodecahedronGeometry(3.2,0),rock,scene,[x,1.5,cz-1],[1,1.25,1]);wall(cx+side*2.25,1.4,cz,.65,2.8,1.1);}

 return {surfaceHeight21:hill,addStorageCollider(x,y,z,w,h,d){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d));o.position.set(x,y,z);colliders.push(o);},worldSeed,terrainChunks26,vehicles25,beds23,waterDepth21:(x,z)=>wet(x,z)?Math.max(0,-bed(x,z)):0,bushes16,secret,trees,bunker,interior,door,doors,securityPanel:security,objects,height,blocked,cities,campsites,miniBunkers,lakes,riverX,updateWater(dt){rm.map.offset.y=(rm.map.offset.y-dt*.12)%1;lakeMat.map.offset.x=(lakeMat.map.offset.x+dt*.015)%1;}};

}
