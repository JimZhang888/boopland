'use strict';
// Run with node --test tests/featured/101-150.browser.cjs and Chrome.
// Set PLAYWRIGHT_CORE if playwright-core is not on the project module path.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { play } = require('./visit.cjs');

function exercise(slug, key, run, hooks = {}) {
  play(slug, async ({ p, dir, go, reload, touch, tap: click, check, hand }) => {
    if (hooks.init) {
      await hooks.init(p);
      await reload();
    }
    const wait = (ms) => p.waitForTimeout(ms);
    const state = (name = key) =>
      p.evaluate((k) => (k ? JSON.parse(localStorage.getItem(k)) : { ...localStorage }), name);
    const tap = (x, y) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
    const point = (x, y, sel = 'canvas', width, height) =>
      p
        .locator(sel)
        .first()
        .evaluate(
          (node, [u, v, w, h]) => {
            const rect = node.getBoundingClientRect();
            return [
              rect.left + (u * rect.width) / (w || node.width || 1),
              rect.top + (v * rect.height) / (h || node.height || 1),
            ];
          },
          [x, y, width, height],
        );
    const pointer = await hand();
    const release = () => pointer.up();
    const drag = async ([x, y], [toX, toY], steps = 8, duration = 0, finish = true) => {
      await pointer.down(x, y);
      for (let i = 1; i <= steps; i++) {
        if (duration) await wait(duration / steps);
        await pointer.move(x + ((toX - x) * i) / steps, y + ((toY - y) * i) / steps);
      }
      if (finish) await release();
    };
    const tracePath = async (points, project) => {
      for (const [index, pos] of points.entries()) {
        const [x, y] = await project(pos);
        if (index === 0) await pointer.down(x, y);
        else await pointer.move(x, y);
      }
      await release();
    };
    await wait(90);
    await run({ p, touch, check, key, state, wait, release, tap, click, drag, point, tracePath, reload });
    await check();
    await reload();
    if (hooks.beforeIsolation) await hooks.beforeIsolation(p);
    if (
      fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replaceAll('\r\n', '\n').includes('data-random-start')
    ) {
      const progress = async () => {
        const value = await state();
        if (key) return value;
        return Object.fromEntries(
          Object.entries(value).filter(
            ([k]) =>
              k !== 'boopland-language' &&
              !k.includes('recent-game') &&
              !k.startsWith('boopland-feed-recent:') &&
              !k.startsWith('boopland-play-history:'),
          ),
        );
      };
      const saved = await progress();
      await go('&random=1');
      await reload();
      assert.deepEqual(await progress(), saved, 'A random game must leave the regular save intact');
    }
  });
}

exercise('glide-post', 'boopland-glide-post-v1', async ({ p, touch, check, state, tap, click, point, reload }) => {
  if (await p.locator('#begin').isVisible()) await click('#begin');
  await click('[data-land="1"]');
  await click('#journey');
  await click('[data-relay="0"]');
  assert.equal((await state()).state.id, 'p:0');
  await tap(...(await point(0.5, 0.5, '[data-courier="1"]')));
  assert.equal((await state()).state.selected, 0);
  for (const d of [2, 3, 0]) await click('[data-land="' + d + '"]');
  assert.equal((await state()).state.selected, 1);
  await reload();
  assert.equal(await p.locator('.carrier').getAttribute('data-courier'), '1');
  await click('#undo');
  assert.equal((await state()).state.selected, 0);
  assert.equal(
    await p
      .locator('.pass')
      .first()
      .textContent()
      .then((t) => t.trim()),
    '→ B',
  );
  await check(touch ? 'pass' : 'pass-desk');
  await click('#hint');
  await p.locator('.landing.hinted').waitFor();
  await click('.landing.hinted');
  await click('[data-land="0"]');
  await p.locator('#next').waitFor();
  assert.equal((await state()).records['p:0'].best, 4);
  await click('#next');
  await click('#journey');
  await click('#post-return');
  assert.equal((await state()).state.id, 'c:0');
  assert.equal((await state()).state.moves, 1);
});

exercise(
  'acorn-bowling',
  'boopland.acorn-bowling.v1',
  async ({ p, touch, check, state, wait, click, drag, reload }) => {
    await click('#status');
    await click('.grid button:nth-child(2)');
    const { width: w, height: h } = p.viewportSize();
    const a = [w / 2, h * 0.72];
    await drag(a, [a[0] - 60, a[1]], 4);
    await wait(90);
    assert.equal(await p.locator('#field').getAttribute('data-offset'), '-64');
    assert.equal((await state()).challenge.used, 0);
    if (!touch) {
      await p.keyboard.press('d');
      assert.equal(await p.locator('#field').getAttribute('data-offset'), '0');
      await p.keyboard.press('a');
    }
    await check(touch ? 'off' : 'off-desk');
    await drag(a, [a[0], h * 0.27], 10);
    await p.locator('dialog[open]').waitFor();
    const result = (await state()).challenge;
    assert.equal(result.used, 1);
    assert.deepEqual(result.left, []);
    assert.ok(result.star);
    await reload();
    assert.equal((await state()).medals[1], 2);
  },
);

exercise('ice-paws', null, async ({ p, touch, check, tap, click, point, reload }) => {
  await click('#mode');
  await click('[data-option="modepractice"]');
  await click('button.go');
  const pt = (x, y) => (touch ? point(x, y, '#ice', 420, 680) : point(680 - y, x, '#ice', 680, 420));
  await tap(...(await pt(260, 376)));
  await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('侧旋球'));
  assert.equal(await p.locator('#away').textContent(), '1');
  await check(touch ? 'hook' : 'hook-desk');
  await click('#pause');
  await click('button.go');
  await click('#help');
  assert.ok((await p.locator('#panel').innerText()).includes('反向弯'));
  await click('button.go');
  await click('#audio');
  const old = await p.locator('#audio').getAttribute('aria-label');
  await reload();
  assert.equal(await p.locator('#audio').getAttribute('aria-label'), old);
});

exercise('paper-lace', 'boopland.paper-lace.v1', async ({ p, state, click, drag, reload }) => {
  await click('#free');
  const b = await p.locator('#paper').boundingBox();
  const r = Math.min(b.height * 0.85, b.width / (2 * Math.sin(Math.PI / 8) + 0.43), b.width * 1.02);
  const q = (x, y) => [b.x + b.width / 2 + x * r, b.y + b.height / 2 + (0.51 - y) * r];
  await drag(q(-0.14, 0.75), q(0.13, 0.68), 8);
  await click('#stamp');
  await drag(q(0.03, 0.6), q(0.05, 0.32), 7);
  const lines = async () => (await state()).drafts[-1].lines;
  assert.equal((await lines()).length, 2);
  assert.ok(Math.hypot(...(await lines())[1][0]) < 0.4);
  await click('#undo');
  assert.equal((await lines()).length, 1);
  await click('#redo');
  await reload();
  assert.equal((await lines()).length, 2);
  await click('#folds button:nth-child(5)');
  await click('#open');
  await click('#save');
  assert.equal((await state()).album[0].lines.length, 2);
  await click('#edit');
  await click('#patterns');
  await click('.designs button:first-child');
  assert.ok(await p.locator('#stamp').isHidden());
});

exercise(
  'sand-ribbons',
  'boopland-sand-ribbons-v1',
  async ({ p, touch, check, state, wait, tap, click, point, reload }) => {
    await click('#mode');
    await click('.levels button:first-child');
    await tap(...(await point(57, 45, '#board', 98, 134)));
    await wait(90);
    assert.ok(!(await p.locator('#board').getAttribute('aria-label')).includes('连通两岸'));
    await click('#tilt');
    await wait(80);
    assert.ok((await p.locator('#board').getAttribute('aria-label')).includes('连通两岸'));
    await tap(...(await point(0.5, 0.5, '#swap')));
    assert.equal(await p.locator('#swap').getAttribute('aria-disabled'), 'true');
    await click('#pause');
    await reload();
    await click('#content .main');
    assert.equal(await p.locator('#tilt').getAttribute('data-lean'), '-1');
    await check(touch ? 'lean' : 'lean-desk');
    await click('#fall');
    await p.locator('dialog[open]').waitFor();
    assert.equal((await state()).stars[0], 1);
    await click('#content>.main');
    if (touch) await click('#tilt');
    else await p.keyboard.press('t');
    await click('#tilt');
    await click('#tilt');
    await click('#swap');
    assert.equal(await p.locator('#tilt').getAttribute('aria-disabled'), 'true');
  },
);

exercise('pocket-funfair', 'boopland:pocket-funfair:1', async ({ state, wait, tap, click, point, reload }) => {
  const at = (i) => point(60 + (i % 7) * 100, 60 + Math.floor(i / 7) * 100, 'canvas', 720, 720);
  const park = async () => JSON.parse((await state())[1]).s;
  for (const i of [25, 39]) {
    await click('[data-tool="2"]');
    await tap(...(await at(i)));
  }
  await tap(...(await at(23)));
  await click('.signs summary');
  await click('[data-act="sign25"]');
  await click('#close');
  assert.equal((await park()).grid[23].sign, 25);
  await reload();
  assert.equal((await park()).grid[23].sign, 25);
  for (let j = 0; j < 3; j++) await click('#speed');
  await click('#go');
  await wait(1050);
  await click('#go');
  assert.ok((await park()).grid[23].guided >= 1);
  await tap(...(await at(23)));
  await click('.signs summary');
  await click('[data-act="sign25"]');
  await click('#close');
  assert.equal((await park()).grid[23].sign, undefined);
});

