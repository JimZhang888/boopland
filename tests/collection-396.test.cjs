'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.resolve(root, f), 'utf8');

function load(files) {
  const context = vm.createContext({});
  context.window = context;
  for (const name of files) vm.runInContext(read(name), context, {filename: name});
  return context;
}

test('噗通396 · 十五种入口、启动脚本、随机参数和卡片译文', () => {
  const all = load(['gamelist.js']).GAME_LIST;
  const group = all.filter(g => g.searchAliases?.includes('噗通396'));
  assert.equal(group.length, 15);
  for (const [i, g] of group.entries()) {
    assert(g.searchAliases.includes(String(382 + i)));
    assert.equal(all.filter(x => x.path === g.path).length, 1);
    for (const lang of ['en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']) {
      assert(g.locales[lang].title && g.locales[lang].description);
    }
    const html = read(g.path);
    const scripts = [...html.matchAll(/<script[^>]+src="([^"?]+)[^"]*"/g)].map(m => m[1]);
    assert(html.includes('data-random-start'));
    assert.equal(+html.match(/data-scripts="(\d+)"/)[1], scripts.length - 2, g.title);
    assert.equal(scripts[0], '../../game-loader.js');
    assert(scripts.indexOf('../../assets/game-progress.js') > 0);
    for (const src of scripts) assert(fs.existsSync(path.resolve(root, path.dirname(g.path), src)), src);
    assert(fs.existsSync(path.resolve(root, g.cover)));
  }
});

test('同一游戏的旧页面退出不覆盖新进度，继续游玩能合并关卡记录', () => {
  let disk = null;
  const storage = {getItem: () => disk, setItem: (_, v) => {disk = v;}};
  const start = {best:[0,0], stars:[0,0], flags:[0,0], trails:['',''], sound:true};
  function page() {
    const events = {};
    const ctx = {window: {addEventListener: (k, fn) => {events[k]=fn;}}, localStorage: storage};
    vm.runInNewContext(read('assets/game-progress.js'), ctx);
    const db = ctx.window.BooplandProgress({scores:{best:'min', stars:'max', flags:'flags'}, levels:['trails']});
    db.getItem('progress');
    return {save: s => db.setItem('progress', JSON.stringify(s)),
      act: () => events.pointerdown({target:{}, type:'pointerdown'})};
  }
  const a = page(), b = page();
  const second = {...start, best:[7,0], stars:[3,0], flags:[3,0], trails:['012',''], sound:false};
  b.act(); b.save(second);
  a.save(start);
  assert.deepEqual(JSON.parse(disk), second);
  a.act();
  const first = {...start, best:[9,4], stars:[1,2], flags:[5,1], trails:['','01']};
  a.save(first);
  a.save({...first, trails:['','013']});
  assert.deepEqual(JSON.parse(disk), {best:[7,4], stars:[3,2], flags:[7,1], trails:['012','013'], sound:false});
  b.save(second);
  assert.equal(JSON.parse(disk).best[1], 4);
});

test('车尾变车头 · 两册 96 局的最少步数与换头路线', () => {
  const {SwitchRail:R, TrainRoutes:routes} = load(['games/switchback-train/rail.js','games/switchback-train/routes.js']);
  assert.equal(routes.length, 96);
  for (const data of routes) {
    const b = R.read(data), moves = R.route(b,b.start);
    assert.equal(moves.length,b.par);
    let s=b.start;
    for (const d of moves) {
      const next=R.step(b,s,+d);
      if (s.left !== next.left) assert.equal(next.body[0],s.body.at(-1));
      s=next;
    }
    assert(R.won(b,s));
  }
});

