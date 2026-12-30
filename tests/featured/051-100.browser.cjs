'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { root, launch, output, waitForGame } = require('../gameplay/suite.cjs');

let browser;
before(async () => {
  browser = await launch();
});
after(async () => browser?.close());

function play(slug, scenario, setup) {
  test(slug, async () => {
    // Storage must survive a reload but never leak across pointer types.
    const runs = await Promise.allSettled([false, true].map((touch) => exercise(slug, touch, scenario, setup)));
    const errors = runs.filter((r) => r.status === 'rejected').map((r) => r.reason);
    if (errors.length) throw errors[0];
  });
}
async function exercise(slug, touch, scenario, setup) {
  const url = pathToFileURL(path.join(root, 'games', slug, 'index.html')).href;
  const mode = touch ? 'touch' : 'mouse';
  const page = await browser.newPage({
    locale: 'zh-CN',
    viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 720 },
    hasTouch: touch,
    isMobile: touch,
    deviceScaleFactor: 1,
  });
  page.setDefaultTimeout(7000);
  page.setDefaultNavigationTimeout(30000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.toString()));
  page.on('requestfailed', (r) => {
    if (!r.failure().errorText.includes('ERR_ABORTED')) errors.push(r.url());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const cdp = await page.context().newCDPSession(page);
  const sleep = (ms = 80) => page.waitForTimeout(ms);
  const go = async (extra = '') => {
    await page.goto(url + '?lang=zh-CN' + extra);
    await waitForGame(page);
    await sleep(140);
  };
  const reload = async () => {
    await page.reload();
    await waitForGame(page);
    await sleep(170);
  };
  const P = (sel) => page.locator(sel);
  const hit = async (sel) => {
    const loc = typeof sel === 'string' ? P(sel) : sel;
    return touch ? loc.tap() : loc.click();
  };
  // Accept board units so the same gesture works on scaled SVG and canvas views.
  const pos = async (x, y, sel = 'canvas', w = 480, h = 460) => {
    const svg = await P(sel).evaluate(
      (el, [x, y]) => {
        if (!el.getScreenCTM) return null;
        const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM());
        return [p.x, p.y];
      },
      [x, y],
    );
    if (svg) return svg;
    const b = await P(sel).boundingBox();
    assert(b, sel);
    return [b.x + (b.width * x) / w, b.y + (b.height * y) / h];
  };
  const tap = async (...args) => {
    const p = await pos(...args);
    return touch ? page.touchscreen.tap(...p) : page.mouse.click(...p);
  };
  const drag = async (arr, sel = 'canvas', w = 480, h = 460, stop = 'up', duration = 0) => {
    const send = (type, [x, y]) =>
      cdp.send('Input.dispatchTouchEvent', {
        type: 'touch' + type,
        touchPoints: ['End', 'Cancel'].includes(type) ? [] : [{ x, y }],
      });
    const points = await Promise.all(arr.map((a) => pos(...a, sel, w, h)));
    if (touch) await send('Start', points[0]);
    else {
      await page.mouse.move(...points[0]);
      await page.mouse.down();
    }
    for (const pt of points.slice(1)) {
      if (duration) await sleep(duration / (points.length - 1));
      if (touch) await send('Move', pt);
      else await page.mouse.move(...pt);
    }
    if (touch) await send(stop === 'cancel' ? 'Cancel' : 'End', points.at(-1));
    else {
      if (stop === 'cancel') await page.keyboard.press('Escape');
      await page.mouse.up();
    }
  };
  const shot = async (tag = 'check') => {
    await sleep();
    if (output) await page.screenshot({ path: path.join(output, slug + '-' + mode + '-' + tag + '.png') });
  };
  const storage = () =>
    page.evaluate(() =>
      Object.fromEntries(
        Object.entries(localStorage).filter(([key]) => !/^boopland-(language|feed-recent|play-history)/.test(key)),
      ),
    );
  const save = async (key) => JSON.parse((await storage())[key || 'boopland:' + slug + ':v1'] || 'null');
  try {
    await setup?.({ page });
    await go();
    await scenario({ touch, page, hit, tap, pos, drag, shot, save, storage, reload, P, sleep, cdp });
    for (const [width, height] of touch
      ? [
          [320, 568],
          [568, 320],
          [768, 1024],
        ]
      : [
          [1024, 768],
          [1920, 1080],
        ]) {
      await page.setViewportSize({ width, height });
      await sleep();
      const b = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]);
      assert(b[0] <= width + 1 && b[1] <= height + 1, width + 'x' + height + ' overflow ' + b);
    }
    if (await P('script[data-random-start]').count()) {
      const normal = await storage();
      await go('&random=1');
      await reload();
      assert.deepEqual(await storage(), normal, 'Random game overwrote normal saved state');
      await go();
    }
    assert.deepEqual(errors, []);
  } catch (error) {
    if (output) await shot('fail').catch(() => {});
    console.error(slug, mode, errors);
    throw error;
  } finally {
    await page.context().close();
  }
}

play('sketch-fish', async ({ page, drag, hit, save, shot, reload, sleep, touch }) => {
  const fins = async () => (await save()).draft.S.fins;
  await drag([
    [191, 200],
    [115, 187],
    [100, 239],
    [153, 273],
    [191, 261],
  ]);
  await hit('#extras button:first-child');
  const both = await fins();
  assert.equal(both[0].length, both[1].length);
  await drag([
    [164, 216],
    [130, 216],
    [115, 248],
  ]);
  const wider = await fins();
  assert.deepEqual(wider[1], both[1]);
  assert(wider[0][0][1] > both[0][0][1]);
  assert(Math.min(...wider[0].map((a) => a[0])) < Math.min(...both[0].map((a) => a[0])) - 30);
  await shot();
  await hit('#undo');
  assert.deepEqual(await fins(), both);
  await hit('#redo');
  assert.deepEqual(await fins(), wider);
  await reload();
  assert.deepEqual(await fins(), wider);
  await drag(
    [
      [316, 216],
      [370, 240],
    ],
    'canvas',
    480,
    460,
    'cancel',
  );
  assert.deepEqual(await fins(), wider);
  if (!touch) {
    await page.keyboard.press('4');
    await page.keyboard.down('Space');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.up('Space');
    assert.notDeepEqual((await fins())[1], both[1]);
  }
  await hit('#main');
  await sleep(280);
  await hit('#main');
});

play('gilded-flowers', async ({ page, drag, tap, hit, save, shot, reload, touch }) => {
  const tiles = async () => (await save()).draft.S.tiles;
  const before = await tiles();
  const spin = '#extras button:nth-child(3)';
  await hit(spin);
  await shot();
  await tap(195, 185);
  const after = await tiles(),
    rot = (x) => ((x << 1) & 15) | (x >> 3);
  assert.deepEqual(after, [
    rot(before[3]),
    rot(before[0]),
    before[2],
    rot(before[4]),
    rot(before[1]),
    ...before.slice(5),
  ]);
  await hit('#undo');
  assert.deepEqual(await tiles(), before);
  await hit('#redo');
  assert.deepEqual(await tiles(), after);
  await reload();
  assert.deepEqual(await tiles(), after);
  await hit(spin);
  await drag([
    [285, 275],
    [195, 185],
    [410, 395],
  ]);
  assert.deepEqual(await tiles(), after);
  if (!touch) {
    await page.keyboard.press('Home');
    await page.keyboard.press('Space');
    assert.notDeepEqual(await tiles(), after);
  } else {
    await tap(285, 275);
    assert.notDeepEqual(await tiles(), after);
  }
  await hit('#branch');
  await hit('.grid button:first-child');
  await hit(spin);
  const a = await tiles();
  assert.equal(a.length, 16);
  await tap(308, 298);
  assert.equal((await tiles())[11], rot(a[10]));
});

play('bracket-mouse', async ({ page, hit, save, shot, reload }) => {
  const base = root + '/games/bracket-mouse/';
  const r = require(base + 'game.js'),
    book = require(base + 'levels.js');
  const s = r.start(book[24]),
    path = r.search(s);
  await hit('#levels');
  await hit('.map [data-idx="24"]');
  const key = 'ink:bracket-mouse:1';
  const state = async () => (await save(key)).s;
  const choice = (k) => hit('[data-choice="' + k + '"]');
  async function pair(m) {
    await choice(Math.floor(m / 10));
    await choice(m % 10);
  }
  await pair(path[0]);
  await pair(path[1]);
  await pair(path[2]);
  await shot();
  assert.deepEqual((await state()).a, s.a);
  await choice('trim');
  await pair(path[2]);
  await choice('study');
  await hit('#close');
  await choice('ok');
  await page.waitForFunction(() => document.getElementById('stage').getAttribute('aria-busy') === 'false');
  assert.deepEqual(await state(), r.apply(s, path[0]));
  await reload();
  assert.deepEqual(await state(), r.apply(s, path[0]));
  await hit('#undo');
  assert.deepEqual((await state()).a, s.a);
});

