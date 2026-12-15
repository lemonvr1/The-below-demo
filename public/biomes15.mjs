import {seasonalWeights25} from './seasons25.mjs';
// Seeded regional blend; no changes to shared tree IDs or collision geometry.
export const regions=['snow','forest','grassland','swamp'];
export function biomeWeights(seed,x,z){const p=(seed>>>0)%997/997*6.283;const a=x+22*Math.sin(z*.018+p),b=z+24*Math.cos(x*.016+p);const centers=[[0,-245],[-140,20],[150,70],[-65,190]];const w=centers.map(([cx,cz])=>Math.exp(-((a-cx)**2+(b-cz)**2)/5200));const sum=w.reduce((a,b)=>a+b,0);return w.map(v=>v/sum);}
export function biomeAt(seed,x,z){const w=biomeWeights(seed,x,z);return regions[w.indexOf(Math.max(...w))];}
export function density15(seed,x,z){return biomeWeights(seed,x,z).reduce((s,w,i)=>s+w*[.55,1,.25,.8][i],0);}
export function regionalWeather15(seed,region,day,minute){const slot=Math.floor((day*1440+minute)/90);let h=Math.imul((seed>>>0)^slot,2654435761)^Math.imul(regions.indexOf(region)+1,1597334677);h=Math.imul(h^(h>>>16),2246822519);const r=(h>>>0)/4294967296;const base={snow:[.48,.04,.08,.10],forest:[.45,.36,.08,.11],grassland:[.76,.15,.05,.04],swamp:[.24,.30,.08,.38]}[region]||[.7,.2,.05,.05];const weights=seasonalWeights25(region,day,base).slice(0,4);return r<weights[0]?'clear':r<weights[0]+weights[1]?'rain':r<weights[0]+weights[1]+weights[2]?'storm':r<weights.reduce((a,b)=>a+b,0)?'fog':'snow';}
