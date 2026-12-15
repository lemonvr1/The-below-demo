import {meltRate25} from './seasons25.mjs';
import {regionalWeather15} from './biomes15.mjs';
export function snowDepth19(seed,region,day,minute){
 const now=Math.max(0,day*1440+minute);let depth=0;
 for(let t=Math.max(0,now-1440);t<now;){const end=Math.min(now,(Math.floor(t/90)+1)*90);const w=regionalWeather15(seed,region,Math.floor(t/1440),t%1440);depth=Math.max(0,Math.min(1,depth+(end-t)*(w==='snow'?1/180:-meltRate25(region,Math.floor(t/1440)))));t=end;}
 return depth;
}
