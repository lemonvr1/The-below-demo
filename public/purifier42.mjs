export const purifierSite={x:-12,y:-6,z:35};
export const waterSite={x:-51,z:0};
export const makePurifier=()=>({raw:0,clean:0,remaining:0});
export function purifierAction(s,action,powered){
 if(action==='deposit'&&s.raw<8){s.raw++;return true;}
 if(action==='start'&&powered&&s.raw>0&&s.clean<8&&!s.remaining){s.raw--;s.remaining=12;return true;}
 if(action==='collect'&&s.clean>0){s.clean--;return true;}
 return false;
}
export function purifierTick(s,powered){if(!powered||!s.remaining)return false;if(--s.remaining===0)s.clean++;return true;}
