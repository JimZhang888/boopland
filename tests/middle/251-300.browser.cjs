'use strict';
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { play } = require('./visit.cjs');
function run(slug, test, sizes) {
  play(
    slug,
    async (helpers) => {
      const { p, touch, loc, go, reload, tap, point, check, hand } = helpers;
      const wait = (ms) => p.waitForTimeout(ms);
      const xy = (u, v, sel = 'canvas', w, h) =>
        loc(sel)
          .first()
          .evaluate(
            (el, [u, v, w, h]) => {
              const r = el.getBoundingClientRect();
              return [r.x + (r.width * u) / (w || el.width || 1), r.y + (r.height * v) / (h || el.height || 1)];
            },
            [u, v, w, h],
          );
      const at = async (...args) => {
        const pos = await xy(...args);
        return touch ? p.touchscreen.tap(...pos) : p.mouse.click(...pos);
      };
      const drag = async (pts, sel, w, h, ms = 0, hold = false) => {
        const f = await hand();
        for (let i = 0; i < pts.length; i++) {
          if (i && ms) await wait(ms);
          await f[i ? 'move' : 'down'](...(await xy(...pts[i], sel, w, h)));
        }
        if (!hold) await f.up();
        return f;
      };
      const saves = () =>
        p.evaluate(() =>
          Object.fromEntries(
            Object.entries(localStorage).filter(
              ([k]) => !/^boopland-(?:feed-recent|language|play-history)/.test(k),
            ),
          ),
        );
      const clock = async () => {
        const start = new Date('2026-12-15T00:00:00Z');
        await p.clock.install({ time: start });
        await reload();
        await p.clock.pauseAt(new Date(+start + 30000));
        return (ms) => p.clock.runFor(ms);
      };
      await test({ ...helpers, xy, at, drag, saves, wait, clock });
    },
    sizes,
  );
}
run('school-goalkeeper', async ({ p, touch, clock, saved, key, hit, loc, check, reload }) => {
  const tick = await clock(),
    book = () => saved('boopland:school-goalkeeper:v1');
  const k = await p.evaluate(
    () => KeeperEngine.makeKicks(JSON.parse(localStorage.getItem('boopland:school-goalkeeper:v1')).games.match)[0],
  );
  await hit('#action');
  await tick(k.strike - 35);
  const choose = (i) => (touch ? hit(loc('.zone').nth(i)) : key('qweasd'[i]));
  await choose((k.zone + 3) % 6);
  await tick(130);
  assert.equal(await loc('.zone.adjust').count(), 1);
  await check('reach');
  await choose((k.zone + 1) % 3);
  await choose(k.zone);
  await tick(130);
  assert.equal(await loc('.zone.adjust').count(), 0);
  await tick(1200);
  const m = (await book()).games.match.moves[0];
  assert(m.turn > m.dive.delta);
  assert.equal(await loc('#score').innerText(), '1 : 0');
  await p.clock.resume();
  await reload();
  await loc('#replay').click();
  await loc('#seek').evaluate((el) => {
    el.value = el.max;
    el.dispatchEvent(new Event('input'));
  });
  assert(
    await loc('.zone')
      .nth(k.zone)
      .evaluate((e) => e.classList.contains('selected')),
  );
});

run('kite-on-the-wind', async ({ p, clock, hit, touch, point, hand, key, loc, check }) => {
  const tick = await clock();
  await hit('#start');
  const f = await hand();
  await f.down(...(await point('#reel', 0.5, 0.5)));
  await tick(1850);
  await f.up();
  await tick(64);
  assert.match(await loc('#trick').innerText(), /横切/);
  await check();
  const tension = async () => Number((await loc('#condition').innerText()).match(/(\d+)%/)[1]);
  const high = await tension();
  if (touch) await hit('#trick');
  else await key('Space');
  assert((await tension()) < high - 10);
  assert.doesNotMatch(await loc('#trick').innerText(), /横切/);
  await tick(160);
  assert.match(await loc('#status').innerText(), /横切/);
});

run('woodland-shutter', async ({ p, clock, hit, touch, key, loc, check, saved }) => {
  const tick = await clock(),
    focus = () => (touch ? hit('#focus') : key('f'));
  await focus();
  await tick(970);
  assert.match(await loc('#focus').innerText(), /追焦/);
  await focus();
  await tick(140);
  assert(await loc('#finder.panning').count());
  await check();
  if (touch) await hit('#shoot');
  else await key('Space');
  assert.equal(await loc('#finder.panning').count(), 0);
  assert.equal(await loc('#film').innerText(), '05');
  const data = await saved(await p.evaluate(() => WoodlandJournal.key));
  assert(data.state.shots[0].clarity >= 36);
});

run('last-ferry', async ({ p, touch, loc, tap, saved, key, reload, check }) => {
  const book = async () => (await saved('boopland-last-ferry-book-v2')).pages[0];
  if (touch) {
    await tap('.current [data-bit="1"]');
    await tap('.current [data-bit="4"]');
  } else {
    await key('1');
    await key('3');
  }
  const add = () => tap(loc('#dialog-body button.leg').first());
  await tap('#plan');
  await tap('[data-action="draft"]');
  await add();
  assert.deepEqual((await book()).moves, []);
  await tap('[data-action="undo"]');
  await add();
  await check();
  await tap('[data-action="dispatch"]');
  await p.waitForFunction(
    () => document.querySelector('#trips').textContent === '02' && !document.querySelector('#sail').disabled,
  );
  assert.deepEqual((await book()).moves, [5, 1]);
  await reload();
  await tap('#undo');
  assert.deepEqual((await book()).moves, [5]);
  assert.equal((await book()).selected, 1);
});

run('weather-florist', async ({ p, tap, touch, key, saved, loc, check, reload }) => {
  const click = (id) => tap('[data-key="' + id + '"]'),
    save = () => saved('boopland-weather-florist');
  for (let i = 0; i < 4; i++) await click('plus0');
  await click('open');
  await click('stock');
  await click('give0');
  await click('take1');
  await check();
  if (touch) await click('barter');
  else {
    await loc('[data-key=barter]').focus();
    await key('Enter');
  }
  assert.deepEqual((await save()).journal.at(-1), ['barter', 0, 1]);
  await reload();
  await click('stock');
  assert.equal(await loc('.exchange').count(), 0);
  await tap('#dismiss');
  await click('accent1');
  await click('serve');
  assert.equal((await save()).journal.at(-1)[0], 'serve');
});

