import * as THREE from 'three';
import {VRButton} from 'three/addons/webxr/VRButton.js';
import {hf} from './world.js';
import {prepAudio,micInit,voiceInit,voiceSync,voiceFrame,voiceRtc,setVol,setMic,micState,getAC} from './voice.js';
import {initPhone,phoneFrame,phoneToggle,toggleTorch,phoneTap,onCall,journal} from './phone.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const S={gfx:localStorage.gfx||'medium',turn:localStorage.turn||'snap',seated:localStorage.seated==='1'};
const G={low:{t:300,sh:0,pr:.8,rn:400},medium:{t:700,sh:1024,pr:1,rn:900},high:{t:1200,sh:2048,pr:1,rn:1500},ultra:{t:2000,sh:4096,pr:1.25,rn:2500},extreme:{t:3500,sh:4096,pr:1.5,rn:4000}};
const DEV={phone:true,feed:true,wildlife:true,fps:false,rain:true,trees:true,creatures:true,shadows:true};
const errs=[];addEventListener('error',e=>errs.push(e.message));addEventListener('unhandledrejection',e=>errs.push(String(e.reason)));
let ws,me=null,roomCode='',mode='endless',multi=false,snap=null,started=false,hits=0,hunger=100,thirst=100,dev=false,toastT=0;

/* ---------- menu ---------- */
const menuMusic=$('#menu-music');
const savedMenuVol=localStorage.menuVol??'0.55';
const menuVol=$('#menu-vol'),menuMute=$('#menu-mute');
menuVol.value=savedMenuVol;menuMusic.volume=Number(savedMenuVol);
menuMute.checked=localStorage.menuMute==='1';menuMusic.muted=menuMute.checked;
let menuMusicStarted=false;
function startMenuMusic(){if(started||menuMusicStarted)return;menuMusicStarted=true;menuMusic.volume=Number(menuVol.value);menuMusic.play().catch(()=>{menuMusicStarted=false})}
function stopMenuMusic(){if(!menuMusic)return;const a=menuMusic;const begin=a.volume;const t=performance.now();const fade=now=>{const k=Math.min(1,(now-t)/700);a.volume=Math.max(0,begin*(1-k));if(k<1)requestAnimationFrame(fade);else{a.pause();a.currentTime=0}};requestAnimationFrame(fade)}
document.addEventListener('pointerdown',startMenuMusic,{once:false});
menuVol.oninput=()=>{localStorage.menuVol=menuVol.value;menuMusic.volume=Number(menuVol.value)};
menuMute.onchange=()=>{menuMusic.muted=menuMute.checked;localStorage.menuMute=menuMute.checked?'1':'0'};
const show=id=>$$('.panel').forEach(p=>p.hidden=p.id!==id);
$('#gfx').value=S.gfx;$('#turn').value=S.turn;$('#seated').value=S.seated?'1':'0';
$('#gfx').onchange=e=>localStorage.gfx=S.gfx=e.target.value;
$('#turn').onchange=e=>localStorage.turn=S.turn=e.target.value;
$('#seated').onchange=e=>{S.seated=e.target.value==='1';localStorage.seated=S.seated?'1':'0'};
$('#vvol').value=localStorage.vvol||'1';$('#vvol').onchange=e=>{localStorage.vvol=e.target.value;setVol(+e.target.value)};
$$('.back').forEach(b=>b.onclick=()=>show('p-main'));
$('#b-set').onclick=()=>show('p-set');
$('#b-single').onclick=()=>{multi=false;$('#multi-only').hidden=true;$('#mode-title').textContent='Single Player';show('p-mode')};
$('#b-multi').onclick=()=>{multi=true;$('#multi-only').hidden=false;$('#mode-title').textContent='Multiplayer';show('p-mode')};
const go=async f=>{prepAudio();if(multi&&$('#usemic').checked){$('#msg').textContent='Requesting microphone…';await micInit()}connect(f)};
const nm=()=>($('#name').value||'Survivor').trim();
$('#b-endless').onclick=()=>go({t:'create',name:multi?nm():'Solo',mode:'endless'});
$('#b-sandbox').onclick=()=>go({t:'create',name:multi?nm():'Solo',mode:'sandbox'});
$('#b-join').onclick=()=>go({t:'join',name:nm(),code:$('#code').value.trim().toUpperCase()});
$('#b-dev').onclick=()=>{$('#devgate').hidden=false};
$('#devgo').onclick=()=>{if($('#devcode').value==='0911'){dev=true;$('#msg').textContent='Dev Mode unlocked – start a mode to use the Dev panel.'}else $('#msg').textContent='Wrong access code'};

/* ---------- networking ---------- */
function connect(first){
  $('#msg').textContent='Connecting…';
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
  ws.onopen=()=>ws.send(JSON.stringify(first));
  ws.onerror=()=>$('#msg').textContent='Could not reach the game server';
  ws.onclose=()=>{if(started)toast('Disconnected from server – reload to rejoin')};
  ws.onmessage=e=>onMsg(JSON.parse(e.data));
}
const send=o=>ws&&ws.readyState===1&&ws.send(JSON.stringify(o));
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>e.style.display='none',3000)}
function onMsg(m){
  if(m.t==='err')$('#msg').textContent=m.m;
  else if(m.t==='joined'){me=m.id;roomCode=m.code;mode=m.mode;startGame(m.pos)}
  else if(m.t==='snap'){snap=m;if(started)voiceSync(m.players);const mine=m.players.find(p=>p.id===me);if(mine)hits=mine.hits}
  else if(m.t==='hit'){hits=m.hits;const f=$('#flash');f.style.boxShadow='inset 0 0 140px rgba(200,0,0,.75)';setTimeout(()=>f.style.boxShadow='inset 0 0 0 rgba(200,0,0,0)',500);beep(120,.25);if(hits>=4)toast(hits>=5?'You died – respawning…':'You are downed – a teammate can revive you')}
  else if(m.t==='used'){if(m.type==='food')hunger=Math.min(100,hunger+35*(m.f??1));if(m.type==='water')thirst=Math.min(100,thirst+40);beep(500,.08)}
  else if(m.t==='respawn'){rig.position.set(m.pos[0],S.seated?.5:0,m.pos[2])}
  else if(m.t==='toast')toast(m.m);
  else if(m.t==='fx')tracer(m.a,m.b,m.c);
  else if(m.t==='rtc')voiceRtc(m);else if(m.t==='call')onCall(m);
  else if(m.t==='slept'){hunger=Math.max(5,hunger-15);thirst=Math.max(5,thirst-20);journal('Slept for '+m.h+' hours.');beep(300,.3);toast('You slept for '+m.h+' hours')}
  else if(m.t==='crafted')journal('Crafted: '+m.what+'.');
}
function beep(f,d){try{const a=getAC();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch{}}

/* ---------- three.js world ---------- */
let renderer,scene,camera,rig,sun,hemi,flashL,rain,water,doorMesh,bunkerLight,screenTex,screenCtx,hudCanvas,hudTex,wrist;
const campMeshes=new Map(),wlMeshes=new Map(),dropMeshes=new Map(),ctrl=[],avatars=new Map(),itemMeshes=new Map(),crMeshes=new Map(),keys={};
const V=new THREE.Vector3(),clock=new THREE.Clock();
let sendT=0,snapLatch=false,yawD=0,pitchD=0,frames=0,fpsT=0,hudT=0,thunder=0,fogD=.01;
let sandboxWorldPanel=null,sandboxWorldCanvas=null,sandboxWorldCtx=null,sandboxWorldTex=null,sandboxWorldOpen=false,sandboxRay=new THREE.Raycaster(),sandboxActions=[],sandboxPages=[],sandboxPage=0,localBody=null;
const BTN=new THREE.Vector3(2.5,1.3,4.85),CBTN=new THREE.Vector3(-4.78,1.5,2.5),BED=new THREE.Vector3(4,.7,-3.5);
function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const box=(w,h,d,x,y,z,mat,p=scene)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};

