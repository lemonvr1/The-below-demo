export const sites41=[{x:115,z:65},{x:-110,z:-65},{x:65,z:-125}];
export const makeCamps=()=>sites41.map((s,id)=>({id,lit:false,claimed:false}));
export function campAction(c,action){if(!c)return false;if(action==='fire'){c.lit=!c.lit;return true;}if(action==='loot'&&!c.claimed){c.claimed=true;return true;}return false;}
export const campLoot=['food','fuel','medkit'];
