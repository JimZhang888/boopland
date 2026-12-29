'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const load = (id, ...files) => {
  const ctx = vm.createContext({ console });
  ctx.window = ctx;
  for (const f of files) vm.runInContext(read('games/' + id + '/' + f + '.js'), ctx, { filename: f + '.js' });
  return ctx;
};
function soft(id) {
  let game;
  const ui = {
    rand: n => Math.floor(n / 2),
    collect() {},
    gain(v) {
      assert(Number.isFinite(v));
    },
    tell() {},
    burst() {},
    t: k => k,
  };
  new Function('softPlay', read('games/' + id + '/game.js'))(factory => (game = factory(ui)));
  const s = game.init(),
    settle = () => {
      let guard = 0;
      while (game.active(s)) {
        assert(++guard < 900);
        game.step(s, 1 / 60);
        assert(game.valid(JSON.parse(JSON.stringify(s))));
      }
    };
  return { game, s, settle };
}
function folio(slug) {
  const stub = new Proxy(function () {}, {
    get(a, k) {
      return k === 'clientHeight' || k === 'scrollHeight'
        ? 200
        : k === 'width'
          ? 840
          : k === 'globalAlpha'
            ? 1
            : stub;
    },
    apply() {
      return stub;
    },
  });
  const ctx = vm.createContext({
    console,
    Path2D: stub,
    window: stub,
    document: stub,
    localStorage: stub,
    ResizeObserver: class {
      observe() {}
    },
    requestAnimationFrame: stub,
    matchMedia: () => ({ matches: true }),
    BooplandI18n: { languages: [{ code: 'zh-CN' }], register() {}, t: k => k },
    assert,
  });
  for (const f of [
    'games/' + slug + '/words.js',
    'assets/folio/ink.js',
    'assets/folio/stage.js',
    'games/' + slug + '/play.js',
  ])
    vm.runInContext(read(f), ctx, { filename: f });
  return code => vm.runInContext(code, ctx);
}
test('core-digger · Bent bits redirect the shaft and its preview, even through a second bend', () => {
  const { game, s, settle } = soft('core-digger');
  const p = { x: 104, y: 86 };
  s.a.fill(0);
  s.a[1] = 10;
  s.a[8] = 9;
  s.a[13] = 7;
  assert.equal(game.preview(s, p), 'danger');
  game.tap(s, p.x, p.y);
  assert.deepEqual(s.waves, [[1], [8], [13]]);
  settle();
  assert.equal(s.wakes, 1);
  assert.equal(s.depth, 2);
  assert.equal(s.a[7], 0);
  s.a.fill(0);
  s.a[1] = 10;
  s.a[7] = 7;
  assert.equal(game.preview(s, p), 'bend');
  game.tap(s, p.x, p.y);
  settle();
  assert.equal(s.safe, 1);
  assert.equal(s.wakes, 1);
  assert.equal(s.depth, 7);
});
test('spore-grove · A pair yields one stored cutting. Swaps preserve it and planting spends it.', () => {
  const { game, s, settle } = soft('spore-grove');
  s.a.fill(-1);
  s.a[0] = 6;
  s.a[1] = 6;
  assert.equal(game.preview(s, { x: 43, y: 100 }), 'saveSeed');
  game.tap(s, 43, 100);
  settle();
  assert.equal(s.cutting, 6);
  for (const k of [0, 1, 2, 6]) {
    game.action(s);
    assert.equal(s.seed, k);
  }
  game.tap(s, 43, 100);
  assert.equal(s.a[0], 6);
  assert.equal(s.cutting, null);
  assert.equal(s.seed, 0);
  settle();
  s.a.fill(-1);
  s.a[0] = 8;
  game.tap(s, 43, 100);
  settle();
  assert.equal(s.cutting, null);
  assert(!game.valid({ ...s, seed: 7 }));
});
test('pup-school · Backwards signals, film advance, and all twelve tests are playable without waiting for photos', () => {
  folio('pup-school')(`
    for(let level=0;level<12;level++){
      reset(level);
      if(level===4)assert.equal(s.backward[0],true);
      draw();
      for(let i=0;i<s.goal.length;i++){
        for(let move of s.goal[i]){
          for(let n=0;n<6&&s.roll.indexOf(move)>2;n++)G.down(210,200);
          assert(s.roll.indexOf(move)<3);
          G.down(76+134*s.roll.indexOf(move),388);
        }
        G.act('switch');
      }
      G.act('run');
      for(let k=0;k<700&&!finished;k++)tick(1/60);
      assert(finished?.ok);
      assert.equal(s.errors,0);
    }
  `);
});

