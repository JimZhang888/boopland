'use strict';
// Run with node --test tests/middle/351-400.browser.cjs (PLAYWRIGHT_CORE and CHROME_CHANNEL optional).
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
      const [x, y] = args.length === 2 ? args : args.length ? await point(...args) : [];
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touch' + type,
        touchPoints: args.length ? [{ x, y, id: 1 }] : [],
      });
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
    const saved = async (k) => JSON.parse(await get(k));
    const key = (s) => p.keyboard.press(s);
    const loc = (s) => p.locator(s);
    const wait = (ms) => p.waitForTimeout(ms);
    const poke = async (...args) => p.touchscreen.tap(...(await point(...args)));
    const pulse = async (type, x, y) => finger(type, x, y);
    const now = new Date('2026-12-01T12:00:00Z');
    const freeze = async () => {
      await p.clock.install({ time: now });
      await reload();
      await p.clock.pauseAt(new Date(+now + 30000));
    };
    const tick = (ms) => p.clock.runFor(ms);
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
        key,
        loc,
        saved,
        wait,
        poke,
        freeze,
        tick,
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
      console.error(slug, errors, (await p.locator('body').innerText()).slice(0, 360));
      throw e;
    } finally {
      await c.close();
    }
  });
}
play('klondike', {}, async ({ p, tap, click, key, loc, snap, box, reload }) => {
  await key('d');
  const moves = await loc('#moves').textContent();
  await tap('#new-game');
  await tap('#finish-link');
  const col = (i) => '[data-pile="' + i + '"]';
  await tap(col(0));
  assert.equal(await loc('#finish-tray span').count(), 1);
  await click('#finish-back');
  for (const [i, n] of [1, 1, 1, 3, 0, 0, 0, 3, 3, 2, 2, 2].entries()) {
    await tap(col(n));
    if (i === 1) {
      await snap();
      await box(568, 320);
    }
    if (i === 6) await box(1280, 720);
  }
  assert.match(await loc('#finish-page').textContent(), /✓/);
  await click('#finish-next');
  assert.equal(await loc('#finish-tray span').count(), 0);
  await key('Escape');
  assert.equal(await loc('#moves').textContent(), moves);
  await reload();
  assert.equal(await loc('#moves').textContent(), moves);
});

play(
  'sky-traffic',
  hook("window.addEventListener('pagehide'", 'state,forecast:!!forecast', 'game.js'),
  async ({ p, tap, click, key, poke, read, box, snap, reload }) => {
    await tap('#primary');
    if (!(await read()).state.paused) await click('#pause');
    await tap('#flights button:first-child');
    const mark = async (x, y) => poke(x, y, 900, 700, '#map');
    await mark(300, 310);
    await mark(300, 310);
    await key('v');
    await key('v');
    await key('z');
    assert.equal((await read()).state.planes[0].route[0].outbound, 1);
    await mark(540, 180);
    await mark(540, 180);
    await snap();
    await key('p');
    assert((await read()).forecast);
    await reload();
    assert.deepEqual(
      (await read()).state.planes[0].route.map((q) => q.outbound),
      [1, 0],
    );
    await box(568, 320);
  },
);

play(
  'animal-link',
  hook(
    "window.addEventListener('pagehide'",
    'board, pair:E.findPair(board,rows,cols),matched,ended,mode',
    'game.js',
  ),
  async ({ p, tap, click, key, snap, read, box, loc, reload }) => {
    await p.selectOption('#difficulty', 'tide');
    const tile = (i) => '.tile[data-index="' + i + '"]';
    for (let n = 0; n < 18; n++) {
      const old = await read();
      const { a, b } = old.pair;
      if (n === 0) {
        await tap(tile(a));
        await snap();
        await tap(tile(b));
      } else if (n === 1) {
        await click(tile(a));
        await loc(tile(b)).focus();
        await key('Enter');
      } else {
        await p.evaluate(
          ([a, b]) => {
            const t = document.querySelector('#board').children;
            t[a].click();
            t[b].click();
          },
          [a, b],
        );
      }
      await p.waitForFunction((n) => probe().matched === n, n + 1);
    }
    assert.equal((await read()).ended, true);
    await box(568, 320);
    await reload();
    assert.equal((await read()).mode, 'tide');
  },
);

play(
  'reverse-command',
  hook(
    "window.addEventListener('pagehide'",
    "q:game?.current,expected:game?.current&&E.target(game.current),correct:game?.correct,round:game?.attempts,active:!lastResult&&phase==='playing'",
    'game.js',
  ),
  async ({ p, tap, click, key, read, snap, box }) => {
    await tap('[data-tab=classic]');
    await click('[data-mode=echo]');
    await tap('[data-action=start]');
    await p.waitForSelector('[data-answer]');
    let a = await read();
    await tap('[data-answer="' + a.expected + '"]');
    await p.waitForFunction(() => probe().round === 1 && probe().active);
    let b = await read();
    assert.equal(b.q.id, a.q.next);
    await snap();
    await key(
      { up: 'w', left: 'a', down: 's', right: 'd', red: '1', blue: '2', yellow: '3', green: '4' }[b.expected],
    );
    assert.equal((await read()).correct, 2);
    await key('p');
    await box(568, 320);
  },
);

play(
  'water-sort',
  hook(
    "window.addEventListener('boopland:languagechange'",
    'history,labelled,hintTarget,finished:finished()',
    'game.js',
  ),
  async ({ p, tap, click, key, snap, read, box, reload }) => {
    const choose = (i) => '[data-bottle="' + i + '"]';
    const variant = async () => {
      await click('#levels');
      await tap('#dialog-actions .primary');
    };
    await tap(choose(0));
    await tap(choose(3));
    await variant();
    assert.equal((await read()).history.length, 0);
    await snap();
    await click(choose(0));
    await click(choose(3));
    await key('u');
    assert.equal((await read()).history.length, 0);
    for (let n = 0; n < 4; n++) {
      await tap('#hint');
      await click(choose((await read()).hintTarget));
    }
    assert(!(await read()).finished);
    await reload();
    assert.equal((await read()).history.length, 4);
    await variant();
    assert.equal((await read()).history.length, 1);
    await variant();
    for (let i = 0; i < 3; i++) {
      await click('#hint');
      await tap(choose((await read()).hintTarget));
    }
    assert((await read()).finished);
    await box(568, 320);
  },
);

