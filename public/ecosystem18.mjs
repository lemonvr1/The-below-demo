import {expandedCaveLayout} from './cave-layout22.mjs';
export function ecosystemLayout(seed){let s=(seed^0x18acfe)>>>0;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);return expandedCaveLayout(seed).slice(2).map(([i,j],k)=>({x:20+i*6,z:-18+j*6,pool:(k+2)%4===0,side:r()<.5?-1:1,phase:r()*Math.PI*2,scale:.7+r()*.6}));}
