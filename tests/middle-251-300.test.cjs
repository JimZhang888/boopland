'use strict';
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const { test } = require('node:test');
const root = path.resolve(__dirname, '..');
function check(slug, label, body) {
  test(slug + ' · ' + label, () => {
    const dir = path.join(root, 'games', slug);
    const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8').replaceAll('\r\n', '\n');
    const lib = (file) => require(path.join(dir, file));
    const extract = (source, expose, scope = {}) =>
      Function(...Object.keys(scope), source + '\n;return ' + expose)(...Object.values(scope));
    return body({ dir, read, lib, extract });
  });
}
check('school-goalkeeper', '同列变向保留起跳，所有球路判定与回放一致', ({ read, extract }) => {
  const E = extract(read('engine.js'), 'window.KeeperEngine', { window: {} });
  let bends = 0;
  for (const mode of E.modes) {
    const g = { ...E.fresh(mode), seed: 123 };
    for (const k of E.makeKicks(g)) {
      const b = E.band(k, null),
        delta = (b.open + b.close) / 2,
        m = { lean: null, dive: { zone: E.otherHeight(k.zone), delta } };
      assert(['height', 'tricked'].includes(E.judge(k, m).reason));
      const edge = Math.min(delta + 380, k.flight - 150);
      assert(E.canReach(k, m, k.zone, edge));
      assert(!E.canReach(k, m, k.zone, edge + 0.1));
      assert(!E.canReach(k, m, (k.zone + 1) % 6, edge));
      const changed = { ...m, turn: edge };
      assert(!E.canReach(k, changed, k.zone, edge));
      assert.equal(E.judge(k, changed).reason, 'save');
      assert.deepEqual(E.keeperAt(k, changed, edge), E.keeperAt(k, m, edge));
      assert.equal(E.keeperAt(k, changed, k.flight).gloveY, E.point(k.zone).y);
      g.moves.push(changed);
      if (k.spin) bends++;
    }
    assert.equal(E.summary(g).saves, g.moves.length);
    const doc = { version: 1, games: { [mode]: g } };
    assert.deepEqual(E.restore(JSON.stringify(doc)).games[mode], g);
    g.moves[0].turn = 3000;
    assert(!E.restore(JSON.stringify(doc)).games[mode]);
  }
  assert(bends);
});

check('kite-on-the-wind', '横切预判与实际滑行一致，每段只给一次且最后三秒留给特技', ({ read, extract }) => {
  const F = extract(read('flight.js'), 'KiteFlight');
  for (let rig = 0; rig < 4; rig++)
    for (const pull of [1, -1]) {
      const s = F.launch(null, 0, rig);
      assert(!F.trim(s));
      for (let i = 0; i < 90; i++) F.advance(s, pull);
      const old = { ...s },
        expected = F.coast(s);
      assert(F.trim(s));
      assert(!F.trim(s));
      assert(Math.abs(s.speed) < Math.abs(old.speed) * 0.15);
      assert(Math.abs(s.tension - 0.5) < Math.abs(old.tension - 0.5));
      const after = F.coast(s);
      assert((expected - after) * pull > 2);
      for (let i = 0; i < 96; i++) F.advance(s, 0);
      assert(Math.abs(s.altitude - after) < 1e-8);
      assert.equal(s.points, 0);
      Object.assign(s, { legTime: s.leg.duration - F.stepSize, altitude: s.leg.height });
      F.advance(s, 0);
      assert(!s.trimUsed);
      s.speed = 2;
      assert(F.canTrim(s));
      s.legTime = s.leg.duration - 3;
      assert(!F.trim(s));
      F.stunt(s);
      assert(s.trick);
    }
});

check('woodland-shutter', '追焦维持前景留白，失去目标、拍照及换鸟解除', ({ lib }) => {
  const F = lib('field.js'),
    J = lib('journal.js'),
    book = J.load(() => null, F.daily()),
    v = F.world(800, 480);
  const s = (book.state = F.outing(() => 0.5, false, 0, 1));
  s.time = 3.4;
  s.focusing = true;
  const pos = () => F.pose(1, s.time, F.fieldView(s, v)),
    gap = () => F.viewfinder(s, v).y - pos().y;
  F.aimAt(s, pos().x + (pos().face * F.frame.w) / 6, pos().y + 5, v);
  assert(!F.pan(s, v));
  F.tick(s, 0.8, v);
  const offset = gap();
  assert(F.pan(s, v));
  const data = {};
  J.save(book, (k, val) => (data[k] = val));
  assert(J.load((k) => data[k], F.daily()).state.panning);
  const fixed = { ...s, aim: { ...s.aim }, panning: false };
  F.tick(s, 1, v);
  F.tick(fixed, 1, v);
  assert(Math.abs(gap() - offset) < 0.001);
  const photo = F.shoot(s, v);
  assert(photo.lead);
  assert(photo.position > F.shoot(fixed, v).position);
  assert(!s.panning);
  assert(F.pan(s, v));
  assert(!F.pan(s, v));
  F.pan(s, v);
  F.aimAt(s, 0, 0, v);
  F.tick(s, 0.04, v);
  assert(!s.panning);
  s.panning = true;
  F.next(s);
  assert(!s.panning);
});

check('last-ferry', '草稿逐航次校验乘客、潮汐、燃油，且不污染主航次', ({ lib }) => {
  const P = lib('puzzles.js');
  let oil = 0;
  for (const l of P.levels) {
    const way = P.shortest(l),
      s = P.newGame();
    for (let i = 0; i < way.length; i++) {
      const copy = JSON.stringify(s),
        d = P.draft(l, s, way.slice(i, i + 5));
      assert(d);
      assert.equal(d.spent, P.replay(l, way.slice(0, i + 5)).spent);
      assert.equal(d.turn, Math.min(i + 5, way.length));
      assert.equal(JSON.stringify(s), copy);
      assert.equal(P.draft(l, s, [way[i], 0]), null);
      s.selected = way[i];
      P.sail(l, s);
    }
    assert.equal(P.draft(l, s, [1]), null);
    if (l.oil) {
      oil++;
      const use = P.newGame();
      use.spent = l.oil;
      assert.equal(P.draft(l, use, way.slice(0, 1)), null);
    }
  }
  assert(oil);
});

check('weather-florist', '换花消耗最早到期的两枝，每日仅一次，成本及日记守恒', ({ lib }) => {
  const F = lib('engine.js'),
    s = F.start();
  assert(!F.barter(s, 0, 1));
  F.open(s, [1, 0, 0, 0, 0]);
  F.close(s);
  F.next(s);
  F.open(s, [2, 0, 0, 0, 0]);
  const costs = s.stock.map((a) => a.cost),
    cash = s.cash;
  assert(!F.barter(s, 0, 0));
  assert(!F.barter(s, 0, 99));
  assert(!F.barter(s, 4, 1));
  assert(F.barter(s, 0, 1));
  assert.equal(s.cash, cash);
  assert.equal(s.stock[0].cost, costs[0] + costs[1]);
  assert.equal(s.stock[1].qty, 1);
  assert.deepEqual(F.replay(s.journal), s);
  assert(!F.canBarter(s));
  F.close(s);
  assert.equal(s.ledger.at(-1).lostCost, costs[0] + costs[1]);
  assert.equal(F.rewind(s).stock[0].qty, 1);
  F.next(s);
  F.open(s, F.empty());
  assert(F.canBarter(s));
  assert(F.markets.flat().reduce((a, x) => a + x.arrivals + x.booked[1] + 4, 3) <= 300);
});

