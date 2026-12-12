const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { MeadowGame } = require('./engine.js');
const window = {};
vm.runInNewContext(fs.readFileSync(require.resolve('./runner.js'), 'utf8'), { window });

function scene(fps) {
  const game = new MeadowGame();
  game.start();
  const runner = new window.MeadowRunner(null, false);
  const p = game.player;
  function advance(frames, x = 0, y = 0) {
    for (let i = 0; i < frames; i++) {
      const { x: oldX, y: oldY } = p;
      game.step(1 / fps, { x, y });
      runner.update(1 / fps, p, p.x - oldX, p.y - oldY);
    }
  }
  return { p, game, runner, advance };
}

test('a reversal moves immediately while the head leads the body through the turn', () => {
  for (const fps of [30, 60, 120]) {
    const { p, runner, advance } = scene(fps);
    advance(fps, 1);
    const x = p.x;
    advance(1, -1);
    assert.ok(p.x < x);
    assert.ok(runner.look < runner.body && runner.look > 0);
    advance(Math.ceil(fps * .3), -1);
    assert.ok(Math.sin(runner.body) < -.99);
    advance(fps / 2, 0, -1);
    advance(1, .1, -1);
    assert.ok(Math.cos(runner.look) < -.98, 'crossing ±π takes the short turn');
  }
});

test('step phase follows distance, and pushing against a wall settles the pose', () => {
  const slow = scene(60), fast = scene(60);
  slow.advance(60, .5);
  fast.advance(30, 1);
  assert.ok(Math.abs(slow.runner.phase - fast.runner.phase) < 1e-8);
  assert.ok(slow.runner.run < fast.runner.run);
  const phase = fast.runner.phase;
  fast.p.x = 2345;
  fast.advance(30, 1);
  assert.equal(fast.runner.phase, phase);
  assert.ok(fast.runner.run < .001);
});

test('dash extends the stride without speeding up the walk cycle and resets cleanly', () => {
  const { game, runner, advance } = scene(60);
  game.dash();
  advance(10);
  assert.ok(runner.dash > .95 && runner.phase < 1);
  advance(30);
  assert.ok(runner.dash < .001 && runner.run < .001);
  runner.reset();
  assert.equal(runner.phase, 0);
  assert.equal(runner.bank, 0);
  assert.equal(runner.look, runner.body);
});
