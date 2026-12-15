// Bounded grid search for fictional creature movement; collision callback is supplied by the world.
export function route56(start,goal,clear,{cell=0.8,budget=220}={}){
 const key=(x,z)=>`${x},${z}`, open=[{x:0,z:0,g:0,f:0,parent:null}], seen=new Map([[key(0,0),0]]);let best=open[0],bestD=Infinity;
 const point=(x,z)=>({x:start.x+x*cell,z:start.z+z*cell});
 const dist=p=>Math.hypot(p.x-goal.x,p.z-goal.z);
 const segment=(a,b)=>{for(let i=1;i<=4;i++)if(!clear(a.x+(b.x-a.x)*i/4,a.z+(b.z-a.z)*i/4))return false;return true;};
 if(dist(start)<32&&segment(start,goal)&&dist(start)<cell*2)return [goal];
 for(let n=0;n<budget&&open.length;n++){
 open.sort((a,b)=>b.f-a.f);const a=open.pop();if(a.g!==seen.get(key(a.x,a.z)))continue;const p=point(a.x,a.z),d=dist(p);if(d<bestD){best=a;bestD=d;}if(d<cell&&segment(p,goal)){best=a;break;}
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=a.x+dx,z=a.z+dz;if(Math.abs(x)>24||Math.abs(z)>24)continue;const q=point(x,z),g=a.g+Math.hypot(dx,dz)*cell,k=key(x,z);if(g>=(seen.get(k)??Infinity)||!segment(p,q))continue;if(dx&&dz&&(!clear(p.x+dx*cell,p.z)||!clear(p.x,p.z+dz*cell)))continue;seen.set(k,g);open.push({x,z,g,f:g+dist(q),parent:a});}
 }
 const path=[];for(let a=best;a.parent;a=a.parent)path.unshift(point(a.x,a.z));return path;
}
