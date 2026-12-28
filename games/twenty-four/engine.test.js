// Optional developer checks: node --test games/twenty-four/engine.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const engine = require('./engine.js');

function replay(numbers, steps) {
  let cards = engine.makeCards(numbers);
  const leaves = new Map(cards.map(card => [card.id, [card.id]]));
  for (const step of steps) {
    assert.notEqual(step.firstId, step.secondId);
    assert.ok(cards.some(card => card.id === step.firstId));
    assert.ok(cards.some(card => card.id === step.secondId));
    const next = engine.combine(cards, step.firstId, step.secondId, step.operator);
    assert.ok(next);
    const used = [...leaves.get(step.firstId), ...leaves.get(step.secondId)];
    assert.equal(new Set(used).size, used.length, 'A card must not be reused');
    leaves.set(next.result.id, used);
    cards = next.cards;
  }
  assert.equal(cards.length, 1);
  assert.equal(cards[0].value.n, 24 * cards[0].value.d);
  assert.deepEqual(leaves.get(cards[0].id).sort(), [1, 2, 3, 4]);
}

// Independent subset-DP oracle, using floating point instead of pair reduction.
function referenceSolvable(numbers) {
  const values = Array.from({ length: 16 }, () => new Set());
  numbers.forEach((n, i) => values[1 << i].add(n));
  for (let mask = 1; mask < 16; mask++) {
    for (let left = (mask - 1) & mask; left; left = (left - 1) & mask) {
      const right = mask ^ left;
      if (!right || left > right) continue;
      for (const a of values[left]) for (const b of values[right]) {
        for (const result of [a + b, a - b, b - a, a * b, ...(b ? [a / b] : []), ...(a ? [b / a] : [])]) values[mask].add(result);
      }
    }
  }
  return [...values[15]].some(value => Math.abs(value - 24) < 1e-9);
}

test('fractional solutions are exact, including repeated numbers', () => {
  for (const numbers of [[3, 3, 8, 8], [1, 3, 4, 6], [5, 5, 5, 1], [13, 13, 1, 1]]) {
    const steps = engine.solve(engine.makeCards(numbers));
    assert.equal(steps?.length, 3);
    replay(numbers, steps);
  }
});

test('zero, subtraction order, and negative fractions are handled', () => {
  const cards = engine.makeCards([1, 1, 2, 3]);
  assert.equal(engine.combine(cards, 1, 1, '+'), null);
  assert.equal(engine.combine(cards, 1, 99, '+'), null);
  const zero = engine.combine(cards, 1, 2, '-');
  assert.equal(engine.combine(zero.cards, 3, zero.result.id, '/'), null);
  assert.deepEqual(engine.calculate(engine.fraction(1), engine.fraction(-3), '/'), { n: -1, d: 3 });
  assert.equal(engine.format(engine.combine(cards, 1, 4, '-').result.value), '-2');
  assert.equal(engine.format(engine.combine(cards, 4, 1, '-').result.value), '2');
  assert.equal(engine.solve(engine.makeCards([1, 1, 1, 1])), null);
});

test('all 1,820 unique hands agree with an independent solver; every solution uses each card once', () => {
  let count = 0;
  for (let a = 1; a <= 13; a++) for (let b = a; b <= 13; b++)
    for (let c = b; c <= 13; c++) for (let d = c; d <= 13; d++) {
      const numbers = [a, b, c, d];
      const solution = engine.solve(engine.makeCards(numbers));
      assert.equal(solution !== null, referenceSolvable(numbers), numbers.join(','));
      if (solution) replay(numbers, solution);
      count++;
    }
  assert.equal(count, 1820);
});

test('new puzzles have a solution, change the hand, and have a bounded fallback', () => {
  let seed = 42;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  let previous = [];
  for (let index = 0; index < 200; index++) {
    const numbers = engine.newPuzzle(previous, random);
    assert.ok(numbers.every(n => Number.isInteger(n) && n >= 1 && n <= 13));
    assert.notDeepEqual([...numbers].sort(), [...previous].sort());
    replay(numbers, engine.solve(engine.makeCards(numbers)));
    previous = numbers;
  }
  assert.deepEqual(engine.newPuzzle([], () => 0), [2, 3, 4, 6]);
  assert.deepEqual(engine.newPuzzle([2, 3, 4, 6], () => 0), [3, 3, 8, 8]);
});

