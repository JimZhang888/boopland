'use strict';
// Run with node --test tests/featured-151-200.test.cjs
// Isolate browser-only engines in a VM. Their state stays private in the shipped game.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const filename = (slug, file) => path.join(root, 'games', slug, file + '.js');
const source = (slug, file = 'game') => fs.readFileSync(filename(slug, file), 'utf8').replaceAll('\r\n', '\n');
const load = (slug, file = 'game') => require(filename(slug, file));
function action(slug, fields, level = 0) {
  const raw = source(slug),
    a = raw.indexOf('const ink ='),
    b = raw.lastIndexOf('boot(window.BooplandFeed');
  const body = raw.slice(a, b),
    i = body.lastIndexOf('return {');
  assert(a > 0 && b > a && i > 0);
  return vm.runInNewContext(
    `
    let now=0, result, read, stage=level, free=18, book={traces:[]};
    const W=460,H=530,reduced={matches:false},quest=Math.max(0,level-18),tour=Math.max(0,level-11),shuffle=level===18?654:0,keys=new Set(), t=k=>k;
    const spark=()=>{}, put=()=>{}, complete=(points,stars,extra)=>result={points,stars,extra};
    ${body.slice(0, i)}
    read=()=>({${fields}});
    ${body.slice(i)}
    const game=create(quest?((quest-1)%6)+5:tour?Math.min(11,1+tour+Math.floor(tour/2)):level,false);
    function tick(n){
      for(let i=0;i<n&&!result;i++){now+=1/120;game.update(1/120)}
      return result
    }
    ;({game,keys,read,tick})
  `,
    { level },
  );
}
test('一竿过九弯 · 收竿和放竿改变同次落竿的半径及出弯角，来回拉动不倒航', () => {
  for (const stage of [0, 9, 12, 18])
    for (const side of [-1, 1]) {
      const runs = [];
      for (const dy of [-120, 0, 120]) {
        const { game, read, tick } = action('pole-raft', 'peg,x,s,vx,plants', stage);
        game.down(230 + side * 81, 350, 9);
        const r = read().peg.r;
        game.move(230, 490, 8);
        assert.equal(read().peg.reach, r);
        game.move(230, 350 + dy, 9);
        for (let i = 0; i < 43; i++) {
          const old = read().s;
          tick(1);
          assert(read().s >= old);
          assert(read().peg.r >= 28 && read().peg.r <= 154);
        }
        runs.push([read().peg.r, read().vx * side]);
        assert.equal(read().plants, 1);
        game.up(0, 0, 8);
        assert(read().peg);
        game.up(0, 0, 9);
        assert.equal(read().peg, null);
      }
      assert(runs[0][0] < runs[1][0] && runs[1][0] < runs[2][0]);
      assert(runs[0][1] > runs[1][1] && runs[1][1] > runs[2][1]);
    }
});
test('明天借我半天 · 同一张券可换加班或提前备一种物件，工作在下一幕才可用', () => {
  const r = load('borrowed-morning');
  const walk = (start, moves) =>
    moves.reduce((s, m) => {
      assert(r.moves(s).includes(m), m);
      return r.apply(s, m);
    }, start);
  const s = walk(r.start(['010000', 2, 1, 1, [[2, 2]]]), [1, 2]);
  assert(r.moves(s).includes(11) && r.moves(s).includes(12));
  for (const prep of [11, 12]) {
    const a = walk(s, [prep]);
    assert(!a.ticket && !a.night);
    assert(!r.moves(a).includes(5) && !r.moves(a).includes(23 - prep));
    const b = walk(a, [prep]);
    assert(!r.moves(b).includes(prep));
    const c = walk(b, [3, 4]);
    assert.equal(c.reserve, 0);
    assert.equal(c.set, prep === 11 ? 2 : 0);
    assert.equal(c.cloth, prep === 12 ? 2 : 0);
    assert.equal(c.wet, 0);
    assert.equal(walk(c, r.plan(c).path).end, 1);
  }
  assert(s.ticket);
});

function workshop(slug, fields) {
  const raw = source(slug),
    body = raw.slice(raw.indexOf('const app = (() => {'), raw.indexOf("$('pick').onclick"));
  const cut = body.lastIndexOf('return {\n      init:');
  assert(cut > 0);
  return vm.runInNewContext(
    `
    let level=0,free=false,S,U={},book={list:[]},value,active=null;
    const serial=0,count=24,reduce={matches:false},flash=()=>{},refresh=flash,commit=flash,request=flash,remember=flash,
      help=flash,mutate=f=>f(),cycle=flash,finished=v=>value=v;
    ${raw.slice(raw.indexOf('const pi ='), raw.indexOf('function at('))}
    ${body.slice(0, cut)}
    globalThis.extra={${fields}};
    ${body.slice(cut)}
    ;({app,extra,init(n,blank=false){level=n;free=blank;U={};S=app.init();app.resume?.();return S},
       tap(x,y){app.down(x,y);app.up?.(x,y,false)}, tool(i){app.tools()[i][1]()},state:()=>S,temp:()=>U})
  `,
    {},
  );
}
test('一盏走马灯 · 四档速度下折返点保持相位，首尾闭合且外筒不反向', () => {
  const q = workshop('shadow-carousel', 'pos,offset');
  for (let speed = 0; speed < 4; speed++)
    for (let t = 0; t < 24; t++) {
      const s = q.init(8);
      s.gear = speed;
      s.tick = t;
      const rabbit = q.extra.pos(0, t),
        moon = q.extra.pos(1, t + 1);
      q.tool(3);
      assert.equal(s.pivot, t);
      assert.equal(q.extra.pos(0, t), rabbit);
      assert.equal(q.extra.pos(0, t + 1), q.extra.pos(0, t + 23));
      assert.equal(q.extra.pos(0, t + 12 + 1), q.extra.pos(0, t + 12 - 1));
      assert.equal(q.extra.pos(0, t), q.extra.pos(0, t + 24));
      assert.equal(q.extra.pos(1, t + 1), moon);
      assert(q.app.valid(s, 8, false));
      assert(!q.app.valid({ ...s, pivot: 24 }, 8, false));
      q.tap(42 + 36 * 4, 417);
      assert.equal(q.extra.pos(0, s.tick), 4);
      q.tool(3);
      assert.equal(q.extra.pos(0, s.tick), 4);
    }
});
test('邮票别撕散 · 双方试剪直至终局，退刀选择另一半，不落入正式棋谱', () => {
  const r = load('stamp-rivals');
  const s = r.start([4, 1, [0, 1, 2, 3], [[0, 1]]]);
  const old = structuredClone(s);
  let sel = null;
  function pick(k) {
    const v = r.select(s, k, sel);
    assert(!('move' in v));
    sel = v.selected;
  }
  for (const k of [2, 'test', 51, 23, 'test', 50, 'test']) pick(k);
  assert.equal(r.preview(s, sel).at.end, 1);
  assert.deepEqual(s, old);
  pick('ok');
  pick('rewind');
  pick('rewind');
  assert.equal(r.preview(s, sel).pick, 23);
  for (const k of [50, 1, 'test']) pick(k);
  assert.deepEqual(r.preview(s, sel).at.points, [2, 0]);
  pick('rewind');
  pick('rewind');
  assert.equal(sel, 2);
  assert.equal(r.select(s, 'ok', sel).move, 2);
  assert.deepEqual(s, old);
});
test('蚂蚁闻香路 · 平分守恒、奇数偏弱路，风与回巢补香仍按实际路线结算', () => {
  const r = load('scent-trail');
  for (let a = 0; a <= 7; a++)
    for (let b = 0; b <= 7; b++)
      for (let m = 13; m <= 15; m++) {
        const i = (m - 13) * 2,
          roads = [1, 1, 1, 1, 1, 1];
        roads[i] = a;
        roads[i + 1] = b;
        const s = r.start([[3, 3, 3, 3], roads, [2, 3], [i, 5], 4, 2]);
        assert.equal(r.moves(s).includes(m), Math.abs(a - b) >= 2);
        if (!r.moves(s).includes(m)) continue;
        const v = r.apply(s, m),
          [l, h] = v.initial.slice(i);
        assert.equal(l + h, a + b);
        assert.equal(l - h, (a + b) % 2 ? Math.sign(b - a) : 0);
        assert.equal(v.used, 1);
        assert.equal(
          v.roads[i],
          Math.min(
            7,
            Math.max(0, l - 4) + 2 * v.trail.filter((t) => t.got && (t.fork === i || t.spot + 2 === i)).length,
          ),
        );
        assert.deepEqual(roads, s.roads);
      }
});

