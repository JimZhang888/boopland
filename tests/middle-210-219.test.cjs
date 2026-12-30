'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs'),
  vm = require('node:vm');
const game = (slug) => path.resolve(__dirname, '../games', slug);
const source = (slug, file = 'game.js') =>
  fs.readFileSync(path.join(game(slug), file), 'utf8').replaceAll('\r\n', '\n');
const clip = (s, a, b) => {
  const i = s.indexOf(a),
    j = s.indexOf(b, i + 1);
  assert(i >= 0 && j > i, a + ' → ' + b);
  return s.slice(i, j);
};
const extract = (s, exp, ctx = {}) => vm.runInNewContext(s + '\n;(' + exp + ')', ctx);

test('bread-brake · 纸伞在原轨迹上连续减速，风力继续生效', () => {
  const slug = 'bread-brake';
  const s = source(slug),
    fx = extract(clip(s, 'function flightX', 'function chute'), 'flightX'),
    a = { x: 40, v: 110, brake: 0.25 };
  for (const wind of [-128, 0, 128]) {
    assert.equal(fx(a, 0.25, wind), fx({ ...a, brake: null }, 0.25, wind));
    assert(fx(a, 0.65, wind) < fx({ ...a, brake: null }, 0.65, wind));
    assert(Math.abs(fx(a, 0.5, wind) - 2 * fx(a, 0.6, wind) + fx(a, 0.7, wind) - wind * 0.01) < 1e-8);
  }
  const launch = extract(
    clip(s, 'function seed', 'function group') + clip(s, 'function flightX', '  boot(window.BooplandFeed'),
    'create',
    { book: { traces: [] }, tour: 0, shuffle: 0, stage: 0, spark() {} },
  );
  const trial = (brake) => {
    const g = launch(0);
    for (let i = 0; i < 723; i++) {
      if (i === 506 || (brake && i === 552)) g.down();
      g.update(0.005);
    }
    return g;
  };
  assert.equal(trial(false).liveScore(), 0);
  const corrected = trial(true);
  assert(corrected.liveScore() > 0);
  assert.equal(corrected.trace()[0][2], 230);
});

test('monster-outfit · 隔门传宝十八局唯一最佳通路与主线番外复算', () => {
  const slug = 'monster-outfit',
    dir = game(slug);
  const R = require(path.join(dir, 'game.js')),
    book = require(path.join(dir, 'levels.js'));
  for (const row of [...book, ...book.special]) assert.equal(R.best(R.start(row)), row[2]);
  assert.equal(book.trials.length, 18);
  for (const row of book.trials) {
    const final = [];
    function enumerate(s) {
      if (s.end) {
        final.push(s.hp);
        return;
      }
      for (const i of R.moves(s)) {
        const next = R.apply(s, i);
        assert.equal(next.carry, s.rooms[s.room][i ? 2 : 3]);
        assert.equal(next.gear.at(-1), s.rooms[s.room][i ? 3 : 2]);
        enumerate(next);
      }
    }
    const q = R.start(row);
    enumerate(q);
    assert.equal(Math.max(...final), q.par);
    assert.equal(final.filter((n) => n === q.par).length, 1);
    assert(final.some((n) => n > 0 && n < q.par));
  }
});