play(
  'forest-bomber',
  hook("window.addEventListener('pagehide'", 'fox:state.actors[0],bombs:state.bombs', 'game.js'),
  async ({ p, tap, key, read, poke, snap, box }) => {
    await tap('#primary');
    await key('d');
    await p.waitForFunction(() => probe().fox.x === 2 && !probe().fox.moveLeft);
    await key('j');
    await key('a');
    await p.waitForFunction(() => probe().fox.x === 1 && !probe().fox.moveLeft);
    let b = (await read()).bombs[0];
    assert.equal(b.x, 2);
    await snap();
    await poke(2.5, 1.5, 13, 11);
    let rolled = (await read()).bombs[0];
    assert(rolled.x > 2);
    assert.equal(rolled.explodeAt, b.explodeAt);
    await key('p');
    await box(568, 320);
  },
);

play(
  'three-move-duel',
  hook("window.addEventListener('pagehide'", 'page,ok:E.challenge(page,E.decode(drafts[page])).solved', 'game.js'),
  async ({ tap, click, key, read, snap, box, reload }) => {
    const open = async () => {
      await tap('#rivals');
      await click('.sheet-choice.twin');
    };
    await open();
    await key('4');
    await tap('[data-beat="1"]');
    await key('2');
    assert(!(await read()).ok);
    await key('Backspace');
    await snap();
    await tap('[data-beat="3"]');
    assert((await read()).ok);
    await key('ArrowRight');
    assert.equal((await read()).page, 1);
    await reload();
    await open();
    await key('ArrowLeft');
    assert((await read()).ok);
    await box(568, 320);
  },
);

play(
  'post-office-99',
  hook("window.addEventListener('pagehide'", 'd:draft()', 'desk.js'),
  async ({ p, tap, key, snap, box, read, finger, reload }) => {
    const at = async (id) =>
      p.evaluate((id) => {
        const pin = document.querySelector('[data-id="' + id + '"]');
        const v = new DOMPoint(0, -16).matrixTransform(pin.getScreenCTM());
        return [v.x, v.y];
      }, id);
    const swipe = async (ids, end = 'End') => {
      for (let i = 0; i < ids.length; i++) await finger(i ? 'Move' : 'Start', ...(await at(ids[i])));
      await p.waitForTimeout(120);
      await finger(end);
    };
    await swipe('IJF', 'Cancel');
    assert.equal((await read()).d.stamps.length, 0);
    await swipe('IJFJ');
    assert.equal((await read()).d.stamps.length, 1);
    await reload();
    assert.equal((await read()).d.stamps.length, 1);
    await key('Backspace');
    await swipe('IJFG');
    assert.equal((await read()).d.stamps.length, 3);
    await snap();
    await p.waitForTimeout(160);
    await tap('#send');
    await p.waitForFunction(() => probe().d.delivered);
    await box(568, 320);
  },
);

play(
  'pencil-futoshiki',
  hook("window.addEventListener('pagehide'", 'state,selected', 'game.js'),
  async ({ p, click, tap, key, read, snap, box, reload }) => {
    await click('#dialog-close');
    await tap('#fork');
    await tap('[data-action=fork]');
    const i = (await read()).selected;
    await key('1');
    assert.equal((await read()).state.values[i], 1);
    await snap();
    await reload();
    await key('b');
    await click('[data-action=swapBranch]');
    assert.equal((await read()).state.values[i], 0);
    await tap('#fork');
    await click('[data-action=swapBranch]');
    assert.equal((await read()).state.values[i], 1);
    await key('b');
    await tap('[data-action=keepBranch]');
    assert(!(await read()).state.alternate);
    await box(320, 568);
    await box(568, 320);
  },
);

play(
  'seat-harmony',
  hook("window.addEventListener('boopland:languagechange'", 's:state()', 'app.js'),
  async ({ tap, click, key, read, loc, snap, box, reload }) => {
    await tap('#modal-close');
    await click('[data-seat="0"]');
    await tap('[data-person="1"]');
    await tap('[data-seat="1"]');
    await tap('#pair');
    await click('[data-person="0"]');
    assert.equal((await loc('[data-seat="5"] .pair-tag').textContent()).trim(), '↝ 5');
    await snap();
    await tap('[data-seat="5"]');
    assert.deepEqual((await read()).s.placements.slice(0, 2), [4, 5]);
    assert.equal((await read()).s.moves, 4);
    await reload();
    await loc('#undo').focus();
    await key('Enter');
    assert.deepEqual((await read()).s.placements.slice(0, 2), [0, 1]);
    await box(320, 568);
    await box(568, 320);
  },
);

play(
  'garden-klotski',
  hook("Object.defineProperty(window,'GardenView'", 'history,state', 'game.js'),
  async ({ p, loc, finger, snap, read, key, reload, box }) => {
    const start = async () => {
      const b = await loc('#piece-1').boundingBox();
      await finger('Start', b.x + b.width * 0.5, b.y + b.height * 0.5);
      await finger('Move', b.x + b.width * 0.5, b.y + b.height * 1.37);
    };
    await start();
    await snap();
    await finger('Cancel');
    assert.equal((await read()).history.length, 0);
    await start();
    await finger('End');
    assert.deepEqual((await read()).state, [6, 4, 2]);
    assert.equal((await read()).history.length, 2);
    await reload();
    await key('u');
    await key('u');
    await loc('#piece-1').focus();
    await key('Shift+ArrowDown');
    assert.equal((await read()).history.length, 2);
    await box(568, 320);
  },
);

play(
  'blossom-flow',
  hook("window.addEventListener('boopland:languagechange'", 'state', 'game.js'),
  async ({ p, read, key, snap, finger, reload, box }) => {
    const touch = async (type, i) => finger(type, (i % 4) + 0.5, (i >> 2) + 0.5, 4, 4, '#board');
    await touch('Start', 12);
    await touch('Move', 0);
    await touch('Move', 3);
    await finger('End');
    const old = (await read()).state.paths[1];
    assert.deepEqual(old, [12, 8, 4, 0, 1, 2, 3]);
    await touch('Start', 4);
    await touch('Move', 5);
    await touch('Move', 1);
    await snap();
    await finger('End');
    assert.deepEqual((await read()).state.paths[1], [12, 8, 4, 5, 1, 2, 3]);
    await reload();
    await p.locator('#board').focus();
    await key('z');
    assert.deepEqual((await read()).state.paths[1], old);
    await box(568, 320);
  },
);

