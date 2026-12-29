'use strict';
// Run with node --test tests/collection-466-polish.test.cjs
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
const dir = n => path.resolve(root, path.dirname(catalogue[n - 1].path));

for (const n of [437, 441, 445, 450, 457, 461, 464]) {
  test('益智 ' + n + ' 重做顺序、分支和损坏录像隔离', () => {
    const src = fs.readFileSync(path.join(dir(n), 'game.js'), 'utf8');
    const cut = src.indexOf('const el = id => document');
    assert.ok(cut > 0);
    const p = vm.runInNewContext(
      src.slice(0, cut) +
        '\n;({ levels, extraLevels, boot, solve, options, done, readTape, recordEntry, makeShelf, wonTape })',
    );
    for (const level of [p.levels[1], p.extraLevels[0]]) {
      const route = Array.from(p.solve(level, p.boot(level), 70000));
      const restored = p.readTape(level, {
        moves: route.slice(0, 1),
        redo: route.slice(1).reverse(),
        used: true,
      });
      assert.equal(restored.used, true);
      assert.equal(restored.history.length, 1);
      let state = restored.state;
      while (restored.redo.length) state = p.options(level, state)[restored.redo.pop()];
      assert.ok(p.done(level, state));
      assert.ok(p.wonTape(level, route));
      assert.equal(p.wonTape(level, route.concat('invalid')), false);
      const partial = p.readTape(level, { moves: [route[0], 'invalid'], redo: [route[1]] });
      assert.equal(partial.moves.length, 1);
      assert.equal(partial.redo.length, 0);
      assert.equal(p.recordEntry(level, { route: ['invalid'], stars: 9 }), null);
      const shelf = p.makeShelf(
        [level],
        { index: 2, records: { 2: { route, stars: 3 } }, moves: route.slice(0, 1) },
        [2],
      );
      assert.equal(shelf.index, 0);
      assert.equal(shelf.records[0].best, route.length);
      assert.equal(shelf.records[0].stars, 3);
      assert.equal(shelf.moves[0], route[0]);
    }
  });
}

test('背宝箱登顶前能分别判断单箱、双箱的回程', () => {
  const src = fs.readFileSync(path.join(dir(461), 'game.js'), 'utf8');
  const p = vm.runInNewContext(
    src.slice(0, src.indexOf('const el = id => document')) +
      '\n;({ extraLevels, boot, options, capacity, treasureRoute, solve })',
  );
  const l = p.extraLevels[0];
  function inspect(route) {
    let s = p.boot(l);
    for (const k of route) {
      s = p.options(l, s)[k];
      if (s.p === l.summit) return p.capacity(l, s);
    }
  }
  assert.equal(inspect(p.solve(l, p.boot(l), 70000)), 1);
  assert.equal(inspect(p.treasureRoute(l, p.boot(l))), 2);
});