play('quill-fruit', async ({ page, hit, tap, shot, P, touch }) => {
  // Hold the simulation still at each gesture so both inputs land on basket 3.
  await page.clock.install({ time: new Date('2026-12-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-01T00:00:01Z'));
  await tap(1, 1, '#go', 2, 2);
  await page.clock.runFor(6760);
  await tap(230, 149, 'canvas', 460, 530);
  await page.clock.runFor(2090);
  assert(await P('#act2').isEnabled());
  await tap(230, 245, 'canvas', 460, 530);
  await page.clock.runFor(32);
  assert.match(await P('#tip').textContent(), /连卸/);
  await shot('chain');
  if (touch) await tap(313, 293, 'canvas', 460, 530);
  else await page.keyboard.press('ArrowRight');
  await page.clock.runFor(190);
  assert.match(await P('#dots').textContent(), /2 \//);
  await page.clock.resume();
  await hit('#pause');
  await shot();
  assert.equal(await P('#liveScore').innerText(), '得分 236');
  await hit('#options button:first-child');
  assert.equal(await P('#liveScore').innerText(), '得分 236');
});

play('beaver-locks', async ({ drag, hit, shot, reload, P }) => {
  const steps = async () => Number(await P('#moves').textContent());
  const slide = (coords) => drag(coords, '#board', 420, 380);
  await slide([
    [210, 328],
    [180, 180],
    [414, 130],
  ]);
  assert.equal(await steps(), 0);
  await slide([
    [210, 328],
    [160, 233],
    [146, 42],
  ]);
  assert.equal(await steps(), 2);
  assert.equal(await P('[data-key="raft0"]').count(), 0);
  await shot();
  await reload();
  assert.equal(await steps(), 2);
  await hit('#undo');
  assert.equal(await steps(), 1);
  assert.equal(await P('[data-key="raft0"]').count(), 1);
  await hit('#redo');
  assert.equal(await steps(), 2);
  await hit('#board [data-a="d1"]');
  assert.equal(await steps(), 3);
  await P('dialog[open]').waitFor();
});

play('gift-line', async ({ page, hit, save, shot, reload, P }) => {
  const choose = (k) => hit('[data-choice="' + k + '"]');
  await choose(3);
  await choose('rehearse');
  await choose(10);
  await choose(1);
  assert.match(await P('#note').textContent(), /耳形/);
  await shot();
  await choose(11);
  assert.doesNotMatch(await P('#note').textContent(), /耳形/);
  await choose('cancel');
  await choose('rehearse');
  await choose(11);
  await choose(1);
  await choose('ok');
  await page.waitForFunction(() => document.getElementById('stage').getAttribute('aria-busy') === 'false');
  const state = () => save('ink:gift-line:1');
  const { log } = await state();
  assert.equal(log[0], 31);
  await reload();
  assert.deepEqual((await state()).log, log);
  await hit('#undo');
  assert.equal((await state()).log.length, 0);
});

play('plush-infirmary', async ({ drag, tap, hit, save, shot, reload }) => {
  const state = async () => (await save()).draft.S;
  const a = [88, 238],
    b = [392, 238],
    c = [154, 349];
  await tap(...a);
  await tap(...a);
  await tap(...b);
  await hit('#extras button:last-child');
  const original = await state();
  await drag([a, b, c]);
  assert.deepEqual((await state()).fill, [0, 2, 1, 0]);
  await shot();
  await hit('#undo');
  assert.deepEqual(await state(), original);
  await hit('#redo');
  await reload();
  assert.deepEqual((await state()).fill, [0, 2, 1, 0]);
  await drag([b, c, [230, 200]]);
  assert.deepEqual((await state()).fill, [0, 2, 1, 0]);
  await tap(...a);
  assert.deepEqual((await state()).thread, [true, false]);
});

play('summit-chest', async ({ drag, hit, shot, reload, P }) => {
  const move = async () => Number(await P('#moves').textContent());
  const go = async (...ids) =>
    drag(
      ids.map((i) => [72 + 92 * (i % 4), 122 + 92 * Math.floor(i / 4)]),
      '#board',
    );
  await go(8, 4, 0, 4, 8);
  assert.equal(await move(), 0);
  await go(8, 0, 3);
  assert.equal(await move(), 5);
  assert.equal(await P('[data-flip="2"]').getAttribute('data-value'), 'X');
  await shot();
  await reload();
  assert.equal(await move(), 5);
  await hit('#undo');
  assert.equal(await move(), 4);
  await hit('#redo');
  await go(3, 11, 8);
  assert.equal(await move(), 10);
  await P('dialog[open]').waitFor();
});

play('running-goals', async ({ page, cdp, hit, pos, shot, touch }) => {
  await hit('#go');
  const [x, y] = await pos(228, 424, 'canvas', 460, 530);
  const [u, v] = await pos(292, 364, 'canvas', 460, 530);
  const send = (t, p) => cdp.send('Input.dispatchTouchEvent', { type: 'touch' + t, touchPoints: p ? [p] : [] });
  if (touch) {
    await send('Start', { x, y });
    await send('Move', { x: u, y: v });
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(u, v);
  }
  await shot('angle');
  await page.waitForFunction(() => document.querySelector('#tip').textContent.includes('弧线回球'));
  if (touch) await send('End');
  else await page.mouse.up();
  await shot('spin');
  await hit('#pause');
  await hit('#options button:first-child');
});

play('cub-keysmith', async ({ drag, hit, save, shot, reload, P, sleep }) => {
  const key = async () => (await save()).draft.S;
  await drag([
    [120, 247],
    [210, 245],
    [320, 260],
    [398, 270],
  ]);
  const s = await key();
  assert.equal(s.moves, 3);
  assert.deepEqual(s.a, [2, 3, 3, 4]);
  await sleep(525);
  await shot();
  await reload();
  assert.deepEqual(await key(), s);
  await hit('#undo');
  assert.equal((await key()).moves, 0);
  await hit('#redo');
  assert.equal((await key()).moves, 3);
  await hit('#undo');
  await drag([
    [119, 250],
    [210, 250],
  ]);
  assert.equal((await key()).moves, 1);
  await hit('#main');
  await P('dialog[open]').waitFor();
});

play('cookie-path', async ({ page, hit, save, shot, reload, P }) => {
  const key = 'boopland:cookie-path:1';
  await hit('#board [data-a="right"]');
  const data = await save(key);
  await hit('#actions [data-a="reverse"]');
  const p = (i) => hit('[data-stack="' + i + '"]');
  await p(2);
  await shot();
  await page.evaluate(() => BooplandI18n.setLanguage('en', false));
  assert.equal(await P('#packs').textContent(), 'Expert');
  await page.evaluate(() => BooplandI18n.setLanguage('zh-CN', false));
  assert.equal(await P('#packs').textContent(), '进阶');
  await p(1);
  await hit('#undo');
  await hit('#redo');
  await p(0);
  assert.match(await P('#message').textContent(), /过关/);
  assert.deepEqual(await save(key), data);
  await hit('#actions [data-a="reverse"]');
  assert.equal(await P('#moves').textContent(), '1');
  await reload();
  assert.equal(await P('#moves').textContent(), '1');
  await hit('#actions [data-a="lines"]');
  assert.equal(await P('#actions [data-a="reverse"]').count(), 0);
});

play('matchstick-quest', async ({ page, hit, save, shot, reload, P }) => {
  const act = (k) => hit('[data-act="' + k + '"]'),
    choose = (n) => hit('#board [data-pick="' + n + '"]');
  const key = 'boopland:matchstick-quest:1:story144';
  await hit('#levels');
  await act('stage12');
  await hit('#levels');
  await act('make');
  await P('select[data-field="4"]').selectOption('77');
  await act('launch');
  await choose(0);
  await choose(15);
  const before = await save(key);
  await act('drill');
  await choose(1);
  await choose(20);
  await shot();
  assert.equal(await P('#actions [data-act="fight"]').count(), 0);
  assert.deepEqual(await save(key), before);
  await act('undrill');
  await act('fight');
  await page.waitForFunction(
    () => document.querySelector('#undo').disabled === false && document.querySelector('[data-pick="1"]'),
  );
  const saved = await save(key);
  assert.equal(saved.pos, 1);
  await reload();
  assert.equal((await save(key)).pos, 1);
  await hit('#undo');
  assert.equal((await save(key)).pos, 0);
});

play('beetle-rider', async ({ page, drag, tap, hit, shot, P, sleep, touch }) => {
  await hit('#go');
  const focused = async () =>
    page.waitForFunction(() => document.querySelector('#tip').textContent.includes('集火'));
  await drag(
    [
      [317, 220],
      [260, 177],
      [181, 118],
    ],
    'canvas',
    528,
    490,
  );
  await focused();
  await shot();
  await tap(317, 220, 'canvas', 528, 490);
  await sleep();
  assert.doesNotMatch(await P('#tip').textContent(), /集火/);
  if (touch)
    await drag(
      [
        [317, 220],
        [260, 177],
        [181, 118],
      ],
      'canvas',
      528,
      490,
    );
  else await page.keyboard.press('f');
  await focused();
  await hit('#act');
  await page.waitForFunction(() => document.querySelector('#stat').textContent.includes('2 →'));
  await hit('#act2');
  await sleep();
  assert.match(await P('#stat').textContent(), /3 →/);
});

play('borrow-a-hop', async ({ page, tap, hit, shot, reload, P, save, sleep, touch }) => {
  await hit('#pick');
  await hit(P('.grid button').nth(16));
  await sleep();
  const point = (x, y) => tap(x, y, 'canvas', 620, 540);
  await point(110, 60);
  await point(349, 496);
  await sleep();
  assert.match(await P('#tip').textContent(), /接力标记/);
  const q = async () => (touch ? point(306, 303) : page.keyboard.press('q'));
  for (let i = 0; i < 4; i++) await q();
  assert.ok(!(await P('#tip').textContent()).includes('  ↗ '));
  await q();
  await q();
  await q();
  await shot();
  assert.match(await P('#tip').textContent(), /↗ .+$/);
  const state = async () => (await save()).pages['0-16'].s;
  assert.equal((await state()).steps.length, 0);
  await hit('#main');
  await page.waitForFunction(() => JSON.parse(localStorage['boopland:borrow-a-hop:v1']).pages['0-16'].s.p === 1);
  assert.equal((await state()).k, 2);
  await reload();
  assert.equal((await state()).k, 2);
  await hit('#main');
  await P('#dialog').waitFor({ state: 'visible' });
  assert.equal((await state()).end, true);
});

play('sideways-orchard', async ({ drag, hit, shot, reload, P, save, sleep }) => {
  const h = (await P('#board').evaluate((el) => el.viewBox.baseVal.height)) - 370;
  const y1 = 81 + h * 0.13,
    y3 = 275 + h * 0.82;
  const path = [
    [152, 25],
    [152, y1],
    [260, y1],
    [268, y3],
    [223, y3],
  ];
  const progress = async () => (await save('boopland-sideways-orchard-1')).progress['m.0'];
  await drag([...path, [152, 25]], '#board');
  assert.ok(!(await progress()));
  await drag(path, '#board');
  await sleep();
  assert.deepEqual((await progress()).actions, ['a0', 'a2']);
  await shot();
  await hit('#undo');
  await sleep(200);
  assert.equal((await progress()).cursor, 1);
  await reload();
  assert.equal((await progress()).cursor, 1);
  await hit('#redo');
  await drag(
    [
      [94, 25],
      [94, 178 + h * 0.475],
      [50, 178 + h * 0.475],
    ],
    '#board',
  );
  assert.equal((await progress()).cursor, 3);
  await hit('[data-do=go]');
  await P('[data-do=next]').waitFor();
  assert.equal((await progress()).hint, false);
});

play('claw-duel', async ({ hit, shot, reload, P, storage, sleep }) => {
  const original = await storage(),
    press = (a) => hit('[data-do="feint' + a + '"]');
  await hit('[data-a=feint]');
  await press('0');
  await press('Flip');
  await press('Go');
  assert.match(await P('#detail [role=status]').textContent(), /×/);
  await press('Flip');
  await press('Go');
  await press('Next');
  await press('1');
  await press('Flip');
  await press('Go');
  await shot();
  assert.equal((await P('#detail [role=status]').textContent()).split('✓').length, 3);
  await hit('#close');
  assert.deepEqual(await storage(), original);
  await hit('[data-do=a1]');
  await sleep(180);
  await reload();
  assert.ok(await P('[data-do=a1].active').count());
  await hit('#help');
  await press('');
  assert.match(await P('#detail').textContent(), /1 \/ 24/);
});

play('sunshower-loop', async ({ page, drag, hit, shot, reload, P, save, sleep, touch }) => {
  const tool = P('#extras button').nth(3);
  const path = [
    [196, 123],
    [196, 352],
    [424, 352],
    [424, 123],
    [196, 123],
  ];
  await hit(tool);
  await sleep();
  assert.match(await P('#tip').textContent(), /相邻格/);
  const state = async () => (await save()).pages['0-0'].s;
  await drag([...path, ...path.slice(0, -1).reverse()], 'canvas', 620, 540);
  assert.equal((await state()).moves, 0);
  await drag(path, 'canvas', 620, 540);
  await sleep();
  assert.equal((await state()).moves, 1);
  await shot();
  await hit('#undo');
  await sleep();
  assert.equal((await state()).moves, 0);
  if (touch) {
    await hit('#redo');
  } else {
    for (const key of ['4', 'Home', 'Space', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Space'])
      await page.keyboard.press(key);
  }
  await sleep();
  await reload();
  assert.equal((await state()).moves, 1);
  await hit('#main');
  await page.waitForFunction(() => JSON.parse(localStorage['boopland:sunshower-loop:v1']).pages['0-0'].s.closed);
});

play('window-deck', async ({ drag, hit, shot, reload, P, save, sleep }) => {
  const move = async (slot) => {
    const ext = await P('#board').evaluate((el) => el.viewBox.baseVal.height - 370);
    const path = [
      [308, 311 + ext],
      [308, 281 + ext],
      [105 + 105 * slot, 197 + ext * 0.6],
    ];
    await drag(path, '#board');
    await sleep();
  };
  const history = async (key) => (await save('boopland-window-deck-1')).progress['m.' + key];
  await move(2);
  assert.ok(!(await history(0)));
  await move(1);
  assert.deepEqual((await history(0)).actions, ['b1', 'a1']);
  await hit('#undo');
  await sleep();
  await reload();
  assert.equal((await history(0)).cursor, 1);
  await hit('#levels');
  await hit('[data-chapter="1"]');
  await hit('[data-index="15"]');
  await sleep();
  await move(2);
  assert.deepEqual((await history(15)).actions, ['b1', 'r0', 'a2']);
  await shot();
});

play('fox-alibi', async ({ page, hit, shot, reload, P, storage }) => {
  const pick = async (k) => {
    await hit('[data-choice="' + k + '"]');
    await page.waitForFunction(() => document.querySelector('#stage').getAttribute('aria-busy') === 'false');
  };
  const orig = await storage();
  await pick(50);
  assert.match(await P('#stage').textContent(), /●3 ○11/);
  await pick(50);
  assert.doesNotMatch(await P('#stage').textContent(), /●3 ○11/);
  await pick(55);
  await pick(57);
  await shot();
  assert.deepEqual(await storage(), orig);
  await pick(0);
  assert.match(await P('#note').textContent(), /旗子/);
  await reload();
  assert.match(await P('#counter').textContent(), /2\/5/);
  await pick(55);
  await pick(57);
  for (const a of [0, 1, 0, 0]) await pick(a);
  assert.match(await P('#stage').textContent(), /⚑ 2/);
  await pick(3);
  assert.match(await P('#stage').textContent(), /⚑ 1/);
  for (const a of [2, 5, 6, 7]) await pick(a);
  assert.match(await P('#note').textContent(), /过关/);
});

play('gear-bid', async ({ page, hit, shot, reload, P, storage, sleep }) => {
  const pick = async (k) => {
    await hit('[data-choice="' + k + '"]');
    await sleep();
  };
  await pick('p2');
  await pick('q1');
  assert.ok(await P('[data-choice=returnBid]').count());
  assert.ok(!(await P('[data-choice=ok]').count()));
  await pick('returnBid');
  await hit('#levels');
  await hit('[data-idx="3"]');
  await sleep();
  const orig = await storage();
  await pick('p2');
  await pick('q1');
  await pick('p3');
  await shot();
  assert.match(await P('#note').textContent(), /试算/);
  assert.match(await P('#stage').textContent(), /买下/);
  await pick('returnBid');
  assert.deepEqual(await storage(), orig);
  await pick('ok');
  await page.waitForFunction(() => document.querySelector('#stage').getAttribute('aria-busy') === 'false');
  assert.match(await P('#counter').textContent(), /2\/2/);
  await reload();
  assert.match(await P('#counter').textContent(), /2\/2/);
});

play('pocket-vault', async ({ hit, shot, reload, P, storage, sleep }) => {
  const press = async (a) => {
    await hit('[data-do="' + a + '"]');
    await sleep(60);
  };
  const pick = async (a) => {
    await hit('[data-a="' + a + '"]');
    await sleep(a[0] === 'm' ? 380 : 60);
  };
  const orig = await storage();
  await press('route');
  assert(await P('[data-do="eraseRoute"]').isDisabled());
  await pick('p13');
  await press('eraseRoute');
  assert(await P('[data-do="eraseRoute"]').isDisabled());
  assert.deepEqual(await storage(), orig);
  for (const i of [13, 9, 13, 9, 10, 6, 2]) await pick('p' + i);
  await shot();
  assert.ok(await P('[data-return-path]').count());
  await press('route');
  assert.deepEqual(await storage(), orig);
  await pick('a10');
  await pick('a10');
  await press('toggle');
  for (const i of [13, 9, 5, 1, 2]) await pick('m' + i);
  for (let i = 0; i < 5; i++) {
    await press('follow');
    await sleep(380);
  }
  assert.ok(await P('[data-do=next]').count());
  await reload();
  assert.ok(await P('[data-do=next]').count());
});

play('layer-spells', async ({ page, hit, shot, reload, P, storage }) => {
  const pick = async (k) => {
    await hit(P('[data-choice="' + k + '"]').first());
    await page.waitForFunction(() => document.querySelector('#stage').getAttribute('aria-busy') === 'false');
  };
  const orig = await storage();
  await pick(1);
  await pick('split');
  await pick('line1');
  await shot();
  assert.deepEqual(await storage(), orig);
  await pick('ok');
  assert.match(await P('#counter').textContent(), /1\/3/);
  await reload();
  assert.match(await P('#counter').textContent(), /1\/3/);
  await pick(0);
  assert.match(await P('#note').textContent(), /全排/);
  await pick('ok');
  assert.match(await P('#note').textContent(), /过关/);
});

play('seven-eight', async ({ page, hit, shot, reload, P, storage, sleep, touch }) => {
  const press = (a) => hit('[data-do="jam' + a + '"]'),
    original = await storage();
  await press('');
  await press('1');
  assert.ok(await P('[data-do=jam1]').isDisabled());
  await press('Undo');
  const line = [0, 2, 0, 1, 0, 2, 0, 0, 2, 0, 0, 1, 2, 0, 0, 1, 0, 0, 2, 2, 0];
  for (const [j, k] of line.entries()) {
    if (touch) await press(k);
    else await page.keyboard.press(String(k + 1));
    if (j === 9) await shot();
  }
  assert.match(await P('#detail [role=status]').textContent(), /过关/);
  await hit('#close');
  assert.deepEqual(await storage(), original);
  await hit('[data-a=a2]');
  await sleep();
  const picked = await storage();
  await reload();
  assert.deepEqual(await storage(), picked);
});

play('recoil-jar', async ({ page, hit, shot, reload, P, sleep, touch, tap, drag }) => {
  await hit('#go');
  const poke = (x, y) => tap(x, y, 'canvas', 460, 530);
  await poke(116, 409);
  await poke(52, 308);
  await sleep();
  await drag(
    [
      [174, 502],
      [174, 452],
    ],
    'canvas',
    460,
    530,
  );
  await sleep();
  assert.ok(await P('#act2').isEnabled());
  await poke(116, 409);
  if (touch) await poke(174, 502);
  else await page.keyboard.press('1');
  await sleep(45);
  assert.ok(await P('#act2').isDisabled());
  assert.match(await P('#tip').textContent(), /蓝格/);
  await hit('#act');
  await shot();
  await page.waitForFunction(() => !document.querySelector('#shade').hidden);
  assert.match(await P('#caption').textContent(), /过关/);
  await reload();
  assert.ok(await P('#go').isVisible());
});

play('sandglass-mouse', async ({ page, hit, shot, reload, P, sleep, drag }) => {
  await hit('#go');
  await page.waitForFunction(() => document.querySelector('#tip').textContent.includes('脚下'));
  await drag(
    [
      [230, 481],
      [266, 481],
      [306, 451],
    ],
    'canvas',
    460,
    530,
  );
  await sleep();
  assert.match(await P('#tip').textContent(), /砂已抛出/);
  await shot();
  await hit('#act');
  await sleep(480);
  await hit('#act2');
  await sleep();
  assert.match(await P('#dots').textContent(), /0/);
  await reload();
  await hit('#go');
  await page.waitForFunction(() => document.querySelector('#tip').textContent.includes('脚下'));
  await page.keyboard.press('a');
  await sleep();
  assert.match(await P('#tip').textContent(), /砂已抛出/);
});

play('fruit-banquet', async ({ page, hit, shot, reload, P, storage, sleep, drag }) => {
  const pick = async (k) => {
    await hit(P('[data-choice="' + k + '"]').first());
    await page.waitForFunction(() => document.querySelector('#stage').getAttribute('aria-busy') === 'false');
  };
  for (let y of [147, 225, 303]) {
    await drag(
      [
        [44, y],
        [140, y],
        [316, y],
        [356, y],
      ],
      '#stage svg',
    );
    await sleep(180);
  }
  const before = await storage();
  await pick('cycle');
  await pick(0);
  await pick(6);
  assert.ok(await P('[data-choice=commitCycle]').isDisabled());
  await pick(12);
  await shot();
  const label = async () => P('[data-choice="0"]').textContent();
  assert.match(await label(), /B/);
  await pick('flip');
  assert.match(await label(), /C/);
  assert.deepEqual(await storage(), before);
  await pick('commitCycle');
  await reload();
  assert.match(await label(), /C/);
  await hit('#undo');
  await sleep();
  assert.match(await label(), /A/);
  await hit('#redo');
  await sleep();
  assert.match(await label(), /C/);
});

play('twin-stamps', async ({ hit, shot, reload, P, storage, sleep }) => {
  const act = async (a) => {
    await hit('[data-do="' + a + '"]');
    await sleep();
  };
  const pick = async (a) => {
    await hit('[data-a="' + a + '"]');
    await sleep();
  };
  await act('s0');
  const before = await storage();
  await act('tracePins');
  await pick('w15');
  await pick('w1');
  assert.match(await P('#message').textContent(), /× 0/);
  await pick('w0');
  assert.match(await P('#message').textContent(), /× 1/);
  await shot();
  await act('clearPins');
  assert.equal(await P('[data-do="clearPins"]').count(), 0);
  assert(await P('[data-a="w0"]').isVisible());
  assert.deepEqual(await storage(), before);
  await reload();
  assert.ok(await P('[data-a=m1]').count());
  assert.ok(!(await P('[data-a=m9]').count()));
  await pick('q0');
  await pick('w0');
  await pick('w1');
  await act('tracePins');
  await pick('m1');
  await sleep(680);
  assert.ok(await P('[data-do=next]').count());
});

play('curling-cues', async ({ page, hit, shot, reload, P, storage, sleep, touch, tap }) => {
  const pt = (x, y) => tap(x, y, 'canvas', 460, 530),
    wait = () => sleep(90);
  await hit('#quest');
  await hit(P('.levelGrid button').first());
  await hit('#pair');
  await wait();
  await pt(230, 265);
  await wait();
  assert.match(await P('#tip').textContent(), /右弧/);
  if (touch) await pt(230, 475);
  else await page.keyboard.press('d');
  await shot();
  await hit('#act');
  await wait();
  const log = async () => JSON.parse((await storage())['curling-cues.match-v1']).log;
  assert.equal((await log())[0][3], 1);
  await reload();
  await hit('#quest');
  await hit('#resumeMatch');
  await wait();
  assert.match(await P('#dots').textContent(), /蓝/);
  await pt(238, 245);
  await pt(230, 55);
  await pt(230, 55);
  await hit('#act');
  await wait();
  assert.equal((await log())[1][3], -1);
  for (const [x, y] of [
    [177, 238],
    [252, 245],
    [218, 278],
    [271, 289],
  ]) {
    await pt(x, y);
    await wait();
    await hit('#act');
    await wait();
  }
  await hit('#act');
  await wait();
  assert.match(await P('#tip').textContent(), /交给/);
  await hit('#act');
  await wait();
  await hit('#act');
  await page.waitForFunction(() => document.querySelector('#act2').textContent.includes('再看一次'), null, {
    timeout: 10000,
  });
  await shot('review');
});

play(
  'little-kun',
  async ({ hit, shot, page, save, reload, P }) => {
    await hit('#start');
    await page.evaluate(() => {
      const g = window.kun;
      g.fish = [];
      g.populate = () => {};
      g.rareTime = 100;
    });
    await hit('#ability');
    await hit('#ability');
    const state = await page.evaluate(() => {
      const g = window.kun;
      if (!g.eddy) return [g.dash, g.cooldown, g.energy];
      const { x, y } = g.eddy;
      g.fish.push({ ...g.spawn(), x, y: y + 110, radius: 10, speed: 0 });
      return [g.dash, g.cooldown, g.energy, g.eddy.life];
    });
    assert.equal(state[0], 0);
    assert(state[1] > 0 && state[2] < 100 && state[3] > 0, JSON.stringify(state));
    await shot();
    await page.waitForFunction(() => kun.eaten === 1);
    await hit('#pause');
    assert.equal(await P('#score').textContent(), '20');
    assert.equal((await save('boopland-little-kun-v1')).best, 20);
    await reload();
    assert.equal(await P('#best').textContent(), '20');
    await hit('#start');
    await page.keyboard.press('Space');
    await page.keyboard.press('Space');
    assert(await page.evaluate(() => kun.eddy?.life > 0));
  },
  ({ page }) =>
    page.addInitScript(() =>
      Object.defineProperty(window, 'LittleKun', {
        configurable: true,
        set(K) {
          Object.defineProperty(window, 'LittleKun', {
            configurable: true,
            value: class extends K {
              constructor(...a) {
                super(...a);
                window.kun = this;
              }
            },
          });
        },
      }),
    ),
);

play(
  'desk-drift',
  async ({ hit, shot, page, reload, touch, P, cdp }) => {
    await hit('#go');
    assert.match(await P('[data-control=drift]').innerText(), touch ? /↑\s*刹车/ : /↓\s*刹车/);
    const b = await P('[data-control=drift]').boundingBox(),
      x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    const send = (t, x, y) =>
      cdp.send('Input.dispatchTouchEvent', {
        type: 'touch' + t,
        touchPoints: t === 'Cancel' ? [] : [{ x, y }],
      });
    if (touch) await send('Start', x, y);
    else {
      await page.mouse.move(x, y);
      await page.mouse.down();
    }
    const move = (a, b) => (touch ? send('Move', x + a, y + b) : page.mouse.move(x + a, y + b));
    await move(-30, -40);
    await page.waitForFunction(() => window.run?.brake > 0.4 && run.brake < 0.6 && run.car.steer < -0.12);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('刹车'));
    await move(30, -78);
    await page.waitForFunction(() => run.brake === 1 && run.car.steer > 0.19);
    await shot();
    assert.match(await P('#status').textContent(), /刹车 100%/);
    if (touch) await send('Cancel');
    else await page.mouse.up();
    await page.waitForFunction(() => run.brake === 0);
    await page.keyboard.down('ArrowDown');
    await page.waitForFunction(() => run.brake === 1);
    await hit('#pause');
    await page.keyboard.up('ArrowDown');
    await hit('#primary');
    await page.waitForFunction(() => run.brake === 0);
    await hit('#restart');
    assert.equal(await page.evaluate(() => run.brake), 0);
    await reload();
  },
  ({ page }) =>
    page.addInitScript(() =>
      Object.defineProperty(window, 'DeskDrift', {
        configurable: true,
        set(E) {
          const f = E.makeRun;
          E.makeRun = (...a) => (window.run = f(...a));
          Object.defineProperty(window, 'DeskDrift', { value: E });
        },
      }),
    ),
);

play('clockwork-town', async ({ hit, shot, reload, P, storage, save, page, touch }) => {
  const k = 'boopland-clockwork-town-repairs-v1-pressure-v1';
  const old = await storage();
  async function open() {
    await hit('#repairs');
    await hit('#water-clock');
    await hit('[data-repair-action=pressure]');
    assert.equal(await P('#repairs-dialog').getAttribute('data-view'), 'pressure');
  }
  await open();
  if (touch) {
    await page.setViewportSize({ width: 568, height: 320 });
    const panel = await P('#repairs-dialog .repair-content').boundingBox();
    for (const selector of ['.repair-tabs', '.water-weights', '.repair-transfers', '.repair-actions']) {
      const box = await P(selector).boundingBox();
      assert(box.y >= panel.y - 1 && box.y + box.height <= panel.y + panel.height + 1, selector);
    }
  }
  const label = () => P('[data-valve="3"]').textContent();
  assert.equal(await label(), 'D → A');
  await hit('[data-weight="0"]');
  await hit('[data-weight="3"]');
  assert.equal(await label(), 'A → D');
  await hit('[data-valve="3"]');
  await shot();
  assert.deepEqual((await save(k)).drafts[0], [[0, 3], 3]);
  await hit('[data-repair-action=undo]');
  assert.deepEqual((await save(k)).drafts[0], [[0, 3]]);
  await reload();
  await open();
  assert.equal(await label(), 'A → D');
  await hit('[data-valve="3"]');
  await hit('[data-weight="3"]');
  await hit('[data-weight="0"]');
  assert.match(await P('.balance-readout').textContent(), /✓/);
  assert(await P('[data-weight="3"]').isDisabled());
  await hit('[data-scale="1"]');
  await hit('[data-repair-action=hint]');
  assert.match(await P('.repair-feedback').textContent(), /[ABCD]/);
  await hit('[data-weight="1"]');
  await hit('[data-weight="2"]');
  assert.equal((await save(k)).drafts[1].length, 1);
  await hit('[data-repair-action=retry]');
  assert.deepEqual((await save(k)).drafts[1], []);
  assert.deepEqual((await save(k)).drafts[0], [[0, 3], 3, [0, 3]]);
  const next = await storage();
  delete next[k];
  assert.deepEqual(next, old);
});

play('maxtd', async ({ hit, shot, page, sleep, drag, tap, reload, save }) => {
  const k = 'boopland-maxtd-battle-v1',
    get = () => save(k);
  const line = (x = 3.5, y = 6.5, stop = 'up') =>
    drag(
      [
        [5.5, 5.5],
        [4.5, 6.5],
        [x, y],
      ],
      '#battlefield',
      20,
      13,
      stop,
    );
  await line(11.5);
  assert.equal((await get()).battle.buildings[0].focus, undefined);
  await line(3.5, 6.5, 'cancel');
  assert.equal((await get()).battle.buildings[0].focus, undefined);
  await line();
  assert.deepEqual((await get()).battle.buildings[0].focus, { x: 3, y: 6 });
  await shot();
  await hit('#note-undo');
  assert.equal((await get()).battle.buildings[0].focus, undefined);
  await line();
  const old = await get();
  const { Game } = require(root + '/games/maxtd/engine.js');
  const game = Game.restore(old.battle);
  game.startWave();
  for (const x of [3, 7])
    Object.assign(game.spawn(game.queue.shift()), { x: x + 0.5, y: 6.5, toX: x, toY: 6, speed: 0 });
  game.buildings[0].cooldown = 0;
  game.buildings[1].cooldown = 2;
  await page.evaluate(
    ([k, s]) => localStorage.setItem(k, JSON.stringify(s)),
    [k, { ...old, battle: game.save() }],
  );
  await reload();
  await hit('#wave-btn');
  await sleep(115);
  await hit('#wave-btn');
  const result = await get();
  assert(result.battle.enemies[0].hp < 42);
  assert.equal(result.battle.enemies[1].hp, 42);
  assert.deepEqual(result.battle.buildings[0].focus, { x: 3, y: 6 });
  await line();
  assert.equal((await get()).battle.buildings[0].focus, undefined);
  await tap(5.5, 5.5, '#battlefield', 20, 13);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('f');
  assert.deepEqual((await get()).battle.buildings[0].focus, { x: 3, y: 6 });
});

play('one-cast', async ({ hit, shot, page, sleep, reload, touch, P, save, cdp }) => {
  await hit('#action');
  const b = await P('#action').boundingBox(),
    x = b.x + b.width / 2,
    y = b.y + b.height / 2;
  const send = (t, x, y) =>
    cdp.send('Input.dispatchTouchEvent', { type: 'touch' + t, touchPoints: t === 'End' ? [] : [{ x, y }] });
  if (touch) await send('Start', x, y);
  else {
    await page.mouse.move(x, y);
    await page.mouse.down();
  }
  const move = (dx) => (touch ? send('Move', x + dx, y) : page.mouse.move(x + dx, y));
  await move(55);
  await page.waitForFunction(() => parseFloat(needle.style.left) - parseFloat(unbent.style.left) > 10);
  await shot();
  await move(-51);
  await page.waitForFunction(() => parseFloat(needle.style.left) - parseFloat(unbent.style.left) < -7);
  if (touch) await send('End');
  else await page.mouse.up();
  await page.waitForFunction(() => unbent.hidden);
  await P('#action').focus();
  await page.keyboard.down('Space');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => parseFloat(needle.style.left) - parseFloat(unbent.style.left) > 6);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('Space');
  for (let i = 0; i < 20; i++) {
    if (await page.evaluate(() => document.body.dataset.phase !== 'fight')) break;
    const hold = await P('#line').evaluate((e) => +e.getAttribute('aria-valuenow') < 50);
    if (hold) await page.keyboard.down('Space');
    else await page.keyboard.up('Space');
    await sleep(135);
  }
  await page.keyboard.up('Space');
  assert.equal(await P('#caught').textContent(), '1');
  await reload();
  assert.equal((await save('boopland-one-cast-v1')).fish.minnow.count, 1);
});

play('gold-miner', async ({ hit, shot, page, reload, touch, P, save }) => {
  const k = 'boopland-gold-miner-journal-1';
  const get = () => save(k);
  const click = async (sel) => {
    const b = await P(sel).boundingBox();
    const p = [b.x + b.width / 2, b.y + b.height / 2];
    return touch ? page.touchscreen.tap(...p) : page.mouse.click(...p);
  };
  await page.clock.install({ time: new Date('2026-11-01T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-11-01T12:00:02Z'));
  await click('#primary');
  await page.clock.runFor(656);
  await click('#fire');
  assert.equal(await P('#fire-text').textContent(), '越过一块');
  await click('#fire');
  await page.clock.runFor(510);
  await shot();
  await click('#pause');
  const midway = await get();
  const s = midway.route.shots[0];
  assert.equal(s.skipped, 3);
  await page.clock.resume();
  await reload();
  await hit('#primary');
  if (await P('#primary').isVisible()) await hit('#primary');
  await page.waitForFunction(() => document.querySelector('#score').textContent === '600');
  const out = await get();
  assert.equal(out.album.diamond, 1);
  assert(!out.album.large);
  assert.equal(out.route.shots[0].boost, 0);
  await hit('#pause');
});

play('pencil-nonogram', async ({ hit, shot, reload, P, save }) => {
  const k = 'boopland-pencil-nonogram-v1',
    read = async () => (await save(k)).pages['little-cat'];
  await hit('#col-clue-1');
  const rows = P('#samples button');
  await hit(rows.nth(0));
  assert.equal(await P('#samples .impossible').count(), 2);
  assert.match(await P('#conclusion').textContent(), /3, 4/);
  assert(!(await P('#apply').isVisible()));
  await shot('conflict');
  assert((await read()).board.every((v) => !v));
  await hit(rows.nth(2));
  assert(await P('#apply').isVisible());
  await shot();
  await hit('#apply');
  const written = await read();
  assert.deepEqual(
    written.board.filter((v, i) => i % 5 === 1),
    [-1, 1, 1, -1, 1],
  );
  assert.equal(written.hints, 0);
  await hit('#undo');
  assert((await read()).board.every((v) => !v));
  await hit('#redo');
  await reload();
  assert.deepEqual((await read()).board, written.board);
  await hit('#hint');
  assert.equal(await P('#apply').textContent(), '落这一笔');
  await hit('#apply');
  assert.equal((await read()).hints, 1);
});

play(
  'tangram-landscapes',
  async ({ hit, tap, pos, shot, page, sleep, reload, touch, P, save, cdp }) => {
    const k = 'tangram-landscapes:studio-v2',
      read = async () => (await save(k)).drafts.free;
    const G = require(root + '/games/tangram-landscapes/geometry.js');
    const press = async (x, y) =>
      touch
        ? cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
        : (await page.mouse.move(x, y), await page.mouse.down());
    const end = async () =>
      touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : page.mouse.up();
    const move = async (x, y) =>
      touch
        ? cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
        : page.mouse.move(x, y);
    const before = await read();
    assert.equal(G.assembly(before, 3).length, 3);
    await press(...(await pos(2.5, 2.5, '#target')));
    await sleep(540);
    assert.match(await P('#status').textContent(), /联动 3/);
    await move(...(await pos(3.5, 3.5, '#target')));
    await sleep(50);
    await end();
    await shot();
    const shifted = await read();
    assert.equal(G.assembly(shifted, 3).length, 3);
    assert(Math.abs(shifted[3].x - 3.5) < 0.05);
    assert(Math.abs(shifted[6].x - 14 / 3) < 0.05);
    await hit('#right');
    const spun = await read();
    assert.equal(spun[3].turn, 1);
    assert.equal(spun[6].turn, 5);
    await hit('#quality-undo');
    assert.deepEqual(await read(), shifted);
    await reload();
    assert.deepEqual(await read(), shifted);
    await tap(3.5, 3.5, '#target');
    await page.keyboard.press('g');
    await page.keyboard.press('q');
    assert.equal((await read())[6].turn, 3);
    await tap(3.5, 3.5, '#target');
    await hit('#right');
    assert.equal((await read())[6].turn, 3);
  },
  ({ page }) =>
    page.addInitScript(() => {
      const k = 'tangram-landscapes:studio-v2';
      if (localStorage.getItem(k)) return;
      const pieces = [4, 4, 0, 0, 0, 0, 4].map((turn, id) => ({
        id,
        turn,
        x: 0,
        y: 0,
        flip: false,
        space: 'home',
      }));
      [
        [3, 2.5, 2.5],
        [5, 10 / 3, 7 / 3],
        [6, 11 / 3, 8 / 3],
      ].forEach(([id, x, y]) => Object.assign(pieces[id], { x, y, space: 'target' }));
      localStorage.setItem(k, JSON.stringify({ mode: 'free', current: 0, drafts: { free: pieces } }));
    }),
);

play('color-code', async ({ hit, shot, reload, P, save }) => {
  const k = 'boopland:color-code:1',
    read = async () => (await save(k)).games.f41;
  for (let i = 0; i < 4; i++) await hit('[data-d="1"]');
  await hit('#notes');
  await hit('#compare-probes');
  const a = await P('.risk').first().textContent();
  assert.equal(await P('.risk').last().textContent(), a);
  await hit(P('.alternate button').nth(2));
  assert.notEqual(await P('.risk').last().textContent(), a);
  assert.deepEqual(
    await P('.branches tr').evaluateAll((rs) =>
      [1, 2].map((i) => rs.slice(1).reduce((s, r) => s + (+r.cells[i].textContent || 0), 0)),
    ),
    [1296, 1296],
  );
  await shot();
  await hit('#content button.primary');
  assert.equal((await read()).draft, '1121');
  assert.equal((await read()).guesses.length, 0);
  await hit('#undo');
  assert.equal((await read()).draft, '1111');
  await hit('#submit');
  await reload();
  const r = await read();
  assert.equal(r.guesses[0], '1111');
  if (r.answer === '1111') return;
  for (let i = 0; i < 4; i++) await hit('[data-d="2"]');
  await hit('#notes');
  await hit('#compare-probes');
  const n = await P('.branches tr').evaluateAll((rs) =>
    rs.slice(1).reduce((s, r) => s + (+r.cells[1].textContent || 0), 0),
  );
  assert(n < 1296 && n > 1);
});

play('memory-album', async ({ hit, shot, reload, P, save }) => {
  const k = 'boopland-memory-album-v2',
    read = async () => save(k + '-weave'),
    orig = await save(k);
  const E = require(root + '/games/memory-album/engine.js');
  async function open() {
    await hit('#journey');
    await hit('#weave-start');
  }
  const pick = (i) => hit('[data-photo="' + i + '"]');
  await open();
  await pick(0);
  const seed = (await read()).key;
  const s = E.weave(seed);
  for (const id of Array.from(new Set(s.deck)).slice(1, 4)) await pick(s.deck.indexOf(id));
  const before = await read();
  assert.equal(await P('#footer .primary').count(), 2);
  await shot('rotate');
  await hit(P('#footer .primary').last());
  assert.deepEqual((await read()).log, [...before.log, -2]);
  await reload();
  await open();
  for (let i = 0; i < 3; i++) {
    const { deck } = E.weave(seed, (await read()).log);
    const [a, b] = Array.from(new Set(deck.filter(Boolean)));
    for (const j of [deck.indexOf(a), deck.indexOf(b), deck.lastIndexOf(a), deck.lastIndexOf(b)]) await pick(j);
    assert.equal(await P('#footer .primary').count(), 1);
    if (!i) await shot();
    await hit('#footer .primary');
  }
  assert.equal(E.weave(seed, (await read()).log).left, 0);
  assert.deepEqual(await save(k), orig);
  await hit('#close');
});

play('pencil-fences', async ({ page, drag, tap, hit, shot, reload, P, save, touch, sleep }) => {
  const state = async () => (await save('boopland:pencil-fences:v2')).fields[0];
  const box = async () =>
    drag(
      [
        [38, 38],
        [114, 38],
        [114, 114],
        [38, 114],
      ],
      '#board',
    );
  await hit('[data-tool="3"]');
  await box();
  await sleep();
  const a = await state();
  assert.equal(a.marks.split('1').length - 1, 8);
  assert.equal(a.aids, 0);
  assert.equal(a.undo.length, 1);
  await hit('#undo');
  assert(!+(await state()).marks);
  await hit('#redo');
  assert.equal((await state()).marks, a.marks);
  await hit('#trial');
  await tap(38, 38, '#board');
  assert.notEqual((await state()).marks, a.marks);
  await shot();
  await reload();
  assert((await state()).trial);
  await hit('#cancel');
  assert.equal((await state()).marks, a.marks);
  await hit('#undo');
  await hit('[data-tool="2"]');
  await tap(38, 0, '#board');
  const b = await state();
  assert.equal(b.marks[0], '2');
  await hit('[data-tool="3"]');
  await box();
  assert.equal((await state()).marks, b.marks);
  assert((await P('#status-text').textContent()).includes('叉'));
  await drag(
    [
      [38, 190],
      [114, 190],
      [190, 190],
    ],
    '#board',
    1,
    1,
    'cancel',
  );
  assert.equal((await state()).marks, b.marks);
  if (!touch) {
    await P('[data-edge="0"]').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    assert.equal((await state()).marks.slice(0, 2), '21');
  }
  await hit('#pause');
});

play(
  'slalom-sketch',
  async ({ page, hit, drag, P, save, reload, shot, touch }) => {
    const advance = (ms) => page.evaluate((ms) => window.advance(ms), ms);
    const read = () =>
      page.evaluate(() => {
        const s = window.current;
        return [s.y, s.angle, s.lift, s.brake, s.clear.size, s.hit.size];
      });
    await hit('#go');
    await advance(20);
    if (touch)
      await drag(
        [
          [250, 300],
          [250, 228],
          [250, 135],
        ],
        '#scene',
        480,
        460,
      );
    else await hit('#jump');
    await advance(320);
    assert((await read())[2] > 0.9);
    assert(await P('#jump').isDisabled());
    await page.keyboard.down('ArrowDown');
    await page.keyboard.down('ArrowLeft');
    await advance(50);
    assert.deepEqual((await read()).slice(1, 4), [0, (await read())[2], false]);
    await page.keyboard.up('ArrowLeft');
    await page.keyboard.up('ArrowDown');
    await shot();
    await hit('#pause');
    await hit('#resume');
    await advance(170);
    await advance(6540);
    const [y] = await read();
    assert(y > 420 && y < 440);
    if (touch) await hit('#jump');
    else await page.keyboard.press('ArrowUp');
    await advance(850);
    assert.deepEqual((await read()).slice(-2), [1, 0]);
    await advance(7500);
    assert(await P('#breakdown').isVisible());
    assert((await P('#breakdown').innerText()).includes('跳跃 ×1'));
    const key = 'boopland-slalom-sketch-v2-meadow',
      data = await save(key);
    assert(data.trail.some((x) => x.lift > 0.93));
    await reload();
    assert.equal(
      await page.evaluate(() => window.SkiBook.best(window.Slalom.order[0]).trail.some((p) => p.lift > 0.93)),
      true,
    );
  },
  ({ page }) =>
    page.addInitScript(() => {
      let dur = 0,
        cb;
      const raf = requestAnimationFrame;
      window.requestAnimationFrame = (f) => {
        if (f.name === 'tick') {
          cb = f;
          return 881;
        }
        return raf(f);
      };
      window.advance = (ms) => {
        do {
          const n = Math.min(ms, 100);
          dur += n;
          ms -= n;
          cb(dur);
        } while (ms > 0);
      };
      Object.defineProperty(window, 'createSlalomScene', {
        set(make) {
          Object.defineProperty(window, 'createSlalomScene', {
            value: (canvas) => {
              const s = make(canvas),
                draw = s.draw;
              s.draw = (r, ...args) => {
                window.current = r;
                return draw(r, ...args);
              };
              return s;
            },
          });
        },
        configurable: true,
      });
    }),
);

play('clockmakers-bench', async ({ page, P, save, hit, reload, shot }) => {
  const action = async () => {
    await hit('#run');
    await page.waitForSelector('body[data-mode="finished"]');
  };
  await hit('[data-part="2"]');
  const key = 'boopland-clockmakers-work-v2',
    initial = await save(key);
  await hit('#orders');
  await hit('#shift-list');
  await hit('[data-shift="0"]');
  await hit('#speed');
  await hit('#speed');
  await hit('[data-part="1"]');
  await action();
  assert((await P('#status').innerText()).includes('α'));
  await hit('#quality-hint');
  assert((await P('#orderName').innerText()).includes('β'));
  assert.equal(await P('[data-part="1"]').getAttribute('aria-pressed'), 'true');
  await hit('[data-part="0"]');
  await hit('[data-shaft="2"]');
  await hit('[data-part="1"]');
  await action();
  assert((await P('#status').innerText()).includes('减少'));
  assert.equal(await P('#next').isVisible(), false);
  await shot('over');
  await hit('#quality-hint');
  await hit('[data-shaft="1"]');
  await hit('[data-part="0"]');
  await action();
  assert(await P('#next').isVisible());
  assert((await P('#status').innerText()).includes('α✓ β✓'));
  assert.equal(await P('.shifted').count(), 1);
  await shot();
  await hit('#next');
  assert((await P('#serial').innerText()).includes('02 / 12'));
  assert.deepEqual(await save(key), initial);
  await reload();
  assert.equal(await P('[data-part="2"]').getAttribute('aria-pressed'), 'true');
});

play('echo-maze', async ({ P, drag, hit, page, save, shot, reload, touch, sleep }) => {
  const state = async () => (await save('boopland-echo-maze-v2'))?.runs[0];
  await drag(
    [
      [40, 22],
      [84, 22],
      [40, 22],
    ],
    '#ping',
    100,
    44,
  );
  assert(!(await state()));
  await drag(
    [
      [30, 22],
      [65, 22],
      [87, 22],
    ],
    '#ping',
    100,
    44,
  );
  await sleep(740);
  assert.equal(await state(), 'R');
  assert((await P('#notice').innerText()).includes('定向'));
  await shot();
  const goal = await P('#map').evaluate((el) => {
    const b = el.getBoundingClientRect(),
      w = el.clientWidth,
      h = el.clientHeight;
    const k = Math.min(
      (w - 2 * Math.max(13, Math.min(45, w * 0.058))) / 9,
      (h - 2 * Math.max(13, Math.min(35, h * 0.09))) / 5,
    );
    return [b.x + b.width / 2 + k * 3, b.y + b.height / 2 + k];
  });
  if (touch) await page.touchscreen.tap(...goal);
  else await page.mouse.click(...goal);
  await sleep(1120);
  assert.equal(await state(), 'Rrrrrrr');
  await reload();
  assert.equal(await P('#count').innerText(), '2 / 3');
  await hit('#review');
  assert.equal(await P('#slider').getAttribute('max'), '7');
  await hit('#close-track');
  await page.keyboard.press('Shift+ArrowUp');
  assert.equal(await state(), 'RrrrrrrU');
  await reload();
  await hit('#ping');
  assert.equal(await state(), 'RrrrrrrUp');
});

play('five-dice-scorebook', async ({ P, hit, page, shot, reload, touch, storage }) => {
  await hit('#roll');
  await hit('#dice > :first-child');
  const a = await storage();
  await hit('#modes');
  await hit('#open-reels');
  if (touch) {
    await page.setViewportSize({ width: 568, height: 320 });
    const grid = await P('.reel-grid').boundingBox();
    const head = await P('.dialog-head').boundingBox();
    assert(grid.y >= head.y + head.height - 1 && grid.y + grid.height <= 320);
  }
  assert.equal(await P('.reel-grid strong.matched').count(), 0);
  await hit('#down1');
  await hit('#reset-reel');
  assert.equal(await P('.reel-grid strong.matched').count(), 0);
  await hit('.reel-grid [data-col="1"]:nth-child(3)');
  await shot('first');
  if (touch) await hit('#down3');
  else await page.keyboard.press('4');
  assert.equal(await P('.reel-grid strong.matched').count(), 3);
  assert(await P('#advance-reel').isVisible());
  await hit('#advance-reel');
  await hit('#down0');
  await hit('#down2');
  await hit('#down2');
  assert.equal(await P('.reel-grid strong.matched').count(), 3);
  await shot();
  assert.deepEqual(await storage(), a);
  await reload();
  assert.equal(await P('#dice > :first-child').getAttribute('aria-pressed'), 'true');
  await hit('#modes');
  await hit('#open-reels');
});

play('seven-day-island', async ({ P, hit, save, shot, reload }) => {
  const read = async () => (await save('boopland-seven-day-island-v2')).run;
  const day = async (jobs) => {
    for (const [i, job] of jobs.entries()) {
      await hit('[data-die="' + i + '"]');
      await hit('[data-job="' + job + '"]');
    }
    await hit('#commit');
  };
  await day(['camp', 'wood', 'water']);
  await hit('#forecast');
  assert(await P('[data-slot="0"]').isDisabled());
  await hit('[data-slot="1"]');
  assert.equal((await read()).draft.trade, 1);
  await shot();
  await hit('#close');
  assert.equal(await P('[data-die="1"] .face').getAttribute('data-value'), '3');
  await hit('#clear');
  assert.equal((await read()).draft.trade, null);
  await hit('#forecast');
  await hit('[data-slot="1"]');
  await hit('#close');
  await reload();
  assert.equal(await P('[data-die="1"] .face').getAttribute('data-value'), '3');
  await day(['food', 'water', 'food']);
  assert.equal(await P('[data-die="1"] .face').getAttribute('data-value'), '5');
  await hit('#forecast');
  await hit('#week li:nth-child(2) button');
  await hit('#accept');
  assert.equal((await read()).draft.trade, 1);
  await hit('#skill');
  assert.equal((await read()).draft.trade, null);
});

play('pencil-bridges', async ({ P, hit, drag, save, reload, shot }) => {
  const s = async () => (await save('boopland-pencil-bridges-v1')).runs[2];
  const pos = (n) =>
    P('[data-node="' + n + '"]').evaluate((node) => {
      const m = node.transform.baseVal.consolidate().matrix;
      return [m.e, m.f];
    });
  const mid = async (a, b) => {
    const pa = await pos(a),
      pb = await pos(b);
    return pa.map((v, i) => (v + pb[i]) / 2);
  };
  const link = async (a, b) => {
    await hit('[data-node="' + a + '"]');
    await hit('[data-node="' + b + '"]');
  };
  await hit('#start-button');
  await hit('#levels-button');
  await hit('[data-level="2"]');
  await link(0, 1);
  await drag([await mid(0, 1), await pos(4)], '#board');
  assert.deepEqual((await s()).values, [0, 1, 0, 0, 0, 0]);
  await hit('#undo-button');
  await hit('#undo-button');
  assert.deepEqual((await s()).values, [1, 0, 0, 0, 0, 0]);
  await link(4, 5);
  await drag([await mid(0, 1), await mid(4, 5)], '#board');
  await shot();
  const moved = [0, 1, 0, 1, 0, 0];
  assert.deepEqual((await s()).values, moved);
  await reload();
  assert.deepEqual((await s()).values, moved);
  await hit('#review-button');
  assert.equal(await P('#scrub').getAttribute('max'), '6');
  await hit('#pause-button');
});

play('ink-poker', async ({ P, hit, page, shot, reload, touch }) => {
  await hit('#modalFooter .primary');
  const state = () =>
    page.evaluate(() => window.InkPoker.deserialize(localStorage.getItem('boopland-ink-poker-v1')));
  const s = await state(),
    a = s.hand[0],
    b = s.hand[1];
  await hit('#hand [data-card="' + a + '"]');
  await hit('#details');
  await hit('#plan-sequence');
  await hit('.sequence-deck [data-card="' + a + '"]');
  assert(await P('#print-first').isDisabled());
  await hit('#modalClose');
  await hit('#modalClose');
  assert.equal(await P('#hand [data-card="' + a + '"]').getAttribute('aria-pressed'), 'true');
  await hit('#details');
  await hit('#plan-sequence');
  if (touch) await page.setViewportSize({ width: 568, height: 320 });
  await hit('.sequence-deck [data-card="' + b + '"]');
  assert.equal(await P('#print-first').isEnabled(), true);
  assert((await P('#modalBody').innerText()).includes('%'));
  await hit('#reverse-hands');
  await shot();
  assert.deepEqual(await state(), s);
  await hit('#print-first');
  const next = await state();
  assert.equal(next.spent.at(-1), b);
  assert.equal(next.handsLeft, s.handsLeft - 1);
  assert.equal(await P('#hand [data-card="' + a + '"]').getAttribute('aria-pressed'), 'true');
  const score = await page.evaluate(([s, a]) => InkPoker.preview(s, [a]).score, [next, a]);
  assert.equal(+(await P('#forecast').innerText()), score);
  await reload();
  await hit('#modalFooter .primary');
  assert.deepEqual(await state(), next);
  assert.equal(await P('#hand .selected').count(), 0);
});

play('paper-spire', async ({ page, hit, shot, touch, P, reload }) => {
  const state = () => page.evaluate(() => PaperSpireApp.snapshot());
  await P('#seed-input').fill('turn');
  await hit('[data-modal="start"]');
  await hit(P('[data-action="enter"]:enabled').first());
  const initial = await state(),
    uid = initial.battle.hand[2];
  await hit(P('#hand .card').nth(2));
  await shot('fold');
  if (touch) assert((await P('.fold-turn').boundingBox()).height >= 44);
  await hit('.fold-turn');
  await hit('.modal-footer [data-modal="close"]');
  assert.deepEqual(await state(), initial);
  if (touch) await hit('.fold-turn');
  else await page.keyboard.press('b');
  await shot();
  await hit('[data-modal="keep-end"]');
  const kept = await state();
  assert.equal(kept.battle.hand[0], uid);
  assert.equal(kept.battle.hand.length, 5);
  assert.equal(kept.battle.turn, 2);
  assert.equal(await P('#hand .card.selected').getAttribute('data-value'), String(uid));
  await reload();
  assert.deepEqual(await state(), kept);
  await hit(P('#hand .card').first());
  await hit('[data-action="play"]');
  assert(!(await state()).battle.hand.includes(uid));
});

play(
  'summit-journal',
  async ({ page, P, hit, shot, touch, reload }) => {
    const state = () => page.evaluate(() => SummitJournal.getState());
    await hit('[data-action="start"]');
    await hit('[data-target="h1"]');
    await hit('[data-target="fh1L"]');
    const before = await state();
    assert.equal(await P('.leap').count(), 0);
    await hit('#swapBoot');
    assert.equal(await P('.boot-review section:nth-child(2) .boot-leap').count(), 1);
    await shot();
    await hit('#dialogClose');
    assert.equal((await state()).foot, 'fh1L');
    if (touch) await hit('#swapBoot');
    else await page.keyboard.press('f');
    await hit('[data-action="swapBoot"]');
    const swapped = await state();
    assert.equal(swapped.foot, 'fh1R');
    assert.equal(swapped.moves, before.moves + 1);
    assert(swapped.stamina < before.stamina);
    await reload();
    await hit('[data-action="saved"]');
    assert.equal((await state()).foot, 'fh1R');
    await hit('.leap');
    await hit(P('.hold-button.foot').first());
    assert.equal((await state()).hold, 'h3');
    await shot('after');
    await hit('#pauseButton');
  },
  ({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }),
);

play(
  'card-shop-notebook',
  async ({ page, P, hit, shot, reload, touch }) => {
    const state = () => page.evaluate(() => CardShopApp.getState());
    await hit('[data-action="begin"]');
    await hit('[data-action="start"]');
    const initial = await state();
    assert.equal(initial.queue[0].quantity, 2);
    await shot('open');
    if (touch) {
      await page.setViewportSize({ width: 568, height: 320 });
      await shot('landscape');
      const box = await P('#panel').boundingBox(),
        buy = await P('[data-action="buy"]').boundingBox();
      assert(buy.y + buy.height <= box.y + box.height + 1);
      await page.setViewportSize({ width: 320, height: 568 });
    }
    await hit('[data-action="mix"]');
    await hit('[data-action="mixPrice"][data-set="0"][data-delta="1"]');
    assert(await P('[data-action="bundle"]').isDisabled());
    await hit('[data-action="dismiss"]');
    assert.deepEqual(await state(), initial);
    await hit('[data-action="mix"]');
    await hit('[data-action="mixPrice"][data-set="0"][data-delta="-1"]');
    await shot();
    await hit('[data-action="bundle"]');
    const sold = await state();
    assert.equal(sold.guest, 1);
    assert.equal(sold.daily.margin, 3);
    assert.equal(sold.cash, initial.cash + 17);
    assert.deepEqual(sold.ledger.sold, [1, 1, 0, 0]);
    assert.deepEqual(sold.prices, initial.prices);
    await reload();
    await hit('[data-action="begin"]');
    assert.deepEqual(await state(), sold);
  },
  ({ page }) => {
    const E = require(path.join(root, 'games', 'card-shop-notebook', 'engine.js'));
    return page.addInitScript(
      (raw) => {
        const key = 'boopland-card-shop-notebook-v1';
        if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
      },
      E.save(E.create(4)),
    );
  },
);

play('skybound-caravan', async ({ page, P, hit, shot, reload, touch }) => {
  const state = () => page.evaluate(() => SkyApp.snapshot());
  await P('#seed').fill('LINK');
  await hit('[data-a="start"]');
  await hit('.modal-header [data-a="close"]');
  await hit('[data-a="enter"][data-lane="1"]:enabled');
  const initial = await state();
  await hit('[data-a="select"][data-index="1"]');
  await shot('before');
  if (touch) assert((await P('.link-open').boundingBox()).height >= 44);
  await hit('.link-open');
  assert(await P('[data-a="confirmLink"]').isDisabled());
  await hit('[data-a="chooseLink"][data-card="3:0"]');
  await shot();
  await hit('.modal-header [data-a="close"]');
  assert.deepEqual(await state(), initial);
  if (touch) await hit('.link-open');
  else await page.keyboard.press('l');
  await hit('[data-a="chooseLink"][data-card="3:0"]');
  await hit('[data-a="confirmLink"]');
  const linked = await state();
  assert.equal(linked.battle.hand[1].id, 'salvo');
  assert.equal(linked.battle.exhaust[0].id, 'boost');
  assert.equal(await P('.link-open').count(), 0);
  await reload();
  if (await P('[data-a="resume"]').count()) await hit('[data-a="resume"]');
  assert.deepEqual(await state(), linked);
  await hit('[data-a="select"][data-index="1"]');
  await hit('[data-a="play"]');
  assert((await state()).battle.hp < linked.battle.hp);
  await hit('[data-a="end"]');
  assert.equal((await state()).battle.linked, false);
});
