'use strict';
// Second pass for 噗通476. Exercise the same rule engines shipped in each game.

{
  const { test } = require('node:test'),
    vm = require('node:vm'),
    path = require('node:path'),
    fs = require('node:fs'),
    assert = require('node:assert/strict');
  const loadGame = (slug) => {
    const dir = path.resolve(__dirname, '../games', slug),
      window = {};
    vm.runInNewContext(fs.readFileSync(path.join(dir, 'levels.js'), 'utf8'), { window });
    const levels = JSON.parse(JSON.stringify(window.DuelBook));
    assert.equal(levels.length, 36);
    assert.equal(new Set(levels.map(([row]) => JSON.stringify(row))).size, 36);
    return { levels, r: require(path.join(dir, 'rules.js')) };
  };
  test('467 · 36 场双王接力，第一战的每条局部最优解均无法赢下第二战', () => {
    const { levels, r } = loadGame('matchstick-quest');
    for (const [row, score] of levels) {
      const start = r.begin(row),
        one = r.begin(row[0]),
        best = r.solve(one);
      let optimal = 0,
        possible = 0;
      // Enumerate the complete tree without solver memoization. Check carry-over
      // even on losing routes and compare the best combined result.
      function both(s, single) {
        if (single?.end === 1) {
          possible++;
          if (r.value(single) === best.score) optimal++;
          assert.equal(s.phase, 1);
          assert.equal(s.turn, 0);
          assert.deepEqual(
            [s.hp, s.shield, s.sword, s.spent, s.foe],
            [single.hp, single.shield, single.sword, single.turn, row[1][0]],
          );
          const result = both(s, null);
          if (r.value(single) === best.score) assert.equal(result, 0);
          return result;
        }
        if (s.end) return s.end > 0 ? 100 * s.hp + 6 - s.spent - s.turn : 0;
        return Math.max(0, ...r.moves(s).map((m) => both(r.play(s, m), single ? r.play(single, m) : null)));
      }
      assert.equal(both(start, one), score);
      assert(possible > optimal && optimal >= 1);
      const end = r.solve(start).line.reduce(r.play, start);
      assert.equal(end.end, 1);
      assert.equal(r.value(end), score);
    }
  });
  test('471 · 36 场抢先登场，全部需要提前召唤，不能多出牌或多拿一颗石子', () => {
    const { levels, r } = loadGame('rogue-backs');
    let permutes = 0;
    for (const [row, score] of levels) {
      assert.equal(r.solve(r.begin(row.slice(0, 5))), null);
      let s = r.begin(row),
        calls = 0;
      const answer = r.solve(s);
      assert.equal(answer.score, score);
      assert(!r.moves(s).includes(r.RUSH));
      for (const m of answer.line) {
        const old = s;
        s = r.play(s, m);
        if (m === r.RUSH) {
          calls++;
          assert.deepEqual(s.queue, [old.next[0], ...old.queue]);
          assert.equal(s.turn, old.turn);
          assert.equal(s.rock, old.rock);
          assert.equal(s.played, old.played);
          assert.equal(s.rush, 0);
        }
        if (s.played === 2) assert(!r.moves(s).some((m) => m < r.RUSH));
        if (calls) assert(!r.moves(s).includes(r.RUSH));
        if (m >= r.SWAP) permutes++;
      }
      assert.equal(calls, 1);
      assert.equal(s.end, 1);
      assert.equal(s.next.length + s.queue.length, 0);
      assert.equal(r.value(s), score);
    }
    assert(permutes > 0);
  });
  test('471 · 最后一轮可以插队并用石子还清欠牌，旧战局仍按原规则判负', () => {
    const { r } = loadGame('rogue-backs');
    const row = [1, 1, [0], [13], 0];
    assert.equal(r.play(r.begin(row), 0).error, 'time');
    const b = r.play(r.begin([...row, 1]), 0);
    assert.equal(b.end, 0);
    const a = r.play(b, r.RUSH);
    assert.throws(() => r.play(a, r.RUSH));
    assert.equal(r.play(a, r.ROCK).end, 1);
  });
}

