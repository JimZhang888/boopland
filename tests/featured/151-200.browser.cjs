'use strict';
// Run with node --test tests/featured/151-200.browser.cjs (PLAYWRIGHT_CORE and CHROME_CHANNEL optional).
// Serve only local assets from a fresh intercepted origin. Test probes are added to
// in-memory script responses so the production games do not publish QA hooks.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const root = path.resolve(__dirname, '../..');
const { launch, output, waitForGame } = require(path.join(root, 'tests/gameplay/suite.cjs'));
const base = 'http://127.0.0.1',
  types = {
    html: 'text/html',
    css: 'text/css',
    js: 'application/javascript',
    webp: 'image/webp',
    jpg: 'image/jpeg',
    png: 'image/png',
    svg: 'image/svg+xml',
    woff2: 'font/woff2',
    json: 'application/json',
    mp3: 'audio/mpeg',
  };
let chrome;
before(async () => {
  chrome = await launch();
});
after(async () => {
  await chrome?.close();
});
const actionHook = (state) => ({
  'game.js': (src) => {
    const i = src.lastIndexOf('return {');
    assert(i > 0);
    return src.slice(0, i) + 'globalThis.probe=()=>({' + state + '});' + src.slice(i);
  },
});
const hook = (marker, expr, file = 'game.js') => ({
  [file]: (src) => {
    const i = src.lastIndexOf(marker);
    assert(i >= 0, marker);
    return src.slice(0, i) + 'globalThis.probe=()=>({' + expr + '});\n' + src.slice(i);
  },
});
function play(slug, edits, run) {
  test(slug, async () => {
    const c = await chrome.newContext({
      hasTouch: true,
      locale: 'zh-CN',
      reducedMotion: 'reduce',
      viewport: { width: 390, height: 844 },
    });
    const dir = '/games/' + slug + '/',
      errors = [],
      p = await c.newPage();
    c.on('weberror', (e) => errors.push(e.error().stack));
    p.setDefaultTimeout(8000);
    p.setDefaultNavigationTimeout(30000);
    await c.route('**/*', (r) => {
      const u = new URL(r.request().url()),
        rel = decodeURIComponent(u.pathname),
        file = path.resolve(root, '.' + rel);
      if (
        u.origin !== base ||
        !file.startsWith(root + path.sep) ||
        !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
      ) {
        if (rel !== '/favicon.ico') errors.push('missing ' + rel);
        return r.fulfill({ status: 404, body: '' });
      }
      const fn = rel.startsWith(dir) ? edits[rel.slice(dir.length)] : null;
      return r.fulfill({
        contentType: types[path.extname(file).slice(1)] || 'application/octet-stream',
        ...(fn ? { body: fn(fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n')) } : { path: file }),
      });
    });
    const point = async (x, y, w, h, sel = 'canvas') => {
      const b = await p.locator(sel).first().boundingBox();
      return [b.x + (b.width * x) / w, b.y + (b.height * y) / h];
    };
    const tap = async (s) => p.locator(s).tap();
    const click = async (s) => p.locator(s).click();
    const draw = async (...args) => p.mouse.move(...(await point(...args)));
    const touch = await c.newCDPSession(p);
    const finger = async (type, ...args) => {
      const [x, y] = args.length ? await point(...args) : [];
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touch' + type,
        touchPoints: args.length ? [{ x, y, id: 1 }] : [],
      });
    };
    const ink = async (n) => {
      await tap('[data-choice="' + n + '"]');
      await p.waitForSelector('#stage[aria-busy=false]');
    };
    const box = async (w, h) => {
      await p.setViewportSize({ width: w, height: h });
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
      const size = await p.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]);
      assert.ok(size[0] <= w + 1 && size[1] <= h + 1, [w, h, size].join(' / '));
    };
    const snap = async (tag = 'play') => {
      if (output)
        await p.screenshot({ path: path.join(output, slug + '-' + tag + '.png'), animations: 'disabled' });
    };
    const ready = async () => waitForGame(p);
    const reload = async () => {
      await p.reload();
      await ready();
    };
    const read = () => p.evaluate(() => probe());
    const get = (k) => p.evaluate((k) => localStorage.getItem(k), k);
    const url = base + dir + 'index.html?lang=zh-CN';
    // Games without data-random-start intentionally retain their normal save.
    const ordinary = async (key, act = async () => {}) => {
      const before = await get(key);
      assert(before);
      await p.goto(url + '&random=1');
      await ready();
      assert(await p.evaluate(() => !window.BooplandFeed && !document.querySelector('[data-random-start]')));
      assert.equal(await get(key), before);
      await act();
      const after = await get(key);
      await reload();
      assert.equal(await get(key), after);
      await p.goto(url);
      await ready();
      assert.equal(await get(key), after);
    };
    const isolate = async (key, act = async () => {}, normalize = (value) => value) => {
      const saved = await get(key);
      assert(saved, 'missing save ' + key);
      await p.goto(url + '&random=1');
      await ready();
      await act();
      await reload();
      await p.goto(url);
      await ready();
      assert.deepEqual(normalize(await get(key)), normalize(saved), 'feed must not replace progress');
    };
    try {
      await p.goto(url);
      await ready();
      await run({
        p,
        c,
        read,
        ink,
        snap,
        box,
        tap,
        click,
        point,
        draw,
        finger,
        reload,
        isolate,
        ordinary,
        get,
        ready,
      });
      assert.deepEqual(errors, []);
    } catch (e) {
      await snap('failure').catch(() => {});
      if (errors.length) console.error(errors);
      throw e;
    } finally {
      await c.close();
    }
  });
}

play(
  'pole-raft',
  actionHook('peg,x,s,vx,plants'),
  async ({ p, read, tap, click, finger, box, snap, reload, isolate }) => {
    await tap('#go');
    await finger('Start', 318, 350, 460, 530);
    await finger('Move', 318, 264, 460, 530);
    await p.waitForFunction(() => probe().peg?.r < probe().peg.neutral - 4);
    const a = await read();
    assert.equal(a.plants, 1);
    await snap();
    await finger('End');
    assert.equal((await read()).peg, null);
    await click('#levels');
    await click('.levelGrid button:nth-child(2)');
    await reload();
    assert.match(await p.locator('#levels').textContent(), /02/);
    await box(1280, 720);
    await click('#go');
    await p.keyboard.down('ArrowLeft');
    await p.keyboard.down('ArrowDown');
    await p.waitForFunction(() => probe().peg?.r > probe().peg.neutral + 3);
    await p.keyboard.up('ArrowDown');
    await p.keyboard.up('ArrowLeft');
    assert((await read()).vx < 0);
    await isolate('pole-raft.v1', async () => {
      await click('#go');
    });
  },
);

play('borrowed-morning', {}, async ({ p, ink, tap, click, box, snap, reload, isolate, get }) => {
  await tap('#levels');
  await tap('[data-idx="4"]');
  for (const n of [1, 1, 2]) await ink(n);
  await snap();
  await ink(11);
  assert.equal(await p.locator('[data-choice="12"]').count(), 0);
  await reload();
  await tap('#undo');
  await tap('#redo');
  assert.deepEqual(JSON.parse(await get('ink:borrowed-morning:1')).drafts[4].moves, [1, 1, 2, 11]);
  await box(568, 320);
  await click('#undo');
  await click('[data-choice="12"]');
  await p.waitForSelector('#stage[aria-busy=false]');
  assert.deepEqual(JSON.parse(await get('ink:borrowed-morning:1')).drafts[4].moves, [1, 1, 2, 12]);
  await box(768, 1024);
  await isolate('ink:borrowed-morning:1', async () => {
    await ink(1);
  });
});

play(
  'shadow-carousel',
  hook('return {\n      init:', 'S,p0:pos(0,S.tick),p1:pos(0,S.tick+1),moon:pos(1,S.tick+1)'),
  async ({ p, tap, read, box, snap, reload, isolate }) => {
    const a = await read();
    await tap('#extras button:nth-child(4)');
    const b = await read();
    assert.equal(a.p0, b.p0);
    assert.notEqual(a.p1, b.p1);
    assert.equal(a.moon, b.moon);
    await snap();
    await reload();
    assert.equal((await read()).S.pivot, 0);
    await tap('#undo');
    assert.equal((await read()).S.pivot, a.S.pivot);
    await tap('#redo');
    assert.equal((await read()).S.pivot, 0);
    await box(568, 320);
    await snap('wide');
    await p.keyboard.press('r');
    assert.equal((await read()).S.pivot, null);
    await box(1280, 720);
    await p.keyboard.press('ArrowUp');
    await p.keyboard.press('r');
    assert.equal((await read()).S.pivot, 1);
    await isolate('boopland:shadow-carousel:v1', async () => tap('#extras button:nth-child(4)'));
  },
);
play('stamp-rivals', {}, async ({ p, ink, box, snap, click, get, reload, isolate }) => {
  const k = 'ink:stamp-rivals:1';
  const saved = await get(k);
  await ink(1);
  await ink('test');
  await ink(11);
  await ink('test');
  await snap();
  assert.equal(await p.locator('[data-choice="ok"]').count(), 0);
  assert.equal(await get(k), saved);
  await ink('rewind');
  await ink('rewind');
  await box(1280, 720);
  await click('[data-choice="ok"]');
  await p.waitForSelector('#stage[aria-busy=false]');
  await reload();
  assert.equal(JSON.parse(await get(k)).drafts[0].moves[0], 1);
  await isolate(k, async () => {
    await ink(1);
    await ink('test');
  });
});
play('scent-trail', {}, async ({ p, ink, get, box, snap, reload, isolate, click }) => {
  const k = 'ink:scent-trail:1';
  await ink(13);
  await snap();
  assert.match(await p.locator('#note').textContent(), /0 \/ 3 → 2 \/ 1/);
  await ink('go');
  assert.deepEqual(JSON.parse(await get(k)).drafts[0].moves, [13]);
  await reload();
  await box(568, 320);
  await click('#undo');
  await click('[data-choice="14"]');
  assert.match(await p.locator('#note').textContent(), /0 \/ 4 → 2 \/ 2/);
  await click('#undo');
  await click('#redo');
  await isolate(k, async () => ink('go'));
});

