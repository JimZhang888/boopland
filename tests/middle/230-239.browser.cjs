'use strict';
const { play } = require('./visit.cjs'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs');

play(
  'sandcastle-bay',
  async ({ reload, saved, tap, point, hit, check, hand }) => {
    const k = 'boopland:sandcastle-bay:v1',
      read = async () => JSON.parse((await saved(k)).data).slots[0];
    await tap('#tools button:nth-child(2)');
    const f = await hand();
    await f.down(...(await point('#map', 2.5 / 11, 3.5 / 9)));
    await f.move(...(await point('#map', 5.5 / 11, 3.5 / 9)));
    await f.up();
    await tap('#tools button:nth-child(4)');
    await hit('#map', 2.5 / 11, 3.5 / 9);
    await tap('#preview');
    await check('sluice');
    assert.equal((await read()).moves[1][0], 35 + 3 * 99);
    await reload();
    assert.equal((await read()).moves[0].length, 4);
    await tap('#undo');
    assert.equal((await read()).moves.length, 1);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'flipbook-club',
  async ({ p, reload, saved, tap, point, key, check, hand }) => {
    const k = 'boopland:flipbook-club:1',
      f = await hand(),
      at = (x, y) => point('canvas', x / 420, y / 440),
      act = (a) => tap('[data-act="' + a + '"]');
    await f.down(...(await at(130, 340)));
    await f.move(...(await at(290, 343)));
    await p.locator('[data-act="replay"]').evaluate((b) => b.click());
    assert.equal(await p.locator('[data-act="stop"]').count(), 0);
    await check('edit');
    await f.up();
    await act('save');
    let clip = (await saved(k)).clip;
    assert.equal(clip[1][3][1], 90);
    await f.down(...(await at(290, 340)));
    await f.move(...(await at(370, 266)));
    await f.up();
    await act('save');
    clip = (await saved(k)).clip;
    assert.deepEqual(clip[0][3], clip[0][4]);
    await key('z');
    await act('save');
    assert.notDeepEqual((await saved(k)).clip[1][3], (await saved(k)).clip[1][4]);
    await reload();
    await act('album');
    const got = p.waitForEvent('download');
    await act('export');
    const file = await got;
    assert.match(file.suggestedFilename(), /\.svg$/);
    assert.match(fs.readFileSync(await file.path(), 'utf8').replaceAll('\r\n', '\n'), /animateTransform/);
    await file.delete();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'paper-tower',
  async ({ p, reload, saved, tap, check, hand }) => {
    const cursor = async (a, b) =>
      p.evaluate(
        ([a, b]) => {
          const r = document.querySelector('#board').getBoundingClientRect(),
            pts = [];
          for (let x = r.left + 2; x < r.right; x += 3)
            for (let y = r.top + 2; y < r.bottom; y += 3) {
              const q = TowerScene.nearest(x, y, Tower.levels[0]);
              if (q && q[0] === a && q[1] === b) pts.push([x, y]);
            }
          return [0, 1].map((i) => pts.reduce((n, pt) => n + pt[i], 0) / pts.length);
        },
        [a, b],
      );
    const read = async () => (await saved('boopland-paper-tower-v1')).pages[0];
    const before = await read();
    await tap('[data-tool="4"]');
    const f = await hand();
    await f.down(...(await cursor(-1, 4)));
    await f.move(...(await cursor(-2, 4)));
    await check('joint');
    await f.up();
    const after = await read();
    assert.equal(after.edges.length, before.edges.length);
    assert.notDeepEqual(after.edges, before.edges);
    await reload();
    assert.deepEqual((await read()).edges, after.edges);
    await tap('#undoBtn');
    assert.deepEqual((await read()).edges, before.edges);
    await tap('#redoBtn');
    assert.deepEqual((await read()).edges, after.edges);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'shell-survey',
  async ({ dir, reload, loc, tap, hit, key, check }) => {
    const R = require(path.join(dir, 'rules.js')),
      l = R.levels[0];
    await tap('[data-action=lens]');
    await hit('#board', 0.5, (318 - 57.4) / 730);
    const bins = R.distribution(5, R.layouts(l), 7);
    const bar = (d) =>
      hit('#board', 0.5 + (Math.min(90, 574 / bins.length) * (d - (bins.length - 1) / 2)) / 600, 680 / 730);
    await bar(0);
    assert.match(await loc('#note').textContent(), /◆/);
    await check('model');
    await bar(0);
    assert.doesNotMatch(await loc('#note').textContent(), /◆/);
    await key('2');
    assert.match(await loc('#note').textContent(), /◆/);
    await tap('[data-action=closeLens]');
    assert.match(await loc('#score').innerText(), /190/);
    await hit('#board', 0.5, (318 - 57.4) / 730);
    assert((await loc('#score').innerText()).includes(String(bins[1])));
    await reload();
    assert((await loc('#score').innerText()).includes(String(bins[1])));
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'meteor-hare',
  async ({ p, reload, saved, loc, point, key, check, hand, width }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const f = await hand(),
      r = await loc('#field').boundingBox();
    await f.down(...(await point('#field', 0.45, 0.45)));
    await f.move(...(await point('#field', ...(r.width > r.height ? [0.45, 0.86] : [0.86, 0.45]))));
    await step(211);
    await f.up();
    await f.down(...(await point('#field', 0.5, 0.55)));
    await f.up();
    await step(51);
    await check('reel');
    await key('Escape');
    const read = async () => (await saved('boopland.meteor-hare.1')).match;
    const s = await read();
    assert(s.ball.reelAt > 0);
    assert(s.t - s.ball.reelAt < 0.2);
    await p.clock.resume();
    await reload();
    assert.equal((await read()).ball.reelAt, s.ball.reelAt);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'golden-detour',
  async ({ p, dir, reload, saved, tap, check }) => {
    const R = require(path.join(dir, 'game.js')),
      levels = require(path.join(dir, 'levels.js')),
      k = 'ink:golden-detour:1';
    await tap('#challenge');
    await tap('.map [data-idx="6"]');
    const s = R.start(levels.trials[6]),
      pots = R.plans({ ...s, budget: s.par })[0];
    for (const [i, n] of pots.entries()) for (let a = 0; a < n; a++) await tap('#stage [data-choice="' + i + '"]');
    await reload();
    assert.deepEqual((await saved(k)).s.pots, pots);
    await tap('#stage [data-choice="10"]');
    await check('chute');
    await tap('#buttons [data-choice="6"]');
    await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).s.end === 1, k);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'paint-recipes',
  async ({ reload, loc, tap, point, key, check, hand }) => {
    const tube = (n) => '.tube:nth-child(' + n + ')';
    await tap(tube(1));
    await tap(tube(2));
    const f = await hand();
    await f.down(...(await point(tube(1), 0.5, 0.45)));
    await f.move(...(await point(tube(3), 0.5, 0.45)));
    await check('trade');
    await f.up();
    assert.match(await loc('#meter').innerText(), /100%/);
    await reload();
    assert.match(await loc('#meter').innerText(), /100%/);
    await key('Shift+Digit2');
    assert.equal(await loc(tube(2) + ' em').textContent(), '');
    await tap(tube(2));
    assert.match(await loc('#meter').innerText(), /100%/);
    await tap('#mode');
    await tap(tube(4));
    await tap(tube(5));
    const [x, y] = await point(tube(4), 0.5, 0.3);
    await f.down(x, y);
    await f.move(x, y + 29);
    await f.up();
    assert.equal(await loc(tube(4) + ' em').textContent(), '');
    assert.equal(await loc(tube(5) + ' em').textContent(), '1');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'twin-cut',
  async ({ reload, saved, loc, tap, point, check, hand }) => {
    const at = (x, y) => point('#canvas', x / 480, y / 460),
      f = await hand(),
      read = async () => (await saved('boopland:twin-cut:v1')).draft.S;
    await f.down(...(await at(240, 108)));
    await f.move(...(await at(216, 195)));
    await f.move(...(await at(198, 294)));
    await f.up();
    const q = await read();
    assert(q.n >= 61);
    await f.down(...(await at(198, 294)));
    await f.move(...(await at(216, 193)));
    await check('recut');
    await f.up();
    const z = await read();
    assert(z.n <= 30);
    assert.equal(z.x.length, z.n + 1);
    await reload();
    await tap('#undo');
    assert.equal((await read()).n, q.n);
    await tap('#redo');
    assert.equal((await read()).n, z.n);
    await f.down(...(await at(216, 193)));
    await f.move(...(await at(275, 282)));
    await f.move(...(await at(240, 380)));
    await f.up();
    assert((await read()).complete);
    assert.match(await loc('#progress').innerText(), /2\s*\/\s*2/);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'paper-farm',
  async ({ p, reload, saved, loc, tap, point, hit, check, hand }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const k = 'boopland-paper-farm-v1',
      plot = (i) => '[data-plot="' + i + '"]';
    await hit(plot(0));
    await step(16400);
    assert(await loc(plot(0)).evaluate((el) => el.classList.contains('ready')));
    const f = await hand();
    await f.down(...(await point(plot(0), 0.5, 0.5)));
    await f.move(...(await point(plot(1), 0.5, 0.5)));
    await check('compost');
    await f.up();
    const s = await saved(k);
    assert.equal(s.inventory.wheat, 4);
    assert(s.plots[1].rich);
    assert.equal(s.plots[1].crop, null);
    await p.clock.resume();
    await reload();
    await tap(plot(1));
    assert.equal((await saved(k)).plots[1].count, 4);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'one-page-detective',
  async ({ p, reload, saved, loc, tap, check }) => {
    const k = 'boopland-one-page-detective-v1',
      read = async () => (await saved(k)).cases[0];
    const pair = await p.evaluate(() => DetectiveCases.definitions[0].pairs[0]),
      n = pair.w * 6 + pair.e,
      btn = (i) => '[data-note="' + i + '"]';
    for (let i = 0; i < 6; i++) await tap('[data-clue="' + i + '"]');
    await tap('#tab-links');
    await tap(btn((n + 1) % 18));
    await tap(btn((n + 1) % 18));
    await tap(btn(n));
    assert.equal((await read()).pencil[n], 1);
    await reload();
    assert.equal(await loc(btn(n)).textContent(), '?');
    assert.equal(await loc(btn((n + 1) % 18)).textContent(), '×');
    await check('matrix');
    await tap('#challenge');
    assert.deepEqual((await read()).links, [0]);
    assert.equal((await read()).errors, 0);
    assert.equal((await read()).hints, 0);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);
