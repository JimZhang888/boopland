'use strict';
// Run with node --test tests/collection-507.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm'),
  path = require('node:path'),
  fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.resolve(root, f), 'utf8');
const window = {};
vm.runInNewContext(read('gamelist.js'), { window });
const catalogue = window.GAME_LIST;
const group = catalogue.filter((g) => g.searchAliases?.includes('噗通507'));
const dir = (n) => path.resolve(root, path.dirname(catalogue[n - 1].path));
const lang = ['en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];

test('噗通507 能检索全部 30 款，入口、14 语、脚本、封面和评分与清单一致', () => {
  assert.equal(group.length, 30);
  const report = read('docs/game-rating-reports/collection-507.md');
  const titles = new Set();
  for (const [i, game] of group.entries()) {
    const { title, description, locales, cover, searchAliases, compositeScore } = game;
    const n = i + 478,
      base = dir(n);
    assert.equal(catalogue[n - 1], game);
    assert.equal(catalogue.filter((g) => g.path === game.path).length, 1);
    assert(title && description && !titles.has(title));
    titles.add(title);
    assert(searchAliases.includes(String(n)));
    for (const l of lang) assert(locales[l].title && locales[l].description, title + ' ' + l);
    assert.equal(path.dirname(cover), path.dirname(game.path));
    assert.equal(fs.readFileSync(path.join(root, cover)).toString('ascii', 8, 12), 'WEBP');
    const page = read(game.path);
    assert(page.includes('../../games.html') && page.includes('../../i18n.js'), title);
    const loader = page.match(/<script[^>]+game-loader\.js[^>]*data-scripts="(\d+)"[^>]*>/);
    assert(loader && loader.index < page.indexOf('<body'), title);
    const sources = [...page.slice(page.indexOf('<body')).matchAll(/<script[^>]*src="([^"]+)"/g)];
    assert.equal(sources.length, Number(loader[1]), title);
    for (const [, file] of sources) {
      const filename = path.resolve(base, file.split('?')[0]);
      new vm.Script(read(filename), { filename });
    }
    const row = report.split(/\r?\n/).find((line) => line.split(' | ')[2] === String(n));
    assert(row?.includes(title));
    const dims = row.split(' | ').slice(4, 8).map(Number);
    assert(dims.every((v) => v > 0 && v <= 10 && Number.isInteger(v * 2)));
    assert.equal(
      Math.round(dims.reduce((sum, v, i) => sum + v * [35, 25, 25, 15][i], 0)) / 10,
      compositeScore,
      title,
    );
  }
});

const get = (n, f = 'game.js') => read(path.resolve(dir(n), f));
test('本辑六款回合游戏的内置关卡均可达满星并正确停止', () => {
  let total = 0;
  for (let n of [478, 483, 485, 488, 498, 504]) {
    const { r, b } = new Function(
      get(n, 'rules.js') + '\n' + get(n, 'levels.js') + '\nreturn {r:rules,b:book}',
    )();
    const extra = n === 478 ? 18 : 0;
    assert.equal(b.trials.length, 24 + extra);
    assert.equal(new Set(b.trials.map((row) => JSON.stringify(row))).size, 24 + extra);
    if (n === 478) assert.equal(b.trials.filter(row => row[4] === 3).length, extra);
    for (const level of [...b, ...b.special, ...b.trials]) {
      let s = r.start(level),
        steps = 0;
      const challenge = b.trials.includes(level),
        value = challenge ? r.quality(s) : 0;
      let awards = 0;
      while (!s.end) {
        const snap = JSON.stringify(s),
          m = r.hint(s);
        assert(r.moves(s).includes(m), n + ' move ' + m);
        const next = r.apply(s, m);
        assert.equal(JSON.stringify(s), snap);
        assert(++steps < 50);
        if (challenge) {
          assert.equal(r.quality(next), value);
          if (next.bonus) awards++;
        }
        s = next;
      }
      if (challenge) {
        if (n === 485 || n === 504) assert(awards > 0);
        if (n === 483) assert(r.fruit(s, s.track) >= s.goal && s.goal >= 2);
        if (n === 498) assert(r.stats(s).actual.some((a, i) => s.k[i] !== a));
      }
      assert.equal(s.end, 1);
      assert.equal(r.stars(s), 3);
      assert.equal(r.moves(s).length, 0);
      total++;
    }
    if (n === 485) for (let row of b.friendly) assert.equal(r.best(r.start(row)), 0);
    if (n === 498)
      for (let row of b.friendly)
        for (let side of [0, 1]) {
          let s = r.start(row);
          for (let i = 0; i < 10; i++) {
            let m = r.moves(s);
            assert(m.length);
            s = r.apply(s, side ? m.at(-1) : m[0]);
          }
          assert(s.end && r.stats(s).win);
        }
  }
  assert.equal(total, 628 + 18);
});

const repo = root;
function compile({ slug }) {
  const src = fs
    .readFileSync(path.join(repo, 'games', slug, 'game.js'), 'utf8')
    .split('const el = id => document')[0];
  return Function(
    src +
      `;return {levels,reserve,seq,solve,play,boot,done,isWrong,restore,series,same,expert,alignments:typeof matches==='function'?matches:null,choice:typeof bestQuestion==='function'?bestQuestion:null,pool:typeof pairPool==='function'?pairPool:null}`,
  )();
}
test('八款谜题验证主线、进阶、备用题与五连组的确定性', () => {
  for (const e of [480, 481, 486, 489, 490, 494, 499, 500].map((n) => ({ n, slug: path.basename(dir(n)) }))) {
    const {
      levels,
      reserve,
      seq,
      solve,
      play,
      boot,
      done,
      isWrong,
      restore,
      series,
      same,
      expert,
      alignments,
      choice,
      pool,
    } = compile(e);
    const all = levels.concat(reserve);
    assert.equal(new Set(all.map((x) => JSON.stringify(x))).size, 180);
    const counts = [];
    assert.equal(expert.length, 180);
    assert.equal(new Set(expert.map((x) => JSON.stringify(x))).size, 180);
    for (const l of expert) {
      const s = boot(l);
      const path = solve(l, s);
      assert(path?.length && path.length < 256, 'expert ' + e.n);
      const end = path.reduce((v, a) => {
        const step = play(l, v, a);
        assert(step && !isWrong(l, step));
        return step;
      }, s);
      assert(done(l, end), 'expert finish ' + e.n);
      const back = restore(l, { actions: path, cursor: Math.floor(path.length / 2) });
      assert(same(back.states.at(-1), end));
      assert.equal(back.cursor, Math.floor(path.length / 2));
      if (e.n === 480) {
        assert.equal(alignments(l).length, 1);
        assert(path.some((a) => a[0] === 'f'));
      }
      if (e.n === 481) {
        assert(l.exact.length > 0);
        assert(path.some((a) => a[0] === 'a'));
        assert(back.states.some((v) => v.spent >= 0));
      }
      if (e.n === 486) {
        assert.equal(end.tokens, (1 << l.keys.length) - 1);
        assert(end.at === l.home && end.loot);
      }
      if (e.n === 489) {
        assert.equal(choice(l, pool(l, s)).cost, l.limit);
        assert.equal(end.votes.length, 2);
      }
      if (e.n === 490) {
        assert(l.volley && l.volley[1] >= 6);
        assert(end.hp > 0 && end.hits >= l.goal);
      }
      if (e.n === 494) {
        assert.equal(solve({ ...l, flip: [] }, s), null);
      }
      if (e.n === 499) {
        assert(same(end.picked, l.duo));
        assert.equal(end.uses.length, 3);
      }
      if (e.n === 500) {
        assert(l.ban.includes(l.map[l.goal]));
        assert(end.sealed);
        assert(done(l, play(l, play(l, s, 's0'), 'm' + l.goal)));
      }
    }
    for (let l of all) {
      let s = boot(l);
      if ([480, 489, 499, 500].includes(e.n)) {
        const mode = e.n === 500 ? 'r0' : 'k0';
        const alt = play(l, s, mode);
        assert(alt);
        const moves = solve(l, alt);
        assert(moves?.length, 'missing alt ' + e.n);
        const finish = moves.reduce((v, a) => play(l, v, a), alt);
        assert(done(l, finish) && !isWrong(l, finish));
        assert(same(restore(l, { actions: [mode, ...moves] }).states.at(-1), finish));
      }
      let path = solve(l, s);
      assert(path?.length && path.length < 256);
      counts.push(path.length);
      for (const a of path) {
        s = play(l, s, a);
        assert(s && !isWrong(l, s));
      }
      assert(done(l, s));
      const restored = restore(l, { actions: path.concat('zz9'), cursor: 10000 });
      assert.equal(restored.cursor, path.length);
      assert(same(s, restored.states.at(-1)));
    }
    for (let n = 0; n < 1000; n++) {
      const a = series(n);
      assert.equal(new Set(a).size, 5);
      assert(a.every((x) => reserve.includes(x)));
      assert(same(a, series(n)));
      const b = series(n, expert.slice(60));
      assert.equal(new Set(b).size, 5);
      assert(b.every((x) => expert.includes(x) && !levels.includes(x)));
    }
    assert.equal(counts.length, 180);
  }
});
const counts = { 484: 24, 493: 30, 495: 24, 496: 24, 502: 30, 505: 20, 506: 24, 507: 30 };
for (let { slug, n } of [484, 493, 495, 496, 502, 505, 506, 507].map((n) => ({
  n,
  slug: path.basename(dir(n)),
})))
  test(n + ' ' + slug, () => {
    let src = get(n);
    let start = src.indexOf('const pi ='),
      end = src.indexOf('function at('),
      k = src.indexOf('const M = (() =>'),
      j = src.indexOf('const app = (() =>');
    assert.ok(start > 0 && end > start && k > 0 && j > k, slug);
    const m = Function(
      src.slice(start, end) +
        ' const index=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;' +
        src.slice(k, j) +
        ';return M',
    )();
    let summary = [];
    for (let extra of [0, 1])
      for (let i = 0; i < counts[n]; i++) {
        const d = m.plan(i, extra);
        const s = { i, m: extra };
        const item = { n, i, extra };
        if (n === 484) {
          assert.ok(d.every(([f]) => f < 14 && f >= 0));
          s.lanes = [Array(14).fill(-1), Array(14).fill(-1)];
          assert.equal(m.judge(s).stars, 0);
          for (let [f, k] of d) s.lanes[0][f] = [extra ? 2 : 0, 1, 5, 3, 4][k];
          assert.equal(m.judge(s).stars, 3);
          item.signature = d;
        } else if (n === 493) {
          for (let w = 0; w < d.paths.length; w++) {
            const points = m.seek(d, w);
            assert.ok(points);
            assert.ok(m.read(d, points, w).every((q) => q.ok));
            const [a, b, c] = d.paths[w];
            assert.deepEqual(
              c,
              b.map((x, j) => 2 * x - a[j] + d.cur[j]),
            );
            assert.ok(d.paths[w].every(m.inside));
          }
          item.signature = d.paths;
        } else if (n === 495) {
          Object.assign(s, d.witness);
          assert.equal(m.rate(s).score, 3);
          if (d.second) {
            assert.notEqual(s.power, s.reserve);
            assert.equal(m.rate(s, 1).score, 3);
          }
          const a = m.motion(s);
          assert.equal(a.h, d.h);
          assert.equal(m.shape(a, 1).x, 96 + d.dx);
          item.signature = [d.dx, d.h, d.kind, d.width];
        } else if (n === 496) {
          s.rows = d.rows;
          s.coupling = d.coupling;
          assert.equal(m.grade(s).score, 3);
          assert.equal(d.cost, s.rows.flat().filter(Boolean).length);
          if (i >= 12) assert.ok(d.cost < d.goals.length);
          for (let [f, j, v] of d.goals) assert.equal(m.drive(s, d, j, f), v);
          item.signature = d.goals;
        } else if (n === 502) {
          Object.assign(s, { at: 0, inherit: -1, mask: 0 });
          let r = m.route(d, s);
          assert.ok(r);
          assert.equal(r.length, d.par);
          for (let { to, pair, inherit } of r) {
            assert.ok(m.allowed(d, s, to, pair));
            assert.ok(pair.includes(inherit));
            s.at = to;
            s.inherit = inherit;
            s.mask |= (1 << to) & d.mask;
          }
          assert.equal(s.mask, d.mask);
          assert.equal(s.at, 8);
          item.signature = d.links;
        } else if (n === 505) {
          const a = m.paper(),
            b = m.paper();
          let ops = [];
          for (let v of d.lines) ops.push([0, 3, v]);
          let locations = [];
          for (let point of d.points) {
            const sheet = m.paper();
            for (let row of ops) m.apply(sheet, row);
            m.stroke(sheet, [2, 3, [point]]);
            m.advance(sheet, 230);
            if (m.grade(sheet, d, 1).score === 3) {
              locations = [point];
              break;
            }
          }
          if (!locations.length) locations = [d.points[2], d.points[3]];
          for (let point of locations) ops.push([2, 3, [point]]);
          for (let op of ops) {
            m.apply(a, op);
            m.apply(b, op);
          }
          m.advance(a, 230);
          for (let x = 0; x < 115; x++) m.advance(b, 2);
          assert.deepEqual(a.paint, b.paint);
          const grade = m.grade(a, d, locations.length);
          assert.equal(grade.score, 3);
          item.signature = d.lines;
        } else if (n === 506) {
          for (let board of d.boards) {
            let r = m.run(board, d.rules, true);
            assert.equal(r.at(-1).ok, true);
            assert.equal(r.length, board.par);
            if (extra) assert.ok(board.lamps.length > 0);
          }
          item.signature = d.boards.map((v) => v.route);
        } else if (n === 507) {
          let r = m.solve(d),
            a = d.start,
            count = 0;
          assert.equal(r.passengers, d.par);
          r.path.forEach((t, j) => {
            const u = m.dispatch(a, t, ...d.rounds[j]);
            assert.ok(u.spare >= 0);
            count += u.spare;
            a = u.cars;
          });
          assert.equal(count, d.spare);
          item.signature = d.rounds;
        }
        summary.push(item);
      }
    const variantCount = (extra) =>
      new Set(summary.filter((q) => q.extra === extra).map((q) => JSON.stringify(q.signature))).size;
    assert(variantCount(0) > 1 && variantCount(1) > 1);

    const extraMode = [502, 505].includes(n) ? 3 : 2;
    const detail = [];
    for (let i = 0; i < counts[n]; i++) {
      const d = n === 505 ? m.fold(i) : m.plan(i, extraMode);
      const s = { i, m: extraMode };
      if (n === 484) {
        s.lanes = [Array(14).fill(-1), Array(14).fill(-1)];
        for (const [f, k, l] of d) s.lanes[l][f] = [l ? 2 : 0, 1, 5, 3, 4][k];
        assert.equal(m.judge(s).stars, 3);
        for (let f = 0; f < 14; f++) {
          const head = m.windowStart(f);
          assert.equal(m.frameAt(58 + 84 * (f - head), head, true), f);
        }
        assert.ok(m.timbre(1)[0] < m.timbre(2)[0]);
        s.lanes[1].fill(-1);
        assert.equal(m.judge(s).stars, 0);
        assert.ok(d.some(([f, , l]) => d.some(([x, , j]) => x === f && j !== l)));
      } else if (n === 493) {
        const [a, b, c, v] = d.paths[0];
        assert.ok(m.read(d, m.seek(d, 0), 0).every((f) => f.ok));
        assert.deepEqual(
          c,
          b.map((n, j) => 2 * n - a[j] + d.cur[j]),
        );
        assert.deepEqual(
          v,
          c.map((n, j) => n + b[j] - a[j] + d.turn[j]),
        );
        assert.notDeepEqual(d.cur, d.turn);
        assert.ok(!d.reefs.some((r) => d.paths[0].some((v) => m.equal(r, v))));
      } else if (n === 495) {
        const rig = { ...s, ...d.witness };
        assert.equal(m.rate(rig).score, 3);
        const v = m.motion(rig);
        assert.ok(m.clearance(v, d).closest < 2);
        assert.ok(Math.abs(m.shape(v, 1).x - 96 - d.dx) < 1);
        const earlier = m.motion({ ...rig, valve: 0 }),
          later = m.motion({ ...rig, valve: 3 });
        assert.ok(earlier.dx > later.dx);
        assert.ok(earlier.roll < later.roll);
      } else if (n === 496) {
        const rig = { ...s, rows: d.rows, coupling: d.coupling };
        assert.equal(m.grade(rig).score, 3);
        assert.ok(d.goals.every(([f, j, y]) => f % 1 === 0.5 && m.drive(rig, d, j, f) === y));
        assert.equal(rig.rows.flat().filter(Boolean).length, d.cost);
      } else if (n === 502) {
        Object.assign(s, { at: 0, mask: 0, inherit: -1, pollen: -1 });
        assert.ok(d.links.length < 12);
        let visits = m.route(d, s);
        assert.equal(visits.length, d.par);
        assert.equal(m.visitLand(d, s, d.beds[0]).mask, 0);
        for (let a of visits) {
          assert.ok(m.allowed(d, s, a.to, a.pair));
          const next = m.visitLand(d, s, a.to);
          assert.equal(next.pollen, a.pollen);
          if (next.mask !== s.mask) assert.equal(d.beds[s.pollen], a.to);
          Object.assign(s, { ...next, at: a.to, inherit: a.inherit });
        }
        assert.equal(s.at, 8);
        assert.equal(s.mask, d.mask);
      } else if (n === 505) {
        const a = m.paper(),
          b = m.paper(),
          ops = [];
        if (i >= 7 && i < 19) assert.ok(d.tilts.some(Boolean));
        for (let j = 0; j < 2; j++)
          for (let point of d.lines[j]) {
            const flip = m.reflection(...point, d.axes[j], d.tilts[j]);
            const back = m.reflection(...flip, d.axes[j], d.tilts[j]);
            assert.ok(Math.hypot(point[0] - back[0], point[1] - back[1]) <= 1.5);
          }
        for (let j = 0; j < 2; j++) {
          ops.push([0, 5, d.lines[j]], [d.colors[j] + 2, 3, [d.lines[j][0]]]);
          if (j || d.prints === 2) ops.push([-2, d.axes[j], d.tilts[j]]);
        }
        for (let op of ops) {
          m.apply(a, op);
          if (op[0] === -2) m.advance(b, 230);
          m.apply(b, op);
        }
        assert.equal(m.printGrade(a, d, ops).score, 3);
        assert.ok(m.printGrade(b, d, ops).score < 3);
        // A narrow brush along the indicated route must reach both tips.
        // Wet paper printed around the wrong fold must still miss the targets.
        const render = (path) => {
          const paper = m.paper();
          for (const op of path) m.apply(paper, op);
          return m.printGrade(paper, d, path);
        };
        assert.equal(render(ops.map(([tool, size, points]) => [tool, tool === 0 ? 3 : size, points])).score, 3);
        const tilted = ops.map(([tool, size, p]) => [tool, size, tool === -2 ? (p === 1 ? -1 : 1) : p]);
        assert.ok(render(tilted).score < 3);
        if (i === 12) {
          // Coordinates recorded in a 568 × 320 browser. Rounding between
          // vertices should not turn an accurate two-print solution into one star.
          const trace = ops.slice();
          trace[3] = [0, 5, [[52,65],[48,71],[43,76],[39,82],[32,83],[25,83],[19,84],
            [19,78],[21,72],[22,66],[28,64],[34,63],[40,62]]];
          assert.equal(render(trace).score, 3);
        }
      } else if (n === 506) {
        assert.equal(m.noSwitchRoute(d), false);
        for (const b of d.boards) {
          const f = m.run(b, d.rules, true, d.switches);
          assert.ok(f.at(-1).ok);
          assert.equal(f.length, b.par);
          assert.ok(
            f.filter((q) => q.id !== -1).every((q) => q.l === Number(Boolean(q.before) !== d.switches[q.id])),
          );
        }
      } else if (n === 507) {
        const r = m.solve(d);
        let c = d.start,
          total = 0,
          loss = 0;
        r.path.forEach((moves, j) => {
          const p = m.dispatch(c, moves, ...d.rounds[j]);
          assert.ok(p.spare >= 0 && p.served);
          p.trips.forEach((a, k) => {
            if (a.boarded) assert.equal(k, d.rounds[j][2]);
          });
          total += p.passengers;
          loss += p.spare;
          c = p.cars;
        });
        assert.equal(total, d.par);
        assert.equal(loss, d.spare);
        assert.ok(d.rounds.filter((v) => v[3] !== -1).length >= 2);
      }
      detail.push(d);
    }
    assert.equal(new Set(detail.map((v) => JSON.stringify(v))).size, counts[n]);

    if (n === 502) {
      for (let i = 0; i < 30; i++) {
        const d = m.plan(i, 2),
          s = { at: 0, mask: 0, season: 0, inherit: -1 };
        const answer = m.route(d, s);
        assert.equal(answer.length, d.par);
        const seasons = new Set();
        for (let a of answer) {
          const { to, pair, inherit, season } = a;
          assert.ok(m.allowed(d, s, to, pair));
          assert.ok(pair.includes(inherit));
          assert.ok(pair.includes(m.carrier(d, s.at, to, s.season)));
          assert.equal((s.season + (d.need[to] === inherit ? 1 : 2)) % 3, season);
          assert.notEqual(m.season(d, s, to, pair[0]), m.season(d, s, to, pair[1]));
          Object.assign(s, { at: to, mask: s.mask | ((1 << to) & d.mask), inherit, season });
          seasons.add(season);
        }
        assert.equal(s.at, 8);
        assert.equal(s.mask, d.mask);
        assert.ok(seasons.size >= 2);
      }
    }
    if (n === 505) {
      for (let i = 0; i < 20; i++) {
        const d = m.tides(i);
        function solve(blot) {
          const a = m.paper();
          if (d.bridge) m.stroke(a, d.bridge);
          for (let j = 0; j < 2; j++) {
            m.stroke(a, [0, 5, d.lines[j]]);
            if (j && d.bridge && blot)
              m.stroke(a, [
                1,
                5,
                [
                  [59, 31],
                  [59, 72],
                  [86, 72],
                  [86, 31],
                ],
              ]);
            m.stroke(a, [2 + d.colors[j], 3, [d.sources[j]]]);
            m.advance(a, j ? 230 : 8);
          }
          return m.dualGrade(a, d);
        }
        const wet = solve(false),
          dry = solve(true);
        assert.equal(dry.score, 3);
        if (d.bridge) assert.ok(wet.score < 3);
      }
    }
  });

// Reproduce touch and action traces at the fixed simulation clock, without starting a renderer.
// prettier-ignore
const traces=[[479,0,3,[[0,"down",102,365,1],[0,"up",102,365,1],[30,"down",166,365,1],[30,"up",166,365,1],[60,"down",166,296,1],[60,"up",166,296,1],[90,"down",166,227,1],[90,"up",166,227,1],[120,"down",230,227,1],[120,"up",230,227,1],[150,"down",294,227,1],[150,"up",294,227,1],[180,"down",294,158,1],[180,"up",294,158,1],[210,"down",358,158,1],[210,"up",358,158,1],[240,"down",345,462,1],[240,"up",345,462,1],[240,"down",38,296,1],[240,"up",38,296,1],[270,"down",166,296,1],[270,"up",166,296,1],[300,"down",294,296,1],[300,"up",294,296,1],[330,"down",294,227,1],[330,"up",294,227,1],[360,"down",294,158,1],[360,"up",294,158,1],[390,"down",422,158,1],[390,"up",422,158,1],[420,"down",345,462,1],[420,"up",345,462,1],[420,"down",102,365,1],[420,"up",102,365,1],[450,"down",166,365,1],[450,"up",166,365,1],[480,"down",166,296,1],[480,"up",166,296,1],[510,"down",230,296,1],[510,"up",230,296,1],[540,"down",294,296,1],[540,"up",294,296,1],[570,"down",358,296,1],[570,"up",358,296,1],[600,"down",358,227,1],[600,"up",358,227,1],[630,"down",358,158,1],[630,"up",358,158,1],[660,"down",422,158,1],[660,"up",422,158,1]]],[479,11,3,[[0,"down",102,365,1],[0,"up",102,365,1],[30,"down",166,365,1],[30,"up",166,365,1],[60,"down",166,296,1],[60,"up",166,296,1],[90,"down",166,227,1],[90,"up",166,227,1],[120,"down",166,158,1],[120,"up",166,158,1],[150,"down",230,158,1],[150,"up",230,158,1],[180,"down",230,89,1],[180,"up",230,89,1],[210,"down",294,89,1],[210,"up",294,89,1],[240,"down",345,462,1],[240,"up",345,462,1],[240,"down",166,365,1],[240,"up",166,365,1],[270,"down",294,365,1],[270,"up",294,365,1],[300,"down",294,296,1],[300,"up",294,296,1],[330,"down",422,296,1],[330,"up",422,296,1],[360,"down",422,227,1],[360,"up",422,227,1],[390,"down",422,158,1],[390,"up",422,158,1],[420,"down",422,89,1],[420,"up",422,89,1],[450,"down",115,462,1],[450,"up",115,462,1],[450,"down",166,365,1],[450,"up",166,365,1],[480,"down",102,365,1],[480,"up",102,365,1],[510,"down",230,296,1],[510,"up",230,296,1],[540,"down",358,227,1],[540,"up",358,227,1],[570,"down",422,158,1],[570,"up",422,158,1],[600,"down",358,89,1],[600,"up",358,89,1],[630,"down",422,89,1],[630,"up",422,89,1]]],[479,17,3,[[0,"down",102,365,1],[0,"up",102,365,1],[30,"down",166,365,1],[30,"up",166,365,1],[60,"down",166,296,1],[60,"up",166,296,1],[90,"down",230,296,1],[90,"up",230,296,1],[120,"down",294,296,1],[120,"up",294,296,1],[150,"down",358,296,1],[150,"up",358,296,1],[180,"down",358,227,1],[180,"up",358,227,1],[210,"down",358,158,1],[210,"up",358,158,1],[240,"down",358,89,1],[240,"up",358,89,1],[270,"down",422,89,1],[270,"up",422,89,1],[300,"down",115,462,1],[300,"up",115,462,1],[300,"down",102,296,1],[300,"up",102,296,1],[330,"down",166,227,1],[330,"up",166,227,1],[360,"down",102,158,1],[360,"up",102,158,1],[390,"down",166,89,1],[390,"up",166,89,1],[420,"down",115,462,1],[420,"up",115,462,1],[420,"down",102,365,1],[420,"up",102,365,1],[450,"down",166,365,1],[450,"up",166,365,1],[480,"down",230,365,1],[480,"up",230,365,1],[510,"down",230,296,1],[510,"up",230,296,1],[540,"down",294,296,1],[540,"up",294,296,1],[570,"down",358,296,1],[570,"up",358,296,1],[600,"down",294,296,1],[600,"up",294,296,1],[630,"down",230,296,1],[630,"up",230,296,1],[660,"down",230,227,1],[660,"up",230,227,1],[690,"down",230,158,1],[690,"up",230,158,1],[720,"down",230,89,1],[720,"up",230,89,1]]],[479,19,3,[[0,"down",38,296,1],[0,"up",38,296,1],[30,"down",102,296,1],[30,"up",102,296,1],[60,"down",102,227,1],[60,"up",102,227,1],[90,"down",166,227,1],[90,"up",166,227,1],[120,"down",230,227,1],[120,"up",230,227,1],[150,"down",230,158,1],[150,"up",230,158,1],[180,"down",230,89,1],[180,"up",230,89,1],[210,"down",294,89,1],[210,"up",294,89,1],[240,"down",377,462,1],[240,"up",377,462,1],[240,"down",102,365,1],[240,"up",102,365,1],[270,"down",166,365,1],[270,"up",166,365,1],[300,"down",166,296,1],[300,"up",166,296,1],[330,"down",166,227,1],[330,"up",166,227,1],[360,"down",230,227,1],[360,"up",230,227,1],[390,"down",294,227,1],[390,"up",294,227,1],[420,"down",358,227,1],[420,"up",358,227,1],[450,"down",358,158,1],[450,"up",358,158,1],[480,"down",358,89,1],[480,"up",358,89,1],[510,"down",422,89,1],[510,"up",422,89,1],[540,"down",75,462,1],[540,"up",75,462,1],[540,"down",102,296,1],[540,"up",102,296,1],[570,"down",38,296,1],[570,"up",38,296,1],[600,"down",102,227,1],[600,"up",102,227,1],[630,"down",166,158,1],[630,"up",166,158,1],[660,"down",230,89,1],[660,"up",230,89,1],[690,"down",75,462,1],[690,"up",75,462,1],[690,"down",38,296,1],[690,"up",38,296,1],[720,"down",102,296,1],[720,"up",102,296,1],[750,"down",166,296,1],[750,"up",166,296,1],[780,"down",166,227,1],[780,"up",166,227,1],[810,"down",166,158,1],[810,"up",166,158,1],[840,"down",230,158,1],[840,"up",230,158,1],[870,"down",294,158,1],[870,"up",294,158,1],[900,"down",294,89,1],[900,"up",294,89,1],[930,"down",358,89,1],[930,"up",358,89,1],[960,"down",75,462,1],[960,"up",75,462,1],[960,"down",102,296,1],[960,"up",102,296,1],[990,"down",38,227,1],[990,"up",38,227,1],[1020,"down",102,158,1],[1020,"up",102,158,1],[1050,"down",166,89,1],[1050,"up",166,89,1],[1080,"down",230,365,1],[1080,"up",230,365,1],[1110,"down",294,296,1],[1110,"up",294,296,1],[1140,"down",358,365,1],[1140,"up",358,365,1],[1170,"down",230,296,1],[1170,"up",230,296,1],[1200,"down",294,227,1],[1200,"up",294,227,1],[1230,"down",358,158,1],[1230,"up",358,158,1],[1260,"down",422,89,1],[1260,"up",422,89,1]]],[479,24,3,[[0,"down",38,296,1],[0,"up",38,296,1],[30,"down",38,227,1],[30,"up",38,227,1],[60,"down",102,227,1],[60,"up",102,227,1],[90,"down",166,227,1],[90,"up",166,227,1],[120,"down",230,227,1],[120,"up",230,227,1],[150,"down",230,158,1],[150,"up",230,158,1],[180,"down",294,158,1],[180,"up",294,158,1],[210,"down",294,89,1],[210,"up",294,89,1],[240,"down",358,89,1],[240,"up",358,89,1],[270,"down",422,89,1],[270,"up",422,89,1],[300,"down",377,462,1],[300,"up",377,462,1],[300,"down",38,296,1],[300,"up",38,296,1],[330,"down",38,227,1],[330,"up",38,227,1],[360,"down",102,227,1],[360,"up",102,227,1],[390,"down",166,227,1],[390,"up",166,227,1],[420,"down",166,158,1],[420,"up",166,158,1],[450,"down",230,158,1],[450,"up",230,158,1],[480,"down",230,89,1],[480,"up",230,89,1],[510,"down",294,89,1],[510,"up",294,89,1],[540,"down",358,89,1],[540,"up",358,89,1],[570,"down",75,462,1],[570,"up",75,462,1],[570,"down",102,296,1],[570,"up",102,296,1],[600,"down",166,227,1],[600,"up",166,227,1],[630,"down",230,158,1],[630,"up",230,158,1],[660,"down",294,227,1],[660,"up",294,227,1],[690,"down",166,158,1],[690,"up",166,158,1],[720,"down",230,89,1],[720,"up",230,89,1],[750,"down",75,462,1],[750,"up",75,462,1],[750,"down",38,296,1],[750,"up",38,296,1],[780,"down",38,227,1],[780,"up",38,227,1],[810,"down",38,158,1],[810,"up",38,158,1],[840,"down",102,158,1],[840,"up",102,158,1],[870,"down",166,158,1],[870,"up",166,158,1],[900,"down",166,89,1],[900,"up",166,89,1],[930,"down",226,462,1],[930,"up",226,462,1],[930,"down",166,365,1],[930,"up",166,365,1],[960,"down",166,296,1],[960,"up",166,296,1],[990,"down",166,227,1],[990,"up",166,227,1],[1020,"down",294,227,1],[1020,"up",294,227,1],[1050,"down",294,158,1],[1050,"up",294,158,1],[1080,"down",294,89,1],[1080,"up",294,89,1]]],[479,25,3,[[0,"down",294,193,1],[0,"up",294,193,1],[0,"down",38,296,1],[0,"up",38,296,1],[30,"down",102,296,1],[30,"up",102,296,1],[60,"down",166,296,1],[60,"up",166,296,1],[90,"down",166,227,1],[90,"up",166,227,1],[120,"down",166,158,1],[120,"up",166,158,1],[150,"down",230,158,1],[150,"up",230,158,1],[180,"down",294,158,1],[180,"up",294,158,1],[210,"down",294,89,1],[210,"up",294,89,1],[240,"down",358,89,1],[240,"up",358,89,1],[270,"down",422,89,1],[270,"up",422,89,1],[300,"down",377,462,1],[300,"up",377,462,1],[300,"down",294,193,1],[300,"up",294,193,1],[300,"down",38,296,1],[300,"up",38,296,1],[330,"down",102,296,1],[330,"up",102,296,1],[360,"down",166,296,1],[360,"up",166,296,1],[390,"down",230,296,1],[390,"up",230,296,1],[420,"down",230,227,1],[420,"up",230,227,1],[450,"down",230,158,1],[450,"up",230,158,1],[480,"down",294,158,1],[480,"up",294,158,1],[510,"down",294,89,1],[510,"up",294,89,1],[540,"down",358,89,1],[540,"up",358,89,1],[570,"down",422,89,1],[570,"up",422,89,1],[600,"down",75,462,1],[600,"up",75,462,1],[600,"down",102,296,1],[600,"up",102,296,1],[630,"down",166,227,1],[630,"up",166,227,1],[660,"down",38,158,1],[660,"up",38,158,1],[690,"down",102,365,1],[690,"up",102,365,1],[720,"down",38,365,1],[720,"up",38,365,1],[750,"down",102,296,1],[750,"up",102,296,1],[780,"down",166,227,1],[780,"up",166,227,1],[810,"down",230,158,1],[810,"up",230,158,1],[840,"down",294,89,1],[840,"up",294,89,1],[870,"down",75,462,1],[870,"up",75,462,1],[870,"down",294,262,1],[870,"up",294,262,1],[870,"down",102,365,1],[870,"up",102,365,1],[900,"down",102,296,1],[900,"up",102,296,1],[930,"down",166,296,1],[930,"up",166,296,1],[960,"down",166,227,1],[960,"up",166,227,1],[990,"down",230,227,1],[990,"up",230,227,1],[1020,"down",294,227,1],[1020,"up",294,227,1],[1050,"down",294,158,1],[1050,"up",294,158,1],[1080,"down",358,158,1],[1080,"up",358,158,1],[1110,"down",422,158,1],[1110,"up",422,158,1],[1140,"down",422,89,1],[1140,"up",422,89,1],[1170,"down",75,462,1],[1170,"up",75,462,1],[1170,"down",102,365,1],[1170,"up",102,365,1],[1200,"down",166,365,1],[1200,"up",166,365,1],[1230,"down",230,296,1],[1230,"up",230,296,1],[1260,"down",102,227,1],[1260,"up",102,227,1],[1290,"down",38,158,1],[1290,"up",38,158,1],[1320,"down",102,365,1],[1320,"up",102,365,1],[1350,"down",166,365,1],[1350,"up",166,365,1],[1380,"down",230,296,1],[1380,"up",230,296,1],[1410,"down",102,227,1],[1410,"up",102,227,1],[1440,"down",166,158,1],[1440,"up",166,158,1],[1470,"down",230,89,1],[1470,"up",230,89,1],[1500,"down",294,89,1],[1500,"up",294,89,1]]],[479,30,3,[[0,"down",102,365,1],[0,"up",102,365,1],[30,"down",166,365,1],[30,"up",166,365,1],[60,"down",230,365,1],[60,"up",230,365,1],[90,"down",230,296,1],[90,"up",230,296,1],[120,"down",230,227,1],[120,"up",230,227,1],[150,"down",294,227,1],[150,"up",294,227,1],[180,"down",294,158,1],[180,"up",294,158,1],[210,"down",230,227,1],[210,"up",230,227,1],[240,"down",166,227,1],[240,"up",166,227,1],[270,"down",166,158,1],[270,"up",166,158,1],[300,"down",166,89,1],[300,"up",166,89,1],[330,"down",230,89,1],[330,"up",230,89,1],[360,"down",377,462,1],[360,"up",377,462,1],[360,"down",102,365,1],[360,"up",102,365,1],[390,"down",102,296,1],[390,"up",102,296,1],[420,"down",102,227,1],[420,"up",102,227,1],[450,"down",166,227,1],[450,"up",166,227,1],[480,"down",230,227,1],[480,"up",230,227,1],[510,"down",294,227,1],[510,"up",294,227,1],[540,"down",166,158,1],[540,"up",166,158,1],[570,"down",230,158,1],[570,"up",230,158,1],[600,"down",230,89,1],[600,"up",230,89,1],[630,"down",294,89,1],[630,"up",294,89,1],[660,"down",75,462,1],[660,"up",75,462,1],[660,"down",102,296,1],[660,"up",102,296,1],[690,"down",166,227,1],[690,"up",166,227,1],[720,"down",230,158,1],[720,"up",230,158,1],[750,"down",294,365,1],[750,"up",294,365,1],[780,"down",166,296,1],[780,"up",166,296,1],[810,"down",230,296,1],[810,"up",230,296,1],[840,"down",294,227,1],[840,"up",294,227,1],[870,"down",358,158,1],[870,"up",358,158,1],[900,"down",422,89,1],[900,"up",422,89,1],[930,"down",75,462,1],[930,"up",75,462,1],[930,"down",166,193,1],[930,"up",166,193,1],[930,"down",102,365,1],[930,"up",102,365,1],[960,"down",102,296,1],[960,"up",102,296,1],[990,"down",102,227,1],[990,"up",102,227,1],[1020,"down",102,158,1],[1020,"up",102,158,1],[1050,"down",166,158,1],[1050,"up",166,158,1],[1080,"down",166,89,1],[1080,"up",166,89,1],[1110,"down",75,462,1],[1110,"up",75,462,1],[1110,"down",102,365,1],[1110,"up",102,365,1],[1140,"down",166,296,1],[1140,"up",166,296,1],[1170,"down",230,227,1],[1170,"up",230,227,1],[1200,"down",294,227,1],[1200,"up",294,227,1],[1230,"down",358,158,1],[1230,"up",358,158,1],[1260,"down",230,89,1],[1260,"up",230,89,1],[1290,"down",294,89,1],[1290,"up",294,89,1]]],[482,0,3,[[0,"down",230,184,1],[0,"up",230,184,1],[0,"down",378,183.8,1],[0,"up",378,183.8,1],[0,"action",0,true],[350,"action",0,true]]],[482,11,3,[[0,"down",209.4948807309995,339.2924641348283,1],[0,"up",209.4948807309995,339.2924641348283,1],[0,"down",282.53271629208973,409.5314429115218,1],[0,"up",282.53271629208973,409.5314429115218,1],[0,"action",0,true],[248,"action",0,true],[274,"down",307.6946856285987,277.30160218553226,1],[274,"up",307.6946856285987,277.30160218553226,1],[274,"down",311.02355909990354,405.0144327843365,1],[274,"up",311.02355909990354,405.0144327843365,1],[274,"action",0,true],[508,"action",0,true],[534,"down",238.00539199944032,184.40665614102363,1],[534,"up",238.00539199944032,184.40665614102363,1],[534,"down",82.49734230113741,224.69154160093103,1],[534,"up",82.49734230113741,224.69154160093103,1],[534,"action",0,true],[772,"action",0,true]]],[482,17,3,[[0,"down",266.4292555974092,333.0992819978823,1],[0,"up",266.4292555974092,333.0992819978823,1],[0,"down",98.92451040682397,362.51239693870326,1],[0,"up",98.92451040682397,362.51239693870326,1],[0,"action",0,true],[268,"action",0,true],[300,"down",296.941696772874,221.04991974776942,1],[300,"up",296.941696772874,221.04991974776942,1],[300,"down",291.5154187925872,122.87835546182319,1],[300,"up",291.5154187925872,122.87835546182319,1],[300,"action",0,true],[560,"action",0,true],[588,"down",182.8009865246527,199.64975827233187,1],[588,"up",182.8009865246527,199.64975827233187,1],[588,"down",265.83019656651,105.21813470208491,1],[588,"up",265.83019656651,105.21813470208491,1],[588,"action",0,true],[836,"action",0,true]]],[482,19,3,[[0,"down",175.9495191232734,320.6154971947185,1],[0,"up",175.9495191232734,320.6154971947185,1],[0,"down",196.7711475147079,414.2544961972055,1],[0,"up",196.7711475147079,414.2544961972055,1],[0,"action",0,true],[358,"action",0,true],[458,"action",0,true],[522,"down",291.77667769713554,312.24065487688233,1],[522,"up",291.77667769713554,312.24065487688233,1],[522,"down",225.38255432295597,451.1395112891097,1],[522,"up",225.38255432295597,451.1395112891097,1],[522,"action",0,true],[858,"action",0,true],[956,"action",0,true]]],[482,24,3,[[0,"down",241.33288233013994,341.18289952471196,1],[0,"up",241.33288233013994,341.18289952471196,1],[0,"down",67.78314730334039,297.2016789486437,1],[0,"up",67.78314730334039,297.2016789486437,1],[0,"action",0,true],[324,"action",0,true],[430,"action",0,true],[476,"down",307.0179036638863,245.41470741726687,1],[476,"up",307.0179036638863,245.41470741726687,1],[476,"down",354.3644995853632,141.75229243497847,1],[476,"up",354.3644995853632,141.75229243497847,1],[476,"action",0,true],[790,"action",0,true],[876,"action",0,true],[914,"down",206.2762728793449,187.64626902730896,1],[914,"up",206.2762728793449,187.64626902730896,1],[914,"down",330.36749621326885,135.57758123044533,1],[914,"up",330.36749621326885,135.57758123044533,1],[914,"action",0,true],[1212,"action",0,true],[1298,"action",0,true]]],[482,25,3,[[0,"down",284.097389593064,320.5714550729461,1],[0,"up",284.097389593064,320.5714550729461,1],[0,"down",392.06771051281333,287.66418386995946,1],[0,"up",392.06771051281333,287.66418386995946,1],[0,"action",1,true],[0,"action",0,true],[386,"action",0,true],[502,"action",0,true],[552,"down",283.0332200572704,204.44679709565725,1],[552,"up",283.0332200572704,204.44679709565725,1],[552,"down",399.9466800860203,279.4439865628011,1],[552,"up",399.9466800860203,279.4439865628011,1],[552,"action",1,true],[552,"action",1,true],[552,"action",0,true],[908,"action",0,true],[1022,"action",0,true]]],[482,30,3,[[0,"down",308.7413938118575,256.6130679848641,1],[0,"up",308.7413938118575,256.6130679848641,1],[0,"down",277.97293176353907,423.3077420771312,1],[0,"up",277.97293176353907,423.3077420771312,1],[0,"action",1,true],[0,"action",1,true],[0,"action",0,true],[328,"action",0,true],[440,"action",0,true],[492,"down",217.29970359444602,185.02755312797302,1],[492,"up",217.29970359444602,185.02755312797302,1],[492,"down",127.1087210366631,145.441672044193,1],[492,"up",127.1087210366631,145.441672044193,1],[492,"action",1,true],[492,"action",0,true],[800,"action",0,true],[890,"action",0,true],[932,"down",153.30186358763655,281.93134625087424,1],[932,"up",153.30186358763655,281.93134625087424,1],[932,"down",92.04445268834029,171.39000665104177,1],[932,"up",92.04445268834029,171.39000665104177,1],[932,"action",1,true],[932,"action",1,true],[932,"action",0,true],[1220,"action",0,true],[1306,"action",0,true]]],[487,0,3,[[0,"down",166.06536669650527,176.07012591552927,1],[81,"up",166.06536669650527,176.07012591552927,1],[81,"down",154.6428247100831,416.9562871086645,1],[237,"up",154.6428247100831,416.9562871086645,1],[237,"down",364.41216568503785,313.03192086814136,1],[279,"up",364.41216568503785,313.03192086814136,1],[279,"action",0,true],[303,"action",0,true],[327,"action",0,true],[351,"action",0,true],[375,"action",0,true],[399,"action",0,true],[423,"action",0,true],[447,"action",0,true],[471,"action",0,true],[495,"action",0,true],[519,"down",364.41216568503785,313.03192086814136,1],[645,"up",364.41216568503785,313.03192086814136,1],[645,"action",0,true]]],[487,11,3,[[0,"down",100.55607993429368,348.26681694873895,1],[24,"up",100.55607993429368,348.26681694873895,1],[24,"down",130.38561827405033,228.21046974692234,1],[75,"up",130.38561827405033,228.21046974692234,1],[75,"down",261.1431849217312,192.9831425599799,1],[180,"up",261.1431849217312,192.9831425599799,1],[180,"down",367.7116695398204,264.1113354812041,1],[279,"up",367.7116695398204,264.1113354812041,1],[279,"action",0,true],[303,"down",367.7116695398204,264.1113354812041,1],[306,"up",367.7116695398204,264.1113354812041,1],[306,"down",352.8982324747484,395.9317740456836,1],[405,"up",352.8982324747484,395.9317740456836,1],[405,"down",193.73109124654093,420.4612642665299,1],[522,"up",193.73109124654093,420.4612642665299,1],[522,"action",0,true],[546,"down",242.95477337710625,446.527308633144,1],[552,"up",242.95477337710625,446.527308633144,1],[552,"down",112.71863270684509,385.94584351181766,1],[630,"up",112.71863270684509,385.94584351181766,1],[630,"down",91.64030303891747,247.13656018506913,1],[738,"up",91.64030303891747,247.13656018506913,1],[738,"down",213.89931440969815,192.90816704938968,1],[834,"up",213.89931440969815,192.90816704938968,1],[834,"down",344.15279510017433,232.57986203793996,1],[858,"up",344.15279510017433,232.57986203793996,1],[858,"action",0,true],[882,"action",0,true],[906,"action",0,true],[930,"action",0,true],[954,"action",0,true],[978,"action",0,true],[1002,"action",0,true],[1026,"action",0,true],[1050,"action",0,true],[1074,"action",0,true],[1098,"down",344.15279510017433,232.57986203793996,1],[1185,"up",344.15279510017433,232.57986203793996,1],[1185,"down",361.3971929690117,365.3208360349387,1],[1284,"up",361.3971929690117,365.3208360349387,1],[1284,"action",0,true],[1308,"action",0,true],[1332,"action",0,true],[1356,"action",0,true],[1380,"action",0,true],[1404,"action",0,true],[1428,"action",0,true],[1452,"action",0,true],[1476,"down",289.7587066936032,447.58032198304807,1],[1560,"up",289.7587066936032,447.58032198304807,1],[1560,"down",136.27433052601893,412.30682188928125,1],[1680,"up",136.27433052601893,412.30682188928125,1],[1680,"down",90.40822720067976,294.8748958164986,1],[1731,"up",90.40822720067976,294.8748958164986,1],[1731,"action",0,true],[1755,"action",0,true],[1779,"action",0,true],[1803,"action",0,true],[1827,"action",0,true],[1851,"action",0,true],[1875,"action",0,true],[1899,"action",0,true],[1923,"action",0,true],[1947,"action",0,true],[1971,"down",90.40822720067976,294.8748958164986,1],[2019,"up",90.40822720067976,294.8748958164986,1],[2019,"down",168.92855635828857,200.44447368147024,1],[2109,"up",168.92855635828857,200.44447368147024,1],[2109,"down",323.6765305761413,185.5413970047677,1],[2223,"up",323.6765305761413,185.5413970047677,1],[2223,"action",0,true],[2247,"action",0,true],[2271,"action",0,true],[2295,"action",0,true],[2319,"action",0,true],[2343,"action",0,true],[2367,"action",0,true],[2391,"action",0,true],[2415,"action",0,true],[2439,"action",0,true],[2463,"down",323.6765305761413,185.5413970047677,1],[2475,"up",323.6765305761413,185.5413970047677,1],[2475,"action",0,true]]],[487,17,3,[[0,"down",73.52456454525375,278.55986381088536,1],[21,"up",73.52456454525375,278.55986381088536,1],[21,"down",178.65375681000765,175.37694062197798,1],[111,"up",178.65375681000765,175.37694062197798,1],[111,"down",338.9104569269323,210.72292196977338,1],[240,"up",338.9104569269323,210.72292196977338,1],[240,"down",367.5836739468592,334.10190082681936,1],[279,"up",367.5836739468592,334.10190082681936,1],[279,"action",0,true],[303,"down",367.5836739468592,334.10190082681936,1],[357,"up",367.5836739468592,334.10190082681936,1],[357,"down",276.0371781500818,418.81860069770653,1],[450,"up",276.0371781500818,418.81860069770653,1],[450,"down",120.92909370523034,421.68337681405563,1],[579,"up",120.92909370523034,421.68337681405563,1],[579,"action",0,true],[603,"down",71.17532565779442,322.42558175203925,1],[684,"up",71.17532565779442,322.42558175203925,1],[684,"down",134.88536172616483,191.08532225096735,1],[798,"up",134.88536172616483,191.08532225096735,1],[798,"down",292.49820106188827,167.01712751334816,1],[915,"up",292.49820106188827,167.01712751334816,1],[915,"action",0,true],[939,"action",0,true],[963,"action",0,true],[987,"action",0,true],[1011,"action",0,true],[1035,"action",0,true],[1059,"action",0,true],[1083,"action",0,true],[1107,"action",0,true],[1131,"action",0,true],[1155,"action",0,true],[1179,"action",0,true],[1203,"action",0,true],[1227,"down",292.49820106188827,167.01712751334816,1],[1236,"up",292.49820106188827,167.01712751334816,1],[1236,"down",388.6196061863295,293.9954381949363,1],[1362,"up",388.6196061863295,293.9954381949363,1],[1362,"down",315.52638435397023,411.26249976864,1],[1446,"up",315.52638435397023,411.26249976864,1],[1446,"action",0,true],[1470,"action",0,true],[1494,"action",0,true],[1518,"action",0,true],[1542,"action",0,true],[1566,"action",0,true],[1590,"action",0,true],[1614,"action",0,true],[1638,"action",0,true],[1662,"action",0,true],[1686,"action",0,true],[1710,"action",0,true],[1734,"down",315.52638435397023,411.26249976864,1],[1752,"up",315.52638435397023,411.26249976864,1],[1752,"action",0,true],[1776,"action",0,true],[1800,"action",0,true],[1824,"action",0,true],[1848,"action",0,true],[1872,"action",0,true],[1896,"action",0,true],[1920,"action",0,true],[1944,"down",216.8892479371078,450.932459447754,1],[2031,"up",216.8892479371078,450.932459447754,1],[2031,"down",102.11099941141825,358.4557396147609,1],[2145,"up",102.11099941141825,358.4557396147609,1],[2145,"down",118.74513764291919,230.67314261670992,1],[2226,"up",118.74513764291919,230.67314261670992,1],[2226,"action",0,true],[2250,"action",0,true],[2274,"action",0,true],[2298,"action",0,true],[2322,"action",0,true],[2346,"action",0,true],[2370,"action",0,true],[2394,"action",0,true],[2418,"action",0,true],[2442,"action",0,true],[2466,"action",0,true],[2490,"action",0,true],[2514,"action",0,true],[2538,"down",118.74513764291919,230.67314261670992,1],[2556,"up",118.74513764291919,230.67314261670992,1],[2556,"down",242.49114586677518,179.76780267285153,1],[2658,"up",242.49114586677518,179.76780267285153,1],[2658,"down",363.463310901812,251.05654086282976,1],[2745,"up",363.463310901812,251.05654086282976,1],[2745,"action",0,true],[2769,"action",0,true],[2793,"action",0,true],[2817,"action",0,true],[2841,"action",0,true],[2865,"action",0,true],[2889,"action",0,true],[2913,"action",0,true],[2937,"action",0,true],[2961,"action",0,true],[2985,"action",0,true],[3009,"action",0,true],[3033,"down",363.463310901812,251.05654086282976,1],[3057,"up",363.463310901812,251.05654086282976,1],[3057,"action",0,true]]],[487,19,3,[[0,"down",89.44849775791718,365.23827533609403,1],[42,"up",89.44849775791718,365.23827533609403,1],[42,"down",230,328,1],[144,"up",230,328,1],[144,"down",282.41581682630215,429.8176448854255,1],[234,"up",282.41581682630215,429.8176448854255,1],[234,"down",230,328,1],[282,"up",230,328,1],[540,"down",230,328,1],[552,"up",230,328,1],[552,"down",362.07768383334735,250.57429400781584,1],[666,"up",362.07768383334735,250.57429400781584,1],[666,"down",230,328,1],[762,"up",230,328,1],[762,"down",167.94676629521723,167.24912158287293,1],[786,"up",167.94676629521723,167.24912158287293,1],[972,"down",167.94676629521723,167.24912158287293,1],[1074,"up",167.94676629521723,167.24912158287293,1],[1074,"down",230,328,1],[1194,"up",230,328,1],[1194,"action",0,true]]],[487,24,3,[[0,"action",0,true],[0,"down",95.49914634247978,249.9851519572581,1],[24,"up",95.49914634247978,249.9851519572581,1],[24,"down",186,288,1],[72,"up",186,288,1],[72,"down",85.65799990611055,352.3795526727605,1],[132,"up",85.65799990611055,352.3795526727605,1],[132,"down",186,288,1],[192,"up",186,288,1],[192,"down",206.23249121927404,183.95834565391175,1],[276,"up",206.23249121927404,183.95834565391175,1],[276,"down",186,288,1],[318,"up",186,288,1],[318,"down",339.9674344455688,200.2395753944523,1],[342,"up",339.9674344455688,200.2395753944523,1],[534,"down",339.9674344455688,200.2395753944523,1],[624,"up",339.9674344455688,200.2395753944523,1],[624,"action",0,true],[624,"down",186,288,1],[750,"up",186,288,1],[750,"down",187.08708061136795,433.1360434573753,1],[870,"up",187.08708061136795,433.1360434573753,1],[870,"down",186,288,1],[960,"up",186,288,1],[1224,"down",326.05555176554634,406.38778462715834,1],[1338,"up",326.05555176554634,406.38778462715834,1],[1338,"down",186,288,1],[1452,"up",186,288,1],[1500,"down",186,288,1],[1518,"up",186,288,1],[1518,"down",375.0452633712969,316.2019506678227,1],[1530,"up",375.0452633712969,316.2019506678227,1],[1770,"down",375.0452633712969,316.2019506678227,1],[1800,"up",375.0452633712969,316.2019506678227,1],[1854,"down",375.0452633712969,316.2019506678227,1],[1932,"up",375.0452633712969,316.2019506678227,1],[1932,"down",186,288,1],[2004,"up",186,288,1],[2268,"down",186,288,1],[2334,"up",186,288,1],[2334,"action",0,true]]],[487,25,3,[[0,"down",129.52568262267243,212.02833583915958,1],[48,"up",129.52568262267243,212.02833583915958,1],[48,"down",128.59854336118428,289.00780392086887,1],[60,"up",128.59854336118428,289.00780392086887,1],[60,"down",230,328,1],[162,"up",230,328,1],[162,"down",79.25326355678615,367.7639515626469,1],[258,"up",79.25326355678615,367.7639515626469,1],[258,"down",260.6930187142386,405.59040097770117,1],[282,"up",260.6930187142386,405.59040097770117,1],[450,"down",260.6930187142386,405.59040097770117,1],[570,"up",260.6930187142386,405.59040097770117,1],[570,"down",230,328,1],[576,"up",230,328,1],[576,"action",0,true],[576,"down",230,328,1],[606,"up",230,328,1],[606,"down",243.67560570750868,449.9482528168545,1],[654,"up",243.67560570750868,449.9482528168545,1],[654,"down",300.70843792457714,238.40179510143003,1],[828,"up",300.70843792457714,238.40179510143003,1],[828,"down",230,328,1],[882,"up",230,328,1],[882,"down",304.7960991517391,207.73716610631908,1],[888,"up",304.7960991517391,207.73716610631908,1],[888,"action",0,true],[888,"down",304.7960991517391,207.73716610631908,1],[948,"up",304.7960991517391,207.73716610631908,1],[948,"down",128.59854336118428,289.00780392086887,1],[1098,"up",128.59854336118428,289.00780392086887,1],[1098,"down",230,328,1],[1158,"up",230,328,1],[1158,"down",368.1226771419523,334.7498038187457,1],[1230,"up",368.1226771419523,334.7498038187457,1],[1476,"down",368.1226771419523,334.7498038187457,1],[1512,"up",368.1226771419523,334.7498038187457,1],[1566,"down",368.1226771419523,334.7498038187457,1],[1578,"up",368.1226771419523,334.7498038187457,1],[1578,"down",260.6930187142386,405.59040097770117,1],[1662,"up",260.6930187142386,405.59040097770117,1],[1662,"down",230,328,1],[1710,"up",230,328,1],[1710,"action",0,true]]],[487,30,3,[[0,"down",98.6774689769295,244.56780889079607,1],[18,"up",98.6774689769295,244.56780889079607,1],[18,"action",0,true],[18,"down",98.6774689769295,244.56780889079607,1],[24,"up",98.6774689769295,244.56780889079607,1],[24,"down",126.21812528797848,317.40853402285904,1],[36,"up",126.21812528797848,317.40853402285904,1],[36,"down",186,288,1],[78,"up",186,288,1],[78,"down",88.38422565780513,357.5462009636561,1],[138,"up",88.38422565780513,357.5462009636561,1],[138,"down",287.7211912907637,393.35242775150755,1],[306,"up",287.7211912907637,393.35242775150755,1],[306,"down",186,288,1],[360,"up",186,288,1],[546,"down",186,288,1],[558,"up",186,288,1],[558,"action",0,true],[558,"down",186,288,1],[582,"up",186,288,1],[582,"down",184.9802923758663,420.3041616758184,1],[648,"up",184.9802923758663,420.3041616758184,1],[648,"down",276.06068342125786,222.23903822563335,1],[816,"up",276.06068342125786,222.23903822563335,1],[816,"down",186,288,1],[852,"up",186,288,1],[876,"down",186,288,1],[894,"up",186,288,1],[1098,"down",202.6396337542044,166.68767211941702,1],[1164,"up",202.6396337542044,166.68767211941702,1],[1164,"down",126.21812528797848,317.40853402285904,1],[1284,"up",126.21812528797848,317.40853402285904,1],[1284,"down",186,288,1],[1290,"up",186,288,1],[1290,"down",324.72128952790325,195.41439991586913,1],[1326,"up",324.72128952790325,195.41439991586913,1],[1602,"down",324.72128952790325,195.41439991586913,1],[1716,"up",324.72128952790325,195.41439991586913,1],[1716,"down",186,288,1],[1830,"up",186,288,1],[1830,"down",369.421782513949,314.80234129058414,1],[1866,"up",369.421782513949,314.80234129058414,1],[1902,"down",369.421782513949,314.80234129058414,1],[1908,"up",369.421782513949,314.80234129058414,1],[2124,"down",369.421782513949,314.80234129058414,1],[2196,"up",369.421782513949,314.80234129058414,1],[2196,"down",287.7211912907637,393.35242775150755,1],[2268,"up",287.7211912907637,393.35242775150755,1],[2268,"down",186,288,1],[2340,"up",186,288,1],[2550,"down",186,288,1],[2598,"up",186,288,1],[2598,"down",327.0826016693616,413.75661585763606,1],[2628,"up",327.0826016693616,413.75661585763606,1],[2670,"down",327.0826016693616,413.75661585763606,1],[2748,"up",327.0826016693616,413.75661585763606,1],[3000,"down",327.0826016693616,413.75661585763606,1],[3006,"up",327.0826016693616,413.75661585763606,1],[3006,"down",276.06068342125786,222.23903822563335,1],[3126,"up",276.06068342125786,222.23903822563335,1],[3168,"down",276.06068342125786,222.23903822563335,1],[3204,"up",276.06068342125786,222.23903822563335,1],[3204,"down",186,288,1],[3258,"up",186,288,1],[3474,"down",186,288,1],[3498,"up",186,288,1],[3498,"action",0,true]]],[491,0,3,[[0,"down",51.3655459235888,308,1],[0,"up",51.3655459235888,308,1],[0,"down",119.6141919261829,372.9187669256728,1],[0,"up",119.6141919261829,372.9187669256728,1],[0,"down",119.6141919261829,372.9187669256728,1],[0,"up",119.6141919261829,372.9187669256728,1],[0,"action",0,true]]],[491,11,3,[[0,"down",415.1555631910451,428,1],[0,"up",415.1555631910451,428,1],[0,"down",342.3742697172653,492.5325613305013,1],[0,"up",342.3742697172653,492.5325613305013,1],[0,"down",342.3742697172653,492.5325613305013,1],[0,"up",342.3742697172653,492.5325613305013,1],[0,"action",0,true],[157,"down",54.295520495905635,318.02095546899363,1],[157,"up",54.295520495905635,318.02095546899363,1],[157,"down",127.0768139696854,382.55351679949496,1],[157,"up",127.0768139696854,382.55351679949496,1],[157,"down",127.0768139696854,382.55351679949496,1],[157,"up",127.0768139696854,382.55351679949496,1],[157,"action",0,true],[315,"down",416.62600932286125,212.40517037454993,1],[315,"up",416.62600932286125,212.40517037454993,1],[315,"down",343.84471584908147,276.93773170505125,1],[315,"up",343.84471584908147,276.93773170505125,1],[315,"down",343.84471584908147,276.93773170505125,1],[315,"up",343.84471584908147,276.93773170505125,1],[315,"action",0,true]]],[491,17,3,[[0,"down",66.19494956661947,428,1],[0,"up",66.19494956661947,428,1],[0,"down",138.97624304039925,492.5325613305013,1],[0,"up",138.97624304039925,492.5325613305013,1],[0,"down",138.97624304039925,492.5325613305013,1],[0,"up",138.97624304039925,492.5325613305013,1],[84,"action",0,true],[242,"down",428.5254383935751,319.99711648374796,1],[242,"up",428.5254383935751,319.99711648374796,1],[242,"down",355.7441449197953,384.5296778142493,1],[242,"up",355.7441449197953,384.5296778142493,1],[242,"down",355.7441449197953,384.5296778142493,1],[242,"up",355.7441449197953,384.5296778142493,1],[242,"action",0,true],[399,"down",67.66539569843565,211.50585656799376,1],[399,"up",67.66539569843565,211.50585656799376,1],[399,"down",140.44668917221543,276.0384178984951,1],[399,"up",140.44668917221543,276.0384178984951,1],[399,"down",140.44668917221543,276.0384178984951,1],[399,"up",140.44668917221543,276.0384178984951,1],[399,"action",0,true]]],[491,19,3,[[0,"down",423.67925746552646,428,1],[0,"up",423.67925746552646,428,1],[0,"down",355.43061146293235,492.9187669256728,1],[0,"up",355.43061146293235,492.9187669256728,1],[0,"down",355.43061146293235,492.9187669256728,1],[0,"up",355.43061146293235,492.9187669256728,1],[0,"action",0,true],[157,"down",52.45619515744703,315.0511254952289,1],[157,"up",52.45619515744703,315.0511254952289,1],[157,"down",120.70484116004113,379.9698924209017,1],[157,"up",120.70484116004113,379.9698924209017,1],[157,"down",120.70484116004113,379.9698924209017,1],[157,"up",120.70484116004113,379.9698924209017,1],[157,"action",0,true]]],[491,24,3,[[0,"down",38.85164227173664,428,1],[0,"up",38.85164227173664,428,1],[0,"down",103.85164227173664,493,1],[0,"up",103.85164227173664,493,1],[0,"down",103.85164227173664,493,1],[0,"up",103.85164227173664,493,1],[0,"action",0,true],[160,"down",403.7671978272917,320.7038154993206,1],[160,"up",403.7671978272917,320.7038154993206,1],[160,"down",338.7671978272917,385.7038154993206,1],[160,"up",338.7671978272917,385.7038154993206,1],[160,"down",338.7671978272917,385.7038154993206,1],[160,"up",338.7671978272917,385.7038154993206,1],[160,"action",0,true],[316,"down",43.696086716180005,205.54672524146736,1],[316,"up",43.696086716180005,205.54672524146736,1],[316,"down",116.47738018995977,270.0792865719687,1],[316,"up",116.47738018995977,270.0792865719687,1],[316,"down",116.47738018995977,270.0792865719687,1],[316,"up",116.47738018995977,270.0792865719687,1],[316,"action",0,true]]],[492,0,2,[[0,"action",0,true],[0,"down",38,108,1],[0,"up",38,108,1],[0,"down",102,492,1],[0,"up",102,492,1],[6,"down",166,492,1],[6,"up",166,492,1],[12,"down",166,428,1],[12,"up",166,428,1],[18,"down",166,364,1],[18,"up",166,364,1],[24,"down",166,300,1],[24,"up",166,300,1],[30,"down",230,300,1],[30,"up",230,300,1],[36,"action",0,true],[36,"down",38,492,1],[36,"up",38,492,1],[36,"down",294,300,1],[36,"up",294,300,1],[42,"down",358,300,1],[42,"up",358,300,1],[48,"down",422,300,1],[48,"up",422,300,1],[54,"down",422,236,1],[54,"up",422,236,1],[60,"down",422,172,1],[60,"up",422,172,1],[66,"down",422,108,1],[66,"up",422,108,1]]],[492,11,2,[[0,"action",0,true],[0,"down",38,108,1],[0,"up",38,108,1],[0,"down",102,492,1],[0,"up",102,492,1],[6,"down",102,428,1],[6,"up",102,428,1],[12,"down",102,364,1],[12,"up",102,364,1],[18,"down",102,300,1],[18,"up",102,300,1],[24,"down",102,236,1],[24,"up",102,236,1],[30,"action",0,true],[30,"down",422,492,1],[30,"up",422,492,1],[30,"down",166,236,1],[30,"up",166,236,1],[36,"action",0,true],[36,"down",422,236,1],[36,"up",422,236,1],[36,"down",230,236,1],[36,"up",230,236,1],[42,"down",230,172,1],[42,"up",230,172,1],[48,"down",230,108,1],[48,"up",230,108,1],[54,"down",294,108,1],[54,"up",294,108,1],[60,"action",0,true],[60,"down",230,364,1],[60,"up",230,364,1],[60,"down",358,108,1],[60,"up",358,108,1],[66,"down",422,108,1],[66,"up",422,108,1]]],[492,17,2,[[0,"action",0,true],[0,"down",102,364,1],[0,"up",102,364,1],[0,"down",102,492,1],[0,"up",102,492,1],[6,"down",166,492,1],[6,"up",166,492,1],[12,"action",0,true],[12,"down",422,300,1],[12,"up",422,300,1],[12,"down",230,492,1],[12,"up",230,492,1],[18,"down",230,428,1],[18,"up",230,428,1],[24,"down",230,364,1],[24,"up",230,364,1],[30,"down",230,300,1],[30,"up",230,300,1],[36,"down",294,300,1],[36,"up",294,300,1],[42,"action",0,true],[42,"down",230,364,1],[42,"up",230,364,1],[42,"down",358,300,1],[42,"up",358,300,1],[48,"down",422,300,1],[48,"up",422,300,1],[54,"down",422,236,1],[54,"up",422,236,1],[60,"down",422,172,1],[60,"up",422,172,1],[66,"down",422,108,1],[66,"up",422,108,1]]],[492,19,3,[[0,"action",0,true],[0,"down",38,108,1],[0,"up",38,108,1],[6,"down",38,428,1],[6,"up",38,428,1],[12,"down",102,428,1],[12,"up",102,428,1],[18,"down",166,428,1],[18,"up",166,428,1],[24,"down",230,428,1],[24,"up",230,428,1],[30,"down",294,428,1],[30,"up",294,428,1],[36,"down",358,428,1],[36,"up",358,428,1],[42,"down",422,428,1],[42,"up",422,428,1],[48,"down",422,492,1],[48,"up",422,492,1],[54,"down",358,492,1],[54,"up",358,492,1],[60,"down",294,492,1],[60,"up",294,492,1],[66,"down",294,428,1],[66,"up",294,428,1],[72,"action",0,true],[72,"down",422,364,1],[72,"up",422,364,1],[78,"down",294,364,1],[78,"up",294,364,1],[84,"down",294,300,1],[84,"up",294,300,1],[90,"down",358,300,1],[90,"up",358,300,1],[96,"down",358,236,1],[96,"up",358,236,1],[102,"down",422,236,1],[102,"up",422,236,1],[108,"down",422,172,1],[108,"up",422,172,1],[114,"down",422,108,1],[114,"up",422,108,1],[120,"action",0,true],[120,"down",422,364,1],[120,"up",422,364,1]]],[492,24,3,[[0,"down",102,492,1],[0,"up",102,492,1],[6,"action",0,true],[6,"down",230,492,1],[6,"up",230,492,1],[12,"down",102,428,1],[12,"up",102,428,1],[18,"down",38,428,1],[18,"up",38,428,1],[24,"down",38,364,1],[24,"up",38,364,1],[30,"down",38,300,1],[30,"up",38,300,1],[36,"action",0,true],[36,"down",294,108,1],[36,"up",294,108,1],[42,"down",38,236,1],[42,"up",38,236,1],[48,"down",38,300,1],[48,"up",38,300,1],[54,"down",102,300,1],[54,"up",102,300,1],[60,"down",166,300,1],[60,"up",166,300,1],[66,"down",230,300,1],[66,"up",230,300,1],[72,"down",294,300,1],[72,"up",294,300,1],[78,"down",294,364,1],[78,"up",294,364,1],[84,"down",294,428,1],[84,"up",294,428,1],[90,"down",358,428,1],[90,"up",358,428,1],[96,"down",422,428,1],[96,"up",422,428,1],[102,"down",422,364,1],[102,"up",422,364,1],[108,"down",422,300,1],[108,"up",422,300,1],[114,"down",422,236,1],[114,"up",422,236,1],[120,"down",422,172,1],[120,"up",422,172,1],[126,"down",422,108,1],[126,"up",422,108,1],[132,"action",0,true],[132,"down",230,364,1],[132,"up",230,364,1]]],[492,25,3,[[0,"down",102,492,1],[0,"up",102,492,1],[6,"down",166,492,1],[6,"up",166,492,1],[12,"down",230,492,1],[12,"up",230,492,1],[18,"down",294,492,1],[18,"up",294,492,1],[24,"action",0,true],[24,"down",38,172,1],[24,"up",38,172,1],[30,"down",294,428,1],[30,"up",294,428,1],[36,"down",358,428,1],[36,"up",358,428,1],[42,"down",422,428,1],[42,"up",422,428,1],[48,"down",422,364,1],[48,"up",422,364,1],[54,"down",422,300,1],[54,"up",422,300,1],[60,"down",422,236,1],[60,"up",422,236,1],[66,"down",422,172,1],[66,"up",422,172,1],[72,"down",422,108,1],[72,"up",422,108,1],[78,"action",0,true],[78,"down",294,364,1],[78,"up",294,364,1]]],[492,30,3,[[0,"action",0,true],[0,"down",230,492,1],[0,"up",230,492,1],[6,"down",38,428,1],[6,"up",38,428,1],[12,"down",38,492,1],[12,"up",38,492,1],[18,"down",102,492,1],[18,"up",102,492,1],[24,"down",166,492,1],[24,"up",166,492,1],[30,"down",230,492,1],[30,"up",230,492,1],[36,"down",294,492,1],[36,"up",294,492,1],[42,"down",294,428,1],[42,"up",294,428,1],[48,"action",0,true],[48,"down",422,364,1],[48,"up",422,364,1],[54,"down",294,364,1],[54,"up",294,364,1],[60,"down",294,300,1],[60,"up",294,300,1],[66,"down",358,300,1],[66,"up",358,300,1],[72,"down",358,236,1],[72,"up",358,236,1],[78,"down",422,236,1],[78,"up",422,236,1],[84,"down",422,172,1],[84,"up",422,172,1],[90,"down",422,108,1],[90,"up",422,108,1],[96,"action",0,true],[96,"down",38,108,1],[96,"up",38,108,1]]],[497,0,3,[[0,"action",0,true],[48,"down",230,428,1],[64,"up",230,428,1],[64,"down",230,428,1],[80,"up",230,428,1],[80,"down",230,428,1],[96,"up",230,428,1],[96,"down",230,428,1],[112,"up",230,428,1],[112,"down",374,428,1],[128,"up",374,428,1],[128,"down",374,428,1],[144,"up",374,428,1],[144,"down",374,428,1],[160,"up",374,428,1],[160,"down",374,428,1],[176,"up",374,428,1],[176,"down",158,428,1],[192,"up",158,428,1],[192,"down",158,428,1],[208,"up",158,428,1],[208,"down",158,428,1],[224,"up",158,428,1],[224,"down",158,428,1],[240,"up",158,428,1],[240,"down",158,428,1],[256,"up",158,428,1],[256,"down",158,428,1],[272,"up",158,428,1],[272,"action",0,true],[320,"down",230,428,1],[336,"up",230,428,1],[336,"down",230,428,1],[352,"up",230,428,1],[352,"down",230,428,1],[368,"up",230,428,1],[368,"down",230,428,1],[384,"up",230,428,1],[384,"down",230,428,1],[400,"up",230,428,1],[400,"down",230,428,1],[416,"up",230,428,1],[416,"down",230,428,1],[432,"up",230,428,1],[432,"down",374,428,1],[448,"up",374,428,1],[448,"down",374,428,1],[464,"up",374,428,1],[464,"down",374,428,1],[480,"up",374,428,1],[480,"down",374,428,1],[489,"up",374,428,1]]],[497,11,3,[[0,"action",0,true],[48,"down",230,428,1],[64,"up",230,428,1],[64,"down",230,428,1],[80,"up",230,428,1],[80,"down",230,428,1],[96,"up",230,428,1],[96,"down",230,428,1],[112,"up",230,428,1],[112,"down",158,428,1],[128,"up",158,428,1],[128,"down",158,428,1],[144,"up",158,428,1],[144,"down",302,428,1],[160,"up",302,428,1],[160,"down",302,428,1],[176,"up",302,428,1],[176,"down",302,428,1],[192,"up",302,428,1],[192,"down",302,428,1],[208,"up",302,428,1],[208,"down",302,428,1],[224,"up",302,428,1],[224,"down",302,428,1],[240,"up",302,428,1],[240,"down",302,428,1],[256,"up",302,428,1],[256,"down",302,428,1],[272,"up",302,428,1],[272,"down",302,428,1],[288,"up",302,428,1],[288,"down",302,428,1],[304,"up",302,428,1],[304,"down",302,428,1],[320,"up",302,428,1],[320,"down",302,428,1],[336,"up",302,428,1],[336,"down",302,428,1],[352,"up",302,428,1],[352,"down",302,428,1],[368,"up",302,428,1],[368,"action",0,true],[416,"down",230,428,1],[432,"up",230,428,1],[432,"down",230,428,1],[448,"up",230,428,1],[448,"down",230,428,1],[464,"up",230,428,1],[464,"down",230,428,1],[480,"up",230,428,1],[480,"down",230,428,1],[496,"up",230,428,1],[496,"down",230,428,1],[512,"up",230,428,1],[512,"down",230,428,1],[528,"up",230,428,1],[528,"down",230,428,1],[544,"up",230,428,1],[544,"down",230,428,1],[560,"up",230,428,1],[560,"down",230,428,1],[576,"up",230,428,1],[576,"down",230,428,1],[592,"up",230,428,1],[592,"down",230,428,1],[608,"up",230,428,1],[608,"down",158,428,1],[624,"up",158,428,1],[624,"down",158,428,1],[640,"up",158,428,1],[640,"down",158,428,1],[648,"up",158,428,1]]],[497,17,3,[[36,"action",0,true],[84,"down",230,428,1],[100,"up",230,428,1],[100,"down",230,428,1],[116,"up",230,428,1],[116,"down",230,428,1],[132,"up",230,428,1],[132,"down",230,428,1],[148,"up",230,428,1],[148,"down",338,428,1],[164,"up",338,428,1],[164,"down",338,428,1],[180,"up",338,428,1],[180,"down",338,428,1],[196,"up",338,428,1],[196,"down",158,428,1],[212,"up",158,428,1],[212,"down",158,428,1],[228,"up",158,428,1],[228,"down",158,428,1],[244,"up",158,428,1],[244,"down",158,428,1],[260,"up",158,428,1],[260,"down",158,428,1],[276,"up",158,428,1],[276,"down",158,428,1],[292,"up",158,428,1],[292,"down",158,428,1],[308,"up",158,428,1],[308,"down",158,428,1],[324,"up",158,428,1],[324,"down",158,428,1],[340,"up",158,428,1],[340,"down",158,428,1],[356,"up",158,428,1],[356,"down",158,428,1],[372,"up",158,428,1],[372,"down",158,428,1],[388,"up",158,428,1],[388,"down",158,428,1],[404,"up",158,428,1],[404,"down",158,428,1],[420,"up",158,428,1],[420,"down",158,428,1],[436,"up",158,428,1],[436,"action",0,true],[484,"down",230,428,1],[500,"up",230,428,1],[500,"down",230,428,1],[516,"up",230,428,1],[516,"down",230,428,1],[532,"up",230,428,1],[532,"down",230,428,1],[548,"up",230,428,1],[548,"down",230,428,1],[564,"up",230,428,1],[564,"down",230,428,1],[580,"up",230,428,1],[580,"down",230,428,1],[596,"up",230,428,1],[596,"down",230,428,1],[612,"up",230,428,1],[612,"down",230,428,1],[628,"up",230,428,1],[628,"down",230,428,1],[644,"up",230,428,1],[644,"down",230,428,1],[660,"up",230,428,1],[660,"down",230,428,1],[676,"up",230,428,1],[676,"down",230,428,1],[692,"up",230,428,1],[692,"down",230,428,1],[708,"up",230,428,1],[708,"down",230,428,1],[724,"up",230,428,1],[724,"down",230,428,1],[740,"up",230,428,1],[740,"down",230,428,1],[756,"up",230,428,1],[756,"down",230,428,1],[772,"up",230,428,1],[772,"down",230,428,1],[788,"up",230,428,1],[788,"down",230,428,1],[804,"up",230,428,1],[804,"down",302,428,1],[820,"up",302,428,1],[820,"down",302,428,1],[836,"up",302,428,1],[836,"down",302,428,1],[852,"up",302,428,1],[852,"down",302,428,1],[868,"up",302,428,1],[868,"down",302,428,1],[884,"up",302,428,1],[884,"down",302,428,1],[890,"up",302,428,1]]],[497,19,3,[[0,"action",0,true],[48,"down",230,428,1],[64,"up",230,428,1],[64,"down",230,428,1],[80,"up",230,428,1],[80,"down",230,428,1],[96,"up",230,428,1],[96,"down",230,428,1],[112,"up",230,428,1],[112,"down",374,428,1],[128,"up",374,428,1],[128,"down",374,428,1],[144,"up",374,428,1],[144,"down",374,428,1],[160,"up",374,428,1],[160,"down",374,428,1],[176,"up",374,428,1],[176,"action",0,true],[224,"down",230,428,1],[240,"up",230,428,1],[240,"down",230,428,1],[256,"up",230,428,1],[256,"down",230,428,1],[272,"up",230,428,1],[272,"down",230,428,1],[288,"up",230,428,1],[288,"down",230,428,1],[304,"up",230,428,1],[304,"down",230,428,1],[320,"up",230,428,1],[320,"down",374,428,1],[336,"up",374,428,1],[336,"down",374,428,1],[352,"up",374,428,1],[352,"down",374,428,1],[368,"up",374,428,1],[368,"down",374,428,1],[384,"up",374,428,1],[384,"action",0,true],[432,"down",230,428,1],[448,"up",230,428,1],[448,"down",230,428,1],[464,"up",230,428,1],[464,"down",230,428,1],[480,"up",230,428,1],[480,"down",230,428,1],[496,"up",230,428,1],[496,"down",230,428,1],[512,"up",230,428,1],[512,"down",230,428,1],[528,"up",230,428,1],[528,"down",122,428,1],[544,"up",122,428,1],[544,"down",122,428,1],[560,"up",122,428,1],[560,"down",122,428,1],[576,"up",122,428,1],[576,"down",230,428,1],[592,"up",230,428,1],[592,"down",230,428,1],[608,"up",230,428,1],[608,"down",230,428,1],[624,"up",230,428,1],[624,"action",0,true],[672,"down",230,428,1],[688,"up",230,428,1],[688,"down",230,428,1],[704,"up",230,428,1],[704,"down",230,428,1],[720,"up",230,428,1],[720,"down",230,428,1],[736,"up",230,428,1],[736,"down",230,428,1],[752,"up",230,428,1],[752,"down",230,428,1],[768,"up",230,428,1],[768,"down",230,428,1],[784,"up",230,428,1],[784,"down",122,428,1],[800,"up",122,428,1],[800,"down",122,428,1],[816,"up",122,428,1],[816,"down",122,428,1],[825,"up",122,428,1]]],[497,24,3,[[0,"action",0,true],[48,"down",230,428,1],[64,"up",230,428,1],[64,"down",230,428,1],[80,"up",230,428,1],[80,"down",230,428,1],[96,"up",230,428,1],[96,"down",230,428,1],[112,"up",230,428,1],[112,"down",122,428,1],[128,"up",122,428,1],[128,"down",122,428,1],[144,"up",122,428,1],[144,"down",122,428,1],[160,"up",122,428,1],[160,"action",0,true],[208,"down",230,428,1],[224,"up",230,428,1],[224,"down",230,428,1],[240,"up",230,428,1],[240,"down",230,428,1],[256,"up",230,428,1],[256,"down",230,428,1],[272,"up",230,428,1],[272,"down",230,428,1],[288,"up",230,428,1],[288,"down",86,428,1],[304,"up",86,428,1],[304,"down",86,428,1],[320,"up",86,428,1],[320,"down",86,428,1],[336,"up",86,428,1],[336,"down",86,428,1],[352,"up",86,428,1],[352,"action",0,true],[400,"down",230,428,1],[416,"up",230,428,1],[416,"down",230,428,1],[432,"up",230,428,1],[432,"down",230,428,1],[448,"up",230,428,1],[448,"down",230,428,1],[464,"up",230,428,1],[464,"down",230,428,1],[480,"up",230,428,1],[480,"down",230,428,1],[496,"up",230,428,1],[496,"down",158,428,1],[512,"up",158,428,1],[512,"down",158,428,1],[528,"up",158,428,1],[528,"down",158,428,1],[544,"up",158,428,1],[544,"action",0,true],[592,"down",230,428,1],[608,"up",230,428,1],[608,"down",230,428,1],[624,"up",230,428,1],[624,"down",230,428,1],[640,"up",230,428,1],[640,"down",230,428,1],[656,"up",230,428,1],[656,"down",230,428,1],[672,"up",230,428,1],[672,"down",338,428,1],[688,"up",338,428,1],[688,"down",338,428,1],[704,"up",338,428,1],[704,"down",338,428,1],[720,"up",338,428,1],[720,"action",0,true],[768,"down",230,428,1],[784,"up",230,428,1],[784,"down",230,428,1],[800,"up",230,428,1],[800,"down",230,428,1],[816,"up",230,428,1],[816,"down",230,428,1],[832,"up",230,428,1],[832,"down",230,428,1],[848,"up",230,428,1],[848,"down",302,428,1],[864,"up",302,428,1],[864,"down",302,428,1],[880,"up",302,428,1],[880,"down",302,428,1],[896,"up",302,428,1],[896,"action",0,true],[944,"down",230,428,1],[960,"up",230,428,1],[960,"down",230,428,1],[976,"up",230,428,1],[976,"down",230,428,1],[992,"up",230,428,1],[992,"down",230,428,1],[1008,"up",230,428,1],[1008,"down",230,428,1],[1024,"up",230,428,1],[1024,"down",122,428,1],[1040,"up",122,428,1],[1040,"down",122,428,1],[1056,"up",122,428,1],[1056,"down",122,428,1],[1072,"up",122,428,1],[1072,"action",0,true],[1120,"down",230,428,1],[1136,"up",230,428,1],[1136,"down",230,428,1],[1152,"up",230,428,1],[1152,"down",230,428,1],[1168,"up",230,428,1],[1168,"down",230,428,1],[1184,"up",230,428,1],[1184,"down",230,428,1],[1200,"up",230,428,1],[1200,"down",86,428,1],[1216,"up",86,428,1],[1216,"down",86,428,1],[1232,"up",86,428,1],[1232,"down",86,428,1],[1248,"up",86,428,1],[1248,"down",86,428,1],[1264,"up",86,428,1],[1264,"down",230,428,1],[1280,"up",230,428,1],[1280,"down",230,428,1],[1296,"up",230,428,1],[1296,"down",230,428,1],[1312,"up",230,428,1],[1312,"down",230,428,1],[1328,"up",230,428,1],[1328,"action",0,true],[1376,"down",230,428,1],[1392,"up",230,428,1],[1392,"down",230,428,1],[1408,"up",230,428,1],[1408,"down",230,428,1],[1424,"up",230,428,1],[1424,"down",230,428,1],[1440,"up",230,428,1],[1440,"down",230,428,1],[1456,"up",230,428,1],[1456,"down",230,428,1],[1472,"up",230,428,1],[1472,"down",230,428,1],[1488,"up",230,428,1],[1488,"down",230,428,1],[1504,"up",230,428,1],[1504,"down",230,428,1],[1520,"up",230,428,1],[1520,"down",230,428,1],[1536,"up",230,428,1],[1536,"down",338,428,1],[1552,"up",338,428,1],[1552,"down",338,428,1],[1568,"up",338,428,1],[1568,"down",338,428,1],[1584,"up",338,428,1],[1584,"down",338,428,1],[1592,"up",338,428,1]]],[497,25,3,[[0,"action",0,true],[48,"down",78,265,1],[48,"up",78,265,1],[48,"down",230,428,1],[64,"up",230,428,1],[64,"down",230,428,1],[80,"up",230,428,1],[80,"down",230,428,1],[96,"up",230,428,1],[96,"down",230,428,1],[112,"up",230,428,1],[112,"down",374,428,1],[128,"up",374,428,1],[128,"down",374,428,1],[144,"up",374,428,1],[144,"down",374,428,1],[160,"up",374,428,1],[160,"down",374,428,1],[176,"up",374,428,1],[278,"down",382,265,1],[278,"up",382,265,1],[312,"action",0,true],[360,"down",230,428,1],[376,"up",230,428,1],[376,"down",230,428,1],[392,"up",230,428,1],[392,"down",230,428,1],[408,"up",230,428,1],[408,"down",230,428,1],[424,"up",230,428,1],[424,"down",230,428,1],[440,"up",230,428,1],[440,"down",230,428,1],[456,"up",230,428,1],[456,"down",230,428,1],[472,"up",230,428,1],[472,"down",374,428,1],[488,"up",374,428,1],[488,"down",374,428,1],[504,"up",374,428,1],[504,"down",374,428,1],[520,"up",374,428,1],[520,"down",374,428,1],[536,"up",374,428,1],[536,"down",374,428,1],[552,"up",374,428,1],[552,"down",374,428,1],[568,"up",374,428,1],[568,"down",374,428,1],[584,"up",374,428,1],[584,"down",374,428,1],[600,"up",374,428,1],[600,"action",0,true],[648,"down",230,428,1],[664,"up",230,428,1],[664,"down",230,428,1],[680,"up",230,428,1],[680,"down",230,428,1],[696,"up",230,428,1],[696,"down",230,428,1],[712,"up",230,428,1],[712,"down",230,428,1],[728,"up",230,428,1],[728,"down",230,428,1],[744,"up",230,428,1],[744,"down",122,428,1],[760,"up",122,428,1],[760,"down",122,428,1],[776,"up",122,428,1],[776,"down",122,428,1],[792,"up",122,428,1],[792,"down",230,428,1],[808,"up",230,428,1],[808,"down",230,428,1],[824,"up",230,428,1],[824,"down",230,428,1],[840,"up",230,428,1],[840,"action",0,true],[888,"down",230,428,1],[904,"up",230,428,1],[904,"down",230,428,1],[920,"up",230,428,1],[920,"down",230,428,1],[936,"up",230,428,1],[936,"down",230,428,1],[952,"up",230,428,1],[952,"down",230,428,1],[968,"up",230,428,1],[968,"down",230,428,1],[984,"up",230,428,1],[984,"down",230,428,1],[1000,"up",230,428,1],[1000,"down",122,428,1],[1016,"up",122,428,1],[1016,"down",122,428,1],[1032,"up",122,428,1],[1032,"down",122,428,1],[1041,"up",122,428,1]]],[497,30,3,[[0,"action",0,true],[48,"down",382,265,1],[48,"up",382,265,1],[48,"down",230,428,1],[64,"up",230,428,1],[64,"down",230,428,1],[80,"up",230,428,1],[80,"down",230,428,1],[96,"up",230,428,1],[96,"down",230,428,1],[112,"up",230,428,1],[112,"down",122,428,1],[128,"up",122,428,1],[128,"down",122,428,1],[144,"up",122,428,1],[144,"down",122,428,1],[160,"up",122,428,1],[245,"down",78,265,1],[245,"up",78,265,1],[279,"down",382,265,1],[279,"up",382,265,1],[296,"down",78,265,1],[296,"up",78,265,1],[330,"down",382,265,1],[330,"up",382,265,1],[432,"down",78,265,1],[432,"up",78,265,1],[500,"action",0,true],[548,"down",230,428,1],[564,"up",230,428,1],[564,"down",230,428,1],[580,"up",230,428,1],[580,"down",230,428,1],[596,"up",230,428,1],[596,"down",230,428,1],[612,"up",230,428,1],[612,"down",230,428,1],[628,"up",230,428,1],[628,"down",230,428,1],[644,"up",230,428,1],[644,"down",230,428,1],[660,"up",230,428,1],[660,"down",230,428,1],[676,"up",230,428,1],[676,"down",230,428,1],[692,"up",230,428,1],[692,"down",86,428,1],[708,"up",86,428,1],[708,"down",86,428,1],[724,"up",86,428,1],[724,"down",86,428,1],[740,"up",86,428,1],[740,"down",86,428,1],[756,"up",86,428,1],[756,"action",0,true],[804,"down",230,428,1],[820,"up",230,428,1],[820,"down",230,428,1],[836,"up",230,428,1],[836,"down",230,428,1],[852,"up",230,428,1],[852,"down",230,428,1],[868,"up",230,428,1],[868,"down",230,428,1],[884,"up",230,428,1],[884,"down",230,428,1],[900,"up",230,428,1],[900,"down",158,428,1],[916,"up",158,428,1],[916,"down",158,428,1],[932,"up",158,428,1],[932,"down",158,428,1],[948,"up",158,428,1],[948,"action",0,true],[996,"down",230,428,1],[1012,"up",230,428,1],[1012,"down",230,428,1],[1028,"up",230,428,1],[1028,"down",230,428,1],[1044,"up",230,428,1],[1044,"down",230,428,1],[1060,"up",230,428,1],[1060,"down",230,428,1],[1076,"up",230,428,1],[1076,"down",338,428,1],[1092,"up",338,428,1],[1092,"down",338,428,1],[1108,"up",338,428,1],[1108,"down",338,428,1],[1124,"up",338,428,1],[1124,"action",0,true],[1172,"down",230,428,1],[1188,"up",230,428,1],[1188,"down",230,428,1],[1204,"up",230,428,1],[1204,"down",230,428,1],[1220,"up",230,428,1],[1220,"down",230,428,1],[1236,"up",230,428,1],[1236,"down",230,428,1],[1252,"up",230,428,1],[1252,"down",302,428,1],[1268,"up",302,428,1],[1268,"down",302,428,1],[1284,"up",302,428,1],[1284,"down",302,428,1],[1300,"up",302,428,1],[1300,"action",0,true],[1348,"down",230,428,1],[1364,"up",230,428,1],[1364,"down",230,428,1],[1380,"up",230,428,1],[1380,"down",230,428,1],[1396,"up",230,428,1],[1396,"down",230,428,1],[1412,"up",230,428,1],[1412,"down",230,428,1],[1428,"up",230,428,1],[1428,"down",122,428,1],[1444,"up",122,428,1],[1444,"down",122,428,1],[1460,"up",122,428,1],[1460,"down",122,428,1],[1476,"up",122,428,1],[1476,"action",0,true],[1524,"down",230,428,1],[1540,"up",230,428,1],[1540,"down",230,428,1],[1556,"up",230,428,1],[1556,"down",230,428,1],[1572,"up",230,428,1],[1572,"down",230,428,1],[1588,"up",230,428,1],[1588,"down",230,428,1],[1604,"up",230,428,1],[1604,"down",86,428,1],[1620,"up",86,428,1],[1620,"down",86,428,1],[1636,"up",86,428,1],[1636,"down",86,428,1],[1652,"up",86,428,1],[1652,"down",86,428,1],[1668,"up",86,428,1],[1668,"down",86,428,1],[1684,"up",86,428,1],[1684,"down",230,428,1],[1700,"up",230,428,1],[1700,"down",230,428,1],[1716,"up",230,428,1],[1716,"down",230,428,1],[1732,"up",230,428,1],[1732,"down",230,428,1],[1748,"up",230,428,1],[1748,"action",0,true],[1796,"down",230,428,1],[1812,"up",230,428,1],[1812,"down",230,428,1],[1828,"up",230,428,1],[1828,"down",230,428,1],[1844,"up",230,428,1],[1844,"down",230,428,1],[1860,"up",230,428,1],[1860,"down",230,428,1],[1876,"up",230,428,1],[1876,"down",230,428,1],[1892,"up",230,428,1],[1892,"down",230,428,1],[1908,"up",230,428,1],[1908,"down",230,428,1],[1924,"up",230,428,1],[1924,"down",230,428,1],[1940,"up",230,428,1],[1940,"down",338,428,1],[1956,"up",338,428,1],[1956,"down",338,428,1],[1972,"up",338,428,1],[1972,"down",338,428,1],[1981,"up",338,428,1]]],[501,0,3,[[0,"down",69,269,1],[0,"up",69,269,1]]],[501,11,3,[[0,"down",52.73003318171346,402.51120723814466,1],[0,"up",52.73003318171346,402.51120723814466,1],[270,"down",181.55094683184498,408.43832488720557,1],[270,"up",181.55094683184498,408.43832488720557,1],[540,"down",380.66838027613477,110.43802654731874,1],[540,"up",380.66838027613477,110.43802654731874,1],[810,"down",310.6328902981841,238.67315176736457,1],[810,"up",310.6328902981841,238.67315176736457,1],[1080,"down",185.573544681176,358.2212586188534,1],[1080,"up",185.573544681176,358.2212586188534,1]]],[501,17,3,[[0,"down",74.36692905145165,402.9719919689983,1],[0,"up",74.36692905145165,402.9719919689983,1],[270,"down",24.48343094103214,145.2469672425987,1],[270,"up",24.48343094103214,145.2469672425987,1],[540,"down",374.88938792266646,86.56406281712793,1],[540,"up",374.88938792266646,86.56406281712793,1],[810,"down",224.8594311901581,222.23409705331096,1],[810,"up",224.8594311901581,222.23409705331096,1],[1080,"down",253.8438096401375,347.38834536936594,1],[1080,"up",253.8438096401375,347.38834536936594,1]]],[501,19,3,[[0,"down",95.63177415120963,409.57403109682605,1],[0,"up",95.63177415120963,409.57403109682605,1],[270,"down",76.65405458155573,126.62171669754447,1],[270,"up",76.65405458155573,126.62171669754447,1],[540,"down",385.0266616034388,152.48176925081845,1],[540,"up",385.0266616034388,152.48176925081845,1],[810,"down",145.85611060502853,152.65686343996242,1],[810,"up",145.85611060502853,152.65686343996242,1],[1080,"down",16.004812849468067,273.0327648347774,1],[1080,"up",16.004812849468067,273.0327648347774,1],[1350,"down",400.4627595055243,391.0440393973183,1],[1350,"up",400.4627595055243,391.0440393973183,1],[1620,"down",266.0638100707968,400.1122793530809,1],[1620,"up",266.0638100707968,400.1122793530809,1]]],[501,24,3,[[0,"down",11.70903506165348,309.83091574984564,1],[0,"up",11.70903506165348,309.83091574984564,1],[270,"down",311.21636273637563,431.42844733932856,1],[270,"up",311.21636273637563,431.42844733932856,1],[540,"down",422.458114643347,311.1665297230457,1],[540,"up",422.458114643347,311.1665297230457,1],[810,"down",359.79510541601917,97.70949694104843,1],[810,"up",359.79510541601917,97.70949694104843,1],[1080,"down",181.29168631183137,62.43499855244532,1],[1080,"up",181.29168631183137,62.43499855244532,1],[1350,"down",36.41121681439661,199.9428043596721,1],[1350,"up",36.41121681439661,199.9428043596721,1]]],[501,25,3,[[0,"down",81,393.64960427396,1],[0,"up",81,393.64960427396,1],[270,"action",1,true],[270,"down",356,185.17417071387172,1],[270,"up",356,185.17417071387172,1],[540,"down",70.68277220483948,92.00155137347217,1],[540,"up",70.68277220483948,92.00155137347217,1],[810,"down",64.9906724882262,237.00012558218688,1],[810,"up",64.9906724882262,237.00012558218688,1],[1080,"action",1,true],[1080,"down",275.42558029164974,395.3400076987399,1],[1080,"up",275.42558029164974,395.3400076987399,1],[1350,"down",398.16807327610667,394.94883425988894,1],[1350,"up",398.16807327610667,394.94883425988894,1],[1620,"down",281.02177397729656,401.0713145793281,1],[1620,"up",281.02177397729656,401.0713145793281,1]]],[501,30,3,[[0,"down",49.588095894616245,349.15540568419055,1],[0,"up",49.588095894616245,349.15540568419055,1],[270,"action",1,true],[270,"down",322,137.27010971307755,1],[270,"up",322,137.27010971307755,1],[540,"down",347.351045090866,426.47328525101534,1],[540,"up",347.351045090866,426.47328525101534,1],[810,"down",355.149640432801,262.706033998121,1],[810,"up",355.149640432801,262.706033998121,1],[1080,"down",176.0503033455625,432.45911787810184,1],[1080,"up",176.0503033455625,432.45911787810184,1],[1350,"down",100.18258573551145,393.16441901679195,1],[1350,"up",100.18258573551145,393.16441901679195,1],[1620,"action",1,true],[1620,"down",69.19510244936126,162.67351920860278,1],[1620,"up",69.19510244936126,162.67351920860278,1],[1890,"down",35.75454478641385,155.62957487661242,1],[1890,"up",35.75454478641385,155.62957487661242,1]]],[503,0,2,[[0,"down",230,265,1],[0,"up",230,265,1],[0,"action",0,true],[6,"down",230,265,1],[6,"up",230,265,1],[6,"action",0,true],[12,"down",230,265,1],[12,"up",230,265,1],[12,"action",0,true],[18,"down",230,475,1],[18,"up",230,475,1],[18,"action",0,true],[858,"action",1,true],[1698,"action",0,true]]],[503,11,3,[[0,"down",202,251,1],[0,"up",202,251,1],[0,"action",0,true],[6,"down",202,251,1],[6,"up",202,251,1],[6,"action",0,true],[12,"down",202,251,1],[12,"up",202,251,1],[12,"action",0,true],[18,"down",230.83531728200614,475,1],[18,"up",230.83531728200614,475,1],[18,"action",0,true],[858,"action",1,true],[1698,"action",0,true]]],[503,17,2,[[0,"down",234,261,1],[0,"up",234,261,1],[0,"action",0,true],[6,"down",234,261,1],[6,"up",234,261,1],[6,"action",0,true],[12,"down",234,261,1],[12,"up",234,261,1],[12,"action",0,true],[18,"down",247.24048608751036,475,1],[18,"up",247.24048608751036,475,1],[18,"action",0,true],[858,"action",1,true],[1698,"action",0,true]]],[503,19,3,[[0,"down",204.5616689848773,265.7936016162216,1],[0,"up",204.5616689848773,265.7936016162216,1],[0,"action",0,true],[6,"down",191.66331135784066,237.78718427572682,1],[6,"up",191.66331135784066,237.78718427572682,1],[6,"action",0,true],[12,"down",217.15311550420844,255.13644726597263,1],[12,"up",217.15311550420844,255.13644726597263,1],[12,"action",0,true],[18,"down",82.6119553502649,475,1],[18,"up",82.6119553502649,475,1],[18,"action",0,true],[858,"action",1,true],[1698,"action",0,true],[1698,"down",191.22080583048702,261.8240844489515,1],[1698,"up",191.22080583048702,261.8240844489515,1],[1698,"action",0,true],[1704,"down",205.14123850026843,234.3113856352949,1],[1704,"up",205.14123850026843,234.3113856352949,1],[1704,"action",0,true],[1710,"down",207.39581028445383,265.06270996116507,1],[1710,"up",207.39581028445383,265.06270996116507,1],[1710,"action",0,true],[1716,"action",1,true],[1716,"down",84.28947526914999,475,1],[1716,"up",84.28947526914999,475,1],[1716,"action",0,true],[2556,"action",1,true],[3396,"action",0,true],[3396,"down",186.03742192373412,248.90633590206323,1],[3396,"up",186.03742192373412,248.90633590206323,1],[3396,"action",0,true],[3402,"down",216.24193897112426,242.70841756936312,1],[3402,"up",216.24193897112426,242.70841756936312,1],[3402,"action",0,true],[3408,"down",193.5550634152193,263.58981405608745,1],[3408,"up",193.5550634152193,263.58981405608745,1],[3408,"action",0,true],[3414,"down",105.14959331322461,475,1],[3414,"up",105.14959331322461,475,1],[3414,"action",0,true],[4254,"action",1,true],[5094,"action",0,true]]],[503,24,1,[[0,"down",232,261,1],[0,"up",232,261,1],[0,"action",0,true],[6,"down",232,261,1],[6,"up",232,261,1],[6,"action",0,true],[12,"down",232,261,1],[12,"up",232,261,1],[12,"action",0,true],[18,"action",1,true],[18,"down",374.77793177077547,475,1],[18,"up",374.77793177077547,475,1],[18,"action",0,true],[858,"action",1,true],[1698,"action",0,true],[1698,"down",232,261,1],[1698,"up",232,261,1],[1698,"action",0,true],[1704,"down",232,261,1],[1704,"up",232,261,1],[1704,"action",0,true],[1710,"down",232,261,1],[1710,"up",232,261,1],[1710,"action",0,true],[1716,"down",369.5436580614187,475,1],[1716,"up",369.5436580614187,475,1],[1716,"action",0,true],[2556,"action",1,true],[3396,"action",0,true],[3396,"down",232,261,1],[3396,"up",232,261,1],[3396,"action",0,true],[3402,"down",232,261,1],[3402,"up",232,261,1],[3402,"action",0,true],[3408,"down",232,261,1],[3408,"up",232,261,1],[3408,"action",0,true],[3414,"down",358.7190933288075,475,1],[3414,"up",358.7190933288075,475,1],[3414,"action",0,true],[4254,"action",1,true],[5094,"action",0,true]]]];
test('八款动作首尾关、番外和进阶输入回放', () => {
  assert.equal(traces.length, 52);
  for (const [n, index, want, tape] of traces) {
    let code = get(n),
      start = code.indexOf('const ink ='),
      end = code.lastIndexOf('boot(window.BooplandFeed');
    assert(start > 0 && end > start, n);
    const model = new Function(
      'lv',
      'tour',
      'quest',
      'let shuffle=0,keys=new Set(),now=0,result,reduced={matches:false},W=460,H=530;const t=k=>k,put=()=>{},spark=()=>{},complete=(points,stars)=>result=stars;' +
        code.slice(start, end) +
        ';const g=create(lv,false);return {g,step(){now+=1/120;g.update(1/120)},score:()=>result}',
    );
    const tour = Math.max(0, index - 11),
      quest = Math.max(0, index - 18),
      game = model(
        quest ? ((quest - 1) % 6) + 5 : tour ? Math.min(11, 1 + tour + Math.floor(tour / 2)) : index,
        tour,
        quest,
      );
    let tick = 0;
    for (let [at, k, ...args] of tape) {
      while (tick < at && game.score() == null) {
        game.step();
        tick++;
      }
      if (game.score() == null) game.g[k]?.(...args);
    }
    while (game.score() == null && tick++ < 120 * 140) game.step();
    assert.equal(game.score(), want, n + ' stage ' + index);
  }
});
