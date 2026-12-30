'use strict';
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const vm = require('node:vm'),
  fs = require('node:fs'),
  path = require('node:path');
const root = path.resolve(__dirname, '..');
function exercise(slug, label, run) {
  test(slug + ' · ' + label, () => {
    const dir = path.join(root, 'games', slug);
    const source = (f) => fs.readFileSync(path.join(dir, f + '.js'), 'utf8').replaceAll('\r\n', '\n');
    const game = (f) => require(path.join(dir, f + '.js'));
    const extract = (s, keys) => Function(s + '\n;return {' + keys + '};')();
    return run({ source, game, extract });
  });
}

exercise('timber-crossing', '双板桥', ({ game }) => {
  const E = game('balance'),
    plans = game('levels');
  assert.equal(plans.pairs.length, 12);
  for (const row of [...plans, ...plans.pairs]) {
    const l = E.level(row),
      route = E.guide(l)(l.start);
    assert(route);
    let s = l.start,
      n = 0;
    for (const id of route) {
      const cur = E.measure(l, s);
      if (l.paired)
        for (const b of l.planks) {
          if (!E.has(s, b)) continue;
          assert.equal(!!E.move(l, s, b.id), cur.closing ? b.length === cur.room : b.length < cur.room);
        }
      if (id >= 0) n++;
      s = E.move(l, s, id);
      assert(s);
      if (l.paired) assert.equal(E.measure(l, s).next, Math.floor(n / 2));
    }
    assert(E.measure(l, s).won);
    if (l.paired) {
      const other = E.level(row.slice(0, -1));
      assert(E.guide(other)(other.start).length < route.length);
    }
  }
});

exercise('fox-burrows', '查洞封路', ({ source }) => {
  const c = {};
  vm.runInNewContext(source('puzzles'), c);
  const { patrol, exitsFor, bits, hint, history, witness } = c.Burrows;
  assert.equal(patrol.length, 8);
  let waits = 0;
  for (const g of patrol) {
    g.moves.forEach((row, t) =>
      row.forEach((links, i) => {
        for (let k = 0; k < g.n; k++) {
          const dest = exitsFor(g, t, k)[i],
            valid = links & ~(1 << k);
          assert.equal(dest, valid || 1 << i);
          if (!valid) waits++;
        }
      }),
    );
    const checks = [];
    while (checks.length < g.cap) {
      const advice = hint(g, checks);
      assert.equal(advice.at, checks.length);
      checks.push(advice.next);
      assert.equal(advice.remaining, bits(history(g, checks).at(-1)).length);
    }
    assert.equal(witness(g, checks), null);
    const misses = Array(g.cap).fill(0),
      w = witness(g, misses);
    misses.forEach((k, i) => {
      assert.notEqual(w[i], k);
      assert(exitsFor(g, i, k)[w[i]] & (1 << w[i + 1]));
    });
  }
  assert(waits > 0);
});

exercise('tidal-outposts', '点敌集火', ({ game }) => {
  const T = game('tides'),
    s = T.create(0);
  assert(T.act(s, 'build', 1, 0, true, 0));
  assert(T.act(s, 'start'));
  for (let i = 0; i < 151; i++) T.tick(s);
  assert.equal(s.enemies.length, 4);
  assert(T.act(s, 'build', 0, 0, true, 0));
  const shots = (id) => {
    let target;
    const b = structuredClone(s);
    if (id) assert(T.act(b, 'mark', 0, id));
    T.tick(b, (k, a, e) => {
      if (k === 'fire') target = e.id;
    });
    return { target, b };
  };
  assert.equal(shots().target, 1);
  assert.equal(shots(2).target, 2);
  assert.equal(shots(4).target, 1);
  assert(!T.act(s, 'mark', 0, 90));
  assert(T.act(s, 'mark', 0, 2));
  s.enemies[1].hp = 1;
  T.tick(s);
  assert.equal(s.mark, 0);
  assert.equal(s.kills, 1);
});

exercise('acorn-arsenal', '跨路递弹', ({ game }) => {
  const { Arsenal: E } = game('engine');
  for (const type of [0, 1]) {
    const s = E.make(E.levels.findIndex((row) => row[0].length === 5)),
      stock = s.stock;
    s.mode = type;
    assert(E.order(s, 0));
    assert(!E.relay(s, 0, 1, type));
    for (let i = 0; i < Math.ceil(2 / E.DT); i++) E.tick(s);
    assert(!E.relay(s, 0, 0, type));
    assert(E.relay(s, 0, 2, type));
    assert.equal(E.tally(s, 2).inbound[type], 1);
    const b = structuredClone(s);
    E.recall(b);
    assert.equal(b.stock, stock);
    E.launch(s);
    for (let n = 0; n < 0.5; n += E.DT) E.tick(s);
    assert.equal(E.tally(s, 2).counts[type], 0);
    for (let n = 0; n < 0.2; n += E.DT) E.tick(s);
    assert.equal(E.tally(s, 2).counts[type], 1);
    assert(E.relay(s, 2, 1, type));
    for (let n = 0; n < 0.45; n += E.DT) E.tick(s);
    assert.equal(E.tally(s, 1).counts[type], 1);
    E.recall(s, 1);
    E.recall(s, 0);
    assert.equal(s.stock, stock);
  }
});

exercise('orbit-putt', '球面侧旋', ({ source, extract }) => {
  const E = extract(source('course'), 'Orbit').Orbit,
    w = E.planet(3),
    dir = E.rotate(E.tangent(w.start, w.end), w.start, -0.66);
  assert.equal(E.shoot(w, w.start, dir, 0.94).why, 'water');
  assert.equal(E.shoot(w, w.start, dir, 0.94, 1).why, 'win');
  const path = (material, c) =>
    E.shoot({ ...w, objects: [], gates: [], hills: [], material: () => material }, [0, 0, 1], [1, 0, 0], 0.55, c)
      .path;
  assert.deepEqual(path('sand', 1), path('sand', 0));
  for (const surface of ['grass', 'ice', 'rough']) {
    const a = path(surface, 1),
      b = path(surface, -1);
    assert.equal(a.length, b.length);
    assert(a[30].p[1] > 0);
    a.forEach(({ p }, i) => {
      assert(Math.abs(E.dot(p, p) - 1) < 1e-7);
      assert(Math.abs(p[1] + b[i].p[1]) < 1e-7);
    });
  }
});

exercise('pack-perfect', '整叠平移与转向', ({ game }) => {
  const P = game('puzzle'),
    b = [
      { id: 1, r: 0, x: 0, y: 0, z: 0 },
      { id: 3, x: 0, y: 0, z: 1, r: 0 },
    ],
    L = P.levels[3];
  assert(P.valid(L, b));
  assert.equal(P.shift(L, b, 1, 2, 0), null);
  const spin = P.shift(L, b, 1, 0, 0, true);
  assert.equal(spin[1].x, 1);
  assert.equal(spin[1].z, 1);
  assert(P.valid(L, spin));
  let moves = 0;
  for (const l of P.levels) {
    const solution = P.solve(l, []);
    for (let i = 1; i < solution.length; i++) {
      const initial = solution.slice(0, i),
        id = initial[0].id;
      for (const args of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [0, 0, true],
      ]) {
        const z = P.shift(l, initial, id, ...args);
        if (!z) continue;
        assert(P.valid(l, z));
        assert.equal(z.length, i);
        moves++;
      }
    }
  }
  assert(moves > 30);
});

