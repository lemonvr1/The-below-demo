const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function ambient40({season='spring',minute=720,weather='clear',biome='',sheltered=false,swimming=false}={}){
 if(sheltered)return 19;
 const base=({spring:16,summer:27,autumn:11,winter:0})[season]??16;
 const daily=5*Math.cos((minute-900)*Math.PI/720);
 const offset=({rain:-3,storm:-5,fog:-2,snow:-7})[weather]??0;
 return Math.round((base+daily+offset+(biome==='snow'?-8:0)+(swimming?-5:0))*10)/10;
}
export function body40(body,ambient,dt,swimming=false){
 const target=clamp(37+(ambient<10?(ambient-10)*.09:ambient>30?(ambient-30)*.08:0),34,39);
 return body+(target-body)*(1-Math.exp(-Math.max(0,dt)/(swimming?65:180)));
}
export function thermal40(body){return body<36?'COLD':body>38?'HOT':'NORMAL';}
