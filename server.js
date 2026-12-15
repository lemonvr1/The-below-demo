const rainReady45=import('./public/rainwater44.mjs'); let rain45; rainReady45.then(m=>rain45=m);
let power36;import('./public/power36.mjs').then(m=>power36=m);
let regenRules28;import('./public/regeneration28.mjs').then(m=>regenRules28=m);
const {validPosition,claimItem}=require('./consistency17.cjs');
let durability22;import('./public/durability22.mjs').then(m=>durability22=m);
let smelting22;import('./public/smelting22.mjs').then(m=>smelting22=m);
let mining22;import('./public/mining22.mjs').then(m=>mining22=m);
let loot55;const lootReady55=import('./public/loot55.mjs').then(m=>loot55=m);
let purifier42;const purifierReady42=import('./public/purifier42.mjs').then(m=>purifier42=m);
let campRules41;const campReady41=import('./public/camps41.mjs').then(m=>campRules41=m);
const express = require('express');
const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const crypto = require('crypto');
const path = require('path');

const app = express();
app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true, game: 'THE BELOW', sessions: sessions.size }));
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/multiplayer', maxPayload: 128 * 1024 });
const sessions = new Map();
const fs = require('fs');
const saveDir = process.env.BELOW_SAVE_DIR || path.join(__dirname,'saves');
function persistRoom(room){try{fs.mkdirSync(saveDir,{recursive:true});const file=path.join(saveDir,room.code+'.json');const world=JSON.parse(JSON.stringify(room.world));for(const v of world.vehicles25||[]){v.driver=null;v.passenger=null;}fs.writeFileSync(file+'.tmp',JSON.stringify({world}));fs.renameSync(file+'.tmp',file);}catch(e){console.error('World save failed',e.message);}}
function restoreRoom(code){if(!/^[A-F0-9]{6}$/.test(code))return null;try{const {world}=JSON.parse(fs.readFileSync(path.join(saveDir,code+'.json'),'utf8'));if(!world||!Array.isArray(world.items))return null;const room={code,hostId:null,players:new Map(),world};sessions.set(code,room);return room;}catch{return null;}}
setInterval(()=>{for(const room of sessions.values())persistRoom(room);},15000).unref();
let settlementRules40; const settlementReady40=import('./public/settlements40.mjs').then(m=>settlementRules40=m);
let survivorRules38;
const survivorReady38=import('./public/survivor-state38.mjs').then(m=>survivorRules38=m);
let layout9;const layoutReady9=import('./public/world-layout22.mjs').then(m=>layout9=m.layout);function treePositionsFor9(seed){const out=new Map(),{clear}=layout9(seed);let s=seed;const random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);for(let i=0;i<520;i++){const x=(random()-.5)*440,z=(random()-.5)*440;if(!clear(x,z))out.set(i,{x,z});}return out;}
function makeVehicles25(seed=903){const out=[];let id=0;for(const [x,z] of layout9(seed).cities.map(c=>[c.x,c.z]))for(const rz of [-28,0,28])for(const dx of [-30,-6,24]){if(id%10===0)out.push({id,x:x+dx,z:z+rz+(dx===-6?-1:1)*2.35,yaw:0,fuel:40,driver:null,passenger:null});id++;}return out;}
const code = () => crypto.randomBytes(3).toString('hex').toUpperCase();
const send = (ws, data) => { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); };
function snapshot(room) {
  return { type: 'snapshot', code: room.code, hostId: room.hostId, players: [...room.players.values()].map(p => ({ id:p.id, name:p.name, state:p.state })), world: room.world };
}
function broadcast(room, data, except) {
  for (const p of room.players.values()) if (p.ws !== except) send(p.ws, data);
}
function cancelSleep59(room){if(room.sleep59){room.sleep59=null;broadcast(room,{type:"sleep59",status:"cancel"});}}
setInterval(()=>{for(const room of sessions.values())if(room.sleep59&&Date.now()>=room.sleep59.until)cancelSleep59(room);},500).unref();
function leave(ws) {
  const room = sessions.get(ws.roomCode); if (!room) return;
  cancelSleep59(room);
  room.players.delete(ws.playerId);
  for(const v of room.world.vehicles25||[]){if(v.driver===ws.playerId)v.driver=null;if(v.passenger===ws.playerId)v.passenger=null;}broadcast(room,{type:'world-event',event:'vehicle25',data:room.world.vehicles25||[]});
  if (!room.players.size) {persistRoom(room);sessions.delete(room.code);}
  else {
    if (room.hostId === ws.playerId) room.hostId = room.players.keys().next().value;
    broadcast(room, { type:'player-left', id:ws.playerId, hostId:room.hostId });
  }
  ws.roomCode = null; ws.playerId = null;
}
wss.on('connection', ws => {
  ws.on('message', async raw => {
    await layoutReady9; await lootReady55; await survivorReady38; await settlementReady40; await campReady41; await purifierReady42; await rainReady45;
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'host' || msg.type === 'join') {

      let room;
      if (msg.type === 'host') {
        let id = code(); while (sessions.has(id)||fs.existsSync(path.join(saveDir,id+'.json'))) id = code();
        const seed=Number.isInteger(msg.worldSeed)&&msg.worldSeed>=0&&msg.worldSeed<=4294967295?msg.worldSeed:crypto.randomBytes(4).readUInt32LE();
        room = { code:id, hostId:null, players:new Map(), world:{ worldSeed:seed,loot55:loot55.makeLoot55(crypto.randomBytes(4).readUInt32LE(),seed), purifier42:purifier42.makePurifier(), rawWater42:{}, rainTank44:0, camps41:campRules41.makeCamps(), settlements40:settlementRules40.makeSettlements(seed), survivors38:survivorRules38.makeSurvivors(), items:[], removedItems:[], creatures:[], generator:false, fuel15:0, doors:{surface:true,deep:true}, friendlyFire:false, chapter:1, vehicles25:makeVehicles25(seed),farm27:Array.from({length:6},(_,id)=>({id,stage:0,remaining:0})) } };
        sessions.set(id, room);
      } else {const id=String(msg.code||'').toUpperCase();room=sessions.get(id)||restoreRoom(id);}
      if (!room) return send(ws, { type:'error', message:'Session not found. Check the code.' });
      if(msg.worldSeed!==(room.world.worldSeed??903))return send(ws,{type:"world-seed9",seed:room.world.worldSeed??903,code:room.code});
      if (ws.roomCode === room.code) return send(ws,{type:'joined',id:ws.playerId,code:room.code,hostId:room.hostId,snapshot:snapshot(room)});
      if (room.players.size >= 4) return send(ws, { type:'error', message:'This session is full (4 players maximum).' });
      if (ws.roomCode) leave(ws);
      const id = crypto.randomUUID();
      const player = { id, name:String(msg.name || 'Survivor').slice(0,18), ws, state:{ x:0,y:0,z:0,yaw:0,health:100,hunger:100,thirst:100,temp:37 } };
      cancelSleep59(room);
      room.players.set(id, player); if (!room.hostId) room.hostId = id;
      ws.roomCode = room.code; ws.playerId = id;
      send(ws, { type:'joined', id, code:room.code, hostId:room.hostId, snapshot:snapshot(room) });
      broadcast(room, { type:'player-joined', player:{ id, name:player.name, state:player.state } }, ws);
      return;
    }
    const room = sessions.get(ws.roomCode); if (!room || !ws.playerId) return;
    const player = room.players.get(ws.playerId); if (!player) return;
    if(msg.type==='perf-ping'){if(Number.isFinite(msg.stamp))send(ws,{type:'perf-pong',stamp:msg.stamp});return;}
    if(msg.type==='sleep59'){
      const now=Date.now(), v=player.state;
      if(msg.action==='start'&&!room.sleep59&&v.health>0&&Math.abs(v.y+6)<2&&[-5.8,5.8].some(x=>Math.hypot(v.x-x,v.z-24.5)<3))room.sleep59={yes:new Set(),until:now+30000};
      const vote=room.sleep59;if(!vote)return;
      if(msg.action==='no'||now>=vote.until){cancelSleep59(room);return;}
      if(!['start','yes'].includes(msg.action)||v.health<=0)return;
      vote.yes.add(player.id);
      if([...room.players.keys()].every(id=>vote.yes.has(id))){const e=room.world.environment||{day:1,minute:480,weather:'clear'};const next={...e,day:e.day+(e.minute>=360?1:0),minute:360};room.world.environment=next;room.sleep59=null;broadcast(room,{type:'sleep59',status:'done',environment:next});}else broadcast(room,{type:'sleep59',status:'vote',yes:vote.yes.size,total:room.players.size,approved:[...vote.yes]});return;
    }
    if (msg.type === 'state') {
      const s = msg.state || {};
      player.state.downed20=s.downed20===true&&s.health===0;
      for (const k of ['x','y','z','yaw','health','hunger','thirst','temp']) if (Number.isFinite(s[k])) player.state[k] = Math.max(-100000, Math.min(100000, s[k]));
      if(s.backpack===null||["school backpack","hiking backpack","military backpack"].includes(s.backpack))player.state.backpack=s.backpack;
      if(s.appearance30&&typeof s.appearance30==='object'){const a={};for(const k of ['skin','shirt','pants','hair'])if(Number.isInteger(s.appearance30[k])&&s.appearance30[k]>=0&&s.appearance30[k]<=0xffffff)a[k]=s.appearance30[k];player.state.appearance30=a;}
      if(s.phone22&&Array.isArray(s.phone22.p)&&s.phone22.p.length===3&&s.phone22.p.every(Number.isFinite)&&Array.isArray(s.phone22.q)&&s.phone22.q.length===4&&s.phone22.q.every(Number.isFinite)&&Math.hypot(s.phone22.p[0]-player.state.x,s.phone22.p[1]-player.state.y,s.phone22.p[2]-player.state.z)<4)player.state.phone22={visible:!!s.phone22.visible,light:!!s.phone22.light,p:s.phone22.p,q:s.phone22.q};if(s.pose&&JSON.stringify(s.pose).length<2000)player.state.pose=s.pose;
       broadcast(room, { type:'player-state', id:player.id, state:player.state }, ws);
    } else if (msg.type === 'world-event') {
      if(msg.event==='condition22'){const d=msg.data||{};if(!durability22||room.claims54?.get(d.id)!==player.id)return;room.world.conditions22||={};const rec=room.world.conditions22[d.id]||={condition22:100};if(d.repair){if(room.claims54.get(d.repair)!==player.id)return;room.claims54.delete(d.repair);rec.condition22=100;}else durability22.wearTool(rec);broadcast(room,{type:'world-event',event:'condition22',data:{id:d.id,condition22:rec.condition22}});return;}if(msg.event==='mining22'){if(!mining22||player.state.health<=0||room.world.items.length>=500)return;room.world.mining22||={};room.mineTimes22||=new Map();const now=Date.now();if(now-(room.mineTimes22.get(player.id)||0)<350)return;const r=mining22.mine(room.world.mining22,msg.data?.id,player.state,room.world.worldSeed??903);if(!r)return;room.mineTimes22.set(player.id,now);let item=null;if(r.complete){(room.world.regen28??={trees:{},ores:{}}).ores[msg.data.id]=(room.world.environment?.day||1)+10;item={id:crypto.randomUUID(),kind:r.d.kind,position:{x:r.d.x,y:-23.5,z:r.d.z}};room.world.items.push(item);}broadcast(room,{type:'world-event',event:'mining22',data:{state:room.world.mining22,item}});return;}
      if(msg.event==='circuits36'){if(!power36||room.hostId!==player.id)return;const state=room.world.circuits36=power36.normalizePower(room.world.circuits36);if(power36.togglePower(state,msg.data?.k,msg.data?.f))broadcast(room,{type:'world-event',event:'circuits36',data:state});return;}if(msg.event==='sandbox-power22'){if(room.hostId!==player.id)return;room.world.generator=msg.data?.on===true;room.world.fuel15=room.world.generator?600:0;broadcast(room,{type:'world-event',event:'generator',data:{enabled:room.world.generator,fuel:room.world.fuel15}});return;}if(msg.event==='loot55'){const id=msg.data?.id,p=loot55.lootSites(room.world.worldSeed??903)[id],v=player.state;if(!Number.isInteger(id)||!p||![v.x,v.y,v.z,v.health].every(Number.isFinite)||v.health<=0||Math.abs(v.y-p.y)>2||Math.hypot(v.x-p.x,v.z-p.z)>3)return;const r=loot55.openLoot55(room.world.loot55,id);if(!r)return;for(const item of r.items){room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}broadcast(room,{type:'world-event',event:'loot55',data:{state:room.world.loot55,actor:player.id,journal:r.journal}});return;}

      if(msg.event==='purifier42'){
        const a=msg.data?.action, p=player.state, w=room.world, id=player.id, site=purifier42.purifierSite, source=purifier42.waterSite;
        if(![p.x,p.y,p.z,p.health].every(Number.isFinite)||p.health<=0)return;
        const raw=w.rawWater42[id]||0, state=w.purifier42;
        let ok=false;
        if(a==='rain44'&&p.y>-2&&Math.hypot(p.x-source.x-3,p.z-source.z-.7)<3.5){const r=rain45.collectRain44(w.rainTank44,raw);w.rainTank44=r.amount;w.rawWater42[id]=r.carried;ok=r.ok;if(ok)broadcast(room,{type:'world-event',event:'rain45',data:w.rainTank44});}
        else if(a==='fill'&&p.y>-2&&Math.hypot(p.x-source.x,p.z-source.z)<3&&raw<4){w.rawWater42[id]=raw+1;ok=true;}
        else if(Math.abs(p.y-site.y)<2&&Math.hypot(p.x-site.x,p.z-site.z)<3){
          if(a==='deposit'&&raw>0&&purifier42.purifierAction(state,a,true)){w.rawWater42[id]=raw-1;ok=true;}
          else if(a==='start')ok=purifier42.purifierAction(state,a,w.generator&&w.fuel15>0);
          else if(a==='collect'&&purifier42.purifierAction(state,a,true)){ok=true;const item={id:crypto.randomUUID(),kind:'water',position:{x:site.x+1,y:site.y+.5,z:site.z}};w.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}
        }
        if(ok)broadcast(room,{type:'world-event',event:'purifier42',data:state});
        send(ws,{type:'world-event',event:'rawWater42',data:{count:w.rawWater42[id]||0,ok}});return;
      }
      if(msg.event==='camp41'){const d=msg.data||{},c=room.world.camps41.find(c=>c.id===d.id),p=campRules41.sites41[d.id];if(!c||!p||player.state.health<=0||player.state.y< -2)return;const x=p.x+(d.action==='loot'?-5:0),z=p.z+(d.action==='loot'?5:0);if(Math.hypot(player.state.x-x,player.state.z-z)>4||!campRules41.campAction(c,d.action))return;if(d.action==='loot'){const item={id:crypto.randomUUID(),kind:campRules41.campLoot[c.id],position:{x:p.x-4,z:p.z+5}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}broadcast(room,{type:'world-event',event:'camp41',data:room.world.camps41});return;}
      if(msg.event==='settlement40'){const n=room.world.settlements40.find(n=>n.id===msg.data?.id);if(!n||player.state.health<=0||Math.abs(player.state.y+19)>2||Math.hypot(player.state.x-n.x,player.state.z-n.z)>4)return;const r=settlementRules40.visitSettlement(n,Date.now());if(!r)return;broadcast(room,{type:'world-event',event:'settlement40',data:room.world.settlements40});if(r.reward){const item={id:crypto.randomUUID(),kind:r.reward,position:{x:n.x+1,y:player.state.y+.5,z:n.z}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}return;}
      if(msg.event==='survivor38'){const n=room.world.survivors38.find(n=>n.id===msg.data?.id);if(!n||player.state.health<=0||Math.hypot(player.state.x-n.x,player.state.z-n.z)>3.5||Math.abs(player.state.y-(n.status==='friendly'?(n.y??0):-6))>3)return;if(survivorRules38.interactSurvivor(room.world.survivors38,n.id,Date.now()))broadcast(room,{type:'world-event',event:'survivor38',data:room.world.survivors38});return;}
      if(msg.event==='farm27'){const d=msg.data||{},p=room.world.farm27?.[d.id];if(!p||!Number.isInteger(d.id)||p.stage!==d.stage||Math.abs(player.state.y+12)>2||Math.hypot(player.state.x-(-6+(p.id%3)*1.4),player.state.z-(25+Math.floor(p.id/3)*2))>3.5)return;if(p.stage===0){p.stage=1;p.rewatered=false;}else if(p.stage===1){p.stage=2;p.remaining=90;}else if(p.stage===4){p.stage=2;p.rewatered=true;}else if(p.stage===3){p.stage=0;p.rewatered=false;const item={id:crypto.randomUUID(),kind:'vegetables',position:{x:-6+(p.id%3)*1.4,y:-11.45,z:25+Math.floor(p.id/3)*2}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}else return;broadcast(room,{type:'world-event',event:'farm27',data:room.world.farm27});return;}
      if(msg.event==='cargo23'){const d=msg.data||{},v=room.world.vehicles25.find(v=>v.id===d.id),p=player.state;let ok=false;const cargo=v?(v.cargo23||=[]):[];const cap=v?.kind==='aircraft'?40:v?.kind==='truck'?30:12;if(v&&p.health>0&&p.y>=-1&&Math.hypot(p.x-v.x,p.z-v.z)<5&&!v.driver&&!v.passenger){const i=d.item;room.claims54||=new Map();if(d.action==='put'&&i&&typeof i.id==='string'&&typeof i.kind==='string'&&i.kind.length<=32&&!i.kind.includes('backpack')&&cargo.length<cap&&room.claims54.get(i.id)===player.id&&!room.world.vehicles25.some(w=>(w.cargo23||[]).some(j=>j.id===i.id))){cargo.push({id:i.id,kind:i.kind,condition22:durability22?.toolCondition(room.world.conditions22?.[i.id]||i)??100,contents:[]});room.claims54.delete(i.id);ok=true;}else if(d.action==='take'&&cargo.length&&room.world.items.length<500){const i=cargo.shift();const item={...i,position:{x:v.x,y:p.y+.4,z:v.z+2}};room.world.removedItems=room.world.removedItems.filter(id=>id!==i.id);room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});ok=true;}}const result={type:'world-event',event:'cargo23',data:{id:d.id,cargo,actor:player.id,ok}};if(ok){persistRoom(room);broadcast(room,result);}else send(ws,result);return;}
      if(msg.event==='vehicle-spawn21'){const d=msg.data||{},vs=room.world.vehicles25;if(![d.x,d.z].every(Number.isFinite)||Math.abs(d.x)>245||Math.abs(d.z)>245||Math.hypot(d.x-player.state.x,d.z-player.state.z)>6||player.state.y<0||vs.length>=24)return;const id=Math.max(35,...vs.map(v=>v.id))+1;vs.push({id,x:d.x,z:d.z,yaw:0,fuel:40,driver:null,passenger:null});broadcast(room,{type:'world-event',event:'vehicle-spawn21',data:vs});return;}if(msg.event==='vehicle25'){const d=msg.data||{},vs=room.world.vehicles25,v=vs.find(v=>v.id===d.id);if(!v)return;const id=player.id;if(d.action==='enter'){if(player.state.health<=0||Math.hypot(player.state.x-v.x,player.state.z-v.z)>5||vs.some(w=>w.driver===id||w.passenger===id))return;if(!v.driver)v.driver=id;else if(!v.passenger)v.passenger=id;else return;}else if(d.action==='exit'){if(v.driver===id)v.driver=null;else if(v.passenger===id)v.passenger=null;else return;}else if(d.action==='drive'){if(v.driver!==id||![d.x,d.z,d.yaw,d.fuel].every(Number.isFinite)||Math.abs(d.x)>245||Math.abs(d.z)>245||Math.hypot(d.x-v.x,d.z-v.z)>2||d.fuel>v.fuel||d.fuel<0)return;const now=Date.now();if(now-(v.lastDrive||0)<70)return;v.lastDrive=now;v.x=d.x;v.z=d.z;v.yaw=d.yaw;v.fuel=d.fuel;}else return;broadcast(room,{type:'world-event',event:'vehicle25',data:vs});return;}
      if(msg.event==='furnace22'){if(!smelting22)return;const d=msg.data||{},p=player.state,state=room.world.furnace22||=smelting22.freshFurnace();let r={ok:false};if(Math.abs(p.y+12)<2.5&&Math.hypot(p.x-6,p.z-35.5)<3.5){const input=d.action==='fuel'||d.action==='start';if(!input&&d.action==='collect'||input&&room.claims54?.get(d.id)===player.id){r=smelting22.furnaceAction(state,d.action,d.kind);if(r.ok&&input)room.claims54.delete(d.id);}}if(r.output){const item={id:crypto.randomUUID(),kind:r.output,position:{x:6,y:-11.5,z:34.5}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}broadcast(room,{type:'world-event',event:'furnace22',data:{state,actor:player.id,ok:r.ok}});return;}
      const allowed = ['pickup','spawn-item','spawn-creature','door','friendly-fire','chapter','interact','rescue','environment','build','creature-effect','creature-pose','clear-creatures','generator','station15','storage15','forage16','anomaly17','secret-unlock17','audio18','tree22','screech17','revive20'];
      if (!allowed.includes(msg.event)) return;
      if(msg.event==='revive20'){const target=room.players.get(msg.data?.id);if(!target||target===player||player.state.health<=0||!target.state.downed20||Math.hypot(target.state.x-player.state.x,target.state.y-player.state.y,target.state.z-player.state.z)>2.5)return;target.state.downed20=false;target.state.health=50;broadcast(room,{type:'player-state',id:target.id,state:target.state});broadcast(room,{type:'world-event',event:'revive20',data:{id:target.id}});return;}

      if(msg.event==='tree22'){const id=msg.data?.id,now=Date.now(),t=(room.treePositions9??=treePositionsFor9(room.world.worldSeed??903)).get(id);if(!t||id%5!==0||player.state.y< -1||Math.hypot(t.x-player.state.x,t.z-player.state.z)>3.5||now-(player.lastTree22||0)<350)return;room.world.trees22||={};const old=room.world.trees22[id]||0;if(old>=5)return;player.lastTree22=now;const hits=room.world.trees22[id]=old+1;if(hits===5)(room.world.regen28??={trees:{},ores:{}}).trees[id]=(room.world.environment?.day||1)+5;broadcast(room,{type:'world-event',event:'tree22',data:{id,hits,actor:player.id}});return;}
      if(msg.event==='screech17'){if(room.hostId!==ws.playerId)return;const c=room.world.creatures.find(c=>c.id===msg.data?.id&&c.kind==='screecher');const now=Date.now(),p=msg.data?.position;if(!c||now<(c.nextAlert17||0)||c.stunUntil>now||!p||![p.x,p.z].every(Number.isFinite)||Math.abs(p.x)>=245||Math.abs(p.z)>=245||Math.hypot(p.x-c.position.x,p.z-c.position.z)>8||room.world.creatures.filter(o=>!['deer','rabbit','brute'].includes(o.kind)).length>=8||room.world.creatures.length>=150)return;c.nextAlert17=now+18000;const d={id:crypto.randomUUID(),kind:'wanderer',position:{x:p.x,z:p.z}};room.world.creatures.push(d);broadcast(room,{type:'world-event',event:'screech17',data:{x:c.position.x,y:0,z:c.position.z}});broadcast(room,{type:'world-event',event:'spawn-creature',data:d});return;}
      if(msg.event==='audio18'){const d=msg.data||{},now=Date.now();if(!['foam','net','swing','chop','rustle'].includes(d.kind)||![d.x,d.y,d.z].every(Number.isFinite)||Math.hypot(d.x-player.state.x,d.z-player.state.z,d.y-player.state.y)>6||now-(player.lastAudio18||0)<150)return;player.lastAudio18=now;broadcast(room,{type:'world-event',event:'audio18',data:{kind:d.kind,x:d.x,y:d.y,z:d.z,actor:player.id}},ws);return;}
      if(msg.event==='anomaly17'){if(player.state.y>=-3||Math.abs(player.state.x-92)>=9||player.state.z>=-182||player.state.z< -202)return;player.state.health=0;broadcast(room,{type:'player-state',id:player.id,state:player.state});return;}
      if (['friendly-fire','chapter','environment'].includes(msg.event) && room.hostId !== ws.playerId) return send(ws,{type:'error',message:'Only the host can do that.'});
      if(msg.event==='build'){const b=msg.data;if(!b||!['floor','wall','door','roof','stairs','table','chair','shelf','sofa'].includes(b.kind)||![b.x,b.y,b.z].every(Number.isFinite))return;if(['table','chair','shelf','sofa'].includes(b.kind)&&!(Math.abs(b.x)<=6&&b.z>=25&&b.z<=35&&[-6,-12].includes(b.y)&&Math.hypot(b.x-player.state.x,b.z-player.state.z)<5&&Math.abs(b.y-player.state.y)<2))return;room.world.builds ||= [];if(room.world.builds.length>=500||room.world.builds.some(v=>v.id===b.id))return;room.world.builds.push(b);}
      if (msg.event === 'pickup') {const id=String(msg.data?.id||'');room.claims54||=new Map();const item=room.world.items.find(x=>x.id===id);if((item&&(!validPosition(item.position)||Math.hypot(item.position.x-player.state.x,item.position.y-player.state.y,item.position.z-player.state.z)>5))||!claimItem(room.world,room.claims54,id,player.id))return send(ws,{type:'world-event',event:'pickup-rejected',data:{id}});msg.data={id,actor:player.id};}
      if(msg.event==='forage16'){const c=room.world.creatures.find(c=>c.id===msg.data?.id&&['deer','rabbit'].includes(c.kind));if(!c||!c.position||![player.state.x,player.state.y,player.state.z,c.position.x,c.position.z].every(Number.isFinite)||player.state.y< -1||Math.hypot(c.position.x-player.state.x,c.position.z-player.state.z)>3)return send(ws,{type:'world-event',event:'forage-rejected',data:{}});if(Date.now()-(c.lastForage||0)<350)return;c.lastForage=Date.now();c.health=Math.max(0,(c.health??(c.kind==='rabbit'?2:4))-1);if(c.health>0){broadcast(room,{type:'world-event',event:'forage16',data:{id:c.id,health:c.health,actor:player.id}});return;}room.world.creatures=room.world.creatures.filter(x=>x!==c);const item={id:crypto.randomUUID(),kind:'raw food',position:{...c.position}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});msg.data={id:c.id,health:0,actor:player.id};}if(msg.event==='storage15'){const a=msg.data||{},defs={cabinet:[-7,36.35,32],drawer:[-6,30.65,12],crate:[-5.5,36.35,16]},d=Object.hasOwn(defs,a.id)?defs[a.id]:null,units=room.world.storage22||={cabinet:{open:false,items:room.world.storage15||[]},drawer:{open:false,items:[]},crate:{open:false,items:[]}};const u=d&&units[a.id];let ok=false;if(u&&Math.abs(player.state.y+5.5)<3&&Math.hypot(player.state.x-d[0],player.state.z-d[1])<3){if(a.action==='toggle'){u.open=!u.open;ok=true;}else if(a.action==='put'&&u.open&&typeof a.kind==='string'&&a.kind.length<=32&&u.items.length<d[2]){u.items.push(a.kind);ok=true;}else if(a.action==='take'&&u.open&&u.items.length){const item={id:crypto.randomUUID(),kind:u.items.shift(),position:{x:d[0],y:-5.6,z:d[1]+(a.id==='drawer'?1:-1)}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});ok=true;}}msg.data={units,actor:player.id,action:a.action,ok};}
      if(msg.event==='station15'){const reject=()=>send(ws,{type:'world-event',event:'grill-rejected',data:{}});if(Math.abs(player.state.y+12)>2.5||Math.hypot(player.state.x+5,player.state.z-33.5)>5)return reject();const g=room.world.grill15||{stage:0,until:0},now=Date.now(),a=msg.data?.action;const recipes={'raw food':['cooked food',10],salmon:['grilled salmon',8],vegetables:['roasted vegetables',6],'meal kit':['survivor stew',12],'potatoes':['roasted potatoes',8],'carrots':['roasted carrots',6],'onions':['roasted onions',6],'mushrooms':['mushroom stew',10],'rice':['rice bowl',10],'beans':['bean stew',12],'tomatoes':['tomato soup',8]};if(a==='start'&&!g.stage&&Object.hasOwn(recipes,msg.data?.ingredient)){g.ingredient=msg.data.ingredient;g.stage=1;g.until=now+recipes[g.ingredient][1]*1000;}else if(a==='flip'&&g.stage===1&&now>=g.until){g.stage=2;g.until=now+(recipes[g.ingredient]?.[1]||10)*1000;}else if(a==='collect'&&g.stage===2&&now>=g.until){g.stage=0;g.until=0;const item={id:crypto.randomUUID(),kind:recipes[g.ingredient]?.[0]||'cooked food',position:{x:-4,y:-11.6,z:33.5}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}else return reject();room.world.grill15=g;msg.data={...g,actor:player.id};}
      if(msg.event==='generator'){if(Math.hypot(player.state.x-6,player.state.z-26.5)>3.5||Math.abs(player.state.y+5.6)>3)return;room.world.fuel15=Math.min(600,(room.world.fuel15||0)+120);room.world.generator=true;msg.data={enabled:true,fuel:room.world.fuel15};}
      if(msg.event==='environment'){const d=msg.data;if(!d||!Number.isFinite(d.day)||!Number.isFinite(d.minute))return;msg.data={day:Math.max(1,Math.floor(d.day)),minute:Math.max(0,Math.min(1439,d.minute)),weather:['clear','rain','storm','fog','snow'].includes(d.weather)?d.weather:'clear',autoWeather22:d.autoWeather22!==false,season35:['spring','summer','autumn','winter'].includes(d.season35)?d.season35:null};room.world.environment=msg.data;}
      if (msg.event === 'spawn-item') {const d=msg.data||{};if(!validPosition(d.position)||room.world.items.length>=500)return;d.id=String(d.id||crypto.randomUUID()).slice(0,100);room.claims54||=new Map();if(room.world.items.some(x=>x.id===d.id))return;if(room.world.removedItems.includes(d.id)){if(!d.drop54||room.claims54.get(d.id)!==player.id)return;room.claims54.delete(d.id);room.world.removedItems=room.world.removedItems.filter(x=>x!==d.id);}if(room.world.items.length>=500)return;room.world.items.push({id:d.id,kind:String(d.kind||'supply').slice(0,32),position:d.position,condition22:d.condition22=durability22?.toolCondition(room.world.conditions22?.[d.id]||d)??100,contents:d.contents=String(d.kind).includes('backpack')?durability22?.bagRecords(d.contents,String(d.kind))||[]:[]});msg.data=d;}
      if (msg.event === 'spawn-creature') {const d=msg.data||{};if(d.natural18){if(room.hostId!==ws.playerId)return;if(d.kind==='screecher'&&room.world.creatures.filter(c=>c.kind==='screecher').length>=2)return;const monsters=room.world.creatures.filter(c=>!['deer','rabbit','brute'].includes(c.kind));if(d.kind==='brute'?room.world.creatures.some(c=>c.kind==='brute'):monsters.length>=6)return;}if(!['wanderer','stalker','screecher','brute','watcher','lurker','deer','rabbit'].includes(d.kind)||!d.position||![d.position.x,d.position.z].every(Number.isFinite)||room.world.creatures.length>=150)return;d.id=String(d.id||crypto.randomUUID()).slice(0,100);if(room.world.creatures.some(c=>c.id===d.id))return;if(['deer','rabbit'].includes(d.kind))d.health=d.kind==='rabbit'?2:4;room.world.creatures.push(d);msg.data=d;}
      if(msg.event==='clear-creatures'){if(room.hostId!==ws.playerId)return;room.world.creatures=room.world.creatures.filter(c=>['deer','rabbit'].includes(c.kind));}
      if(msg.event==='creature-pose'){if(room.hostId!==ws.playerId||!Array.isArray(msg.data))return;const out=[];for(const d of msg.data.slice(0,150)){const c=room.world.creatures.find(c=>c.id===d.id);if(!c||![d.x,d.z].every(Number.isFinite))continue;c.position={x:d.x,z:d.z};c.yaw=Number.isFinite(d.yaw)?d.yaw:0;out.push({...d,yaw:c.yaw});}broadcast(room,{type:'world-event',event:msg.event,data:out},ws);return;}
      if(msg.event==='creature-effect'){const d=msg.data||{},c=room.world.creatures.find(c=>c.id===d.id);const gear={'arcade blaster':12,'foam popper':12,'foam burst':18,'foam orb':24,'bat':15,'bladed bat':20,'sword':22,'machete':18,'knife':10,'net tool':0};if(!c||!Object.hasOwn(gear,d.kind)||['deer','rabbit'].includes(c.kind)||Date.now()-(player.lastEffect||0)<400)return;if(c.stunUntil>Date.now())return;player.lastEffect=Date.now();const dx=c.position.x-player.state.x,dz=c.position.z-player.state.z,dist=Math.hypot(dx,dz);if(dist>(d.kind.includes('foam')||d.kind==='arcade blaster'?10:5))return;const max={brute:400,watcher:150,wanderer:100,screecher:80,stalker:100}[c.kind]||100;c.health=c.kind==='stalker'?max:Math.max(c.kind==='brute'?1:0,(c.health??max)-gear[d.kind]);if(c.kind!=='brute'&&dist>.01){c.position.x+=dx/dist;c.position.z+=dz/dist;}if(c.kind==='brute'&&c.health===1)c.stunUntil=Date.now()+600000;else if(d.kind==='net tool')c.stunUntil=Date.now()+5000;msg.data={id:c.id,health:c.health,x:c.position.x,z:c.position.z,capture:d.kind==='net tool',stunUntil:c.stunUntil||0};if(c.health<=0)room.world.creatures=room.world.creatures.filter(o=>o!==c);}
      if(msg.event==='secret-unlock17'){if(msg.data?.code!=='5893'||Math.hypot(player.state.x-92,player.state.z+163)>5)return send(ws,{type:'error',message:'Shelter access denied'});room.world.doors.secret17=true;msg.data={actor:player.id};}if(msg.event==='door'&&!['surface','deep','farm','kitchen','crafting','medical','generator','storage','operations'].includes(msg.data?.door))return;
      if(msg.event==='door'&&['surface','deep'].includes(msg.data?.door)&&(!room.world.generator||room.world.fuel15<=0))return;
      if (msg.event === 'door') room.world.doors[String(msg.data?.door||'surface')] = !!msg.data?.open;
      if (msg.event === 'friendly-fire') room.world.friendlyFire = !!msg.data?.enabled;
      if (msg.event === 'chapter') room.world.chapter = Math.max(1,Math.min(5,Number(msg.data?.chapter)||1));
      broadcast(room, { type:'world-event', event:msg.event, data:msg.data, world:room.world });
    } else if (msg.type === 'signal') {
      if(msg.signal?.frame16&&(typeof msg.signal.frame16!=='string'||msg.signal.frame16.length>30000||Date.now()-(player.lastFrame16||0)<350))return;if(msg.signal?.frame16)player.lastFrame16=Date.now();const target = room.players.get(msg.to); if (target) send(target.ws,{type:'signal',from:ws.playerId,signal:msg.signal});
    } else if (msg.type === 'chat') {
      broadcast(room,{type:'chat',from:player.name,text:String(msg.text||'').slice(0,240)});
    }
  });
  ws.on('close', () => leave(ws));
});
setInterval(()=>{for(const room of sessions.values())for(const c of room.world.creatures){if(c.stunUntil&&c.stunUntil<=Date.now()){c.stunUntil=0;if(c.kind==='brute')c.health=400;broadcast(room,{type:'world-event',event:'creature-recover',data:{id:c.id,health:c.health}});}}},1000).unref();
const port = Number(process.env.PORT) || 3000;
server.listen(port, '0.0.0.0', () => console.log(`THE BELOW listening on ${port}`));

