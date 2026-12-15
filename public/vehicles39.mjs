export function condition39(v){return Number.isFinite(v.condition39)?Math.max(0,Math.min(100,v.condition39)):v.working?100:0;}
export function repair39(v){v.condition39=Math.min(100,condition39(v)+50);v.working=v.condition39>=50;return v.working;}
export function wear39(v,dt){v.condition39=Math.max(0,condition39(v)-Math.max(0,dt)*.12);if(v.condition39===0)v.working=false;}
