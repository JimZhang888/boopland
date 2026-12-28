'use strict';
// Run with node --test tests/collection-406.test.cjs. Replay legal inputs on the production rules.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const example = require('./fixtures/collection-406.json');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const game = file => require(path.join(root, 'games', file));

test('立体十作第二辑 · 独立入口、启动脚本和14 语卡片', () => {
  const window = {};
  vm.runInNewContext(read('gamelist.js'), {window});
  const list = window.GAME_LIST;
  const group = list.filter(g => g.searchAliases?.includes('噗通406'));
  assert.equal(group.length, 10);
  for (const [i, g] of group.entries()) {
    assert.equal(list[i+396].path, g.path);
    assert(g.searchAliases.includes(String(i+397)), g.title);
    assert(g.genres.includes('3D休闲'), g.title);
    assert.equal(list.filter(x => x.path === g.path).length, 1);
    assert.equal(path.dirname(g.cover), path.dirname(g.path));
    assert.equal(fs.readFileSync(path.join(root, g.cover)).toString('ascii',8,12), 'WEBP');
    for (const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']) {
      const card = lang === 'zh-CN' ? g : g.locales[lang];
      assert(card.title.trim() && card.description.trim(), g.title+' '+lang);
    }
    const html = read(g.path);
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc=["']([^"'?]+)[^"']*["'][^>]*>/gi)];
    assert.equal(scripts[0][1], '../../game-loader.js');
    const sync = scripts.slice(1).filter(([tag,url]) => !/\basync\b/.test(tag) && url !== '../../analytics.js');
    assert.equal(+scripts[0][0].match(/data-scripts=["']?(\d+)/)[1], sync.length, g.title);
    for (const src of ['../../analytics.js','../../i18n.js']) {
      assert.equal(scripts.filter(([,url]) => url === src).length, 1);
    }
    for (const [,src] of scripts) assert(fs.statSync(path.resolve(root,path.dirname(g.path),src)).isFile());
    assert.match(html,/href=["']\.\.\/\.\.\/games\.html/);
  }
});

test('翻屋找鱼干 · 重力、抓垫与最短翻转次数', () => {
  const rooms = game('flip-room/levels'), engine = game('flip-room/room');
  assert.equal(rooms.length, 20);
  for (const def of rooms) {
    const room = engine.create(def);
    let s = room.initial();
    const plan = room.solve(s);
    assert.equal(engine.flips(plan), def.par);
    for (const op of plan) {
      const after = room.move(s,op);
      assert(after && !after.wet && after.grips >= 0);
      assert.equal(new Set(after.p).size, s.p.length);
      assert(after.p.every(p => room.cells.includes(p)));
      if (after.held) assert.equal(after.p[0], s.p[0]);
      s = after;
    }
    assert(room.won(s));
    assert.equal(room.move(s,'L'), null);
  }
});

test('企鹅造雪道 · 地形决定轨迹，每关能收齐鱼并穿旗', () => {
  const {list} = game('penguin-slope/courses'), snow = game('penguin-slope/snow');
  assert.equal(list.length, 20);
  for (const c of list) {
    const ride = edits => snow.simulate(snow.hill(c,edits));
    assert.notEqual(ride([]).result,'win');
    assert(c.guide.length <= c.limit);
    const run = ride(c.guide);
    assert.equal(run.result,'win');
    assert.equal(run.last.caught,c.fish.length);
    assert(run.points.every(p => [p.x,p.y,p.s,p.vx,p.vy,p.vs].every(Number.isFinite)));
    assert.deepEqual(ride(c.guide).last,run.last);
  }
});

test('摇摇动物船 · 多站航线要逐站留出安全余量', () => {
  const f = game('animal-ferry/ferry');
  assert.equal(f.routes.length,20);
  for (const r of f.routes) {
    let s = f.begin(r);
    for (const op of f.solve(r,s,1)) {
      const next = f.play(r,s,op);
      assert(next && next.step === s.step + Number(op === '>'));
      s = next;
    }
    assert.equal(s.step,r.legs.length);
    assert.equal(s.record.length,s.step);
    assert(s.record.every(height => height >= 1));
  }
});

test('弧线任意球 · 逐脚验证球门、靶点和附加要求', () => {
  const e = game('curve-kick/pitch');
  assert.equal(e.courses.length,example.kick.length);
  for (const [i,c] of e.courses.entries()) {
    const [aim,lift,power,spin] = example.kick[i];
    const r = e.simulate(c,{aim,lift,power,spin});
    assert(r.goal && r.win, 'shot '+(i+1));
    assert.equal(r.stars,3);
    assert(Math.abs(r.goal.x) <= e.G && r.goal.y <= e.H);
  }
});

test('树屋小火车 · 每步合法，车尾占用的层不能转动', () => {
  const rail = game('tree-train/rail'), levels = game('tree-train/levels');
  assert.equal(levels.length,20);
  let tailLocks = 0;
  for (const rows of levels) {
    const l = rail.build(rows);
    let s = l.initial;
    const plan = rail.solve(l,s);
    for (const cmd of plan) {
      for (const id of s.path) {
        const ring = l.tracks[id].r;
        assert.equal(rail.step(l,s,ring+1),null);
        if (ring !== rail.head(l,s).r) tailLocks++;
      }
      s = rail.step(l,s,cmd);
      assert(s && !(s.cargo & s.done));
    }
    assert(rail.won(l,s));
    assert.equal(s.cargo,0);
  }
  assert(tailLocks > 0);
});

test('榫卯动物园 · 正向和反向滑动，检查实物不穿插', () => {
  const e = game('woodlock-zoo/locks');
  assert.equal(e.levels.length,example.drags.length);
  for (const [n,l] of e.levels.entries()) {
    for (const [start,end] of [[l.start,l.goal],[l.goal,l.start]]) {
      const plan = e.routes(l,end);
      let state = start;
      assert.equal(plan.get(start).distance,example.drags[n]);
      for (let left = example.drags[n]; left > 0; left--) {
        const {i,to} = plan.get(state);
        state = e.slide(l,state,i,to).s;
        assert.equal(plan.get(state).distance,left-1);
        const boxes = [];
        for (const r of l.rails) {
          const next = l.geometry[r].map(part => e.bounds(part,r,+state[r]));
          for (const b of next) assert(!boxes.some(a => e.overlap(a,b)));
          boxes.push(...next);
        }
      }
      assert.equal(state,end);
    }
  }
});

test('宝石切磨师 · 每刀都削去实体，保留星芯和最低体积', () => {
  const geo = game('gem-cut/geometry'), orders = game('gem-cut/orders');
  assert.equal(orders.total,example.gems.length);
  for (const [i,cuts] of example.gems.entries()) {
    const l = orders.make(i);
    let s = geo.start(l);
    for (const [x,y,z,d] of cuts) {
      const before = geo.volume(s.faces);
      s = geo.slice(l,s,geo.unit([x,y,z]),d);
      assert(s && !s.failure);
      assert(geo.volume(s.faces) < before);
    }
    assert(s.ready && s.percent >= l.min && s.count <= l.limit);
    assert.equal(s.stars.length,l.stars.length);
    assert.equal(s.cracks.length,0);
  }
});

test('隧道滑板猫 · 沿管换道、蹬墙和影子回放一致', () => {
  const e = game('tube-kitty/ride'), tracks = game('tube-kitty/tracks');
  assert.equal(tracks.length,example.kitty.length);
  for (const [i,track] of tracks.entries()) {
    const s = e.fresh(), tape = [], inputs = example.kitty[i];
    let at = 0, target = 0;
    // Commands use tenths of a second at cruising speed. A number alone means jump.
    while (!s.out && s.tick < 4800) {
      let jump = false;
      const next = inputs[at];
      if (next !== undefined && s.z*10/track.speed >= (Array.isArray(next) ? next[0] : next)) {
        jump = !Array.isArray(next);
        target = jump ? s.a+6 : next[1];
        at++;
      }
      const turn = jump || s.air ? 0 : e.clamp(e.wrap(target-s.a)/e.STEP,-1,1);
      e.step(track,s,e.record(tape,s.tick,turn,jump),jump);
    }
    assert.equal(s.out,'finish');
    assert.equal(s.stars,3);
    const replay = e.playback(track,tape,s.tick);
    assert.deepEqual(replay.at(-1),s);
    assert.equal(e.playback(track,tape,s.tick-1),null);
  }
});

test('立体书工坊 · 对位、锁定、快折扣和整段合书避碰', () => {
  const fold = game('popup-atelier/fold'), levels = game('popup-atelier/levels');
  assert.equal(levels.length,example.paper.length);
  for (const [i,l] of levels.entries()) {
    const pieces = l.pieces.map((piece,j) => {
      const [slot,dir,fast] = example.paper[i][j];
      assert([-1,1].includes(dir));
      assert(l.slots[slot] < 0 || l.slots[slot] === piece.id);
      const p = {...piece,slot,dir,fast:!!fast};
      if (p.lock) assert.deepEqual(p,piece);
      return p;
    });
    assert.equal(new Set(pieces.map(p=>p.slot)).size,pieces.length);
    assert(pieces.filter(p => p.fast).length <= l.clip);
    assert.equal(fold.scan(pieces,480),null);
  }
});

test('鼯鼠送信 · 只用转向和收翼输入走完竞速线', () => {
  const e = game('glider-mail/flight');
  assert.equal(e.levels.length,example.flight.length);
  for (const [i,l] of e.levels.entries()) {
    const p = e.launch(l,true), commands = example.flight[i];
    let op = 0, input;
    for (let t=0; t<14000 && p.status==='fly'; t++) {
      if (commands[op]?.[0] === t) {
        const [,turn,dive] = commands[op++];
        input = {turn,dive:!!dive};
      }
      e.tick(l,p,input);
    }
    assert.equal(p.status,'won');
    assert.equal(e.medals(p),3);
  }
});