function proceduralTexture(base,detail,kind='noise'){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
  if(kind==='bark'){for(let i=0;i<90;i++){const xx=Math.random()*256;x.strokeStyle=i%3?'rgba(18,12,8,.22)':'rgba(190,150,105,.15)';x.lineWidth=1+Math.random()*4;x.beginPath();x.moveTo(xx,0);x.bezierCurveTo(xx-12,80,xx+12,170,xx+(Math.random()-.5)*20,256);x.stroke()}}
  else if(kind==='concrete'){for(let i=0;i<1700;i++){x.fillStyle=`rgba(${detail},${detail},${detail},${Math.random()*.18})`;const xx=Math.random()*256,yy=Math.random()*256;x.fillRect(xx,yy,1+Math.random()*3,1+Math.random()*3)}for(let y=32;y<256;y+=64){x.strokeStyle='rgba(0,0,0,.12)';x.beginPath();x.moveTo(0,y);x.lineTo(256,y);x.stroke()}}
  else {for(let i=0;i<2200;i++){x.fillStyle=i%2?'rgba(255,255,255,.025)':'rgba(0,0,0,.045)';x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*4,1+Math.random()*4)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function makeSegment(parent,material,r=.055){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,8),material);m.userData.a=new THREE.Vector3();m.userData.b=new THREE.Vector3();parent.add(m);return m}
function placeSegment(mesh,a,b){mesh.position.copy(a).add(b).multiplyScalar(.5);const d=new THREE.Vector3().subVectors(b,a);mesh.scale.y=Math.max(.001,d.length());mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}

