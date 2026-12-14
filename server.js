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
const treePositions22=new Map();{let seed=903;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<260;i++){const x=(random()-.5)*440,z=(random()-.5)*440;if((Math.abs(x)<15&&z>5&&z<47)||Math.abs(x-(-55+12*Math.sin(z/35)))<5)continue;treePositions22.set(i,{x,z});}}
const code = () => crypto.randomBytes(3).toString('hex').toUpperCase();
const send = (ws, data) => { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); };
function snapshot(room) {
  return { type: 'snapshot', code: room.code, hostId: room.hostId, players: [...room.players.values()].map(p => ({ id:p.id, name:p.name, state:p.state })), world: room.world };
}
function broadcast(room, data, except) {
  for (const p of room.players.values()) if (p.ws !== except) send(p.ws, data);
}
function leave(ws) {
  const room = sessions.get(ws.roomCode); if (!room) return;
  room.players.delete(ws.playerId);
  if (!room.players.size) sessions.delete(room.code);
  else {
    if (room.hostId === ws.playerId) room.hostId = room.players.keys().next().value;
    broadcast(room, { type:'player-left', id:ws.playerId, hostId:room.hostId });
  }
  ws.roomCode = null; ws.playerId = null;
}
wss.on('connection', ws => {
  ws.on('message', raw => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'host' || msg.type === 'join') {

      let room;
      if (msg.type === 'host') {
        let id = code(); while (sessions.has(id)) id = code();
        room = { code:id, hostId:null, players:new Map(), world:{ items:[], removedItems:[], creatures:[], generator:false, fuel15:0, doors:{surface:false,deep:false}, friendlyFire:false, chapter:1 } };
        sessions.set(id, room);
      } else room = sessions.get(String(msg.code || '').toUpperCase());
      if (!room) return send(ws, { type:'error', message:'Session not found. Check the code.' });
      if (ws.roomCode === room.code) return send(ws,{type:'joined',id:ws.playerId,code:room.code,hostId:room.hostId,snapshot:snapshot(room)});
      if (room.players.size >= 4) return send(ws, { type:'error', message:'This session is full (4 players maximum).' });
      if (ws.roomCode) leave(ws);
      const id = crypto.randomUUID();
      const player = { id, name:String(msg.name || 'Survivor').slice(0,18), ws, state:{ x:0,y:0,z:0,yaw:0,health:100,hunger:100,thirst:100,temp:37 } };
      room.players.set(id, player); if (!room.hostId) room.hostId = id;
      ws.roomCode = room.code; ws.playerId = id;
      send(ws, { type:'joined', id, code:room.code, hostId:room.hostId, snapshot:snapshot(room) });
      broadcast(room, { type:'player-joined', player:{ id, name:player.name, state:player.state } }, ws);
      return;
    }
    const room = sessions.get(ws.roomCode); if (!room || !ws.playerId) return;
    const player = room.players.get(ws.playerId); if (!player) return;
    if (msg.type === 'state') {
      const s = msg.state || {};
      for (const k of ['x','y','z','yaw','health','hunger','thirst','temp']) if (Number.isFinite(s[k])) player.state[k] = Math.max(-100000, Math.min(100000, s[k]));
      if(s.backpack===null||["school backpack","hiking backpack","military backpack"].includes(s.backpack))player.state.backpack=s.backpack;
      if(s.pose&&JSON.stringify(s.pose).length<2000)player.state.pose=s.pose;
       broadcast(room, { type:'player-state', id:player.id, state:player.state }, ws);
    } else if (msg.type === 'world-event') {
      const allowed = ['pickup','spawn-item','spawn-creature','door','friendly-fire','chapter','interact','rescue','environment','build','creature-effect','creature-pose','clear-creatures','generator','station15','storage15','forage16','anomaly17','secret-unlock17','audio18','tree22'];
      if (!allowed.includes(msg.event)) return;
      if(msg.event==='tree22'){const id=msg.data?.id,now=Date.now(),t=treePositions22.get(id);if(!t||player.state.y< -1||Math.hypot(t.x-player.state.x,t.z-player.state.z)>3.5||now-(player.lastTree22||0)<350)return;room.world.trees22||={};const old=room.world.trees22[id]||0;if(old>=5)return;player.lastTree22=now;const hits=room.world.trees22[id]=old+1;broadcast(room,{type:'world-event',event:'tree22',data:{id,hits,actor:player.id}});return;}
      if(msg.event==='audio18'){const d=msg.data||{},now=Date.now();if(!['foam','net','swing','chop'].includes(d.kind)||![d.x,d.y,d.z].every(Number.isFinite)||Math.hypot(d.x-player.state.x,d.z-player.state.z,d.y-player.state.y)>6||now-(player.lastAudio18||0)<150)return;player.lastAudio18=now;broadcast(room,{type:'world-event',event:'audio18',data:{kind:d.kind,x:d.x,y:d.y,z:d.z,actor:player.id}},ws);return;}
      if(msg.event==='anomaly17'){if(Math.hypot(player.state.x-98,player.state.z+197)>25)return;player.state.health=0;broadcast(room,{type:'player-state',id:player.id,state:player.state});return;}
      if (['friendly-fire','chapter','environment'].includes(msg.event) && room.hostId !== ws.playerId) return send(ws,{type:'error',message:'Only the host can do that.'});
      if(msg.event==='build'){const b=msg.data;if(!b||!['floor','wall','door','roof'].includes(b.kind)||![b.x,b.y,b.z].every(Number.isFinite))return;room.world.builds ||= [];if(room.world.builds.length>=500)return;room.world.builds.push(b);}
      if (msg.event === 'pickup') {const id=String(msg.data?.id||'');if(!id)return;if(room.world.removedItems.includes(id)&&!room.world.items.some(x=>x.id===id))return send(ws,{type:"world-event",event:"pickup-rejected",data:{id}});msg.data={id,actor:player.id};room.world.items=room.world.items.filter(x=>x.id!==id);if(!room.world.removedItems.includes(id))room.world.removedItems.push(id);}
      if(msg.event==='forage16'){const c=room.world.creatures.find(c=>c.id===msg.data?.id&&['deer','rabbit'].includes(c.kind));if(!c||player.state.y< -1||Math.hypot(c.position.x-player.state.x,c.position.z-player.state.z)>3)return send(ws,{type:'world-event',event:'forage-rejected',data:{}});if(Date.now()-(c.lastForage||0)<350)return;c.lastForage=Date.now();c.health=Math.max(0,(c.health??(c.kind==='rabbit'?2:4))-1);if(c.health>0){broadcast(room,{type:'world-event',event:'forage16',data:{id:c.id,health:c.health,actor:player.id}});return;}room.world.creatures=room.world.creatures.filter(x=>x!==c);const item={id:crypto.randomUUID(),kind:'raw food',position:c.position};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});msg.data={id:c.id,health:0,actor:player.id};}if(msg.event==='storage15'){const a=msg.data||{},list=room.world.storage15||=[];if(Math.hypot(player.state.x+6,player.state.z-35)>4)return;if(a.action==='put'&&typeof a.kind==='string'&&a.kind.length<=32&&list.length<32)list.push(a.kind);else if(a.action==='take'&&list.length){const item={id:crypto.randomUUID(),kind:list.shift(),position:{x:-6,z:34}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}else return;msg.data=list;}
      if(msg.event==='station15'){const reject=()=>send(ws,{type:'world-event',event:'grill-rejected',data:{}});if(Math.hypot(player.state.x+13,player.state.z-33.5)>4)return reject();const g=room.world.grill15||{stage:0,until:0},now=Date.now(),a=msg.data?.action;if(a==='start'&&!g.stage){g.stage=1;g.until=now+10000;}else if(a==='flip'&&g.stage===1&&now>=g.until){g.stage=2;g.until=now+10000;}else if(a==='collect'&&g.stage===2&&now>=g.until){g.stage=0;g.until=0;const item={id:crypto.randomUUID(),kind:'cooked food',position:{x:-12,z:33.5}};room.world.items.push(item);broadcast(room,{type:'world-event',event:'spawn-item',data:item});}else return reject();room.world.grill15=g;msg.data={...g,actor:player.id};}
      if(msg.event==='generator'){if(Math.hypot(player.state.x-6,player.state.z-26.5)>3.5||Math.abs(player.state.y+5.6)>3)return;room.world.fuel15=Math.min(600,(room.world.fuel15||0)+120);room.world.generator=true;msg.data={enabled:true,fuel:room.world.fuel15};}
      if(msg.event==='environment')room.world.environment=msg.data;
      if (msg.event === 'spawn-item') {const d=msg.data||{};if(!d.position||![d.position.x,d.position.z].every(Number.isFinite))return;d.id=String(d.id||crypto.randomUUID()).slice(0,100);room.world.items=room.world.items.filter(x=>x.id!==d.id);room.world.items.push({id:d.id,kind:String(d.kind||'supply').slice(0,32),position:d.position,contents:d.contents=String(d.kind).includes('backpack')&&Array.isArray(d.contents)?d.contents.filter(x=>typeof x==='string'&&x.length<=32).slice(0,String(d.kind).startsWith('school')?4:String(d.kind).startsWith('hiking')?8:16):[]});msg.data=d;}
      if (msg.event === 'spawn-creature') {const d=msg.data||{};if(d.natural18){if(room.hostId!==ws.playerId)return;const monsters=room.world.creatures.filter(c=>!['deer','rabbit','brute'].includes(c.kind));if(d.kind==='brute'?room.world.creatures.some(c=>c.kind==='brute'):monsters.length>=12)return;}if(!['wanderer','stalker','screecher','brute','watcher','deer','rabbit'].includes(d.kind)||!d.position||![d.position.x,d.position.z].every(Number.isFinite)||room.world.creatures.length>=150)return;d.id=String(d.id||crypto.randomUUID()).slice(0,100);if(room.world.creatures.some(c=>c.id===d.id))return;if(['deer','rabbit'].includes(d.kind))d.health=d.kind==='rabbit'?2:4;room.world.creatures.push(d);msg.data=d;}
      if(msg.event==='clear-creatures'){room.world.creatures=room.world.creatures.filter(c=>['deer','rabbit'].includes(c.kind));}
      if(msg.event==='creature-pose'){if(room.hostId!==ws.playerId||!Array.isArray(msg.data))return;const out=[];for(const d of msg.data.slice(0,150)){const c=room.world.creatures.find(c=>c.id===d.id);if(!c||![d.x,d.z].every(Number.isFinite))continue;c.position={x:d.x,z:d.z};c.yaw=Number.isFinite(d.yaw)?d.yaw:0;out.push({...d,yaw:c.yaw});}broadcast(room,{type:'world-event',event:msg.event,data:out},ws);return;}
      if(msg.event==='creature-effect'){const d=msg.data||{},c=room.world.creatures.find(c=>c.id===d.id);const gear={'arcade blaster':12,'foam popper':12,'foam burst':18,'foam orb':24,'bat':15,'bladed bat':20,'sword':22,'machete':18,'knife':10,'net tool':0};if(!c||!Object.hasOwn(gear,d.kind)||['deer','rabbit'].includes(c.kind)||Date.now()-(player.lastEffect||0)<400)return;if(c.stunUntil>Date.now())return;player.lastEffect=Date.now();const dx=c.position.x-player.state.x,dz=c.position.z-player.state.z,dist=Math.hypot(dx,dz);if(dist>(d.kind.includes('foam')||d.kind==='arcade blaster'?10:5))return;const max={brute:400,watcher:150,wanderer:100,screecher:80,stalker:100}[c.kind]||100;c.health=c.kind==='stalker'?max:Math.max(c.kind==='brute'?1:0,(c.health??max)-gear[d.kind]);if(c.kind!=='brute'&&dist>.01){c.position.x+=dx/dist;c.position.z+=dz/dist;}if(c.kind==='brute'&&c.health===1)c.stunUntil=Date.now()+600000;else if(d.kind==='net tool')c.stunUntil=Date.now()+5000;msg.data={id:c.id,health:c.health,x:c.position.x,z:c.position.z,capture:d.kind==='net tool',stunUntil:c.stunUntil||0};if(c.health<=0)room.world.creatures=room.world.creatures.filter(o=>o!==c);}
      if(msg.event==='secret-unlock17'){if(msg.data?.code!=='5893'||Math.hypot(player.state.x-92,player.state.z+163)>5)return send(ws,{type:'error',message:'Shelter access denied'});room.world.doors.secret17=true;msg.data={actor:player.id};}if(msg.event==='door'&&msg.data?.door==='secret17')return;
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

setInterval(()=>{for(const room of sessions.values()){if(!room.world.generator)continue;room.world.fuel15=Math.max(0,(room.world.fuel15||0)-1);broadcast(room,{type:"world-event",event:"generator",data:{enabled:room.world.fuel15>0,fuel:room.world.fuel15}});if(!room.world.fuel15){room.world.generator=false;broadcast(room,{type:'world-event',event:'generator',data:{enabled:false,fuel:0}});for(const door of ['surface','deep']){room.world.doors[door]=true;broadcast(room,{type:'world-event',event:'door',data:{door,open:true}});}}}},1000).unref();