exercise(
  'pocket-aquarium',
  'boopland-pocket-aquarium-1',
  async ({ p, touch, check, state, click, drag, point, reload }) => {
    await click('#stats [data-do=temp]');
    await click('[data-do=zones]');
    assert.ok((await p.locator('article').innerText()).includes('水温不适'));
    await click('[data-do=close]');
    const qt = (x, y) => point(x, y, '#tank', 1, 1);
    await drag(await qt(0.19, 0.82), await qt(0.51, 0.8), 9);
    await click('#stats [data-do=temp]');
    assert.ok(!(await p.locator('article').innerText()).includes('水温不适'));
    await click('[data-do=close]');
    assert.ok((await state()).zones);
    await reload();
    assert.ok((await state()).sites[0].x > 0.4);
    await check(touch ? 'water' : 'water-desk');
    await click('#speed');
    await click('#speed');
    await click('#go');
    await p.locator('[data-do=next]').waitFor({ timeout: 8000 });
    assert.equal((await state()).report.bad, 0);
    assert.equal((await state()).report.cost, 20);
    await click('[data-do=next]');
  },
);

exercise('hotpot-party', 'boopland:hotpot-party:1', async ({ p, state, release, click, drag, reload }) => {
  await click('#start');
  const target = () =>
    p.evaluate(() => {
      const f = kitchen.food.find((f) => f.id === 4),
        r = canvas.getBoundingClientRect();
      return [r.left + width / 2 + R * f.x, r.top + height / 2 + R * f.y];
    });
  const a = await target();
  await drag(a, a, 1, 0, false);
  await p.waitForFunction(
    () => kitchen.food.some((f) => f.id === 4 && f.dipping && texture(f) === 'ready'),
    null,
    { timeout: 1600 },
  );
  assert.ok(await p.evaluate(() => kitchen.time < 1.23));
  await release();
  await p.waitForFunction(() => kitchen.guests[0].good === 1);
  assert.equal(await p.evaluate(() => kitchen.guests[0].score), 8);
  await click('#pause');
  assert.ok(await p.evaluate(() => !kitchen.guests[0].press));
  await click('#resume');
  await p.waitForFunction(() => panel === 'result', null, { timeout: 50000 });
  const best = (await state())['1T'];
  assert.ok(best >= 8);
  await reload();
  await p.waitForFunction(() => loaded);
  assert.ok((await p.locator('#best').textContent()).includes(String(best)));
});

exercise(
  'boomerang-orchard',
  'boomerang-orchard.v1',
  async ({ p, touch, state, wait, tap, click, point, reload }) => {
    await tap(...(await point(244, 103, '#board', 480, 568)));
    await p.locator('#gear.recall').waitFor();
    await wait(85);
    if (touch) await click('#gear');
    else await p.keyboard.press('r');
    assert.ok(await p.locator('#gear').isDisabled());
    await tap(...(await point(360, 490, '#board', 480, 568)));
    await p.waitForFunction(() => !document.querySelector('#gear').disabled);
    const now = (await state()).current;
    assert.equal(now.used, 1);
    assert.ok(!now.taken[2]);
    await reload();
    assert.equal((await state()).current.used, 1);
    await click('#guide');
    await tap(...(await point(244, 103, '#board', 480, 568)));
    await p.locator('dialog[open]').waitFor();
    assert.ok((await state()).stars[1]);
  },
);

exercise('honeybee-garden', 'boopland:honeybee-garden:v1', async ({ p, touch, check, state, click, reload }) => {
  const bed = (k) => click('[data-bed="' + k + '"]');
  await bed(0);
  await bed(1);
  await click('#route');
  await click('#job');
  await bed(2);
  await bed(3);
  await click('#undo');
  assert.deepEqual((await state()).bees[0].second.path, [2]);
  await bed(3);
  await reload();
  await click('#route');
  assert.equal(await p.locator('#route').getAttribute('aria-pressed'), 'true');
  assert.ok((await p.locator('#job').innerText()).includes('授粉'));
  await check(touch ? 'duo' : 'duo-desk');
  await click('#go');
  await click('#pause');
  await click('#finish');
  const s = await state();
  assert.equal(s.day, 2);
  assert.ok(s.genes[6] === 2 && s.genes[5] === 0);
  await click('[data-dismiss]');
  await click('#route');
  assert.ok((await p.locator('#job').innerText()).includes('采蜜'));
});

exercise('firework-relay', 'boopland.firework-relay.1', async ({ p, state, tap, click, drag, point, reload }) => {
  const act = (k) => click('#buttons [data-action=' + k + ']'),
    q = (x, y) => point(x, y, '#board', 360, 420);
  await act('studio');
  for (const x of [130, 299]) await tap(...(await q(x, 210)));
  await act('launch');
  await act('sector');
  assert.equal(await p.locator('[data-action=sector]').getAttribute('aria-pressed'), 'true');
  await drag(await q(190, 210), await q(290, 210), 6);
  await p.locator('#buttons [data-action=replay]').waitFor();
  const snapShot = (await state()).draft.shot;
  assert.ok(Math.abs(snapShot.angle) < 0.02);
  const text = await p.locator('#instruction').innerText();
  await reload();
  await act('studio');
  await act('replay');
  await p.locator('#buttons [data-action=replay]').waitFor();
  assert.equal(await p.locator('#instruction').innerText(), text);
  await act('again');
  await tap(...(await q(190, 210)));
  assert.equal((await state()).draft.shot.angle, undefined);
});

exercise(
  'paper-wing-lab',
  'boopland.paper-wing-lab.v1',
  async ({ p, touch, state, tap, click, point, reload }) => {
    await click('#task');
    await click('[data-mission="3"]');
    await click('#launch');
    await p.waitForFunction(() => parseFloat(document.querySelector('#time').textContent.slice(1)) > 0.47);
    if (touch) await click('#brake');
    else await p.keyboard.press('b');
    const brake = await p.locator('#brake').innerText();
    assert.match(brake, /✓/);
    assert.ok(await p.locator('#brake').isDisabled());
    await tap(...(await point(0.27, 0.52, '#chart', 1, 1)));
    assert.equal(await p.locator('#brake').innerText(), brake);
    await p.locator('#hint').waitFor();
    const a = await state();
    assert.equal(a.id, 3);
    assert.ok(a.records[0] < 9.21 && a.records[0] > 6);
    assert.equal(a.design.brake, undefined);
    await click('#launch');
    assert.ok(await p.locator('#brake').isEnabled());
    assert.ok((await p.locator('#ghost').innerText()).includes(a.records[0].toFixed(2)));
    await click('#launch');
    assert.ok(await p.locator('#brake').isDisabled());
    await click('#launch');
    await p.locator('#hint').waitFor();
    assert.equal((await state()).records[0].toFixed(2), '9.22');
    await reload();
    assert.equal((await state()).id, 3);
    await click('#launch');
    await click('#chart');
    await p.locator('#hint').waitFor();
    assert.ok((await p.locator('#distance').innerText()).includes('6.'));
  },
);

exercise('windup-flags', 'boopland-windup-v1', async ({ p, touch, state, tap, click, reload }) => {
  const square = async (n) => {
    const pos = await p.locator('#board').evaluate((el, n) => {
      const t = new DOMPoint((n % 7) * 100 + 50, Math.floor(n / 7) * 100 + 50).matrixTransform(el.getScreenCTM());
      return [t.x, t.y];
    }, n);
    await tap(...pos);
  };
  await square(31);
  assert.deepEqual((await state()).blue, [43, 31, 47]);
  if (touch) await click('#p1');
  else await p.keyboard.press('d');
  const orders = [43, { to: 31, delay: 1 }, 47];
  assert.deepEqual((await state()).blue, orders);
  assert.equal(await p.locator('#spring').innerText(), '2/5');
  await click('#undo');
  assert.deepEqual((await state()).blue, [43, 31, 47]);
  await click('#p1');
  await reload();
  assert.equal(await p.locator('#spring').innerText(), '2/5');
  assert.match(await p.locator('#p1').innerText(), /Ⅱ/);
  await click('#go');
  await click('#go');
  assert.deepEqual((await state()).log, [orders]);
  assert.equal(await p.locator('#d1').getAttribute('transform'), 'translate(350,450)');
  await reload();
  await click('#replay');
  await click('#go');
  assert.deepEqual((await state()).log, [orders]);
  await click('#undo');
  assert.deepEqual((await state()).blue, orders);
});

