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
const file = (slug, query = 'lang=zh-CN') =>
  pathToFileURL(path.join(root, 'games', slug, 'index.html')).href + '?' + query;
async function load(browser, slug, options = {}, query = 'lang=zh-CN') {
  const { width = 390, height = 844, hasTouch = width < 1000 } = options;
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch,
    reducedMotion: 'reduce',
    locale: 'zh-CN',
  });
  p.setDefaultTimeout(7000);
  p.errors = [];
  p.on('pageerror', e => {
    p.errors.push(e.stack);
    console.error(slug, e.stack);
  });
  p.on('requestfailed', r => {
    if (!r.failure().errorText.includes('ERR_ABORTED')) p.errors.push(r.url() + ' ' + r.failure().errorText);
  });
  p.on('dialog', d => d.dismiss());
  await p.goto(file(slug, query));
  await waitForGame(p);
  p.snap = async tag => {
    if (!output) return;
    await p.screenshot({ path: path.join(output, slug + '-' + tag + '.png'), animations: 'disabled' });
  };
  p.done = async () => {
    assert.deepEqual(p.errors, []);
    await p.close();
  };
  p.tapOrClick = async selector => p.locator(selector)[hasTouch ? 'tap' : 'click']();
  p.key = async key => p.keyboard.press(key);
  return p;
}