play(
  'snowlight-slide',
  hook("Object.defineProperty(window,'SnowlightGame'", 'state,id', 'game.js'),
  async ({ p, click, tap, key, snap, read, box, reload }) => {
    await key('ArrowUp');
    await tap('#journey');
    await click('#ordered');
    await tap('[data-level="0"]');
    assert.equal((await read()).id, 'o:0');
    await key('ArrowUp');
    assert.equal((await read()).state.mask, 0);
    await snap();
    await key('ArrowRight');
    assert.equal((await read()).state.mask, 1);
    await key('z');
    await reload();
    assert.equal((await read()).state.mask, 0);
    await key('ArrowRight');
    await key('ArrowLeft');
    await key('ArrowDown');
    await p.waitForSelector('#view-board');
    assert.equal((await read()).state.mask, 3);
    await click('#view-board');
    await tap('#journey');
    await tap('#ordered');
    await click('[data-level="0"]');
    assert.equal((await read()).id, 'c:0');
    assert.equal((await read()).state.mask, 1);
    await box(568, 320);
  },
);

play(
  'rabbit-merge',
  hook("window.addEventListener('pagehide'", 'drops:game.drops,vx:game.velocity,history', 'game.js'),
  async ({ p, finger, read, snap, box, key, click, reload }) => {
    const start = async () => {
      await finger('Start', 130, 410, 440, 580, '#field');
      await finger('Move', 230, 300, 440, 580, '#field');
    };
    await start();
    await finger('Cancel');
    assert.equal((await read()).drops, 0);
    await key('e');
    assert.equal((await read()).vx, 85);
    await start();
    await snap();
    await finger('End');
    const shot = await read();
    assert.equal(shot.drops, 1);
    assert(shot.history[0].vx > 200);
    await key('p');
    await reload();
    assert.equal((await read()).history[0].vx, shot.history[0].vx);
    await click('#review');
    await box(568, 320);
  },
);

play(
  'paper-circus',
  hook("grain();soundUI();switchTo('home');", 'trim:game?.trim,index:game?.index', 'game.js'),
  async ({ p, tap, click, key, freeze, tick, snap, read, box }) => {
    await freeze();
    await tap('#program');
    await click('.acts button:nth-of-type(3)');
    await p.keyboard.down('ArrowUp');
    await tick(160);
    await p.keyboard.up('ArrowUp');
    await tick(155);
    await snap();
    await tap('#up');
    await key('ArrowLeft');
    assert.equal((await read()).trim.force, 72);
    await tick(690);
    assert.equal((await read()).index, 1);
    await key('p');
    await p.clock.resume();
    await box(568, 320);
  },
);

play(
  'berry-loop',
  hook(
    'window.addEventListener("boopland:languagechange"',
    'g:O.gravity(path,s.n),pad,n:s.n,won:O.won(s),wave:anim?.waves[0].drop',
    'game.js',
  ),
  async ({ read, finger, snap, box, p, wait }) => {
    const { pad, n } = await read(),
      k = n + 2 * pad;
    const touch = async (type, i) =>
      finger(type, pad + (i % n) + 0.5, pad + Math.floor(i / n) + 0.5, k, k, '#board');
    await touch('Start', 6);
    for (const i of [11, 12, 11, 12, 7, 6]) await touch('Move', i);
    assert.equal((await read()).g, -1);
    await wait(60);
    await snap();
    await finger('End');
    await p.waitForFunction(() => probe().won);
    assert((await read()).wave.every((d) => d <= 0));
    await box(568, 320);
  },
);

play(
  'quilt-patches',
  hook("window.addEventListener('boopland:languagechange'", 's,selected', 'shop.js'),
  async ({ p, read, key, tap, click, snap, box, reload }) => {
    const item = '#rack button:nth-child(2)';
    const original = await read();
    await tap(item);
    await tap(item);
    await snap();
    await click('[data-turn="90"]');
    let changed = await read();
    assert.equal(changed.s.swaps, 1);
    assert.notEqual(changed.s.tray[1].id, original.s.tray[1].id);
    await reload();
    assert.equal((await read()).s.tray[1].id, changed.s.tray[1].id);
    await tap('#revert');
    assert.deepEqual((await read()).s.tray, original.s.tray);
    await key('2');
    await key('r');
    await tap('[data-turn="90"]');
    await key('Enter');
    assert.equal((await read()).s.moves, 1);
    await box(568, 320);
  },
);

play(
  'pond-steps',
  hook('  new ResizeObserver', 'state,leap,assisted,far', 'game.js'),
  async ({ tap, read, snap, box, reload, key, click, isolate }) => {
    const frog = '[data-cell="6"]';
    await tap(frog);
    assert((await read()).leap);
    await snap();
    await key('j');
    assert(!(await read()).leap);
    await click(frog);
    await tap('[data-cell="8"]');
    await reload();
    let x = await read();
    assert(x.state.sprung && x.assisted);
    assert.equal(x.state.pos, 8);
    await key('z');
    x = await read();
    assert.equal(x.state.pos, 6);
    assert.equal(x.far.length, 2);
    await box(568, 320);
    await isolate('boopland.pond-steps.v1');
  },
);

play(
  'ceiling-run',
  hook('  drawIcons();start();', 'y:run.y,hover:run.hover,hold:run.hold', 'game.js'),
  async ({ freeze, tick, p, finger, read, key, snap, box, isolate }) => {
    await freeze();
    await finger('Start', 190, 420);
    await tick(380);
    let s = await read();
    assert(s.hover && Math.abs(s.y - 0.5) < 1e-6);
    await snap();
    await finger('End');
    await tick(130);
    assert((await read()).y > 0.66);
    await key('r');
    await tick(600);
    await p.keyboard.down('Space');
    await tick(500);
    assert((await read()).hover);
    await key('p');
    assert.equal((await read()).hold, null);
    await p.keyboard.up('Space');
    await p.clock.resume();
    await box(568, 320);
    await isolate('boopland.ceiling-run.v1');
  },
);