test('奶油转一圈 · 局部修花遵循原笔迹，闭环跨接缝平滑，伸缩受蛋糕边缘限制', () => {
  const q = workshop('icing-orbit', 'grade,bend');
  const s = q.init(0);
  q.app.down(354, 215);
  q.app.step(6700);
  q.app.up();
  assert.equal(s.lines[0].dots.length, 221);
  q.tool(3);
  q.app.down(354, 215);
  q.app.move(426, 215);
  q.app.up(426, 215);
  assert.equal(s.lines[0].dots[0][1], 154);
  assert.equal(s.lines[0].dots.at(-1)[1], 154);
  assert(s.lines[0].dots[9][1] > 114);
  assert.equal(s.lines[0].dots[28][1], 114);
  const first = JSON.stringify(s.lines[0]);
  q.app.down(30, 30);
  q.app.move(360, 215);
  q.app.up(360, 215);
  assert.equal(JSON.stringify(s.lines[0]), first);
  q.app.down(394, 215);
  q.app.up(240, 215);
  assert.equal(s.lines[0].dots[0][1], 24);
  assert(q.app.valid(s));
  q.tool(2);
  q.app.step(1600);
  assert.equal(s.lines.length, 2);
  assert(q.app.valid(s));
});
test('小心劈叉 · 同车蓄势只增大迈步范围，落地后须在过度伸展前收脚', () => {
  let extra = 0;
  for (let i = 0; i <= 18; i++) {
    const { game, read, tick } = action('split-rides', 'feet,spring,stride,reach,roof,car,life,tension,moves', i);
    game.key('ArrowDown', true);
    tick(40);
    assert(read().spring < 1);
    assert.equal(read().stride(), read().reach);
    tick(20);
    assert.equal(read().spring, 1);
    for (let j = 0; j < 300; j++) {
      const { car, reach } = read();
      const apart = car(1, 1).x - car(0, 0).x;
      if (Math.hypot(apart - 34, 104) > reach + 3 && Math.hypot(apart - 34, 104) < reach + 67) {
        extra++;
        game.key('ArrowRight', true);
        assert.equal(read().spring, 0);
        tick(12);
        assert(read().tension > 0);
        game.key('ArrowDown', true);
        assert(read().feet.every((f) => f.i === 1 && f.j === 1));
        assert.equal(read().life, 3);
        break;
      }
      tick(4);
    }
  }
  assert(extra > 10);
});
function puzzle(slug, api) {
  const code = source(slug);
  return vm.runInNewContext(code.slice(0, code.indexOf('const el = id => document')) + ';({' + api + '})');
}
test('布丁分头走 · 联推按合法两步依次通过，不能越墙、跳门或提前松开踏板', () => {
  const r = puzzle('pudding-split', 'levels,extraLevels,boot,options,withPushes,readTape,solve');
  let count = 0;
  for (const l of [...r.levels, ...r.extraLevels]) {
    let s = r.boot(l);
    const tape = [];
    for (const m of r.solve(l, s, 70000)) {
      for (const [k, v] of Object.entries(r.withPushes(l, s))) {
        if (!k.startsWith('push')) continue;
        count++;
        const rear = k.slice(4),
          front = (rear[0] === 'a' ? 'b' : 'a') + rear.slice(1);
        const legal = r.options(l, s);
        assert(!legal[rear]);
        assert.deepEqual(r.options(l, legal[front])[rear], v);
        assert.deepEqual(r.readTape(l, { moves: [...tape, front, rear] }).state, v);
      }
      s = r.options(l, s)[m];
      tape.push(m);
    }
    assert.equal(tape.length, l.par);
  }
  assert(count > 20);
});
test('踩着箭上去 · 空中搭箭可取消，着陆才耗箭，不能托管下一跳', () => {
  const { game, read, tick } = action('arrow-ascent', 'hero,arrows,n,jump,shot,life');
  const tap = (x, y) => {
    game.down(x, y, 2);
    game.up(x, y, 2);
  };
  tap(424, 326);
  tick(30);
  tap(339, 326);
  tap(36, 326);
  assert.equal(read().jump.next, undefined);
  tap(36, 229);
  assert.equal(read().jump.next.h, 194);
  tap(36, 229);
  assert.equal(read().jump.next, null);
  tap(36, 229);
  assert.equal(read().n, 1);
  tick(75);
  assert.equal(read().n, 2);
  assert.equal(read().shot.h, 194);
  tick(40);
  assert.equal(read().arrows.length, 2);
  assert.equal(read().hero.h, 97);
  assert.equal(read().jump, null);
});
test('摇一场小雪 · 横风改变下段轨迹，复摇、对比、停用与高度边界保持确定', () => {
  const q = workshop('snowglobe-studio', 'fall,swap');
  for (let i = 0; i < 24; i++) {
    const s = q.init(i);
    const base = q.extra.fall(s, true);
    q.app.go();
    q.app.step(2500);
    q.tap(28, 220);
    assert.equal(s.vent, 1);
    q.app.down(28, 220);
    q.app.up(28, 18, false);
    assert.equal(s.ventY, 140);
    q.app.go();
    q.app.step(2500);
    const changed = q.extra.fall(s, true);
    assert.deepEqual(changed, q.extra.fall(s, true));
    assert.notDeepEqual(changed.flakes, base.flakes);
    assert.equal(changed.flakes.length, 156);
    q.extra.swap();
    assert.deepEqual(q.extra.fall(s, true), base);
    q.extra.swap();
    assert.deepEqual(q.extra.fall(s, true), changed);
    assert(q.app.valid(s, i, false));
    assert(!q.app.valid({ ...s, ventY: 500 }, i, false));
  }
});

test('小鱼快关灯 · 过半甩灯让鱼暗游横闪，鲨鱼仍扑向亮灯处', () => {
  const make = (stage = 0) => action('lantern-shoal', 'hunter,player,load,id,burst,focus,strokes', stage);
  for (const lv of [0, 7, 12, 18])
    for (const dir of [-1, 1]) {
      const { game, read, tick } = make(lv);
      game.down(230, 344, 2);
      tick(Math.ceil(64 * read().load));
      assert.equal(read().hunter.mode, 'aim');
      game.up(330, 344, 8);
      assert.equal(read().id, 2);
      const locked = read().hunter.tx;
      game.move(230 + dir * 108, 344, 2);
      game.up(230 + dir * 108, 344, 2);
      assert.equal(read().hunter.mode, 'dash');
      assert.equal(locked, read().hunter.tx);
      tick(20);
      assert((read().player.x - locked) * dir > 75);
      assert.equal(read().focus, 0);
      game.down(230, 344, 3);
      assert.equal(read().burst, 0);
      game.cancel();
      tick(2);
      assert.equal(read().strokes.length, 0);
    }
  for (const [wait, x] of [
    [9, 365],
    [212, 251],
    [208, 230],
  ]) {
    const { game, read, tick } = make();
    game.down(230, 344, 3);
    tick(wait);
    game.up(x, 344, 3);
    assert.equal(read().burst, 0);
  }
});
test('羊群里有个我 · 低头潜行以速度换伪装，离群、奔跑及红光不能蒙混', () => {
  const make = (s = 1) => {
    const q = action('wool-disguise', 'player,center,way,run,walk,sneak,risk,parts,trace,scan,time', s);
    q.tick(290);
    assert(!q.read().run);
    return q;
  };
  const slow = make(),
    normal = make();
  slow.game.down(129, 295, 4);
  slow.game.move(367, 295, 4);
  slow.game.down(67, 198, 5);
  slow.game.up(67, 198, 5);
  normal.game.down(367, 295, 4);
  slow.tick(72);
  normal.tick(72);
  const a = slow.read(),
    b = normal.read();
  assert(a.walk && a.sneak && !b.sneak && a.trace.at(-1).sneak);
  assert(a.player.x > 144 && b.player.x - a.player.x > 47);
  assert(a.parts[1] === 0 && a.parts[0] > 0 && a.risk < b.risk);
  slow.tick(166);
  assert(slow.read().run && !slow.read().sneak);
  const k = make();
  k.keys.add('KeyL');
  k.keys.add('ArrowDown');
  k.tick(3);
  assert(k.read().sneak);
  k.read().center.x = 309;
  k.tick(1);
  assert(!k.read().sneak);
  const light = make(19);
  const r = light.read();
  r.player.x = r.center.x = r.scan(r.time).beam;
  light.keys.add('KeyL');
  light.keys.add('ArrowDown');
  light.tick(12);
  assert(light.read().sneak && light.read().risk > r.risk + 6);
});

test('教外星人认雨伞 · 48 种自制例都占一个名额，分类和还原沿用教学规则', () => {
  const r = puzzle('umbrella-class', 'levels,reserve,expert,boot,play,solve,restore,done,surviving,predict');
  for (const l of [...r.levels, ...r.reserve]) {
    const s = r.boot(l),
      rev = r.play(l, s, 'k0');
    assert(!r.play(l, s, 'c48') && !r.play(l, rev, 'c15'));
    let old;
    for (let i = 0; i < 48; i++) {
      const v = r.play(l, s, 'c' + i);
      if (i === l.first || l.cards.includes(i)) {
        assert(!v);
        continue;
      }
      assert.equal(v.picks.length, 1);
      assert.deepEqual(
        r.surviving(l, v),
        l.rules.filter((j) => r.predict(l, j, i) === r.predict(l, 9, i)),
      );
      assert.deepEqual(r.play(l, v, 'c' + i).picks, s.picks);
      if (old) assert.deepEqual(r.play(l, old, 'c' + i), v);
      old = v;
    }
    const full = r
      .solve(l, s)
      .slice(0, -1)
      .reduce((s, a) => r.play(l, s, a), s);
    if (full.picks.length === l.limit) assert(!r.play(l, full, 'c' + (old.picks[0] - 48)));
  }
  assert(!r.play(r.expert[0], r.boot(r.expert[0]), 'c16'));
  const l = r.levels[0],
    rec = r.restore(l, { actions: ['c16', 'a2', 'go', 'c15'], cursor: 1 });
  assert.equal(rec.actions.length, 3);
  assert.equal(rec.cursor, 1);
  assert(r.done(l, rec.states[3]));
});

test('禁令贴到哪儿好 · 临时禁令先判桥、铃和开关，过桥才回原处且仅用一次', () => {
  const r = puzzle('rule-stickers', 'levels,reserve,expert,boot,play,restore,solve,done,isWrong');
  const walk = (l, m) =>
    m.reduce((s, a) => {
      const n = r.play(l, s, a);
      assert(n && !r.isWrong(l, n));
      return n;
    }, r.boot(l));
  let uses = 0,
    muted = 0,
    flips = 0;
  for (const l of [...r.levels, ...r.reserve, ...r.expert]) {
    let s = r.boot(l);
    for (const a of r.solve(l, s)) {
      const next = r.play(l, s, a);
      if (next.sticker) {
        const p = r.play(l, next, 'p0');
        assert.deepEqual(r.play(l, p, 'p0'), next);
        assert.equal(r.play(l, p, 'a2'), undefined);
        const one = r.play(l, p, 'go'),
          normal = r.play(l, next, 'go');
        assert(one.used && !one.fixed && !one.sticker);
        assert.equal(one.keys, normal.keys);
        assert.equal(one.air, s.air);
        assert.equal(one.hush, s.hush);
        assert(!r.play(l, one, 'p0'));
        assert(!r.play(l, one, 'a' + ((one.air + 1) % 3))?.sticker);
        uses++;
        if (next.sticker.row === 'hush') muted++;
      }
      if (l.flip?.includes(s.i)) {
        assert(!next.sticker);
        flips++;
      }
      s = next;
    }
  }
  assert(uses > 100 && muted > 8 && flips > 30);
  const l = r.levels[0],
    actions = ['a0', 'go', 'a1', 'p0', 'go', 'a1', 'go'];
  const end = walk(l, actions);
  assert(r.done(l, end) && end.keys === 1);
  assert.deepEqual(r.restore(l, { actions }).states.at(-1), end);
  const tricky = r.levels[19],
    base = ['a0', 'go', 'a2', 'go', 'a0'];
  assert.equal(r.solve(tricky, walk(tricky, base)), null);
  assert(r.done(tricky, walk(tricky, [...base, 'p0', 'go', 'b1', 'go'])));
  const failed = r.play(l, walk(l, ['a0', 'go', 'a2', 'p0']), 'go');
  assert(failed.bad && !failed.used);
});

