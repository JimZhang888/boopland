'use strict';
// A reference input player, kept separate from the engine. It never writes
// positions, inventory, room progress or victory: only public step() inputs.
const E = require('./engine.js');
function steer(p, x) {
  const dx=x-p.x, a=p.grounded?1500:620;
  const desired=Math.sign(dx)*Math.sqrt(2*a*Math.max(0,Math.abs(dx)-.7));
  if(p.vx>desired+3)return -1;
  if(p.vx<desired-3)return 1;
  return 0;
}
function runUntil(s, input, done, max=720) {
  for(let i=0;i<max;i++) { E.step(s,typeof input==='function'?input(s):input);if(done(s))return i+1; }
  throw Error(`Input timed out in room ${s.room+1} at ${JSON.stringify(s.player)}; seals=${s.rooms[s.room].seals}, switches=${s.rooms[s.room].switches}`);
}
function settle(s,x,top) {
  const id=s.room;
  return runUntil(s,()=>({move:steer(s.player,x)}),()=>s.room!==id||s.won||s.player.grounded&&Math.abs(s.player.x-x)<2&&Math.abs(s.player.vx)<9&&(top===undefined||Math.abs(s.player.y-(top-E.R))<1));
}
function jump(s,type,x,top) {
  if(!s.player.grounded)throw Error('Launch must be on a surface');
  E.step(s,{type,place:true});
  if(!s.bomb)throw Error('Bomb placement failed');
  E.step(s,{blast:true});
  return settle(s,x,top);
}
function solveRoom(s, collectStamp=false) {
  const id=s.room, room=E.ROOMS[id], start=s.frames;
  runUntil(s,{},()=>s.player.grounded,40);
  for(const [action,x,top] of room.route) {
    if(action==='walk')settle(s,x);
    else if(action==='gustLeft') {
      // Place facing left, then step behind the nozzle before remote firing.
      E.step(s,{move:-1});E.step(s,{type:'gust',place:true});
      if(!s.bomb)throw Error('Gust placement failed');
      settle(s,x+48,top);E.step(s,{blast:true});settle(s,x,top);
    } else {
      if(action==='gust'&&s.player.facing!==1)E.step(s,{move:1});
      jump(s,action,x,top);
    }
    if(s.room!==id||s.won)return {room:id,frames:s.frames-start,deaths:s.deaths,stamps:E.stats(s).stamps};
    const lastPlatform=room.platforms.at(-1);
    if(collectStamp&&!s.rooms[id].stamp&&x===lastPlatform.x+lastPlatform.w/2&&top===lastPlatform.y){jump(s,'pop',room.stamp.x,top);settle(s,x,top);}
  }
  if(!E.ready(s))throw Error(`Room ${id+1} not ready: ${JSON.stringify(s.rooms[id])}`);
  // The exit is at ground level. Walk off the last ledge and through it.
  runUntil(s,{move:1},()=>s.room!==id||s.won,1200);
  return {room:id,frames:s.frames-start,deaths:s.deaths,stamps:E.stats(s).stamps};
}
module.exports={steer,runUntil,settle,jump,solveRoom};
if(require.main===module){const s=E.create(123456);for(let i=0;i<E.ROOMS.length;i++){console.log(solveRoom(s));}console.log({won:s.won,...E.stats(s),seconds:s.frames*E.DT});}
