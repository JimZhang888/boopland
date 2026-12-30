'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { play } = require('./visit.cjs');
function exercise(slug, run) {
  play(slug, async (ctx) => {
    const { p, dir, hand, check, go, saved, tap, reload, loc, point, touch } = ctx;
    const pointer = await hand();
    const wait = (ms) => p.waitForTimeout(ms);
    const at = (sel, x = 0.5, y = 0.5, w = 1, h = 1) => point(sel, x / w, y / h);
    const click = (x, y) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
    const drag = async (points, delay = 0, release = true) => {
      for (const [i, pos] of points.entries()) {
        if (i > 0 && delay) await wait(delay);
        if (i === 0) await pointer.down(...pos);
        else await pointer.move(...pos);
      }
      if (release) await pointer.up();
    };
    const game = (f) => require(path.join(dir, f + '.js'));
    const progress = () =>
      p.evaluate(() =>
        Object.fromEntries(
          Object.entries(localStorage).filter(
            ([k]) => !/^boopland-(language|play-history|recent-game|feed-recent)/.test(k),
          ),
        ),
      );
    const result = await run({ ...ctx, pointer, drag, click, at, wait, game });
    if (
      fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replaceAll('\r\n', '\n').includes('data-random-start')
    ) {
      await reload();
      const before = await progress();
      await go('&random=1');
      await reload();
      assert.deepEqual(await progress(), before, 'Random start must preserve ordinary saves');
    }
  });
}

exercise('timber-crossing', async ({ reload, saved, loc, tap, check }) => {
  const data = () => saved('boopland.timber-crossing.2'),
    pull = (i) => tap('#hits [data-id="' + i + '"]');
  await tap('#levels');
  await tap('#paired');
  await tap('#map button:first-child');
  assert.equal((await data()).index, 36);
  await pull(6);
  await pull(0);
  assert.deepEqual((await data()).pages[36], [0]);
  await loc('[data-id="2"]').waitFor();
  await check();
  await tap('#undo');
  await pull(0);
  await reload();
  assert.deepEqual((await data()).pages[36], [0]);
  for (const i of [2, 3, 4]) await pull(i);
  await loc('#onward').waitFor();
  assert.equal((await data()).best[36], 4);
  assert.equal((await data()).best[0], null);
  await tap('#onward');
  await tap('#levels');
  await tap('#paired');
  await tap('#map button:first-child');
  assert.equal((await data()).index, 0);
});

exercise('fox-burrows', async ({ reload, saved, loc, tap, key, check, touch }) => {
  await tap('#pick');
  await tap('[data-level="21"]');
  const move = (n) => (touch ? tap('[data-hole="' + n + '"]') : key(String(n))),
    data = () => saved('boopland:fox-burrows:v1');
  await move(1);
  assert.equal(await loc('.hole.seal.off').count(), 1);
  await check();
  await tap('#undo');
  assert.equal(await loc('.hole.seal').count(), 0);
  await move(1);
  await reload();
  assert.deepEqual((await data()).rounds[20].checks, [0]);
  await move(1);
  await move(1);
  await loc('#replay').waitFor();
  await tap('#trace button:last-child');
  await tap('#restart');
  for (const n of [1, 3, 1]) await move(n);
  await loc('#next').waitFor();
  assert.equal((await data()).rounds[20].grade, 2);
});

exercise('tidal-outposts', async ({ p, reload, saved, tap, key, check, click, at, wait, game }) => {
  const T = game('tides'),
    battle = T.create(0),
    k = 'boopland.tidal-outposts.v1';
  T.act(battle, 'build', 1, 0, true, 0);
  T.act(battle, 'start');
  for (let i = 0; i < 151; i++) T.tick(battle);
  await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify({ battle: v })), [k, battle]);
  await reload();
  await tap('#dismiss');
  await click(...(await at('#map', 101, 128, 720, 552)));
  const id = (await saved(k)).battle.mark;
  assert(id > 0);
  await wait(85);
  await check();
  await tap('#stop');
  await reload();
  assert.equal((await saved(k)).battle.mark, id);
  await tap('#dismiss');
  await key('f');
  assert.notEqual((await saved(k)).battle.mark, id);
  await click(...(await at('#map', 670, 510, 720, 552)));
  assert.equal((await saved(k)).battle.mark, 0);
  await tap('#stop');
});

exercise('acorn-arsenal', async ({ reload, saved, loc, tap, key, check, touch, wait }) => {
  const data = async () => (await saved('boopland:acorn-arsenal:v1')).state;
  await tap('#speed');
  await tap('#speed');
  await tap('#lane0');
  const stock = (await data()).stock;
  await wait(880);
  await tap('#tower0');
  await check('order');
  await tap('[data-action="relay"]');
  assert.equal((await data()).lanes[0].ammo.length, 1);
  await wait(200);
  await check();
  await reload();
  await tap('#tower1');
  await loc('[data-action="relay"]').waitFor();
  await tap('#close');
  if (touch) await tap('#undo');
  else await key('z');
  assert.equal((await data()).stock, stock + 2);
});

exercise(
  'orbit-putt',
  async ({ p, reload, saved, loc, tap, key, check, width, height, touch, pointer, drag, wait }) => {
    const data = () => saved('boopland-orbit-putt-v1');
    if (touch) await tap('#curve');
    else await key('c');
    assert.equal((await data()).curve, 1);
    const [x, y, l] = await p.evaluate(() => {
      const b = document.querySelector('#field').getBoundingClientRect(),
        r = Math.min(b.width / 2.65, b.height / 2.68),
        w = Orbit.planet(0),
        [i, j] = Orbit.pose(w.tilt),
        x = b.x + b.width / 2 + r * 1.047 * Orbit.dot(i, w.start),
        y = b.y + b.height / 2 - r * 1.047 * Orbit.dot(j, w.start);
      return [
        x,
        y,
        Math.min(
          Math.max(70, Math.min(179, r * 0.685)),
          Math.max(55, Math.min(x, y, innerWidth - x, innerHeight - y) - 18),
        ),
      ];
    });
    await drag(
      [
        [x, y],
        [x - l * 0.68, y + l * 0.38],
      ],
      28,
      false,
    );
    await loc('#power').waitFor();
    await wait(75);
    await check();
    await pointer.up();
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('boopland-orbit-putt-v1')).strokes === 1);
    await reload();
    assert.equal(await loc('#curve').getAttribute('data-spin'), '1');
    await tap('#curve');
    await tap('#undo');
    assert.equal((await data()).curve, 1);
    assert.equal((await data()).strokes, 0);
  },
);

