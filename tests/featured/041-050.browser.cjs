'use strict';
const { play } = require('./visit.cjs');
const assert = require('node:assert/strict');

play(
  'curve-kick',
  async ({ p, reload, saved, loc, tap, point, key, check, hand }) => {
    const k = 'boopland:curve-kick:1',
      act = (v) => '#actions [data-act="' + v + '"]',
      start = '#sheetActions [data-act="start"]';
    await tap(act('practice'));
    await tap('[name=patrol]');
    await check('practice');
    await tap(start);
    const f = await hand(),
      c = '#pitch';
    await f.down(...(await point(c, 0.5, 0.8)));
    await f.move(...(await point(c, 0.59, 0.46)));
    await f.move(...(await point(c, 0.42, 0.2)));
    await p.waitForTimeout(180);
    await check('aim');
    await f.up();
    await loc(act('replay')).waitFor();
    const state = await saved(k);
    assert(state.practice.patrol);
    assert(state.shot.startAt > 0);
    await reload();
    assert.equal((await saved(k)).shot.startAt, state.shot.startAt);
    await tap(act('replay'));
    await tap(act('camera'));
    await tap(act('back'));
    await tap(act('retry'));
    await tap(act('duel'));
    await tap(start);
    await tap(act('patrol'));
    await key('ArrowRight');
    await check('place');
    await tap(act('confirm'));
    assert.equal((await saved(k)).duel.patrol, true);
    await key('q');
    await key('Enter');
    await loc(act('swap')).waitFor();
    await tap(act('swap'));
    assert.equal((await saved(k)).duel.patrol, false);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'spotless-cat',
  async ({ reload, saved, loc, tap, key, check }) => {
    const k = 'boopland:spotless-cat:2';
    await tap('#packs');
    await tap('[data-tab="3"]');
    await check('menu');
    await tap('[data-i="0"]');
    await check('roll');
    const y = async () => Number(await loc('#board [data-key=wool]').getAttribute('data-y')),
      start = await y();
    await tap('#board [data-a=up]');
    assert(start - (await y()) > 150);
    await tap('#undo');
    assert.equal(await y(), start);
    await tap('#redo');
    await reload();
    assert(start - (await y()) > 150);
    for (const a of ['Up', 'Right', 'Left', 'Right', 'Down', 'Down', 'Left']) await key('Arrow' + a);
    await loc('#advance').waitFor();
    const data = await saved(k);
    assert.equal(data.library[0].code, '414-Y11-');
    assert.equal(data.custom.records[0].best, 8);
    await tap('#advance');
    assert.equal((await saved(k)).library[1].code, '414-Y12-');
    await tap('#levels');
    await tap('[data-tab="2"]');
    await tap('#create');
    assert.equal(await loc('#code').inputValue(), '414-Y12-');
    await check('studio');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'edge-tunnels',
  async ({ reload, saved, loc, tap, key, check }) => {
    const k = 'boopland:edge-tunnels:1';
    await tap('#levels');
    await tap('[data-tab="3"]');
    await check('menu');
    await tap('[data-i="0"]');
    await check('duet');
    await tap('[data-a=raise]');
    await key('1');
    await tap('#undo');
    await tap('#redo');
    await reload();
    assert.deepEqual((await saved(k)).custom.moves, ['raise', 'raise']);
    assert.equal(await loc('#board [data-duet]').count(), 1);
    await key('1');
    await tap('[data-a=raise]');
    await loc('#advance').waitFor();
    const data = await saved(k);
    assert.equal(data.library[0].code, '423-A11-');
    assert.equal(data.custom.records[0].best, 4);
    await tap('#advance');
    await tap('#levels');
    await tap('[data-i="11"]');
    await check('echo');
    await tap('#packs');
    await tap('#create');
    assert.equal(await loc('#code').inputValue(), '423-A1C-');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'tug-trick',
  async ({ p, reload, loc, tap, point, check, hand }) => {
    const start = new Date('2026-02-01T00:00:00Z');
    await p.clock.install({ time: start });
    await reload();
    await tap('#pair');
    const f = await hand(),
      pt = await point('#act2', 0.5, 0.5);
    await p.clock.pauseAt(new Date(+start + 30000));
    const delay = (ms) => p.clock.runFor(ms);
    await f.down(...pt);
    await delay(450);
    await p.keyboard.down('KeyA');
    await delay(330);
    await p.keyboard.up('KeyA');
    await delay(48);
    await f.up();
    await delay(235);
    assert(await loc('#act2.rescue').count());
    await check('catch');
    await f.down(...pt);
    await delay(64);
    assert(await loc('#act2.held:not(.rescue)').count());
    await check('back');
    await f.up();
    await p.clock.resume();
    await tap('#pause');
    await tap('#options button:first-child');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'chalk-rally',
  async ({ p, reload, loc, tap, point, key, check, hand, lang }) => {
    const t = new Date('2026-02-02T00:00:00Z');
    await p.clock.install({ time: t });
    await reload();
    await tap('#pair');
    await p.clock.pauseAt(new Date(+t + 30000));
    const tick = (ms) => p.clock.runFor(ms);
    for (let i = 0; i < 2; i++) {
      await key('0');
      await tick(32);
      await key('Enter');
      await tick(1280);
    }
    await check('reuse');
    const f = await hand(),
      xy = (x, y) => point('canvas', x / 460, y / 530);
    await f.down(...(await xy(306, 380)));
    await f.move(...(await xy(276, 348)));
    await tick(65);
    await check('slide');
    const tip = () => loc('#tip').textContent();
    if (lang === 'zh-CN') assert.match(await tip(), /移板/);
    await f.up();
    await tick(1170);
    await key('1');
    await key('a');
    await key('ArrowDown');
    await tick(60);
    if (lang === 'zh-CN') assert.match(await tip(), /回车/);
    await check('turn');
    await key('Enter');
    await tick(64);
    await p.clock.resume();
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);

play(
  'pearl-loop',
  async ({ reload, saved, loc, tap, check }) => {
    const slot = 'ink:pearl-loop:1';
    const ids = () => loc('#stage [data-choice]').evaluateAll((a) => a.map((v) => +v.dataset.choice));
    const pick = (m) => tap('#stage [data-choice="' + m + '"]');
    const confirm = async () => {
      await tap('#buttons [data-choice=ok]');
      await loc('#stage[aria-busy=false]').waitFor();
    };
    await tap('#challenge');
    await check('threads');
    await tap('.map [data-idx="0"]');
    await pick(0);
    assert.equal(await loc('#stage .thread-end').count(), 2);
    await check('ends');
    await confirm();
    assert.deepEqual(await ids(), [2, 5]);
    await reload();
    assert.deepEqual(await ids(), [2, 5]);
    await tap('#undo');
    assert.equal((await ids()).length, 7);
    await tap('#redo');
    assert.deepEqual(await ids(), [2, 5]);
    await check('turn');
    await pick(2);
    await confirm();
    await pick(5);
    await confirm();
    await loc('[data-to="next"]').waitFor();
    const book = await saved(slot);
    assert.equal(book.records['t:0'], 3);
    assert.equal(book.records[0], undefined);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'wind-duel',
  async ({ reload, saved, loc, tap, check }) => {
    const slot = 'ink:wind-duel:1';
    const choose = (m) => tap('#buttons [data-choice="' + m + '"]'),
      ready = () => loc('#stage[aria-busy=false]').waitFor();
    await tap('#challenge');
    await check('tide');
    await tap('.map [data-idx="0"]');
    await choose(3);
    assert((await loc('#note').textContent()).includes('↷ → ↶'));
    await check('reverse');
    await choose(3);
    await ready();
    await loc('#stage [data-tide=ccw]').first().waitFor();
    await check('ebb');
    await reload();
    assert.equal(await loc('#stage [data-tide=ccw]').count(), 2);
    await tap('#undo');
    assert.equal(await loc('#stage [data-tide=cw]').count(), 2);
    await tap('#redo');
    await choose(2);
    await choose(2);
    await loc('[data-to=next]').waitFor();
    assert.equal((await saved(slot)).records['t:0'], 3);
    await tap('[data-to=next]');
    await tap('#challenge');
    await tap('[data-to=mode]');
    assert.equal((await saved(slot)).vs, true);
    await choose(2);
    await choose(2);
    await ready();
    assert.equal(await loc('#stage [data-tide=ccw]').count(), 4);
    await check('duo');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'first-strike',
  async ({ reload, saved, loc, tap, check }) => {
    const slot = 'ink:first-strike:1',
      choose = (i) => tap('#stage [data-choice="' + i + '"]');
    await tap('#challenge');
    await tap('.map [data-idx="0"]');
    const facing = () => loc('#stage .pivot-mark').getAttribute('data-facing');
    assert.equal(await facing(), '-1');
    await check('guard');
    await tap('[data-choice=study]');
    await tap('[data-to=forward]');
    await check('practice');
    await tap('[data-to=resume]');
    assert.equal(await facing(), '-1');
    await choose(0);
    await choose(2);
    await loc('[data-to=next]').waitFor();
    assert.equal(await facing(), '1');
    assert.equal((await saved(slot)).records['t:0'], 3);
    await tap('[data-to=next]');
    await tap('#challenge');
    await tap('.map [data-idx="6"]');
    await choose(2);
    await choose(5);
    await reload();
    await choose(3);
    await choose(4);
    await loc('[data-to=next]').waitFor();
    assert.equal((await saved(slot)).records['t:6'], 3);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'pocket-wyrm',
  async ({ reload, saved, loc, tap, check }) => {
    const slot = 'ink:pocket-wyrm:1',
      tail = () => loc('#stage .tail').getAttribute('data-cell');
    const pick = (m) => tap('#stage [data-choice="' + m + '"]'),
      feed = async () => {
        await tap('#buttons [data-choice=ok]');
        await loc('#stage[aria-busy=false]').waitFor();
      };
    await tap('#challenge');
    await tap('.map [data-idx="0"]');
    assert.equal(await tail(), '11');
    await pick(1);
    await check('preview');
    await feed();
    assert.equal(await tail(), '12');
    await reload();
    assert.equal(await tail(), '12');
    await tap('#undo');
    assert.equal(await tail(), '11');
    await tap('#redo');
    await pick(0);
    await feed();
    await pick(18);
    await check('luggage');
    await feed();
    await loc('[data-to=next]').waitFor();
    assert.equal((await saved(slot)).records['t:0'], 3);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'foam-kitten',
  async ({ p, reload, saved, loc, tap, point, hit, key, check, hand }) => {
    const slot = 'boopland:foam-kitten:v1',
      art = async () => (await saved(slot)).draft.S;
    const tool = (i) => loc('#extras button').nth(i - 1);
    const at = (x, y) => point('#canvas', (x + 240) / 480, (y + 247) / 460);
    const pen = await hand();
    const drag = async (points, snap) => {
      await pen.down(...(await at(...points[0])));
      for (const pos of points.slice(1)) await pen.move(...(await at(...pos)));
      if (snap) await check(snap);
      await pen.up();
    };
    await tap(tool(4));
    await drag([
      [0, 0],
      [40, 0],
    ]);
    assert.equal((await art()).lines.length, 0);
    await tap(tool(1));
    await pen.down(...(await at(0, 0)));
    await p.waitForTimeout(310);
    await pen.up();
    const base = await art();
    assert.equal(base.lines.length, 1);
    await key('4');
    await drag(
      [
        [0, 0],
        [-20, -15],
        [-48, -48],
        [-62, -80],
      ],
      'needle',
    );
    const pointed = await art();
    assert.equal(pointed.lines.length, 2);
    assert(pointed.used > base.used);
    assert.equal(pointed.lines[1][0], false);
    assert(pointed.lines[1][1].at(-1)[2] < 1);
    await tap('#undo');
    assert.deepEqual((await art()).lines, base.lines);
    await tap('#redo');
    await reload();
    assert.deepEqual(await art(), pointed);
    await tap(tool(2));
    await hit('#canvas', 0.5, 247 / 460);
    await tap(tool(4));
    await drag([
      [0, 0],
      [22, 4],
      [54, 0],
    ]);
    const whisker = await art();
    assert.equal(whisker.lines.length, 4);
    assert.equal(whisker.lines.at(-1)[0], true);
    assert.equal(whisker.used, pointed.used);
    await check('whisker');
    await loc('#canvas').focus();
    await key('Home');
    await p.keyboard.down('Space');
    await key('ArrowLeft');
    await key('Escape');
    await p.keyboard.up('Space');
    assert.deepEqual(await art(), whisker);
    await tap('#help');
    await check('help');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);
