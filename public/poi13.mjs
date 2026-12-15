import {expandedCaveLayout} from './cave-layout22.mjs';
export function underground13(seed){const cells=expandedCaveLayout(seed), far=cells.slice(2).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);return ['RESEARCH LAB','ABANDONED MINE','ARCHIVE FACILITY'].map((name,i)=>({name,x:20+far[i][0]*6,z:-18+far[i][1]*6,cx:20+i*50,cz:-100,y:-40-i*8,w:i===0?36:24,d:i===0?30:18}));}
export function undergroundLoot13(seed){return underground13(seed).flatMap((p,i)=>{const out=[];for(let z=-p.d/2+3;z<p.d/2-2;z+=6)for(const x of [-p.w/2+2,p.w/2-2,-5,5])out.push({x:p.cx+x,z:p.cz+z,y:p.y+.98,underground:i});return out;});}