play(
  'cake-halves',
  hook(
    '  load();\n  new ResizeObserver',
    'pin,result:result&&{stars:result.stars},line:drag?.line,best:scores[0]',
    'play.js',
  ),
  async ({ tap, p, read, snap, finger, key, box, reload, isolate, click }) => {
    await tap('#table');
    assert((await read()).pin);
    await finger('Start', 318, 475);
    await finger('Move', 290, 340);
    let s = await read();
    assert(s.line);
    await snap();
    await finger('Cancel');
    assert(!(await read()).result);
    await p.locator('#table').focus();
    await key('Escape');
    assert(!(await read()).pin);
    await click('#table');
    await key('ArrowLeft');
    assert((await read()).pin);
    await key('Enter');
    assert((await read()).result.stars);
    await reload();
    assert.notEqual((await read()).best, null);
    await box(568, 320);
    await isolate('boopland.cake-halves.1');
  },
);

play(
  'orbit-hopper',
  hook('start(home,true)\n  new ResizeObserver', 'phase,n,fuel,u,held', 'game.js'),
  async ({ p, freeze, tick, finger, read, point, snap, box, isolate, reload }) => {
    await freeze();
    const b = await point(1, 1, 2, 2, '#launch');
    await finger('Start', ...b);
    const u = (await read()).u;
    await tick(520);
    let r = await read();
    assert.equal(r.u, u);
    assert(r.fuel < 1.37 && r.fuel > 1.2);
    await snap();
    await finger('Cancel');
    await tick(70);
    assert((await read()).u !== u);
    await p.keyboard.down('f');
    await tick(160);
    await p.keyboard.up('f');
    assert.equal((await read()).phase, 'flight');
    await tick(1300);
    assert.equal((await read()).n, 1);
    await p.clock.resume();
    await reload();
    assert.equal((await read()).n, 1);
    await box(568, 320);
    await isolate('boopland.orbit-hopper.v1');
  },
);

play(
  'paper-diver',
  hook('  init();drawExamples();', 'phase,s,partial:frames.some(f=>f.pressure===.5)', 'game.js'),
  async ({ freeze, tick, finger, key, read, snap, box, reload, p, click, isolate }) => {
    await freeze();
    await finger('Start', 195, 460);
    await tick(150);
    await finger('Move', 195, 370);
    await tick(260);
    assert((await read()).s.pressure < 0.5);
    await snap();
    await finger('Move', 195, 460);
    await tick(50);
    assert.equal((await read()).s.pressure, 1);
    await finger('End');
    await reload();
    await p.keyboard.down('Space');
    await p.keyboard.down('Shift');
    await tick(540);
    assert.equal((await read()).s.pressure, 0.5);
    await p.keyboard.up('Space');
    await p.keyboard.up('Shift');
    await tick(3200);
    assert.equal((await read()).phase, 'result');
    await p.clock.resume();
    await click('#replay');
    assert((await read()).partial);
    await box(568, 320);
    await isolate('boopland-paper-diver-v1');
  },
);

play(
  'cat-seesaw',
  hook('  const init=art.ready', 's', 'game.js'),
  async ({ p, read, tap, click, key, snap, box, reload, isolate }) => {
    const first = '#queue button:first-child';
    await tap(first);
    assert.equal((await read()).s.q[0], 2);
    await snap();
    await key('1');
    assert.equal((await read()).s.q[0], 0);
    await key('1');
    await reload();
    assert.equal((await read()).s.q[0], 2);
    await click('#place');
    await p.waitForFunction(() => probe().s.moves.length > 0);
    await reload();
    const x = await read();
    assert.equal(x.s.moves[0][0], 2);
    assert.equal(await p.locator('#queue button').count(), 0);
    await box(568, 320);
    await isolate('boopland:cat-seesaw:1');
  },
);

play(
  'furball-roll',
  hook('    return game;', 'ball,drafting,count:thread.length,left:game.left', 'game.js'),
  async ({ freeze, tick, finger, snap, read, box, p, key, isolate }) => {
    await freeze();
    const fingerAt = (type, x, y) => finger(type, x, y, 420, 540, '#play');
    await fingerAt('Start', 210, 291);
    await tick(355);
    assert((await read()).drafting);
    for (const [x, y] of [
      [320, 282],
      [320, 98],
      [90, 98],
      [95, 390],
    ])
      await fingerAt('Move', x, y);
    await tick(40);
    await snap();
    await finger('End');
    await tick(260);
    let a = await read();
    assert(!a.drafting && a.ball.x > 300);
    await tick(2200);
    a = await read();
    assert.equal(a.count, 0);
    assert(a.left < 48);
    await key('Space');
    await key('ArrowRight');
    assert.equal((await read()).count, 1);
    await key('Space');
    await tick(420);
    assert.equal((await read()).count, 0);
    await p.clock.resume();
    await box(568, 320);
    await isolate('boopland:furball-roll:v1');
  },
);

play(
  'sweater-unravel',
  hook('  prepare();resize();\n  new ResizeObserver', 'state,log:data.log,pair:thread?.pair', 'game.js'),
  async ({ p, point, finger, read, snap, click, key, wait, reload, box, ordinary }) => {
    const a = '#ends button:first-child',
      b = '#ends button:last-child';
    const pt = (s) => point(1, 1, 2, 2, s);
    await finger('Start', ...(await pt(a)));
    await finger('Move', ...(await pt(b)));
    await wait(100);
    assert.deepEqual((await read()).pair, [0, 6]);
    await snap();
    await finger('End');
    await wait(210);
    assert.deepEqual((await read()).log, [[0, 6]]);
    await reload();
    assert.equal((await read()).state.knit, '1');
    await click('#undo');
    assert.deepEqual((await read()).log, []);
    await p.locator(a).focus();
    await key('Shift+Enter');
    await wait(210);
    assert.deepEqual((await read()).log, [[0, 6]]);
    await box(568, 320);
    await ordinary('boopland-sweater-unravel');
  },
);

