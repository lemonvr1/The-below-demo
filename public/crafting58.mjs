const bench='CRAFTING BENCH', medical='MEDICAL CRAFTING';
const entries=[
[bench,'school backpack',{'fabric bundle':2}],
[bench,'hiking backpack',{'fabric bundle':4,'wood plank':1}],
[bench,'military backpack',{'fabric bundle':6,'iron ingot':1}],
[bench,'binoculars',{'copper ingot':2,'iron ingot':1}],
[bench,'fishing pole',{'wood plank':2,'fabric bundle':1}],
[bench,'flashlight',{'copper ingot':1,'iron ingot':1}],
[bench,'repair kit',{'iron ingot':1,'fabric bundle':1}],
[medical,'medkit',{'medical materials':2,'fabric bundle':1}],
[bench,'meal kit',{'rice':1,'beans':1,'vegetables':1}],
[bench,'vegetables',{'carrots':1,'potatoes':1}],
];
export const expansion58=entries.map(([station,kind,materials])=>({station,kind,materials,solo58:true,cost:Object.entries(materials).map(([k,n])=>`${n} ${k.toUpperCase()}`).join(' + ')}));
export function plan58(materials,inventory,held=[]){const take=[],debit={};for(const [k,n] of Object.entries(materials)){const matching=held.filter(h=>h.kind===k).slice(0,n);take.push(...matching);const rest=n-matching.length;if((Number(inventory[k])||0)<rest)return null;debit[k]=rest;}return {take,debit};}