run('tidepool-journal', async ({ p, loc, tap, check, saved, key, reload, touch }) => {
  const read = () => saved('boopland-tidepool-journal-v2');
  const [i, j, id] = await p.evaluate(() => {
    const t = Tidepool.restore(JSON.parse(localStorage.getItem('boopland-tidepool-journal-v2')).run);
    const i = t.flats[0].spots.findIndex(([id]) => Tidepool.phase(t, id) === 'open'),
      id = t.flats[0].spots[i][0];
    return [i, ['spade', 'net', 'tongs'].indexOf(Tidepool.species[id]), id];
  });
  await tap(loc('.spot').nth(i));
  await tap(loc('.tool').nth(j));
  await tap('#release');
  await tap('.free-choice');
  await check();
  if (touch) await tap('#secondary');
  else await key('Enter');
  assert.deepEqual((await read()).run.log.at(-1), ['release', id]);
  await reload();
  assert.equal(await loc('.slot.filled').count(), 0);
  assert.equal(await loc('#release').isVisible(), false);
});

run('attic-auction', async ({ p, touch, key, tap, loc, check, saved, reload }) => {
  const data = async () => (await saved('boopland:attic-auction:tour-v1')).current;
  await tap('[data-action=start]');
  await check();
  if (touch) await tap('[data-action=jump]');
  else {
    await loc('[data-action=jump]').focus();
    await key('Enter');
  }
  assert.equal((await data()).moves[0][3], 0);
  await reload();
  assert.equal(await loc('[data-action=jump]').count(), 0);
  assert.equal((await data()).moves[0][3], 0);
});

run('hillside-inn', async ({ p, tap, touch, loc, key, saved, reload, check }) => {
  const rooms = async () => (await saved('boopland:hillside-inn')).slots.classic.days[0][0];
  await tap('#card-reed');
  await tap('#pairRooms');
  assert.equal(await loc('.pairOffer:enabled').count(), 8);
  await check();
  await tap('#keys-0-1');
  assert.deepEqual((await rooms()).slice(0, 2), ['reed', 'robin']);
  if (touch) await tap('#undo');
  else await key('Control+z');
  assert.deepEqual(await rooms(), Array(6).fill(null));
  await tap('#card-robin');
  await tap('#pairRooms');
  await tap('#keys-4-3');
  await reload();
  assert.deepEqual((await rooms()).slice(3, 5), ['reed', 'robin']);
});

run('pencil-kakuro', async ({ p, tap, touch, loc, key, check, reload }) => {
  await tap('#dialog-close');
  const open = async () => {
    if (touch) await tap('#filter');
    else await key('c');
    await tap('.trial-start');
  };
  const d = async (n) => (touch ? tap('[data-trial="' + n + '"]') : key('' + n));
  await open();
  await d(3);
  await check();
  assert(await loc('#dialog-primary').isDisabled());
  await d(2);
  assert(await loc('#dialog-primary').isEnabled());
  await tap('#dialog-primary');
  assert.equal(await loc('#progress').innerText(), '2/11');
  await reload();
  assert.equal(await loc('#progress').innerText(), '2/11');
  if (touch) await tap('#undo');
  else await key('Control+z');
  assert.equal(await loc('#progress').innerText(), '0/11');
});

run('skyscraper-garden', async ({ p, loc, tap, point, hand, check, saved, reload, key, touch }) => {
  const board = async () => (await saved('boopland-skyscraper-garden-v1')).sessions['4-1'].board;
  if (await loc('#modal').isVisible()) await tap('#modal-close');
  for (const [i, v] of [
    [0, 3],
    [1, 2],
  ]) {
    await tap('[data-cell="' + i + '"]');
    await tap('#keypad [data-value="' + v + '"]');
  }
  const pt = (i) => point('#panorama [data-plot="' + i + '"]', 0.5, 0.5);
  const f = await hand();
  await f.down(...(await pt(0)));
  await f.move(...(await pt(1)));
  assert.equal(await loc('#panorama .drop').count(), 1);
  assert.deepEqual((await board()).slice(0, 2), [3, 2]);
  await check();
  await f.up();
  await p.waitForTimeout(70);
  assert.deepEqual((await board()).slice(0, 2), [2, 3]);
  await reload();
  await tap('#undo');
  assert.deepEqual((await board()).slice(0, 2), [3, 2]);
  if (!touch) {
    await tap('[data-cell="0"]');
    await key('Shift+ArrowRight');
    assert.deepEqual((await board()).slice(0, 2), [2, 3]);
  }
});

run('pocket-civilization', async ({ p, tap, touch, loc, check, key }) => {
  await tap('#start-game');
  const tile = async (n) => {
    const { x, y } = await p.evaluate((n) => PocketCivGame.tilePoint(n), n);
    if (touch) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
  };
  const scout = () => p.evaluate(() => PocketCivGame.snapshot().units.find((u) => !u.owner && u.kind === 'scout'));
  await tile(55);
  await tile(42);
  assert.equal((await scout()).tile, 42);
  await tap('#relieve');
  await check();
  if (touch) await tap('#relieve-41');
  else {
    await loc('#relieve-41').focus();
    await key('Enter');
  }
  assert.equal((await scout()).tile, 41);
  assert.equal((await scout()).moves, 1);
  await tap('#undo');
  assert.equal((await scout()).tile, 42);
});

run('charm-reels', async ({ p, loc, key, tap, touch, check, reload }) => {
  const state = () => p.evaluate(() => CharmApp.getState());
  await tap('#modal-actions .primary');
  await tap('#primary');
  await tap(loc('#reels button').first());
  const s = await state();
  await tap('#plan');
  await tap('[data-tab=lineRoll]');
  await tap('[data-lane="3"]');
  assert.equal(await loc('.mini.picked').count(), 2);
  await check();
  if (touch) await tap('#roll-line');
  else {
    await loc('#roll-line').focus();
    await key('Enter');
  }
  const x = await state();
  assert.equal(x.rerolls, s.rerolls - 1);
  assert(x.locked[0]);
  for (const i of [0, 1, 2, 4, 5, 7, 8]) assert.equal(x.board[i], s.board[i]);
  await reload();
  assert.deepEqual((await state()).frames, x.frames);
});