{
  (() => {
    const test = require('node:test');
    const assert = require('node:assert/strict');
    const fs = require('node:fs');
    const vm = require('node:vm');
    const path = require('node:path');
    const base = path.join(__dirname, '../games');
    const plain = (value) => JSON.parse(JSON.stringify(value));
    function openGame(n, slot, shuffle = 3485) {
      const bug = n === 468;
      const file = path.join(base, bug ? 'beetle-rider' : 'crooked-paddle', 'game.js');
      let src =
        'const ink =' +
        fs.readFileSync(file, 'utf8').split('const ink =')[1].split('boot(window.BooplandFeed')[0];
      const names = bug
        ? 'herd,initial,rider,chosen,protect,par,hints,undos,jumps,brakes,tally,caught,during,available,spot,risk,guide'
        : 'px,ball,mode,slots,loose,bricks,charged,points,bounces,streak,narrow,bonuses,focus';
      src = src.replace(
        /return \{\s+draw,\s+update,/,
        'return { peek(){return {' + names + '}},draw,update,',
      );
      const env = {
        stage: slot,
        free: 32,
        tour: Math.max(0, slot - 23),
        W: bug ? 528 : 460,
        H: bug ? 490 : 544,
        phase: 'live',
        shuffle,
        keys: new Set(),
        book: { best: [], medals: [] },
        save() {},
        t: (k) => k,
        spark() {},
        now: 0,
        reduced: { matches: false },
        complete(points, stars) {
          env.result = { points, stars };
          env.phase = 'ending';
        },
      };
      const exports = bug
        ? 'plan,column,carries,nextOrder,escorts,formations,supplies'
        : 'pattern,projection,validateRun,leagueLayout,paddleSides,glide';
      vm.runInNewContext(
        src +
          '\nObject.assign(globalThis,{' +
          exports +
          '});this.api=create(tour?Math.min(23,4+2*tour):stage)',
        env,
      );
      env.tick = (dt = 1 / 120) => {
        while (dt > 1e-10 && !env.result) {
          const step = Math.min(1 / 120, dt);
          dt -= step;
          env.now += step;
          env.api.update(step);
        }
      };
      return env;
    }
    test('468 • dense screen selection cycles both ways and cancellation spends nothing', () => {
      let h = openGame(468, 29),
        g = h.api,
        initial = g.peek();
      assert.equal(initial.available().length, 9);
      let seen = new Set();
      for (let i = 0; i < 9; i++) {
        g.key('ArrowRight', true);
        seen.add(g.peek().chosen);
      }
      assert.equal(seen.size, 9);
      assert.equal(initial.chosen, g.peek().chosen);
      g.key('ArrowLeft', true);
      g.key('KeyC', true);
      assert.equal(initial.chosen, g.peek().chosen);
      h = openGame(468, 1);
      g = h.api;
      g.action(0, true);
      h.tick(1.8);
      const before = g.peek();
      g.key('ArrowRight', true);
      assert.notEqual(g.peek().chosen, before.rider);
      g.key('KeyC', true);
      const after = g.peek();
      for (const field of ['chosen', 'jumps', 'tally', 'undos', 'hints'])
        assert.equal(before[field], after[field]);
      g.key('ArrowRight', true);
      g.action(0, true);
      g.key('KeyC', true);
      h.tick(1.8);
      assert.equal(h.result?.stars, 3);
    });
    test('468 • independently enumerate shortest openings for both bell goals on all 12 boards', () => {
      const h = openGame(468, 35);
      function routes(map, j, b) {
        let byLast = new Map();
        function walk(herd, old, j, b, n, first) {
          if (herd.length === 1) {
            let id = herd[0].id,
              info = byLast.get(id);
            if (!info || n < info.par) byLast.set(id, (info = { par: n, firsts: new Set() }));
            if (n === info.par) info.firsts.add(first);
            return;
          }
          if (herd.some((x) => x.col >= 6)) return;
          for (let v of herd) {
            if (!h.carries(old, v, j)) continue;
            for (let hold = 0; hold <= Math.min(1, b); hold++) {
              let next = h.plan(herd, v.id, hold).filter((q) => q.hp);
              walk(
                next,
                next.find((q) => q.id === v.id),
                j - Number(!!old && old.id !== v.id),
                b - hold,
                n + 1,
                first || v.id + '/' + hold,
              );
            }
          }
        }
        walk(h.column(map), null, j, b, 0, null);
        return byLast;
      }
      assert.equal(h.escorts.length, 12);
      let seen = new Set([...h.formations.flat().map((row) => row[0]), ...h.supplies]);
      for (const [map, j, b, a, n, c, m] of h.escorts) {
        assert(!seen.has(map));
        seen.add(map);
        let r = routes(map, j, b);
        assert.equal(r.get(a).par, n);
        assert.equal(r.get(c).par, m);
        for (let first of r.get(a).firsts) assert(!r.get(c).firsts.has(first), map + ' shared ' + first);
      }
    });
    test('468 • 24 bell missions play through at par via candidate keys only', () => {
      for (let slot = 35; slot <= 58; slot++) {
        let h = openGame(468, slot),
          g = h.api;
        for (let move = 0; move < 7 && !h.result; move++) {
          let v = g.peek();
          let q = h.nextOrder(
            v.herd,
            v.jumps,
            v.brakes,
            v.herd.find((b) => b.id === v.rider),
            v.protect,
          );
          assert(q);
          for (let i = 0; i < 10 && g.peek().chosen !== q.id; i++) g.key('ArrowRight', true);
          assert.equal(g.peek().chosen, q.id);
          assert(!g.peek().risk());
          g.action(Number(q.hold), true);
          h.tick(1.75);
        }
        let v = g.peek();
        assert.equal(h.result?.stars, 3, slot);
        assert.equal(v.herd[0].id, v.protect);
        assert.equal(v.tally, v.par);
      }
    });
    test('468 • losing a bell warns before firing and rewinds after the failed volley', () => {
      const h = openGame(468, 35),
        g = h.api;
      for (let [id, hold] of [
        [2, 0],
        [5, 1],
      ]) {
        let v = g.peek(),
          p = v.spot(v.herd.find((x) => x.id === id));
        g.down(p.x, p.y, 1);
        g.action(hold, true);
        h.tick(2);
      }
      let v = g.peek(),
        p = v.spot(v.herd.find((x) => x.id === 2));
      g.down(p.x, p.y, 1);
      assert(g.peek().risk());
      g.action(0, true);
      h.tick(2);
      assert(g.peek().caught);
      assert(!g.peek().herd.some((b) => b.id === v.protect));
      g.key('KeyZ', true);
      assert.deepEqual(g.peek().herd, v.herd);
      assert.equal(g.peek().undos, 1);
    });
    test('469 • projection follows moving paddle, rails and falling parts at 414 pixels per second', () => {
      for (const [x, vx, px, goal, part] of [
        [399, 275, 150, 310, null],
        [60, -285, 300, 140, null],
        [200, 90, 140, 238, 'S'],
        [243, -150, 282, 185, 'L'],
      ]) {
        const h = openGame(469, 1),
          g = h.api;
        g.action(0, true);
        g.down(px, 450, 1);
        h.tick(0.25);
        g.up(px, 450, 1);
        let v = g.peek();
        assert.equal(v.px, px);
        const ball = { x, y: 295, vx, vy: Math.sqrt(414 ** 2 - vx ** 2) };
        Object.assign(v.ball, ball);
        if (part) v.loose.push({ x: goal, y: 429, vy: 130, type: part, life: 0 });
        g.down(goal, 450, 1);
        let forecast = h.projection(v.px, v.slots, ball, goal, v.loose);
        if (x > 390 || x < 65) assert.equal(forecast.path.length, 1);
        for (let step = 0; step < 156 && !g.peek().bounces; step++) h.tick();
        let end = g.peek();
        assert.equal(!!end.bounces, forecast.inside);
        assert(end.bounces);
        if (end.bounces) {
          assert(Math.abs(end.ball.x - forecast.x) < 1e-7);
          assert(Math.abs(end.px - forecast.px) < 1e-7);
          if (part) assert.equal(forecast.h.kind, part);
        }
      }
    });
    test('469 • serialized mid-flight state resumes at the same physics step, rejecting bad packets', () => {
      for (let slot of [33, 34]) {
        let a = openGame(469, slot),
          b = openGame(469, slot);
        a.api.action(0, true);
        a.tick(0.8);
        let state = plain(a.api.snapshot());
        assert(a.validateRun(state, slot));
        assert(b.api.restore(state));
        assert.deepEqual(plain(b.api.snapshot()), state);
        for (let i = 0; i < 180; i++) {
          a.tick();
          b.tick();
        }
        assert.deepEqual(plain(a.api.snapshot()), plain(b.api.snapshot()));
        for (let patch of [
          { mode: 'other' },
          { seed: -1 },
          { hp: 0 },
          { ball: { vy: 0 } },
          { slots: ['P', 'P', '?'] },
          { darts: [{}] },
          { blocks: [] },
          { time: -2 },
          { completed: 9 },
        ]) {
          assert.equal(b.api.restore({ ...state, ...patch }), false);
        }
        assert.equal(b.api.restore(null), false);
      }
    });
    test('469 • workshop choice, narrow paddle and bonus streak survive reload and reset after a loss', () => {
      let a = openGame(469, 33);
      function clearBoard(g) {
        let s = plain(g.api.snapshot()),
          map = g.api.peek().bricks;
        let index = map.findIndex((b) => b.type === 'G');
        s.blocks = s.blocks.map((_, i) => Number(i === index));
        s.mode = 'fly';
        s.ball = { x: map[index].x, y: map[index].y + 24.5, vx: 0, vy: -300, power: 0, recent: -1 };
        assert(g.api.restore(s));
        g.tick();
      }
      clearBoard(a);
      assert.equal(a.api.peek().mode, 'shop');
      a.api.toggleWager();
      a.api.down(230, 453, 1);
      a.api.down(230, 335, 1);
      let b = openGame(469, 33);
      assert(b.api.restore(plain(a.api.snapshot())));
      b.api.action(0, true);
      let v = b.api.peek();
      assert(v.narrow);
      assert.equal(v.slots[1], 'S');
      assert(b.glide(v.slots, true) > b.glide(v.slots, false));
      assert.equal(b.paddleSides(v.slots, true)[1], 39);
      clearBoard(b);
      assert.equal(b.api.peek().bonuses, 300);
      assert.equal(b.api.peek().streak, 1);
      b.api.toggleWager();
      b.api.action(0, true);
      let s = plain(b.api.snapshot());
      s.mode = 'fly';
      s.ball = { x: 100, y: 506, vx: 0, vy: 280, power: 0, recent: -1 };
      assert(b.api.restore(s));
      b.tick();
      assert.equal(b.api.peek().streak, 0);
      assert.equal(b.api.peek().narrow, false);
    });
    test('469 • an endless deck cycles all 24 maps before repeats', () => {
      const h = openGame(469, 34);
      for (let seed = 1; seed <= 48; seed++) {
        const cards = Array.from({ length: 24 }, (_, i) => h.leagueLayout(i, seed));
        assert.equal(new Set(cards).size, 24);
        for (let x of cards) assert(x >= 8 && x <= 31);
      }
    });
  })();
}

{
  {
    const { test } = require('node:test'),
      assert = require('node:assert/strict'),
      fs = require('node:fs'),
      path = require('node:path');
    const folder = path.join(__dirname, '../games');
    function moduleOf(slug, api) {
      const js = fs.readFileSync(path.join(folder, slug, 'game.js'), 'utf8');
      return Function(
        js.slice(0, js.indexOf('const el = id => document')) +
          ';return {chapters,boot,play,done,solve,restore,' +
          api +
          '}',
      )();
    }
    function check(e, l, commands) {
      const s = e.restore(l, { actions: commands, cursor: commands.length - 1 });
      assert.equal(s.states.length, commands.length + 1);
      assert.equal(e.done(l, s.states[s.cursor]), false);
      assert.equal(e.done(l, s.states[s.cursor + 1]), true);
      assert.equal(e.play(l, s.states.at(-1), 'go'), undefined);
    }
    test('470 · 24 pairs of silent-chair cases require different guaranteed swaps, every truth is reachable', () => {
      const e = moduleOf('lying-chair', 'hear,forecast,options');
      assert.equal(e.chapters.length, 48);
      for (let [i, l] of e.chapters.entries()) {
        const n = l.q.length,
          opts = e.options(l),
          mute = l.mute;
        assert(opts.length >= 3 && opts.length <= 4);
        if (i % 2) {
          const prev = e.chapters[i - 1];
          assert.equal(l.q, prev.q);
          assert.equal(l.bits, prev.bits);
          assert.notEqual(l.mute, prev.mute);
          assert.notDeepEqual(e.solve(l), e.solve(prev));
        }
        let valid = [];
        for (let a = 0; a < n; a++)
          for (let b = a + 1; b < n; b++) {
            let results = opts.map((w) => {
              let row = e.hear({ q: l.q }, w, [a, b]).split('');
              row[mute] = '?';
              return row.join('');
            });
            const f = e.forecast(l, [a, b]);
            assert.deepEqual(f.table, results);
            if (new Set(results).size === opts.length) valid.push([a, b]);
            else assert(e.play(l, e.play(l, e.boot(l), 'p' + a + b), 'go').failed);
          }
        assert.equal(valid.length, 1);
        assert.deepEqual(valid, e.solve(l));
        const [[a, b]] = valid;
        assert(a !== mute && b !== mute);
        for (let [secret, [box, seat]] of opts.entries()) {
          check(e, { ...l, secret }, ['p' + a + b, 'go', 'b' + box, 'a' + seat, 'go']);
        }
      }
    });
    test('473 · all initial masks, both crops, switch predictions, twins, merged fruit and post-release edits', () => {
      const e = moduleOf('sideways-orchard', 'harvest,trace,travel');
      assert.equal(e.chapters.length, 48);
      let shared = 0,
        linked = 0,
        maskCount = 0;
      for (const l of e.chapters) {
        if (l.rows.flat().length > l.size) linked++;
        if ([l.fruit, l.second].some((f) => new Set(f.map((v) => v[1])).size < f.length)) shared++;
        assert.equal(e.play(l, e.boot(l), 'go'), undefined);
        const ways = [];
        let firstCount = 0;
        function crop(fruit, m) {
          const hit = new Set();
          const result = fruit.map(([x, goal]) => {
            for (let row of l.rows) {
              const pad = row.find(([left, width]) => left <= x && x < left + width);
              if (!pad) continue;
              const [left, width, k, inverted] = pad;
              const direction = Number(!!(m & (1 << k))) === inverted ? -1 : 1;
              while (x >= left && x < left + width) x += direction;
              hit.add(k);
            }
            return x === goal;
          });
          return { ok: result.every(Boolean), hit: [...hit].reduce((v, k) => v + (1 << k), 0) };
        }
        for (let m = 0; m < 1 << l.size; m++) {
          maskCount++;
          const first = crop(l.fruit, m),
            second = crop(l.second, m ^ first.hit);
          const got = e.harvest(l, m);
          assert.equal(got.used, first.hit);
          assert.equal(got.first.ok, first.ok);
          assert.equal(got.second.ok, second.ok);
          if (first.ok) firstCount++;
          if (first.ok && second.ok) ways.push(m);
        }
        assert(firstCount >= 2);
        assert.equal(ways.length, 1);
        assert.deepEqual(ways, e.solve(l));
        const m = ways[0],
          toggles = [];
        let guess = e.harvest(l, m).used;
        for (let j = 0; j < l.size; j++) if ((m ^ l.start) & (1 << j)) toggles.push('a' + j);
        toggles.push('phase');
        const prepared = e.restore(l, { actions: toggles }).states.at(-1);
        for (let g = 0; g < 1 << l.size; g++) {
          const s = e.play(l, { ...prepared, guess: g }, 'go');
          assert.equal(e.done(l, s), g === guess);
        }
        for (let j = 0; j < l.size; j++) if (guess & (1 << j)) toggles.push('d' + j);
        check(e, l, [...toggles, 'go']);
      }
      assert(linked >= 24 && shared >= 12);
    });
    test('474 · every swap time, column, unmodified baseline and surviving pick sequence', () => {
      const e = moduleOf('claw-duel', 'swapRow,routes,planned,clash');
      let late = 0,
        plans = 0;
      assert.equal(e.chapters.length, 48);
      for (const l of e.chapters) {
        assert.deepEqual(e.solve(l), []);
        const valid = [];
        for (let j = 0; j + 1 < l.waves.length; j++)
          for (let k = 0; k < 4; k++) {
            const src = JSON.parse(JSON.stringify(l.waves));
            const a = src[j][0],
              b = src[j + 1][0];
            if (a[k] === b[k]) continue;
            [a[k], b[k]] = [b[k], a[k]];
            plans++;
            function search(i, hp, picks) {
              if (i === src.length) {
                valid.push({ deal: [j, k], picks });
                return;
              }
              for (let r = 0; r < 4 - src[i][2]; r++) {
                const fight = e.clash(src[i], r, hp);
                if (fight.win) search(i + 1, fight.hp, picks.concat(r));
              }
            }
            search(0, l.hp, []);
          }
        assert.equal(valid.length, 1);
        assert.deepEqual(e.routes(l), valid);
        const [
          {
            deal: [i, k],
            picks,
          },
        ] = valid;
        if (i === 1) late++;
        const actions = picks.flatMap((v, j) => [...(i === j ? ['x' + k] : []), 'a' + v, 'go']);
        check(e, l, actions);
        const states = e.restore(l, { actions }).states;
        const after = states[actions.indexOf('x' + k) + 1];
        assert.equal(e.play(l, after, 'x' + k).deal, null);
        const locked = states[actions.indexOf('x' + k) + 3];
        for (let c = 0; c < 4; c++) assert.equal(e.play(l, locked, 'x' + c), undefined);
      }
      assert.equal(late, 18);
    });
  }
}

{
  {
    const fs = require('node:fs'),
      path = require('node:path'),
      test = require('node:test'),
      assert = require('node:assert/strict');
    const repo = path.resolve(__dirname, '..');
    function production(slug) {
      const source = fs.readFileSync(path.join(repo, 'games', slug, 'game.js'), 'utf8');
      const prefix = source.slice(source.indexOf('const pi ='), source.indexOf('function at('));
      const body = source.slice(source.indexOf('const M = (() =>'), source.indexOf('const app = (() =>'));
      return Function(prefix + body + 'return M')();
    }
    test('472 · sliding the basket fixes off-center transfers without altering the borrowed curve', () => {
      const m = production('borrow-a-hop');
      let reached = 0;
      for (let i = 16; i < 36; i++)
        for (const variant of [0, 1]) {
          const s = m.initial(i, variant),
            b = m.setup(s);
          if (!b.relay) continue;
          for (let k = 0; k < 3; k++)
            for (let x = 67; x <= 237; x += 4)
              for (let wait = 0; wait < (b.gate ? 6 : 1); wait++) {
                const first = { ...s, k, x, wait },
                  arc = m.segment(first);
                if (!arc.ok) continue;
                reached++;
                const next = m.assist(m.advance(first, arc));
                assert.ok(next);
                assert.equal(m.segment(next).ok, true);
                assert.ok(Math.abs(m.launchX(next) - next.catchX) <= 36);
              }
        }
      assert.equal(reached, 4104);
      const old = m.film(0, 0, [[0, 121, 0]]);
      assert.equal(old.s.end, true);
      assert.equal(m.film(0, 0, [[0, 121, 0, 16]]), null);
      assert.equal(m.film(0, 0, [[0, 121, 6]]), null);
    });
    test('472 · an airborne catch samples the selected instant and all twelve titles replay successfully', () => {
      const m = production('borrow-a-hop');
      const seen = new Set();
      for (let i = 0; i < 12; i++) {
        const first = m.assist(m.initial(i, 3)),
          a = m.segment(first);
        assert.equal(a.ok, true);
        assert.equal(a.points.length, first.toss + 1);
        assert.deepEqual(a.land, a.points.at(-1));
        const second = m.assist(m.advance(first, a));
        const b = m.segment(second);
        assert.equal(b.ok, true);
        assert.equal(b.start[1], a.land[1]);
        const done = m.advance(second, b),
          movie = m.film(i, 3, done.steps);
        assert.equal(done.end, true);
        assert.deepEqual(movie.s, done);
        seen.add(first.toss);
        const tampered = structuredClone(done.steps);
        tampered[0][4] = 90;
        assert.equal(m.film(i, 3, tampered), null);
      }
      assert.equal(seen.size, 12);
    });
    test('472 · old voyage logs and new fractional phases survive a mid-route reload', () => {
      const m = production('borrow-a-hop');
      let s = m.voyage(481);
      for (let j = 0; j < 9; j++) {
        let draft = m.assist(s);
        if (draft.p) {
          draft.shift = (draft.shift || 0) + 2;
          if (!draft.shift) delete draft.shift;
          draft.wait = draft.wait + 0.1;
          assert.ok(m.segment(draft).ok);
        }
        assert.ok(m.verifyTrip(draft));
        s = m.sail(draft);
        assert.ok(m.verifyTrip(s));
      }
      assert.ok(s.end);
      assert.ok(s.trip.log.some((v) => v.length === 5));
      s.trip.log[5][4] = 99;
      assert.ok(!m.verifyTrip(s));
    });
    test('475 · recovered ammunition restores exactly one legal slot and cannot also be fired', () => {
      const m = production('castle-sling');
      const s = m.initial(0, 4),
        hit = m.attempt(s, 41, [450, 355]);
      assert.equal(hit.intact, true);
      const reply = hit.next;
      const sites = m.repairSites(reply, -1);
      assert.equal(sites.length, 1);
      assert.equal(sites[0].piece.id, 5);
      assert.equal(m.attempt(reply, -1, [415, 199]), null);
      const action = m.attempt(reply, -1, [450, 355]);
      assert.ok(action.repair);
      assert.equal(action.arc, undefined);
      assert.equal(action.next.bins[1].length, 0);
      assert.equal(action.next.turn, 0);
      assert.deepEqual(action.next.castles[0], reply.castles[0]);
      assert.equal(action.next.castles[1].find((b) => b.id === 5).hp, 1);
      assert.deepEqual(m.replay(0, 4, action.next.shots), action.next);
      assert.deepEqual(m.repairSites(m.initial(0, 2), -1), []);
    });
    test('475 · twelve distinct balanced keeps, no instant wins, AI considers rebuilding and games replay', () => {
      const m = production('castle-sling'),
        shapes = new Set();
      let repairs = 0;
      for (let i = 0; i < 12; i++) {
        let s = m.initial(i, 3);
        shapes.add(JSON.stringify(s.castles[0]));
        for (let pile of s.castles) assert.equal(m.balance(pile).fallen.length, 0);
        assert.ok(m.enumerate(s).every((v) => v.v.next.winner < 0));
        while (s.winner < 0) {
          const move = m.ai(s);
          if (move.repair) repairs++;
          s = move.next;
          assert.ok(s.shots.length <= 24);
        }
        assert.deepEqual(m.replay(i, 3, s.shots), s);
      }
      assert.equal(shapes.size, 12);
      assert.ok(repairs > 0);
    });
    test('476 · day and night share one droplet, reverse a single gate, visit distinct ponds and survive the code round-trip', () => {
      const m = production('sunshower-loop');
      const cases = new Set();
      for (let i = 0; i < 12; i++) {
        const s = m.initial(i, 3);
        assert.ok(!m.trace(s.cells, 4).ok);
        while (s.moves < 80 && m.hint(s).length) assert.ok(m.run(s, ...m.hint(s)));
        const result = m.trace(s.cells, 4);
        assert.ok(result.ok && result.full && result.rainbow && result.night && result.dual);
        const cells = (k) => result.steps.filter((v) => s.cells[v.p].k === k);
        assert.equal(cells('C').length, 3);
        const [day, night] = cells('T');
        assert.equal(day.night, false);
        assert.equal(night.night, true);
        assert.equal(day.x + night.x, 2 * (day.p % 4));
        assert.equal(day.y + night.y, 2 * Math.floor(day.p / 4));
        assert.equal(new Set(cells('P').map((t) => t.p)).size, 2);
        const code = m.encode(s.cells);
        cases.add(code);
        assert.ok(m.trace(m.decode(code), 4).ok);
        const copy = m.initial(0, 2, code);
        while (copy.moves < 80 && m.hint(copy).length) m.run(copy, ...m.hint(copy));
        assert.equal(m.encode(copy.cells), code);
      }
      assert.equal(cases.size, 12);
    });
    test('476 · an invalid night branch or missing pond is rejected, classic 16-letter codes still work', () => {
      const m = production('sunshower-loop'),
        s = m.initial(0, 4);
      const code = m.encode(s.cells);
      assert.ok(m.decode(code));
      const n = s.cells.find((t) => t.k === 'N');
      n.d = (n.d + 1) % 4;
      assert.ok(!m.trace(s.cells, 4).ok);
      s.cells.find((t) => t.k === 'P').k = 'W';
      assert.equal(m.decode(m.encode(s.cells)), null);
      const original = m.initial(0, 1),
        base = m.encode(original.cells);
      assert.equal(m.trace(m.decode(base), 4).ok, true);
      assert.equal(m.trace(original.cells, 4).dual, false);
    });
  }
}
