export const furnaceSite={x:6,y:-12,z:35.5};
export const recipes={'iron ore':'iron ingot','copper ore':'copper ingot','gold ore':'gold ingot'};
export function freshFurnace(){return {fuel:0,output:null,until:0};}
export function furnaceAction(s,action,kind,now=Date.now()){
 if(action==='fuel'&&kind==='coal'&&s.fuel<8){s.fuel++;return {ok:true};}
 if(action==='start'&&Object.hasOwn(recipes,kind)&&s.fuel>0&&!s.output){s.fuel--;s.output=recipes[kind];s.until=now+12000;return {ok:true};}
 if(action==='collect'&&s.output&&now>=s.until){const output=s.output;s.output=null;s.until=0;return {ok:true,output};}
 return {ok:false};
}