run('ricochet-delvers', async ({ p, clock, hit, touch, point, hand, check }) => {
  const tick = await clock(),
    hero = () => p.evaluate(() => RicochetGame.snapshot().hero);
  await hit('[data-action=start]');
  await tick(1660);
  const target = await p.evaluate(() => RicochetEngine.intercept(RicochetGame.snapshot()));
  assert(target && Math.abs(target.x - 300) < 1);
  const stick = await hand();
  if (touch) {
    await stick.down(...(await point('#stick', 0.5, 0.5)));
    await stick.move(...(await point('#stick', 0.75, 0.5)));
  } else await p.keyboard.down('ArrowRight');
  await tick(150);
  assert(
    await p.evaluate(() => RicochetGame.snapshot().effects.some((f) => f.kind === 'ring' && f.radius === 30)),
  );
  if (touch) await stick.up();
  else await p.keyboard.up('ArrowRight');
  await tick(1440);
  const f = await hand();
  if (touch) {
    await f.down(...(await point('#stick', 0.5, 0.5)));
    await f.move(...(await point('#stick', 0.83, 0.5)));
  } else await p.keyboard.down('ArrowRight');
  await tick(160);
  const h = await hero();
  assert(h.paddle > 0 && h.x > 300);
  await check();
  if (touch) await f.up();
  else await p.keyboard.up('ArrowRight');
  await tick(96);
  assert(!(await hero()).paddle);
});

run('salvage-shift', async ({ p, clock, hit, touch, loc, key, check }) => {
  const tick = await clock();
  await hit('#modal-actions .primary');
  await tick(110);
  const view = () => p.evaluate(() => SalvageGame.snapshot());
  const before = await view();
  if (touch) {
    await hit('#map');
    await tick(48);
    await hit('#pulse');
  } else {
    await key('m');
    await key('q');
  }
  await tick(100);
  assert.equal(await loc('#pulse').getAttribute('aria-pressed'), 'true');
  await check();
  const [x, y] = await p.evaluate(() => {
    const g = SalvageGame.snapshot().guards[0],
      q = SalvageEngine.center(SalvageEngine.cell(g.x, g.y)),
      v = SalvageGame.worldToScreen(q.x, q.y),
      r = document.querySelector('#world').getBoundingClientRect();
    return [r.x + v.x, r.y + v.y];
  });
  if (touch) await p.touchscreen.tap(x, y);
  else await p.mouse.click(x, y);
  await tick(32);
  const after = await view();
  assert.equal(after.pulse, before.pulse - 1);
  assert(after.guards[0].alert > 3 && after.guards[0].stunned === 0);
});

run('night-guestbook', async ({ p, loc, touch, key, tap, check, reload }) => {
  const snapshot = () => p.evaluate(() => NightGuestbookUI.snapshot());
  await tap('#modal-primary');
  await tap('#modal-primary');
  const n = (await snapshot()).checks;
  await tap('#pair');
  if (touch) await tap('#pair-1');
  else {
    await loc('#pair-1').focus();
    await key('Enter');
  }
  const s = await snapshot();
  assert.equal(s.checks, n - 1);
  assert.equal(s.pair.b, 1);
  assert.match(await loc('#dialog-body').innerText(), /两人共/);
  await check();
  await reload();
  await tap('#modal-primary');
  await tap('#pair');
  assert.deepEqual((await snapshot()).pair, s.pair);
  assert.equal(await loc('.pair-choice:enabled').count(), 0);
});

run('rescue-dispatch', async ({ p, loc, tap, touch, check, reload, key }) => {
  const task = () => p.evaluate(() => DispatchGame.getState().tasks[2]);
  await tap('[data-modal-action="start"]');
  await tap('[data-pin="2"]');
  await tap('#suggest');
  const pick = '[data-reserve="0"]';
  if (touch) await tap(pick);
  else {
    await loc(pick).focus();
    await key('Enter');
  }
  assert.equal((await task()).booking.tick, 1);
  await tap('#suggest');
  await check();
  await tap('[data-unreserve]');
  assert(!(await task()).booking);
  await tap('#suggest');
  await tap(pick);
  await reload();
  assert.equal((await task()).booking.tick, 1);
  await tap('#advance');
  assert.equal((await task()).status, 'active');
});

run('deep-dig-notebook', async ({ tap, key, touch, saved, reload, check, p }) => {
  const state = async () => JSON.parse((await saved('boopland-deep-dig-notebook-v1')).payload);
  await tap('#modal-footer button:first-child');
  for (let i = 0; i < 4; i++) await key('ArrowDown');
  assert.equal((await state()).y, 1);
  if (touch) {
    await tap('#route');
    await tap('.descend');
  } else await key('f');
  assert.equal(await p.locator('.pulse-faces b').count(), 3);
  await check();
  await tap('#fire-pulse');
  assert.equal((await state()).energy, 26);
  await reload();
  await tap('#modal-footer button:first-child');
  await key('ArrowDown');
  assert.equal((await state()).bag.length, 1);
});

run('relic-cabinet', async ({ p, loc, tap, touch, key, check, saved, reload }) => {
  const state = () => saved('boopland-relic-cabinet-v1');
  await tap('#modal-actions .primary');
  await tap('#modal-actions .primary');
  await tap('#balance');
  const pieces = loc('[data-weigh]');
  for (let i = 0; i < 3; i++) await tap(pieces.nth(i));
  await tap('#weigh-submit');
  assert.deepEqual((await state()).observations, {});
  const sums = (await loc('.balance-sums b').allTextContents()).map((v) => +v.split('=')[1].trim().split(' ')[0]);
  for (let i = 0; i < 3; i++)
    await loc('[data-weight="' + i + '"]').selectOption(
      String((sums[i] + sums[(i + 2) % 3] - sums[(i + 1) % 3]) / 2),
    );
  if (touch) await tap('#weigh-submit');
  else {
    await loc('#weigh-submit').focus();
    await key('Enter');
  }
  assert.equal(Object.keys((await state()).observations).length, 3);
  await check();
  await reload();
  assert.deepEqual(Object.values((await state()).observations), [['scale'], ['scale'], ['scale']]);
});