// Exercise the shipped game loops with deterministic inputs and a 120 Hz clock.
function polishedAction466(n, state, level = 0, duo = false) {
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

test('438 第二指不抢牵引权，按住倒退可回到起点', () => {
  const { game, read, tick } = polishedAction466(438, 'dog,spent,log');
  game.down(380, 432, 10);
  game.move(60, 432, 11);
  game.up(60, 432, 11);
  tick(0.24);
  assert.ok(read().dog[0] > 305);
  game.action(1, true);
  tick(0.15);
  assert.ok(read().dog[0] > 231 && read().dog[0] < 305);
  tick(0.3);
  assert.equal(read().spent, 33);
  assert.equal(read().log.length, 0);
});
test('440 拖过半圈不反转，提前按下卸货只投递一次', () => {
  const { game, read, tick } = polishedAction466(440, 'step,basket,queued,sent');
  game.down(230, 149, 1);
  for (let i = 1; i <= 12; i++)
    game.move(230 + 96 * Math.sin((i * Math.PI) / 6), 245 - 96 * Math.cos((i * Math.PI) / 6), 1);
  game.up(230, 149, 1);
  assert.equal(read().step, 6);
  tick(2.55);
  game.down(230, 149, 2);
  game.up(230, 149, 2);
  tick(2.98);
  assert.ok(read().basket().x >= 131 && read().basket().x < 169);
  game.down(230, 245, 3);
  assert.notEqual(read().queued, null);
  tick(0.25);
  assert.equal(read().sent, 1);
  assert.equal(read().queued, null);
});
test('443 不相关的松键不能拔走由手指或另一侧按钮持有的竿', () => {
  const { game, read, tick } = polishedAction466(443, 'peg,vx');
  game.down(319, 350, 27);
  game.action(0, false);
  tick(0.1);
  assert.ok(read().peg);
  game.up(319, 350, 27);
  game.action(0, true);
  game.action(1, false);
  assert.ok(read().peg);
  game.action(0, false);
  assert.equal(read().peg, null);
});
test('449 接球提示同时要求方向、速度窗口和蓄力，键盘不会解除触摸', () => {
  const { game, read, tick } = polishedAction466(449, 'ready,balls,grip,caught');
  game.down(230, 370, 5);
  tick(1.38);
  assert.equal(read().ready(read().balls[0]), false);
  game.key('Space', false);
  assert.equal(read().grip, true);
  game.move(230, 269, 5);
  tick(0.19);
  assert.equal(read().ready(read().balls[0]), true);
  game.up(230, 269, 5);
  tick(0.2);
  assert.equal(read().caught, 1);
});
test('456 轻点车身可分两步把两脚并到同车，同一颗星只收一次', () => {
  const { game, read, tick } = polishedAction466(456, 'feet,rows,car,starsWon,moves');
  const j = read().rows[1].mark;
  for (let i = 0; i < 2; i++) {
    const c = read().car(1, j);
    game.down(c.x, c.y + 15, 5);
    game.up(c.x, c.y + 15, 5);
    tick(0.15);
  }
  assert.ok(read().feet.every(p => p.i === 1 && p.j === j));
  assert.equal(read().starsWon, 1);
  assert.equal(read().moves, 2);
});
test('458 失足后仍可借移动木箱开闸，一次落空不会必然连扣两颗心', () => {
  const { game, read, tick } = polishedAction466(458, 'rooms,readyMill,life', 12);
  const r = read().rooms[0];
  tick(4.95);
  assert.equal(r.gap, -1);
  for (let i = 0; i < 45 && !read().readyMill(r); i++) tick(0.05);
  game.action(1, true);
  tick(2.8);
  assert.equal(r.opened, true);
  assert.equal(r.mill, 1);
  assert.equal(read().life, 2);
});
test('459 首轮登顶缺星时可坐绳梯回到木板补星，原星数与生命保留', () => {
  const { game, read, tick } = polishedAction466(459, 'hero,height,starsWon,shortAtTop,life,quota', 12);
  const tap = (x, y) => {
    game.down(x, y, 1);
    game.up(x, y, 1);
  };
  const leap = i => {
    const side = 1 - read().hero.side,
      y = read().height(i * 97);
    tap(side ? 424 : 36, y);
    tick(0.29);
    tap(side ? 339 : 121, y);
    return tick(2.15);
  };
  for (const i of [1, 3, 6, 8]) leap(i);
  assert.equal(read().shortAtTop(), true);
  const stars = read().starsWon;
  tap(230, 150);
  tick(1.1);
  assert.ok(read().hero.h < 8 * 97);
  assert.equal(read().starsWon, stars);
  assert.equal(read().life, 3);
  let result;
  for (let i = read().hero.h / 97 + 1; i <= 8; i++) result = leap(i);
  assert.ok(result.stars);
});
test('462 从角色身上按下时门线不跳动，打到边墙后接回自己的反弹球', () => {
  const { game, read, tick } = polishedAction466(462, 'teams,ball,bankWins', 0, true);
  game.down(230, 450, 1);
  game.down(375, 113, 2);
  tick(0.81);
  assert.equal(read().teams[0].y, 417);
  Object.assign(read().ball, { x: 230, y: 400, vx: 0, vy: 166 });
  tick(0.06);
  assert.ok(read().ball.vy < 0);
  game.up(230, 450, 1);
  tick(4.3);
  assert.equal(read().teams[0].score, 1);
  assert.equal(read().bankWins[0], 1);
});
test('465 过半蓄力时取消手势不会触发扑击，重新按住再放手仍会引来大鱼', () => {
  const { game, read, tick } = polishedAction466(465, 'hunter,load,life,id');
  game.down(230, 348, 12);
  tick(1.8);
  assert.ok(read().hunter.aim > read().load * 0.5);
  game.cancel();
  tick(0.12);
  assert.equal(read().hunter.mode, 'watch');
  assert.equal(read().life, 3);
  assert.equal(read().id, null);
  game.down(270, 338, 15);
  tick(0.3);
  game.up(270, 338, 15);
  assert.equal(read().hunter.mode, 'dash');
});

// Exercise the packaged state transitions, isolating only browser rendering and storage.
function atelierPolish466(id) {
  const source = fs.readFileSync(path.join(dir(id), 'game.js'), 'utf8').replaceAll('\r', '');
  function code(a, b) {
    const start = source.indexOf(a),
      end = source.indexOf(b, start + 1);
    assert.ok(start >= 0 && end > start, a);
    return source.slice(start, end);
  }
  const counts = { 442: 12, 448: 24, 452: 24, 455: 20, 460: 24, 463: 48, 466: 12 };
  const body = code('const app = (() => {', "$('pick').onclick");
  const ret = body.lastIndexOf('return {\n      init:');
  assert.ok(ret > 0);
  const detail = {
    442: 'locations',
    448: 'pos',
    452: 'posePair,together',
    455: 'tail',
    460: 'swap',
    463: 'readCode,pin',
    466: 'openDesk,enterDesk,closeDesk,setSeal,deskTap,newOrder,validOrder,state:()=>desk',
  };
  return vm.runInNewContext(
    `
  const serial=${id},count=${counts[id]},story=[442,466].includes(serial),F=null,saveKey='workshop'
  let level=0,free=false,S,U={},history=[],active=null,lastFlash='',blocked=false,extra
  let book={level:0,draft:null,list:[],stars:{}},saved
  const localStorage={setItem:(k,v)=>saved=v,getItem:()=>saved},pool={}
  const window={};
  ${read('assets/workshop-book.js')}
  const sessionStorage={setItem:(k,v)=>{pool[k]=v},getItem:k=>pool[k]}
  const reduce={matches:false},noop=()=>{},request=noop,refresh=noop,flash=noop,help=noop,finished=noop
  ${code('const pi =', 'function at(')}
  ${code('let journal, future', 'function refresh(')}
  ${code('function commit()', 'function fit(')}
  ${code('function visit(', 'function menu(')}
  ${body.slice(0, ret)}
  extra={${detail[id]}}
  ${body.slice(ret)}
  restoreBook()
  start(0)
  ;({app,extra,view:()=>S,temp:()=>U,book:()=>book,undo,redo,visit,openCopy,
   tap(x,y){app.down(x,y);app.up?.(x,y,false);persist()},
   tool(i){app.tools()[i][1]()},
   load(d=JSON.parse(saved)){restoreBook(d);start(book.level,!!book.draft?.free,true)}
  })
 `,
    {},
    { timeout: 3000 },
  );
}

test('工坊与相册 · 七款逐关草稿和撤销跨刷新保留，损坏作品单独隔离', () => {
  for (const [id, x, y] of [
    [442, 96, 93],
    [448, 164, 417],
    [452, 88, 238],
    [455, 115, 430],
    [460, 240, 188],
    [463, 139, 388],
    [466, 93, 405],
  ]) {
    const q = atelierPolish466(id),
      initial = JSON.stringify(q.view());
    if (id === 455) {
      q.app.down(354, 214);
      q.app.step(300);
      q.app.up();
    } else q.tap(x, y);
    const edited = JSON.stringify(q.view());
    assert.notEqual(edited, initial);
    q.visit(1);
    q.load();
    q.visit(0);
    assert.equal(JSON.stringify(q.view()), edited);
    const copy = { S: JSON.parse(initial), free: false, level: 0, paletteIndex: 0 };
    q.openCopy(copy);
    q.load();
    assert.equal(JSON.stringify(q.view()), initial);
    q.undo();
    assert.equal(JSON.stringify(q.view()), edited);
    q.undo();
    assert.equal(JSON.stringify(q.view()), initial);
    q.load();
    q.redo();
    assert.equal(JSON.stringify(q.view()), edited);
    q.visit(1);
    q.load();
    q.visit(0);
    q.redo();
    assert.equal(JSON.stringify(q.view()), initial);
    q.load({ level: 0, draft: { ...copy, S: {} }, list: [copy, { ...copy, S: {} }], stars: { 0: 2 } });
    assert.equal(q.book().list.length, 1);
    assert.equal(q.book().stars[0], 2);
    assert.equal(JSON.stringify(q.view()), initial);
  }
});
test('442 · 长按锁定放大镜，下一次点按才落圈', () => {
  const q = atelierPolish466(442);
  q.app.down(96, 93);
  q.app.step(500);
  q.app.up(96, 93, false);
  assert.equal(q.view().marks.length, 0);
  assert.ok(q.temp().locked);
  q.tap(96, 93);
  assert.equal(q.view().marks[0], 0);
});
test('448 · 半速下奇数拍贴兔子时吸附到目标格', () => {
  const q = atelierPolish466(448);
  q.tool(1);
  q.tap(111, 327);
  assert.equal(q.view().tick, 3);
  q.tap(258, 417);
  assert.equal(q.view().tick % 2, 0);
  assert.equal(q.extra.pos(0, q.view().tick), 6);
});
test('452 · 合影试缝单独撤销，不能改写原玩偶', () => {
  const q = atelierPolish466(452);
  q.tap(88, 238);
  q.book().list = [q.book().draft, q.book().draft];
  const before = JSON.stringify(q.book().list);
  q.extra.posePair(1);
  q.tap(134, 343);
  assert.ok(q.app.reviewCanUndo());
  q.undo();
  assert.equal(JSON.stringify(q.book().list), before);
  assert.equal(q.temp().dolls[0].fill[1], 0);
  q.redo();
  assert.equal(q.temp().dolls[0].fill[1], 1);
  assert.equal(JSON.stringify(q.book().list), before);
});
test('452 · 最后一帧没有移动事件，松开仍把一团棉花移到另一只手', () => {
  const q = atelierPolish466(452);
  q.tap(88, 238);
  q.app.down(88, 238);
  q.app.up(392, 238);
  assert.deepEqual(Array.from(q.view().fill), [0, 1, 0, 0]);
  q.undo();
  assert.deepEqual(Array.from(q.view().fill), [1, 0, 0, 0]);
});
test('455 · 同色断笔续挤，撤销只去掉续挤部分', () => {
  const q = atelierPolish466(455);
  q.app.down(354, 215);
  q.app.step(3350);
  q.app.up();
  assert.equal(q.view().lines[0].dots.length, 111);
  q.app.down(354, 215);
  q.app.step(3350);
  q.app.up();
  assert.equal(q.view().lines.length, 1);
  assert.equal(q.view().lines[0].dots.length, 221);
  q.undo();
  assert.equal(q.view().lines[0].dots.length, 111);
  q.load();
  q.redo();
  assert.equal(q.view().lines[0].dots.length, 221);
});
test('460 · 快速拖动后的最终坐标决定屋檐位置，单击才旋转', () => {
  const q = atelierPolish466(460);
  q.app.down(240, 188);
  q.app.up(286, 188, false);
  assert.equal(q.view().pos[0], 2);
  assert.equal(q.view().dir[0], 1);
  q.tap(286, 188);
  assert.equal(q.view().dir[0], -1);
});
test('460 · 两次摇雪可逆对比，换回时复原三处分量', () => {
  const q = atelierPolish466(460);
  q.app.go();
  q.app.step(2500);
  const a = q.temp().result.join(',');
  q.tap(240, 188);
  q.app.go();
  q.app.step(2500);
  const b = q.temp().result.join(',');
  assert.notEqual(a, b);
  q.extra.swap();
  assert.equal(q.temp().result.join(','), a);
  q.extra.swap();
  assert.equal(q.temp().result.join(','), b);
});
test('463 · 图纸兼容全角数字，同一图纸不因主线奇偶翻转锁销', () => {
  const q = atelierPolish466(463);
  assert.equal(q.extra.readCode('２４３３３３').join(''), '243333');
  assert.equal(q.extra.readCode('2433339'), null);
  assert.equal(q.extra.readCode('333333'), null);
  assert.equal(q.extra.readCode('223333'), null);
  const masks = [0, 1].map(i => {
    const r = atelierPolish466(463);
    r.visit(i, true);
    r.tap(117, 388);
    r.app.go();
    return [0, 1, 2, 3, 4, 5].map(j => r.extra.pin(j));
  });
  assert.deepEqual(masks[0], masks[1]);
});
test('466 · 邮局换券与中途收起不改变主线，重置后能撤销', () => {
  const q = atelierPolish466(466);
  q.tap(93, 405);
  const before = JSON.stringify(q.book().draft);
  q.extra.openDesk();
  q.extra.deskTap(151, 88);
  q.extra.setSeal(1);
  const form = JSON.stringify(q.extra.state().form);
  q.extra.closeDesk();
  q.extra.enterDesk();
  assert.equal(JSON.stringify(q.extra.state().form), form);
  assert.equal(q.extra.state().owner, 1);
  q.app.deskReset();
  assert.equal(q.extra.state().picks[0], -1);
  q.undo();
  assert.equal(q.extra.state().picks[0], 0);
  assert.equal(q.extra.state().owner, 1);
  q.redo();
  assert.equal(q.extra.state().picks[0], -1);
  q.undo();
  assert.equal(q.extra.state().picks[0], 0);
  q.extra.closeDesk();
  assert.equal(JSON.stringify(q.book().draft), before);
});

test('442 · 长按看事件时间，撤销标记不抹去本次提示记录', () => {
  const q = atelierPolish466(442);
  q.app.down(96, 93, 25);
  q.app.step(32);
  q.app.up(96, 93, false, 682);
  assert.equal(q.view().marks.length, 0);
  assert.ok(q.temp().locked);
  q.tap(96, 93);
  q.tool(1);
  q.undo();
  q.load();
  assert.equal(q.view().used, true);
  q.redo();
  assert.equal(q.view().used, true);
  q.app.branch();
  assert.equal(q.view().used, false);
});

test('460 · 抵达屋檐边界后继续向外拖，既不翻转也不增加撤销步数', () => {
  const q = atelierPolish466(460);
  q.app.down(240, 188);
  q.app.up(286, 188, false);
  const prior = JSON.stringify(q.view());
  assert.equal(q.view().pos[0], 2);
  q.app.down(286, 188);
  q.app.up(332, 188, false);
  assert.equal(JSON.stringify(q.view()), prior);
  q.undo();
  assert.equal(q.view().pos[0], 0);
});

test('463 · 六位锁码穷举校验，齿高必须守恒且不能直接打开', () => {
  const q = atelierPolish466(463);
  let count = 0;
  for (let i = 0; i < 15625; i++) {
    const teeth = Array.from(i.toString(5).padStart(6, '0'), c => Number(c) + 1);
    const code = teeth.join('');
    const valid = teeth.reduce((a, b) => a + b, 0) === 18 && code !== '333333';
    const restored = q.extra.readCode(code);
    assert.equal(Boolean(restored), valid, code);
    if (valid) {
      assert.equal(restored.join(''), code);
      count++;
    }
  }
  assert.equal(count, 1750);
});

test('452 · 合影时可单独更换左右两只布偶，棉花和针脚的改动只作用于合影', () => {
  const q = atelierPolish466(452);
  const toys = q.book().list;
  for (let animal = 0; animal < 2; animal++) {
    toys.push({ S: { ...q.view(), animal }, level: animal, free: false, paletteIndex: 0 });
  }
  q.app.exhibit();
  q.tool(0);
  assert.equal(q.temp().pair.join(), '1,0');
  toys.push({ ...toys[0], S: { ...q.view(), animal: 2 } });
  q.tap(130, 110);
  assert.equal(q.temp().pair.join(), '2,0');
  q.tap(350, 110);
  assert.equal(q.temp().pair.join(), '2,1');
  const before = JSON.stringify(toys);
  let matches = 0;
  for (let left = 0; left <= 4; left++) {
    for (let right = 0; right <= 4; right++) {
      q.extra.posePair(1, 2);
      for (let x = 0; x < left; x++) q.tap(130, 344);
      for (let x = 0; x < right; x++) q.tap(350, 344);
      for (let a = 0; a < 2; a++) {
        for (let b = 0; b < 2; b++) {
          assert.equal(q.extra.together(), left + right >= 4 && a === b);
          if (q.extra.together()) matches++;
          q.tap(350, 408);
        }
        q.tap(130, 408);
      }
    }
  }
  assert.equal(matches, 30);
  assert.equal(JSON.stringify(toys), before);
});

test('463 · 读档时剔除不可达的锤数、错误的翻面和空图纸', () => {
  const q = atelierPolish466(463);
  const valid = (s, blank = false) => q.app.valid(s, 0, blank);
  const draft = q.view();
  assert.ok(valid(draft));
  assert.equal(valid({ ...draft, flip: true }), false);
  assert.equal(valid({ ...draft, moves: 1 }), false);
  assert.equal(valid({ ...draft, moves: 2 }), true);
  const one = { ...draft, a: draft.target.slice() };
  assert.equal(valid(one), false);
  assert.equal(valid({ ...one, moves: 1 }), true);
  assert.equal(valid({ ...one, moves: 2 }), false);
  q.visit(0, true);
  assert.ok(valid(q.view(), true));
  assert.equal(valid({ ...q.view(), edit: false }, true), false);
});

test('466 · 双信邮局读档也要两位寄件人、三种物品和有效换物券', () => {
  const { newOrder, validOrder } = atelierPolish466(466).extra;
  for (let seed = 0; seed < 48; seed++) {
    const form = newOrder(seed);
    assert.ok(validOrder(form));
    for (const change of [
      f => { f.rows[0].who = f.rows[1].who; },
      f => { f.rows[0].miss = 3; },
      f => { f.rows[1].out[0] = f.rows[1].out[1]; },
      f => { f.voucher[1] = f.voucher[0]; },
      f => { f.rows[0].incoming = {}; },
    ]) {
      const damaged = JSON.parse(JSON.stringify(form));
      change(damaged);
      assert.equal(validOrder(damaged), false);
    }
  }
});

const rulesFor = n => require(path.join(dir(n), 'game.js'));
const bookFor = n => require(path.join(dir(n), 'levels.js'));

// Independently evaluate the outcome, ignoring the game's suggested moves and speed bonuses.
// Each player is maximizing their chance of a win. Stop early only at a guaranteed win.
for (const n of [446, 453]) {
  test(catalogue[n - 1].title + ' · 18 场双人局各有保和与失利的首着，最佳回应走到和局', () => {
    const r = rulesFor(n),
      rows = bookFor(n).friendly;
    assert.equal(rows.length, 18);
    assert.equal(new Set(rows.map(row => JSON.stringify(row))).size, 18);
    for (const row of rows) {
      const cache = new Map();
      function outcome(s) {
        if (s.end) return s.end === 2 ? 0 : s.end;
        const key =
          n === 446
            ? [s.a, s.gift, s.basket, s.turn].join('|')
            : [s.box, s.pending, s.stock, s.points, s.turn].join('|');
        if (cache.has(key)) return cache.get(key);
        const win = s.turn ? -1 : 1;
        let value = -win;
        for (const m of r.moves(s)) {
          const score = outcome(r.apply(s, m));
          if (score === win) {
            value = score;
            break;
          }
          if (score === 0) value = 0;
        }
        cache.set(key, value);
        return value;
      }
      let s = r.start(row);
      const values = r.moves(s).map(m => outcome(r.apply(s, m)));
      assert.equal(Math.max(...values), 0);
      assert.equal(Math.min(...values), -1);
      for (let k = 0; k < 20 && !s.end; k++) {
        const m = r.hint(s);
        assert.ok(r.moves(s).includes(m));
        s = r.apply(s, m);
        assert.equal(outcome(s), 0);
      }
      assert.equal(s.end, 2);
      if (n === 453) {
        assert.equal(s.points[0], s.points[1]);
        assert(s.owners.every(v => v === 0 || v === 1));
      }
    }
  });
}
test('宝箱是诱饵 · 逐枚收回保持其它滑梯数量，错误布局可按提示纠正', () => {
  const r = rulesFor(451);
  for (const row of [...bookFor(451), ...bookFor(451).special]) {
    let s = r.start(row);
    for (let i = 0; i < s.budget; i++) s = r.apply(s, 5 - Math.floor(i / 3));
    for (let i = 0; i < 6; i++) {
      assert.equal(r.moves(s).includes(i + 20), !!s.pots[i]);
      if (!s.pots[i]) continue;
      const next = r.apply(s, i + 20);
      assert.deepEqual(
        next.pots,
        s.pots.map((v, j) => v - Number(i === j)),
      );
      assert.deepEqual(r.apply(next, i).pots, s.pots);
    }
    for (let i = 0; i < 2 * s.budget + 1 && !s.end; i++) {
      const m = r.hint(s);
      assert.ok(r.moves(s).includes(m));
      s = r.apply(s, m);
    }
    assert.equal(s.end, 1);
  }
});
test('想要的别打坏 · 甲片剩一格仍反击，破甲、停机和盾均免本次反击', () => {
  const r = rulesFor(447);
  const s = r.start([9, [[1, 2, '22', 2, 3, 1, 2, 4]], 1, 6]);
  const cracked = r.apply(s, 2);
  assert.equal(cracked.parts[2], 1);
  assert.equal(cracked.hp, 6);
  assert.equal(r.apply(cracked, 2).hp, 6);
  assert.equal(r.apply(s, 3).hp, 9);
  const stopped = r.apply(s, 0);
  assert.ok(stopped.pick);
  assert.equal(r.apply(stopped, 2).hp, 9);
  assert.equal(r.apply(stopped, 3).hp, 5);
});
test('小鼠也能夺冠 · 逐场结算复核体力保底、同分判定和鼠胜象', () => {
  const r = rulesFor(439);
  for (const row of [...bookFor(439), ...bookFor(439).special]) {
    const s = r.start(row),
      rounds = r.finals(s.a, s.cost);
    for (const round of [1, 2, 3])
      for (const [i, [id, hp, tax, loser]] of rounds[round].entries()) {
        let [a, b] = rounds[round - 1].slice(i * 2, i * 2 + 2);
        const special = [a[0], b[0]].sort().join('') === '48';
        const winner = special ? 4 : a[1] === b[1] ? Math.min(a[0], b[0]) : a[1] > b[1] ? a[0] : b[0];
        assert.equal(id, winner);
        assert.equal(loser, a[0] === id ? b[0] : a[0]);
        assert.equal(tax, s.cost[loser]);
        assert.equal(hp, Math.max(1, (id === a[0] ? a : b)[1] - tax));
      }
  }
});
test('明天借我半天 · 湿漆在加班夜不提前干透，借掉次日清晨', () => {
  const r = rulesFor(444);
  const dusk = r.apply(r.start(['0010', 1, 1, 1]), 2);
  const night = r.apply(dusk, 6);
  assert.ok(night.night && night.wet);
  assert.ok(!r.moves(night).includes(3));
  const next = r.apply(night, 0);
  assert.equal(next.at, 3);
  assert.ok(!next.wet && r.moves(next).includes(3) && !next.ticket);
});
test('蚂蚁闻香路 · 各段按本轮预报散香，再叠加有收获的回程', () => {
  const r = rulesFor(454);
  for (const row of bookFor(454).special) {
    let s = r.start(row);
    while (!s.end) {
      const before = structuredClone(s);
      const b = r.apply(s, 12);
      assert.deepEqual(s, before);
      for (const [i, base] of s.roads.entries()) {
        const n = b.trail.filter(a => a.got && (a.fork === i || a.spot + 2 === i)).length;
        const loss = s.wind[s.round] === i ? 4 : 1;
        assert.equal(b.roads[i], Math.min(7, Math.max(0, base - loss) + 2 * n));
      }
      s = b;
    }
  }
});
test('邮票别撕散 · 预览等分切断跨线的金环，确认前不改变原图', () => {
  const r = rulesFor(453);
  const s = r.start([4, 1, [0, 1, 2, 3], [[1, 2]], 2]);
  const cut = r.apply(s, 2);
  assert.deepEqual(cut.pairs, []);
  assert.deepEqual(cut.points, [0, 2]);
  assert.deepEqual(s.pairs, [[1, 2]]);
  const intact = r.apply(r.start([4, 1, [0, 1, 2, 3], [[0, 1]], 2]), 2);
  assert.deepEqual(intact.pairs, [[0, 1]]);
  const taken = r.apply(intact, 23);
  assert.equal(taken.points[0], 6);
});