play(
  'icing-orbit',
  hook('return {\n      init:', 'S,shaping:!!U.shape,hold:!!U.hold'),
  async ({ p, tap, finger, read, snap, box, reload, isolate }) => {
    await finger('Start', 354, 215, 480, 460);
    await p.waitForFunction(() => probe().S.lines[0]?.dots.length > 17);
    await finger('End');
    const a = await read();
    await tap('#extras button:nth-child(4)');
    assert((await read()).shaping);
    await finger('Start', 354, 215, 480, 460);
    await finger('Move', 389, 215, 480, 460);
    await finger('End');
    const b = await read();
    assert.equal(b.S.lines.length, 1);
    assert(b.S.lines[0].dots.at(-1)[1] > 140);
    await snap();
    await reload();
    assert.deepEqual((await read()).S, b.S);
    await tap('#undo');
    assert.deepEqual((await read()).S, a.S);
    await tap('#redo');
    await box(568, 320);
    await p.keyboard.press('e');
    await p.keyboard.press('ArrowDown');
    assert((await read()).S.lines[0].dots[0][1] < b.S.lines[0].dots[0][1]);
    await isolate('boopland:icing-orbit:v1', async () => tap('#extras button:nth-child(1)'));
  },
);
play(
  'split-rides',
  actionHook('feet,spring,life,reach,now,moves,a:car(0,0),b:car(1,1),tension'),
  async ({ p, tap, read, point, click, snap, box, reload, isolate }) => {
    await tap('#go');
    let { a } = await read();
    await p.touchscreen.tap(...(await point(a.x, a.y + 15, 460, 530)));
    await p.waitForFunction(() => probe().spring === 1);
    await snap();
    await p.waitForFunction(
      () => {
        let { b, a, reach } = probe();
        return Math.hypot(b.x - a.x - 34, 104) > reach + 9;
      },
      {},
      { timeout: 12000 },
    );
    let { b } = await read();
    await p.touchscreen.tap(...(await point(b.x, b.y + 13, 460, 530)));
    assert.equal((await read()).spring, 0);
    await p.keyboard.press('ArrowDown');
    const r = await read();
    assert(r.feet.every((f) => f.i === 1 && f.j === 1));
    assert.equal(r.life, 3);
    await box(1280, 720);
    await click('#levels');
    await click('.levelGrid button:nth-child(3)');
    await reload();
    assert.match(await p.locator('#levels').textContent(), /03/);
    await isolate('split-rides.v1', async () => click('#go'));
  },
);
play('pudding-split', {}, async ({ p, tap, read, click, box, get, reload, snap, finger, isolate }) => {
  const k = 'boopland:pudding-split:1';
  await tap('#board [data-a="cut2"]');
  await snap();
  await tap('#board [data-a="pusharight"]');
  assert.deepEqual(JSON.parse(await get(k)).moves, ['cut2', 'bright', 'aright']);
  await reload();
  await box(568, 320);
  await click('#undo');
  await click('#undo');
  await p.locator('[data-stack="0"]').first().click();
  await p.keyboard.press('ArrowRight');
  assert.deepEqual(JSON.parse(await get(k)).moves, ['cut2', 'bright', 'aright']);
  await box(390, 844);
  const b = await p.locator('[data-stack="1"]').first().boundingBox();
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.down();
  await p.mouse.move(b.x - b.width / 2, b.y + b.height / 2, { steps: 5 });
  assert(await p.locator('[data-ghost]').count());
  await p.mouse.up();
  assert.deepEqual(JSON.parse(await get(k)).moves.slice(-2), ['aleft', 'bleft']);
  await isolate(k, async () => tap('#board [data-a="cut1"]'));
});
play(
  'arrow-ascent',
  actionHook('hero,arrows,jump,shot,n,life'),
  async ({ p, point, read, tap, box, snap, isolate }) => {
    await tap('#levels');
    await tap('.levelGrid button:nth-child(2)');
    await tap('#go');
    const at = async (x, y) => p.touchscreen.tap(...(await point(x, y, 460, 530)));
    await at(424, 326);
    await p.waitForFunction(() => probe().arrows.length === 1);
    await at(339, 326);
    await at(36, 229);
    assert((await read()).jump?.next);
    await snap();
    await p.waitForFunction(() => probe().arrows.length === 2);
    const { hero, n } = await read();
    assert(Math.abs(hero.h - 97) < 2);
    assert.equal(n, 2);
    await box(1280, 720);
    await p.keyboard.press('Space');
    await p.waitForFunction(() => probe().hero.h > 190);
    await isolate('arrow-ascent.v1', async () => tap('#go'));
  },
);
play(
  'snowglobe-studio',
  hook('return {\n      init:', 'S,result:U.result'),
  async ({ p, tap, read, snap, finger, point, box, reload, isolate }) => {
    await tap('#main');
    const old = await read();
    await finger('Start', 28, 220, 480, 460);
    await finger('Move', 28, 277, 480, 460);
    await finger('End');
    const a = await read();
    assert.equal(a.S.vent, 1);
    assert.equal(a.S.ventY, 280);
    await tap('#main');
    const b = await read();
    assert.notDeepEqual(b.result, old.result);
    await snap();
    await reload();
    assert.deepEqual((await read()).result, b.result);
    await box(1280, 720);
    await p.keyboard.press('c');
    assert.deepEqual((await read()).result, old.result);
    await p.keyboard.press('v');
    await p.keyboard.press('ArrowUp');
    assert.equal((await read()).S.ventY, 210);
    await isolate('boopland:snowglobe-studio:v1', async () => tap('#main'));
  },
);

play(
  'lantern-shoal',
  actionHook('hunter,player,burst,id,load'),
  async ({ p, read, click, finger, box, snap, reload, isolate }) => {
    await click('#levels');
    await click('.levelGrid button:nth-child(2)');
    await reload();
    assert.match(await p.locator('#levels').textContent(), /02/);
    await click('#go');
    await finger('Start', 230, 344, 460, 530);
    await p.waitForFunction(() => probe().hunter.aim > probe().load * 0.55);
    await finger('Move', 351, 344, 460, 530);
    await finger('End');
    const a = await read();
    assert(a.id === null && a.burst > 0 && a.hunter.mode === 'dash' && a.hunter.tx < a.player.tx - 80);
    await p.waitForFunction(() => probe().player.x > probe().hunter.tx + 60);
    await snap();
    await box(568, 320);
    await isolate('lantern-shoal.v1', async () => {
      await click('#go');
    });
  },
);
play(
  'wool-disguise',
  actionHook('run,walk,sneak,parts,player'),
  async ({ p, read, click, finger, box, snap, reload, isolate }) => {
    await click('#levels');
    await click('.levelGrid button:nth-child(2)');
    await reload();
    assert.match(await p.locator('#levels').textContent(), /02/);
    await click('#go');
    await p.waitForFunction(() => !probe().run);
    await finger('Start', 129, 295, 460, 530);
    await finger('Move', 300, 295, 460, 530);
    await p.waitForFunction(() => probe().sneak && probe().player.x > 136);
    assert.equal((await read()).parts[1], 0);
    await snap();
    await finger('End');
    await box(1280, 720);
    await p.keyboard.down('l');
    await p.keyboard.down('ArrowDown');
    await p.waitForFunction(() => probe().sneak && probe().player.y > 300);
    await p.keyboard.up('l');
    await p.waitForFunction(() => !probe().sneak && probe().walk);
    await p.keyboard.up('ArrowDown');
    await isolate('wool-disguise.v1', async () => {
      await click('#go');
    });
  },
);

play(
  'umbrella-class',
  hook('const start = feed', 'state,live:surviving(l,state),done:complete(),draft'),
  async ({ p, read, tap, click, box, snap, reload, isolate }) => {
    const press = (key) => tap('[data-do="' + key + '"]');
    await press('craft');
    await press('trait4');
    assert(await p.locator('[data-do=teachCard]').isDisabled());
    await press('trait16');
    assert.equal((await read()).draft, 16);
    await snap();
    await press('teachCard');
    assert.deepEqual((await read()).live, [6]);
    await reload();
    assert.deepEqual((await read()).state.picks, [64]);
    await box(568, 320);
    await click('[data-do=craft]');
    await snap('landscape');
    await click('[data-do=remove]');
    assert.deepEqual((await read()).state.picks, []);
    await click('#undo');
    assert.deepEqual((await read()).state.picks, [64]);
    await click('[data-a=a2]');
    await snap('made');
    await click('[data-do=go]');
    assert((await read()).done);
    await isolate('boopland-umbrella-class-1', async () => {
      await click('[data-a=a0]');
    });
  },
);

play(
  'rule-stickers',
  hook('const start = feed', 'state,done:complete()'),
  async ({ p, read, tap, click, box, snap, reload, isolate }) => {
    const slot = (i) => tap('[data-a="a' + i + '"]'),
      go = () => tap('[data-do=go]');
    await slot(0);
    await go();
    await slot(1);
    await slot(1);
    assert((await read()).state.sticker.peel);
    await snap();
    await reload();
    assert((await read()).state.sticker.peel);
    await slot(1);
    assert(!(await read()).state.sticker.peel);
    await click('#undo');
    await go();
    const s = (await read()).state;
    assert(s.used && s.air === 0 && s.keys === 1);
    await box(568, 320);
    await p.keyboard.press('2');
    await click('[data-do=go]');
    assert((await read()).done);
    await isolate('boopland-rule-stickers-1', async () => {
      await slot(0);
    });
  },
);

play(
  'ripple-pier',
  actionHook('boats,waves,total,aim'),
  async ({ p, read, click, finger, box, snap, reload, isolate }) => {
    await click('#levels');
    await click('.levelGrid button:nth-child(7)');
    await reload();
    assert.match(await p.locator('#levels').textContent(), /07/);
    await click('#go');
    const [b, o] = (await read()).boats;
    await finger('Start', b.x, b.y, 460, 530);
    await finger('Move', b.x - 51, b.y + 22, 460, 530);
    await snap();
    assert((await read()).aim.from);
    await finger('End');
    await p.waitForFunction(() => probe().boats[0].vx > 12);
    const s = await read();
    assert(s.waves[0].angle < 0 && s.total === 1 && s.boats[1].x === o.x);
    await click('#act');
    assert.equal((await read()).boats[0].x, b.x);
    await box(568, 320);
    await isolate('ripple-pier.v1', async () => {
      await click('#go');
    });
  },
);

