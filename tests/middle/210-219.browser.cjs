'use strict';
const { play } = require('./visit.cjs'),
  assert = require('node:assert/strict'),
  path = require('node:path');

play(
  'bread-brake',
  async ({ p, go, reload, loc, tap, hit, key, check }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    await tap('#go');
    await step(2530);
    assert.equal(await loc('#act').getAttribute('data-cue'), null);
    await tap('#act');
    await step(233);
    assert(await loc('#act').isEnabled());
    await key('Space');
    await step(127);
    assert(await loc('#act').isDisabled());
    await check('chute');
    await hit('canvas');
    await step(678);
    assert.match(await loc('#dots').textContent(), /1\s*\/\s*4/);
    await check('basket');
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'monster-outfit',
  async ({ p, dir, reload, saved, tap, check }) => {
    const keyName = 'ink:monster-outfit:1',
      R = require(path.join(dir, 'game.js')),
      row = require(path.join(dir, 'levels.js')).trials[0];
    let s = R.start(row);
    await tap('#challenge');
    await tap('.map [data-idx="0"]');
    const choose = (m) => tap('#stage [data-choice="' + m + '"]');
    for (let j = 0; j < row[1].length; j++) {
      const m = R.hint(s);
      await choose(m);
      if (j === 1) {
        await check('relay');
        await tap('[data-choice="study"]');
        await tap('[data-to="forward"]');
        await tap('[data-to="resume"]');
      }
      await tap('#buttons [data-choice="ok"]');
      s = R.apply(s, m);
      if (j === 0) {
        await reload();
        assert.equal((await saved(keyName)).s.carry, s.carry);
      }
      await p.waitForFunction((k) => !JSON.parse(localStorage.getItem(k)).pending, keyName);
    }
    assert.equal((await saved(keyName)).s.hp, row[2]);
    assert.equal((await saved(keyName)).s.end, 1);
    await check('won');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'invisible-kitty',
  async ({ p, go, reload, loc, tap, hit, check }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);
    const place = async (i) =>
      hit(
        'canvas',
        (230 + 163 * Math.sin((Math.PI * i) / 4)) / 460,
        (265 - 192 * Math.cos((Math.PI * i) / 4)) / 530,
      );
    await tap('#go');
    await step(2190);
    await place(1);
    await step(3480);
    await check('leap');
    await place(2);
    await step(85);
    assert.match(await loc('#dots').textContent(), /2\s*\/\s*4/);
    await check('caught');
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'bamboo-bites',
  async ({ p, dir, reload, saved, tap, check }) => {
    const R = require(path.join(dir, 'game.js')),
      book = require(path.join(dir, 'levels.js')),
      k = 'ink:bamboo-bites:1';
    let s = R.start(book.trials[0]);
    await tap('#challenge');
    await tap('.map [data-idx="0"]');
    for (let i = 0; i < 4; i++) {
      const m = R.hint(s);
      await tap('#stage [data-choice="' + m + '"]');
      if (i === 0) await check('preview');
      await tap('#buttons [data-choice="ok"]');
      s = R.apply(s, m);
      await p.waitForFunction((k) => !JSON.parse(localStorage.getItem(k)).pending, k);
      if (i === 0) {
        await reload();
        assert.equal((await saved(k)).s.pattern, '1');
        await tap('#undo');
        assert.equal((await saved(k)).s.pattern, '0');
        await tap('#redo');
        await check('tide');
      }
      assert.equal((await saved(k)).s.pattern, s.pattern);
    }
    assert.equal((await saved(k)).s.end, 1);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'curl-salon',
  async ({ reload, saved, loc, tap, point, key, check, hand }) => {
    const k = 'boopland:curl-salon:v1',
      read = async () => (await saved(k)).draft.S;
    const f = await hand(),
      comb = async (from, to) => {
        await f.down(...(await point('#canvas', 0.2, from / 460)));
        await f.move(...(await point('#canvas', 0.2, to / 460)));
        await f.up();
      };
    await comb(212, 136);
    await comb(211, 124);
    assert.equal((await read()).locks[0], 277);
    await check('coils');
    await tap('#undo');
    assert.equal((await read()).locks[0], 289);
    await tap('#redo');
    await reload();
    assert.equal((await read()).coils[0], 2);
    await comb(190, 242);
    assert.equal((await read()).locks[0], 289);
    await loc('#canvas').focus();
    await key('1');
    await key('v');
    assert.equal((await read()).locks[0], 301);
    await key('Home');
    await key('ArrowUp');
    await key('ArrowUp');
    await key('Space');
    assert.equal((await read()).locks[0], 210);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'thirty-winters',
  async ({ reload, saved, loc, tap, point, hit, key, check, hand }) => {
    const k = 'boopland:thirty-winters:v1',
      read = async () => (await saved(k)).draft.S,
      tool = (i) => tap('#extras button:nth-child(' + i + ')');
    await tool(1);
    await hit('#canvas', 0.2, 0.3);
    await tool(1);
    await tool(1);
    const f = await hand();
    await f.down(...(await point('#canvas', 0.55, 0.5)));
    await f.move(...(await point('#canvas', 0.46, 0.4)));
    await check('windows');
    await f.up();
    assert.deepEqual((await read()).photos, [1, 2, 0, 3]);
    await tool(2);
    assert.deepEqual((await read()).photos, [0, 2, 1, 3]);
    await tap('#undo');
    assert.deepEqual((await read()).photos, [1, 2, 0, 3]);
    await tap('#redo');
    await reload();
    await loc('#canvas').focus();
    for (const a of ['l', '2', '3', 'ArrowLeft', 'x']) await key(a);
    const s = await read();
    assert.deepEqual(s.photos, [0, 1, 2, 3]);
    assert.equal(s.tips, 0);
    await tap('#main');
    await loc('dialog[open] .stars').waitFor();
    assert.equal((await saved(k)).stars[0], 3);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'shadow-pin',
  async ({ p, reload, saved, loc, tap, check, hand }) => {
    const k = 'boopland:shadow-pin:1',
      read = async () => (await saved(k)).moves,
      f = await hand();
    const orbit = async (x, y) =>
      p.evaluate(
        ({ x, y }) => {
          const q = new DOMPoint(x, y).matrixTransform(document.querySelector('#board').getScreenCTM());
          return [q.x, q.y];
        },
        { x, y },
      );
    await tap('#actions [data-a=pin]');
    await f.down(...(await orbit(104, 204)));
    await f.move(...(await orbit(210, 310)));
    await f.move(...(await orbit(316, 204)));
    await check('orbit');
    assert.equal(await loc('#board [data-ghost] text').count(), 2);
    await f.up();
    assert.deepEqual(await read(), ['pin', 'ccw', 'ccw']);
    await tap('#undo');
    await reload();
    assert.deepEqual(await read(), ['pin', 'ccw']);
    await tap('#undo');
    await f.down(...(await orbit(104, 204)));
    await f.move(...(await orbit(210, 310)));
    await f.move(...(await orbit(104, 204)));
    await f.up();
    assert.deepEqual(await read(), ['pin']);
    await tap('#actions [data-a=cw]');
    assert.equal((await saved(k)).records[0].best, 2);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'floor-catch',
  async ({ p, reload, saved, loc, tap, check, hand }) => {
    const f = await hand(),
      k = 'boopland:floor-catch:1',
      at = (x, y = 106) =>
        p.evaluate(
          ([x, y]) => {
            const q = new DOMPoint(x, y).matrixTransform(document.querySelector('#board').getScreenCTM());
            return [q.x, q.y];
          },
          [x, y],
        );
    await f.down(...(await at(66)));
    await f.move(...(await at(162)));
    await f.move(...(await at(66)));
    await f.up();
    assert.deepEqual((await saved(k)).moves, ['right', 'left']);
    await tap('#undo');
    await tap('#undo');
    await reload();
    await f.down(...(await at(66)));
    await f.move(...(await at(258)));
    await f.move(...(await at(258, 300)));
    await f.up();
    assert.deepEqual((await saved(k)).moves, []);
    await f.down(...(await at(66)));
    await f.move(...(await at(258)));
    await check('match');
    assert.equal(await loc('#board [data-ghost] text').count(), 5);
    await f.up();
    assert.equal((await saved(k)).records[0].best, 2);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'frame-witness',
  async ({ reload, saved, loc, tap, point, key, check, hand }) => {
    const k = 'boopland:frame-witness:v1',
      read = async () => (await saved(k)).draft.S,
      f = await hand(),
      drag = async (a, b, c, d) => {
        await f.down(...(await point('#canvas', a / 480, b / 460)));
        await f.move(...(await point('#canvas', c / 480, d / 460)));
      };
    await drag(298, 391, 298, 230);
    await f.up();
    assert.equal((await read()).out, 4);
    await tap('#undo');
    assert(!(await read()).out);
    await tap('#redo');
    await reload();
    assert.equal((await read()).out, 4);
    await drag(96, 93, 66, 391);
    await f.up();
    assert.equal((await read()).pick, 0);
    await drag(373, 83, 66, 391);
    await check('link');
    await f.up();
    assert.deepEqual((await read()).marks, [0, 2]);
    await tap('#main');
    assert.equal((await read()).phase, 1);
    assert(!(await read()).out);
    await loc('#canvas').focus();
    await key('Shift+6');
    assert.equal((await read()).out, 2);
    for (const a of ['4', '3', '6', 'Enter']) await key(a);
    await loc('dialog[open] .stars').waitFor();
    assert.equal((await saved(k)).stars[0], 3);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'chick-dodge',
  async ({ p, go, reload, loc, tap, point, key, check, hand, touch }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);

    await tap('#go');
    await step(1480);
    if (touch) {
      const f = await hand();
      await f.down(...(await point('canvas', 0.52, 0.5)));
      await f.move(...(await point('canvas', 0.24, 0.5)));
      await f.up();
    } else await key('ArrowLeft');
    await step(32);
    await check('block');
    await step(165);
    const text = await loc('#tip').textContent();
    assert.equal(text, await p.evaluate(() => window.BooplandI18n.t('chick-dodge.deflected')));
    assert.match(await loc('#dots').textContent(), /0\s*\/\s*1/);
    await step(1390);
    await p.keyboard.down('Space');
    await step(435);
    await p.keyboard.up('Space');
    await step(350);
    assert.match(await loc('#dots').textContent(), /✓ 1/);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);
