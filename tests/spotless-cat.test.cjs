'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../games/spotless-cat/game.js'), 'utf8');
const rules = source.slice(0, source.indexOf('const el = id => document'));
const { levels, extraLevels, boot, options, done, solve, stamp, applyRecipe } = vm.runInThisContext(
  '(() => {' + rules + '\nreturn { levels, extraLevels, boot, options, done, solve, stamp, applyRecipe }; })()',
);
const rooms = [...levels, ...extraLevels];
const walk = (l, route) => route.reduce((s, dir) => options(l, s)[dir], boot(l));

test('原路返回会留下旧爪印，改走另一侧能擦干净', () => {
  const l = levels[0];
  const straight = walk(l, ['right', 'right', 'right', 'left', 'left', 'left']);
  assert.equal(straight.full, true);
  assert.equal(straight.p, l.home);
  assert.equal(straight.marks, boot(l).marks);
  assert.equal(done(l, straight), false);
  const loop = ['up', 'right', 'right', 'down', 'right', 'left', 'down', 'left', 'left', 'up'];
  assert.equal(done(l, walk(l, loop)), true);
  assert.equal(loop.length, l.par);
});

test('每关都要规划清理路线，单走吃鱼和回窝的最短路不够', () => {
  for (const [i, l] of rooms.entries()) {
    // Check the limits assumed by the solver's state encoding.
    assert(l.w * l.h <= 32 && l.rugs.length <= 9);
    assert(l.prints > 0 && l.prints < (1 << l.rugs.length) - 1);
    const bare = { ...l, yarn: undefined, rugs: [], prints: 0 };
    const direct = solve(bare, boot(bare));
    assert(direct.length + 4 <= l.par, '第 ' + (i + 1) + ' 关');
    assert(!done(l, walk(l, direct)));
  }
});

// Search only paths that skip the specified mechanic. Blocking a tile with
// a rock instead would also change the movement of the ball.
function canSkip(l, skip) {
  let frontier = [boot(l)];
  const seen = new Set([stamp(frontier[0])]);
  for (let n = 0; n < l.par && frontier.length; n++) {
    const next = [];
    for (const s of frontier) {
      for (const child of Object.values(options(l, s))) {
        if (skip(child, s)) continue;
        if (done(l, child)) return true;
        const id = stamp(child);
        if (seen.has(id)) continue;
        seen.add(id);
        next.push(child);
      }
    }
    frontier = next;
  }
  return false;
}

test('所有最短解都得用上本关的窄洞、面粉和毛线球', () => {
  for (const [i, l] of rooms.entries()) {
    const label = '第 ' + (i + 1) + ' 关';
    if (l.holes.length) assert(!canSkip(l, s => l.holes.includes(s.p)), label + ' 窄洞');
    if (l.flour >= 0) assert(!canSkip(l, s => s.p === l.flour || s.yarn === l.flour), label + ' 面粉');
    if (l.yarn !== undefined) {
      const flipsRug = (s, prev) => s.yarn !== prev.yarn && (l.rugs.includes(s.yarn) || s.yarn === l.flour);
      assert(!canSkip(l, flipsRug), label + ' 毛线球');
    }
  }
});

test('第一个窄洞关吃鱼太早会无解，撤回吃鱼这步仍有解', () => {
  const l = levels[12];
  const before = walk(l, ['down']);
  assert.equal(solve(l, options(l, before).right), null);
  assert(solve(l, before)?.length);
});

test('新版工坊交换格子时爪印跟着毯子移动，旧题码仍还原原题', () => {
  assert.deepEqual(applyRecipe('414-P01-'), levels[0]);
  assert.deepEqual(applyRecipe('414-Y01-'), extraLevels[0]);
  const swapped = applyRecipe('414-P01-02');
  assert.equal(swapped.rugs[0], 0);
  assert(boot(swapped).marks & 1);
  for (const [code, par] of [['414-C01-', 8], ['414-A01-', 10]]) {
    const l = applyRecipe(code);
    assert.equal(boot(l).marks, 0);
    assert.equal(solve(l, boot(l)).length, par);
  }
});
