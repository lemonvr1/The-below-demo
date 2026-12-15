export function slotPosition(i){return {x:(i%4-1.5)*.085,y:.16-Math.floor(i/4)*.085,z:.19};}
export function nearestSlot(points,hand,radius=.065){let best=-1,d=radius;points.forEach((p,i)=>{const n=Math.hypot(p.x-hand.x,p.y-hand.y,p.z-hand.z);if(n<d){best=i;d=n;}});return best;}
export function takeSlot(contents,index){return Number.isInteger(index)&&index>=0&&index<contents.length?contents.splice(index,1)[0]:null;}