check('tidepool-journal', '放生留空位、原地点不再刷新且不计入收获', ({ read, extract }) => {
  const F = extract(read('shore.js'), 'Tidepool');
  for (let season = 0; season < 4; season++) {
    const t = F.newTrip(false, false, Math.random, season),
      i = t.flats[0].spots.findIndex(([id]) => F.phase(t, id) === 'open');
    const id = t.flats[0].spots[i][0];
    assert(!F.release(t, id));
    F.inspect(t, i);
    assert.equal(F.gather(t, F.species[id]), 'caught');
    const left = t.left;
    assert(F.release(t, id));
    assert(!F.release(t, id));
    assert.equal(t.left, left - 1);
    assert.equal(F.inspect(t, i), 'empty');
    const save = F.snapshot(t);
    assert.deepEqual(F.restore(save), t);
    save.log.push(['release', id]);
    assert.equal(F.restore(save), null);
    assert.deepEqual(F.back(t).kept, []);
  }
});

check('attic-auction', '跳档改变竞价顺位和实际支付，记录能还原且不越限', ({ read, extract }) => {
  const A = extract(read('auction.js'), 'Auction');
  let different = 0;
  for (let day = 0; day < 5; day++)
    for (let seed = 0; seed < 25; seed++) {
      const s = A.create(day, seed);
      A.start(s);
      const opening = A.nextPrice(s);
      assert(A.act(s, 0, 'jump'));
      assert.equal(s.price, opening + A.step);
      assert(!A.restore({ ...A.pack(s), moves: [[null, 1, -1, 1]] }));
      const restored = A.restore(A.pack(s));
      assert.deepEqual(restored, s);
      while (s.phase === 'bid') {
        for (const actor of [1, 2]) {
          const [a, b] = A.range(s, actor);
          assert(a <= A.limit(s, actor) && b >= A.limit(s, actor));
        }
        if (s.turn) A.computer(s);
        else {
          assert(!A.act(s, 0, 'jump'));
          A.act(s, 0, 'raise') || A.act(s, 0, 'pass');
        }
      }
      const sale = s.sales[0];
      if (sale.price !== A.winningBid(s, sale)) different++;
      assert.equal(s.funds[sale.buyer], A.days[day].funds[sale.buyer] - sale.price);
      assert.deepEqual(A.restore(A.pack(s)), s);
      A.next(s);
      A.start(s);
      s.funds[0] = A.nextPrice(s);
      assert(!A.act(s, 0, 'jump'));
      assert(A.act(s, 0, 'raise'));
    }
  assert(different);
});

check('hillside-inn', '双人联排只用同层邻房，移位保留其他住客，交换可读档', ({ lib }) => {
  const H = lib('inn.js');
  for (const mode of Object.keys(H.modes)) {
    const s = H.create(mode),
      guests = H.bookings(s),
      g = guests.find((g) => g.friend);
    assert(H.place(s, guests[0].id, 1));
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const p = H.pairedRooms(s, g.id, i, j);
        assert.equal(Boolean(p), i !== 1 && j !== 1 && H.adjacent(i, j));
        if (p) {
          const q = H.pairedRooms(p, g.id, j, i);
          assert.equal(H.locate(q, g.id), j);
          assert.equal(H.locate(q, g.friend), i);
          assert.deepEqual(H.restore(H.pack(q)), q);
          assert.equal(q.beds[1], s.beds[1]);
        }
      }
    assert.equal(H.locate(s, g.id), -1);
    H.settle(s);
    assert(!H.pairedRooms(s, g.id, 3, 4));
  }
});

check('pencil-kakuro', '整段试排按交叉线索检查，保留原数字，一步还原笔记', ({ lib }) => {
  const E = lib('engine.js');
  for (const p of lib('puzzles.js').map(E.buildPuzzle)) {
    const s = E.newGame(p);
    for (const r of p.runs) {
      const digits = r.cells.map((i) => p.solution[i]),
        w = E.toggleNote(p, s, r.cells[0], digits[0]);
      const a = E.placeRun(p, w, r.id, digits);
      assert.deepEqual(
        r.cells.map((i) => a.values[i]),
        digits,
      );
      assert.deepEqual(E.undo(p, a).notes, w.notes);
      assert.equal(
        E.placeRun(
          p,
          w,
          r.id,
          digits.map(() => 1),
        ),
        w,
      );
      assert.equal(E.placeRun(p, a, r.id, digits.reverse()), a);
    }
  }
});

check('skyscraper-garden', '侧景换位遵守固定楼和轴向，预览可见数对应换位结果', ({ lib }) => {
  const E = lib('engine.js'),
    levels = lib('levels.js');
  for (const l of [...levels, ...levels.daily]) {
    const n = l.size,
      s = E.createSession(l);
    s.board = l.solution.slice();
    for (let i = 0; i < n * n; i++) {
      for (const to of [((i + 1) % n) + Math.floor(i / n) * n, (i + n) % (n * n), (i + n + 1) % (n * n)]) {
        const b = E.reduceSession(l, s, { type: 'swap', from: i, to });
        if (
          l.givens[i] ||
          l.givens[to] ||
          (Math.floor(i / n) !== Math.floor(to / n) && i % n !== to % n) ||
          s.board[i] === s.board[to]
        )
          assert.equal(b, s);
        else {
          assert.equal(b.board[i], s.board[to]);
          assert.equal(b.board[to], s.board[i]);
          assert.deepEqual(E.reduceSession(l, b, { type: 'undo' }).board, s.board);
          for (const side of ['left', 'right']) {
            const line = E.lineAt(b.board, n, side, Math.floor(i / n));
            assert.equal(E.trace(line).at(-1).count, E.visible(line));
          }
        }
      }
    }
  }
});

check('pocket-civilization', '狭道换防要求双方可行动，分别支付入格地形消耗', ({ lib }) => {
  const G = lib('engine.js');
  for (const scenario of G.SCENARIOS)
    for (const p of [0, 1]) {
      const s = G.create({ scenario }),
        [scout, worker] = G.ownUnits(s, p);
      const x = p ? 9 : 3,
        next = G.act(s, { type: 'move', unit: scout.id, to: G.idx(x, 3) }, p).state;
      const action = G.legalActions(next, p).find((a) => a.type === 'relieve' && a.unit === scout.id);
      assert.equal(action.to, worker.tile);
      const after = G.act(next, action, p);
      assert(after.ok);
      assert.equal(G.unitAt(after.state, worker.tile).moves, 1);
      assert.equal(G.unitAt(after.state, G.idx(x, 3)).id, worker.id);
      assert.deepEqual(G.deserialize(G.serialize(after.state)), after.state);
      assert(!G.act(next, action, 1 - p).ok);
      assert(!G.act(next, { ...action, to: scout.tile }, p).ok);
      const v = G.unitAt(next, worker.tile);
      v.moves = 0;
      assert(!G.act(next, action, p).ok);
      v.moves = 1;
      next.tiles[G.idx(x, 3)].terrain = 'hill';
      assert(!G.act(next, action, p).ok);
    }
});

check('charm-reels', '单线重转只抽选线未锁格，消耗重转券而保留交换券', ({ lib }) => {
  const E = lib('engine.js'),
    go = (s, type, args = {}) => E.reduce(s, { type, ...args });
  for (const r of Object.keys(E.ROUTES))
    for (let lane = 0; lane < 6; lane++) {
      let s = go(E.newGame('line', r), 'spin');
      const ids = s.board.map((_, i) => i).filter((i) => E.track(lane, i));
      s = go(s, 'lock', { index: ids[0] });
      const out = go(s, 'lineRoll', { lane });
      assert.equal(out.rerolls, s.rerolls - 1);
      assert.equal(out.swaps, s.swaps);
      assert.deepEqual(out.locked, s.locked);
      for (let i = 0; i < 9; i++) if (s.locked[i] || !ids.includes(i)) assert.equal(s.board[i], out.board[i]);
      assert.equal(go(out, 'lineRoll', { lane }), out);
      assert.deepEqual(E.restore(E.serialize(out)), out);
      const b = go(out, 'settle');
      assert.deepEqual(E.restore(E.serialize(b)), b);
      for (const i of ids.slice(1)) s = go(s, 'lock', { index: i });
      assert.equal(go(s, 'lineRoll', { lane }), s);
    }
});

