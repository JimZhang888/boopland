'use strict';
const { play } = require('./visit.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');

play(
  'cat-sokoban',
  async ({ p, loc, key, saved, tap, hand, check, reload }) => {
    const read = () => saved('boopland-cat-sokoban-v1');
    const box = loc('#board .crate').first();
    const finger = await hand();
    const start = await box.evaluate((e) => {
      const v = new DOMPoint(32, 32).matrixTransform(e.getScreenCTM());
      return [v.x, v.y];
    });
    await finger.down(...start);
    await p.waitForSelector('[data-side=up]');
    await finger.up();
    assert.equal(await loc('[data-side]').count(), 4);
    await check('arrows');
    await tap('[data-side=down]');
    await p.waitForFunction(() => document.getElementById('pushes').textContent === '1');
    assert.equal((await read()).replay, 'URD');
    await reload();
    await key('z');
    assert.equal((await read()).replay, 'UR');
    await tap('#restart');
    await key('b');
    await key('Escape');
    assert.equal((await read()).replay, '');
    await key('b');
    await key('ArrowRight');
    assert.equal((await read()).replay, 'R');
    await key('ArrowRight');
    assert.equal((await read()).replay, 'RR');
    assert.equal(await loc('#board').getAttribute('data-won'), 'true');
  },
  [
    [320, 568],
    [1280, 720, 'en'],
  ],
);

