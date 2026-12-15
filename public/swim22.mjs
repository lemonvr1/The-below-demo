export function swimHeight(y,depth,up,down,dt){const target=up?-.25:down?-depth:Math.max(-depth,-1.15);return Math.max(-depth,Math.min(0,y+Math.max(-1.6*dt,Math.min(2.4*dt,(target-y)*3*dt))));}
export function waterLook(biome){return biome==='swamp'?{color:0x394b32,density:.28}:biome==='forest'?{color:0x24564d,density:.15}:{color:0x16445d,density:.11};}