exercise('pack-perfect', async ({ p, reload, saved, loc, tap, key, check, width, height, touch, drag }) => {
  const data = async () => (await saved('pack-perfect-v1')).pages[3];
  await tap('#levels');
  await tap('#stages button:nth-child(4)');
  const slot = (i) => tap('#tray [data-id="' + i + '"]');
  for (const i of [1, 3]) {
    await slot(i);
    await tap('#primary');
  }
  assert.equal((await data()).placed.length, 2);
  await slot(1);
  await tap('#view');
  if (touch) {
    const b = await loc('#scene').boundingBox(),
      k = Math.min(b.width / 3.92, b.height / 3.23, 190);
    const x = b.x + b.width / 2 - 0.5 * k,
      y = b.y + b.height / 2 - 0.178 * k;
    await drag(
      [
        [x, y],
        [x + k, y],
      ],
      40,
    );
  } else await key('ArrowRight');
  assert.deepEqual(
    (await data()).placed.map((p) => p.x),
    [1, 1],
  );
  if (touch) await tap('[data-axis="z"]');
  else await key('z');
  assert.deepEqual(
    (await data()).placed.map((p) => p.x),
    [1, 2],
  );
  await tap('#home');
  await check();
  await reload();
  await tap('#undo');
  assert.deepEqual(
    (await data()).placed.map((p) => p.x),
    [1, 1],
  );
  await tap('#undo');
  assert.deepEqual(
    (await data()).placed.map((p) => p.x),
    [0, 0],
  );
});

exercise('echo-avenue', async ({ p, go, reload, saved, loc, tap, hit, key, check, touch, click, at, game }) => {
  const k = 'boopland:echo-avenue:1',
    state = async () => (await saved(k)).data.s;
  const r = game('rules'),
    l = r.levels[0],
    via = l.lines.map((a) => r.mix(...a, 0.5));
  await p.evaluate(
    ([k, v]) => localStorage.setItem(k, JSON.stringify({ index: 0, draft: true, data: { s: v, history: [] } })),
    [k, { via, k: 0, time: 0, hit: r.crash(l, via) }],
  );
  await reload();
  const select = async (i) =>
    touch ? click(...(await at('#board', 300 + 102 * (i - 2), 588, 600, 642))) : key(String(i));
  await select(1);
  assert.equal((await state()).via[0][2], 0.3);
  await tap('[data-action=undo]');
  assert.equal((await state()).via[0].length, 2);
  await select(1);
  await select(3);
  await select(3);
  await select(3);
  await reload();
  assert.equal((await state()).via[2][2], 0.7);
  assert.equal((await state()).hit, null);
  await check();
  await tap('[data-action=go]');
  await loc('#popup[open]').waitFor({ timeout: 14000 });
  assert.equal((await saved(k)).finished.win, true);
});

exercise(
  'shoal-loop',
  async ({ p, reload, saved, loc, tap, key, check, width, height, touch, pointer, drag, click, at, wait }) => {
    const k = 'boopland-shoal-loop-v1',
      data = async () => (await saved(k)).state;
    await p.evaluate(
      (k) =>
        localStorage.setItem(
          k,
          JSON.stringify({ state: { id: 0, seed: 0, wave: 0, time: 0, score: 0, haul: 0, won: false } }),
        ),
      k,
    );
    await reload();
    const b = await loc('#pool canvas').boundingBox(),
      pt = (x, y) =>
        b.height > b.width ? at('#pool canvas', 480 - y, x, 480, 620) : at('#pool canvas', x, y, 620, 480);
    const bait = await pt(274, 250);
    await click(...bait);
    assert((await data()).bait);
    await click(...bait);
    assert(!(await data()).bait);
    if (touch) await tap('#undo');
    else await key('z');
    await reload();
    assert((await data()).bait);
    await wait(990);
    await drag(
      await Promise.all(
        [
          [169, 168],
          [355, 168],
          [355, 345],
          [169, 345],
        ].map((q) => pt(...q)),
      ),
      40,
      false,
    );
    await wait(80);
    await check();
    await pointer.up();
    assert((await data()).won);
    assert((await data()).score > 400);
  },
);

exercise('comet-tail', async ({ reload, saved, loc, tap, key, check, touch, wait }) => {
  const k = 'boopland-comet-tail-v1';
  await tap('#primary');
  await loc('#guard.hot').waitFor();
  if (touch) await tap('#guard');
  else await key('x');
  await wait(65);
  assert.equal((await saved(k)).run.charged, false);
  assert((await saved(k)).run.parry);
  await check();
  await tap('#primary');
  await reload();
  assert.equal((await saved(k)).run.charged, false);
  await tap('#minor');
  assert.equal((await saved(k)).run, null);
});

exercise('blade-to-zero', async ({ reload, saved, loc, tap, key, check, touch }) => {
  const data = () => saved('boopland:blade-to-zero:v1');
  await tap('#levels');
  await tap('.tab:nth-child(3)');
  await tap('[data-stage="120"]');
  await tap('[data-i="4"]');
  assert.deepEqual((await data()).games[120].actions, []);
  await check('rule');
  await tap('[data-i="6"]');
  await tap('#undo');
  await tap('[data-i="6"]');
  await reload();
  assert.deepEqual((await data()).games[120].actions, [6]);
  await check();
  for (const [n, code] of [
    [7, 'Right'],
    [8, 'Right'],
    [5, 'Up'],
    [2, 'Up'],
    [1, 'Left'],
    [4, 'Down'],
  ]) {
    if (touch) await tap('[data-i="' + n + '"]');
    else await key('Arrow' + code);
  }
  await loc('dialog[open]').waitFor();
  assert.equal((await data()).scores[120], 1);
  await tap('#bottom .primary');
  assert.equal((await data()).id, 121);
});

