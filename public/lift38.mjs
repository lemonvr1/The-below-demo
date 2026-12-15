export function liftStep(y,target,dt,powered){if(!powered)return y;const delta=target-y;return y+Math.sign(delta)*Math.min(Math.abs(delta),Math.max(0,dt)*1.5);}
