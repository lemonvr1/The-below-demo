const kinds=['wanderer','stalker','screecher','watcher'];
const profiles={clear:[1,1,1,1,1,1],rain:[1.5,3,1,1,1,.75],fog:[1.4,1,3,1,3,.65],storm:[1.6,1,1,4,1,.4],snow:[.45,1,1,1,1,.35]};
export function ecosystemProfile(weather){const [rate,...rest]=profiles[weather]||profiles.clear;return {rate,weights:rest.slice(0,4),wildlife:rest[4]};}
export function chooseCreature(weather,r=Math.random(),allowScreecher=true){const {weights}=ecosystemProfile(weather);if(!allowScreecher)weights[2]=0;let n=Math.max(0,Math.min(.999999,r))*weights.reduce((a,b)=>a+b,0);for(let i=0;i<4;i++){n-=weights[i];if(n<0)return kinds[i];}return kinds[3];}
