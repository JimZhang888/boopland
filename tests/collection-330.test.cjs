// node --test tests/collection-330.test.cjs
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function load(slug, ...files) {
  const scope = vm.createContext({});
  scope.window = scope;
  for (const file of files) {
    const filename = 'games/' + slug + '/' + file + '.js';
    vm.runInContext(read(filename), scope, { filename });
  }
  return scope;
}

test('collection 330 • playable entries, localized cards and matching startup counts', () => {
  const window = {};
  vm.runInNewContext(read('gamelist.js'), { window });
  const items = window.GAME_LIST.filter(g => g.searchAliases?.includes('噗通330'));
  assert.equal(items.length, 10);
  assert.equal(new Set(items.map(g => g.path)).size, items.length);
  for (const item of items) {
    assert.match(item.path, /^\.\/games\/[a-z0-9-]+\/index\.html$/);
    const html = read(item.path);
    assert.equal(path.dirname(item.cover), path.dirname(item.path));
    assert(fs.statSync(path.join(root, item.cover)).size > 0, item.title);
    for (const lang of ['en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it']) {
      const entry = item.locales[lang];
      assert(entry?.title.trim() && entry.description.trim(), item.title + ' ' + lang);
      const matches = window.GAME_LIST.filter(g => g.locales?.[lang]?.title === entry.title);
      assert.equal(matches.length, 1, lang + ' title already in use: ' + entry.title);
    }
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc=["']([^"']+)["'][^>]*>/gi)];
    assert.match(scripts[0][1], /^\.\.\/\.\.\/game-loader\.js\b/);
    const sync = scripts.slice(1).filter(([s, url]) => !/\basync\b/.test(s) && !url.includes('analytics.js'));
    assert.equal(Number(scripts[0][0].match(/data-scripts=["']?(\d+)/)?.[1]), sync.length, item.title);
    for (const lib of ['i18n.js', 'analytics.js']) {
      assert.equal(scripts.filter(([,url]) => url.split('?')[0] === '../../' + lib).length, 1);
    }
    for (const [, url] of scripts) {
      assert(fs.existsSync(path.join(root, path.dirname(item.path), url.split('?')[0])), url);
    }
    assert.match(html, /href=["']\.\.\/\.\.\/games\.html/);
  }
});

test('321 • each hint shortens a legal route, with no invented or lost rain', t => {
  const { KittenRain: rain, KittenLevels: levels } = load('kitten-umbrella', 'rain', 'levels');
  const sum = amounts => amounts.reduce((a,b) => a+b, 0);
  for (const level of levels) {
    const rows = rain.copy(level.start);
    const dirs = rain.directions(level);
    let remaining = Infinity;
    for (;;) {
      assert(rain.valid(level, rows));
      const state = rain.simulate(level, rows, true);
      assert.equal(sum(state.water), sum(level.rain));
      for (const flow of state.flows) assert.equal(flow.left + flow.right, sum(flow.incoming));
      const hint = rain.hint(level, rows, 0);
      if (state.ok) {
        assert.equal(hint, null);
        assert.equal(state.lost, 0);
        for (const x of level.cats) assert.equal(state.water[x], 0);
        for (const [x, quota] of level.pots) assert.equal(state.water[x], quota);
        break;
      }
      assert(hint && hint.cost < remaining);
      remaining = hint.cost;
      const u = rows[hint.i];
      if (hint.action === 'tilt') u.d = dirs[(dirs.indexOf(u.d)+1) % dirs.length];
      else u.x += hint.action === 'left' ? -1 : 1;
    }
  }
  const first = levels[0];
  assert.equal(rain.solutions(first).length, 1);
  assert(rain.simulate(first, [{x: 4, d: 1}]).ok);
  t.diagnostic(levels.length + ' rain puzzles');
});

test('321 • every precomputed hint target is the sole winning layout', () => {
  const { KittenRain: rain, KittenLevels: levels } = load('kitten-umbrella', 'rain', 'levels');
  for (const level of levels) {
    assert(rain.valid(level, level.target));
    const solutions = rain.solutions(level);
    assert.equal(solutions.length, 1);
    assert.deepEqual(level.target, solutions[0]);
  }
});

test('322 • play each batch without reusing stones, reject mistimed and excess picks', () => {
  const { Pebbles: p } = load('five-pebbles', 'round');
  for (let id = 0; id < p.total; id++) {
    const book = p.newBook(id);
    let i = 0;
    for (const count of p.levels[id][0]) {
      assert.equal(p.press(book), 'toss');
      const {length, ideal} = p.spec('tour', book.tour);
      for (let j = 0; j < i; j++) assert.equal(p.take(book, j), undefined);
      for (let j = 0; j < Math.abs(count); j++) {
        assert.equal(p.take(book, i), 'pick');
        assert.equal(p.take(book, i++), undefined);
      }
      if (count < 0) assert.equal(p.flip(book), 'flip');
      p.advance(book, length * ideal);
      assert.equal(p.press(book), 'hit');
    }
    assert(book.records[id] > 0 && book.medals & (1 << id));
  }
  const early = p.newBook(), late = p.newBook(), extra = p.newBook();
  for (const book of [early, late, extra]) p.press(book);
  assert.equal(p.press(early), 'early');
  assert.equal(p.advance(late, 10000), 'late');
  p.take(extra, 0);
  assert.equal(p.take(extra, 1), 'extra');
});

test('323 • check every fox walk in the two original line puzzles', () => {
  const { Burrows: fox } = load('fox-burrows', 'puzzles');
  for (const level of fox.levels) {
    const plan = fox.solve(level);
    assert.equal(plan.length, level.cap);
    assert.equal(fox.history(level, plan).at(-1), 0);
    const misses = Array(level.cap).fill(0);
    const path = fox.witness(level, misses);
    if (path) misses.forEach((k,t) => {
      assert.notEqual(path[t], k);
      assert(level.moves[t % level.moves.length][path[t]] & (1 << path[t+1]));
    });
  }
  for (const [n, limit, total] of [[5,6,72], [6,8,338]]) {
    const level = fox.graph(Array.from({length:n}, (_, i) => [i,0]), '123456'.slice(0,n));
    const plan = fox.solve(level);
    assert.equal(plan.length, limit);
    assert.equal(fox.witness(level, plan), null);
    let walks = 0;
    function visit(i, t, seen) {
      if (i < 0 || i >= n) return;
      const caught = seen || plan[t] === i;
      if (t + 1 === limit) {
        walks++;
        assert(caught);
      } else {
        visit(i-1, t+1, caught);
        visit(i+1, t+1, caught);
      }
    }
    for (let i = 0; i < n; i++) visit(i, 0, false);
    assert.equal(walks, total);
    const attempts = plan.slice(0,-1);
    const path = fox.witness(level, attempts);
    assert(path);
    attempts.forEach((id, i) => {
      assert.notEqual(path[i], id);
      assert.equal(Math.abs(path[i+1] - path[i]), 1);
    });
  }
});

test('323 • each suggested check predicts the actual remaining dens, including the final capture', () => {
  const { Burrows: fox } = load('fox-burrows', 'puzzles');
  for (const level of fox.levels) {
    const checks = [];
    let possible = new Set(level.points.keys());
    for (let turn = 0; turn < level.cap; turn++) {
      const advice = fox.hint(level, checks);
      assert.equal(advice.at, turn);
      possible.delete(advice.next);
      const exits = level.moves[turn % level.moves.length];
      possible = new Set([...possible].flatMap(i => Array.from(fox.bits(exits[i]))));
      assert.equal(advice.remaining, possible.size);
      assert.equal(advice.remaining === 0, turn === level.cap - 1);
      checks.push(advice.next);
    }
  }
});

test('324 • the minimum cuts drop every yellow piece and conserve all ladybugs', () => {
  const { SilkLeaf } = load('silkworm-leaf', 'leaf', 'levels');
  assert(SilkLeaf.levels.length > 1);
  for (const b of SilkLeaf.levels) {
    const {limit, start: map} = b;
    const solution = b.solve(b.start, limit);
    assert(solution, map);
    assert.equal(b.solve(b.start, limit - 1), null, map);
    assert.equal(b.bite(b.start, b.stem), null);
    let state = b.start, fed = 0;
    for (const move of solution) {
      assert.equal(state[move], 'g');
      const turn = b.bite(state, move);
      assert(!turn.lost);
      assert.equal(b.count(turn.next, 'R'), b.bugs);
      assert.equal(b.count(turn.next, '.') - b.count(state, '.'), 1 + turn.falling.flat().length);
      fed += turn.fed;
      state = turn.next;
    }
    assert.equal(fed, b.gold);
    assert.equal(b.outcome(state, limit), 'won');
  }
  // A diagonal contact cannot rescue a ladybug, even if it falls with the final food.
  const b = SilkLeaf.design(['SgY', '.R.'], 1);
  const fall = b.bite(b.start, 1);
  assert.equal(fall.fed, 1);
  assert.equal(b.outcome(fall.next, 1), 'lost');
});

test('325 • hop every route in both directions, keeping screen left and right on the return', () => {
  const { Hop } = load('chalk-hopscotch', 'course');
  assert.equal(Hop.courses[0].way.length, 11);
  for (const c of Hop.courses) {
    assert(c.bags.length);
    for (const bag of c.bags) {
      const r = Hop.round(c.id, bag);
      let pickups = 0;
      for (let k = 0; k < c.way.length; k++) {
        const row = c.rows[Math.min(k, c.way.length - 1 - k)];
        const blocked = row.cells.indexOf(bag);
        const need = blocked === 0 ? 'right' : blocked === 1 ? 'left'
          : row.cells.length === 2 ? 'both' : 'one';
        const wrong = {...r};
        Hop.land(wrong, need === 'both' ? 'left' : 'both');
        assert.equal(wrong.phase, 'lost');
        const move = Hop.land(r, need === 'one' ? 'left' : need);
        assert.equal(move.need, need);
        if (move.pickup) {
          assert(move.back && move.blocked);
          pickups++;
        }
        assert(Hop.valid(r));
      }
      assert.equal(pickups, 1);
      assert.equal(r.phase, 'won');
      assert.equal(Hop.winner({...r, ms: 5010}, {...r, ms: 5000}), 2);
    }
  }
});

test('326 • deliver each order in both speeds and settle for one full second', () => {
  const { ConePhysics: game } = load('wobble-cone', 'engine');
  for (const [id, order] of game.orders.entries()) {
    for (const slow of [false, true]) {
      const s = game.fresh(id, false, slow);
      const stride = 155 * game.STEP * (slow ? .7 : 1);
      let stable = 0;
      for (let i = 0; i < 5000 && s.phase !== 'win' && s.phase !== 'lost'; i++) {
        const goal = s.phase === 'serve' ? order.plate : s.lane;
        game.move(s, s.target + game.clamp(goal - s.target, -stride, stride));
        game.step(s);
        assert(Number.isFinite(game.tip(s)));
        stable = Math.max(stable, s.settle);
      }
      assert.equal(s.phase, 'win', 'order ' + (id + 1) + ' ' + s.reason);
      assert(stable >= 1-1e-8);
      assert.equal(s.k, order.flavours.length);
      assert.equal(s.mark, order.bumps.length);
    }
  }
  const idle = game.fresh();
  game.move(idle, idle.x);
  for (let i=0; i<600; i++) game.step(idle);
  assert.equal(idle.phase, 'lost');
});

test('327 • independently score every reachable turn of the three-by-three opener', () => {
  const { position, rank, puzzle, total } = load('acorn-duel', 'engine').AcornDuel;
  for (let id = 0; id < total; id++) {
    const p = puzzle(id);
    const top = rank(position(p.piles, p.start));
    assert(top.exact && top.choices[0].margin > 0);
  }
  const piles = [6,1,5, 1,5,2, 1,6,1];
  function visit(moves) {
    const board = position(piles, 1, moves);
    const vertical = moves.length % 2;
    const last = moves.at(-1) ?? 4;
    const legal = piles.flatMap((_, i) => {
      const aligned = vertical ? i % 3 === last % 3 : Math.floor(i/3) === Math.floor(last/3);
      return aligned && !moves.includes(i) ? [i] : [];
    });
    assert.deepEqual([...board.options], legal);
    const margins = legal.map(i => piles[i] - visit([...moves, i]));
    const best = rank(board);
    assert(best.exact);
    for (const {i, margin} of best.choices) assert.equal(margin, margins[legal.indexOf(i)]);
    if (!moves.length) assert.deepEqual(margins, [-2,-2,2]);
    return margins.length ? Math.max(...margins) : 0;
  }
  assert.equal(visit([]), 2);
  const end = position(piles, 1, [5,8,7,4,3,6]);
  assert.deepEqual([...end.score], [9,7]);
  assert.equal(end.options.length, 0);
  assert.throws(() => position(piles, 1, [5,5]));
});

test('328 • a unique three-move win in each original puzzle, including the capture trap', () => {
  const { FlipRules: r, FlipLevels: puzzles } = load('cat-mouse-flip', 'rules', 'levels');
  for (const [limit, board] of [...puzzles.levels, ...puzzles.calendar]) {
    const turns = r.solve(board, 1, 2*limit-1);
    assert.equal(turns[0].score, 1);
    assert.equal(turns.filter(m => m.score > 0).length, 1);
  }
  const cases = [
    [[0,0,-2,2,-1,0,0,3,0,0,1,0,0,0,0], 10,6],
    [[0,0,0,0,2,0,1,3,-2,0,0,0,0,0,-1], 6,12],
    [[0,0,1,0,-1,0,0,3,0,0,0,2,0,0,-2], 2,8]
  ];
  for (const [a, i, j] of cases) {
    const moves = r.solve(a, 1, 5);
    assert.equal(moves.filter(m => m.score > 0).length, 1);
    assert.equal(moves[0].score, 1);
    assert.deepEqual([moves[0].i, moves[0].j], [i, j]);
    assert.equal(moves[0].b[j], 2);
    assert.equal(moves[0].b[i], 0);
    assert.equal(a[i], 1);
    for (const reply of r.moves(moves[0].b, -1)) {
      assert(!reply.reason);
      assert(r.solve(reply.b, 1, 3)[0].score > 0);
    }
  }
  const opener = cases[0][0];
  const trap = r.solve(opener, 1, 5).find(m => m.i === 3 && m.j === 4);
  assert.equal(trap.hit, -1);
  assert.equal(trap.b[4], 1);
  assert(trap.score < 0);
  const key = r.key(trap.b, -1);
  assert.equal(r.result(trap, [key, key]).reason, 'repeat');
});

test('329 • the original jelly board takes six turns, with no lost cells or split groups', () => {
  const { Cling } = load('jelly-cling', 'engine', 'levels');
  function solve(board) {
    const search = board.analyze();
    let step = search.next();
    while (!step.done) step = search.next();
    return step.value;
  }
  for (const {target, rows} of Cling.levels) {
    const board = Cling.create(rows);
    const graph = solve(board);
    let s = board.start;
    assert.equal(graph.get(s).distance, target);
    for (let d = target; d > 0; d--) {
      s = board.step(s, graph.get(s).dir);
      assert.equal(graph.get(s).distance, d-1);
    }
    assert.equal(board.groups(s).length, board.colors.length);
  }
  const b = Cling.create(['a..#.', 'b#.a.', 'a...#', '...b.']);
  const graph = solve(b);
  assert.equal(graph.get(b.start).distance, 6);
  const cells = state => [...state].sort().join('');
  for (const [state, node] of graph) {
    assert.equal(cells(state), cells(b.start));
    const count = b.groups(state).length;
    for (let d = 0; d < 4; d++) {
      const next = b.step(state, d);
      assert(b.groups(next).length <= count);
      assert.equal(cells(next), cells(state));
    }
    if (node.distance && Number.isFinite(node.distance)) {
      assert.equal(graph.get(b.step(state, node.dir)).distance, node.distance - 1);
    }
  }
  const end = [2,1,2,3,3,0].reduce((s,d) => b.step(s,d), b.start);
  assert.equal(b.groups(end).length, 2);
});

test('330 • drop, comb, swirl and replay a bookmark without mutating the saved version', () => {
  const m = vm.runInContext('Marbling', load('water-marbling', 'ink'));
  const sequence = [
    {m:0, p:[120,80], b:0, c:1, s:1, d:1},
    {m:0, p:[120,80], b:0, c:2, s:0, d:1},
    {m:1, p:[112,43,119,75,125,96,154,160], b:0, c:2, s:1, d:1},
    {m:2, p:[124,80], b:0, c:3, s:1, d:-1}
  ];
  const paper = m.base(m.blank);
  assert.equal(paper.films.length, 0);
  m.apply(paper, sequence[0]);
  const saved = m.copy(paper);
  const radius = f => Math.hypot(f.points[0]-120, f.points[1]-80);
  const original = radius(saved.films[0]);
  m.apply(paper, sequence[1]);
  assert(Math.abs(radius(paper.films[0]) - Math.hypot(original, m.radii[0])) < .01);
  for (const action of sequence.slice(2)) m.apply(paper, action);
  const replay = m.base(m.blank);
  for (const action of sequence) m.apply(replay, action);
  for (const [i, film] of paper.films.entries()) {
    assert(film.points.every(Number.isFinite));
    assert.deepEqual(film.points, replay.films[i].points);
  }
  assert.equal(radius(saved.films[0]), original);
  assert.equal(saved.films.length, 1);
});

