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
const wss = new WebSocketServer({ server, path: '/multiplayer' });
const sessions = new Map();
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
        room = { code:id, hostId:null, players:new Map(), world:{ items:[], creatures:[], doors:{surface:false,deep:false}, friendlyFire:false, chapter:1 } };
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
      if(s.pose&&JSON.stringify(s.pose).length<2000)player.state.pose=s.pose;
       broadcast(room, { type:'player-state', id:player.id, state:player.state }, ws);
    } else if (msg.type === 'world-event') {
      const allowed = ['pickup','spawn-item','spawn-creature','door','friendly-fire','chapter','interact','rescue','environment','build'];
      if (!allowed.includes(msg.event)) return;
      if (['friendly-fire','chapter','environment'].includes(msg.event) && room.hostId !== ws.playerId) return send(ws,{type:'error',message:'Only the host can do that.'});
      if(msg.event==='build'){const b=msg.data;if(!b||!['floor','wall','door','roof'].includes(b.kind)||![b.x,b.y,b.z].every(Number.isFinite))return;room.world.builds ||= [];if(room.world.builds.length>=500)return;room.world.builds.push(b);}
      if (msg.event === 'pickup') room.world.items = room.world.items.filter(x => x.id !== msg.data?.id);
      if (msg.event === 'spawn-item') {const d=msg.data||{};if(!d.position||![d.position.x,d.position.z].every(Number.isFinite))return;d.id=String(d.id||crypto.randomUUID()).slice(0,100);room.world.items=room.world.items.filter(x=>x.id!==d.id);room.world.items.push({id:d.id,kind:String(d.kind||'supply').slice(0,32),position:d.position});msg.data=d;}
      if (msg.event === 'spawn-creature') {const d=msg.data||{};if(!['wanderer','stalker','screecher','brute','watcher','deer','rabbit'].includes(d.kind)||!d.position||![d.position.x,d.position.z].every(Number.isFinite)||room.world.creatures.length>=150)return;d.id=String(d.id||crypto.randomUUID()).slice(0,100);if(room.world.creatures.some(c=>c.id===d.id))return;room.world.creatures.push(d);msg.data=d;}
      if (msg.event === 'door') room.world.doors[String(msg.data?.door||'surface')] = !!msg.data?.open;
      if (msg.event === 'friendly-fire') room.world.friendlyFire = !!msg.data?.enabled;
      if (msg.event === 'chapter') room.world.chapter = Math.max(1,Math.min(5,Number(msg.data?.chapter)||1));
      broadcast(room, { type:'world-event', event:msg.event, data:msg.data, world:room.world });
    } else if (msg.type === 'signal') {
      const target = room.players.get(msg.to); if (target) send(target.ws,{type:'signal',from:ws.playerId,signal:msg.signal});
    } else if (msg.type === 'chat') {
      broadcast(room,{type:'chat',from:player.name,text:String(msg.text||'').slice(0,240)});
    }
  });
  ws.on('close', () => leave(ws));
});
const port = Number(process.env.PORT) || 3000;
server.listen(port, '0.0.0.0', () => console.log(`THE BELOW listening on ${port}`));
