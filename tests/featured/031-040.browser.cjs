'use strict';
const { play } = require('./visit.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');

play(
  'puffer-hoops',
  async ({ p, reload, saved, tap, point, key, check, hand, touch }) => {
    const k = 'boopland-puffer-hoops-v1';
    const start = new Date('2026-04-22T12:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const f = await hand(),
      pt = await point('#hold', 0.5, 0.5),
      down = () => (touch ? f.down(...pt) : p.keyboard.down('Space')),
      up = () => (touch ? f.up() : p.keyboard.up('Space'));
    await down();
    await p.clock.runFor(980);
    await up();
    await p.clock.runFor(3100);
    const fail = (await saved(k)).s;
    assert.equal(fail.passed, 1);
    assert.equal(fail.phase, 'miss');
    await tap('#slow');
    await check('loop');
    await down();
    await p.clock.runFor(280);
    const retry = await saved(k);
    assert(retry.practiced);
    assert.equal(retry.s.tick, fail.entry.tick);
    assert.deepEqual(retry.s.echo, fail.trace);
    await check('trail');
    await up();
    await p.clock.runFor(520);
    await key('p');
    assert((await saved(k)).best.every((n) => !n));
    await p.clock.resume();
  },
  [
    [320, 568],
    [390, 844, 'fr'],
    [1280, 720, 'en'],
  ],
);

play(
  'cats-dinner',
  async ({ p, reload, saved, loc, tap, check }) => {
    const name = 'boopland-cats-dinner-v1';
    await tap('#levels');
    await check('select');
    await tap('[data-act=delivery]');
    await tap('[data-index="60"]');
    await check('delivery');
    const feed = async (i) => {
      await tap('#p' + i + '.tin');
      await loc('#p' + i + '.tin').waitFor({ state: 'detached' });
    };
    await feed(9);
    await feed(14);
    await loc('#p2.sleep').waitFor();
    await reload();
    assert(await loc('#p2.sleep').isVisible());
    await check('home');
    await tap('#undo');
    assert(await loc('#p14 .house').isVisible());
    await feed(14);
    await feed(0);
    await feed(7);
    await loc('#card [data-act=next]').waitFor();
    const book = await saved(name);
    assert.equal(book.runs[60].route.length, 4);
    assert(book.scores[60] > 0);
    assert.equal(book.scores[0], 0);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'yesterday-watch',
  async ({ p, reload, saved, loc, tap, check }) => {
    const k = 'boopland:yesterday-watch:1';
    const tapes = [
      [
        [0, 0, 0],
        [120, 0, 0],
      ],
      [
        [0, 2, 0],
        [120, 2, 0],
      ],
      [
        [0, 1, 0],
        [120, 1, 0],
      ],
    ];
    await p.evaluate(
      ([k, tapes]) => localStorage.setItem(k, JSON.stringify({ index: 0, books: { 0: { d: 2, tapes } } })),
      [k, tapes],
    );
    await reload();
    await tap('#close');
    await tap('#days button:first-child');
    await check('records');
    await tap('[data-shift="0"]');
    await tap('[data-socket="2"]');
    assert(await loc('#applyShift').isDisabled());
    assert.equal(await loc('.shiftReport .unsafe').count(), 2);
    assert.deepEqual((await saved(k)).books[0].tapes, tapes);
    await check('forecast');
    await tap('[data-socket="1"]');
    assert(await loc('#applyShift').isEnabled());
    await tap('#applyShift');
    await reload();
    tapes[0][0][1] = 1;
    assert.deepEqual((await saved(k)).books[0].tapes, tapes);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'marble-works',
  async ({ reload, saved, loc, tap, key, check, touch }) => {
    const k = 'boopland:marble-works:1:';
    await tap('#levels');
    await tap('.repairLink');
    await tap('[data-repair="0"]');
    await check('linked');
    if (touch) await tap('[data-gear="0"]');
    else {
      await loc('[data-gear="0"]').focus();
      await key('Enter');
    }
    const x = await saved(k + 'boardgear-1');
    await tap('#undo');
    const y = await saved(k + 'boardgear-1');
    assert.equal(y.a.filter((e, i) => e?.d !== x.a[i]?.d).length, 2);
    await tap('#redo');
    await reload();
    await tap('[data-gear="1"]');
    await tap('#run');
    await tap('#speed');
    await loc('#edit').waitFor({ timeout: 10000 });
    assert.equal(await saved(k + 'fixed41'), true);
    assert.equal(await saved(k + 'record2'), null);
    await tap('#run');
    assert.equal(await saved(k + 'last'), 'gear-2');
    await tap('#par');
    await tap('[data-repair="11"]');
    await check('clocks');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'cotton-cloud',
  async ({ reload, saved, loc, tap, point, key, check, hand }) => {
    const k = 'boopland-cotton-cloud-v1',
      art = loc('#art');
    await art.focus();
    for (let j = 0; j < 11; j++) await key('Space');
    assert.equal((await saved(k)).state.phase, 3);
    await tap('#choices button:nth-child(2)');
    await tap('#strand');
    await tap('#choices button:nth-child(3)');
    const stroke = async () => {
      const f = await hand();
      await f.down(...(await point(art, 0.245, 0.38)));
      for (let i = 1; i <= 8; i++)
        await f.move(...(await point(art, 0.245 + 0.064 * i, 0.38 - 0.062 * Math.sin(i * 0.3927))));
      await f.up();
    };
    await stroke();
    const first = (await saved(k)).state;
    assert(first.sweets.length >= 7);
    for (const [i, sweet] of first.sweets.entries()) assert.equal(sweet[0], i % 2 ? 2 : 1);
    await check('garland');
    await reload();
    await tap('#undo');
    assert.equal((await saved(k)).state.sweets.length, 0);
    await art.focus();
    await key('Enter');
    assert((await saved(k)).state.sweets.length >= 5);
    await tap('#done');
    const data = await saved(k);
    assert.equal(data.photos.length, 1);
    assert.deepEqual(data.photos[0].sweets, data.state.sweets);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'wax-letter',
  async ({ p, go, reload, saved, loc, tap, point, key, check, hand, width, height }) => {
    const k = 'boopland-wax-letter-v1';
    await tap('#go');
    await loc('#marble:enabled').waitFor();
    await tap('#marble');
    const canvas = loc('#desk'),
      sample = async () => {
        await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
        return canvas.evaluate((c) => c.toDataURL());
      };
    const before = await sample();
    const f = await hand();
    await f.down(...(await point(canvas, 0.4, 0.43)));
    await f.move(...(await point(canvas, 0.48, 0.57)));
    await f.move(...(await point(canvas, 0.6, 0.47)));
    await f.up();
    assert.equal((await saved(k)).draft.pulls.length, 1);
    assert(before !== (await sample()));
    await check('swirl');
    await tap('#undo');
    assert.equal((await saved(k)).draft.pulls.length, 0);
    await canvas.focus();
    await key('Enter');
    await reload();
    assert.equal((await saved(k)).draft.pulls.length, 1);
    await tap('#go');
    await loc('#full:enabled').waitFor();
    await tap('#full');
    await tap('#go');
    await tap('#go');
    const sealed = () =>
      canvas.evaluate((c) => c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3]);
    assert.equal(await sealed(), 255);
    await check('pressed');
    await tap('#album');
    await tap('#pages button');
    await sample();
    assert.equal(await sealed(), 255);
    const s = await saved(k);
    assert.equal(s.album[0].pulls.length, 1);
    assert.equal(s.album[0].strokes.length, 1);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'walking-cottage',
  async ({ reload, saved, loc, tap, point, key, check, hand, touch }) => {
    const k = 'boopland.walking-cottage.v1';
    await key('ArrowRight');
    await tap('#levels');
    await tap('.options button:nth-child(3)');
    await check('menu');
    await tap('.tiles button:first-child');
    await check('ice');
    const move = async () => {
      if (!touch) return key('ArrowRight');
      const f = await hand();
      await f.down(...(await point('#inside', 0.3, 0.5)));
      await f.move(...(await point('#inside', 0.8, 0.5)));
      await f.up();
    };
    await tap('#hint');
    assert.equal(await loc('[data-landing]').count(), 1);
    await check('slide');
    await move();
    const prev = await loc('#mouse').evaluate((g) => g.parentNode.getAttribute('transform'));
    await move();
    assert.notEqual(await loc('#mouse').evaluate((g) => g.parentNode.getAttribute('transform')), prev);
    await tap('#undo');
    await move();
    await reload();
    const data = await saved(k);
    assert.equal(data.paths[48], 'RR');
    assert.equal(data.paths[0], 'R');
    for (const d of 'RRRRRUR') await key(d === 'U' ? 'ArrowUp' : 'ArrowRight');
    await loc('#sheet[open]').waitFor();
    assert.equal((await saved(k)).best[48], 'RRRRRRRUR');
    await tap('.primary');
    assert.equal((await saved(k)).cur, 49);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'monster-tasters',
  async ({ dir, reload, saved, loc, tap, key, check }) => {
    const k = 'boopland:monster-tasters:v1',
      R = require(path.join(dir, 'recipes.js'));
    await tap('#book');
    await tap('.modes button:last-child');
    await check('menu');
    await tap('[data-do="jump"][data-value="30"]');
    const r = (await saved(k)).rounds[30],
      T = R.table(2, r.variant, true),
      food = (v) => '#tray [data-value="' + v + '"]';
    const [a, b] = T.tray;
    await tap(food(a));
    assert.equal(await loc('.waiting').count(), 1);
    await check('pack');
    await reload();
    assert.equal(await loc('.sample.packed').count(), 1);
    assert.equal(await loc('#options :enabled').count(), 0);
    await tap(food(b));
    await loc('#popup.conflict[open]').waitFor();
    await check('pair');
    await tap('#popup [data-do="undo"]');
    await tap(food(a));
    assert.deepEqual((await saved(k)).rounds[30].tests, []);
    await tap('[data-do="hint"]');
    await tap('[data-do="spot"]');
    await tap('.sample.suggested');
    const next = T.batch.next((await saved(k)).rounds[30].tests);
    await key(String(1 + r.samples.indexOf(next)));
    await check('reveal');
    assert.equal(await loc('#records .tried').count(), 2);
    await tap('#options [data-value="' + r.secret + '"]');
    await loc('#popup.won[open]').waitFor();
    const state = await saved(k);
    assert.equal(state.rounds[30].wins, 1);
    assert.equal(state.rounds[0].wins, 0);
    await tap('#popup [data-do="next"]');
    assert.equal((await saved(k)).at, 31);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'twin-snack',
  async ({ reload, saved, loc, tap, hit, key, check }) => {
    const k = 'boopland:twin-snack:v1';
    await tap('#levels');
    await tap('#chapters button:nth-child(7)');
    await check('menu');
    await tap('#previews button:first-child');
    await check('star');
    const counts = () => loc('#ends b').allTextContents();
    assert.deepEqual(await counts(), ['2', '1']);
    await hit('#board', 172 / 544, 172 / 444);
    assert.equal((await saved(k)).games[36].trail, '1');
    assert.deepEqual(await counts(), ['1', '2']);
    await tap('#undo');
    assert.deepEqual(await counts(), ['2', '1']);
    await key('ArrowLeft');
    await reload();
    assert.deepEqual(await counts(), ['1', '2']);
    await check('flip');
    for (const input of ['ArrowUp', 'ArrowRight', 'x', 'ArrowUp', 'ArrowLeft']) await key(input);
    assert.equal((await saved(k)).games[36].best, '10345');
    await tap('#watch');
    await loc('#viewer:not([hidden])').waitFor();
    await tap('#exit');
    await tap('#next');
    assert.equal((await saved(k)).i, 37);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'glow-ricochet',
  async ({ go, reload, saved, loc, tap, hit, key, check, width, height }) => {
    const k = 'boopland:glow-ricochet:1';
    await tap('#map');
    await tap('.decks button:last-child');
    await check('menu');
    await tap('.levels button:first-child');
    await tap('#guide');
    await check('crab');
    const [x, y] = height > width ? [329 / 480, 1 - 332 / 720] : [332 / 720, 329 / 480];
    await hit('#board', x, y);
    assert.equal((await saved(k)).turns[24], 1);
    assert((await loc('#note').innerText()).includes('°'));
    await reload();
    assert.equal((await saved(k)).index, 24);
    await check('pivot');
    for (let j = 0; j < 14; j++) await key('ArrowRight');
    await tap('#go');
    await loc('#app[data-state="win"]').waitFor();
    await check('win');
    assert.equal((await saved(k)).best[24], 2);
    await tap('#go');
    await key('1');
    assert.equal((await saved(k)).turns[25], 1);
    await tap('#map');
    await tap('.levels button:last-child');
    await key('2');
    assert.equal((await saved(k)).turns[35], 4);
    await check('last');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);
