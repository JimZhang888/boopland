'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { launch, root, output, waitForGame } = require('./suite.cjs');
let browser;
before(async () => {
  browser = await launch();
});
after(async () => browser?.close());
const game = (slug, script) => path.join(root, 'games', slug, script);
const reload = async p => {
  await p.reload();
  await waitForGame(p);
};
async function visit(
  slug,
  check,
  {
    width = 390,
    height = 844,
    hasTouch = true,
    lang = process.env.GAME_LANG || 'zh-CN',
    init,
    url = '',
    route,
  } = {}
) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch,
    locale: lang,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.setDefaultTimeout(5500);
  const shot = async name => {
    if (output) await page.screenshot({ path: path.join(output, slug + '-' + name + '.png') });
  };
  const hit = async (selector, fx = 0.5, fy = 0.5, mouse = false) => {
    const b = await page.locator(selector).boundingBox();
    const x = b.x + b.width * fx,
      y = b.y + b.height * fy;
    if (mouse || !hasTouch) await page.mouse.click(x, y);
    else await page.touchscreen.tap(x, y);
  };
  try {
    if (init) await page.addInitScript(init);
    let base = pathToFileURL(game(slug, 'index.html')).href;
    // Tests that need exact mid-game states can inject a fixture into the
    // original script in the test tab only, without a live local server.
    if (route) {
      base = 'http://localhost/games/' + slug + '/index.html';
      await page.route('**/*', async handler => {
        const u = new URL(handler.request().url());
        const target = path.resolve(root, '.' + decodeURIComponent(u.pathname));
        if (!target.startsWith(root + path.sep) || !fs.existsSync(target)) return handler.abort();
        const transform = route[path.basename(target)];
        if (transform) {
          const text = fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
          const body = transform(text);
          assert.notEqual(body, text, target);
          return handler.fulfill({ body, contentType: 'application/javascript; charset=utf-8' });
        }
        return handler.fulfill({ path: target });
      });
    }
    await page.goto(base + '?lang=' + lang + url);
    await waitForGame(page);
    await check(page, hit, shot);
    assert.deepEqual(errors, []);
  } catch (e) {
    await shot('failed');
    console.error('errors', errors, 'game', slug, (await page.locator('body').innerText()).slice(0, 500));
    throw e;
  } finally {
    await page.close();
  }
}

test('mahjong-solitaire · Holding a pair previews, releases without moving, then taps and undo work', async () => {
  await visit('mahjong-solitaire', async (p, hit, shot) => {
    await p.click('#start');
    const [a, b] = await p.evaluate(() => {
      const tiles = [...document.querySelectorAll('.tile.is-free:not([hidden])')];
      const key = el => el.dataset.face.replace(/^(season|flower)-\d$/, '$1');
      for (const x of tiles)
        for (const y of tiles) if (x !== y && key(x) === key(y)) return [x.dataset.id, y.dataset.id];
    });
    const tile = id => '.tile[data-id="' + id + '"]';
    const remaining = () => p.textContent('#remaining');
    await p.tap(tile(a));
    const spot = await p.locator(tile(b)).boundingBox();
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: spot.x + spot.width / 2, y: spot.y + spot.height / 2 }],
    });
    await p.waitForSelector('.tile.lifted');
    assert.equal(await p.locator('.lifted').count(), 2);
    assert.match(await p.textContent('#message'), /(?:新开放 \d+ 张|\d+ freed).*→/);
    assert.equal(await remaining(), '144');
    await shot('trial');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.equal(await p.locator('.lifted').count(), 0);
    assert.equal(await remaining(), '144');
    await p.focus(tile(b));
    await p.keyboard.down('Shift');
    assert.equal(await p.locator('.lifted').count(), 2);
    await p.keyboard.up('Shift');
    assert.equal(await remaining(), '144');
    await p.tap(tile(b));
    assert.equal(await remaining(), '142');
    await p.click('#undo');
    assert.equal(await remaining(), '144');
  });
});
test('backgammon · All 12 study boards × 36 rolls × both sides agree with the response grid', () => {
  const E = require(game('backgammon', 'engine.js'));
  const S = require(game('backgammon', 'study.js'));
  for (let n = 0; n < S.count; n++)
    for (const side of [0, 1]) {
      const pos = S.puzzle(n).position;
      const o = S.odds(pos, side);
      for (let i = 1; i <= 6; i++)
        for (let j = 1; j <= 6; j++) {
          const bits = o.grid[6 * (i - 1) + j - 1],
            metric = bits & -bits || 1;
          const rows = S.replies(pos, side, i, j, metric);
          assert.equal(
            rows.reduce((m, row) => m | row.events, 0),
            bits
          );
          assert.equal(rows[0].events & metric, bits & metric);
          for (const r of rows) assert.deepEqual(r.end, S.after(pos, side, r.path));
        }
    }
});
test('backgammon · Inspecting replies never changes the active puzzle', async () => {
  await visit(
    'backgammon',
    async (p, hit, shot) => {
      await p.tap('#practice');
      await p.locator('.puzzle-list button').nth(8).tap();
      const start = await p.innerText('#board');
      await p.tap('#analysis');
      await p.tap('details summary');
      assert.equal(await p.locator('.chance-grid button').count(), 36);
      await p.locator('.chance-grid button').nth(8).tap();
      assert.match(await p.innerText('.reply p'), /2 \+ 3/);
      assert.equal(await p.locator('.reply .diagram span').count(), 24);
      await p.locator('.reply button').first().tap();
      await p.locator('.reply button').first().tap();
      await shot('reply');
      if ((await p.locator('.plan').count()) > 1) {
        await p.locator('.plan').nth(1).tap();
        assert.match(await p.innerText('.reply p'), /2 \+ 3/);
      }
      await p.click('#dialog-close');
      assert.equal(await p.innerText('#board'), start);
    },
    { width: 360, height: 640 }
  );
});
test('pencil-rally · Plan, erase, undo, keyboard and finishing in a three-step sketch', async () => {
  const R = require(game('pencil-rally', 'rules.js'));
  const route = R.solve(R.levels[0]);
  await visit(
    'pencil-rally',
    async (p, hit, shot) => {
      const action = k => p.tap('button[data-action="' + k + '"]');
      const steps = () => p.locator('#score strong').first().innerText();
      const draw = async n => {
        const i = route[n][4];
        await hit('#board', (367 + (i % 3) * 82) / 600, (526 + Math.floor(i / 3) * 80) / 734);
      };
      await action('sketch');
      await draw(0);
      await draw(1);
      assert.equal(await steps(), '0+2');
      await action('undo');
      assert.equal(await steps(), '0+1');
      await action('erase');
      assert.equal(await steps(), '0');
      for (let i = 0; i < route.length; i += 3) {
        await p.keyboard.press('p');
        for (let j = i; j < Math.min(i + 3, route.length); j++) await draw(j);
        assert.equal(await steps(), i + '+' + Math.min(3, route.length - i));
        if (!i) {
          await shot('plan');
          await draw(3);
          assert.equal(await steps(), '0+3');
        }
        assert.equal(await p.locator('dialog[open]').count(), 0);
        await action('drive');
      }
      await p.waitForSelector('dialog[data-kind="result"][open]');
      assert.equal(await steps(), String(route.length));
    },
    { width: 320, height: 568 }
  );
});

test('mosslight-valley · Sowing and picking match individual actions, including weather, yield and regrowth', () => {
  const E = require(game('mosslight-valley', 'engine.js'));
  for (const crop of E.crops) {
    const s = E.create(154);
    s.day = crop.season * 21 + 1;
    s.forage.day = s.day;
    s.seeds[crop.id] = 7;
    for (let i = 0; i < 8; i++) Object.assign(s.plots[i], { tilled: true, fertilized: i % 2 === 0 });
    const command = { type: 'field', inside: false, id: crop.id, harvest: false, n: 7 };
    assert.equal(E.fieldRows(s).find(r => r.id === crop.id).n, 7);
    const manual = structuredClone(s);
    assert.equal(E.dispatch(s, command).ok, true);
    for (let i = 0; i < 7; i++) E.dispatch(manual, { type: 'plot', index: i, crop: crop.id });
    assert.deepEqual(s, manual);
    assert.equal(E.dispatch(s, command).ok, false);
    assert.deepEqual(s, manual);
    for (let i = 0; i < 7; i++) s.plots[i].growth = manual.plots[i].growth = crop.days;
    const harvest = E.dispatch(s, { ...command, harvest: true });
    assert.equal(harvest.values.n, 11);
    for (let i = 0; i < 7; i++) E.dispatch(manual, { type: 'plot', index: i });
    assert.deepEqual(s, manual);
    assert.deepEqual(E.decode(E.encode(s)), manual);
  }
  const s = E.create();
  s.day = 19;
  s.forage.day = 19;
  s.buildings = ['greenhouse'];
  s.energy = 3;
  s.time = 1370;
  for (const plot of s.plots) plot.tilled = true;
  assert.deepEqual(
    E.fieldRows(s).map(r => [r.inside, r.n]),
    [[true, 2]]
  );
  const command = { type: 'field', inside: true, id: 'radish', harvest: false, n: 2 };
  const before = structuredClone(s);
  assert.equal(E.dispatch(s, { ...command, n: 3 }).ok, false);
  assert.deepEqual(s, before);
  assert.equal(E.dispatch(s, command).ok, true);
  assert.equal(s.time, 1380);
  assert.equal(s.energy, 1);
  assert.equal(s.plots[36].water, true);
  assert.equal(s.plots[0].crop, null);
});
test('mosslight-valley · Backpack fieldwork and save reload', async () => {
  const E = require(game('mosslight-valley', 'engine.js'));
  await visit(
    'mosslight-valley',
    async (p, hit, shot) => {
      const click = a => p.tap('[data-action="' + a + '"]:visible');
      await click('start');
      const source = E.create(33);
      source.day = 5;
      source.forage.day = 5;
      for (let i = 0; i < 8; i++) Object.assign(source.plots[i], { tilled: true, crop: 'radish', growth: 3 });
      const key = 'boopland-mosslight-valley-v1';
      await p.evaluate(([k, v]) => localStorage.setItem(k, v), [key, E.encode(source)]);
      await reload(p);
      await click('start');
      await click('bag');
      await click('fieldwork');
      await shot('basket');
      await p.tap('[data-action=field][data-n="8"]');
      await p.tap('[data-action=field][data-n="3"]');
      await reload(p);
      const result = E.decode(await p.evaluate(k => localStorage.getItem(k), key));
      assert.equal(result.inv.radish, 8);
      assert.equal(result.seeds.radish, 9);
      assert.equal(result.time, 415);
    },
    { width: 360, height: 640 }
  );
});
test('hex-meadow · Reserve either tile without changing RNG, save, restore, then undo', () => {
  const E = require(game('hex-meadow', 'engine.js'));
  for (const mode of ['free', 'classic'])
    for (const index of [1, 2]) {
      let s = E.create(77, mode);
      const before = structuredClone(s);
      assert(E.apply(s, { kind: 'trade', index }).ok);
      assert.equal(s.swaps, 2);
      assert.equal(s.rng, before.rng);
      assert.deepEqual(s.queue[index], before.queue[0]);
      assert.deepEqual(s.queue[0], before.queue[index]);
      assert.deepEqual(E.undo(E.restore(E.serialize(s))), before);
      assert(!E.apply(s, { kind: 'trade', index: 3 }).ok);
      assert(E.apply(s, { kind: 'swap' }).ok);
      assert(E.apply(s, { kind: 'trade', index: 1 }).ok);
      assert(!E.apply(s, { kind: 'trade', index: 1 }).ok);
      assert(!E.apply(s, { kind: 'swap' }).ok);
      assert.deepEqual(E.restore(E.serialize(s)), s);
    }
});
test('hex-meadow · Swap dialog on a small screen, resume and undo', async () => {
  await visit(
    'hex-meadow',
    async (p, hit, shot) => {
      const original = await p.innerText('#tile-name');
      await p.tap('#swap');
      await shot('swap');
      assert.equal(await p.locator('.trade-options button').count(), 2);
      await p.locator('.trade-options button').nth(1).tap();
      await reload(p);
      assert.notEqual(await p.innerText('#tile-name'), original);
      assert.match(await p.innerText('#swap-label'), /2/);
      await p.tap('#undo');
      assert.equal(await p.innerText('#tile-name'), original);
      assert.match(await p.innerText('#swap-label'), /3/);
    },
    { width: 320, height: 568 }
  );
});