{
  const scenarios = {
    async 'paper-hill-artillery'(b) {
      const p = await load(b, 'paper-hill-artillery');
      const snapshot = () => p.evaluate(() => JSON.parse(PaperHillApp.snapshot()));
      const saves = () => p.evaluate(() => localStorage.getItem('boopland-paper-hill-v1'));
      const modalAction = '#dialogActions .primary';
      await p.tapOrClick('#start');
      await p.tapOrClick(modalAction);
      await p.tapOrClick('#right');
      await p.tapOrClick('#pause');
      await p.tapOrClick('#dialogActions button:last-child');
      const solo = await saves();
      assert.equal(JSON.parse(solo).mode, 'campaign');
      await p.tapOrClick('#quick');
      await p.snap('quick');
      await p.tapOrClick('#duel');
      await p.snap('maps');
      await p.tapOrClick('.duel-fields button:nth-child(5)');
      await p.tapOrClick(modalAction);
      const start = await snapshot();
      assert.equal(start.mode, 'duel');
      assert.equal(start.mission, 4);
      assert.equal(start.first, 0);
      await p.tapOrClick('#switch');
      assert.equal((await snapshot()).active, 1);
      await p.tapOrClick('#pass');
      await p.waitForSelector('#dialog[open]');
      await p.snap('pass');
      assert.match(await p.textContent('#dialogTitle'), /纸狐/);
      await p.tapOrClick(modalAction);
      await p.waitForFunction(() => PaperHillApp.state.tick > 118);
      assert.equal((await snapshot()).team, 1);
      assert.equal((await snapshot()).wind, -start.wind || 0);
      await p.tapOrClick('#switch');
      assert.equal((await snapshot()).active, 2);
      await p.tapOrClick('#left');
      assert((await snapshot()).move < 84);
      await p.key('2');
      assert.equal((await snapshot()).weapon, 1);
      await p.snap('fox');
      await p.tapOrClick('#fire');
      await p.waitForSelector('#dialog[open]', { timeout: 11000 });
      assert.match(await p.textContent('#dialogTitle'), /纸兔/);
      const end = await snapshot();
      assert.equal(end.turn, 3);
      assert.equal(end.ammo[1][1], 3);
      assert.equal(end.ammo[0][1], 4);
      assert.equal(await saves(), solo);
      await p.reload();
      await p.waitForFunction(() => !window.BooplandLoader);
      await p.tapOrClick('#quick');
      await p.tapOrClick('#duel');
      await p.tapOrClick(modalAction);
      assert.equal((await snapshot()).turn, 3);
      assert.equal((await snapshot()).ammo[1][1], 3);
      await p.tapOrClick('#pause');
      await p.tapOrClick('#dialogActions button:last-child');
      await p.tapOrClick('#continue');
      const original = await snapshot();
      assert.equal(original.mode, 'campaign');
      assert.equal(original.move, JSON.parse(solo).move);
      assert.equal(original.turn, 1);
      await p.done();
    },
    async 'herbal-alchemy'(b) {
      for (const [width, height, lang] of [
        [320, 568, 'zh-CN'],
        [844, 390, 'de'],
        [1280, 720, 'en'],
      ]) {
        const p = await load(b, 'herbal-alchemy', { width, height }, 'lang=' + lang);
        const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland-herbal-alchemy-v1')));
        const ctl = async s => p.tapOrClick(s),
          slide = async n => p.locator('#trial-range').fill(String(n));
        await ctl('#dialog-foot .primary');
        await ctl('#add');
        await ctl('[data-herb="1"]');
        await ctl('#add');
        const untouched = await state();
        await p.snap('shop' + width);
        await ctl('#measure');
        await slide(20);
        assert.deepEqual(await state(), untouched);
        await p.snap('trial' + width);
        assert.match(await p.textContent('.trial-readout'), /★★★/);
        await ctl('#apply-plan');
        assert.equal((await state()).batch.queue.length, 20);
        await ctl('#brew');
        await ctl('#book');
        await ctl('#dialog-body .card-row button:first-child');
        await p.snap('formula' + width);
        await slide(1);
        await ctl('#apply-plan');
        const branch = await state();
        assert.deepEqual(branch.stock, [3, 4, 5, 5, 2, 2]);
        assert.equal(branch.totalMade, 1);
        await ctl('[data-herb="3"]');
        await ctl('#add');
        await ctl('#stir');
        await ctl('#brew');
        assert.equal((await state()).bottles[1].id, 6);
        await ctl('[data-herb="4"]');
        await ctl('#add');
        await ctl('#add');
        await ctl('#measure');
        await slide(40);
        assert(await p.isDisabled('#apply-plan'));
        await p.snap('warning' + width);
        await slide(35);
        await ctl('#apply-plan');
        assert.equal((await state()).batch.queue.length, 5);
        await p.reload();
        await p.waitForFunction(() => !window.BooplandLoader);
        assert.equal((await state()).batch.queue.length, 5);
        await p.done();
      }
    },
    async 'paper-beast-lineage'(b) {
      for (const [width, height, lang] of [
        [320, 568, 'zh-CN'],
        [568, 320, 'en'],
      ]) {
        const p = await load(b, 'paper-beast-lineage', { width, height }, 'lang=' + lang);
        const snap = () => p.evaluate(() => PaperBeastGame.snapshot().battle);
        await p.tapOrClick('#modal-action');
        await p.tapOrClick('.cell[data-x="1"][data-y="5"]');
        await p.selectOption('#skill-select', 'relay');
        assert.equal(await p.locator('.targetable').count(), 1);
        await p.snap('swap' + width);
        await p.tapOrClick('.cell.targetable');
        const result = await snap();
        assert.equal(result.units[1].x, 1);
        assert.equal(result.units[0].x, 2);
        assert.equal(result.units[1].shield, 1);
        await p.reload();
        await p.waitForFunction(() => !window.BooplandLoader);
        assert(await p.isDisabled('option[value="relay"]'));
        await p.tapOrClick('#primary');
        assert(!(await p.isDisabled('option[value="relay"]')));
        await p.done();
      }
    },
    async 'stack-village'(b) {
      for (const [width, height, lang] of [
        [320, 568, 'zh-CN'],
        [390, 844, 'en'],
        [568, 320, 'de'],
      ]) {
        const p = await load(b, 'stack-village', { width, height }, 'lang=' + lang);
        const snap = () => p.evaluate(() => CardValley.state);
        await p.tapOrClick('#modal-action');
        await p.tapOrClick('#pause');
        await p.snap('camp' + width);
        await p.tapOrClick('#rations');
        for (let i = 0; i < 3; i++) await p.tapOrClick('[data-plus="berry"]');
        await p.tapOrClick('[data-meal="fish"]');
        assert.equal(await p.locator('#meal-preview.short').count(), 1);
        await p.snap('plan' + width);
        assert.equal((await snap()).ration, undefined);
        await p.tapOrClick('#modal-action');
        assert.equal((await snap()).ration.keep.berry, 3);
        assert((await snap()).paused);
        assert.equal((await snap()).ration.first, 'fish');
        await p.reload();
        await p.waitForFunction(() => !window.BooplandLoader);
        await p.tapOrClick('#modal-action');
        assert.equal((await snap()).ration.keep.berry, 3);
        await p.tapOrClick('#rations');
        await p.tapOrClick('[data-minus="berry"]');
        assert.equal(await p.locator('#meal-preview.short').count(), 0);
        await p.tapOrClick('#modal-close');
        assert.equal((await snap()).ration.keep.berry, 3);
        await p.evaluate(() => StackVillage.tick(CardValley.state, 120));
        const next = await snap();
        assert.equal(next.lastNight.missing, 1);
        assert.equal(next.ration, undefined);
        assert.equal(next.day, 2);
        await p.done();
      }
    },
    async 'room-drafts'(b) {
      for (const [width, height, lang] of [
        [320, 568, 'zh-CN'],
        [568, 320, 'de'],
        [1280, 720, 'en'],
      ]) {
        const p = await load(b, 'room-drafts', { width, height }, 'lang=' + lang + '&seed=17');
        const snap = () => p.evaluate(() => ManorGame.state);
        await p.tapOrClick('#modal-action');
        await p.tapOrClick('[data-cell="3,5"]');
        const before = await snap();
        const test = await p.evaluate(() => {
          const s = ManorGame.state,
            choices = [0, 1, 2].map(i => ManorEngine.sideDoors(s, i));
          const index = choices.findIndex(row => row.length > 0);
          return {
            index,
            dirs: choices[index],
            s: ManorEngine.action(s, { type: 'choose', index, side: choices[index][0] }).state,
          };
        });
        await p.tapOrClick('[data-select="' + test.index + '"]');
        await p.tapOrClick('#side-door');
        await p.snap('side' + width);
        assert.deepEqual(await snap(), before);
        for (const dir of test.dirs) await p.tapOrClick('#side-door');
        assert.equal(await p.getAttribute('#side-door', 'aria-pressed'), 'false');
        await p.tapOrClick('#side-door');
        await p.tapOrClick('#modal-action');
        assert.deepEqual(await snap(), test.s);
        await p.reload();
        await p.waitForFunction(() => !window.BooplandLoader);
        assert.deepEqual((await snap()).map, test.s.map);
        await p.done();
      }
    },
    async 'peg-expedition'(b) {
      for (const [width, height, lang, dir] of [
        [320, 568, 'zh-CN', -1],
        [1280, 720, 'en', 1],
      ]) {
        const p = await load(b, 'peg-expedition', { width, height }, 'lang=' + lang);
        const snap = () => p.evaluate(() => PegGame.snapshot());
        await p.tapOrClick('#dialog-actions button:first-child');
        await p.tapOrClick('[data-route="0"]');
        await p.tapOrClick('#fire');
        if (width < 500) await p.tapOrClick('[data-gust="-1"]');
        else await p.key('ArrowRight');
        assert.equal((await snap()).shot.gust.direction, dir);
        await p.key('p');
        const paused = await snap();
        await p.key('ArrowLeft');
        assert.deepEqual(await snap(), paused);
        await p.reload();
        await p.waitForFunction(() => !window.BooplandLoader);
        assert.equal((await snap()).shot.gust.direction, dir);
        await p.tapOrClick('#dialog-actions button:first-child');
        assert(await p.isDisabled('[data-gust="1"]'));
        await p.snap('gust' + width);
        await p.waitForFunction(() => !['shot', 'enemy'].includes(PegGame.snapshot().phase), null, {
          timeout: 16000,
        });
        const settled = await snap();
        assert.equal(settled.stats.shots, 1);
        assert.equal(settled.stats.damage, settled.last.damage);
        if (settled.phase === 'combat') {
          await p.tapOrClick('#fire');
          assert(!(await p.isDisabled('[data-gust="1"]')));
          await p.snap('push' + width);
        }
        await p.done();
      }
    },
    async 'dungeon-expedition'(b) {
      for (const [width, height, lang] of [
        [320, 568, 'zh-CN'],
        [844, 390, 'de'],
        [1280, 720, 'en'],
      ]) {
        const p = await load(b, 'dungeon-expedition', { width, height }, 'lang=' + lang);
        const snap = () =>
          p.evaluate(() => DungeonEngine.deserialize(localStorage.getItem('boopland-dungeon-expedition-v1')));
        await p.fill('#seed-input', 'vault');
        await p.tapOrClick('#dialog .dialog-actions .primary');
        const start = await snap();
        await p.tapOrClick('#interact');
        await p.snap('vault' + width);
        assert.deepEqual(await snap(), start);
        await p.key('e');
        assert.deepEqual(await snap(), start);
        await p.key('e');
        if (width < 1000) {
          const box = await p.locator('#board').boundingBox(),
            rows = Math.max(6.3, Math.min(8.65, box.height / 45)),
            cell = Math.min(88, box.width / 8.45, box.height / rows);
          const open = i => start.map.seen[i] && start.map.tiles[i] === 1;
          const ox = open(start.map.entry - 3) ? 0.5 : 0,
            oy = open(start.map.entry - 3 * 23) ? 0.5 : 0;
          await p.touchscreen.tap(box.x + box.width / 2 + ox * cell, box.y + box.height / 2 + (oy - 2) * cell);
        } else await p.key('ArrowUp');
        const end = await snap();
        assert.equal(end.turn, 1);
        assert.equal(end.player.focus, 1);
        assert.equal(end.player.y, start.player.y - 2);
        await p.reload();
        await p.waitForFunction(() => !window.BooplandLoader);
        assert.deepEqual(await snap(), end);
        await p.done();
      }
    },
    async 'paper-zuma'(b) {
      for (const [width, height, lang] of [
        [320, 568, 'zh-CN'],
        [320, 568, 'de'],
        [568, 320, 'fr'],
        [1280, 720, 'en'],
      ]) {
        const p = await load(b, 'paper-zuma', { width, height }, 'lang=' + lang);
        await p.tapOrClick('#start');
        await p.tapOrClick('#bank');
        await p.waitForFunction(() => document.querySelector('#bank').getAttribute('aria-pressed') === 'true');
        const box = await p.locator('#board').boundingBox();
        const point = [box.x + box.width * 0.86, box.y + box.height * 0.49];
        if (width < 800) await p.touchscreen.tap(...point);
        else await p.mouse.click(...point);
        await p.waitForTimeout(115);
        await p.snap('bank' + width + lang);
        await p.tapOrClick('#pause');
        await p.tapOrClick('#start');
        await p.waitForFunction(() => document.querySelector('#bank').getAttribute('aria-pressed') === 'true');
        await p.key('b');
        await p.waitForFunction(() => document.querySelector('#bank').getAttribute('aria-pressed') === 'false');
        await p.done();
      }
    },
    async 'tiny-factory'(b) {
      const E = require(path.join(root, 'games/tiny-factory/engine.js'));
      for (const [width, height, lang] of [
        [320, 568, 'zh-CN'],
        [568, 320, 'de'],
        [1280, 720, 'en'],
      ]) {
        const p = await load(b, 'tiny-factory', { width, height }, 'lang=' + lang),
          ctl = sel => p.tapOrClick(sel);
        const stored = async (mode = true) =>
          p.evaluate(
            key => JSON.parse(localStorage.getItem(key)),
            mode ? 'boopland-tiny-factory-paired-v1' : 'boopland-tiny-factory-v1'
          );
        async function tile(x, y) {
          const box = await p.locator('#board').boundingBox(),
            v = box.width < box.height,
            px = box.x + (v ? (6.5 - y) / 7 : (x + 0.5) / 11) * box.width,
            py = box.y + (v ? (x + 0.5) / 11 : (y + 0.5) / 7) * box.height;
          if (width > 900) await p.mouse.click(px, py);
          else await p.touchscreen.tap(px, py);
        }
        await tile(4, 1);
        const before = await stored(false);
        assert.equal(before.board[E.at(4, 1)].type, 'belt');
        await ctl('#orders');
        await p.snap('handbook' + width);
        await ctl('#switch-contracts');
        await p.snap('duo' + width);
        await ctl('#dialog-actions .primary');
        await ctl('[data-sample="1"]');
        await p.snap('pair' + width);
        assert.equal(await p.getAttribute('[data-sample="1"]', 'aria-pressed'), 'true');
        assert(p.url().endsWith('#paired'));
        if (width === 320 || width === 1280) {
          let dir = 0;
          await ctl('#speed');
          await ctl('#speed');
          for (let l = 0; l < (width === 320 ? 1 : 8); l++) {
            const route = E.blueprint(l, true),
              board = (await stored())?.board || E.create().board;
            for (const t of route) {
              const old = board[E.at(t.x, t.y)];
              if (old && old.type === t.type && old.dir === t.dir && old.color === t.color) continue;
              if (old && old.type !== 'belt' && t.type === 'belt') {
                await ctl('[data-tool="erase"]');
                await tile(t.x, t.y);
              }
              await ctl('[data-tool="' + t.type + '"]');
              if (t.color) await ctl('[data-color="' + t.color + '"]');
              while (dir !== t.dir) {
                await ctl('#rotate');
                dir = (dir + 1) % 4;
              }
              await tile(t.x, t.y);
              const placed = (await stored()).board[E.at(t.x, t.y)];
              assert.equal(placed.type, t.type);
              assert.equal(placed.dir, t.dir);
              assert.equal(placed.color, t.color);
            }
            await ctl('#play');
            await p.waitForTimeout(2600);
            if (l === 0 || l === 7) await p.snap('run' + width + '-' + l);
            await p.waitForSelector('#dialog[open][data-mode="complete"]', { timeout: 18000 });
            const rec = await stored();
            assert.equal(rec.delivered, E.ORDERS[l].count);
            assert.equal(rec.rejected, 0);
            assert.equal(rec.level, l);
            if (l === 7) {
              assert.equal(rec.total, 192);
              await p.snap('final' + width);
              await ctl('#close-dialog');
            } else await ctl('#dialog-actions .primary');
          }
          await p.reload();
          await p.waitForFunction(() => !window.BooplandLoader);
          if (width === 1280) await ctl('#close-dialog');
          assert(await p.isVisible('[data-sample="0"]'));
        }
        await ctl('#orders');
        await ctl('#switch-contracts');
        assert(!p.url().endsWith('#paired'));
        assert.deepEqual(await stored(false), before);
        await p.done();
      }
    },
    async 'animal-ferry'(b) {
      for (const [width, height] of [
        [320, 568],
        [568, 320],
        [1280, 720],
      ]) {
        const p = await load(b, 'animal-ferry', { width, height });
        const texts = () => p.locator('#srSeats button').allTextContents();
        const before = await texts();
        assert.equal(before.length, 9);
        await p.locator('#passengers button').last().focus();
        await p.key('Enter');
        await p.key('ArrowDown');
        await p.key('ArrowDown');
        await p.key('ArrowRight');
        await p.key('Enter');
        const later = await texts();
        assert.notEqual(later[8], before[8]);
        assert.match(later[8], /兔/);
        await p.snap('seats' + width);
        await p.key('z');
        assert.deepEqual(await texts(), before);
        await p.done();
      }
    },
  };
  for (const [slug, play] of Object.entries(scenarios)) test(slug, async () => play(browser));
}