play('hero-credit', {}, async ({ p, ink, read, get, tap, click, box, snap, reload, isolate }) => {
  const key = 'ink:hero-credit:1';
  const schedule = async () => {
    for (const n of [0, 41, 10, 11, 12]) await ink(n);
  };
  await schedule();
  await snap();
  await ink('clear');
  await ink(0);
  assert.match(await p.locator('#note').textContent(), /冲突/);
  await schedule();
  await ink('clear');
  await ink('ok');
  await reload();
  assert.deepEqual(JSON.parse(await get(key)).drafts[0].moves, [57]);
  assert.match(await p.locator('#note').textContent(), /昨天/);
  await box(568, 320);
  await click('[data-choice="2"]');
  await snap('revise');
  await click('[data-choice="ok"]');
  await p.waitForSelector('#stage[aria-busy=false]');
  assert.deepEqual(JSON.parse(await get(key)).drafts[0].moves, [57, 3]);
  await tap('#undo');
  assert.match(await p.locator('#note').textContent(), /昨天/);
  await tap('#redo');
  await isolate(key, async () => {
    await ink('ok');
  });
});

const paintHook = (expr) => hook('return {\n      cursor:', expr);
play(
  'rain-wash',
  paintHook('S,ink:A.paint[33*M.w+38],amount:A.paint.reduce((a,b)=>a+b,0),running:!!U.replay'),
  async ({ p, read, tap, finger, box, snap, reload, isolate }) => {
    await tap('#extras button:first-child');
    assert((await read()).S.paused);
    const brush = async (x, to) => {
      await finger('Start', x, 150, 620, 540);
      await finger('Move', to, 150, 620, 540);
      await finger('End');
    };
    await brush(90, 332);
    await p.keyboard.press('3');
    await finger('Start', 110, 150, 620, 540);
    await finger('Move', 260, 150, 620, 540);
    const before = await read();
    await finger('Move', 192, 150, 620, 540);
    await finger('End');
    await snap();
    const a = await read();
    assert(a.S.ops.at(-1)[3] === 1 && a.ink > 0 && Math.abs(a.amount - before.amount) < 1e-4);
    await reload();
    assert.equal((await read()).ink, a.ink);
    await tap('#undo');
    assert.equal((await read()).ink, 0);
    await tap('#redo');
    assert.equal((await read()).ink, a.ink);
    await box(568, 320);
    await tap('#extras button:nth-child(2)');
    await p.waitForFunction(() => !probe().running);
    assert.equal((await read()).ink, a.ink);
    await isolate('boopland:rain-wash:v1', () => brush(90, 256));
  },
);

play(
  'lantern-rover',
  hook('return {\n      key(k)', 'S,U'),
  async ({ p, read, tap, finger, box, snap, reload, isolate }) => {
    await tap('#extras button:first-child');
    await tap('#extras button:first-child');
    const a = await read(),
      f = a.U.path[1],
      x = 52 + 66 * (f.n % 7),
      y = 42 + 65 * Math.floor(f.n / 7);
    assert(f.id >= 0);
    await finger('Start', x, y, 620, 540);
    await finger('Move', x, y + (y > 260 ? -62 : 62), 620, 540);
    await snap();
    await finger('End');
    const b = await read();
    assert.notDeepEqual(a.S.rules, b.S.rules);
    assert.equal(b.U.index, 1);
    assert.equal(b.U.path[1].d, y > 260 ? 3 : 1);
    await p.keyboard.press('d');
    assert.deepEqual((await read()).S.rules, a.S.rules);
    await tap('#undo');
    await reload();
    assert.deepEqual((await read()).S.rules, b.S.rules);
    await box(568, 320);
    await tap('#redo');
    assert.deepEqual((await read()).S.rules, a.S.rules);
    await isolate('boopland:lantern-rover:v1', async () => {
      await p.keyboard.press('2');
    });
  },
);

play(
  'hill-lights',
  hook('return {\n      resetCursor', 'S,U,available:preview().spare'),
  async ({ p, read, tap, finger, box, snap, reload, isolate }) => {
    await finger('Start', 159, 183, 620, 540);
    await finger('Move', 502, 285, 620, 540);
    assert.deepEqual((await read()).U.preview, [1, 2, 1]);
    await snap();
    await finger('End');
    assert.deepEqual((await read()).S.to, [1, 2, 1]);
    assert((await read()).available < 0);
    await tap('#main');
    assert.equal((await read()).S.round, 0);
    await reload();
    assert.deepEqual((await read()).S.to, [1, 2, 1]);
    await tap('#undo');
    assert.deepEqual((await read()).S.to, [2, 2, 0]);
    await box(568, 320);
    for (const k of ['1', 'c', '3', 'ArrowUp']) await p.keyboard.press(k);
    assert.deepEqual((await read()).S.to, [1, 2, 1]);
    await tap('#undo');
    await p.keyboard.press('1');
    await p.keyboard.press('ArrowDown');
    await tap('#main');
    await p.waitForFunction(() => probe().S.round === 1);
    assert.deepEqual((await read()).S.schedule, [[1, 2, 0]]);
    await isolate('boopland:hill-lights:v1', async () => {
      await p.keyboard.press('Home');
    });
  },
);

play('paper-wardrobe', {}, async ({ p, get, tap, click, box, snap, reload, ordinary }) => {
  const key = 'boopland-paper-wardrobe-v1',
    saved = async () => JSON.parse(await get(key));
  const next = '[data-source="1"]',
    borrow = (id) => '[data-borrow="' + id + '"]';
  await tap('#inspire');
  await tap('#submit');
  await tap('#reset');
  const start = await saved();
  assert.equal(start.album.length, 1);
  await tap('#album');
  await tap('[data-mix-start]');
  await tap(borrow('sageCardigan'));
  await tap(next);
  await tap(next);
  await tap(borrow('cuffJeans'));
  await p.waitForFunction(() => !document.querySelector('.mix-layout image[data-layer]'));
  await snap();
  assert.deepEqual(await saved(), start);
  await tap('[data-mix-undo]');
  assert.equal(await p.locator(borrow('cuffJeans')).getAttribute('aria-pressed'), 'false');
  await box(568, 320);
  await click(borrow('cuffJeans'));
  await snap('compact');
  await click('[data-mix-apply]');
  const b = await saved();
  assert.equal(b.outfit.top, 'sageCardigan');
  assert.equal(b.outfit.bottom, 'cuffJeans');
  assert.deepEqual(b.album, start.album);
  await tap('#undo');
  assert.deepEqual((await saved()).outfit, start.outfit);
  await tap('#redo');
  await reload();
  assert.deepEqual((await saved()).outfit, b.outfit);
  await tap('[data-mode=challenge]');
  await tap('[data-task=rain]');
  await tap('#album');
  await tap('[data-mix-start]');
  await click(next);
  await box(320, 568);
  await snap('challenge');
  await tap('#close-dialog');
  assert.deepEqual((await saved()).scores, {});
  await ordinary(key, async () => {
    await tap('#inspire');
  });
});

play('suitcase-story', {}, async ({ p, get, tap, finger, point, box, snap, reload, isolate }) => {
  const key = 'boopland-suitcase-story-v1',
    saved = async () => JSON.parse(await get(key));
  const cell = async (x) => p.touchscreen.tap(...(await point(x + 0.5, 0.5, 6, 5, '#board')));
  for (const [id, x] of [
    ['A', 0],
    ['B', 2],
  ]) {
    await tap('#inventory [data-item=' + id + ']');
    await cell(x);
  }
  assert.equal((await saved()).drafts[0].B.x, 2);
  await finger('Start', 0.5, 0.5, 6, 5, '#board');
  await finger('Move', 1.5, 0.5, 6, 5, '#board');
  assert.equal(await p.locator('.push-cell').count(), 4);
  await snap();
  await finger('End');
  const s = await saved();
  assert(s.drafts[0].A.x === 1 && s.drafts[0].B.x === 3 && s.runs[0].moves === 4);
  await reload();
  await tap('#undo');
  assert.equal((await saved()).drafts[0].B.x, 2);
  await box(1024, 768);
  await p.locator('#inventory [data-item=A]').focus();
  for (const k of ['Enter', 'ArrowRight', 'Enter']) await p.keyboard.press(k);
  assert.equal((await saved()).drafts[0].B.x, 3);
  await isolate(key, async () => {
    await tap('#inventory [data-item=A]');
  });
});

play(
  'fold-cat',
  hook('  mergeScores();', 'index,phase,state,moves:history.map(h=>h.id),queued'),
  async ({ p, read, tap, click, finger, snap, box, reload, isolate }) => {
    const idle = async () => p.waitForFunction(() => probe().phase === 'idle');
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j <= i; j++) {
        await idle();
        await tap('.tone-0');
      }
      await click('#modalActions button:first-child');
    }
    await idle();
    await tap('#catGoal');
    await finger('Start', 0.5, 0.5, 1, 1, '.tone-1');
    await p.waitForSelector('.previewing');
    await finger('Move', 0.5, 0.5, 1, 1, '.tone-0');
    await p.waitForSelector('.relay');
    assert.deepEqual((await read()).moves, []);
    await snap();
    await finger('End');
    await p.waitForFunction(() => probe().moves.length === 2 && probe().phase === 'idle');
    const a = await read();
    assert.deepEqual(a.moves, [1, 0]);
    assert(a.state.cat);
    await reload();
    await idle();
    assert.deepEqual((await read()).state, a.state);
    await tap('#undo');
    assert.deepEqual((await read()).moves, [1]);
    await tap('#undo');
    await box(844, 390);
    await p.locator('.tone-1').focus();
    await p.keyboard.down('Space');
    await p.waitForSelector('.previewing');
    await p.keyboard.press('1');
    await p.waitForSelector('.relay');
    await p.keyboard.up('Space');
    await p.waitForFunction(() => probe().moves.length === 2 && probe().phase === 'idle');
    assert.deepEqual((await read()).state, a.state);
    await isolate('boopland-fold-cat-bookmark-v3', async () => {
      await idle();
      await click('#catGoal');
    });
  },
);

