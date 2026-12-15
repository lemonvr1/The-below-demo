export const capacity44=12;
export function rainTick44(amount,weather,dt){return Math.min(capacity44,Math.max(0,amount)+(weather==='storm'?0.2:weather==='rain'?0.1:0)*Math.max(0,dt));}
export function collectRain44(amount,carried){return amount>=1&&carried<4?{amount:amount-1,carried:carried+1,ok:true}:{amount,carried,ok:false};}
