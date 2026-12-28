'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { newBoard, legal, draw, chooseEdge, outcome } = require('./rules.js');
const locale = require('./lobby-entry.json');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('both board sizes contain every unit edge exactly once', () => {
  for (const size of [3, 5]) {
    const b = newBoard(size);
    assert.equal(b.edges.length, 2 * size * (size + 1));
    assert.equal(b.boxes.length, size ** 2);
    assert.equal(new Set(b.edges.map(e => [e.x, e.y, e.vertical].join())).size, b.edges.length);
    const neighbors = b.boxes.map(() => 0);
    for (const e of b.edges) {
      assert.ok(legal(b, e.id));
      assert.ok(e.cells.length === 1 || e.cells.length === 2);
      e.cells.forEach(i => neighbors[i]++);
    }
    assert.ok(neighbors.every(n => n === 4));
  }
});

test('duplicate edges and invalid inputs cannot change a turn, score or board', () => {
  const b = newBoard(3);
  draw(b, 0);
  assert.equal(b.turn, 1);
  const snapshot = structuredClone(b);
  for (const id of [0, -1, 24, null, '1', NaN, 1.5]) {
    assert.equal(legal(b, id), false);
    assert.equal(draw(b, id), null);
    assert.deepEqual(b, snapshot);
  }
});

test('a shared fourth side scores two, keeps the pencil and cannot be scored twice', () => {
  const b = newBoard(3);
  [0, 1, 3, 4, 12, 14].forEach(id => draw(b, id));
  assert.deepEqual(b.score, [0, 0]);
  assert.equal(b.turn, 0);
  for (const advanced of [true, false]) assert.equal(chooseEdge(b, advanced), 13);
  const last = draw(b, 13);
  assert.deepEqual(last.closed, [0, 1]);
  assert.equal(last.done, false);
  assert.deepEqual(b.score, [2, 0]);
  assert.equal(b.turn, 0);
  assert.deepEqual(b.boxes.slice(0, 2).map(box => box.owner), [0, 0]);
  assert.equal(draw(b, 13), null);
  assert.equal(draw(b, 2).player, 0);
  assert.equal(b.turn, 1);
});

test('both levels take single boxes; the advanced level always avoids a third side if safe', () => {
  const b = newBoard(3);
  [0, 3].forEach(id => draw(b, id));
  for (let i = 0; i < 100; i++) {
    const e = b.edges[chooseEdge(b, true, () => i / 100)];
    assert.ok(legal(b, e.id));
    assert.ok(e.cells.every(c => b.boxes[c].sides < 2));
  }
  draw(b, 12);
  for (const advanced of [true, false]) assert.equal(chooseEdge(b, advanced), 13);
  assert.deepEqual(draw(b, 13).closed, [0]);
  assert.equal(b.turn, 1);
});

test('final legal edge, and only that edge, ends a complete 2–2 draw', () => {
  const b = newBoard(2);
  const moves = [7, 10, 3, 0, 11, 2, 8, 1, 5, 4, 6, 9];
  for (const id of moves) {
    assert.equal(outcome(b), null);
    assert.equal(draw(b, id).done, id === moves.at(-1));
  }
  assert.deepEqual(b.score, [2, 2]);
  assert.equal(outcome(b), 'tie');
  assert.equal(chooseEdge(b, true), null);
  assert.equal(draw(b, 9), null);
});

test('200 seeded full matches conserve scores and select only legal edges', () => {
  let seed = 29;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const results = new Set();
  for (let i = 0; i < 200; i++) {
    const b = newBoard(i % 2 ? 3 : 5);
    for (let n = 1; n <= b.edges.length; n++) {
      const id = chooseEdge(b, b.turn === 1 && b.size === 5, random);
      assert.ok(legal(b, id));
      const player = b.turn, oldScore = b.score[player];
      const last = draw(b, id);
      assert.equal(last.done, n === b.edges.length);
      assert.equal(b.score[player] - oldScore, last.closed.length);
      assert.equal(b.score[0] + b.score[1], b.boxes.filter(box => box.owner !== null).length);
      assert.equal(b.turn, last.closed.length ? player : 1 - player);
    }
    assert.equal(b.score[0] + b.score[1], b.size ** 2);
    const result = outcome(b);
    assert.equal(result, b.score[0] > b.score[1] ? 'win' : 'loss');
    results.add(result);
  }
  assert.equal(results.size, 2);
});

test('all fourteen dictionaries have the same keys and placeholders as the base, and match the lobby titles', () => {
  let words;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'words.js'), 'utf8'), { BooplandI18n: { register: (_, value) => { words = value; } } });
  const tokens = value => Array.from(value.matchAll(/\{(\w+)\}/g), m => m[1]).sort();
  assert.deepEqual(Object.keys(words).sort(), ['zh-CN', 'en', 'es', 'de', 'fr', 'ko', 'ja', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  for (const [lang, entries] of Object.entries(words)) {
    assert.equal(entries.title, locale.locales[lang].title);
    assert.deepEqual(Object.keys(entries).sort(), Object.keys(words.en).sort());
    for (const [key, value] of Object.entries(entries)) {
      assert.ok(value.trim());
      assert.deepEqual(tokens(value), tokens(words.en[key]));
    }
  }
});

const { shapes, analyze, components, canonical } = require('./rules.js');
const { start, lesson, lessons, daily, restore, standard } = require('./practice.js');
const book = require('./opening.js');