test('invisible-kitty · 长短跳共用节奏，折返与双毯落点可区分', () => {
  const slug = 'invisible-kitty';
  const s = source(slug),
    trail = extract(clip(s, 'function pawTrail', 'function create'), 'pawTrail');
  const a = trail(7, -1, 3, 1);
  assert.deepEqual(Array.from(a.path), [7, 5, 4]);
  assert.equal(a.target(false), 2);
  assert.equal(a.target(true), 6);
  const create = extract(
    clip(s, 'function seed', 'function group') +
      clip(s, 'function pawTrail', '  boot(window.BooplandFeed').replace(
        'liveScore: () => score,',
        'route:()=>({trail,dec,sol,redSol,redTurn,turn,strides}),',
      ),
    'create',
    {
      tour: 7,
      shuffle: 43,
      places: Array.from({ length: 8 }, () => [0, 0]),
      spark() {},
      complete() {},
      stars() {},
    },
  );
  for (let lv = 0; lv <= 11; lv++) {
    const game = create(lv);
    for (let count = 0; count < 5 + Math.floor(lv / 3); count++) {
      const { trail, dec, sol, redSol, strides } = game.route();
      assert.notEqual(sol, redSol);
      assert(trail.every((p, i) => p !== dec[i]));
      assert.equal(trail.length, strides.length);
      for (let i = 0; i < trail.length; i++) game.update(1);
      game.update(9);
      game.update(2);
    }
  }
});

test('bamboo-bites · 回流果在夹走后才换向，十五关都有唯一开局', () => {
  const slug = 'bamboo-bites',
    dir = game(slug);
  const R = require(path.join(dir, 'game.js')),
    book = require(path.join(dir, 'levels.js'));
  assert.equal(book.trials.length, 15);
  for (const row of [...book, ...book.special]) assert.notEqual(R.hint(R.start(row)), undefined);
  for (const row of book.trials) {
    const s = R.start(row),
      viable = R.moves(s).filter((m) => {
        const next = R.apply(s, m);
        assert.equal(next.who, R.take(s, m));
        assert.equal(R.reverse(next), R.reverse(s) !== (m === s.tide && next.who >= 0));
        return R.quality(next) === s.prefs.length;
      });
    assert.deepEqual(viable, [R.hint(s)]);
  }
});

test('curl-salon · 手卷不剪短毛纤维，湿发、根部与编辫保护', () => {
  const slug = 'curl-salon';
  const src = source(slug),
    S = { locks: [301, 246, 207, 204, 207, 246, 301] },
    q = extract(clip(src, 'const original = [301', 'const error ='), '{shapeCurl,spring}', {
      S,
      level: 0,
      clamp: (n, a, b) => Math.max(a, Math.min(n, b)),
    });
  for (let i = 0; i < 7; i++) {
    const initial = S.locks[i] + q.spring(i);
    for (const d of [1, 1, 1, -1, -1, -1]) {
      q.shapeCurl(i, d);
      assert.equal(S.locks[i] + q.spring(i), initial);
    }
  }
  S.wet = true;
  q.shapeCurl(0, 1);
  assert.equal(S.locks[0], 301);
  S.wet = false;
  S.loom = true;
  q.shapeCurl(0, 1);
  assert.equal(S.locks[0], 301);
  S.loom = false;
  S.locks[0] = 155;
  q.shapeCurl(0, 1);
  assert.equal(S.locks[0], 155);
});

test('thirty-winters · 新旧照片配对不重复，叠图不消耗提示', () => {
  const slug = 'thirty-winters';
  const src = source(slug),
    alternate = extract(clip(src, 'function alternate', 'function comparePhoto'), 'alternate');
  for (let left = 0; left < 4; left++) {
    const others = new Set();
    let right;
    for (let i = 0; i < 3; i++) {
      right = alternate(left, right);
      others.add(right);
    }
    assert(!others.has(left));
    assert.equal(others.size, 3);
    assert.equal(alternate(left, right), alternate(left));
  }
});

test('shadow-pin · 沿弧线逐格扫过，收星、沟壑和终点遵循原判定', () => {
  const slug = 'shadow-pin';
  const src = source(slug),
    R = extract(
      clip(src, 'const levels =', 'const hasVariant'),
      '{levels,extraLevels,solve,boot,done,options,sweep}',
    );
  for (const l of [...R.levels, ...R.extraLevels]) {
    let s = R.boot(l);
    const route = R.solve(l, s);
    assert.equal(route.length, l.par);
    for (const k of route) {
      if (s.lock)
        for (const sign of [-1, 1]) {
          let a = s;
          const line = R.sweep(l, s, sign * Math.PI * 2);
          assert(line.length <= 3);
          for (const item of line) {
            assert(!R.done(l, a));
            a = R.options(l, a)[sign < 0 ? 'ccw' : 'cw'];
            assert.deepEqual(a, item.next);
          }
        }
      s = R.options(l, s)[k];
    }
    assert(R.done(l, s));
  }
});