test('路牌搬家 · 每种可赢摆法都保留对应路线，提示能收齐所有路线', () => {
  const {SignRoutes:R, SignLevels:levels}=load(['games/signpost-shuffle/routes.js','games/signpost-shuffle/levels.js']);
  let routes=0, layouts=0;
  for (const level of levels) {
    const groups=R.layouts(level), start=R.setup(level);
    const ids=groups.map(([b])=>R.signature(R.trace(level,b)));
    assert.equal(new Set(ids).size,ids.length);
    const seen=new Set();
    for (const [i,group] of groups.entries()) {
      for (const b of group) {
        const run=R.trace(level,b);
        assert(run.won);
        assert.equal(R.signature(run),ids[i]);
        assert.deepEqual(b.slice().sort(),start.slice().sort());
        assert(!seen.has(b.join()));
        seen.add(b.join());
        assert(R.distance(start,b)<=level.limit);
        layouts++;
      }
      // The final undiscovered route may pass through a familiar winning layout.
      const found=groups.map((_,n)=>n).filter(n=>n!==i);
      const history=[];
      let b=start;
      while(R.signature(R.trace(level,b))!==ids[i]){
        assert(history.length<level.limit);
        const hint=R.suggest(groups,b,history,level.limit,found,R.trace(level,b).won);
        assert(hint?.move);
        b=R.moved(b,...hint.move);
        assert(b);
        history.push(hint.move);
      }
      assert(R.trace(level,b).won);
      routes++;
    }
  }
  assert.equal(layouts,1843);
  assert.equal(routes,138);
});

test('路牌搬家 · 等价停放不误报死局，封闭交换需要临时空位', () => {
  const {SignRoutes:R, SignLevels:levels}=load(['games/signpost-shuffle/routes.js','games/signpost-shuffle/levels.js']);
  const l=levels[5], groups=R.layouts(l), moves=[[21,0]];
  let b=R.moved(R.setup(l),21,0);
  while (!R.trace(l,b).won) {
    assert(moves.length<l.limit);
    const hint=R.suggest(groups,b,moves,l.limit);
    assert(hint.move);
    moves.push(hint.move);
    b=R.moved(b,...hint.move);
  }
  assert.equal(R.distance([1,2,0],[2,1,0]),3);
  assert.equal(R.distance([1,2,3,4,0],[2,1,4,3,0]),6);
  assert.equal(R.distance([1,1,2,0],[2,0,1,1]),3);
  const first=levels[0],wrong=R.moved(R.setup(first),12,0);
  assert.equal(R.suggest(R.layouts(first),wrong,[[12,0]],1).back,1);
});

test('一网打尽 · 闭合边也耗绳，鱼在边上可捕，交叉网判无效', () => {
  const {net, inspect}=require('../games/shoal-loop/sea.js');
  const points=[{x:10,y:10},{x:110,y:10},{x:110,y:110},{x:10,y:110}];
  assert.equal(net(points,399).issue, 'long');
  assert.equal(net([points[0],points[2],points[1],points[3]],500).issue, 'cross');
  const catchOne=kind=>inspect({goal:1,line:400},net(points,400),[{x:10,y:47,kind,id:0}]);
  assert.equal(catchOne(1).score,100);
  assert.equal(catchOne(0).issue,'danger');
});

test('踢走小炸弹 · 主线与番外均能在最少移动数内清场并存活', () => {
  const {Fuse:F} = load(['games/fuse-kick/engine.js','games/fuse-kick/levels.js']);
  assert.equal(F.levels.length,48);
  for (const [rows, par] of F.levels) {
    let s=F.read(rows);
    const plan=F.solve(s);
    assert.equal(plan.cost,par);
    for (const move of plan.route) s=F.step(s,F.dirs.indexOf(move)).next;
    assert.equal(s.status,'win');
  }
});

test('末班车追踪令 · 每张图两套票都只有一个终点且答案不同', () => {
  const {LastRoutes:R,LastCases:maps,LastTransfers:tickets}=load(['games/last-stop-clues/routes.js','games/last-stop-clues/cases.js']);
  assert.equal(maps.length,60);
  maps.forEach((m,i)=>{
    const a=R.solve(R.graph(m)), b=R.solve(R.graph([...m.slice(0,3),...tickets[i]]));
    assert.notEqual(a.end,b.end);
    assert(a.routes.length && b.routes.length);
  });
});

test('宝剑用到零 · 120 盘可清空，重放每步可还原，宝箱可达', () => {
  const B=require('../games/blade-to-zero/logic.js');
  const list=vm.runInNewContext(read('games/blade-to-zero/stages.js')+'\nStages');
  assert.equal(list.length,120);
  for (const stage of list) {
    const b=B.board(stage), actions=B.solve(b,B.initial(b),b.chest>=0);
    assert(actions);
    const states=B.replay(b,actions);
    assert.equal(states.length,actions.length+1);
    assert(B.won(states.at(-1)));
    if(b.chest>=0)assert(B.treasure(b,states.at(-1)));
  }
});
