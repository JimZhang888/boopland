'use strict';
const { play } = require('./visit.cjs');
const assert = require('node:assert/strict');

play(
  'tie-dye-yard',
  async ({ reload, saved, loc, tap, point, key, check, hand }) => {
    const data = () => saved('boopland:tie-dye-yard:v1');
    const dots = async () => (await data()).drafts.free.d.drops;
    await tap('#free');
    await tap('[data-tool=drop]');
    const f = await hand();
    await f.down(...(await point('#marks', 0.22, 0.24)));
    await f.move(...(await point('#marks', 0.74, 0.67)));
    await check('brush');
    await f.up();
    const stroke = await dots();
    assert.ok(stroke.length >= 4 && stroke.at(-1).r < stroke[0].r);
    await tap('#undo');
    assert.equal((await dots()).length, 0);
    await tap('#redo');
    assert.deepEqual(await dots(), stroke);
    await tap('#open');
    await tap('#save');
    await check('cloth');
    await reload();
    assert.deepEqual((await data()).gallery[0].drops, stroke);
    await tap('#edit');
    await tap('#clear');
    await loc('#marks').focus();
    for (let i = 0; i < 8; i++) await key('Shift+ArrowLeft');
    await key('Enter');
    assert.ok((await dots()).length >= 2);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'pocket-cosmos',
  async ({ reload, saved, tap, key, check }) => {
    const data = async () => (await saved('boopland:pocket-cosmos:v1')).slots.paint;
    await tap('#mode');
    await tap('[data-mode=paint]');
    await tap('#pause');
    const initial = await data();
    await tap('#result');
    await check('ratio');
    await tap('[data-laps="3"]');
    const tuned = await data();
    assert.equal(tuned.bodies.length, 2);
    const radii = tuned.bodies.map((b) => Math.hypot(b.x, b.y));
    assert.ok(Math.abs((radii[0] / radii[1]) ** 1.5 - 4 / 3) < 1e-6);
    await key('z');
    assert.deepEqual((await data()).bodies, initial.bodies);
    await tap('#result');
    await tap('[data-laps="1"]');
    const next = await data();
    await reload();
    assert.deepEqual((await data()).bodies, next.bodies);
    await tap('#speed');
    await tap('#speed');
    await tap('#pause');
    await check('sky');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'hamster-cheeks',
  async ({ reload, saved, loc, tap, key, check }) => {
    const data = () => saved('boopland.hamster-cheeks.v1');
    await tap('#choose');
    await tap('[data-action=rush]');
    await check('end');
    const before = (await data()).runs;
    await tap('[data-action=L]');
    await key('ArrowRight');
    await reload();
    assert.equal((await data()).rush.path, 'LR');
    await key('z');
    assert.equal((await data()).rush.path, 'L');
    for (let i = 0; i < 3; i++) await tap('[data-action=R]');
    assert.equal((await data()).rush.wins[0], 'LRRR');
    await check('pass');
    await tap('[data-action=next]');
    assert.equal((await data()).rush.i, 1);
    await tap('#close');
    assert.deepEqual((await data()).runs, before);
    await key('b');
    assert.ok(await loc('#panel.rush').isVisible());
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'ink-recoil',
  async ({ p, reload, saved, loc, tap, point, key, check, hand }) => {
    const data = () => saved('boopland-ink-recoil-v1-flow');
    await tap('#choose');
    await tap('#currents');
    await check('menu');
    await tap('#stage0');
    const settle = async () =>
      p.waitForFunction(() => {
        const el = document.getElementById('undo');
        return !el.disabled && !document.querySelector('dialog[open]');
      });
    const shot = async (keyName) => {
      await key(keyName);
      await p.waitForTimeout(165);
    };
    await shot('ArrowLeft');
    await settle();
    await shot('ArrowUp');
    const f = await hand();
    await f.down(...(await point('#board', 0.5, 0.5)));
    await f.move(...(await point('#board', 0.88, 0.5)));
    await check('stream');
    assert.ok((await loc('#notice').textContent()).includes('+1'));
    await f.up();
    await p.waitForTimeout(165);
    assert.equal(await loc('#ink').textContent(), '2');
    await tap('#undo');
    assert.equal((await data()).trails[0], '30');
    await reload();
    await shot('ArrowRight');
    await shot('ArrowRight');
    await shot('ArrowDown');
    await loc('dialog[open] #next').waitFor();
    assert.equal((await data()).best[0], 5);
    assert.equal((await saved('boopland-ink-recoil-v1')).best[0], 0);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'crescent-biscuits',
  async ({ reload, saved, loc, tap, hit, check }) => {
    const data = () => saved('crescent-biscuits.v1');
    await tap('#mode');
    await tap('#press');
    await hit('#board', 0.49, 0.5);
    await tap('#press');
    await tap('#assist');
    const { studio, box } = await data();
    assert.equal(box[0].holes.length, 1);
    await tap('#book');
    await tap('.gallery button');
    await check('detail');
    await tap('#copy-biscuit');
    assert.ok(await loc('#model').isVisible());
    await tap('#press');
    await reload();
    await hit('#board', 0.49, 0.5);
    await check('copy');
    await tap('#press');
    await loc('#panel[open]').waitFor();
    await check('twins');
    await tap('#actions .primary');
    assert.deepEqual((await data()).studio, studio);
    assert.deepEqual((await data()).best, {});
    assert.equal((await data()).study, undefined);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'snowball-return',
  async ({ p, reload, saved, loc, tap, hit, key, check, touch }) => {
    const t0 = new Date('2026-01-14T12:00:00Z');
    await p.clock.install({ time: t0 });
    const k = 'boopland-snowball-return-v1';
    const data = await p.evaluate((k) => {
      const toPair = (m, level) => {
        const s = m.make(level, 37);
        for (let i = 0; s.mode !== 'pair' && i < 20; i++) {
          const b = s.balls[0];
          if (!s.ready) m.tick(s, (b.open + b.end) / 2 - s.time);
          m.strike(s, s.mode === 'bare' ? s.side : 0);
          m.tick(s, s.hit.until - s.time + 0.001);
        }
        return s;
      };
      const m = window.SnowMatch,
        s = toPair(m, 0),
        [b, c] = s.balls;
      m.tick(s, (b.open + b.end) / 2 - s.time);
      localStorage.setItem(k, JSON.stringify({ match: s, stars: [] }));
      return { second: (c.open + c.end) / 2 - s.time, wall: s.wall };
    }, k);
    await reload();
    await p.clock.pauseAt(new Date(+t0 + 30000));
    await key('p');
    if (touch) await tap('#bear');
    else await key('ArrowLeft');
    await p.clock.runFor(910);
    assert.equal(await loc('.tag').last().getAttribute('data-type'), 'crack');
    await check('cross');
    await p.clock.runFor(Math.round(data.second * 1000) - 910);
    if (touch) await tap('#fox');
    else await key('ArrowRight');
    await p.clock.runFor(820);
    const s = (await saved(k)).match;
    assert.equal(s.wall[1], data.wall[1] - 2);
    assert.equal(s.wall[0], data.wall[0] - 1);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'candle-night',
  async ({ p, reload, saved, loc, tap, key, check, height }) => {
    const k = 'boopland:candle-night:v1';
    await tap('#switch');
    await tap('[data-do=wind]');
    await check('gust-menu');
    await tap('[data-branch="12"]');
    const walk = (i) => tap('[data-p="' + i + '"]');
    for (const i of [10, 11, 6]) await walk(i);
    assert.equal(await loc('.wind .preview').innerText(), '3');
    await check('gust');
    await walk(1);
    assert.equal(await loc('#height').innerText(), '3');
    await reload();
    await tap('#undo');
    assert.equal(await loc('#height').innerText(), '5');
    await key('ArrowUp');
    for (const i of [2, 7, 8, 13]) await walk(i);
    await loc('[data-do=advance]').waitFor();
    const r = await saved(k);
    assert.equal(r.bonus[12].best, 8);
    assert(r.bonus[12].star);
    assert(!r.records[3].best);
    await tap('[data-do=advance]');
    await tap('#levels');
    assert(await loc('[data-branch="13"]').isVisible());
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'sandwich-flip',
  async ({ reload, saved, loc, tap, check }) => {
    const cell = (i) => '[data-cell="' + i + '"]',
      move = async (a, b) => {
        await tap(cell(a));
        await tap(cell(b));
        await loc('.flight').waitFor({ state: 'detached' });
      };
    await tap('#levels');
    await tap('[data-action=slide]');
    await check('orders');
    await tap('[data-level="84"]');
    await check('slide');
    await move(3, 0);
    await reload();
    await tap(cell(0));
    const preview = () =>
      loc('#compare .after .strip').evaluateAll((els) => els.map((el) => el.dataset.food).join(''));
    assert.equal(await preview(), 'CTB');
    await check('preview');
    await tap(cell(1));
    await loc('[data-stack="BTC"]').waitFor();
    await tap('#rewind');
    await move(0, 1);
    await move(5, 2);
    await move(1, 2);
    await loc('#panel.win').waitFor();
    assert.equal((await saved('boopland:sandwich-flip:v1')).remix.ratings[24], 1);
    await tap('[data-action=next]');
    assert.equal(await loc('.flat').getAttribute('data-cell'), '1');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'rooftop-paws',
  async ({ p, reload, saved, loc, tap, check, height }) => {
    await tap('[data-mode=puzzle]');
    await tap('#setup');
    await tap('[data-book=toggle]');
    await check('double-book');
    await tap('[data-puzzle="36"]');
    assert((await loc('.doubled .layer').boundingBox()).height >= 16);
    await check('double');
    const cell = (i) => '#board [data-i="' + i + '"]';
    const k = 'boopland.rooftop-paws.1';
    const after = async (n) =>
      p.waitForFunction(([k, n]) => JSON.parse(localStorage.getItem(k)).slots.puzzle.history.length === n, [k, n]);
    await tap(cell(1));
    await after(2);
    await reload();
    await tap('#plan');
    await tap(cell(0));
    await loc('.peeling').waitFor();
    await check('layer');
    await tap('#commit');
    await after(4);
    await loc(cell(1) + '.move:not(.doubled)').waitFor();
    await tap(cell(1));
    await loc('[data-action=advance]').waitFor();
    assert((await saved(k)).solved.includes(36));
    await tap('[data-action=rewatch]');
    await check('review');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'shutter-bridge',
  async ({ p, reload, saved, loc, tap, key, check, width, touch }) => {
    const stars = width === 568;
    const k = stars ? 'boopland.shutter-bridge.stars.1' : 'boopland.shutter-bridge.1';
    const original = await p.evaluate(
      ([k, stars]) => {
        const R = window.ShutterRiver;
        const l = stars ? R.challenge(11, 0) : R.build(24, R.variants[24][0]);
        const sol = R.suggestion(l, [], l.film);
        const shots = [R.frac(sol[0] - 22 / 12 / l.period), ...sol.slice(1)];
        const round = {
          index: stars ? 11 : 24,
          variant: 0,
          seed: l.seed,
          shots,
          paused: false,
          slow: false,
          undos: 0,
          helped: false,
          time: 0,
          won: false,
        };
        localStorage.setItem(k, JSON.stringify({ active: true, round }));
        return shots;
      },
      [k, stars],
    );
    await reload();
    await loc('#retakes').waitFor();
    await check('frames');
    if (touch) await tap('[data-shot="0"]');
    else await key('1');
    const fresh = (await saved(k)).round;
    assert.deepEqual(fresh.shots, original.slice(1));
    assert.equal(fresh.time, original[0]);
    assert(fresh.paused);
    await reload();
    for (let i = 0; i < 22; i++) await key('Period');
    await check('repair');
    await tap('#shutter');
    await loc('#result').waitFor();
    const won = await saved(k);
    assert.equal(won.marks[stars ? 44 : 24], 1);
    assert.equal(won.round.undos, 1);
    assert(won.round.won);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);