check('ricochet-delvers', '移动挡拍拦下落球，偏心与移动方向改变反弹角，不增加球寿命', ({ lib }) => {
  const E = lib('engine.js');
  for (const v of [-1, 0, 1])
    for (const offset of [0, 24, 42]) {
      const s = E.createGame(12);
      E.startWave(s);
      s.autoFire = false;
      const b = E.launch(s, 'ember', 1, 300 + offset, 378, 0, 435);
      E.step(s, { moveX: v });
      const hit = v !== 0 && offset !== 42;
      assert.equal(b.vy < 0, hit);
      assert.equal(s.stats.bounces, Number(hit));
      assert.equal(b.life, 529);
      assert(Math.abs(Math.hypot(b.vx, b.vy) - 435) < 1e-6);
      if (hit) {
        assert.equal(Math.sign(b.vx), offset ? 1 : v);
        assert(s.effects.some((f) => f.radius === 30));
      }
      assert.deepEqual(E.restore(E.serialize(s)), s);
      E.step(s, {});
      assert(!s.hero.paddle);
    }
  const s = E.createGame(11);
  E.startWave(s);
  const b = E.launch(s, 'ember', 1, 335, s.hero.y - 124, -100, 350);
  const before = E.serialize(s);
  assert.equal(E.intercept(s).x, 315);
  assert.equal(E.serialize(s), before);
  b.life = 4;
  assert.equal(E.intercept(s), null);
  b.life = 90;
  b.x = 500;
  assert.equal(E.intercept(s), null);
  b.x = 335;
  s.enemies.push({ x: 325, y: b.y + 32, hp: 50, radius: 14 });
  assert.equal(E.intercept(s), null);
});

check('salvage-shift', '全图声诱与静音共用次数，可转移巡逻目标但挡不住近身发现', ({ lib }) => {
  const E = lib('engine.js');
  for (const s of [E.create(23), E.dispatch(1, 'tool')]) {
    E.start(s);
    const g = s.guards[0],
      from = E.cell(g.x, g.y),
      stock = s.pulse;
    const to = E.center(
      [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]
        .map(([x, y]) => ({ x: x + from.x, y: y + from.y }))
        .find((c) => E.walkable(s, c.x, c.y)),
    );
    assert(!E.lure(s, 0, 0));
    assert.equal(s.pulse, stock);
    assert(E.lure(s, to.x, to.y));
    assert.deepEqual(g.target, to);
    assert.equal(g.alert, 4);
    assert(!E.pulse(s));
    assert.equal(s.pulse, stock - 1);
    const r = E.restore(E.serialize(s));
    assert.deepEqual(r.guards[0].target, to);
    assert(!E.lure(r, to.x, to.y));
    s.player.x = s.cart.x = g.x;
    s.player.y = s.cart.y = g.y;
    E.tick(s);
    assert.equal(g.alert, 5);
  }
});

check('night-guestbook', '联查只公开两人的隐藏差错总数，不记单人核查或代判身份', ({ lib }) => {
  const G = lib('engine.js');
  const seen = new Set();
  for (let seed = 1; seed <= 32; seed++) {
    const s = G.create(seed);
    G.act(s, { type: 'start', plan: 'balanced' });
    const cost = s.checks;
    const pair = (a, b) => G.act(s, { type: 'pair', a, b }).ok;
    assert(!pair(1, 1));
    assert(!pair('0', 2));
    assert(pair(0, 1));
    assert(!pair(2, 3));
    assert.equal(s.checks, cost - 1);
    const wrong = s.guests.slice(0, 2).filter((g) => !G.proof(s, g)[2].matches).length;
    seen.add(wrong);
    assert.deepEqual(s.pair, { a: 0, b: 1, errors: wrong });
    for (const i of [0, 1]) {
      const g = G.publicGuest(s, i);
      assert(!g.word && !g.serial && !g.decision && !g.checked.length);
    }
    assert.deepEqual(G.deserialize(G.serialize(s)), s);
    for (let index = 0; index < 5; index++) G.act(s, { type: 'decide', choice: 'leave', index });
    G.act(s, { type: 'settle' });
    G.act(s, { type: 'next' });
    assert(!s.pair);
  }
  assert(seen.size >= 2);
});

check('rescue-dispatch', '预约时不扣体力，返站后复核再派出，冲突时自动取消', ({ lib }) => {
  const E = lib('engine.js'),
    s = E.apply(E.createGame(), { type: 'start' }).state,
    t = s.tasks[2],
    p = E.options(s, t)[0];
  const plan = { type: 'reserve', task: t.id, tick: p.tick, team: p.ids };
  assert(!E.apply(s, { ...plan, tick: 0 }).ok);
  const a = E.apply(s, plan).state;
  assert.deepEqual(a.heroes, s.heroes);
  assert.deepEqual(E.restore(E.serialize(a)), a);
  assert(!E.apply(a, { type: 'unreserve', task: t.id }).state.tasks[2].booking);
  const b = E.apply(a, { type: 'skip' }).state;
  assert.equal(b.tick, 1);
  assert.equal(b.tasks[2].status, 'active');
  assert(!b.tasks[2].booking);
  const ref = E.apply(E.apply(s, { type: 'advance' }).state, { type: 'dispatch', team: p.ids, task: t.id }).state;
  assert.deepEqual(ref.heroes, b.heroes);
  assert.deepEqual(ref.tasks, b.tasks);
  assert.equal(ref.rng, b.rng);
  const busy = E.apply(a, { type: 'dispatch', task: s.tasks[0].id, team: p.ids }).state;
  const c = E.apply(busy, { type: 'advance' }).state;
  assert.equal(c.tasks[2].status, 'waiting');
  assert(!c.tasks[2].booking);
  assert.equal(c.log.at(-1).key, 'unreserved');
  assert(E.validate(c));
});

check('deep-dig-notebook', '震裂需足够电力和至少两面可凿墙，保留末击与矿藏', ({ lib }) => {
  const E = lib('engine.js'),
    s = E.newGame(),
    pulse = () => E.perform(s, { type: 'pulse' }).ok;
  assert(!pulse());
  while (!s.y) E.perform(s, { type: 'step', dx: 0, dy: 1 });
  const p = E.pulsePlan(s);
  assert.equal(p.faces.length, 3);
  assert.equal(p.saved, 6);
  const energy = s.energy;
  s.energy = 2;
  assert(!pulse());
  s.energy = energy;
  const used = s.used;
  assert(pulse());
  assert.equal(s.energy, energy - 2);
  assert.equal(s.used, used + 2);
  assert.equal(s.dug, 1);
  assert.equal(s.bag.length, 0);
  assert(!pulse());
  for (const f of p.faces) assert.equal(s.hp[f.id], 1);
  assert.deepEqual(E.deserialize(E.serialize(s)).state, s);
  assert.equal(E.perform(s, { type: 'step', dx: 0, dy: 1 }).code, 'mined');
  assert.equal(s.bag.length, 1);
});