play(
  'bear-gold-pan',
  hook('  save();\n  size();', 'pan:p,world,finger', 'game.js'),
  async ({ p, read, key, snap, box, wait, reload, finger, ordinary }) => {
    const { world: w } = await read();
    const move = (type, a, r = 0.38) =>
      finger(type, 330 + 299 * r * Math.cos(a), w.cy + w.ry * r * Math.sin(a), 660, w.h, '#pan');
    await move('Start', 0);
    for (let i = 1; i <= 9; i++) await move('Move', i * 0.4);
    await wait(80);
    const s = await read();
    assert(s.finger.turn >= Math.PI);
    await snap();
    await move('Move', 3.6, 0.8);
    await finger('End');
    const clean = (await read()).pan.clean;
    assert(clean > s.pan.clean + 5);
    await reload();
    assert.equal((await read()).pan.clean, clean);
    await p.locator('#pan').focus();
    for (let i = 0; i < 8; i++) await key('ArrowRight');
    assert((await read()).finger.turn >= Math.PI);
    await key('ArrowUp');
    assert.equal((await read()).finger.turn, 0);
    await key('Space');
    await box(568, 320);
    await ordinary('boopland:bear-gold-pan:1');
  },
);

play(
  'cat-stretch',
  hook(
    '  openLevel(current());',
    'seq:state.seq,before,won:state.won,w:view.w,h:view.h,points:puzzle.cats.map(c=>point(c.p))',
    'game.js',
  ),
  async ({ tap, p, read, point, snap, key, box, reload, isolate }) => {
    const cat = async (i) =>
      p.touchscreen.tap(
        ...(await point(...(await read()).points[i], (await read()).w, (await read()).h, '#scene')),
      );
    await key('2');
    assert.deepEqual((await read()).seq, [6]);
    await cat(1);
    assert.equal((await read()).before, 1);
    await cat(2);
    assert.deepEqual((await read()).seq, [11, 6]);
    await key('z');
    assert.deepEqual((await read()).seq, [6]);
    await key('Shift+Digit2');
    await key('3');
    await reload();
    assert.deepEqual((await read()).seq, [11, 6]);
    await key('z');
    assert.deepEqual((await read()).seq, [6]);
    await key('Shift+Digit2');
    await key('3');
    await cat(2);
    await snap();
    await cat(0);
    assert((await read()).won);
    await box(568, 320);
    await isolate('boopland.cat-stretch.v1');
  },
);

play(
  'jelly-cling',
  hook('  load(window.BooplandFeed', 'path,ice:data.ice,won:won(),replay', 'game.js'),
  async ({ p, read, tap, click, key, snap, reload, box, isolate }) => {
    const toggle = async () => {
      await tap('#levels');
      await click('#ice');
    };
    await key('ArrowRight');
    const normal = (await read()).path;
    await toggle();
    assert.equal((await read()).path, '');
    await tap('#levels');
    await tap('[data-level="8"]');
    await tap('[data-dir="0"]');
    await key('ArrowRight');
    await key('z');
    assert.equal((await read()).path, '0');
    await reload();
    assert((await read()).ice);
    await snap();
    for (const d of '103212101230') await key(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'][+d]);
    assert((await read()).won);
    await click('#replay');
    assert((await read()).replay);
    await click('#exit');
    await toggle();
    await tap('#levels');
    await tap('[data-level="1"]');
    assert.equal((await read()).path, normal);
    await box(568, 320);
    await isolate('boopland.jelly-cling.v1');
  },
);

play(
  'honey-heist',
  hook('  enter(first);resize();', 's,mode', 'watch.js'),
  async ({ p, freeze, tick, key, snap, poke, read, reload, box, isolate }) => {
    await freeze();
    const tap = (x, y) => poke(x, y, 600, 500, '#map');
    await key('1');
    await tap(156, 233);
    await p.evaluate(() => document.getElementById('go').click());
    await tick(1700);
    const a = (await read()).s.units[0];
    await tap(a.x, a.y - 8);
    assert.equal((await read()).s.focus, 1);
    await key('k');
    assert.equal((await read()).s.focus, 2);
    await tick(380);
    await snap();
    const r = await read();
    assert(r.s.units[1].hp < r.s.units[1].max);
    await p.evaluate(() => document.getElementById('go').click());
    await p.clock.resume();
    await reload();
    assert.equal((await read()).s.focus, 2);
    try {
      await box(568, 320);
    } catch (e) {
      console.log(
        await p.evaluate(() => [
          document.body.scrollHeight,
          ...Array.from(document.querySelectorAll('*'))
            .filter((el) => el.getBoundingClientRect().bottom > 321 || el.scrollHeight > 325)
            .map((el) => [el.tagName, el.id, el.getBoundingClientRect().bottom, el.scrollHeight]),
        ]),
      );
      throw e;
    }
    await isolate('boopland:honey-heist:1');
  },
);

play(
  'frost-thunder-wards',
  hook("  save('init');refresh();", 's,paused', 'play.js'),
  async ({ p, read, poke, click, tap, key, snap, reload, box, isolate }) => {
    await tap('[data-site="0"]');
    await poke(226, 100, 720, 640, '#spots');
    assert.equal((await read()).s.towers[0].seal.x, 226);
    await tap('[data-site="0"]');
    await click('[data-site="1"]');
    await key('m');
    assert((await read()).s.towers[1].seal);
    await poke(360, 314, 720, 640, '#spots');
    await snap();
    await reload();
    assert.equal((await read()).s.towers[0].seal.x, 226);
    await click('#go');
    await p.waitForFunction(() => probe().s.towers[0].cd > 0);
    assert(!(await read()).s.towers[0].seal);
    await click('#go');
    await box(568, 320);
    await isolate('boopland:frost-thunder-wards:1');
  },
);

play(
  'clockwork-starhold',
  hook('  select(first,false,true);', 'r:s.rings[0],popup', 'play.js'),
  async ({ p, tap, read, freeze, tick, snap, box, reload, isolate, key, poke }) => {
    await freeze();
    const hit = (s) => poke(1, 1, 2, 2, s);
    await hit('#go');
    await tick(200);
    await hit('#fit0');
    await tick(705);
    assert((await read()).r.spring);
    await snap();
    await key('a');
    assert((await read()).r.quick);
    await tick(370);
    assert.equal((await read()).r.axis, 1);
    await key('Shift+a');
    await tick(260);
    assert((await read()).r.winding);
    await key('Escape');
    await p.clock.resume();
    await reload();
    assert((await read()).r.winding);
    await box(568, 320);
    await isolate('boopland:clockwork-starhold:v1');
  },
);

play(
  'shadow-gallery',
  hook('  load(window.BooplandFeed', 'layout,pose,win,data', 'visit.js'),
  async ({ p, read, key, tap, click, wait, finger, snap, reload, box, isolate }) => {
    await tap('#book');
    await tap('#rollTab');
    await tap('#plates button:first-child');
    await wait(90);
    const q = await read(),
      r = await p.locator('#scene').boundingBox();
    const [[x, y]] = q.layout.panels;
    await finger('Start', r.x + x - 30, r.y + y);
    await finger('Move', r.x + x + 44, r.y + y);
    await finger('End');
    await wait(80);
    assert((await read()).pose[3] > 10);
    await snap();
    await click('#reset');
    assert.equal((await read()).pose[3], 0);
    await key('e');
    await reload();
    assert.equal((await read()).pose[3], 1);
    await p.evaluate(() => {
      for (const [k, n] of [
        ['e', 29],
        ['ArrowLeft', 40],
      ])
        for (let i = 0; i < n && !probe().win; i++)
          window.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k === 'e' ? 'KeyE' : k }));
    });
    const win = await read();
    assert(win.win && win.data.roll === 1 && !win.data.day && !win.data.night);
    await reload();
    assert((await read()).win);
    await box(568, 320);
    await isolate('boopland:shadow-gallery:v1');
  },
);