run('wasteland-rewild', async ({ p, loc, tap, touch, key, reload, saved, check }) => {
  const tile = (i) => tap('[data-tile="' + i + '"]'),
    tool = (k) => tap('#toolbar [data-tool="' + k + '"]'),
    apply = () => tap('#apply');
  const s = async () => (await saved('wasteland-rewild-v1')).state;
  await tap('#modalActions button:last-child');
  await tile(7);
  await apply();
  await tool('wet');
  await tile(8);
  await apply();
  await tool('recycle');
  await apply();
  await tile(9);
  assert((await loc('.landing').count()) > 0);
  await check();
  if (touch) await apply();
  else await key('Enter');
  assert.equal((await s()).cells[9].plant, 'wet');
  assert.equal((await s()).cells[8].plant, null);
  await reload();
  await tap('#undo');
  assert.equal((await s()).cells[8].plant, 'wet');
  assert.equal((await s()).credit, 27);
});

run('raccoon-mischief', async ({ p, tap, touch, check, hand, point, key, wait, reload }) => {
  const otto = () => p.evaluate(() => raccoonSnapshot().npcs.find((n) => n.id === 'otto'));
  await tap('#panel .primary');
  let finger;
  if (touch) {
    finger = await hand();
    await finger.down(...(await point('#noise', 0.5, 0.5)));
    const dest = await p.evaluate(() => {
      const b = document.querySelector('#world').getBoundingClientRect(),
        c = raccoonScreen();
      return [b.x + (300 - c.x) * c.scale, b.y + (390 - c.y) * c.scale];
    });
    await finger.move(...dest);
  } else {
    await key('q');
    for (let i = 0; i < 5; i++) await key('ArrowLeft');
  }
  await wait(70);
  await check();
  if (touch) await finger.up();
  else await key('q');
  const n = await otto();
  assert.equal(n.mode, 'investigate');
  assert(Math.abs(n.target.x - 300) < 2);
  assert.equal(await p.evaluate(() => raccoonSnapshot().player.held), null);

  // A quiet landing attracts Otto, but only the more distant bell draws him beyond the stall.
  const snapshot = () => p.evaluate(() => raccoonSnapshot());
  const before = await snapshot();
  assert.equal(before.done[3], false);
  await p.waitForFunction((t) => raccoonSnapshot().time >= t + 2.85, before.time);
  const bell = before.items.find((item) => item.id === 'bell');
  const destination = await p.evaluate(({ x, y }) => {
    const b = document.querySelector('#world').getBoundingClientRect(),
      c = raccoonScreen();
    return [b.x + (x - c.x) * c.scale, b.y + (y - c.y) * c.scale];
  }, bell);
  const aim = finger || (await hand());
  await aim.down(...(await point('#noise', 0.5, 0.5)));
  await aim.move(...destination);
  await aim.up();
  assert.deepEqual((await otto()).target, { x: bell.x, y: bell.y });
  await p.waitForFunction(() => raccoonSnapshot().done[3]);
  const end = await snapshot();
  assert.equal(end.catches, 0);
  assert.deepEqual([end.player.x, end.player.y], [before.player.x, before.player.y]);
  await tap('#pause');
  await reload();
  assert.equal((await snapshot()).done[3], true);
});

run('clay-studio', async ({ p, loc, hand, touch, key, tap, check, saved, reload }) => {
  const radius = async () => (await saved('boopland.clay-studio.1')).drafts[0].p.r;
  await tap('#rib');
  const f = await hand(),
    { x, y, width: w, height: h } = await loc('#stage').boundingBox(),
    scale = Math.min(w / 350, h / 296, 2.55);
  const cy = y + (h + (140 - (w / scale < 470 && h / scale > 385 ? 109 : 54)) * scale) / 2;
  await f.down(x + w / 2 + 126 * scale, cy - 124 * scale);
  await f.move(x + w / 2 + 63 * scale, cy - 20 * scale);
  await check();
  await f.up();
  const r = await radius();
  assert(Math.abs(2 * r[40] - r[32] - r[48]) < 0.05);
  await tap('#undo');
  assert.notDeepEqual(await radius(), r);
  await tap('#redo');
  assert.deepEqual(await radius(), r);
  await reload();
  assert.deepEqual(await radius(), r);
  if (!touch) {
    await tap('#rib');
    await key('Space');
    await key('ArrowUp');
    await key('ArrowRight');
    await key('Space');
    assert.notDeepEqual(await radius(), r);
  }
});

run('snack-shelves', async ({ tap, touch, loc, check, reload, saved, key }) => {
  const log = async () => (await saved('boopland.snack-shelves.1')).log;
  await tap('[data-pos="9"]');
  const target = loc('[data-pos="3"].trade');
  assert.equal(await target.count(), 1);
  await check();
  if (touch) await tap(target);
  else {
    await target.focus();
    await key('Enter');
  }
  assert.deepEqual(await log(), [[9, 3, 1]]);
  await reload();
  assert.equal(await loc('#packages strong').textContent(), '1 / 3');
  await tap('#undo');
  assert.deepEqual(await log(), []);
  assert.equal(await loc('#packages strong').textContent(), '0 / 3');
});

run('picnic-bus', async ({ p, loc, tap, touch, key, reload, saved, check }) => {
  const log = async () => (await saved('boopland.picnic-bus.v1')).drafts[0].actions;
  if (touch) {
    await tap('[data-lane="1"]');
    await tap('[data-lane="2"]');
  } else {
    await key('2');
    await key('3');
  }
  await tap('#queue');
  assert.equal(await loc('[data-priority]').count(), 3);
  await check();
  await tap('[data-priority="3"]');
  assert.deepEqual(await log(), [1, 2, -3]);
  await reload();
  assert.equal(await loc('#count').textContent(), '2 / 12');
  await tap('#undo');
  assert.deepEqual(await log(), [1, 2]);
  await tap('#queue');
  assert.equal(await loc('[data-priority]').count(), 3);
});