check('relic-cabinet', '合称三件用两两总重唯一还原，只记录正确的天平读数', ({ lib }) => {
  const E = lib('engine.js'),
    D = lib('data.js');
  for (let seed = 0; seed < 50; seed++) {
    const s = E.create(seed),
      ids = E.tray(seed, 0).slice(0, 3),
      w = ids.map((id) => D.items[id].mass);
    const sums = E.pairSums(s, ids);
    assert.equal((sums[0] + sums[2] - sums[1]) / 2, w[0]);
    assert(!E.pairSums(s, [ids[0], ids[0], ids[1]]));
    assert(!E.pairSums(s, [...ids, 30]));
    const weigh = (weights) => E.act(s, { type: 'balance', ids, weights });
    assert.deepEqual(weigh([40, 0, 90]), s);
    const next = weigh(w);
    assert.deepEqual(next.identities, {});
    assert.equal(next.trust, s.trust);
    const r = E.restore(E.serialize(next));
    assert(!r.recovered);
    for (const id of ids) assert.deepEqual(r.state.observations[id], ['scale']);
    assert.deepEqual(E.act(next, { type: 'balance', ids, weights: w }), next);
  }
});

check('wasteland-rewild', '调换湿地会改写下游自持，非法移栽不消耗资源', ({ lib }) => {
  const E = lib('engine.js');
  let s = E.create();
  for (const c of s.cells) if (c.base === 'soil') c.clean = true;
  for (const i of [8, 14, 20]) s = E.act(s, 'wet', i).state;
  s = E.act(s, 'grass', 26).state;
  s = E.act(s, 'forest', 9).state;
  assert(E.ecology(s).stable.has(26));
  const raw = E.clone(s);
  for (const to of [8, 2, 35, '9', -1]) assert(E.transplant(s, 8, to).error);
  assert(E.transplant({ ...s, credit: 0 }, 8, 9).error);
  assert.deepEqual(s, raw);
  const r = E.transplant(s, 8, 9).state;
  assert(E.valid(r));
  assert.equal(r.credit, s.credit - 1);
  assert.equal(r.cells[8].plant, 'forest');
  assert.equal(r.cells[9].plant, 'wet');
  assert(!E.ecology(r).stable.has(26));
  assert(E.ecology(s).stable.has(26));
});

check('raccoon-mischief', '投石按落点吸引路人，限制射程且不打断追逐或激活机关', ({ lib }) => {
  const { World, dist } = lib('engine.js'),
    w = new World();
  const o = w.npc('otto'),
    m = w.npc('mina'),
    p = w.s.player;
  assert(!w.pebble(440, 540));
  assert(!w.pebble(NaN, 7));
  assert(!w.pebble(440, 320));
  assert.equal(dist(w.pebble(-100, 540), p), 270);
  assert.equal(w.pebble(350, 430).range, 330);
  assert.equal(w.pebble(300, 390).range, 165);
  const bell = w.item('bell');
  bell.hidden = true;
  assert.equal(w.pebble(350, 430).range, 165);
  bell.hidden = false;
  assert(w.toss(300, 390));
  assert.equal(o.mode, 'investigate');
  assert.equal(m.mode, 'idle');
  assert.equal(w.noise(), false);
  assert.equal(w.toss(400, 310), false);
  assert(w.s.done.every((x) => !x));
  const ref = new World(w.serialize());
  assert.deepEqual(ref.npc('otto').target, { x: 300, y: 390 });
  ref.npc('otto').mode = 'chase';
  assert(ref.toss(300, 390));
  assert.equal(ref.npc('otto').mode, 'chase');
  w.travel(3);
  assert.equal(w.rings.length, 0);
  assert(!w.s.flags.flow);
});

check('clay-studio', '竹篦一次拉直两端间的轮廓，反向一致，细修过渡更窄', ({ extract, read }) => {
  const C = extract(read('model.js'), 'Clay'),
    a = { i: 24, x: 100 },
    b = { i: 56, x: 44 };
  for (const id of [-1, 0, 14, 23]) {
    const r = C.fresh(id).r,
      next = C.rib(r, a, b);
    assert.deepEqual(next, C.rib(r, b, a));
    assert.equal(next[40], 72);
    assert.equal(next[24], 100);
    assert.equal(next[56], 44);
    assert.equal(next[8], r[8]);
    assert.equal(C.rib(r, a, b, true)[20], r[20]);
    assert.notEqual(next[20], r[20]);
    assert.deepEqual(C.rib(r, a, a), r);
    assert(C.rib(r, { i: 0, x: -9 }, { i: 80, x: 190 }).every((x) => x >= 15 && x <= 144));
  }
});

check('snack-shelves', '只允许成组三连的满柜换货，双消同时露出后排并解锁', ({ lib }) => {
  const S = lib('sort.js'),
    s = S.start('ABB/C.. BAA/C.. 2C..');
  assert(!S.exchange(s, 1, 3));
  assert(!S.exchange(s, 0, 6));
  assert(!S.exchange(s, 0, 0));
  const next = S.exchange(s, 0, 3);
  assert.equal(next.packed, 2);
  assert.equal(S.at(next, 0), 'C');
  assert.equal(S.at(next, 3), 'C');
  assert.equal(S.at(next, 6), 'C');
  assert.equal(S.at(s, 0), 'A');
  assert.equal(s.packed, 0);
  const full = S.start('ABB BAA');
  assert.equal(S.solve(full), null);
  assert.equal(S.exchange(full, ...S.recovery(full)[0]).packed, 2);
});

check('picnic-bus', '提前上车只动前六合座的一组，车位堵塞时也能腾位', ({ lib, read, extract }) => {
  const E = lib('rules.js'),
    levels = extract(read('trips.js'), 'trips');
  const level = E.read(levels[0]),
    s = E.start(level);
  assert.equal(E.move(level, s, -1), null);
  const full = E.move(level, E.move(level, s, 1), 2);
  assert.equal(E.move(level, full, 0), null);
  assert(!E.priority(level, full, 6));
  const events = [],
    next = E.move(level, full, -3, events);
  assert.deepEqual(next.pos, full.pos);
  assert.equal(next.at, 2);
  assert.equal(next.parked.length, 1);
  assert.deepEqual(
    events.map((e) => e.type),
    ['hop', 'hop', 'go'],
  );
  assert.deepEqual(next.line.slice(0, 6), [2, 2, 0, 0, 1, 1]);
  assert(!E.move(level, next, -2));
  assert(E.planner(level)(next));
  for (const input of levels) {
    const l = E.read(input);
    let a = E.start(l);
    const solve = E.planner(l);
    while (a.at < l.line.length) {
      const path = solve(a);
      assert(path);
      a = E.move(l, a, path.lane);
    }
    assert.equal(a.best, l.target);
  }
});

check('marble-maze', '腾空惯性越过陷坑，仍会撞墙且不能凌空触发机关', ({ read, extract }) => {
  const M = extract(read('physics.js'), 'Maze'),
    floor = { n: 4, start: 0, end: 15, paths: '3332333233321110', keys: [], stars: [], pits: [1] };
  const ground = M.create(floor);
  for (let i = 0; i < 70 && !ground.fall; i++) ground.step(1, 0);
  assert(ground.fall);
  const run = M.create(floor);
  assert(run.hop());
  run.step(1, 0);
  assert(!run.hop());
  for (let i = 0; i < 32; i++) run.step(0, 1);
  assert.equal(run.ball.y, 0.5);
  assert(run.ball.x > 2);
  for (let i = 0; i < 120; i++) run.step(0, 0);
  assert(!run.fall);
  assert(run.hop());
  const gate = M.create({ ...floor, pits: [], keys: [[1, 1, 2]] });
  gate.hop();
  for (let i = 0; i < 34; i++) gate.step(1, 0);
  assert(!gate.open.has(1));
  assert(gate.ball.x < 2 - M.radius);
});