{
  const scenarios = {
    async 'valley-shot'(b) {
      const p = await load(b, 'valley-shot');
      const summary = () =>
        p.evaluate(() =>
          ['score', 'left', 'hits', 'best', 'combo']
            .map(x => document.getElementById(x).textContent)
            .concat(localStorage.getItem('valley-shot-best'))
        );
      await p.tapOrClick('#world');
      await p.waitForSelector('#actions');
      const orig = await summary();
      assert.equal(+orig[1], 9);
      await p.snap('actions');
      await p.tapOrClick('#tryLast');
      await p.waitForSelector('#drillBar');
      await p.snap('practice');
      await p.tapOrClick('#rewind');
      assert((await p.locator('#offset').textContent()).startsWith('-'));
      await p.key('Space');
      await p.waitForSelector('#feedback');
      assert.deepEqual(await summary(), orig);
      assert(!(await p.locator('#feedback b').textContent()).includes('+'));
      await p.waitForFunction(() => document.querySelector('#feedback').hidden);
      await p.tapOrClick('#pause');
      assert(!(await p.isVisible('#reset')));
      await p.tapOrClick('#resume');
      await p.tapOrClick('#world');
      await p.tapOrClick('#return');
      assert.deepEqual(await summary(), orig);
      for (let i = 1; i < 10; i++) {
        await p.tapOrClick('#world');
        await p.waitForSelector(i === 9 ? '#history button' : '#actions');
      }
      const final = await summary();
      assert.equal(+final[1], 0);
      await p.tapOrClick('#history button:nth-child(3)');
      await p.tapOrClick('#tryFilm');
      await p.waitForSelector('#drillBar');
      assert((await p.textContent('#source')).includes('#3 '));
      await p.setViewportSize({ width: 568, height: 320 });
      await p.snap('landscape');
      await p.key('Space');
      await p.waitForSelector('#feedback');
      await p.key('Escape');
      await p.waitForSelector('#results');
      assert.deepEqual(await summary(), final);
      assert(await p.locator('#history button:nth-child(3)').evaluate(e => document.activeElement === e));
      await p.tapOrClick('#reset');
      assert.equal(+(await summary())[1], 10);
      await p.done();
    },
    async 'street-standin'(b) {
      const p = await load(b, 'street-standin');
      const value = k => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
      const normal = 'boopland-street-standin-v1',
        special = 'boopland-street-standin-detour-v1';
      await p.key('1');
      const first = await value(normal);
      await p.tapOrClick('#scenes');
      await p.snap('cuts');
      await p.tapOrClick('#cut');
      assert.equal(new URL(p.url()).hash, '#detour');
      await p.snap('closure');
      await p.key('2');
      assert.equal((await value(special)).plans[0], 0);
      await p.tapOrClick('#plan .row:nth-child(2) .role');
      assert(await p.isDisabled('#costB'));
      await p.tapOrClick('#plan .row:nth-child(1) .route');
      await p.key('Shift+1');
      assert.equal((await value(special)).plans[0], 3);
      await p.key('z');
      await p.reload();
      await p.waitForFunction(() => !window.BooplandLoader);
      await p.key('y');
      assert.equal((await value(special)).plans[0], 3);
      await p.tapOrClick('#go');
      await p.locator('#timeline').press('End');
      await p.waitForSelector('#note.good');
      await p.snap('take');
      await p.tapOrClick('#scenes');
      await p.tapOrClick('#cut');
      assert.deepEqual(await value(normal), first);
      await p.tapOrClick('#help');
      await p.tapOrClick('#cut');
      assert((await value(special)).complete[0]);
      await p.setViewportSize({ width: 1280, height: 720 });
      const count = await p.evaluate(key => {
        const $ = id => document.getElementById(id);
        const { solutions, detours, choice } = StreetShow;
        for (let i = 1; i < 30; i++) {
          $('scenes').click();
          $('reels').querySelectorAll('button')[i].click();
          const l = detours[i],
            plan = solutions(l)[0];
          const rows = [...document.querySelectorAll('#plan .row')];
          for (const [j, row] of rows.entries()) {
            const route = row.querySelector('.route');
            if (route.disabled !== (j === l.closed)) throw Error([i, j]);
            if (plan & choice(j)) route.click();
            if (plan & choice(j, true)) row.querySelector('.hat').click();
          }
          if (!$('note').classList.contains('good')) throw Error(JSON.stringify([i, $('note').textContent]));
          $('go').click();
          $('timeline').value = $('timeline').max;
          $('timeline').dispatchEvent(new Event('input', { bubbles: true }));
          if (!JSON.parse(localStorage[key]).complete[i]) throw Error('unsaved ' + i);
        }
        return JSON.parse(localStorage[key]).complete.filter(Boolean).length;
      }, special);
      assert.equal(count, 30);
      await p.snap('allcuts');
      assert.deepEqual(await value(normal), first);
      await p.done();
    },
    async 'double-sprout'(b) {
      const p = await load(b, 'double-sprout'),
        value = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland.doubleSprout.v1')));
      await p.tapOrClick('#spots button:nth-child(2)');
      assert.equal((await value()).paths['0-0'], '2');
      await p.tapOrClick('#menu');
      await p.tapOrClick('.tabs button:nth-child(4)');
      await p.snap('rotations');
      await p.tapOrClick('.level-grid button:first-child');
      await p.tapOrClick('#spots button:nth-child(3)');
      await p.tapOrClick('#spots button:nth-child(3)');
      assert.equal((await value()).paths['3-0'], '3');
      assert.match(await p.textContent('#message'), /歇一轮/);
      await p.snap('resting');
      await p.key('4');
      await p.key('z');
      await p.reload();
      await p.waitForFunction(() => !window.BooplandLoader);
      await p.key('y');
      assert.equal((await value()).paths['3-0'], '34');
      await p.key('3');
      assert.equal((await value()).records['3-0'], 3);
      await p.tapOrClick('#next');
      const results = await p.evaluate(() => {
        for (let i = 1; i < Gardens.rotation.length; i++) {
          const l = { ...Sprout.parse(Gardens.rotation[i]), rotation: true };
          const buttons = [...document.querySelectorAll('#spots button')];
          for (const x of Sprout.solve(l).route) buttons[x - 1].click();
          if (document.querySelector('#next').hidden) throw Error('failed ' + i);
          document.querySelector('#next').click();
        }
        return document.querySelector('#sheet').open;
      });
      assert(results);
      assert.equal(
        Object.entries((await value()).records).filter(([k, n]) => k.startsWith('3-') && n === 3).length,
        36
      );
      await p.snap('rotation-complete');
      await p.tapOrClick('.tabs button:first-child');
      await p.tapOrClick('.level-grid button:first-of-type');
      assert.equal((await value()).paths['0-0'], '2');
      await p.done();
    },
    async 'sword-gather'(b) {
      const p = await load(b, 'sword-gather');
      const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland:sword-gather:v1')));
      await p.tapOrClick('#pick');
      await p.tapOrClick('#extra');
      await p.snap('ringbook');
      await p.tapOrClick('.levels.rings button:first-child');
      await p.snap('rings');
      const levels = await p.evaluate(() => GatherRings);
      for (const [i, l] of levels.entries()) {
        const box = await p.locator('#board').boundingBox();
        const points = l.route.map(([x, y]) => ({
          x: box.x + (x * box.width) / 480,
          y: box.y + (y * box.height) / 432,
        }));
        if (i === 0) {
          const cdp = await p.context().newCDPSession(p);
          for (const [n, pt] of points.entries())
            await cdp.send('Input.dispatchTouchEvent', {
              type: n ? 'touchMove' : 'touchStart',
              touchPoints: [pt],
            });
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          await cdp.detach();
        } else {
          for (const pt of points.slice(1)) await p.touchscreen.tap(pt.x, pt.y);
          if (i === 12 || i === 23) await p.snap('ready' + i);
          await p.tapOrClick('#action');
        }
        await p.waitForFunction(() =>
          ['下一关', '选关', '再来'].includes(document.getElementById('action').textContent)
        );
        const saved = await state();
        assert(saved.records[i + 80]?.path?.length > 1, JSON.stringify([i, await p.textContent('#message')]));
        assert.equal(await p.textContent('#stars'), '★★★');
        await p.tapOrClick('#action');
        if (i === 0) await p.tapOrClick('#mode');
      }
      await p.snap('rings-done');
      await p.tapOrClick('#close');
      await p.reload();
      await p.waitForFunction(() => !window.BooplandLoader);
      assert.match(await p.textContent('#number'), /24 \/ 24/);
      assert.equal(Object.keys((await state()).records).length, 24);
      await p.tapOrClick('#pick');
      await p.tapOrClick('#extra');
      await p.locator('.levels:not(.daily) button').first().tap();
      assert.equal((await state()).index, 0);
      assert.equal((await state()).records[0], undefined);
      await p.done();
    },
  };
  for (const [slug, play] of Object.entries(scenarios)) test(slug, async () => play(browser));
}