const ctx={get scene(){return scene},get camera(){return camera},get renderer(){return renderer},ctrl,send,get snap(){return snap},get me(){return me},beep,toast,DEV,hf};
function startGame(pos){
  stopMenuMusic();$('#menu').remove();started=true;
  const P=G[S.gfx];
  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,P.pr));
  renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(P.pr);
  if(P.sh)renderer.shadowMap.enabled=true;
  document.body.appendChild(renderer.domElement);
  document.body.appendChild(VRButton.createButton(renderer));
  scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x87a6b8,.01);
  camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,400);
  rig=new THREE.Group();rig.add(camera);camera.position.y=1.65;scene.add(rig);
  rig.position.set(pos[0],S.seated?.5:0,pos[2]);
  hemi=new THREE.HemisphereLight(0xbcd0e0,0x2a3a22,.5);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xfff0d8,1.2);scene.add(sun,sun.target);
  if(P.sh){sun.castShadow=true;sun.shadow.mapSize.set(P.sh,P.sh);const c=sun.shadow.camera;c.left=c.bottom=-45;c.right=c.top=45;c.far=200}
  flashL=new THREE.AmbientLight(0xaabbff,0);scene.add(flashL);
  const rnd=seeded(9),gm=new THREE.MeshStandardMaterial({color:0x536342,roughness:1,map:proceduralTexture('#536342',0,'noise')});
  const gg=new THREE.PlaneGeometry(800,800,200,200);gg.rotateX(-Math.PI/2);const gp=gg.attributes.position;for(let i=0;i<gp.count;i++)gp.setY(i,hf(gp.getX(i),gp.getZ(i)));gg.computeVertexNormals();
  const ground=new THREE.Mesh(gg,gm);ground.receiveShadow=true;scene.add(ground);
  // trees + rocks (instanced)
  const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.35,4,6),new THREE.MeshStandardMaterial({color:0x806044,roughness:1,map:proceduralTexture('#806044',0,'bark')}),P.t);
  const leafMat=new THREE.MeshStandardMaterial({color:0x45633a,roughness:1,map:proceduralTexture('#45633a',0,'noise')});
  const crown=new THREE.InstancedMesh(new THREE.ConeGeometry(2,5.4,7),leafMat,P.t),crown2=new THREE.InstancedMesh(new THREE.ConeGeometry(1.55,4.2,7),leafMat,P.t),crown3=new THREE.InstancedMesh(new THREE.ConeGeometry(1.05,3.1,7),leafMat,P.t);
  const d=new THREE.Object3D();
  for(let i=0;i<P.t;i++){
    let x,z;do{const a=rnd()*6.283,r=11+Math.pow(rnd(),.7)*190;x=Math.cos(a)*r;z=Math.sin(a)*r}while(Math.hypot(x-30,z+20)<14);
    const s=.8+rnd()*.9;d.position.set(x,hf(x,z)+2*s,z);d.scale.set(s,s,s);d.rotation.y=rnd()*6;d.updateMatrix();trunk.setMatrixAt(i,d.matrix);
    d.position.y=hf(x,z)+5.2*s;d.scale.set(s,s,s);d.updateMatrix();crown.setMatrixAt(i,d.matrix);
    d.position.y=hf(x,z)+4.1*s;d.scale.set(s*.88,s*.82,s*.88);d.updateMatrix();crown2.setMatrixAt(i,d.matrix);
    d.position.y=hf(x,z)+2.9*s;d.scale.set(s*.72,s*.72,s*.72);d.updateMatrix();crown3.setMatrixAt(i,d.matrix);
  }
  trunk.castShadow=crown.castShadow=crown2.castShadow=crown3.castShadow=!!P.sh;window.treeMeshes=[trunk,crown,crown2,crown3];scene.add(trunk,crown,crown2,crown3);
  const rocks=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1),new THREE.MeshStandardMaterial({color:0x777b76,roughness:1,map:proceduralTexture('#777b76',0,'noise')}),120);
  for(let i=0;i<120;i++){const a=rnd()*6.283,r=10+rnd()*150,s=.3+rnd()*1.2;d.position.set(Math.cos(a)*r,hf(Math.cos(a)*r,Math.sin(a)*r)+s*.4,Math.sin(a)*r);d.scale.set(s,s*.7,s);d.updateMatrix();rocks.setMatrixAt(i,d.matrix)}
  scene.add(rocks);
  water=new THREE.Mesh(new THREE.PlaneGeometry(24,24,24,24),new THREE.MeshStandardMaterial({color:0x1f4f6a,roughness:.1,metalness:.3,transparent:true,opacity:.85}));
  water.rotation.x=-Math.PI/2;water.position.set(30,.05,-20);scene.add(water);
  // bunker (Site 09 entrance room)
  const cm=new THREE.MeshStandardMaterial({color:0x92999a,roughness:.95,map:proceduralTexture('#92999a','100','concrete')});
  box(10,.2,10,0,-.08,0,new THREE.MeshStandardMaterial({color:0x666b6a,roughness:1,map:proceduralTexture('#666b6a','70','concrete')}));
  box(10,.2,10,0,3.1,0,cm);box(10,3,.3,0,1.5,-5,cm);box(.3,3,10,-5,1.5,0,cm);box(.3,3,10,5,1.5,0,cm);
  box(4,3,.3,-3,1.5,5,cm);box(4,3,.3,3,1.5,5,cm);box(2,.5,.3,0,2.75,5,cm);
  doorMesh=box(2,2.5,.2,0,1.25,4.85,new THREE.MeshStandardMaterial({color:0x4b5258,metalness:.6,roughness:.5}));
  box(.15,.15,.08,BTN.x,BTN.y,BTN.z,new THREE.MeshStandardMaterial({color:0xc8402e,emissive:0x661a10}));
  box(1.2,1,1.2,-4,.5,-4,new THREE.MeshStandardMaterial({color:0x3d5a3a}));
  box(2.5,.8,.8,0,.4,-1,new THREE.MeshStandardMaterial({color:0x5a4630}));
  box(2,.4,1,4,.2,-3.5,new THREE.MeshStandardMaterial({color:0x3b4a6b}));box(.5,.12,.8,4.7,.46,-3.5,new THREE.MeshStandardMaterial({color:0xdddddd}));
  box(.8,.9,1.6,-4.3,.45,2.5,new THREE.MeshStandardMaterial({color:0x6b4e2e}));
  box(.08,.15,.15,-4.78,1.5,2.5,new THREE.MeshStandardMaterial({color:0x3fa65a,emissive:0x1a5a2a}));
  const rc=document.createElement('canvas');rc.width=256;rc.height=140;const rg2=rc.getContext('2d');rg2.fillStyle='#10190f';rg2.fillRect(0,0,256,140);rg2.fillStyle='#cfe';rg2.font='12px monospace';
  ['WORKBENCH: lay items on it, press green','medkit: 2 cloth + 1 water','ammo: 2 scrap','tent kit: 3 cloth + 2 wood','fire kit: 3 wood','weapon + 1 scrap: recharge','Bed (right wall): sleep 6 hours'].forEach((l,i)=>rg2.fillText(l,6,20+i*18));
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.76),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(rc)}));sign.position.set(-4.82,2,2.5);sign.rotation.y=Math.PI/2;scene.add(sign);
  bunkerLight=new THREE.PointLight(0xffd9a0,1.2,14);bunkerLight.position.set(0,2.8,0);scene.add(bunkerLight);
  const sc=document.createElement('canvas');sc.width=512;sc.height=256;screenCtx=sc.getContext('2d');screenTex=new THREE.CanvasTexture(sc);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),new THREE.MeshBasicMaterial({map:screenTex}));scr.position.set(0,1.7,-4.82);scene.add(scr);
  // rain
  const rg=new THREE.BufferGeometry(),rp=new Float32Array(P.rn*3);
  for(let i=0;i<P.rn;i++){rp[i*3]=(Math.random()-.5)*30;rp[i*3+1]=Math.random()*15;rp[i*3+2]=(Math.random()-.5)*30}
  rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
  rain=new THREE.Points(rg,new THREE.PointsMaterial({color:0xaabbcc,size:.05}));rain.visible=false;rain.frustumCulled=false;scene.add(rain);
  // controllers
  for(let i=0;i<2;i++){
    const c=renderer.xr.getController(i);c.userData.idx=i;rig.add(c);ctrl.push(c);
    const hand=new THREE.Group();const palm=new THREE.Mesh(new THREE.BoxGeometry(.085,.045,.12),new THREE.MeshStandardMaterial({color:0xb98c70,roughness:.8}));palm.position.z=-.035;hand.add(palm);for(let f=0;f<4;f++){const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.012,.055,3,6),palm.material);finger.position.set((f-1.5)*.018,.004,-.105);hand.add(finger)}c.add(hand);c.userData.handModel=hand;
    c.addEventListener('connected',e=>{c.userData.gp=e.data.gamepad;c.userData.idx=e.data.handedness==='left'?0:1;if(e.data.handedness==='right'&&wrist)c.add(wrist)});
    c.addEventListener('squeezestart',()=>grab(c.userData.idx,c));
    c.addEventListener('squeezeend',()=>drop(c.userData.idx));
    c.addEventListener('selectstart',()=>{if(sandboxWorldOpen&&renderer.xr.isPresenting)selectSandboxFromController(c);else trigger(c.userData.idx,c)});
  }
  // First-person body rig: visible torso, arms and legs, driven by tracked controllers.
  localBody=createAvatarRig(0x65745f,true);rig.add(localBody.group);
  buildWorldSandboxMenu();
  // HUD
  hudCanvas=document.createElement('canvas');hudCanvas.width=256;hudCanvas.height=144;hudTex=new THREE.CanvasTexture(hudCanvas);
  wrist=new THREE.Mesh(new THREE.PlaneGeometry(.14,.079),new THREE.MeshBasicMaterial({map:hudTex}));wrist.position.set(0,.03,.1);wrist.rotation.x=-Math.PI/2;
  $('#hud').appendChild(hudCanvas);$('#hud').hidden=false;$('#help').hidden=false;
  initPhone(ctx);voiceInit(ctx);setVol(+(localStorage.vvol||1));
  if(mode==='sandbox')buildSandbox();
  if(dev)buildDev();
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
  addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyE')desk('grab');if(e.code==='KeyQ')drop(0);if(e.code==='KeyF')desk('use');if(e.code==='KeyT')grab(1);if(e.code==='KeyG')drop(1);if(e.code==='KeyH'){const h=held(1);if(h)useHeld(1,h)};if(e.code==='KeyP')phoneToggle();if(e.code==='KeyL')toggleTorch();if(e.code==='KeyM')toggleMic();if(e.code==='Tab'&&mode==='sandbox'){e.preventDefault();if(renderer.xr.isPresenting)toggleSandboxWorld();else $('#side').hidden=!$('#side').hidden}});
  addEventListener('keyup',e=>keys[e.code]=0);
  renderer.domElement.addEventListener('click',()=>{if(!renderer.xr.isPresenting)renderer.domElement.requestPointerLock()});
  addEventListener('mousedown',()=>{if(document.pointerLockElement&&!renderer.xr.isPresenting)phoneTap(0)});
  addEventListener('mousemove',e=>{if(document.pointerLockElement){rig.rotation.y-=e.movementX*.0022;pitchD=Math.max(-1.4,Math.min(1.4,pitchD-e.movementY*.0022));camera.rotation.x=pitchD}});
  renderer.setAnimationLoop(loop);
}

