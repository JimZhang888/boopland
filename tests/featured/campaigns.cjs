'use strict';
// Optional complete routes, kept separate from the one-scenario-per-game suite.
const assert = require('node:assert/strict');
const path = require('node:path');
const { play } = require('./visit.cjs');
const phone = [[390, 844]];
const sizes = [
  { width: 390, height: 844 },
  { width: 320, height: 568 },
  { width: 568, height: 320 },
];

for (const slug of ['spare-the-wing', 'pearl-loop', 'wind-duel', 'first-strike', 'pocket-wyrm']) {
  play(
    slug,
    async ({ p, tap, loc, reload, dir, saved }) => {
      const E = require(path.join(dir, 'game.js')),
        pack = require(path.join(dir, 'levels.js')).trials;
      const read = () => saved('ink:' + slug + ':1');
      const board = (i) => '#stage [data-choice="' + i + '"]',
        button = (i) => '#buttons [data-choice="' + i + '"]';
      async function playMove(m) {
        await loc('#stage[aria-busy=false]').waitFor();
        if (slug === 'first-strike') {
          await tap(board(Math.floor(m / 10)));
          await tap(board(m % 10));
        } else if (slug === 'wind-duel') {
          // First tap previews the tide, second tap commits the turn.
          await tap(button(m));
          await tap(button(m));
        } else {
          await tap(slug === 'spare-the-wing' ? button(m) : board(m));
          await tap(button('ok'));
        }
      }
      assert.equal(pack.length, 18);
      await tap('#challenge');
      await tap('.map [data-idx="0"]');
      for (const [index, row] of pack.entries()) {
        if (index && index % 6 === 0) {
          await p.setViewportSize(sizes[index / 6]);
          await reload();
        }
        let state = E.start(row);
        const route = [];
        while (!state.end) {
          const m = E.hint(state);
          assert(E.moves(state).includes(m), 'no legal continuation for ' + index);
          route.push(m);
          assert(route.length <= 64, 'route did not finish for ' + index);
          // The opponent plays through the game UI. Its reply must appear in the saved replay.
          if (slug !== 'wind-duel' || !state.turn) await playMove(m);
          state = E.apply(state, m);
        }
        assert.equal(state.end, 1);
        await loc('[data-to=next]').waitFor();
        const store = await read(),
          id = 't:' + index;
        assert.equal(store.records[id], 3);
        assert.deepEqual(store.best[id].moves, route);
        assert.equal(store.records[index], undefined);
        await tap('[data-to=next]');
      }
      await loc('.map').waitFor();
      assert.equal(await loc('.map [data-idx]').count(), pack.length);
      await reload();
      assert.equal(Object.keys((await read()).records).length, pack.length);
    },
    phone,
  );
}

play(
  'mirror-bunnies',
  async ({ p, tap, loc, reload }) => {
    await tap('#levels');
    await tap('#flowers');
    await tap('[data-level="1"]');
    const viewports = [...sizes, { width: 768, height: 1024 }, { width: 1280, height: 720 }];
    let steps = 0;
    for (const [chapter, size] of viewports.entries()) {
      await p.setViewportSize(size);
      if (chapter) await reload();
      // Exercise all 1,673 moves through the game's DOM controls, without setting game state.
      steps += await p.evaluate(async (chapter) => {
        function click(sel) {
          const el = document.querySelector(sel);
          if (!el || el.disabled) throw Error('Unavailable ' + sel);
          const { x, y, width, height } = el.getBoundingClientRect();
          if (!el.contains(document.elementFromPoint(x + width / 2, y + height / 2)))
            throw Error('Covered ' + sel);
          el.click();
        }
        let count = 0;
        for (let k = 1 + 20 * chapter; k <= 20 * (chapter + 1); k++) {
          const route = MirrorLake.search(MirrorLake.garden(k));
          if (document.querySelectorAll('.bloom').length !== 2) throw Error('Missing flowers ' + k);
          for (const dir of route) click('[data-d="' + dir + '"]');
          count += route.length;
          for (let i = 0; i < 50 && !document.querySelector('dialog[open] #stars'); i++)
            await new Promise((resolve) => setTimeout(resolve, 10));
          if (document.querySelector('dialog[open] #stars')?.textContent !== '★★★') throw Error('Failed garden ' + k);
          const row = JSON.parse(localStorage.getItem('mirror-bunnies-v1')).best['f' + k];
          if (row.moves !== route.length || row.stars !== 3) throw Error('Wrong saved route ' + k);
          if (k < 100) click('#inside button.primary');
        }
        return count;
      }, chapter);
    }
    assert.equal(steps, 1673);
    await tap('#inside button.primary');
    assert.match(await loc('#caption').innerText(), /100 \/ 100\s*★ 300/);
    await tap('#classic');
    assert.match(await loc('#caption').innerText(), /\b0 \/ 100\s*★ 0/);
  },
  phone,
);

