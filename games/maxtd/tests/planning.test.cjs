const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Game, gridLine, COLS, ROWS } = require('../engine.js');

test('manual intermissions stop at a completed wave and award its reward exactly once', () => {
  const game = new Game(); game.autoWaves = false; game.startWave();
  for (let i = 0; i < 20000 && game.status === 'wave'; i++) game.update(1 / 60);
  assert.equal(game.status, 'prep'); assert.equal(game.wave, 1); assert.equal(game.cleared, 1);
  assert.equal(game.money, 1000 + game.kills * 8 + game.waveInfo(1).reward);
  const before = game.save();
  for (let i = 0; i < 600; i++) game.update(1 / 60);
  assert.deepEqual(game.save(), before);
  assert.ok(Game.restore(before));
  assert.equal(game.startWave(), true); assert.equal(game.wave, 2);
});

test('saved battle preserves projectile impacts, cooldowns, enemies and future simulation', () => {
  const game = new Game();
  game.place('rocket', 3, 5); game.place('disruptor', 4, 5); game.place('speed', 2, 2);
  game.upgrade(game.buildingAt(5, 5).id); game.autoWaves = false; game.startWave();
  for (let i = 0; i < 1000 && !game.shots.length; i++) game.update(1 / 60);
  assert.ok(game.shots.length > 0);
  const saved = game.save(), restored = Game.restore(saved);
  assert.ok(restored); assert.deepEqual(restored.save(), saved);
  saved.buildings[0].level = 99;
  assert.notEqual(restored.buildings[0].level, 99);
  for (let i = 0; i < 5000; i++) { game.update(1 / 60); restored.update(1 / 60); }
  assert.deepEqual(restored.save(), game.save());
  assert.equal(restored.cleared, 1);
});

test('valid snapshots round-trip across two natural battles through defeat', () => {
  for (const strategy of ['rifle', 'rocket']) {
    const game = new Game(); game.place(strategy, 4, 7); game.place('disruptor', 8, 7);
    let samples = 0; game.startWave();
    for (let i = 0; i < 100000 && game.status !== 'over'; i++) {
      game.update(1 / 60);
      if (i % 113 === 0 && game.status !== 'over') {
        const restored = Game.restore(game.save());
        assert.ok(restored, `${strategy} wave ${game.wave} tick ${i}`);
        assert.deepEqual(restored.save(), game.save()); samples++;
      }
    }
    assert.equal(game.status, 'over'); assert.ok(samples > 10);
    assert.equal(Game.restore(game.save()), null, 'defeat cannot be resumed as a live battle');
  }
});

test('corrupt, incompatible, blocked and inconsistent saves are rejected without throwing', () => {
  const original = new Game().save();
  const mutations = [
    s => { s.version = 99; }, s => { s.money = -1; }, s => { s.time = Infinity; },
    s => { s.buildings[0].type = '__proto__'; }, s => { s.buildings[0].level = 100; },
    s => { s.buildings.push({ ...s.buildings[0] }); }, s => { s.queue = Array(1000).fill('small'); },
    s => { s.nextId = 1; }, s => { s.buildings[0].x = 20; }, s => { s.cleared = 5; },
    s => { s.status = 'wave'; }, s => { delete s.autoWaves; }
  ];
  for (const mutate of mutations) { const saved = structuredClone(original); mutate(saved); assert.equal(Game.restore(saved), null); }
  for (const data of [null, {}, [], 'bad', {version:1}]) assert.equal(Game.restore(data), null);
  const blocked = new Game({starter:false});
  for (let y = 0; y < ROWS; y++) blocked.buildings.push(blocked.makeBuilding('wall', 10, y));
  assert.equal(Game.restore(blocked.save()), null);
  assert.ok(Game.restore(original));
});

test('sparse drag samples cover every intermediate cell in both directions without leaving bounds', () => {
  assert.deepEqual(gridLine({x:2,y:1},{x:10,y:1}), Array.from({length:9},(_,i)=>({x:i+2,y:1})));
  for (const [a,b] of [[{x:19,y:12},{x:0,y:0}],[{x:5,y:0},{x:5,y:12}],[{x:2,y:8},{x:16,y:3}]]) {
    const line=gridLine(a,b); assert.deepEqual(line[0],a);assert.deepEqual(line.at(-1),b);
    assert.equal(line.length,Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))+1);
    line.forEach((p,i)=>{assert.ok(p.x>=0&&p.x<COLS&&p.y>=0&&p.y<ROWS);if(i)assert.equal(Math.max(Math.abs(p.x-line[i-1].x),Math.abs(p.y-line[i-1].y)),1);});
  }
  assert.deepEqual(gridLine(null,{x:1,y:1}),[]);assert.deepEqual(gridLine({x:20,y:1},{x:1,y:1}),[]);
});