/* ---------- interaction ---------- */
const handPos=(i,out)=>{
  if(renderer.xr.isPresenting){const c=ctrl.find(c=>c.userData.idx===i)||ctrl[i];return c.getWorldPosition(out)}
  camera.getWorldPosition(out);const f=new THREE.Vector3(0,0,-.7).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));
  return out.add(f).add(new THREE.Vector3(0,-.25,0));
};
const held=i=>snap&&snap.items.find(it=>it[5]===me&&it[6]===i);
const armOff=i=>hits>=3&&i===1;
const down=()=>hits>=4;
function grab(i){
  if(!snap||down()||armOff(i)||held(i))return;
  const hp=handPos(i,new THREE.Vector3()),reach=renderer.xr.isPresenting?.5:2.6;let best=null,bd=reach;
  for(const it of snap.items){if(it[5])continue;const dd=hp.distanceTo(V.set(it[2],it[3],it[4]));if(dd<bd){bd=dd;best=it}}
  if(best){send({t:'grab',id:best[0],hand:i});beep(300,.06)}
}
function drop(i){const h=held(i);if(h)send({t:'drop',id:h[0]})}
function nearestDowned(pos,r){if(!snap)return null;for(const p of snap.players)if(p.id!==me&&p.hits>=4&&p.hits<5&&Math.hypot(p.p[0]-pos.x,p.p[2]-pos.z)<r)return p;return null}
const TARGETS=[[BTN,{t:'door'}],[CBTN,{t:'craft'}],[BED,{t:'sleep'}]];
function interact(i){
  const hp=handPos(i,new THREE.Vector3()),r=renderer.xr.isPresenting?.9:2.8;
  const dp=nearestDowned(hp,r+.5);if(dp)return send({t:'revive',id:dp.id}),true;
  const ref=renderer.xr.isPresenting?hp:camera.getWorldPosition(new THREE.Vector3());
  let best=null,bd=r;for(const[p,m]of TARGETS){const d=ref.distanceTo(p);if(d<bd){bd=d;best=m}}
  if(snap)for(const c of snap.cp)if(c[1]==='tent'){const d=ref.distanceTo(V.set(c[2],hf(c[2],c[3])+.5,c[3]));if(d<r+1&&d<bd){bd=d;best={t:'sleep'}}}
  if(best){send(best);return true}return false;
}
const WEAP=['stun','net','flare','sidearm'];
function useHeld(i,h){
  if(WEAP.includes(h[1])){const c=ctrl.find(c=>c.userData.idx===i),q=new THREE.Quaternion();
    if(renderer.xr.isPresenting&&c)c.getWorldQuaternion(q);else camera.getWorldQuaternion(q);
    const d=new THREE.Vector3(0,0,-1).applyQuaternion(q);send({t:'fire',id:h[0],d:[d.x,d.y,d.z]});beep(h[1]==='sidearm'?200:700,.07)}
  else send({t:'use',id:h[0]});
}
function trigger(i){if(down())return;if(i===1&&phoneTap(1))return;const h=held(i);if(h)useHeld(i,h);else interact(i)}
function desk(a){
  if(down())return;
  if(a==='use'){const h=held(0);if(h)useHeld(0,h);return}
  if(held(0))return;
  if(!interact(0))grab(0);
}

