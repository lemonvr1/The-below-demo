import {makeReporter} from './bug-report31.mjs';
const reporter=makeReporter();
window.addEventListener('error',e=>reporter.record('error',e.message||'Asset failed to load'),true);
window.addEventListener('unhandledrejection',e=>reporter.record('promise',e.reason?.message||'Unhandled promise rejection'));
const panel=document.createElement('details'); panel.style.cssText='position:fixed;bottom:8px;right:8px;z-index:9999;background:#14201e;color:white;padding:8px;max-width:320px;font:14px sans-serif';
const summary=document.createElement('summary');summary.textContent='Bug diagnostics';panel.append(summary);
const info=document.createElement('p');info.textContent='Errors are collected locally during this session. Review before sharing; nothing is sent automatically.';panel.append(info);
const preview=document.createElement('pre');preview.style.cssText='white-space:pre-wrap;max-height:180px;overflow:auto';panel.append(preview);
function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;panel.append(b);}
button('Review',()=>{preview.textContent=JSON.stringify(reporter.snapshot(),null,2);});
button('Export JSON',()=>{const blob=new Blob([JSON.stringify(reporter.snapshot(),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='the-below-bug-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
button('Clear',()=>{reporter.clear();preview.textContent='';});document.body.append(panel);
// Checkpoint 32: explicit, local-only voice report capture.
const voiceStatus=document.createElement('p'); voiceStatus.setAttribute('role','status'); panel.append(voiceStatus);
const player=document.createElement('audio');player.controls=true;player.hidden=true;panel.append(player);
let recorder=null, stream=null, timer=null, clip=null, clipURL=null, requesting=false;
function stopVoice(){if(recorder?.state==='recording')recorder.stop();clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());}
function clearVoice(){stopVoice();clip=null;if(clipURL)URL.revokeObjectURL(clipURL);clipURL=null;player.removeAttribute('src');player.hidden=true;}
button('Record voice report (max 60s)',async()=>{
 if(requesting||recorder)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){voiceStatus.textContent='Recording unavailable; use JSON diagnostics instead.';return;}
 requesting=true;voiceStatus.textContent='Requesting microphone permission…';
 try{stream=await navigator.mediaDevices.getUserMedia({audio:true});clearVoiceClip();const chunks=[];const r=new MediaRecorder(stream);recorder=r;
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
 r.onstop=()=>{clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;clip=new Blob(chunks,{type:r.mimeType||'audio/webm'});if(clip.size){clipURL=URL.createObjectURL(clip);player.src=clipURL;player.hidden=false;}voiceStatus.textContent='Recording stopped. Review before exporting.';};
 r.onerror=()=>{stopVoice();voiceStatus.textContent='Recording error.';};r.start();timer=setTimeout(stopVoice,60000);voiceStatus.textContent='Recording microphone — press Stop when finished.';
 }catch(e){stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;voiceStatus.textContent='Microphone unavailable or permission denied.';}finally{requesting=false;}
});
function clearVoiceClip(){clip=null;if(clipURL)URL.revokeObjectURL(clipURL);clipURL=null;player.removeAttribute('src');player.hidden=true;}
button('Stop voice recording',stopVoice);
button('Export voice report',()=>{if(!clip){voiceStatus.textContent='Record a report first.';return;}const a=document.createElement('a');a.href=clipURL;a.download='the-below-voice-report.'+(clip.type.includes('mp4')?'m4a':clip.type.includes('ogg')?'ogg':'webm');a.click();});
button('Delete voice report',()=>{if(recorder||requesting){voiceStatus.textContent='Stop recording first.';return;}clearVoice();voiceStatus.textContent='Voice report deleted.';});
window.addEventListener('pagehide',stopVoice);