test('小船不许碰 · 船上起拖发轻扇波，岸线镜射、货物、叠浪预演和实航使用同一判定', () => {
  const make = (level) => action('ripple-pier', 'boats,waves,ops,total,aim,preview,pull,charges', level);
  for (const level of [0, 6, 12, 19, 26]) {
    const { read, tick, game } = make(level);
    const b = read().boats[0],
      x = b.x - 49,
      y = b.y;
    if (level === 26) game.action(1, true);
    game.down(b.x, b.y, 6);
    game.down(330, 240, 8);
    game.move(x, y, 6);
    game.up(x, y, 8);
    assert.equal(read().total, 0);
    const aim = read().aim,
      before = JSON.stringify(read());
    const paths = read().boats.map((c) => read().preview(c, aim));
    assert.equal(before, JSON.stringify(read()));
    game.up(x, y, 6);
    assert.equal(read().total, 1);
    const waves = read().waves;
    assert.equal(waves[0].angle, 0);
    assert.equal(waves.length, level >= 12 ? 3 : 1);
    if (waves[1]) assert.equal(waves[1].angle, Math.PI);
    assert.equal(read().charges, level === 26 ? 2 : 3);
    tick(300);
    for (const [i, p] of paths.entries()) {
      if (p.rings.length) {
        const real = read().boats[i];
        assert(Math.hypot(real.x - p.boat.x, real.y - p.boat.y) < 1e-8);
      }
    }
    game.action(0, true);
    assert.equal(read().total, 0);
    assert.equal(read().charges, 3);
    assert.equal(read().pull, level === 26);
    assert.equal(read().boats[0].vx, 0);
  }
  const run = (fan) => {
    const { game, read, tick } = make(6),
      [b, c] = read().boats;
    Object.assign(b, { x: 147, y: 200 });
    Object.assign(c, { x: 77, y: 126 });
    game.down(fan ? 147 : 77, 200, 1);
    game.up(77, 200, 1);
    tick(30);
    return read();
  };
  const f = run(true),
    r = run(false);
  assert(f.boats[0].vx > 0 && f.boats[0].vx < r.boats[0].vx);
  assert.equal(f.boats[1].vy, 0);
  assert(r.boats[1].vy < 0);
  const q = make(6);
  q.game.down(38, 376, 1);
  q.game.up(38, 376, 1);
  q.tick(7);
  q.game.down(81, 376, 2);
  q.game.move(41, 393, 2);
  const s = q.read(),
    p = s.preview(s.boats[0], s.aim);
  q.game.up(41, 393, 2);
  q.tick(300);
  assert(p.rings.length);
  assert.equal(q.read().boats[0].x, p.boat.x);
});

function inkBook(slug) {
  return Function(source(slug, 'rules') + '\n' + source(slug, 'levels') + '\nreturn {rules,book}')();
}
test('勇者，先欠着 · 明日借条仅可预选真实可行的组合，不提前扣盾、修路、发货款', () => {
  const { rules: r, book } = inkBook('hero-credit');
  let pairs = 0;
  for (const level of [...book, ...book.special, ...book.trials]) {
    let s = r.start(level);
    while (!s.end) {
      const all = r.moves(s);
      for (const m of r.dispatches(s)) {
        const today = r.apply(s, m);
        for (let b = 1; b < 8; b++) {
          const packed = m | (b << 3);
          assert.equal(all.includes(packed), r.dispatches(today).includes(b));
          if (!all.includes(packed)) continue;
          const { reserved, ...actual } = r.apply(s, packed);
          assert.equal(reserved, b);
          assert.deepEqual(actual, today);
          assert.deepEqual(r.apply(r.apply(s, packed), b), r.apply(today, b));
          pairs++;
        }
      }
      s = r.apply(s, r.hint(s));
    }
    assert.equal(r.moves(s).length, 0);
  }
  assert(pairs > 2000);
});

function atelier(slug) {
  const src = source(slug);
  return Function(
    src.slice(src.indexOf('const pi ='), src.indexOf('function at(')) +
      ' const index=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;' +
      src.slice(src.indexOf('const M = (() =>'), src.indexOf('const app = (() =>')) +
      ';return M',
  )();
}
test('最后一笔交给雨 · 拖染一滴的颜料总量不变，纸巾能截断色尾，干纸不能续水', () => {
  const m = atelier('rain-wash');
  const paint = (ops) => {
    const a = m.paper();
    for (const o of ops) m.apply(a, o);
    return a;
  };
  const sum = (a) => a.paint.reduce((a, b) => a + b, 0);
  for (let k = 2; k < 6; k++) {
    const line = [
        0,
        5,
        [
          [13, 33],
          [108, 33],
        ],
      ],
      dry = [
        1,
        7,
        [
          [34, 26],
          [34, 40],
        ],
      ];
    const tap = [k, 3, [[18, 33]]],
      pull = [
        k,
        3,
        [
          [18, 33],
          [98, 33],
        ],
        1,
      ];
    const one = paint([line, tap]),
      drag = paint([line, pull]),
      stop = paint([line, dry, pull]);
    assert.deepEqual(paint([tap]).paint, paint([pull]).paint);
    assert.deepEqual(one.water, drag.water);
    assert(Math.abs(sum(one) - sum(drag)) < 1e-4 && Math.abs(sum(one) - sum(stop)) < 1e-4);
    const i = 33 * m.w;
    assert(drag.paint[i + 26] > drag.paint[i + 35] && drag.paint[i + 35] > 0);
    assert.equal(drag.paint[i + 54], 0);
    assert.equal(stop.paint[i + 35], 0);
    assert.deepEqual(drag.tone[k - 2], drag.paint);
    m.advance(stop, 230);
    assert.equal(stop.paint[i + 45], 0);
    const replay = paint([line, dry, pull, [-1, 230]]);
    assert.deepEqual(stop.paint, replay.paint);
    for (const [x, y] of [
      [0, 0],
      [0, m.h - 1],
      [m.w - 1, 0],
      [m.w - 1, m.h - 1],
    ]) {
      const edge = paint([
        [
          0,
          7,
          [
            [x, y],
            [x, 40],
          ],
        ],
        [
          k,
          3,
          [
            [x, y],
            [x, 40],
          ],
          1,
        ],
      ]);
      assert(edge.paint.every(Number.isFinite));
      assert(Math.abs(sum(edge) - sum(paint([[k, 3, [[x, y]]]]))) < 1e-4);
    }
  }
});

test('小车只认脚下 · 从绝对方向重编灯态规则，统一从最早受影响路牌重新推演', () => {
  const m = atelier('lantern-rover');
  let repeated = 0,
    lever = 0;
  for (let mode = 0; mode < 3; mode++)
    for (let i = 0; i < 24; i += 3) {
      const d = m.plan(i, mode),
        sw = mode === 2 ? d.switches : [false, false, false];
      for (const b of d.boards) {
        const original = JSON.stringify(d.rules),
          p = m.run(b, d.rules, true, sw);
        assert(p.at(-1).ok);
        for (const [j, f] of p.entries())
          for (let dir = 0; dir < 4; dir++) {
            const out = m.retarget(b, d.rules, true, sw, p, j, dir);
            if (f.id < 0 || f.d === dir || (p[j - 1].d + 2) % 4 === dir) {
              assert.equal(out, null);
              continue;
            }
            const k = p.findIndex((v) => v.id === f.id && v.before === f.before);
            assert.equal(k, out.first);
            assert.deepEqual(out.path.slice(0, k), p.slice(0, k));
            assert.equal(out.rules[f.before][f.id], (dir - p[j - 1].d + 5) % 4);
            assert.notEqual(out.path[k].d, p[k].d);
            assert.deepEqual(out.path, m.run(b, out.rules, true, sw));
            if (k < j) repeated++;
            if (b.cells[f.n]?.lever) lever++;
          }
        assert.equal(original, JSON.stringify(d.rules));
      }
    }
  assert(repeated > 10 && lever > 10);
});

test('下坡点亮夜市 · 配重车只可同距反向，空满能耗、指定站接客与时刻表照常核算', () => {
  const m = atelier('hill-lights');
  let valid = 0;
  for (let mode = 0; mode < 3; mode++)
    for (let i = 0; i < 30; i++) {
      const d = m.plan(i, mode),
        cars = d.start,
        to = [2, 1, 0];
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 3; b++)
          for (let h = 0; h <= 2; h++) {
            const change = m.pair(cars, to, a, b, h),
              dist = h - m.height(cars[b]),
              other = m.height(cars[a]) - dist;
            if (a === b || dist === 0 || other < 0 || other > 2) {
              assert.equal(change, null);
              continue;
            }
            const expected = to.slice();
            expected[a] = other;
            expected[b] = h;
            assert.deepEqual(change, expected);
            assert.deepEqual(to, [2, 1, 0]);
            const v = m.dispatch(cars, change, ...d.rounds[0]);
            assert.deepEqual(v, m.dispatch(cars, expected, ...d.rounds[0]));
            if (v.served && v.spare >= 0) valid++;
          }
    }
  assert(valid > 35);
  const c = [5, 5, 0],
    to = m.pair(c, [2, 1, 0], 0, 2, 1),
    trip = m.dispatch(c, to, 0, 3);
  assert.deepEqual(to, [1, 1, 1]);
  assert(trip.spare < 0 && trip.trips[2].boarded);
});

