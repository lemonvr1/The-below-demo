export const garments46=Object.freeze({'winter coat':{slot:'torso',warmth:8,offset:-.42},'wool hat':{slot:'head',warmth:3,offset:0},'warm trousers':{slot:'legs',warmth:5,offset:-.85},'winter boots':{slot:'feet',warmth:3,offset:-1.35}});
export function insulation46(worn={}){return Object.entries(worn||{}).reduce((n,[slot,k])=>n+(garments46[k]?.slot===slot?garments46[k].warmth:0),0);}
export function effective46(ambient,worn,swimming=false){return ambient+insulation46(worn)*(swimming?.25:1);}
export function fits46(kind,hand,head){const g=garments46[kind];return !!g&&Math.hypot(hand.x-head.x,hand.y-head.y-g.offset,hand.z-head.z)<.48;}