play(
  'pencil-sudoku',
  hook('  const saved = window.BooplandFeed', 'game,group,assistance'),
  async ({ p, tap, click, read, box, snap, reload, isolate, finger }) => {
    await tap('#album-button');
    await tap('[data-puzzle=intro-4]');
    await tap('#smart');
    const before = await read();
    await finger('Start', 0.5, 0.5, 1, 1, '.cell[data-index="0"]');
    await p.waitForSelector('.cell.ringed');
    await finger('End');
    await tap('.cell[data-index="4"]');
    assert.deepEqual((await read()).group, [0, 4]);
    assert.equal(await p.locator('.crossed').count(), 4);
    await snap();
    await tap('#smart');
    const after = await read();
    assert.equal(after.game.notes[5], 4);
    assert.equal(after.game.notes[8], 16);
    assert.deepEqual(after.game.values, before.game.values);
    assert.equal(after.assistance, 2);
    await reload();
    assert.deepEqual((await read()).game.notes, after.game.notes);
    await tap('#undo');
    assert.deepEqual((await read()).game.notes, before.game.notes);
    await box(844, 390);
    await click('.cell[data-index="0"]');
    for (const k of ['g', 'ArrowDown', 'g', 'Enter']) await p.keyboard.press(k);
    assert.deepEqual((await read()).game.notes, after.game.notes);
    await isolate('boopland.pencil-sudoku.v1.current', async () => {
      await tap('#smart');
    });
    assert.deepEqual((await read()).game.notes, after.game.notes);
  },
);

play(
  'lights-out',
  hook('  openSign(load()', 'lamps,game,wire,cursor'),
  async ({ p, tap, click, read, finger, box, snap, reload, isolate }) => {
    const at = (type, i) => finger(type, 0.5, 0.5, 1, 1, '.lamp[data-index="' + i + '"]');
    await tap('#plan');
    await at('Start', 0);
    await at('Move', 1);
    await at('Move', 2);
    await p.waitForFunction(() => probe().wire?.steps.length === 3);
    await at('Move', 1);
    await p.waitForFunction(() => probe().wire?.steps.length === 2);
    assert.deepEqual((await read()).wire.steps, [0, 1]);
    assert.equal(await p.locator('.unchanged').count(), 2);
    assert.deepEqual((await read()).game.plan, []);
    await snap();
    await finger('End');
    const a = await read();
    assert.deepEqual(a.game.plan, [0, 1]);
    assert.deepEqual(a.game.moves, []);
    assert.equal(a.lamps, 186);
    await reload();
    assert.deepEqual((await read()).game.plan, [0, 1]);
    await at('Start', 3);
    await at('Move', 4);
    await finger('Cancel');
    assert.deepEqual((await read()).game.plan, [0, 1]);
    await box(844, 390);
    await p.locator('.lamp[data-index="0"]').focus();
    await p.keyboard.press('Shift+ArrowRight');
    assert.deepEqual((await read()).game.plan, []);
    await click('.lamp[data-index="4"]');
    await click('#hint');
    assert.equal((await read()).lamps, 0);
    assert.deepEqual((await read()).game.moves, [4]);
    await click('#undo');
    assert.equal((await read()).lamps, 186);
    await isolate('boopland:lights-out:v1', async () => {
      await tap('#plan');
      await p.locator('.lamp').first().tap();
    });
  },
);

play(
  'mirror-lighthouse',
  hook('  drawMargins();', 'current,mask,slot,bearing'),
  async ({ p, tap, click, read, snap, box, reload, isolate }) => {
    const d = () => p.locator('.return-path').getAttribute('d');
    await tap('#atlas');
    await tap('.chart-choice:nth-child(4)');
    await tap('.bearing[data-pos=C1]');
    const initial = await d();
    assert.equal((await read()).slot.turns, '');
    await tap('#preview');
    await tap('.turn[data-pos=C4]');
    assert.notEqual(await d(), initial);
    await snap();
    assert.equal((await read()).slot.turns, '');
    await tap('.turn[data-pos=C4]');
    assert.equal((await read()).slot.turns.length, 1);
    await p.keyboard.press('t');
    assert.equal((await read()).bearing.id, 11);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.return-path').count(), 0);
    await reload();
    assert.equal((await read()).slot.turns.length, 1);
    await box(844, 390);
    await p.keyboard.press('t');
    await click('.turn[data-pos=F4]');
    assert.equal((await read()).slot.clean.length, 2);
    assert.equal((await read()).bearing, null);
    await click('#undo');
    assert.equal((await read()).slot.turns.length, 1);
    await isolate('boopland:mirror-lighthouse:1', async () => {
      await p.keyboard.press('t');
      await p.locator('.turn').first().tap();
    });
  },
);

play(
  'dots-and-boxes',
  hook('  buildBoard();\n  render();', 'trial,cursor,moves,board'),
  async ({ p, tap, click, read, get, snap, box, reload, ordinary }) => {
    const key = 'boopland-dots-and-boxes-v2',
      edge = (n) => '[data-edge="' + n + '"]';
    await tap(edge(0));
    await p.waitForFunction(() => probe().moves.length === 2);
    const saved = await get(key);
    await tap('#replay');
    await p.locator('#seek').press('Home');
    await tap('#branch');
    for (const i of [1, 4, 13, 14]) await tap(edge(i));
    const a = await read();
    assert.deepEqual(a.board.score, [0, 1]);
    assert.equal(a.board.turn, 1);
    assert.equal(a.moves.length, 2);
    assert.equal(await p.locator('.trial-edge').count(), 4);
    await snap();
    await tap('#prev');
    assert.deepEqual((await read()).board.score, [0, 0]);
    await tap('#next');
    assert.deepEqual((await read()).board.score, [0, 1]);
    await tap('#prev');
    await box(844, 390);
    await p.locator(edge(6)).press('Enter');
    assert.deepEqual((await read()).trial.line, [1, 4, 13, 6]);
    assert.equal(await get(key), saved);
    await click('#branch');
    assert.equal((await read()).cursor, 0);
    await click('#exit');
    assert.deepEqual((await read()).moves, a.moves);
    await reload();
    assert.deepEqual((await read()).moves, a.moves);
    await ordinary(key, async () => {
      await tap('#replay');
    });
  },
);

play(
  'akari-lanterns',
  hook('  buildBoard();render();save();', 's:state(),study'),
  async ({ p, tap, click, read, box, snap, reload, isolate }) => {
    const cell = (n) => '.cell[data-index="' + n + '"]';
    await tap('#levels');
    await tap('[data-level="1"]');
    await tap(cell(3));
    await tap('#trial');
    await tap(cell(8));
    assert.equal(await p.locator('.orbit-cw,.orbit-ccw').count(), 2);
    await snap();
    await tap('.orbit-cw');
    const a = await read();
    assert.equal(a.s.moves, 3);
    assert(a.s.cells[9] === 1 && a.s.cells[3] === 0);
    await reload();
    assert.deepEqual((await read()).s.cells, a.s.cells);
    await tap('#trial');
    await tap('#discard');
    assert.equal((await read()).s.cells[3], 1);
    await box(844, 390);
    await p.locator(cell(8)).press('Enter');
    await p.locator('.orbit-ccw').press('Enter');
    assert.equal((await read()).s.cells[7], 1);
    await click('#replay');
    assert.equal((await read()).study.frames.at(-1).key, 'orbit');
    await click('#apply');
    await click('#undo');
    assert.equal((await read()).s.cells[3], 1);
    await isolate(
      'boopland-akari-lanterns-v1',
      async () => {
        await p.locator('button.cell').first().tap();
      },
      (raw) => JSON.parse(raw, (k, v) => (k === 'seconds' ? 0 : v)),
    );
  },
);

play(
  'rolling-block',
  hook('  i18n.apply();useSlot(main);', 'run,bend,held,pointer'),
  async ({ p, tap, click, read, finger, box, snap, reload, isolate }) => {
    await finger('Start', 0.35, 0.35, 1, 1, '#board');
    await finger('Move', 0.6, 0.35, 1, 1, '#board');
    await p.waitForFunction(() => probe().pointer?.first === 'right');
    await finger('Move', 0.6, 0.64, 1, 1, '#board');
    await p.waitForFunction(() => probe().bend?.safe);
    const a = await read();
    assert.deepEqual(a.run.path, []);
    await snap();
    await finger('End');
    const b = await read();
    assert.deepEqual(a.bend.to, b.run.state);
    assert.deepEqual(b.run.path, ['right', 'down']);
    assert.equal(b.run.hinted, false);
    await reload();
    assert.deepEqual((await read()).run.state, b.run.state);
    await tap('#undo');
    assert.deepEqual((await read()).run.state, a.bend.via);
    await tap('#undo');
    await box(844, 390);
    const turn = async (d) => {
      await p.keyboard.down('Shift');
      await p.keyboard.press('ArrowRight');
      await p.keyboard.press(d);
      await p.keyboard.up('Shift');
    };
    await turn('ArrowUp');
    assert.deepEqual((await read()).run.path, []);
    await turn('ArrowDown');
    assert.deepEqual((await read()).run.path, b.run.path);
    for (const d of ['Left', 'Up', 'Up', 'Right', 'Right']) await p.keyboard.press('Arrow' + d);
    assert.equal((await read()).run.state.status, 'won');
    assert.equal((await read()).run.state.moves, 7);
    await isolate('boopland-rolling-block-v1', async () => {
      await p.keyboard.press('ArrowUp');
    });
  },
);

play(
  'caravan-trader',
  hook('  const cargoMeter =', 'state,destination,packing,modal', 'app.js'),
  async ({ p, tap, click, get, read, box, snap, reload, ordinary }) => {
    const E = require(path.join(root, 'games/caravan-trader/engine'));
    const seed = E.create({ seed: 3 }),
      key = 'boopland-caravan-trader-v1';
    await tap('[data-view=ledger]');
    await p
      .locator('#import-file')
      .setInputFiles({
        name: 'caravan.json',
        mimeType: 'application/json',
        buffer: Buffer.from(E.serialize(seed)),
      });
    await p.waitForFunction(() => probe().state.seed === 3);
    const saved = await get(key);
    await tap('[data-view=caravan]');
    await tap('#bundle');
    for (const n of [2, 1, 2, 2]) await tap('[data-pack="' + n + '"]');
    assert.deepEqual((await read()).packing, [1, 2]);
    assert.equal(await get(key), saved);
    await snap();
    await tap('#load-bundle');
    const a = await read();
    assert.deepEqual(a.state.cargo, [0, 0, 10, 0, 9, 0]);
    assert.equal(a.destination, 4);
    assert.equal(a.state.rng, seed.rng);
    assert.equal(a.state.cash, 231);
    await reload();
    assert.deepEqual((await read()).state.manifest.ids, [1, 2]);
    await tap('#quick-go');
    await tap('#quick-go');
    const b = await read();
    assert.deepEqual(b.state.manifest.ids, [2]);
    assert.equal(b.destination, 5);
    await box(1024, 768);
    await p.locator('#quick-go').press('Enter');
    await click('#quick-go');
    const last = await read();
    assert.equal(last.state.delivered, 2);
    assert.equal(last.state.cash, 1896);
    assert.equal(last.state.manifest, undefined);
    await reload();
    assert.deepEqual((await read()).state, last.state);
    await ordinary(key, async () => {
      await click('[data-view=caravan]');
      await click('#bundle');
    });
  },
);