exercise('bear-planks', 'boopland.bear-planks.v1', async ({ p, state, click, reload }) => {
  const act = (a) => click('[data-action="' + a + '"]');
  await act('walk17');
  await click('#honey');
  assert.equal(await p.locator('[data-trail]').count(), 20);
  await click('[data-trail="0"]');
  await click('#hint');
  for (const a of ['walk20', 'take30', 'walk15', 'lay5', 'take20', 'walk5', 'lay6']) await act(a);
  await p.locator('[data-comb="6"]').waitFor();
  await act('walk6');
  assert.equal(await p.locator('[data-comb]').count(), 0);
  await click('#undo');
  await p.locator('[data-comb="6"]').waitFor();
  await act('walk6');
  await reload();
  assert.match(await p.locator('#number').innerText(), /✓/);
  for (const a of ['walk5', 'take6', 'lay0', 'walk0']) await act(a);
  await p.locator('dialog[open]').waitFor();
  const d = await state();
  assert.equal(d.best.h0, 3);
  assert.deepEqual(d.sessions.s0, ['walk17']);
  assert.equal(d.best.s0, undefined);
  await click('#body .primary');
  assert.equal((await state()).trail, 1);
  await click('#map');
  await click('[data-level="1"]');
  await p.locator('[data-action="take32"]').waitFor();
  await click('#honey');
  await click('[data-trail="19"]');
  assert.equal(await p.locator('#par').innerText(), '16');
});

exercise('six-face-hero', 'boopland.six-face-hero.v1', async ({ p, touch, check, state, click, reload }) => {
  const act = (action) => click('[data-do="' + action + '"]');
  const model = async () => (await state()).s;
  const before = await model();
  if (touch) await act('flip');
  else await p.keyboard.press('f');
  assert.equal(await p.locator('[data-do^="turnover:"]').count(), 3);
  await act('close');
  assert.deepEqual(await model(), before);
  await act('flip');
  await check(touch ? 'choose' : 'choose-lg');
  await act('turnover:0');
  assert.deepEqual((await model()).dice, [5, 1, 3]);
  assert.equal((await model()).rolls, 1);
  assert.ok(await p.locator('[data-do="flip"]').isDisabled());
  await reload();
  assert.equal((await model()).flipped, true);
  await p.keyboard.press('f');
  assert.ok(!(await p.locator('#menu').isVisible()));
  await act('play');
  await p.waitForFunction(() => document.querySelector('#board.battle:not(.striking)'));
  const s = await model();
  assert.deepEqual(s.last.faces, [5, 1, 3]);
  assert.equal(s.rolls, 3);
  assert.equal(s.flipped, false);
  await act('flip');
  await act('turnover:1');
  const fixed = (await model()).dice[1];
  await act('roll');
  assert.equal((await model()).dice[1], fixed);
});

exercise(
  'spinning-tops',
  'boopland:spinning-tops:1',
  async ({ p, touch, state, wait, tap, click, point, reload }) => {
    await click('#action');
    if (touch) await click('#counter');
    else await p.keyboard.press('g');
    assert.equal(await p.locator('#counter').isDisabled(), true);
    await tap(...(await point(0.5, 0.5, '#action', 1, 1)));
    await click('#pause');
    const r = (await state()).run;
    assert.equal(r.dashes.length, 1);
    assert.deepEqual(r.dashes[0].slice(1), [0, 0, 1]);
    const score = () => p.evaluate(() => ['va', 'vb'].map((id) => document.getElementById(id).innerText));
    const paused = await score();
    await reload();
    await p.locator('#resume').waitFor();
    assert.deepEqual(await score(), paused);
    await click('#resume');
    await p.waitForFunction(() => !document.querySelector('#counter').disabled);
    await click('#action');
    await click('#pause');
    assert.equal((await state()).run.dashes.length, 2);
    await click('#resume');
    await p.locator('#outcome').waitFor({ timeout: 33000 });
    const outcome = await score();
    await click('#replay');
    assert.ok(await p.locator('#counter').isHidden());
    await wait(200);
    await click('#action');
    assert.deepEqual(await score(), outcome);
    await reload();
    await p.locator('#outcome').waitFor();
    assert.deepEqual(await score(), outcome);
  },
);

exercise(
  'four-season-bonsai',
  'boopland:four-season-bonsai:1',
  async ({ p, touch, check, key, state, tap, click, reload }) => {
    const button = (k) => '[data-action="' + k + '"]';
    await click('#task');
    await click(button('job-1'));
    await click('#wire');
    const pos = async (id) =>
      p.evaluate(
        ([id, k]) => {
          const el = document.querySelector('#tree'),
            rec = JSON.parse(localStorage.getItem(k)).record,
            m = Bonsai.shape(Bonsai.play(rec)),
            v = m.byId.get(id),
            f = Ink.frame(m, el.clientWidth, el.clientHeight),
            b = el.getBoundingClientRect();
          return [b.x + f.x + v.mx * f.scale, b.y + f.y + v.my * f.scale];
        },
        [id, key],
      );
    if (touch) await tap(...(await pos(3)));
    else {
      await p.focus('#tree');
      for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowDown');
    }
    await check(touch ? 'branch' : 'branch-lg');
    await click(button('focus'));
    assert.deepEqual((await state()).record.steps, [['focus', 3]]);
    await reload();
    await click('#grow');
    const plant = () => p.evaluate((k) => Bonsai.play(JSON.parse(localStorage.getItem(k)).record), key);
    assert.equal((await plant()).nodes[9].p, 3);
    await click('#undo');
    assert.equal((await plant()).focus, 3);
    await click('#grow');
    await click('#save');
    assert.deepEqual((await state()).album[0].steps, [
      ['focus', 3],
      ['light', 0],
    ]);
    await click('#close');
    await click('#replay');
    await p.locator('#slider').press('End');
    assert.equal(await p.locator('#slider').inputValue(), '2');
    await click('#close');
  },
);

exercise(
  'scribble-legs',
  'boopland.scribble-legs.1.resume',
  async ({ p, touch, check, state, wait, click, drag, point, reload }) => {
    const pick = (n) => click('#samples button:nth-child(' + n + ')');
    await click('#modes button:nth-child(3)');
    await pick(3);
    if (touch) await click('#pair');
    else await p.keyboard.press('m');
    await pick(1);
    assert.equal(await p.locator('#pair').getAttribute('aria-pressed'), 'true');
    await drag(await point(0.34, 0.37, '#pad', 1, 1), await point(0.61, 0.88, '#pad', 1, 1));
    assert.equal(await p.locator('#pair').getAttribute('aria-pressed'), 'false');
    await wait(550);
    await click('#pause');
    await reload();
    await p.locator('#primary').waitFor({ timeout: 5000 });
    const res = await state();
    assert.equal(res.mode, 2);
    assert.ok(res.snap.leg.mate);
    assert.deepEqual(res.log.at(-1)[1], res.snap.leg);
    assert.ok(res.snap.x > 0);
    await click('#primary');
    await click('#undo');
    await click('#pair');
    await pick(4);
    await wait(370);
    await check(touch ? 'mix' : 'mix-large');
    await click('#pause');
    await reload();
    const d = await state();
    assert.equal(d.log.at(-1)[1].p.length, 9);
    assert.equal(d.log.at(-1)[1].mate.length, 2);
    await click('#primary');
    await pick(1);
    assert.ok(await p.locator('#pair').isHidden());
  },
);

exercise(
  'paws-and-fish',
  'boopland.paws-and-fish.v1',
  async ({ p, touch, check, state, wait, release, tap, click, drag, point, reload }) => {
    await click('[data-mode="duo"]');
    const pos = async (id) => point(0.5, 0.5, id, 1, 1);
    const a = await pos('#p0'),
      b = await pos('#p1');
    if (touch) {
      await tap(...b);
      await tap(...b);
    } else {
      await p.keyboard.press('l');
      await p.keyboard.press('l');
    }
    assert.equal(await p.locator('#cue').innerText(), '收拍');
    await wait(380);
    const hold = () => (touch ? drag(a, a, 1, 0, false) : p.keyboard.down('a')),
      up = () => (touch ? release() : p.keyboard.up('a'));
    await hold();
    await wait(535);
    await up();
    assert.equal(await p.locator('#p0 b').innerText(), '折返');
    await hold();
    assert.equal(await p.locator('#cue').innerText(), '折返');
    await check(touch ? 'reverse' : 'reverse-lg');
    await wait(680);
    await up();
    assert.deepEqual((await state()).slots.duo.score, [1, 0]);
    await reload();
    assert.equal((await state()).slots.duo.turn, 1);
    await click('[data-mode="solo"]');
    assert.deepEqual((await state()).slots.solo.score, [0, 0]);
    await click('[data-mode="duo"]');
    await click('#help');
    assert.equal(await p.locator('#content p').count(), 6);
    await click('#close');
  },
);

exercise('breakfast-echoes', 'boopland.breakfast-echoes.v1', async ({ p, touch, check, state, click, reload }) => {
  const at = (n) => click('.station[data-id="' + n + '"]'),
    chef = (i) => click('[data-chef="' + i + '"]'),
    edit = (k) => click('[data-act="' + k + '"]'),
    get = async () => (await state()).saves[0];
  await at(0);
  await click('#relay');
  await at(1);
  await at(5);
  await at(4);
  await chef(1);
  const original = (await get()).draft;
  assert.deepEqual(
    original.map((e) => e[1]),
    [1, 5, 4],
  );
  await edit('tune:later:0');
  assert.deepEqual((await get()).draft, original);
  await edit('discard');
  await edit('tune:swap:2');
  assert.match(await p.locator('#content [role=status]').innerText(), /送出 1 份/);
  await edit('tune:later:0');
  await check(touch ? 'edit' : 'edit-lg');
  await edit('commit');
  const row = (await get()).draft;
  assert.deepEqual(
    row.map((a) => a[1]),
    [1, 4, 5],
  );
  assert.equal(row[0][0], 10);
  await click('#relay');
  await p.locator('#sheet[open]').waitFor({ timeout: 8500 });
  assert.equal((await state()).best[0].count, 2);
  await reload();
  assert.deepEqual((await get()).draft, row);
  await chef(0);
  await edit('tune:later:0');
  await edit('commit');
  assert.deepEqual((await get()).tracks[0], [[10, 0]]);
  assert.deepEqual((await get()).draft, row);
});

