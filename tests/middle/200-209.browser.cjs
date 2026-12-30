'use strict';
const { play } = require('./visit.cjs'),
  assert = require('node:assert/strict');

play(
  'bubble-tea',
  async ({ p, reload, saved, loc, tap, point, key, check, hand }) => {
    const k = 'boopland:bubble-tea:1',
      read = async () => (await saved(k)).draft;
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    await tap('[data-row="0"][data-id="2"]');
    await tap('#cup');
    await step(1350);
    const f = await hand(),
      move = async (x) => f.move(...(await point('#cup', x, 0.52)));
    const arc = async () => {
      await f.down(...(await point('#cup', 0.5, 0.5)));
      for (const x of [0.27, 0.72, 0.28, 0.67]) {
        await move(x);
        await step(169);
      }
      await f.up();
      await step(210);
    };
    await arc();
    const first = await read();
    assert.equal(first.phase, 1);
    assert(first.lines.length >= 10);
    assert(first.lines.some(([x]) => x < -58) && first.lines.some(([x]) => x > 47));
    await reload();
    await step(60);
    assert((await read()).lines.length >= first.lines.length);
    await tap('[data-id="3"]');
    await arc();
    await check('cream');
    await loc('#cup').focus();
    await key('ArrowRight');
    await p.keyboard.down('Space');
    await step(720);
    await p.keyboard.up('Space');
    const poured = await read();
    assert.equal(poured.phase, 2);
    assert.equal(poured.lines.length, 36);
    assert(poured.lines.some(([, m]) => m === 3));
    await check('ribbon');
    for (let i = 0; i < 5; i++) await key(i % 2 ? 'ArrowLeft' : 'ArrowRight');
    await step(87);
    await tap('#cup');
    await step(1000);
    const finished = await saved(k);
    assert.deepEqual(finished.ribbons[50], poured.lines);
    assert.equal(finished.recipes.length, 1);
    await tap('#book');
    await tap('.recipe');
    await step(95);
    assert.deepEqual((await read()).pattern, poured.lines);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'pup-spa',
  async ({ p, reload, saved, loc, tap, point, key, check, hand }) => {
    const k = 'boopland:pup-spa:v1',
      a = '#play',
      f = await hand(),
      dog = async () => (await saved(k)).dogs[0];
    const stroke = async (from, to) => {
      await f.down(...(await point(a, ...from)));
      await f.move(...(await point(a, ...to)));
      await f.up();
    };
    for (let phase = 0; phase < 3; phase++) {
      if (phase === 2) {
        await stroke([0.62, 0.2], [0.42, 0.2]);
        assert.equal((await dog()).tuft, 1);
        await reload();
        assert.equal((await dog()).tuft, 1);
      }
      await loc(a).focus();
      for (let j = 0; j < 5 && (await dog()).step === phase; j++) {
        await loc(a).evaluate((canvas) => {
          for (let i = 0; i < 25; i++) canvas.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
        });
        await p.waitForTimeout(150);
      }
      assert.equal((await dog()).step, phase + 1);
    }
    await stroke([0.5, 0.3], [0.5, 0.12]);
    assert.equal((await dog()).tuft, 2);
    await loc(a).focus();
    await key('ArrowDown');
    assert.equal((await dog()).tuft, 0);
    await key('ArrowRight');
    await tap('#clips button:nth-child(2)');
    await tap('#snap');
    assert.equal((await saved(k)).photos[0].tuft, 3);
    await reload();
    await check('style');
    await tap('#book');
    await tap('#photos button');
    await check('photo');
    assert.match(await loc('#download').getAttribute('href'), /^data:image\/png/);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'sugar-slices',
  async ({ p, reload, saved, loc, tap, key, check }) => {
    const k = 'boopland.sugar-slices.v1',
      data = async () => (await saved(k)).state;
    await loc('#board').focus();
    await p.keyboard.down('Space');
    await p.waitForSelector('main[data-step="1"]');
    await p.keyboard.up('Space');
    for (let j = 0; j < 20 && (await loc('main[data-step="1"]').count()); j++) await key('ArrowRight');
    await tap('#knives button:first-child');
    await tap('#knives button:last-child');
    assert.deepEqual((await data()).widths, [-1, 1]);
    await reload();
    for (let i = 2; i < 12; i++) {
      if (i === 8) await check('order');
      await tap('#knives button.order');
    }
    const s = await data();
    assert.equal(
      s.widths.reduce((a, b) => a + b, 0),
      0,
    );
    assert((await saved(k)).book.includes(s.id));
    await check('platter');
    await loc('#board').focus();
    await key('Space');
    assert.equal((await data()).flips, 1);
    await tap('#again');
    assert.deepEqual((await data()).widths, []);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'slime-lab',
  async ({ p, reload, saved, loc, tap, hit, key, check, hand, width }) => {
    const k = 'boopland-slime-lab-v1',
      a = '#play',
      f = await hand();
    const at = async (x, y) => {
      const b = await loc(a).boundingBox(),
        s = Math.min(b.width / 386, b.height / 308, 2.6);
      return [b.x + b.width / 2 + x * s, b.y + b.height / 2 + y * s];
    };
    for (let i = 0; i < 3; i++) await hit(a);
    await f.down(...(await at(-100, 0)));
    for (let i = 0; i < 4; i++) await f.move(...(await at(i % 2 ? -100 : 100, 0)));
    await f.up();
    assert.equal((await saved(k)).stage, 2);
    await f.down(...(await at(-40, 0)));
    await f.move(...(await at(118, 0)));
    await f.move(...(await at(67, 0)));
    await f.up();
    assert.deepEqual((await saved(k)).recipe.chain, { head: 4, links: 2 });
    await reload();
    await p.waitForTimeout(420);
    await check('chain');
    await f.down(...(await at(92, 1)));
    await f.up();
    assert.deepEqual((await saved(k)).popped.map(Boolean), [false, false, false, true, true, true, false, false]);
    await reload();
    for (const [x, y] of [
      [-91, -7],
      [-59, -49],
      [0, -57],
      [-2, 55],
      [-61, 44],
    ]) {
      await f.down(...(await at(x, y)));
      await f.up();
    }
    const end = await saved(k);
    assert.equal(end.stage, 4);
    assert.equal(end.library[0].chain.head, 4);
    await tap('#blow');
    await loc(a).focus();
    await key('Space');
    assert.equal((await saved(k)).popped.filter(Boolean).length, 3);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'slipstream-sprint',
  async ({ p, go, reload, saved, loc, tap, point, check, hand }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const k = 'boopland:slipstream-sprint:v1';
    await tap('#go');
    await tap('#up');
    await step(6000);
    await tap('#down');
    await step(465);
    assert(await loc('#boost.sling').count());
    await check('window');
    await tap('#stop');
    const ride = (await saved(k)).ride;
    assert.equal(ride.legacy, 0);
    assert(ride.ticks > 690);
    await reload();
    await tap('#close');
    const f = await hand();
    await f.down(...(await point('#boost', 0.51, 0.5)));
    await step(580);
    assert(await loc('#boost.sling.lit').count());
    await check('attack');
    await step(3700);
    await f.up();
    assert(await loc('#result').isVisible());
    const data = await saved(k);
    assert.equal(data.records[0].place, 1);
    assert.equal(data.records[0].splits.length, 21);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'umbrella-hitch',
  async ({ p, go, reload, saved, loc, tap, point, key, check, hand }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const k = 'boopland-umbrella-hitch-v1',
      f = await hand(),
      [x, y] = await point('#go', 0.45, 0.5);
    await f.down(x, y);
    await f.move(x, y - 69);
    await step(400);
    assert(await loc('#go.brake').count());
    await check('brake');
    await f.move(x, y - 4);
    await step(92);
    assert(await loc('#go.fast').count());
    await f.up();
    await step(90);
    await p.keyboard.down('b');
    await step(155);
    assert(await loc('#go.brake').count());
    await key('p');
    await p.keyboard.up('b');
    await key('p');
    await step(90);
    assert.equal(await loc('#go.brake').count(), 0);
    await tap('#restart');
    await tap('[data-to="1"]');
    await p.keyboard.down('3');
    await step(2680);
    await p.keyboard.up('3');
    assert(await loc('[data-to="2"].here').count());
    await p.keyboard.down('0');
    await step(3450);
    await p.keyboard.up('0');
    assert((await saved(k)).records[0].all);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'green-wave',
  async ({ p, reload, saved, loc, tap, point, check, hand }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const f = await hand(),
      k = 'boopland-green-wave-v1',
      log = async () => (await saved(k)).logs[0];
    const c = (i) => point('#schedule .row:last-child .cell:nth-child(' + (i + 2) + ')', 0.5, 0.5);
    await f.down(...(await c(2)));
    await f.move(...(await c(1)));
    assert.equal(await log(), '');
    assert.match(await loc('#count').textContent(), /\+3/);
    await f.move(...(await c(2)));
    await f.up();
    assert.equal(await log(), '');
    await f.down(...(await c(0)));
    await f.move(...(await c(2)));
    await f.up();
    assert.equal(await log(), '11');
    await tap('#undo');
    assert.equal(await log(), '1');
    await reload();
    assert.equal(await loc('.cell.bad').count(), 0);
    await tap('#reset');
    await f.down(...(await c(0)));
    await f.move(...(await c(1)));
    await check('preview');
    await f.up();
    assert.equal(await log(), '1');
    await tap('#play');
    await step(4400);
    assert.equal((await saved(k)).best[0], 1);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'switchback-train',
  async ({ reload, saved, tap, point, check, hand }) => {
    const f = await hand(),
      k = 'boopland:switchback-train:1',
      trip = async () => (await saved(k)).trips[0],
      c = (n) => point('#board canvas', ((n % 5) * 100 + 60) / 520, (Math.floor(n / 5) * 100 + 60) / 420);
    const stroke = async (...ns) => {
      await f.down(...(await c(ns.shift())));
      for (const n of ns) await f.move(...(await c(n)));
      await f.up();
    };
    await stroke(11, 6);
    assert.equal(await trip(), '0');
    await f.down(...(await c(10)));
    for (const n of [5, 7, 6, 8]) await f.move(...(await c(n)));
    assert.equal(await trip(), '0');
    await check('trace');
    await f.up();
    assert.equal(await trip(), '00111');
    await tap('#undo');
    assert.equal(await trip(), '0011');
    await reload();
    await stroke(7, 8);
    assert.equal(await trip(), '00111');
    await stroke(5, 15);
    const win = await saved(k);
    assert.equal(win.records[0], 7);
    assert.equal(win.trips[0], '0011122');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'fuse-kick',
  async ({ p, reload, saved, tap, point, key, check, hand }) => {
    const k = 'boopland-fuse-kick-v1',
      f = await hand(),
      ball = '#cells [data-i="12"]',
      up = '#cells [data-i="7"]';
    await f.down(...(await point(ball, 0.5, 0.5)));
    await p.waitForTimeout(360);
    await f.move(...(await point(up, 0.5, 0.5)));
    assert.equal((await saved(k)).path, '');
    await check('dodge');
    await f.up();
    assert.equal((await saved(k)).path, 'RU');
    assert.equal((await saved(k)).best[0], 2);
    await tap('#undoBtn');
    await reload();
    assert.equal((await saved(k)).path, 'R');
    await key('z');
    await key('Shift+ArrowRight');
    await key('Escape');
    assert.equal((await saved(k)).path, '');
    await key('Shift+ArrowRight');
    await key('ArrowUp');
    assert.equal((await saved(k)).path, 'RU');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'woodlock-zoo',
  async ({ reload, saved, loc, tap, hit, key, check }) => {
    const k = 'boopland.woodlock-zoo.v1',
      state = async () => (await saved(k)).state;
    await hit('#rail1 .groove', 0.99, 0.5);
    assert.equal(await state(), '001101');
    assert.equal(await loc('#rail0 .stop.release').count(), 1);
    await tap('#cut');
    await check('jam');
    await hit('#rail0 .groove', 0.5, 0.5);
    assert.equal(await state(), '101101');
    await loc('#direction[data-i="1"][data-to="2"]').waitFor({ state: 'visible' });
    await check('free');
    await tap('#direction');
    assert.equal(await state(), '121101');
    await tap('#undo');
    await reload();
    assert.equal(await state(), '101101');
    await key('2');
    await key('End');
    await key('3');
    await key('End');
    assert.equal((await saved(k)).bests[0], 3);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);
