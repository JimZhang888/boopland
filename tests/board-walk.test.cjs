const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('forest paths go around obstacles without wrapping rows or planting fruit', () => {
  const E = require('../games/forest-bomber/engine.js');
  const T = require('../games/forest-bomber/trail.js');
  const blocked = new Set([1, 4]);
  const route = E.walkPath(3, 3, 0, 2, n => !blocked.has(n));
  assert.deepEqual(route.map(p => p.cell), [3, 6, 7, 8, 5, 2]);
  assert.deepEqual(E.walkPath(3, 3, 0, 4, n => !blocked.has(n)), []);
  const s = T.create(0);
  const moves = E.walkPath(s.width, s.height, s.fox, s.fox+2, n => T.walkable(s,n));
  const end = moves.reduce((state, {dir}) => T.step(state,dir), s);
  assert.equal(end.steps, 2);
  assert.equal(end.stock, s.stock);
  assert.equal(end.fox, s.fox+2);
});

test('ladder route turns onto the ladder and respects gravity and solid tiles', () => {
  const E = require('../games/ladder-rescue/engine.js');
  const s = E.createState(require('../games/ladder-rescue/levels.js')[0]);
  const target = {x:5,y:11};
  const actions = E.route(s, s.player, target);
  assert.deepEqual(actions, ['right','up','up','up','up','right','right']);
  assert.deepEqual(actions.reduce((p,a) => E.destination(s,p,a),s.player), target);
  assert.equal(E.route(s, s.player, {x:5,y:12}), null);
  assert.deepEqual(E.destination(s,{x:6,y:14},'left'), {x:6,y:15});
  Object.assign(s.player, {x:4,y:11});
  s.holes=[{x:4,y:12,left:60}];
  const targetAcrossPit={x:5,y:11};
  assert.deepEqual(E.route(s,s.player,targetAcrossPit),['wait','up','right']);
  const escaped=E.step(E.step(s,'wait'),'up');
  assert.deepEqual(E.route(escaped,escaped.player,targetAcrossPit),['right']);
});

test('lamp walks only through open tunnels, stops at depth and releases control', () => {
  const E = require('../games/deep-lamp-keeper/engine.js');
  const s = E.create(0,1);
  const x = E.BASE;
  for (const n of [x+E.W,x+2*E.W,x+1+2*E.W]) s.map[n]=0;
  const map = s.map.slice();
  assert.equal(E.walkTo(s,x+1,1), false);
  assert.ok(E.walkTo(s,x+1,2));
  assert.deepEqual(s.route, [x+E.W,x+2*E.W,x+1+2*E.W]);
  assert.deepEqual(E.snapshot(s).route, []);
  for(let i=0;i<35;i++) E.tick(s,.05);
  assert.deepEqual([s.x,s.y,s.returning,s.dig], [x+1,2,false,null]);
  assert.deepEqual(s.map,map);
  assert.ok(E.returnHome(s));
  E.tick(s,.05,{dir:'left'});
  assert.deepEqual(s.route, []);
  assert.equal(s.returning,false);
});

test('notebook cannot bank a haul as a shortcut between underground targets', () => {
  const E = require('../games/deep-dig-notebook/engine.js');
  const s = E.newGame();
  const a = E.index(8,1), b = E.index(10,1);
  s.hp[a]=s.hp[b]=0;
  assert.equal(E.path(s,a,b,true),null);
  assert.equal(E.path(s,a,b).length,5);
  s.hp[E.index(9,1)]=0;
  const route=E.path(s,a,b,true);
  assert.deepEqual(route,[a,a+1,b]);
  s.x=8;s.y=1;
  const energy=s.energy;
  for (const n of route.slice(1)) assert.ok(E.perform(s,{type:'step',dx:n%E.WIDTH-s.x,dy:0}).ok);
  assert.deepEqual([s.x,s.y,s.energy,s.turns],[10,1,energy,2]);
});

function cave(rows) {
  const source=fs.readFileSync(path.join(__dirname,'../games/echo-maze/maze.js'),'utf8');
  const E=vm.runInNewContext(source+'\nEchoMaze',{EchoMazeMaps:[rows]});
  return [E,E.start(0)];
}

test('echo respects darkness, wave radius and remembered footprints', () => {
  const [E,g]=cave(['########','#S....E#','########']);
  const goal={x:5,y:1};
  assert.equal(E.walkPath(g,goal,E.radius).length,0);
  E.emit(g,0);
  assert.equal(E.walkPath(g,goal,2).length,0);
  const path=E.walkPath(g,goal,E.radius);
  assert.equal(path.length,4);
  for (const step of path) E.move(g,step.dir);
  g.pulse=null;
  assert.equal(E.walkPath(g,g.entrance,0).length,4);
  assert.equal(g.steps,4);
});

test('echo can enter a portal but never plans past the teleport', () => {
  const [E,g]=cave(['########','#S.O.OE#','########']);
  E.emit(g,0);
  assert.equal(E.walkPath(g,g.exit,E.radius).length,0);
  for (const step of E.walkPath(g,g.portals[0],E.radius)) E.move(g,step.dir);
  assert.equal(g.player.x,5);
  assert.equal(g.steps,2);
});

test('dungeon paths cannot use a shorter unseen corridor', () => {
  const E = require('../games/dungeon-expedition/engine.js');
  const map = {tiles:Array(E.W*E.H).fill(0),seen:Array(E.W*E.H).fill(false)};
  const start=E.index(1,1),goal=E.index(3,1);
  for (const i of [start,goal,start+E.W,start+E.W+1,goal+E.W]) {
    map.tiles[i]=1;
    map.seen[i]=true;
  }
  map.tiles[start+1]=1;
  assert.equal(E.paths(map,start).dist[goal],2);
  assert.equal(E.paths(map,start,true).dist[goal],4);
  map.seen[start+E.W]=false;
  assert.equal(E.paths(map,start,true).dist[goal],-1);
});