exercise('cookie-gate', 'boopland:cookie-gate:1', async ({ p, click, point, tracePath, reload }) => {
  const gesture = (coords) => tracePath(coords, (pos) => point(...pos, 'canvas', 420, 440));
  await click('[data-act="two"]');
  await gesture([
    [69, 340],
    [87, 359],
    [103, 380],
    [95, 395],
    [69, 418],
  ]);
  await p.waitForFunction(() => s.p[4].y < 212);
  assert.ok(await p.evaluate(() => s.p[4].x > 77 && s.p[4].spin > 0));
  await click('[data-act="pause"]');
  await p.locator('dialog[open]').waitFor();
  await reload();
  assert.equal(await p.evaluate(() => data.two), true);
  await gesture([
    [69, 100],
    [87, 80],
    [103, 56],
    [95, 38],
    [69, 20],
  ]);
  await p.waitForFunction(() => s.p[0].y > 221);
  assert.ok(await p.evaluate(() => s.p[0].spin < 0 && s.p[0].x > 77));
});

exercise('bench-beasts', 'boopland:bench-beasts:1', async ({ p, touch, check, tap, click, point, reload }) => {
  const card = async (i) => tap(...(await point(76 + i * 134, 300, 'canvas', 420, 440)));
  await click('[data-act="fight"]');
  await click('[data-act="slow"]');
  if (touch) await card(0);
  else await p.keyboard.press('1');
  await p.waitForFunction(() => s.reserve === null && s.turn === 1);
  assert.equal(await p.evaluate(() => s.battle[0][0].k), 4);
  assert.equal(await p.evaluate(() => s.team[0]), 0);
  await card(1);
  assert.equal(await p.evaluate(() => s.swap), null);
  await click('[data-act="edit"]');
  assert.ok(await p.evaluate(() => !s.battle && s.round === 0));
  await click('[data-act="fight"]');
  await click('[data-act="slow"]');
  await card(1);
  await card(1);
  assert.equal(await p.evaluate(() => s.swap), null);
  await p.waitForFunction(() => s.turn === 1);
  assert.equal(await p.evaluate(() => s.reserve), 4);
  await card(2);
  await check(touch ? 'select' : 'select-lg');
  await p.waitForFunction(() => s.reserve === null);
  await click('[data-act="edit"]');
  await reload();
  assert.deepEqual(await p.evaluate(() => s.team), [0, 1, 2, 4]);
});

exercise('acorn-duel', 'boopland.acorn-duel.v1', async ({ p, touch, check, key, state, tap, click, reload }) => {
  const tab = (i) => click('#tabs button:nth-child(' + i + ')');
  await click('#modes');
  await tab(3);
  await click('#variant button:nth-child(2)');
  await click('#size button:nth-child(1)');
  await click('#deal');
  const marked = p.locator('#grid button.legal:has(.lane-jump)').first(),
    idx = +(await marked.getAttribute('data-cell'));
  if (touch) await marked.tap();
  else await p.keyboard.press(String((idx % 3) + 1));
  const lane = ((idx % 3) + 1) % 3;
  const legal = () => p.locator('#grid button.legal').evaluateAll((els) => els.map((el) => +el.dataset.cell));
  assert.deepEqual(await legal(), [lane, lane + 3, lane + 6]);
  await click('#hint');
  await check(touch ? 'arrow' : 'arrow-lg');
  await click('#hint');
  await click('[data-cell="' + lane + '"]');
  await click('#replay');
  await click('#step');
  await click('#branch');
  assert.deepEqual(await legal(), [lane, lane + 3, lane + 6]);
  await reload();
  assert.equal((await state()).active, 'duoShift');
  assert.deepEqual(await legal(), [lane, lane + 3, lane + 6]);
  await click('#modes');
  await click('#variant button:first-child');
  await click('#deal');
  assert.equal(await p.locator('.lane-jump').count(), 0);
  assert.deepEqual((await state()).slots.duoShift.moves, [idx]);
  await click('#modes');
  await tab(2);
  await click('#variant button:nth-child(2)');
  await click('#deal');
  await p.locator('#grid button.legal:has(.lane-jump)').first().click();
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).slots.botShift.moves.length === 2, key);
});

exercise('cat-mouse-flip', 'boopland.cat-mouse-flip.1', async ({ p, state, click, reload }) => {
  const cell = (i) => '[data-cell="' + i + '"]';
  await click('[data-mode="local"]');
  await click(cell(1));
  await click(cell(2));
  assert.deepEqual((await state()).lines.local, [17]);
  await click('#current');
  await click('[data-do="paws"]');
  assert.equal(await p.locator('.print').count(), 4);
  await click(cell(6));
  assert.equal(await p.locator(cell(11) + ' .ghost img').getAttribute('src'), './cat.webp');
  await click(cell(11));
  assert.deepEqual((await state()).lines.slocal, [101]);
  await reload();
  await p.locator(cell(11) + ' .cat').waitFor();
  await click('#review');
  await click('#next');
  await p.locator(cell(11) + ' .cat').waitFor();
  await click('#exit');
  await click('#undo');
  assert.deepEqual((await state()).lines.slocal, []);
  await click('#current');
  await click('[data-do="classic"]');
  await p.locator(cell(2) + ' .mouse').waitFor();
  await click('[data-mode="ai"]');
  await click('[data-do="paws"]');
  await click(cell(6));
  await click(cell(11));
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem('boopland.cat-mouse-flip.1')).lines.sa1.length === 2,
  );
  await click('[data-mode="puzzle"]');
  assert.equal(await p.locator('.print').count(), 0);
  await click('[data-mode="local"]');
  await click(cell(6));
});

exercise(
  'mountain-spirit-pass',
  'boopland.mountain-spirit-pass.v1',
  async ({ p, key, state, wait, tap, click, point, reload }) => {
    const tower = async () => tap(...(await point(302, 271, '#board', 640, 560)));
    await tower();
    await click('#priority');
    assert.equal((await state()).run.towers[0].priority, 'front');
    await click('#priority');
    assert.equal((await state()).run.towers[0].priority, 'air');
    await reload();
    await tower();
    assert.match(await p.locator('#priority').textContent(), /飞妖/);
    await p.evaluate((k) => {
      const data = JSON.parse(localStorage.getItem(k)),
        b = new SpiritPass.Battle(0, false, data.run);
      b.launch();
      for (const [key, x, d] of [
        ['s', 315, 440],
        ['w', 285, 350],
      ]) {
        b.spawn({ key, lane: 0 });
        Object.assign(b.s.enemies.at(-1), { x, y: 290, d, stun: 5 });
      }
      localStorage.setItem(k, JSON.stringify(data));
    }, key);
    await reload();
    await tower();
    await click('#go');
    await wait(355);
    await click('#go');
    const [armor, crane] = (await state()).run.enemies;
    assert.equal(armor.hp, armor.max);
    assert.ok(crane.hp < crane.max);
    await click('#priority');
    assert.equal((await state()).run.towers[0].priority, 'smart');
  },
);

exercise(
  'origami-bastion',
  'boopland.origami-bastion.v1',
  async ({ p, touch, check, state, wait, click, reload }) => {
    const act = (s) => click('[data-do="' + s + '"]'),
      pads = async () => (await state()).r.b.towers.map((t) => t.pad);
    await act('pad-0');
    await act('card-2');
    await act('pad-1');
    assert.deepEqual(await pads(), [0, 1]);
    await act('start');
    await wait(230);
    await act('pad-0');
    await act('refold');
    const frozen = (await state()).r.b.time;
    await wait(300);
    await act('pad-0');
    assert.equal((await state()).r.b.time, frozen);
    assert.equal((await state()).r.b.swaps, 1);
    await act('pad-0');
    await act('refold');
    await wait(100);
    await check(touch ? 'refold' : 'desktop-refold');
    await act('pad-1');
    assert.deepEqual(await pads(), [1, 0]);
    assert.equal((await state()).r.b.swaps, 0);
    assert(await p.locator('#swap').isDisabled());
    await reload();
    assert.deepEqual(await pads(), [1, 0]);
    await act('pad-1');
    assert(await p.locator('[data-do="refold"]').isDisabled());
    await click('#panel .close');
  },
);