function wardrobe() {
  const window = {};
  vm.runInNewContext(source('paper-wardrobe', 'engine'), { window });
  return window.PaperWardrobe;
}
test('纸间衣橱 · 收藏和灵感逐件混穿，不改原卡、妆色、场景、解锁或每日指定上衣', () => {
  const e = wardrobe(),
    s = e.freshState();
  s.outfit = { ...s.outfit, skin: 2, lipColor: 4, hairColor: 3 };
  assert.equal(e.saveLook(s), 'saved');
  const src = e.mixSources(s),
    before = JSON.stringify(s);
  assert(src.length >= 14);
  assert(!e.mixPiece(s, s.outfit, 'starDress') && !e.mixPiece(s, s.outfit, 'meadow'));
  let draft = s.outfit;
  for (const outfit of src)
    for (const slot of e.slots) {
      if (!outfit[slot] || ['background', 'sticker'].includes(slot)) continue;
      const next = e.mixPiece(s, draft, outfit[slot]);
      assert(next);
      for (const field of ['skin', 'hairColor', 'lipColor', 'background', 'sticker'])
        assert.equal(next[field], s.outfit[field]);
      if (next.dress) assert(!next.top && !next.bottom);
      else assert(next.top && next.bottom);
      draft = next;
    }
  assert.equal(before, JSON.stringify(s));
  s.mode = 'series';
  const top = e.seriesPlan(s.series.day).top;
  draft = e.equip(s.outfit, top, s);
  for (const o of src) {
    if (o.dress) assert(!e.mixPiece(s, draft, o.dress));
    if (o.top !== top) assert(!e.mixPiece(s, draft, o.top));
    if (o.bottom) assert.equal(e.mixPiece(s, draft, o.bottom).top, top);
  }
  assert(!Object.keys(s.scores).length && !s.unlocked.length);
});

test('行李箱收纳师 · 挤推整队原子移动，轮槽、先后顺序与包裹保护仍约束落点', () => {
  const r = load('suitcase-story', 'engine'),
    l = r.levels[0];
  const at = (x) => ({ x, y: 0, rotation: 0 }),
    start = { A: at(0), B: at(2) };
  const g = new r.Game(l, start);
  assert.equal(g.push('A', at(1)), 2);
  assert.deepEqual(g.placements, { A: at(1), B: at(3) });
  assert.equal(g.push('A', at(2)), 2);
  assert.equal(g.push('A', at(3)), 0);
  assert.equal(g.history.length, 2);
  g.undo();
  g.undo();
  assert.deepEqual(g.placements, start);
  assert(!r.shove(l, start, 'A', at(2)) && !r.shove(l, start, 'A', { ...at(1), rotation: 1 }));
  let pairs = 0,
    many = 0;
  for (const l of [...r.levels, r.daily('2026-12-28')]) {
    for (const piece of l.pieces) {
      const placed = Object.fromEntries(l.pieces.filter((p) => p.id !== piece.id).map((p) => [p.id, p.home]));
      for (const [id, o] of Object.entries(placed))
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ]) {
          const p = { ...o, x: o.x + dx, y: o.y + dy },
            push = r.shove(l, placed, id, p);
          if (!push) continue;
          assert(r.validate(l, push.next));
          if (push.moved.length > 2) many++;
          const w = l.wrap;
          if (w && placed[w.glass] && placed[w.pad] && push.moved.includes(w.glass)) {
            assert(push.moved.includes(w.pad));
            pairs++;
          }
        }
    }
  }
  assert(many && pairs);
});

test('折页寻猫 · 两折接力在第一折停点重新验脚下、桥、钥匙与接猫状态', () => {
  const r = Function(source('fold-cat', 'puzzle') + ';return FoldCatPuzzle')();
  let blocked = 0,
    pairs = 0;
  for (const p of r.pages) {
    const todo = [r.enter(p).at(-1)],
      seen = new Set();
    for (const s of todo) {
      if (seen.has(r.signature(s))) continue;
      seen.add(r.signature(s));
      for (const a of p.folds.keys()) {
        const one = r.turn(p, s, a);
        if (one) todo.push(one.at(-1));
        for (const b of p.folds.keys()) {
          const route = r.relay(p, s, a, b),
            two = a !== b && one && r.turn(p, one.at(-1), b);
          if (two) {
            assert.deepEqual(route, { one, two });
            pairs++;
          } else {
            assert.equal(route, null);
            if (one && a !== b) blocked++;
          }
        }
      }
    }
  }
  assert(blocked > 100 && pairs > 500);
});

test('铅笔数独 · 自选显性数组按共用行列宫排除，手误和不完整的笔记不能充当证明', () => {
  const S = load('pencil-sudoku', 'sudoku');
  const counts = [0, 0, 0, 0, 0];
  for (const p of S.puzzles) {
    const g = S.newGame(p),
      [answer] = S.solve(p.givens),
      m = S.candidates(g);
    S.writeNotes(g, m);
    for (const unit of S.units[p.size]) {
      const blanks = unit.filter((i) => !g.values[i]);
      for (let k = 1; k < 1 << blanks.length; k++) {
        const pick = blanks.filter((i, j) => k & (1 << j));
        if (pick.length < 2 || pick.length > 4) continue;
        const plan = S.subset(g, pick);
        if (!plan) continue;
        counts[pick.length]++;
        assert.equal(S.digits(plan.bits).length, pick.length);
        assert(plan.targets.length);
        assert(pick.every((i) => plan.notes[i] === m[i]));
        assert(plan.targets.every((i) => plan.notes[i] !== m[i] && plan.notes[i] & (1 << answer[i])));
        assert(S.writeNotes(g, plan.notes));
        assert.equal(S.subset(g, pick), null);
        S.undo(g);
        assert.deepEqual(g.notes, m);
      }
    }
  }
  assert(
    counts.slice(2).every((n) => n > 20),
    counts.join('/'),
  );
  const g = S.newGame(S.puzzles[3]);
  S.writeNotes(g, S.candidates(g));
  assert.deepEqual(S.subset(g, [0, 4]).targets, [8, 5]);
  for (const invalid of [
    [0, 0],
    [0, -1],
    [0, 15],
    [0, 13],
    [0, 1, 4, 5],
  ])
    assert.equal(S.subset(g, invalid), null);
  S.edit(g, 4, 1, true);
  assert.equal(S.subset(g, [0, 4]), null);
});

test('熄灯之后 · 试走折返删去尾段，抵消图标严格等于偶数次翻转', () => {
  const S = load('lights-out', 'circuits');
  for (let n = 0; n < 40; n++) {
    const { grid, original } = S.level(n);
    const draft = grid.cells.filter((_, j) => j % 3 === 0);
    for (let a = 0; a < grid.cells.length - 2; a++) {
      const [i, j, k] = grid.cells.slice(a);
      let wire = [];
      for (const x of [i, -1, j, k, j]) wire = S.extend(grid, wire, x);
      assert.deepEqual(wire, [i, j]);
      const c = S.circuit(grid, original, draft, wire);
      assert.equal(c.display, grid.apply(original, draft.concat(wire)));
      assert.equal(c.moves.length, new Set(c.moves).size);
      for (const id of grid.cells) {
        const hits = c.moves.filter((x) => grid.links[x] & (1 << id)).length;
        assert.equal(!!(c.unchanged & (1 << id)), hits > 0 && hits % 2 === 0);
      }
    }
  }
});

test('镜面灯塔 · 每种朝向逐塔逆光重走正向光路，虚线不能开闸，循环可终止', () => {
  const S = vm.runInNewContext(source('mirror-lighthouse', 'optics') + ';MirrorOptics');
  const maps = [
    ...S.maps,
    ...Array.from({ length: 12 }, (_, n) => S.daily('2026-11-' + String(n + 1).padStart(2, '0'))),
  ];
  for (const map of maps)
    for (let mask = 0; mask < 1 << map.optics.length; mask++) {
      const ray = S.trace(map, mask),
        [dx, dy] = [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ][map.source.direction];
      for (const tower of map.targets) {
        const back = S.trace(map, mask, { tower, open: ray.open });
        const meets = back.segments.some(
          ([x, y, u, v]) => u === map.source.x && v === map.source.y && x - u === dx && y - v === dy,
        );
        assert.equal(meets, ray.lit.has(tower.id));
        assert.equal(back.open, ray.open);
        assert(back.states <= map.cells.length * 4);
      }
    }
});

test('点格成方 · 原谱锚点后的试下遵守双取、续手和换手，原边和残局不受试下影响', () => {
  const R = load('dots-and-boxes', 'rules'),
    P = load('dots-and-boxes', 'practice');
  for (const config of [
    P.standard(),
    { ...P.standard(), first: 1, shape: 'ring' },
    ...P.lessons.map((_, index) => ({ mode: 'lesson', index })),
    { mode: 'daily', date: '2026-11-30' },
  ]) {
    const b = P.start(config);
    const edges = b.edges.filter((e) => e.owner === null).map((e) => e.id);
    const anchor = Math.floor(edges.length / 2),
      line = edges.slice(anchor).reverse(),
      orig = edges.slice();
    for (const id of edges.slice(0, anchor)) R.draw(b, id);
    for (let k = 0; k <= line.length; k++) {
      assert.deepEqual(P.variation(config, edges, anchor, line, k), b);
      if (k < line.length) R.draw(b, line[k]);
    }
    assert(R.outcome(b));
    assert.deepEqual(edges, orig);
    assert.equal(P.variation(config, edges, 1, [edges[0]], 1), null);
    assert.equal(P.variation(config, edges, -1, line, 0), null);
    assert.equal(P.variation(config, edges, 0, line, line.length + 1), null);
  }
});

