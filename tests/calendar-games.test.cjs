'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8').replaceAll('\r','');
const win = {};
vm.runInNewContext(read('gamelist.js'), { window: win });
function game(n, file='game.js') {
  return read(path.join(path.dirname(win.GAME_LIST[n-1].path), file));
}
function part(src, first, last) {
  const a = src.indexOf(first);
  const b = src.indexOf(last, a + first.length);
  assert(a >= 0 && b > a, first + ' … ' + last);
  return src.slice(a,b);
}

// At either edge of midnight, local date and UTC date do not agree.
for (const n of [253,255]) {
  test(n + ' · 每日挑战的种子按玩家当地日期生成', () => {
    const code = part(game(n), 'today=()=>', '\n');
    const time = { y:2026, m:11, d:31, utc:'2027-01-01' };
    class LocalDate {
      getFullYear() { return time.y; }
      getMonth() { return time.m; }
      getDate() { return time.d; }
      toISOString() { return time.utc + 'T06:00:00Z'; }
    }
    const today = vm.runInNewContext('const ' + code + '\ntoday', { Date: LocalDate });
    assert.equal(today(), 20261231);
    Object.assign(time, { y:2027, m:0, d:1, utc:'2026-12-31' });
    assert.equal(today(), 20270101);
  });
}

test('251 · 过零点后交卷仍显示本局开始时的题目日期', () => {
  const code = part(game(251,'play.js'),'const stamp=', '\n');
  const context = vm.createContext({ tag: 'd20818', day: () => 20819 });
  const stamp = vm.runInContext(code+'\nstamp',context);
  assert.equal(stamp(), '2026-12-31');
  context.tag = 'd20819';
  assert.equal(stamp(), '2027-01-01');
});

test('246 · 旧花火的三星和发射点不带到新日，重放旧天空仍使用原发射点', () => {
  const source = game(246);
  const date = 20270101;
  const code = part(source, ' const validPoint=', ' const draft=') +
    part(source, ' const dailyCard=', ' const data=') + '\ndailyCard';
  const lookup = vm.runInNewContext(code, {
    R:{W:360,H:420}, today:()=>date, clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),
  });
  const prior = { date:20261231, stars:3, depth:4, shot:{ x:121, y:309, t:2.2, edition:3 } };
  assert.equal(lookup(prior).date, date);
  assert.equal(lookup(prior).stars, 0);
  assert.equal(lookup(prior).shot, null);
  assert.equal(lookup(prior, prior.date).stars, 3);
  assert.equal(lookup(prior, prior.date).shot.x, 121);
});

const series = [470,473,474,480,481,486,489,490,494,499,500];
for (const n of series) {
  test(n + ' · 零点只刷新推荐题号，保留在玩和手输的题号', () => {
    const source = game(n);
    let midnight, current = 818;
    const controls = { code: { value:'' }, packStars: {} };
    const ctx = vm.createContext({
      dialog:{ open:true }, popup:'series', padCode:current, code:-1, refresh:false, which:'series',
      window:{ BooplandDay:{ onChange(f){ midnight=f; } } },
      el:id=>controls[id], runInput(){}, today:()=>current, tally:i=>'stars '+i,
      packCode:i=>String(i).padStart(3,'0'),
    });
    const start = part(source,'let suggestToday = false;', 'function openPanel(');
    const show = part(source,"if (!refresh && which === 'series')", '  popup = which;');
    vm.runInContext(start + show,ctx);
    current = 819;
    midnight();
    assert.equal(ctx.padCode,819);
    assert.equal(controls.code.value,'819');
    assert.equal(controls.packStars.textContent,'stars 819');

    // The player may even have manually typed the previous suggestion.
    ctx.e = { target: { id:'code', value:'819' } };
    const input = part(source,"if (e.target.id !== 'code') return;",'  padCode = /^');
    vm.runInContext('(() => {' + input + '})()',ctx);
    current = 820;
    midnight();
    assert.equal(ctx.padCode,819);
    ctx.code = 7;
    vm.runInContext(show,ctx);
    current = 821;
    midnight();
    assert.equal(ctx.padCode,7);
  });
}

