export function caveLayout(seed){let s=seed>>>0;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);const cells=[[0,0],[0,-1],[0,-2]],keys=new Set(cells.map(c=>c.join(',')));while(cells.length<32){const [x,z]=cells[1+Math.floor(rnd()*(cells.length-1))];const [a,b]=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(rnd()*4)];const p=[x+a,z+b],k=p.join(',');if(Math.abs(p[0])>6||p[1]>0||p[1]<-9||keys.has(k))continue;keys.add(k);cells.push(p);}return cells;}

// Extend the legacy layout without moving existing mining deposits.
export function expandedCaveLayout(seed){
 const cells=caveLayout(seed), keys=new Set(cells.map(c=>c.join(',')));
 let s=(seed^0x9e3779b9)>>>0; const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const add=(x,z)=>{const k=[x,z].join(',');if(keys.has(k)||Math.abs(x)>9||z>0||z< -14)return false;keys.add(k);cells.push([x,z]);return true;};
 // Preserve all original wall boundaries, including ore-bearing walls, except one gateway.
 const original=new Set(keys); const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 const candidates=cells.slice(2).flatMap(([x,z])=>dirs.map(([a,b])=>[x+a,z+b])).filter(([x,z])=>z<=0&&!keys.has([x,z].join(','))&&dirs.filter(([a,b])=>original.has([x+a,z+b].join(','))).length===1);
 const gateway=candidates.filter(([x,z])=>z< -2).sort((a,b)=>a[1]-b[1])[0]; if(!gateway)return cells;
 add(...gateway); const start=cells.length-1; const target=52+Math.floor(rnd()*13);
 for(let t=0;t<4000&&cells.length<target;t++){const [x,z]=cells[start+Math.floor(rnd()*(cells.length-start))];const [a,b]=dirs[Math.floor(rnd()*4)];const nx=x+a,nz=z+b;if(dirs.some(([u,v])=>original.has([nx+u,nz+v].join(','))))continue;add(nx,nz);}
 return cells;
}
