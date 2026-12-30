'use strict';
const { roadGrid, lanternInput } = require('./route-input.cjs');
const { play } = require('./visit.cjs'),
  assert = require('node:assert/strict'),
  path = require('node:path');

play(
  'dice-jianghu',
  async ({ p, dir, reload, saved, tap, point, check, hand }) => {
    const E = require(path.join(dir, 'engine.js')),
      k = 'boopland-dice-jianghu-v1';
    await p.evaluate(([k, data]) => localStorage.setItem(k, data), [k, JSON.stringify(E.start(1))]);
    await reload();
    await tap('#roll');
    const f = await hand();
    await f.down(...(await point('[data-die="2"]', 0.5, 0.5)));
    await f.move(...(await point('[data-die="1"]', 0.5, 0.5)));
    await check('shift');
    await f.up();
    const q = await saved(k);
    assert.deepEqual(
      q.dice.map((d) => d.value),
      [1, 2, 3, 1],
    );
    assert.equal(q.rerolls, 0);
    await reload();
    assert.deepEqual((await saved(k)).dice, q.dice);
    for (let i = 0; i < 4; i++) await tap('[data-lane="attack"]');
    await check('combo');
    await tap('#commit');
    assert((await saved(k)).last.combos.includes('harmony'));
    await reload();
    assert.equal((await saved(k)).turns, 1);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'yesterday-me',
  async ({ p, reload, saved, loc, point, hit, check, hand }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const read = async () => (await saved('boopland-yesterday-me-v1')).drafts[0][0],
      f = await hand();
    await f.down(...(await point('[data-input=right]', 0.5, 0.5)));
    await step(810);
    await f.up();
    await step(80);
    await hit('#rewind');
    const tape = await read();
    await hit('#paths');
    await step(100);
    await loc('.scrub input').press('Home');
    await hit('[data-wait=plus]');
    await step(64);
    assert.equal((await read()).length, tape.length + 30);
    await check('echo');
    await hit('[data-wait=minus]');
    assert.deepEqual(await read(), tape);
    await hit('[data-wait=plus]');
    await p.clock.resume();
    await reload();
    assert.equal((await read()).length, tape.length + 30);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'cat-stealth',
  async ({ reload, saved, loc, tap, point, hit, key, check, hand }) => {
    const k = 'boopland-cat-rooms-v2',
      at = (i) => point('#grid', ((i % 8) + 0.5) / 8, ((i >> 3) + 0.5) / 6);
    for (const i of [26, 18, 19]) await hit('#grid', ((i % 8) + 0.5) / 8, ((i >> 3) + 0.5) / 6);
    assert.equal((await saved(k)).path, 'UUR');
    const f = await hand();
    await f.down(...(await at(19)));
    await f.move(...(await at(20)));
    await check('ambush');
    assert.match(await loc('#cue').textContent(), /× 2/);
    await f.up();
    assert.equal((await saved(k)).path, 'UUR..R');
    await reload();
    await tap('#undo');
    assert.equal((await saved(k)).path, 'UUR..');
    await tap('#undo');
    await tap('#undo');
    await key('Shift+ArrowRight');
    assert.equal((await saved(k)).path, 'UUR..R');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'corner-coffee',
  async ({ p, reload, saved, loc, point, hit, key, check, hand }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const k = 'boopland-corner-coffee-v1',
      f = await hand();
    await hit('#start');
    await step(100);
    await key('q');
    await hit('#add-cup');
    await hit('#add-espresso');
    await step(70);
    const [x, y] = await point('#add-espresso', 0.5, 0.5);
    await f.down(x, y);
    await f.move(x + 59, y);
    await step(980);
    assert.match(await loc('#extraction-label').innerText(), /1\.5/);
    await f.move(x - 59, y);
    await step(1360);
    assert.match(await loc('#extraction-label').innerText(), /0\.5/);
    await check('valve');
    await f.up();
    await step(45);
    const q = (await saved(k)).shift;
    assert.equal(q.cup.quality, 'good');
    assert.equal(q.cup.extracting, false);
    assert(q.cup.extraction > 50 && q.cup.extraction < 65);
    await hit('#add-water');
    await hit('#add-lid');
    await hit('#serve');
    await p.clock.resume();
    assert.equal((await saved(k)).shift.served, 1);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'ninefold-quest',
  async ({ p, dir, reload, saved, tap, check }) => {
    const E = require(path.join(dir, 'engine.js')),
      k = 'boopland-ninefold-quest-v1';
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [k, JSON.stringify(E.start(7))]);
    await reload();
    const choose = (a) => tap('#event-panel [data-action="' + a + '"]');
    await tap('[data-tile="6"]');
    await choose('open');
    await tap('[data-tile="3"]');
    await check('pass');
    await choose('relay');
    await reload();
    let s = await saved(k);
    assert.equal(s.focus, 0);
    assert.equal(s.light, 4);
    assert(!s.tiles[3].done);
    await choose('fight');
    assert((await saved(k)).tiles[3].done);
    await tap('#journal');
    await check('record');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'mini-mow',
  async ({ p, reload, saved, loc, tap, hit, key, check }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    await hit('#panel .actions .primary');
    await step(150);
    await hit('#ring');
    await step(747);
    assert.equal(await loc('#ring').getAttribute('aria-pressed'), 'true');
    await check('orbit');
    await hit('#pause');
    const read = async () => JSON.parse((await saved('boopland-mini-mow-run')).body);
    assert.equal((await read()).radius, 102);
    await p.clock.resume();
    await reload();
    await tap('#pause');
    assert.equal(await loc('#ring').getAttribute('aria-pressed'), 'true');
    await key('f');
    assert.equal(await loc('#ring').getAttribute('aria-pressed'), 'false');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'one-road',
  async ({ p, dir, reload, saved, loc, tap, check, hand }) => {
    const E = require(path.join(dir, 'engine.js')),
      l = E.clockwork(E.levels[0]),
      k = 'boopland-one-road-v1';
    await tap('#levels');
    await tap('[data-mode="onTime"]');
    await tap(loc('.level-tile').first());
    const at = roadGrid(p, l.size);
    const f = await hand();
    await f.down(...(await at(l.start)));
    for (const pt of l.solution.slice(1, 5)) await f.move(...(await at(pt)));
    await f.up();
    await check('clock');
    await reload();
    assert.equal((await saved(k)).records.t1.path.length, 5);
    await f.down(...(await at(l.solution[4])));
    for (const pt of l.solution.slice(5)) await f.move(...(await at(pt)));
    await f.up();
    const s = await saved(k);
    assert.equal(s.timed[0], 3);
    assert.equal(s.stars[0], 0);
    assert.equal(s.extras[0], 0);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'nine-grid',
  async ({ reload, saved, loc, tap, key, check, touch }) => {
    const k = 'boopland-nine-grid-run-v1';
    const cmd = (s) => tap('[data-cmd="' + s + '"]'),
      move = (i) => tap('#board [data-index="' + i + '"]');
    await cmd('seed');
    await loc('#seed').fill('1');
    await tap('#seed-form .primary');
    await cmd('scout');
    await move(4);
    await check('lure');
    await cmd('lure');
    await reload();
    await move(5);
    await move(4);
    if (touch) await cmd('lure');
    else await key('4');
    await move(6);
    await check('bloom');
    assert.deepEqual((await saved(k)).commands, ['scout', 4, 'lure', 5, 4, 'lure', 6]);
    assert((await loc('#board .rescue').count()) === 0);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'slingshot-post',
  async ({ p, reload, saved, loc, tap, hit, key, check, touch, width }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const k = 'boopland-slingshot-post-v1';
    await loc('#game').focus();
    for (let i = 0; i < 8; i++) await key('ArrowLeft');
    for (let i = 0; i < 10; i++) await key('ArrowUp');
    await tap('#launch');
    await step(1200);
    if (!touch) await key('Space');
    else if (width === 320) await hit('#game');
    else await tap('#launch');
    await step(200);
    await check('dive');
    assert(await loc('#launch').isDisabled());
    await step(1800);
    let r = await saved(k);
    assert(r.feathers[0]);
    assert.equal(r.best[0], 3);
    assert(Math.abs(r.receipts[0].dive - 144) < 5);
    await p.clock.resume();
    await reload();
    await tap('#review');
    assert.equal(await loc('#stage').getAttribute('data-state'), 'replay');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'midnight-pancake',
  async ({ p, reload, saved, loc, tap, key, check, touch }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const k = 'boopland-midnight-pancake-nights-v1',
      pan = (i) => loc('#pans .pan').nth(i),
      rate = (i) => pan(i).getAttribute('data-rate');
    await tap('#start');
    await tap('#start');
    await tap('#action');
    assert(await loc('#split-heat').isHidden());
    await tap(pan(1));
    await tap('#action');
    if (touch) await tap('#split-heat');
    else await key('f');
    await step(1800);
    assert.equal(await rate(0), '0.5');
    assert.equal(await rate(1), '1.5');
    await check('flame');
    await tap('#action');
    await tap(loc('.ingredient').nth(0));
    await tap(loc('.ingredient').nth(1));
    await tap('#pause');
    assert((await saved(k)).turns[0].log.some((a) => a[1] === 'shiftHeat'));
    await reload();
    await tap('#start');
    assert.equal(await rate(1), '1.5');
    await step(1500);
    await tap('#action');
    assert.equal(await rate(0), '1');
    await tap(loc('#orders .order').first());
    assert.match(await loc('#served').textContent(), /^1\//);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'gusu-hidden-objects',
  async ({ p, reload, saved, loc, tap, point, hit, check, hand }) => {
    const { k, choose, take } = lanternInput({ p, loc, tap, hand, point, hit });
    await choose(25);
    await take('fan');
    await take('seal');
    await take('seal');
    assert.equal((await saved(k)).runs[25].night, 1);
    await reload();
    await take('fan');
    await loc('#toast').waitFor({ state: 'hidden' });
    await check('relay');
    await take('brush');
    await take('swallow');
    const ledger = await saved(k);
    assert.equal(ledger.lanterns[25], 1);
    assert.equal(ledger.best[1], 0);
    await tap('#dismiss');
    await choose(26);
    await tap('#time');
    await reload();
    assert.equal((await saved(k)).runs[26].swaps, 1);
    assert.equal((await saved(k)).runs[26].night, 1);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);