play(
  'button-boards',
  hook('  load(window.BooplandFeed', 'steps,state,thread,used'),
  async ({ p, tap, click, read, box, snap, reload, isolate }) => {
    const pin = (i) => '[data-pin="' + i + '"]',
      stitch = (i) => '[data-stitch="' + i + '"]';
    await tap(pin(3));
    await tap('#look');
    await tap(stitch(2));
    assert.deepEqual((await read()).thread, []);
    for (const i of [4, 5, 2, 5, 5, 2]) await tap(stitch(i));
    assert.deepEqual((await read()).steps, [3]);
    assert.deepEqual((await read()).thread, [4, 5, 2]);
    await snap();
    await tap('#pull');
    assert.deepEqual((await read()).steps, [3, 4, 5, 2]);
    assert(!(await read()).used);
    await reload();
    assert.deepEqual((await read()).steps, [3, 4, 5, 2]);
    await tap('#undo');
    assert.deepEqual((await read()).steps, [3, 4, 5]);
    await box(844, 390);
    await click('#look');
    for (const i of [2, 0, 1]) await p.locator(stitch(i)).press('Enter');
    await p.locator('#pull').press('Enter');
    await p.waitForSelector('dialog[open]');
    assert.equal((await read()).steps.length, 6);
    assert((await read()).used);
    await isolate('boopland-button-boards-v1', async () => {
      await tap('#look');
      await p.locator('.stitch.reachable').first().tap();
    });
  },
);
play(
  'garden-plots',
  hook('  start(normal(save.last)', 'plots,undo,hinted,hover'),
  async ({ p, tap, read, box, snap, reload, isolate, finger }) => {
    const cell = (i) => [27 + 150 * (0.5 + (i % 4)), 27 + 150 * (0.5 + Math.floor(i / 4)), 654, 654, '#board'];
    const ids = async () => (await read()).plots.map((plot) => plot.id);
    const drag = async (a, b, show = false) => {
      await finger('Start', ...cell(a));
      await finger('Move', ...cell(b));
      if (show) {
        assert.equal((await read()).hover.slide.id, 107);
        await snap();
      }
      await finger('End');
    };
    await tap('#choose');
    await tap('#list button:nth-child(3)');
    await drag(13, 14);
    await drag(5, 10);
    assert.deepEqual(await ids(), [222, 90]);
    await drag(13, 9, true);
    assert.deepEqual(await ids(), [157, 107]);
    assert(!(await read()).hinted);
    await reload();
    assert.deepEqual(await ids(), [157, 107]);
    await tap('#undo');
    assert.deepEqual(await ids(), [222, 90]);
    await box(568, 320);
    await p.locator('#board').focus();
    for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'Shift+Enter', 'ArrowUp', 'Enter'])
      await p.keyboard.press(k);
    assert.deepEqual(await ids(), [157, 107]);
    await isolate('boopland-garden-plots-v1', async () => {
      await tap('#hint');
      await tap('#hint');
    });
  },
);
play(
  'puff-pops',
  hook('  load(window.BooplandFeed', 'board,score,press,transition,steps:current()'),
  async ({ p, finger, read, tap, box, snap, reload, isolate }) => {
    const cell = (x, y) => [x + 0.76, 3.76 - y, 5.52, 4.52, '#game'];
    const hold = async () => {
      await finger('Start', ...cell(2, 2));
      await p.waitForFunction(() => probe().press?.links?.length === 2);
    };
    await hold();
    await finger('Move', ...cell(1, 0));
    assert.equal((await read()).press.target.length, 8);
    await snap();
    await finger('Move', ...cell(4, 0));
    await finger('End');
    assert.equal((await read()).score, 0);
    await hold();
    await finger('Move', ...cell(1, 0));
    await finger('End');
    const wait = () => p.waitForFunction(() => !probe().transition && probe().steps.length === 2);
    await wait();
    assert.equal((await read()).score, 100);
    assert.deepEqual((await read()).steps, [12, 0]);
    await reload();
    assert.equal((await read()).score, 100);
    await tap('#undo');
    assert.equal((await read()).score, 36);
    await tap('#undo');
    assert.equal((await read()).score, 0);
    await box(844, 390);
    await p.locator('#game').focus();
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowUp', 'Shift+Enter', 'ArrowUp', 'Enter'])
      await p.keyboard.press(k);
    await wait();
    assert.equal((await read()).score, 72);
    assert.deepEqual((await read()).steps, [12, 2]);
    await p.keyboard.press('Enter');
    await p.waitForSelector('dialog[open]');
    assert.equal((await read()).score, 136);
    await isolate('boopland.puff-pops.v1', async () => {
      await tap('#hint');
    });
  },
);
play(
  'tumble-town',
  hook(
    '  restore();',
    'paused:motion?.hold,f:motion?.seek,trial:motion?.trial?.id,hit:motion?.trial?.turn.hit,won:motion?.trial?.turn.win,xy:[X(-1),Y(1.325),width,height],phase',
  ),
  async ({ p, tap, read, get, box, snap, reload, isolate, point }) => {
    const key = 'boopland:tumble-town:v1';
    await p.keyboard.press('b');
    await p.waitForSelector('#next:visible');
    const old = await get(key);
    await tap('#replay');
    await p.touchscreen.tap(...(await point(0.13, 0.5, 1, 1, '#scrub')));
    assert((await read()).paused);
    await p.locator('#scrub').press('Home');
    for (let k = 0; k < 4; k++) await p.keyboard.press('ArrowRight');
    assert.equal((await read()).f, 12);
    await snap();
    await p.touchscreen.tap(...(await point(...(await read()).xy, '#table')));
    await p.waitForFunction(() => probe().trial === 'A' && probe().paused);
    assert.equal((await read()).hit, 'house0');
    await box(568, 320);
    await p.locator('#scrub').press('Home');
    for (let k = 0; k < 11; k++) await p.keyboard.press('ArrowRight');
    await p.keyboard.press('a');
    await p.waitForFunction(() => probe().trial === 'A' && probe().paused);
    assert((await read()).won);
    await snap('after');
    await tap('#replay');
    assert.equal((await read()).phase, 'win');
    assert.equal(await get(key), old);
    await reload();
    assert.equal(await get(key), old);
    await isolate(key, async () => {
      await p.keyboard.press('a');
      await tap('#reset');
    });
  },
);
play(
  'hamster-track',
  hook('  load();paper();', 'phase,raw,id,best,reason:trip?.reason,trial:pen?.trial?.reason,offsetX,offsetY,unit'),
  async ({ p, tap, read, snap, finger, reload, isolate, box, point }) => {
    await tap('#choose');
    await tap('.levels button:nth-child(2)');
    const at = async (x, y) => {
      const { offsetX, offsetY, unit } = await read(),
        r = await p.locator('#field').boundingBox();
      return [offsetX + x * unit, offsetY + y * unit, r.width, r.height, '#field'];
    };
    const stroke = async (...pts) => {
      await finger('Start', ...(await at(...pts.shift())));
      for (const xy of pts) await finger('Move', ...(await at(...xy)));
    };
    const finish = async () => {
      await finger('End');
      await p.waitForFunction(() => probe().phase === 'end');
    };
    await stroke([104, 135], [608, 316]);
    await finish();
    assert.equal((await read()).reason, 'miss');
    const first = (await read()).raw;
    await stroke([320, 213], [320, 270]);
    await finger('Cancel');
    assert.deepEqual((await read()).raw, first);
    await stroke([320, 213], [320, 283]);
    assert.notEqual((await read()).trial, 'win');
    await finger('Move', ...(await at(460, 283)));
    assert.equal((await read()).trial, 'win');
    await snap();
    await finish();
    const next = await read();
    assert.equal(next.reason, 'win');
    assert.deepEqual(next.raw, next.best[1]);
    await reload();
    assert.deepEqual((await read()).raw, next.raw);
    await box(844, 390);
    await p.mouse.move(...(await point(...(await at(320, 282)))));
    await p.mouse.down();
    await p.mouse.move(...(await point(...(await at(320, 172)))));
    assert.equal((await read()).phase, 'draw');
    await p.keyboard.press('Escape');
    await p.mouse.up();
    await tap('#close');
    assert.deepEqual((await read()).raw, next.raw);
    await isolate('boopland:hamster-track:1', async () => {
      await tap('#retry');
    });
  },
);
play(
  'shadow-path',
  hook('  const loaded=', 'state,history,preview,mode,index'),
  async ({ p, tap, read, finger, snap, box, reload, isolate }) => {
    const key = 'boopland:shadow-path:1',
      button = (n) => '[data-action="' + n + '"]',
      at = (n) => [1, 1, 2, 2, button(n)];
    const drag = async (a, b) => {
      await finger('Start', ...at(a));
      await finger('Move', ...at(b));
    };
    await drag(13, 0);
    await finger('End');
    assert.deepEqual((await read()).history, []);
    await drag(13, 9);
    await finger('Move', 320, 320, 640, 640, '#dial');
    await finger('End');
    assert.deepEqual((await read()).history, []);
    await drag(13, 9);
    await finger('End');
    assert.deepEqual((await read()).history, [9, 13]);
    await tap('[data-do=next]');
    await box(844, 390);
    await p.locator(button(13)).press('Shift+Enter');
    for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowRight');
    assert.deepEqual((await read()).history, []);
    await p.keyboard.press('Enter');
    assert.deepEqual((await read()).history, [0, 13]);
    await tap('[data-do=next]');
    for (const sequence of [
      [5, 14, 6, 13],
      [10, 14, 12, 11, 13],
    ]) {
      for (const i of sequence) await p.locator(button(i)).press('Enter');
      await tap('[data-do=next]');
    }
    await box(390, 844);
    await drag(14, 11);
    assert.match(await p.innerText('#status'), /橙线/);
    await snap();
    await finger('End');
    assert.deepEqual((await read()).history, [11, 14]);
    await reload();
    assert.deepEqual((await read()).history, [11, 14]);
    await tap('#undo');
    assert.deepEqual((await read()).history, [11]);
    await isolate(key, async () => {
      await tap('#retry');
      await tap('#hint');
    });
  },
);
play(
  'sugar-painting',
  hook(
    '  refresh(false);',
    'lines,flagged,stick,sales:state.sales,archive:state.archive.length,balance:state.balance',
  ),
  async ({ p, tap, finger, snap, box, read, reload, isolate }) => {
    const key = 'boopland-sugar-painting-1';
    const stroke = async (x, y, a, b, end = 'End') => {
      await finger('Start', x, y, 400, 400, '#stone');
      await finger('Move', a, b, 400, 400, '#stone');
      if (end) await finger(end);
    };
    await tap('#free');
    await stroke(60, 270, 320, 270);
    await stroke(90, 100, 90, 180);
    await stroke(50, 150, 135, 150);
    const before = await read();
    assert.equal(before.lines.length, 3);
    await tap('#lift');
    assert.deepEqual((await read()).flagged, [1, 2]);
    await stroke(90, 150, 100, 245, 'Cancel');
    assert.deepEqual((await read()).lines, before.lines);
    await stroke(90, 150, 100, 245, null);
    await snap();
    await finger('End');
    const merged = await read();
    assert.deepEqual(merged.flagged, []);
    assert.deepEqual(merged.lines[0], before.lines[0]);
    assert(merged.lines[2][0][1] > 235);
    await tap('#undo');
    await p.keyboard.press('Control+z');
    assert.deepEqual((await read()).lines, before.lines);
    await p.keyboard.press('Control+y');
    assert.deepEqual((await read()).lines, merged.lines);
    await reload();
    assert.deepEqual((await read()).lines, merged.lines);
    await box(844, 390);
    await tap('#lift');
    await tap('#lift');
    await p.waitForSelector('dialog[open]');
    const final = await read();
    assert.equal(final.archive, 1);
    assert.equal(final.balance, before.balance);
    assert.equal(final.sales, before.sales);
    await isolate(key, async () => {
      await stroke(80, 140, 300, 220);
    });
  },
);
play(
  'southbound-flock',
  hook('render();\nif(s.phase', 's,relay,live,stats,lock'),
  async ({ p, tap, read, snap, box, reload, ordinary, get }) => {
    const key = 'boopland.southbound.1',
      leg = (i) => '[data-leg="' + i + '"]',
      bird = (i) => '.bird[data-id="' + i + '"]';
    const initial = await read();
    await tap(leg(1));
    await tap(bird(1));
    await tap(bird(0));
    await tap('#meal');
    await tap(bird(1));
    const future = await read();
    assert.equal(future.s.leg, 1);
    assert.equal(future.s.meal, 1);
    assert.equal(future.s.order[0], 1);
    assert.deepEqual(future.live, initial.s);
    assert.deepEqual(future.stats, initial.stats);
    await tap(leg(2));
    await tap('#up');
    await tap(bird(0));
    await tap(bird(1));
    await snap();
    const next = await read();
    assert(next.s.soar);
    assert.deepEqual(JSON.parse(await get(key)).s, initial.s);
    await reload();
    assert.deepEqual((await read()).s, initial.s);
    await box(568, 320);
    await p.locator(leg(2)).press('Enter');
    assert.deepEqual((await read()).s, next.s);
    await snap('wide');
    await tap('#aid');
    assert(!(await read()).relay[2]);
    await tap('#up');
    await tap('#go');
    await tap('#go');
    const actual = await read();
    assert.deepEqual(actual.s, future.s);
    assert.equal(actual.stats.miles, 100);
    await p.waitForFunction(() => performance.now() > probe().lock);
    await tap('#go');
    assert.equal((await read()).s.leg, 2);
    assert((await read()).s.soar);
    assert.equal((await read()).s.supply, 1);
    assert.deepEqual((await read()).relay, {});
    await ordinary(key, async () => {
      await tap('#up');
    });
  },
);
play(
  'hamster-pusher',
  hook(
    '    return game;',
    'aim,bankAngle,drop:air.find(p=>p.offset),landed:pieces.find(p=>p.offset),left:game.left',
  ),
  async ({ p, tap, finger, box, snap, read, isolate, reload }) => {
    const key = 'boopland:hamster-pusher:v1',
      pt = (x, y) => [x, y, 420, 540, '#play'];
    await p.waitForFunction(() => typeof probe === 'function');
    await finger('Start', ...pt(210, 110));
    await finger('Move', ...pt(100, 220));
    await finger('Cancel');
    assert.equal((await read()).left, 18);
    await finger('Start', ...pt(320, 110));
    await finger('Move', ...pt(408, 175));
    await snap();
    const a = await read();
    assert(a.bankAngle > 110 && Math.abs(a.aim - 320) < 2);
    await finger('End');
    await p.waitForFunction(() => probe().landed?.x < 310);
    assert.equal((await read()).left, 17);
    await box(844, 390);
    await p.keyboard.press('ArrowUp');
    assert.equal((await read()).bankAngle, -30);
    await p.keyboard.press('Enter');
    assert.equal((await read()).left, 16);
    await reload();
    assert.equal((await read()).left, 18);
    await isolate(key, async () => {
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('Enter');
      assert.equal((await read()).left, 17);
    });
  },
);
play(
  'tablecloth-trick',
  hook('  s=restore();', 's,mode,grip,scale,cx,cy,historyPair:history.some(h=>h.hand&&(h.pairX||h.pairY))'),
  async ({ p, c, tap, read, snap, box, reload, isolate, finger }) => {
    const { cx, cy, scale } = await read(),
      r = await p.locator('canvas').boundingBox();
    const pt = (x, y) => [cx + x * scale, cy + y * 0.8 * scale, r.width, r.height];
    const hand = async () => {
      await finger('Start', ...pt(-145, 135));
      await finger('End');
    };
    await hand();
    const a = await read();
    assert(a.grip && a.s.pulls === 0);
    await hand();
    assert(!(await read()).grip);
    await hand();
    await reload();
    assert.deepEqual((await read()).grip, a.grip);
    await finger('Start', ...pt(145, 135));
    await finger('Move', ...pt(145, 18));
    await finger('Cancel');
    const keep = await read();
    assert.equal(keep.s.pulls, 0);
    assert.deepEqual(keep.grip, a.grip);
    const cd = await c.newCDPSession(p),
      time = Date.now() / 1000;
    const send = async (type, i) => {
      const [x, y] = pt(145, 135 - (i * 35) / 1.23);
      await cd.send('Input.dispatchMouseEvent', {
        type,
        button: 'left',
        buttons: type === 'mouseReleased' ? 0 : 1,
        timestamp: time + i / 120,
        x: r.x + x,
        y: r.y + y,
      });
    };
    await send('mousePressed', 0);
    for (let i = 2; i <= 10; i += 2) await send('mouseMoved', i);
    await send('mouseReleased', 10);
    await p.waitForFunction(() => probe().mode === 'over');
    const b = await read();
    assert(b.historyPair && !b.grip && b.s.pulls === 1 && Math.abs(b.s.a) < 0.01);
    await tap('#replay');
    await p.locator('#slider').press('Home');
    await snap();
    await tap('#done');
    await box(568, 320);
    await isolate('boopland:tablecloth-trick:1', async () => {
      await tap('#reset');
    });
  },
);

