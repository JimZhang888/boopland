'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const { pathToFileURL } = require('node:url');
const { launch, root, output, waitForGame } = require('./suite.cjs');
let browser;
before(async () => {
  browser = await launch();
});
after(async () => browser?.close());
const lang = process.env.GAME_LANG || 'zh-CN',
  layouts = process.env.UI_MODE;
const sizes =
  layouts === 'tiny'
    ? [
        [320, 568, true],
        [568, 320, true],
      ]
    : layouts === 'mobile'
      ? [[360, 640, true]]
      : [
          [360, 640, true],
          [1280, 720, false],
        ];
const prefix = lang === 'zh-CN' ? '' : lang + '-';

function check(slug, fn) {
  test(slug, async () => {
    for (const [width, height, touch] of sizes) {
      const page = await browser.newPage({
        viewport: { width, height },
        locale: lang,
        reducedMotion: 'reduce',
        hasTouch: touch,
      });
      page.setDefaultTimeout(4500);
      const errs = [];
      page.on('pageerror', e => errs.push(e.message));
      const url = pathToFileURL(path.join(root, 'games', slug, 'index.html')).href + '?lang=' + lang;
      const go = async preset => {
        if (preset)
          await page.addInitScript(data => {
            if (!sessionStorage.getItem('seeded')) {
              for (const [k, v] of Object.entries(data)) localStorage.setItem(k, JSON.stringify(v));
              sessionStorage.setItem('seeded', '1');
            }
          }, preset);
        await page.goto(url, { waitUntil: 'load' });
        await waitForGame(page);
        await page.waitForTimeout(130);
      };
      const tap = async sel => {
        const el = typeof sel === 'string' ? page.locator(sel) : sel;
        return touch ? el.tap() : el.click();
      };
      const point = async (sel, x, y, w, h) => {
        const r = await page.locator(sel).boundingBox();
        const p = [r.x + (r.width * x) / w, r.y + (r.height * y) / h];
        return touch ? page.touchscreen.tap(...p) : page.mouse.click(...p);
      };
      const shot = async (tag = 'play') => {
        await page.waitForTimeout(95);
        if (output)
          await page.screenshot({ path: path.join(output, prefix + slug + '-' + width + '-' + tag + '.png') });
        const over = await page.evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          document.documentElement.scrollHeight - innerHeight,
        ]);
        assert(
          over.every(v => v <= 2),
          JSON.stringify(over)
        );
      };
      const saved = key => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
      try {
        await fn({ go, tap, shot, page, saved, point, touch, width, height });
        assert.deepEqual(errs, []);
      } finally {
        await page.close();
      }
    }
  });
}
check('core-digger', async ({ go, tap, point, shot, page, saved, touch }) => {
  const key = 'boopland.core-digger.v1';
  const a = Array(42).fill(0);
  a[1] = 10;
  a[8] = 9;
  a[13] = 7;
  await go({
    [key]: {
      state: {
        a,
        score: 0,
        top: 101,
        depth: 100,
        charge: 0,
        waves: [],
        wait: 0,
        pop: [],
        slide: 0,
        chain: 0,
        safe: 0,
        wakes: 0,
      },
    },
  });
  await shot();
  await tap('#pause');
  await shot('entry');
  await tap('#resume');
  await dragBoard(page, touch, '#play', [104, 86], [104, 86], 400, 530, () => shot('held'));

  await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).state.wakes === 1, key);
  assert.equal((await saved(key)).state.depth, 102);
});
check('spore-grove', async ({ go, point, shot, page, saved, tap }) => {
  const key = 'boopland.spore-grove.v1';
  const a = Array(30).fill(-1);
  a[0] = a[1] = 6;
  a[13] = 7;
  await go({
    [key]: {
      state: { a, seed: 0, turn: 0, score: 0, flight: [], p: 0, round: 0, growing: [], harvest: [] },
      collection: 255,
    },
  });
  await point('#play', 43, 100, 400, 530);
  await page.waitForTimeout(490);
  await shot();
  assert.equal((await saved(key)).state.cutting, 6);
  await page.reload();
  await page.waitForTimeout(230);
  await tap('#pause');
  await shot('entry');
  await tap('#resume');
  await tap('#act');
  assert.equal((await saved(key)).state.cutting, 6);
  for (let i = 0; i < 3; i++) await tap('#act');
  await point('#play', 195, 252, 400, 530);
  assert.equal((await saved(key)).state.cutting, null);
});
check('pup-school', async ({ go, page, tap, point, shot }) => {
  await go({ 'boopland:pup-school:1': { level: 4, grades: {} } });
  await shot();
  assert(await page.evaluate(() => s.backward[0]));
  await tap('#help');
  await shot('entry');
  await tap('#modal .primary');
  await point('canvas', 210, 200, 420, 440);
  assert.equal(await page.evaluate(() => s.roll[0]), 5);
  await point('canvas', 76, 388, 420, 440);
  assert.equal(await page.evaluate(() => s.mem[0][0]), 5);
});
check('kitten-umbrella', async ({ go, tap, shot, page, saved }) => {
  await go();
  await tap('#levels');
  await page.locator('[data-stage="31"]').scrollIntoViewIfNeeded();
  await shot('entry');
  await tap('#close');
  await tap('#levels');
  await tap('[data-stage="31"]');
  await shot();
  for (let i = 0; i < 3; i++) await tap('#left');
  await tap('#test');
  await tap('#test');
  const key = 'boopland.kitten-umbrella.v1';
  assert((await saved(key)).done.includes(30));
  await tap('#undo');
  assert(!(await saved(key)).drafts[30].won);
  await page.reload();
  assert((await page.locator('#number').innerText()).includes('31'));
});
check('silkworm-leaf', async ({ go, tap, shot, page, saved }) => {
  await go();
  await tap('#levels');
  await page.locator('[data-level="31"]').scrollIntoViewIfNeeded();
  await shot('entry');
  await tap('#picker .close');
  await tap('#levels');
  await tap('[data-level="31"]');
  await shot();
  for (const k of [16, 18]) {
    await tap('[data-cell="' + k + '"]');
    await page.waitForTimeout(250);
  }
  assert((await saved('boopland.silkworm-leaf.v1')).done.includes(30));
  await tap('#undo');
  assert.equal((await page.locator('#bites').innerText()).trim(), '1 / 2');
});
check('little-fix', async ({ go, tap, shot, page, saved }) => {
  const key = 'boopland.little-fix.v1';
  await go({ [key]: { stars: [2], muted: true } });
  await tap('#reset');
  await shot('entry');
  await tap('#close');
  await tap('#reset');
  await tap(page.getByText(/^(换组故障|New faults)$/));
  assert.equal((await saved(key)).jobs[0].variant, 1);
  await page.reload();
  for (let i = 0; i < 6; i++) await tap('#go');
  await shot();
  assert.equal(await page.locator('body').getAttribute('data-step'), 'fit');
  await tap('[data-part="12"]');
  await tap('#go');
  await page.waitForTimeout(260);
  assert.equal(await page.locator('body').getAttribute('data-step'), 'seal');
  await tap('#reset');
  await tap(page.getByText(/^(原始工单|Original job)$/));
  assert.equal((await saved(key)).jobs[0].variant, 0);
});