check('pocket-vortex', '折返只传送黑洞，已吞物件与进度不回滚，蓝环过期后冷却', ({ read, extract }) => {
  const C = extract(read('city.js'), 'City');
  for (const timed of [false, true])
    for (let i = 0; i < 3; i++) {
      const g = C.fresh(i, timed),
        go = (n, x = 0) => {
          for (let i = 0; i < n; i++) C.advance(g, x, 0, 1 / 60, () => {});
        };
      C.portal(g);
      go(70, 1);
      assert(g.x > 120 && g.count >= 3 && g.level >= 1);
      const { score, level, age, count } = g;
      assert.equal(C.portal(g), 'recall');
      assert.equal(g.x, 0);
      assert.equal(g.score, score);
      assert.equal(g.count, count);
      assert.equal(g.level, level);
      assert.equal(g.age, age);
      assert(!C.portal(g));
      go(302);
      assert(C.portal(g));
      go(365);
      assert(!g.anchor && g.cool > 4);
    }
});

check('bumper-ring', '蓄半圈换正面反击，角度不对或冷却中照常受撞', ({ read, extract }) => {
  const E = extract(read('ring.js'), 'Ring');
  function hit(ax, charge = 0.8, cool = 0) {
    const g = E.create(0),
      [a, b] = g.cars;
    Object.assign(a, { x: 0, y: 0, ax, ay: 0, charge, cool });
    Object.assign(b, { x: 78, y: 0, think: 5, vx: -390, dash: 0.08 });
    E.step(g, { x: 0, y: 0, guard: true });
    return { a, b, event: g.events.at(-1) };
  }
  const front = hit(1),
    rear = hit(-1);
  assert.equal(front.event.counter, 0);
  assert.equal(rear.event.counter, null);
  assert(front.a.vx > rear.a.vx);
  assert(front.b.vx > rear.b.vx);
  assert(front.a.cool > 0 && !front.a.guard && !front.a.charge);
  assert.equal(hit(1, 0.49).event.counter, null);
  assert.equal(hit(1, 0.9, 0.4).event.counter, null);
});

check('meadow-herder', '伏低减小赶羊范围并降低速度，黑羊贴得太近仍会惊散', ({ read, extract }) => {
  const E = extract(read('pasture.js'), 'Pasture');
  for (const black of [0, 1]) {
    const f = new E.Field(0);
    const s = f.flock[0];
    s.black = black;
    f.dog.x = s.x;
    f.dog.y = s.y + (black ? 68 : 51);
    f.crouched = true;
    f.steer(s);
    assert(!s.fear);
    f.crouched = false;
    f.steer(s);
    assert(s.fear);
    s.fear = 0;
    f.dog.y = s.y + 31;
    f.crouched = true;
    f.steer(s);
    assert(s.fear);
  }
  for (let i = 0; i < E.levels.length; i++) {
    const f = new E.Field(i, true);
    f.crouched = true;
    f.aim(310, 230);
    const p = { ...f.dog };
    f.tick();
    assert(E.distance(p, f.dog) <= 162 / 60 + 1e-6);
  }
});

check('three-second-club', '三题接力跨越记忆、避障和双时机，各档时长均可完成', ({ read, extract }) => {
  const C = extract(read('engine.js'), 'Club');
  for (const speed of [0, 2, 4]) {
    const q = C.round(20, speed),
      tap = (s, x, y) => {
        C.input(s, 'down', x, y);
        C.input(s, 'up', x, y);
      };
    tap(q, 113, 96);
    assert(!q.n);
    C.update(q, q.duration * 0.45);
    for (let i = 0; i < q.order.length; i++) tap(q, ...C.centers(q)[q.order.indexOf(i)]);
    assert.equal(q.outcome, 1);
    for (const detour of [true, false]) {
      const s = C.round(21, speed);
      C.input(s, 'down', s.x, s.y);
      if (detour) C.input(s, 'move', s.x, 44);
      C.input(s, 'up', s.goal, 78);
      assert.equal(s.outcome, detour ? 1 : -1);
    }
    const s = C.round(22, speed);
    C.update(s, s.duration * 0.25);
    tap(s, 200, 110);
    assert.equal(s.n, 1);
    C.update(s, s.duration * 0.5);
    tap(s, 200, 247);
    assert.equal(s.outcome, 1);
    const early = C.round(22, speed);
    tap(early, 200, 110);
    assert.equal(early.outcome, -1);
  }
});

check('goldfish-scoop', '最近的鱼追饵，停下时可捞，改投、到期和纸网消耗独立', ({ lib }) => {
  const S = lib('engine.js'),
    g = S.make(2),
    f = g.fish[0];
  assert(!S.cast(g, NaN, 5));
  assert(S.cast(g, f.x + 38, f.y));
  assert.equal(g.bait.id, f.id);
  S.resize(g, 600);
  assert(g.bait.y > 80);
  const tick = (ms) => {
    for (let i = 0; i < (ms * 120) / 1000; i++) S.step(g);
  };
  tick(1100);
  assert(S.distance(f, g.bait) < 5);
  S.dip(g, f.x, f.y);
  assert(!S.cast(g, 200, 100));
  tick(640);
  S.lift(g);
  assert.deepEqual(g.haul, [f.id]);
  assert(!g.bait && g.wear > 0 && g.time < 42);
  assert.equal(g.portions, 1);
  tick(800);
  assert(S.cast(g, 15, 100));
  tick(3500);
  assert(!g.bait);
  assert(!S.cast(g, 150, 300));
});

check('domino-cascade', '工作室一笔铺牌插值、回退、接铃和转弯方向', ({ lib }) => {
  const E = lib('mechanics.js'),
    W = lib('levels.js'),
    stroke = (path, x, y) => E.trace(path, { x, y }, W.free.grid, W.initial());
  const row = stroke([{ x: 2, y: 4 }], 12, 4),
    tiles = E.chain(row);
  assert.equal(tiles.length, 5);
  assert(E.simulate(W.initial().concat(tiles)).won);
  const turn = stroke(stroke(row, 6, 4), 9, 7);
  assert.deepEqual(
    E.chain(turn).map((t) => t.d),
    [0, 0, 1, 1, 1, 1],
  );
  assert.equal(stroke(turn, 2, 4).length, 1);
});

check('parallax-village', '六道索道谜题必须跨索，遮挡和错位不可越过', ({ read, extract }) => {
  const { G, boards } = extract(read('rules.js') + read('levels.js'), '({G:Village,boards:Streets})');
  assert.equal(boards.length, 24);
  for (const [i, b] of boards.entries()) {
    const r = G.route(b, G.start());
    assert(r);
    assert(
      G.won(
        b,
        r.reduce((s, a) => G.step(b, s, a), G.start()),
      ),
    );
    if (i >= 18)
      assert.equal(
        G.route(
          b.map((p) => (p[3] === 'C' ? p.slice(0, 3) : p)),
          G.start(),
        ),
        null,
      );
  }
  const b = [
    [0, 0, 0, 'C'],
    [2, -2, 0, 'C'],
  ];
  assert(G.joins(b, G.start(), 0, 1));
  assert(!G.joins(b, { ...G.start(), view: 1 }, 0, 1));
  b.push([1, -1, 0]);
  assert(!G.joins(b, G.start(), 0, 1));
});

check('time-mender', '逐拍试排不改实局，最多四拍，终态截断', ({ lib }) => {
  const M = lib('clock.js');
  for (const b of M.boards) {
    const start = M.initial(b),
      r = M.solve(b, start);
    let s = start;
    for (let i = 0; i < r.length; i += 4) s = M.rehearse(b, s, r.slice(i, i + 4)).at(-1);
    assert.equal(s.status, 'win');
    assert.deepEqual(start, M.initial(b));
    assert(!M.rehearse(b, s, [0]));
  }
  const b = M.boards[0];
  assert(!M.rehearse(b, M.initial(b), [0, 0, 0, 0, 0]));
  assert(!M.rehearse(b, M.initial(b), [12]));
});