// The older game remains playable in memory. Saving another move from it
// must leave the current day's resume slot and its own grade intact.
const now = 20270101;
const prev = 20261231;
function merger(n, env = {}, file='game.js') {
  const src = game(n,file);
  const merge = src.match(/^( *)merge\(next,[^\n]+\{[\s\S]*?^\1\}/m)?.[0];
  assert(merge, 'progress merger '+n);
  return vm.runInNewContext('({' + merge + '}).merge', { today:()=>now, ...env });
}

test('243 · 昨晚镜兔继续走，重载取今天的步序', () => {
  const merge = merger(243, {idFor:()=> 'd'+now}, 'play.js');
  const next = {day:'d'+prev, paths:{d20261231:'12'}};
  merge(next, {day:'d'+now,paths:{d20270101:'30'}}, {});
  assert.equal(next.day, 'd'+now);
  assert.deepEqual(next.paths, {d20261231:'12',d20270101:'30'});
});

test('253 · 旧航线增加总里程，今日队形与分数保留', () => {
  const merge = merger(253,{F:{valid:s=>s.ok}});
  const next = {s:{seed:prev,daily:true},stats:{wins:1,miles:200,record:150,daily:prev,best:100}};
  const newer = {s:{seed:now,daily:true,ok:true},stats:{wins:2,miles:600,record:300,daily:now,best:230}};
  merge(next, newer, {stats:{wins:0,miles:120}});
  assert.equal(next.s.seed,now);
  assert.deepEqual(next.stats,{wins:3,miles:680,record:300,daily:now,best:230});
});

test('254 · 保留两天调车路线，继续键优先今天', () => {
  const merge = merger(254, {day:()=>now,valid:Number.isInteger});
  const next = {id:prev,best:{},runs:{[prev]:[[1,1]]}};
  merge(next,{id:now,best:{[now]:7},runs:{[now]:[[2,2]]}},{});
  assert.equal(next.id,now);
  assert.equal(next.best[now],7);
  assert.deepEqual(next.runs,{[prev]:[[1,1]],[now]:[[2,2]]});
});

test('255 · 昨晚的战局结束不覆盖今日进度，也不混用两天的最高胜场', () => {
  const merge = merger(255,{Six:{valid:s=>s.ok},unique:a=>Array.from(new Set(a))});
  const stats = {faces:[1],relic:[],audio:true};
  const next = {s:{seed:prev,mode:1},meta:{...stats,best:[0,9,0],day:prev,dailyBest:9}};
  merge(next,{s:{seed:now,mode:1,ok:true},meta:{...stats,best:[0,2,4],day:now,dailyBest:2}},{});
  assert.equal(next.s.seed,now);
  assert.equal(next.meta.dailyBest,2);
  assert.equal(next.meta.best[1],9);
  assert.equal(next.meta.best[2],4);
});

test('256 · 旧题落笔不清空今日顺序和可撤销步骤', () => {
  const valid = vm.runInNewContext(part(game(256,'play.js'),'const valid=', '\n')+'\nvalid');
  const orderState = vm.runInNewContext(part(game(256,'play.js'),'function orderState','function save')+'orderState',{valid});
  const merge = merger(256,{orderState,T:{make:()=>({paths:[0,1,2]})}},'play.js');
  const next = {day:prev,order:[2],stars:[1],date:now,dailyBest:0};
  merge(next, {day:now,caseNo:18+now%54,order:[1,0],history:[[1],[6]],used:2,date:now,dailyBest:2});
  assert.equal(next.day,now);
  assert.equal(next.dailyBest,2);
  assert.deepEqual(next.order,[1,0]);
  assert.deepEqual(next.history,[[1]]);
  assert.equal(next.used,2);
});

test('259 · 两日染布草稿同时保留，重载回到今天', () => {
  const merge = merger(259,{today:()=>20819,same:(a,b)=>JSON.stringify(a)===JSON.stringify(b),
    known:()=>true,good:()=>true},'yard.js');
  const next = {id:'d20818',drafts:{d20818:{d:{fold:1}}},gallery:[]};
  merge(next,{id:'d20819',drafts:{d20819:{d:{fold:2}}}},{});
  assert.equal(next.id,'d20819');
  assert.equal(next.drafts.d20818.d.fold,1);
  assert.equal(next.drafts.d20819.d.fold,2);
});

test('311 · 昨日完成不会替今日打勾，仍能接回今日的拼图', () => {
  const src = part(game(311),'function save(){','function resetGuide');
  const ctx = {records:{},undoOrders:{},state:{seq:[1,2,3],won:true},index:3,current:()=> 'daily',daily:true,
    dailyWon:false,done:new Set(),dailyDate:20818,today:()=>20819,read:()=>({day:20819,daily:true,games:{daily:[4]}}),
    key:'test',feed:null,window:{},mergeProgress(){},memoryOnly:false};
  let result;
  ctx.localStorage={setItem(k,s){result=JSON.parse(s)}};
  vm.runInNewContext(src+'order=[3,1,2];save()',ctx);
  assert.deepEqual(Array.from(ctx.undoOrders.daily),[3,1,2]);
  assert.equal(result.undoOrders.daily,undefined);
  assert.equal(ctx.dailyWon,true);
  assert.equal(result.dailyWon,false);
  assert.equal(result.day,20819);
  assert.deepEqual(result.games.daily,[4]);
  assert.deepEqual(ctx.records.daily,[1,2,3]);
});

test('327 · 双页日期不同，保留当日残局与昨日通关记录', () => {
  const merge = merger(327,{today:()=>String(now),inBook:()=>true});
  const next = {slots:{daily:{date:String(prev),moves:[0]}},wins:['p1'],dailyWin:String(prev)};
  merge(next,{slots:{daily:{date:String(now),moves:[1,2],piles:[]}}},{});
  assert.equal(next.slots.daily.date,String(now));
  assert.equal(next.dailyWin,String(prev));
  assert.deepEqual(next.slots.daily.moves,[1,2]);
});

test('328 · 昨日胜局不覆盖今日棋谱，坏棋谱不会借跨日合并带入', () => {
  const validLine=vm.runInNewContext(part(game(328),'const validLine =','const tabSave')+'validLine',{R:{cap:120}});
  const merge = merger(328,{dayNumber:()=>20819,validLine});
  for(const line of [[12,13],[225]]) {
    const next = {day:20818,dailyDone:true,lines:{daily:[0,1]},done:[]};
    merge(next, {day:20819,dailyDone:false,lines:{daily:line}},{});
    assert.equal(next.day,20819);
    assert.equal(next.dailyDone,false);
    assert.deepEqual(next.lines.daily,line.length===2?line:undefined);
  }
});
