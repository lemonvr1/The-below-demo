export function recognitionLabel(id,name,hostId,downed){return `${String(name||'PLAYER').slice(0,24)} #${String(id).slice(-6)}${id===hostId?' · HOST':''}${downed?' · DOWNED':''}`;}