test('core-descent · Dash crushes the first spike bed only, never heals, survives midair reload', async () => {
  const { Descent } = require(game('core-descent', 'engine.js'));
  const g = new Descent();
  function waitForGame() {
    g.reset('journey', 0);
    const b = g.platforms.find(b => b.type === 'spike');
    g.hp = 4;
    g.camera = b.y - 310;
    g.floor = b.row - 1;
    g.landedRow = b.row - 1;
    g.generate();
    Object.assign(g.player, { standing: null, x: 30, y: b.y - 21, vy: 160, facing: 1 });
    return b;
  }
  const prev = waitForGame();
  delete g.player.stomp;
  assert.ok(new Descent().restore(g.snapshot()));
  g.update(0.1);
  assert.equal(g.hp, 2);
  assert.ok(!prev.pressed);
  const spike = waitForGame();
  assert.ok(g.dash(1));
  assert.equal(g.charges, 1);
  assert.ok(!g.dash(1));
  const flying = g.snapshot();
  assert.ok(g.restore(flying));
  g.mode = 'playing';
  g.update(0.1);
  g.update(0.02);
  assert.equal(g.ground.id, spike.id);
  assert.ok(g.ground.pressed);
  assert.equal(g.hp, 4);
  assert.equal(g.chain, 0);
  assert.ok(!g.player.stomp);
  assert.ok(g.restore(g.snapshot()));
  assert.ok(g.ground.pressed);
  const b = waitForGame();
  g.dash(1);
  g.land(g.platforms[0]);
  g.land(b);
  assert.ok(!b.pressed);
  await visit(
    'core-descent',
    async (p, hit, shot) => {
      await hit('#start');
      await p.evaluate(save => {
        window.probe.restore(save);
        probe.mode = 'playing';
        Object.assign(probe.player, { used: false, boost: 0, stomp: false });
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyX' }));
      }, flying);
      await p.waitForFunction(() => probe.ground?.pressed);
      assert.equal(await p.evaluate(() => probe.hp), 4);
      await shot('landed');
      // Restore at click capture so a busy test machine cannot land between
      // fixture setup and the real touch release.
      await p.evaluate(save => {
        document.querySelector('#dash').addEventListener(
          'click',
          () => {
            probe.restore(save);
            probe.mode = 'playing';
            Object.assign(probe.player, { used: false, boost: 0, stomp: false });
          },
          { once: true, capture: true }
        );
      }, flying);
      await p.tap('#dash');
      await p.waitForFunction(() => probe.ground?.pressed);
      assert.deepEqual(await p.evaluate(() => [probe.hp, probe.charges]), [4, 0]);
    },
    { route: { 'game.js': s => s.replace('const game=new Descent();', 'const game=window.probe=new Descent();') } }
  );
});

test('paper-snake · Rush lets you choose the order of two apples, including the last free cells', async () => {
  const { PaperSnake } = require(game('paper-snake', 'engine.js'));
  for (const speed of ['slow', 'normal', 'fast', 'rush'])
    for (const side of ['food', 'partner']) {
      const g = new PaperSnake(() => 0.2);
      g.start(speed);
      for (let i = 11; i <= 12; i++) {
        g.food = { x: i, y: 10 };
        assert.equal(g.step(), 'eat');
      }
      assert.equal(Boolean(g.partner), speed === 'rush');
      if (speed !== 'rush') continue;
      assert.ok(Math.abs(g.food.x - g.partner.x) + Math.abs(g.food.y - g.partner.y) >= 10);
      const next = { x: 13, y: 10 },
        last = { x: 13, y: 9 };
      g[side] = next;
      g[side === 'partner' ? 'food' : 'partner'] = last;
      assert.equal(g.step(), 'eat');
      assert.equal(g.score, 30);
      assert.deepEqual(g.food, last);
      assert.equal(g.partner, null);
      g.pause();
      g.resume();
      g.turn('up');
      assert.equal(g.step(), 'eat');
      assert.equal(g.score, 40);
      assert.equal(g.snake.length, 7);
      assert.ok(g.food);
    }
  const g = new PaperSnake(() => 0, 4);
  g.start('rush');
  g.snake = [
    { x: 1, y: 0 },
    { x: 0, y: 0 },
    ...Array.from({ length: 12 }, (_, i) => ({ x: i % 4, y: 1 + Math.floor(i / 4) })),
  ];
  g.food = { x: 2, y: 0 };
  g.score = 10;
  assert.equal(g.step(), 'eat');
  assert.equal(g.partner, null);
  assert.equal(g.step(), 'won');
  await visit(
    'paper-snake',
    async (p, hit, shot) => {
      await hit('[data-speed=rush]');
      await hit('#start');
      await p.evaluate(() => {
        probe.food = { x: probe.snake[0].x + 1, y: 10 };
        probe.score = 10;
      });
      await p.waitForFunction(() => probe.partner);
      assert.equal(await p.textContent('#score'), '20');
      await shot('pair');
    },
    {
      route: {
        'game.js': s =>
          s.replace(
            'const game = new window.PaperSnake();',
            'const game = window.probe = new window.PaperSnake();'
          ),
      },
    }
  );
});

test('old-driver · Scrub to drive from a replay, no practice records, normal retry still records', async () => {
  await visit(
    'old-driver',
    async (p, hit, shot) => {
      await p.click('#primary-action');
      await p.evaluate(() => {
        const { game: g, sample } = probe;
        g.started = true;
        g.elapsed = 5;
        g.hits = 2;
        g.distance = 150;
        g.shifts = 1;
        Object.assign(g.car, { x: 295, speed: 38, lastDirection: 1 });
        sample(true);
        g.elapsed = g.level.limit;
      });
      await p.click('#review');
      assert.equal(await p.isDisabled('#rehearse'), true);
      await p.locator('#scrub').evaluate(e => {
        e.value = '1';
        e.dispatchEvent(new Event('input'));
      });
      assert.equal(await p.isDisabled('#rehearse'), false);
      await shot('scrub');
      await hit('#rehearse');
      const restored = await p.evaluate(() => [
        probe.game.status,
        probe.game.hits,
        probe.game.shifts,
        probe.game.elapsed,
        probe.game.car.x,
        probe.game.car.speed,
      ]);
      assert.deepEqual(restored.slice(0, 3), ['playing', 2, 1]);
      assert.ok(restored[3] >= 5 && restored[3] < 6 && restored[4] >= 295 && restored[5] > 0, restored.join(','));
      const win = async () => {
        await p.evaluate(() => {
          const g = probe.game;
          Object.assign(g.car, {
            x: g.level.target.x,
            y: g.level.target.y,
            angle: g.level.target.angle,
            speed: 0,
            lastDirection: 1,
          });
          g.started = true;
          g.hold = 1.19;
        });
        await p.waitForFunction(() => probe.game.status === 'won');
      };
      await win();
      assert.equal(await p.evaluate(() => Object.keys(probe.records).length), 0);
      await shot('rehearsal');
      await p.click('#primary-action');
      await win();
      assert.equal(await p.evaluate(() => Object.keys(probe.records).length), 1);
    },
    {
      route: {
        'game.js': s =>
          s.replace(
            'lines=[E.routeLine(game.level)];sample(true);',
            'window.probe={game,sample,records};lines=[E.routeLine(game.level)];sample(true);'
          ),
      },
    }
  );
});

test('parcel-sorter · Reroute at gold, drag crossing, old address on a held parcel and timed error review', async () => {
  const ctx = {};
  new Function('window', fs.readFileSync(game('parcel-sorter', 'game.js'), 'utf8'))(ctx);
  const { SortingGame, GOLD } = ctx.ParcelGame;
  for (const label of [0, 1, 2]) {
    for (const how of ['early', 'cross', 'late', 'wrong']) {
      const g = new SortingGame();
      g.reset('rush');
      g.start();
      g.spawn();
      const p = g.spawn(GOLD - 0.001, { label });
      assert.equal(p.tag, 'flip');
      assert.equal(p.destination, label);
      g.select(p.id);
      g.pause();
      g.tick(0.1);
      assert.ok(!p.redirected);
      g.resume();
      if (how !== 'early') {
        g.tick(0.1);
        assert.equal(p.destination, (label + 1) % 3);
        g.tick(0.1);
        assert.equal(g.takeEvents().filter(x => x.type === 'redirect').length, 1);
      }
      g.sort(how === 'late' ? (label + 1) % 3 : label, p.id, how === 'cross');
      assert.equal(g.score, how === 'late' ? 15 : how === 'wrong' ? 0 : 10);
      assert.equal(g.errors, Number(how === 'wrong'));
      if (how === 'wrong') {
        g.reset('practice', { drill: g.log.map(e => e.parcel) });
        g.start();
        assert.ok(g.current.redirected);
        assert.ok(g.current.x >= GOLD);
        assert.equal(g.current.destination, (label + 1) % 3);
      }
    }
  }
  await visit(
    'parcel-sorter',
    async (p, hit, shot) => {
      await p.click('#tab-practice');
      await p.click('#tag-flip');
      await shot('training');
      await p.click('#start');
      for (let i = 0; i < 6; i++) {
        assert.equal(await p.evaluate(() => probe.current.redirected), Boolean(i % 2));
        const dest = await p.evaluate(() => probe.current.destination);
        await hit('[data-destination="' + dest + '"]');
      }
      assert.equal(await p.evaluate(() => probe.delivered), 6);
      await p.click('#change');
      await p.click('#tab-classic');
      await p.click('#rush');
      await p.click('#start');
      await p.evaluate(() => {
        probe.spawn(0.2);
        const parcel = probe.spawn(0.53, { label: 2 });
        probe.select(parcel.id);
        probe.layout();
      });
      const b = await p.locator('[data-tag=flip]').boundingBox();
      const target = await p.locator('[data-destination="2"]').boundingBox();
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await p.mouse.down();
      await p.mouse.move(target.x + target.width / 2, target.y + target.height / 2);
      await p.evaluate(() => {
        probe.current.x = 0.719;
      });
      await p.waitForFunction(() => probe.current.redirected);
      await shot('drag');
      await p.mouse.up();
      assert.equal(await p.evaluate(() => probe.score), 10);
      await p.evaluate(() => {
        probe.spawn(0.15);
        probe.spawn(0.4);
        const parcel = probe.spawn(0.71, { label: 2 });
        probe.select(parcel.id);
        probe.layout();
      });
      await p.waitForFunction(() => probe.current.redirected);
      await shot('gold');
      await hit('[data-destination="0"]');
      assert.equal(await p.evaluate(() => probe.score), 25);
    },
    {
      route: {
        'app.js': s =>
          s.replace('game = new SortingGame();', 'game = window.probe = new SortingGame();game.layout=layout;'),
      },
    }
  );
});

