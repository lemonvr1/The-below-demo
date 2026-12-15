import {airfields59} from './airfield59.mjs';
import {railDepth50} from './railway50.mjs';
import {getSeason35} from './seasons25.mjs';
import {infrastructure26} from './infrastructure26.mjs';
import {snowDepth19} from './snow19.mjs';
import {biomeWeights,biomeAt,density15} from './biomes15.mjs';
import {layout,WORLD_SEED} from './world-layout22.mjs';
import * as THREE from 'three';

const M=(color,roughness=.92,metalness=0,emissive=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:emissive?0.22:0});
// Patch 18: shared, deterministic lightweight surface textures.
const textures18=new Map(), relief22=new Map();
let quality22="Medium", anisotropy22=2;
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
 const ridge=Math.abs(Math.sin(13*u+1.7*Math.sin(2*w)+.4*Math.sin(7*w))); const pores=Math.pow(Math.max(0,micro),5);
 if(kind==='bark')v-=35*Math.pow(1-ridge,5);
 if(kind==='stone'||kind==='concrete')v-=22*pores+10*Math.abs(mottled);
 if(kind==='ground')v+=14*Math.sin(31*u+8*w)*Math.sin(29*w-3*u);
 if(kind==='leaf')v+=13*Math.pow(Math.abs(Math.sin(15*u+6*Math.abs(Math.sin(4*w)))),12);
 const tint={ground:[1.03,1,.91],bark:[1.04,.98,.91],leaf:[.94,1.03,.91],stone:[1,.99,.96],steel:[.97,1,1.02],water:[.94,1,1.03]}[kind]||[1,1,1];
 const i=(y*n+x)*4;for(let k=0;k<3;k++)data.data[i+k]=Math.max(0,Math.min(255,v*tint[k]));data.data[i+3]=255;
 }ctx.putImageData(data,0,0);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=anisotropy22;textures18.set(kind,t);return t;
}
function reliefMap22(kind){if(relief22.has(kind))return relief22.get(kind);const source=surface18(kind).image,c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.drawImage(source,0,0,256,256);const d=ctx.getImageData(0,0,256,256);for(let i=0;i<d.data.length;i+=4){const v=(d.data[i]+d.data[i+1]+d.data[i+2])/3;d.data[i]=d.data[i+1]=d.data[i+2]=v;}ctx.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=anisotropy22;relief22.set(kind,t);return t;}
const materialDetails22=new Map();
export function setTextureQuality19(q,maxAnisotropy){quality22=q;anisotropy22=Math.min(maxAnisotropy||1,({Low:1,Medium:2,High:4,Ultra:8}[q]||1));for(const t of [...textures18.values(),...relief22.values()]){if(t.anisotropy!==anisotropy22){t.anisotropy=anisotropy22;t.needsUpdate=true;}}for(const [m,relief] of materialDetails22){const next=q==='Low'?null:relief;if(m.bumpMap!==next){m.bumpMap=next;m.needsUpdate=true;}}}
function textured18(mat,kind){mat.map=surface18(kind);if(['bark','stone','concrete','brick','ground','water'].includes(kind)){const relief=reliefMap22(kind);mat.bumpMap=quality22==='Low'?null:relief;mat.bumpScale=kind==='water'?.035:kind==='ground'?.055:.085;materialDetails22.set(mat,relief);}return mat;}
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
 if(label==='fabric bundle'){for(let i=0;i<3;i++)box(.28,.045,.2,0x8c7968,[0,i*.05,0]);box(.035,.17,.22,0x53483c,[0,.05,0]);}else if(label==='winter coat'){box(.32,.36,.12,0x475b49);for(const x of [-.22,.22])box(.12,.32,.12,0x475b49,[x,0,0]);box(.025,.34,.02,0xb8b5a5,[0,0,.07]);}else if(label==='wool hat'){ellipsoid(g,M(0x765347),[0,0,0],[.15,.13,.15],2);}else if(label==='warm trousers'){for(const x of [-.08,.08])box(.14,.36,.12,0x38465b,[x,0,0]);}else if(label==='winter boots'){for(const x of [-.09,.09]){box(.14,.17,.24,0x4b4136,[x,0,0]);box(.15,.035,.25,0x252525,[x,-.09,0]);}}else if(Object.hasOwn({potatoes:1,carrots:1,onions:1,mushrooms:1,rice:1,beans:1,tomatoes:1},label)){const colors={potatoes:0x997044,carrots:0xe67e22,onions:0xe3d6b2,mushrooms:0xa78b70,rice:0xe6e2d4,beans:0x854e38,tomatoes:0xc93832};for(let i=0;i<3;i++)ellipsoid(g,M(colors[label]),[(i-1)*.09,0,0],[.07,.065,.07],2);}else if(['roasted potatoes', 'roasted carrots', 'roasted onions', 'mushroom stew', 'rice bowl', 'bean stew', 'tomato soup'].includes(label)){cyl(.19,.12,.09,0xd1d4c8);cyl(.16,.13,.045,0xa96b39,[0,.06,0]);}else if(['raw food','cooked food'].includes(label)){ellipsoid(g,M(label==='raw food'?0xa94b48:0x75452e),[0,0,0],[.19,.045,.13],2);ellipsoid(g,M(0xe5c7a1),[.11,.015,0],[.065,.025,.11],1);if(label==='cooked food')for(let i=-1;i<=1;i++)box(.018,.008,.17,0x493222,[i*.075,.043,0]);}else if(['food','canned food'].includes(label)){cyl(.115,.115,.24,0x9aabb0);cyl(.12,.12,.018,0xcbd1d1,[0,.125,0]);cyl(.12,.12,.018,0xcbd1d1,[0,-.125,0]);cyl(.117,.117,.15,0xd6a34d);box(.13,.07,.015,0x557c43,[0,0,.117]);}else if(['grilled salmon','roasted vegetables','survivor stew','cooked food'].includes(label)){cyl(.19,.16,.05,0xd1d4c8);box(.24,.09,.16,label==='roasted vegetables'?0x65934b:label==='grilled salmon'?0xc77b51:0x8b5434,[0,.07,0]);}else if(label==='vegetables'){box(.22,.16,.22,0x679a45);}else if(label==='meal kit'){box(.3,.2,.24,0xa38b51);}else if(label==='food'){
  box(.34,.22,.25,0x9a7448,[0,0,0]);box(.31,.035,.27,0xb7a27a,[0,.13,0]);box(.08,.025,.02,0x8e3028,[0,.15,.14]);
 }else if(label==='water'){
  cyl(.12,.12,.38,0x527f9a,[0,.03,0]);cyl(.055,.055,.09,0x263f4c,[0,.26,0]);cyl(.07,.07,.035,0xc5d3d0,[0,.31,0]);box(.19,.12,.025,0xd6e4df,[0,.02,.125]);for(let i=0;i<4;i++)cyl(.123,.123,.012,0x416d87,[0,-.13+i*.025,0]);
 }else if(label==='medkit'){
  box(.4,.28,.3,0xd9ded6);box(.1,.19,.025,0x9d302c,[0,0,.16]);box(.22,.07,.03,0x9d302c,[0,0,.16]);box(.27,.025,.025,0x7d8b82,[0,.19,0]);for(const x of [-.12,.12])box(.025,.055,.035,0x7d8b82,[x,.16,0]);
 }else if(label==='fuel'){
  box(.32,.4,.23,0x6d5436);box(.25,.06,.025,0xc2a36c,[0,.05,.13]);cyl(.065,.065,.07,0x252c28,[0,.23,0]);box(.16,.035,.08,0x252c28,[0,.29,0]);for(const x of [-.065,.065])box(.03,.09,.08,0x252c28,[x,.245,0]);
 }else if(label==='fishing pole'){cyl(.025,.035,1.15,0x99734a,[0,.45,0]);cyl(.045,.045,.24,0x303c40,[0,-.05,0]);box(.13,.13,.08,0x75848a,[.08,.12,0]);}else if(label==='salmon'){ellipsoid(g,M(0xc47865),[0,0,0],[.24,.09,.07],2);box(.1,.16,.035,0x687c83,[.25,0,0]);}else if(label==='wood plank'){box(.65,.08,.18,0x99734a); }else if(label==='pickaxe'){cyl(.035,.045,.65,0x98734b);box(.42,.075,.09,0x8d969a,[0,.29,0]);}else if(['iron ingot','copper ingot','gold ingot'].includes(label)){box(.24,.09,.13,({'iron ingot':0xaab2b8,'copper ingot':0xc77845,'gold ingot':0xe8bb43})[label]);}else if(['unrefined ore','iron ore','copper ore','coal','gold ore','rare crystal'].includes(label)){ellipsoid(g,M(({'iron ore':0x9c7770,'copper ore':0xc77845,'coal':0x35363b,'gold ore':0xe8bb43,'rare crystal':0x75d8ef})[label]??0xb68c54),[0,0,0],[.13,.1,.12],0);}else if(label==='axe'){box(.07,.48,.07,0x98734b);box(.23,.15,.08,0x9ba8a5,[.08,.2,0]);}else if(['bat','bladed bat','sword','machete','knife'].includes(label)){const len=label==='knife'?.28:.65;box(.08,.2,.08,0x40536b);box(.12,len,.09,0x77b7db,[0,len/2+.1,0]);box(.19,.07,.12,0xffcc55,[0,.12,0]);}else if(label==='foam refill'){box(.25,.2,.2,0xffcc55);}else if(label.startsWith('foam ')||label==='arcade blaster'){
   ellipsoid(g,M(label==='foam orb'?0xa66bdf:0x35b9bd),[0,.09,0],[.15,.13,.23],2);box(.12,.16,.13,0x65b9e7,[0,-.08,.08]);cyl(.12,.12,.09,0xffbb44,[0,.09,-.22],[Math.PI/2,0,0]);box(.19,.05,.12,0xf4e45a,[0,.22,0]);
  }else if(label.includes('backpack')){box(.38,.06,.22,0x596e50,[0,-.21,0]);box(.045,.42,.22,0x596e50,[-.167,0,0]);box(.045,.42,.22,0x596e50,[.167,0,0]);box(.29,.42,.04,0x596e50,[0,0,-.09]);box(.29,.42,.04,0x596e50,[0,0,.09]);box(.29,.23,.09,0x344b38,[0,-.07,.14]);const hinge=new THREE.Group();hinge.position.set(0,.22,-.11);g.add(hinge);mesh(new THREE.BoxGeometry(.38,.045,.22),M(0x596e50),hinge,[0,0,.11]);g.userData.lid19=hinge;for(const x of [-.11,.11]){box(.045,.32,.035,0x263a2c,[x,0,-.135]);box(.065,.045,.04,0x92958a,[x,-.05,-.16]);}
  }else if(label==='binoculars'){for(const x of [-.085,.085]){cyl(.075,.075,.25,0x35453e,[x,0,0],[Math.PI/2,0,0]);cyl(.064,.064,.018,0x456e80,[x,0,-.13],[Math.PI/2,0,0]);}box(.09,.08,.15,0x28332e);
  }else if(label==='flashlight'){cyl(.07,.07,.28,0x38484c,[0,0,0],[Math.PI/2,0,0]);cyl(.1,.1,.07,0xe3d9a0,[0,0,-.15],[Math.PI/2,0,0]);
  }else if(label.includes('flare')){
  cyl(.055,.055,.42,0xb43e31,[0,0,0],[Math.PI/2,0,0]);cyl(.06,.06,.07,0x3a4540,[0,.24,0]);
 }else{
  box(.32,.3,.28,0x8b8068);box(.08,.22,.025,0x1c2922,[0,0,.15]);
 }
 g.traverse(o=>{if(o.isMesh&&!o.material.map)textured18(o.material,label.includes('backpack')?'fabric':label==='wood plank'?'bark':'steel');});
 g.userData={...g.userData,pickup:true,kind:label,label:label.toUpperCase()};return g;
}
export function createPlayer(){const g=new THREE.Group(),black=M(0x050706),matte=M(0x526d83);const head=new THREE.Group();head.position.y=1.68;g.add(head);g.userData.head18=head;const skin=M(0xe5b99b),pants=M(0x35465c);ellipsoid(head,skin,[0,0,0],[.15,.19,.14],2);const white=M(0xf5f5ef),iris=M(0x252d35),hair=M(0x392b24);for(const side of [-1,1]){ellipsoid(head,white,[side*.055,.025,-.125],[.032,.025,.018],1);ellipsoid(head,iris,[side*.055,.025,-.141],[.013,.015,.008],1);}ellipsoid(head,M(0x965e55),[0,-.065,-.131],[.038,.009,.009],1);ellipsoid(head,hair,[0,.112,.025],[.153,.093,.143],2);mesh(new THREE.CapsuleGeometry(.115,.48,4,7),matte,g,[0,1.23,0]);for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(s*.13,.95,0);g.add(leg);limb(leg,pants,[0,0,0],[0,-.39,0],.075);const knee=new THREE.Group();knee.position.y=-.39;leg.add(knee);leg.userData.knee53=knee;limb(knee,pants,[0,0,0],[0,-.39,0],.065);mesh(new THREE.BoxGeometry(.15,.12,.27),black,knee,[0,-.46,-.06]);(g.userData.legs17||=[]).push(leg);}g.userData.appearance30={skin,shirt:matte,pants,hair};return g;}

