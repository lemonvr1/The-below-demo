// Recessed station with a gradual approach and blended terrain shoulders.
export function railDepth50(x,z){if(Math.abs(x)>7||z< -15||z>15)return null;const depth=z<=6?-5:-5*(15-z)/9;return depth+Math.max(0,Math.abs(x)-5)*3;}