check('spider-solitaire', async ({ go, tap, shot, page, saved }) => {
  const key = 'boopland-spider-solitaire-v1';
  const actions = [
    [0, 5, 4],
    [5, 4, 6],
    [6, 4, 8],
    [5, 3, 1],
    [4, 4, 5],
    [5, 2, 2],
    [6, 3, 4],
    [9, 4, 2],
    [9, 3, 2],
    [1, 5, 2],
    [0, 4, 4],
    [3, 5, 0],
    [3, 4, 7],
    [5, 1, 3],
    [6, 2, 7],
    [6, 1, 8],
    [5, 0, 1],
  ].map(([from, start, to]) => ({ type: 'move', from, start, to }));
  await go({ [key]: { version: 1, difficulty: 2, seed: 5, elapsed: 100, actions } });
  await tap('[data-column="2"] .column-heading');
  await shot('entry');
  await tap('#close-dialog');
  await tap('[data-column="2"] .column-heading');
  await tap(
    page
      .locator('.inspect-card')
      .filter({ hasText: /05 \((中转 3 步|Relay · 3 moves)\)/ })
      .last()
  );
  await shot();
  await tap('[data-column="4"] .column-heading');
  assert.equal((await saved(key)).actions.at(-1).type, 'relay');
  await page.reload();
  await tap('#undo');
  assert.equal((await saved(key)).actions.length, 17);
});
check('paper-metro', async ({ go, tap, shot, page, touch }) => {
  await go();
  await tap(page.locator('#dialog-actions button').last());
  const station = async n => {
    const coord = await page.locator('[data-station="' + n + '"]').evaluate(el => {
      let pt = new DOMPoint(0, 0).matrixTransform(el.getScreenCTM());
      return [pt.x, pt.y];
    });
    if (touch) await page.touchscreen.tap(...coord);
    else await page.mouse.click(...coord);
  };
  await tap('#help');
  await page.locator('#dialog-body p').last().scrollIntoViewIfNeeded();
  await shot('entry');
  await tap('#dialog-actions button');
  for (const id of [0, 1, 3, 0]) await station(id);
  await tap('#apply');
  assert((await page.locator('#route-count').innerText()).includes('↻'));
  await shot();
  await tap('#add-train');
  assert.equal(await page.locator('#train-count').innerText(), '2');
  await station(0);
  await tap('#apply');
  assert((await page.locator('#route-count').innerText()).includes('↔'));
});
check('paper-juggler', async ({ go, tap, shot, page }) => {
  await go();
  await tap('#free');
  await tap('#prev');
  await shot('menu');
  assert((await page.locator('#selection').innerText()).match(/返场点招|Encore requests/));
  await tap('#help');
  await shot('entry');
  await tap('#primary');
  await tap('#start');
  await page.waitForTimeout(1580);
  await tap('#upLeft');
  assert.match(await page.locator('#act-name').innerText(), /高低连抛|Weaves/);
  await shot();
  await tap('#pause');
  await tap('#primary');
});
check('freecell', async ({ go, tap, shot, page, saved }) => {
  await go();
  await tap(page.locator('.column-number').first());
  await shot('entry');
  await tap('#close-dialog');
  await tap(page.locator('.column-number').first());
  await tap(page.locator('.inspect-list .park').first());
  await shot();
  const key = 'boopland-freecell-v1';
  const game = JSON.parse((await saved(key)).game);
  assert.equal(game.turns[0].length, 4);
  assert.equal(await page.locator('.cell.occupied').count(), 4);
  await page.reload();
  await tap('#undo');
  assert.equal(JSON.parse((await saved(key)).game).turns.length, 0);
});
check('xiangqi', async ({ go, tap, page, saved, shot }) => {
  const key = 'boopland-xiangqi-v1',
    data = {
      version: 1,
      mode: 'classic',
      difficulty: 'easy',
      previous: [],
      moves: [
        { from: 64, to: 1 },
        { from: 0, to: 1 },
      ],
    };
  await go({ [key]: data });
  await tap('#record');
  await shot('list');
  await tap('.capture-study');
  const sq = i => tap('.review-grid [data-index="' + i + '"]');
  await sq(27);
  await sq(36);
  assert.match(await page.locator('.review-sheet output').textContent(), /换一步|Try another move/);
  await tap('.review-controls button:first-child');
  await sq(0);
  await sq(1);
  assert.match(await page.locator('.review-sheet output').textContent(), /无法原位回吃|No immediate recapture/);
  await shot();
  assert.deepEqual(await saved(key), data);
  await tap('.review-head button');
  await tap('[data-close="history"]');
  await tap('#squares [data-square="54"]');
  assert(await page.locator('#squares .cell.legal').count());
});
check('chess', async ({ go, tap, page, saved, shot }) => {
  const key = 'paper-chess-v1',
    E = require(root + '/games/chess/engine.js'),
    S = require(root + '/games/chess/session.js'),
    data = new S.Match().serialize();
  await go({ [key]: data });
  await tap('#help');
  await shot('list');
  await tap('[data-review]');
  const sq = i => tap('.review-grid [data-index="' + i + '"]');
  await sq(52);
  await sq(36);
  assert.match(await page.locator('.review-sheet output').textContent(), /(白方估值|White est.) \+/);
  await tap('.review-head button');
  for (const [n, move] of ['e2e8', 'g5g2', 'e4f2', 'e1g1', 'e5d6', 'b7b8n'].entries()) {
    await tap('[data-study="' + n + '"]');
    await sq(E.index(move.slice(0, 2)));
    await sq(E.index(move.slice(2, 4)));
    if (move.endsWith('n')) {
      await tap('.review-foot small button:first-child');
      assert.match(await page.locator('.review-sheet output').textContent(), /还没将死|Undo and try again/);
      await tap('.review-controls button:first-child');
      await sq(9);
      await sq(1);
      await tap(page.locator('.review-foot small button').filter({ hasText: /马|Knight/ }));
    }
    assert.match(await page.locator('.review-sheet output').textContent(), /✓/);
    if (n === 5) await shot();
    await tap('.review-head button');
  }
  await tap('#close-modal');
  await tap('#board [data-square="e2"]');
  assert.equal(await page.locator('#board .square.legal').count(), 2);
  assert.deepEqual((await saved('paper-chess-studies-v1')).done, [1, 1, 1, 1, 1, 1]);
  assert.deepEqual(await saved(key), data);
});
check('maze-muncher', async ({ go, tap, page, saved, shot, touch }) => {
  const key = 'boopland-maze-muncher-v1';
  await go();
  await tap('#primary');
  await shot('before');
  await tap('#help');
  await shot('entry');
  await tap('#primary');
  await tap('#primary');
  if (touch) await tap('#lure');
  else await page.keyboard.press('b');
  await shot();
  assert((await saved(key)).lure.ms > 0);
  await tap('#pause');
  const prev = await saved(key);
  assert(prev.lure.ms < 4000);
  await page.reload();
  await tap('#primary');
  assert(await page.locator('#lure').isDisabled());
  assert((await saved(key)).lure.ms <= prev.lure.ms);
});
check('paper-storyteller', async ({ go, tap, page, saved, shot }) => {
  const key = 'boopland-paper-storyteller-v1',
    E = require(root + '/games/paper-storyteller/engine.js');
  await go({ [key]: { version: 1, level: 0, completed: [0], boards: { 0: E.levels[0].solution } } });
  await tap('#collection');
  await shot('entry');
  await tap('#sheet-close');
  await tap('#collection');
  await tap('[data-rewrite="true"]');
  await shot('shelf');
  await tap('[data-level="0"]');
  await tap('#sheet-close');
  for (const [i, f] of E.rewrites[0].solution.entries()) {
    await tap('[data-panel="' + i + '"]');
    await page.selectOption('#scene', f.scene);
    await page.selectOption('#left', f.cast[0]);
    if (f.cast.length > 1) await page.selectOption('#right', f.cast[1]);
  }
  await shot();
  await tap('#preview');
  await tap('#preview-next');
  assert.match(await page.locator('.goal-changes').textContent(), /撑伞|sheltered/);
  await tap('#see-ending');
  assert.match(await page.locator('#sheet-title').textContent(), /故事完成|Story complete/);
  let v = await saved(key);
  assert.deepEqual(v.completed, [0]);
  assert.deepEqual(v.rewritten, [0]);
  assert.deepEqual(v.boards[0], E.levels[0].solution);
  await page.reload();
  assert.equal(await page.locator('.panel').count(), 3);
  await tap('#collection');
  await tap('[data-rewrite="false"]');
  await tap('[data-level="0"]');
  await tap('#sheet-close');
  assert.equal(await page.locator('.panel:not(.blank)').count(), 2);
});
check('lost-glyphs', async ({ go, tap, page, saved, shot }) => {
  const key = 'boopland-lost-glyphs-v1',
    alt = key + '-remix',
    R = require(root + '/games/lost-glyphs/rules.js');
  await go();
  await tap('[data-tab="book"]');
  await page.selectOption('#guess-0', '4');
  await page.selectOption('#chapter', 'swap');
  await tap('#pause');
  await shot('entry');
  await tap('#modalActions button:last-child');
  assert.equal(await page.locator('#guess-0').inputValue(), '4');
  await tap('#pause');
  await tap('#modalActions button:last-child');
  const v = R.edition(await saved(alt));
  await tap('.panels .panel:first-child .glyph-btn:first-child');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'guess-1');
  assert.equal(
    await page.locator('#guess-1').evaluate(el => el.parentElement.querySelector('path').getAttribute('d')),
    R.paths[v.marks[1]]
  );
  await tap('[data-tab="scene"]');
  for (let i = 0; i < 3; i++) await tap('.pager button:last-child');
  await tap('[data-tab="book"]');
  await tap('.book-actions button');
  const first = v.order[0][0];
  assert.equal(await page.evaluate(() => document.activeElement.id), 'guess-' + first);
  for (const [i, ids] of [v.order[0].slice(0, 4), v.order[0].slice(4)].entries()) {
    if (i) await tap('.pager button:last-child');
    for (const id of ids) await page.selectOption('#guess-' + id, String(id));
  }
  await tap('.book-actions button');
  await tap('[data-tab="lock"]');
  await shot();
  for (const [i, val] of v.locks[0].answer.entries()) await page.selectOption('#choice-' + i, String(val));
  await tap('.lockbottom button');
  assert((await saved(alt)).doors[0]);
  await page.reload();
  assert(await page.locator('.done').count());
  await page.selectOption('#chapter', 'swap');
  assert.equal(await page.locator('#guess-0').inputValue(), '4');
  assert(!(await saved(key)).solved[0]);
  await page.selectOption('#chapter', 'swap');
  await tap('#restart');
  await tap('#modalActions .primary');
  assert(!(await saved(alt)).doors[0]);
  assert.equal((await saved(key)).guesses[0], 4);
});
check('paper-timefight', async ({ go, tap, page, point, shot, touch }) => {
  await go();
  await tap('#modalContent .primary');
  await tap('#help');
  await page.locator('#modalContent .rules li').nth(6).scrollIntoViewIfNeeded();
  await shot('entry');
  await tap('#modalContent .primary');
  if (touch) await point('#game', 120, 150, 720, 480);
  else {
    const b = await page.locator('#game').boundingBox();
    await page.mouse.move(b.x + b.width / 6, b.y + (b.height * 150) / 480);
  }
  await tap('#throw');
  await page.waitForSelector('#throw.folding');
  if (touch) await point('#game', 570, 150, 720, 480);
  else await page.keyboard.press('t');
  await shot();
  if (touch) await tap('#throw');
  else await page.keyboard.press('q');
  await page.waitForFunction(() => PaperTimeInspect().budget === 0);
  const e = await page.evaluate(() => PaperTimeInspect());
  assert.equal(e.stats.throws, 1);
  assert(e.state.bullets[0].bent);
  assert.equal(e.time, 0.45);
  await tap('#pause');
  await page.reload();
  await tap('#modalContent .primary');
  assert.deepEqual((await page.evaluate(() => PaperTimeInspect())).state, e.state);
  await page.keyboard.down('Shift');
  await page.waitForFunction(() => PaperTimeInspect().state.status === 'won');
  await page.keyboard.up('Shift');
});
check('twin-portal-journey', async ({ go, tap, page, shot, touch }) => {
  const { Pilot } = require(root + '/games/twin-portal-journey/routes.cjs');
  const p = new Pilot(1);
  p.run(60);
  p.go(155);
  p.pair([410, 440], [442, 412]);
  const key = 'twin-portal-journey-v1';
  await go({ [key]: { version: 1, current: 1, unlocked: 1, best: {}, snapshot: p.w.snapshot() } });
  await tap('#primary');
  await tap('#grab');
  assert.equal(await page.evaluate(() => TwinGame.inspect().held), 0);
  await tap('#pause');
  await shot('entry');
  await tap('#primary');
  const rect = await page.locator('#grab').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  if (touch)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }],
    });
  else await page.keyboard.down('e');
  const tick = await page.evaluate(() => TwinGame.inspect().tick);
  await page.waitForFunction(t => TwinGame.inspect().tick >= t + 115, tick);
  await shot();
  if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  else await page.keyboard.up('e');
  const next = await page.evaluate(() => TwinGame.inspect());
  assert.equal(next.held, -1);
  assert(next.boxes[0].vx > 290);
  assert(next.boxes[0].vy < 0);
});
check('one-noodle', async ({ go, tap, page, shot, touch }) => {
  const E = require(root + '/games/one-noodle/engine.js'),
    s = E.create(1);
  for (let i = 0; i < 320; i++) {
    E.aim(s, -93, s.draw + 21);
    E.step(s);
  }
  const key = 'boopland:one-noodle:1';
  await go({ [key]: { level: 1, practice: false, active: s } });
  await tap('dialog .primary');
  await tap('#help');
  await page.locator('.tips p').last().scrollIntoViewIfNeeded();
  await shot('entry');
  await tap('dialog .primary');
  const r = await page.locator('#game').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  if (touch) {
    const p = { x: r.x + r.width / 2, y: r.y + r.height / 3 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: p.x, y: p.y + r.height * 0.32 }],
    });
  } else await page.keyboard.down('ArrowDown');
  await page.waitForFunction(() => Kitchen.state.draw < 98);
  assert.match(await page.locator('#hint').textContent(), /回送|Feed back/);
  await shot();
  await page.waitForFunction(() => Kitchen.state.draw < 54);
  if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  else await page.keyboard.up('ArrowDown');
  assert.equal(await page.evaluate(() => Kitchen.state.items[0].pass), 0);
  await tap('#pause');
  await page.reload();
  await tap('dialog .primary');
  assert((await page.evaluate(() => Kitchen.state.draw)) < 57);
});
check('rewind-sleuth', async ({ go, tap, page, point, shot }) => {
  await go();
  await tap('[data-act="twins"]');
  await shot();
  await tap('#help');
  await shot('entry');
  await tap('#modal .primary');
  await tap('[data-act="twins"]');
  assert(await page.evaluate(() => !s.twins));
  await tap('[data-act="twins"]');
  const points = await page.evaluate(() =>
    s.times.map((u, i) => {
      const pos = a => [78 + (a % 3) * 132 + 12 * sin(u + a), 153 + floor(a / 3) * 155 + 6 * cos(a + 2 * u)];
      const mid = route => {
        const a = pos(route[i]),
          b = pos(route[i + 1]);
        return [(a[0] + b[0]) / 2 + 16, (a[1] + b[1]) / 2 - 82];
      };
      return { u, ok: mid(s.route), no: mid(s.decoy) };
    })
  );
  const pt = (x, y) => point('canvas', x, y, 420, 440);
  for (const [j, m] of points.entries()) {
    await pt(34 + 35.2 * m.u, 399);
    if (!j) {
      await pt(...m.no);
      assert.equal(await page.evaluate(() => s.errors), 1);
    }
    await pt(...m.ok);
    assert.equal(await page.evaluate(() => s.stamps.length), j + 1);
    if (!j) {
      await pt(310, 399);
      await pt(168, 44);
      assert(await page.evaluate(() => !s.auto && s.u === s.stamps[0]));
      await shot('stamp');
    }
  }
  assert(await page.evaluate(() => finished.ok));
});
async function dragBoard(page, touch, selector, from, to, w, h, inspect) {
  const b = await page.locator(selector).boundingBox();
  const pos = ([x, y]) => ({ x: b.x + (b.width * x) / w, y: b.y + (b.height * y) / h });
  const a = pos(from),
    c = pos(to);
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [c] });
    if (inspect) await inspect();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(c.x, c.y, { steps: 4 });
    if (inspect) await inspect();
    await page.mouse.up();
  }
}
check('floe-slice', async ({ go, tap, page, saved, shot, touch }) => {
  const key = 'boopland:floe-slice:1',
    btn = a => '#tools [data-action="' + a + '"]';
  await go();
  await tap(btn('start'));
  await tap(btn('steer'));
  await shot('entry');
  await tap(btn('cancelSteer'));
  assert(!(await saved(key)).data.s.steered);
  await tap(btn('steer'));
  const a = (await saved(key)).data.s.animals[2].slice(0, 2);
  await dragBoard(page, touch, '#board', a, [290, 250], 600, 587, shot);
  const after = (await saved(key)).data;
  assert(after.s.steered);
  assert(after.s.animals[2][2] < 0);
  assert.equal(after.s.left, 2);
  assert.equal(after.history.length, 1);
  assert(await page.locator(btn('steer')).isDisabled());
  await tap(btn('pause'));
  await page.reload();
  await tap(btn('undo'));
  const prev = (await saved(key)).data;
  assert(!prev.s.steered);
  assert.equal(prev.history.length, 0);
  await tap(btn('resume'));
  assert(await page.locator(btn('steer')).isEnabled());
});
check('twin-blocks', async ({ go, tap, page, saved, point, touch, shot }) => {
  const key = 'boopland:twin-blocks:1',
    drag = (a, b, cb) => dragBoard(page, touch, '#board', a, b, 600, 669, cb);
  await go();
  await tap('#help');
  await shot('entry');
  await tap('#popup [data-action="close"]');
  await drag([65, 175], [355, 205]);
  assert.equal((await saved(key)).data.history.length, 0);
  await drag([65, 175], [444, 153], shot);
  const h = (await saved(key)).data.heights;
  assert.equal(h[3], 3);
  await point('#board', 64, 190, 600, 669);
  await shot('section');
  await tap('#tools [data-action="undo"]');
  assert.equal((await saved(key)).data.heights[3], 0);
  if (!touch) {
    await page.keyboard.press('f');
    await page.keyboard.press('b');
  } else await drag([65, 189], [356, 515]);
  assert.equal((await saved(key)).data.heights[3], 3);
  await page.reload();
  await drag([535, 189], [153, 202]);
  await drag([239, 208], [355, 221]);
  assert((await saved(key)).finished.win);
  assert.equal((await saved(key)).finished.value, 6);
});
check('picture-slide', async ({ go, tap, page, saved, touch, shot, point }) => {
  const E = require(root + '/games/picture-slide/engine.js'),
    key = 'boopland-picture-slide-v1';
  const before = { moves: 92, time: 17005 };
  await go({ [key]: { records: { 3: before }, size: 3, numbers: true } });
  await tap('#pins');
  assert.equal(await page.locator('.tile.pinned').count(), 1);
  await point('.tile.pinned', 1, 1, 2, 2);
  assert.match(await page.locator('#status').textContent(), /图钉|Pinned/);
  await shot();
  await tap('#help');
  await shot('entry');
  await tap('#close-dialog');
  const read = () =>
    page.evaluate(() => {
      const a = Array(9).fill(0),
        pins = [];
      for (const b of document.querySelectorAll('.tile')) {
        a[+b.dataset.index] = +b.dataset.value;
        if (b.classList.contains('pinned')) pins.push(+b.dataset.index);
      }
      return { a, pins };
    });
  let { a, pins } = await read();
  const min = E.shortest(a, pins);
  assert.equal(await page.locator('#moves').textContent(), '0/' + min);
  for (let d = min; d > 0; d--) {
    const gap = a.indexOf(0);
    const next = E.neighbors(gap, 3)
      .filter(i => !pins.includes(i))
      .find(i => {
        let b = a.slice();
        [b[i], b[gap]] = [0, b[i]];
        return E.shortest(b, pins) === d - 1;
      });
    assert(Number.isInteger(next));
    if (touch) await tap('.tile[data-index="' + next + '"]');
    else
      await page.keyboard.press(
        { '-3': 'ArrowDown', 3: 'ArrowUp', 1: 'ArrowLeft', '-1': 'ArrowRight' }[next - gap]
      );
    [a[next], a[gap]] = [0, a[next]];
    assert.deepEqual((await read()).a, a);
  }
  assert.deepEqual((await saved(key)).records[3], before);
  assert.equal((await saved(key)).records.pins3.moves, min);
  await page.waitForSelector('#dialog[open][data-kind="win"]');
  await tap('button[data-action="again"]');
  await tap('#size label:last-child input');
  assert.equal(await page.locator('.tile.pinned').count(), 3);
  await shot('large');
  await tap('#pins');
  assert.equal(await page.locator('.tile.pinned').count(), 0);
  await page.goto(page.url() + '&trial=daily');
  await page.waitForSelector('.tile');
  assert.equal(await page.locator('#pins').count(), 0);
});

