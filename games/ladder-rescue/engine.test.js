'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const levels = require('./levels.js');
function fixture(map, extras = {}) {
  return { id: 1, map, start: { x: 1, y: 1 }, exit: { x: 1, y: 1 }, gold: [{ x: 5, y: 1 }], guards: [], guardPeriod: 4, grace: 0, ...extras };
}
function steps(s, count, action = 'wait') { for (let i = 0; i < count; i++) s = E.step(s, action); return s; }
const room = ['#######','#.....#','#.....#','#BBBBB#','#.....#','#######'];

test('gravity is compulsory and does not permit air steering', () => {
  let s = E.createState(fixture(room)); s = E.step(s, 'right');
  assert.deepEqual([s.player.x, s.player.y], [1, 2]);
  s = E.step(s, 'right'); assert.deepEqual([s.player.x, s.player.y], [2, 2]);
});
test('ladders support a stationary player and allow both directions', () => {
  const s = E.createState(fixture(['#######','#H....#','#H....#','#HBBBB#','#H....#','#######']));
  assert.equal(E.mode(s,s.player),'ladder');
  assert.equal(steps(s,8).player.y,1);
  const down = E.step(s,'down'); assert.equal(down.player.y,2);
  assert.equal(steps(down,2,'up').player.y,1);
});
test('bars suspend horizontally; down releases into gravity', () => {
  let s = E.createState(fixture(['#######','#---..#','#.....#','#.....#','#######']));
  assert.equal(steps(s,4).player.y,1);
  s = E.step(s,'right'); assert.equal(s.player.x,2);
  s = steps(s,2,'down'); assert.equal(s.player.y,2);
  s = E.step(s,'left'); assert.deepEqual([s.player.x,s.player.y],[2,3]);
});
test('digging is diagonal, requires support and cannot break bedrock or a ladder', () => {
  let s = E.createState(fixture(room,{start:{x:3,y:2}}));
  const original = JSON.stringify(s);
  s = E.step(s,'digLeft'); assert.deepEqual(s.holes,[{x:2,y:3,left:E.HOLE_TICKS}]);
  assert.equal(JSON.stringify(E.createState(fixture(room,{start:{x:3,y:2}}))), original);
  assert.equal(E.step(E.createState(fixture(room)),'digRight').holes.length,0);
  const rock = E.createState(fixture(['#######','#.....#','#######']));
  assert.equal(E.step(rock,'digRight').holes.length,0);
  const ladder = E.createState(fixture(['#######','#.H...#','#BBBBB#','#######']));
  assert.equal(E.step(ladder,'digRight').holes.length,0);
});
test('holes refill at the exact lifetime and restart resets every counter', () => {
  let s = E.step(E.createState(fixture(room,{start:{x:3,y:2}})),'digLeft');
  const fresh = E.snapshot(E.restart(s));
  s = steps(s,E.HOLE_TICKS - 1); assert.equal(s.holes.length,1);
  s = E.step(s); assert.equal(s.holes.length,0); assert.equal(E.tile(s,2,3),'B');
  assert.deepEqual(E.snapshot(E.restart(s)),fresh);
  assert.equal(fresh.tick,0); assert.deepEqual(fresh.holes,[]);
});
test('a player can climb out of a hole, or be buried if they wait', () => {
  let s = E.createState(fixture(room,{start:{x:2,y:2}})); s.holes=[{x:2,y:3,left:6}];
  s = E.step(s); assert.equal(s.player.y,3); assert.equal(E.mode(s,s.player),'hole');
  const escaped = E.step(s,'up'); assert.equal(escaped.player.y,2);
  s = steps(s,5); assert.equal(s.status,'lost'); assert.equal(s.reason,'buried');
});
test('guard falls into a pit, is harmless when trapped, then escapes before refill', () => {
  let s = E.createState(fixture(room,{start:{x:5,y:2},guards:[{x:2,y:2}]}));
  s.holes=[{x:2,y:3,left:E.HOLE_TICKS}]; s = E.step(s);
  assert.equal(s.guards[0].y,3); assert.equal(s.guards[0].trapped,E.TRAP_TICKS);
  s = steps(s,E.TRAP_TICKS); assert.equal(s.guards[0].trapped,0); assert.equal(s.guards[0].y,2);
  assert.equal(s.holes.length,1); assert.ok(s.guards[0].immune > 0);
  s = E.step(s); assert.notEqual(s.guards[0].x,2);
});
test('a trapped guard supports the player crossing overhead', () => {
  let s = E.createState(fixture(room,{start:{x:2,y:2},guards:[{x:2,y:2}]}));
  s.holes=[{x:2,y:3,left:60}]; s.guards[0].y=3; s.guards[0].trapped=20;
  s=E.step(s); assert.equal(s.status,'running'); assert.equal(s.player.y,2);
});
test('a buried guard respawns at its own home after a visible delay', () => {
  let s = E.createState(fixture(room,{start:{x:5,y:2},guards:[{x:1,y:2}]}));
  s.holes=[{x:2,y:3,left:1}]; Object.assign(s.guards[0],{x:2,y:3,trapped:20});
  s=E.step(s); assert.equal(s.guards[0].x,1); assert.equal(s.guards[0].y,2); assert.equal(s.guards[0].respawn,17);
});
test('each treasure counts once; the exit only wins after all treasure is collected', () => {
  const map=['#######','#.....#','#######'];
  let s=E.createState(fixture(map,{gold:[{x:3,y:1}]}));
  s=E.step(s); assert.equal(s.status,'running');
  s=steps(s,3,'right'); assert.equal(s.gold.length,0);
  s=steps(s,3,'wait'); assert.equal(s.gold.length,0); assert.equal(s.status,'running');
  s=steps(s,4,'left'); assert.equal(s.status,'won');
  assert.strictEqual(E.step(s,'right'),s);
});
test('guard contact loses, retries reset gold and rescue retains it with a finite shield', () => {
  let s=E.createState(fixture(['#######','#.....#','#######'],{guards:[{x:2,y:1}],gold:[{x:1,y:1},{x:5,y:1}]}));
  s=E.step(s); assert.equal(s.gold.length,1); assert.equal(s.status,'lost');
  assert.equal(E.restart(s).gold.length,2);
  const n=E.rescue(s); assert.equal(n.status,'running'); assert.equal(n.gold.length,1); assert.equal(n.player.shield,35); assert.equal(n.rescues,1); assert.equal(n.holes.length,0);
  assert.strictEqual(E.rescue(n),n);
});
test('snapshots resume exactly and reject corrupt coordinates, gold and counters', () => {
  let s=steps(E.createState(levels[0]),12,'right'); const data=E.snapshot(s);
  const r=E.restore(data,levels); assert.ok(r); assert.deepEqual(E.snapshot(r),data);
  assert.deepEqual(E.snapshot(steps(r,12,'left')),E.snapshot(steps(s,12,'left')));
  for (const bad of [null,{}, {...data,level:999}, {...data,tick:NaN}, {...data,gold:['999,1']}, {...data,player:{...data.player,x:-1}}, {...data,holes:[{x:1,y:1,left:30}]}, {...data,status:'won'}, {...data,guards:[{}]}]) assert.equal(E.restore(bad,levels),null);
});