play(
  'demon-deal',
  hook('    function play()', 's:get(),outcome:R.outcome(get())', 'game.js'),
  async ({ tap, click, poke, key, snap, reload, read, isolate, box }) => {
    await tap('#levels');
    await click('#popup .grid button:nth-child(25)');
    const pick = () => poke(100, 350, 600, 684, '#board');
    await pick();
    await pick();
    assert.equal((await read()).s.round, 1);
    await reload();
    assert.equal((await read()).s.round, 1);
    await click('[data-action=undo]');
    assert.equal((await read()).s.round, 0);
    for (let i = 0; i < 3; i++) {
      await key('1');
      await key('Enter');
    }
    await key('3');
    await snap();
    await key('Enter');
    assert.equal((await read()).outcome, 1);
    await box(568, 320);
    await isolate('boopland:demon-deal:1');
  },
);

play(
  'piggyback-rally',
  hook('  openRace(window.', 'b:board(),route,busy:!!motion,gold:gold(index)', 'game.js'),
  async ({ tap, click, read, snap, reload, loc, p, key, isolate, box }) => {
    await tap('#tourBtn');
    await loc('.grid button').filter({ hasText: /^37$/ }).first().tap();
    const run = (i) => loc('.runner').nth(i);
    const idle = () => p.waitForFunction(() => !probe().busy);
    await run(1).tap();
    await idle();
    assert.deepEqual((await read()).b[3], [1, 2, 0]);
    await snap();
    await reload();
    assert.equal((await read()).route.length, 1);
    await click('#undoBtn');
    assert.equal((await read()).route.length, 0);
    for (const i of [2, 3, 1, 2, 1, 3]) {
      await key(String(i));
      await idle();
    }
    assert((await read()).gold);
    await box(568, 320);
    await isolate('boopland:piggyback-rally:v1');
  },
);

play(
  'fetch-flight',
  hook('  const index=feed?', 'a:g.a,result:g.result,stage:g.stage', 'game.js'),
  async ({ p, tap, key, read, box, snap, freeze, tick, isolate, loc }) => {
    for (let i = 0; i < 10; i++) await key('ArrowUp');
    const before = (await read()).a;
    await tap('#spin');
    assert((await read()).a.end > before.end);
    await key('s');
    assert((await read()).a.end < before.end);
    await snap();
    await box(320, 568);
    await box(568, 320);
    await freeze();
    const { a } = await read();
    assert.equal(a.spin, -1);
    assert(a.short && !before.short);
    await key('Space');
    await tick(Math.round(a.beat * 1000));
    const pos = await loc('#pad').boundingBox();
    await p.touchscreen.tap(pos.x + 20, pos.y + 20);
    await tick(1900);
    assert.equal((await read()).result, 'gold');
    await p.clock.resume();
    await isolate('boopland.fetch-flight.v1');
  },
);

play(
  'twenty-four',
  hook('  function suspend()', 'r:s.rack,left:M.left(s.rack),passed:s.passed', 'game.js'),
  async ({ tap, click, key, snap, read, reload, box, loc }) => {
    await tap('#train');
    await click('.rack-list');
    await tap('.rack-grid button:first-child');
    for (const i of [1, 2]) await tap('[data-card="' + i + '"]');
    await key('/');
    assert.equal((await read()).r.moves.length, 0);
    await click('[data-operator="*"]');
    await reload();
    assert.equal((await read()).left, '++');
    await key('z');
    assert.equal((await read()).left, '*++');
    for (const ch of ['1', '2', '*', '1', '2']) await key(ch);
    await snap();
    assert(await loc('[data-operator="*"]').isDisabled());
    for (const ch of ['+', '1', '2', '+']) await key(ch);
    assert.deepEqual((await read()).passed, [0]);
    await tap('#next');
    assert.equal((await read()).left, '**-');
    await box(568, 320);
  },
);

play(
  'paper-hook',
  hook('  headers(); showOverlay(); wake();', 'rope:state.rope', 'game.js'),
  async ({ p, loc, finger, freeze, tick, read, snap, box, key }) => {
    await freeze();
    const b = await loc('#hook').boundingBox();
    const x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    await finger('Start', x, y);
    await tick(70);
    await finger('Move', x, y - 84);
    await tick(618);
    const { rope } = await read();
    assert(rope.length < rope.initial - 50);
    await snap();
    await finger('End');
    assert.equal((await read()).rope, null);
    await key('r');
    await p.keyboard.down('Space');
    await p.keyboard.down('ArrowDown');
    await tick(270);
    const s = await read();
    assert(s.rope.length > s.rope.initial);
    await p.keyboard.up('ArrowDown');
    await p.keyboard.up('Space');
    await p.clock.resume();
    await box(568, 320);
  },
);

