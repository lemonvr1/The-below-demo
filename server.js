// THE BELOW – Demo 2 server: static files + authoritative WebSocket game rooms.
const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
const PUB=path.join(__dirname,'public');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.bin':'application/octet-stream','.json':'application/json'};
const srv=http.createServer((q,r)=>{
  let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
  if(p.startsWith('/vendor/three/')){
    const rel=p.slice('/vendor/three/'.length),root=path.join(__dirname,'node_modules','three'),f=path.resolve(root,rel);
    if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('Not found')}
    r.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':'public, max-age=86400'});return fs.createReadStream(f).pipe(r);
  }
  const f=path.join(PUB,path.normalize(p));
  if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('Not found');}
  r.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':p==='/'||p==='/index.html'?'no-store':'public, max-age=300'});fs.createReadStream(f).pipe(r);
});
const wss=new WebSocketServer({server:srv});
const rooms={};let uid=1,iid=1,cid=1;
const SPAWN=[[-2,0,-2],[2,0,-2],[-2,0,2],[2,0,2]];
const GEN=[-4,-4];
const KINDS={wanderer:{sp:2.2,cs:4.2,sight:25},screecher:{sp:3,cs:5,sight:35},brute:{sp:1.6,cs:3.6,sight:20},watcher:{sp:.8,cs:2,sight:60}};
const HP={wanderer:10,screecher:6,brute:30,watcher:20},CH={stun:4,net:3,flare:1,sidearm:12,ammo:0};
const WEAPONS=['stun','net','flare','sidearm'],ITEMTYPES=['food','water','medkit','fuel','stun','net','flare','sidearm','ammo','scrap','cloth','wood','tentkit','firekit'];
const POND=[30,-20];
const hf=(x,z)=>{const r=Math.hypot(x,z),k=Math.min(1,Math.max(0,(r-14)/26)),pd=Math.hypot(x-30,z+20),q=Math.min(1,Math.max(0,(pd-14)/12)),s=k*k*(3-2*k)*q*q*(3-2*q);return(Math.sin(x*.015)*Math.cos(z*.012)+Math.sin(x*.03+z*.02)*.5)*4*s};
const SURF=[[-1.25,1.25,-1.4,-.6],[-4.75,-3.85,1.65,3.35]];
const RECIPES=[{out:'medkit',need:{cloth:2,water:1}},{out:'ammo',need:{scrap:2}},{out:'tentkit',need:{cloth:3,wood:2}},{out:'firekit',need:{wood:3}}];
const rnd=(a,b)=>a+Math.random()*(b-a);
const ring=(a,b)=>{const t=rnd(0,6.283),r=rnd(a,b);return[Math.cos(t)*r,Math.sin(t)*r]};
const send=(ws,o)=>{if(ws.readyState===1)ws.send(JSON.stringify(o))};
const bcast=(r,o)=>{const s=JSON.stringify(o);for(const p of r.players.values())if(p.ws.readyState===1)p.ws.send(s)};
function code(){let c;do{c=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('')}while(rooms[c]);return c}
function mkItem(r,t,x,z,y=hf(x,z)+.3){const i={id:iid++,t,x,y,z,hd:null,hand:0,ch:CH[t]||0,born:r.day};r.items.set(i.id,i);return i}
function mkCreature(r,k,x,z){r.creatures.push({id:cid++,k,x,z,ry:0,st:'wander',tx:x,tz:z,cd:0,wait:0,noise:null,hp:HP[k],stun:0})}
function newRoom(mode){
  const c=code();
  const r={code:c,host:null,players:new Map(),items:new Map(),creatures:[],ff:false,mode,time:.35,weather:'clear',wt:rnd(150,300),fuel:100,door:false,wild:[],drops:[],camps:[],day:1};
  const L=['food','water','medkit','fuel','food','water','stun','net','flare','scrap','cloth','wood','scrap','cloth','wood'];for(let i=0;i<60;i++){const[x,z]=ring(12,75);mkItem(r,L[i%15],x,z)}
  mkItem(r,'food',0,-1,.95);mkItem(r,'water',.4,-1,.95);mkItem(r,'medkit',-.4,-1,.95);mkItem(r,'fuel',1,-1,.95);mkItem(r,'stun',-1,-1.1,.95);mkItem(r,'net',-.7,-.8,.95);mkItem(r,'flare',1.15,-1.2,.95);mkItem(r,'scrap',-3,2);mkItem(r,'scrap',-3,2.6);mkItem(r,'cloth',-3.2,1.2);mkItem(r,'cloth',-2.6,1.6);mkItem(r,'wood',-2.8,3);mkItem(r,'wood',-2.4,3.4);mkItem(r,'wood',-2,2.8);
  if(mode==='endless')['wanderer','screecher','brute','watcher'].forEach(k=>{const[x,z]=ring(40,80);mkCreature(r,k,x,z)});
  for(let i=0;i<10;i++){const[x,z]=ring(15,85);mkWild(r,i%3===0?'rabbit':'deer',x,z)}
  for(let i=0;i<8;i++){const[x,z]=ring(10,90);mkWild(r,'bird',x,z)}
  rooms[c]=r;return r;
}
function mkWild(r,k,x,z){r.wild.push({id:cid++,k,x,z,ry:0,tx:x,tz:z,wait:0})}
function dropHeld(r,p){for(const it of r.items.values())if(it.hd===p.id){const h=p.hands||[];it.x=h[it.hand*3]??p.pos[0];it.y=Math.max(.1,h[it.hand*3+1]??.3);it.z=h[it.hand*3+2]??p.pos[2];it.hd=null}}
function noise(r,x,z,rad){for(const c of r.creatures)if(Math.hypot(c.x-x,c.z-z)<rad&&c.st!=='chase')c.noise=[x,z]}
const dist2=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
function addPlayer(r,ws,name){
  const slot=r.players.size%4;
  const p={id:uid++,name:String(name||'Player').slice(0,16),ws,pos:[...SPAWN[slot]],rot:0,hands:[0,1,0,0,1,0],hits:0,dead:false,slot};
  r.players.set(p.id,p);if(!r.host)r.host=p.id;ws.P=p;ws.R=r;
  send(ws,{t:'joined',id:p.id,code:r.code,mode:r.mode,pos:p.pos,host:r.host});
}
function leave(ws){
  const r=ws.R,p=ws.P;if(!r||!p)return;
  dropHeld(r,p);r.players.delete(p.id);
  if(!r.players.size){delete rooms[r.code];return}
  if(r.host===p.id)r.host=r.players.keys().next().value;
}
function handle(ws,m){
  if(m.t==='create'){const r=newRoom(m.mode==='sandbox'?'sandbox':'endless');return addPlayer(r,ws,m.name)}
  if(m.t==='join'){
    const r=rooms[String(m.code||'').toUpperCase()];
    if(!r)return send(ws,{t:'err',m:'Room not found'});
    if(r.players.size>=4)return send(ws,{t:'err',m:'Room is full (4 players max)'});
    return addPlayer(r,ws,m.name);
  }
  const p=ws.P,r=ws.R;if(!p||!r)return;
  const power=r.fuel>0,sb=r.mode==='sandbox';
  if(m.t==='state'){
    if(Array.isArray(m.p)&&m.p.length===3&&m.p.every(Number.isFinite))p.pos=m.p;
    if(Number.isFinite(m.r))p.rot=m.r;
    if(Array.isArray(m.h)&&m.h.length===6&&m.h.every(Number.isFinite))p.hands=m.h;
  }else if(m.t==='grab'){
    const it=r.items.get(m.id);
    if(it&&!it.hd&&!p.dead&&p.hits<4&&Math.hypot(it.x-p.pos[0],it.z-p.pos[2])<4){it.hd=p.id;it.hand=m.hand?1:0}
  }else if(m.t==='drop'){
    const it=r.items.get(m.id);
    if(it&&it.hd===p.id){const h=p.hands,k=it.hand*3;it.hd=null;it.x=h[k];it.y=Math.max(.1,h[k+1]);it.z=h[k+2];noise(r,it.x,it.z,30)}
  }else if(m.t==='use'){
    const it=r.items.get(m.id);if(!it||it.hd!==p.id)return;
    if(WEAPONS.includes(it.t))return;
    if(it.t==='ammo'){const sd=[...r.items.values()].find(s=>s.hd===p.id&&s.t==='sidearm');if(!sd)return send(ws,{t:'toast',m:'Hold a sidearm in your other hand to reload'});sd.ch+=12;r.items.delete(it.id);return send(ws,{t:'used',type:'ammo'})}
    if(it.t==='food'){const age=r.day-it.born;if(age>=15)return send(ws,{t:'toast',m:'This food has rotted – inedible'});r.items.delete(it.id);return send(ws,{t:'used',type:'food',f:Math.max(.2,1-age/15)})}
    if(it.t==='tentkit'||it.t==='firekit'){
      const k=it.hand*3,x=p.hands[k],z=p.hands[k+2];
      if(Math.hypot(x,z)<18)return send(ws,{t:'toast',m:'Camps must be at least 18m from the bunker'});
      if(r.camps.length>=4)return send(ws,{t:'toast',m:'Too many camps in this world'});
      r.camps.push({id:cid++,t:it.t==='tentkit'?'tent':'fire',x,z,life:it.t==='firekit'?600:1e9});r.items.delete(it.id);return send(ws,{t:'used',type:'kit'})}
    if(it.t==='fuel'){
      if(dist2(p.pos,[GEN[0],0,GEN[1]])>4)return send(ws,{t:'toast',m:'Take fuel to the generator'});
      r.fuel=Math.min(100,r.fuel+40);
    }
    if(it.t==='medkit')p.hits=Math.max(0,p.hits-2);
    r.items.delete(it.id);send(ws,{t:'used',type:it.t});
  }else if(m.t==='fire'){
    const it=r.items.get(m.id);if(!it||it.hd!==p.id||!WEAPONS.includes(it.t)||!Array.isArray(m.d))return;
    if(it.ch<=0)return send(ws,{t:'toast',m:'Out of charge'});
    const k=it.hand*3,o=[p.hands[k],p.hands[k+1],p.hands[k+2]];
    let dx=+m.d[0]||0,dy=+m.d[1]||0,dz=+m.d[2]||0;const dl=Math.hypot(dx,dy,dz)||1;dx/=dl;dy/=dl;dz/=dl;
    it.ch--;noise(r,o[0],o[2],it.t==='sidearm'?60:25);
    if(it.t==='flare'){r.items.delete(it.id);dropSupply(r,o[0]+dx*35,o[2]+dz*35);return bcast(r,{t:'fx',a:o,b:[o[0]+dx*25,o[1]+dy*25+8,o[2]+dz*25],c:0xff7733})}
    const h=Math.hypot(dx,dz)||1,hx=dx/h,hz=dz/h;let tgt=null,bt=30;
    for(const c of r.creatures){const rx=c.x-o[0],rz=c.z-o[2],al=rx*hx+rz*hz,pp=Math.abs(rx*hz-rz*hx);if(al>0&&al<bt&&pp<1.3){bt=al;tgt=c}}
    let msg='';
    if(tgt){
      if(it.t==='stun'){if(tgt.k==='screecher'){tgt.stun=8;msg='Screecher silenced'}else msg='No effect'}
      else if(it.t==='net'){if(tgt.k==='wanderer'||tgt.k==='screecher'){tgt.stun=6;msg='Netted'}else msg='No effect'}
      else{tgt.hp-=5;msg='Hit';if(tgt.hp<=0){tgt.hp=HP[tgt.k];tgt.stun=tgt.k==='brute'?10:5;msg=tgt.k+' staggered'}}
    }
    send(ws,{t:'toast',m:(msg||'Missed')+' ('+it.ch+' left)'});
    bcast(r,{t:'fx',a:o,b:[o[0]+dx*bt,o[1]+dy*bt,o[2]+dz*bt],c:it.t==='stun'?0x66aaff:it.t==='net'?0x88ff88:0xffee88});
  }else if(m.t==='door'){
    if(Math.abs(p.pos[0])>6||Math.abs(p.pos[2])>7)return;
    if(!power)return send(ws,{t:'toast',m:'No power – door stays open'});
    r.door=!r.door;noise(r,0,5,35);
  }else if(m.t==='revive'){
    const t=r.players.get(m.id);
    if(t&&t!==p&&t.hits>=4&&t.hits<5&&dist2(t.pos,p.pos)<3.5)t.hits=2;
  }else if(m.t==='ff'){
    if(r.host===p.id)r.ff=!!m.on;
  }else if(m.t==='rtc'||m.t==='call'){
    const to=r.players.get(+m.to);if(!to||to===p)return;
    const o={t:m.t,from:p.id,k:typeof m.k==='string'?m.k.slice(0,12):undefined,d:m.d};
    if(Array.isArray(m.list))o.list=m.list.filter(Number.isInteger).slice(0,4);
    send(to.ws,o);
  }else if(m.t==='craft'){
    if(dist2(p.pos,[-4,0,2.5])>4)return;
    const on=[...r.items.values()].filter(i=>!i.hd&&i.y>.5&&i.x>-4.75&&i.x<-3.85&&i.z>1.65&&i.z<3.35);
    const wp=on.find(i=>WEAPONS.includes(i.t)&&i.t!=='flare'&&i.ch<CH[i.t]),sc=on.find(i=>i.t==='scrap');
    if(wp&&sc){r.items.delete(sc.id);wp.ch=CH[wp.t];return send(ws,{t:'toast',m:wp.t+' recharged'})}
    const cnt={};on.forEach(i=>cnt[i.t]=(cnt[i.t]||0)+1);
    const rc=RECIPES.find(q=>Object.entries(q.need).every(([k,n])=>cnt[k]===n)&&Object.keys(cnt).length===Object.keys(q.need).length);
    if(!rc)return send(ws,{t:'toast',m:'No recipe matches – see the sign on the wall'});
    for(const[k,n]of Object.entries(rc.need)){let left=n;for(const i of on)if(i.t===k&&left>0){r.items.delete(i.id);left--}}
    mkItem(r,rc.out,-4.3,2.5,.95);send(ws,{t:'toast',m:'Crafted '+rc.out});send(ws,{t:'crafted',what:rc.out});
  }else if(m.t==='sleep'){
    let spot=null,out=false;
    if(dist2(p.pos,[4,0,-3.5])<4.2)spot=[4,0,-3.5];else{const t=r.camps.find(c=>c.t==='tent'&&dist2(p.pos,[c.x,0,c.z])<4.2);if(t){spot=[t.x,0,t.z];out=true}}
    if(!spot)return send(ws,{t:'toast',m:'Go to your bed or a tent to sleep'});
    if([...r.players.values()].some(q=>!q.dead&&dist2(q.pos,spot)>10))return send(ws,{t:'toast',m:'All survivors must be near the bed or tent'});
    if(r.creatures.some(c=>c.st==='chase'||(out&&Math.hypot(c.x-spot[0],c.z-spot[2])<35)))return send(ws,{t:'toast',m:'Too dangerous to sleep right now'});
    {const nt=r.time+.25;if(nt>=1)r.day++;r.time=nt%1}
    r.fuel=Math.max(0,r.fuel-15);r.wt-=300;
    for(const c of r.creatures)if(Math.random()<.5){const[x,z]=ring(15,70);c.x=x;c.z=z}
    bcast(r,{t:'slept',h:6});
  }else if(sb){
    if(m.t==='spawn'){
      const x=p.pos[0]+rnd(-5,5),z=p.pos[2]+rnd(5,9);
      if(m.kind==='creature'&&KINDS[m.type])mkCreature(r,m.type,x,z);
      if(m.kind==='item'&&ITEMTYPES.includes(m.type))mkItem(r,m.type,x,z);
    }else if(m.t==='weather'&&['clear','rain','fog','storm'].includes(m.w)){r.weather=m.w;r.wt=300}
    else if(m.t==='heal'){p.hits=0;p.dead=false}
    else if(m.t==='days'){r.day+=Math.max(0,Math.min(30,+m.v||0))}
    else if(m.t==='time'&&Number.isFinite(m.v))r.time=((m.v%1)+1)%1;
    else if(m.t==='clear'){r.creatures=[]}
    else if(m.t==='supply'){dropSupply(r,p.pos[0]+rnd(-10,10),p.pos[2]+rnd(15,25))}
  }
}
function tick(r,dt){
  {const nt=r.time+dt/1200;if(nt>=1)r.day++;r.time=nt%1}
  r.fuel=Math.max(0,r.fuel-dt*.05);
  const power=r.fuel>0;if(!power)r.door=true;
  if(r.mode==='endless'||true){r.wt-=dt;if(r.wt<=0){r.weather=['clear','clear','rain','fog','storm'][Math.random()*5|0];r.wt=rnd(150,400)}}
  const night=r.time<.22||r.time>.78,bad=r.weather!=='clear';
  for(const c of r.creatures){
    const K=KINDS[c.k];c.cd=Math.max(0,c.cd-dt);
    if(c.stun>0){c.stun-=dt;c.st='stunned';continue}
    if(c.st==='stunned'){c.st='search';c.wait=3}
    let best=null,bd=1e9;
    for(const p of r.players.values()){
      if(p.dead||p.hits>=4)continue;
      const safe=power&&!r.door&&Math.abs(p.pos[0])<4.8&&Math.abs(p.pos[2])<4.8;
      if(safe)continue;
      const d=Math.hypot(p.pos[0]-c.x,p.pos[2]-c.z);if(d<bd){bd=d;best=p}
    }
    const sight=K.sight*(night?1.3:1)*(bad?.8:1);
    let sp=K.sp;
    if(best&&bd<sight){c.st='chase';c.tx=best.pos[0];c.tz=best.pos[2];sp=K.cs}
    else if(c.noise){c.st='investigate';[c.tx,c.tz]=c.noise;c.noise=null;c.wait=0}
    else if(c.st==='chase'){c.st='search';c.wait=4}
    if(c.st==='search'||c.st==='wander'||c.st==='investigate'){
      if(Math.hypot(c.tx-c.x,c.tz-c.z)<1.5){
        c.wait-=dt;
        if(c.wait<=0){c.st='wander';const[x,z]=ring(8,90);c.tx=x;c.tz=z;c.wait=rnd(2,6)}
        sp=0;if(c.st==='search')c.wait-=0;
      }
    }
    const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);
    if(d>.8&&sp>0){c.x+=dx/d*sp*dt;c.z+=dz/d*sp*dt;c.ry=Math.atan2(dx,dz)}
    if(best&&bd<1.6&&c.cd<=0){
      c.cd=2;best.hits++;send(best.ws,{t:'hit',hits:best.hits});
      if(best.hits>=4)dropHeld(r,best);
      if(best.hits>=5){best.dead=true;setTimeout(()=>{if(!r.players.has(best.id))return;best.hits=0;best.dead=false;best.pos=[...SPAWN[best.slot]];send(best.ws,{t:'respawn',pos:best.pos})},5000)}
    }
  }
}
function dropSupply(r,x,z){r.drops.push({id:cid++,x,z,y:70,landed:false,t:0});bcast(r,{t:'toast',m:'Supply drop incoming…'})}
function tick2(r,dt){
  for(let i=r.camps.length-1;i>=0;i--){const c=r.camps[i];c.life-=dt;if(c.life<=0)r.camps.splice(i,1)}
  for(const w of r.wild){
    let fx=0,fz=0,fl=0;
    for(const p of r.players.values()){const d=Math.hypot(w.x-p.pos[0],w.z-p.pos[2])||.1;if(d<(w.k==='rabbit'?9:12)){fx+=(w.x-p.pos[0])/d;fz+=(w.z-p.pos[2])/d;fl=1}}
    for(const c of r.creatures){const d=Math.hypot(w.x-c.x,w.z-c.z)||.1;if(d<18){fx+=(w.x-c.x)/d*2;fz+=(w.z-c.z)/d*2;fl=1}}
    const bird=w.k==='bird',sp=bird?3:w.k==='rabbit'?2:1.2;
    if(fl){const l=Math.hypot(fx,fz)||1,s=sp*(bird?2:4);w.x+=fx/l*s*dt;w.z+=fz/l*s*dt;w.ry=Math.atan2(fx,fz);continue}
    if(Math.hypot(w.tx-w.x,w.tz-w.z)<1.5){w.wait-=dt;if(w.wait<=0){w.wait=rnd(2,8);if(!bird&&Math.random()<.4){w.tx=POND[0]+rnd(-14,14);w.tz=POND[1]+rnd(-14,14)}else{const a=rnd(0,6.28),d=rnd(8,25);w.tx=w.x+Math.cos(a)*d;w.tz=w.z+Math.sin(a)*d}}}
    else{const dx=w.tx-w.x,dz=w.tz-w.z,d=Math.hypot(dx,dz);w.x+=dx/d*sp*dt;w.z+=dz/d*sp*dt;w.ry=Math.atan2(dx,dz)}
  }
  for(let i=r.drops.length-1;i>=0;i--){const d=r.drops[i];
    if(!d.landed){d.y-=6*dt;if(d.y<=0){d.y=0;d.landed=true;d.t=40;mkItem(r,'sidearm',d.x,d.z);mkItem(r,'ammo',d.x+.5,d.z);mkItem(r,'ammo',d.x-.5,d.z+.3);bcast(r,{t:'toast',m:'The supply crate has landed'})}}
    else{d.t-=dt;if(d.t<=0)r.drops.splice(i,1)}}
  for(const it of r.items.values()){if(it.hd)continue;const onS=it.y>.5&&SURF.some(s=>it.x>s[0]&&it.x<s[1]&&it.z>s[2]&&it.z<s[3]),fl=onS?.9:hf(it.x,it.z)+.12;if(it.y>fl+.01)it.y=Math.max(fl,it.y-3*dt)}
}
function snapshot(r){
  const hp=p=>p.hands;
  return {t:'snap',host:r.host,ff:r.ff,w:r.weather,time:r.time,fuel:Math.round(r.fuel),door:r.door,mode:r.mode,day:r.day,cp:r.camps.map(c=>[c.id,c.t,c.x,c.z]),
    players:[...r.players.values()].map(p=>({id:p.id,n:p.name,p:p.pos,r:p.rot,h:hp(p),hits:p.hits})),
    items:[...r.items.values()].map(i=>{
      if(i.hd){const p=r.players.get(i.hd);if(p){const k=i.hand*3;return[i.id,i.t,p.hands[k],p.hands[k+1],p.hands[k+2],i.hd,i.hand]}}
      return[i.id,i.t,i.x,i.y,i.z,null,0]}),
    cr:r.creatures.map(c=>[c.id,c.k,c.x,c.z,c.ry,c.st]),wl:r.wild.map(w=>[w.id,w.k,w.x,w.z,w.ry]),dr:r.drops.map(d=>[d.id,d.x,d.y,d.z])};
}
setInterval(()=>{for(const r of Object.values(rooms)){tick(r,.1);tick2(r,.1);bcast(r,snapshot(r))}},100);
wss.on('connection',ws=>{
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(m&&typeof m==='object')try{handle(ws,m)}catch(e){console.error(e)}});
  ws.on('close',()=>leave(ws));ws.on('error',()=>{});
});
const PORT=process.env.PORT||3000;
srv.listen(PORT,()=>console.log('THE BELOW running on port '+PORT));
