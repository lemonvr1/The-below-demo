export const circuits=['operations','habitat','bunks','kitchen','medical','workshop','storage','recreation','corridor'];
export function normalizePower(value){return Object.fromEntries(circuits.map(k=>[k,{switch:value?.[k]?.switch!==false,breaker:value?.[k]?.breaker!==false}]));}
export function powered(state,k,on){return !!(on&&state[k]?.switch&&state[k]?.breaker);}
export function fuelRate(state){return .25+.75*circuits.filter(k=>powered(state,k,true)).length/circuits.length;}
export function togglePower(state,k,field){if(!circuits.includes(k)||!['switch','breaker'].includes(field))return false;state[k][field]=!state[k][field];return true;}