/* ---------- per-frame ---------- */
function loop(){
  const dt=Math.min(clock.getDelta(),.1);
  input(dt);groundFollow();vrButtons();updateLocalBody(dt);netSend(dt);syncWorld(dt);env(dt);survival(dt);hudUpdate(dt);phoneFrame(dt);voiceFrame(dt);
  renderer.render(scene,camera);
  frames++;fpsT+=dt;if(fpsT>=1){if(DEV.fps){const e=$('#fps');e.hidden=false;e.textContent=Math.round(frames/fpsT)+' fps · calls '+renderer.info.render.calls+' · tris '+renderer.info.render.triangles}else $('#fps').hidden=true;frames=0;fpsT=0}
}
function input(dt){
  if(down())return;
  let sp=2.6*(hits>=2?.6:1)*((hunger<=0||thirst<=0)?.7:1)*(warmth<25?.75:1),mx=0,mz=0;
  if(renderer.xr.isPresenting){
    for(const c of ctrl){const gp=c.userData.gp;if(!gp)continue;const a=gp.axes;
      if(c.userData.idx===0){mx=a[2]||0;mz=a[3]||0}
      else{const x=a[2]||0;
        if(S.turn==='smooth')rig.rotation.y-=x*dt*2;
        else if(Math.abs(x)>.7&&!snapLatch){rig.rotation.y-=Math.sign(x)*Math.PI/6;snapLatch=true}else if(Math.abs(x)<.3)snapLatch=false}}
  }else{if(keys.KeyW)mz-=1;if(keys.KeyS)mz+=1;if(keys.KeyA)mx-=1;if(keys.KeyD)mx+=1}
  if(Math.abs(mx)+Math.abs(mz)<.1)return;
  const yaw=new THREE.Euler().setFromQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y;
  V.set(mx,0,mz).multiplyScalar(sp*dt).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
  const nx=rig.position.x+V.x,nz=rig.position.z+V.z;
  if(!(snap&&!snap.door&&Math.abs(nz-5)<.4&&Math.abs(nx)<1.1)&&!(Math.abs(nz-5)<.4&&Math.abs(nx)>=1.1&&Math.abs(nx)<5)){rig.position.x=nx;rig.position.z=nz}
}
function groundFollow(){const h=camera.getWorldPosition(V);rig.position.y=hf(h.x,h.z)+(S.seated?.5:0)}
const latch={};
function btnEdge(c,k,f){const b=c&&c.userData.gp&&c.userData.gp.buttons[k],on=!!(b&&b.pressed),key=c?c.userData.idx+'_'+k:'';if(c&&on&&!latch[key])f();if(c)latch[key]=on}
function toggleMic(){setMic(micState()==='MUTED')}
function vrButtons(){if(!renderer.xr.isPresenting)return;const L=ctrl.find(c=>c.userData.idx===0),R=ctrl.find(c=>c.userData.idx===1);btnEdge(L,4,phoneToggle);btnEdge(L,5,()=>{if(mode==='sandbox')toggleSandboxWorld()});btnEdge(R,4,toggleMic);btnEdge(R,5,toggleTorch)}
function netSend(dt){
  sendT+=dt;if(sendT<.066||!started)return;sendT=0;
  const h=camera.getWorldPosition(new THREE.Vector3()),a=handPos(0,new THREE.Vector3()),b=handPos(1,new THREE.Vector3());
  const yaw=new THREE.Euler().setFromQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y;
  send({t:'state',p:[h.x,rig.position.y,h.z],r:yaw,h:[a.x,a.y,a.z,b.x,b.y,b.z]});
}
function createAvatarRig(color=0x65745f,local=false){
  const group=new THREE.Group(),cloth=new THREE.MeshStandardMaterial({color,roughness:.92}),pants=new THREE.MeshStandardMaterial({color:0x303a3c,roughness:1}),skin=new THREE.MeshStandardMaterial({color:0xb98c70,roughness:.85}),boots=new THREE.MeshStandardMaterial({color:0x242a27,roughness:1});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.48,5,10),cloth);torso.position.y=1.08;group.add(torso);
  const pelvis=new THREE.Mesh(new THREE.BoxGeometry(.34,.2,.22),pants);pelvis.position.y=.72;group.add(pelvis);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,.12,8),skin);neck.position.y=1.43;group.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.135,14,12),skin);head.position.y=1.59;group.add(head);
  const pack=new THREE.Mesh(new THREE.BoxGeometry(.34,.48,.16),new THREE.MeshStandardMaterial({color:0x354538,roughness:1}));pack.position.set(0,1.12,.19);group.add(pack);
  const parts={group,head,torso,arms:[],hands:[],legs:[],feet:[],local,last:new THREE.Vector3(),walk:0};
  for(let side of [-1,1]){const upper=makeSegment(group,cloth,.075),lower=makeSegment(group,cloth,.055),hand=new THREE.Mesh(new THREE.SphereGeometry(.065,10,8),skin);group.add(hand);parts.arms.push({side,upper,lower});parts.hands.push(hand);
    const thigh=makeSegment(group,pants,.085),shin=makeSegment(group,pants,.06),foot=new THREE.Mesh(new THREE.BoxGeometry(.14,.11,.25),boots);group.add(foot);parts.legs.push({side,thigh,shin});parts.feet.push(foot)}
  if(local){head.visible=false;neck.visible=false;pack.position.z=.16}
  return parts;
}
function avatar(p){const a=createAvatarRig(new THREE.Color().setHSL((p.id*.27)%1,.28,.42).getHex(),false);const cv=document.createElement('canvas');cv.width=256;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#fff';x.font='34px sans-serif';x.textAlign='center';x.fillText(p.n,128,44);const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));tag.scale.set(.8,.2,1);scene.add(a.group,tag);a.tag=tag;return a}
function updateRigPose(a,base,headPos,leftHand,rightHand,dt,local=false){
  const g=a.group;
  if(!local){a.head.position.copy(headPos);a.tag.position.set(g.position.x,g.position.y+2.02,g.position.z);}
  const defaultY=base[1]+1.25;
  [leftHand,rightHand].forEach((hp,i)=>{const side=i===0?-1:1,shoulder=new THREE.Vector3(base[0]+side*.23,defaultY,base[2]),elbow=shoulder.clone().lerp(hp,.52);elbow.y=Math.max(base[1]+.82,elbow.y);placeSegment(a.arms[i].upper,shoulder,elbow);placeSegment(a.arms[i].lower,elbow,hp);a.hands[i].position.copy(hp)});
  for(let i=0;i<2;i++){const side=i===0?-1:1,phase=a.walk+(i*Math.PI),swing=a.moving?Math.sin(phase)*.24:Math.sin(phase)*.012;const hip=new THREE.Vector3(base[0]+side*.12,base[1]+.67,base[2]),knee=new THREE.Vector3(base[0]+side*.13,base[1]+.36,base[2]+swing),ankle=new THREE.Vector3(base[0]+side*.13,base[1]+.12,base[2]-swing*.55);placeSegment(a.legs[i].thigh,hip,knee);placeSegment(a.legs[i].shin,knee,ankle);a.feet[i].position.set(ankle.x-base[0],ankle.y-base[1]-.035,ankle.z-base[2]-.04);a.feet[i].rotation.y=0}
}
function updateLocalBody(dt){if(!localBody||!renderer.xr.isPresenting)return;localBody.moving=localBody.last.distanceTo(rig.position)>.015;localBody.walk+=dt*(localBody.moving?9:1);localBody.last.copy(rig.position);const lh=rig.worldToLocal(handPos(0,new THREE.Vector3())),rh=rig.worldToLocal(handPos(1,new THREE.Vector3())),head=rig.worldToLocal(camera.getWorldPosition(new THREE.Vector3()));updateRigPose(localBody,[0,0,0],head,lh,rh,dt,true);}
function creature(k){
  const cfg={wanderer:[0x8a8a85,1.9,.35],screecher:[0xd0d0c0,1.4,.22],brute:[0x2a2220,2.4,.7],watcher:[0x111111,2.8,.25]}[k];
  const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(cfg[2],cfg[2]*1.2,cfg[1],10),new THREE.MeshStandardMaterial({color:cfg[0],roughness:.9}));m.position.y=cfg[1]/2;
  const e=new THREE.Mesh(new THREE.SphereGeometry(.06),new THREE.MeshBasicMaterial({color:0xff3322}));e.position.set(0,cfg[1]*.9,cfg[2]);
  g.add(m,e);scene.add(g);return g;
}
function tracer(a,b,c){const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]),l=new THREE.Line(g,new THREE.LineBasicMaterial({color:c}));scene.add(l);setTimeout(()=>{scene.remove(l);g.dispose()},180)}
function wild(k){
  const g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:1});
  if(k==='deer'){const b=new THREE.Mesh(new THREE.BoxGeometry(.4,.5,1),M(0x8a5a35));b.position.y=.8;const h=new THREE.Mesh(new THREE.BoxGeometry(.2,.25,.3),M(0x7a4d2c));h.position.set(0,1.15,.6);
    for(const[x,z]of[[-.15,-.4],[.15,-.4],[-.15,.4],[.15,.4]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.6),M(0x5a3a22));l.position.set(x,.3,z);g.add(l)}g.add(b,h)}
  else if(k==='rabbit'){const b=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),M(0x9a9388));b.scale.set(1,.9,1.4);b.position.y=.18;g.add(b)}
  else{const b=new THREE.Mesh(new THREE.BoxGeometry(.25,.08,.12),M(0x222222));g.add(b)}
  scene.add(g);return g;
}
function crate(){
  const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.9),new THREE.MeshStandardMaterial({color:0x6b5a2e,emissive:0x221a05}));b.position.y=.35;
  const c=new THREE.Mesh(new THREE.ConeGeometry(2.2,1.2,12,1,true),new THREE.MeshStandardMaterial({color:0xd04030,side:THREE.DoubleSide}));c.position.y=3;g.add(b,c);g.userData.chute=c;scene.add(g);return g;
}
function syncWorld(dt){
  if(!snap)return;const k=Math.min(1,dt*12);
  const seen=new Set();
  for(const p of snap.players){
    if(p.id===me)continue;seen.add(p.id);
    let a=avatars.get(p.id);if(!a){a=avatar(p);avatars.set(p.id,a)}
    a.group.position.lerp(V.set(p.p[0],p.p[1],p.p[2]),k);a.group.rotation.y=p.r+Math.PI;a.moving=a.last.distanceTo(a.group.position)>.015;a.walk+=dt*(a.moving?9:1);a.last.copy(a.group.position);
    const hp=[new THREE.Vector3(p.h[0],p.h[1],p.h[2]),new THREE.Vector3(p.h[3],p.h[4],p.h[5])];a.group.updateMatrixWorld(true);
    updateRigPose(a,[0,0,0],new THREE.Vector3(0,1.58,0),a.group.worldToLocal(hp[0]),a.group.worldToLocal(hp[1]),dt,false);
    a.group.rotation.z=p.hits>=4?1.4:0;a.group.visible=true;
  }
  for(const[id,a]of avatars)if(!seen.has(id)){scene.remove(a.group,a.tag);avatars.delete(id)}
  const si=new Set();
  const mat={food:[0x8a5a2b,.15,.1,.15],water:[0x3a7ab0,.1,.22,.1],medkit:[0xeeeeee,.24,.12,.16],fuel:[0xc8402e,.18,.26,.12],stun:[0xe0d040,.1,.14,.24],net:[0x66cc66,.12,.12,.3],flare:[0xff8833,.1,.1,.32],sidearm:[0x222222,.06,.14,.2],ammo:[0x999999,.08,.06,.1],scrap:[0x8a8f94,.14,.08,.14],cloth:[0xb8c8d8,.16,.04,.16],wood:[0x7a5a36,.06,.06,.4],tentkit:[0x4a8a4a,.26,.14,.16],firekit:[0xe0702a,.16,.1,.16]};
  for(const it of snap.items){
    si.add(it[0]);let m=itemMeshes.get(it[0]);
    if(!m){const c=mat[it[1]];m=new THREE.Mesh(new THREE.BoxGeometry(c[1],c[2],c[3]),new THREE.MeshStandardMaterial({color:c[0],emissive:c[0],emissiveIntensity:.25}));scene.add(m);itemMeshes.set(it[0],m)}
    if(it[5]===me)handPos(it[6],m.position);else m.position.lerp(V.set(it[2],it[3],it[4]),it[5]?k:1);
  }
  for(const[id,m]of itemMeshes)if(!si.has(id)){scene.remove(m);itemMeshes.delete(id)}
  const sc=new Set();
  for(const c of snap.cr){sc.add(c[0]);let m=crMeshes.get(c[0]);if(!m){m=creature(c[1]);crMeshes.set(c[0],m)}
    m.position.lerp(V.set(c[2],hf(c[2],c[3]),c[3]),k);m.rotation.y=c[4];m.visible=DEV.creatures;m.scale.y=c[5]==='stunned'?.4:1}
  for(const[id,m]of crMeshes)if(!sc.has(id)){scene.remove(m);crMeshes.delete(id)}
  const sw=new Set();
  for(const w of snap.wl){sw.add(w[0]);let m=wlMeshes.get(w[0]);if(!m){m=wild(w[1]);wlMeshes.set(w[0],m)}
    m.position.lerp(V.set(w[2],hf(w[2],w[3])+(w[1]==='bird'?6+Math.sin(performance.now()/500+w[0])*.5:0),w[3]),k);m.rotation.y=w[4];m.visible=DEV.wildlife}
  for(const[id,m]of wlMeshes)if(!sw.has(id)){scene.remove(m);wlMeshes.delete(id)}
  const sd=new Set();
  for(const d of snap.dr){sd.add(d[0]);let m=dropMeshes.get(d[0]);if(!m){m=crate();dropMeshes.set(d[0],m)}m.position.set(d[1],d[2]+hf(d[1],d[3]),d[3]);m.userData.chute.visible=d[2]>.1}
  for(const[id,m]of dropMeshes)if(!sd.has(id)){scene.remove(m);dropMeshes.delete(id)}
  const sc2=new Set();
  for(const c of snap.cp){sc2.add(c[0]);if(!campMeshes.has(c[0])){const g=new THREE.Group();
    if(c[1]==='tent'){const t=new THREE.Mesh(new THREE.ConeGeometry(1.6,1.5,4),new THREE.MeshStandardMaterial({color:0x4a6a3a}));t.position.y=.75;t.rotation.y=Math.PI/4;g.add(t)}
    else{const f=new THREE.Mesh(new THREE.ConeGeometry(.25,.6,6),new THREE.MeshBasicMaterial({color:0xff8a2a}));f.position.y=.3;g.add(f);const l=new THREE.PointLight(0xff8a2a,1.4,12);l.position.y=.8;g.add(l)}
    g.position.set(c[2],hf(c[2],c[3]),c[3]);scene.add(g);campMeshes.set(c[0],g)}}
  for(const[id,g]of campMeshes)if(!sc2.has(id)){scene.remove(g);campMeshes.delete(id)}
  doorMesh.position.y+=((snap.door?3.9:1.25)-doorMesh.position.y)*Math.min(1,dt*3);
}
function env(dt){
  if(!snap)return;
  const t=snap.time,h=Math.sin((t-.25)*6.283),day=Math.max(0,h),w=snap.w;
  const dens={clear:.008,rain:.02,fog:.05,storm:.025}[w];fogD+=(dens-fogD)*dt;scene.fog.density=fogD;
  const dark=w==='storm'?.45:w==='rain'?.7:1;
  scene.fog.color.setRGB(.02+.5*day*dark,.03+.62*day*dark,.05+.72*day*dark);scene.background=scene.fog.color;
  sun.intensity=1.3*day*dark;sun.position.set(rig.position.x+Math.cos((t-.25)*6.283)*60,Math.max(5,h*60),rig.position.z+20);sun.target.position.copy(rig.position);
  hemi.intensity=.08+.45*day*dark;
  rain.visible=DEV.rain&&(w==='rain'||w==='storm');
  if(rain.visible){const p=rain.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*18;if(y<0)y+=15;p.setY(i,y)}p.needsUpdate=true;rain.position.set(rig.position.x,0,rig.position.z)}
  if(w==='storm'&&Math.random()<dt*.15){thunder=1;beep(70,.6)}thunder=Math.max(0,thunder-dt*3);flashL.intensity=thunder*1.5;
  const power=snap.fuel>0;bunkerLight.intensity=power?1.2:0;
  const pos=water.geometry.attributes.position,tt=performance.now()/1000;
  for(let i=0;i<pos.count;i++)pos.setZ(i,Math.sin(pos.getX(i)*.5+tt*1.5)*.05+Math.cos(pos.getY(i)*.6+tt)*.04);pos.needsUpdate=true;
  hudT+=dt;if(hudT>.5){hudT=0;screen()}
}
function screen(){
  const g=screenCtx;g.fillStyle='#04120a';g.fillRect(0,0,512,256);g.fillStyle='#4f4';g.font='22px monospace';
  const hh=Math.floor(snap.time*24),mm=Math.floor((snap.time*24-hh)*60);
  [`SITE 09 – CONTROL`,`POWER  ${snap.fuel>0?'ONLINE':'OFFLINE'}  fuel ${snap.fuel}%`,`DOOR   ${snap.door?'OPEN':'LOCKED'}`,`WEATHER ${snap.w}`,`TIME   ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`,`CREATURES ON SCOPE: ${snap.cr.length}`,`SURVIVORS: ${snap.players.length}`].forEach((l,i)=>g.fillText(l,16,34+i*32));
  screenTex.needsUpdate=true;
}
let warmth=60;
function survival(dt){
  hunger=Math.max(0,hunger-dt*.06);thirst=Math.max(0,thirst-dt*.09);
  if(!snap)return;
  const day=Math.max(0,Math.sin((snap.time-.25)*6.283)),p=camera.getWorldPosition(V);
  let tg=35+45*day-({clear:0,rain:10,storm:15,fog:3}[snap.w]||0);
  if(Math.abs(p.x)<4.8&&Math.abs(p.z)<4.8&&snap.fuel>0)tg=75;
  for(const c of snap.cp)if(c[1]==='fire'&&Math.hypot(c[2]-p.x,c[3]-p.z)<7)tg=Math.max(tg,85);
  warmth+=(tg-warmth)*Math.min(1,dt*.05);
}
function hudUpdate(){
  if(!snap)return;const g=hudCanvas.getContext('2d');g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,0,256,144);g.font='14px monospace';
  const L=[[`HEALTH ${Math.max(0,5-hits)}/5${hits>=4?' DOWNED':''}`,hits>=3],[`HUNGER ${hunger|0}`,hunger<=0],[`THIRST ${thirst|0}`,thirst<=0],[`POWER ${snap.fuel}%`,snap.fuel<=0],[`ROOM ${roomCode}  PLAYERS ${snap.players.length}/4`,0],[`${snap.w}  ${snap.mode}`+(snap.ff?'  FF ON':''),0],[`WARMTH ${warmth|0}${warmth<25?' COLD':''}`,warmth<25],[`MIC ${micState()}  DAY ${snap.day}`,0]];
  L.forEach((l,i)=>{g.fillStyle=l[1]?'#f66':'#cfe';g.fillText(l[0],10,18+i*17)});hudTex.needsUpdate=true;
}