exercise('tree-train', async ({ reload, saved, loc, tap, key, check, touch, game }) => {
  const k = 'boopland:tree-train:1',
    data = () => saved(k),
    R = game('rail'),
    l = R.express(game('levels'))[0],
    path = R.solve(l, l.initial);
  const act = (a) =>
    touch
      ? tap(a < 0 ? '#left' : a ? '#right' : '#depart')
      : key(a < 0 ? 'ArrowLeft' : a ? 'ArrowRight' : 'Enter');
  await tap('#select');
  await tap(loc('#map button').nth(20));
  await loc('#game').focus();
  for (const a of path.slice(0, 5)) await act(a);
  assert.equal(await loc('#jobs .job.done').count(), 0);
  assert.equal(await loc('#jobs .job.due i').textContent(), '1');
  await check();
  await tap('#rewind');
  await reload();
  assert.deepEqual((await data()).commands, path.slice(0, 4));
  for (const a of path.slice(4)) await act(a);
  await loc('dialog[open]').waitFor();
  assert.equal((await data()).best[20], path.length);
});

exercise('road-scroll', async ({ reload, saved, tap, key, check, touch }) => {
  const state = async () => (await saved('boopland:road-scroll:1')).extra;
  await tap('#levels');
  await tap('[data-tab="1"]');
  await tap('dialog [data-i="36"]');
  const act = (a) =>
    touch ? tap('#actions [data-a="' + a + '"]') : key({ takeL: '1', drop: '2', takeR: '3' }[a]);
  await act('takeL');
  await act('takeL');
  await act('drop');
  await check();
  await tap('#undo');
  assert.equal((await state()).moves.length, 2);
  await tap('#redo');
  await reload();
  assert.equal((await state()).moves.length, 3);
  await act('drop');
  await act('takeR');
  await act('drop');
  assert.equal((await state()).records[36].best, 6);
});

