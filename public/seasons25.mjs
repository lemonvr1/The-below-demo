export const seasons25=['spring','summer','autumn','winter'];
let override35=null;
export function setSeason35(value){override35=seasons25.includes(value)?value:null;return override35;}
export function getSeason35(){return override35;}
export function season25(day){if(override35)return override35;return seasons25[Math.floor((Math.max(1,Math.floor(day))-1)/10)%4];}
export function seasonalWeights25(region,day,base){const season=season25(day);const factors={spring:[.9,1.5,1.1,1.1,.45],summer:[1.4,.7,1.3,.65,.15],autumn:[.8,1.3,1.1,1.6,.7],winter:[.75,.35,.65,1.1,2.5]}[season];const w=[...base,Math.max(0,1-base.reduce((a,b)=>a+b,0))];if(season==='winter'&&region!=='snow')w[4]=.25;const scaled=w.map((v,i)=>v*factors[i]);const sum=scaled.reduce((a,b)=>a+b,0);return scaled.map(v=>v/sum);}
export function meltRate25(region,day){return (region==='snow'?1/900:1/120)*({spring:1.2,summer:2,autumn:.8,winter:.2}[season25(day)]);}