play(
  'paper-golf',
  hook('  function backgroundPause()', 'spin:game.backspin,can:game.canCheck(),shots:game.shots', 'game.js'),
  async ({ p, key, loc, freeze, tick, read, snap, box, isolate }) => {
    await freeze();
    const tap = async (s) => {
      const b = await loc(s).boundingBox();
      await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    };
    await tap('#strike');
    await tick(320);
    assert((await read()).can);
    await tap('#game');
    await tick(48);
    assert((await read()).spin > 0.75);
    await snap();
    await key('Space');
    assert.equal((await read()).shots, 1);
    await key('r');
    assert.equal((await read()).shots, 0);
    await key('Space');
    await tick(270);
    await key('Space');
    assert((await read()).spin > 0);
    await p.clock.resume();
    await box(568, 320);
    await isolate('boopland-paper-golf-v1');
  },
);

play(
  'climb-up',
  hook(
    '  const restored=!!slot();',
    'selected:[...selected],log:round().log,done:record.done,games:record.games',
    'game.js',
  ),
  async ({ tap, click, key, p, read, reload, snap, box }) => {
    await tap('#lessons');
    await click('.defenders');
    await tap('.courses button:first-child');
    await tap('#hand button:nth-child(1)');
    await tap('#hand button:nth-child(2)');
    await tap('#play');
    await key('u');
    assert.equal((await read()).log.length, 0);
    await tap('#play');
    await p.waitForFunction(() => probe().log.length === 3);
    await key('h');
    await snap();
    assert.equal((await read()).selected.length, 2);
    await reload();
    await click('#dialog-actions .primary');
    await key('h');
    await click('#play');
    await p.waitForFunction(() => probe().log.length === 6);
    await tap('#hand button');
    await click('#play');
    await p.waitForFunction(() => probe().done.includes(100));
    assert.equal((await read()).games, 0);
    await box(568, 320);
  },
);

play(
  'one-more-card',
  hook("  $('primary').onclick", 's:game.view()', 'game.js'),
  async ({ tap, loc, key, click, snap, reload, isolate, box, read }) => {
    await tap('#mode');
    await loc('#seed').fill('62');
    await click('#start');
    await tap('#kit');
    await tap('#scout');
    await tap('#bury');
    await tap('#primary');
    await reload();
    assert.equal((await read()).s.mult, 2);
    await tap('#kit');
    assert.match(await loc('#dig').innerText(), /14/);
    await loc('#dig').focus();
    await key('Enter');
    assert.equal((await read()).s.pot, 14);
    await snap();
    await box(568, 320);
    await isolate('boopland:one-more-card:v1');
  },
);

