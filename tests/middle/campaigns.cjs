'use strict';
const { roadGrid, lanternInput } = require('./route-input.cjs');
// Run separately from the short smoke cases. Both viewports start with clean storage.
const assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs'),
  vm = require('node:vm');
const { play } = require('./visit.cjs');
const sizes = [
  [390, 844],
  [1280, 720, 'en'],
];

for (const [slug, first, count] of [
  ['monster-outfit', 0, 18],
  ['bamboo-bites', 0, 15],
  ['fog-lens', 24, 18],
  ['golden-detour', 0, 15],
]) {
  play(
    slug,
    async ({ p, dir, tap, reload, saved }) => {
      const key = 'ink:' + slug + ':1',
        lens = slug === 'fog-lens';
      const { rules, book } = lens
        ? vm.runInNewContext(
            ['rules.js', 'levels.js']
              .map((f) => fs.readFileSync(path.join(dir, f), 'utf8').replaceAll('\r\n', '\n'))
              .join('\n') + ';({rules,book})',
          )
        : { rules: require(path.join(dir, 'game.js')), book: require(path.join(dir, 'levels.js')) };
      assert.equal(book.trials.length, first + count);
      await tap('#challenge');
      await tap('.map [data-idx="' + first + '"]');
      const choose = (m) => tap('#stage [data-choice="' + m + '"]');
      for (let i = first; i < first + count; i++) {
        const row = book.trials[i];
        let s = rules.start(row);
        assert.equal((await saved(key)).level, i);
        if (slug === 'golden-detour') {
          const pots = rules.plans({ ...s, budget: s.par })[0];
          for (const [j, n] of pots.entries()) for (let a = 0; a < n; a++) await choose(j);
          assert.deepEqual((await saved(key)).s.pots, pots);
          await tap('#buttons [data-choice="6"]');
        } else {
          let turns = 0;
          while (!s.end) {
            assert(++turns < 20);
            const m = rules.hint(s);
            await choose(m);
            await tap('#buttons [data-choice="' + (lens ? 'apply' : 'ok') + '"]');
            s = rules.apply(s, m);
            await p.waitForFunction((k) => !JSON.parse(localStorage.getItem(k)).pending, key);
            const current = (await saved(key)).s;
            for (const k of lens
              ? ['k', 'steps']
              : slug === 'bamboo-bites'
                ? ['pattern', 'stock', 'need']
                : ['hp', 'carry', 'room']) {
              assert.deepEqual(
                current[k],
                s[k] === undefined ? undefined : JSON.parse(JSON.stringify(s[k])),
                slug + ' ' + i + ' ' + k,
              );
            }
          }
          assert.equal(s.end, 1);
        }
        await p.waitForFunction((k) => {
          const state = JSON.parse(localStorage.getItem(k));
          return state.s.end === 1 && !state.pending;
        }, key);
        const result = await saved(key);
        assert.equal(result.records['t:' + i], 3, slug + ' ' + i);
        if (i + 1 < first + count) await tap('[data-to="next"]');
      }
      await reload();
      const { records } = await saved(key);
      assert.equal(Object.keys(records).length, count);
      for (let i = first; i < first + count; i++) assert.equal(records['t:' + i], 3);
    },
    sizes,
  );
}

play(
  'one-road',
  async ({ p, dir, tap, loc, hand, saved, reload }) => {
    const E = require(path.join(dir, 'engine.js')),
      k = 'boopland-one-road-v1';
    await tap('#levels');
    await tap('[data-mode="onTime"]');
    await tap(loc('.level-tile').first());
    const f = await hand();
    for (const [i, base] of E.levels.entries()) {
      const l = E.clockwork(base);
      const at = roadGrid(p, l.size);
      await f.down(...(await at(l.start)));
      for (const pt of l.solution.slice(1)) await f.move(...(await at(pt)));
      await f.up();
      const s = await saved(k);
      assert.equal(s.timed[i], 3, 'route ' + (i + 1));
      if (i + 1 < E.levels.length) await tap('#next');
    }
    await reload();
    const s = await saved(k);
    assert.equal(s.timed.filter((x) => x === 3).length, 36);
    assert(!s.extras.some(Boolean));
    assert(!s.stars.some(Boolean));
  },
  sizes,
);

play(
  'gusu-hidden-objects',
  async ({ p, hand, loc, tap, hit, saved, point, reload }) => {
    const { k, choose, take } = lanternInput({ p, loc, tap, hand, point, hit });
    function planRoute(targets, night = 0, seen = []) {
      if (!targets.length) return [];
      const release = targets
        .filter((o) => o.cover === 't' && o.night === night && !seen.includes(o.id))
        .map((o) => o.id);
      const open = [...seen, ...release];
      for (const o of targets) {
        if (o.cover === 'x' && targets.some((v) => v.id === 'key')) continue;
        const butterfly = o.cover === 't';
        if (butterfly ? !open.includes(o.id) || o.night === night : o.night !== night) continue;
        const rest = planRoute(
          targets.filter((t) => t !== o),
          1 - night,
          open,
        );
        if (rest) return [...release, ...(o.cover && !butterfly ? [o.id] : []), o.id, ...rest];
      }
      return null;
    }
    await choose(25);
    for (let n = 25; n <= 48; n++) {
      await p.waitForFunction(([k, n]) => JSON.parse(localStorage.getItem(k)).page === n, [k, n]);
      const plan = await p.evaluate((n) => Journey.plan(n), n);
      const route = planRoute(plan.targets);
      assert(route, 'missing lantern route ' + n);
      for (const id of route) await take(id);
      const state = await saved(k);
      assert.equal(state.lanterns[n], 1, 'lantern ' + n);
      assert.equal(state.runs[n].wrong.length, 0);
      assert.equal(state.runs[n].hint, 0);
      if (n < 48) await tap('#sheet-actions .primary');
    }
    await reload();
    const data = await saved(k);
    assert.equal(Object.keys(data.lanterns).length, 24);
    for (let i = 1; i <= 24; i++) {
      assert.equal(data.best[i], 0);
      assert.equal(data.best[i + 24], 3);
    }
  },
  sizes,
);