play(
  'marble-works',
  async ({ p, tap, saved, reload, loc }) => {
    const read = (k) => saved('boopland:marble-works:1:' + k);
    // Shortest linked-gear sequences and blue ball delays, checked independently in the rule suite.
    const cases = [
      ['01', 0],
      ['002', 0],
      ['11', 0],
      ['0122', 0],
      ['0122', 1],
      ['0223', 0],
      ['00223', 0],
      ['000111', 4],
      ['00223', 3],
      ['0122334', 0],
      ['00024', 4],
      ['0012344', 4],
    ];
    await tap('#levels');
    await tap('.repairLink');
    await tap('[data-repair="0"]');
    for (const [index, [gears, delay]] of cases.entries()) {
      if (index && index % 4 === 0) {
        await p.setViewportSize(sizes[index / 4]);
        await reload();
      }
      const id = 'gear-' + (index + 1);
      assert.equal(await read('last'), id);
      for (const gear of gears) await tap('[data-gear="' + gear + '"]');
      for (let i = 0; i < delay; i++) await tap('#clock');
      assert.equal((await read('board' + id)).delay, delay);
      await tap('#run');
      await tap('#speed');
      await loc('#edit').waitFor({ timeout: 15000 });
      assert.equal(await read('fixed' + (41 + index)), true);
      await tap('#run');
    }
    await loc('[data-repair="0"]').waitFor();
    await reload();
    for (let i = 0; i < cases.length; i++) assert.equal(await read('fixed' + (41 + i)), true);
  },
  phone,
);

play(
  'five-dice-scorebook',
  async ({ p, loc, tap, reload }) => {
    const solutions = await p.evaluate(() =>
      DiceStrategy.reels.map((row) => {
        for (let n = 0; n < 243; n++) {
          const shifts = Array.from({ length: 5 }, (_, i) => Math.floor(n / 3 ** i) % 3);
          if (DiceStrategy.align(row, shifts).every((r) => r.met)) return shifts;
        }
        throw Error('Unsolvable three-row puzzle');
      }),
    );
    assert.equal(solutions.length, 18);
    await tap('#roll');
    const die = '#dice > :first-child';
    await tap(die);
    await tap('#modes');
    await tap('#open-reels');
    for (const [i, columns] of solutions.entries()) {
      if (i % 6 === 0) await p.setViewportSize(sizes[i / 6]);
      assert.equal(parseInt(await loc('.reel-bar b').innerText(), 10), i + 1);
      for (const [col, turns] of columns.entries()) {
        for (let k = 0; k < turns; k++) await tap('#down' + col);
      }
      assert.equal(await loc('.reel-grid strong.matched').count(), 3);
      if (i < solutions.length - 1) await tap('#advance-reel');
    }
    assert(await loc('#next-reel').isDisabled());
    await tap('#reel-back');
    await reload();
    assert.equal(await loc(die).getAttribute('aria-pressed'), 'true');
  },
  phone,
);