test('buried and won snapshots survive reload; rescue is only available after a loss',()=>{
  const level=fixture(room,{start:{x:2,y:2}});
  let s=E.createState(level);s.holes=[{x:2,y:3,left:2}];s=steps(s,2);
  assert.equal(s.reason,'buried');const restored=E.restore(E.snapshot(s),[level]);assert.ok(restored);assert.equal(restored.status,'lost');assert.equal(E.rescue(restored).status,'running');
  const wonLevel=fixture(['#######','#.....#','#######'],{gold:[]});const won=E.step(E.createState(wonLevel));
  assert.equal(won.status,'won');assert.ok(E.restore(E.snapshot(won),[wonLevel]));assert.strictEqual(E.rescue(won),won);
});
test('guard contact wins precedence over an open exit; crossing into a guard cannot skip collision',()=>{
  const level=fixture(['#######','#.....#','#######'],{start:{x:1,y:1},exit:{x:2,y:1},gold:[],guards:[{x:2,y:1}]});
  const s=E.step(E.createState(level),'right');assert.equal(s.status,'lost');assert.equal(s.reason,'caught');
});
test('bottom-floor traps stay inside the board, can be escaped and serialize correctly',()=>{
  let s=E.createState(levels[0]);s=E.step(s,'digLeft');assert.equal(s.holes[0].y,16);s=steps(s,4);s=E.step(s,'left');s=E.step(s);
  assert.equal(s.player.y,16);assert.ok(E.restore(E.snapshot(s),levels));s=steps(s,2,'up');assert.equal(s.player.y,15);s=steps(s,2,'right');assert.equal(s.player.x,2);assert.equal(s.player.y,15);
});