play(
  'pocket-traffic',
  async ({ saved, loc, key, hand, point, tap, check, reload }) => {
    const slot = 'boopland-pocket-traffic-v1';
    const original = await saved(slot);
    await tap('#open-levels');
    await check('modes');
    await tap('#paired-mode');
    await check('linked');
    assert.equal(await loc('.vehicle.tethered').count(), 2);
    const read = () => saved(slot + '-linked');
    const [x, y] = await point('#car-A', 0.5, 0.5),
      d = (await loc('#board').boundingBox()).width / 6,
      hand1 = await hand();
    await hand1.down(x, y);
    await hand1.move(x, y - d);
    assert.notEqual(await loc('#car-B').evaluate((el) => el.style.transform), '');
    await hand1.up();
    assert.deepEqual((await read()).trail, [{ id: 'A', dx: 0, dy: -1 }]);
    await reload();
    await tap('#undo');
    await loc('#car-B').focus();
    await key('ArrowDown');
    await check('preview');
    assert(await loc('#twin-ghost').isVisible());
    await tap('#commit');
    await tap('#route');
    await tap('#save-checkpoint');
    await tap('#close-dialog');
    await tap('#car-X');
    await tap('#exit');
    assert.equal((await read()).records['paired-0'], 2);
    await loc('#dialog').waitFor();
    await tap('#close-dialog');
    await tap('#open-levels');
    await tap('#repair-mode');
    assert.deepEqual(await saved(slot), original);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'pipe-workshop',
  async ({ loc, tap, check, key, saved, reload }) => {
    const old = 'boopland-pipe-workshop-v1',
      read = () => saved(old + '-exchange');
    await tap('[data-index="0"]');
    const first = (await saved(old)).state.cells;
    await tap('#levels');
    await check('books');
    await tap('#exchange-mode');
    await check('pick');
    const initial = (await read()).state.cells;
    assert.equal(await loc('.exchangeable').count(), 2);
    await tap('#swap-switch');
    await tap('[data-index="2"]');
    await check('selection');
    await tap('[data-index="3"]');
    let s = (await read()).state;
    assert.equal(s.cells[3], initial[2]);
    assert.equal(s.cells[2], initial[3]);
    assert.equal(s.moves, 1);
    await reload();
    await tap('#undo');
    assert.deepEqual((await read()).state.cells, initial);
    await tap('#hint');
    assert.equal(await loc('.swap-focus').count(), 2);
    await tap('#hint');
    assert.equal((await read()).state.hints, 1);
    await loc('[data-index="2"]').focus();
    await key('x');
    await key('Enter');
    await key('Escape');
    assert.equal(await loc('.swap-focus').count(), 0);
    await tap('#levels');
    await tap('#exchange-mode');
    assert.deepEqual((await saved(old)).state.cells, first);
    assert(!(await loc('#swap-switch').isVisible()));
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'spare-the-wing',
  async ({ loc, tap, saved, check, reload, dir }) => {
    const slot = 'ink:spare-the-wing:1';
    const pick = (m) => tap('#buttons [data-choice="' + m + '"]');
    const turn = async (m) => {
      await pick(m);
      await pick('ok');
    };
    await tap('#challenge');
    await check('book');
    await tap('.map [data-idx="0"]');
    const forecast = loc('.forecast');
    assert((await forecast.textContent()).includes('↷'));
    await pick(1);
    assert((await forecast.textContent()).includes('↶'));
    await check('preview');
    await pick('ok');
    await loc('#buttons .action:not([disabled])').first().waitFor();
    assert.equal((await saved(slot)).plus, 3);
    await reload();
    assert((await forecast.textContent()).includes('↶'));
    await tap('#undo');
    assert((await forecast.textContent()).includes('↷'));
    const E = require(path.join(dir, 'game.js')),
      book = require(path.join(dir, 'levels.js'));
    for (const m of E.plan(E.start(book.trials[0])).path) await turn(m);
    await loc('[data-to="next"]').waitFor();
    assert.equal((await saved(slot)).records['t:0'], 3);
    assert.equal((await saved(slot)).records[0], undefined);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'lying-chair',
  async ({ loc, tap, key, saved, reload, check }) => {
    const slot = 'boopland-lying-chair-1',
      inspect = '[data-do=inspect]',
      use = '[data-do=usePair]';
    const select = async (a, i) => tap('[data-' + a + '="' + i + '"]');
    const before = await saved(slot);
    await tap(inspect);
    await select('switch', 2);
    await select('switch', 3);
    await select('listen', 1);
    await select('listen', 2);
    assert(await loc(use).isDisabled());
    assert.equal(await loc('.duplicate').count(), 2);
    await select('listen', 3);
    assert(await loc(use).isEnabled());
    assert.equal(await loc('.duplicate').count(), 0);
    assert.deepEqual(await saved(slot), before);
    await check('proof');
    await tap(use);
    assert(!(await loc('dialog').isVisible()));
    const read = async () => (await saved(slot)).progress['m.0'];
    assert.deepEqual((await read()).actions, ['p23']);
    await reload();
    await tap('#undo');
    assert.equal((await read()).cursor, 0);
    await tap('#redo');
    await tap('[data-do=go]');
    await loc('[data-a=b1]').first().waitFor();
    await key('2');
    await key('1');
    await tap('[data-do=go]');
    await check('solved');
    assert.equal((await saved(slot)).stars['m.0'], 3);
  },
  [
    [320, 568],
    [568, 320, 'fr'],
    [1280, 720, 'en'],
  ],
);

play(
  'rogue-backs',
  async ({ loc, tap, check, saved, key, reload }) => {
    const slot = 'boopland:rogue-backs:1:',
      read = () => saved(slot + 'story145');
    const act = (a) => tap('#actions [data-act="' + a + '"]');
    await tap('#stars');
    await tap('.tiles [data-act=stage145]');
    await check('start');
    await tap('[data-pick=card0]');
    await act('confirm');
    await act('rush');
    await act('position');
    await check('flank');
    await act('inspect');
    await check('study');
    await tap('dialog [data-act=close].primary');
    await act('confirm');
    assert.deepEqual((await read()).branch, [0, 6]);
    await reload();
    await tap('#undo');
    await key('6');
    await key('6');
    await tap('[data-pick=card1]');
    await act('confirm');
    await act('bell');
    await act('rock');
    await loc('dialog').waitFor();
    assert.deepEqual((await saved(slot + 'win145')).log, [0, 6, 1, 9, 8]);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'castle-sling',
  async ({ loc, hit, tap, saved, key, check, reload }) => {
    const read = async () => (await saved('boopland:castle-sling:v1')).pages['2-0'].s;
    const aim = (x, y) => hit('#canvas', x / 620, y / 540);
    const resume = () => tap('#sheet > button.prime');
    await tap('#branch');
    await tap(loc('#sheet > button').nth(2));
    await aim(170, 401);
    await aim(450, 355);
    await tap(loc('#extras button').nth(1));
    await check('loads');
    await tap('#main');
    await resume();
    await aim(445, 493);
    await aim(58, 355);
    await tap(loc('#extras button').nth(3));
    assert.equal((await read()).high, 'split');
    await check('split');
    await reload();
    assert.equal((await read()).high, 'split');
    await key('b');
    assert.equal((await read()).high, false);
    await key('b');
    await tap('#main');
    await loc('#dialog').waitFor();
    const s = await read();
    assert.equal(s.shots[1][3], 'split');
    assert.deepEqual(s.bins, [[], []]);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'crooked-paddle',
  async ({ p, loc, tap, key, check, hit }) => {
    await tap('#go');
    const pad = loc('canvas');
    const before = await pad.screenshot();
    await tap('#flip');
    await check('flip');
    assert(!(await pad.screenshot()).equals(before));
    await key('f');
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('3'));
    await key('f');
    await hit('canvas', 0.5, 0.21);
    await loc('#flip:disabled').waitFor();
    await check('fly');
  },
  [
    [320, 568],
    [568, 320, 'fr'],
    [1280, 720, 'en'],
  ],
);

play(
  'desk-curling',
  async ({ tap, loc, check, reload, saved, key }) => {
    const read = () => saved('boopland:desk-curling:v1');
    await tap('#mode');
    await tap('#go-relay');
    await check('select');
    await tap('#level-0');
    await check('order');
    assert.equal(await loc('#stones .relay-order').count(), 2);
    await loc('#power').focus();
    for (let j = 0; j < 9; j++) await key('ArrowRight');
    assert.equal(await loc('#power').inputValue(), '83');
    await tap('#flick');
    await loc('#retry').waitFor({ timeout: 10000 });
    await check('done');
    assert.deepEqual((await read()).relay[0], [0, 83]);
    await reload();
    assert(await loc('#retry').isVisible());
    await tap('#flick');
    assert.equal((await read()).games.relay.id, 1);
    await tap('#mode');
    await tap('#go-solo0');
    assert.equal((await read()).games.solo0.shots.length, 0);
  },
  [
    [320, 568],
    [568, 320, 'fr'],
    [1280, 720, 'en'],
  ],
);

play(
  'animal-match',
  async ({ p, tap, loc, point, hand, check, key }) => {
    await tap('#hint');
    const [a, b] = await loc('.hinted').evaluateAll((xs) => xs.map((el) => +el.dataset.index));
    assert(Number.isInteger(b));
    const cell = (i) => '.tile[data-index="' + i + '"]';
    const f = await hand(),
      one = await point(cell(a), 0.5, 0.5),
      two = await point(cell(b), 0.5, 0.5);
    await f.down(...one);
    await f.move(...two);
    await loc('.tile.forecast').first().waitFor();
    const n = await loc('.tile.forecast').count();
    assert(n >= 3);
    await check('preview');
    await f.move(...one);
    await f.up();
    await loc('.tile.forecast').first().waitFor({ state: 'detached' });
    assert.equal(await loc('#moves').textContent(), '26');
    await loc(cell(a)).focus();
    await key('Enter');
    await key(b - a === 8 ? 'ArrowDown' : b - a === 1 ? 'ArrowRight' : b - a === -8 ? 'ArrowUp' : 'ArrowLeft');
    assert.equal(await loc('.tile.forecast').count(), n);
    await key('Enter');
    await p.waitForFunction(
      () =>
        document.querySelector('#moves').textContent === '25' &&
        document.querySelector('#board').getAttribute('aria-busy') === 'false',
    );
    assert.equal(await loc('.tile.forecast').count(), 0);
    assert.equal(await loc('.tile').count(), 64);
  },
  [
    [320, 568],
    [568, 320, 'fr'],
    [1280, 720, 'en'],
  ],
);