run('marble-maze', async ({ p, touch, clock, key, hit, hand, point, loc, check }) => {
  const tick = await clock(),
    phase = () => loc('#hop').getAttribute('data-phase');
  if (touch) await hit('#hop');
  else await key('j');
  assert.equal(await phase(), 'armed');
  let f;
  if (touch) {
    f = await hand();
    await f.down(...(await point('#stage', 0.33, 0.5)));
    await f.move(...(await point('#stage', 0.6, 0.5)));
  } else await p.keyboard.down('ArrowRight');
  await tick(165);
  assert.equal(await phase(), 'air');
  await check();
  if (touch) await f.up();
  else await p.keyboard.up('ArrowRight');
  await tick(240);
  assert.equal(await phase(), 'cool');
  await tick(950);
  assert.equal(await phase(), 'ready');
  await hit('#reset');
  assert.equal(await loc('#time span').textContent(), '0.0');
});

run('pocket-vortex', async ({ p, touch, key, hit, loc, check, clock, reload }) => {
  const tick = await clock();
  const state = () => p.evaluate(() => JSON.parse(sessionStorage.getItem('boopland.pocket-vortex.1')));
  await hit('#street');
  await tick(50);
  if (touch) await hit('#portal');
  else await key('r');
  const mark = (await state()).anchor;
  assert(mark);
  await hit('#street', 0.92, 0.5);
  await tick(615);
  await check();
  await hit('#pause');
  const away = await state();
  assert(away.x > mark.x + 35);
  await reload();
  await hit('#actions .primary');
  await hit('#portal');
  const back = await state();
  assert.equal(back.x, mark.x);
  assert.equal(back.score, away.score);
  assert(!back.anchor);
  assert(await loc('#portal').isDisabled());
});

run('bumper-ring', async ({ p, touch, clock, key, hand, loc, check }) => {
  const tick = await clock(),
    state = () => loc('#meter').getAttribute('data-state');
  let f, x, y, d;
  if (touch) {
    const b = await loc('#stage').boundingBox();
    x = b.x + b.width / 2;
    y = b.y + b.height * 0.65;
    d = Math.max(32, Math.min(52, b.height * 0.108));
    f = await hand();
    await f.down(x, y);
    await f.move(x, y - d);
  } else await p.keyboard.down('ArrowUp');
  await tick(376);
  assert.equal(await state(), 'half');
  if (touch) await f.move(x, y);
  else await key('x');
  await tick(50);
  assert.equal(await state(), 'brace');
  await check();
  if (touch) await f.up();
  else await p.keyboard.up('ArrowUp');
  await tick(310);
  assert.notEqual(await state(), 'brace');
});

run('meadow-herder', async ({ p, loc, touch, tap, key, clock, hit, reload, saved, check }) => {
  const tick = await clock(),
    mode = () => loc('#creep').getAttribute('aria-pressed');
  if (touch) await hit('#creep');
  else await key('c');
  assert.equal(await mode(), 'true');
  await hit('#field', 0.27, 0.46);
  await tick(550);
  await check();
  await hit('#pause');
  assert((await saved('boopland:meadow-herder:1')).run.crouched);
  await reload();
  assert.equal(await mode(), 'true');
  await hit('#continue');
  await hit('#creep');
  assert.equal(await mode(), 'false');
});

run('three-second-club', async ({ p, hit, loc, clock, wait, at, drag, check, saved }) => {
  const tick = await clock(),
    id = () => p.evaluate(() => state.id);
  await hit('#practice');
  await wait(100);
  await loc('#relay').waitFor();
  await hit('#relay');
  const path = await p.evaluate(() => state.order.map((_, i) => Club.centers(state)[state.order.indexOf(i)]));
  await tick(1750);
  for (const pair of path) await at(...pair, '#field', 400, 360);
  await tick(890);
  assert.equal(await id(), 21);
  const { x, y, goal } = await p.evaluate(() => ({ x: state.x, y: state.y, goal: state.goal }));
  const f = await drag(
    [
      [x, y],
      [x, 50],
      [193, 50],
    ],
    '#field',
    400,
    360,
    0,
    true,
  );
  await tick(65);
  await check();
  const end = await loc('#field').evaluate((c, goal) => {
    const r = c.getBoundingClientRect();
    return [r.left + (r.width * goal) / 400, r.top + (r.height * 78) / 360];
  }, goal);
  await f.move(...end);
  await f.up();
  await tick(930);
  assert.equal(await id(), 22);
  for (const t of [0.25, 0.75]) {
    await tick(Math.round(await p.evaluate((t) => lead + (t - state.t) * state.duration, t)));
    await at(200, t === 0.25 ? 110 : 247, '#field', 400, 360);
  }
  await tick(930);
  assert.match(await loc('#summary').textContent(), /3 \/ 3/);
  assert(!(await saved('boopland:three-second-club:1'))?.stamps.some(Boolean));
});

run('goldfish-scoop', async ({ p, clock, hit, at, loc, check, reload, saved, hand, xy }) => {
  const tick = await clock();
  await loc('#bait').waitFor();
  await hit('#bait');
  await hit('#pond', 0.35, 0.24);
  await tick(71);
  const state = () => p.evaluate(() => Goldfish.round);
  const { bait, h } = await state();
  assert.equal(bait.id, 0);
  await check();
  await p.clock.resume();
  await reload();
  await loc('#bait').waitFor();
  assert.equal((await state()).portions, 1);
  const f = await hand();
  await p.waitForFunction(
    () => Goldfish.round.bait && Scoop.distance(Goldfish.round.fish[0], Goldfish.round.bait) < 12,
  );
  await f.down(...(await xy(bait.x, bait.y, '#pond', 480, h)));
  await p.waitForFunction(() => Goldfish.round.net?.ready);
  await f.up();
  assert.deepEqual((await saved('boopland:goldfish-scoop:1')).round.haul, [0]);
});

run('domino-cascade', async ({ p, tap, loc, hand, check, key, saved, reload }) => {
  const board = async () => (await saved('boopland:domino-cascade:1')).designs[0];
  await tap('#studio');
  await tap(loc('.slot').first());
  const pts = await loc('canvas').evaluate((c) => {
    const r = c.getBoundingClientRect(),
      l = TableArt.layout(Workshop.free.grid, r.width, r.height);
    return [2, 8, 6, 12].map((x) => {
      const [u, v] = l.point({ x, y: 4 });
      return [u + r.left, v + r.top];
    });
  });
  async function row() {
    const f = await hand();
    await f.down(...pts[0]);
    for (const pt of pts.slice(1)) await f.move(...pt);
    await f.up();
    assert.equal((await board()).length, 7);
  }
  await row();
  await check();
  await key('Control+z');
  assert.equal((await board()).length, 2);
  await row();
  await reload();
  assert.equal((await board()).length, 7);
  await tap('#push');
  await loc('#seek').focus();
  await key('End');
  await p.waitForFunction(() => document.querySelector('#goals span').textContent === '1 / 1');
});

