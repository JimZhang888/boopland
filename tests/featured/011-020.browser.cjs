'use strict';
const { play } = require('./visit.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');

play(
  'cat-merge',
  async ({ p, tap, key, loc, check, hit, reload }) => {
    const tilt = loc('#tilt');
    await tap('#overlay-action');
    await tap(tilt);
    assert((await tilt.textContent()).includes('↙'));
    await check('aim');
    await key('e');
    assert((await tilt.textContent()).includes('↘'));
    await hit('#game', 0.63, 0.33);
    await p.waitForFunction(() => document.querySelector('#tilt').dataset.tilt === 'false');
    await key('q');
    await tap('#pause');
    await tap('#overlay-action');
    assert((await tilt.textContent()).includes('↙'));
    await reload();
    await tap('#paw-start');
    await tap('#tilt');
    await check('paw');
    assert.equal(await loc('#paws button:disabled').count(), 2);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'cloud-leap',
  async ({ p, tap, point, hand, touch, loc, check, key, saved, reload }) => {
    const t0 = new Date('2026-01-14T12:00:00Z');
    await p.clock.install({ time: t0 });
    await reload();
    await tap('#book');
    await tap('[data-route="0"]');
    await tap('#modal-action');
    const xy = await point('#jump', 0.5, 0.5),
      f = await hand();
    await p.clock.pauseAt(new Date(+t0 + 30000));
    if (touch) await f.down(...xy);
    else await p.keyboard.down('Space');
    await p.clock.runFor(800);
    if (touch) await f.up();
    else await p.keyboard.up('Space');
    await p.clock.runFor(120);
    if (touch) {
      await f.down(...xy);
      await f.up();
    } else await key('Space');
    assert(await loc('#jump').isDisabled());
    assert((await loc('#jump-label').textContent()).includes('✓'));
    await p.clock.runFor(210);
    await check('brake');
    await p.clock.runFor(1050);
    const move = (await saved('boopland-cloud-leap-post-v1')).solo.moves[0];
    assert.equal(move.length, 3);
    assert(move[2] > 0.11 && move[2] < 0.2);
    assert(await loc('#jump').isEnabled());
    await p.clock.resume();
    await reload();
    await tap('#book');
    await tap('button.saved');
    assert((await loc('#chapter').textContent()).includes('1/5'));
  },
  [
    [320, 568],
    [568, 320, 'fr'],
    [1280, 720, 'en'],
  ],
);

play(
  'marble-rush',
  async ({ tap, key, saved, check, loc, reload }) => {
    const read = async () => {
      const book = await saved('boopland-marble-rush-tables');
      return book.slots[book.active];
    };
    const on = () => loc('#fan').getAttribute('aria-pressed');
    await tap('#fan');
    assert.equal(await on(), 'true');
    await check('fan');
    await reload();
    assert.equal(await on(), 'true');
    await key('v');
    assert.equal(await on(), 'false');
    await key('v');
    await tap('#fire');
    assert(await loc('#fan').isDisabled());
    await tap('#pause');
    assert.equal((await read()).flight.before.fan, true);
    await check('pause');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'paper-flight',
  async ({ tap, loc, check, key }) => {
    await tap('#start');
    const folded = () => loc('#fold').getAttribute('aria-pressed');
    await tap('#fold');
    assert.equal(await folded(), 'true');
    await check('fold');
    await tap('#pause');
    await tap('#start');
    assert.equal(await folded(), 'true');
    await key('f');
    assert.equal(await folded(), 'false');
    assert.equal(await loc('#erasers').textContent(), '2');
    await tap('#fold');
    await key('Escape');
    await tap('#restart');
    assert.equal(await folded(), 'false');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'paper-stack',
  async ({ loc, tap, key, check }) => {
    await tap('#action');
    await tap('#pivot');
    await check('pivot');
    assert.equal(await loc('#tape').textContent(), '1/3');
    assert.ok(await loc('#pivot').isDisabled());
    await key('t');
    await key('s');
    assert.equal(await loc('#tape').textContent(), '0/3');
    await tap('#pause');
    await tap('#restart');
    await key('t');
    assert.equal(await loc('#pivot').getAttribute('aria-pressed'), 'true');
    assert.equal(await loc('#tape').textContent(), '1/3');
  },
  [
    [320, 568, 'fr'],
    [568, 320, 'de'],
    [320, 568],
    [1280, 720, 'en'],
  ],
);

play(
  'paper-bridge',
  async ({ reload, saved, loc, tap, key, check }) => {
    const design = async () => {
      const s = await saved('boopland-paper-bridge-v1');
      return (s.mode === 'free' ? s.freeDesigns : s.designs)[0];
    };
    await key('Enter');
    for (let i = 0; i < 4; i++) await key('ArrowRight');
    await key('Enter');
    assert.equal((await design()).length, 2);
    await tap('#plans');
    await check('preview');
    await tap('#mirror-bridge');
    assert.equal((await design()).length, 4);
    await reload();
    await tap('#undo');
    assert.equal((await design()).length, 2);
    await tap('#redo');
    assert.equal((await design()).length, 4);
    await tap('#plans');
    assert.equal(await loc('#mirror-bridge').count(), 0);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'yarn-untangle',
  async ({ p, reload, saved, loc, tap, point, key, check, hand }) => {
    const a = '[data-node="0"]',
      b = '[data-node="2"]';
    const f = await hand(),
      from = await point(a, 0.5, 0.5),
      to = await point(b, 0.5, 0.5);
    await f.down(...from);
    await f.move(...to);
    await p.waitForFunction(() => document.getElementById('status').textContent.includes('⇄'));
    assert.equal(await loc('#move-count').textContent(), '0');
    assert.equal(await loc('#cross-count').textContent(), '0');
    await check('preview');
    await f.up();
    assert.equal(await loc('#move-count').textContent(), '2');
    assert.ok(await loc('#next').isVisible());
    await tap('#undo');
    assert.equal(await loc('#move-count').textContent(), '0');
    await loc(a).focus();
    await key('Enter');
    await loc(b).focus();
    await key('Shift+Enter');
    assert.equal((await saved('boopland-yarn-untangle-v1')).completed[1], 2);
    await reload();
    assert.equal(await loc('#move-count').textContent(), '2');
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'paper-pinball',
  async ({ p, reload, saved, loc, tap, check }) => {
    await tap('#spring');
    const waitForArrow = (arrow) =>
      p.waitForFunction((a) => document.getElementById('spring-label').textContent.endsWith(a), arrow);
    await waitForArrow('↑');
    await p.keyboard.down('ArrowLeft');
    await waitForArrow('↖');
    await check('nudge');
    await tap('#spring');
    await p.keyboard.up('ArrowLeft');
    assert.ok(await loc('#spring').isDisabled());
    await reload();
    assert.ok(await loc('#overlay').isVisible());
    await tap('#close');
    assert.ok(await loc('#spring').isDisabled());
    const data = await saved('boopland-paper-pinball-v1');
    assert.equal(data.current.events.filter((e, i) => i % 2 && e === 7).length, 1);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'mirror-bunnies',
  async ({ dir, reload, saved, loc, tap, key, check }) => {
    const L = require(path.join(dir, 'lake.js')),
      route = L.search(L.garden(1));
    const step = (d) => tap('[data-d="' + d + '"]'),
      data = () => saved('mirror-bunnies-v1');
    await key('ArrowUp');
    await tap('#levels');
    await tap('#flowers');
    await check('variants');
    await tap('[data-level="1"]');
    assert.equal(await loc('.bloom').count(), 2);
    await check('flowers');
    await tap('#hint');
    assert.equal(await loc('.lit').getAttribute('data-d'), route[0]);
    await step(route[0]);
    await step(route[1]);
    assert.equal(await loc('.bloom').count(), 1);
    await tap('#undo');
    assert.equal(await loc('.bloom').count(), 2);
    await step(route[1]);
    await reload();
    assert.equal(await loc('.bloom').count(), 1);
    for (const d of route.slice(2)) await step(d);
    await loc('#stars').waitFor();
    const s = await data();
    assert.equal(s.best.f1.moves, route.length);
    assert.ok(!s.best[1]);
    await tap('#inside button.primary');
    assert.equal((await data()).last, 2);
    await tap('#levels');
    await tap('#classic');
    await tap('[data-level="1"]');
    assert.equal((await data()).paths[1], '0');
    assert.equal(await loc('.bloom').count(), 0);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [1280, 720, 'en'],
  ],
);

play(
  'clockwork-painter',
  async ({ reload, saved, loc, tap, key, check }) => {
    const data = () => saved('boopland-clockwork-book-v1');
    const slot = (i) => loc('#tape button').nth(i);
    await tap('#album');
    await tap('#book-mode');
    await check('sort');
    assert.equal((await data()).sorting[0].draft.code, 'FRF');
    await tap(slot(1));
    await key('ArrowRight');
    assert.equal((await data()).sorting[0].draft.code, 'FFR');
    await tap('#undo');
    await key('Delete');
    await key('ArrowUp');
    assert.equal((await data()).sorting[0].draft.code, 'FRF');
    await tap(slot(1));
    await tap(slot(2));
    await reload();
    assert.equal((await data()).sorting[0].draft.code, 'FFR');
    assert.ok(await loc('#erase').isHidden());
    await tap('#speed');
    await tap('#speed');
    await tap('#play');
    await loc('#play.next').waitFor();
    assert.equal((await data()).sorting[0].best.code, 'FFR');
    await tap('#album');
    await tap('#book-mode');
    assert.equal((await data()).sheets[0].draft.code, 'FF');
    assert.equal((await data()).sheets[0].best, null);
  },
  [
    [320, 568],
    [568, 320, 'de'],
    [390, 844, 'ru'],
    [1280, 720, 'en'],
  ],
);
