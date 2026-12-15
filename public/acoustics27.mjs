// Bounded approximate acoustics for short game sounds.
export function acousticProfile(listener,source,blocked){
 const dx=source.x-listener.x,dy=source.y-listener.y,dz=source.z-listener.z;
 const distance=Math.hypot(dx,dy,dz);let occluded=false;
 const samples=Math.min(16,Math.ceil(distance/.75));
 for(let i=1;i<samples;i++){const t=i/samples;if(blocked(listener.x+dx*t,listener.y+dy*t-.1,listener.z+dz*t,.02)){occluded=true;break;}}
 const indoors=listener.y<-.5;
 return {distance,cutoff:occluded?650:18000,gain:occluded?.35:1,echo:indoors?.19:0,delay:indoors?.085:.04};
}
export function routeSound(ctx,input,listener,source,blocked,volume=1){
 const p=acousticProfile(listener,source,blocked),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createPanner();
 filter.type='lowpass';filter.frequency.value=p.cutoff;gain.gain.value=p.gain*volume;
 pan.panningModel='HRTF';pan.distanceModel='inverse';pan.rolloffFactor=0;
 pan.positionX.value=source.x;pan.positionY.value=source.y;pan.positionZ.value=source.z;
 input.connect(filter);filter.connect(gain);gain.connect(pan);pan.connect(ctx.destination);
 const nodes=[filter,gain,pan];if(p.echo){const delay=ctx.createDelay(.3),wet=ctx.createGain();delay.delayTime.value=p.delay;wet.gain.value=p.echo;gain.connect(delay);delay.connect(wet);wet.connect(pan);nodes.push(delay,wet);}
 return ()=>setTimeout(()=>nodes.forEach(n=>n.disconnect()),250);
}