test('floor-catch · 按小车时刻同步铺路，折返照常计步，漏接即停', () => {
  const slug = 'floor-catch';
  const R = extract(
    clip(source(slug), 'const levels =', 'const hasVariant'),
    '{levels,extraLevels,solve,options,done,boot,layTrack}',
  );
  for (const l of [...R.levels, ...R.extraLevels]) {
    let s = R.boot(l),
      line = R.solve(l, s, 70000);
    assert.equal(line.length, l.par);
    for (let i = 0; i < line.length;) {
      let trip = [],
        a = s;
      while (trip.length < 6 && i < line.length) {
        a = R.options(l, a)[line[i++]];
        R.layTrack(l, s, a.p, trip);
        assert.deepEqual(trip.at(-1).next, a);
      }
      s = trip.at(-1).next;
    }
    assert(R.done(l, s));
  }
  const l = R.levels[0],
    s = R.boot(l),
    trip = [];
  for (let pos of [1, 0, 2, 3]) R.layTrack(l, s, pos, trip);
  assert.deepEqual(
    Array.from(trip, (i) => i.next.x),
    [1, 2, 3, 0],
  );
  assert(trip.at(-1).next.lost);
});

test('frame-witness · 排除仅记录玩家判断，配对不重复证据、不改提示标记', () => {
  const slug = 'frame-witness';
  const { crossOut, pairClue } = extract(
    clip(source(slug), 'function crossOut', 'const faceAt'),
    '{crossOut,pairClue}',
  );
  for (let i = 0; i < 4; i++) {
    const s = { pick: i, used: i % 2 === 0, marks: [0, 3] };
    crossOut(s, i);
    assert.equal(s.pick, -1);
    assert.equal(s.out, 1 << i);
    pairClue(s, i, 3);
    assert.equal(s.out, 0);
    assert.equal(s.marks.join(), '0,3');
    pairClue(s, i, 1);
    assert.equal(s.marks.join(), '3,1');
    assert.equal(s.used, i % 2 === 0);
  }
});

test('chick-dodge · 方向、出手窗口与接球救援分别判定，弹回不得重复结算', () => {
  const slug = 'chick-dodge';
  const s = source(slug),
    events = [],
    R = extract(
      clip(s, 'const clamp =', 'function group(') +
        clip(s, 'function tally(', 'function track(') +
        clip(s, 'function create(lv)', 'boot(window.BooplandFeed'),
      'create',
      { tour: 0, shuffle: 0, spark: (x, y, good) => events.push(good), keys: new Set() },
    );
  const tick = (g, n) => {
    while (n--) g.update(0.005);
  };
  for (let action of ['ArrowLeft', 'ArrowRight', 'hold', 'early']) {
    const g = R(0);
    if (action === 'early') g.key('ArrowLeft', true);
    tick(g, 240);
    if (action === 'hold') g.down(230, 269, 1);
    tick(g, 58);
    if (action === 'hold') g.up(230, 269, 1);
    else if (action !== 'early') g.key(action, true);
    tick(g, 132);
    let r = g.summary();
    if (action === 'hold') assert.match(r, /1\s*\/\s*10.*↝ 0.*♥ 3/);
    else if (action === 'ArrowLeft') assert.match(r, /0\s*\/\s*10.*↝ 1.*♥ 2/);
    else assert.match(r, /↝ 0.*♥ 1/);
  }
  assert.deepEqual(events, [true, false, true, false]);
});