test('kitten-umbrella · Every tailwind puzzle requires a right split and has one legal solution', () => {
  const { KittenWind, KittenRain: r, KittenLevels } = load('kitten-umbrella', 'levels', 'rain');
  assert.equal(KittenLevels.length, 30);
  assert.equal(KittenWind.length, 15);
  for (const l of KittenWind) {
    assert(!r.simulate(l, l.start).ok);
    assert(!r.simulate({ ...l, wind: false }, l.target).ok);
    const solutions = r.solutions(l);
    assert.equal(solutions.length, 1);
    assert.deepEqual(solutions[0], l.target);
    const rows = r.copy(l.start);
    for (let step = 0; step < 50; step++) {
      const h = r.hint(l, rows, 0);
      if (!h) break;
      const row = rows[h.i];
      if (h.action === 'tilt') row.d = ((row.d + 2) % 3) - 1;
      else row.x += h.action === 'left' ? -1 : 1;
    }
    const { ok, water } = r.simulate(l, rows, true);
    assert(ok);
    assert.equal(
      water.reduce((a, b) => a + b),
      l.rain.reduce((a, b) => a + b)
    );
  }
});
test('silkworm-leaf · All two-stem leaves require the stated bites. Both anchors and all ladybugs survive.', () => {
  const { SilkLeaf: g } = load('silkworm-leaf', 'leaf', 'levels');
  assert.equal(g.twins.length, 12);
  for (const l of g.twins) {
    assert.equal(l.stems.length, 2);
    const path = l.solve(l.start, l.limit);
    assert.equal(l.solve(l.start, l.limit - 1), null);
    assert.equal(path.length, l.limit);
    let state = l.start;
    for (const i of path) {
      const move = l.bite(state, i);
      assert(!move.lost);
      state = move.next;
      assert.equal(l.count(state, 'S'), 2);
    }
    assert.equal(l.outcome(state, path.length), 'won');
  }
  const b = g.design(['SgYgS'], 2),
    cut = b.bite(b.start, 1);
  assert.equal(cut.fed, 0);
  assert.equal(b.bite(cut.next, 3).fed, 1);
});
test('little-fix · 200 fresh gear trains have an anchor, solvable dials and recoverable drafts', () => {
  const ctx = load('little-fix', 'orders'),
    g = vm.runInContext('Workshop', ctx);
  for (const base of g.orders) {
    let prev = base;
    for (let i = 1; i <= 20; i++) {
      const l = g.variant(base.i, i),
        s = g.fresh(l);
      assert.notDeepEqual(l.cracks, prev.cracks);
      assert(l.cracks.length < l.teeth.length);
      assert.deepEqual(g.restore(g.variant(base.i, s.variant), s), s);
      assert(g.fault(l, s) >= 0);
      for (const k of l.cracks) s.parts[k] = l.teeth[k];
      assert.equal(g.fault(l, s), -1);
      if (s.dials.length) {
        assert(s.dials.some(Boolean));
        const turns = g.solve(s.dials);
        turns.forEach((n, j) => (s.dials = g.spin(s.dials, j, n)));
        assert(s.dials.every(v => v === 0));
      }
      prev = l;
    }
    assert.equal(g.variant(base.i, -1), base);
  }
});
const engine = slug => require(path.join(root, 'games', slug, 'engine.js'));
test('spider-solitaire · A mixed run needs a spare, each transfer counts and the deal survives replay', () => {
  const E = engine('spider-solitaire');
  let s = E.newGame(2, 5);
  const actions = [
    [0, 5, 4],
    [5, 4, 6],
    [6, 4, 8],
    [5, 3, 1],
    [4, 4, 5],
    [5, 2, 2],
    [6, 3, 4],
    [9, 4, 2],
    [9, 3, 2],
    [1, 5, 2],
    [0, 4, 4],
    [3, 5, 0],
    [3, 4, 7],
    [5, 1, 3],
    [6, 2, 7],
    [6, 1, 8],
    [5, 0, 1],
  ].map(([from, start, to]) => ({ type: 'move', from, start, to }));
  for (const a of actions) s = E.apply(s, a);
  const steps = E.relay(s, 2, 9, 4);
  assert.equal(steps.length, 3);
  assert(!E.canMove(s, 2, 9, 4));
  assert.equal(E.relay(s, 2, 9, 5).length, 0, 'an empty destination cannot be a spare');
  const relay = { type: 'relay', from: 2, start: 9, to: 4 };
  const next = E.apply(s, relay);
  assert.equal(next.moves, s.moves + 3);
  assert.deepEqual(
    next,
    steps.reduce((board, a) => E.apply(board, a), s)
  );
  const restored = E.restore({ version: 1, difficulty: 2, seed: 5, actions: [...actions, relay] });
  assert.deepEqual(restored.state, next);
  assert.deepEqual(restored.history.at(-1), s);
  assert.equal(restored.actions.at(-1).type, 'relay');

  const b = E.newGame(4, 50);
  b.columns[0] = [8, 7, 6, 5].map((rank, suit) => ({ faceUp: true, rank, suit }));
  b.columns[1] = [{ rank: 9, suit: 0, faceUp: true }];
  b.columns[2] = [];
  assert.equal(E.relay(b, 0, 0, 1).length, 0);
  b.columns[3] = [];
  const d = E.apply(b, { type: 'relay', from: 0, start: 0, to: 1 });
  assert.deepEqual(
    d.columns[1].map(c => c.rank),
    [9, 8, 7, 6, 5]
  );
  assert(!d.columns[2].length && !d.columns[3].length);
});
test('paper-metro · One-way circular service follows the drawn route and conserves every rider', () => {
  const M = engine('paper-metro');
  const g = new M({ seed: 4, calm: true });
  g.arrivalTimer = g.stationTimer = 1e9;
  for (const route of [
    [0, 1, 0],
    [0, 1, 3, 1],
    [0, 1, 0, 2, 0],
  ])
    assert(!g.setRoute(0, route));
  assert(g.setRoute(0, [0, 1, 3, 0]));
  assert(g.toward('square', 0, 1));
  assert.equal(g.distanceTo('square')[0], g.edgeTime(0, 1) + g.edgeTime(1, 3));
  g.spawnPassenger(0, 'square');
  g.spawnPassenger(3, 'triangle');
  const train = g.lines[0].trains[0];
  const seen = [0];
  for (let t = 0; t < 600; t++) {
    g.tick(0.05);
    if (seen.at(-1) !== train.index) seen.push(train.index);
    assert.equal(train.dir, 1);
    assert.equal(g.score + train.load.length + g.stations.reduce((n, s) => n + s.queue.length, 0), 2);
  }
  assert.deepEqual(seen.slice(0, 5), [0, 1, 2, 0, 1]);
  assert.equal(g.score, 2);
});
test('paper-juggler · Encore requires the requested throw, changes routines after the ring joins and resets on a miss', () => {
  const Act = engine('paper-juggler');
  const a = new Act('encore');
  const seen = new Set();
  for (let f = 0; f < 60 * 80 && a.catches < 70; f++) {
    a.advance(1 / 60);
    for (const b of a.balls) {
      if (b.phase !== 'flight' || b.age < b.duration + b.window * 0.45) continue;
      seen.add(a.request);
      const high =
        a.request === 'high' ||
        (a.request === 'switches' && b.type === 'ring') ||
        (a.request === 'weave' && !b.high);
      a.catch(b.target, high);
    }
  }
  assert.equal(a.drops, 0);
  assert(a.sets >= 10);
  assert(seen.has('switches'));
  const b = new Act('encore');
  b.advance(1.7);
  b.catch(0, false);
  assert.equal(b.beat, 0);
  b.advance(1.7);
  b.catch(1, true);
  assert.equal(b.beat, 1);
  b.advance(2.6);
  assert.equal(b.beat, 0);
  assert.equal(b.drops, 1);
});
test('freecell · Parking spends real free cells, rejects excess, undoes as a unit and replays faithfully', () => {
  const E = engine('freecell'),
    g = E.newGame(1),
    col = g.board.columns[0];
  const moves = E.park(g.board, 0, col.length - 4);
  assert.equal(moves.length, 3);
  const after = E.playTurn(g, moves).game;
  assert.equal(after.board.moves, 3);
  assert.deepEqual(after.board.cells, [...col.slice(-3).reverse(), null]);
  assert.equal(E.park(after.board, 1, 2).length, 0);
  assert.equal(E.park(after.board, 1, after.board.columns[1].length - 2)[0].to.index, 3);
  assert.deepEqual(E.deserialize(E.serialize(after)).game, after);
  assert.deepEqual(E.undo(after), g);
});
test('xiangqi · Capturing a loose cannon is a legal two-ply fact, including screens and pinned pieces', () => {
  const E = engine('xiangqi');
  const s = E.initial(),
    loose = E.play(s, { from: 64, to: 1 });
  assert.deepEqual(E.looseCaptures(loose, 1), [{ from: 0, to: 1 }]);
  assert.deepEqual(E.looseCaptures(s, 1), []);
  assert.deepEqual(E.looseCaptures({ ...loose, halfmove: 120 }, 1), []);
  const base = [
    ['rK', 4, 9],
    ['bK', 4, 0],
    ['bP', 4, 3],
    ['rC', 0, 6],
    ['bP', 0, 3],
    ['bH', 0, 0],
  ];
  assert.deepEqual(E.looseCaptures(E.position(base), 0), [{ from: 54, to: 0 }]);
  assert.deepEqual(E.looseCaptures(E.position(base.concat([['bR', 2, 0]])), 0), []);
  const pinned = E.position([
    ['rK', 4, 9],
    ['bK', 4, 0],
    ['rR', 4, 5],
    ['bH', 0, 5],
  ]);
  assert(!E.looseCaptures(pinned, 45).length);
});
test('chess · Six unique mating ideas, including castling, en passant and knight promotion', () => {
  const E = engine('chess');
  assert.deepEqual(
    E.studies.map(fen => {
      const s = E.fromFEN(fen),
        moves = E.review(s).moves;
      return moves.filter(m => E.review(E.apply(s, m)).result.reason === 'checkmate').map(E.uci);
    }),
    ['e2e8', 'g5g2', 'e4f2', 'e1g1', 'e5d6', 'b7b8n'].map(a => [a])
  );
  const s = E.fromFEN(E.START),
    before = E.toFEN(s);
  assert.equal(E.review(s).balance, 0);
  const next = E.apply(
    s,
    E.legalMoves(s).find(m => E.uci(m) === 'e2e4')
  );
  assert(E.review(next).balance > 0);
  assert.equal(E.review(next).balance, E.review({ ...next, turn: 'w', ep: -1 }).balance);
  assert.equal(E.review(s, [E.positionKey(s), E.positionKey(s), E.positionKey(s)]).moves.length, 0);
  assert.equal(E.toFEN(s), before);
});
test('maze-muncher · Decoy lasts four live seconds, redirects just two rivals and reloads on collecting 64 beans', () => {
  const E = engine('maze-muncher'),
    s = E.createGame(112);
  E.start(s);
  s.enemies.forEach(e => (e.releaseMs = 0));
  E.walkTo(s, s.player);
  const initial = s.enemies.map(e => E.enemyTarget(s, e));
  assert(E.dropLure(s));
  assert(!E.dropLure(s));
  for (const enemy of s.enemies)
    assert.deepEqual(E.enemyTarget(s, enemy), [1, 2].includes(enemy.id) ? s.map.spawn : initial[enemy.id]);
  const old = JSON.parse(E.serialize(s));
  delete old.bait;
  delete old.lure;
  assert(E.restore(JSON.stringify(old)).bait);
  const clone = E.restore(E.serialize(s));
  E.advance(clone, 5000);
  assert.equal(clone.lure.ms, 4000);
  E.start(clone);
  clone.enemies.forEach(e => (e.releaseMs = 9000));
  E.advance(clone, 3980);
  assert.equal(clone.lure.ms, 20);
  E.advance(clone, 20);
  assert.equal(clone.lure, null);
  assert(!E.dropLure(clone));
  const dest = E.neighbors(clone.map, clone.player)[0].cell;
  for (let i = 0; i < clone.pellets.length && clone.map.total - clone.remaining < 63; i++) {
    if (i !== E.index(dest.x, dest.y) && clone.pellets[i] === 1) {
      clone.pellets[i] = 0;
      clone.remaining--;
    }
  }
  E.walkTo(clone, dest);
  assert(E.advance(clone, 300).includes('recharge'));
  assert(E.dropLure(clone));
  assert(E.restore(E.serialize(clone)));
});
test('paper-storyteller · Each alternative draft is playable and every required panel has a causal effect', () => {
  const E = engine('paper-storyteller');
  assert.equal(E.rewrites.length, 18);
  for (const l of E.rewrites) {
    assert.equal(E.simulate(l, l.solution).complete, true, l.id);
    assert.equal(E.simulate(l, E.levels[l.id].solution).complete, false, l.id);
    for (let i = 0; i < l.size; i++) {
      const cut = E.copy(l.solution);
      cut[i] = null;
      assert(E.simulate(l, cut).goals.includes(false), l.id + ' #' + i);
    }
  }
  const a = E.rewrites[0],
    alt = E.copy(a.solution);
  alt[1].cast.reverse();
  assert(E.simulate(a, alt).complete);
  const extra = E.simulate({ ...a, size: a.size + 1 }, [...alt, alt[1]]);
  assert(extra.goals.every(Boolean) && !extra.complete);
  assert.deepEqual(extra.spare, [2, 4]);
  const save = E.sanitizeSave({
    version: 1,
    boards: { 0: E.levels[0].solution },
    drafts: { 0: alt },
    rewrite: true,
    completed: [0],
    rewritten: [0, 0, 18],
    hints: { 0: 1 },
    draftHints: { 0: 2 },
  });
  assert.deepEqual(save.rewritten, [0]);
  assert.deepEqual(save.boards[0], E.levels[0].solution);
  assert.deepEqual(save.drafts[0], alt);
  assert.equal(save.draftHints[0], 2);
  assert.equal(save.hints[0], 1);
});
test('lost-glyphs · Every shuffled book preserves visual evidence and all four inscriptions match their own locks', () => {
  const R = require(path.join(root, 'games/lost-glyphs/rules.js'));
  for (let seed = 1; seed <= 160; seed++) {
    const s = R.fresh(seed),
      v = R.edition(s);
    assert.equal(new Set(v.marks).size, 24);
    for (let i = 0; i < 3; i++)
      for (const k of ['order', 'candidates'])
        assert.deepEqual(
          v[k][i].slice().sort((a, b) => a - b),
          R.groups[i]
        );
    const signs = v.locks.map(l => l.signs);
    const expected = [
      [signs[0][0][0], signs[0][0][1], signs[0][1][1]],
      [signs[1][0][1], signs[1][1][1], signs[1][1][2]],
      [signs[2][0][0], signs[2][1][0], signs[2][2][1] === 21 ? signs[2][2][0] : signs[2][2][2]],
      [signs[3][0][0], signs[3][1][1], signs[3][2][1], signs[3][3][2], signs[3][3][0]],
    ];
    for (let c = 0; c < 4; c++) {
      assert.deepEqual(v.locks[c].answer, expected[c]);
      if (c < 3) {
        for (const id of v.order[c]) s.guesses[id] = id;
        assert(!R.validate(s, c));
        s.seen.fill(true, c * 4, c * 4 + 4);
        s.solved[c] = R.validate(s, c);
      }
      assert(!R.operate(s, c, R.locks[c].answer));
      assert(R.operate(s, c, expected[c]));
      s.doors[c] = true;
      s.choices[c] = expected[c];
    }
    assert.deepEqual(R.sanitize(JSON.parse(JSON.stringify(s))), s);
  }
});
test('paper-timefight · A timed second throw bends around cover and restoring the input log reproduces the hit', () => {
  const { Engine, DT } = engine('paper-timefight'),
    levels = require(path.join(root, 'games/paper-timefight/levels.js'));
  const e = new Engine(levels[1], 1);
  const target = e.enemies[0];
  assert(!e.clearLine(e.p, target));
  assert.equal(e.act('bend', 0), 'empty');
  e.p.angle = -Math.PI / 2;
  assert.equal(e.act('throw'), 'ok');
  assert(!e.turnable());
  for (let i = 0; i < 120; i++) e.advance(DT);
  assert.equal(e.tickCount, 30);
  for (let i = 0; i < 10; i++) e.advance(DT, { wait: true });
  const b = e.turnable();
  assert(b);
  assert(e.clearLine(b, target));
  const a = Math.atan2(target.y - b.y, target.x - b.x);
  assert.equal(e.act('bend', a), 'ok');
  assert.equal(e.budget, 24);
  assert.equal(e.act('bend', a), 'empty');
  for (let i = 0; i < 170; i++) e.advance(DT, { wait: true });
  assert(!target.alive);
  assert(e.enemies[1].alive);
  assert.equal(e.throws, 1);
  assert(!e.p.held);
  assert(!e.shots);
  const restored = Engine.restore(levels, e.export());
  assert.deepEqual(restored.frames, e.frames);
  assert.deepEqual(restored.snapshot(), e.snapshot());
  assert.throws(() => Engine.restore(levels, { v: 1, index: 1, log: [['a', 'bend', 0, 0]] }));
});
test('twin-portal-journey · A running toss crosses a portal and parks a box on the leaf before its courier goes through', () => {
  const { Pilot } = require(path.join(root, 'games/twin-portal-journey/routes.cjs'));
  const p = new Pilot(1);
  p.run(70);
  p.go(155);
  p.grab();
  p.pair([410, 440], [442, 412]);
  p.go(305);
  p.dir(1);
  p.run(15);
  p.dir(0);
  const w = p.w,
    before = w.snapshot(),
    short = w.flight(0.05),
    full = w.flight(1);
  assert.deepEqual(w.snapshot(), before);
  assert(!w.toss(1.2));
  assert(short.at(-1).x < full.at(-1).x - 80);
  assert(full.at(-1).rest);
  assert(w.toss(1));
  assert(!w.toss(0.5));
  p.run(225);
  assert(Math.abs(w.boxes[0].x - full.at(-1).x) < 0.3);
  assert(w.gateOpen);
  assert.equal(w.transfers, 1);
  assert(w.player.x < 410);
  assert(w.boxes[0].x > 700);
  p.go(660);
  const win = p.finish();
  assert.equal(win.transfers, 2);
  assert.equal(win.deaths, 0);
});
test('one-noodle · Retreat reopens the opposite side, restores knots and retains elapsed time and mistakes', () => {
  const E = engine('one-noodle');
  const tick = (s, x, lift, n = 1) => {
    while (n-- > 0) {
      E.aim(s, x, s.draw + lift);
      E.step(s);
    }
  };
  const s = E.create(1);
  tick(s, -93, 21, 320);
  assert.equal(s.items[0].pass, -1);
  assert.equal(s.status, 'play');
  assert(s.hit >= 0);
  const t = s.ticks,
    d = s.draw;
  tick(s, -93, -15, 30);
  assert.equal(s.draw, d);
  tick(s, -93, -23, 180);
  assert(s.draw < 60);
  assert.equal(s.items[0].pass, 0);
  tick(s, 46, 0, 50);
  tick(s, 46, 21, 610);
  assert.equal(s.items[0].pass, 1);
  assert.equal(s.status, 'won');
  assert(s.ticks > t + 300);
  const k = E.create(6);
  tick(k, 0, 21, 290);
  assert.equal(k.knot, 1);
  tick(k, 0, -23, 70);
  assert.equal(k.knot, 0);
  tick(k, 0, 49, 32);
  assert.equal(k.lock, 2);
  assert(!k.clean);
  E.drop(k);
  for (let i = 0; i < 50; i++) E.step(k);
  assert.equal(k.lock, 0);
  assert(!k.clean);
  assert(k.snags > 0);
});
test('rewind-sleuth · Pair mode keeps handoffs solvable, rejects the wrong parcel and bookmarks each captured transfer', () => {
  const run = folio('rewind-sleuth');
  run(`
 let generator=random(752);
 Math.random=generator;
 function mid(route,i) {
  const u=s.times[i],pos=a=>[78+a%3*132+12*sin(u+a),153+floor(a/3)*155+6*cos(a+2*u)];
  const a=pos(route[i]),b=pos(route[i+1]);
  return [(a[0]+b[0])/2+16,(a[1]+b[1])/2-82];
 }
 for(let round=0;round<72;round++){
  reset(round%12);
  if(!s.twins)G.act('twins');
  assert(s.twins);
  let route=s.route.join(',');
  for(let j=0;j<s.times.length;j++){
   G.down(34+s.times[j]*35.2,399);G.up();draw();
   const a=mid(s.route,j),b=mid(s.decoy,j);
   assert(hypot(a[0]-b[0],a[1]-b[1])>=42-1e-6);
   G.down(...b);assert.equal(s.stamps.length,j);
   G.down(...a);assert.equal(s.stamps.length,j+1);
   if(!finished){
    G.act('twins');assert.equal(s.route.join(','),route);
    G.down(300,399);G.up();G.down(168+j*61,43);assert.equal(s.u,s.stamps[j]);
   }
  }
  assert(finished.ok);assert.equal(s.errors,s.times.length);
 }
 `);
});
test('floe-slice · One seal per floe can be redirected without changing its speed, cut count or forecasted bounce', () => {
  const R = require(path.join(root, 'games/floe-slice/rules.js'));
  assert.equal(R.levels.length, 21);
  for (const l of R.levels) {
    const s = R.start(l),
      a = s.animals.find(v => !v[4]),
      p = s.animals.find(v => v[4]);
    const before = JSON.stringify(s),
      b = [a[0] - 79, a[1] - 45],
      result = R.steer(s, a, b);
    assert(result);
    assert.equal(JSON.stringify(s), before);
    assert(!R.steer(s, p, [p[0] - 90, p[1]]));
    assert(!R.steer(s, a, [a[0] + 18, a[1]]));
    assert.equal(result.state.left, s.left);
    const { id, state } = result,
      r = state.animals[id],
      route = R.trail(state, id);
    assert(r[2] < 0 && r[3] < 0);
    assert(Math.abs(Math.hypot(a[2], a[3]) - Math.hypot(r[2], r[3])) < 1e-6);
    assert(!R.steer(state, a, b));
    for (let i = 1; i <= 240; i++) {
      R.tick(state, 1 / 120);
      if (i % 10 === 0) assert.deepEqual(r.slice(0, 2), route[i / 10]);
    }
  }
  const s = R.start(R.levels[0]);
  const turn = R.steer(s, s.animals[2], [380, 180]).state;
  const cut = R.cut(turn, [397, 0], [397, 432]);
  assert.equal(cut.state.left, 1);
  assert(cut.state.steered);
  assert(!R.steer(cut.state, s.animals[3], [248, 340]));
});
test('twin-blocks · Matching projected rows and columns builds all 24 minima with one action per stack', () => {
  const R = require(path.join(root, 'games/twin-blocks/rules.js'));
  assert.equal(R.levels.length, 24);
  for (const l of R.levels) {
    const { answer, best } = R.solve(l),
      n = l.f.length,
      h = answer.map(() => 0);
    for (const i of l.block) assert.equal(R.plan(l, h, i % n, i).error, 'blocked');
    answer.forEach((v, i) => {
      if (!v) return;
      const x = i % n,
        y = Math.floor(i / n),
        source = l.f[x] === v ? x : y + n;
      const p = R.plan(l, h, source, i);
      assert.equal(p.cost, v);
      assert.equal(p.cell, i);
      h[i] = p.height;
    });
    assert(R.measure(l, h).match);
    assert.equal(R.measure(l, h).total, best);
  }
  const l = R.levels[0],
    h = Array(9).fill(0);
  assert.equal(R.plan(l, h, 0, 0).error, 'clash');
  assert.equal(R.plan(l, h, 0, 1).error, 'cross');
  h[1] = 3;
  h[8] = 1;
  assert.equal(R.plan(l, h, 0, 3).error, 'short');
  h[1] = 1;
  h[3] = 1;
  assert.equal(R.plan(l, h, 0, 3).cost, 2);
});
test('picture-slide · Pinned shuffles reverse within par, never move or cross a pin and have exact constrained 3x3 goals', () => {
  const E = engine('picture-slide');
  let seed = 745323;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const templates = new Set();
  for (const n of E.SIZES)
    for (let k = 0; k < 200; k++) {
      const draws = [],
        s = E.create(
          n,
          () => {
            const r = random();
            draws.push(r);
            return r;
          },
          true
        );
      const pins = s.pins.slice(),
        tiles = s.tiles.slice();
      assert.equal(pins.length, n - 2);
      templates.add(pins.join());
      for (const i of pins) {
        assert.equal(s.tiles[i], i + 1);
        assert(!E.move(s, i));
        assert(!E.slideLine(s, i));
      }
      for (let i = 0; i < n * n; i++) {
        if (!pins.includes(i)) assert(E.neighbors(i, n).filter(j => !pins.includes(j)).length >= 2);
        const step = E.lineStep({ ...s, pins: [] }, i);
        if (!step) continue;
        let blocked = false;
        for (let j = s.blank; j !== i; j += step) if (pins.includes(j + step)) blocked = true;
        assert.equal(E.lineStep(s, i), blocked ? 0 : step);
        if (blocked) assert(!E.slideLine(s, i));
      }
      assert.deepEqual(s.tiles, tiles);
      draws.shift();
      let gap = n * n - 1,
        prev = -1;
      const path = [];
      for (const r of draws) {
        const opts = E.neighbors(gap, n).filter(v => !pins.includes(v) && v !== prev);
        path.push(gap);
        prev = gap;
        gap = opts[Math.floor(r * opts.length)];
      }
      if (s.par > path.length) path.push(gap);
      const shortest = n === 3 ? E.shortest(s.tiles, pins) : 0;
      if (n === 3) assert(shortest >= E.shortest(s.tiles) && shortest <= s.par);
      for (const i of path.reverse()) {
        if (s.won) break;
        assert(E.move(s, i));
      }
      assert(s.won && s.moves <= s.par);
      E.restart(s);
      assert.deepEqual(s.tiles, tiles);
      assert.deepEqual(s.pins, pins);
    }
  assert.equal(templates.size, 31);
});
test('paper-machines · Instrumented trials measure cable towing, sprung cargo height and a physical brake stop', () => {
  const E = engine('paper-machines');
  function build(level, x, y) {
    const p = E.example();
    p.push({ id: 4, type: level === 13 ? 'wheel' : 'ballast', x, y, r: 32, a: 0 });
    if (level !== 15)
      for (const dx of level === 13 ? [-60] : [-60, 60])
        p.push({
          type: level === 13 ? 'rope' : 'spring',
          id: p.length + 1,
          aid: 1,
          bid: 4,
          pa: { x: dx, y: level === 13 ? 20 : -20 },
          pb: { x: 0, y: 0 },
        });
    return p;
  }
  function drive(level, p, power, skipPlate = false, late = false) {
    assert(E.validParts(p));
    assert(p.reduce((sum, v) => sum + E.cost(v), 0) <= E.levels[level].budget);
    const s = new E.Simulation(p, level);
    let plateStop = 0;
    for (let i = 0; i < 2000 && s.status === 'run'; i++) {
      s.power = power;
      const x = s.cab.position.x;
      const target = level === 13 && !late ? (power === 1 ? 1000 : 1115) : s.level.goal + 8;
      s.drive = x < target && (level !== 15 || skipPlate || s.sensor.ready || x < 700) ? 1 : 0;
      s.brake = !s.drive;
      s.step();
      if (s.sensor.hold > 0 && s.sensor.hold < 0.6) plateStop++;
    }
    if (level === 15 && !skipPlate) assert(plateStop >= 70);
    return s;
  }
  const rope = build(13, 60, 404),
    spring = build(14, 220, 284),
    ballast = build(15, 220, 364);
  assert(!E.instrument(build(13, 160, 404), 'rope'));
  assert(!E.instrument(spring.slice(0, 5), 'spring'));
  const duplicate = E.copy(spring);
  duplicate[5].pa.x = -60;
  assert(!E.instrument(duplicate, 'spring'));
  assert(!E.instrument(build(15, 220, 284), 'ballast'));
  for (const power of [0.7, 1]) {
    for (const [i, p] of [rope, spring, ballast].entries()) {
      const run = drive(13 + i, p, power);
      assert.equal(run.status, 'win');
      assert(run.sensor.ready);
      assert.equal(run.sensor.id, 4);
      if (i === 1) assert.equal(run.sensor.passed, 2);
    }
    assert.equal(drive(13, rope, power, false, true).status, 'run');
    assert.equal(drive(14, build(14, 220, 224), power).status, 'tooHigh');
    assert.equal(drive(14, build(14, 220, 324), power).status, 'tooLow');
    assert.equal(drive(15, ballast, power, true).status, 'run');
  }
});
test('lantern-echo · Mirror rules reverse time and rows independently without ambiguous or tripled starts', () => {
  const src = read('games/lantern-echo/game.js');
  const api = new Function(
    src.slice(src.indexOf('  function reflection('), src.indexOf('  function mirrorRound(')) +
      'return {weave,response,reflection}'
  )();
  for (let i = 0; i < 6; i++) assert.equal(api.reflection(i), [2, 1, 0, 5, 4, 3][i]);
  const sample = [0, 1, 3, 5];
  assert.deepEqual(api.response(sample, 'both'), [3, 5, 1, 2]);
  assert.deepEqual(api.response(sample, 'reflection'), [2, 1, 5, 3]);
  assert.deepEqual(api.response(sample, 'backward'), [5, 3, 1, 0]);
  assert.deepEqual(api.response(sample, ''), sample);
  let seed = 2981;
  const variants = new Set();
  for (const rand of [
    () => 0,
    () => 0.999,
    () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  ]) {
    for (let r = 0; r < 150; r++) {
      const v = api.weave(r, rand);
      variants.add(v.join(''));
      assert(v.every((k, i) => Number.isInteger(k) && k >= 0 && k < 6 && (k !== v[i - 1] || k !== v[i - 2])));
      assert.equal(v.length, Math.min(12, 4 + Math.floor(r / 3)));
      assert.equal(new Set(['', 'backward', 'reflection', 'both'].map(m => api.response(v, m)[0])).size, 4);
      for (const m of ['backward', 'reflection', 'both']) assert.deepEqual(api.response(api.response(v, m), m), v);
    }
  }
  assert(variants.size > 145);
});
test('paper-billiards · CPU uses the same 8-ball rules for placement, draw, rail escapes and complete matches', () => {
  const E = engine('paper-billiards');
  function choose(s) {
    const before = JSON.stringify(s),
      search = E.opponent(s);
    let option,
      n = 0;
    for (;;) {
      const next = search.next();
      assert(++n < 220);
      if (next.done) {
        option = next.value;
        break;
      }
    }
    assert.equal(JSON.stringify(s), before);
    assert(option);
    assert(option.power >= 0.05 && option.power <= 1);
    assert(Number.isFinite(option.angle));
    assert(E.legalTarget(s, option.target));
    if (s.phase === 'placing') {
      assert(option.spot);
      assert(E.canPlace(s, option.spot.x, option.spot.y));
      assert(E.placeCue(s, option.spot.x, option.spot.y));
    } else assert(!option.spot);
    return option;
  }
  function play(s, option = choose(s)) {
    assert(E.shoot(s, option.angle, option.power, option.tip));
    let first = null;
    for (let n = 0; n < 4500 && s.phase === 'moving'; n++) {
      E.tick(s);
      first ??= s.shot?.first;
    }
    assert.notEqual(s.phase, 'moving');
    s.events.length = 0;
    return first;
  }
  function table(points) {
    const s = E.create('computer');
    assert(s.computer);
    assert.equal(s.mode, 'versus');
    s.player = 1;
    s.groups = ['stripes', 'solids'];
    s.shots = 2;
    for (const b of s.balls) {
      const p = points.find(([n]) => n === b.n);
      b.active = !!p;
      if (p) {
        b.x = p[1];
        b.y = p[2];
      }
    }
    return s;
  }
  const bank = table([
    [0, 240, 300],
    [1, 670, 300],
    [8, 830, 380],
    [10, 455, 300],
  ]);
  const kick = choose(bank);
  assert(E.aim(bank, kick.angle).rail);
  assert.equal(play(bank, kick), 1);
  assert.equal(bank.fouls, 0);
  const eight = table([
    [0, 520, 405],
    [8, 520, 205],
    [9, 690, 380],
  ]);
  const finish = choose(eight);
  assert(finish.tip.high < 0);
  assert.equal(play(eight, finish), 8);
  assert.equal(eight.winner, 1);
  assert.equal(eight.reason, 'eightWin');
  const open = table([
    [0, 290, 320],
    [1, 520, 220],
    [8, 620, 300],
    [10, 820, 445],
  ]);
  open.balls[0].active = false;
  open.phase = 'placing';
  assert.equal(play(open), 1);
  assert.deepEqual(open.lastPots, [1]);
  assert.equal(open.player, 1);
  for (const option of [
    { angle: (1.3 * Math.PI) / 180, power: 0.9 },
    { angle: 0, power: 0.05 },
  ]) {
    const s = E.create('computer');
    play(s, option);
    while (s.phase !== 'over' && s.shots < 85) play(s);
    assert.equal(s.phase, 'over');
    assert.equal(s.reason, 'eightWin');
    assert(s.potted.includes(8));
    assert(!E.opponent(s).next().value);
  }
  assert(!E.opponent(E.create('solo')).next().value);
});
