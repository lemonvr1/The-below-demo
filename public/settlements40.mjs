import {layout} from './world-layout22.mjs';
export const sites40=[{id:0,name:'Pine Haven',x:115,z:65},{id:1,name:'North Refuge',x:-110,z:-65}];
export function makeSettlements(seed=903){return layout(seed).settlements.map(s=>({...s,trust:0,stock:4,next:0}));}
export function visitSettlement(s,now){if(!s||now<s.next)return null;s.next=now+15000;s.trust=Math.min(5,s.trust+1);if(s.trust<2||s.stock<=0)return {reward:null};s.stock--;return {reward:['food','water','fuel','wood plank'][3-s.stock]};}
