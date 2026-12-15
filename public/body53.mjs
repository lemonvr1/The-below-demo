export function bodyPose53(phase, mode='idle', side=0){
 const p=phase+side*Math.PI;
 if(mode==='swim')return {hip:Math.sin(p)*.42,knee:.25+Math.max(0,Math.cos(p))*.4};
 if(mode==='crouch')return {hip:-.65+Math.sin(p)*.12,knee:1.05};
 if(mode==='jump')return {hip:-.25,knee:.55};
 if(mode==='idle')return {hip:0,knee:.06};
 const a=mode==='run'?.68:.42;
 return {hip:Math.sin(p)*a,knee:.08+Math.max(0,-Math.cos(p))*(mode==='run'?.95:.65)};
}
export function animateBody53(avatar,phase,mode,blend=.25){
 avatar.userData.legs17?.forEach((leg,i)=>{const p=bodyPose53(phase,mode,i);leg.rotation.x+=(p.hip-leg.rotation.x)*blend;const knee=leg.userData.knee53;if(knee)knee.rotation.x+=(p.knee-knee.rotation.x)*blend;});
}
