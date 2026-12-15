export function surfaceSound({underground=false,cave=false,city=false,snow=0,biome='',weather='',metal=false}={}){
 if(metal)return 'metal'; if(cave)return 'stone'; if(underground||city)return 'concrete'; if(snow>.18||weather==='snow')return 'snow'; if(biome==='swamp'||weather==='rain'||weather==='storm')return 'mud'; return 'grass';
}
export const profiles34={snow:[.22,2200,.12],grass:[.16,1100,.075],mud:[.24,550,.11],concrete:[.12,1800,.12],metal:[.19,3100,.10],stone:[.15,1300,.11]};
export function stepSound34(c,kind,volume,underwater=false){
 const [duration,hz,level]=profiles34[kind]||profiles34.grass;
 const b=c.createBuffer(1,Math.ceil(c.sampleRate*duration),c.sampleRate),a=b.getChannelData(0);let smooth=0;
 for(let i=0;i<a.length;i++){const t=i/a.length,n=Math.random()*2-1;smooth=.85*smooth+.15*n;const env=Math.pow(1-t,2);a[i]=env*(kind==='mud'?smooth*2+Math.sin(i/c.sampleRate*2*Math.PI*95)*.25:kind==='snow'?n*(.35+.65*Math.abs(Math.sin(t*38))):kind==='metal'?n*.3+Math.sin(i/c.sampleRate*2*Math.PI*780)*.5:kind==='concrete'?n*Math.exp(-t*8)+smooth*.5:n*.65+smooth*.35);}
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=underwater?350:hz;g.gain.value=level*volume;s.connect(f);f.connect(g);g.connect(c.destination);
 let delay,echo;if(!underwater&&['concrete','metal','stone'].includes(kind)){delay=c.createDelay(.5);delay.delayTime.value=.11;echo=c.createGain();echo.gain.value=.23;g.connect(delay);delay.connect(echo);echo.connect(c.destination);}
 s.onended=()=>{setTimeout(()=>{s.disconnect();f.disconnect();g.disconnect();delay?.disconnect();echo?.disconnect();},180);};s.start();
}
export function bunkerAudio34(c){const hum=c.createOscillator(),fan=c.createOscillator(),g=c.createGain(),h=c.createGain();hum.type='triangle';hum.frequency.value=60;fan.type='sine';fan.frequency.value=115;g.gain.value=0;h.gain.value=0;hum.connect(g);fan.connect(h);g.connect(c.destination);h.connect(c.destination);hum.start();fan.start();return {tick(active,powered,volume){g.gain.setTargetAtTime(active&&powered?.045*volume:0,c.currentTime,.25);h.gain.setTargetAtTime(active&&powered?.018*volume:0,c.currentTime,.25);}};}