test('灯影方格 · 旋灯保留数字墙灯数和笔记，逐格计步，撤销还原整组', () => {
  const E = load('akari-lanterns', 'engine');
  const rings = [E.parse(['...', '.2.', '...']), E.parse(['.', '1', '.']), E.parse(['..', '2.'])];
  for (const l of rings) {
    const i = l.clues[0].index;
    for (let k = 0; k < 3 ** l.neighbors[i].length; k++) {
      const state = E.createState(l),
        seen = new Set();
      l.neighbors[i].forEach((j, z) => (state.cells[j] = Math.floor(k / 3 ** z) % 3));
      const a = E.analyze(l, state.cells);
      for (const plan of E.orbits(l, state.cells, i))
        for (const target of plan.handles) {
          assert(!seen.has(target));
          seen.add(target);
          const next = E.revolve(l, state, i, target);
          if (a.solved) {
            assert.equal(next, state);
            continue;
          }
          assert.deepEqual(next.cells, plan.cells);
          assert.deepEqual(E.analyze(l, next.cells).clues, a.clues);
          assert.equal(next.moves, plan.add.length + plan.drop.length);
          assert(l.white.every((j) => state.cells[j] !== E.NOTE || next.cells[j] === E.NOTE));
          assert.deepEqual(E.undo(E.restoreSession(l, JSON.parse(JSON.stringify(next)))), state);
        }
      assert.equal(E.revolve(l, state, i, i), state);
    }
  }
});

test('翻滚石块 · 手势转弯恪守两次支撑、潮汐、传送与落姿，整条路线可逐步撤销', () => {
  const E = load('rolling-block', 'engine'),
    list = load('rolling-block', 'levels');
  let checks = 0,
    unsafe = 0;
  for (const l of [...list, ...list.daily]) {
    let run = E.createRun(l);
    for (const d of l.solution) {
      for (const e of E.DIRECTIONS) {
        const turn = E.corner(l, run.state, d, e);
        if (!turn) continue;
        const via = E.move(l, run, d),
          to = E.move(l, via, e);
        assert.deepEqual(turn.via, via.state);
        assert.deepEqual(turn.to, to.state);
        assert.equal(turn.safe, to.state.status !== 'failed');
        assert.deepEqual(E.undo(to), via);
        if (!turn.safe) unsafe++;
        checks++;
      }
      run = E.move(l, run, d);
    }
    assert.equal(run.state.status, 'won');
    assert.equal(E.corner(l, run.state, 'up', 'left'), null);
  }
  assert(checks > 3000 && unsafe > 100);
});

test('商队远行 · 按订单顺序拼车，逐箱价、联运载重与路线差异，逾期或缺钱不产生部分交易', () => {
  const E = load('caravan-trader', 'engine'),
    P = load('caravan-trader', 'planner');
  const s = E.create({ seed: 3 }),
    snapshot = E.serialize(s),
    a = P.bundle(s, [1, 2]),
    b = P.bundle(s, [2, 1]);
  assert(a.ok && b.ok);
  assert.equal(a.cost, 969);
  assert.equal(a.state.turn, 0);
  assert.equal(s.rng, a.state.rng);
  assert.equal(a.legs[0].leg.fee, E.route(a.state, 4).fee);
  assert.notEqual(a.cash, b.cash);
  assert.equal(E.serialize(s), snapshot);
  assert.deepEqual(E.deserialize(E.serialize(a.state)).manifest, a.state.manifest);
  let cargo = s;
  for (const { good, qty } of a.purchases) cargo = E.act(cargo, { type: 'buy', good, qty }).state;
  assert.deepEqual(a.state, { ...cargo, manifest: a.state.manifest });
  assert.equal(P.bundle(a.state, [1, 2]).cost, 0);
  const shared = E.create({ seed: 3 });
  shared.cargo[2] = 5;
  shared.orders[1].good = 2;
  const plan = P.bundle(shared, [1, 2]);
  assert.equal(plan.purchases.length, 1);
  assert.equal(plan.purchases[0].qty, 14);
  assert.equal(plan.state.cargo[2], 19);
  const late = structuredClone(s);
  late.orders[1].due = 1;
  assert.equal(P.bundle(late, [1, 2]).code, 'bundleLate');
  assert(P.bundle(late, [2, 1]).ok);
  const poor = { ...s, cash: 990 };
  assert.equal(P.bundle(poor, [1, 2]).code, 'reserve');
  assert.equal(P.bundle(poor, [1, 2]).state, poor);
  assert.equal(P.bundle(s, [1, 1]).ok, false);
  const relay = {
    ...s,
    cash: 5000,
    delivered: 3,
    relay: { city: 4, leg: 1, qty: 6, due: 1, reward: 250, accepted: true },
  };
  const route = P.bundle(relay, [1, 2]);
  assert(route.ok);
  assert.equal(route.legs[0].leg.fee, E.route(route.state, 4).fee);
  assert.equal(
    route.legs[1].leg.fee,
    E.route({ ...route.state, relay: null, city: 4, cargo: [0, 0, 0, 0, 9, 0] }, 5).fee,
  );
});