test('chicken-crossing · Chick rescues use reachable banks, count once, allow backtracking, preserve distance', async () => {
  const { Game } = require(game('chicken-crossing', 'engine.js'));
  for (let seed = 0; seed < 80; seed++) {
    let s = seed;
    const g = new Game(() => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    g.ensure(200);
    let count = 0;
    for (const lane of g.lanes.values())
      if (lane.chick) {
        count++;
        assert.ok(lane.chick.nest.row > lane.row + 1);
        for (const [bank, x] of [
          [lane, lane.chick.x],
          [g.lane(lane.chick.nest.row), lane.chick.nest.x],
        ]) {
          assert.equal(bank.type, 'grass');
          assert.notEqual(x, 5);
          assert.ok(!bank.blocks.some(b => b.x >= Math.min(x, 5) && b.x <= Math.max(x, 5)));
        }
      }
    assert.ok(count > 15);
  }
  const g = new Game(() => 0.5);
  g.start();
  const { x, nest } = g.lane(2).chick;
  for (const r of [3, 4]) g.lane(r).objects = [];
  const hop = (dx, dy) => {
    assert.ok(g.move(dx, dy));
    g.update(0.18);
    assert.equal(g.status, 'playing');
  };
  const to = col => {
    while (g.player.x !== col) hop(Math.sign(col - g.player.x), 0);
  };
  hop(0, 1);
  hop(0, 1);
  to(x);
  assert.deepEqual(g.escort, nest);
  assert.equal(g.score, 2);
  g.pause();
  g.update(0.2);
  assert.ok(g.escort);
  g.start();
  to(5);
  hop(0, 1);
  hop(0, 1);
  hop(0, 1);
  assert.equal(g.rescued, 0);
  hop(0, -1);
  hop(0, 1);
  to(nest.x);
  assert.equal(g.rescued, 1);
  assert.equal(g.score, 5);
  to(5);
  to(nest.x);
  assert.equal(g.rescued, 1);
  assert.ok(!g.lane(2).chick);
  g.reset();
  assert.equal(g.rescued, 0);
  await visit(
    'chicken-crossing',
    async (p, hit, shot) => {
      await hit('#primary');
      const hop = async dir => {
        await p.keyboard.press('Arrow' + dir);
        await p.waitForFunction(() => !probe.player.hop);
      };
      await hop('Up');
      await hop('Up');
      await shot('chick');
      const col = await p.evaluate(() => probe.lane(2).chick.x);
      for (let i = 0; i < Math.abs(col - 5); i++) await hop(col < 5 ? 'Left' : 'Right');
      assert.ok(await p.evaluate(() => probe.escort));
      await shot('nest');
      await p.evaluate(() => {
        for (const i of [3, 4]) probe.lane(i).objects = [];
      });
      const n = await p.evaluate(() => probe.escort.x);
      for (let i = 0; i < Math.abs(n - col); i++) await hop(n < col ? 'Left' : 'Right');
      await hop('Up');
      await hop('Up');
      await hop('Up');
      assert.equal(await p.evaluate(() => probe.rescued), 1);
      await shot('rescued');
    },
    {
      route: {
        'game.js': s =>
          s.replace(
            'const game = new ChickenCrossing.Game(),',
            'const game = window.probe = new ChickenCrossing.Game(()=>.5),'
          ),
      },
    }
  );
});

test('grid-fleet · Every fresh fleet practice game has a public no-guess solution, separate from medals', async () => {
  const E = new Function(fs.readFileSync(game('grid-fleet', 'fleet.js'), 'utf8') + ';return GridFleet')();
  function solve(level, seed) {
    const b = E.boards[E.puzzles[level][0]],
      n = b.size;
    const { fleet, known } = E.practice(level, seed);
    const m = b.createMatch(fleet, fleet, true);
    for (const cell of known) assert.ok(m.fire(cell));
    const route = [];
    while (m.winner === null) {
      const h = m.history(0),
        lines = E.remaining(b, fleet, h);
      const shot = new Set(h.map(p => p.cell));
      const fits = b.names.map((_, i) => b.fits(h, i, lines));
      const spaces = new Set(
        fits
          .flat(1)
          .flatMap(p => p.cells)
          .filter(c => !shot.has(c))
      );
      const cand = [...spaces].reverse().find(c => {
        const row = Math.floor(c / n),
          col = c % n;
        if ([...spaces].filter(x => Math.floor(x / n) === row).length === lines.rows[row]) return true;
        if ([...spaces].filter(x => x % n === col).length === lines.cols[col]) return true;
        return fits.some(ps => ps.length && ps.every(p => p.cells.includes(c)));
      });
      assert.ok(Number.isInteger(cand), 'no logical continuation at ' + level + '/' + seed);
      assert.notEqual(m.fire(cand).kind, 'miss');
      route.push(cand);
    }
    return route;
  }
  for (let level = 0; level < 12; level++)
    for (let s = 1; s <= 64; s++) assert.ok(solve(level, s * 71321).length > 0);
  await visit('grid-fleet', async (p, hit, shot) => {
    const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland-grid-fleet-v1')));
    await p.click('#modes');
    await p.click('[data-mode="2"]');
    await p.click('[data-practice="1"]');
    await p.click('[data-level="11"]');
    await shot('choice');
    await p.click('#confirm');
    const first = await saved();
    assert.ok(first.seed > 0);
    const route = solve(first.level, first.seed);
    const fire = c => hit('[data-cell="' + c + '"]');
    await fire(route[0]);
    await reload(p);
    const restored = await saved();
    assert.equal(restored.seed, first.seed);
    assert.deepEqual(restored.steps, [route[0]]);
    await shot('restored');
    for (const c of route.slice(1)) await fire(c);
    assert.equal((await saved()).stars[11], 0);
    await p.click('#advance');
    assert.notEqual((await saved()).seed, first.seed);
    await p.click('#modes');
    await p.click('[data-practice="0"]');
    await p.click('#confirm');
    assert.equal((await saved()).seed, 0);
  });
});

test('music-box-roll · Five personal paper puzzle packs support exact distances three to six, resume and replay', async () => {
  const ctx = {};
  new Function('window', fs.readFileSync(game('music-box-roll', 'paper-engine.js'), 'utf8'))(ctx);
  const { levels, personal, packs, solve, stamp, scramble } = ctx.PaperPuzzle;
  const verify = (card, start) => {
    const plan = solve(card, start ^ card.target, card.par);
    assert.equal(plan?.length, card.par);
    assert.equal((card.target ^ start) & card.pins, 0n);
    assert.equal(
      plan.reduce((v, s) => v ^ stamp(card, s.shape, s.at).mask, start),
      card.target
    );
    return plan;
  };
  levels.forEach(c => verify(c, c.start));
  assert.equal(personal(0n, 5, 4), null);
  assert.equal(personal(0n, 1, 7), null);
  let s = 77;
  const random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let pack = 0; pack < packs.length; pack++)
    for (let n = 3; n <= 6; n++) {
      const c = personal(0x117776622n, pack, n);
      verify(c, scramble(c, random));
      const fallback = packs[pack][4]
        .split(' ')
        .slice(0, n)
        .reduce((v, step) => v ^ stamp(c, step[0], Number(step.slice(1))).mask, c.target);
      verify(c, fallback);
    }
  await visit(
    'music-box-roll',
    async (p, hit, shot) => {
      const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland-paper-art-v1')));
      await p.click('#library');
      await p.click('[data-action=compare]');
      await p.selectOption('#stampPack', '4');
      await p.selectOption('#stampBudget', '6');
      await shot('packs');
      await p.click('[data-action=custom]');
      const { custom } = await saved();
      assert.equal(custom.pack, 4);
      assert.equal(custom.par, 6);
      const card = personal(BigInt('0x' + custom.art), 4, 6),
        plan = verify(card, BigInt('0x' + custom.start));
      const move = async m => {
        await p.tap('#toolsRow [data-action="' + m.shape + '"]');
        await p.tap('#cuts [data-i="' + m.at + '"]');
      };
      await move(plan[0]);
      const state = await saved();
      assert.equal(state.custom?.run?.pos, 1, JSON.stringify(state));
      await reload(p);
      const restored = await saved();
      assert.deepEqual(restored.custom, state.custom);
      await shot('resume');
      for (const m of plan.slice(1)) await move(m);
      await p.click('#pad [data-action=again]');
      const next = (await saved()).custom;
      assert.equal(next.pack, 4);
      assert.equal(next.par, 6);
      assert.equal(next.run.pos, 0);
      assert.ok((await saved()).stars.every(n => n === 0));
    },
    {
      init: () => {
        if (!localStorage.getItem('boopland-paper-art-v1'))
          localStorage.setItem(
            'boopland-paper-art-v1',
            JSON.stringify({ mode: 'design', album: [{ name: '飞鸟', art: '17776622' }] })
          );
      },
    }
  );
});

