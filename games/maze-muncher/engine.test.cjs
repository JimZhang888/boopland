'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');

// Reference graph intentionally does not use engine neighbors, distances or pathfinding.
const directions = [['up',0,-1],['right',1,0],['down',0,1],['left',-1,0]];
function adjacent(map, point) {
  const result = [];
  for (const [dir, dx, dy] of directions) {
    let x=point.x+dx,y=point.y+dy;
    if(y===11&&point.y===11&&(x===-1||x===23))x=(x+23)%23;
    if(x>=0&&x<23&&y>=0&&y<23&&map.grid[y][x]!=='#')result.push({x,y,dir});
  }
  return result;
}
function search(map, start, accepts) {
  const queue=[{x:start.x,y:start.y,path:[]}], seen=new Set([start.y*23+start.x]);
  for(let i=0;i<queue.length;i++) {
    const p=queue[i];
    if(accepts&&accepts(p))return p.path;
    for(const n of adjacent(map,p))if(!seen.has(n.y*23+n.x)) {
      seen.add(n.y*23+n.x);queue.push({x:n.x,y:n.y,path:p.path.concat(n.dir)});
    }
  }
  return accepts?null:seen;
}
function fresh(seed=42){const s=E.createGame(seed);E.start(s);return s;}
function place(a,x,y,dir='right'){Object.assign(a,{x,y,dir,to:null,progress:0});}
function quiet(s){s.enemies.forEach(e=>{e.releaseMs=1000000;});}
function corridor(){
  const s=fresh();
  const grid=Array.from({length:23},()=>Array(23).fill('#'));
  for(let x=1;x<=7;x++)grid[3][x]=' ';
  for(let y=1;y<=5;y++)grid[y][5]=' ';
  s.map={...s.map,grid:grid.map(r=>r.join(''))};s.pellets=Array(529).fill(0);s.pellets[3*23+7]=1;s.remaining=1;
  place(s.player,1,3);quiet(s);return s;
}
test('buffered turn waits through blocked cells and turns at the first open junction',()=>{
  const s=corridor();E.queueTurn(s,'up');E.advance(s,600);
  assert.equal(s.player.y,3);assert.equal(s.queued,'up');assert.ok(s.player.x<5);
  E.advance(s,220);assert.equal(s.player.x,5);assert.equal(s.player.dir,'up');assert.equal(s.queued,null);
  assert.deepEqual(s.player.to,{x:5,y:2});
});
test('the newest buffered input replaces the old one; wall contact cannot move through a wall',()=>{
  const s=corridor();E.queueTurn(s,'up');E.queueTurn(s,'down');E.advance(s,1000);
  assert.equal(s.player.dir,'down');assert.ok(s.player.y>=3);assert.equal(s.player.x,5);
  E.advance(s,1000);assert.deepEqual(E.position(s.player),{x:5,y:5});
  E.queueTurn(s,'toString');assert.notEqual(s.queued,'toString');
});
test('a destination replaces buffered turns, collects beans and stops in an open corridor',()=>{
  const s=corridor();s.pellets[3*23+3]=1;s.pellets[2*23+5]=1;s.remaining=3;
  E.queueTurn(s,'down');
  assert.ok(E.walkTo(s,{x:5,y:2}));assert.equal(s.queued,null);
  E.advance(s,2000);
  assert.deepEqual(E.position(s.player),{x:5,y:2});assert.equal(s.player.to,null);
  assert.equal(s.remaining,1);assert.equal(s.score,20);
  E.queueTurn(s,'right');E.advance(s,400);
  assert.deepEqual(E.position(s.player),{x:5,y:2},'blocked direction cannot restart old motion');
  E.queueTurn(s,'down');E.advance(s,200);assert.equal(s.player.y,3);
});
test('changing destination between cells can reverse without jumping or taking an extra step',()=>{
  const s=corridor();E.walkTo(s,{x:5,y:1});E.advance(s,360);
  const before=E.position(s.player);
  assert.ok(E.walkTo(s,{x:1,y:3}));assert.deepEqual(E.position(s.player),before);
  assert.equal(s.player.dir,'left');E.advance(s,360);
  assert.deepEqual(E.position(s.player),{x:1,y:3});assert.equal(s.player.to,null);
  E.walkTo(s,{x:5,y:1});E.advance(s,240);E.queueTurn(s,'down');E.advance(s,1200);
  assert.deepEqual(E.position(s.player),{x:5,y:5},'manual steering takes over mid-route');
});
test('tap routes use the tunnel, survive a paused save and stay stopped after reload',()=>{
  const s=fresh();place(s.player,1,11);
  assert.ok(E.walkTo(s,{x:21,y:11}));E.advance(s,300);
  assert.equal(s.player.x,0);assert.deepEqual(s.player.to,{x:22,y:11});
  E.pause(s);const raw=E.serialize(s);
  assert.equal(E.walkTo(s,{x:1,y:1}),false);assert.equal(E.serialize(s),raw);
  const resumed=E.restore(raw);E.start(resumed);E.advance(resumed,300);
  assert.deepEqual(E.position(resumed.player),{x:21,y:11});assert.equal(resumed.player.to,null);
  const stopped=E.restore(E.serialize(resumed));E.start(stopped);E.advance(stopped,500);
  assert.deepEqual(E.position(stopped.player),{x:21,y:11});
  assert.equal(E.restore(JSON.stringify({...JSON.parse(raw),destination:{x:0,y:0}})),null);
});
test('invalid or unreachable targets leave the current path intact, a hit clears it',()=>{
  const s=corridor();s.map.grid[8]='# '+'#'.repeat(E.WIDTH-2);
  E.walkTo(s,{x:5,y:1});const before=E.serialize(s);
  for(const target of [null,{x:-1,y:3},{x:5,y:0},{x:1,y:8},{x:2.5,y:3}]){
    assert.equal(E.walkTo(s,target),false);assert.equal(E.serialize(s),before);
  }
  const game=fresh();game.invincibleMs=0;E.walkTo(game,{x:1,y:1});
  place(game.enemies[0],game.player.x,game.player.y);game.enemies[0].releaseMs=0;
  assert.deepEqual(E.advance(game,20),['hit']);assert.equal(game.path,null);
});
test('actual tap movement takes the minimum number of steps across all twelve pages',()=>{
  const s=fresh(20261201);
  for(let level=1;level<=12;level++){
    quiet(s);
    for(const target of [{x:1,y:1},{x:22,y:11},{x:21,y:21},s.map.spawn]){
      const reference=search(s.map,s.player,p=>p.x===target.x&&p.y===target.y);
      assert.ok(E.walkTo(s,target));
      const ticks=Math.ceil(reference.length*1000/E.playerSpeed(s)/E.STEP);
      E.advance(s,(ticks-1)*E.STEP);assert.notDeepEqual(E.position(s.player),target);
      E.advance(s,E.STEP);assert.deepEqual(E.position(s.player),target);assert.equal(s.player.to,null);
    }
    if(level<12){s.phase='clear';E.nextLevel(s);}
  }
});
test('only the designated horizontal tunnel wraps; vertical and wall boundaries stay closed',()=>{
  const s=fresh();quiet(s);
  assert.deepEqual(E.nextCell(s.map,0,11,'left'),{x:22,y:11});
  assert.deepEqual(E.nextCell(s.map,22,11,'right'),{x:0,y:11});
  assert.equal(E.nextCell(s.map,1,1,'up'),null);assert.equal(E.nextCell(s.map,1,1,'left'),null);
  assert.equal(E.nextCell(s.map,0,10,'left'),null);assert.equal(E.nextCell(s.map,1,1,'toString'),null);
  place(s.player,0,11,'left');E.advance(s,100);
  assert.ok(E.position(s.player).x>22&&E.position(s.player).x<23);
  E.advance(s,100);assert.equal(s.player.x,22);assert.equal(s.player.y,11);
});
test('a bean is counted and scored once, even when crossing it again',()=>{
  const s=corridor();s.pellets[3*23+2]=1;s.remaining=2;E.advance(s,200);
  assert.equal(s.remaining,1);assert.equal(s.score,10);assert.equal(s.pellets[3*23+2],0);
  E.queueTurn(s,'left');E.advance(s,600);assert.equal(s.score,10);assert.equal(s.remaining,1);
});
test('power beans score fifty, frighten enemies, and survive save/restore',()=>{
  const s=fresh();quiet(s);const corner={x:1,y:1};const n=adjacent(s.map,corner)[0];
  place(s.player,n.x,n.y,directions.find(([,dx,dy])=>n.x+dx===1&&n.y+dy===1)[0]);
  E.advance(s,200);assert.equal(s.pellets[24],0);assert.equal(s.score,50);assert.ok(s.powerMs>8000);
  // Restore validates live actor timers; use real release values again.
  s.enemies.forEach(e=>{e.releaseMs=1000;});const restored=E.restore(E.serialize(s));
  assert.ok(restored);assert.equal(restored.powerMs,s.powerMs);assert.equal(restored.phase,'paused');
});
test('four simultaneous contacts cost exactly one life and retain collected beans',()=>{
  const s=fresh();s.invincibleMs=0;const p=s.map.spawn;
  s.enemies.forEach(e=>{place(e,p.x,p.y);e.releaseMs=0;});
  const before=s.remaining;assert.deepEqual(E.advance(s,20),['hit']);
  assert.equal(s.lives,3);assert.equal(s.remaining,before);assert.equal(s.invincibleMs,2600);
  s.enemies.forEach(e=>{place(e,s.player.x,s.player.y);e.releaseMs=0;});E.advance(s,20);assert.equal(s.lives,3);
});
test('crossing enemies in a corridor and at the tunnel seam cannot pass without contact',()=>{
  for(const tunnel of [false,true]){
    const s=tunnel?fresh():corridor();quiet(s);s.invincibleMs=0;
    const e=s.enemies[0];e.releaseMs=0;
    if(tunnel){place(s.player,0,11,'left');place(e,22,11,'right');}
    else {place(s.player,3,3,'right');place(e,4,3,'left');}
    E.advance(s,100);assert.equal(s.lives,3);
  }
});
test('powered contacts award a capture once per enemy and returning enemies are harmless',()=>{
  const s=fresh();quiet(s);s.powerMs=7000;s.invincibleMs=0;
  const e=s.enemies[0];place(e,s.player.x,s.player.y);e.releaseMs=0;
  assert.ok(E.advance(s,20).includes('capture'));assert.equal(s.score,200);assert.equal(s.captures,1);assert.equal(e.mode,'return');
  place(e,s.player.x,s.player.y);s.powerMs=0;E.advance(s,20);
  assert.equal(s.captures,1);assert.equal(s.lives,4);
});
test('last-life loss is terminal and restart rebuilds the same notebook cleanly',()=>{
  const s=fresh(876);s.lives=1;s.invincibleMs=0;
  s.enemies.forEach(e=>{place(e,s.player.x,s.player.y);e.releaseMs=0;});
  assert.ok(E.advance(s,20).includes('lost'));assert.equal(s.lives,0);assert.equal(s.phase,'lost');
  const snapshot=E.serialize(s);E.advance(s,5000);E.queueTurn(s,'up');E.start(s);assert.equal(E.serialize(s),snapshot);
  assert.ok(E.restore(snapshot));const clean=E.restart(s);assert.equal(clean.phase,'ready');assert.equal(clean.level,1);assert.equal(clean.lives,4);assert.equal(clean.score,0);assert.equal(clean.totalMs,0);assert.deepEqual(clean.map,E.createGame(876).map);
});
test('pausing freezes the entire rules state; resuming introduces no elapsed wall time',()=>{
  const s=fresh();E.advance(s,120);E.pause(s);const before=E.serialize(s);
  E.advance(s,60000);E.queueTurn(s,'right');assert.equal(E.serialize(s),before);
  E.start(s);E.advance(s,20);assert.equal(s.totalMs,140);
});
test('last bean resolves a level, and a clear cannot be applied twice',()=>{
  const s=corridor();s.pellets=Array(529).fill(0);s.pellets[3*23+2]=1;s.remaining=1;
  E.advance(s,200);assert.equal(s.phase,'clear');assert.equal(s.remaining,0);assert.equal(s.score,410);
  const before=s.totalMs;E.advance(s,5000);assert.equal(s.totalMs,before);
  assert.equal(E.nextLevel(s),true);assert.equal(s.level,2);assert.equal(s.phase,'playing');assert.equal(s.score,410);
  assert.equal(E.nextLevel(s),false);assert.equal(s.level,2);assert.equal(s.powerMs,0);assert.equal(s.invincibleMs,2600);
});
test('reaching the final bean takes priority over a simultaneous enemy contact',()=>{
  const s=corridor();s.pellets=Array(529).fill(0);s.pellets[3*23+2]=1;s.remaining=1;s.invincibleMs=0;
  place(s.player,1,3,'right');s.player.to={x:2,y:3};s.player.progress=.99;
  place(s.enemies[0],2,3,'left');s.enemies[0].releaseMs=0;
  assert.ok(E.advance(s,20).includes('clear'));assert.equal(s.lives,4);assert.equal(s.remaining,0);
});
test('a four-enemy power chain scores once each, and returning rivals reach home',()=>{
  const s=fresh();s.powerMs=7000;
  s.enemies.forEach(e=>{place(e,s.player.x,s.player.y);e.releaseMs=0;});
  E.advance(s,20);assert.equal(s.score,3000);assert.equal(s.captures,4);assert.equal(s.lives,4);
  let arrived=false;
  for(let i=0;i<1000&&!arrived;i++){
    s.invincibleMs=2600;E.advance(s,20);
    arrived=s.enemies.every(e=>e.mode==='hunt');
  }
  assert.ok(arrived,'all captured rivals must find a path home');
});
test('a life is restored after every second clear and is capped at six',()=>{
  const s=fresh();s.level=2;s.phase='clear';s.lives=3;assert.equal(E.nextLevel(s),true);assert.equal(s.lives,4);
  s.level=4;s.phase='clear';s.lives=6;E.nextLevel(s);assert.equal(s.lives,6);
});
test('save validation rejects corruption and retains a precise, paused continuation',()=>{
  const s=fresh(101);E.queueTurn(s,'right');E.advance(s,800);const raw=E.serialize(s), restored=E.restore(raw);
  assert.ok(restored);assert.equal(restored.phase,'paused');assert.deepEqual(restored.player,s.player);assert.deepEqual(restored.enemies,s.enemies);assert.deepEqual(restored.pellets,s.pellets);
  E.start(restored);E.advance(restored,400);E.advance(s,400);assert.equal(E.serialize(restored),E.serialize(s));
  for(const bad of ['',null,'broken','{}','null','[]'])assert.equal(E.restore(bad),null);
  const edits=[d=>{d.level=13;},d=>{d.remaining++;},d=>{d.lives=-1;},d=>{d.score='50';},d=>{d.player.x=0;d.player.y=0;},d=>{d.player.dir='toString';},d=>{d.enemies[0].mode='alien';},d=>{d.pellets[0]=2;},d=>{d.player.progress=2;},d=>{d.phase='won';},d=>{d.powerMs=null;},d=>{d.enemies[0].to={x:0,y:0};},d=>{d.version=0;}];
  for(const edit of edits){const data=JSON.parse(raw);edit(data);assert.equal(E.restore(JSON.stringify(data)),null);}
});
test('seeded map audit: all beans and enemy homes reachable; every corridor has an escape',()=>{
  for(let seed=1;seed<=40;seed++)for(let level=1;level<=12;level++){
    const map=E.buildLevel(seed*7919,level);const reached=search(map,map.spawn);
    const spaces=map.grid.join('').split('').filter(c=>c!=='#').length;assert.equal(reached.size,spaces,`seed ${seed}, level ${level}`);
    assert.equal(map.pellets.filter(v=>v===2).length,4);assert.equal(map.total,map.pellets.filter(Boolean).length);
    for(let i=0;i<529;i++)if(map.pellets[i])assert.ok(reached.has(i));
    map.homes.forEach(h=>assert.ok(reached.has(h.y*23+h.x)));
    for(const i of reached)assert.ok(adjacent(map,{x:i%23,y:Math.floor(i/23)}).length>=2,`dead end ${i}`);
  }
});
test('12 maps differ, generation repeats exactly, and unreachable path targets are rejected',()=>{
  const maps=Array.from({length:12},(_,i)=>E.buildLevel(73,i+1));assert.equal(new Set(maps.map(m=>m.grid.join(''))).size,12);
  assert.deepEqual(E.buildLevel(73,5),maps[4]);assert.equal(E.shortestPath(maps[0],maps[0].spawn,{x:0,y:0}),null);
});
test('all enemy targets are reachable and returned shortest routes match an independent BFS',()=>{
  for(let seed=5;seed<18;seed++){
    const s=fresh(seed);s.levelMs=14000;
    for(const e of s.enemies){
      const target=E.enemyTarget(s,e), reference=search(s.map,e,p=>p.x===target.x&&p.y===target.y), actual=E.shortestPath(s.map,e,target);
      assert.ok(reference);assert.equal(actual.length,reference.length);
      const dir=E.enemyDirection(s,e);assert.ok(adjacent(s.map,e).some(n=>n.dir===dir));
    }
  }
});
test('seeded random input replay preserves counts, legal movement, and deterministic outcomes',()=>{
  for(const seed of [17,409,8191,65537]){
    const a=fresh(seed),b=fresh(seed);let rng=seed;
    for(let i=0;i<1800;i++){
      rng=(Math.imul(rng,1103515245)+12345)>>>0;const dir=directions[rng%4][0];
      if(i%7===0){E.queueTurn(a,dir);E.queueTurn(b,dir);}
      assert.deepEqual(E.advance(a,20),E.advance(b,20));
      assert.equal(a.remaining,a.pellets.filter(Boolean).length);assert.ok(a.lives>=0&&a.lives<=6);
      for(const actor of [a.player,...a.enemies]){assert.ok(E.walkable(a.map,actor.x,actor.y));if(actor.to)assert.ok(adjacent(a.map,actor).some(p=>p.x===actor.to.x&&p.y===actor.to.y));}
      if(i%100===0)assert.ok(E.restore(E.serialize(a)));
    }
    assert.equal(E.serialize(a),E.serialize(b));
  }
});
test('route assistance reaches the nearest power by an independent distance check, then a tunnel',()=>{
  const s=fresh(),route=E.escapePath(s),end=route.at(-1);
  assert.equal(s.pellets[end.y*23+end.x],2);const reference=search(s.map,s.player,p=>s.pellets[p.y*23+p.x]===2);
  assert.equal(route.length-1,reference.length);
  s.pellets=s.pellets.map(v=>v===2?0:v);const exit=E.escapePath(s).at(-1);assert.equal(exit.y,11);assert.ok(exit.x===0||exit.x===22);
});
test('independent route planner collects all twelve maps through real movement and reaches final victory',()=>{
  const s=fresh(20261201);let steps=0, anchor='', planned=null;const times=[];
  for(let level=1;level<=12;level++){
    quiet(s);anchor='';planned=null;
    while(s.phase==='playing'&&steps<180000){
      const origin=s.player.to||s.player;const stamp=origin.x+','+origin.y+','+s.remaining;
      if(anchor!==stamp){
        const route=search(s.map,origin,p=>s.pellets[p.y*23+p.x]>0&&(p.x!==origin.x||p.y!==origin.y));
        planned=route&&route[0];anchor=stamp;
      }
      if(planned)E.queueTurn(s,planned);
      E.advance(s,20);steps++;
    }
    assert.equal(s.remaining,0,`failed to solve level ${level}`);times.push(s.levelMs);
    if(level<12){assert.equal(s.phase,'clear');assert.equal(E.nextLevel(s),true);}
  }
  assert.equal(s.phase,'won');assert.equal(E.nextLevel(s),false);assert.equal(s.level,12);
  const frozen=E.serialize(s);E.advance(s,60000);assert.equal(E.serialize(s),frozen);
  // Restore after replacing the test-only frozen-enemy release timers with valid ones.
  s.enemies.forEach(e=>{e.releaseMs=1000;});assert.equal(E.restore(E.serialize(s)).phase,'won');
  console.log('Independent collection-only solver: '+(times.reduce((a,b)=>a+b,0)/60000).toFixed(2)+' simulated minutes; no waits, no enemy pressure.');
});
test('all fourteen dictionaries have identical nonempty keys, interpolation slots, and HTML bindings',()=>{
  const dictionaries=require('./translations.js'),keys=Object.keys(dictionaries['zh-CN']).sort();
  assert.deepEqual(Object.keys(dictionaries).sort(),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  const slots=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
  for(const [lang,dict] of Object.entries(dictionaries)){
    assert.deepEqual(Object.keys(dict).sort(),keys,lang);
    for(const key of keys){assert.equal(typeof dict[key],'string');assert.ok(dict[key].trim());assert.deepEqual(slots(dict[key]),slots(dictionaries['zh-CN'][key]),lang+':'+key);}
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const match of html.matchAll(/data-i18n(?:-label|-title)?="mazeMuncher\.([^"]+)"/g))assert.ok(keys.includes(match[1]),match[1]);
  assert.match(html,/src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/);assert.match(html,/src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/);
});