exercise('pocket-islet', 'boopland:pocket-islet:v1', async ({ p, touch, check, state, tap, click, reload }) => {
  const center = async (id) =>
    p.evaluate((id) => {
      const c = document.getElementById('scene'),
        r = c.getBoundingClientRect(),
        tmp = document.createElement('canvas');
      const out = IsletArt.draw(tmp.getContext('2d'), r.width, r.height, Islet.init(0), {
        angle: 0.32,
        flat: true,
        time: 0.5,
        tilt: r.height > r.width * 0.86 ? 0.66 : 0.57,
      });
      const [x, y] = out.hits.find((h) => h.id === id).center;
      return [r.left + x, r.top + y];
    }, id);
  await click('#view');
  await tap(...(await center('0,0')));
  await click('#slide');
  assert.equal(await p.locator('#slide').getAttribute('aria-pressed'), 'true');
  await click('#slide');
  await click('[data-tile="5"]');
  await check(touch ? 'arrow' : 'arrow-desk');
  await click('#build');
  const data = await state(),
    m = data.runs[0].moves;
  assert.deepEqual(m, [['0,0', 5, '0,1']]);
  await reload();
  assert.deepEqual((await state()).runs[0].moves, m);
  await click('#undo');
  assert.deepEqual((await state()).runs[0].moves, []);
  await click('#view');
  await tap(...(await center('0,0')));
  await click('#slide');
});

exercise('crane-co', 'boopland:crane-co:v1', async ({ p, touch, check, state, tap, click, reload }) => {
  const at = async (x, y, z) =>
    p.evaluate(
      ([x, y, z]) => {
        const r = document.getElementById('yard').getBoundingClientRect(),
          v = new CranePaint(document.createElement('canvas'));
        v.fit(r.width, r.height, 1);
        const q = v.screen(x, y, z);
        return [r.left + q.x, r.top + q.y];
      },
      [x, y, z],
    );
  await tap(...(await at(-1.65, 0.63, 1.9)));
  await click('#act');
  await p.locator('#tool:not([disabled])').waitFor({ timeout: 8000 });
  assert.equal((await state()).snapshot.held, 0);
  await reload();
  await p.locator('#tool:not([disabled])').waitFor();
  await tap(...(await at(3.55, 0.14, 0.35)));
  await p.locator('#tool.swing').waitFor({ timeout: 7000 });
  await check(touch ? 'swing' : 'swing-desk');
  if (touch) await click('#tool');
  else await p.keyboard.press('f');
  await p.locator('dialog[open]').waitFor({ timeout: 7000 });
  assert.equal((await state()).next, 1);
  assert.equal((await state()).snapshot, null);
});

exercise(
  'pearl-bracelet',
  'boopland.pearl-bracelet.v1',
  async ({ p, touch, check, state, tap, click, drag, reload }) => {
    const coord = async (x, y) => {
      const r = await p.locator('#scene').boundingBox(),
        s = Math.min(r.width / 520, r.height / 490);
      return [r.x + r.width / 2 + s * x, r.y + (r.height - 490 * s) / 2 + s * y];
    };
    const pos = [
      [-94, 53],
      [-3, 46],
      [91, 54],
      [-143, 101],
      [-48, 103],
      [47, 99],
      [139, 101],
      [-100, 153],
      [-3, 151],
      [96, 150],
      [-45, 197],
      [44, 197],
    ];
    const take = async (i) => tap(...(await coord(pos[i][0], 161 + pos[i][1] * 0.91)));
    await click('#scene');
    for (const y of [208, 260, 308, 336]) {
      if ((await state()).draft.phase !== 1) break;
      await drag(await coord(-195, y), await coord(195, y), 5);
    }
    await p.locator('[data-phase="2"]').waitFor();
    await click('#ok');
    assert.equal((await state()).draft.pair, true);
    for (let i = 0; i < 5; i++) await take(i);
    await check(touch ? 'weave' : 'weave-desk');
    await reload();
    assert.deepEqual((await state()).draft.order, [0, 1, 2, 3, 4]);
    for (let i = 5; i < 12; i++) await take(i);
    const initial = [0, 2, 4, 6, 8, 10, 11, 9, 7, 5, 3, 1];
    assert.deepEqual((await state()).draft.order, initial);
    await click('#undo');
    assert.deepEqual(
      (await state()).draft.order,
      Array.from({ length: 11 }, (_, i) => i),
    );
    await take(11);
    const bead = (i) => {
      const a = ((i + 0.5) / 12 - 0.5) * (Math.PI * 2 - 0.31);
      return coord(164 * Math.sin(a), 382 + 164 * (Math.cos(a) - 1));
    };
    await drag(await bead(0), await bead(2));
    assert.deepEqual((await state()).draft.order, [4, 2, 0, 6, 8, 10, 11, 9, 7, 1, 3, 5]);
    await tap(...(await bead(1)));
    await tap(...(await bead(3)));
    const order = [4, 6, 0, 2, 8, 10, 11, 9, 7, 1, 3, 5];
    assert.deepEqual((await state()).draft.order, order);
    await click('#ok');
    const data = await state();
    assert.deepEqual(
      data.works[0].pearls,
      order.map((i) => data.draft.pearls[i]),
    );
    await reload();
    assert.equal((await state()).works.length, 1);
  },
);

exercise(
  'glass-chime',
  'boopland:glass-chime:v1',
  async ({ p, touch, check, state, wait, tap, click, drag, reload }) => {
    await click('#album');
    assert.equal(await p.locator('#shelf button').count(), 2);
    await p.keyboard.press('Escape');
    await click('#sound');
    assert.equal((await state()).pieces.length, 2);
    await click('#next');
    await wait(450);
    await click('#next');
    const glass = async (x, y) => {
      const b = await p.locator('#glass').boundingBox(),
        k = Math.min(b.width / 570, b.height / 520);
      return [b.x + b.width * 0.5 + (x - 320) * k, b.y + b.height * 0.5 + (y - 260) * k];
    };
    await tap(...(await glass(318, 236)));
    await click('#turn');
    assert.equal((await state()).piece.face, 60);
    await click('#pen');
    await drag(await glass(313, 190), await glass(352, 320));
    const [a, b] = (await state()).piece.marks;
    assert.equal(a.face, 0);
    assert.equal(b.face, 60);
    assert(b.dots.length > 2);
    const wheel = await p.locator('#turn').boundingBox(),
      x = wheel.x + wheel.width / 2,
      y = wheel.y + wheel.height / 2;
    await drag([x, y], [x + 90, y]);
    assert(Math.abs((await state()).piece.face - 182) <= 2);
    await check(touch ? 'rear' : 'rear-desk');
    await click('#next');
    await p.locator('#glass[data-phase="2"]').waitFor();
    await click('#next');
    await p.locator('#glass[data-phase="3"]').waitFor();
    const saved = (await state()).pieces[0];
    assert.equal(saved.marks.length, 2);
    await reload();
    assert.deepEqual((await state()).piece, saved);
    await click('#turn');
    await click('#album');
    assert.equal(await p.locator('#shelf button').count(), 3);
    await click('#shelf button:first-child');
    assert.deepEqual((await state()).piece, saved);
  },
  {
    init: (p) =>
      p.addInitScript((k) => {
        if (!sessionStorage.getItem(k)) {
          sessionStorage.setItem(k, 1);
          localStorage.setItem(
            k,
            JSON.stringify({
              piece: null,
              phase: 1,
              sound: true,
              pieces: [0, 1].map((glass) => ({
                glass,
                tag: glass + 1,
                size: 0.75,
                marks: [{ x: 0, y: 186, z: 0.89, r: 0, flip: false, m: glass + 2 }],
              })),
            }),
          );
        }
      }, 'boopland:glass-chime:v1'),
  },
);

exercise(
  'stitch-hero',
  'boopland:stitch-hero:1',
  async ({ p, touch, check, state, click, reload }) => {
    await click('#map');
    await click('[data-do=go][data-id="10"]');
    for (const value of ['twins', 'shell']) await click('[data-do=reward][data-value="' + value + '"]');
    await reload();
    const old = await state();
    assert.deepEqual(old.picks, ['twins', 'fan', 'shell']);
    assert.equal(old.level, 10);
    assert.equal(old.runs, 3);
    assert.deepEqual(old.medals, [2, 6]);
    for (const [id, code] of [
      [0, 'block'],
      [2, 'bare'],
      [4, 'gain'],
      [5, 'kick'],
      [6, 'deflect'],
      [7, 'maul'],
    ]) {
      await click('[data-do=change][data-id="' + id + '"]');
      await click('[data-do=pick][data-value="' + code + '"]');
    }
    await check(touch ? 'reactions' : 'reactions-desk');
    await click('[data-do=fight]');
    await p.locator('[data-do=next]').waitFor({ timeout: 6500 });
    assert.equal((await state()).won, true);
    await reload();
    assert.equal((await state()).won, true);
    assert.equal((await state()).drafts[10][3][0], 'deflect');
  },
  {
    init: (p) =>
      p.addInitScript((key) => {
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, 1);
          localStorage.setItem(
            key,
            JSON.stringify({
              v: 1,
              level: 10,
              cleared: 11,
              picks: [null, 'fan'],
              medals: [2, 6],
              runs: 3,
              speed: 4,
              drafts: {
                10: [
                  ['hit', 'mend'],
                  ['first', 'twins'],
                  ['block', 'pin'],
                  ['gain', 'focus'],
                ],
              },
            }),
          );
        }
      }, 'boopland:stitch-hero:1'),
  },
);