test('asteroid-patrol · Paid ring relay respects mission choice, moves, expires, restores and stays out of daily', async () => {
  const E = require(game('asteroid-patrol', 'engine.js'));
  const prepare = (wave = 3, mode = 'campaign') => {
    const s = E.createGame({ seed: 7, mode });
    s.wave = wave;
    s.rocks = [];
    s.rootsLeft = 0;
    s.saucersLeft = 0;
    s.module = 'prism';
    E.advance(s, {}, 1 / 120);
    s.ore = s.wallet = 50;
    return s;
  };
  for (const s of [prepare(2), prepare(1, 'daily'), Object.assign(prepare(), { wallet: 8 })]) {
    const before = E.serialize(s);
    assert.equal(E.chooseUpgrade(s, 'engine', 'relay'), false);
    assert.equal(E.serialize(s), before);
  }
  for (const wave of [3, 9, 14])
    for (let seed = 0; seed < 12; seed++) {
      const s = E.createGame({ seed, mode: 'endless', width: 700, height: 1040 });
      s.wave = wave;
      s.rocks = [];
      s.rootsLeft = s.saucersLeft = 0;
      E.advance(s);
      s.ore = s.wallet = 60;
      assert.ok(E.chooseUpgrade(s, 'engine', 'relay'));
      for (let i = 0; i < 1100 && E.beacon(s) && s.phase === 'playing'; i++) {
        const m = E.beacon(s),
          dx = E.delta(s.ship.x, m.x, s.width) - s.ship.vx * 0.25,
          dy = E.delta(s.ship.y, m.y, s.height) - s.ship.vy * 0.25;
        E.advance(s, { assist: true, ax: dx / 100, ay: dy / 100, shield: s.ship.invulnerable <= 0 }, 1 / 60);
      }
      assert.equal(s.routes, 1);
    }
  const start = prepare();
  const before = E.serialize(start);
  assert.equal(E.chooseUpgrade(start, 'bad', 'relay'), false);
  assert.equal(E.serialize(start), before);
  assert.ok(E.chooseUpgrade(start, 'engine', 'relay'));
  assert.equal(start.wallet, 41);
  assert.equal(start.module, 'prism');
  assert.equal(E.mission(start), 'relay');
  const mark = E.beacon(start);
  E.advance(start, {}, 0.1);
  assert.notEqual(E.beacon(start).x, mark.x);
  const restored = E.restore(E.serialize(start));
  assert.ok(restored.paused);
  assert.deepEqual(E.beacon(restored), E.beacon(start));
  E.setPaused(restored, false);
  start.waveElapsed = 18;
  assert.equal(E.beacon(start), null);
  assert.equal(start.routes, 0);
  restored.ship.shieldCooldown = 20;
  for (let i = 0; i < 3; i++) {
    const m = E.beacon(restored);
    restored.ship.x = m.x;
    restored.ship.y = m.y;
    E.advance(restored, {}, 1 / 120);
    assert.equal(restored.route.step, i + 1);
  }
  assert.equal(restored.ship.shieldCooldown, 0);
  assert.equal(restored.route.slow, 8);
  assert.equal(restored.routes, 1);
  assert.equal(E.beacon(restored), null);
  restored.rocks = [];
  restored.rootsLeft = restored.saucersLeft = 0;
  E.advance(restored, {}, 1 / 120);
  assert.equal(restored.log.at(-1).kind, 'relay');
  assert.ok(E.restore(E.serialize(restored)));
  assert.ok(E.chooseUpgrade(restored, 'cannon'));
  assert.notEqual(E.mission(restored), 'relay');
  await visit(
    'asteroid-patrol',
    async (p, hit, shot) => {
      await p.evaluate(s => probe.resumeSaved(s), prepare());
      await p.click('[data-module="relay"]');
      await shot('fee');
      assert.equal(await p.evaluate(() => probe.state().wallet), 50);
      await p.click('.upgrade[data-action="engine"]');
      await p.waitForFunction(() => probe.state()?.route.relay && probe.state().waveElapsed > 0.1);
      assert.equal(await p.evaluate(() => probe.state().wallet), 41);
      await shot('chase');
      assert.match(await p.innerText('#objective'), /0\/3/);
    },
    {
      route: {
        'game.js': s =>
          s.replace(
            '  dimensions(); renderPanel(false);',
            '  window.probe={resumeSaved,state:()=>state};dimensions(); renderPanel(false);'
          ),
      },
    }
  );
});