play(
  'tightrope-walk',
  hook('  language();resize();', 's,mode', 'game.js'),
  async ({ freeze, p, loc, read, tick, snap, key, finger, box }) => {
    await freeze();
    const spot = async (sel) => {
      const b = await loc(sel).boundingBox();
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    await p.touchscreen.tap(...(await spot('#start')));
    await tick(2400);
    await finger('Start', ...(await spot('#scene')));
    await tick(840);
    let a = await read();
    assert(a.s.plant > 0.65);
    await finger('End');
    await tick(80);
    assert((await read()).s.stride > 1);
    await snap();
    await key('ArrowDown');
    await tick(300);
    assert.equal((await read()).s.stride, 0);
    await p.keyboard.down('Space');
    await tick(510);
    assert((await read()).s.plant > 0.4);
    await key('p');
    assert.equal((await read()).mode, 'paused');
    await p.keyboard.up('Space');
    assert.equal((await read()).s.plant, 0);
    await p.clock.resume();
    await box(568, 320);
  },
);

play(
  'elevator-dispatch',
  hook('  function setupZones()', 'draft,commands:shift.commands', 'game.js'),
  async ({ tap, click, key, read, snap, reload, isolate, box, loc }) => {
    await tap('#planner');
    await loc('#express').selectOption('5');
    assert(await loc('.plan .floor-key').nth(4).isDisabled());
    await loc('.plan .floor-key').first().tap();
    assert.deepEqual((await read()).draft, [
      [1, 'to5'],
      [5, 'all'],
    ]);
    await snap();
    for (const ch of ['4', '3']) await key(ch);
    await loc('#express').selectOption('2');
    await loc('.plan .floor-key').first().click();
    assert.equal((await read()).draft.length, 4);
    await loc('.plan .ticket').last().tap();
    assert.equal((await read()).draft.length, 3);
    await click('#dialog-action');
    await reload();
    assert.equal((await read()).commands[0][2], 'to5');
    await box(568, 320);
    await isolate('boopland:elevator-dispatch:v1');
  },
);

play(
  'mancala',
  hook('  function humanMove(pit)', 'i:review?.trial?.index??-1,m:match.game.moves', 'game.js'),
  async ({ tap, key, click, read, box, snap, get, reload }) => {
    await tap('#start');
    await tap('#pit-2');
    const before = await get('boopland-mancala-v1');
    await tap('#review');
    await click('#pit-1');
    await key('2');
    assert.equal((await read()).i, 2);
    await tap('#prev');
    await snap();
    await tap('#forward');
    assert.equal((await read()).i, 2);
    await key('Escape');
    assert.equal((await read()).i, -1);
    await click('#exit');
    assert.equal(await get('boopland-mancala-v1'), before);
    await reload();
    await tap('#resume');
    assert.equal((await read()).m, 1);
    await box(568, 320);
  },
);

play(
  'domino-tiling',
  hook('  function cancelStroke()', 'state', 'app.js'),
  async ({ tap, loc, key, read, box, finger, snap, reload, isolate }) => {
    const cell = (i) => '[data-cell="' + i + '"]';
    for (const i of [0, 1, 4, 5]) await tap(cell(i));
    assert.deepEqual((await read()).state.joins, [
      [0, 1],
      [4, 5],
    ]);
    const pick = async (type, i) => {
      const b = await loc(cell(i)).boundingBox();
      await finger(type, b.x + b.width / 2, b.y + b.height / 2);
    };
    await pick('Start', 0);
    await pick('Move', 4);
    assert.equal(await loc('#preview .stroke').count(), 2);
    await snap();
    await finger('End');
    assert.deepEqual((await read()).state.joins, [
      [0, 4],
      [1, 5],
    ]);
    await reload();
    await key('z');
    assert.deepEqual((await read()).state.joins, [
      [0, 1],
      [4, 5],
    ]);
    await box(568, 320);
    await isolate('boopland-domino-tiling-v1');
  },
);

play(
  'siege-tactics',
  hook('  function pauseAI()', "u:E.unit(state,'p0'),undo:state.undo", 'game.js'),
  async ({ tap, key, click, snap, box, reload, read, isolate }) => {
    await tap('[data-level="0"]');
    await click('#dialogContent .primary');
    await tap('.tile[data-x="0"][data-y="3"]');
    await tap('.tile[data-x="1"][data-y="3"]');
    await tap('#guardButton');
    await key('Escape');
    await key('g');
    await click('#dialogContent .primary');
    assert((await read()).u.guard);
    assert.equal((await read()).undo, null);
    await snap();
    await reload();
    assert((await read()).u.guard);
    await box(568, 320);
    await isolate('boopland-siege-tactics-v1');
  },
);

play(
  'paper-blast-path',
  hook("  document.title=t('title');I.apply()", '...state', 'game.js'),
  async ({ p, tap, read, finger, key, wait, snap, box, click, reload }) => {
    await tap('#primaryButton');
    await tap('#placeButton');
    await p.waitForFunction(() => PaperBlastGame.snapshot().bomb);
    await finger('Start', 400, 200, 960, 600);
    await finger('Cancel');
    assert.equal((await read()).bomb.angle, undefined);
    await finger('Start', 120, 250, 960, 600);
    await finger('Move', 225, 320, 960, 600);
    await finger('End');
    await key('v');
    assert(Math.abs((await read()).bomb.angle - 0.19) < 0.01);
    await wait(60);
    await snap();
    await click('#blastButton');
    await p.waitForFunction(() => PaperBlastGame.snapshot().stats.seals === 1);
    await reload();
    assert.equal((await read()).rooms[0].seals[0], 's0');
    await box(568, 320);
  },
);

play('town-overseer', {}, async ({ p, tap, click, key, reload, loc, snap, box }) => {
  await tap('[data-scene="0"]');
  await click('#action');
  await tap('#swap');
  await tap('[data-index="8"]');
  await click('[data-index="10"]');
  assert.equal(await loc('.tile.post').getAttribute('data-index'), '8');
  assert.equal(await loc('.off-duty').getAttribute('data-index'), '16');
  await key('ArrowRight');
  await snap();
  await tap('#pause');
  await reload();
  assert.equal(await p.evaluate(() => TownGame.snapshot().post), 8);
  await click('#dialog-actions .primary');
  await key('g');
  assert.equal(await loc('.post,.off-duty').count(), 0);
  await box(568, 320);
});

play(
  'mist-sea-journal',
  hook('render();if(loaded.status===', 's', 'game.js'),
  async ({ p, tap, key, read, reload, snap, box, click, loc }) => {
    const action = (t) => '#modalActions button:has-text("' + t + '")';
    await tap('#close');
    await key('ArrowRight');
    await key('ArrowRight');
    await tap('#act');
    await tap(action('自动收纳'));
    await tap(action('挂饵布线'));
    await tap('#close');
    await key('ArrowLeft');
    await key('ArrowLeft');
    await reload();
    assert.equal((await read()).s.line.age, 2);
    await click('#close');
    await key('ArrowRight');
    await key('ArrowRight');
    await snap();
    await tap('#cargo');
    await tap(action('收线'));
    assert.equal((await read()).s.pending.id, 1);
    await tap(action('自动收纳'));
    assert.deepEqual((await read()).s.seen, [0, 1]);
    await p.evaluate(() => BooplandI18n.setLanguage('en', false));
    assert(!/[\u4e00-\u9fff]/.test(await loc('#notice').innerText()));
    await box(568, 320);
  },
);

play(
  'sand-springs',
  hook(
    'restore();enter(window.',
    'gate:sim.gate,n:strokes.length,time:sim.time,got:sim.pots[0].got,won:sim.won',
    'game.js',
  ),
  async ({ p, tap, key, click, read, loc, finger, box, snap, poke, saved, isolate }) => {
    const route = [
      [165, 81],
      [174, 190],
      [211, 277],
      [257, 361],
      [263, 457],
    ];
    for (let i = 0; i < route.length; i++) await finger(i ? 'Move' : 'Start', ...route[i], 420, 540);
    await finger('End');
    await click('#weir');
    await finger('Start', 270, 360, 420, 540);
    await finger('Cancel');
    assert(!(await read()).gate);
    await poke(211, 275, 420, 540);
    await tap('#undo');
    assert.equal((await read()).n, 1);
    assert(!(await read()).gate);
    await key('b');
    await poke(210, 247, 420, 540);
    await tap('#action');
    await p.waitForFunction(() => probe().time > 1.5);
    assert.equal((await read()).got, 0);
    await snap();
    await key('b');
    await p.waitForFunction(() => probe().won);
    const k = 'boopland-sand-springs-1';
    assert.equal((await saved(k)).stars[0], 2);
    await box(568, 320);
    await isolate(k, () => click('#reset'));
  },
);

play(
  'cloud-rescue',
  hook(
    'if(!window.BooplandFeed&&Number.isInteger(data?.route)',
    'sx,sy,left,top,feet,level,mode,won,animals',
    'game.js',
  ),
  async ({ p, tap, click, read, finger, loc, reload, box, key, saved, isolate, snap }) => {
    await tap('#map');
    await click('.ringBook');
    assert.equal(await loc('.grid button').count(), 12);
    await tap('.grid button:first-child');
    const { sx, sy, left, top, feet } = await read(),
      b = await loc('#field').boundingBox();
    const pt = (d) => [b.x + left + (143 + d) * sx, b.y + top + (424 + feet + 0.2 * d) * sy];
    await finger('Start', ...pt(-92));
    await finger('Move', ...pt(92));
    await p.waitForTimeout(65);
    await snap();
    await finger('End');
    await p.waitForFunction(() => probe().won);
    const k = 'boopland.cloud-rescue.v1',
      book = await saved(k);
    assert.equal(book.rings[0].stars, 3);
    assert.equal(book.scores[0], null);
    await reload();
    assert((await read()).level.ring);
    await key('r');
    assert.equal((await read()).mode, 'ready');
    await tap('#map');
    await tap('.ringBook');
    assert.equal(await loc('.grid button').count(), 24);
    await box(568, 320);
    await isolate(k, () => tap('#reset'));
  },
);