const folioHook = (extra) =>
  hook(
    '  mount({',
    's,L,finished:finished&&{ok:finished.ok,stars:finished.stars},count:historySteps.length,data' +
      (extra ? ',' + extra : ''),
    'play.js',
  );
const selectStage = async (tap, i) => {
  await tap('#level');
  await tap('#list button:nth-child(' + i + ')');
};
play('swap-swords', folioHook(), async ({ p, tap, finger, read, draw, snap, reload, box, isolate }) => {
  const pt = (a) => [50 + (a % 5) * 80, 60 + Math.floor(a / 5) * 80, 420, 440];
  // The very first exchange already wins. Dragging farther must not spend it.
  await finger('Start', ...pt(3));
  await finger('Move', ...pt(24));
  await finger('End');
  assert.equal((await read()).count, 0);
  await selectStage(tap, 5);
  const a = await read();
  assert.equal(a.s.plan.length, 2);
  const [first, last] = a.s.plan.map((i) => pt(a.s.p[i]));
  await finger('Start', ...first);
  await finger('Move', ...last);
  await snap();
  await finger('Cancel');
  assert.equal((await read()).count, 0);
  await finger('Start', ...first);
  await finger('Move', ...last);
  await finger('End');
  const b = await read();
  assert.equal(b.count, 2);
  assert(b.finished.ok);
  assert.equal(b.s.m, 2);
  await reload();
  assert.equal((await read()).data.grades[4], b.finished.stars);
  await box(844, 390);
  await selectStage(tap, 16);
  const d = await read();
  const [u, v] = d.s.plan.map((i) => pt(d.s.p[i]));
  await draw(...u);
  await p.mouse.down();
  await draw(...v);
  await p.mouse.up();
  assert.equal((await read()).count, 2);
  await tap('[data-act=undo]');
  assert.equal((await read()).s.m, 1);
  await p.keyboard.press('z');
  assert.deepEqual((await read()).s.p, d.s.p);
  await isolate('boopland:swap-swords:1', async () => {
    await selectStage(tap, 2);
  });
});
play(
  'tide-sculpt',
  folioHook('carry'),
  async ({ p, tap, point, draw, read, finger, snap, reload, box, isolate }) => {
    const pt = (a) => [54 + (a % 5) * 78, 58 + Math.floor(a / 5) * 79, 420, 440];
    const fill = async (a, b) => {
      for (let j of [a, b]) await p.touchscreen.tap(...(await point(...pt(j))));
    };
    await fill(5, 0);
    const a = await read();
    assert.equal(a.s.m, 1);
    await finger('Start', ...pt(5));
    await finger('Move', ...pt(16));
    await snap();
    await finger('Cancel');
    assert.deepEqual((await read()).s.map, a.s.map);
    assert.equal((await read()).carry, null);
    await finger('Start', ...pt(5));
    await finger('Move', ...pt(16));
    await finger('End');
    const b = await read();
    assert(b.finished.ok);
    assert.equal(b.s.m, 2);
    await reload();
    assert.equal((await read()).data.grades[0], b.finished.stars);
    await box(844, 390);
    await selectStage(tap, 13);
    await fill(4, 5);
    await tap('[data-act=tide]');
    const original = await read();
    assert(original.s.high);
    await draw(...pt(5));
    await p.mouse.down();
    await draw(...pt(0));
    await p.mouse.up();
    assert.equal((await read()).count, 1);
    assert.deepEqual((await read()).s.map, original.s.map);
    await draw(...pt(5));
    await p.mouse.down();
    await draw(...pt(6));
    await p.mouse.up();
    assert.equal((await read()).count, 2);
    await tap('[data-act=undo]');
    assert.deepEqual((await read()).s.map, original.s.map);
    await isolate('boopland:tide-sculpt:1', async () => {
      await selectStage(tap, 4);
    });
  },
);
play('boop-parade', folioHook('at:progress()'), async ({ p, tap, point, read, snap, reload, box, isolate }) => {
  const pin = (i) => point(64 + (i % 4) * 97, 61 + Math.floor(i / 4) * 59, 420, 440);
  await selectStage(tap, 10);
  for (const j of [1, 8, 11]) await p.touchscreen.tap(...(await pin(j)));
  await tap('[data-act=play]');
  await tap('[data-act=slow]');
  await p.waitForFunction(() => probe().at >= 1);
  await p.touchscreen.tap(...(await pin(15)));
  let a = await read();
  assert.equal(a.s.moves, 4);
  assert(a.s.play && a.at < 4);
  await snap();
  await tap('[data-act=slow]');
  await p.waitForFunction(() => probe().finished?.ok);
  await reload();
  assert((await read()).data.paths[9]);
  await box(844, 390);
  await selectStage(tap, 8);
  await tap('[data-act=play]');
  await tap('[data-act=slow]');
  await p.waitForFunction(() => probe().at > 1);
  await p.mouse.click(...(await pin(15)));
  assert.equal((await read()).s.moves, 0);
  await p.mouse.click(...(await pin(14)));
  assert.equal((await read()).s.moves, 1);
  await tap('[data-act=edit]');
  await tap('[data-act=undo]');
  a = await read();
  assert.equal(a.s.moves, 0);
  assert(!a.s.play);
  await isolate('boopland:boop-parade:1', async () => {
    await selectStage(tap, 1);
  });
});
play(
  'candy-shove',
  hook('  load();\n})();', 'state,record,animating,hint,arcade:data.arcade'),
  async ({ p, tap, point, read, finger, snap, reload, isolate, box }) => {
    const row = (i, x) => [x, 1, 100, 2, '#rows button:nth-child(' + (i + 1) + ')'];
    const idle = async () => p.waitForFunction(() => !probe().animating);
    const key = 'boopland:candy-shove:v1';
    await tap('#mode');
    const a = await read();
    assert(a.arcade);
    await finger('Start', ...row(1, 63));
    await finger('Move', ...row(1, 29));
    await snap();
    await finger('Cancel');
    assert.equal((await read()).record.moves, '');
    await finger('Start', ...row(1, 68));
    await finger('Move', ...row(1, 35));
    await finger('End');
    await idle();
    const b = await read();
    assert.equal(b.state.hand, a.state.board[5]);
    assert.equal(b.record.moves, '6');
    await reload();
    assert.deepEqual((await read()).state, b.state);
    await tap('#undo');
    assert.deepEqual((await read()).state, a.state);
    await box(844, 390);
    await p.mouse.click(...(await point(...row(1, 94))));
    await idle();
    assert.deepEqual((await read()).state, b.state);
    await p.keyboard.press('ArrowDown');
    await p.keyboard.press('ArrowLeft');
    await idle();
    assert.equal((await read()).record.moves, '65');
    await tap('#hint');
    const aim = (await read()).hint;
    assert(aim >= 0 && aim < 10);
    await tap('#mode');
    await tap('#levels');
    await tap('#selector button:nth-child(3)');
    await finger('Start', ...row(0, 68));
    await finger('Move', ...row(0, 31));
    await finger('End');
    await idle();
    assert.equal((await read()).record.moves, '0');
    await isolate(key, async () => {
      await tap('#mode');
      await p.mouse.click(...(await point(...row(3, 94))));
      await idle();
      assert.equal((await read()).record.moves, '8');
    });
  },
);
play(
  'marble-shift',
  hook("  const id=load('track')", 'r,mode,depths,moves,trim'),
  async ({ p, tap, read, finger, box, snap, reload, isolate }) => {
    const pt = (y) => [50, y, 100, 100, '#play'];
    await tap('#choose');
    await tap('#list button:nth-child(6)');
    await finger('Start', ...pt(73));
    await finger('Move', ...pt(59));
    await p.waitForFunction(() => probe().r.x > 540);
    const a = await read();
    assert(a.r.iron && a.r.wet && a.r.trim > 0 && a.r.trim <= 65);
    assert(Math.abs(a.r.y - 1.45 * a.r.trim) < 4);
    await snap();
    await p.keyboard.press('p');
    await finger('End');
    const paused = await read();
    assert(paused.depths.length);
    await reload();
    assert.equal((await read()).mode, 'paused');
    assert.deepEqual((await read()).r, paused.r);
    await box(844, 390);
    await tap('#go');
    await p.keyboard.down('Space');
    await p.keyboard.press('ArrowUp');
    await p.waitForFunction(() => probe().r.trim === 90);
    await p.keyboard.up('Space');
    await p.waitForFunction(() => !probe().r.iron && probe().r.trim === -1);
    await tap('#menu');
    await isolate('boopland.marble-shift.1.race', async () => {
      await finger('Start', ...pt(80));
      await finger('Move', ...pt(55));
      await finger('Cancel');
      await p.waitForFunction(() => !probe().r.iron && probe().r.tick > 2);
      await tap('#menu');
    });
  },
);
play(
  'night-rail-guard',
  hook('  update();size();', 'state,paused'),
  async ({ p, tap, read, point, snap, reload, box, isolate }) => {
    const key = 'boopland.night-rail-guard.1';
    await tap('#night');
    await tap('.nights button:nth-child(3)');
    await tap('#go');
    await p.waitForFunction(() => probe().state.units.length >= 2);
    await tap('#go');
    const { state: s } = await read();
    assert.equal(s.n, 2);
    assert.equal(s.lane, 1);
    const pt = async (u) => point(255 + u.d, u.lane + 0.57, 640, 3, '#board');
    await p.touchscreen.tap(...(await pt(s.units[1])));
    const a = await read();
    assert.equal(a.state.focus, s.units[1].id);
    assert(a.paused);
    await snap();
    await reload();
    assert.equal((await read()).state.focus, a.state.focus);
    await box(844, 390);
    await p.mouse.click(...(await pt(s.units[1])));
    assert.equal((await read()).state.focus, null);
    await p.keyboard.press('t');
    assert.equal((await read()).state.focus, 0);
    await p.keyboard.press('t');
    assert.equal((await read()).state.focus, 1);
    await tap('#speed');
    await tap('#go');
    await p.waitForFunction(() => probe().state.units.some((u) => u.id === 1 && u.hp < 11));
    await tap('#go');
    await tap('[data-lane="0"]');
    assert.equal((await read()).state.focus, null);
    await isolate(key, async () => {
      await tap('#go');
      await p.waitForFunction(() => probe().state.units.length > 0);
      await tap('#go');
      await p.keyboard.press('t');
    });
  },
);
play(
  'silkwood-watch',
  hook('  load(random??db.current);', 's,ui:{lifted:ui.lifted},paused', 'watch.js'),
  async ({ p, tap, read, point, finger, snap, reload, box, isolate }) => {
    const spider = (i) => [i ? 518 : 122, 68, 640, 610, '#field'],
      key = 'boopland:silkwood-watch:1';
    await tap('#go');
    await finger('Start', ...spider(0));
    await p.waitForFunction(() => probe().ui.lifted === 1 && probe().s.time > 0.72);
    await snap();
    await finger('End');
    assert.equal((await read()).ui.lifted, 0);
    await p.waitForFunction(() => probe().s.time > 1.54);
    const a = await read();
    assert.equal(a.s.units[0].hp, 7);
    assert.equal(a.s.units[1].hp, 5);
    await finger('Start', ...spider(1));
    await p.waitForFunction(() => probe().ui.lifted === 2);
    await finger('Cancel');
    assert.equal((await read()).ui.lifted, 0);
    await p.keyboard.down('a');
    await p.keyboard.down('d');
    assert.equal((await read()).ui.lifted, 3);
    await tap('#go');
    await p.keyboard.up('a');
    await p.keyboard.up('d');
    const b = await read();
    assert.equal(b.ui.lifted, 0);
    await reload();
    assert.deepEqual((await read()).s, b.s);
    assert((await read()).paused);
    await box(844, 390);
    await tap('#go');
    await p.mouse.move(...(await point(...spider(0))));
    await p.mouse.down();
    await p.waitForFunction(() => probe().ui.lifted === 1);
    await p.mouse.move(...(await point(193, 554, 640, 610, '#field')));
    await p.mouse.up();
    assert.equal((await read()).s.posts[0], 1);
    assert.equal((await read()).ui.lifted, 0);
    await tap('#go');
    await isolate(key, async () => {
      await tap('#go');
      await p.keyboard.down('d');
      await tap('#go');
      await p.keyboard.up('d');
    });
  },
);
play(
  'roll-print',
  {
    ...hook(
      '  load(index);',
      'state,marks,steps:history.length,ghost,run:runs[index],draft:drag?.draft,locked,pending,grid:L.tiles.map(t=>gridXY(t))',
    ),
    'scene.js': (src) =>
      src.replace(
        '    return {fit,paint,hit,direction,overCube};',
        '    globalThis.gridXY=t=>[placed(t)[0]*z+left,placed(t)[1]*z+top,W,H,"#scene"]; return {fit,paint,hit,direction,overCube};',
      ),
  },
  async ({ p, tap, read, snap, box, draw, finger, reload, isolate }) => {
    const key = 'roll-print:album-v1';
    await tap('#peek');
    let { grid } = await read();
    const line = async (...ids) => {
      await finger('Start', ...grid[ids.shift()]);
      for (const n of ids) await finger('Move', ...grid[n]);
    };
    await line(0, 1, 4);
    const proof = await read();
    assert.equal(proof.draft.at(-1).done, 3);
    assert.equal(proof.run, '');
    await finger('Move', ...grid[1]);
    assert.equal((await read()).draft.length, 2);
    await finger('Move', ...grid[0]);
    await finger('End');
    assert.equal((await read()).steps, 0);
    await line(0, 1, 4);
    await snap();
    await finger('Cancel');
    assert.equal((await read()).run, '');
    await line(0, 1, 4);
    await finger('End');
    await p.waitForSelector('#popup[open]');
    assert.equal((await read()).run, '12');
    await tap('#dismiss');
    await tap('#undo');
    await reload();
    assert.equal((await read()).run, '1');
    await box(844, 390);
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await tap('#levels');
    await tap('[data-index="12"]');
    await tap('#peek');
    grid = (await read()).grid;
    await draw(...grid[0]);
    await p.mouse.down();
    await draw(...grid[1]);
    await draw(...grid[2]);
    await p.mouse.up();
    await p.waitForFunction(() => probe().run === '11' && !probe().locked);
    assert.equal((await read()).steps, 2);
    await p.keyboard.press('z');
    assert.equal((await read()).run, '1');
    await isolate(key, async () => {
      await tap('#restart');
      await p.keyboard.press('ArrowRight');
    });
  },
);
play(
  'tiny-wreck',
  hook(
    '  resize();enter(index);',
    `
  index,playing,outcome,turn:w.turn,positions:w.blocks.map(b=>b.p),
  film:!!film,armed:cam.tug?.beam,angle:cam.yaw,tug:history.at(-1)?.tug,
  wood:w.blocks.map(b=>view.project(b.p)).map(([x,y],i)=>[x,y,canvas.clientWidth,canvas.clientHeight,view.pick(x,y)])
`,
    'main.js',
  ),
  async ({ p, tap, read, draw, finger, snap, reload, isolate, box, get }) => {
    const beam = async (id) => {
      const [x, y, w, h, hit] = (await read()).wood[id];
      assert.equal(hit, id);
      return [x, y, w, h];
    };
    const held = async () => p.waitForFunction(() => probe().armed != null);
    const idle = async () => p.waitForFunction(() => !probe().playing && !probe().film);
    const [x, y, w, h] = await beam(1);
    await finger('Start', x, y, w, h);
    await held();
    await finger('Move', x + 64, y - 24, w, h);
    await snap();
    await finger('Move', x, y, w, h);
    await finger('End');
    assert.equal((await read()).turn, 0);
    await draw(x, y, w, h);
    await p.mouse.down();
    await held();
    await draw(x - 86, y, w, h);
    await p.mouse.up();
    await idle();
    const fallen = await read();
    assert.equal(fallen.turn, 1);
    assert.equal(fallen.outcome, 'won');
    assert(fallen.tug[0] < -0.8 && fallen.tug[1] > 0.4);
    await tap('#cw');
    await tap('#replay');
    await p.waitForFunction(() => probe().film && probe().turn === 1 && !probe().playing);
    assert.deepEqual((await read()).positions, fallen.positions);
    await idle();
    const key = 'tiny-wreck-v1';
    await reload();
    assert.equal(JSON.parse(await get(key)).best[0], 1);
    await tap('#levels');
    await tap('#list button:nth-child(7)');
    const [a, b, c, d] = await beam(4);
    await finger('Start', a, b, c, d);
    await held();
    await finger('Move', a + 90, b, c, d);
    await finger('End');
    await idle();
    const first = await read();
    assert.equal(first.turn, 1);
    assert.equal(first.outcome, '');
    assert(first.tug[0] > 0.8);
    await tap('#rewind');
    assert.equal((await read()).turn, 0);
    await box(844, 390);
    await p.locator('canvas').focus();
    await p.keyboard.press('Space');
    await p.keyboard.press('Shift+ArrowDown');
    assert.equal((await read()).turn, 1);
    assert((await read()).tug[1] > 0.5);
    await tap('#again');
    await isolate(key, async () => {
      await tap('#again');
      await tap('#sound');
    });
  },
);
play(
  'desk-sneak',
  {
    ...hook(
      '  configure(index);translate();',
      'index,route,t:s.t,id:s.cell.id,choice:preview?.choice,safe:preview?.slots[preview.choice].safe,after:preview?.slots[preview.choice].preview.cell.id,spin,pending:pending.length',
    ),
    'stage.js': (s) =>
      s.replace(
        'return {draw,pick};',
        'window.deskTarget=d=>{const h=hits.find(hit=>hit.d===d);return h&&[h.x,h.y,width,height]};return {draw,pick};',
      ),
  },
  async ({ p, get, read, draw, finger, snap, reload, isolate, box, tap }) => {
    const key = 'desk-sneak:v1:path0';
    const target = async () => {
      await p.waitForFunction(() => deskTarget(0));
      return p.evaluate(() => deskTarget(0));
    };
    const [x, y, w, h] = await target();
    await finger('Start', x, y, w, h, '#desk');
    await p.waitForFunction(() => probe().choice === 0);
    assert.equal((await read()).safe, false);
    await finger('Move', x + 46, y, w, h, '#desk');
    await p.waitForFunction(() => probe().choice === 2);
    const future = await read();
    assert(future.safe);
    assert.equal(future.t, 0);
    assert.equal(await get(key), '');
    await snap();
    await finger('End');
    await p.waitForFunction(() => probe().route === '440');
    assert.equal((await read()).id, future.after);
    await reload();
    assert.equal((await read()).route, '440');
    await tap('#undo');
    assert.equal(await get(key), '44');
    await tap('#reset');
    await box(844, 390);
    const [a, b, c, d] = await target();
    await draw(a, b, c, d, '#desk');
    await p.mouse.down();
    await p.waitForFunction(() => probe().choice === 0);
    await draw(a + 70, b - 65, c, d, '#desk');
    await p.mouse.up();
    assert.equal((await read()).t, 0);
    await p.keyboard.press('Shift+ArrowUp');
    await p.keyboard.press('Escape');
    assert.equal((await read()).choice, undefined);
    await p.keyboard.press('Shift+ArrowUp');
    await p.keyboard.press('ArrowRight');
    assert.equal((await read()).safe, false);
    await p.keyboard.press('Enter');
    assert.equal((await read()).t, 0);
    await p.keyboard.press('Shift+ArrowUp');
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Enter');
    await p.waitForFunction(() => probe().route === '440');
    assert.equal((await read()).spin, 0);
    await isolate(key, async () => {
      await tap('#reset');
      await tap('#wait');
    });
  },
);
play(
  'bubble-tea',
  hook('  s=restore();', 's,recipes,duos', 'tea.js'),
  async ({ p, read, draw, finger, tap, click, box, get, reload, snap, isolate }) => {
    const key = 'boopland:bubble-tea:1';
    const phase = (n) => p.waitForFunction((n) => probe().s.phase === n, n, { timeout: 10000 });
    const choice = (n) => '[data-row="1"][data-id="' + n + '"]';
    await tap(choice(1));
    await finger('Start', 1, 1, 2, 2, choice(3));
    await p.waitForTimeout(380);
    await finger('End');
    assert.equal((await read()).s.second, 3);
    assert.equal(await p.locator('.pick.half').count(), 2);
    await snap('blend');
    await reload();
    assert.equal((await read()).s.second, 3);
    await tap('#cup');
    await phase(1);
    assert.equal((await read()).s.balls.filter((b) => b.kind === 3).length, 13);
    await finger('Start', 1, 1, 2, 2, '#cup');
    await phase(2);
    await finger('End');
    await p.locator('#cup').focus();
    for (let i = 0; i < 5; i++) await p.keyboard.press(i % 2 ? 'ArrowRight' : 'ArrowLeft');
    await phase(3);
    await tap('#cup');
    await phase(4);
    await p.waitForFunction(() => probe().s.seal === 1);
    const saved = JSON.parse(await get(key));
    assert.deepEqual(saved.recipes, [4]);
    assert.equal(saved.duos[4], 3);
    await finger('Start', 1, 1, 2, 2, '#cup');
    await finger('Move', 1, 2, 4, 4, '#cup');
    await p.waitForFunction(() => probe().s.sips.length >= 8);
    assert((await read()).s.tip < -60);
    await snap();
    await finger('End');
    const half = await read();
    assert.equal(new Set(half.s.sips).size, half.s.sips.length);
    await reload();
    assert.deepEqual((await read()).s.sips, half.s.sips);
    await box(844, 390);
    await draw(1, 1, 4, 2, '#cup');
    await p.mouse.down();
    await draw(3, 1, 4, 2, '#cup');
    await p.waitForFunction(() => probe().s.tip > 60);
    await phase(5);
    await p.mouse.up();
    const done = await read();
    assert.equal(new Set(done.s.sips).size, 26);
    await snap('done');
    await tap('#book');
    assert.match(await p.locator('.recipe').innerText(), /琥珀珠 \+ 星星冻/);
    await tap('.recipe');
    assert.equal((await read()).s.second, 3);
    await click(choice(2));
    assert.equal((await read()).s.second, -1);
    await p.locator(choice(1)).focus();
    await p.keyboard.press('Shift+Enter');
    assert.equal((await read()).s.second, 1);
    // A neighbouring tab sealed a different pair. A new local selection must
    // preserve its flavour data along with the original collection entry.
    await p.evaluate((key) => {
      const other = JSON.parse(localStorage.getItem(key));
      other.recipes.unshift(18);
      other.duos[18] = 2;
      localStorage.setItem(key, JSON.stringify(other));
    }, key);
    await click(choice(0));
    await reload();
    assert.deepEqual((await read()).duos, { 4: 3, 18: 2 });
    await finger('Start', 1, 1, 2, 2, choice(3));
    await finger('Move', 0.15, 0.1, 1, 1, choice(3));
    await finger('Cancel');
    assert.equal((await read()).s.second, -1);
    await isolate(key, async () => {
      await tap(choice(0));
      await tap('#cup');
      await phase(1);
    });
  },
);