test('ladder-rescue · Both blue and ordinary routes work in 20 side rooms, campaign and playback remain separate', async () => {
  const dir = game('ladder-rescue', '');
  const E = require(path.join(dir, 'engine.js')),
    levels = require(path.join(dir, 'levels.js'));
  const window = {};
  new Function('window', fs.readFileSync(path.join(dir, 'routes.js'), 'utf8'))(window);
  // Verified no-crystal paths, independent of the published full routes.
  const noCrystal = [
    'R.R.R.R.R.RRRRRRRR.R.R.R.R.X...L.L.U.U.U.ZZZD.ZZZD.ZZZD.DL.UR.U.U.U.U.U.R.R.R.R.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.R.U.U.U.U.U.U.L.L.L.L.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.L.L.L.L.L.L.L.L.L.L.L.L.L.U.U.U',
    'R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.L.L.L.U.U.U.L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.R.R.R.R.R.U.U.U.U.U.U.L.L.L.L.R.R.R.R.R.R.R.R.R.R.R.R.R.L.L.U.U.U.L.L.Z...L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.D.D.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.U.U.U.U.U',
    'L.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.L.L.L.U.U.U.U.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.U.U.U.R.R...R...R.RRRRLLLL.U.U.U.U.U.R.R.R.R.R.R.R.R.R.R.R.R.R.L.L.L.D.D.R...R.L.L.U.U.U.U.U.L.L.L.L.L.L.L.L.L.L.L.L.L.L.U.U',
    'R.RRRRRRR.R.R.R.R.R.R.R.R.R.R.U.U.U.U.U.U.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.U.U.U.L.L.L.L.L.L.R.R.R.R.R.R.R.R.X...R.R.R.R.L.L.DDDL.R.U.U.U.U.L.L.L.L.L.R.R.R.UUUZ...X...R.R.RRRRR.R.R.R.R.L.L.L.L.LLLLL.D.D.L..Z...L.L.L.L.D..L.L.R.R.R.U.U.U.R.R.R.R.U.U.U.U.RRRRR.U',
    'R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.U.U.U.L...L...L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.U.U.U.R.RRRRR.R.R.R.R.R.R.R.R.R.R.R.R.L.L.X...L.U.U.U.U.LLLLD.ZZZZD.ZZZZD.ZZZZD.DDDL.R.U.U.U.U.U.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.R.R.R.R.D....R.D.D.D.R.R...R...R.L...L...L.L.U.U.U.L.Z...L.L.L.L.L.L.U.U.U.U.U.L.L.Z...L.L.L.U.U.U',
    'L.R.R.R.R.R.R.R.R.R.R.R.R.RRRRRR.R.U.U.U.U.U.R.L.L.L.L.L.L.L.L.L.L.Z...L.L.L.L.L.L.R.R.U.U.U.R.R.R.L.L.L.L.L.L.L.L.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.U.U.U.U.L.L.L.UUUX...UUUUUUUUUR.U.UR.UR.L.L.L.L...L...L...L.L.L.L.L.L.L.R.D...L.L.R.R.R.R.R.R.U.U.U.U.U.U',
    'R.R.R.R.RRRRRRRRRR.R.R.U.U.U.L.L.L.L.L.L.Z...L.L.L.L.L.L.L.L.L.L.L.R.R.R.U.U.U.U.L.R.R.R.R.R.R.R.R.R.R.R.R.R.R...R...L...UL.U.U.U.R.L.L.L.L.L.L.L.L.L.L.L.L.L.L.U.U.U.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.D.D.L.R.R.R.R.R.R.R.R.R.R.U.U.U.R.R.R.R.R.R.R.U',
    'L.R.R.R.R.RRRRRR.R.R.R.R.R.R.R.R.R.L.U.U.U.U.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.U.U.U.U.U.U.L.UL.LX...R.R.R.R.R.R.R.R.R.R.R.RRRRR.R.R.R.R.L.U.U.U.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.D.D.R.D..D..L.L.R.R.R.R.R.R.R.R.R.R.R.U.U.U.U.U.U.R.R.R.U.U.U.U',
    'R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.L.Z...L.L.U.U.U.L.L.L.L.L.L.L.L.L.L.L.R.R.U.U.U.R.R.L.L.L.L.L.L.L.R.R.R.R.R.R.R.R.R.R.R.R.RRRR.R.R.L.L.LX...LLL.L.L.U.U.U.ZZZR.UUR.UR.ZZR.R.L.UL.U.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.Z...R.R.X...R.R.U.U.U.R.R.R.R.R.R.R.R.R.R.D.D.L.D..L.L.U.U.U.L.L.L.L.L.L.L.U.U.U.U.U',
    'R.R.R.R.R.R.R.RRRRRRRR.R.R.R.R.L.L.U.U.U.U.U.U.L.L.L.L.L.L.L.R.L.R.R.U.ZZL.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.U.U.U.U.U.U.L.L.L.R.R.R.R.R.R.L.L.R.L.L.ZL.UUL.Z...X...R.R.R.R.R.R.R...R...R...R.R.R.R.R.R.R.R.L.D..D..L.D.....L.LLLLLLLL.L.L.L.L.L.L.L.R.R.R.R.R.R.U.U.U.U.U.U.R.R.R.R.R.R.U.U.U.U.U.U.U.U',
    'R.R.R.R.R.R.R.R.R.R.RRRRR.R.R.U.U.U.U.R.L.L.L.L.Z...L.UL.U.L.L.L.L.L.L.L.L...L...L...L.L.L.R.R.U.U.U.R.R.R.R.R.R.R.R.R.R.R.R...R...R...R...L...U.U.U.U.R.R.R.L.L.L.ZR.UUR.Z...L.L.U.ZL.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.D.D.L..L.L.R.R.R.R.R.R.R.R.R.R.R.R.R...R...R...U.U.U.U.U.U.U',
    'L.R.R.R.R.R.R.R.R.Z...R.R...R...R.R.R.R.R.R.R.R.R.L.L.L.UL.L.L.UL.L.L...L...L.U.U.U.R.R.L.L.L.L.L.L.L.R.R.DX...R.R.R.R.R.L.UUUL.ZZZL.UUUL.UX...R.R.R.R.R.R.R.R.RRR.R.L.U.U.U.U.U.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.U.U.U.U.L.L.R.R.R.RRRRRR.R.R.L.R.L.L.LUUX...UULUUULUULUULUUL.UL.ZU.ZZR.RRRRRR.R.R.R.R.R.R.R.R.R.R.R.L.L.L.L.D.D.D.D.L.L.L.L.L.L.U.U.U.U.L.LLLUURUURUR.UUUUUR.R.R.L.R.UUR.UUR.UR.R.D.D.D.D.L.L.L.L.L.L.U.U.U.U.L.LLLLLL.L.U.U',
    'L.R.R.RRRRRRR.R.R.R.R.L.L.L.U.U.U.U.L.L.L.L.L.L.L.L.R.R.Z...X...R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.L.L.L.L.L.U.U.U.R...R...R...L...L...L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.U.U.U.L.R.R.R.L.UUUL.ZR.L.D.LD.ZZR.R.R.R.R.R.R.R.R.R.U.U.U.R.R.R.R.R.U.U.U.R.R.R.L.L.L.L.LLLLLLLLL.L.L.Z...L.L.R.R.R.D.D.R.R.R.R.R.R.R.D..R.R.R.R...R...R...R.U.U.U.L.L.L.U.U.U.L.LLLLLLLLL.L.U',
    'L.R.R.R.R.R...R...R...R...R...R...R.R.R.R.R.R.R.R.R.U.U.U.U.U.L.Z...UUUR.ZZZZD.LLLD.ZZZD.ZZZD.ZZZD.L.L.L.L.L.L.U.U.U.U.U.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.X...R.R.R.U.U.U.R.R.L.L.L.L.L.L.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.L.U.U.U.L.LR.LLLLLL.Z...UURUZ...L.L.L.L.L.L.L.L.L.L.L.L.D.D.R.D..R.D.D.D.D.R.L.U.U.U.U.U.R.R.R.R.U.ZZZZZD.DDL.UL.X...R.R.U.U.U.R.R.R.U.U.U.U.U.U',
    'L.R.R.R.R.R.R.R.R.R.RRRR.R.R.R.R.R.R.R.U.U.U.L.L.LLLRRUUR.DU.ZL.LLLL.L.L.L.L.L.L.L.L.L.L.L.U.U.U.U.L.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.L.UR.RZ...L.L.L.L.L.U.U.U.U.U.R.R.R.L.L.L.L.L...L...L.L.L.L.L.L.L.L.L.R.R.R.D.D.D.R.R.R.R.R..R.R.D...RRRRR.U.U.U.U.L.L.L.U.U.U.U.U.L.L...L...L.L.L.L.L.L.U.U',
    'R.R.R.RRRRRRR.R.R.R.R.R.R.R.U.U.D.D.DDDL.UUUUR.U.U.U.L.L.L.L...L...L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.Z...R.R.U.U.U.L.L.L.R.R.UL.X...R.UL.UUUL.DX...R.R.R.R.R.R.R.R.RRRRR.R.R.R.R.U.U.U.U.L.L...L...L...L.L.L.L.L.L.L.L.L.R.U.U.U.R.R.R.R.R.R.R.R.R.R.L.L.L.L.R.ZZU.UUL.L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.R.R.R.D.D.L.UD...L.D.D.L.L.R.R.U.U.U.ZZL.UUL.X...R.R.R.R.R.R.R.U.U.U.U.R.R.R.Z...R.U.U.U.U',
    'L.R.R.R.R.R.R.R.R.R.R.RRRRRRR.R.R.R.L.L.U.U.U.U.R.L.L.L.L.L.L.L.UUUR.R.R.L.DDR.UUR.UZ...UUR.Z...R.ZZZR.UUUR.RZ...L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.R.U.U.U.U.L.L.R.R.R.R.R.R.R.R.R.R.RRRR.R.R.R.R.R.R.L.L.L.U.U.U.L.L.R.R.R.R.L.L.L.L.L.L.L.R.R.UR.UUR.UUR.ZZR.UUR.Z...L.L.L.L.L.L.L.L.L.L...L...L...L...L.L.L.L.R.R.D.D.D.R.D.D.R.R.R.R.R.D.D.D.D.RRRRRRR.R.R.L.U.U.U.U.L.UZ...L.L.L.U.U.U.U.LLLL.U.U.LLLD.L.L.L.L.L.L.U.U.U.U.U.U',
    'R.R.RRRRR.R.R.R.R.R.R.R.R.R.R.R.R.L.L.Z...X...L.L.U.U.U.R.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.L.U.U.U.R.R.R.R.R.R.R.R.UUUL.UUUUX...UUR.L.L.X...R.R.R.R.R...R...R...R.R.R.R.R.R.L.L.L.L.L.U.U.U.RL.L.L.L.L.L.L.L.L.L.L.L.L.L.U.U.D.ZD.DDL.UUUR.U.U.U.R.R.R.R.R.R.R.R.R.RRRRRR.R.R.R.L.L.D.D.DX...LLL.D.D.L.L...L...L.L.L.L.L.L.L.L.L.L.R.R.R.R.U.U.U.R.R.R.R.R.R.R.R.R.RRRU.U.U.U.U',
    'R.R.R.R...R...R...R.R.RRRRRRRR.R.R.R.L.L.L.U.U.U.U.U.R.L.R.R.Z...L.L.LLRUUR.LR.D.LLR.U.R.DL.R.U.ZL.L.LLLL.L.L.L.L.L.L.L.L.L.L.L.L.L.R.R.R.R.U.U.U.U.L.R.R.R.R.R.R.R.R.UX...R.R.R.R.R.R.R.R.R.L.L.L.L.U.U.U.U.L.L.L.L.L.L.U.L.L.L.L.L.L.L.L.L.R.R.R.R.UR.R.X...R.X...R.R.R.R.R.R.R.R.R...R...R...L...L...L.D.D.R..R.R.D.D.R..L.U.U.U.U.L.L.L.L.L.L.L.L.L.U.U.U.U.U',
    'L.R.R.R.R.RRRRRR.R.R.R.R.L.L.L.U.U.D.ZD.DDL.UUUR.U.U.U.L.L.L.L.L.L.L.L.L.L.R.U.U.U.R.L.R.R.Z...X...R.R.R.R.R.R.R...UR...R.X...R.R.R.D..R.R.R.R.L.L.L.Z...L.L.U.U.D.ZZZD.DDR.L.U.U.U.U.L.L.U.U.U.R.R.R.R.R.R.L.L.U.U.U.U.R.L.L.L.L.UUR.UL.R.R.UR.ZZZR.UUUR.UZ...L.L.L.L.L.L.L.L.L.L.L.LLLLLL.L.D.D.L..R.R.UL.DDU.ZZR.R.R.R.R.R.R.R.RRRR.D.D.R.R.R.R.R.R.D..D.D.D.L.R.U.U.LLLD.ZD.L.UUUL.X...R.R.DU.D.L.UUUUR.U.U.U.L.L.L.L.U.U.U.L.L.U.U.U.LLLL.U.U.U.U.L.LLLLLL.L.U',
  ];
  const codes = { L: 'left', R: 'right', U: 'up', D: 'down', Z: 'digLeft', X: 'digRight', '.': 'wait' };
  assert.equal(levels.length, 40);
  assert.equal(levels.detours.length, 20);
  assert.equal(new Set([...levels, ...levels.detours].map(l => l.map.join(''))).size >= 58, true);
  for (const [i, l] of levels.detours.entries()) {
    assert.ok(l.detour);
    assert.equal(l.id, i + 1);
    assert.ok(l.plate && l.blue);
    const initial = E.createState(l);
    for (const p of [l.blue, ...l.gold, l.exit, l.plate, ...l.guards]) assert.ok(E.route(initial, l.start, p));
    for (const [j, trace] of [window.LadderDetourRoutes[i], noCrystal[i]].entries()) {
      let s = initial;
      for (const c of trace) s = E.step(s, codes[c]);
      assert.equal(s.status, 'won');
      assert.equal(s.rescues, 0);
      assert.equal(s.blue, !j);
      assert.ok(s.gate > 0);
    }
  }
  await visit('ladder-rescue', async (p, hit, shot) => {
    const cmd = name => p.click('[data-command="' + name + '"]');
    const inspect = () => p.evaluate(() => LadderGame.inspect());
    await cmd('start');
    await p.keyboard.press('ArrowRight');
    await p.click('#pause');
    const before = await inspect();
    await cmd('levels');
    await cmd('practice');
    assert.equal(await p.locator('[data-level]').count(), 40);
    await cmd('detour');
    assert.equal(await p.locator('[data-level]').count(), 20);
    await shot('book');
    await p.click('[data-level="1"]');
    assert.equal((await inspect()).practice, true);
    assert.ok(await p.isVisible('#dial'));
    await shot('detour');
    await p.click('#pause');
    await cmd('demo');
    await p.waitForFunction(() => LadderGame.inspect().playback > 3);
    await hit('#take');
    assert.equal((await inspect()).playback, null);
    await p.click('#pause');
    await cmd('returnRun');
    const restored = await inspect();
    assert.equal(restored.practice, false);
    assert.deepEqual(restored.state, before.state);
    assert.deepEqual(restored.completed, before.completed);
    assert.ok(await p.isHidden('#dial'));
  });
});

test('ink-territory · Daily terrain is distinct, connected and replayable, old saves retain their layouts', async () => {
  const E = require(game('ink-territory', 'engine.js'));
  const regions = new Set();
  for (let i = 0; i < 366; i++) {
    const d = new Date(Date.UTC(2028, 0, i + 1)).toISOString().slice(0, 10);
    const s = E.create(E.daily(d)),
      a = E.layout(s),
      base = E.create({ level: s.level, seed: s.seed });
    assert.equal(s.dailyMap, 1);
    assert.ok(!base.dailyMap);
    assert.ok(a.zones.some(z => z.type === 1) && a.zones.some(z => z.type === 2));
    regions.add(JSON.stringify(a.zones));
    assert.equal(a.buds.length, E.layout(base).buds.length);
    assert.deepEqual(E.restart(s), s);
    const open = new Set([s.cells.indexOf(0)]);
    for (const j of open) for (const delta of [-1, 1, 48, -48]) if (s.cells[j + delta] === 0) open.add(j + delta);
    assert.equal(open.size, s.total);
    assert.ok(a.buds.every(b => open.has(b)));
    for (const p of s.enemies)
      for (const q of s.enemies) if (q !== p) assert.ok(Math.hypot(q.x - p.x, q.y - p.y) > 4);
    assert.ok(E.validate(s));
    const saved = E.restore(E.serialize(s));
    assert.deepEqual(E.layout(saved), a);
    for (const g of [s, saved]) {
      E.setArmed(g, true);
      E.move(g, 'up');
      E.advance(g, 0.04);
      E.move(g, 'left');
      E.move(g, 'down');
    }
    assert.deepEqual(s, saved);
    assert.deepEqual(E.restore(E.serialize(base)), base);
    base.dailyMap = 2;
    assert.equal(E.restore(E.serialize(base)), null);
  }
  assert.equal(regions.size, 366);
  await visit(
    'ink-territory',
    async (p, hit, shot) => {
      const sheet = () => p.evaluate(() => probe());
      await p.click('[data-action=daily]');
      const a = await sheet();
      assert.equal(a.dailyMap, 1);
      await shot('daily');
      await p.keyboard.press('ArrowLeft');
      await p.keyboard.press('p');
      await reload(p);
      await p.click('[data-action=daily]');
      assert.equal((await sheet()).player.x, 23);
      await p.keyboard.press('r');
      await p.click('[data-action=confirmYes]');
      const b = await sheet();
      assert.equal(b.player.x, 24);
      assert.deepEqual(a.cells, b.cells);
      assert.equal(a.seed, b.seed);
    },
    {
      route: {
        'game.js': s =>
          s.replace(
            "  resize(); showDialog('welcome');",
            "  window.probe=()=>game;resize(); showDialog('welcome');"
          ),
      },
    }
  );
});