const witnesses=require('./verification/solutions.json');
const decode={L:'left',R:'right',U:'up',D:'down','.':'wait',Z:'digLeft',X:'digRight'};
test('the witness file covers all twenty levels exactly once',()=>{assert.deepEqual(witnesses.map(w=>w.level),levels.map(l=>l.id));});
for(const witness of witnesses)test('level '+witness.level+': real guards enabled, witness wins without death or rescue',()=>{
  let s=E.createState(levels[witness.level-1]);
  for(const code of witness.trace){assert.ok(decode[code]);s=E.step(s,decode[code]);assert.notEqual(s.status,'lost');}
  assert.equal(s.status,'won');assert.equal(s.gold.length,0);assert.equal(s.tick,witness.ticks);assert.equal(s.digs,witness.digs);assert.equal(s.rescues,0);
});

// Independent navigation oracle. It does not call engine movement/pathfinding.
// Its graph includes forced falling and deliberate bar drops, with original masonry.
function oracle(level, start) {
  const at=(x,y)=>level.map[y]?.[x] || '#', block=c=>c==='#'||c==='B';
  const queue=[{...start,path:[]}], found=new Map([[start.x+','+start.y,[]]]);
  for(let i=0;i<queue.length;i++) {
    const p=queue[i], tile=at(p.x,p.y), falls=tile!=='H'&&tile!=='-'&&!block(at(p.x,p.y+1));
    const next=[];
    if(falls) next.push([p.x,p.y+1,'wait']);
    else {
      next.push([p.x-1,p.y,'left'],[p.x+1,p.y,'right']);
      if(tile==='H'||at(p.x,p.y-1)==='H') next.push([p.x,p.y-1,'up']);
      if(tile==='H'||tile==='-'||at(p.x,p.y+1)==='H') next.push([p.x,p.y+1,'down']);
    }
    for(const [x,y,a] of next) if(!block(at(x,y))&&!found.has(x+','+y)) { const path=[...p.path,a]; found.set(x+','+y,path); queue.push({x,y,path}); }
  }
  return found;
}
for(const level of levels) test('level '+level.id+': every treasure and exit are mutually reachable; oracle trace wins', () => {
  const targets=[level.start,...level.gold,level.exit];
  for(const from of targets) {
    const reachable=oracle(level,from);
    for(const target of targets) assert.ok(reachable.has(target.x+','+target.y),'unreachable '+JSON.stringify({from,target}));
  }
  let s=E.createState({...level,guards:[]});
  for(const target of [...level.gold,level.exit]) {
    const path=oracle(level,s.player).get(target.x+','+target.y);
    for(const a of path) {
      if(E.mode(s,s.player)!=='fall') while(s.player.cooldown) s=E.step(s);
      s=E.step(s,a);
    }
    assert.deepEqual([s.player.x,s.player.y],[target.x,target.y]);
  }
  assert.equal(s.status,'won'); assert.equal(s.gold.length,0);
});

test('seeded random play is deterministic, preserves invariants, and never leaks old restart state', () => {
  let seed=0x23a11;
  const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
  for(const level of levels) {
    let a=E.createState(level),b=E.createState(level);
    for(let n=0;n<500;n++) {
      const action=E.ACTIONS[Math.floor(rnd()*E.ACTIONS.length)];
      const before=JSON.stringify(a);
      const aa=E.step(a,action); assert.equal(JSON.stringify(a),before,'input state was mutated'); a=aa;b=E.step(b,action);
      assert.deepEqual(E.snapshot(a),E.snapshot(b));
      assert.ok(a.player.x>0&&a.player.x<22&&a.player.y>0&&a.player.y<=16);
      assert.equal(new Set(a.gold).size,a.gold.length); assert.ok(a.holes.every(h=>h.left>0&&h.left<=E.HOLE_TICKS));
      if(a.status==='lost') {a=E.rescue(a);b=E.rescue(b);}
      if(n%97===0) {const old=a;a=E.restart(a);b=E.restart(b);assert.equal(a.tick,0);assert.equal(a.holes.length,0);assert.notStrictEqual(old.player,a.player);}
    }
  }
});
module.exports={oracle};