export async function buildWorld(scene,worldSeed=WORLD_SEED){
 const yield16=()=>new Promise(resolve=>setTimeout(resolve,0));
 const ground=M(0x26372c), moss=M(0x354a37), trunk=M(0x46382c), bark=M(0x302a23), foliage=[M(0x294331),M(0x36513a),M(0x203729),M(0x40533a)], rock=M(0x566058), concrete=M(0x626963), steel=M(0x283630,.55,.35), amber=M(0xb68a4e,.55,.25), glass=M(0x819b91,.22,.25);
 for(const [mat,kind] of [[ground,'ground'],[moss,'ground'],[trunk,'bark'],[bark,'bark'],[rock,'stone'],[concrete,'concrete'],[steel,'steel'],[amber,'steel'],...foliage.map(m=>[m,'leaf'])])textured18(mat,kind);
 scene.background=new THREE.Color(0x7c8a80);scene.fog=null;
 scene.add(new THREE.HemisphereLight(0xcbd9ce,0x263127,1.2));const sun=new THREE.DirectionalLight(0xffe7c6,2.15);sun.position.set(-32,58,25);sun.castShadow=true;sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;sun.shadow.mapSize.set(512,512);sun.shadow.camera.left=-85;sun.shadow.camera.right=85;sun.shadow.camera.top=85;sun.shadow.camera.bottom=-85;scene.add(sun);
 const generated=layout(worldSeed); let seed=worldSeed;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const {riverX,lakes,wet}=generated;const trees=[];const floor=mesh(new THREE.PlaneGeometry(260,260),ground,scene,[0,-.05,0]);floor.rotation.x=-Math.PI/2;floor.visible=false;
 const infrastructure=infrastructure26(worldSeed,generated); const bridge=infrastructure.find(p=>p.kind==='Bridge ruins');if(bridge&&lakes.length){bridge.x=lakes[0].x;bridge.z=lakes[0].z;} const airfields=airfields59(worldSeed,generated,infrastructure); 
 // Irregular ground cover, fallen branches and layered forest canopy.
 for(let i=0;i<360;i++){const x=(random()-.5)*210,z=(random()-.5)*210;const patch=mesh(new THREE.CircleGeometry(.35+random()*2.2,7),random()>.5?moss:foliage[0],scene,[x,.002,z]);patch.position.y+=hill(x,z);patch.rotation.x=-Math.PI/2;patch.rotation.z=random()*Math.PI;}
 const forestClear=(x,z)=>airfields.some(p=>Math.abs(x-p.x)<34&&Math.abs(z-p.z)<19)||generated.clear(x,z)||infrastructure.some(p=>Math.abs(x-p.x)<15&&Math.abs(z-p.z)<15);
 const snowFoliage15=foliage.map(m=>{const n=m.clone();n.color.setHex(0xaabdb9);return n;});
 const swampFoliage15=foliage.map(m=>{const n=m.clone();n.color.setHex(0x53603a);return n;});
 const crownGeo=new THREE.IcosahedronGeometry(1,1), trunkGeo=new THREE.CylinderGeometry(.65,1.5,1,8);
 // Preserve existing world RNG consumption and tree IDs; server uses the same seed.
 const forestSeed52=seed; seed=worldSeed;
 const pineGeo52=new THREE.ConeGeometry(1,1,9,1), farPine52=new THREE.ConeGeometry(1,1,6,1);
 for(let i=0;i<520;i++){
  if(i%32===0)await yield16();
  const x=(random()-.5)*440,z=(random()-.5)*440;if(forestClear(x,z)||((Math.imul(i+1,2654435761)>>>0)/4294967296)>density15(worldSeed,x,z))continue;
  const v=Math.abs((Math.sin(i*127.1)*43758.5453)%1),small=i%5===0,h=small?3+v*5:25+v*25,r=small?.12+v*.12:.25+v*.18,tree=new THREE.Group();
  mesh(trunkGeo,trunk,tree,[0,h*.48,0],[r,h*.96,r]);
  const biome15=biomeAt(worldSeed,x,z), leaves15=biome15==='snow'?snowFoliage15:biome15==='swamp'?swampFoliage15:foliage; const near=new THREE.Group(),far=new THREE.Group();tree.add(near,far);far.visible=false;
  for(let j=0;j<7;j++){const f=j/7,rr=(small? .8+v*.6:5.8+v*2.2)*(1-f*.86),y=h*(.39+f*.60);const crown=mesh(pineGeo52,leaves15[(i+j)%4],near,[Math.sin(i+j*2)*rr*.12,y,Math.cos(i+j)*rr*.12],[rr,h*.23,rr*.85]);crown.rotation.y=j*2.4;}
  for(let j=0;j<3;j++){const rr=(small? .8+v*.6:6+v*2)*(1-j*.28);mesh(farPine52,leaves15[(i+j)%4],far,[0,h*(.53+j*.17),0],[rr,h*.34,rr]);}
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
 wall(-8,-3.5,27.6,.3,5,9.2);wall(-8,-3.5,35.9,.3,5,2.2);wall(8,-3.5,27.6,.3,5,9.2);wall(8,-3.5,35.9,.3,5,2.2);wall(-4.8,-3.5,37,6.4,5,.3);wall(4.8,-3.5,37,6.4,5,.3);wall(-4.75,-3.5,23,6.5,5,.3);wall(4.75,-3.5,23,6.5,5,.3);
 mesh(new THREE.BoxGeometry(16,.3,14),steel,scene,[0,-.25,30]);
 for(let i=0;i<24;i++){let y=-6+(i+1)*.25,z=23-(i+.5)*.5;mesh(new THREE.BoxGeometry(3,.25,.5),concrete,scene,[0,y-.125,z]);}
 wall(-1.65,-2.7,17,.3,7,12);wall(1.65,-2.7,17,.3,7,12);
 mesh(new THREE.BoxGeometry(3.6,.3,12),steel,scene,[0,1.1,17]);
 // Close the vertical seam between the room walls and ceiling.
 for(const [x,z,w,d] of [[-8,30,.3,14],[8,30,.3,14],[-4.8,37,6.4,.3],[4.8,37,6.4,.3],[-4.75,23,6.5,.3],[4.75,23,6.5,.3],[-16,33.5,.3,7],[16,33.5,.3,7],[-12,30,8,.3],[12,30,8,.3],[-12,37,8,.3],[12,37,8,.3]])wall(x,-.55,z,w,.95,d);
 // Ground is hidden over the stairwell by replacing the original plane with four slabs.
 // Continuous surface across the playable map, with only the two stair openings cut out.
 scene.remove(floor);floor.geometry.dispose();
 // Single continuous terrain surface, with exact stairwell openings.
 const cuts=(lo,hi,extra)=>[...new Set([...Array.from({length:261},(_,i)=>lo+i*2),...extra,hi])].sort((a,b)=>a-b);
 const xs=cuts(-260,260,[-1.5,1.5,90.5,93.5]),zs=cuts(-260,260,[11,23,-182,-170]);
 const terrainChunks26=[];
 // Seal the terrain perimeter and keep the walkable world inside its mesh.
 ground.side=THREE.DoubleSide; ground.color.setHex(0xffffff); ground.vertexColors=true;
 const biomeColors15=[0xdce5eb,0x354b32,0x87944c,0x514d32].map(c=>new THREE.Color(c));
 const tint15=(x,z)=>{const w=biomeWeights(worldSeed,x,z),c=new THREE.Color(0,0,0);for(let i=0;i<4;i++)c.addScaledVector?c.addScaledVector(biomeColors15[i],w[i]):c.add(biomeColors15[i].clone().multiplyScalar(w[i]));return c;};
 // Independent indexed meshes let Three.js cull terrain per camera, including security feeds.
 for(let j0=0;j0<zs.length-1;j0+=24)for(let i0=0;i0<xs.length-1;i0+=24){
 await yield16();
 const xx=xs.slice(i0,Math.min(i0+25,xs.length)),zz=zs.slice(j0,Math.min(j0+25,zs.length));
 const tv=[],ti=[],tu=[],tn=[],tc=[];for(const z of zz)for(const x of xx){tv.push(x,bed(x,z)-.025,z);tu.push(x/2,z/2);const color=tint15(x,z);tc.push(color.r,color.g,color.b);const n=new THREE.Vector3(bed(x-.1,z)-bed(x+.1,z),.2,bed(x,z-.1)-bed(x,z+.1)).normalize();tn.push(n.x,n.y,n.z);}
 for(let j=0;j<zz.length-1;j++)for(let i=0;i<xx.length-1;i++){const x=(xx[i]+xx[i+1])/2,z=(zz[j]+zz[j+1])/2;if((Math.abs(x-92)<1.5&&z>-182&&z<-170))continue;const a=j*xx.length+i,b=a+xx.length;ti.push(a,b,a+1,a+1,b,b+1);}
 const tg=new THREE.BufferGeometry();tg.setAttribute('color',new THREE.Float32BufferAttribute(tc,3));tg.setAttribute('position',new THREE.Float32BufferAttribute(tv,3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(tu,2));tg.setAttribute('normal',new THREE.Float32BufferAttribute(tn,3));tg.setIndex(ti);tg.computeBoundingSphere();const chunk=new THREE.Mesh(tg,ground);chunk.receiveShadow=true;scene.add(chunk);terrainChunks26.push(chunk);
 }



 function gate(z,y,id){const o=mesh(new THREE.BoxGeometry(2.8,2.7,.2),steel,scene,[0,y+1.35,z]);o.userData={door:true,id,baseY:y+1.35,open:false};doors.push(o);colliders.push(o);const button=mesh(new THREE.BoxGeometry(.24,.24,.16),M(0x22ff44),scene,[1.32,y+1.15,z+.22]);button.userData={doorButton:o};return o;}
 const door=gate(23,-6,'deep');gate(11,0,'surface');wall(-2.1,2,11,.9,4,1.4);wall(2.1,2,11,.9,4,1.4);wall(0,3.65,11,5.1,.8,1.4);sign('SITE 09',0,3.35,10.25,Math.PI);
 // Interior partitions with open passages.
 function sign(text,x,y,z,rotation=0){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#172823';ctx.fillRect(0,0,512,128);ctx.fillStyle='#e2f0df';ctx.font='bold 34px sans-serif';ctx.textAlign='center';const lines=text.split('|');lines.forEach((line,i)=>ctx.fillText(line,256,45+i*43));const m=new THREE.Mesh(new THREE.PlaneGeometry(2.5,.62),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),side:THREE.FrontSide}));m.position.set(x,y,z);m.rotation.y=rotation;scene.add(m);}
 for(const side of [-1,1]){const x=side*3.8;for(const [z,name,desc] of [[26.5,side<0?'MEDICAL':'GENERATOR',side<0?'HEALING SUPPLIES':'POWER AND CHARGING'],[33.5,side<0?'STORAGE':'OPERATIONS',side<0?'SUPPLY STORAGE':'SECURITY AND COMMS']]){for(const dz of [-2.5,2.5])wall(x,-4.5,z+dz,.2,3,2);const d=wall(x,-4.65,z,.22,2.7,3);d.userData={door:true,id:name.toLowerCase(),baseY:-4.65,open:false};doors.push(d);for(const q of [-1,1]){const button=mesh(new THREE.BoxGeometry(.16,.24,.24),M(0x22ff44),scene,[x+q*.2,-4.8,z+1.65]);button.userData={doorButton:d};}sign(name+'|'+desc,x-side*.18,-2.95,z,-side*Math.PI/2);}wall(side*5.9,-4.5,30,4.2,3,.2);}
 // Separate rear rooms with open entrances from the central corridor.
 // Rear extensions with independent button doors.
 // B1 side wings retired; B2 retains kitchen and workshop.
 wall(-8,-3.5,33.5,.3,5,7);wall(8,-3.5,33.5,.3,5,7);
 const security=doors[0];for(const x of [-5,0,5]){const l=new THREE.PointLight(0xd9e8d5,2,13);l.position.set(x,-2,30);scene.add(l);}
 function bed(x,z){const rail=infrastructure.find(p=>p.kind==='Railway');const cut=rail&&railDepth50(x-rail.x,z-rail.z);const base=cut==null?hill(x,z):Math.min(hill(x,z),cut);let depth=0;for(const l of lakes){const d=Math.hypot(x-l.x,z-l.z)/l.r;depth=Math.max(depth,7*Math.max(0,1-d*d));}if(Math.abs(z)<=240)depth=Math.max(depth,1.2*Math.max(0,1-Math.pow((x-riverX(z))/3,2))*Math.min(1,(240-Math.abs(z))/4));return depth>0?Math.min(base,-depth):base;}
 function hill(x,z){
 if(airfields.some(p=>Math.abs(x-p.x)<34&&Math.abs(z-p.z)<19))return 0;
 if(worldSeed!==903&&generated.cities.some(c=>Math.abs(x-c.x)<54&&Math.abs(z-c.z)<36))return 0;
 const mound=(cx,cz,r,h)=>{const d=Math.hypot(x-cx,z-cz)/r;return d<1?h*(1+Math.cos(Math.PI*d))/2:0;};
 const base=mound(55,-85,30,9)+mound(35,-215,34,22)+mound(-105,205,35,19)+mound(225,5,25,15)+mound(0,65,25,10)+mound(92,-230,24,13);
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 let mask=smooth((Math.hypot(x,z-12)-42)/18);
 for(const [a,b] of generated.cities.map(c=>[c.x,c.z]))mask=Math.min(mask,smooth(Math.max(Math.abs(x-a)-54,Math.abs(z-b)-36)/15));
 for(const [a,b] of [[92,-185],[115,65],[-110,-65],[65,-125],[-115,145],[125,145]])mask=Math.min(mask,smooth((Math.hypot(x-a,z-b)-25)/12));
 mask=Math.min(mask,smooth((Math.abs(x-riverX(z))-7)/12));for(const l of lakes)mask=Math.min(mask,smooth((Math.hypot(x-l.x,z-l.z)-l.r-4)/12));
 for(const p of infrastructure)mask=Math.min(mask,smooth((Math.hypot(x-p.x,z-p.z)-17)/12));
 const wave=2.4*Math.sin(x*.045+worldSeed)*Math.cos(z*.052)+1.1*Math.sin(x*.12+z*.08)+.55*Math.cos(z*.21-x*.13);
 const relief=mound(55,-85,32,12)+mound(-105,205,38,24)+mound(225,5,30,27)+mound(92,-230,24,15)-mound(-20,-115,30,5)-mound(35,180,25,4);
 const massif=(cx,cz,rx,rz,h)=>{const d=Math.hypot((x-cx)/rx,(z-cz)/rz);return h*Math.pow(Math.max(0,1-d),.62);};
 const site=massif(0,43,45,32,105);const secretMountain=massif(92,-191,31,28,92);const shelterFlat=Math.abs(x-92)<8&&z>=-177&&z<=-161; if(shelterFlat)return 0; // north edge at z=11, above the existing entrance
 return base+mask*(wave+relief+1.2*Math.sin(x*.17)*Math.sin(z*.13))+site+secretMountain+generated.mountains.reduce((sum,m)=>sum+mask*massif(m[0],m[1],m[2]*1.25,m[3]*1.25,m[4]),0);
 }
 for(const t of trees)t.position.y=hill(t.position.x,t.position.z);for(const r of rocks16)r.mesh.position.y+=hill(r.mesh.position.x,r.mesh.position.z);
 // Batched low-poly understory, deterministic and outside water/POIs.
 const bushes16=[];const shrubs=new THREE.InstancedMesh(crownGeo,foliage[0],420), dummy=new THREE.Object3D();let shrubCount=0;for(let i=0;i<900&&shrubCount<420;i++){const x=(random()-.5)*440,z=(random()-.5)*440;if(forestClear(x,z)||((Math.imul(i+1,1597334677)>>>0)/4294967296)>density15(worldSeed,x,z))continue;const size=.35+random()*.65;bushes16.push({x,z,r:size*1.4});dummy.position.set(x,hill(x,z)+size*.4,z);dummy.scale.set(size*1.4,size*.65,size);dummy.rotation.y=random()*6.28;dummy.updateMatrix();shrubs.setMatrixAt(shrubCount++,dummy.matrix);}shrubs.count=shrubCount;shrubs.instanceMatrix.needsUpdate=true;scene.add(shrubs);
 const shrubRest47=bushes16.map((_,i)=>{const m=new THREE.Matrix4();shrubs.getMatrixAt(i,m);return m;});const shrubActive47=new Map();const shrubPos47=new THREE.Vector3(),shrubQuat47=new THREE.Quaternion(),shrubScale47=new THREE.Vector3(),shrubAxis47=new THREE.Vector3(),shrubTilt47=new THREE.Quaternion(),shrubMatrix47=new THREE.Matrix4();
 function reactVegetation47(p,dt){if(p.y>=-.5){for(let i=0;i<bushes16.length;i++){const b=bushes16[i],dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz);if(d<b.r+.35){const a=shrubActive47.get(i)||{bend:0,x:1,z:0};if(d>.01){a.x=dx/d;a.z=dz/d;}a.target=.48*(1-d/(b.r+.35));shrubActive47.set(i,a);}}}let changed=false;for(const [i,a] of shrubActive47){a.bend+=( (a.target||0)-a.bend)*(1-Math.exp(-Math.max(0,dt)*8));a.target=0;if(a.bend<.002){shrubs.setMatrixAt(i,shrubRest47[i]);shrubActive47.delete(i);}else{shrubRest47[i].decompose(shrubPos47,shrubQuat47,shrubScale47);shrubAxis47.set(a.z,0,-a.x);shrubTilt47.setFromAxisAngle(shrubAxis47,a.bend);shrubQuat47.premultiply(shrubTilt47);shrubMatrix47.compose(shrubPos47,shrubQuat47,shrubScale47);shrubs.setMatrixAt(i,shrubMatrix47);}changed=true;}if(changed)shrubs.instanceMatrix.needsUpdate=true;}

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
 function surface22(x,z){if(lakes.some(l=>l.frozen&&Math.hypot(x-l.x,z-l.z)<l.r))return .055;const find=(a,n)=>{let lo=0,hi=a.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(a[m]<=n)lo=m;else hi=m;}return lo;};const i=find(xs,x),j=find(zs,z),a=xs[i],b=xs[i+1],c=zs[j],d=zs[j+1],u=(x-a)/(b-a),v=(z-c)/(d-c);const h00=bed(a,c),h10=bed(b,c),h01=bed(a,d),h11=bed(b,d);return u+v<=1?h00+u*(h10-h00)+v*(h01-h00):h11+(1-u)*(h01-h11)+(1-v)*(h10-h11);}
 function height(x,z,previous){if(Number.isFinite(previous)&&previous<-15&&previous>-21&&Math.abs(x)<8&&z>=23&&z<=55)return -18;if(Number.isFinite(previous)&&previous<-9&&previous>=-15&&Math.abs(x)<8&&z>=23&&z<=37)return -12;for(const f of cityFloors15){const dx=x-f.x,dz=(z-f.z)*f.front;if(Math.abs(dx)<3.85&&Math.abs(dz)<3.85){if(!Number.isFinite(previous))return 0;const ramp=dx>1.65&&dz>=-3.5&&dz<=3.5;const h=ramp?Math.max(0,Math.min(4,(dz+3.5)*4/7)):previous>=3.65?4:0;return h;}}if(Math.abs(x-92)<1.5&&z<=-170&&z>=-182&&(!Number.isFinite(previous)||previous<3))return (z+170)*.5;if(Math.abs(x-92)<9&&z<-182&&z>=-202&&Number.isFinite(previous)&&previous< -4)return -6;return Math.abs(x)<1.5&&z>=11&&z<23&&(!Number.isFinite(previous)||previous<3)? -6+(23-z)*.5:Math.abs(x)<8&&z>=23&&z<=55&&(!Number.isFinite(previous)||previous<1)?-6:surface22(x,z);}
 function blocked(x,y,z,r=.25){return !Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||Math.abs(x)+r>=259||Math.abs(z)+r>=259||rocks16.some(a=>Math.abs(y-a.mesh.position.y)<1.6&&Math.hypot(x-a.mesh.position.x,z-a.mesh.position.z)<a.r+r)||colliders.some(o=>{if(o.userData.open&&(o.userData.motion37??0)>=.95)return false;const q=o.geometry.parameters;return Math.abs(x-o.position.x)<q.width/2+r&&Math.abs(z-o.position.z)<q.depth/2+r&&y+1.5>o.position.y-q.height/2&&y<o.position.y+q.height/2;});}
 const beds23=[];for(const x of [-5.8,5.8]){const b=new THREE.Group();b.position.set(x,-6,24.5);scene.add(b);mesh(new THREE.BoxGeometry(1.05,.3,2),M(0x52636a),b,[0,.2,0]);mesh(new THREE.BoxGeometry(1,.18,1.95),M(0xd8d7c5),b,[0,.44,0]);mesh(new THREE.BoxGeometry(.94,.09,1.25),M(0x537b88),b,[0,.57,.3]);mesh(new THREE.BoxGeometry(.7,.12,.4),M(0xf1eee1),b,[0,.57,-.65]);beds23.push(b);}
 // Hotfix 3: rear habitat extension on B3.
 const wingStartHF3=new Set(scene.children);
 mesh(new THREE.BoxGeometry(16,.3,18),concrete,scene,[0,-6.15,46]);
 mesh(new THREE.BoxGeometry(16,.3,18),steel,scene,[0,-.25,46]);
 for(const x of [-8,8])wall(x,-3.15,46,.3,5.7,18);
 wall(0,-3.15,55,16,5.7,.3);
 const rooms21=[['BEDROOMS','DINING'],['MEDICAL WING','WORKSHOP'],['SUPPLY STORAGE','RECREATION']];
 const furniture21=M(0x65736e), cushion21=M(0x567887);
 for(let i=0;i<3;i++){
 const z=40+i*6;
 for(const side of [-1,1]){
 const x=side*5;
 for(const dz of [-2.25,2.25])wall(side*1.7,-3.15,z+dz,.22,5.7,1.5);
 wall(side*1.7,-1.55,z,.22,2.5,3);
 if(i<2)wall(side*4.85,-3.15,z+3,6.3,5.7,.2);
 const roomLight36=new THREE.PointLight(0xe4eddb,5,7);roomLight36.position.set(x,-1.8,z);roomLight36.userData.circuit36=[['bunks','kitchen'],['medical','workshop'],['storage','recreation']][i][side<0?0:1];scene.add(roomLight36);
 sign(rooms21[i][side<0?0:1],side*1.55,-2.65,z,-side*Math.PI/2);
 if(i===0&&side<0){for(const dz of [-1.5,1.5]){const b=new THREE.Group();b.position.set(x,-6,z+dz);scene.add(b);mesh(new THREE.BoxGeometry(2,.35,1.1),furniture21,b,[0,.2,0]);mesh(new THREE.BoxGeometry(1.95,.2,1.05),cushion21,b,[0,.48,0]);mesh(new THREE.BoxGeometry(.4,.15,.8),M(0xe2e5df),b,[-.7,.65,0]);beds23.push(b);wall(x,-5.7,z+dz,2,.6,1.1).visible=false;}}
 else {
 const wood=M(0x8b6545), dark=M(0x252b30), white=M(0xd9ddd8), chrome=M(0x9da9ad,.35,.7);
 const box=(dx,y,dz,w,h,d,mat,solid=false)=>{const o=solid?wall(x+dx,-6+y,z+dz,w,h,d):mesh(new THREE.BoxGeometry(w,h,d),mat,scene,[x+dx,-6+y,z+dz]);o.material=mat;return o;};
 const table=(dx,dz,w,d)=>{box(dx,.83,dz,w,.09,d,wood,true);for(const a of [-1,1])for(const b of [-1,1])box(dx+a*(w/2-.12),.4,dz+b*(d/2-.12),.09,.8,.09,dark);};
 const cabinet=(dx,dz,w,h,d)=>{box(dx,h/2,dz,w,h,d,white,true);box(dx,h*.5,dz+d/2+.025,w*.94,h*.94,.05,chrome);box(dx+w*.32,h*.65,dz+d/2+.07,.08,.25,.06,dark);};
 if(i===0){table(0,0,2.1,.85);for(const dz of [-1,1]){box(0,.45,dz,1.7,.12,.45,wood,true);box(0,.77,dz+Math.sign(dz)*.2,1.7,.55,.09,wood);}cabinet(1.7,-1.9,.85,1.85,.65);cabinet(-.2,-1.95,1.6,.9,.65);box(-.2,.94,-1.95,1.65,.08,.7,dark);for(const dx of [-.65,.25])mesh(new THREE.CylinderGeometry(.15,.15,.025,16),chrome,scene,[x+dx,-5.005,z-1.95]);}
 else if(i===1&&side<0){box(0,.35,0,1.95,.65,.8,chrome,true);box(0,.73,0,1.9,.16,.78,cushion21);box(-.7,.85,0,.42,.1,.65,white);cabinet(-1.5,-1.8,.85,1.7,.55);box(1.5,1.1,-1.5,.55,.65,.35,dark,true);box(1.5,1.17,-1.3,.45,.32,.04,M(0x426b65));}
 else if(i===1){table(0,-1.7,2.5,.75);cabinet(1.7,1.5,.8,1.5,.6);for(let j=0;j<3;j++)box(1.7,.35+j*.42,1.83,.7,.06,.04,dark);box(-.6,1.15,-1.7,.5,.5,.4,chrome);}
 else if(side<0){for(const dx of [-1.65,1.65]){for(const y of [.15,.75,1.35,1.95])box(dx,y,-1.3,.85,.08,1.5,chrome);for(const a of [-1,1])for(const b of [-1,1])box(dx+a*.38,1,-1.3+b*.7,.06,2,.06,dark);box(dx,.4,-1.3,.65,.45,.65,wood,true);}}
 else {box(0,.25,1.65,2.4,.5,.85,dark,true);box(0,.56,1.65,2.1,.18,.72,cushion21);box(0,.9,1.98,2.4,.65,.2,cushion21);for(const dx of [-1.1,1.1])box(dx,.68,1.65,.2,.35,.85,cushion21);table(0,-.1,1.25,.65);cabinet(0,-2,1.65,.55,.55);box(0,1.05,-2,1.45,.85,.12,dark);box(0,1.05,-1.93,1.35,.75,.025,M(0x34434b));}
 }
 }
 const light=new THREE.PointLight(0xe4eddb,8,10);light.position.set(0,-1.6,z);light.userData.circuit36='corridor';scene.add(light);
 }
 for(const o of scene.children)if(!wingStartHF3.has(o))o.position.y-=12;
 for(let i=0;i<3;i++)for(const side of [-1,1]){const x=side*1.7,z=40+i*6;const d=wall(x,-16.65,z,.22,2.7,3);d.userData={door:true,id:`b3-${i}-${side}`,baseY:-16.65,open:false};doors.push(d);for(const q of [-1,1]){const b=mesh(new THREE.BoxGeometry(.16,.24,.24),M(0x22ff44),scene,[x+q*.22,-16.8,z+1.65]);b.userData={doorButton:d};}wall(x,-13.55,z,.22,.9,3);}
 for(const y of [-6,-12,-18]){for(const x of [-8,8])wall(x,y+5.65,30,.3,.8,14);for(const z of [23,37])wall(0,y+5.65,z,16,.8,.3);}
 // B3 access corridor and B2 enclosed utility rooms.
 mesh(new THREE.BoxGeometry(16,.3,14),concrete,scene,[0,-18.15,30]);
 mesh(new THREE.BoxGeometry(16,.3,14),steel,scene,[0,-12.45,30]);
 for(const x of [-8,8])wall(x,-15.25,30,.3,5.5,14);
 wall(0,-15.25,23,16,5.5,.3);
 for(const x of [-4.8,4.8])wall(x,-15.25,37,6.4,5.5,.3);
 const b3light=new THREE.PointLight(0xe4eddb,8,12);b3light.position.set(0,-14,32);b3light.userData.circuit36='corridor';scene.add(b3light);
 for(const [side,z,id,label] of [[-1,26.5,'farm','FARMING'],[-1,33.5,'kitchen','KITCHEN'],[1,33.5,'crafting','CRAFTING BENCH']]){
 const x=side*2.1;for(const dz of [-2.4,2.4])wall(x,-9.25,z+dz,.22,5.5,1.8);
 wall(x,-7.65,z,.22,2.3,3);const d=wall(x,-10.65,z,.22,2.7,3);d.userData={door:true,id,baseY:-10.65,open:false};doors.push(d);
 for(const q of [-1,1]){const b=mesh(new THREE.BoxGeometry(.16,.24,.24),M(0x22ff44),scene,[x+q*.22,-10.8,z+1.65]);b.userData={doorButton:d};}
 sign(label,x-side*.18,-8.9,z,-side*Math.PI/2);
 }
 const objects=[];function addPickup(kind,x,y,z){const g=createItem(kind);g.position.set(x,y,z);g.userData.persistentId=`${kind}-${x}-${z}`;scene.add(g);objects.push(g);}
 [['food',-5,.4,20],['water',6,.4,12],['medkit',-8,.4,4],['fuel',9,.4,31],['food',12,.4,-9],['water',-14,.4,-18]].forEach(a=>addPickup(...a));
 
 addPickup('medical materials',-5.8,-5.6,25);addPickup('raw food',-2,-5.6,34);addPickup('canned food',-5.8,-5.6,33);addPickup('medkit',-6,-5.6,27);
 addPickup('fishing pole',riverX(0)+4,.4,0);
 for(let z=-220;z<=220;z+=25)addPickup('water',riverX(z)+3.8,.4,z);
 const reeds15=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.035,1,4),M(0x69733c),360);const reedDummy15=new THREE.Object3D();let reedCount15=0;for(const l of lakes){if(biomeAt(worldSeed,l.x,l.z)!=='swamp'&&l.kind!=='swamp')continue;for(let i=0;i<120&&reedCount15<360;i++){const a=i*2.39996,r=l.r*(.96+.10*((i%7)/6)),x=l.x+Math.cos(a)*r,z=l.z+Math.sin(a)*r,h=.55+(i%9)*.08;reedDummy15.position.set(x,Math.max(0,bed(x,z))+h/2,z);reedDummy15.scale.set(1,h,1);reedDummy15.rotation.set(.12*Math.sin(i),a,.12*Math.cos(i));reedDummy15.updateMatrix();reeds15.setMatrixAt(reedCount15++,reedDummy15.matrix);}}reeds15.count=reedCount15;scene.add(reeds15);
 const campsites=[{x:115,z:65},{x:-110,z:-65},{x:65,z:-125}],miniBunkers=[{x:-115,z:145},{x:125,z:145}];const lakeMat=rm.clone();lakeMat.map=surface18("water");materialDetails22.set(lakeMat,reliefMap22("water"));for(const l of lakes){const m=mesh(new THREE.CircleGeometry(l.r,96),l.frozen?M(0xb7d8e5,.32):lakeMat,scene,[l.x,.055,l.z]);m.rotation.x=-Math.PI/2;m.castShadow=false;m.receiveShadow=true;const uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*l.r,uv.getY(i)*l.r);uv.needsUpdate=true;}
 const vehicles25=[]; const cities=generated.cities;
 const decay=M(0x554b3c),board=M(0x776047),weed=M(0x526044),clean=M(0xaaa99a);
 // Patch 18.1: two expanded, deterministic street grids.
 for(const {x,z,kind} of cities){
  const abandoned=kind==="abandoned";
  for(const rz of [-28,0,28])mesh(new THREE.BoxGeometry(100,.08,7),steel,scene,[x,.04,z+rz]);
  for(const rx of [-48,48])mesh(new THREE.BoxGeometry(7,.08,63),steel,scene,[x+rx,.04,z]);
  for(const dx of [-36,-18,0,18,36])for(const dz of [-19,-9,9,19]){
   await yield16();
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
    const id=vehicles25.length; const g=new THREE.Group();g.position.set(a,0,b);scene.add(g);for(const part of scene.children.slice(before25).filter(o=>o!==g))g.attach(part);colliders.splice(colliders.indexOf(body),1);vehicles25.push({id,g,x:a,z:b,yaw:0,fuel:40,driver:null,passenger:null,kind:type===0?'truck':'car',working:id%10===0,condition39:id%10===0?100:0});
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
 const rockShell=textured18(M(0x626660),"stone");for(const side of [-1,1])mesh(new THREE.BoxGeometry(5,12,15),rockShell,scene,[92+side*9,6,-170]);mesh(new THREE.BoxGeometry(23,8,15),rockShell,scene,[92,7.8,-170]);
 sign('RESTRICTED SHELTER',92,3,-162.8);sign('FIELD ARCHIVE | ACCESS RECORDS',92,2,-176.8);
 for(const [x,z,n,d] of [[generated.cities[0].x-18,generated.cities[0].z-13,1,5],[generated.cities[0].x,generated.cities[0].z-13,2,8],[generated.cities[1].x-18,generated.cities[1].z-13,3,9],[generated.cities[1].x,generated.cities[1].z-13,4,3]])sign('ARCHIVE '+n+' | DIGIT '+d,x,1.8,z+3.7);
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

 // Checkpoint 26: accessible industrial ruins, with existing collision and pickup systems.
 for(const p of infrastructure){const {x,z,kind}=p;const y=surface22(x,z);const box=(dx,dy,dz,w,h,d,mat=steel,solid=false)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),mat,scene,[x+dx,y+dy,z+dz]);if(solid)colliders.push(o);return o;};
 if(kind==='Bridge ruins'&&lakes.length){const l=lakes[0];for(let dz=-l.r-4;dz<l.r+4;dz+=4){if(Math.abs(dz)<4)continue;box(0,1-y,dz,6,.4,3.95,concrete);for(const a of [-1,1])box(a*2.8,1.6-y,dz,.2,.8,3.95,steel,true);box(0,-3-y,dz,1,8,1,concrete,true);}sign('BRIDGE RUINS',x,3,z+l.r);continue;}
 if(kind==='Road ruins'&&generated.cities.length){const c=generated.cities[0];const dx=x-c.x,dz=z-c.z,len=Math.hypot(dx,dz);for(let t=36;t<len;t+=4){if(t>len*.7&&Math.floor(t/4)%3===0)continue;const px=c.x+dx*t/len,pz=c.z+dz*t/len;if(wet(px,pz))continue;const o=mesh(new THREE.BoxGeometry(5,.1,4.1),concrete,scene,[px,surface22(px,pz)+.06,pz]);o.rotation.y=Math.atan2(dx,dz);}continue;}
 if(kind==='Road ruins'||kind==='Bridge ruins'){for(let i=-2;i<=2;i++){if(i===0&&kind==='Bridge ruins')continue;box(0,.06,i*4,6,.12,3.7,concrete);box(-3,.5,i*4,.25,.8,3.7,steel,true);}sign(kind.toUpperCase(),x+3,y+1.5,z);continue;}
 if(kind==='Railway'){
 const floor=-5-y;box(0,floor-.12,-18,10,.24,48,concrete);for(const a of [-1,1]){box(a*5,floor+2,-18,.35,4,48,concrete,true);box(a*.85,floor+.12,-18,.12,.18,47,steel);box(a*3.4,floor+.25,-18,2,.5,46,concrete);}
 for(let dz=-41;dz<=5;dz++)box(0,floor+.04,dz,2.3,.12,.24,steel);
 box(0,floor+4,-20,10,.3,40,concrete);box(0,floor+2,-42,10,4,.3,concrete,true);
 for(const dz of [-10,-3,3]){const l=new THREE.PointLight(0x9eacb4,1.4,8);l.position.set(x+3,-2,z+dz);scene.add(l);}
 for(const dz of [-34,-24]){const car=box(0,floor+1.4,dz,2.7,2.6,8,steel);if(dz===-34)car.rotation.z=.22;for(const a of [-1,1])for(const k of [-2,0,2])box(a*1.36,floor+1.9,dz+k,.06,.7,1.3,M(0x34474f));}box(0,3,12,8,.25,6,steel);for(const a of [-1,1])box(a*3.8,1.5,12,.25,3,6,concrete,true);sign('ABANDONED RAILWAY',x,y+1.5,z+14);addPickup('food',x+3,-4.3,z-8);addPickup('medkit',x-3,-4.3,z-5);continue;}
 if(kind==='Hospital'){
 const w=18,d=18,h=4;box(0,.03,0,w,.15,d,concrete);box(0,h/2,-9,w,h,.3,concrete,true);for(const a of [-1,1]){box(a*9,h/2,0,.3,h,d,concrete,true);box(a*5.5,h/2,9,7,h,.3,concrete,true);box(a*4.8,h,0,8,.2,d,steel);for(const dz of [-5,0,5]){box(a*6,.5,dz,2,.7,3,steel,true);box(a*6,.92,dz,1.8,.18,2.8,concrete);box(a*7.8,1,dz,.7,2,.8,steel,true);addPickup('medkit',x+a*3,y+.45,z+dz);}}
 box(0,.8,-6,4,1.5,1,steel,true);sign('ABANDONED HOSPITAL',x,y+3, z+9.2);continue;}
 const w=kind==='Factory'?22:16,d=kind==='Factory'?18:14,h=kind==='Factory'?6:4;
 box(0,.02,0,w,.12,d,concrete);for(const side of [-1,1]){box(side*w/2,h/2,0,.3,h,d,concrete,true);box(side*(w/4+1),h/2,d/2,w/2-2,h,.3,concrete,true);}box(0,h/2,-d/2,w,h,.3,concrete,true);box(0,h,0,w+.4,.25,d+.4,steel);box(0,h-.65,d/2,4,1.3,.3,concrete,true);
 for(const side of [-1,1])for(const dz of [-3,2]){box(side*(w/2-2),.65,dz,1.5,1.3,1.5,steel,true);addPickup(dz<0?'fuel':'food',x+side*3,y+.45,z+dz);}
 addPickup('water',x,y+.45,z-3);addPickup('medkit',x+2,y+.45,z-4);if(kind==='Factory'){box(-7,8,-5,1.4,5,1.4,steel,true);const trim=M(0x454c50),brick=M(0x77645a),glass=M(0x40545a);for(const side of [-1,1]){for(const dz of [-7,-2,3,7]){box(side*10.7,3,dz,.45,6,.35,trim);box(side*11.18,4.1,dz,.06,1.1,2.4,glass);}box(side*6,6.15,0,10,.22,18,trim);}for(const dx of [-8,-4,4,8]){box(dx,3,9.18,.3,6,.3,brick);box(dx,4.5,9.2,2,1,.08,glass);}box(0,5.3,9.2,5,.45,.4,trim);for(const dx of [-5,5]){box(dx,.75,-5,2.2,1.5,2.4,trim,true);box(dx,1.65,-5,1.7,.3,1.7,steel);}}if(kind==='Power station')for(const dx of [-3,3])box(dx,1,-5,2,2,1.5,steel,true);sign(kind.toUpperCase(),x,y+2.8,z+d/2+.2);
 }
 for(const [i,p] of airfields.entries()){const {x,z}=p;mesh(new THREE.BoxGeometry(60,.12,12),M(0x444749),scene,[x,.06,z]);for(let j=-25;j<=25;j+=5)mesh(new THREE.BoxGeometry(2,.02,.18),M(0xc6c3a9),scene,[x+j,.13,z]);mesh(new THREE.BoxGeometry(12,.15,9),M(0x77736b),scene,[x,.08,z+11]);const g=new THREE.Group();g.position.set(x,0,z+11);scene.add(g);const paint=M(0x827c63);mesh(new THREE.BoxGeometry(5,.8,.9),paint,g,[0,.8,0]);mesh(new THREE.BoxGeometry(1.4,.15,7),paint,g,[.1,.8,0]);mesh(new THREE.BoxGeometry(1,.9,.15),paint,g,[-2,1.2,0]);mesh(new THREE.BoxGeometry(1.2,.45,.8),M(0x39515b),g,[.6,1.3,0]);for(const k of [-1,1])mesh(new THREE.BoxGeometry(.45,.45,.3),M(0x202322),g,[.5,.25,k]);const id=vehicles25.length;vehicles25.push({id,g,x,z:z+11,yaw:0,fuel:40,driver:null,passenger:null,kind:'aircraft',working:false,condition39:0,cargo23:[]});}
 const staticAssets16=scene.children.filter(o=>o.isMesh&&o.visible&&!o.isInstancedMesh&&!objects.includes(o)&&!vehicles25.some(v=>v===o||v.mesh===o)&&!doors.includes(o));
 const snowWhite19=new THREE.Color(0xf0f6ff);let lastSnow19='';
 function updateSnow19(day,minute){const slot=String(Math.floor((day*1440+minute)/5))+":"+getSeason35();if(lastSnow19===slot)return;lastSnow19=slot;const depths=['snow','forest','grassland','swamp'].map(r=>snowDepth19(worldSeed,r,day,minute));for(const chunk of terrainChunks26){const g=chunk.geometry,p=g.attributes.position,c=g.attributes.color;if(!chunk.userData.snowBase19)chunk.userData.snowBase19=c.array.slice();const base=chunk.userData.snowBase19;for(let i=0;i<p.count;i++){const w=biomeWeights(worldSeed,p.getX(i),p.getZ(i));const d=p.getY(i)<-.08?0:w.reduce((a,v,j)=>a+v*depths[j],0)*.85;const k=i*3;c.setXYZ(i,base[k]+(snowWhite19.r-base[k])*d,base[k+1]+(snowWhite19.g-base[k+1])*d,base[k+2]+(snowWhite19.b-base[k+2])*d);}c.needsUpdate=true;}}
 return {airfields,reactVegetation47,infrastructure,updateSnow19,staticAssets16,biomeAt:(x,z)=>biomeAt(worldSeed,x,z),surfaceHeight21:hill,addStorageCollider(x,y,z,w,h,d){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d));o.position.set(x,y,z);colliders.push(o);},worldSeed,terrainChunks26,vehicles25,beds23,waterDepth21:(x,z)=>lakes.some(l=>l.frozen&&Math.hypot(x-l.x,z-l.z)<l.r)?0:wet(x,z)?Math.max(0,-bed(x,z)):0,bushes16,secret,trees,bunker,interior,door,doors,securityPanel:security,objects,height,blocked,cities,campsites,miniBunkers,lakes,riverX,updateWater(dt){rm.map.offset.y=(rm.map.offset.y-dt*.12)%1;lakeMat.map.offset.x=(lakeMat.map.offset.x+dt*.015)%1;}};

}