test('bubble-orchard · A matching bank shot earns one graft. Exchanging can clear two groups, with exact undo', async () => {
  const E = require(game('bubble-orchard', 'engine.js'));
  const initial = E.createGame();
  assert.equal(E.shoot(initial, -1.07, true).grafted, false);
  const bank = E.shoot(initial, -1.07);
  assert.ok(bank.trace.bounces && bank.matched.length && bank.state.graft);
  const live = E.restore(bank.state);
  assert.ok(live.graft);
  const dual = E.shoot(live, -0.59, true);
  assert.ok(dual.grafted && !dual.state.graft);
  assert.equal(new Set(dual.matched.map(p => p.color)).size, 2);
  assert.equal(dual.matched.length, 8);
  assert.equal(new Set(dual.matched.map(p => p.r * 10 + p.c)).size, 8);
  assert.equal(dual.state.score - live.score, dual.matched.length * 10 + dual.dropped.length * 20);
  assert.deepEqual(E.undo(dual.state), { ...live, history: null, undos: 1 });
  const same = Array.from({ length: 121 }, (_, i) => E.shoot(live, i * 0.02 - 1.2, true)).find(
    r => r.accepted && r.trace.target?.color === live.current
  );
  assert.ok(same && !same.grafted && same.state.graft);
  assert.equal(E.restore({ ...live, graft: 2 }), null);
  delete initial.graft;
  assert.ok(E.restore(initial));
  await visit('bubble-orchard', async (p, hit, shot) => {
    const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland-bubble-orchard-v1')).game);
    const aim = a => hit('#board', (180 + Math.sin(a) * 163) / 360, (501 - Math.cos(a) * 163) / 540);
    await p.click('#dialog-actions .primary');
    await p.click('.levels button');
    await aim(-1.07);
    await p.waitForSelector('#graft-button:enabled:not([hidden])');
    assert.ok((await saved()).graft);
    await hit('#graft-button');
    assert.equal(await p.getAttribute('#graft-button', 'aria-pressed'), 'true');
    await shot('graft');
    await p.keyboard.press('g');
    await p.keyboard.press('g');
    await aim(-0.59);
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('boopland-bubble-orchard-v1')).game.shots === 2);
    const after = await saved();
    assert.equal(after.removed, dual.state.removed);
    assert.equal(after.graft, false);
    await p.click('#pause-button');
    await p.click('#dialog-actions button:nth-child(2)');
    assert.ok((await saved()).graft);
  });
});

test('corridor-anomalies · rearranged patrols retain all 72 visible changes, archives and old layouts', async () => {
  const slug = 'corridor-anomalies',
    P = require(game(slug, 'patrol.js')),
    S = require(game(slug, 'scene.js'));
  const old = P.read(
    JSON.stringify({
      version: 1,
      run: { seed: 60, actions: ['begin'] },
      active: true,
      errors: [],
      notes: {},
      best: {},
    })
  );
  assert.equal(P.model(P.card(old.run)).layout, undefined);
  assert.deepEqual(P.read(P.save(old)), old);
  const c = P.card(P.create(60)),
    model = P.model(c);
  assert.equal(model.layout, 7);
  assert.deepEqual(c.ids, ['bakery-7', 'bakery-2']);
  assert.deepEqual(S.anchor(model, P.byId[c.ids[0]].region), [247, 304]);
  await visit(slug, async (p, hit, shot) => {
    if (await p.locator('#modal[open]').count()) await hit('#modal-close');
    await hit('#routes');
    await p.locator('#seed').fill('60');
    await p.locator('#seed').press('Enter');
    await hit('#advance');
    await hit('#forward');
    await p.locator('#scene circle[stroke-dasharray="9 6"]').first().waitFor();
    const positions = await p
      .locator('#scene circle[stroke-dasharray="9 6"]')
      .evaluateAll(es => es.map(e => [+e.getAttribute('cx'), +e.getAttribute('cy')]));
    assert.deepEqual(positions, [
      [247, 304],
      [762, 260],
    ]);
    await reload(p);
    await hit('#journal');
    await hit('.tabs [data-action=review]');
    await hit('.mistake');
    assert.deepEqual(
      await p.locator('.comparison svg').evaluateAll(es => es.map(e => e.getAttribute('viewBox'))),
      ['47 184 400 240', '47 184 400 240', '500 140 400 240', '500 140 400 240']
    );
    await shot('notes');
    const result = await p.evaluate(async () => {
      const S = window.CorridorScene,
        P = window.CorridorPatrol;
      const canvas = document.createElement('canvas');
      canvas.width = 450;
      canvas.height = 270;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      async function pixels(m) {
        const img = new Image();
        img.src =
          'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(S.render(m).replace(/<image [^>]+\/>/g, ''));
        await img.decode();
        ctx.drawImage(img, 0, 0, 450, 270);
        return ctx.getImageData(0, 0, 450, 270).data;
      }
      const missed = [],
        gallery = [];
      let checks = 0;
      for (let chapter = 0; chapter < 6; chapter++) {
        const seen = new Set();
        for (let seed = 0; seed < 80 && seen.size < 8; seed++) {
          const c = { chapter, seed, arranged: true, mask: 4095, period: 0, ids: [] };
          const m = P.model(c);
          if (seen.has(m.layout)) continue;
          seen.add(m.layout);
          if (m.layout === 3) gallery.push(S.render(m, { prefix: 'r' + chapter }));
          const ref = await pixels(m);
          for (const a of P.sets[chapter]) {
            const actual = await pixels(P.model({ ...c, ids: [a.id] }));
            const [cx, cy] = S.anchor(m, a.region);
            let changed = 0;
            for (let y = Math.max(0, Math.floor(cy / 2) - 32); y < Math.min(270, cy / 2 + 32); y++)
              for (let x = Math.max(0, Math.floor(cx / 2) - 32); x < Math.min(450, cx / 2 + 32); x++) {
                const i = 4 * (y * 450 + x);
                if (
                  Math.abs(ref[i] - actual[i]) +
                    Math.abs(ref[i + 1] - actual[i + 1]) +
                    Math.abs(ref[i + 2] - actual[i + 2]) >
                  35
                )
                  changed++;
              }
            if (changed < 5) missed.push([chapter, m.layout, a.id, changed]);
            checks++;
          }
        }
      }
      document.querySelector('#modal').close();
      document.body.innerHTML =
        '<div style="position:fixed;inset:0;display:grid;grid-template-columns:1fr 1fr;background:white">' +
        gallery.join('') +
        '</div>';
      return { checks, missed };
    });
    await p.setViewportSize({ width: 1080, height: 980 });
    await shot('gallery');
    assert.deepEqual(result, { checks: 576, missed: [] });
  });
});