exercise('spin-pong', 'boopland:spin-pong:v1', async ({ p, touch, check, state, wait }) => {
  const r = await p.locator('#table').boundingBox(),
    span = Math.max(76, Math.min(165, Math.min(r.width * 0.835, r.height * 1.02) * 0.34));
  const xy = ([x, y]) => [r.x + r.width / 2 + x * span, r.y + 0.7 * r.height + y * span];
  const path = async (pts) => {
    const c = await p.context().newCDPSession(p);
    for (const [i, pos] of pts.entries()) {
      const [x, y] = xy(pos);
      if (touch)
        await c.send('Input.dispatchTouchEvent', {
          type: i ? 'touchMove' : 'touchStart',
          touchPoints: [{ x, y }],
        });
      else {
        await p.mouse.move(x, y);
        if (!i) await p.mouse.down();
      }
      await wait(35);
    }
    return async () => {
      if (touch) await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      else await p.mouse.up();
      await c.detach();
    };
  };
  const cancel = await path([
    [0, 0],
    [0.34, -0.6],
    [-0.5, -0.6],
    [0, 0],
  ]);
  await cancel();
  assert.equal((await state()).slots.lesson0.tries, 0);
  const fire = await path([
    [0, 0],
    [-0.32, -0.6],
    [0.05, -0.59],
    [0.5, -0.6],
  ]);
  assert.match(await p.locator('#hint').textContent(), /回勾/);
  await check(touch ? 'hook' : 'hook-desk');
  await fire();
  assert.match(await p.locator('#hint').textContent(), /回勾/);
  await p.waitForFunction(() => document.getElementById('flash').textContent.includes('正中'), null, {
    timeout: 6000,
  });
  assert(!(await state()).slots.lesson0);
});

exercise(
  'tether-bears',
  'boopland.tether-bears.v1',
  async ({ p, touch, check, key, state, wait, release, tap, click, drag, reload }) => {
    await click('#choose');
    await click('#routes button:nth-child(2)');
    const pad = await p.locator('#red').boundingBox(),
      pos = [pad.x + pad.width / 2, pad.y + pad.height / 2];
    if (touch) await drag(pos, pos, 1, 100, false);
    else {
      await p.keyboard.down('a');
      await wait(105);
    }
    assert.match(await p.locator('#red span').textContent(), /蓄力/);
    await check(touch ? 'brace' : 'brace-desk');
    if (touch) await release();
    else await p.keyboard.up('a');
    const blue = await p.locator('#blue').boundingBox();
    await p.waitForFunction(() => document.getElementById('blue').classList.contains('lit'), null, {
      polling: 'raf',
      timeout: 6500,
    });
    await tap(blue.x + blue.width * 0.5, blue.y + blue.height * 0.5);
    await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).saves.solo1.step === 1, key);
    await reload();
    assert.equal((await state()).saves.solo1.step, 1);
    await click('#duo');
    assert.equal((await state()).saves.duo1.step, 0);
    assert.equal((await state()).saves.solo1.step, 1);
  },
  { beforeIsolation: (p) => p.locator('#pause').click() },
);

exercise('fruit-tempo', 'boopland-fruit-tempo-v1', async ({ p, key, state, wait, click, reload }) => {
  await click('[data-mode=duo]');
  await click('[data-card="5"]');
  const change = async () => {
    await click('#level');
    await click('[data-action=relay]');
  };
  await change();
  assert.equal((await state()).relay, true);
  await click('[data-card="0"]');
  assert.deepEqual(await p.locator('.plate:enabled').evaluateAll((ls) => ls.map((v) => +v.dataset.card)), [1, 3]);
  await wait(260);
  await p.keyboard.press('6');
  assert.deepEqual((await state()).walkduo.games[0].history, [0]);
  await click('[data-card="1"]');
  await click('#undo');
  await reload();
  await click('.primary[data-action=close]');
  assert.deepEqual((await state()).walkduo.games[0].history, [0]);
  await change();
  assert.deepEqual((await state()).duo.games[0].history, [5]);
  await change();
  await click('[data-mode=solo]');
  await click('#advice');
  await click('.plate.hint');
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).walksolo.games[0].history.length >= 2, key);
  await click('[data-mode=duo]');
  await click('#level');
  await click('[data-index="7"]');
  await click('[data-card="3"]');
  assert.deepEqual(await p.locator('.plate:enabled').evaluateAll((ls) => ls.map((v) => +v.dataset.card)), [2, 7]);
});

exercise(
  'gift-a-move',
  'boopland-gift-a-move-v1',
  async ({ p, state, release, click, drag, point, reload }) => {
    await click('#mode');
    await click('[data-tab=ai]');
    await click('[data-skill="2"]');
    await click('[data-act=seal]');
    assert.equal((await state()).current.mode, 'seal');
    const cell = '[data-cell="21"]',
      at = await point(0.5, 0.5, cell, 1, 1);
    await drag(at, at, 1, 0, false);
    await p.locator('#board.forecast').waitFor();
    assert.ok(await p.locator('.fox .card.resting[data-c="2"]').isVisible());
    assert.deepEqual((await state()).current.moves, []);
    await release();
    await click(cell);
    await p.locator('.rabbit .card.resting[data-c="0"]').waitFor();
    await p.locator('[data-cell="22"]:enabled').waitFor();
    assert.ok(await p.locator('[data-cell="15"]').isDisabled());
    await click('.rabbit .card.resting[data-c="0"]');
    assert.match(await p.locator('#message').innerText(), /一回合/);
    await reload();
    await click('.bar [data-act=resume]');
    assert.deepEqual((await state()).current.moves, [21, 11]);
    assert.ok(await p.locator('.card.resting').isVisible());
    await click('[data-act=undo]');
    await click('[data-act=hint]');
    await click('.cell.pick');
    await p.locator('.rabbit .card.resting').waitFor();
    assert.deepEqual((await state()).progress, Array(36).fill(0));
  },
  {
    init: (p) =>
      p.addInitScript(() => {
        Math.random = () => 0.01;
      }),
  },
);

exercise(
  'signpost-shuffle',
  'boopland.signpost-shuffle.1',
  async ({ p, touch, check, state, wait, tap, click, drag, point, reload }) => {
    await click('#book');
    await click('.maps >> button >> nth=5');
    await click('#stamp');
    await click('[data-mark="0"]');
    assert.match(await p.locator('#notice').innerText(), /10/);
    const at = (i) => point(63 + (i % 5) * 100, 63 + Math.floor(i / 5) * 100, 'canvas', 526, 526);
    const move = async (a, b) => drag(await at(a), await at(b));
    await move(14, 11);
    await move(12, 24);
    assert.equal(await p.locator('#go.lit').count(), 0);
    await click('#go');
    await wait(950);
    assert.equal((await state()).progress[5], undefined);
    await click('#reset');
    await move(12, 16);
    await reload();
    await p.locator('#stamp').waitFor();
    assert.equal((await state()).stamp, 0);
    assert.deepEqual((await state()).moves, [[12, 16]]);
    await click('#hint');
    await tap(...(await at(19)));
    assert.ok(await p.locator('#go.lit').isVisible());
    await check(touch ? 'stamp' : 'stamp-desk');
    await click('#go');
    await p.locator('dialog[open]').waitFor();
    assert.deepEqual((await state()).progress[5], { best: 2, found: [0] });
    await click('#close');
    await click('#stamp');
    await click('#bottom button');
    assert.equal((await state()).stamp, -1);
    assert.deepEqual((await state()).moves, [
      [12, 16],
      [20, 19],
    ]);
  },
);

exercise('biscuit-isles', 'boopland.biscuit-isles.1', async ({ p, touch, check, key, state, click, reload }) => {
  await click('[data-mode="2"]');
  await click('#leap');
  await click('[data-map="0"]');
  await click('#panel .primary');
  for (const i of [11, 2, 6, 7]) await click('[data-to="' + i + '"]');
  assert.ok(await p.locator('[data-to="8"]').isVisible());
  assert.match(await p.locator('[data-to="8"]').getAttribute('aria-label'), /跃身/);
  await check(touch ? 'leap' : 'leap-desk');
  await click('[data-to="8"]');
  assert.deepEqual((await state()).path, [11, 2, 6, 7, 8]);
  await reload();
  assert.equal((await state()).leap, true);
  await click('#undo');
  await p.keyboard.press('ArrowRight');
  assert.deepEqual((await state()).path, [11, 2, 6, 7, 8]);
  await click('[data-mode="1"]');
  await click('[data-skill="2"]');
  await click('[data-map="7"]');
  await click('#panel .primary');
  await click('#hint');
  await click('[data-to="21"]');
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).path.length === 2, key);
  await click('[data-mode="0"]');
  await click('[data-level="0"]');
  assert.equal((await state()).leap, false);
});

