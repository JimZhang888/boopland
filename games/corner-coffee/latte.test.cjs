'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const { Trace, patterns } = require('./latte.js');

function advance(game, ms) {
  while (ms > 0) {
    const step = Math.min(ms, 1000);
    game.tick(step);
    ms -= step;
  }
}
function brew(game) {
  const index = game.selected.recipe;
  for (const item of E.RECIPES[index].parts.slice(0, -1)) {
    assert.ok(game.add(item).ok);
    if (item === 'espresso') {
      advance(game, 2200);
      assert.equal(game.stopExtraction().event, 'good');
    }
  }
}
function milkOrder() {
  const g = new E.Game();
  g.start(); g.callGuest(); g.accept(2); brew(g);
  return g;
}

test('all designs can be traced with sparse samples and pauses, or the arrow keys', () => {
  assert.equal(patterns.length, E.FOAM.length);
  for (const [design, path] of patterns.entries()) {
    const pen = new Trace(design);
    assert.ok(pen.begin(path[0]));
    for (let j=1; j<path.length; j+=4) {
      pen.move(path[j]);
      if (j === 41) assert.ok(pen.begin(path[j]));
    }
    pen.move(path.at(-1));
    assert.equal(pen.progress, 100);
    assert.equal(E.stars(pen.score), 3);
    const keyboard = new Trace(design);
    for (let j=0; j<path.length && !keyboard.done; j++) {
      const a = keyboard.head, b = path[Math.min(path.length-1, keyboard.line.length+1)];
      const dx = b.x-a.x, dy = b.y-a.y;
      if (Math.abs(dx)>Math.abs(dy)) keyboard.steer(Math.sign(dx),0);
      else keyboard.steer(0, Math.sign(dy));
    }
    assert.equal(keyboard.done, true);
    assert.ok(E.stars(keyboard.score) > 0);
  }
});
test('a shortcut or off-guide start does not complete a closed heart', () => {
  const pen = new Trace(0);
  assert.equal(pen.begin({x:160,y:160}), false);
  assert.equal(pen.begin(pen.path[0]), true);
  pen.move(pen.path.at(-1));
  assert.ok(!pen.done && !pen.score);
  const uneven = new Trace(0);
  uneven.begin(uneven.path[0]);
  for (const {x,y} of uneven.path) uneven.move({x:x+6,y:y+3});
  assert.ok(uneven.done);
  assert.ok(uneven.score >= 60 && uneven.score < 95);
});
test('three star thresholds and all six tip caps', () => {
  assert.deepEqual([0,59,60,79,80,91,92,100].map(E.stars), [0,0,1,1,2,2,3,3]);
  assert.deepEqual(E.FOAM.map((_,i) => E.foamTip(i,100)), [30,30,40,40,60,60]);
  assert.deepEqual([0,60,80,92].map(n=>E.foamTip(5,n)), [0,20,40,60]);
});
test('an incorrect sealed cup is flagged before handoff and cannot open the pairing window', () => {
  const g = milkOrder();
  g.add('lid'); g.accept(1); g.add('cup'); g.add('lid');
  assert.deepEqual(g.problem(g.selected), {kind:'missing', item:'espresso'});
  g.discard(); g.add('cup'); g.add('syrup'); g.add('lid');
  assert.deepEqual(g.problem(g.selected), {kind:'extra', item:'syrup'});
  g.accept(2);
  assert.equal(g.serve().event,'served');
  assert.equal(g.shift.pair,null);
});
test('a design requires a finished open milk drink and an idle pump', () => {
  const g = new E.Game();
  g.start(); g.accept(1); brew(g);
  assert.equal(g.canPour, false);
  g.add('milk');
  assert.equal(g.canPour, false);
  g.callGuest(); g.accept(2); brew(g);
  assert.equal(g.canPour, true);
  g.accept(1); g.discard(); g.add('cup'); g.add('espresso'); g.accept(2);
  assert.equal(g.canPour, false);
  advance(g, 2000); g.stopExtraction(); assert.equal(g.canPour, true);
  for (const [i, score] of [[0,59],[2,101],[6,92],[-1,94],[3.5,90],[1,80.2]]) assert.equal(g.pour(i,score).ok, false);
  g.add('lid');
  assert.equal(g.pour(2,94).ok, false);
});
test('art credit follows a parked cup through reload and stacks with express and pair tips once', () => {
  let g = milkOrder();
  assert.equal(g.pour(5,95).tip, 60);
  assert.equal(g.pour(3,100).ok, false);
  assert.equal(g.profile.album[5], 0);
  g.add('lid'); g.accept(1); brew(g); g.add('lid');
  g = E.Game.restore(g.snapshot());
  assert.ok(g.paused);
  g.pause(false);
  assert.equal(g.serve().tip, 20);
  g.accept(2);
  assert.equal(g.shift.cup.foam.design, 5);
  const receipt = g.serve();
  assert.equal(receipt.event, 'paired');
  assert.equal(receipt.tip, 60 + 30 + 20 + 20);
  assert.equal(g.serve().ok, false);
  assert.equal(g.shift.artCups,1); assert.equal(g.shift.artTips,60);
  assert.equal(g.profile.album[5],95);
  g.close();
  assert.equal(g.profile.cash, 300 + 280 + 150 + 80 - 66);
  g.nextDay(); g.accept(1); brew(g); g.pour(5,80); g.add('lid');
  assert.equal(g.serve().tip, 20 + 20 + 40);
  assert.equal(g.profile.album[5],95);
  assert.equal(g.shift.artTips,40);
});
test('missed, discarded, returned and early-closed cups earn neither stars nor tips', () => {
  for (const action of ['expire','discard','wrong','close']) {
    const g = milkOrder();
    g.pour(2,100);
    if (action === 'expire') advance(g, 24000);
    if (action === 'discard') g.discard();
    if (action === 'wrong') { g.add('syrup'); g.add('lid'); assert.equal(g.serve().event,'wrong'); }
    if (action === 'close') g.close();
    assert.equal(g.profile.album[2], 0); assert.equal(g.shift.artCups, 0); assert.equal(g.shift.tips, 0);
  }
});
test('pre-art saves still play, and malformed scores cannot create stars', () => {
  const raw = milkOrder().snapshot();
  delete raw.profile.album;
  delete raw.shift.artTips;
  delete raw.shift.artCups;
  const g = E.Game.restore(raw);
  assert.equal(g.state, 'playing');
  g.pause(false);
  assert.equal(g.canPour,true);
  g.pour(0,95); g.add('lid'); g.serve();
  assert.equal(g.shift.artTips,30);
  raw.profile.album = [-1,Infinity,'99',101,92];
  assert.deepEqual(E.Game.restore(raw).profile.album,[0,0,0,0,92,0]);
  raw.shift.cup.foam = {design:7,score:100};
  assert.equal(E.Game.restore(raw).state, 'ready');
});