{
  const store = (page, key) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const acts = {
    'nested-locks': async p => {
      const c = p.locator('main canvas');
      const b = await c.boundingBox();
      const point = (x, y) => ({ x: b.x + (x * b.width) / 420, y: b.y + (y * b.height) / 440 });
      await p.tapOrClick('[data-act=shuffle]');
      const board = () => p.evaluate(() => ({ ...s }));
      const init = await board();
      assert(init.gears);
      await p.snap('gears');
      await p.reload();
      await p.waitForSelector('[data-act=shuffle]');
      assert.deepEqual((await board()).code, init.code);
      for (let i = 0; i < 3; i++) {
        let s = await board();
        const face = s.chain.findIndex((v, k) => !s.done[k] && (v < 0 || s.done[v]));
        while (s.face !== face) {
          await p.tapOrClick('[data-act=right]');
          s = await board();
        }
        let n = (s.code[face] - s.d[face] + s.n) % s.n;
        while (n-- > 0) {
          const { x, y } = point(206, 218);
          await p.touchscreen.tap(x, y);
        }
        const from = point(130, 342),
          to = point(291, 342);
        await p.mouse.move(from.x, from.y);
        await p.mouse.down();
        await p.mouse.move(to.x, to.y, { steps: 8 });
        await p.mouse.up();
        assert((await board()).done[face]);
      }
      await p.snap('inside');
      for (let i of (await board()).order) {
        const { x, y } = point(130 + i * 80, 352);
        await p.touchscreen.tap(x, y);
      }
      await p.waitForSelector('dialog[open]');
      await p.snap('won');
    },
    'eagle-chicks': async p => {
      const k = 'boopland:eagle-chicks:v1';
      const page = await p.locator('#page').boundingBox();
      const x = page.x + 0.28 * page.width,
        y = page.y + 0.42 * page.height;
      await p.touchscreen.tap(x, y);
      await p.touchscreen.tap(x, y);
      await p.snap('sprint');
      await p.key('p');
      const s = await store(p, k);
      assert.equal(s.run.spent, true);
      await p.reload();
      await p.waitForSelector('#veil:not([hidden])');
      await p.key('Escape');
      await p.key('Space');
      await p.key('p');
      assert.equal((await store(p, k)).run.spent, true);
    },
    'five-pebbles': async p => {
      await p.tapOrClick('[data-mode=slow]');
      await p.tapOrClick('#levels');
      await p.tapOrClick('#map [data-level="2"]');
      await p.tapOrClick('#action');
      const centers = await p.locator('.stone').evaluateAll(els =>
        els.map(el => {
          const b = el.getBoundingClientRect();
          return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
        })
      );
      const [a, b] = centers;
      const cdp = await p.context().newCDPSession(p);
      const touch = (type, point) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
      await touch('touchStart', a);
      await touch('touchMove', b);
      await touch('touchEnd');
      assert.deepEqual((await store(p, 'boopland.five-pebbles.v1')).slow.picks, [0, 1]);
      await p.snap('sweep');
      await p.waitForSelector('#action[data-state=go]');
      await p.tapOrClick('#action');
      assert.equal((await store(p, 'boopland.five-pebbles.v1')).slow.phase, 'hit');
      await p.snap('hit');
    },
    'wobble-cone': async p => {
      const b = await p.locator('#game').boundingBox(),
        y = b.y + b.height * 0.91,
        x = u => b.x + (u * b.width) / 400;
      await p.evaluate(() => {
        const draw = ConeArt.draw;
        ConeArt.draw = (s, ...args) => {
          window.topView = s;
          draw(s, ...args);
        };
      });
      await p.touchscreen.tap(x(120), y);
      await p.waitForFunction(() => window.topView?.k === 1);
      await p.touchscreen.tap(x(265), y);
      await p.waitForFunction(() => topView.k === 2);
      await p.snap('balance');
      const init = await p.evaluate(() => topView.x);
      await p.mouse.move(x(init), y);
      await p.mouse.down();
      await p.mouse.move(x(init - 50), y, { steps: 3 });
      await p.mouse.up();
      assert(Math.abs((await p.evaluate(() => topView.target)) - init + 27.5) < 1.5);
      await p.touchscreen.tap(x(167), b.y + b.height * 0.3);
      await p.waitForFunction(() => topView.k === 3);
      await p.touchscreen.tap(x(239), y);
      await p.waitForFunction(() => topView.phase === 'win', null, { timeout: 6000 });
      await p.snap('won');
    },
  };
  for (const [slug, play] of Object.entries(acts))
    test(slug, async () => {
      const p = await load(browser, slug);
      try {
        await play(p);
        await p.done();
      } finally {
        if (!p.isClosed()) await p.close();
      }
    });
}