test('all fourteen translations cover the same keys and interpolation values', () => {
  let catalogue;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'translations.js'), 'utf8'), {
    BooplandI18n: { register(scope, messages) { assert.equal(scope, 'twentyFour'); catalogue = messages; } }
  });
  const base = catalogue['zh-CN'];
  assert.equal(Object.keys(catalogue).length, 14);
  const variables = value => (value.match(/\{\w+\}/g) || []).sort();
  for (const [language, messages] of Object.entries(catalogue)) {
    assert.deepEqual(Object.keys(messages).sort(), Object.keys(base).sort(), language);
    for (const key of Object.keys(base)) {
      assert.ok(messages[key].trim(), `${language}.${key}`);
      assert.deepEqual(variables(messages[key]), variables(base[key]), `${language}.${key}`);
    }
  }
});

const practice = require('./model.js');

test('144 distinct training hands, every displayed solution is replayable and meets topic criteria', () => {
  const {bank, levels, sig} = practice;
  assert.equal(bank.length,144);
  assert.equal(new Set(bank.map(sig)).size,bank.length);
  let count=0, multi=0;
  for (const [i,group] of levels.entries()) for (const ns of group) {
    assert.ok(referenceSolvable(ns));
    const routes=engine.routes(engine.makeCards(ns));
    assert.ok(routes.length);
    if (routes.length>1) multi++;
    count+=routes.length;
    const hasOp=(x,op)=>x.steps.some(step=>step.operator===op);
    if (i===0) assert.ok(routes.some(x=>!hasOp(x,'-')&&!hasOp(x,'/')));
    if (i===1) assert.ok(routes.some(x=>x.steps[2].operator==='*'&&x.steps[1].firstId<5&&x.steps[1].secondId<5));
    if (i===2) assert.ok(routes.every(x=>hasOp(x,'-')));
    if (i===3) assert.ok(routes.every(x=>hasOp(x,'/')));
    assert.equal(new Set(routes.map(x=>x.key)).size,routes.length);
    for (const route of routes) {
      replay(ns,route.steps);
      const moves=route.steps.map(x=>[x.firstId,x.secondId,x.operator]);
      const result=engine.replay(ns,moves);
      if(i===4)assert.ok(result.history.some(x=>x.result.value.d!==1));
      assert.equal(engine.routeKey(result.cards[0]),route.key);
      for(const h of result.history)assert.ok(engine.solve(h.cards));
    }
  }
  console.log({count,multi});
});

test('daily draw is deterministic with five graded legs; best uses count then penalized time', ()=>{
  const M=practice,s=M.restore();
  for(let d=1;d<=366;d++){
    const day=M.today(new Date(2028,0,d)), draw=engine.daily(day,M.levels);
    assert.deepEqual(draw,engine.daily(day,M.levels));
    draw.forEach((ns,i)=>assert.ok(M.levels[i].includes(ns)));
  }
  s.mode='daily';
  const day='2026-12-16';
  function run(pass,time){
    s.daily=M.series(day);
    for(let i=0;i<5;i++){
      const r=s.daily.round;
      r.elapsed=time;r.assists=i%3;r.misses=1;
      M.recordLeg(s,i<pass);
    }
  }
  run(5,5000);
  const first=s.records[day].time;
  assert.equal(first,130000);
  run(4,1000);
  assert.equal(s.records[day].time,first);
  run(5,1000);
  assert.equal(s.records[day].time,110000);
});

test('corrupt replays rejected, undo does not credit twice, clean reattempt clears mistakes', ()=>{
  const M=practice,s=M.restore({version:1,solved:-4,train:{numbers:[2,3,4,6],moves:[[1,1,'+']]},mode:'daily',daily:{day:'x'},review:{numbers:[1,1,1,1]}});
  assert.equal(s.mode,'train');assert.equal(s.solved,0);assert.equal(s.review,null);
  const r=s.train;
  assert.deepEqual(r.moves,[]);
  r.moves=[[1,3,'+'],[2,4,'*'],[5,6,'+']];
  M.finish(s,r,engine.replay(r.numbers,r.moves));
  M.finish(s,r,engine.replay(r.numbers,r.moves));
  assert.equal(s.solved,1);
  M.markError(s,r);
  const copy=M.restore(JSON.parse(JSON.stringify(s)));
  assert.equal(copy.marks['2,3,4,6'].keys.length,1);
  assert.equal(copy.errors.length,1);
  const retry=M.fresh(r.numbers);
  retry.moves=r.moves;
  M.finish(copy,retry,engine.replay(retry.numbers,retry.moves));
  assert.equal(copy.errors.length,0);
});