run('parallax-village', async ({ p, loc, hit, tap, check, saved, reload, key }) => {
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const board = () => saved('boopland:parallax-village:1');
  await tap('#map');
  await tap(loc('.level').nth(18));
  const step = async (i) => hit('#places button[value="' + i + '"]');
  await step(1);
  await check();
  await step(2);
  await reload();
  await key('z');
  assert.deepEqual((await board()).route, [1]);
  await step(2);
  await key('ArrowRight');
  await step(3);
  await loc('#panel.win').waitFor();
  assert.deepEqual((await board()).best[18], [1, 2, 'right', 3]);
  await tap('footer .primary');
  await tap('#map');
  assert(await loc('.level').nth(1).isDisabled());
  assert(await loc('.level').nth(19).isEnabled());
});

run('time-mender', async ({ p, key, tap, loc, saved, check, hit }) => {
  const read = () => saved('boopland:time-mender:1');
  await tap('#plan');
  await tap('#tick');
  await key('z');
  await tap('#fast');
  await check();
  assert.deepEqual((await read()).route, []);
  await key('3');
  assert.equal(await loc('#plan').textContent(), '▶ 2');
  await key('p');
  await p.waitForFunction(() => document.querySelector('dialog').open);
  assert.deepEqual((await read()).best[0], [3, 0]);
  await tap('[data-do=reset]');
  await tap('#plan');
  await tap('#fast');
  await tap('#tick');
  // Freeze the animation before committing. Undo must stop the next beat, even with reduced motion.
  const start = new Date('2026-12-15T00:00:00Z');
  await p.clock.install({ time: start });
  await p.clock.pauseAt(new Date(+start + 30000));
  await hit('#plan');
  assert.deepEqual((await read()).route, [3]);
  await key('z');
  await p.clock.runFor(120);
  assert.deepEqual((await read()).route, []);
});

run('tanghulu-cart', async ({ p, hit, key, clock, loc, check, hand, point, reload, saved, mobile }) => {
  const v = async () => (await saved('boopland:tanghulu-cart:1')).work;
  const tick = await clock();
  for (let i = 0; i < 3; i++) {
    await hit('[data-fruit="' + (i % 2) + '"]');
    await hit('[data-slot="' + i + '"]');
  }
  await hit('[data-act=fire]');
  await hit('[data-act=ignite]');
  await tick(2230);
  await hit('[data-act=ignite]');
  await loc('#wheel').focus();
  for (let i = 0; i < 15; i++) await key('ArrowRight');
  await hit('[data-act=scrape]');
  await check();
  const f = await hand(),
    pt = async (t) => point('#wheel', 0.5 + 0.46 * Math.sin(t), 0.5 - 0.46 * Math.cos(t));
  await f.down(...(await pt(Math.PI / 2)));
  for (let i = 5; i >= 0; i--) await f.move(...(await pt((i * Math.PI) / 12)));
  await f.up();
  assert((await v()).coat.every((x) => Math.abs(x - 1) < 0.08));
  await p.clock.resume();
  await reload();
  assert((await v()).coat.every((x) => Math.abs(x - 1) < 0.08));
  await hit('[data-act=inspect]');
  await hit('[data-act=serve]');
  assert.equal((await v()).stage, 'paid');
});

run('penguin-movers', async ({ p, at, drag, check, reload, saved, key, width, wait }) => {
  const state = async () => (await saved('boopland:penguin-movers:1')).p;
  const canvas = '#floor canvas';
  if (width < 1100) {
    await at(135, 392, canvas, 400, 500);
    await drag(
      [
        [265, 392],
        [251, 345],
        [227, 300],
      ],
      canvas,
      400,
      500,
    );
  } else {
    await key('a');
    for (let i = 0; i < 9; i++) await key('q');
  }
  const pos = await state();
  assert(Math.abs(pos.a + Math.PI / 4) < 0.01);
  assert(Math.abs(pos.x - 181) < 0.1);
  assert.equal(pos.bumps, 0);
  await wait(90);
  await check();
  await reload();
  const z = await state();
  assert.deepEqual(z, pos);
  await key('z');
  if (width < 1100) assert.equal((await state()).x, 200);
  else assert(Math.abs((await state()).a) < 0.78);
});

run('magnet-bots', async ({ p, loc, key, tap, saved, check, reload }) => {
  const ready = () => loc('#coast:enabled').waitFor();
  const read = () => saved('boopland:magnet-bots:1');
  await tap('#map');
  await tap(loc('#grid button').nth(30));
  await tap('#coast');
  await ready();
  await tap('#eye');
  await tap('.magnet');
  await check();
  assert.deepEqual((await read()).path, [-1]);
  await key('1');
  await ready();
  assert.equal(await loc('#score').textContent(), '1/1');
  await key('z');
  assert.deepEqual((await read()).path, [-1]);
  await reload();
  await tap('.magnet');
  await ready();
  await key('0');
  await loc('[data-id=next]').waitFor();
  assert.deepEqual((await read()).records[30], [-1, 0, -1]);
  await tap('[data-id=next]');
  await tap('#map');
  assert(await loc('#grid button').nth(1).isDisabled());
});

run('balloon-parcel', async ({ clock, hit, loc, saved, key, check, width }) => {
  const tick = await clock();
  assert(await loc('#west').isDisabled());
  await hit('#plus');
  await tick(1350);
  await hit('#east');
  await tick(250);
  assert(await loc('#west').isDisabled());
  await check();
  await tick(400);
  await key('ArrowDown');
  await tick(1000);
  if (width < 1100) await hit('#west');
  else await key('ArrowLeft');
  await tick(1800);
  assert(await loc('#east').isDisabled());
  await hit('#minus');
  await tick(3600);
  assert.deepEqual((await saved('boopland:balloon-parcel:1'))[0], { stars: 3, letter: true });
});

