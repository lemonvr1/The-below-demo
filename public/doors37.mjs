export function doorProgress(value, open, dt, duration=0.85){const target=open?1:0;const step=Math.max(0,dt)/duration;return target>value?Math.min(target,value+step):Math.max(target,value-step);}
export function doorEase(p){return p*p*(3-2*p);}