exercise(
  'penguin-slope',
  'boopland:penguin-slope:v1',
  async ({ p, touch, check, state, tap, click, drag, reload }) => {
    await click('#studio');
    await click('#wind');
    const grid = async (x, s) =>
      p.evaluate(
        ([x, s]) => {
          const c = document.querySelector('canvas'),
            b = c.getBoundingClientRect();
          const cam = Terrain.lens(
            c.clientWidth,
            c.clientHeight,
            document.querySelector('#angle').getAttribute('aria-pressed') === 'true',
          );
          const [u, v] = cam.p(x, s);
          return [b.left + u, b.top + v];
        },
        [x, s],
      );
    const put = async (x, s) => tap(...(await grid(x, s)));
    const pack = async () => (await state()).stages.at(-1);
    await put(0, 5);
    assert.deepEqual((await pack()).edits, [[6, 0, 5]]);
    await put(0, 5);
    assert.deepEqual((await pack()).edits, [[7, 0, 5]]);
    await drag(await grid(0, 5), await grid(1, 7));
    assert.deepEqual((await pack()).edits, [[7, 1, 7]]);
    await put(1, 7);
    assert.deepEqual((await pack()).edits, []);
    await click('#undo');
    await click('#undo');
    await p.keyboard.press('z');
    assert.deepEqual((await pack()).edits, [[6, 0, 5]]);
    await click('[data-tool="3"]');
    await put(2, 15);
    await click('[data-tool="5"]');
    await put(2, 19);
    assert.deepEqual((await pack()).edits, [
      [6, 0, 5],
      [3, 2, 15],
      [5, 2, 19],
    ]);
    await reload();
    await p.locator('#wind').waitFor();
    await click('#angle');
    await check(touch ? 'wind' : 'wind-desk');
    await click('#slide');
    await p.waitForSelector('body[data-mode="win"]', { timeout: 8000 });
    assert.equal(await p.locator('#tally').innerText(), '1/1');
    assert.deepEqual((await pack()).last, (await pack()).edits);
    assert.ok((await state()).stages.slice(0, -1).every((s) => !s.best));
  },
);

exercise('gem-cut', 'boopland:gem-cut:v1', async ({ p, touch, check, state, wait, click, reload }) => {
  await click('#mode');
  for (let i = 0; i < 3; i++) await click('#ring');
  assert.equal(await p.locator('#ring b').innerText(), '×4');
  await click('#preview');
  await wait(150);
  await check(touch ? 'ring' : 'ring-desk');
  await click('#cut');
  assert.equal((await state()).drafts[20].cuts.length, 4);
  await reload();
  assert.equal((await state()).drafts[20].cuts.length, 4);
  await click('#undo');
  assert.equal((await state()).drafts[20].cuts.length, 3);
  await click('#choose');
  await click('.grid button >> nth=9');
  await click('#target');
  await wait(180);
  await p.locator('#depth').focus();
  for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight');
  await click('#ring');
  await click('#cut');
  assert.ok(await p.locator('#finish').isVisible());
  assert.equal((await state()).drafts[9].cuts.length, 2);
  await click('#undo');
  assert.equal((await state()).drafts[9].cuts.length, 1);
  assert.ok(await p.locator('#finish').isHidden());
  assert.ok(await p.locator('#ring').isHidden());
});

exercise(
  'tube-kitty',
  'boopland:tube-kitty:v1',
  async ({ p, touch, check, key, state, click, drag, point, reload }) => {
    await click('#jump');
    await click('#jump');
    await p.locator('#right.nudge').waitFor();
    await click('#right');
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('→'));
    await check(touch ? 'aerial' : 'aerial-desk');
    await p.waitForFunction(() => parseInt(document.querySelector('#meters').textContent) >= 55, null, {
      timeout: 15000,
    });
    await click('#jump');
    await p.locator('#left.nudge').waitFor();
    if (!touch) await p.keyboard.press('ArrowLeft');
    else await drag(await point(0.6, 0.42, 'canvas', 1, 1), await point(0.39, 0.42, 'canvas', 1, 1), 2);
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('←'));
    await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).results[0]?.time > 0, key, {
      timeout: 23000,
    });
    const r = (await state()).results[0];
    assert.ok(r.tape.includes(100) && r.tape.includes(-100));
    const landings = await p.evaluate(
      (r) =>
        KittyRide.playback(KittyTracks[0], r.tape, r.time)
          .filter((x) => x.lock === KittyRide.LOCK)
          .map((x) => x.a),
      r,
    );
    assert.deepEqual(landings, [-5, 0]);
    await reload();
    assert.equal(await p.locator('#ghost').isEnabled(), true);
  },
);

exercise(
  'popup-atelier',
  'boopland:popup-atelier:v1',
  async ({ p, touch, check, key, state, tap, click, reload }) => {
    await click('#levels');
    await click('.actions button.primary');
    await click('#add');
    await click('.palette button >> nth=0');
    const spot = async (i) =>
      p.evaluate(
        ([key, i]) => {
          const board = document.querySelector('#book'),
            b = board.getBoundingClientRect(),
            canvas = document.createElement('canvas');
          canvas.width = board.clientWidth;
          canvas.height = board.clientHeight;
          const db = JSON.parse(localStorage.getItem(key));
          const scene = PaperBook.paint(canvas, {
            pieces: db.free,
            theme: db.theme,
            slots: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, -1])),
            dpi: 1,
          });
          const target = scene.spots.find((v) => v.i === i);
          return [b.left + target.x, b.top + target.y];
        },
        [key, i],
      );
    await tap(...(await spot(0)));
    await click('#cross');
    assert.equal((await state()).free[0].cross, true);
    assert.equal((await state()).free[0].slot, 0);
    await click('#flip');
    await click('#try');
    await p.locator('[data-kind=warn]').waitFor();
    assert.match(await p.locator('#status').innerText(), /书边/);
    await click('#flip');
    await click('#try');
    await p.locator('[data-kind=warn]').waitFor();
    assert.match(await p.locator('#status').innerText(), /对页/);
    await click('#clip');
    await reload();
    assert.equal((await state()).free[0].cross, true);
    await p.keyboard.press('x');
    assert.equal((await state()).free[0].cross, undefined);
    await click('#undo');
    await check(touch ? 'cross' : 'cross-desk');
    await click('#try');
    await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).works.length === 1, key);
    await p.locator('dialog[open]').waitFor();
    const stored = (await state()).works[0];
    assert.equal(stored.n, -1);
    assert.equal(stored.p[0].cross, true);
    await click('#dismiss');
    await click('#levels');
    await click('.row button >> nth=0');
    assert.ok(await p.locator('#cross').isHidden());
  },
);

exercise(
  'glider-mail',
  'boopland:glider-mail:v1',
  async ({ p, touch, check, state, click, drag, point, reload }) => {
    if (!touch) await click('#mode');
    await click('#go');
    assert.ok(await p.locator('#flare').isDisabled());
    const hold = async (sel, ms) => {
      const xy = await point(0.5, 0.5, sel, 1, 1);
      await drag(xy, xy, 1, ms);
    };
    await hold('#dive', touch ? 640 : 490);
    assert.ok(await p.locator('#flare').isEnabled());
    if (touch) await click('#flare');
    else await p.keyboard.press('ArrowUp');
    await p.locator('#flare.climbing').waitFor();
    assert.ok(parseInt(await p.locator('#speed').innerText()) <= 12);
    await check(touch ? 'flare' : 'flare-desk');
    await p.waitForFunction(() => parseInt(document.querySelector('#distance').textContent) < 55, null, {
      timeout: 7500,
    });
    await hold('#right', touch ? 730 : 550);
    await p.waitForSelector('body.won', { timeout: 14500 });
    assert.ok((await state()).records[0].stars >= 1);
    assert.equal(Boolean((await state()).records[0].trace), !touch);
    await reload();
    assert.equal((await state()).race, !touch);
  },
);

exercise(
  'cross-slash',
  'cross-slash.v1',
  async ({ p, touch, check, state, wait, tap, click, drag, point, reload }) => {
    await click('#go');
    const a = (x, y) => point(x, y, 'canvas', 460, 530);
    const stroke = async (x) => drag(await a(x, 125), await a(x, 390));
    await stroke(75);
    await wait(240);
    assert.match(await p.locator('#tip').innerText(), /虚线/);
    await tap(...(await a(217, 260)));
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('换回'));
    await p.keyboard.press('Space');
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('虚线'));
    await p.keyboard.press('Space');
    await wait(80);
    await check(touch ? 'armed' : 'armed-desk');
    await stroke(344);
    await p.waitForFunction(() => document.querySelector('#dots').textContent.includes('1 /'));
    assert.match(await p.locator('#stat').innerText(), /× 1/);
    await click('#pause');
    await click('#options .solid');
    await p.keyboard.press('Escape');
    await click('#options button >> nth=1');
    await wait(130);
    assert.match(await p.locator('#dots').innerText(), /0 \//);

    await click('#levels');
    await click('.levelGrid button >> nth=3');
    await reload();
    assert.equal((await state()).level, 3);
  },
);

exercise(
  'wake-board',
  'wake-board.v1',
  async ({ p, touch, check, state, release, click, drag, point, reload }) => {
    await click('#go');
    const xy = (x, y) => point(x, y, 'canvas', 460, 530);
    await drag(await xy(58, 130), await xy(58, 255), 7, 320, false);
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('金菱'));
    await check(touch ? 'charged' : 'charged-desk');
    await release();
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('甩绳'));
    await click('#levels');
    await click('.levelGrid button >> nth=2');
    assert.equal((await state()).level, 2);
    await click('#go');
    await p.keyboard.down('ArrowLeft');
    await p.keyboard.down('ArrowDown');
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('金菱'));
    await p.keyboard.up('ArrowLeft');
    await p.keyboard.up('ArrowDown');
    await p.waitForFunction(() => document.querySelector('#tip').textContent.includes('甩绳'));
    await reload();
    assert.equal((await state()).level, 2);
  },
);