run('fox-bakery', async ({ p, loc, key, hit, reload, check, saved, hand }) => {
  const state = () => saved('boopland:fox-bakery:1'),
    c = loc('canvas').first();
  await c.focus();
  for (const k of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']) await key(k);
  await hit('[data-do=fill0]');
  await c.focus();
  await key('ArrowUp');
  await hit('[data-do=weave]');
  async function stroke(i) {
    const r = await c.boundingBox(),
      m = Math.min(r.width / 480, r.height / 320);
    const pt = (x, y) => [r.x + r.width / 2 + (x - 240) * m, r.y + r.height / 2 + (y - 160) * m];
    const [a, b, u, v] = await p.evaluate((i) => Bakery.motifs[0][i], i);
    const f = await hand();
    await f.down(...pt(a, b));
    await f.move(...pt(u, v));
    await f.up();
  }
  for (let i = 0; i < 3; i++) await stroke(i);
  await reload();
  assert.equal((await state()).work.count, 3);
  await stroke(3);
  await check();
  await stroke(4);
  const { work } = await state();
  assert(work.weave);
  assert.equal(work.step, 4);
});

run('last-pass', async ({ p, tap, loc, drag, check, saved, wait, reload }) => {
  const state = async () => (await saved('boopland-last-pass-v1')).game;
  await tap('#select');
  await tap(loc('.grid button').nth(1));
  await tap('#extra');
  const f = await drag(
    [
      [166, 395],
      [82, 337],
      [78, 235],
    ],
    '#pitch',
    400,
    480,
    0,
    true,
  );
  await wait(65);
  await check();
  await f.up();
  await p.waitForFunction(() => document.querySelector('#extra').textContent === '出球');
  assert.equal((await state()).moves.length, 0);
  assert.equal(await loc('#hint').textContent(), '接球成功');
  await tap('#extra');
  const [m] = (await state()).moves;
  assert.equal(m.to, 1);
  assert(m.curl < -43);
  await reload();
  await tap('#undo');
  assert.equal((await state()).moves.length, 0);
});

run('windward-regatta', async ({ p, tap, loc, hit, key, reload, check, wait, saved }) => {
  const boat = async () => (await saved('windward-regatta-v1')).session.boat;
  await tap('#sail');
  await tap('#tack');
  await hit('#water', 0.66, 0.3);
  await wait(470);
  await check();
  await tap('#pause');
  const a = await boat();
  assert.equal(a.sail, 1);
  assert(a.target > 0);
  await reload();
  await tap('#content .primary');
  await key('s');
  await tap('#pause');
  const b = await boat();
  assert.equal(b.sail, -1);
  assert(b.time >= a.time);
  await tap('#content .primary');
  await tap('#sail');
  assert.equal(await loc('#sail').getAttribute('data-mode'), '0');
});

run('forest-fire-crew', async ({ p, loc, tap, check, saved, reload, key }) => {
  const read = () => saved('boopland-forest-fire-crew-v1');
  await tap('[data-tool=mist]');
  await tap('[data-cell="28"]');
  assert.equal(await loc('.fan').count(), 5);
  await check();
  await tap('[data-cell="34"]');
  assert.equal(await loc('.fan').count(), 3);
  await tap('[data-cell="34"]');
  assert.deepEqual((await read()).path, [['mist', 34]]);
  assert(await loc('[data-tool=truck]').isDisabled());
  await reload();
  assert.equal(await loc('#board .wet').count(), 3);
  await key('z');
  assert.equal(await loc('#board .wet').count(), 0);
  await key('5');
  await loc('[data-cell="34"]').focus();
  await key('Enter');
  await key('Enter');
  assert.deepEqual((await read()).path, [['mist', 34]]);
});

run('little-rail-yard', async ({ p, tap, point, hand, loc, key, reload, saved, check }) => {
  const read = () => saved('little-rail-yard.v1');
  await tap('#levels');
  await tap('[data-do=next]');
  await tap('[data-id="12"]');
  const f = await hand();
  await f.down(...(await point('[data-track="1"]', 0.5, 0.5)));
  await f.move(...(await point('[data-track="2"]', 0.5, 0.5)));
  await f.up();
  await tap('[data-qty="-1"]');
  await check();
  await tap('#go');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('little-rail-yard.v1')).runs[12].length === 2);
  assert.deepEqual((await read()).runs[12], [
    [1, 2],
    [2, -1],
  ]);
  await reload();
  await key('z');
  await key('z');
  await key('Shift+c');
  await tap('#go');
  await loc('dialog[open]').waitFor();
  assert.equal((await read()).best[12], 2);
});

run('snow-tracks', async ({ p, tap, point, hand, key, loc, saved, reload, check }) => {
  const save = () => saved('boopland.snow-tracks.v1');
  await tap('#slots button:last-child');
  await tap('#roster button:first-child');
  assert.deepEqual((await save()).order, [-1, -1, 0]);
  await reload();
  assert(await loc('#check').isDisabled());
  const f = await hand();
  await f.down(...(await point('#slots button:last-child', 0.5, 0.5)));
  await f.move(...(await point('#slots button:nth-child(2)', 0.5, 0.5)));
  await f.up();
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('boopland.snow-tracks.v1')).order.length === 2);
  assert.deepEqual((await save()).order, [-1, 0]);
  await key('z');
  await tap('#slots button:nth-child(2)');
  await check();
  await key('3');
  await tap('#roster button:nth-child(2)');
  assert.deepEqual((await save()).order, [1, 2, 0]);
  await tap('#check');
  assert((await save()).completed);
});

run('alley-baseball', async ({ p, loc, key, hit, clock, hand, check, saved, reload }) => {
  const tick = await clock(),
    swing = async (off) => {
      const [x, y] = await p.evaluate((dx) => {
        const v = new DOMPoint(dx, 0).matrixTransform(document.querySelector('#guide').getScreenCTM());
        return [v.x, v.y];
      }, off);
      const f = await hand();
      await f.down(x, y);
      await f.up();
    };
  await hit('#bunt');
  await hit('#start');
  await tick(1480);
  await check();
  await tick(170);
  await swing(-47);
  assert((await saved('boopland:alley-baseball:1')).inputs[0][0].bunt);
  await tick(550);
  await reload();
  await hit('#hold');
  await key('b');
  await hit('#start');
  await tick(1650);
  await swing(0);
  assert.equal(await loc('#result').innerText(), '牺牲短打');
  assert.equal(await loc('#base2').getAttribute('fill'), '#dc8640');
  await reload();
  assert.equal(await loc('#result').innerText(), '牺牲短打');
});

