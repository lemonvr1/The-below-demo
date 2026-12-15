function validPosition(p){return !!p&&['x','y','z'].every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<=100000);}
function claimItem(world,claims,id,actor){if(!id||id.length>100||claims.has(id)||world.removedItems.includes(id))return false;claims.set(id,actor);world.items=world.items.filter(x=>x.id!==id);world.removedItems.push(id);return true;}
module.exports={validPosition,claimItem};
