import {garments46} from './clothing46.mjs';
export const clothingRecipes57=Object.keys(garments46).map(kind=>({station:'CRAFTING BENCH',kind,material:'fabric bundle',cost:'1 FABRIC BUNDLE',clothing57:true}));
export function fabricBonus57(seed,id){return ((Math.imul((seed^id)>>>0,2654435761)>>>0)%100)<45;}