exercise('echo-avenue', '错峰过路口', ({ game }) => {
  const R = game('rules'),
    l = R.levels[0],
    v = l.lines.map((line) => R.mix(...line, 0.5));
  assert(R.crash(l, v));
  const before = R.length(l, v);
  v[0].push(0.3);
  v[2].push(0.7);
  assert.equal(R.crash(l, v), null);
  assert.equal(R.length(l, v), before);
  for (const [i, p] of v.entries()) assert.deepEqual(R.ride(l.lines[i], p, R.split(p)), [300, 230]);
  for (const l of R.levels) {
    assert.equal(R.crash(l, l.via), null);
    const v = l.via.map((p, i) => [...p, i % 2 ? 0.3 : 0.7]),
      hit = R.crash(l, v);
    if (hit) {
      const { i, j, t } = hit,
        a = R.ride(l.lines[i], v[i], t);
      assert(t >= 0 && t <= 1);
      if (j >= 0) assert(Math.abs(R.dist(a, R.ride(l.lines[j], v[j], t)) - 36) < 1e-6);
      else assert(l.islands.some((p) => Math.abs(R.dist(a, p) - 18 - p[2]) < 1e-6));
    }
  }
});

exercise('shoal-loop', '系饵聚鱼', ({ game }) => {
  const E = game('sea'),
    L = E.levels[0],
    bait = { x: 274, y: 250, at: 0 },
    fish = (t, b) => E.positions(L, 0, 0, t, b);
  assert.deepEqual(fish(0), fish(0, bait));
  assert(E.distance(fish(1.5, bait)[5], bait) < E.distance(fish(1.5)[5], bait));
  assert.deepEqual(fish(1.4, bait)[6], fish(1.4)[6]);
  assert(E.distance(fish(3.4, bait)[6], bait) < E.distance(fish(3.4)[6], bait));
  const rect = [
      [169, 168],
      [355, 168],
      [355, 345],
      [169, 345],
    ].map(([x, y]) => ({ x, y })),
    n = E.net(rect, L.line, false, bait);
  assert.equal(n.length, 816);
  assert.equal(E.net(rect, 815, false, bait).issue, 'long');
  const catchInfo = E.inspect(L, n, fish(1.4, bait));
  assert.equal(catchInfo.total, 4);
  assert.equal(catchInfo.score, 418);
});

exercise('comet-tail', '近身弹星', ({ source }) => {
  const c = { window: {} };
  vm.runInNewContext(source('routes') + '\n' + source('engine'), c);
  const E = c.window.CometEngine,
    s = E.start(0, 42);
  for (let i = 0; i < 180; i++) E.step(s, s.count ? null : s.stars[0]);
  assert(s.charged);
  assert(!E.deflect(s));
  for (let i = 0; i < 25; i++) E.step(s, null);
  const b = E.incoming(s);
  assert(b);
  const speed = Math.hypot(b.dx, b.dy);
  s.balls.push({ ...b, id: 2, x: s.bunny.x + 109, y: s.bunny.y, dx: -speed, dy: 0 });
  assert.equal(E.incoming(s), b);
  assert(E.deflect(s));
  assert(Math.abs(Math.hypot(b.dx, b.dy) - speed) < 1e-6);
  assert((s.bunny.x - b.x) * b.dx + (s.bunny.y - b.y) * b.dy < 0);
  assert(!E.deflect(s));
  s.charged = true;
  s.balls.pop();
  assert(!E.deflect(s));
  assert(s.charged);
});

exercise('blade-to-zero', '封刃试炼', ({ game, source, extract }) => {
  const B = game('logic'),
    levels = extract(source('stages'), 'SealedStages').SealedStages;
  assert.equal(levels.length, 12);
  for (const row of levels) {
    const b = B.board(row),
      plan = B.solve(b, B.initial(b), b.chest >= 0),
      states = B.replay(b, plan);
    assert(B.won(states.at(-1)));
    if (b.chest >= 0) assert(B.treasure(b, states.at(-1)));
    for (const i of b.seals) assert.equal(states[plan.indexOf(i)].power, b.cost[i]);
    const plain = B.board(row.slice(0, 4)),
      route = B.solve(plain, B.initial(plain), b.chest >= 0);
    assert(B.won(B.replay(plain, route).at(-1)));
    assert(!B.won(B.replay(b, route).at(-1)));
  }
});

exercise('tree-train', '依单卸货', ({ game }) => {
  const R = game('rail'),
    levels = game('levels'),
    express = R.express(levels);
  assert.equal(express.length, 8);
  for (const l of express) {
    let s = l.initial,
      p = R.solve(l, s),
      delivery = [],
      passed = 0;
    assert(p.length >= R.solve({ ...l, ordered: false }, s).length + 2);
    for (const c of p) {
      const before = s;
      s = R.step(l, s, c);
      assert(s);
      if (s.done !== before.done) delivery.push(R.head(l, s).num);
      const a = R.head(l, s);
      if (!c && !a.add && s.cargo & (1 << a.num)) {
        assert.equal(s.cargo, before.cargo);
        passed++;
      }
    }
    assert(passed);
    assert.deepEqual(delivery, l.jobs);
    assert(R.won(l, s));
  }
});

exercise('road-scroll', '双程换步板', ({ game, source, extract }) => {
  const E = extract(
    source('game').split('const el = id => document')[0],
    'relayLevels,turnOver,solve,options,boot,done,applyRecipe,applyEdit',
  );
  assert.equal(E.turnOver('D'), 'E');
  assert.equal(E.turnOver('E'), 'D');
  assert.equal(E.relayLevels.length, 12);
  for (const [n, l] of E.relayLevels.entries()) {
    const code = '408-A' + (n + 37).toString(36).toUpperCase() + '-';
    assert.deepEqual(E.applyRecipe(code), l);
    const path = E.solve(l, E.boot(l), 70000);
    assert.equal(path.length, l.par);
    let s = E.boot(l),
      changed = 0;
    for (const cmd of path) {
      const after = E.options(l, s)[cmd];
      if (cmd === 'drop' && s.lap === 1 && 'ED'.includes(s.roll.at(-1))) {
        assert.equal(after.row[s.p], s.roll.endsWith('E') ? 'J' : 'S');
        changed++;
      }
      s = after;
    }
    assert(changed);
    assert(E.done(l, s));
    assert.equal(s.lap, 2);
    const old = { ...l, stock: l.stock.replaceAll('D', 'J').replaceAll('E', 'S') };
    const normal = path.reduce((q, k) => q && E.options(old, q)[k], E.boot(old));
    assert(!normal || !E.done(old, normal));
  }
});

exercise('lion-poles', '空中蹬腿与刹身', ({ game, source }) => {
  const code = source('game'),
    C = Function(
      'const tour=0,shuffle=0,spark=()=>{};' +
        code.slice(code.indexOf('const clamp ='), code.indexOf('function group(')) +
        code
          .slice(code.indexOf('function create('), code.indexOf('  boot(window.'))
          .replace('advice: true,', 'read:()=>({dest,rear,result,kick,air,X,B}),') +
        ';return create',
    )();
  const jump = (distance) => {
    const g = C(0);
    g.down();
    g.update(((distance - 245) / 273) * 1.28);
    g.up();
    return g;
  };
  const fast = jump(408);
  fast.action(1, true);
  fast.update(0.4);
  fast.down();
  const rear = fast.read().rear;
  fast.action(1, true);
  fast.update(0.9);
  assert.equal(fast.read().result, 'hit');
  assert.equal(fast.read().dest, 436);
  assert.equal(fast.read().rear, rear);
  const short = jump(408);
  short.update(1.3);
  assert.equal(short.read().result, 'short');
  const long = jump(503);
  long.update(0.77);
  long.down();
  const r = long.read().rear;
  long.key('KeyD', true);
  long.update(0.36);
  assert.equal(long.read().dest, 475);
  assert.equal(long.read().rear, r - 28);
  const late = jump(410);
  late.update(1.14);
  late.action(1, true);
  assert.equal(late.read().kick, null);
});