check('tanghulu-cart', '刮糖与蘸糖沿相同角度区间增减厚度，跨零度时仍可逆', ({ lib }) => {
  const K = lib('kitchen.js'),
    w = K.blank();
  K.rotate(w, 0.5);
  K.rotate(w, 0.5);
  for (const turn of [0.23, -0.21]) {
    K.rotate(w, turn);
    assert(K.total(w) > 1.2);
    K.rotate(w, -turn, true);
    assert(w.coat.every((x) => Math.abs(x - 1) < 1e-9));
  }
  K.rotate(w, -0.5, true);
  K.rotate(w, 0.5, true);
  assert.equal(K.total(w), 0.5);
  assert(w.coat.every((c) => c >= 0));
  assert.equal(w.heat, 0);
});

check('penguin-movers', '以企鹅为轴的圆弧连碰检测，搬运途中不能穿过狭缝', ({ extract, read }) => {
  const M = extract(read('rooms.js') + read('physics.js'), 'Movers');
  const r = M.rooms[0],
    p = { ...r.start },
    fixed = M.foot(r, p, -1);
  assert(!M.pivot(r, p, -1, -Math.PI / 4));
  assert(M.dist(fixed, M.foot(r, p, -1)) < 1e-6);
  assert(M.pivot(r, p, -1, Math.PI * 1.5));
  assert(!M.blocked(r, r.walls, p));
  assert(M.dist(fixed, M.foot(r, p, -1)) < 1e-6);
  for (const room of M.rooms)
    for (const side of [-1, 1]) {
      const q = { ...room.start },
        anchor = M.foot(room, q, side);
      M.pivot(room, q, side, 0.35);
      assert(M.dist(anchor, M.foot(room, q, side)) < 1e-6);
      assert(!M.blocked(room, M.obstacles(room, q), q));
    }
});

check('magnet-bots', '半拍磁轨的十二条线路独立可解，金章遵循实际换极次数', ({ lib, read, extract }) => {
  const E = lib('physics.js'),
    list = extract(read('rails.js') + read('levels.js'), 'MagnetDelay');
  assert.equal(list.length, 12);
  for (const l of list) {
    const route = E.solve(l),
      s = E.replay(l, route);
    assert.equal(s.end, 'win');
    assert.equal(s.flips, l.par);
    assert.notEqual(E.replay({ ...l, delay: 0 }, route)?.end, 'win');
    const test = E.initial(l);
    for (let i = 0; i < 36; i++) E.step(l, test);
    assert.equal(test.mask, l.mask);
    E.begin(test, 0);
    for (let i = 0; i < 36; i++) E.step(l, test);
    assert.deepEqual(test, E.move(l, E.initial(l), 0));
  }
});

check('balloon-parcel', '两次侧推共用气源，风层推力改变横速，不直接抬高包裹', ({ lib }) => {
  const A = lib('flight.js');
  for (const l of A.routes) {
    const a = A.create(l),
      b = A.create(l);
    assert(A.puff(a, 1));
    assert(!A.puff(a, -1));
    for (let i = 0; i < 20; i++) {
      A.step(a);
      A.step(b);
    }
    assert(a.x > b.x);
    assert.equal(a.y, b.y);
    assert.equal(a.n, b.n);
  }
  const a = A.create(A.routes[0]);
  A.change(a, 1);
  for (const side of [1, -1]) {
    assert(A.puff(a, side));
    while (a.boost) A.step(a);
  }
  assert(!A.puff(a, 1));
});

check('fox-bakery', '四种花刀路线会持久化，不能更改账单或跳过发酵', ({ extract, read }) => {
  const B = extract(read('recipe.js'), 'Bakery'),
    p = B.start();
  for (let n = 0; n < 12; n++) {
    const o = B.order(n, p);
    for (let k = 0; k < B.motifs[o.r].length; k++) {
      p.work = { ...B.fresh(), step: 3, fill: o.f, weave: true, count: k };
      assert.equal(B.count(o, 3, p.work), B.motifs[o.r].length);
      assert.equal(JSON.stringify(B.restore(p).work), JSON.stringify(p.work));
      assert.deepEqual(B.path(o, p.work), B.motifs[o.r][k]);
    }
    const sale = { fill: o.f, rise: o.rise, heat: o.heat };
    assert.deepEqual(B.bill(o, sale, true), B.bill(o, { ...sale, weave: true }, true));
    B.sell(p, { ...sale, weave: true });
    p.closed = false;
  }
  assert.deepEqual(JSON.parse(JSON.stringify(B.restore(p).sales)), JSON.parse(JSON.stringify(p.sales)));
});

check('last-pass', '弧线地传可避开断球，时间代价、镜像和四传上限保留', ({ lib }) => {
  const L = lib('engine.js');
  for (let rank = 0; rank < 4; rank++)
    for (const mirror of [false, true]) {
      const s = L.level(1, rank, mirror),
        to = 1;
      const curl = L.curvePass(s.us[0], s.us[to], [{ x: mirror ? 318 : 82, y: 337 }]);
      const direct = L.simulate(s, { to }),
        around = L.simulate(s, { to, curl });
      assert.equal(direct.state.result, 'block');
      assert.equal(around.state.owner, 1);
      assert(around.flight > direct.flight);
      assert(!around.state.flags.loft);
      assert(!L.simulate({ ...s, passes: 4 }, { to, curl }));
      assert(!L.simulate(s, { to, curl: 950 }));
    }
});

check('windward-regatta', '球帆顺风受益、迎风吃亏，缩帆换向及旧航行记录恢复', ({ lib }) => {
  const E = lib('sea.js');
  function advance(w, sail, target = 0) {
    const c = { ...E.courses[0], wind: [w] },
      b = { ...E.create(), sail, target };
    for (let i = 0; i < 12; i++) E.step(c, b);
    return b;
  }
  assert(advance(175, 1).v > advance(175, 0).v);
  assert(advance(55, 1).v < advance(55, 0).v);
  assert(advance(100, -1, 74).h > advance(100, 0, 74).h);
  assert(advance(100, 1, 74).h < advance(100, 0, 74).h);
  for (const c of E.courses) {
    const b = E.create();
    delete b.sail;
    assert(E.canResume(c, b));
    b.sail = -1;
    E.step(c, b);
    assert(E.canResume(c, b));
    assert(!E.canResume(c, { ...b, sail: 2 }));
    const raw = JSON.stringify(b);
    E.preview(c, b);
    assert.equal(raw, JSON.stringify(b));
  }
});

check('forest-fire-crew', '横风水幕随风向旋转，阻挡蔓延，保留火源与原演示路线', ({ lib }) => {
  const F = lib('forest.js'),
    s = F.start(0),
    a = F.act(s, 'mist', 34);
  assert(a && !F.forecast(a).includes(26));
  assert(F.forecast(s).includes(26));
  assert.equal(a.water, 1);
  assert.equal(a.used, 2);
  assert.equal(a.hot[25], 2);
  assert(!F.act(a, 'line', 1));
  assert(!F.act(s, 'mist', 25));
  assert(!F.act({ ...s, water: 0 }, 'mist', 28));
  assert.equal(F.next(a).wet[26], 1);
  for (let i = 0; i < 24; i++)
    for (let v = 0; v < 8; v++) {
      let g = F.mission(i, v),
        d = g.weather[0].dir;
      for (let center = 0; center < 64; center++)
        for (const n of F.affected(g, 'mist', center)) {
          assert(!g.hot[n]);
          assert(d % 2 ? n >> 3 === center >> 3 : n % 8 === center % 8);
        }
      for (const [tool, p] of F.guide(i, v)) g = tool === 'end' ? F.next(g) : F.act(g, tool, p);
      assert.equal(F.result(g).stars, 3);
    }
});