test('daqian-poet · matching couplets keeps the first selection on reload and retries only misses', async () => {
  const slug = 'daqian-poet',
    E = require(game(slug, 'engine.js')),
    S = require(game(slug, 'salon.js'));
  const byStart = new Map(),
    seen = new Set();
  for (let seed = 0; seed < 200; seed++) {
    const deck = S.deck('couplets', seed),
      poems = new Set();
    for (let i = 0; i < 6; i++) {
      const c = deck[i];
      assert.equal(c.pairs.length, 3 + Math.floor(i / 2));
      assert.ok(c.options.every((x, i) => x !== i));
      for (const { id, open, close } of c.pairs) {
        assert.ok(!poems.has(id));
        poems.add(id);
        seen.add(open);
        assert.equal(open.length, close.length);
        assert.equal(open.length, i % 2 ? 7 : 5);
        const ls = S.lines(E.byPoem[id]);
        assert.equal(ls[ls.indexOf(open) + 1], close);
      }
    }
  }
  assert.equal(seen.size, 149);
  for (const p of E.poems) {
    const ls = S.lines(p);
    for (let i = 0; i + 1 < ls.length; i += 2) byStart.set(ls[i], ls[i + 1]);
  }
  await visit(slug, async (p, hit, shot) => {
    await hit('#salon');
    await hit('[data-mode=couplets]');
    const choices = p.locator('.couplets button');
    await choices.first().tap();
    await reload(p);
    await hit('#salon');
    await hit('#modal-foot .primary');
    assert.equal(await choices.first().getAttribute('aria-pressed'), 'true');
    await choices.first().tap();
    await hit('[data-action=submit]');
    assert.equal(await p.locator('.couplets .unmatched').count(), 3);
    const solve = async () => {
      const keys = (await p.locator('.couplets span').allTextContents()).map(t =>
        byStart.get(t.replace('，', ''))
      );
      const opts = await choices.allTextContents();
      for (const [i, k] of keys.entries()) {
        if (k === opts[i]) continue;
        const j = opts.indexOf(k);
        assert.ok(j >= 0);
        await choices.nth(i).click();
        await choices.nth(j).click();
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      await hit('[data-action=submit]');
      assert.equal(await p.locator('.source strong').count(), keys.length);
      await hit('[data-action=next]');
    };
    for (let i = 0; i < 6; i++) {
      if (i === 5) await shot('seven');
      await solve();
    }
    assert.equal(await p.locator('.seal-row .stamp').count(), 5);
    await hit('[data-action=retry]');
    await solve();
    assert.equal(await p.locator('.seal-row .stamp').count(), 1);
    assert.equal(await p.locator('[data-action=retry]').count(), 0);
  });
});

test('goddess-wardrobe · three-look editorials enforce continuity and every valid partial shoot can finish', async () => {
  const slug = 'goddess-wardrobe';
  await visit(slug, async (p, hit, shot) => {
    await p.locator('#model:not([aria-busy])').waitFor();
    const tally = await p.evaluate(() => {
      const D = Studio;
      return D.series.map((series, i) => {
        let finished = 0;
        function walk(poses) {
          if (poses.length === 3) {
            finished++;
            return;
          }
          const rules = D.brief(i, poses, D.base);
          function wear(j, s) {
            if (j === rules.length) {
              if (!D.brief(i, poses, s).every(r => r.ok)) throw Error('Bad look');
              walk([...poses, s]);
              return;
            }
            const { slot, allowed } = rules[j],
              choices = allowed || Array.from({ length: D.counts[slot] }, (_, k) => k);
            if (!choices.length) throw Error('Dead end');
            for (const v of choices) wear(j + 1, D.select(s, slot, v));
          }
          wear(0, D.base);
        }
        walk([]);
        return finished;
      });
    });
    assert.ok(tally.every(n => n > 100));
    await hit('nav [data-action=task]');
    await p.locator('.quest img[src]').first().waitFor();
    await shot('campaigns');
    await p.locator('[data-series="0"]').tap();
    await shot('brief');
    const pick = async (k, n) => {
      await p.locator('[data-guide="' + k + '"]').click();
      assert.equal(await p.locator('[data-slot="' + k + '"]').getAttribute('aria-pressed'), 'true');
      const b = p.locator('[data-item="' + n + '"]');
      if ((await b.getAttribute('aria-pressed')) !== 'true') await b.tap();
      await hit('#mission');
    };
    const snap = async () => {
      assert.ok(await p.locator('[data-shoot]').isEnabled());
      await p.locator('[data-shoot]').click();
    };
    await pick('flowers', 0);
    await snap();
    await reload(p);
    await p.locator('#mission').tap();
    assert.match(await p.locator('[data-series="0"]').textContent(), /1\/3/);
    assert.ok(await p.locator('[data-shoot]').isDisabled());
    await pick('dress', 7);
    await pick('flowers', 1);
    await pick('neck', 2);
    assert.ok(await p.locator('[data-shoot]').isDisabled());
    await pick('neck', 0);
    await snap();
    await pick('dress', 8);
    await pick('flowers', 3);
    await snap();
    await p.locator('.proofs button:nth-child(3) img[src]').waitFor();
    await shot('complete');
    await p.locator('[data-retake]').click();
    await snap();
    await p.locator('[data-series="1"]').click();
    for (const [k, n] of [
      [2, 2],
      [0, 0],
      [6, 6],
    ]) {
      await pick('skirt', k);
      await pick('top', n);
      await snap();
    }
    await p.locator('[data-series="2"]').click();
    await pick('bag', 1);
    for (const [k, n] of [
      [2, 0],
      [1, 1],
      [0, 3],
    ]) {
      await pick('pants', k);
      await pick('coat', n);
      await snap();
    }
    await reload(p);
    await p.locator('#mission').tap();
    assert.equal(await p.locator('.series-tabs button').filter({ hasText: '3/3' }).count(), 3);
    await p.locator('[data-task="-1"]').click();
    await hit('nav [data-action=task]');
    await p.locator('[data-task="0"]').click();
    assert.ok(await p.locator('#mission').isVisible());
  });
});

test('hoop-alley · over and under the ribbon are separate, timed routes with live crossings', async () => {
  const slug = 'hoop-alley';
  const fixture = src =>
    src.replace(
      'reset(mode,level,true);new ResizeObserver',
      `
 window.court={
  simulate:function(t,len,delta=0){
   clock=t;
   const h=hoop(t);
   drag={angle:Math.atan2(spawn.y-h.y,h.x-spawn.x)+delta,len,valid:true};
   const b=aim();
   for(let i=1;i<520&&!b.done;i++)advance(b,hoop(t+i*STEP),STEP,t+i*STEP);
   drag=null;
   return b;
  },
  sync:t=>{clock=t;draw()},
  release:()=>{for(let i=0;shot&&i<600;i++)tick();draw();return {...state}},
  state:()=>({...state})
 };
 reset(mode,level,true);new ResizeObserver`
    );
  await visit(
    slug,
    async (p, hit, shot) => {
      await hit('[data-mode="2"]');
      await hit('#gate');
      await p.locator('#view').focus();
      await p.evaluate(() => court.sync(0));
      await shot('gate');
      const samples = async () =>
        p.evaluate(() => {
          const solutions = {};
          for (let i = 0; i < 200; i++) {
            const t = i * 0.027;
            for (const len of window.innerWidth === 390 ? [95] : [30, 65, 95, 130, 160]) {
              const b = court.simulate(t, len);
              if (b.scored) solutions[b.side] = t;
            }
            if (Object.keys(solutions).length === 3) break;
          }
          return solutions;
        });
      const shots = await samples();
      assert.deepEqual(Object.keys(shots), ['0', '1', '2']);
      const fire = async t => {
        await p.evaluate(t => court.sync(t), t);
        await p.keyboard.press('Space');
        return p.evaluate(() => court.release());
      };
      assert.equal((await fire(shots[1])).side, 1);
      assert.equal((await fire(shots[1])).pairs, 0);
      assert.equal((await fire(shots[0])).side, 0);
      assert.equal((await fire(shots[2])).side, 2);
      const win = await fire(shots[1]);
      assert.equal(win.pairs, 1);
      assert.equal(win.hits, 5);
      for (const [width, height] of [
        [960, 490],
        [390, 844],
        [820, 390],
      ]) {
        await p.setViewportSize({ width, height });
        await hit('#scene');
        for (let n = 0; n < 3; n++) {
          const s = await samples();
          assert.deepEqual(Object.keys(s), ['0', '1', '2']);
          await hit('#dist');
        }
        if (height < 400) await shot('landscape');
      }
      await hit('#moving');
      for (let n = 0; n < 3; n++) {
        const clear = await p.evaluate(() => {
          const sides = new Set();
          for (let i = 0; i < 300 && sides.size < 2; i++) {
            for (const len of [28, 60, 105, 163])
              for (const d of [-0.2, -0.14, -0.055, 0, 0.05, 0.14, 0.2]) {
                const b = court.simulate(0.04 * i, len, d);
                if (b.scored && b.side) sides.add(b.side);
              }
          }
          return sides.size;
        });
        assert.equal(clear, 2);
        await hit('#dist');
      }
      await hit('#gate');
      assert.equal(await p.locator('#gate').getAttribute('aria-pressed'), 'false');
    },
    {
      init: () => {
        const request = window.requestAnimationFrame;
        window.requestAnimationFrame = fn => (fn.name === 'frame' ? 0 : request.call(window, fn));
      },
      route: { 'game.js': fixture },
    }
  );
});

test('switchyard · alternate tracks support live optimal dispatch and stable retries', async () => {
  const slug = 'switchyard',
    vm = require('node:vm');
  const { buildYard, shifts, advance } = vm.runInNewContext(
    fs.readFileSync(game(slug, 'yard.js'), 'utf8') + '\n;({buildYard,shifts,advance})'
  );
  let variants = 0;
  for (const [index, [symbols, order]] of shifts.entries()) {
    const initial = buildYard(index),
      base = initial.stops.map(s => s.symbol),
      configurations = new Set();
    for (let variant = 1; variant <= symbols.length * 2; variant++) {
      const y = buildYard(index, order, variant);
      configurations.add(JSON.stringify([y.stops.map(s => s.symbol), y.junctions.map(j => [j.x, j.y])]));
      assert.equal(configurations.size, variant);
      assert.equal(y.order, order);
      assert.equal(y.need, initial.need);
      assert.equal(y.junctions.length + 1, symbols.length);
      assert.deepEqual([...y.stops].map(s => s.symbol).sort(), [...base].sort());
      for (const node of y.junctions)
        for (const rail of y.tracks) {
          if (rail.parent === node || rail.end === node) continue;
          for (const p of rail.points) assert.ok(Math.hypot(p.x - node.x, p.y - node.y) > 64);
        }
      // Exact enumeration over ambiguous platform choices. Apply only one
      // switch bit at each live crossing to reproduce the minimum.
      let best = Infinity,
        plan = [];
      function route(path, bits, cost) {
        if (cost >= best) return;
        if (path.length === order.length) {
          best = cost;
          plan = path;
          return;
        }
        for (const station of y.stops.filter(n => n.symbol === order[path.length])) {
          const after = (bits & ~station.mask) | station.bits;
          const count = (after ^ bits).toString(2).split('1').length - 1;
          route([...path, station], after, cost + count);
        }
      }
      route([], y.initial, 0);
      assert.equal(best, y.par);
      for (let t = 0; t < 3500 && y.good + y.bad < order.length; t++) {
        for (const train of y.trains) {
          if (train.done) continue;
          const rail = train.road.at(-1),
            node = rail.end;
          if (node.symbol || train.distance + y.speed * 0.02 < rail.length) continue;
          const bit = 1 << node.id;
          if ((y.state ^ plan[train.id].bits) & bit) {
            y.taps++;
            y.state ^= bit;
          }
        }
        advance(y, 0.02, () => {});
      }
      assert.equal(y.good, order.length);
      assert.equal(y.taps, best);
      variants++;
    }
  }
  assert.equal(variants, 196);
  await visit(slug, async (p, hit, shot) => {
    await p.evaluate(() => {
      scores[23] = 3;
      loadShift(23);
    });
    await hit('#levels');
    await p.getByRole('button', { name: /改线|Reroute/ }).click();
    assert.equal(await p.locator('#number').textContent(), '24·A');
    const track = () =>
      p.evaluate(() => [yard.order, yard.variant, yard.par, yard.junctions.map(j => [j.x, j.y])]);
    const before = await track();
    await shot('track');
    await hit('#points button:nth-child(2)');
    await hit('#reset');
    assert.deepEqual(await track(), before);
    await hit('#levels');
    await p.getByRole('button', { name: /本班换序|Remix shift/ }).click();
    const after = await track();
    assert.notEqual(after[0], before[0]);
    assert.deepEqual(after[3], before[3]);
    await hit('#levels');
    await p.getByRole('button', { name: /改线|Reroute/ }).click();
    const other = await track();
    assert.equal(other[0], after[0]);
    assert.notDeepEqual(other[3], after[3]);
    await shot('reverse');
  });
});

test('twin-sketch · all sketch changes are visible in ordinary and shared-variant scenes', async () => {
  const slug = 'twin-sketch';
  await visit(slug, async (p, hit, shot) => {
    await hit('#book');
    assert.equal(await p.locator('#pages button').count(), 22);
    for (let i = 18; i < 22; i++) {
      if (i > 18) await hit('#book');
      await p.locator('#pages button').nth(i).click();
      await p.locator('.view img').evaluateAll(async es => Promise.all(es.map(im => im.decode())));
      await shot('page' + i);
      async function saved() {
        return p.evaluate(() =>
          JSON.parse((window.BooplandStorage || localStorage).getItem('boopland.twin-sketch.v1'))
        );
      }
      const st = await saved();
      assert.equal(st.index, i);
      const r = st.rounds[i];
      assert.equal(r.targets.length, 6);
      const spots = await p.evaluate(i => Sketch.make(i).spots, i);
      for (const j of r.targets) await hit('.sheet:first-child .view', spots[j].x / 480, spots[j].y / 360);
      await hit('#again');
      const next = (await saved()).rounds[i];
      assert.ok(next.shared.length > 0 && next.shared.every(id => !next.targets.includes(id)));
      const image = await p.locator('.view img').first().getAttribute('src');
      await reload(p);
      assert.equal(await p.locator('.view img').first().getAttribute('src'), image);
    }
    const { checked, missing } = await p.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const pixels = async (i, ids) => {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Sketch.svg(Sketch.make(i, ids).body));
        await img.decode();
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, 480, 360).data;
      };
      let checked = 0;
      const missing = [];
      for (let i = 0; i < Sketch.count; i++) {
        const { spots } = Sketch.make(i);
        for (const shared of [false, true]) {
          const ids = shared ? spots.map((_, j) => j) : [];
          const ref = await pixels(i, ids);
          for (const [j, { x, y, rx, ry }] of spots.entries()) {
            const m = await pixels(i, shared ? ids.filter(id => id !== j) : [j]);
            let changed = 0;
            for (let a = y - ry; a < y + ry; a++)
              for (let b = x - rx; b < x + rx; b++) {
                if (a < 0 || a >= 360 || b < 0 || b >= 480 || Math.hypot((b - x) / rx, (a - y) / ry) > 1) continue;
                const k = (a * 480 + b) * 4;
                if (
                  Math.abs(ref[k] - m[k]) + Math.abs(ref[k + 1] - m[k + 1]) + Math.abs(ref[k + 2] - m[k + 2]) >
                  35
                )
                  changed++;
              }
            checked++;
            if (changed < 35) missing.push({ i, j, shared, changed });
          }
        }
      }
      return { checked, missing };
    });
    assert.deepEqual(missing, []);
    assert.equal(checked, 406);
  });
});