exercise('mole-shortcut', '抢先封洞', ({ game, source }) => {
  const code = source('game'),
    C = Function(
      'const tour=0,shuffle=0,spark=()=>{};' +
        code.slice(code.indexOf('const clamp ='), code.indexOf('function group(')) +
        code
          .slice(code.indexOf('function create('), code.indexOf('  boot(window.'))
          .replace(
            /return \{\s+(?=(?:actions:|advice:|draw,|liveScore:|update,))/,
            'return {read:()=>({a,b,remain,tapped,boost,track,sealed,n,other}),',
          ) +
        ';return create',
    )();
  const advance = (g, t) => {
    for (let i = 0; i < Math.round(t * 120); i++) g.update(1 / 120);
  };
  const drill = () => {
    const g = C(0);
    g.action(1, true);
    advance(g, 3.15);
    return g;
  };
  const open = drill(),
    closed = drill();
  closed.action(1, true);
  assert(closed.read().sealed);
  assert(!closed.read().track.opened);
  advance(open, 1);
  advance(closed, 1);
  assert.equal(open.read().b.lane, 1);
  assert.equal(closed.read().b.lane, 0);
  open.key('KeyL', true);
  assert(!open.read().sealed);
  advance(closed, 3);
  closed.action(0, true);
  assert(!closed.read().boost);
  assert.equal(closed.read().remain, 0);
  advance(closed, 5);
  assert.equal(closed.read().n, 1);
  assert(closed.read().other > 0);
});

exercise('comic-ladder', '折角暂存', ({ game, source, extract }) => {
  const E = extract(
    source('game').split('const el = id => document')[0],
    'foldLevels,solve,boot,options,done,applyRecipe',
  );
  assert.equal(E.foldLevels.length, 12);
  for (const [n, l] of E.foldLevels.entries()) {
    assert.deepEqual(E.applyRecipe('422-A' + (37 + n).toString(36).toUpperCase() + '-'), l);
    assert.equal(E.solve({ ...l, fold: false }, E.boot(l)), null);
    let s = E.boot(l);
    const path = E.solve(l, s);
    assert.equal(path.length, l.par);
    for (const a of path) {
      const next = E.options(l, s)[a];
      if (a === 'fold') {
        assert.deepEqual(next.fold, s.held);
        assert.deepEqual(next.held, s.fold || null);
      } else if (s.fold) assert.deepEqual(next.fold, s.fold);
      s = next;
    }
    assert(E.done(l, s));
  }
});

exercise('puppy-leash', '分段引绳', ({ game, source }) => {
  const code = source('game'),
    C = Function(
      'const tour=0,shuffle=0,TAU=Math.PI*2,now=0,keys=new Set(),complete=()=>{},spark=()=>{};' +
        code.slice(code.indexOf('const clamp ='), code.indexOf('function group(')) +
        code.slice(code.indexOf('function gap1('), code.indexOf('function puppy(')) +
        code
          .slice(code.indexOf('function create('), code.indexOf('  boot(window.'))
          .replace(
            /return \{\s+(?=(?:actions:|advice:|draw,|liveScore:|update,))/,
            'return {read:()=>({dog,chain,spent,route,trail,hits,rings,finished,travel}),',
          ) +
        ';return create',
    )();
  const plot = (g, pts) => {
    for (const p of pts) {
      g.down(...p, 1);
      g.up(...p, 1);
    }
  };
  for (let lv = 0; lv < 12; lv++) {
    const g = C(lv),
      route = g.read().route;
    plot(g, route);
    assert.equal(g.read().trail.length, route.length);
    plot(g, [g.read().dog]);
    assert.equal(g.read().trail.length, 0);
    plot(g, route);
    g.down(280, 360, 2);
    g.move(330, 320, 2);
    g.update(1 / 120);
    g.up(330, 320, 2);
    assert(!g.read().trail.length);
    plot(g, route);
    g.action(1, true);
    g.update(1 / 60);
    g.action(1, false);
    assert.equal(g.read().spent, 33);
    assert(!g.read().trail.length);
    plot(g, route);
    for (let i = 0; i < 1600 && !g.read().finished; i++) g.update(1 / 120);
    assert(g.read().finished, 'level ' + lv);
    assert.equal(g.read().hits, g.read().rings.length);
  }
});

exercise('jam-sandwich', '纵横夹心', ({ game, source, extract }) => {
  const E = extract(
    source('game').split('const el = id => document')[0],
    'stackLevels,solve,boot,options,done,applyRecipe,pair',
  );
  assert.equal(E.stackLevels.length, 12);
  for (const [n, l] of E.stackLevels.entries()) {
    assert.deepEqual(E.applyRecipe('450-A' + (37 + n).toString(36).toUpperCase() + '-'), l);
    assert.equal(E.solve({ ...l, stack: false }, E.boot(l)), null);
    let s = E.boot(l);
    const path = E.solve(l, s);
    assert.equal(path.length, l.par);
    for (const k of path) {
      const [p, q] = E.pair(k),
        t = E.options(l, s)[k];
      if (q - p >= l.w)
        for (let j = 0; j < s.row.length; j++)
          assert.equal(t.row[j], j <= q && (q - j) % l.w === 0 ? s.row[j - (q - p + l.w)] || '.' : s.row[j]);
      s = t;
    }
    assert(E.done(l, s));
  }
});

exercise('key-bazaar', '借回方向键', ({ game, source }) => {
  const code = source('game'),
    C = Function(
      'const tour=0,quest=0,shuffle=0,spark=()=>{};let now=0;' +
        code.slice(code.indexOf('const clamp ='), code.indexOf('function group(')) +
        code
          .slice(code.indexOf('function create('), code.indexOf('  boot(window.'))
          .replace(
            /return \{\s+(?=(?:actions:|advice:|draw,|liveScore:|update,))/,
            'return {read:()=>({area,mask,loc,options,room,shop,trans,check,moves,history,advance:()=>now+=.23}),',
          ) +
        ';return create',
    )();
  const g = C(0),
    move = (k) => {
      g.key(k, true);
      g.read().advance();
      g.update();
    };
  for (const d of 'rrrruuur') move(d === 'r' ? 'ArrowRight' : 'ArrowUp');
  assert(g.read().shop);
  move('KeyD');
  assert.equal(g.read().mask, 2);
  move('KeyA');
  assert.equal(g.read().moves, 8);
  move('KeyD');
  assert.equal(g.read().loc.x, 1);
  assert(g.read().loc.borrowed);
  move('KeyD');
  assert.equal(g.read().moves, 9);
  move('ArrowRight');
  assert.equal(g.read().loc.x, 3);
  move('ArrowDown');
  assert(g.read().loc.borrowed);
  move('ArrowDown');
  assert(!g.read().loc.borrowed);
  move('ArrowDown');
  assert(g.read().shop);
  assert.equal(g.read().mask, 0);
  for (const o of g.read().options) assert.equal(o.able, g.read().check(o.bit, undefined, true));
  const { trans } = g.read();
  const start = { x: 3, y: 0 };
  assert.equal(trans(start, -1, 4, true).x, 2);
  assert.equal(trans(start, -1, 4).x, 1);
  assert.equal(trans({ ...start, borrowed: true }, -1, 4, true), null);
});

exercise('comet-knot', '松结偏转', ({ game, source }) => {
  const code = source('game'),
    C = Function(
      'const tour=0,quest=0,shuffle=0,TAU=Math.PI*2,spark=()=>{},complete=()=>{};' +
        code.slice(code.indexOf('const clamp ='), code.indexOf('function group(')) +
        code.slice(code.indexOf('function gap1('), code.indexOf('function control(')) +
        code
          .slice(code.indexOf('function salvo('), code.indexOf('  boot(window.'))
          .replace(
            /return \{\s+(?=(?:actions:|advice:|draw,|liveScore:|update,))/,
            'return {read:()=>({angle,state,shots,hits,cut,dart,canSteer,steered,g2,turnLimit}),',
          ) +
        ';return create',
    )();
  const tick = (g, n) => {
    for (let i = 0; i < n; i += 8) g.update(0.008);
  };
  const fire = () => {
    const g = C(0);
    for (const b of g.read().shots) {
      g.down(b.x, b.y, 1);
      g.up();
    }
    g.action(0, true);
    tick(g, 2320);
    g.action(0, true);
    tick(g, 200);
    return g;
  };
  const plain = fire();
  tick(plain, 880);
  plain.key('ArrowRight', true);
  assert(!plain.read().steered);
  tick(plain, 1800);
  assert.equal(plain.read().hits, 1);
  const fix = fire(),
    before = fix.read().angle,
    speed = () => Math.hypot(fix.read().dart.vx, fix.read().dart.vy),
    v = speed();
  fix.key('ArrowRight', true);
  fix.key('ArrowLeft', true);
  assert(Math.abs(speed() - v) < 1e-8);
  assert(Math.abs(fix.read().angle - before - (Math.PI * 24) / 180) < 1e-7);
  tick(fix, 1800);
  assert.equal(fix.read().hits, 2);
});

exercise('melon-foley', '选段循环与补录', ({ game, source, extract }) => {
  const code = source('game');
  const { M } = extract(
    code.slice(code.indexOf('const pi ='), code.indexOf('const palette =')) +
      code.slice(code.indexOf('const M = (()'), code.indexOf('const app = (()')),
    'M',
  );
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 14; j++) {
      const r = M.clip(i, j),
        a = Math.min(i, j),
        b = Math.max(i, j);
      assert.deepEqual(r, [a, b]);
      assert.equal(M.punchFrame(a - 0.5, r), -1);
      assert.equal(M.punchFrame(a - 0.44, r), a);
      assert.equal(M.punchFrame(b + 0.999, r), b);
      assert.equal(M.punchFrame(b + 1, r), -1);
      for (let n = a; n <= b; n++) assert.equal(M.punchFrame(n, r), n);
    }
});

exercise('hush-bottle', '隔步回声', ({ game, source }) => {
  const code = source('game'),
    C = Function(
      'const tour=0,quest=0,shuffle=0,now=0,spark=()=>{};' +
        code.slice(code.indexOf('const clamp ='), code.indexOf('function group(')) +
        code
          .slice(code.indexOf('function create('), code.indexOf('  boot(window.'))
          .replace(
            /return \{\s+(?=(?:actions:|advice:|draw,|liveScore:|update,))/,
            'return {read:()=>({state,steps,play,ghost,act,echoRisk}),',
          ) +
        ';return create',
    )();
  const g = C(0);
  g.action(0, true);
  g.read().act(21, 28);
  assert.equal(g.read().state.guards[0].p, 21);
  assert(g.read().echoRisk(35));
  g.key('ArrowUp', true);
  assert.equal(g.read().steps, 1);
  g.key('ArrowRight', true);
  assert.equal(g.read().state.guards[0].p, 28);
  assert(!g.read().state.echo);
  g.action(1, true);
  assert.equal(g.read().state.echo.i, 28);
  g.action(1, true);
  assert.equal(g.read().state.bottle, 1);
  const Q = Function(
    code.slice(code.indexOf('const clamp ='), code.indexOf('function group(')) +
      'const tour=8,shuffle=0,now=0,spark=()=>{};return quest=>{' +
      code
        .slice(code.indexOf('function create('), code.indexOf('  boot(window.'))
        .replace('      update() {},', '      read:()=>({state,act}),') +
      ';return create(6)}',
  )();
  const q = Q(1);
  q.action(0, true);
  q.read().act(1, 0);
  assert(!q.read().state.chord);
  q.read().act(43);
  assert.equal(q.read().state.chord, 1);
  const patrol = Q(8);
  patrol.action(0, true);
  patrol.read().act(11, 12);
  assert.equal(patrol.read().state.guards[0].timer, 3);
  patrol.read().act(43);
  assert.equal(patrol.read().state.guards[0].timer, 3);
  assert.equal(patrol.read().state.guards[0].p, 12);
});

exercise('whale-sight', '交点接力', ({ game, source, extract }) => {
  const code = source('game');
  const { M } = extract(
    'const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;' +
      code.slice(code.indexOf('const pi ='), code.indexOf('const palette =')) +
      code.slice(code.indexOf('const M = (()'), code.indexOf('const app = (()')),
    'M',
  );
  const d = M.plan(0, 0),
    a = [0, 1],
    b = [0, 18];
  assert.deepEqual(
    M.read(d, a, 0).map((s) => s.ok),
    [true, false],
  );
  assert.deepEqual(
    M.read(d, b, 0).map((s) => s.ok),
    [false, true],
  );
  assert(M.survey(d, b, 0, { at: 0, boats: a }).every((s) => s.ok));
  assert(!M.survey(d, b, 0, { at: 0, boats: [1, 1] })[0].ok);
  for (let i = 0; i < 30; i++)
    for (let m = 0; m < 3; m++) {
      const d = M.plan(i, m);
      for (let w = 0; w < d.paths.length; w++) {
        const p = M.seek(d, w);
        assert.deepEqual(M.survey(d, p, w, null), M.read(d, p, w));
        const t = M.survey(d, [p[0], -1], w, { at: 1, boats: p });
        assert(t[1].ok);
        assert(!t[0].ok);
      }
    }
});

exercise('puff-stitch', '错时充气', ({ game, source, extract }) => {
  const code = source('game');
  const { M } = extract(
    'const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;' +
      code.slice(code.indexOf('const pi ='), code.indexOf('const palette =')) +
      code.slice(code.indexOf('const M = (()'), code.indexOf('const app = (()')),
    'M',
  );
  const base = { ...M.plan(0).witness, i: 1 };
  const rear = M.motion({ ...base, flow: 1 }),
    front = M.motion({ ...base, flow: 2 });
  assert.equal(rear.air(0.1)[1], 0);
  assert(rear.air(0.12)[1] > 0);
  assert.equal(front.air(0.1)[0], 0);
  assert(rear.dx > M.motion(base).dx);
  assert(rear.roll > 0 && front.roll < 0);
  assert(!M.rate(base).score);
  assert.equal(M.rate({ ...base, flow: 1 }).score, 3);
  for (const m of [0, 2])
    for (let i = 0; i < 24; i++) {
      const d = M.plan(i, m),
        s = { ...d.witness, i, m };
      assert(M.rate(s).score);
      assert.deepEqual(M.rate(s), M.rate({ ...s, flow: 0 }));
      if (d.second) assert(M.rate(s, 1).score);
    }
});

exercise('pull-the-show', '倒拉线', ({ game, source, extract }) => {
  const code = source('game');
  const { M } = extract(
    'const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;' +
      code.slice(code.indexOf('const pi ='), code.indexOf('const palette =')) +
      code.slice(code.indexOf('const M = (()'), code.indexOf('const app = (()')),
    'M',
  );
  for (let i = 0; i < 24; i++)
    for (const m of [0, 2]) {
      const d = M.plan(i, m),
        s = { i, m, rows: d.rows, coupling: d.coupling };
      assert.equal(M.grade(s).score, 3);
      const r = d.order.indexOf(0),
        b = d.bear,
        rows = d.rows.map((a) => a.slice());
      rows[b].fill(0);
      const f = { ...s, mirror: true, rows, coupling: 0 };
      for (let j = 0; j <= 32; j++) assert(Math.abs(M.drive(f, d, b, j / 4) + M.value(rows[r], 8 - j / 4)) < 1e-7);
      rows[b][3] = -1;
      assert.equal(M.drive(f, d, b, 3), -1);
    }
  const s = { i: 0, m: 0, rows: Array.from({ length: 3 }, () => Array(9).fill(0)) };
  s.rows[0][1] = -1;
  const i = code.indexOf('valid: (s, i, m) =>', code.indexOf('const app = (()'));
  const valid = Function(
    'validLevel',
    'return ({' + code.slice(i, code.indexOf('restore() {', i)) + '}).valid',
  )(() => true);
  assert(valid({ ...s, p: 0, mirror: true, coupling: 0 }, 0, 0));
  assert(valid({ ...s, p: 0, coupling: 1 }, 0, 0));
  for (const coupling of [-1, 1]) assert(!valid({ ...s, p: 0, mirror: true, coupling }, 0, 0));
  assert(M.grade(s).miss.length);
  assert.equal(M.grade({ ...s, mirror: true }).score, 3);
});

exercise('hitch-seed', '备用种换代', ({ game, source, extract }) => {
  const code = source('game');
  const { M } = extract(
    'const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;' +
      code.slice(code.indexOf('const pi ='), code.indexOf('const palette =')) +
      code.slice(code.indexOf('const M = (()'), code.indexOf('const app = (()')),
    'M',
  );
  const d = M.plan(0, 0),
    s = { at: 2, inherit: 0, heir: 0, pair: [0], reserve: 1, path: [1, 2], season: 0, mask: 0, pollen: 1 };
  assert(!M.allowed(d, s, 5, [1, 2]));
  const t = M.spare(s);
  assert(M.allowed(d, t, 5, [1, 2]));
  assert.equal(t.inherit, 1);
  assert.deepEqual(t.pair, [1]);
  assert.equal(t.pollen, 1);
  assert.equal(M.spare({ ...t, reserve: 0 }), undefined);
  assert.equal(M.spare({ ...s, reserve: undefined }), undefined);
  assert.equal(M.spare({ ...s, inherit: 1 }), undefined);
  assert.equal(M.spare({ ...s, season: 2 }).season, 2);
  assert.equal(M.route(d, t).length, 2);
});

exercise('office-slacker', '插单保留进度', ({ game }) => {
  const E = game('engine'),
    advance = (g, ms) => {
      while (ms > 0) {
        g.tick(Math.min(ms, 20));
        ms -= 20;
      }
    };
  const g = new E.Game(() => 0.5);
  for (const [desk, date] of [
    [0, ''],
    [1, ''],
    [2, ''],
    [0, '2026-12-31'],
  ]) {
    g.start(desk, date);
    const order = [0, 1, 2].map((i) => g.taskAt(i));
    assert(g.swap());
    assert.deepEqual(
      [0, 1, 2].map((i) => g.taskAt(i)),
      [order[1], order[0], order[2]],
    );
    assert(!g.swap());
    assert.equal(g.score, 0);
  }
  g.start(0);
  g.hold(true);
  advance(g, 920);
  assert(!g.swap());
  g.hold(false);
  assert.equal(g.beat, 1);
  assert(g.swap());
  assert.equal(g.beat, 0);
  g.hold(true);
  advance(g, 3070);
  g.hold(false);
  assert.equal(g.task.id, 'bubble');
  assert.equal(g.beat, 1);
  assert(!g.swap());
  g.hold(true);
  advance(g, 830);
  g.hold(false);
  assert.equal(g.task.id, 'snack');
  assert.deepEqual(g.done, ['stretch', 'bubble']);
  assert(g.warning);
  assert(!g.swap());
  g.start(0);
  g.pause(true);
  assert(!g.swap());
});

exercise('cut-the-rope', '补线转摆', ({ game }) => {
  const E = game('engine'),
    trial = (pin) => {
      const s = E.create(3);
      assert(!E.pin(s, 302, 63));
      assert(E.cut(s, 0));
      const tick = (n) => {
        for (let i = 0; i < n; i++) E.advance(s, E.STEP);
      };
      tick(10);
      if (pin) {
        s.paused = true;
        assert(!E.pin(s, 302, 63));
        s.paused = false;
        assert(!E.pin(s, 150, 159));
        assert(!E.pin(s, 580, 38));
        const before = { ...s.candy };
        assert(E.pin(s, 302, 63));
        assert.deepEqual(before, s.candy);
        tick(75);
        assert(E.cut(s, 1));
        assert(!E.pin(s, 300, 120));
      }
      tick(360);
      return s;
    };
  assert.equal(trial(false).status, 'lost');
  const caught = trial(true);
  assert.equal(caught.status, 'won');
  assert.equal(E.score(caught), 3);
});

exercise('tent-camp', '沿树扎营', ({ game }) => {
  const E = game('engine'),
    levels = game('levels');
  for (const p of levels.concat(levels.bank)) {
    const solution = E.pairings(
      p,
      Array.from({ length: p.size ** 2 }, (_, i) => (p.solution.includes(i) ? E.TENT : E.EMPTY)),
    )[0];
    let s = E.createState(p);
    assert.equal(E.pitch(p, s, p.trees[0], p.trees[0]), s);
    for (const { tree, tent } of solution) {
      const q = E.pitch(p, s, tree, tent);
      assert.equal(q.moves, s.moves + 1);
      assert.equal(q.cells[tent], E.TENT);
      for (let i = 0; i < q.cells.length; i++)
        if (E.touching(i, tent, p.size) && !p.trees.includes(i)) assert.equal(q.cells[i], E.GRASS);
      assert.deepEqual(E.undo(p, q).cells, s.cells);
      s = q;
    }
    assert(s.won, p.id);
    assert(E.restoreState(p, s).won);
  }
});

exercise('paper-rounds', '窥看后对调', ({ game }) => {
  const E = game('engine'),
    s = E.create();
  assert(!E.act(s, 0, { type: 'flip' }));
  s.rounds = [1, 0, 0, 1];
  s.known[1] = 1;
  assert(E.act(s, 0, { type: 'peek' }));
  assert.equal(E.choose(E.view(s, 0)).type, 'flip');
  assert(E.act(s, 0, { type: 'flip' }));
  assert.deepEqual(s.rounds, [0, 1, 0, 1]);
  assert(!E.act(s, 0, { type: 'flip' }));
  assert.equal(E.view(s, 1).known, null);
  assert.equal(E.view(s, 1).afterNext, 1);
  assert.equal(E.view(s, 1).probability, 1 / 3);
  assert.deepEqual(E.restore(s), s);
  assert.equal(E.restore({ ...s, flipped: [true] }), null);
  const t = E.create(1, 'campaign', () => 0.9, true);
  assert(E.restore(t));
  assert(E.act(t, 0, { type: 'peek' }));
  assert(E.act(t, 0, { type: 'flip' }));
  assert.equal(t.spent, 1);
  assert(E.act(t, 0, { type: 'rotate' }));
  assert.equal(t.spent, 2);
  assert.equal(t.known[0], null);
  for (const combo of [true, false])
    for (let i = 1; i <= 9; i++) {
      const g = E.create(i, 'campaign', () => 0.37, combo);
      for (let j = 0; g.status === 'playing' && j < 120; j++)
        assert(E.act(g, g.actor, E.choose(E.view(g, g.actor)), () => 0.37));
      assert.notEqual(g.status, 'playing');
      assert(E.restore(g));
    }
});

exercise('paper-diorama', '沿水架桥', ({ game }) => {
  const E = game('engine'),
    water = (x) => E.make('pond', x, 8, { w: 4, d: 6 }),
    s = { objects: [water(7), water(10)] };
  const a = E.make('path', 9, 8, {
    variant: 1,
    points: [
      [1, 8],
      [8, 8],
      [8, 8],
      [17, 8],
    ],
  });
  assert.deepEqual(E.crossings(s, a), [
    [
      [5, 8],
      [8, 8],
      [12, 8],
    ],
  ]);
  assert.deepEqual(E.crossings(s, { ...a, variant: 0 }), []);
  assert.deepEqual(
    E.crossings(s, {
      ...a,
      points: [
        [1, 5],
        [17, 5],
      ],
    }),
    [],
  );
  const ed = new E.Editor(s);
  ed.add(a);
  let path = ed.scene.objects.at(-1);
  ed.move(path.id, 0, 5);
  assert.deepEqual(E.crossings(ed.scene, ed.scene.objects.at(-1)), []);
  ed.undo();
  assert.deepEqual(E.crossings(ed.scene, ed.scene.objects.at(-1)), E.crossings(s, a));
});

exercise('raindrop-trip', '单向水闸', ({ game, source }) => {
  const E = game('engine'),
    levels = Function('Rain', source('levels').split('if(typeof module')[0] + ';return Windows')(E);
  assert.equal(levels.length, 26);
  for (const l of levels.slice(18)) {
    let s = l.start,
      gates = new Set();
    const path = E.solve(l, s);
    assert.equal(path.length, l.par);
    for (const d of path) {
      const r = E.tilt(l, s, d, true);
      s = r.end;
      for (const step of r.steps)
        for (const { p, to } of step.paths)
          if (p !== to && E.gates.includes(l.tiles[to])) {
            assert.equal(E.gates.indexOf(l.tiles[to]), E.dirs.indexOf(d));
            gates.add(to);
          }
      assert.equal(E.sum(s.drops.map((d) => d.v)) + s.dew.length + l.quota - E.sum(s.need), l.total);
    }
    assert.equal(gates.size, [...l.tiles].filter((c) => E.gates.includes(c)).length);
    assert.equal(E.status(l, s), 'won');
  }
  const l = levels[18],
    back = E.tilt(l, E.tilt(l, l.start, 'R').end, 'L');
  assert.equal(back.end.drops[0].p, 4);
  assert.equal(E.tilt(l, back.end, 'L'), null);
});

exercise('skipping-stones', '水上反旋', ({ game }) => {
  const E = game('engine'),
    gesture = (a, b, f = 0.25) =>
      E.gesture([
        { x: 0, y: 0 },
        { x: a, y: f },
        { x: b, y: 0.75 },
        { x: 0, y: 1 },
      ]);
  const first = gesture(0.21, -0.21),
    next = gesture(0.21, -0.21, 0.5);
  assert.equal(first.flip, 3);
  assert.equal(next.flip, 4);
  assert.equal(gesture(0.05, -0.05).flip, undefined);
  for (const id of [0, 1, 2]) {
    const s = E.simulate(first, id, 0),
      t = E.simulate(gesture(-0.21, 0.21), id, 0),
      u = E.simulate(gesture(0.21, 0), id, 0);
    assert.equal(s[2].flip, true);
    assert(s[2].x > 0 && s.at(-1).x < 0 && u.at(-1).x > 0);
    assert(s[3].v < u[3].v);
    assert.equal(s.length, t.length);
    s.forEach((p, i) => assert(Math.abs(p.x + t[i].x) < 1e-9));
  }
});

exercise('cat-portrait', '单猫定格', ({ game }) => {
  const E = game('studio'),
    r = E.start(0);
  assert(!E.hold(r, 0, 0));
  E.use(r, 0);
  r.time = 1;
  const p = E.frame(r, 1).poses[0];
  assert.equal(p.status, 'gold');
  assert(E.hold(r, 0, 1));
  assert(!E.hold(r, 1, 1));
  E.use(r, 0);
  r.time = 1.25;
  const f = E.frame(r, 1.25);
  assert.equal(f.poses[0].phase, p.phase);
  assert.equal(f.poses[1].status, 'turn');
  r.time = 2.6;
  const g = E.frame(r, 2.6);
  assert.equal(g.poses[0].progress, p.progress);
  assert(!g.poses[0].locked);
  assert(!E.hold(r, 1, 2.6));
  assert.equal(g.stars, 2);
});

exercise('sofa-cats', '斜抛上沙发', ({ game, source }) => {
  let G;
  const noop = () => {};
  Function(
    'softPlay',
    source('game'),
  )((mk) => {
    G = mk({
      clamp: (x, a, b) => Math.max(a, Math.min(x, b)),
      rand: () => 0,
      gain: noop,
      tell: noop,
      burst: noop,
      float: noop,
      collect: noop,
      t: (k) => k,
    });
  });
  const settle = (s) => {
    for (let n = 0; n < 500 && G.active(s); n++) G.step(s, 1 / 60);
    assert(!G.active(s));
    assert(G.valid(s));
  };
  const toss = (x, y) => {
    const s = G.init();
    G.tap(s, x, y);
    const vx = s.cats.at(-1).vx;
    settle(s);
    return vx;
  };
  assert.equal(toss(23, 230), -toss(375, 230));
  assert(toss(23, 268) > toss(23, 176));
  assert.equal(toss(67, 190), 0);
  assert.equal(toss(23, 330), 0);
  for (const side of [25, 375]) {
    const s = G.init();
    for (let i = 0; i < 38 && !s.end; i++) {
      G.tap(s, side, 168 + ((i * 71) % 110));
      settle(s);
    }
  }
});

exercise('bun-bake', '整盘换位烘烤', ({ game, source }) => {
  let G;
  const aim = {};
  const noop = () => {};
  Function(
    'softPlay',
    source('game'),
  )((mk) => {
    G = mk({
      aim,
      clamp: (x, a, b) => Math.max(a, Math.min(x, b)),
      rand: () => 0,
      gain: noop,
      tell: noop,
      burst: noop,
      float: noop,
      collect: noop,
      t: (k) => k,
    });
  });
  const settle = (s) => {
    for (let n = 0; n < 500 && G.active(s); n++) G.step(s, 1 / 60);
    assert(!G.active(s));
    assert(G.valid(s));
  };
  const s = G.init(),
    first = s.food[0];
  G.preview(s, { x: first.x, y: first.y });
  assert.equal(G.preview(s, { x: 285, y: 351 }), 'shift');
  G.tap(s, 285, 351);
  settle(s);
  assert.equal(s.turn, 0);
  assert.equal(s.food.length, 4);
  assert.equal(s.food.filter((b) => b.k === 2).length, 2);
  assert.equal(s.food[0].h, 0);
  assert.equal(s.food[1].h, 2);
  s.food[2].h = 4;
  const pos = (b) => ({ x: b.x, y: b.y });
  assert.equal(G.preview(s, pos(s.food[2])), 'single');
  assert.notEqual(G.preview(s, pos(s.food[0])), 'burnShift');
  G.tap(s, s.food[2].x, s.food[2].y);
  settle(s);
  s.food[1].h = 4;
  G.preview(s, pos(s.food[0]));
  assert.equal(G.preview(s, { x: 84, y: 82 }), 'burnShift');
});

exercise('perspective-snap', '锁位移机', ({ source }) => {
  const w = {};
  Function('window', source('optics'))(w);
  const E = w.SnapOptics;
  for (const [scene, r] of E.reels.entries()) {
    for (const name of [r.hero, ...r.shots.map((a) => a[0])]) E.images[name] = { width: 500, height: 400 };
    const start = E.fresh(scene),
      get = (c) => {
        const v = E.layout(c);
        return [v.hero, ...v.props.map((p) => p.box)];
      };
    for (const [i, b] of get(start).entries()) {
      const c = { ...start, x: start.x - 46, y: start.y + 75, mm: start.mm + 4 };
      const lock = { name: b.name, u: 0.37, v: 0.61, x: b.x + b.w * 0.37, y: b.y + b.h * 0.61 };
      assert(E.register(c, lock));
      const a = get(c)[i];
      assert(Math.hypot(a.x + a.w * 0.37 - lock.x, a.y + a.h * 0.61 - lock.y) < 1e-6);
      assert(!E.register(c, { ...lock, x: -3000 }));
      assert.equal(c.u, -275);
    }
  }
});

exercise('goose-rings', '引绳纠偏', ({ source }) => {
  let G;
  const s = {},
    noop = () => {};
  const env = {
    s,
    L: 0,
    T: 0,
    PI: Math.PI,
    tau: Math.PI * 2,
    sin: Math.sin,
    cos: Math.cos,
    floor: Math.floor,
    sqrt: Math.sqrt,
    min: Math.min,
    max: Math.max,
    abs: Math.abs,
    hypot: Math.hypot,
    clamp: (x, l = 0, h = 1) => Math.min(h, Math.max(l, x)),
    seq: (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)),
    flash: noop,
    end: noop,
    tell: noop,
    mark: noop,
    save: noop,
    t: (k) => k,
    R: () => 0.5,
    mount: (g) => {
      G = g;
    },
  };
  vm.runInNewContext(source('play'), env);
  G.init();
  function pull(delay, roll = false, x = 115) {
    s.fly = null;
    G.init();
    s.roll = roll;
    G.down(x, 104);
    G.up(x, 104);
    G.step(delay);
    G.down(399, 260);
    const hit = s.fly.p[0];
    G.down(0, 240);
    assert.equal(s.fly.p[0], hit);
    return hit;
  }
  assert(pull(0.08) > pull(0.19));
  assert(pull(0.08) > pull(0.08, true));
  assert.equal(pull(0.12, false, 360), 389);
  assert.equal(pull(0.49), 115);
  G.step(0.07);
  assert(!s.toys[1].got);
  pull(0.1, true);
  G.step(0.72);
  assert.equal(s.land.y, 53);
});

exercise('trait-swap', '本领接力', ({ source }) => {
  let G;
  const noop = () => {},
    env = {
      L: 0,
      T: 0,
      flash: noop,
      end: noop,
      tell: noop,
      mark: noop,
      save: noop,
      t: (k) => k,
      mount: (g) => {
        G = g;
      },
      document: { querySelector: () => ({ getContext: noop }) },
    };
  vm.createContext(env);
  const ink = fs.readFileSync(path.join(root, 'assets', 'folio', 'ink.js'), 'utf8').replaceAll('\r\n', '\n');
  vm.runInContext(ink, env);
  vm.runInContext(source('play'), env);
  function init(level) {
    env.s = {};
    env.L = level;
    env.R = vm.runInContext('random(719+L*2503)', env);
    G.init();
    return env.s;
  }
  let longer = 0;
  for (let l = 1; l < G.count; l++) {
    const s = init(l),
      normal = s.par;
    G.act('relay');
    assert(s.par >= normal);
    if (s.par > normal) longer++;
    for (let step = 0; step < s.par; step++) {
      G.act('hint');
      const link = s.hint;
      assert(link);
      if (s.pair) assert(link.some((i) => s.pair.includes(i)));
      for (const i of link) G.down(80 + (i % 2) * 209, 220 + (Math.floor(i / 2) - (s.n / 2 - 1) / 2) * 144);
    }
    assert.equal(s.p.join(), s.want.join());
    assert.equal(s.m, s.par);
  }
  assert(longer >= 5);
});

exercise('pearl-bay', '牵泡绕行', ({ source }) => {
  let G;
  const noop = () => {},
    env = {
      L: 0,
      T: 0,
      flash: noop,
      end: noop,
      tell: noop,
      mark: noop,
      save: noop,
      t: (k) => k,
      mount: (g) => {
        G = g;
      },
      document: { querySelector: () => ({ getContext: noop }) },
    };
  vm.createContext(env);
  const ink = fs.readFileSync(path.join(root, 'assets', 'folio', 'ink.js'), 'utf8').replaceAll('\r\n', '\n');
  vm.runInContext(ink, env);
  vm.runInContext(source('play'), env);
  function init(level) {
    env.s = {};
    env.L = level;
    env.R = vm.runInContext('random(719+L*2503)', env);
    G.init();
    return env.s;
  }
  const s = init(0);
  s.fish = [];
  s.pearls = [{ x: 130, y: 210, r: 70 }];
  G.down(226, 210);
  for (let i = 0; i < 12; i++) G.step(1 / 60);
  assert.equal(s.active.r, 19);
  G.move(92, 305);
  for (let i = 0; i < 42; i++) {
    G.step(1 / 60);
    const p = s.active;
    assert(Math.hypot(p.x - 130, p.y - 210) >= p.r + 70 - 1e-5);
  }
  assert(s.active.y > 260 && s.active.x < 196);
  assert(s.active.r < 43);
  G.move(450, 450);
  for (let i = 0; i < 120; i++) G.step(1 / 60);
  assert(s.active.x + s.active.r <= 408);
  G.cancel();
  assert.equal(s.left, 8);
  G.down(80, 90);
  s.fish = [{ x: 185, y: 90, vx: 0, vy: 0 }];
  G.move(300, 90);
  for (let i = 0; i < 60; i++) G.step(1 / 60);
  assert.equal(s.left, 7);
  assert(!s.active);
});

exercise('thread-bloom', '逐钉手绕', ({ source, extract }) => {
  const E = extract(source('loom'), 'Loom').Loom,
    knots = [13, 31, 6, 19, 42];
  for (let shape = 0; shape < 5; shape++)
    for (let step = 1; step <= 23; step++) {
      const pins = E.boards[shape],
        p = E.route(shape, step, knots);
      assert.equal(p.at(-1), p[0]);
      assert.equal(p.length, pins.length + 1);
      assert.equal(new Set(p).size, pins.length);
      knots.forEach((n, i) => assert.equal(p[i + 1], pins[n + (shape === 4 && i % 2 === 0 ? 47 : 0)]));
    }
  const blank = E.blank();
  for (const bad of [[1, 1], [0], [48], [3.2], '1,2', null]) {
    blank.layers[0].knots = bad;
    assert(!E.validPiece(blank));
  }
  const level = E.study(0);
  level.working.knots = knots;
  assert(!E.validStudy(level));
});

exercise('soap-slide', '交替脚垫', ({ game, source }) => {
  const { rink } = game('rules').SoapRules,
    levels = Function('window', source('levels') + ';return window.SoapLevels')({});
  assert.equal(levels.length, 84);
  for (const rows of levels.slice(72)) {
    const b = rink(rows),
      dist = b.solve();
    let state = b.initial,
      flips = 0;
    while (state !== b.home) {
      const next = [0, 1, 2, 3].map((i) => b.slide(state, i)).find((s) => dist.get(s) === dist.get(state) - 1);
      assert.notEqual(next, undefined);
      if (b.raised(b.grid[next & 63], state >>> 6)) {
        assert(!b.raised(b.grid[next & 63], next >>> 6));
        flips++;
      }
      state = next;
    }
    assert(flips >= 2);
    assert.equal(b.remaining(state), 0);
  }
});

exercise('water-marbling', '隔齿逆梳', ({ source, extract }) => {
  const E = extract(source('ink'), 'Marbling').Marbling,
    act = { m: 1, c: 0, b: 0, d: 1, s: 1, p: [200, 105, 205, 105], counter: true };
  for (const j of [-2, -1, 0, 1, 2]) {
    const row = { films: [{ minX: 195, maxX: 205, minY: 50, maxY: 160, points: [200, 105 + j * 21] }] };
    E.apply(row, act);
    assert.equal(Math.sign(row.films[0].points[0] - 200), Math.abs(j) === 1 ? -1 : 1);
  }
  act.p = [200, 105, 205, 105, 210, 105, 215, 105];
  const b = E.base(0),
    other = E.copy(b);
  E.apply(b, act);
  for (let i = 2; i < act.p.length; i += 2) E.segment(other, act, i);
  assert.deepEqual(b, other);
});

exercise('rug-rescue', '盘刷蓄泡', ({ game, source, extract }) => {
  const { rugBrush } = extract(source('game').split('(() => {')[0], 'rugBrush');
  for (const direction of [-1, 1]) {
    const b = rugBrush();
    for (let i = 0; i < 18; i++) assert.equal(b(45 * (-1) ** i, 0), 0);
    let power = 0;
    for (let i = 0; i < 17; i++) power = b(17 * Math.sin(i * 0.4), 17 * Math.cos(i * 0.4) * direction);
    assert(power > 0.66);
    const a = b(30 * Math.sin(6.4), 30 * Math.cos(6.4) * direction);
    assert(a < power);
    assert.equal(b(450, 0), 0);
  }
  const small = rugBrush();
  for (let i = 0; i < 12; i++) assert.equal(small(4 * Math.sin(i * 0.6), 4 * Math.cos(i * 0.6)), 0);
});

exercise('fossil-find', '三点剥壳', ({ source, extract }) => {
  const { fossilWedge } = extract(source('play').split('(() => {')[0], 'fossilWedge');
  const a = { x: -130, y: 100 },
    b = { x: 0, y: -110 },
    c = { x: 130, y: 100 };
  for (const order of [
    [a, b, c],
    [b, a, c],
  ]) {
    const inside = fossilWedge(order);
    assert(inside(a));
    assert(inside({ x: 0, y: 0 }));
    assert(!inside({ x: 105, y: -80 }));
  }
  assert.equal(fossilWedge([a, a, b]), null);
  assert.equal(fossilWedge([a, { x: 0, y: 100 }, c]), null);
});

exercise('cookie-carriers', '转角扫莓', ({ game, source }) => {
  const E = game('engine').CookieEngine;
  const B = Function('window', source('levels') + ';return window.CookieBook')({ CookieEngine: E });
  assert.equal(B.maps.length, 64);
  for (const m of B.maps.slice(-8)) {
    const l = B.build(m),
      path = E.solve(l);
    let s = l.start;
    for (const k of path) {
      const turn = E.turn(l, s, k);
      if (l.tiles[turn.corner] === '!') assert(!E.fruitAt(l, turn.state, turn.corner));
      s = turn.state;
      for (const i of s.ends) assert.notEqual(l.tiles[i], '!');
    }
    assert(E.won(l, s));
  }
  const l = B.build(B.maps[56]);
  assert.equal(E.turn(l, l.start, 3).error, 'hedge');
  const cut = E.turn(l, l.start, 0).state;
  assert.equal(cut.picked, 1);
  const back = E.turn(l, cut, 1).state;
  assert.equal(E.turn(l, back, 3).error, 'hedge');
});

exercise('flip-room', '磁扣房', ({ game }) => {
  const E = game('room'),
    defs = game('levels').magnetic;
  assert.equal(defs.length, 12);
  for (const d of defs) {
    const room = E.create(d);
    const route = room.solve();
    assert.equal(E.flips(route), d.par);
    let s = room.initial();
    for (const a of route) {
      const after = room.move(s, a);
      assert(!after.wet);
      if (room.latched(s, 1)) assert.equal(after.p[1], s.p[1]);
      assert(new Set(after.p).size === after.p.length);
      assert(!room.latched(after, 0));
      for (const id of room.yarn) assert(!room.latched(after, id));
      s = after;
    }
    assert(room.latched(s, 1));
    assert(room.won(s));
  }
  const unlatched = E.create({ ...defs[0], magnets: [] });
  assert.equal(unlatched.solve(), null);
});

exercise('gomoku', '双向试摆', ({ game }) => {
  const E = game('engine'),
    g = E.createGame();
  for (const i of [108, 52, 109, 67, 110, 82, 111, 97]) assert(E.play(g, i));
  const copy = E.variation(g),
    points = E.winPoints(copy);
  assert.deepEqual([points.get(112), points.get(107), points.get(37)], [3, 1, 2]);
  assert(E.play(copy, 112));
  assert.equal(copy.winner, 1);
  assert.equal(g.board[112], 0);
  assert(E.undoTurn(copy, 1));
  assert.equal(copy.over, false);
  assert.deepEqual(copy.board, g.board);
  assert(!E.undoTurn(copy, 1));
  const last = E.createGame();
  for (let i = 0; i < 224; i++) {
    last.board[i] = (Math.floor(i / 15) + 2 * (i % 15)) % 4 < 2 ? 1 : 2;
    last.moves.push({ index: i, player: last.board[i] });
  }
  const end = E.variation(last);
  assert(E.play(end, 224));
  assert(end.over);
  assert.equal(end.winner, 0);
});

exercise('shadow-theatre', '竹杆并握', ({ game, source }) => {
  const script = source('game'),
    body = script.slice(script.indexOf('  function carry('), script.indexOf('  function shift('));
  const carry = Function(
    'confine',
    body + ';return carry',
  )((b) => {
    b.x = Math.max(0, Math.min(90, b.x));
    b.y = Math.max(10, b.y);
  });
  for (const sign of [-1, 1])
    for (const x of [0, 30, 80, 100]) {
      const a = { x, y: 35 },
        b = {},
        start = { x: 30, y: 50 },
        other = { x: 60, y: 20 };
      carry(a, b, start, other, sign);
      assert.equal(a.y, 40);
      assert.equal(b.y, 10);
      assert.equal(b.x - 60, sign * (a.x - 30) || 0);
      assert(b.x >= 0 && b.x <= 90);
      if (x === 100 && sign === 1) assert.equal(a.x, 60);
    }
});

exercise('paper-reversi', '少子局', ({ game }) => {
  const B = game('book'),
    R = game('rules');
  function solve(s, side) {
    if (!s.turn) return -R.margin(s.board, side);
    const children = s.moves.map((m) => solve(R.play(s, m.square), side));
    return (s.turn === side ? Math.max : Math.min)(...children);
  }
  for (const lesson of B.lessons.slice(8)) {
    const s = { ...lesson.start, few: true };
    const expected = solve(s, s.turn);
    const ranked = R.exactMoves(s);
    for (const m of ranked) assert.equal(m.value || 0, solve(R.play(s, m.square), s.turn) || 0);
    assert.equal(ranked[0].value || 0, expected || 0);
    assert.equal(
      R.chooseMove(s, 'expert', () => 0),
      ranked[0].square,
    );
    assert.equal(R.analyze(s)[0].square, ranked[0].square);
    let final = s;
    while (final.turn) final = R.play(final, R.exactMoves(final)[0].square);
    assert.equal(B.finished({ key: 'few', side: s.turn }, [s, final]), expected > 0);
  }
  const data = B.restore({ v: 1, mode: 'few', side: -1, level: 'easy', lines: { few: [19], solo: [26] } });
  assert.equal(data.few.side, 1);
  assert.equal(B.options(data).level, 'advanced');
  assert.deepEqual(data.lines, { few: [19], solo: [26] });
});

exercise('peg-solitaire', '护送金豆', ({ source, extract }) => {
  const P = extract(source('puzzles'), 'PegPuzzles').PegPuzzles;
  assert.equal(P.boards.filter((b) => b.escort).length, 12);
  assert.equal(P.dailyCount, 366);
  const B = Function(
    'PegPuzzles',
    'window',
    source('notebook') + ';return PegBook',
  )(P, {
    BooplandStorage: {
      getItem() {
        return null;
      },
    },
  });
  for (const b of [...P.boards, ...Array.from({ length: P.dailyCount }, (_, i) => P.daily(i))]) {
    let s = b.initial;
    assert.equal(P.remaining(s), b.route.length + 1);
    if (b.escort) {
      const ban = b.jumps.find((m) => m.over.bit === P.gold(s) && (s & m.mask) === m.pair);
      assert(ban && !P.legal(s, ban));
      assert.equal(B.decode(b, ban.code), null);
      assert.equal(P.jump(b, s, ban.from.name, ban.to.name), s);
    } else assert.equal(P.gold(s), 0n);
    for (const m of b.route) {
      assert(P.legal(s, m));
      const next = P.step(s, m);
      assert.equal(P.step(next, m), s);
      if (b.escort) assert(P.gold(next) & next);
      s = next;
    }
    assert(P.won(b, s));
    assert.equal(P.remaining(s), 1);
    if (b.escort) {
      assert.equal(P.gold(s), b.goal.bit);
      assert.deepEqual(B.decode(b, B.encode(b.route), true), b.route);
      s = b.initial;
      for (let i = 0; i < b.route.length; i++) {
        const m = b.known.get(s);
        assert(P.legal(s, m));
        s = P.step(s, m);
      }
      assert(P.won(b, s));
    }
  }
});
