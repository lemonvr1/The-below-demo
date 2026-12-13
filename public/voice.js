import * as THREE from 'three';
let C,ac,master,staticG,mic=null,micOn=true;const pcs=new Map();
export const voice={inCall:new Set(),callStatic:0};
export const getAC=()=>ac;
export function prepAudio(){
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
  if(!master){master=ac.createGain();master.connect(ac.destination);staticG=ac.createGain();staticG.gain.value=0;staticG.connect(master);
    const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const n=ac.createBufferSource();n.buffer=b;n.loop=true;n.connect(staticG);n.start()}
}
export async function micInit(){prepAudio();try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){mic=null}return !!mic}
export const setMic=on=>{micOn=on;if(mic)mic.getAudioTracks().forEach(t=>t.enabled=on)};
export const micState=()=>mic?(micOn?'ON':'MUTED'):'OFF';
export const setVol=v=>{if(master)master.gain.value=v};
export const setStatic=v=>{if(staticG)staticG.gain.value=v};
export const voiceInit=c=>{C=c};
export function voiceSync(players){
  const ids=new Set(players.filter(p=>p.id!==C.me).map(p=>p.id));
  for(const id of ids)if(!pcs.has(id))mkPeer(id);
  for(const id of [...pcs.keys()])if(!ids.has(id))closePeer(id);
}
function closePeer(id){const P=pcs.get(id);if(!P)return;try{P.pc.close()}catch{}if(P.a)P.a.pause();pcs.delete(id);voice.inCall.delete(id)}
function mkPeer(id){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  const P={pc,id,q:[],pan:null};pcs.set(id,P);
  if(mic)mic.getTracks().forEach(t=>pc.addTrack(t,mic));else pc.addTransceiver('audio',{direction:'recvonly'});
  pc.onicecandidate=e=>e.candidate&&C.send({t:'rtc',to:id,d:{c:e.candidate}});
  pc.ontrack=e=>attach(P,e.streams[0]);
  if(C.me<id)pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>C.send({t:'rtc',to:id,d:{s:pc.localDescription}})).catch(()=>{});
  return P;
}
export async function voiceRtc(m){
  const P=pcs.get(m.from)||mkPeer(m.from),pc=P.pc,d=m.d||{};
  try{
    if(d.s){await pc.setRemoteDescription(d.s);for(const c of P.q.splice(0))await pc.addIceCandidate(c).catch(()=>{});
      if(d.s.type==='offer'){const a=await pc.createAnswer();await pc.setLocalDescription(a);C.send({t:'rtc',to:m.from,d:{s:pc.localDescription}})}}
    if(d.c){if(pc.remoteDescription)await pc.addIceCandidate(d.c).catch(()=>{});else P.q.push(d.c)}
  }catch(e){}
}
function attach(P,stream){
  if(!ac||P.pan)return;
  const a=new Audio();a.srcObject=stream;a.muted=true;a.play().catch(()=>{});P.a=a; // keeps the stream flowing in Chrome
  const src=ac.createMediaStreamSource(stream);
  P.pan=ac.createPanner();Object.assign(P.pan,{panningModel:'HRTF',distanceModel:'inverse',refDistance:2,maxDistance:60,rolloffFactor:1.6});
  P.pg=ac.createGain();P.cg=ac.createGain();P.cg.gain.value=0;
  src.connect(P.pg);P.pg.connect(P.pan);P.pan.connect(master);src.connect(P.cg);P.cg.connect(master);
}
export function voiceFrame(){
  if(!ac||!C||!C.snap)return;
  const L=ac.listener,cam=C.camera,p=new THREE.Vector3(),f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()));
  cam.getWorldPosition(p);
  if(L.positionX){L.positionX.value=p.x;L.positionY.value=p.y;L.positionZ.value=p.z;L.forwardX.value=f.x;L.forwardY.value=f.y;L.forwardZ.value=f.z;L.upX.value=0;L.upY.value=1;L.upZ.value=0}
  else{L.setPosition(p.x,p.y,p.z);L.setOrientation(f.x,f.y,f.z,0,1,0)}
  for(const[id,P]of pcs){
    if(!P.pan)continue;
    const pl=C.snap.players.find(q=>q.id===id);
    if(pl&&P.pan.positionX){P.pan.positionX.value=pl.p[0];P.pan.positionY.value=pl.p[1]+1.55;P.pan.positionZ.value=pl.p[2]}
    const call=voice.inCall.has(id);
    P.pg.gain.value=call?0:1;P.cg.gain.value=call?Math.max(.3,1-voice.callStatic*4):0;
  }
}