{
  const get = (page, key) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const folio = page =>
    page.evaluate(
      () =>
        JSON.parse(
          localStorage.getItem(
            Object.keys(localStorage).find(k => k.includes(location.pathname.split('/').at(-2)))
          )
        ).data
    );
  const actions = {
    'chalk-hopscotch': async p => {
      const read = () => get(p, 'boopland.chalk-hopscotch.v1');
      await p.tapOrClick('.marks');
      await p.snap('marks');
      await p.tapOrClick('[data-throw="5"]');
      const marks = (await read()).run.marks;
      assert(marks > 0);
      for (let k = 0; k < 11; k++) {
        if (k === 4) {
          await p.reload();
          await p.tapOrClick('[data-action="resume"]');
          assert.equal((await read()).run.marks, marks);
        }
        if (k === 6) await p.snap('turn');
        const need = await p.evaluate(({ k, marks }) => Hop.step(Hop.courses[0], 5, k, marks).need, { k, marks });
        if (k % 2) await p.key({ left: 'ArrowLeft', right: 'ArrowRight', both: 'ArrowUp' }[need]);
        else await p.tapOrClick('[data-foot=' + need + ']');
      }
      const s = await read();
      assert.equal(s.run.phase, 'won');
      assert(s.records['m0-5'] > 0);
      assert(!s.records['0-5']);
      await p.waitForTimeout(300);
      await p.tapOrClick('[data-action=change]');
      assert.notEqual((await read()).run.marks, marks);
    },
    'paper-sumo': async p => {
      await p.snap('start');
      await p.tapOrClick('#left');
      await p.waitForFunction(() => !document.querySelector('.guard.blue').disabled);
      await p.tapOrClick('.guard.blue');
      await p.waitForFunction(() => document.querySelector('.guard.blue').classList.contains('active'));
      await p.snap('guard');
      await p.key('p');
      const s = await get(p, 'boopland.paper-sumo.v1');
      assert.equal(s.matches[0].g.f[0].pose, 'parry');
      await p.reload();
      await p.waitForSelector('#shade:not([hidden])');
      await p.tapOrClick('#close');
      await p.tapOrClick('#duo');
      await p.snap('duo');
      await p.key('f');
      await p.key('j');
      await p.waitForFunction(() => !document.querySelector('.guard.red').disabled);
      await p.key('k');
      await p.key('d');
      await p.waitForFunction(() => document.querySelectorAll('.guard.active').length === 2);
      await p.snap('parry');
    },
    'mole-mallet': async p => {
      await p.evaluate(() => {
        const tick = MoleRun.tick;
        MoleRun.tick = (s, dt) => {
          tick(s, dt);
          window.runView = s;
        };
      });
      await p.tapOrClick('[data-mode=practice]');
      await p.tapOrClick('#play');
      for (let n = 0; n < 5; n++) {
        await p.waitForFunction(n => window.runView?.phase === 'lock' && runView.n === n, n, { timeout: 8500 });
        const s = await p.evaluate(() => runView);
        const dest = s.pos === 1 ? s.target : 1;
        await p.tapOrClick('[data-hole="' + dest + '"]');
        if (s.target !== dest) {
          await p.waitForFunction(() => runView.phase === 'fly');
          await p.key(String(s.target + 1));
        }
        if (n === 4) {
          await p.waitForFunction(() => MoleRun.returning(runView));
          await p.snap('relay');
          await p.key(String(s.anchor + 1));
          await p.waitForFunction(() => runView.result === 'double');
          await p.snap('double');
        }
      }
    },
    'bunny-rodeo': async p => {
      await p.evaluate(() => {
        const phase = Rules.phase;
        Rules.phase = (d, v) => {
          window.remain = d - v;
          return phase(d, v);
        };
      });
      await p.tapOrClick('[data-action=wave]');
      await p.waitForFunction(() => window.remain < 100 && window.remain > 76);
      await p.key('Space');
      await p.waitForSelector('[data-action=swap]');
      const a = await folio(p);
      assert(a.state.alternate);
      assert.equal(a.state.bells.length, 1);
      await p.snap('precision');
      await p.tapOrClick('[data-action=swap]');
      let b = await folio(p);
      assert.deepEqual(b.state.origin, a.state.alternate);
      await p.reload();
      await p.waitForSelector('[data-action=swap]');
      await p.key('b');
      assert.deepEqual((await folio(p)).state, a.state);
    },
    'capy-launch': async p => {
      const state = () => get(p, 'boopland.capy-launch.1');
      await p.tapOrClick('#book');
      await p.tapOrClick('#actions .primary');
      const start = await state();
      assert.equal(start.spring, true);
      await p.snap('spring');
      const n = await p.evaluate(seed => Relay.mix(seed, true).crew.length, start.seed);
      for (let i = 0; i < n; i++) {
        await p.tapOrClick('#hint');
        await p.tapOrClick('#launch');
        await p.waitForFunction(
          i => JSON.parse(localStorage.getItem('boopland.capy-launch.1')).moves.length === i + 1,
          i
        );
        const s = await state();
        if (i < n - 1 && s.moves.at(-1)[1] === 1) {
          assert(await p.isDisabled('#outer'));
          await p.snap('rest');
          await p.key('ArrowUp');
          assert.equal((await state()).spot, 0);
        }
        if (i === 1) {
          await p.reload();
          await p.waitForSelector('#launch');
          assert.deepEqual((await state()).moves, s.moves);
        }
      }
      await p.waitForSelector('dialog[open]');
      await p.snap('complete');
    },
    'paw-auction': async p => {
      await p.tapOrClick('[data-action=two]');
      const card = async n => {
        await p.key(String(n));
        await p.key('Enter');
      };
      await card(1);
      await p.tapOrClick('[data-action=pass]');
      await card(5);
      await p.snap('relay');
      await p.tapOrClick('[data-action=continueBid]');
      await card(1);
      const hidden = await folio(p);
      assert.equal(hidden.secret, 1);
      await p.reload();
      await p.waitForSelector('[data-action=pass]');
      assert.deepEqual(await folio(p), hidden);
      await p.tapOrClick('[data-action=pass]');
      await card(5);
      const r = await folio(p);
      assert.deepEqual(r.s.log[0].slice(0, 2), [1, 5]);
      assert.deepEqual(r.s.log[1].slice(0, 2), [5, 1]);
      await p.snap('second');
    },
  };
  for (const [slug, play] of Object.entries(actions))
    test(slug, async () => {
      const p = await load(browser, slug);
      try {
        await play(p);
        await p.done();
      } finally {
        if (!p.isClosed()) await p.close();
      }
    });
}

