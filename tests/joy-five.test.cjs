// Run with node --test tests/joy-five.test.cjs. No browser or npm dependencies.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ids = ['hamster-pusher', 'capybara-bath', 'sushi-tumble', 'furball-roll', 'popcorn-pot'];
function seed(n) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function load(id) {
  const dir = path.join(__dirname, '..', 'games', id);
  let spec, translations, skills, events;
  // Exercise the real game factory without the UI or a renderer.
  const noop = () => {};
  const ui = {
    TAU: 2 * Math.PI,
    clamp: (x, min, max) => Math.max(min, Math.min(max, x)),
    words: (rows, extra) => {
      translations = rows;
      skills = extra;
    },
    mount: (s) => (spec = s),
    add(n, x, y) {
      assert.ok([n, x, y].every(Number.isFinite));
      assert.ok(n > 0);
      events.score += n;
    },
    end() {
      events.ended++;
    },
    tone: noop,
    chime: noop,
    sparks: noop
  };
  for (const name of ['words', 'game']) {
    const js = fs.readFileSync(path.join(dir, name + '.js'), 'utf8');
    new Function('JoyPlay', js)(ui);
  }
  assert.ok(fs.statSync(path.join(dir, 'cover.webp')).size > 500);
  assert.equal(translations.length, 14);
  assert.equal(skills.length, 14);
  for (const row of skills) assert.equal(row.split('|').filter(Boolean).length, 2);
  for (const row of translations) assert.equal(row.split('|').filter(Boolean).length, 4);
  return (level, day = 0) => {
    events = { score: 0, ended: 0 };
    const game = spec.create(level, seed(day || 7129 + level * 3241), Boolean(day));
    const goals = spec.goals(level);
    assert.ok(goals[0] > 0 && goals[0] < goals[1] && goals[1] < goals[2]);
    return { events, game, goals };
  };
}
test('Joy Five lobby entries have unique links, titles and translations', () => {
  const w = {};
  new Function('window', fs.readFileSync(path.join(__dirname, '..', 'gamelist.js'), 'utf8'))(w);
  for (const id of ids) {
    const rows = w.GAME_LIST.filter((g) => g.path === './games/' + id + '/index.html');
    assert.equal(rows.length, 1);
    assert.ok(Number.isFinite(rows[0].compositeScore));
    assert.equal(w.GAME_LIST.filter((g) => g.title === rows[0].title).length, 1);
    assert.ok(rows[0].searchAliases.includes('快乐五款'));
    for (const lang of ['en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'])
      assert.ok(rows[0].locales[lang]?.description);
  }
});
for (const [index, id] of ids.entries()) {
  test(id + ' · 12 playable stages', () => {
    const create = load(id);
    for (let level = 0; level < 12; level++) {
      const { events, game, goals } = create(level),
        random = seed(9876);
      const init = game.left;
      game.down(205, 232);
      game.move?.(205, 245);
      game.cancel?.();
      for (let i = 0; i < 180; i++) game.update(1 / 120, i / 120);
      assert.equal(game.left, init);
      assert.equal(events.score, 0);
      let moves = 0;
      // A room now continues into Toy Town with 16 extra objects. Allow six full sweeps.
      const limit = index === 3 ? 180 : 110;
      if (index === 3) assert.equal(init, 48);
      for (let k = 0; k < 120 * limit && !events.ended; k++) {
        if (k % [60, 155, 82, 14, 73][index] === 0) {
          let x = 65 + random() * 290,
            y = 95 + random() * 270;
          if (index === 3) {
            // Sweep every strip, reversing at the edge, without peeking at the layout.
            const row = Math.floor(moves / 14);
            x = 28 + (row % 2 ? 13 - (moves % 14) : moves % 14) * 28;
            y = 57 + (row % 18) * 25;
          }
          game.down?.(x, y);
          game.up(x, y);
          moves++;
        }
        game.update(1 / 120, (k + 180) / 120);
        assert.ok(game.left >= 0 && game.left <= init);
      }
      assert.equal(events.ended, 1, 'stage ' + (level + 1) + ' failed to settle');
      assert.ok(Number.isInteger(game.feat) && game.feat >= 0);
      if (index === 3) assert.ok(events.score >= 352);
      assert.ok(events.score > 0, 'stage ' + (level + 1) + ' produced no points');
      if (index === 3) {
        assert.equal(game.left, 0);
        assert.ok(events.score >= goals[1]);
      }
      if (index === 0 || index === 1 || index === 2) assert.equal(game.left, 0);
      const again = create(level);
      assert.equal(again.game.left, init);
      assert.equal(again.events.score, 0);
    }
  });
}

function replay(create, day, index) {
  const { game, events } = create(5, day);
  const random = seed(9701);
  let moves = 0;
  for (let k = 0; k < 120 * 180 && !events.ended; k++) {
    if (k % [68, 154, 79, 14, 78][index] === 0) {
      let x = 64 + random() * 290,
        y = 94 + random() * 300;
      if (index === 3) {
        const r = Math.floor(moves / 14);
        x = 28 + 28 * (r % 2 ? 13 - (moves % 14) : moves % 14);
        y = 57 + (r % 18) * 25;
      }
      game.down(x, y);
      game.up(x, y);
      moves++;
    }
    game.update(1 / 120, k / 120);
  }
  assert.equal(events.ended, 1);
  assert.ok(events.score > 0);
  return [events.score, game.feat, game.left, moves];
}
test('each daily run repeats identically with the same inputs', () => {
  ids.forEach((id, i) => {
    const create = load(id);
    assert.deepEqual(replay(create, 20261219, i), replay(create, 20261219, i));
  });
});
test('tracking the star beats dropping only at the center', () => {
  const create = load(ids[0]);
  function play(track) {
    const { game, events } = create(0);
    for (let k = 0; k < 120 * 16 && !events.ended; k++) {
      if (k % 72 === 0) {
        const x = track ? [210, 104, 316][(k / 72) % 3] + 37 * Math.sin((k / 120) * 1.15) : 210;
        game.down(x);
        game.up(x);
      }
      game.update(1 / 120, (k + 1) / 120);
    }
    return { rain: game.feat, score: events.score };
  }
  const centered = play(false),
    tracked = play(true);
  assert.equal(centered.rain, 0);
  assert.equal(tracked.rain, 6);
  assert.ok(tracked.score > centered.score);
});
test('dragging a pepper redirects the chain and cancellation leaves the pan unchanged', () => {
  const create = load(ids[4]);
  function fire(angle, cancel, edgeTap = false) {
    const { game, events } = create(0);
    // The first pepper is site 13, as site 7 is butter.
    const a = seed(7129)() * Math.PI * 2 + 13 * 2.399963,
      d = Math.sqrt(13.4 / 45) * 163;
    const x = 210 + Math.cos(a) * d,
      y = 234 + Math.sin(a) * d;
    const distance = edgeTap ? 18 : 95;
    const tx = x + distance * Math.cos(angle),
      ty = y + distance * Math.sin(angle);
    game.down(edgeTap ? tx : x, edgeTap ? ty - 3 : y);
    game.move(tx, ty);
    if (cancel) game.cancel();
    else game.up(tx, ty);
    for (let i = 0; i < 600; i++) game.update(1 / 120, i / 120);
    return [game.left, events.score, game.feat];
  }
  assert.deepEqual(fire(0, true), [6, 0, 0]);
  assert.deepEqual(fire(Math.PI / 2, false, true), fire(0, false));
  assert.ok(new Set([0, 0.5, 1, 1.5, 2, 2.5].map((a) => fire(a, false)[2])).size > 1);
});