check('little-rail-yard', '两趟联运只卸新挂的尾车，各趟仍检查容量、禁入与车序', ({ lib }) => {
  const E = lib('engine.js'),
    L = lib('levels.js');
  const l = L[12],
    s = E.initial(l),
    pair = E.shuttle(l, s, 1, 2, 2);
  assert.deepEqual(pair.drops, [-1, -2]);
  assert.equal(E.move(l, pair.load, 2, -1)[0], 'b');
  assert(!E.shuttle({ ...l, ban: ['', '', 'a'] }, s, 1, 2, 2));
  assert.deepEqual(E.shuttle(l, s, 1, 2, 0).drops, [-1]);
  for (const level of L.concat(E.daily(20261107))) {
    const start = E.initial(level);
    for (const from of level.caps.keys())
      for (const to of level.caps.keys())
        for (const n of E.choices(level, start, from)) {
          const q = E.shuttle(level, start, from, n, to);
          if (!q) continue;
          for (const k of q.drops) {
            const end = E.move(level, q.load, to, k);
            assert.deepEqual(E.move(level, E.move(level, end, to, -k), from, -n), start);
          }
        }
  }
});

check('snow-tracks', '72 组脚印可逆序落位，留空的时段不能验收，已有动物移动不重复', ({ lib }) => {
  const T = lib('tracks.js');
  assert.deepEqual(T.schedule([0, 1], 3, 0), [1]);
  assert.deepEqual(T.schedule([0, 1], 3, 1, 0), [1, 0]);
  assert.deepEqual(T.schedule([0, 1], 3, 0, 2), [-1, 1, 0]);
  assert.deepEqual(T.schedule([-1, 1, 0], 3, 1), [-1, -1, 0]);
  assert.equal(T.schedule([], 3, 4, 1), undefined);
  for (let i = 0; i < T.total; i++) {
    const m = T.make(i),
      ans = T.solve(m)[0];
    let order = [];
    for (let j = ans.length - 1; j >= 0; j--) {
      order = T.schedule(order, ans.length, ans[j], j);
      assert.equal(T.check(m, order).ok, !j);
      if (j) assert.equal(T.hint(m, order).index, 0);
    }
    assert.deepEqual(order, ans);
  }
});

check('alley-baseball', '短打避开偏防能上垒，强迫进垒须在两出局之前', ({ lib }) => {
  const D = lib('diamond.js'),
    s = D.start(),
    p = D.pitch(s),
    swing = { bunt: true, x: 0, y: 0.05, time: p.duration };
  assert.equal(D.play(s, { ...swing, bunt: false }).event, 'homer');
  assert.equal(D.play(s, { ...swing, x: -0.33 }).event, 'hit');
  assert.equal(D.play(s, { ...swing, x: 0.33 }).event, 'out');
  assert.equal(D.play(s, { ...swing, x: -0.7 }).event, 'foul');
  assert.equal(D.play(s, { ...swing, time: 1 }).event, 'miss');
  for (let bases = 1; bases <= 7; bases++)
    for (let outs = 0; outs < 3; outs++) {
      const { next, event } = D.play({ ...s, bases, outs }, swing);
      assert.equal(next.outs, outs + 1);
      assert.equal(next.scored, outs < 2 ? bases >> 2 : 0);
      assert.equal(next.bases, outs < 2 ? (bases << 1) & 7 : bases);
      assert.equal(event, outs < 2 ? 'sacrifice' : 'out');
    }
});

check('capybara-bath', '抛橘跨越浴客，落水时才能接，抛远有距离限制', ({ read, extract }) => {
  const quiet = () => {};
  let options;
  const J = {
    mount: (s) => (options = s),
    clamp: (x, a, b) => Math.min(b, Math.max(a, x)),
    TAU: Math.PI * 2,
    chime: quiet,
    sparks: quiet,
    tone: quiet,
    add: quiet,
    end: quiet,
  };
  const open = (src) => {
    extract(src, 'true', { JoyPlay: J });
    return options.create(0, () => 0.38);
  };
  const create = () => open(read('game.js').replace('return game;', 'return {game,fruit,herd};'));
  const { game, fruit, herd } = create(),
    f = fruit[0];
  game.down(f.x, f.y);
  game.move(294, 237);
  game.cancel();
  assert.equal(game.left, 8);
  assert(!f.lob);
  game.down(f.x, f.y);
  game.move(120, 151);
  game.up(120, 151);
  assert.equal(game.left, 7);
  for (let i = 0; i < 50; i++) game.update(1 / 120, i / 120);
  assert(f.lob);
  assert(fruit.includes(f));
  for (let i = 50; i < 66; i++) game.update(1 / 120, i / 120);
  assert(!fruit.includes(f));
  assert(herd[0].joy > 0);
  assert(herd[0].sun);
  const {
    game: g,
    fruit: [star],
  } = create();
  g.down(202, 186);
  g.up(360, 440);
  assert(Math.abs(Math.hypot(star.lob.dx, star.lob.dy) - 198) < 0.01);
  // Starting a new gesture during splash recovery must not spend a guest.
  g.down(250, 360);
  for (let i = 0; i < 86; i++) g.update(1 / 120, i / 120);
  g.up(290, 370);
  assert.equal(g.left, 7);
  const lost = create(),
    a = lost.fruit[0];
  lost.game.down(a.x, a.y);
  lost.fruit.splice(0, 1);
  lost.game.up(250, 240);
  assert.equal(lost.game.left, 8);
  assert.equal(lost.herd.length, 3);
  lost.game.down(130, 220);
  lost.game.up(130, 220);
  assert.equal(lost.game.left, 7);
});

check('sushi-tumble', '筷子斜率决定起跳方向，只弹下落的猫一次，不消耗扑跃', ({ read, extract }) => {
  const quiet = () => {};
  let options;
  const J = {
    mount: (s) => (options = s),
    clamp: (x, a, b) => Math.min(b, Math.max(a, x)),
    TAU: Math.PI * 2,
    chime: quiet,
    sparks: quiet,
    tone: quiet,
    add: quiet,
    end: quiet,
  };
  const open = (src) => {
    extract(src, 'true', { JoyPlay: J });
    return options.create(0, () => 0.38);
  };
  for (const dir of [-1, 1]) {
    const { game, check, get } = open(
      read('game.js').replace('return game;', 'return {game,check:deflect,get:()=>({cat,stick,used,boost})};'),
    );
    game.up(210);
    game.down(140, 383);
    game.move(280, 419);
    game.cancel();
    assert(!get().used);
    game.key(dir === 1 ? 'ArrowDown' : 'ArrowUp');
    const { cat, stick } = get();
    assert(stick);
    assert(get().used);
    Object.assign(cat, { x: 210, y: 399, vx: 0, vy: -50 });
    check();
    assert(get().stick);
    cat.vy = 290;
    check();
    assert(cat.vx * dir > 50);
    assert(cat.vy < 0);
    assert(!get().stick);
    game.key('ArrowDown');
    assert(!get().stick);
    assert.equal(get().boost, 1);
  }
});

