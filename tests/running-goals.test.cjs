'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../games/running-goals/game.js'), 'utf8');
const core = source.slice(source.indexOf('const ink ='), source.lastIndexOf('boot(window.BooplandFeed'));
const hook = core.lastIndexOf('return {');
assert.ok(hook > 0);
const build = vm.runInNewContext(`
  (stage, duo, shuffle) => {
    let now = 0, read, next, result;
    const t = k => k, put = () => {}, spark = () => {};
    const complete = (points, stars, extra) => { result = { points, stars, extra } };
    const free = 18, tour = Math.max(0, stage - 11), level = tour ? Math.min(11, 1 + tour + Math.floor(tour / 2)) : stage;
    ${core.slice(0, hook)}
    read = () => ({ ball, teams, blocks, count });
    next = serve;
    ${core.slice(hook)}
    const game = create(level, duo);
    return {
      game, read, next,
      get result() { return result; },
      frame() {
        for (let i = 0; i < 2 && !result; i++) {
          now += 0.008;
          game.update(0.008);
        }
      }
    }
  }
`);

// Follow the ball with one finger. Hold to block, lift just before it reaches the goal.
function play(stage) {
  const sim = build(stage, false, 0), { game } = sim;
  const [frames, lead, height, gap, side, banks] = ({
    0: [4, 0.52, 370, 50, 50, [-57, -52]],
    1: [4, 0.35, 406, 31, 48, [37, 40]],
    7: [4, 0.52, 406, 31, 50, []],
    15: [4, 0.35, 370, 50, 44, [-47]],
  })[stage] || [3, 0.52, 417, 50, 50, []];
  let held = false;
  for (let frame = 0; frame < 2400 && !sim.result; frame++) {
    if (frame % frames === 0) {
      const { ball: b, teams: [p], blocks } = sim.read();
      let x = b.x + Math.max(0, Math.min(lead, (height - b.y) / b.vy)) * b.vx;
      if (x < 31) x = 62 - x;
      if (x > 429) x = 858 - x;
      x += banks[blocks] || 0;
      const pressing = b.vy > 0 && (Math.abs(b.y - p.y) > gap || Math.abs(b.x - p.x) > side || blocks < banks.length);
      if (pressing && !held) game.down(x, height, 1);
      else if (pressing && Math.abs(p.tx - x) > 6) game.move(x, height, 1);
      else if (!pressing && held) game.up(x, height, 1);
      held = pressing;
    }
    sim.frame();
  }
  return sim;
}

test('462 所有普通和弹珠关卡可用单指达到原三星条件', () => {
  for (let stage = 0; stage < 18; stage++) {
    const sim = play(stage), { teams: [player, cpu], blocks } = sim.read();
    assert.equal(player.score, 3, 'stage ' + stage);
    assert.ok(cpu.score === 0 || (cpu.score === 1 && blocks >= 2), 'stage ' + stage);
    assert.equal(sim.result.stars, 3, 'stage ' + stage);
    assert.equal(sim.result.extra, 'leftWin');
  }
});

test('462 松手接球仍然必要，按住门闩不会自动获胜', () => {
  for (const stage of [2, 11, 17]) {
    const sim = build(stage, false, 0);
    sim.game.down(230, 417, 1);
    for (let i = 0; i < 2500 && !sim.result; i++) sim.frame();
    assert.equal(sim.read().teams[0].score, 0);
  }
});

test('462 单人只校正首个回球，同屏、随机赛和其余发球沿用原轨迹', () => {
  const changed = new Set([2, 3, 4, 5, 6, 8, 10, 11, 12, 13, 14, 16, 17]);
  for (let stage = 0; stage <= 18; stage++) {
    const solo = build(stage, false, stage === 18 ? 435 : 0);
    const duo = build(stage, true, stage === 18 ? 435 : 0);
    for (let i = 0; i < 6; i++) {
      const a = solo.read().ball, b = duo.read().ball;
      if (i === 1 && changed.has(stage)) {
        assert.ok(a.vy < 0);
        assert.ok(Math.abs(Math.hypot(a.vx, a.vy) - Math.hypot(b.vx, b.vy)) < 1e-8);
      } else assert.deepEqual(a, b);
      solo.next();
      duo.next();
    }
  }
});

test('462 随机单人首个防守机会前，电脑只回击，不会直接得分', () => {
  const seeds = [1489, 824503, 391721, ...Array.from({ length: 48 }, (_, i) => i * 19391)];
  for (const shuffle of seeds) {
    for (const ordinal of [2, 4]) {
      const sim = build(18, false, shuffle);
      for (let n = 1; n < ordinal; n++) sim.next();
      let frames = 0;
      while (frames++ < 1100 && sim.read().ball.y < 302 && sim.read().count === ordinal) sim.frame();
      const { ball, teams: [player, cpu], count } = sim.read();
      assert.equal(cpu.score, 0, 'seed ' + shuffle);
      assert.equal(player.score, 0);
      assert.equal(count, ordinal);
      assert.ok(ball.y >= 302);
    }
  }
});

test('462 随机球过中线后，熊队仍可以正常进球', () => {
  const sim = build(18, false, 1489);
  sim.next();
  for (let frame = 0; frame < 1100 && sim.read().ball.y < 302; frame++) sim.frame();
  const { ball, teams: [, cpu] } = sim.read();
  assert.ok(ball.y >= 302);
  // Aim a return down the centre of the open goal.
  ball.y = cpu.y + 12;
  ball.x = cpu.x;
  ball.vy = -220;
  ball.vx = 0;
  for (let n = 0; n < 10 && !cpu.score; n++) sim.frame();
  assert.equal(cpu.score, 1);
});