test('cutouts have no orphan edges or phantom boxes; all six boards finish', () => {
  for (const [shape,rows] of Object.entries(shapes)) {
    const b=newBoard(shape);
    assert.equal(b.boxes.length,rows.join('').replaceAll('.','').length);
    for (const c of b.boxes) {
      assert.equal(c.edges.length,4);
      assert.equal(new Set(c.edges).size,4);
    }
    for (const e of b.edges) assert.ok([1,2].includes(e.cells.length));
    while (!outcome(b)) assert.ok(draw(b,chooseEdge(b,'expert',()=>.25)));
    assert.equal(b.score[0]+b.score[1],b.boxes.length);
  }
});

// Independent minimax using the four sides of each cell, no game score
// transitions, symmetry, opening book or cached policy from the engine.
function oracle(b) {
  const free=b.edges.filter(e=>e.owner===null), masks=b.boxes.map(c=>free.reduce((m,e,i)=>m|(e.cells.includes(b.boxes.indexOf(c))?1<<i:0),0));
  const full=(1<<free.length)-1;
  const table=new Map([[full,0]]);
  function score(m,i) {
    const n=m|(1<<i);
    const gain=masks.filter(k=>(k&n)===k && (k&m)!==k).length;
    return gain?gain+value(n):-value(n);
  }
  function value(m) {
    if (!table.has(m)) {
      let best=-100;
      for (let i=0;i<free.length;i++) if (!(m&(1<<i))) best=Math.max(best,score(m,i));
      table.set(m,best);
    }
    return table.get(m);
  }
  return {value,score};
}

test('every legal move value on all 4095 nonterminal 2x2 states agrees with minimax', () => {
  const check=oracle(newBoard(2));
  assert.equal(check.value(0),2);
  for (let mask=0;mask<4095;mask++) {
    const b=newBoard(2);
    for (let i=0;i<12;i++) if (mask&(1<<i)) draw(b,i);
    const a=analyze(b,'expert',()=>0);
    assert.equal(a.rank+0,check.value(mask)+0);
    assert.equal(check.score(mask,a.id)+0,check.value(mask)+0);
    for (const [id,v] of a.values) assert.equal(v+0,check.score(mask,id)+0);
  }
});

test('3x3 expert crosses the book boundary and either starter finishes 3:6', () => {
  assert.equal(book.size,67496);
  for (const first of [0,1]) {
    const b=start({...standard(),first});
    let m=0;
    while (!outcome(b)) {
      const a=analyze(b,'expert',()=>.37);
      if (b.moves<=7) assert.equal(a.rank+0,book.get(canonical(m)));
      m|=1<<a.id;
      draw(b,a.id);
    }
    assert.equal(b.score[first],3);
    assert.equal(b.score[1-first],6);
  }
});

test('lessons are solvable to the exact target against best responses', () => {
  for (let i=0;i<lessons.length;i++) {
    const b=lesson(i);
    const optimum=oracle(b).value(0);
    assert.equal(b.target,(b.boxes.length+optimum)/2);
    while (!outcome(b)) draw(b,chooseEdge(b,'expert',()=>.6));
    assert.equal(b.score[0],b.target);
  }
});

test('hard-hearted handout on a chain and a loop beats greedy capture', () => {
  for (const [index,leave] of [[4,2],[6,4]]) {
    const b=lesson(index), greedy=chooseEdge(b,'normal',()=>0), a=analyze(b);
    assert.ok(a.values.get(greedy)<a.rank);
    assert.equal(components(b).find(p=>p.tips).leave,leave);
    assert.equal(draw(b,a.id).closed.length,0);
    while (b.turn===1) draw(b,chooseEdge(b,'expert',()=>0));
    assert.equal(b.score[1],leave);
    while (!outcome(b)) draw(b,chooseEdge(b,'expert',()=>0));
    assert.equal(b.score[0],b.target);
  }
});

test('on a large ending before the exact threshold, keep control over a long chain', () => {
  const b=newBoard(5);
  const walk=[5,6,7,8,9,14,13,12,11,10,15,16,17,18,19,24,23,22,21,20];
  const free=new Set([b.boxes[0].edges.find(i=>b.edges[i].cells.includes(1)),
    b.boxes[1].edges[0], b.boxes[5].edges.find(i=>b.edges[i].x===0&&b.edges[i].vertical),
    b.boxes[20].edges.find(i=>b.edges[i].x===0&&b.edges[i].vertical)]);
  walk.slice(1).forEach((c,i)=>free.add(b.boxes[c].edges.find(e=>b.edges[e].cells.includes(walk[i]))));
  for (const e of b.edges) if (!free.has(e.id)) draw(b,e.id);
  assert.ok(free.size>17);
  assert.equal(chooseEdge(b,'expert'),b.boxes[1].edges[0]);
});

test('daily replay is deterministic; illegal or duplicate moves cannot restore', () => {
  for (const date of ['2026-12-16','2026-12-17','2028-02-29']) {
    const b=daily(date);
    assert.deepEqual(b,daily(date));
    while (!outcome(b)) draw(b,chooseEdge(b,'expert',()=>0));
    assert.equal(b.score[0],b.target);
  }
  for (const data of [null,{}, {config:{mode:'daily',date:'2026-02-31'},moves:[]},
    {config:{...standard(),shape:'large'},moves:[]},{config:standard(),moves:[1,1]},
    {config:standard(),moves:[null]}, {config:{mode:'lesson',index:-1},moves:[0]}]) {
    assert.equal(restore(data,false),null);
  }
  assert.equal(restore({config:{...standard(),shape:'large'},moves:[1,2]},true).board.moves,2);
});