exercise('lion-poles', async ({ p, go, loc, tap, key, check, touch, pointer, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#go');
  const pos = await at('#act');
  await pointer.down(...pos);
  await p.clock.runFor(790);
  await pointer.up();
  await p.clock.runFor(120);
  assert(await loc('#act2').isEnabled());
  if (touch) await tap('#act2');
  else await key('d');
  await p.clock.runFor(270);
  assert(await loc('#act2').isDisabled());
  await check();
  await tap('#act');
  await p.clock.runFor(930);
  assert.equal(await loc('#tip').innerText(), '漂亮！');
  await p.clock.resume();
});

exercise('mole-shortcut', async ({ p, go, loc, tap, key, check, touch }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#go');
  await tap('#act2');
  await p.clock.runFor(3260);
  assert.equal(await loc('#act2').innerText(), '封洞');
  await check('decision');
  if (touch) await tap('#act2');
  else await key('l');
  await p.clock.runFor(1400);
  assert(await loc('#act').isDisabled());
  assert.match(await loc('#tip').innerText(), /已封/);
  await check();
  await tap('#pause');
  await p.clock.runFor(380);
  await tap('#options button:first-child');
  await p.clock.runFor(6440);
  assert.match(await loc('#stat').innerText(), /2\s*\/\s*4/);
  await p.clock.resume();
});

exercise('comic-ladder', async ({ reload, saved, tap, key, check, touch }) => {
  const data = async () => (await saved('boopland:comic-ladder:1')).extra;
  await tap('#levels');
  await tap('[data-tab="1"]');
  await tap('dialog [data-i="36"]');
  const move = (a) =>
    touch
      ? tap((a === 'fold' ? '#board' : '#actions') + ' [data-a="' + a + '"]')
      : key({ left: '1', right: '4', fold: 's' }[a]);
  await move('left');
  await move('fold');
  await tap('#undo');
  await tap('#redo');
  await reload();
  assert.deepEqual((await data()).moves, ['left', 'fold']);
  await move('left');
  await check();
  for (const a of ['left', 'fold', 'left', 'right', 'right']) await move(a);
  assert.equal((await data()).records[36].best, 8);
});

exercise('puppy-leash', async ({ p, go, loc, tap, check, click, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#go');
  for (const [x, y] of [
    [299, 300],
    [299, 240],
    [230, 73],
  ])
    await click(...(await at('canvas', x, y, 460, 530)));
  await p.clock.runFor(248);
  await check();
  await p.clock.runFor(1620);
  assert.match(await loc('#dots').innerText(), /2\s*\/\s*2/);
  assert(await loc('#options').isVisible());
  await p.clock.resume();
});

exercise('jam-sandwich', async ({ reload, saved, loc, tap, check, drag, at }) => {
  const data = async () => (await saved('boopland:jam-sandwich:1')).extra;
  await tap('#levels');
  await tap('[data-tab="1"]');
  await tap('dialog [data-i="36"]');
  const piece = (n) => '#board [data-stack="' + n + '"]',
    cut = (k) => '#board [data-a="' + k + '"]';
  await tap(piece(0));
  await check();
  await tap(cut('s0_12'));
  await tap('#undo');
  await tap('#redo');
  await reload();
  assert.deepEqual((await data()).moves, ['s0_12']);
  await drag([await at(piece(5)), await at(piece(13))]);
  assert.equal(await loc('#moves').textContent(), '2');
  await tap(piece(13));
  await tap(cut('s13_15'));
  assert.equal((await data()).records[36].best, 3);
});

exercise('key-bazaar', async ({ p, go, loc, tap, key, check, touch, click, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#go');
  const step = async (k) => {
    await key(k);
    await p.clock.runFor(272);
  };
  for (const d of 'rrrruuur') await step(d === 'r' ? 'ArrowRight' : 'ArrowUp');
  assert.match(await loc('#tip').innerText(), /交易/);
  const use = async () => {
    if (touch) await click(...(await at('canvas', 340, 480, 460, 530)));
    else await key('d');
    await p.clock.runFor(254);
  };
  await use();
  assert.match(await loc('#tip').innerText(), /借回/);
  await check();
  await use();
  assert.doesNotMatch(await loc('#tip').innerText(), /借回/);
  await tap('#act2');
  await p.clock.runFor(50);
  assert.match(await loc('#tip').innerText(), /借回/);
  await p.clock.resume();
});

exercise('comet-knot', async ({ p, go, loc, tap, key, check, touch, drag, click, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#go');
  const pointAt = (x, y) => at('canvas', x, y, 460, 530);
  await drag([await pointAt(230, 184), await pointAt(378, 184)]);
  await p.clock.runFor(50);
  await tap('#act');
  await p.clock.runFor(2320);
  await tap('#act');
  await p.clock.runFor(208);
  assert.match(await loc('#tip').innerText(), /24/);
  await check();
  if (touch) await click(...(await pointAt(52, 199)));
  else await key('ArrowRight');
  await p.clock.runFor(1720);
  assert.match(await loc('#dots').innerText(), /1\s*\/\s*1\s*\+\s*★/);
  await p.clock.resume();
});

exercise('melon-foley', async ({ p, reload, saved, loc, tap, key, check, touch, drag, click, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  const data = async () => (await saved('boopland:melon-foley:v1')).pages['0-0'].s.lanes[0];
  const pos = (x, y) => at('#canvas', x, y, 620, 540);
  await click(...(await pos(163, 313)));
  const before = await data();
  assert.equal(before[3], 0);
  if (touch) await drag([await pos(331, 264), await pos(247, 264)]);
  else for (const k of ['ArrowRight', 'ArrowRight', '[', 'ArrowRight', 'ArrowRight', ']']) await key(k);
  const loop = '#extras button:nth-child(2)',
    punch = '#extras button:nth-child(3)';
  assert.equal(await loc(loop).innerText(), '循环');
  await tap(loop);
  await p.clock.runFor(3840);
  assert.equal(await loc('#main').innerText(), '停止');
  await check();
  await tap(loop);
  await tap(punch);
  await p.clock.runFor(1400);
  await click(...(await pos(164, 469)));
  await p.clock.runFor(1650);
  const after = before.slice();
  after[5] = 1;
  assert.deepEqual(await data(), after);
  await tap('#undo');
  assert.deepEqual(await data(), before);
  await tap('#redo');
  await p.clock.resume();
  await reload();
  assert.deepEqual(await data(), after);
});

exercise('hush-bottle', async ({ go, loc, tap, key, check, touch, drag, click, at, wait }) => {
  const sq = (i) => at('canvas', 38 + (i % 7) * 64, 108 + Math.floor(i / 7) * 64, 460, 530);
  await tap('#go');
  await tap('#act');
  if (touch) await drag([await sq(21), await sq(28)]);
  else for (let k of ['ArrowUp', 'ArrowUp', 'ArrowUp', 'd', 'ArrowDown', 'l']) await key(k);
  await wait(140);
  assert.match(await loc('#tip').innerText(), /回响/);
  await check();
  await click(...(await sq(35)));
  await wait(75);
  assert.match(await loc('#stat').innerText(), /1/);
  await click(...(await sq(43)));
  await wait(90);
  assert.match(await loc('#stat').innerText(), /2/);
  await tap('#act2');
  await wait(90);
  assert.match(await loc('#tip').innerText(), /回响/);
});

exercise('whale-sight', async ({ p, reload, saved, loc, tap, key, check, touch, click, at, wait }) => {
  const data = async () => await saved('boopland:whale-sight:v1');
  const cell = async (x, y) => click(...(await at('#canvas', 114 + x * 56, 128 + y * 56, 620, 540)));
  const pin = '#extras button:nth-child(2)';
  await cell(0, -1);
  await cell(1, -1);
  assert(await loc(pin).isEnabled());
  if (touch) await tap(pin);
  else await key('p');
  await cell(1, -1);
  await cell(3, 6);
  await tap(pin);
  await tap('#undo');
  await reload();
  const page = (await data()).pages['0-0'].s;
  assert.deepEqual(page.pins, [{ at: 0, boats: [0, 1] }]);
  assert.deepEqual(page.boats[0], [0, 18]);
  await cell(5, 3);
  await wait(100);
  await check();
  await tap('#main');
  await loc('dialog[open]').waitFor();
  assert.equal((await data()).stars['0-0'], 3);
});

exercise('puff-stitch', async ({ p, reload, saved, loc, tap, key, check, touch, click, at }) => {
  const data = () => saved('boopland:puff-stitch:v1'),
    flow = '#extras button:nth-child(2)';
  await tap('#pick');
  await tap('dialog .grid button:nth-child(2)');
  await click(...(await at('#canvas', 573, 503, 620, 540)));
  if (touch) await tap(flow);
  else await key('f');
  assert.equal(await loc(flow).innerText(), '后腿先');
  await tap('#undo');
  assert.equal(await loc(flow).innerText(), '同步充气');
  await tap('#redo');
  await reload();
  assert.equal((await data()).pages['0-1'].s.flow, 1);
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#main');
  await p.clock.runFor(1190);
  await check();
  await p.clock.runFor(1390);
  await p.clock.resume();
  assert.equal((await data()).stars['0-1'], 3);
});

exercise('pull-the-show', async ({ p, reload, saved, tap, key, check, touch, click, at }) => {
  const data = () => saved('boopland:pull-the-show:v1');
  if (touch) {
    await tap('#extras button:nth-child(2)');
    await click(...(await at('#canvas', 163, 297, 620, 540)));
  } else for (const k of ['m', '1', 'ArrowRight', 'ArrowDown']) await key(k);
  await tap('#undo');
  await tap('#redo');
  await reload();
  const s = (await data()).pages['0-0'].s;
  assert(s.mirror);
  assert.equal(s.rows.flat().filter(Boolean).length, 1);
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#main');
  await p.clock.runFor(2496);
  await check();
  await p.clock.runFor(1300);
  await p.clock.resume();
  assert.equal((await data()).stars['0-0'], 3);
});

exercise('hitch-seed', async ({ p, reload, saved, loc, tap, key, check, touch, click, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  const data = async () => (await saved('boopland:hitch-seed:v1')).pages['0-0'].s;
  const bud = '#extras button:nth-child(4)',
    pointAt = async (x, y) => click(...(await at('#canvas', x, y, 620, 540)));
  assert(await loc(bud).isDisabled());
  const travel = async (x, y, ...traits) => {
    await pointAt(x, y);
    for (let t of traits) await pointAt(110 + t * 200, 475);
    await tap('#main');
    await p.clock.runFor(900);
  };
  await travel(299, 377, 1, 0);
  await travel(533, 363, 1, 0);
  assert.equal((await data()).reserve, 1);
  await p.clock.runFor(40);
  await check();
  if (touch) await tap(bud);
  else await key('b');
  await tap('#undo');
  assert.equal((await data()).inherit, 0);
  await tap('#redo');
  assert.equal((await data()).inherit, 1);
  await travel(540, 203, 2);
  await p.clock.resume();
  await reload();
  const next = await data();
  assert.equal(next.at, 5);
  assert(next.swapped);
  assert(await loc(bud).isDisabled());
});

exercise('office-slacker', async ({ p, loc, tap, key, check, touch, pointer, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#action');
  const hold = async (ms) => {
    if (touch) await pointer.down(...(await at('#action')));
    else await p.keyboard.down('Space');
    await p.clock.runFor(ms);
    if (touch) await pointer.up();
    else await p.keyboard.up('Space');
  };
  await hold(920);
  assert.match(await loc('#beat').innerText(), /^1\/2/);
  if (touch) await tap('#swap-task');
  else await key('e');
  assert.match(await loc('#beat').innerText(), /^0\/1/);
  assert(await loc('#swap-task').isDisabled());
  await hold(3100);
  assert.match(await loc('#beat').innerText(), /^1\/2/);
  await check();
  await hold(810);
  assert.match(await loc('#task-total').innerText(), /2/);
  assert.equal(await loc('#stage').getAttribute('data-phase'), 'approach');
  await p.clock.resume();
});

exercise('cut-the-rope', async ({ p, loc, tap, key, check, touch, click, at, game }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  await tap('#rope-buttons button');
  await p.clock.runFor(340);
  await click(...(await at('#game', 300, 115, 600, 560)));
  await p.clock.runFor(144);
  assert.match(await loc('#hint').innerText(), /补线/);
  await check();
  if (touch) await tap('[data-rope="1"]');
  else await key('x');
  await p.clock.runFor(1400);
  assert.equal(await loc('#result-stars').innerText(), '★★★');
  await p.clock.resume();
});

exercise('tent-camp', async ({ reload, saved, loc, tap, key, check, drag, at }) => {
  const cell = (i) => '#board [data-index="' + i + '"]',
    data = async () => (await saved('boopland-tent-camp-v1')).sessions['camp-01'];
  await tap('#dialog-content .primary');
  await drag([await at(cell(10)), await at(cell(11))]);
  assert.equal((await data()).moves, 1);
  assert.equal((await data()).cells[11], 1);
  assert.equal((await data()).cells[12], 2);
  await reload();
  await check();
  await tap('#undo-button');
  assert((await data()).cells.every((x) => !x));
  await tap(cell(10));
  await key('Shift+ArrowRight');
  assert.equal((await data()).cells[11], 1);
  await tap('#review-button');
  assert(await loc('#film').isVisible());
});

exercise('paper-rounds', async ({ reload, saved, loc, tap, key, check, touch }) => {
  const data = async () => (await saved('boopland-paper-rounds-v1')).current;
  await tap('#begin');
  await tap('#peek');
  const initial = await data();
  assert.equal(await loc('#peek b').innerText(), '对调');
  await check();
  if (touch) await tap('#peek');
  else await key('f');
  const flipped = await data();
  assert.deepEqual(flipped.rounds.slice(0, 2), initial.rounds.slice(0, 2).reverse());
  assert.equal(flipped.event.key, 'flipped');
  assert(await loc('#peek').isDisabled());
  await reload();
  await tap('#begin');
  assert.deepEqual((await data()).flipped, [true, false]);
  await tap(initial.rounds[1] ? '#other' : '#self');
  assert.equal((await data()).event.values.round, initial.rounds[1]);
});

exercise('paper-diorama', async ({ p, reload, loc, tap, check, drag, at, game }) => {
  const scene = () => p.evaluate(() => window.DioramaApp.snapshot());
  const pointAt = async (x, y) =>
    p.evaluate(
      ([x, y]) => {
        const b = document.querySelector('#scene').getBoundingClientRect();
        const [a, c] = DioramaApp.project(x, y);
        return [a + b.x, c + b.y];
      },
      [x, y],
    );
  const build = async (tool, points) => {
    await tap('[data-tool="' + tool + '"]');
    await drag(await Promise.all(points.map((pos) => pointAt(...pos))));
  };
  await build('pond', [
    [6, 11],
    [14, 17],
  ]);
  await build('path', [
    [5, 13],
    [8, 13.2],
    [11, 14],
    [15, 15],
  ]);
  const s = await scene(),
    path = s.objects.at(-1);
  assert.equal(path.variant, 1);
  assert(game('engine').crossings(s, path).length);
  for (let j = 0; j < 2; j++) await tap('#plus');
  await check();
  await tap('#edit');
  const select = loc('#modal select');
  assert.equal(await select.inputValue(), '1');
  await select.selectOption('2');
  await tap('#close');
  await tap('#undo');
  assert.equal((await scene()).objects.at(-1).variant, 1);
  await tap('#redo');
  await reload();
  assert.equal((await scene()).objects.at(-1).variant, 2);
  await tap('#export');
  await loc('img.postcard').evaluate((img) => img.decode());
  assert.equal(await loc('img.postcard').evaluate((img) => img.naturalWidth), 1600);
});

exercise('raindrop-trip', async ({ reload, saved, loc, tap, key, check, touch, drag, at, wait }) => {
  const state = () => saved('boopland:raindrop-trip:1');
  const tilt = async (i) => {
    if (touch)
      await drag([
        await at('#stage canvas'),
        await at('#stage canvas', 0.5 + 0.25 * [0, 1, 0, -1][i], 0.5 + 0.25 * [-1, 0, 1, 0][i]),
      ]);
    else await key('Arrow' + ['Up', 'Right', 'Down', 'Left'][i]);
    await wait(140);
  };
  await tap('#map');
  await tap(loc('.levels button').nth(18));
  for (const i of [2, 0, 1, 3]) await tilt(i);
  assert.equal((await state()).path, 'DURL');
  await check();
  await tap('#prev');
  await reload();
  assert.equal((await state()).path, 'DUR');
  await tap('#actions .main');
  await tilt(3);
  await tilt(2);
  await loc('dialog[open]').waitFor();
  assert.equal((await state()).best[18], 5);
});

exercise('skipping-stones', async ({ saved, loc, check, width, height, pointer, drag, at }) => {
  const { x, y, width: w, height: h } = await loc('#lake').boundingBox(),
    side = w > h * 1.08;
  const s = Math.min((side ? w : h) * 0.38, 235);
  const path = [
    [0, 0],
    [0.22, 0.25],
    [0, 0.5],
    [-0.22, 0.75],
    [0, 1],
  ].map(([cross, dist]) =>
    side
      ? [x + w * 0.2 + s * dist, y + h * 0.48 + s * cross]
      : [x + w * 0.44 + s * cross, y + h * 0.78 - s * dist],
  );
  await drag(path, 20, false);
  assert.match(await loc('#hint').innerText(), /S3/);
  await check();
  await pointer.up(...path.at(-1));
  await loc('#stage[data-phase=done]').waitFor({ timeout: 10500 });
  assert.equal((await saved('boopland:skipping-stones:v1')).badges[0], 2);
});

exercise('cat-portrait', async ({ p, saved, loc, tap, key, check, touch, click, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  const wand = loc('.tools button').first();
  await tap(wand);
  await p.clock.runFor(1070);
  if (touch) await click(...(await at('#frame', 264, 358, 900, 660)));
  else await key('a');
  assert.equal(await loc('.bubble.locked').count(), 1);
  await tap(wand);
  await p.clock.runFor(295);
  assert.equal(await loc('.bubble[data-state=turn]').count(), 1);
  await check();
  await p.clock.runFor(795);
  await tap('#snap');
  await p.clock.resume();
  assert.equal((await saved('boopland:cat-portrait:v1')).best[0], 2);
});

exercise('sofa-cats', async ({ p, reload, saved, loc, check, pointer, drag, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  const state = async () => (await saved('boopland.sofa-cats.v1')).state;
  const pos = (y) => at('#play', 24, y, 400, 515);
  const end = await pos(246);
  await drag([await pos(177), await pos(201), end], 10, false);
  await p.clock.runFor(90);
  assert.match(await loc('#hint').innerText(), /抛得更远/);
  await check();
  await pointer.up(...end);
  assert((await state()).cats.at(-1).vx > 355);
  await p.clock.runFor(3800);
  await p.clock.resume();
  const stable = await state();
  assert.equal(stable.live, 0);
  await reload();
  assert.deepEqual((await state()).cats, stable.cats);
});

exercise('bun-bake', async ({ p, reload, saved, loc, check, pointer, drag, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  const state = async () => (await saved('boopland.bun-bake.v1')).state;
  const where = (x, y) => at('#play', x, y, 400, 530);
  const end = await where(285, 351);
  await drag([await where(115, 181), await where(146, 236), await where(242, 309)], 18, false);
  await p.clock.runFor(120);
  assert.match(await loc('#hint').innerText(), /整盘升温/);
  await check();
  await pointer.move(...end);
  await pointer.up(...end);
  await p.clock.runFor(1300);
  await p.clock.resume();
  const stable = await state();
  assert.equal(stable.turn, 0);
  assert.equal(stable.food.length, 4);
  assert.equal(stable.food[0].h, 0);
  await reload();
  assert.deepEqual((await state()).food, stable.food);
});

exercise('perspective-snap', async ({ p, saved, loc, tap, key, check, touch, drag, click, at }) => {
  const state = () => saved('boopland.perspective-snap.v1');
  await click(...(await at('#stage', 466, 150, 600, 600)));
  assert.equal(await loc('#stage').getAttribute('data-pinned'), 'sun');
  if (touch) await tap('#plus');
  else await key('=');
  await drag([await at('#stage', 410, 260, 600, 600), await at('#stage', 356, 340, 600, 600)]);
  await check();
  await tap('#shoot');
  const snap = await state();
  assert(snap.best[0].stars > 0);
  const error = await p.evaluate((cam) => {
    const E = SnapOptics,
      sun = (c) => E.layout(c).props[0].box,
      a = sun(E.fresh(0)),
      b = sun(cam);
    return Math.hypot(b.x + (b.w * (466 - a.x)) / a.w - 466, b.y + (b.h * (150 - a.y)) / a.h - 150);
  }, snap.best[0].cam);
  assert(error < 1);
  await tap('#closeBtn');
  await key('l');
  assert.equal(await loc('#stage').getAttribute('data-pinned'), '');
});

exercise('goose-rings', async ({ p, loc, key, check, touch, drag, click, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  const pos = (x, y) => at('canvas', x, y, 420, 440);
  await drag([await pos(210, 375), await pos(120, 104)]);
  await p.clock.runFor(130);
  if (touch) await click(...(await pos(375, 288)));
  else await key('ArrowRight');
  await p.clock.runFor(190);
  await check();
  await p.clock.runFor(360);
  await p.clock.resume();
  assert.match(await loc('#hud').innerText(), /◎\s*5.*★\s*2/);
});

exercise('trait-swap', async ({ loc, tap, key, check, touch, click, at }) => {
  await tap('#level');
  await tap(loc('#list button').nth(5));
  const relay = '[data-act=relay]',
    card = async (i) => click(...(await at('canvas', 80 + (i % 2) * 209, 76 + 144 * Math.floor(i / 2), 420, 440)));
  await tap(relay);
  assert.match(await loc('#hud').innerText(), /≤ 8/);
  await card(2);
  await card(3);
  await card(1);
  await check();
  await card(0);
  assert.match(await loc('#notice').innerText(), /接力/);
  assert.match(await loc('#hud').innerText(), /1.*≤ 8/);
  if (touch) await tap('[data-act=undo]');
  else await key('z');
  await tap(relay);
  assert.match(await loc('#hud').innerText(), /0.*≤ 5/);
});

exercise('pearl-bay', async ({ p, loc, check, pointer, at }) => {
  await p.clock.install({ time: new Date(2026, 8, 1, 0, 0, 0) });
  await p.clock.pauseAt(new Date(2026, 8, 1, 0, 0, 2));
  const pos = (x, y) => at('canvas', x, y, 420, 440);
  const a = await pos(300, 290),
    b = await pos(180, 310);
  await pointer.down(...a);
  await p.clock.runFor(840);
  await pointer.move(...b);
  await p.clock.runFor(230);
  const during = await p.evaluate(() => s.active);
  assert(during.x < 282 && during.r > 60 && during.r < 80);
  await check();
  await p.clock.runFor(1100);
  await pointer.up(...b);
  await p.clock.resume();
  const landed = await p.evaluate(() => s.pearls[0]);
  assert(landed.x < 200 && landed.r > 88);
  assert(!landed.aim);
  assert.match(await loc('#hud').innerText(), /×\s*7/);
});

exercise('thread-bloom', async ({ reload, saved, loc, tap, key, check, hand, touch, click, at }) => {
  const state = () => saved('boopland:thread-bloom:v1'),
    knots = [9, 28, 4, 22, 40, 13, 31];
  const pin = async (n) =>
    click(
      ...(await at(
        '#board',
        500 + 412 * Math.sin((n * Math.PI * 2) / 47),
        490 - 412 * Math.cos((n * Math.PI * 2) / 47),
        1000,
        1000,
      )),
    );
  if (touch) await tap('#hand');
  else await key('h');
  for (const n of knots) await pin(n);
  assert.deepEqual((await state()).free.layers[1].knots, knots);
  await check();
  await pin(22);
  assert.deepEqual((await state()).free.layers[1].knots, knots.slice(0, 3));
  await tap('#undo');
  await tap('#hand');
  await tap('#commit');
  await reload();
  assert.deepEqual((await state()).album[0].layers[1].knots, knots);
  await tap('#replay');
  await tap('#play');
  const value = await loc('#seek').inputValue();
  await tap('#next');
  assert.equal(Number(await loc('#seek').inputValue()), Number(value) + 1);
});

exercise('soap-slide', async ({ reload, saved, loc, tap, key, check, touch, drag, at, wait }) => {
  const state = () => saved('boopland:soap-slide:v1');
  await tap('#levels');
  await tap(loc('.leaf button').first());
  await tap('[data-index="72"]');
  const move = async (i) => {
    if (!touch) return key('Arrow' + ['Up', 'Right', 'Down', 'Left'][i]);
    await drag([
      await at('#board'),
      await at('#board', 0.5 + 0.21 * [0, 1, 0, -1][i], 0.5 + 0.21 * [-1, 0, 1, 0][i]),
    ]);
  };
  await move(3);
  await move(2);
  await tap('#undo');
  await reload();
  assert.equal((await state()).traces[72], '3');
  await move(2);
  await tap('#hint');
  await wait(60);
  await check();
  await move(0);
  await move(1);
  assert.equal((await state()).best[72], 4);
});

exercise('water-marbling', async ({ reload, saved, loc, tap, key, check, touch, drag, at, wait }) => {
  if (touch) {
    await tap('#tool1');
    await tap('#tool1');
  } else {
    await key('w');
    await key('w');
  }
  assert.match(await loc('#tool1').innerText(), /逆梳/);
  const img = async () => loc('#water').evaluate((c) => c.toDataURL()),
    before = await img();
  await drag([await at('#water', 0.14, 0.18), await at('#water', 0.52, 0.55), await at('#water', 0.89, 0.75)]);
  await wait(80);
  const after = await img();
  assert(after !== before);
  await check();
  const work = () => saved('boopland.water-marbling.v1');
  assert((await work()).w.acts[0].counter);
  await tap('#undo');
  assert.equal(await img(), before);
  await tap('#redo');
  await reload();
  await wait(90);
  assert.equal((await img()) === after, true);
  await tap('#print');
  await loc('#content img').evaluate((img) => img.decode());
});

exercise('rug-rescue', async ({ reload, saved, loc, check, pointer, drag, at, wait }) => {
  const state = async () => (await saved('boopland:rug-rescue:1')).book[0];
  const pt = (x, y) => at('#board', x + 30, y + 50, 660, 700);
  const sweep = async (count) => {
    const route = [];
    for (let i = 0; i < count; i++)
      for (let j = 0; j < 2; j++) route.push(await pt((i + j) % 2 ? 596 : 4, (600 * (i + 0.5)) / count));
    await drag(route, 10);
    await wait(140);
  };
  await sweep(5);
  assert.equal((await state()).stage, 1);
  const points = await Promise.all(
    Array.from({ length: 17 }, (_, i) =>
      pt(165 + 52 * Math.cos((i * Math.PI) / 8), 288 + 52 * Math.sin((i * Math.PI) / 8)),
    ),
  );
  const end = await pt(373, 288);
  await drag([...points, end], 8, false);
  await wait(80);
  await check();
  await pointer.up(...end);
  const brushed = await state();
  assert(brushed.strokes.at(-1)[3] > 0);
  await reload();
  assert.equal(await loc('#pct').innerText(), brushed.percent + '%');
  await sweep(6);
  assert.equal((await state()).stage, 2);
  await sweep(5);
  assert.equal((await state()).washes, 1);
});

exercise('fossil-find', async ({ reload, saved, loc, tap, key, check, width, touch, drag, click, at, wait }) => {
  const pos = (x, y) => at('#board', x + 320, y + 230, 640, 460);
  await loc('#board').focus();
  for (const [x, y] of [
    [-170, 100],
    [0, -122],
    [171, 100],
  ]) {
    if (touch) await click(...(await pos(x, y)));
    else await key('Enter');
  }
  await wait(70);
  const progress = () =>
    loc('#steps div')
      .nth(1)
      .evaluate((n) => parseFloat(n.lastElementChild.style.width));
  const start = await progress();
  assert(start > 32 && start < 55);
  await check();
  await reload();
  assert.equal(await progress(), start);
  await tap(loc('#tray button').last());
  for (const y of [-74, 42, 90]) {
    if ((await loc('#board').getAttribute('data-stage')) === 'ready') break;
    await drag([await pos(-231, y), await pos(231, y)]);
  }
  assert.equal(await loc('#board').getAttribute('data-stage'), 'ready');
  await click(...(await pos(0, 0)));
  assert.equal(Object.keys(await saved('fossil-find-v1')).length, 1);
});

exercise('cookie-carriers', async ({ reload, saved, loc, tap, key, check, touch, wait }) => {
  const state = () => saved('boopland:cookie-carriers:1');
  await tap('#book');
  await tap(loc('.pager button').first());
  await tap(loc('.levels button').first());
  const move = (i) => (touch ? tap('[data-turn="' + i + '"]') : key('qwop'[i]));
  await move(3);
  assert.equal((await state()).trails[56], '');
  await tap('#hint');
  await wait(100);
  await check();
  await move(0);
  await tap('#undo');
  await move(0);
  await reload();
  assert.equal((await state()).trails[56], '0');
  for (const k of [0, 0, 3, 0]) await move(k);
  assert.equal((await state()).best[56], 5);
});

exercise('flip-room', async ({ reload, saved, loc, tap, key, check, touch, wait }) => {
  const state = () => saved('boopland:flip-room:v1');
  const left = async () => {
    if (touch) await tap('[data-move=L]');
    else await key('ArrowLeft');
    await wait(100);
  };
  await tap('#select');
  await tap(loc('.magnetic button').first());
  await left();
  assert.match(await loc('#message').innerText(), /木柜已固定/);
  await check();
  await left();
  await tap('#revert');
  await wait(80);
  await reload();
  assert.equal((await state()).path, 'L');
  assert.match(await loc('#message').innerText(), /木柜已固定/);
  await left();
  await left();
  assert.equal((await state()).best[20], 3);
});

exercise('gomoku', async ({ loc, tap, key, check, touch, game }) => {
  const cell = (i) => '[data-index="' + i + '"]';
  await tap('#trial');
  assert(await loc('#new-game').isDisabled());
  if (touch) await tap(cell(112));
  else {
    await loc(cell(111)).focus();
    await key('ArrowRight');
    await key('Enter');
  }
  for (const i of [52, 113, 67, 114, 82, 115, 97]) await tap(cell(i));
  assert.equal(await loc('.move-marker:not(:empty)').count(), 8);
  assert.equal(await loc('.move-marker[data-win="1"]').count(), 2);
  assert.equal(await loc('.move-marker[data-win="2"]').count(), 1);
  await check();
  await tap('#undo');
  assert.equal(await loc('.intersection.white').count(), 3);
  await tap('#trial');
  assert.equal(await loc('.intersection.empty').count(), 225);
  await tap('#trial');
  await tap(cell(112));
  await tap(cell(1));
  await tap('#new-game');
  await loc('.intersection.white').first().waitFor();
  assert.equal(await loc(cell(1) + '.empty').count(), 1);
  assert.equal(await loc(cell(112) + '.black').count(), 1);
  await tap('#undo');
  assert.equal(await loc('.intersection.empty').count(), 225);
});

exercise('shadow-theatre', async ({ reload, saved, loc, tap, key, check, width, height, touch, drag, click }) => {
  const state = async () => (await saved('boopland-shadow-theatre-v1')).drafts.p0;
  const pos = async (x, y) => {
    const b = await loc('#screen').boundingBox();
    const k = Math.min(b.width / 500, b.height / 276);
    return [b.x + b.width / 2 + (x - 250) * k, b.y + b.height / 2 + (y - 138) * k];
  };
  const place = async (x, y) => {
    await tap('#place');
    await click(...(await pos(x, y)));
  };
  await place(190, 136);
  await tap(loc('.cast-piece').nth(1));
  await place(190, 136);
  const paired = await state();
  assert.equal(paired.moves, 2);
  assert.deepEqual(paired.frame[0], paired.frame[1]);
  await tap('#pair');
  await check();
  if (touch) await tap('[data-dir=ArrowRight]');
  else {
    await loc('#screen').focus();
    await key('ArrowRight');
  }
  const moved = await state();
  assert(moved.frame[0][0] > paired.frame[0][0]);
  assert.deepEqual(moved.frame[0], moved.frame[1]);
  await tap('#quality-undo');
  await reload();
  assert.deepEqual((await state()).frame, paired.frame);
  await tap('#pair');
  await drag([await pos(190, 136), await pos(320, 155)]);
  assert.deepEqual((await state()).frame, [
    [320, 155, 75, 0, 0],
    [320, 155, 75, 0, 0],
  ]);
  assert(await loc('#success').isVisible());
  await tap('#finish-undo');
  assert.equal((await state()).moves, 2);
});

exercise('paper-reversi', async ({ p, reload, saved, loc, tap, key, check, touch, game }) => {
  const k = 'paper-reversi:v1',
    sq = (i) => '[data-square="' + i + '"]';
  await tap('#few');
  assert.match(await loc('#tip').innerText(), /子少/);
  if (touch) await tap(sq(19));
  else {
    await loc(sq(19)).focus();
    await key('Enter');
  }
  await tap('#undo');
  assert.equal((await saved(k)).lines.few.length, 0);
  const prefix = game('book')
    .lessons[8].line.match(/../g)
    .map(([x, y]) => x.charCodeAt(0) - 65 + (+y - 1) * 8);
  await p.evaluate(
    ([k, line]) => {
      const d = JSON.parse(localStorage.getItem(k));
      d.lines.few = line;
      localStorage.setItem(k, JSON.stringify(d));
    },
    [k, prefix],
  );
  await reload();
  await check();
  await tap('#hint');
  await loc('#play:enabled').waitFor();
  assert.match(await loc('#play').innerText(), /A8/);
  assert.match(await loc('#tip').innerText(), /-16/);
  await tap('#play');
  await loc(sq(46) + '[data-legal=true]').waitFor();
  await tap(sq(46));
  await p.waitForFunction(() => document.getElementById('status').textContent.includes('你赢'));
  assert.equal(await loc('#black-score').innerText(), '24');
  assert.equal(await loc('#white-score').innerText(), '40');
  await tap('#solo');
  assert.equal((await saved(k)).level, 'easy');
  assert.equal((await saved(k)).lines.solo.length, 0);
  await tap('#few');
  assert.match(await loc('#status').innerText(), /你赢/);
});

exercise('peg-solitaire', async ({ reload, saved, loc, tap, key, check, touch, drag, at }) => {
  const cell = (name) => '[data-cell="' + name + '"]',
    pos = (name) => at(cell(name));
  const state = async () => (await saved('boopland-peg-book-v3')).pages.L120;
  await tap('#album');
  await tap('#prev');
  await tap('[data-level="120"]');
  await tap(cell('D4'));
  await tap(cell('B4'));
  assert.match(await loc('#message').innerText(), /不能跳过金豆/);
  assert.equal((await state()).cursor, 0);
  await check();
  if (touch) await tap(cell('D6'));
  else {
    await loc(cell('D4')).focus();
    await key('ArrowDown');
    await key('ArrowDown');
    await key('Enter');
  }
  await drag([await pos('C4'), await pos('C6'), await pos('E6'), await pos('C6')], 30);
  assert.equal((await state()).cursor, 2);
  assert.equal(await loc(cell('C6') + ' use[href="#sunPea"]').count(), 1);
  await tap('#undo');
  await reload();
  assert.equal(await loc(cell('C4') + ' use[href="#sunPea"]').count(), 1);
  await tap('#redo');
  await drag([await pos('C6'), await pos('E6'), await pos('E4')], 30);
  assert.equal((await state()).best.line, 'D4D6C4C6C6E6E6E4');
  assert((await state()).gold);
  await tap('#records');
  await tap('#after');
  await tap('#after');
  assert.equal(await loc('#preview use[href="#sunPea"]').count(), 1);
});