setInterval(()=>{for(const room of sessions.values()){if(!room.world.generator)continue;room.world.fuel15=Math.max(0,(room.world.fuel15||0)-(power36?power36.fuelRate(power36.normalizePower(room.world.circuits36)):1));broadcast(room,{type:"world-event",event:"generator",data:{enabled:room.world.fuel15>0,fuel:room.world.fuel15}});if(!room.world.fuel15){room.world.generator=false;broadcast(room,{type:'world-event',event:'generator',data:{enabled:false,fuel:0}});for(const door of ['surface','deep']){room.world.doors[door]=true;broadcast(room,{type:'world-event',event:'door',data:{door,open:true}});}}}},1000).unref();

setInterval(()=>{for(const room of sessions.values()){let changed=false;for(const p of room.world.farm27||[]){if(p.stage===2){p.remaining=Math.max(0,p.remaining-1);if(p.remaining<=45&&!p.rewatered){p.remaining=45;p.stage=4;}else if(!p.remaining)p.stage=3;changed=true;}}if(changed)broadcast(room,{type:'world-event',event:'farm27',data:room.world.farm27});}},1000).unref();

setInterval(()=>{if(!survivorRules38)return;for(const room of sessions.values()){const r=survivorRules38.tickSurvivors(room.world.survivors38,Date.now());if(r.changed)broadcast(room,{type:"world-event",event:"survivor38",data:room.world.survivors38});for(const reward of r.rewards){const item={...reward,id:crypto.randomUUID()};room.world.items.push(item);broadcast(room,{type:"world-event",event:"spawn-item",data:item});}}},1000).unref();

setInterval(()=>{if(!purifier42)return;for(const room of sessions.values()){const w=room.world;if(purifier42.purifierTick(w.purifier42,w.generator&&w.fuel15>0))broadcast(room,{type:"world-event",event:"purifier42",data:w.purifier42});}},1000).unref();

setInterval(()=>{if(!regenRules28)return;for(const room of sessions.values()){const w=room.world,d=w.environment?.day||1,r=w.regen28??={trees:{},ores:{}};const trees=regenRules28.regenerate(w.trees22??={},r.trees,d,5,5),ores=regenRules28.regenerate(w.mining22??={},r.ores,d,3,10);if(trees.length||ores.length)broadcast(room,{type:'world-event',event:'regen28',data:{trees,ores:w.mining22}});}},1000).unref();

setInterval(()=>{if(!rain45)return;for(const room of sessions.values()){const w=room.world,old=w.rainTank44||0;w.rainTank44=rain45.rainTick44(old,w.environment?.weather,1);if(w.rainTank44!==old)broadcast(room,{type:'world-event',event:'rain45',data:w.rainTank44});}},1000).unref();