test('dolphin-bay · linked gates accept either line, preserve next launches, and charge one miss', async () => {
  const slug = 'dolphin-bay',
    vm = require('node:vm');
  const C = vm.runInNewContext(fs.readFileSync(game(slug, 'course.js'), 'utf8') + ';BayCourse');
  const jump = (s, b) => {
    C.press(s);
    until(s, b.release);
    C.release(s);
  };
  function until(s, t) {
    while (!s.finished && s.t < t - 0.00001) C.advance(s, Math.min(t - s.t, 1 / 240), () => {});
  }
  for (let index = 0; index < 18; index++) {
    const s = C.create(index);
    for (const b of s.steps) {
      until(s, b.start);
      jump(s, b);
      if (b.tuck) {
        until(s, b.tuck);
        C.press(s);
      }
    }
    until(s, s.cursor + 2);
    assert.equal(C.stars(s), 3, 'course ' + index);
  }
  for (const quick of [true, false]) {
    const s = C.create(-1);
    jump(s, s.steps[0]);
    const b = s.steps[1];
    for (const beat of quick ? b.split.short : [b]) {
      until(s, beat.start);
      jump(s, beat);
    }
    until(s, s.steps[2].start);
    assert.equal(s.taken, 3);
    assert.equal(s.misses, 0);
    assert.equal(s.lives, 3);
    assert.equal(s.chain, 3);
    assert.equal(b.split.side, quick ? 'quick' : 'deep');
    assert.ok(!s.flight);
    jump(s, s.steps[2]);
    until(s, s.steps[3].start);
    assert.equal(s.taken, 4);
  }
  const fail = C.create(-1);
  jump(fail, fail.steps[0]);
  until(fail, fail.steps[1].start + 0.75);
  assert.equal(fail.taken, 1);
  assert.equal(fail.misses, 1);
  assert.equal(fail.lives, 2);
  const hook = src =>
    src.replace(
      '  function down(id){',
      `
    window.stepTo=t=>{while(s.t<t-.000001&&!s.finished)course.advance(s,Math.min(1/240,t-s.t),event);cue();draw();};
    window.run=()=>s;
    function down(id){`
    );
  await visit(
    slug,
    async (p, hit, shot) => {
      await hit('#infinite');
      await p.locator('#sea').focus();
      const step = async t => p.evaluate(t => window.stepTo(t), t);
      const first = await p.evaluate(() => run().steps[0].release);
      const at = await p.evaluate(() => run().steps[1].start);
      await p.keyboard.down('Space');
      await step(first);
      await p.keyboard.up('Space');
      await step(at - 0.47);
      await shot('both');
      assert.match(await p.locator('#cue').textContent(), /深潜|deep dive/);
      for (const time of [at, at + 1.26]) {
        await step(time);
        await p.keyboard.down('Space');
        await step(time + 0.145);
        await p.keyboard.up('Space');
        await step(time + 0.67);
      }
      await shot('quick');
      assert.equal(await p.locator('#caught').textContent(), '3');
      await hit('#info');
      await hit('#close');
      assert.ok(await p.locator('#shade').isHidden());
    },
    {
      route: { 'game.js': hook },
      init: () => {
        const request = window.requestAnimationFrame;
        window.requestAnimationFrame = fn => (fn.name === 'frame' ? 0 : request.call(window, fn));
      },
    }
  );
});

test('kitten-crane · all static trays and pairings can be cleared in six grabs, partner persists after reload', async () => {
  const C = eval(fs.readFileSync(game('kitten-crane', 'physics.js'), 'utf8') + ';Crane');
  function pairings(ids) {
    if (!ids.length) return [[]];
    return ids
      .slice(1)
      .flatMap(x => pairings(ids.slice(1).filter(n => n !== x)).map(other => [ids[0], x, ...other]));
  }
  function settle(s, count, phase) {
    for (let i = 0; i < count; i++) {
      C.tick(s);
      if (phase && s.phase !== phase) break;
    }
  }
  function cast(s, id) {
    const p = s.toys.find(p => p.id === id);
    if (!p) return null;
    const x = C.pivot(p);
    const candidates = [0, -3, 3, -6, 6, -10, 10, -14, 14].map(offset => C.clamp(x + offset, 80, 523));
    const pick = candidates.find(x => C.first(s, x)?.id === id);
    if (pick == null) return null;
    C.move(s, pick);
    settle(s, 238);
    C.action(s);
    for (let i = 0; i < 300 && s.phase !== 'aim' && s.phase !== 'carry'; i++) C.tick(s);
    if (s.phase !== 'carry' || s.hold.id !== id) return null;
    C.move(s, 101);
    settle(s, 266);
    if (s.phase !== 'carry' || C.dropX(s) > C.lip - 12) return null;
    C.action(s);
    for (let i = 0; i < 260 && s.phase !== 'aim' && s.phase !== 'end'; i++) C.tick(s);
    if (s.won.at(-1) !== id) return null;
    settle(s, 120);
    return s;
  }
  function solve(s) {
    if (s.result) return s.result === 'clear' ? s.won : null;
    for (let p of s.toys.slice().sort((a, b) => a.y - b.y)) {
      if (C.eligible(s, p.id)) {
        const next = cast(structuredClone(s), p.id);
        if (!next) continue;
        const result = solve(next);
        if (result) return result;
      }
    }
  }

  let count = 0;
  for (let rack = 0; rack < 4; rack++) {
    for (const pairs of pairings(C.layouts[0][rack])) {
      const seq = solve(C.make(0, -1, rack, pairs));
      assert.equal(seq.length, 6);
      count++;
      for (let j = 0; j < 6; j += 2) assert.equal(C.partner(pairs, seq[j]), seq[j + 1]);
    }
  }
  assert.equal(count, 60);
  const s = C.make(0, -1, 0, C.layouts[0][0]);
  cast(s, 0);
  assert.equal(C.waiting(s), 1);
  assert.ok(cast(s, 3));
  assert.equal(s.result, 'lost');
  assert.equal(s.tip, 'wrong');
  await visit('kitten-crane', async (p, hit, shot) => {
    await hit('#choose');
    await p.locator('.pairs').click();
    await shot('pairs');
    assert.equal(await p.locator('.partners').count(), 3);
    await p.locator('#body .primary').click();
    await p.locator('#act').click();
    await p.waitForFunction(() => document.querySelector('#act').classList.contains('drop'));
    await p.locator('#glass').focus();
    await p.keyboard.press('Home');
    await p.waitForFunction(() => /这里|Let go here/.test(document.querySelector('#hint').textContent));
    await p.locator('#act').click();
    await p.waitForFunction(
      () => !document.querySelector('#act').disabled && !document.querySelector('#act').classList.contains('drop')
    );
    await reload(p);
    await p.locator('#goal button').tap();
    assert.equal(await p.locator('.partners .delivered').count(), 1);
    assert.equal(await p.locator('.partners .due').count(), 1);
    await shot('due');
    await p.locator('#body .primary').click();
    await shot('table');
  });
});

test('popcorn-pot · redirect freezes only during selection and conserves speed, energy and sparks', async () => {
  const slug = 'popcorn-pot',
    script = fs.readFileSync(game(slug, 'game.js'), 'utf8').replace(
      'return game;',
      `
    game.read=()=>({grains,flying,jar,steer,deflected,busy,combo});
    return game;`
    );
  let cfg;
  Function(
    'JoyPlay',
    script
  )({
    mount: s => {
      cfg = s;
    },
    tone() {},
    chime() {},
    add() {},
    end() {},
    TAU: 2 * Math.PI,
    clamp: (x, a, b) => Math.max(a, Math.min(b, x)),
  });
  function run(angle) {
    let seed = 42;
    const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const game = cfg.create(2, rnd, true);
    game.down(210, 234);
    game.up(210, 234);
    for (let i = 0; i < 14; i++) game.update(1 / 120);
    const first = game.read().flying[0],
      saved = { ...first };
    assert.ok(saved.energy > 0);
    if (angle !== undefined) {
      game.down(first.x, first.y);
      game.move(first.x + 60 * Math.cos(angle), first.y + 60 * Math.sin(angle));
      for (let i = 0; i < 50; i++) game.update(1 / 120);
      assert.deepEqual(first, saved);
      if (angle === null) {
        game.cancel();
        assert.deepEqual(first, saved);
        assert.equal(game.read().deflected, false);
      } else {
        game.up(first.x + 60 * Math.cos(angle), first.y + 60 * Math.sin(angle));
        assert.equal(game.left, 5);
        assert.equal(game.read().deflected, true);
        assert.ok(Math.abs(first.vx - 347 * Math.cos(angle)) < 1e-8);
        assert.equal(first.energy, saved.energy);
        const next = { ...first };
        game.down(first.x, first.y);
        game.up(first.x + 30, first.y + 14);
        assert.deepEqual(first, next);
      }
    }
    for (let i = 0; i < 600; i++) game.update(1 / 120);
    assert.equal(game.read().busy, false);
    return game.read().grains.map(o => [o.x, o.y]);
  }
  assert.deepEqual(run(), run(null));
  assert.ok(new Set([0, 1, 2, 3, 4, 5].map(a => JSON.stringify(run(a)))).size >= 3);
  const hook = src =>
    src.replace(
      'return game;',
      `
    window.pan=()=>({grains,flying,jar,steer,deflected,busy,combo,game});
    return game;`
    );
  await visit(
    slug,
    async (p, hit, shot) => {
      const play = p.locator('#play'),
        area = await play.boundingBox();
      await play.tap({ position: { x: area.width * 0.5, y: (area.height * 234) / 540 } });
      await p.waitForFunction(() => pan().busy);
      await play.focus();
      await p.keyboard.press('Space');
      await p.waitForFunction(() => !!pan().steer?.p);
      await p.keyboard.press('ArrowRight');
      await shot('aim');
      await p.keyboard.press('Space');
      assert.equal(await p.evaluate(() => pan().deflected), true);
      assert.equal(await p.evaluate(() => pan().game.left), 5);
      await p.waitForFunction(() => !pan().busy);
      await hit('#help');
      await shot('help');
      await p.tap('#actions button:first-child');
      assert.equal(await p.isVisible('#overlay'), false);
      const b = await p.locator('#play').boundingBox(),
        cdp = await p.context().newCDPSession(p);
      const x = b.x + b.width * 0.5,
        y = b.y + (b.height * 234) / 540;
      const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
      await hit('#play', 0.5, 234 / 540);
      await p.waitForFunction(() => pan().busy);
      await touch('touchStart', [{ x, y }]);
      await p.waitForFunction(() => !!pan().steer?.p);
      await touch('touchMove', [{ x: x + 54, y: y + 25 }]);
      const before = await p.evaluate(() => pan().steer.angle);
      assert.ok(Math.abs(before - Math.atan2(25, 54)) < 0.05);
      await shot('drag');
      await touch('touchEnd', []);
      assert.deepEqual(await p.evaluate(() => [pan().deflected, pan().game.left]), [true, 4]);
    },
    { route: { 'game.js': hook } }
  );
});