check('paper-machines', async ({ go, tap, page, shot, touch, saved }) => {
  const key = 'boopland-paper-machines-v1';
  await go();
  const at = async (x, y) => {
    const p = await page.evaluate(({ x, y }) => PaperMachinesDebug.screen({ x, y }), { x, y });
    const r = await page.locator('#canvas').boundingBox();
    if (touch) await page.touchscreen.tap(r.x + p.x, r.y + p.y);
    else await page.mouse.click(r.x + p.x, r.y + p.y);
  };
  const menu = async lab => {
    await tap('#levels');
    await tap('.cards button[data-lab="' + lab + '"]');
  };
  const tool = type => tap('#palette [data-part="' + type + '"]'),
    get = () => page.evaluate(() => PaperMachinesDebug.state());
  await tap('#levels');
  await page.locator('.cards [data-lab="ballast"]').scrollIntoViewIfNeeded();
  await shot('entry');
  await tap('#closeDialog');
  await menu('rope');
  await tap('#route');
  assert.equal(await page.locator('#hint').innerText(), await page.locator('#objective').innerText());
  await tap('#route');
  await tap('#run');
  assert.equal((await get()).mode, 'build');
  await tool('wheel');
  await at(60, 404);
  await tool('rope');
  await at(60, 404);
  await at(160, 404);
  await tap('#select');
  await shot('tow');
  await tap('#run');
  assert.equal((await get()).sim.sensor.id, 4);
  await tap('#rebuild');
  await menu('ballast');
  await tool('ballast');
  await at(220, 364);
  await tap('#run');
  assert.equal((await get()).sim.sensor.id, 4);
  await tap('#rebuild');
  await menu('spring');
  await tool('ballast');
  await at(220, 284);
  await tool('spring');
  await at(160, 364);
  await at(220, 284);
  await tap('#run');
  assert.equal((await get()).mode, 'build');
  await at(280, 364);
  await at(220, 284);
  await tap('#select');
  await shot();
  assert.equal((await get()).parts.length, 6);
  await page.reload();
  assert.equal((await get()).level, 14);
  await tap('#run');
  const cdp = await page.context().newCDPSession(page);
  const press = async (id, down) => {
    if (touch) {
      const r = await page.locator('#' + id).boundingBox();
      await cdp.send('Input.dispatchTouchEvent', {
        type: down ? 'touchStart' : 'touchEnd',
        touchPoints: down ? [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] : [],
      });
    } else if (down) {
      await page.locator('#canvas').focus();
      await page.keyboard.down(id === 'right' ? 'ArrowRight' : 'Space');
    } else await page.keyboard.up(id === 'right' ? 'ArrowRight' : 'Space');
  };
  await press('right', true);
  await page.waitForFunction(() => PaperMachinesDebug.state().sim.x > 500, null, { timeout: 12000 });
  await shot('gates');
  await page.waitForFunction(() => PaperMachinesDebug.state().sim.x > 1234, null, { timeout: 17000 });
  await press('right', false);
  await press('brake', true);
  await page.waitForFunction(() => PaperMachinesDebug.state().sim.status === 'win', null, { timeout: 4500 });
  await press('brake', false);
  await page.waitForTimeout(100);
  assert(await page.locator('#dialog').isVisible());
  assert.equal((await get()).level, 14);
  await shot('success');
  assert.equal((await saved(key)).wins[14], 23);
  await tap('#dialogContent .actions .primary');
  assert.equal((await get()).level, 15);
  assert.equal((await get()).parts.length, 4);
});
check('lantern-echo', async ({ go, tap, page, shot, touch, saved }) => {
  const key = 'boopland.lantern-echo.v1';
  await page.addInitScript(() => {
    window.observed = [];
    new MutationObserver(m => {
      if (document.querySelector('#page')?.dataset.state !== 'watch') return;
      const lamp = m.find(k => k.target.matches?.('.lamp.lit') && !k.oldValue?.includes('lit'))?.target;
      if (lamp) observed.push([...document.querySelectorAll('.lamp')].indexOf(lamp));
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ['class'], attributeOldValue: true });
  });
  await go({ [key]: { earned: [2], best: 6, sound: false } });
  await tap('#infinite');
  await shot('mode');
  await tap('#close');
  await tap('#infinite');
  await tap('#mirror');
  const trace = async () => {
    await page.waitForSelector('#page[data-state="turn"]', { timeout: 10000 });
    return page.evaluate(() => observed.splice(0));
  };
  for (let i = 0; i < 3; i++) {
    if (i) await tap('#action');
    else await page.evaluate(() => (observed = []));
    assert.equal(await page.locator('#page').getAttribute('data-rule'), ['backward', 'reflection', 'both'][i]);
    if (i === 1) {
      await tap('#help');
      await tap('#close');
    }
    const notes = await trace();
    assert.equal(notes.length, 4);
    if (!i) {
      await tap('#replay');
      assert.deepEqual(await trace(), notes);
    }
    assert(await page.locator('#replay').isDisabled());
    if (i === 1) await shot();
    if (i !== 1) notes.reverse();
    const expected = i === 0 ? notes : notes.map(n => n + 2 - 2 * (n % 3));
    for (const j of expected) {
      if (touch) await tap(page.locator('.lamp').nth(j));
      else await page.keyboard.press(String(j + 1));
    }
    assert.equal(await page.locator('#page').getAttribute('data-state'), 'won');
    assert.equal((await saved(key)).mirrorBest, i + 1);
  }
  assert.equal((await saved(key)).best, 6);
  assert.equal((await saved(key)).earned[0], 2);
  await tap('#action');
  const n = await trace();
  await tap(page.locator('.lamp').nth(n[0]));
  assert.equal(await page.locator('#page').getAttribute('data-state'), 'lost');
  await tap('#infinite');
  await tap('#return');
  assert.equal(await page.locator('#page').getAttribute('data-rule'), '');
  assert.equal(await page.locator('#tray .lamp').count(), 3);
});
check('paper-billiards', async ({ go, tap, page, shot, saved }) => {
  const key = 'boopland-paper-billiards-v1';
  await go({ [key]: { best: 37, sound: false } });
  await page.selectOption('#mode', 'computer');
  assert.equal(await page.locator('#mode').inputValue(), 'computer');
  await page.locator('#power').focus();
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#power').inputValue(), '5');
  await tap('#strike');
  await tap('#strike.rolling');
  await page.waitForFunction(() => /电脑瞄准|CPU aims/.test(document.getElementById('status').innerText), null, {
    timeout: 5500,
  });
  assert(await page.locator('#strike').isDisabled());
  assert(await page.locator('#power').isDisabled());
  await shot();
  await tap('#pause');
  await page.waitForTimeout(950);
  assert.equal(await page.locator('#shots').textContent(), '1');
  await tap('#result-action');
  await page.waitForFunction(() => document.getElementById('shots').innerText === '2', null, { timeout: 3500 });
  await tap('#strike.rolling');
  await page.waitForSelector('#strike:enabled:not(.rolling)', { timeout: 8000 });
  assert.equal(await page.locator('#shots').textContent(), '2');
  await shot('mine');
  await page.selectOption('#mode', 'versus');
  await shot('entry');
  await tap('#cancel');
  assert.equal(await page.locator('#mode').inputValue(), 'computer');
  assert.equal(await page.locator('#shots').textContent(), '2');
  await page.selectOption('#mode', 'versus');
  await tap('#confirm');
  assert.equal(await page.locator('#mode').inputValue(), 'versus');
  assert.equal(await page.locator('#shots').textContent(), '0');
  assert.equal((await saved(key)).best, 37);
});
