export function initPhone({getStats=()=>({}),getInventory=()=>({}),getDay=()=>1}={}) {
 const $=id=>document.getElementById(id);
 const body=$('phone-body');
 const apps=document.querySelectorAll('.phone-apps button');
 apps.forEach(b=>b.addEventListener('click',()=>{const s=getStats(),inv=getInventory(),a=b.dataset.app; body.textContent=a==='messages'?'SITE 09 CONTROL: No reply from surface command. Maintain radio silence.':a==='feed'?'FIELD FEED // Unconfirmed movement near the tree line. Travel in pairs.':a==='map'?'SITE 09 MAP // You are inside the primary shelter. Surface access is through the north security airlock.':a==='status'?`DAY ${getDay()} · HEALTH ${Math.round(s.health||100)} · HUNGER ${Math.round(s.hunger||100)} · THIRST ${Math.round(s.thirst||100)}`:`SUPPLIES · ${Object.entries(inv).map(([k,v])=>`${k.toUpperCase()}: ${v}`).join(' · ')}`;}));
 return {open(){ $('phone')?.classList.remove('hidden')},close(){ $('phone')?.classList.add('hidden') }};
}