exercise('swing-door', 'boopland:swing-door:1', async ({ p, state, click, tracePath, reload }) => {
  const gesture = (coords) =>
    tracePath(coords, (pos) =>
      p.evaluate(([x, y]) => {
        const q = new DOMPoint(x, y).matrixTransform(document.querySelector('#board').getScreenCTM());
        return [q.x, q.y];
      }, pos),
    );

  const top = [166, 57],
    right = [254, 145],
    bottom = [166, 233];
  await gesture([top, right, top]);
  assert.equal((await state()).moves.length, 0);
  await gesture([top, right, bottom]);
  assert.deepEqual((await state()).moves, ['d0r', 'd0r']);
  await click('#undo');
  await reload();
  await p.waitForFunction(() => document.querySelector('#moves')?.textContent === '1');
  assert.deepEqual((await state()).moves, ['d0r']);
  await p.keyboard.press('ArrowRight');
  await p.locator('#review').waitFor();
  assert.equal((await state()).records[0].best, 2);
  await click('#review');
  await click('#forward');
  assert.equal(await p.locator('#playhead').inputValue(), '1');
});

exercise('nesting-trip', 'boopland:nesting-trip:1', async ({ p, state, click, reload }) => {
  await click('#board [data-a="right"]');
  await click('#packs');
  await click('#twins summary');
  await click('[data-twin="0"]');
  assert.equal((await state()).library[0].code, '421-D01-');
  const play = async (route) => {
    for (const k of route) {
      if (k === 'P' || k === 'J') await click('#actions [data-a="' + (k === 'P' ? 'peel' : 'join') + '"]');
      else await click('#board [data-a="' + { u: 'up', r: 'right', d: 'down', l: 'left' }[k] + '"]');
    }
  };
  await play('uPdr');
  assert.equal(await p.locator('#board [data-a="right"]').count(), 0);
  await play('Prr');
  await reload();
  await p.waitForFunction(() => document.querySelector('#moves')?.textContent === '7');
  const saved = await state();
  assert.deepEqual(saved.moves, ['right']);
  assert.equal(saved.custom.moves.length, 7);
  await play('llJluJdrrrr');
  await click('#advance');
  assert.equal((await state()).library[1].code, '421-D02-');
  await click('#packs');
  await click('#create');
  assert.equal(await p.locator('#template').inputValue(), '421-D02-');
  await click('#verify');
  assert.equal(await p.locator('#make').isEnabled(), true);
});

exercise('snowman-detour', 'boopland:snowman-detour:1', async ({ p, key, state, click, reload }) => {
  await click('#levels');
  await click('#spring');
  assert.equal(await p.locator('#code').inputValue(), '424-C07-PP');
  await click('#craft [data-part="25"]');
  await click('#retract');
  await click('#verify');
  await click('#make');
  for (const key of ['g0rb', 'g1rb', 'g0rt']) await click('#board [data-a="' + key + '"]');
  assert.equal(await p.evaluate(() => S[2].toLowerCase()), 'abc');
  await reload();
  await p.waitForFunction(() => document.querySelector('#moves')?.textContent === '3');
  assert.deepEqual((await state()).custom.moves, ['g0rb', 'g1rb', 'g0rt']);
  for (const key of ['g2rb', 'g2rt']) await click('#board [data-a="' + key + '"]');
  await p.locator('#review').waitFor();
  assert.equal((await state()).custom.records[0].best, 5);
  await click('#close');
  await click('#levels');
  await click('[data-tab="2"]');
  await click('#create');
  await p.locator('#template').selectOption('424-C02-');
  await click('#verify');
  await click('#craft [data-part="0"]');
  assert.ok(await p.locator('#make').isDisabled());
  await click('#retract');
  for (const i of [0, 1]) await click('#craft [data-part="' + i + '"]');
  await click('#verify');
  await p.locator('#template').selectOption('424-A01-');
  await p.locator('#template').selectOption('424-C02-');
  assert.equal(await p.locator('#code').inputValue(), '424-C02-01');
  await p.locator('#code').fill('424-C01-01');
  await p.locator('#code').press('Enter');
  assert.ok(await p.locator('#make').isDisabled());
  await p.locator('#code').fill('424-c02-01');
  await p.locator('#code').press('Enter');
  await click('#make');
  await reload();
  await p.waitForFunction(() => document.querySelector('#par')?.textContent === '8');
  assert.equal((await state()).library[1].code, '424-C02-01');
});

exercise('snail-hamlet', 'ink:snail-hamlet:1', async ({ p, touch, check, state, click, reload }) => {
  const choose = (k) => click('[data-choice="' + k + '"]');
  const go = async () => {
    await choose('ok');
    await p.locator('#stage[aria-busy="false"]').waitFor();
  };
  await choose(1);
  await choose('leg-2');
  await choose(3);
  assert.equal((await state()).log.length, 0);
  await check(touch ? 'plan' : 'plan-desk');
  await go();
  assert.deepEqual((await state()).log, [1]);
  await go();
  assert.deepEqual((await state()).log, [1, 0]);
  await go();
  await p.locator('#dialog[open]').waitFor();
  assert.deepEqual((await state()).log, [1, 0, 3]);
  await click('#close');
  await click('#undo');
  await reload();
  await p.locator('[data-choice="leg-2"]').waitFor();
  assert.deepEqual((await state()).log, [1, 0]);
  await click('#redo');
  assert.deepEqual((await state()).log, [1, 0, 3]);
  await click('#close');
  await click('#chapter');
  await click('button[data-idx="0"]');
  await choose(2);
  await choose('down-1');
  await choose(3);
  await go();
  await go();
  assert.deepEqual((await state()).log, [2, 8]);
});

exercise('town-radio', 'ink:town-radio:1', async ({ p, touch, check, state, click, reload }) => {
  const choose = (k) => click('[data-choice="' + k + '"]'),
    idle = () => p.locator('#stage[aria-busy="false"]').waitFor();
  assert.equal(await p.locator('[data-choice=target]').count(), 0);
  await click('#levels');
  await click('button[data-idx="11"]');
  await choose('target');
  await choose('to-2');
  await choose('to-0');
  await choose(2);
  await idle();
  assert.deepEqual((await state()).log, [102]);
  assert.deepEqual((await state()).s.targets, [1, 0, 2, 1, 0]);
  await reload();
  await idle();
  assert.equal((await state()).s.spent, 2);
  await click('#undo');
  assert.equal((await state()).s.spent, 0);
  await click('#redo');
  assert.deepEqual((await state()).log, [102]);
  await click('#chapter');
  await click('button[data-idx="15"]');
  await choose('target');
  await choose('to-5');
  assert.equal(await p.locator('[data-choice^=to-][aria-pressed="true"]').count(), 2);
  await check(touch ? 'range' : 'range-desk');
  await choose(2);
  await idle();
  const row = await state();
  assert.deepEqual(row.log, [612]);
  assert.deepEqual(row.s.targets, [2, 0, 2, 1, -1, 1, 1]);
});

exercise(
  'nest-test',
  'boopland:nest-test:v1',
  async ({ p, touch, check, key, state, tap, click, drag, point, reload }) => {
    const at = (x, y) => point(x, y, 'canvas', 480, 460),
      hit = async (x, y) => tap(...(await at(x, y)));
    const arms = async () => (await state()).draft.S.arms.map((v) => v[2]);
    await drag(await at(170, 236), await at(170, 254));
    assert.ok((await arms())[0] > 32);
    await click('#undo');
    assert.deepEqual(await arms(), [20]);
    await p.locator('#canvas').focus();
    for (const k of ['1', '6', '3', '4', 'Space', '7', 'Enter']) await p.keyboard.press(k);
    await p.locator('dialog[open] .stars').waitFor();
    assert.equal(await p.locator('.stars').innerText(), '★★★');
    await p.keyboard.press('Escape');
    await click('#branch');
    await click('.grid button:first-child');
    await hit(240, 254);
    await hit(142, 410);
    await click('#extras button:nth-child(2)');
    await hit(64, 223);
    await drag(await at(154, 285), await at(260, 285));
    assert.deepEqual(await arms(), [3, 11]);
    await check(touch ? 'pair' : 'pair-desk');
    await reload();
    await p.locator('#extras button:nth-child(2)').waitFor();
    assert.deepEqual(await arms(), [3, 11]);
    await click('#undo');
    assert.deepEqual(await arms(), [7, 7]);
    await p.locator('#canvas').focus();
    for (const key of ['1', 'l', '2', 'ArrowRight']) await p.keyboard.press(key);
    assert.deepEqual(await arms(), [6, 8]);
    await p.setViewportSize({ width: 568, height: 320 });
    await p.evaluate(() => BooplandI18n.setLanguage('ru', false));
    await click('#help');
    await p.locator('.instructions').focus();
    await p.keyboard.press('End');
    await p.waitForFunction(() => {
      const b = document.querySelector('.instructions');
      return b.scrollTop > 0 && b.scrollTop + b.clientHeight >= b.scrollHeight - 1;
    });
    await p.evaluate(() => BooplandI18n.setLanguage('id', false));
    assert.ok(
      await p
        .locator('.instructions')
        .evaluate((b) => document.activeElement === b && b.scrollTop + b.clientHeight >= b.scrollHeight - 2),
    );
  },
);
