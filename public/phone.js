import * as THREE from 'three';
import {voice,setStatic,setMic,micState} from './voice.js';
const GEN=[-4,-4],POND=[30,-20];
let C,ph,screen,pctx,ptex,hot=[],rt,secCam,torchG,torchL,rcT=0,camF=0,ringT=0,exT=0,radioT=0;
export const PH={up:false,app:'home',bat:100,torch:false,call:null,ring:null,feed:0,radio:false,radioI:0,log:[],cells:new Set(),seen:new Set()};
const T='#cfe3d2',DIM='#6f8a76',ACC='#e0573f',BG='#0d1511';
const MSGS=['Relay Nine here. Stay off the roads after dark.','All units: the north bridge is out. Repeat, out.','If you can hear this, the river is safe to drink above the falls.','... static ... do not answer the knocking ... static ...','Supply flights are not coming. Ration what you have.','Weather desk: expect a long night.'];
const CLIPS=['Cat in the vent','Can stack champion','Rain on the glass','Dance, Dave'];
const CLIPFN=[
 (g,t)=>{g.fillStyle='#111';g.fillRect(0,0,240,400);g.fillStyle='#333';for(let k=0;k<10;k++)g.fillRect(0,k*40+10,240,8);
  const bl=Math.sin(t*3)>.93?2:14,ex=Math.sin(t*.7)*22;g.fillStyle='#e8d040';for(const x of[85,155]){g.beginPath();g.ellipse(x+ex,200,14,bl,0,0,6.3);g.fill()}},
 (g,t)=>{g.fillStyle='#1a2030';g.fillRect(0,0,240,400);const tt=t%8;for(let i=0;i<9;i++){const s=i*.7;if(tt<s)continue;const p=tt-s,y=Math.min(370-i*30,-30+p*p*220);g.fillStyle=`hsl(${i*40},60%,50%)`;g.fillRect(90+Math.sin(i*2)*6,y,60,28)}},
 (g,t)=>{g.fillStyle='#16222c';g.fillRect(0,0,240,400);g.strokeStyle='#8fb4cc';for(let i=0;i<46;i++){const x=(i*53)%240,y=(i*97+t*(60+(i%5)*20))%400;g.beginPath();g.moveTo(x,y);g.lineTo(x-2,y+12);g.stroke()}},
 (g,t)=>{g.fillStyle=`hsl(${(t*60)%360},40%,22%)`;g.fillRect(0,0,240,400);g.strokeStyle='#fff';g.lineWidth=4;const s=Math.sin(t*6),c=Math.cos(t*6);
  g.beginPath();g.arc(120,150,16,0,6.3);g.moveTo(120,166);g.lineTo(120,250);g.moveTo(120,185);g.lineTo(80+s*30,150+c*20);g.moveTo(120,185);g.lineTo(160-s*30,150-c*20);
  g.moveTo(120,250);g.lineTo(95+c*25,330);g.moveTo(120,250);g.lineTo(145-c*25,330);g.stroke()},
];
const nameOf=id=>{const p=C&&C.snap&&C.snap.players.find(q=>q.id===id);return p?p.n:'Player '+id};
function wrap(s,n){const o=[];let l='';for(const w of s.split(' ')){if((l+' '+w).length>n){o.push(l);l=w}else l=l?l+' '+w:w}if(l)o.push(l);return o}
function btn(x,y,w,h,l,f,col='#1b2a20'){const g=pctx;g.fillStyle=col;g.fillRect(x,y,w,h);g.strokeStyle='#33463a';g.strokeRect(x+.5,y+.5,w-1,h-1);g.fillStyle=T;g.font='15px sans-serif';g.textAlign='center';const ls=l.split('\n');ls.forEach((s,i)=>g.fillText(s,x+w/2,y+h/2+5+(i-(ls.length-1)/2)*18));g.textAlign='left';hot.push({x,y,w,h,f})}
function txt(s,x,y,c=T,f='13px sans-serif'){pctx.fillStyle=c;pctx.font=f;pctx.fillText(s,x,y)}
export function journal(t){const d=C&&C.snap?C.snap.day:1;PH.log.push(`Day ${d}: ${t}`);if(PH.log.length>40)PH.log.shift()}
export function toggleTorch(){if(PH.bat>0)PH.torch=!PH.torch;if(pctx)draw()}
export function phoneToggle(){if(!C||!C.DEV.phone)return;PH.up=!PH.up;if(!PH.up&&PH.app==='feed')PH.app='home';C.beep(PH.up?900:500,.04);draw()}
export function callPlayer(id){if(PH.call||PH.ring)return;PH.call={state:'out',t:0,pend:new Set([id])};C.send({t:'call',to:id,k:'ring'});draw()}
export function callGroup(){if(PH.call||PH.ring||!C.snap)return;const ids=C.snap.players.filter(p=>p.id!==C.me).map(p=>p.id);if(!ids.length)return;PH.call={state:'out',t:0,pend:new Set(ids)};ids.forEach(id=>C.send({t:'call',to:id,k:'ring'}));draw()}
function answer(){const r=PH.ring;if(!r)return;PH.ring=null;voice.inCall.add(r.from);PH.call={state:'active',t:0,pend:new Set()};C.send({t:'call',to:r.from,k:'accept'});draw()}
function decline(){const r=PH.ring;if(!r)return;PH.ring=null;C.send({t:'call',to:r.from,k:'decline'});draw()}
function hangUp(){const c=PH.call;if(!c)return;for(const id of voice.inCall)C.send({t:'call',to:id,k:'end'});for(const id of c.pend)C.send({t:'call',to:id,k:'end'});voice.inCall.clear();PH.call=null;draw()}
function endCheck(){if(PH.call&&!voice.inCall.size&&!PH.call.pend.size){PH.call=null;C.toast('Call ended')}}
export function onCall(m){
  const f=m.from;
  if(m.k==='ring'){if(PH.call||PH.ring||!C.DEV.phone){C.send({t:'call',to:f,k:'decline'});return}PH.ring={from:f};PH.up=true;ringT=9}
  else if(m.k==='accept'){if(!PH.call)return;PH.call.pend.delete(f);voice.inCall.add(f);PH.call.state='active';const list=[C.me,...voice.inCall];for(const id of voice.inCall)C.send({t:'call',to:id,k:'members',list})}
  else if(m.k==='members'){voice.inCall.clear();(m.list||[]).forEach(id=>{if(id!==C.me)voice.inCall.add(id)})}
  else if(m.k==='decline'){if(PH.call)PH.call.pend.delete(f);endCheck()}
  else if(m.k==='end'){voice.inCall.delete(f);if(PH.call)PH.call.pend.delete(f);if(PH.ring&&PH.ring.from===f)PH.ring=null;endCheck()}
  draw();
}
const APPS={
 home(){const t=[['Map',()=>PH.app='map'],['Contacts',()=>PH.app='contacts'],['Journal',()=>PH.app='journal'],['Radio',()=>PH.app='radio'],['Camera',()=>PH.app='camera'],["Click if\nyou're bored",()=>{PH.app='feed';PH.feed=0}],['Torch\n'+(PH.torch?'ON':'OFF'),toggleTorch],['Mic\n'+micState(),()=>setMic(micState()==='MUTED')]];
  t.forEach((a,i)=>btn(8+(i%2)*124,60+Math.floor(i/2)*98,116,88,a[0],a[1]))},
 map(){txt('Map – unexplored areas stay dark',8,64,DIM);const g=pctx,ox=16,oy=76,cs=7;
  for(let i=0;i<32;i++)for(let j=0;j<32;j++){g.fillStyle=PH.cells.has(i*32+j)?'#2e4634':'#070b08';g.fillRect(ox+i*cs,oy+j*cs,cs-.5,cs-.5)}
  const P=(x,z)=>[ox+(Math.max(-199,Math.min(199,x))+200)/400*224,oy+(Math.max(-199,Math.min(199,z))+200)/400*224];
  const[bx,bz]=P(0,0);g.fillStyle='#d9a441';g.fillRect(bx-5,bz-5,10,10);
  if(PH.seen.has('pond')){const[px,pz]=P(POND[0],POND[1]);g.fillStyle='#4a8ab0';g.beginPath();g.arc(px,pz,3,0,6.3);g.fill()}
  const s=C.snap;if(s)for(const p of s.players){const[x,z]=P(p.p[0],p.p[2]);g.fillStyle=p.id===C.me?'#e0573f':'#5fa8ff';g.beginPath();g.arc(x,z,3,0,6.3);g.fill()}
  txt('Large: square   Small: dot',8,316,DIM);txt('Red: you   Blue: teammates',8,334,DIM)},
 contacts(){const s=C.snap,o=s?s.players.filter(p=>p.id!==C.me):[];txt('Contacts',8,64,DIM);
  if(!o.length)txt('No one else is in this room.',8,100);
  o.forEach((p,i)=>{txt(p.n,12,100+i*40);btn(150,80+i*40,98,32,'Call',()=>callPlayer(p.id))});
  if(o.length>1)btn(8,92+o.length*40,240,36,'Group call',callGroup)},
 journal(){txt('Journal',8,64,DIM);const L=PH.log.flatMap(e=>wrap(e,34)).slice(-20);if(!L.length)txt('Nothing recorded yet.',8,96);L.forEach((l,i)=>txt(l,8,92+i*18))},
 radio(){const s=C.snap,m=[...(s&&s.w==='storm'?['Weather desk: severe storm warning for the whole region.']:[]),...MSGS];
  btn(8,60,240,40,PH.radio?'Stop radio':'Tune in',()=>{PH.radio=!PH.radio;radioT=12});txt(PH.radio?'Signal weak – interference possible':'Radio off',8,124,DIM);
  if(PH.radio)wrap(m[PH.radioI%m.length],26).forEach((l,i)=>txt(l,8,156+i*22,T,'16px sans-serif'))},
 camera(){const s=C.snap;if(!s||s.fuel<=0||PH.bat<=0)txt('NO SIGNAL – generator offline',8,200,ACC,'15px sans-serif');else txt('Exterior camera 1',8,64,DIM)},
 feed(){txt("Click if you're bored",8,64,DIM);if(!C.DEV.feed){txt('Feed disabled in Dev Mode',8,120,ACC);return}
  const g=pctx;g.save();g.translate(8,72);g.beginPath();g.rect(0,0,240,380);g.clip();
  try{CLIPFN[PH.feed%4](g,performance.now()/1000)}catch(e){g.fillStyle='#222';g.fillRect(0,0,240,400);g.fillStyle=ACC;g.font='14px sans-serif';g.fillText('Clip unavailable',60,200)}
  g.restore();txt(CLIPS[PH.feed%4]+' – tap for next',8,464,DIM,'12px sans-serif');hot.push({x:8,y:72,w:240,h:380,f:()=>PH.feed++})},
};
function draw(){
  const g=pctx;hot=[];g.fillStyle=BG;g.fillRect(0,0,256,512);
  if(PH.bat<=0){txt('0% – charge at the generator',20,250,ACC,'14px sans-serif');ptex.needsUpdate=true;return}
  const s=C.snap;txt(Math.floor(PH.bat)+'%',8,16,PH.bat<15?ACC:DIM);
  if(s){const t=s.time*24,h=Math.floor(t),m=Math.floor((t-h)*60);txt(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'),112,16,DIM)}
  if(PH.ring){txt('Incoming call',70,150,T,'20px sans-serif');txt(nameOf(PH.ring.from),70,184,T,'18px sans-serif');btn(8,260,116,50,'Answer',answer,'#1f5a2f');btn(132,260,116,50,'Decline',decline,'#5a1f18')}
  else{
    if(PH.call)btn(8,22,240,28,(PH.call.state==='out'?'Calling… ':'In call: '+[...voice.inCall].map(nameOf).join(', ')+' ')+'· Hang up',hangUp,'#5a1f18');
    APPS[PH.app]();if(PH.app!=='home')btn(8,470,240,34,'Home',()=>{PH.app='home'});
  }
  ptex.needsUpdate=true;
}
export function initPhone(c){
  C=c;const cv=document.createElement('canvas');cv.width=256;cv.height=512;pctx=cv.getContext('2d');ptex=new THREE.CanvasTexture(cv);
  ph=new THREE.Group();ph.add(new THREE.Mesh(new THREE.BoxGeometry(.076,.008,.15),new THREE.MeshStandardMaterial({color:0x151515})));
  screen=new THREE.Mesh(new THREE.PlaneGeometry(.068,.136),new THREE.MeshBasicMaterial({map:ptex}));screen.rotation.x=-Math.PI/2;screen.position.y=.0045;ph.add(screen);
  torchG=new THREE.Group();torchL=new THREE.SpotLight(0xfff2d0,0,25,.5,.4);torchL.position.set(0,0,-.1);const tg=new THREE.Object3D();tg.position.set(0,0,-5);torchG.add(torchL,tg);torchL.target=tg;
  rt=new THREE.WebGLRenderTarget(256,192);secCam=new THREE.PerspectiveCamera(70,256/192,.1,160);secCam.position.set(0,3.3,5.6);secCam.lookAt(0,1.2,30);
  journal('Woke up in Site 09.');draw();
}
export function phoneTap(i){
  if(!PH.up||!C.DEV.phone)return false;
  const o=new THREE.Vector3(),q=new THREE.Quaternion();
  if(C.renderer.xr.isPresenting){const c=C.ctrl.find(c=>c.userData.idx===i)||C.ctrl[i];c.getWorldPosition(o);c.getWorldQuaternion(q)}
  else{C.camera.getWorldPosition(o);C.camera.getWorldQuaternion(q)}
  const h=new THREE.Raycaster(o,new THREE.Vector3(0,0,-1).applyQuaternion(q),0,3).intersectObject(screen,false)[0];
  if(!h)return false;
  const u=h.uv.x*256,v=(1-h.uv.y)*512;
  for(let j=hot.length-1;j>=0;j--){const r=hot[j];if(u>=r.x&&u<=r.x+r.w&&v>=r.y&&v<=r.y+r.h){r.f();C.beep(1200,.02);draw();return true}}
  return true;
}
export function phoneFrame(dt){
  if(!C||!ph)return;
  const D=C.DEV,s=C.snap,par=C.renderer.xr.isPresenting?(C.ctrl.find(c=>c.userData.idx===0)||C.ctrl[0]):C.camera;
  if(ph.parent!==par){par.add(ph);par.add(torchG);
    if(par===C.camera){ph.position.set(0,-.05,-.4);ph.rotation.set(Math.PI/2,0,0);ph.scale.setScalar(2);torchG.position.set(0,-.1,0)}
    else{ph.position.set(0,.04,-.05);ph.rotation.set(0,0,0);ph.scale.setScalar(1);torchG.position.set(0,0,0)}}
  if(!D.phone){PH.up=false;PH.torch=false}
  ph.visible=PH.up&&D.phone;
  PH.bat=Math.max(0,PH.bat-dt*(.02+(PH.torch?.06:0)+(voice.inCall.size?.03:0)+(PH.up?.01:0)));
  const cp=C.camera.getWorldPosition(new THREE.Vector3());
  if(PH.up&&s&&s.fuel>0&&Math.hypot(cp.x-GEN[0],cp.z-GEN[1])<3.2)PH.bat=Math.min(100,PH.bat+dt*2.5);
  if(PH.bat<=0)PH.torch=false;
  torchL.intensity=PH.torch?8:0;
  exT+=dt;
  if(exT>.5&&s){exT=0;const ci=Math.floor((cp.x+200)/12.5),cj=Math.floor((cp.z+200)/12.5);
    for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){if(a*a+b*b>10)continue;const i=ci+a,j=cj+b;if(i>=0&&i<32&&j>=0&&j<32)PH.cells.add(i*32+j)}
    if(!PH.seen.has('pond')&&Math.hypot(cp.x-POND[0],cp.z-POND[1])<45){PH.seen.add('pond');journal('Found a pond east of the bunker.')}}
  rcT+=dt;if(PH.up&&rcT>(PH.app==='feed'?.08:.25)){rcT=0;draw()}
  if(PH.ring){ringT+=dt;if(ringT>1.4){ringT=0;C.beep(880,.15);setTimeout(()=>C.beep(660,.15),200)}}
  if(PH.call&&PH.call.state==='out'){PH.call.t+=dt;if(PH.call.t>30){C.toast('No answer');hangUp()}}
  if(PH.radio){radioT+=dt;if(radioT>12){radioT=0;PH.radioI++;C.beep(700,.12);draw()}}
  let d=1e9;if(s)for(const c of s.cr)d=Math.min(d,Math.hypot(c[2]-cp.x,c[3]-cp.z));
  const rs=PH.radio?.03+(d<40?(1-d/40)*.12:0):0;voice.callStatic=voice.inCall.size&&d<30?(1-d/30)*.15:0;setStatic(Math.max(rs,voice.callStatic));
  const camOn=PH.up&&PH.app==='camera'&&s&&s.fuel>0&&PH.bat>0;
  screen.material.map=camOn?rt.texture:ptex;
  if(camOn&&(++camF%2===0)){const R=C.renderer,x=R.xr.enabled;ph.visible=false;R.xr.enabled=false;R.setRenderTarget(rt);R.render(C.scene,secCam);R.setRenderTarget(null);R.xr.enabled=x;ph.visible=true}
}