async function exercise(b, slug) {
  const river = slug === 'river-ribbon',
    name = river ? 'linked' : 'adjacent';
  const p = await load(b, slug),
    normal = 'boopland:' + slug + ':v1',
    key = 'boopland:' + slug + ':' + name + ':v1';
  const read = k => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
  await p.tapOrClick('#hint');
  const initial = await read(normal);
  await p.tapOrClick('#sheets');
  await p.snap('choice');
  await p.tapOrClick('#edition');
  assert.equal(new URL(p.url()).hash, '#' + name);
  const blank = await read(key);
  assert(!blank.pages[0].used);
  await p.snap('edition');
  if (river) {
    const a = await p.locator('[data-grab="0"]').boundingBox();
    const board = await p.locator('#board').boundingBox();
    const cdp = await p.context().newCDPSession(p);
    for (let i = 0; i < 6; i++)
      await cdp.send('Input.dispatchTouchEvent', {
        type: i === 0 ? 'touchStart' : i === 5 ? 'touchEnd' : 'touchMove',
        touchPoints:
          i === 5 ? [] : [{ x: a.x + a.width / 2 - (board.width * (157 / 600) * i) / 4, y: a.y + a.height / 2 }],
      });
    await cdp.detach();
    assert.deepEqual((await read(key)).pages[0].history.at(-1).state, [1, 1, 0]);
  } else {
    const click = async i => p.tapOrClick('[data-grab="' + i + '"]');
    await click(0);
    await click(2);
    assert.match(await p.textContent('#message'), /相邻/);
    assert.equal((await read(key)).pages[0].history.length, 1);
    await click(1);
    assert.equal((await read(key)).pages[0].history.length, 2);
  }
  const snapshot = await read(key);
  await p.tapOrClick('#undo');
  await p.reload();
  await p.waitForFunction(() => !window.BooplandLoader);
  await p.tapOrClick('#redo');
  assert.deepEqual((await read(key)).pages[0].history, snapshot.pages[0].history);
  await p.tapOrClick('#daily');
  assert((await read(key)).today);
  await p.tapOrClick('#hint');
  await p.tapOrClick('#help');
  await p.tapOrClick('#edition');
  assert.equal(new URL(p.url()).hash, '');
  assert.deepEqual(await read(normal), initial);
  await p.tapOrClick('#sheets');
  await p.tapOrClick('#edition');
  assert((await read(key)).day.used);
  await p.tapOrClick('#daily');
  await p.setViewportSize({ width: 1280, height: 720 });
  const states = await p.evaluate(
    async ({ key, river }) => {
      const $ = id => document.getElementById(id),
        click = id => $(id).click();
      const press = key => $('board').dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      const settle = async () => {
        while ($('start').disabled) await new Promise(requestAnimationFrame);
      };
      const read = () => JSON.parse(localStorage[key]);
      const page = i => read().pages[i];
      let checks = 0;
      const tap = x => {
        const svg = $('board').firstElementChild,
          pt = new DOMPoint(x, 444).matrixTransform(svg.getScreenCTM());
        for (const type of ['pointerdown', 'pointerup'])
          (type === 'pointerup' ? $('board') : document.elementFromPoint(pt.x, pt.y)).dispatchEvent(
            new PointerEvent(type, { clientX: pt.x, clientY: pt.y, bubbles: true, pointerId: 1 })
          );
      };
      for (let i = 0; i < 48; i++) {
        click('sheets');
        document.querySelector('[data-level="' + i + '"]').click();
        click('restart');
        const current = () => page(i).history.at(-1).state;
        const l = (river ? linkedLevels : adjacentLevels)[i];
        if (river) {
          for (let k = 0; k < l.start.length - 1; k++) {
            if (k > 0) press('ArrowDown');
            if (current()[k] !== l.answer[k]) press('' + l.answer[k]);
          }
          if (current().at(-1) !== l.answer.at(-1)) press('r');
          click('start');
          await settle();
        } else {
          for (const [d, pool] of StreetRules.futures(l).entries()) {
            const dist = h => StreetRules.adjacentSteps(current().h, h);
            const goal = pool.filter(h => !d || dist(h) === 1).sort((a, b) => dist(a) - dist(b))[0];
            if (!goal) throw Error([i, d, JSON.stringify(page(i))]);
            let limit = 10;
            while (dist(goal) && limit-- > 0) {
              const { from, to } = StreetRules.nextLift(l, current().h, goal);
              for (const x of [from, to]) tap(52 + ((2 * x + 1) * 333) / l.start.length);
            }
            if (dist(goal)) throw Error([i, d, JSON.stringify(page(i))]);
            click('start');
            await settle();
          }
        }
        if (!page(i).done || page(i).stars !== 3) throw Error([i, JSON.stringify(page(i)), JSON.stringify(l)]);
        checks += page(i).history.at(-1).n;
      }
      return [read().best.reduce((a, b) => a + b), checks];
    },
    { key, river }
  );
  assert.equal(states[0], 144);
  assert(states[1] > 0);
  await p.snap('fullbook');
  await p.reload();
  await p.waitForFunction(() => !window.BooplandLoader);
  assert.equal((await read(key)).best.filter(x => x === 3).length, 48);
  assert.deepEqual(await read(normal), initial);
  await p.done();
}
for (const slug of ['river-ribbon', 'sunlit-neighbors']) test(slug, async () => exercise(browser, slug));