check('magic-scrapbook', '剪纸保留中心一侧，旋转缩放后裁口参与真实雨滴与光线遮挡', ({ read, extract }) => {
  const document = {
    createElement: () => ({
      getContext: () => ({
        translate() {},
        fill() {},
        getImageData: () => ({ data: new Uint8Array(4 * 240 * 240).fill(255) }),
      }),
    }),
  };
  const S = extract(read('rules.js'), 'Scrap', { document, Paper: { shapes: { cloud: {} } } });
  const p = { ...S.make('cloud', 152, 144), z: 1 };
  assert(!S.evaluate({ sun: 211 }, [p]).ok);
  assert(!S.trim(p, { x: 152, y: 144 }, { x: 158, y: 144 }));
  p.cut = S.trim(p, { x: 174, y: 66 }, { x: 174, y: 208 });
  assert(S.evaluate({ sun: 211 }, [p]).ok);
  p.a = 90;
  p.s = 0.5;
  const hit = S.transform(p);
  assert(hit(152, 152));
  assert(!hit(152, 158));
  Object.assign(p, { y: 260, x: 210, a: 0, s: 0.5 });
  assert(S.evaluate({ rain: [210] }, [p]).drops.some((r) => !r.roof));
  delete p.cut;
  assert(S.evaluate({ rain: [210] }, [p]).drops.every((r) => r.roof));
});

check('duck-crew', '18 关送信加回执，全员到旗仍需回信先送达，开桥条件不变', ({ read, extract }) => {
  const stub = () => {},
    data = {};
  const setup = (L, source = read('play.js')) => {
    let game,
      won = false;
    const s = {},
      scope = {
        document: { querySelector: () => ({ getContext: () => ({}) }) },
        s,
        data,
        L,
        T: 0,
        mount: (g) => (game = g),
        mark: stub,
        tell: stub,
        flash: stub,
        save: stub,
        display: stub,
        invalidate: stub,
        t: (k) => k,
        end: (ok) => (won = ok),
      };
    extract(read('../../assets/folio/ink.js') + '\nconst R=random(719+L*2503);\n' + source, 'true', scope);
    game.init();
    return { game, s, won: () => won };
  };
  for (let i = 0; i < 18; i++) {
    const { game, s, won } = setup(i, read('play.js').replace('count: 18,', 'count:18, solve, islands,'));
    game.act('courier');
    assert(s.par > s.base);
    const sol = game.solve(s.p);
    assert.equal(sol.length, s.par);
    let reply = false,
      receipt = false;
    for (const [a, b] of sol) {
      assert(!won());
      game.down(...game.islands[a]);
      game.down(...game.islands[b]);
      if (s.mail?.reply) reply = true;
      if (!s.mail) receipt = true;
      assert.equal(
        s.p.reduce((a, b) => a + b, 0),
        s.n,
      );
    }
    assert(reply && receipt && won());
    assert.equal(s.m, s.par);
  }
});

check('otter-oars', '短划向对侧，压桨反向减速，两枚手指可独立松桨或双桨制动', ({ read, extract }) => {
  const stub = () => {},
    data = {};
  const setup = (L, source = read('play.js')) => {
    let game,
      won = false;
    const s = {},
      scope = {
        document: { querySelector: () => ({ getContext: () => ({}) }) },
        s,
        data,
        L,
        T: 0,
        mount: (g) => (game = g),
        mark: stub,
        tell: stub,
        flash: stub,
        save: stub,
        display: stub,
        invalidate: stub,
        t: (k) => k,
        end: (ok) => (won = ok),
      };
    extract(read('../../assets/folio/ink.js') + '\nconst R=random(719+L*2503);\n' + source, 'true', scope);
    game.init();
    return { game, s, won: () => won };
  };
  for (let i = 0; i < 12; i++) {
    const { game, s } = setup(i);
    game.down(90, 377, 7);
    for (let k = 0; k < 10; k++) game.step(1 / 60);
    assert(s.v > 0 && !s.brake[0]);
    for (let k = 0; k < 11; k++) game.step(1 / 60);
    assert(s.v < 0 && s.brake[0]);
    game.cancel(90, 377, 7);
    game.step(1 / 60);
    assert(!s.brake[0]);
    data.crew = true;
    const { game: g, s: a } = setup(i);
    g.down(90, 377, 4);
    g.down(330, 386, 8);
    for (let k = 0; k < 22; k++) g.step(1 / 60);
    assert(a.brake.every(Boolean));
    g.up(90, 350, 4);
    g.step(1 / 60);
    assert.deepEqual(a.brake, [false, true]);
    assert(a.v > 0);
    for (let k = 0; k < 120; k++) g.step(1 / 60);
    assert(!a.go && !a.speed && !Object.keys(a.held).length);
  }
});

check('double-stitch', '双针从首尾独立翻面，24 张图均可换针会合且每条线只穿一次', ({ read, extract }) => {
  const stub = () => {},
    data = {};
  const setup = (L, source = read('play.js')) => {
    let game,
      won = false;
    const s = {},
      scope = {
        document: { querySelector: () => ({ getContext: () => ({}) }) },
        s,
        data,
        L,
        T: 0,
        mount: (g) => (game = g),
        mark: stub,
        tell: stub,
        flash: stub,
        save: stub,
        display: stub,
        invalidate: stub,
        t: (k) => k,
        end: (ok) => (won = ok),
      };
    extract(read('../../assets/folio/ink.js') + '\nconst R=random(719+L*2503);\n' + source, 'true', scope);
    game.init();
    return { game, s, won: () => won };
  };
  for (let i = 0; i < 24; i++) {
    const { game, s, won } = setup(i, read('play.js').replace('count: 24,', 'count:24,xy,side,solve,'));
    const n = s.edges.length;
    for (let j = 0; j < n; j++) {
      if (j % 3 !== 2) game.act('needle');
      const next = game.solve(s.i, s.used);
      assert.equal(next.length, n - j);
      const color = game.side();
      game.down(...game.xy(next[0]));
      game.up();
      assert.equal(s.used.at(-1) % 2, color);
      assert.equal(new Set(s.used).size, j + 1);
    }
    assert(won());
    assert.equal(s.i, s.other);
    assert.equal(s.hints, 0);
  }
});

check('star-magnets', '斥力磁铁只推不收，每方限一，吸收后的星不再移动，12 手清盘', ({ read, extract }) => {
  const stub = () => {},
    data = {};
  const setup = (L, source = read('play.js')) => {
    let game,
      won = false;
    const s = {},
      scope = {
        document: { querySelector: () => ({ getContext: () => ({}) }) },
        s,
        data,
        L,
        T: 0,
        clone: (o) => JSON.parse(JSON.stringify(o)),
        mount: (g) => (game = g),
        mark: stub,
        tell: stub,
        flash: stub,
        save: stub,
        display: stub,
        invalidate: stub,
        t: (k) => k,
        end: (ok) => (won = ok),
      };
    extract(read('../../assets/folio/ink.js') + '\nconst R=random(719+L*2503);\n' + source, 'true', scope);
    game.init();
    return { game, s, won: () => won };
  };
  for (let i = 0; i < 10; i++) {
    const { game, s } = setup(i, read('play.js').replace('count: 10,', 'count:10, predict,points,'));
    let field = s.field;
    for (let j = 0; j < 12; j++) {
      const k = (i + j * 7) % 20,
        q = game.predict(field, k, true);
      assert.equal(q.pushers.length, Math.min(j + 1, 2));
      if (j < 2) assert.deepEqual(q.score, [0, 0]);
      if (!j) {
        const [x, y] = game.points[k];
        const dist = (p) => Math.hypot(p.x - x, p.y - y);
        assert(dist(q.stars[0]) > dist(field.stars[0]));
        assert(dist(game.predict(field, k).stars[0]) < dist(field.stars[0]));
      }
      q.stars.forEach((p, n) => {
        if (field.stars[n].owner != null) assert.deepEqual(p, field.stars[n]);
      });
      assert.equal(field.m.length, j);
      field = q;
    }
    assert.equal(field.score[0] + field.score[1], 7);
  }
});
