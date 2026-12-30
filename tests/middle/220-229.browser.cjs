'use strict';
const { play } = require('./visit.cjs'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs'),
  vm = require('node:vm');

play(
  'freeze-step',
  async ({ p, go, reload, loc, tap, point, key, check, hand, touch }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);

    await tap('#go');
    await tap('#act');
    const f = await hand();
    if (touch) await f.down(...(await point('canvas', 0.87, 0.9)));
    else await p.keyboard.down('ArrowUp');
    await step(1820);
    await check('pace');
    await step(1530);
    if (touch) await f.up();
    else await p.keyboard.up('ArrowUp');
    assert.match(await loc('#dots').textContent(), /1\s*\/\s*6/);
    assert.match(await loc('#stat').textContent(), /Ⅱ 1/);
    await tap('#pause');
    await step(200);
    await key('Escape');
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'yesterday-parcel',
  async ({ reload, saved, loc, tap, hit, key, check }) => {
    const k = 'boopland:yesterday-parcel:v1',
      read = async () => (await saved(k)).draft.S;
    await tap('#extras button');
    await tap('#main');
    assert(!(await read()).verified);
    await hit('#canvas', 0.18, 0.346);
    await hit('#canvas', 0.18, 0.84);
    assert.deepEqual((await read()).letters, [2, 1, 0]);
    await tap('#undo');
    await tap('#redo');
    await reload();
    await loc('#canvas').focus();
    await key('2');
    await key('3');
    await key('Enter');
    assert((await read()).verified);
    await check('letters');
    assert.equal((await saved(k)).stars[0], undefined);
    assert.deepEqual((await read()).picks, [-1, -1]);
    await tap('#main');
    await hit('#canvas', 0.8, 0.88);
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
  'fog-lens',
  async ({ p, dir, reload, saved, tap, check }) => {
    const { r, book } = vm.runInNewContext(
      ['rules.js', 'levels.js']
        .map((f) => fs.readFileSync(path.join(dir, f), 'utf8').replaceAll('\r\n', '\n'))
        .join('\n') + ';({r:rules,book})',
    );
    const k = 'ink:fog-lens:1',
      idx = book.trials.findIndex((l) => l[4] === 3);
    await tap('#challenge');
    await tap('.map [data-idx="' + idx + '"]');
    let s = r.start(book.trials[idx]);
    while (!s.end) {
      const m = r.hint(s);
      await tap('#stage [data-choice="' + m + '"]');
      if (!s.steps) await check('tide');
      await tap('#buttons [data-choice="apply"]');
      s = r.apply(s, m);
      await p.waitForFunction((k) => !JSON.parse(localStorage.getItem(k)).pending, k);
      if (s.steps === 1) await reload();
      assert.equal((await saved(k)).s.k, s.k);
    }
    assert.equal((await saved(k)).s.end, 1);
    await tap('#close');
    await tap('#levels');
    await tap('[data-to="create"]');
    const share = p.locator('#share');
    const original = await share.inputValue();
    assert.match(original, /^L/);
    await tap('#drawboard [data-choice="39"]');
    assert.equal(await share.inputValue(), 'V' + original.slice(1));
    const [field, locks] = book.trials[idx];
    const code = 'V' + Array.from(field, (v, i) => +v + 2 * Number(locks.includes(i))).join('');
    await share.fill(code);
    await tap('[data-to="load"]');
    await tap('[data-to="run"]');
    assert.equal((await saved(k)).chosen, code);
    await reload();
    assert.equal((await saved(k)).chosen, code);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'clock-clips',
  async ({ reload, saved, tap, point, key, check, hand }) => {
    const k = 'boopland-clock-clips-1',
      read = async () => (await saved(k)).progress['m.0'],
      f = await hand();
    const a = await point('#board [data-a=r0]', 0.34, 0.5),
      b = await point('#board [data-a=r1]', 0.46, 0.5);
    await f.down(...a);
    await f.move(...b);
    await check('sync');
    await f.up();
    assert.deepEqual((await read()).actions, ['g17']);
    await reload();
    await tap('#undo');
    assert.equal((await read()).cursor, 0);
    await tap('#redo');
    await key('Shift+ArrowLeft');
    let result = await read();
    assert.deepEqual(result.actions, ['g17', 'g23']);
    assert(!result.hint);
    await tap('#reset');
    await tap('[data-do=k0]');
    await key('Shift+ArrowRight');
    assert.deepEqual((await read()).actions, ['k0']);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'thaw-clues',
  async ({ dir, go, reload, saved, loc, tap, key, check }) => {
    const k = 'boopland-thaw-clues-1',
      read = async () => (await saved(k)).progress['m.0'],
      row = (i) => tap('#board [data-a=c' + i + ']');
    await row(0);
    await key('Shift+2');
    assert.equal(await loc('[data-difference]').count(), 1);
    await tap('#board [data-a=a1]');
    assert.match(await loc('#message').textContent(), /0 → 0 \/ 1/);
    await tap('#board [data-a=a0]');
    await check('proof');
    assert.match(await loc('#message').textContent(), /0 → 1 \/ 1/);
    assert(!(await read()));
    await tap('#actions [data-do=go]');
    await loc('#actions [data-do=go]').waitFor({ state: 'hidden' });
    await reload();
    assert.deepEqual((await read()).actions, ['a0']);
    const first = vm.runInNewContext(
      fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replaceAll('\r\n', '\n').split('const seq =')[0] +
        ';levels[0]',
    );
    await row(first.real);
    assert.equal((await saved(k)).stars['m.0'], 3);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'woodblock-print',
  async ({ reload, saved, loc, tap, point, check, hand }) => {
    const k = 'woodblock-print-studio-v2',
      f = await hand();
    await f.down(...(await point('[data-turn-grip]', 0.5, 0.5)));
    await f.move(...(await point('#surface', 0.98, 0.21)));
    await f.up();
    assert.match(await loc('#angle').textContent(), /X 12\s+Y -8\s+\+\d+°/);
    await tap('#free');
    await tap('.zoom');
    const cmd = (a) => tap('[data-act="' + a + '"]');
    await cmd('pen');
    await cmd('axisX');
    await cmd('axisY');
    await f.down(...(await point('#board', 0.18, 0.34)));
    await f.move(...(await point('#board', 0.35, 0.14)));
    await f.move(...(await point('#board', 0.42, 0.4)));
    await f.up();
    await check('carve');
    assert.equal((await loc('#board mask > path:last-child').getAttribute('d')).split('M').length, 5);
    await cmd('apply');
    await tap('#print');
    await reload();
    assert.equal((await saved(k)).books.free.layers[0].cuts[0].reflect, 3);
    await tap('#undo');
    assert.equal((await saved(k)).books.free.draft.cuts.length, 1);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'tidal-table',
  async ({ reload, saved, loc, tap, check }) => {
    const k = 'boopland-tidal-table-v1',
      read = () => saved(k);
    await tap('#begin');
    await tap('#duet');
    await check('menu');
    await tap('#pair-0');
    assert.equal((await read()).side, 0);
    await tap('#undo');
    assert.equal((await read()).side, undefined);
    await tap('#duet');
    await tap('#pair-0');
    await check('both');
    const before = await read();
    await tap('#open');
    await tap('#finish');
    await loc('#mix-receipt').waitFor();
    const after = await read(),
      f = after.history[0];
    assert(f.counts.every((n) => n > 0));
    assert.equal(before.fish - after.fish, f.counts[0]);
    assert.equal(before.veg - after.veg, f.counts[1]);
    await reload();
    assert.equal((await read()).history.length, 1);
    await tap('#next-day');
    assert.equal((await read()).side, 0);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'ant-burrow',
  async ({ reload, saved, loc, tap, check }) => {
    const k = 'boopland:ant-burrow:v1',
      read = async () => (await saved(k)).state;
    await tap('#economy');
    await tap('#content button[data-action=amber]');
    await tap('button[data-limit="0"]');
    assert.equal((await read()).porters, 0);
    await tap('#cell16');
    await tap('#cell16');
    assert.equal((await read()).tiles[16], 'amber');
    await tap('#cell16');
    await check('crew');
    await tap('button[data-limit="3"]');
    await reload();
    assert.equal((await read()).porters, 3);
    await tap('#cell16');
    assert(await loc('button[data-limit="3"]').evaluate((b) => b.classList.contains('selected')));
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'cat-onsen',
  async ({ p, reload, saved, tap, check }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);

    const keyName = 'boopland:cat-onsen:1',
      act = (a) => tap('[data-act="' + a + '"]');
    await act('place0');
    await act('place1');
    await tap('#stats button');
    await act('booking');
    await act('seat20');
    await act('seat31');
    await act('order1');
    await check('book');
    await tap('#actions [data-act=close]');
    await reload();
    assert.deepEqual((await saved(keyName)).p.booking, { meal: 1, slots: [2, 3, -1] });
    await act('serve');
    await step(6200);
    await act('nextShift');
    const after = await saved(keyName);
    assert.equal(after.s.turn, 1);
    assert.deepEqual(after.p.slots, [2, 3, -1]);
    assert.equal(after.p.meal, 1);
    await check('arrive');
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'crayon-rush',
  async ({ p, reload, saved, tap, point, check, hand }) => {
    const start = new Date('2026-12-31T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await p.clock.pauseAt(new Date(+start + 30000));
    const step = (n) => p.clock.runFor(n);

    const f = await hand(),
      k = 'boopland:crayon-rush:1';
    await f.down(...(await point('#board', 0.1, 0.9)));
    for (const [a, b] of [
      [0.49, 0.9],
      [0.49, 0.48],
      [0.86, 0.48],
      [0.86, 0.25],
    ])
      await f.move(...(await point('#board', a, b)));
    await f.up();
    await step(680);
    await check('route');
    await step(910);
    await tap('#pause');
    const snap = (await saved(k)).snapshot,
      p0 = snap.pens[0];
    assert(p0.x > 190 && p0.x < 230 && p0.y < 370);
    assert(snap.runs.length > 300);
    await reload();
    assert.equal((await saved(k)).snapshot.tick, snap.tick);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);
