'use strict';
// Run with node --test tests/collection-466.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm'),
  path = require('node:path'),
  fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.resolve(root, f), 'utf8');
const window = {};
vm.runInNewContext(read('gamelist.js'), { window });
const catalogue = window.GAME_LIST;
const group = catalogue.filter(g => g.searchAliases?.includes('噗通466'));
const dir = n => path.resolve(root, path.dirname(catalogue[n - 1].path));
const lang = ['en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];

test('噗通466 能检索全部 30 款，入口、14 语、脚本、封面和评分与清单一致', () => {
  assert.equal(group.length, 30);
  const report = read('docs/game-rating-reports/collection-466.md');
  const ratings = read('docs/game-ratings.md').split('## 全部评分')[1].split(/\r?\n/);
  const titles = new Set();
  for (const [i, game] of group.entries()) {
    const { title, description, locales, cover, searchAliases, compositeScore } = game;
    const n = i + 437,
      base = dir(n);
    assert.equal(catalogue[n - 1], game);
    assert.equal(catalogue.filter(g => g.path === game.path).length, 1);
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
    const row = report.split(/\r?\n/).find(line => line.startsWith('| ' + n + ' |'));
    assert(row?.includes(title));
    // Keep the original evaluation reproducible when a game gets a new rating.
    const initial = row.split(' | ');
    const dims = initial.slice(3, 7).map(Number);
    assert(dims.every(v => v > 0 && v <= 10 && Number.isInteger(v * 2)));
    assert.equal(
      Math.round(dims.reduce((sum, v, i) => sum + v * [35, 25, 25, 15][i], 0)) / 10,
      Number(initial[7]),
      title,
    );
    const current = ratings.find(line => line.includes('(.' + game.path + ')'));
    assert(current, title);
    assert.equal(Number(current.split('|')[4]), compositeScore, title);
  }
});

for (const n of [439, 444, 446, 447, 451, 453, 454]) {
  test(catalogue[n - 1].title + ' · 逐关按合法操作取胜，保留前一步并核对三星目标', () => {
    const rules = require(path.join(dir(n), 'game.js'));
    const levels = require(path.join(dir(n), 'levels.js'));

    assert.equal(levels.length, 30);
    assert.equal(levels.special.length, 18);
    assert.equal(new Set(levels.special.map(v => JSON.stringify(v))).size, levels.special.length);
    for (const [i, l] of levels.concat(levels.special).entries()) {
      let s = rules.start(l);
      for (let turn = 0; !s.end && turn < 80; turn++) {
        const before = JSON.stringify(s),
          m = rules.hint(s);
        assert(rules.moves(s).includes(m), '第 ' + (i + 1) + ' 关，非法操作 ' + m);
        const next = rules.apply(s, m);
        assert.equal(JSON.stringify(s), before, '操作破坏了撤销栈');
        s = next;
      }
      assert.equal(s.end, 1, '第 ' + (i + 1) + ' 关');
      if (rules.stars) assert.equal(rules.stars(s), 3);
    }
  });
}

for (const n of [437, 441, 445, 450, 457, 461, 464]) {
  test(catalogue[n - 1].title + ' · 重放主线和进阶 84 关最短解', () => {
    const src = read(path.join(dir(n), 'game.js'));
    // Extract just the level data and pure rule functions, before binding the UI.
    const limit = src.search(/const\s+el\s*=\s*id\s*=>\s*document/);
    assert(limit > 0);
    const r = vm.runInNewContext(
      src.slice(0, limit) + '\n;({levels,extraLevels,boot,options,done,solve,hasVariant})',
    );
    assert.equal(r.levels.length, 48);
    assert.equal(r.extraLevels.length, 36);
    for (const [i, l] of r.levels.concat(r.extraLevels).entries()) {
      assert.equal(r.hasVariant(l), i >= r.levels.length);
      let s = r.boot(l);
      const actions = r.solve(l, s, 70000);
      assert(actions?.length, '第 ' + (i + 1) + ' 关');
      assert.equal(actions.length, l.par);
      for (const action of actions) {
        s = r.options(l, s)[action];
        assert(s);
      }
      assert(r.done(l, s));
    }
  });
}
const loadRules = n => require(path.join(dir(n), 'game.js'));
const rowsFor = n => require(path.join(dir(n), 'levels.js'));
test('换签唯一解与决赛双签的最少交换次数', () => {
  const r = loadRules(439),
    book = rowsFor(439);
  for (const l of [...book, ...book.special]) {
    const s = r.start(l);
    assert.equal(r.search(s).length, s.left);
    if (s.left === 1) assert.equal(r.moves(s).filter(m => r.apply(s, m).end === 1).length, 1);
  }
  assert.deepEqual(r.search(r.start(book[0])), [7]);
});
test('第一晚借明天会误场。加班后不能再使用明早', () => {
  const r = loadRules(444),
    s = r.start(rowsFor(444)[4]);
  for (const m of r.moves(s)) {
    const b = r.apply(s, m);
    for (const k of r.moves(b).filter(v => v >= 5)) {
      const c = r.apply(b, k);
      assert(c.night && !c.ticket);
      assert.equal(r.day(c), 0);
      assert.equal(r.plan(c).path, undefined);
      const d = r.apply(c, r.moves(c)[0]);
      assert.equal(r.day(d), 1);
      assert.equal(d.at, 3);
    }
  }
});
test('送礼的直线、花色和经过星位的全异胜法', () => {
  const { match } = loadRules(446);
  assert.equal(match([0, 3, 6], 0, -1).trait, 0);
  assert.equal(match([3, 4, 5], 2, -1).trait, 1);
  assert.equal(match([0, 4, 8, -1, -1, -1, -1, -1, -1], 1, -1), undefined);
  assert.equal(match([0, 4, 8], 1, 1).trait, 2);
});
test('同一只龙接断桥、石墙的通关路线不能互换', () => {
  const r = loadRules(447),
    [a, b] = rowsFor(447)
      .slice(0, 2)
      .map(row => r.start(row));
  const walk = (s, p) => p.reduce((a, m) => (a.end || !r.moves(a).includes(m) ? a : r.apply(a, m)), s);
  const p = r.plan(a).path,
    q = r.plan(b).path;
  assert.equal(walk(a, p).end, 1);
  assert.equal(walk(b, q).end, 1);
  assert.notEqual(walk(b, p).end, 1);
  assert.notEqual(walk(a, q).end, 1);
  assert.equal(r.apply(a, 1).hp, 5);
  assert.equal(r.apply(a, 0).hp, 3);
});
test('同拍共用一枚金币，下一拍到的人看不到已取走的金币', () => {
  const r = loadRules(451);
  const s = r.start([
    [
      [0, 0, 1, 1],
      [0, 0, 1, 1],
      [1, 0, 1, 1],
    ],
    0,
    2,
    2,
  ]);
  const first = r.apply(s, 0);
  assert.deepEqual(r.escaped(r.race(first)), [2]);
  assert.equal(r.apply(r.apply(first, 3), 6).end, 1);
  assert.equal(r.see({ ...s, walls: 1 }, 0, 1), false);
});
test('每种邮票切法均合法分区，平分交由下一手，套票与连票单独计分', () => {
  const r = loadRules(453);
  for (let w = 1; w <= 5; w++)
    for (let h = 1; h <= 4; h++) {
      const box = [0, 0, w, h];
      for (const k of r.cuts(box)) {
        const [a, b] = r.split(box, k);
        assert(r.area(a) > 0 && r.area(a) <= r.area(b));
        assert.equal(r.area(a) + r.area(b), w * h);
      }
    }
  const s = r.start([4, 1, [0, 1, 2, 3], [[0, 1]]]),
    b = r.apply(s, 2);
  assert.equal(b.pending.length, 2);
  const c = r.apply(b, 23);
  assert.deepEqual(c.points, [6, 0]);
  assert.equal(r.apply(c, 0).end, 1);
});
test('回巢补香叠加，空盘仅消散，风口先消散后补香', () => {
  const r = loadRules(454);
  const s = r.start([[3, 2, 0, 0], [3, 0, 3, 0, 1, 0], [2, 2], [0, -1], 4, 1]);
  const a = r.apply(s, 12);
  assert.deepEqual(a.roads, [4, 0, 6, 0, 0, 0]);
  assert.equal(a.food, 2);
  assert.equal(r.apply(a, 12).food, 3);
});

// Exercise the shipped game loops with deterministic inputs and a 120 Hz clock.
function runAction466(n, state, level = 0, duo = false) {
  const code = fs.readFileSync(path.join(dir(n), 'game.js'), 'utf8');
  const core = code.slice(code.indexOf('const ink ='), code.lastIndexOf('boot(window.BooplandFeed'));
  const hook = core.lastIndexOf('return {');
  assert.ok(hook > 0, 'Game loop entry point for ' + n);
  const script = core.slice(0, hook) + 'inspectState = () => ({' + state + '});' + core.slice(hook);
  return vm.runInNewContext(
    `
    let now = 0, result, inspectState, stage = level, free = 18, book = { traces: [] }
    const tour = Math.max(0,level - 11), shuffle = level===18 ? 435 : 0, keys = new Set()
    const t = name => name, spark = () => {}, put = () => {}
    const complete = (points, stars, extra) => { result = {points, stars, extra} }
    ${script}
    const game = create(tour ? Math.min(11,1 + tour + Math.floor(tour/2)) : level, duo)
    function tick(seconds) {
      while (!result && seconds > 1e-8) {
        const dt = Math.min(1/120, seconds)
        seconds -= dt; now += dt; game.update(dt)
      }
      return result
    }
    ;({ game, tick, read: inspectState })
  `,
    { level, duo },
  );
}
test('438 绕过树桩的示范路径可以点亮全部铃并到旗，含四树紧绳赛', () => {
  for (const i of [0, 9, 16, 18]) {
    const { game, read, tick } = runAction466(438, 'route,rings,hits', i);
    for (const [x, y] of read().route) {
      game.down(x, y, 1);
      tick(1);
    }
    assert.ok(tick(0).stars);
    assert.equal(read().hits, read().rings.length);
  }
});
test('440 第一颗果子占顶刺，转到底后能卸进过路篮', () => {
  const { game, read, tick } = runAction466(440, 'slots,sent');
  tick(2.55);
  assert.notEqual(read().slots[0], null);
  game.down(230, 149);
  game.up(230, 149);
  tick(0.48);
  game.down(230, 245);
  assert.equal(read().sent, 1);
  assert.equal(read().slots[0], null);
});
test('443 深水拒绝落竿，浅滩转向后保留横向速度', () => {
  const { game, read, tick } = runAction466(443, 'peg,vx,plants');
  game.down(230, 350, 1);
  assert.equal(read().peg, null);
  game.action(1, true);
  tick(0.45);
  game.action(1, false);
  assert.equal(read().plants, 1);
  assert.ok(read().vx > 0);
  assert.equal(read().peg, null);
});
test('449 点击没有无敌帧，接球必须蓄好并在临近时放手', () => {
  const { game, read, tick } = runAction466(449, 'spread,caught,hearts');
  game.down(230, 269, 1);
  game.up(230, 269, 1);
  assert.equal(read().spread, 0);
  game.down(230, 269, 1);
  tick(1.53);
  game.up(230, 269, 1);
  tick(0.2);
  assert.equal(read().caught, 1);
  assert.equal(read().hearts, 3);
});
test('456 两鞋可以同车，长时间悬脚会失去一颗心并落回支撑脚', () => {
  const { game, read, tick } = runAction466(456, 'at,life,feet,held');
  const shoe = k => {
    const p = read().at(k);
    game.down(p.x, p.y, 1);
  };
  shoe(1);
  game.up(174, 423, 1);
  assert.equal(read().feet[1].j, 0);
  shoe(0);
  tick(1.4);
  assert.equal(read().life, 2);
  assert.equal(read().held, -1);
});
test('458 换成风车后木箱继续按原方向运动，风车保持冻结', () => {
  const { game, read, tick } = runAction466(458, 'rooms');
  const r = read().rooms[0],
    y = r.y;
  game.action(0, true);
  tick(0.4);
  assert.equal(r.y, y);
  const a = r.angle;
  game.action(1, true);
  tick(0.4);
  assert.ok(r.y > y);
  assert.equal(r.angle, a);
});
test('459 木墙发射与跳跃分开，第四支箭会收走最早一支', () => {
  const { game, read, tick } = runAction466(459, 'hero,arrows,sections,height');
  const tap = (x, y) => {
    game.down(x, y, 1);
    game.up(x, y, 1);
  };
  for (const s of read().sections.slice(0, 4)) {
    const y = read().height(s.h);
    tap(s.side ? 424 : 36, y);
    tick(0.28);
    assert.notEqual(read().hero.h, s.h);
    tap(s.side ? 339 : 121, y);
    tick(0.8);
    assert.equal(read().hero.h, s.h);
  }
  assert.equal(read().arrows.length, 3);
  assert.ok(read().arrows[0].h > 97);
});
test('462 双人半场独立捕获指针，背后穿行不计分，正面入门得分', () => {
  const { game, read, tick } = runAction466(462, 'ball,teams', 0, true);
  game.down(230, 417, 11);
  game.down(230, 113, 12);
  tick(0.8);
  game.up(230, 417, 11);
  tick(0.01);
  const { ball, teams } = read();
  assert.ok(!teams[0].closed && teams[1].closed);
  Object.assign(ball, { x: 230, y: 422, vx: 0, vy: -164 });
  tick(0.1);
  assert.equal(teams[0].score, 0);
  ball.vy = 164;
  tick(0.12);
  assert.equal(teams[0].score, 1);
});
test('465 短闪不带鱼，长亮可引鱼，关灯后大鱼扑向最后亮点', () => {
  const { game, read, tick } = runAction466(465, 'hunter,focus');
  game.down(230, 344, 1);
  tick(0.08);
  assert.equal(read().focus, 0);
  tick(1.6);
  assert.ok(read().focus > 0);
  game.up(230, 344, 1);
  assert.equal(read().hunter.mode, 'dash');
  const x = read().hunter.tx;
  game.down(92, 380, 2);
  tick(0.12);
  assert.equal(read().hunter.tx, x);
});

// Load the packaged rules without DOM, rendering or a dependency on the QA generator.
// Gestures pass through the same app.down/move/up, tools and go methods as in the canvas.
function workshop466(id, count, methods) {
  const raw = fs.readFileSync(path.join(dir(id), 'game.js'), 'utf8').replaceAll('\r', '');
  const start = raw.indexOf('const app = (() => {');
  const body = raw.slice(start, raw.indexOf("$('pick').onclick", start));
  const ret = body.lastIndexOf('return {\n      init:');
  assert.ok(start > 0 && ret > 0);
  const api = vm.runInNewContext(
    `
    const count = ${count}, free = false, book = {}, reduce = { matches: false }
    let level, S, U, score, methods
    const noOp = () => {}, flash = noOp, commit = noOp, remember = noOp, refresh = noOp,
          request = noOp, cycle = noOp, help = noOp, mutate = f => f(), finished = v => score = v
    ${raw.slice(raw.indexOf('const pi ='), raw.indexOf('function at('))}
    ${body.slice(0, ret)}
    methods = { ${methods} }
    ${body.slice(ret)}
    ;({ ...methods, app, init(n) {
        level = n
        score = 0
        U = {}
        S = app.init()
        app.resume?.()
        return S
      },
      tap(x,y) { app.down(x,y); app.up?.(x,y,false) },
      tool(n) { app.tools()[n][1]() },
      state: () => S,
      temp: () => U,
      score: () => score
    })
  `,
    {},
    { timeout: 3000 },
  );
  return api;
}

test('442 · Two independent clues identify each of two different family members', () => {
  const q = workshop466(442, 12, 'plate, locations, faceX');
  for (let i = 0; i < 12; i++) {
    q.init(i);
    for (let v = 0; v < 12; v++) {
      const p = q.plate();
      assert.notEqual(p.actors[0], p.actors[1]);
      assert.equal(new Set(p.slots).size, 4);
      assert.equal(new Set(p.species).size, 2);
      for (let j = 0; j < 2; j++) {
        const a = p.actors[j];
        assert.equal([0, 1, 2, 3].filter(k => k % 2 === a % 2 && k >> 1 === a >> 1).length, 1);
        for (let s of [p.slots[j], p.slots[j + 2]]) q.tap(...q.locations[s]);
        q.tap(q.faceX(a), 390);
        q.app.go();
        assert.equal(q.state().phase, 1);
      }
      assert.equal(q.score(), 3);
      q.app.branch();
    }
  }
});

test('448 · Every scene card can be staged at the same speed on the two rotating drums', () => {
  const q = workshop466(448, 24, 'script,sceneX,done');
  const seen = new Set();
  for (let i = 0; i < 24; i++) {
    const s = q.init(i),
      { plan, speed } = q.script(i);
    seen.add(JSON.stringify(plan));
    for (let n = 0; n < 4 && s.gear !== speed; n++) q.tool(1);
    for (const j of [0, 1, 2]) {
      if (j === 2 && plan.length < 3) continue;
      const k = j === 2 ? 2 : 0;
      q.tap(q.sceneX(k, plan.length), 39);
      for (let n = 0; n < 3 && s.selected !== j; n++) q.tool(0);
      q.tap(42 + 36 * plan[k].x, 417);
    }
    assert.equal(q.done(), plan.length);
    q.app.go();
    assert.equal(q.score(), 3);
  }
  assert.equal(seen.size, 24);
});

test('452 · Exact stuffing and seam bends pass all required postures without exceeding stock', () => {
  const q = workshop466(452, 24, 'joints,task,stock');
  for (let i = 0; i < 24; i++) {
    const s = q.init(i),
      { needs, bend } = q.task();
    q.app.go();
    assert.equal(s.proved[0], false);
    needs.forEach((v, j) => {
      for (let k = 0; k < v; k++) q.tap(...q.joints[j]);
    });
    q.tool(2);
    bend.forEach((v, j) => {
      if (v) q.tap(...q.joints[j]);
    });
    assert.ok(q.stock() >= 0);
    for (let j = 0; j < (i < 3 ? 3 : 4); j++) q.app.go();
    assert.equal(q.score(), 3);
  }
});

test('455 · Twenty guided strokes complete via turntable movement and real offset replay', () => {
  const q = workshop466(455, 20, 'radial,grade,guides');
  for (let i = 0; i < 20; i++) {
    const s = q.init(i);
    q.app.down(240 + q.radial(0), 215);
    for (let k = 1; k <= 335; k++) {
      q.app.move(240 + q.radial((k * 2 * Math.PI) / 335), 215);
      q.app.step(20);
    }
    q.app.up();
    assert.equal(s.lines[0].dots.length, 221);
    if (q.guides() === 2) {
      q.tool(2);
      q.app.step(1600);
    }
    q.app.go();
    assert.equal(q.score(), 3);
  }
});

test('460 · Each snow order is reachable with movable roofs and the same deterministic snowfall', () => {
  const q = workshop466(460, 24, 'order,parts,fall');
  for (let i = 0; i < 24; i++) {
    const s = q.init(i),
      target = q.order().s;
    for (let j = 0; j < s.dir.length; j++) {
      const p = q.parts(s).find(t => t.i === j);
      const x = p.ox + 23 * (target.pos[j] - s.pos[j]);
      if (x !== p.ox) {
        q.app.down(p.ox, p.y);
        q.app.move(x, p.y);
        q.app.up(x, p.y, false);
      }
      for (let k = 0; k < 3 && s.dir[j] !== target.dir[j]; k++) q.tap(x, p.y);
    }
    for (let k = 0; k < 3 && s.wind !== target.wind; k++) q.tool(0);
    q.app.go();
    assert.equal(q.temp().flakes.length, 156);
    assert.deepEqual(q.temp().result, q.fall(s).result);
    q.app.step(2500);
    q.app.go();
    assert.equal(q.score(), 3);
  }
});

test('463 · Forty-eight unique profiles conserve hot metal and open exactly at minimum cost', () => {
  const q = workshop466(463, 48, 'patterns,tx,pitch,match,dual');
  assert.equal(new Set(q.patterns.map(a => a.join(''))).size, 48);
  for (let i = 0; i < 48; i++) {
    const s = q.init(i);
    const mass = s.a.length * 3;
    for (let k = 0; k < s.par; k++) {
      if (q.dual() && k % 3 === 0) q.tool(0);
      q.tool(q.dual() ? 1 : 0);
      const [a, b] = q.temp().hint;
      q.tap(q.tx(a) + (b - a) * q.pitch() * 0.21, 388);
      assert.equal(
        s.a.reduce((a, b) => a + b),
        mass,
      );
      assert.ok(s.a.every(v => v >= 1 && v <= 5));
    }
    assert.equal(s.moves, s.par);
    assert.ok(q.match().ready);
    q.app.go();
    q.app.step(700);
    assert.equal(q.score(), 3);
  }
});

test('466 · The umbrella, camera and ticket have distinct outcomes and only one letter order can close each pair', () => {
  const q = workshop466(466, 12, 'facts');
  q.init(0);
  for (const [i, wish, back] of [
    [0, true, false],
    [1, false, true],
    [2, true, true],
  ]) {
    q.tap(93 + i * 147, 405);
    assert.equal(q.facts().wish, wish);
    assert.equal(q.facts().back, back);
  }
  for (let i = 0; i < 12; i++) {
    let solutions = 0;
    for (let j = 0; j < (i < 6 ? 3 : 18); j++) {
      const s = q.init(i);
      if (j >= 9) q.tool(0);
      q.tap(93 + 147 * (j % 3), 405);
      q.app.go();
      if (i >= 6 && s.page === 1) {
        q.tap(93 + 147 * (Math.floor(j / 3) % 3), 405);
        q.app.go();
      }
      if (q.score()) solutions++;
    }
    assert.equal(solutions, 1);
  }
});

test('466 · Crossed mail has one valid voucher route and excludes untraded shortcuts', () => {
  const q = workshop466(466, 12, 'newOrder,resolveOrder,solveOrder');
  const orders = new Set(),
    owners = [0, 0];
  for (let seed = 0; seed < 256; seed++) {
    const form = q.newOrder(seed);
    assert.notEqual(form.rows[0].who, form.rows[1].who);
    assert.equal(new Set(form.voucher).size, 2);
    const solutions = q.solveOrder(form);
    assert.equal(solutions.length, 1);
    const { a, b, owner } = solutions[0];
    assert.ok(owner === 0 || owner === 1);
    const done = q.resolveOrder(form, [a, b], owner);
    assert.ok(done.ok);
    assert.notEqual(done.raw[owner], done.sent[owner]);
    assert.equal(done.sent[0], done.need[1]);
    assert.equal(done.sent[1], done.need[0]);
    assert.equal(q.resolveOrder(form, [a, b], 1 - owner).ok, false);
    assert.equal(q.resolveOrder(form, [a, b], -1).ok, false);
    owners[owner]++;
    orders.add(JSON.stringify(form));
  }
  assert.ok(owners.every(n => n > 80));
  assert.equal(orders.size, 256);
});