/* ---------- in-world Sandbox panel: left controller Y / desktop Tab ---------- */
function buildWorldSandboxMenu(){
  sandboxWorldCanvas=document.createElement('canvas');sandboxWorldCanvas.width=512;sandboxWorldCanvas.height=760;sandboxWorldCtx=sandboxWorldCanvas.getContext('2d');sandboxWorldTex=new THREE.CanvasTexture(sandboxWorldCanvas);
  sandboxWorldPanel=new THREE.Mesh(new THREE.PlaneGeometry(.82,1.22),new THREE.MeshBasicMaterial({map:sandboxWorldTex,transparent:true,depthTest:false,side:THREE.DoubleSide}));sandboxWorldPanel.position.set(0,-.02,-1.25);camera.add(sandboxWorldPanel);sandboxWorldPanel.visible=false;
  ctrl.forEach(c=>{const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,-1.6)]),line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x9bdc9a,transparent:true,opacity:.85}));line.visible=false;c.add(line);c.userData.sandboxLaser=line});
  const act=(label,fn)=>[label,fn],prev=()=>act('PREVIOUS PAGE',()=>setSandboxPage(Math.max(0,sandboxPage-1))),next=()=>act('NEXT PAGE',()=>setSandboxPage(Math.min(sandboxPages.length-1,sandboxPage+1));
  sandboxPages=[
    [act('SPAWN WANDERER',()=>send({t:'spawn',kind:'creature',type:'wanderer'})),act('SPAWN SCREECHER',()=>send({t:'spawn',kind:'creature',type:'screecher'})),act('SPAWN BRUTE',()=>send({t:'spawn',kind:'creature',type:'brute'})),act('SPAWN WATCHER',()=>send({t:'spawn',kind:'creature',type:'watcher'})),act('CLEAR CREATURES',()=>send({t:'clear'})),next()],
    [ ...['food','water','medkit','fuel','stun','net','flare','sidearm','ammo','scrap','cloth','wood','tentkit','firekit'].map(t=>act('SPAWN '+t.toUpperCase(),()=>send({t:'spawn',kind:'item',type:t}))),act('CALL SUPPLY DROP',()=>send({t:'supply'})),prev(),next()],
    [ ...['clear','rain','fog','storm'].map(w=>act('WEATHER: '+w.toUpperCase(),()=>send({t:'weather',w}))),act('TIME: DAWN',()=>send({t:'time',v:.27})),act('TIME: NOON',()=>send({t:'time',v:.5})),act('TIME: MIDNIGHT',()=>send({t:'time',v:0})),act('ADVANCE 5 DAYS',()=>send({t:'days',v:5})),prev(),next()],
    [act('HEAL / REVIVE',()=>send({t:'heal'})),act('REFILL HUNGER + THIRST',()=>{hunger=thirst=100;toast('Needs refilled')}),act('TOGGLE FRIENDLY FIRE',()=>send({t:'ff',on:!(snap&&snap.ff)})),prev(),act('CLOSE MENU',()=>toggleSandboxWorld(false))]
  ];sandboxPage=0;sandboxActions=sandboxPages[0];drawWorldSandboxMenu();
}
function setSandboxPage(n){sandboxPage=n;sandboxActions=sandboxPages[sandboxPage]||sandboxPages[0];drawWorldSandboxMenu()}
function drawWorldSandboxMenu(){if(!sandboxWorldCtx)return;const c=sandboxWorldCtx;c.clearRect(0,0,512,760);c.fillStyle='rgba(7,13,10,.96)';c.fillRect(0,0,512,760);c.strokeStyle='#9ba98e';c.lineWidth=5;c.strokeRect(8,8,496,744);c.fillStyle='#e5eadf';c.font='bold 34px sans-serif';c.fillText('SITE 09  /  SANDBOX',28,52);c.font='18px sans-serif';c.fillStyle='#aab8a2';c.fillText('PAGE '+(sandboxPage+1)+' / '+sandboxPages.length+'  ·  Point + trigger',28,82);
  sandboxActions.forEach((a,i)=>{const y=104+i*31;c.fillStyle=i===sandboxActions.length-1?'#5c302b':'#1d2b22';c.fillRect(22,y,468,27);c.strokeStyle='#526b56';c.strokeRect(22,y,468,27);c.fillStyle='#edf2e8';c.font='16px monospace';c.fillText(a[0],36,y+19)});sandboxWorldTex.needsUpdate=true}
