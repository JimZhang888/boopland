'use strict';
// Run with node tests/joy-five-balance.cjs. These deterministic inputs test
// reachability and the value of aiming. They do not estimate player success rates.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ids = ['hamster-pusher', 'capybara-bath', 'sushi-tumble', 'furball-roll', 'popcorn-pot'];
const views = ['gate', 'herd, fruit', 'plate', 'things, stuck, ball', 'grains'];
function seed(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function load(index) {
  // Observe board positions in the test copy only. All moves go through the
  // normal pointer handlers. No positions, scores or goals are overwritten.
  const source = fs.readFileSync(path.join(__dirname, '..', 'games', ids[index], 'game.js'), 'utf8');
  assert.equal(source.split('return game;').length, 2);
  const factory = new Function(
    'JoyPlay',
    source.replace('return game;', 'game.observe = () => ({' + views[index] + '}); return game;')
  );
  let spec, score, done;
  const noop = () => {};
  factory({
    mount: (s) => (spec = s),
    TAU: Math.PI * 2,
    clamp: (n, a, b) => Math.min(b, Math.max(a, n)),
    chime: noop,
    tone: noop,
    sparks: noop,
    add: (n) => (score += n),
    end: () => (done = true)
  });
  return function run(level, attempt) {
    score = 0;
    done = false;
    const game = spec.create(level, seed(7129 + level * 3241));
    const random = seed(9874 + attempt);
    let next = 0,
      time = 0;
    for (let frame = 0; frame < 120 * 75 && !done; frame++) {
      time += 1 / 120;
      if (time >= next) {
        const fallback =
          attempt === 0 ? { x: 210, y: 230 } : { x: 50 + 320 * random(), y: 80 + 300 * random() };
        const shot = attempt === 1 ? aim(index, game.observe(), fallback) : fallback;
        game.down(shot.x, shot.y);
        if (shot.target) game.move(shot.target.x, shot.target.y);
        game.up(shot.target?.x ?? shot.x, shot.target?.y ?? shot.y);
        next = time + (shot.target ? 0.85 : [0.56, 1.28, 0.68, 0.25, 0.62][index]);
      }
      game.update(1 / 120, time);
    }
    assert.ok(done, ids[index] + ' stage ' + (level + 1) + ' did not finish');
    return { score, gold: score >= spec.goals(level)[2] };
  };
}
function aim(index, view, fallback) {
  if (index === 0) return { x: view.gate, y: 105 };
  if (index === 1) {
    const pairs = view.fruit.flatMap((f) =>
      view.herd.filter((p) => p.joy === 0).map((p) => ({ f, p, d: Math.hypot(f.x - p.x, f.y - p.y) }))
    );
    if (!pairs.length) return fallback;
    const { f, p, d } = pairs.sort((a, b) => a.d - b.d)[0];
    return { x: f.x + ((f.x - p.x) * 26) / d, y: f.y + ((f.y - p.y) * 26) / d };
  }
  if (index === 2) return { x: view.plate, y: 230 };
  if (index === 3) {
    const { things, ball, stuck } = view;
    const dist = (p) => Math.hypot(p.x - ball.x, p.y - ball.y);
    return things.filter((o) => o.need <= stuck.length).sort((a, b) => dist(a) - dist(b))[0] || fallback;
  }
  const red = view.grains.find((o) => o.pepper);
  if (!red) return view.grains[0] || fallback;
  return { x: red.x, y: red.y, target: view.grains.find((o) => o.butter) || view.grains.at(-1) };
}
function summary(runs) {
  const gold = runs.filter((r) => r.gold).length;
  const avg = (runs.reduce((sum, r) => sum + r.score, 0) / runs.length).toFixed(1);
  return gold + '/12, mean ' + avg;
}
for (const [i, id] of ids.entries()) {
  const run = load(i),
    fixed = [],
    aimed = [];
  let required = 0;
  for (let level = 0; level < 12; level++) {
    // A stationary furball cannot finish. Only run the moving controller there.
    const center = i === 3 ? null : run(level, 0);
    if (center) fixed.push(center);
    const target = run(level, 1);
    aimed.push(target);
    let gold = center?.gold || target.gold;
    for (let attempt = 2; !gold && attempt < 60; attempt++) {
      required = Math.max(required, attempt + 1);
      gold = run(level, attempt).gold;
    }
    assert.ok(gold, id + ' stage ' + (level + 1) + ' had no three-star run');
  }
  if ([0, 1, 4].includes(i))
    assert.ok(aimed.filter((r) => r.gold).length > fixed.filter((r) => r.gold).length);
  console.log(
    id,
    'fixed:',
    fixed.length ? summary(fixed) : '-',
    'aim:',
    summary(aimed),
    'all 12 gold within',
    required || 2,
    'patterns'
  );
}