test('纽扣拆拆屋 · 逐次投影遮挡、钥匙、绑扣和暂存限制，48 个玩具全部可穿线拆完', () => {
  const W = load('button-boards', 'puzzles');
  let tied = 0,
    keys = 0,
    limits = 0,
    buried = 0;
  for (let n = 0; n < W.plans.length; n++) {
    const p = W.make(n);
    let state = p.state(0);
    assert(p.thread(state, [-1]).why && p.thread(state, [0, 1, 2, 3]).why);
    while (state.done !== p.full) {
      const chosen = [];
      let projected = state;
      for (let k = 0; k < 3 && projected.done !== p.full; k++) {
        for (const pin of p.pins) {
          const reason = p.reason(pin, projected);
          assert.equal(p.thread(state, [...chosen, pin.i]).why, reason || undefined);
          if (reason === 'full') limits++;
          if (reason === 'key') keys++;
        }
        const i = p.solve(projected.done);
        if (p.pins[i].twin >= 0) tied++;
        if (p.reason(p.pins[i], state) === 'cover') buried++;
        chosen.push(i);
        projected = p.state(p.take(i, projected.done));
        assert(projected.count <= p.cap);
      }
      const actual = p.thread(state, chosen);
      assert.deepEqual(actual.projected, projected);
      state = actual.projected;
    }
  }
  assert(tied && keys && limits && buried);
});
test('圈块菜园 · 同牌重圈可推邻畦，原形移开、相撞和撤销不影响其它作物', () => {
  const slug = 'garden-plots';
  const [gardens, dailies, create] = vm.runInNewContext(
    source(slug, 'levels') + source(slug, 'puzzle') + ';[gardenLevels,dailyLevels,gardenPuzzle]',
  );
  let pushed = 0,
    shift = 0;
  for (const data of [...gardens, ...dailies]) {
    const g = create(data, 0),
      solved = g.solve([])[0];
    for (const r of solved) assert.equal(g.plant(r.cells[0], r.cells.at(-1), solved).error, 'overlap');
    for (const c of g.clues) {
      for (const target of g.rows[c.p])
        for (const old of g.rows[c.p]) {
          if (old === target) continue;
          const [a, b] = [target.cells[0], target.cells.at(-1)];
          assert.equal(g.plant(b, a, [old]).r, target);
          shift++;
          if (data !== gardens[2]) continue;
          for (const other of g.rows[target.cells.find((x) => !old.cells.includes(x))] || []) {
            if (other.cells.some((x) => old.cells.includes(x))) continue;
            const m = g.plant(a, b, [old, other]);
            if (!m.slide) {
              assert.equal(m.error, 'overlap');
              continue;
            }
            assert.equal(m.old, old);
            assert.equal(m.r, target);
            assert.equal(m.slide.clue, other.clue);
            assert.equal(m.slide.w, other.w);
            assert.equal(m.slide.h, other.h);
            assert(m.slide.x === other.x || m.slide.y === other.y);
            assert(!m.slide.cells.some((x) => target.cells.includes(x)));
            pushed++;
          }
        }
    }
  }
  assert(shift && pushed);
});
test('绒球碰碰消 · 只连消由下落或收列刚合并的团，48 关两步等同逐步点选', () => {
  const s = 'puff-pops';
  const [R, levels] = vm.runInNewContext(source(s, 'rules') + source(s, 'levels') + ';[PuffRules,PuffLevels]');
  let linked = 0,
    split = 0,
    drop = 0,
    shift = 0;
  for (const [pattern] of levels) {
    const b = pattern.split('.'),
      all = R.groups(b);
    for (const first of all) {
      if (first.length < 2) continue;
      const moves = [],
        next = R.remove(b, first, moves),
        after = R.groups(next);
      const links = R.connections(all, moves, after);
      if (links.length > 1) split++;
      for (const cells of after) {
        const ancestry = new Set(
          moves.filter((m) => cells.includes(m.x * 10 + m.y)).map((m) => all.findIndex((g) => g.includes(m.id))),
        );
        assert.equal(links.includes(cells), ancestry.size > 1);
        if (ancestry.size < 2) continue;
        linked++;
        if (moves.some((m) => m.y !== m.id % 10)) drop++;
        if (moves.some((m) => m.x !== Math.floor(m.id / 10))) shift++;
        assert.equal(R.count(R.remove(next, cells)), R.count(b) - first.length - cells.length);
      }
    }
  }
  assert(linked && split && drop && shift);
});
test('拆楼大师 · 试拆沿用原速度和碰撞，早拆、撞屋、晚拆的轨迹不同，原解不变', () => {
  const s = 'tumble-town';
  const [P, L] = Function(
    'planck',
    source(s, 'physics') + '\n' + source(s, 'levels') + ';return [ToyPhysics,ToyLevels]',
  )(load(s, 'planck.min'));
  const l = L[0],
    unmodified = structuredClone(l),
    t = P.turn(l, l.blocks, 'B', true);
  const cut = (frame) => P.turn(l, l.blocks, 'B', true, { id: 'A', frame });
  const [early, middle, late] = [0, 10, 30].map(cut);
  assert(!early.win && !early.hit);
  assert.equal(middle.hit, 'house0');
  assert(late.win && t.win);
  assert.deepEqual(middle.frames.slice(0, 11), t.frames.slice(0, 11));
  assert(!middle.frames[11].some((p) => p.id === 'A'));
  assert.deepEqual(P.turn(l, l.blocks, 'B', true, { id: 'house0', frame: 2 }), t);
  assert.deepEqual(l, unmodified);
  for (const level of L) {
    let t = { state: level.blocks };
    for (const id of level.routes[0]) t = P.turn(level, t.state, id);
    assert(t.win);
  }
});
test('一笔画滑道 · 在旧线局部塑坡，重算墨量、擦除带和飞跃，宽度影响摘星', () => {
  const s = 'hamster-track',
    T = load(s, 'physics'),
    levels = load(s, 'levels');
  const L = levels[1],
    line = [[608, L.end]];
  const ride = (raw) => T.ride(L, T.rail(L, raw)).reason;
  assert.equal(ride(line), 'miss');
  const short = T.bend(L, line, 320, 70, 110),
    wide = T.bend(L, line, 320, 70, 245);
  assert.notEqual(ride(short), 'win');
  assert.equal(ride(wide), 'win');
  assert.deepEqual(line, [[608, L.end]]);
  for (const level of levels) {
    const path = structuredClone(level.path);
    assert.equal(T.ride(level, T.rail(level, path)).reason, 'win');
    for (const dy of [-300, 80, 180])
      for (const target of [160, 345, 503]) {
        const raw = T.bend(level, path, target, dy, 135),
          r = T.rail(level, raw);
        assert(
          raw.length <= 520 && raw.every(([x, y], i) => x > (i ? raw[i - 1][0] : 104) && y >= 60 && y <= 464),
        );
        assert(r.length <= level.ink);
        for (const [a, b] of level.gaps) assert.equal(r.at((a + b) / 2), null);
        assert(T.ride(level, r).frames.every((f) => Number.isFinite(f.x + f.y + f.vx + f.vy)));
      }
    assert.deepEqual(level.path, path);
  }
});
test('影子捉迷藏 · 反向选灯不绕开断影，落脚后才重算开关、冰、碎垫和门', () => {
  const s = 'shadow-path',
    E = load(s, 'engine'),
    levels = load(s, 'levels');
  let ice = 0,
    cross = 0,
    broken = 0,
    opened = 0;
  for (const l of levels) {
    let state = E.start(l);
    for (const a of E.solve(l)) {
      const before = E.key(state);
      for (let lamp = 0; lamp < 12; lamp++)
        for (let i = 0; i < l.pads.length; i++) {
          const trial = E.aim(l, state, i, lamp);
          const lit = lamp === state.lamp ? state : E.act(l, state, lamp);
          const step = lit && E.act(l, lit, 12 + i);
          if (E.ice(l, state) && lamp !== state.lamp) {
            assert(!trial);
            ice++;
          }
          assert.deepEqual(trial?.land, step);
          if (!step) continue;
          assert.deepEqual(trial.actions, lamp === state.lamp ? [12 + i] : [lamp, 12 + i]);
          if (state.phase !== step.phase) cross++;
          if (step.broken !== state.broken) {
            assert(!trial.exits[state.at]);
            broken++;
          }
          if (state.taken !== step.taken && trial.exits[1]) opened++;
          for (let j = 0; j < trial.exits.length; j++) assert.equal(!!trial.exits[j], !!E.act(l, step, 12 + j));
        }
      assert.equal(E.key(state), before);
      state = E.act(l, state, a);
    }
  }
  assert(ice && cross && broken && opened);
});
test('一勺糖画 · 分离的交叉糖片整体平移，贴边不变形，接上后仍按原条件揭画', () => {
  const E = load('sugar-painting', 'engine');
  const lines = [
    [
      [60, 270, 8],
      [320, 270, 11],
    ],
    [
      [90, 100, 6],
      [90, 180, 7],
    ],
    [
      [50, 150, 6],
      [135, 150, 8],
    ],
  ];
  const original = structuredClone(lines),
    anchor = [240, 270],
    grid = E.mesh(lines);
  const group = E.attached(grid, [90, 150]),
    base = E.mesh([lines[0]]);
  assert.deepEqual([...group].sort(), [1, 2]);
  assert.equal(E.assess(lines, null, anchor).loose, 2);
  assert(!E.touching(lines, group, base));
  const moved = E.slide(lines, group, 0, 87);
  assert(E.touching(moved, group, base));
  assert(E.assess(moved, null, anchor).win);
  assert.equal(moved[0], lines[0]);
  for (const [x, y] of [
    [500, -800],
    [-300, 600],
    [170, 0],
  ]) {
    const edge = E.slide(lines, group, x, y);
    for (const i of group) {
      assert.equal(E.length(edge[i]), E.length(lines[i]));
      assert(edge[i].every(([x, y, w], j) => x >= 0 && y >= 0 && x <= 400 && y <= 400 && w === lines[i][j][2]));
    }
  }
  assert.deepEqual(lines, original);
});
test('候鸟南飞 · 预排阵型按实际航程交接，口粮和气流不透支，预测不触发里程', () => {
  const F = load('southbound-flock', 'flight');
  const plans = {
    1: { order: [1, 0, 2, 3, 4], meal: 1, soar: false },
    2: { order: [0, 1, 2, 3, 4], meal: -1, soar: true },
  };
  for (const seed of [123, 99, 0, 7, 20261229]) {
    const s = F.fresh(seed),
      copy = structuredClone(s);
    let previous = s;
    for (const n of [1, 2]) {
      const { trial, skipped } = F.project(s, plans, n);
      const actual = structuredClone(previous);
      assert(F.fly(actual));
      assert(F.handoff(actual, plans[n]));
      assert.deepEqual(trial, actual);
      assert(F.valid(trial));
      assert(!skipped);
      previous = trial;
    }
    assert.equal(F.project(s, plans, 3), undefined);
    assert.deepEqual(s, copy);
    const noFood = F.project({ ...s, supply: 0 }, plans, 1);
    assert(noFood.skipped);
    assert.equal(noFood.trial.meal, -1);
    const lowLift = F.project({ ...s, lift: 0 }, plans, 2);
    assert(lowLift.skipped);
    assert.equal(lowLift.trial.soar, false);
    assert(!F.project({ ...s, energy: [1, 2, 3, 4, 5] }, plans, 1));
    assert(!F.validRelay({ ...plans[1], order: [1, 2, 2, 3, 4] }));
    assert(!F.validRelay({ ...plans[1], meal: 6 }));
  }
});
test('仓鼠推币机 · 斜投从原星位进槽，两侧反射且不增加投币库存，直投轨迹保持', () => {
  const play = (x, y, offset, cancel = false, level = 0) => {
    let spec;
    const noop = () => {};
    const J = {
      mount: (v) => (spec = v),
      clamp: (x, a, b) => Math.min(b, Math.max(a, x)),
      TAU: 2 * Math.PI,
      tone: noop,
      chime: noop,
      sparks: noop,
      add: noop,
    };
    Function(
      'JoyPlay',
      source('hamster-pusher').replace(
        'return game;',
        'game.read=()=>({gate,hits,aim,bankAngle,pieces,air,flight});return game;',
      ),
    )(J);
    let n = 7129 + level * 3241;
    const game = spec.create(level, () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
    const before = game.read().pieces.length;
    game.down(x, y);
    game.move(x + offset, y + 95);
    const pull = game.read();
    if (cancel) game.cancel();
    else game.up(x + offset, y + 95);
    const air = game.read().air[0];
    for (let i = 0; i < 36; i++) game.update(1 / 120, (i + 1) / 120);
    const landing = game.read();
    assert.equal(game.left, cancel ? 18 : 17);
    assert.equal(landing.pieces.length, before + (cancel ? 0 : 1));
    return { air, pull, landing };
  };
  for (const level of [0, 4, 10]) {
    const straight = play(210, 100, 0, false, level),
      left = play(210, 100, -95, false, level),
      right = play(210, 100, 95, false, level);
    assert.equal(left.landing.hits, 1);
    assert.equal(right.landing.hits, 1);
    assert(straight.air.x > left.air.x + 60 && straight.air.x < right.air.x - 60);
    assert(left.air.vx < 0 && right.air.vx > 0);
    assert(play(85, 100, -75, false, level).air.vx > 0);
    assert(play(350, 100, 62, false, level).air.vx < 0);
    assert.equal(play(190, 100, 70, true, level).landing.bankAngle, 0);
    for (const delta of [-150, 150])
      for (let x = 64; x <= 356; x += 4)
        assert(left.pull.flight(x, delta) >= 60 && left.pull.flight(x, delta) <= 360);
  }
});
test('桌布魔术 · 两侧平行手抵消力矩并减弱横向收皱，相邻或桌外手退回单手', () => {
  const T = load('tablecloth-trick', 'physics');
  const pull = (partner) => {
    const s = T.create(0);
    T.start(s, 155, 130, partner);
    for (let i = 0; i < 10; i++) T.step(s, 0, -33);
    const { sx, a, span } = s;
    T.release(s);
    for (let i = 0; i < 600; i++) if (T.step(s)) break;
    T.settle(s);
    assert.equal(s.pulls, 1);
    return { sx, a, span, settled: T.result(s) };
  };
  const one = pull(),
    close = pull({ x: 90, y: 130 }),
    wide = pull({ x: -155, y: 130 });
  assert(one.a < close.a && close.a < 0);
  assert.equal(wide.a, 0);
  assert(one.sx < close.sx && close.sx < wide.sx);
  assert.equal(pull({ x: 155, y: -130 }).span, 0);
  assert(wide.settled.ok && wide.settled.slip < one.settled.slip);
  assert.deepEqual(pull({ x: 135, y: 112 }), one);
  assert.deepEqual(pull({ x: -888, y: -400 }), one);
});

function folio(slug, probe) {
  const stub = new Proxy(function () {}, {
    get(_, k) {
      return k === 'width'
        ? 840
        : k === 'globalAlpha'
          ? 1
          : k === 'scrollHeight' || k === 'clientHeight'
            ? 200
            : stub;
    },
    apply() {
      return stub;
    },
  });
  const ctx = vm.createContext({
    window: stub,
    document: stub,
    Path2D: stub,
    localStorage: stub,
    requestAnimationFrame: stub,
    matchMedia: () => ({ matches: true }),
    ResizeObserver: class {
      observe() {}
    },
    BooplandI18n: { languages: [{ code: 'zh-CN' }], register() {}, t: (k) => k },
  });
  const run = (code) => vm.runInContext(code, ctx);
  run(source(slug, 'words'));
  for (const file of ['ink', 'stage'])
    run(fs.readFileSync(path.join(root, 'assets', 'folio', file + '.js'), 'utf8').replaceAll('\r\n', '\n'));
  run(source(slug, 'play').replace('  mount({', '  globalThis.probe=()=>({' + probe + '}); mount({'));
  return () => run('({...probe(),s,G,finished,T,historySteps,reset,undo,end})');
}
test('借招小侠 · 18 局全组合逐步查攻击，连换不能跳过中间命中，按原步数撤回', () => {
  const read = folio('swap-swords', 'pt,swap,trace');
  const { reset, G, pt, swap, trace, undo } = read();
  let paired = 0,
    blocked = 0,
    avoided = 0;
  for (let l = 0; l < 18; l++) {
    reset(l);
    const { p } = read().s;
    for (let a = 1; a < p.length; a++)
      for (let b = 1; b < p.length; b++) {
        if (a === b) continue;
        reset(l);
        const mid = swap(p, a),
          last = swap(mid, b);
        const first = trace(mid),
          second = trace(last);
        G.down(...pt(p[a]));
        G.move(...pt(p[b]));
        G.draw();
        assert.deepEqual(read().s.p, p);
        G.up(...pt(p[b]));
        if (first.hit || first.win || second.hit) {
          assert.equal(read().s.m, 0);
          assert.equal(read().historySteps.length, 0);
          if (first.hit && !second.hit) avoided++;
          blocked++;
        } else {
          assert.deepEqual(read().s.p, last);
          assert.equal(read().s.m, 2);
          assert.equal(!!read().finished?.ok, second.win);
          undo();
          assert.deepEqual(Array.from(read().s.p), Array.from(mid));
          assert.equal(read().s.hold, -1);
          undo();
          assert.equal(read().s.m, 0);
          paired++;
        }
      }
  }
  assert(paired > 30 && blocked > 20 && avoided > 10);
});
test('潮汐造岛师 · 新浅滩易位守恒，不能换起点和礁石，堵死路线自动退回', () => {
  const read = folio('tide-sculpt', 'coast,xy,minMoves,carry');
  const { reset, G, xy, undo } = read();
  const actuate = (n) => {
    G.down(...xy(n));
    G.up(...xy(n));
  };
  for (const [stage, a, b, from, dest] of [
    [0, 5, 0, 5, 16],
    [4, 1, 7, 1, 8],
    [7, 7, 0, 0, 17],
    [12, 4, 5, 5, 0],
    [19, 6, 3, 6, 4],
  ]) {
    reset(stage);
    actuate(a);
    actuate(b);
    const { map } = read().s;
    assert.equal(map[from], 1);
    for (let j = 0; j < 25; j++) {
      const original = Array.from(map);
      G.down(...xy(from));
      G.move(...xy(j));
      G.draw();
      const trial = read().coast(j);
      assert.equal(!!trial, map[j] === 0 || map[j] === 2);
      assert.deepEqual(Array.from(read().s.map), original);
      G.up(...xy(j));
      assert(!read().carry);
      const { s, finished } = read();
      if (trial?.ok) {
        assert.equal(s.m, 2);
        assert.equal(s.map[j], 1);
        assert.equal(s.map[from], map[j]);
        assert.deepEqual(Array.from(s.map).sort(), original.slice().sort());
        assert.equal(!!finished, !read().minMoves());
        undo();
      } else {
        assert.equal(s.m, 1);
        assert.deepEqual(Array.from(s.map), original);
      }
      if (j === dest) assert(stage < 10 ? finished?.ok : trial && !trial.ok);
    }
    for (const start of [2, 10, 14, 22]) {
      G.down(...xy(start));
      G.up(...xy(dest));
      assert.equal(read().s.m, 1);
    }
  }
});
test('噗通大串门 · 12 关逐段切换不改过往路径，跨排连杆共锁，撤回回到编辑状态', () => {
  const read = folio('boop-parade', 'tracks,progress,open,X,Y,solve');
  const { reset, G, X, Y, tracks, undo, solve } = read();
  const rotate = (j) => G.down(X(j % 4), Y(Math.floor(j / 4)));
  for (let level = 0; level < 12; level++) {
    reset(level);
    const { rows, a, pair } = read().s;
    for (let row = 0; row <= rows; row++)
      for (let pin = 0; pin < a.length; pin++) {
        reset(level);
        G.act('play');
        G.step(((row + 0.3) / (rows + 1)) * 1.58);
        const { s } = read(),
          before = tracks(s.a);
        const can = (pair.includes(pin) ? pair : [pin]).every((i) => Math.floor(i / 4) >= row);
        rotate(pin);
        G.draw();
        assert.equal(s.moves, +can);
        const after = tracks(s.a);
        for (let i = 0; i < 2; i++) assert.deepEqual(before[i].slice(0, row + 1), after[i].slice(0, row + 1));
        if (can) {
          undo();
          assert(!read().s.play);
          assert.equal(read().s.a.join(), a.join());
        } else assert.equal(s.a.join(), a.join());
      }
    reset(level);
    const solution = solve(a);
    G.act('play');
    G.step(0.1);
    solution.forEach(rotate);
    G.step(3.5);
    assert(read().finished.ok);
    assert.equal(read().s.moves, solution.length);
  }
});
test('糖豆挤挤消 · 连续高分反推镜像等价，空口取候补，补盘和回放可重现，关卡始终单向', () => {
  const E = load('candy-shove', 'engine');
  const mirror = (board, w) =>
    Array.from({ length: board.length / w }, (_, r) => [...board.slice(r * w, r * w + w)].reverse().join('')).join(
      '',
    );
  let vacancy = 0,
    refill = 0,
    chain = 0,
    backHint = 0;
  for (let seed = 1; seed <= 64; seed++) {
    let s = E.run(seed);
    for (let n = 0; n < 20 && !E.ended(s); n++) {
      const code = E.hint(s, true),
        r = code % 5,
        left = code >= 5;
      assert(code >= 0 && code <= 9);
      const back = E.play(s, r, true, true);
      const ref = E.push(mirror(s.board, 5), 5, s.hand, r, true);
      assert.equal(back.move.board, mirror(ref.board, 5));
      assert.equal(back.move.points, ref.points);
      assert.equal(back.move.out, s.board[r * 5]);
      assert.equal(back.state.hand, back.move.out === '.' ? s.bag[0] : back.move.out);
      assert.equal(back.state.left, s.left - 1 + Math.max(0, ref.waves - 1));
      assert.deepEqual(back, E.play(s, r, true, true));
      vacancy += back.move.out === '.';
      refill += back.state.board !== back.move.board;
      chain += back.move.waves > 1;
      backHint += left;
      s = E.play(s, r, false, left).state;
    }
  }
  assert(vacancy && refill && chain && backHint);
  const s = E.puzzle([['BBYY', 'YYBY', 'BGYR'], 'R', 'GBRY', 2, 6]);
  for (let i = 0; i < 3; i++) assert.deepEqual(E.play(s, i, true, true), E.play(s, i, true, false));
});
test('弹珠变身赛 · 控深有惯性，水面仍需木球，12 条赛道的新旧轨迹逐帧一致', () => {
  const M = load('marble-shift', 'race');
  const t = M.tracks[5],
    pool = t.pools[0];
  for (const depth of [0, 25, 50, 90]) {
    const r = M.create();
    while (r.x < 640) M.step(t, r, true, null, depth);
    assert(Math.abs(r.y - (pool.depth * depth) / 100) < 0.5);
    assert.equal(r.caught, depth >= 80 ? 1 : 0);
    const y = r.y;
    M.step(t, r, true, null, 0);
    assert(Math.abs(r.y - y) < 3);
    while (r.x < 1060) M.step(t, r, true, null, 0);
    assert.equal(r.caught, depth >= 80 ? 1 : 0);
  }
  for (const map of M.tracks) {
    const { trace, car } = M.run(map, M.pilot);
    assert.deepEqual(M.replay(map, trace, car.tick), car);
    const moves = [],
      depths = [],
      r = M.create();
    while (!r.finished && r.tick < 18000) {
      const down = M.pilot(map, r, 12) || (r.wet && r.tick % 215 < 36);
      const d = down && r.wet ? (Math.floor(r.tick / 53) * 25) % 100 : -1;
      if (d !== r.trim) depths.push([r.tick, d]);
      if (down !== r.iron) moves.push(r.tick);
      M.step(map, r, down, null, d);
      assert(r.y <= M.floorAt(M.tileAt(map, r.x), r.x) + 0.01);
    }
    assert(r.finished && depths.length);
    assert.deepEqual(M.replay(map, moves, r.tick, depths), r);
  }
  for (const bad of [
    null,
    [null],
    [[0, 101]],
    [[0, -2]],
    [[0, 0.8]],
    [
      [0, 10],
      [0, 45],
    ],
    [[5, 40]],
  ])
    assert.equal(M.replay(t, [0], 5, bad), null);
});
test('守夜小火车 · 点名后仍守近敌，入射程换靶，飞行炮弹不改向，到站再开火', () => {
  const R = load('night-rail-guard', 'rail');
  for (let i = 0; i < R.nights.length; i++) {
    const s = R.fresh(i),
      lane = s.lane,
      alt = (lane + 1) % 3;
    const foe = (id, d, l = lane) => ({ kind: 'a', id, d, lane: l, hp: 11, born: 0, ice: 0, hit: 0 });
    s.status = 'run';
    s.units = [foe(800, 104), foe(801, R.range(s) + 23), foe(802, 221, alt)];
    assert(!R.focus(s, 802));
    assert(R.focus(s, 801));
    R.tick(s);
    assert.equal(s.bullets[0].id, 800);
    s.units[1].d = 185;
    s.cd = 0;
    R.tick(s);
    assert.deepEqual(
      s.bullets.map((b) => b.id),
      [800, 801],
    );
    R.focus(s, 801);
    assert.equal(s.focus, null);
    assert.equal(s.bullets[1].id, 801);
    R.focus(s);
    assert.equal(s.focus, 800);
    R.order(s, alt);
    assert.equal(s.focus, null);
    assert(R.focus(s, 802));
    assert(!R.order(s, lane));
    while (s.move) {
      R.tick(s, (event, l, u) => {
        if (event === 'shot') assert(!s.move && u.id === 802);
      });
    }
    assert(s.bullets.some((b) => b.id === 802));
    s.units.find((u) => u.id === 802).hp = 0;
    R.tick(s);
    assert.equal(s.focus, null);
    assert.equal(R.retry(s).focus, null);
  }
});
test('蛛丝守林夜 · 抬丝可放过剪丝甲虫，落丝不追补，余下的刺丝留给下一只', () => {
  const E = load('silkwood-watch', 'engine');
  const run = (mask) => {
    const s = E.create(4);
    s.silk = [2, 0];
    E.start(s);
    while (s.time < 1.24) E.step(s, null, mask);
    const first = { cut: s.units[0].spent, hp: s.units[0].hp, cool: s.down[0] };
    while (s.time < 2.03) E.step(s);
    return { first, s };
  };
  const up = run(1),
    normal = run(0),
    right = run(2);
  assert.deepEqual(right, normal);
  assert(normal.first.cut && normal.first.cool > 0);
  assert.deepEqual(up.first, { cut: false, hp: 8, cool: 0 });
  assert.equal(up.s.units[0].hp, 8);
  assert.equal(up.s.units[1].hp, 6);
  assert.equal(normal.s.units[1].hp, 10);
  assert(up.s.down[0] > 0);
  const paused = JSON.parse(JSON.stringify(up.s));
  E.step(paused, null, 1);
  assert(Math.abs(up.s.down[0] - paused.down[0] - E.dt) < 1e-5);
  assert.equal(E.pulse(paused), true);
  assert.deepEqual(paused.down, [0, 0]);
  assert.equal(E.pulse(paused), false);
});
test('滚滚印章 · 透视试印回拖真实恢复面、转盘、墨色、目标与纸桥，不写入正式局', () => {
  const E = vm.runInNewContext(source('roll-print', 'engine') + ';Press');
  const seen = new Set();
  for (const L of E.levels) {
    const initial = JSON.stringify(L.start);
    let s = L.start;
    for (const d of E.solve(L)) {
      const draft = [s],
        n = E.roll(L, s, d);
      assert(E.trace(L, draft, d));
      assert.deepEqual(draft.at(-1), n);
      seen.add(L.tiles[n.id].type);
      assert(E.trace(L, draft, (d + 2) % 4));
      assert.equal(draft.length, 1);
      assert.equal(draft[0], s);
      assert(!E.trace(L, draft, -1));
      s = n;
    }
    assert.equal(JSON.stringify(L.start), initial);
    const complete = [s];
    assert(!E.trace(L, complete, 0));
  }
  for (const k of 'xrbw') assert(seen.has(k), k);
  const L = E.parse('@x./..L'),
    p = [L.start];
  for (const d of [1, 1, 2, 3]) assert(E.trace(L, p, d));
  assert(!E.trace(L, p, 0), 'cannot enter a collapsed bridge from elsewhere');
});
test('小小拆迁师 · 斜抽只通过承重接触传力，可改写第七关的落钟结果', () => {
  const [g, plans] = vm.runInNewContext(
    source('tiny-wreck', 'physics') + source('tiny-wreck', 'levels') + ';[WreckPhysics,WreckPlans]',
  );
  const sample = (tug) => {
    const w = g.world({
      blocks: [
        ['wood', 0, 0, 0, 1, 1, 1],
        ['stone', 0, 1, 0, 1, 1, 1],
        ['wood', 1, 0, 0, 1, 1, 1],
        ['clock', 0, 2, 0, 1, 1, 1],
        ['vase', 0, 1, 0, 1, 1, 1],
      ],
    });
    assert(g.pull(w, 0, tug));
    assert(!g.pull(w, 0, tug));
    assert(!g.pull(w, 4, tug));
    for (const i of [2, 3, 4]) assert.equal(g.norm(w.blocks[i].v) + g.norm(w.blocks[i].o), 0);
    return w.blocks[1];
  };
  const full = sample([1, 0]);
  assert(full.v[0] > 0 && full.o[2] > 0);
  assert.equal(sample([0.5, 0]).v[0], full.v[0] / 2);
  assert.equal(sample([9, 0]).v[0], full.v[0]);
  assert.equal(sample([-1, 0]).o[2], -full.o[2]);
  assert.equal(g.norm(sample([NaN, 0]).v), 0);
  const stage = plans[6],
    yaw = (stage.yaw * Math.PI) / 180;
  const fall = (d) => {
    const w = g.world(stage);
    assert(g.pull(w, stage.path[0], [Math.cos(yaw) * d, -Math.sin(yaw) * d]));
    while (!g.step(w)) assert(w.tick < 600);
    assert.equal(w.turn, 1);
    return [g.result(w, stage), w.hit.length, w.tick];
  };
  assert.deepEqual(fall(-1).slice(0, 2), ['won', 1]);
  assert.deepEqual(fall(1).slice(0, 2), ['', 0]);
  assert.deepEqual(fall(1), fall(1));
  const simultaneous = plans[54],
    s = g.world(simultaneous);
  assert(!g.cut(s, simultaneous.path.slice(1)));
  assert(g.cut(s, simultaneous.path));
  assert(s.blocks.every((b) => !g.norm(b.o) && !g.norm(b.v)));
});
test('桌面潜行者 · 逐拍预演与真实等待及迈步一致，不能等过照射或穿越守卫', () => {
  const g = load('desk-sneak', 'board');
  const first = g.board(0);
  assert.deepEqual(
    first.departures(first.initial, 0).map((d) => d.safe),
    [false, false, true, true, true, true],
  );
  assert.deepEqual(first.departures(first.initial, 4), []);
  let warps = 0,
    unsafe = 0,
    stars = 0;
  for (let i = 0; i < g.total; i++) {
    const b = g.board(i);
    let now = b.initial;
    for (const action of b.solve()) {
      for (let d = 0; d < 4; d++) {
        const slots = b.departures(now, d);
        if (!now.cell.moves[d]) {
          assert.equal(slots.length, 0);
          continue;
        }
        assert.equal(slots.length, Math.min(6, b.period));
        for (const slot of slots) {
          let s = now;
          for (let k = 0; k < slot.delay && s && !s.hit; k++) s = b.move(s, 4);
          const landing = s && !s.hit ? b.move(s, d) : null;
          assert.equal(slot.safe, !!landing && !landing.hit);
          if (!slot.safe) {
            unsafe++;
            assert(!slot.preview.hit);
            continue;
          }
          assert.deepEqual(slot.preview, landing);
          if (landing.mask !== now.mask) stars++;
          if (landing.cell.drawer) {
            warps++;
            assert.equal(landing.cell, now.cell.moves[d].other);
          }
        }
      }
      now = b.move(now, +action);
    }
    assert(now.win);
    assert.deepEqual(b.departures(now, 0), []);
  }
  assert(warps > 0 && unsafe > 0 && stars > 0);
});
test('珍珠摇摇茶 · 双拼不多算配方，吸管就近取料且顺序可续接', () => {
  const raw = source('bubble-tea', 'tea');
  const cut = (from, to) => raw.slice(raw.indexOf(from), raw.indexOf(to));
  const read = (draft) =>
    vm.runInNewContext(
      [
        source('bubble-tea', 'art'),
        'const feed=null,key="test",localProgress={getItem:()=>JSON.stringify({recipes:[0],duos:{0:3},draft})};',
        cut('  const clamp=', '  const grain='),
        cut('  const pairing=', '  function reset'),
        cut('  function drawIn(', '  // Gravity'),
        '({create,drawIn,fillBalls,tube:window.BobaArt.tube,restore,makeRecipe,encode})',
      ].join('\n'),
      { window: {}, Path2D: class {}, draft },
    );
  const g = read({ id: 0, phase: 4, second: 3, tip: -92, sips: [1, 5, 5, 2], drank: 0.3 });
  const restored = g.restore();
  assert.equal(restored.tip, -72);
  assert.deepEqual([...restored.sips], [1, 5]);
  assert.equal(restored.balls[1].rank, 0);
  assert.equal(restored.balls[5].rank, 1);
  assert.equal(g.makeRecipe(0).second, 3);
  const old = read({ id: 22, phase: 4, drank: 0.27 }).restore();
  assert.equal(old.second, -1);
  assert.equal(old.balls.length, 26);
  for (let id = 0; id < 256; id++) {
    const other = ((id >> 2) + 1) % 4;
    const state = g.create(id, other);
    g.fillBalls(state);
    assert.equal(g.encode(state.r), id);
    assert.equal(state.balls.filter((b) => b.kind === other).length, 13);
  }
  const orders = [];
  for (const x of [-72, 72]) {
    const { balls, sips } = g.makeRecipe(0),
      tip = g.tube(x);
    assert(Math.abs(x + ((146 - tip.y) * tip.dx) / tip.dy - 63) < 1e-8);
    g.drawIn(balls, tip, 0.04, sips);
    assert.equal(sips.length, 1);
    orders.push(sips[0]);
    const initial = balls[sips[0]];
    assert(x * initial.x > 0);
    g.drawIn(balls, g.tube(-x), 1, sips);
    assert.equal(initial.rank, 0);
    assert.equal(new Set(sips).size, 26);
    assert(sips.every((i, k) => balls[i].rank === k));
  }
  assert.notEqual(orders[0], orders[1]);
});