function toggleSandboxWorld(force){if(mode!=='sandbox'){toast('Sandbox menu is only available in Sandbox Mode');return}sandboxWorldOpen=force===undefined?!sandboxWorldOpen:!!force;if(sandboxWorldPanel)sandboxWorldPanel.visible=sandboxWorldOpen;ctrl.forEach(c=>{if(c.userData.sandboxLaser)c.userData.sandboxLaser.visible=sandboxWorldOpen});if(sandboxWorldOpen)drawWorldSandboxMenu();toast(sandboxWorldOpen?'Sandbox menu opened':'Sandbox menu closed')}
function selectSandboxFromController(controller){if(!sandboxWorldPanel||!sandboxWorldOpen)return;const origin=new THREE.Vector3(),dir=new THREE.Vector3(0,0,-1);controller.getWorldPosition(origin);controller.getWorldQuaternion(new THREE.Quaternion());dir.applyQuaternion(controller.getWorldQuaternion(new THREE.Quaternion()));sandboxRay.set(origin,dir);const hit=sandboxRay.intersectObject(sandboxWorldPanel,false)[0];if(!hit||!hit.uv)return;const row=(Math.floor((1-hit.uv.y)*760-104)/31)|0;if(row>=0&&row<sandboxActions.length){sandboxActions[row][1]();if(!['CLOSE MENU','PREVIOUS PAGE','NEXT PAGE'].includes(sandboxActions[row][0]))toast(sandboxActions[row][0]+' requested')}}
/* ---------- sandbox + dev panels (desktop only) ---------- */
function buildSandbox(){
  const s=$('#side');s.hidden=false;
  const B=(l,f)=>{const b=document.createElement('button');b.textContent=l;b.onclick=f;s.appendChild(b)},H=t=>{const h=document.createElement('h4');h.textContent=t;s.appendChild(h)};
  s.insertAdjacentHTML('beforeend','<b>Sandbox</b>');
  H('Spawn creature');['wanderer','screecher','brute','watcher'].forEach(k=>B(k,()=>send({t:'spawn',kind:'creature',type:k})));B('remove all creatures',()=>send({t:'clear'}));
  H('Spawn item');['food','water','medkit','fuel','stun','net','flare','sidearm','ammo','scrap','cloth','wood','tentkit','firekit'].forEach(k=>B(k,()=>send({t:'spawn',kind:'item',type:k})));B('call flare supply drop',()=>send({t:'supply'}));B('advance +5 days (food aging)',()=>send({t:'days',v:5}));
  H('Weather');['clear','rain','fog','storm'].forEach(k=>B(k,()=>send({t:'weather',w:k})));
  H('Time');B('dawn',()=>send({t:'time',v:.27}));B('noon',()=>send({t:'time',v:.5}));B('midnight',()=>send({t:'time',v:0}));
  H('Player');B('heal / revive self',()=>send({t:'heal'}));B('refill hunger+thirst',()=>{hunger=thirst=100});
  H('Host');B('toggle friendly fire',()=>send({t:'ff',on:!(snap&&snap.ff)}));
  H('Not implemented yet');s.insertAdjacentHTML('beforeend','<div style="color:#7d8b78">survivor NPCs, world events, extra rooms, city — unavailable</div>');
}
function buildDev(){
  const s=$('#side');s.hidden=false;s.insertAdjacentHTML('beforeend','<h4>Developer</h4>');
  const T=(k,l)=>{const b=document.createElement('button');const r=()=>b.textContent=`${l}: ${DEV[k]?'ON':'OFF'}`;r();b.onclick=()=>{DEV[k]=!DEV[k];r();if(k==='trees')window.treeMeshes.forEach(m=>m.visible=DEV.trees);if(k==='shadows')renderer.shadowMap.enabled=DEV.shadows&&!!G[S.gfx].sh;if(k==='shadows')scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})};s.appendChild(b)};
  T('fps','FPS counter');T('rain','Rain effect');T('trees','Trees');T('creatures','Creature models');T('wildlife','Wildlife');T('phone','Phone system');T('feed','Social feed');T('shadows','Shadows');
  s.insertAdjacentHTML('beforeend','<h4>Status</h4><div id="stat"></div><h4>Error log</h4><textarea id="log" readonly></textarea><div style="color:#7d8b78">Survivors and world events: not implemented, no switch. Voice: M mutes mic.</div>');
  setInterval(()=>{$('#stat').textContent=`ws:${ws.readyState===1?'open':'closed'} gfx:${S.gfx} players:${snap?snap.players.length:0} items:${snap?snap.items.length:0} host:${snap&&snap.host===me?'me':'other'}`;$('#log').value=errs.join('\n')},1000);
}