run('capybara-bath', async ({ p, tap, loc, key, check, drag, clock }) => {
  const tick = await clock();
  await tick(60);
  const f = await drag(
    [
      [202, 186],
      [235, 210],
      [294, 237],
    ],
    '#play',
    420,
    540,
    0,
    true,
  );
  await tick(45);
  await check();
  await f.up();
  await tick(570);
  assert.equal(await loc('#left').innerText(), '7');
  assert(Number(await loc('#score').innerText()) >= 10);
  const early = await drag(
    [
      [123, 140],
      [150, 200],
    ],
    '#play',
    420,
    540,
    0,
    true,
  );
  await tick(280);
  await early.up();
  assert.equal(await loc('#left').innerText(), '7');
  await key('ArrowDown');
  await key('Enter');
  await tick(50);
  assert.equal(await loc('#left').innerText(), '6');
});

run('sushi-tumble', async ({ p, at, key, clock, loc, drag, check }) => {
  const tick = await clock();
  await at(189, 115, '#play', 420, 540);
  await tick(460);
  await drag(
    [
      [117, 371],
      [187, 398],
      [258, 433],
    ],
    '#play',
    420,
    540,
  );
  await tick(95);
  await check();
  await key('ArrowRight');
  await tick(200);
  assert.equal(await loc('#left').innerText(), '3');
  await tick(1900);
  assert(Number(await loc('#score').innerText()) > 0);
});

run('magic-scrapbook', async ({ p, loc, tap, key, drag, check, wait, saved, reload, at }) => {
  const state = () => saved('boopland.magic-scrapbook.v1');
  await tap('#album');
  await tap(loc('.thumb').nth(3));
  await drag(
    [
      [211, 139],
      [180, 141],
      [152, 144],
    ],
    '#board',
    420,
    460,
  );
  await tap('#trim');
  const f = await drag(
    [
      [174, 72],
      [174, 156],
      [174, 211],
    ],
    '#board',
    420,
    460,
    0,
    true,
  );
  await wait(60);
  await check();
  await f.up();
  await loc('#success').waitFor();
  assert((await state()).collection.at(-1).ps[0].cut);
  await reload();
  await tap('#backstep');
  assert(!(await state()).pages[3].ps[0].cut);
  await at(152, 144, '#board', 420, 460);
  await key('c');
  await key('ArrowRight');
  assert((await state()).pages[3].ps[0].cut);
  await loc('#success').waitFor();
});

run('duck-crew', async ({ p, at, tap, key, check, wait, loc }) => {
  const move = async (i, j) => {
    for (const x of [i, j])
      await at(
        ...[
          [78, 288],
          [210, 156],
          [342, 288],
        ][x],
        'canvas',
        420,
        440,
      );
  };
  await tap('[data-act=courier]');
  await move(0, 1);
  await move(0, 1);
  await move(0, 1);
  await move(1, 2);
  await wait(290);
  assert(await p.evaluate(() => s.mail.reply));
  await check();
  await key('z');
  assert(!(await p.evaluate(() => s.mail.reply)));
  await key('2');
  await key('3');
  await move(1, 2);
  await move(2, 1);
  await move(1, 0);
  assert.equal(await p.evaluate(() => s.mail), null);
  assert.match(await loc('#tip').innerText(), /回信已送达/);
  await move(0, 1);
  await move(1, 2);
  await move(1, 2);
  await loc('#modal[open]').waitFor();
  assert.equal(await p.evaluate(() => s.m), 10);
  assert.match(await loc('#modal').innerText(), /送信 ✓/);
});

run('otter-oars', async ({ p, clock, hit, drag, key, check }) => {
  const tick = await clock();
  await hit('[data-act=crew]');
  await key('ArrowRight');
  const f = await drag([[93, 387]], 'canvas', 420, 440, 0, true);
  await tick(325);
  assert(await p.evaluate(() => s.v < 0 && s.brake[0] && s.speed > 0));
  await check();
  await f.up();
  await tick(85);
  assert(!(await p.evaluate(() => s.brake[0])));
  await key('Shift+ArrowRight');
  await tick(365);
  assert(await p.evaluate(() => s.brake[1] && s.v > 0));
  await tick(560);
  assert(!(await p.evaluate(() => s.brake[1])));
});

run('double-stitch', async ({ p, tap, key, check, drag, wait, loc }) => {
  await tap('[data-act=needle]');
  await drag(
    [
      [92, 40],
      [92, 158],
      [210, 158],
    ],
    'canvas',
    420,
    440,
  );
  assert.deepEqual(await p.evaluate(() => s.used), [3, 2]);
  await key('z');
  assert.equal(await p.evaluate(() => s.back), 1);
  await key('b');
  await key('ArrowRight');
  await wait(90);
  await check();
  assert.deepEqual(await p.evaluate(() => s.used), [3, 0]);
  await key('ArrowDown');
  await key('ArrowLeft');
  await loc('#modal[open]').waitFor();
  assert.equal(await p.evaluate(() => s.hints), 0);
});

run('star-magnets', async ({ p, loc, at, tap, key, check, wait }) => {
  const socket = (x, y) => at(x, y, 'canvas', 420, 440);
  await tap('[data-act=two]');
  await socket(122, 256);
  assert.match(await loc('#tip').innerText(), /对比星轨/);
  await tap('[data-act=repel]');
  await wait(60);
  await check();
  assert.deepEqual(await p.evaluate(() => s.field.pushers), []);
  await socket(122, 256);
  assert(await p.evaluate(() => s.field.stars[5].x < 55));
  await key('r');
  await socket(298, 184);
  await socket(298, 184);
  assert.deepEqual(await p.evaluate(() => s.field.pushers), [13, 17]);
  assert(await loc('[data-act=repel]').isDisabled());
  await loc('[data-act=two]').focus();
  await key('ArrowRight');
  await key('Enter');
  assert.equal(await p.evaluate(() => s.field.m.length), 3);
  assert(await p.evaluate(() => data.two));
  await tap('[data-act=two]');
  await tap('[data-act=repel]');
  await socket(122, 256);
  await socket(122, 256);
  await p.waitForFunction(() => s.field.m.length === 2);
  assert.equal(await p.evaluate(() => s.field.pushers[0]), 13);
});
