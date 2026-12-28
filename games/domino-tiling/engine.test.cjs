'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const S = require('./storage.js');
const levels = require('./levels.js');
const messages = require('./translations.js');
const tiny = { id:'hand-example', max:1, rows:2, cols:3, grid:[0, 0, 0, 1, 1, 1] };
const correct = [[0, 1], [2, 5], [3, 4]];

// Independent verifier: scan the first unused square, then try geometric neighbors.
// This intentionally does not use engine adjacency, pair normalization, or its MRV constraints.
function independentSolutions(p, joins = [], walls = [], limit = 2) {
  const covered = new Set(), kinds = new Set(), selected = [], answers = [];
  const kind = (a, b) => [p.grid[a], p.grid[b]].sort((x, y) => x - y).join('/');
  const barrier = (a, b) => walls.some(e => e.includes(a) && e.includes(b));
  for (const [a, b] of joins) {
    if (covered.has(a) || covered.has(b) || kinds.has(kind(a, b)) || barrier(a, b)) return [];
    covered.add(a); covered.add(b); kinds.add(kind(a, b)); selected.push([a, b]);
  }
  function visit() {
    if (answers.length >= limit) return;
    let a = 0; while (covered.has(a)) a++;
    if (a === p.grid.length) { answers.push(selected.map(e => e.slice())); return; }
    const r = Math.floor(a / p.cols), c = a % p.cols;
    for (const [rr, cc] of [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]]) {
      if (rr < 0 || rr >= p.rows || cc < 0 || cc >= p.cols) continue;
      const b = rr * p.cols + cc, k = kind(a, b);
      if (covered.has(b) || kinds.has(k) || barrier(a, b)) continue;
      covered.add(a); covered.add(b); kinds.add(k); selected.push([a, b]);
      visit();
      selected.pop(); kinds.delete(k); covered.delete(a); covered.delete(b);
    }
  }
  visit(); return answers;
}
function seeded(seed) { return () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }; }
const canonical = solution => solution.map(e => e.slice().sort((a, b) => a - b).join(':')).sort();

test('unordered domino normalization is symmetric, distinct and rejects invalid pips', () => {
  const seen = new Set();
  for (let a = 0; a <= 8; a++) for (let b = a; b <= 8; b++) {
    assert.equal(E.pairKey(a, b), E.pairKey(b, a)); seen.add(E.pairKey(a, b));
  }
  assert.equal(seen.size, 45);
  for (const value of [-1, .2, NaN, Infinity, '1', null]) assert.throws(() => E.pairKey(value, 1));
  assert.deepEqual(E.allPairs(2), ['0-0', '0-1', '0-2', '1-1', '1-2', '2-2']);
});
test('hand-worked victory requires all cells and all combinations exactly once', () => {
  assert.equal(E.analyze(tiny, correct).complete, true);
  const repeated = E.analyze(tiny, [[0, 3], [1, 4], [2, 5]]);
  assert.equal(repeated.complete, false); assert.deepEqual(repeated.uncovered, []);
  assert.deepEqual(repeated.duplicates, ['0-1']); assert.deepEqual(repeated.missing, ['0-0', '1-1']);
});
test('missing cells, overlapping cells, diagonal and wrapped edges cannot win', () => {
  assert.deepEqual(E.analyze(tiny, correct.slice(0, 2)).uncovered, [3, 4]);
  assert.ok(E.analyze(tiny, [[0, 1], [1, 2]]).errors.includes('overlap'));
  for (const edge of [[2, 3], [0, 4], [-1, 0], [0, 6], [1, 1]]) {
    assert.equal(E.adjacent(tiny, ...edge), false); assert.equal(E.analyze(tiny, [edge]).valid, false);
  }
});
test('joining is immutable, toggles in either order, and refuses occupied cells', () => {
  const initial = E.createState(tiny), original = JSON.stringify(initial);
  const first = E.act(tiny, initial, { type:'join', a:0, b:1 });
  assert.equal(JSON.stringify(initial), original); assert.equal(first.changed, true);
  assert.equal(E.act(tiny, first.state, { type:'join', a:1, b:2 }).reason, 'occupied');
  assert.equal(E.act(tiny, first.state, { type:'join', a:0, b:4 }).reason, 'adjacent');
  assert.deepEqual(E.act(tiny, first.state, { type:'join', a:1, b:0 }).state.joins, []);
});
test('boundary/connection replacement is one undoable action', () => {
  let state = E.act(tiny, E.createState(tiny), { type:'join', a:0, b:1 }).state;
  state = E.act(tiny, state, { type:'wall', a:1, b:0 }).state;
  assert.deepEqual(state.walls, [[0, 1]]); assert.deepEqual(state.joins, []);
  const undo = E.act(tiny, state, { type:'undo' }).state;
  assert.deepEqual(undo.walls, []); assert.deepEqual(undo.joins, [[0, 1]]);
  const replacement = E.act(tiny, state, { type:'join', a:0, b:1 }).state;
  assert.deepEqual(replacement.walls, []); assert.deepEqual(replacement.joins, [[0, 1]]);
  assert.deepEqual(E.act(tiny, state, { type:'wall', a:0, b:1 }).state.walls, []);
});
test('a completed board can be undone and completed again; restart resets all run data', () => {
  let state = E.createState(tiny);
  for (const [a, b] of correct) state = E.act(tiny, state, { type:'join', a, b }).state;
  assert.equal(E.analyze(tiny, state.joins).complete, true);
  assert.equal(E.act(tiny, state, { type:'join', a:0, b:1 }).reason, 'complete');
  assert.equal(E.act(tiny, state, { type:'hint' }).reason, 'complete');
  state = E.act(tiny, state, { type:'undo' }).state;
  assert.equal(E.analyze(tiny, state.joins).complete, false);
  state = E.act(tiny, state, { type:'join', a:3, b:4 }).state;
  assert.equal(E.analyze(tiny, E.restore(tiny, E.saveString(state)).joins).complete, true);
  assert.deepEqual(E.act(tiny, state, { type:'restart' }).state, E.createState(tiny));
});
test('hints respect existing marks and are undoable without refunding their star cost', () => {
  const p = levels[4]; let state = E.createState(p);
  const [a, b] = p.solution[0]; state = E.act(p, state, { type:'join', a, b }).state;
  const solutionKeys = new Set(p.solution.map(e => E.edgeKey(...e)));
  let wall;
  for (let x = 0; x < p.grid.length && !wall; x++) for (let y = x + 1; y < p.grid.length; y++) {
    if (E.adjacent(p, x, y) && !solutionKeys.has(E.edgeKey(x, y))) { wall = [x, y]; break; }
  }
  state = E.act(p, state, { type:'wall', a:wall[0], b:wall[1] }).state;
  const before = JSON.stringify(state), hint = E.act(p, state, { type:'hint' });
  assert.equal(hint.changed, true); assert.equal(JSON.stringify(state), before);
  assert.equal(hint.state.hints, 1); assert.deepEqual(hint.state.walls, state.walls);
  assert.equal(independentSolutions(p, hint.state.joins, hint.state.walls, 1).length, 1);
  const undo = E.act(p, hint.state, { type:'undo' }).state;
  assert.equal(undo.hints, 1); assert.deepEqual(undo.joins, state.joins);
});
test('incorrect boundaries and duplicate dominoes are recoverable contradictions', () => {
  const p = levels[0], [a, b] = p.solution[0];
  const state = E.act(p, E.createState(p), { type:'wall', a, b }).state;
  assert.equal(E.solve(p, { walls:state.walls }).solutions.length, 0);
  assert.equal(E.act(p, state, { type:'hint' }).reason, 'contradiction');
  assert.equal(E.solve(p, { walls:E.act(p, state, { type:'undo' }).state.walls }).solutions.length, 1);
  let duplicated = E.createState(tiny);
  for (const [a, b] of [[0, 3], [1, 4]]) duplicated = E.act(tiny, duplicated, { type:'join', a, b }).state;
  assert.equal(E.act(tiny, duplicated, { type:'hint' }).reason, 'contradiction');
  assert.deepEqual(E.restore(tiny, E.saveString(duplicated)).joins, duplicated.joins);
});
test('60 distinct levels have correct inventory, an independently verified unique solution, and a playable win', () => {
  assert.equal(levels.length, 60); assert.equal(new Set(levels.map(p => p.id)).size, 60);
  assert.equal(new Set(levels.map(p => p.grid.join(','))).size, 60);
  for (const max of [2, 3, 4]) assert.equal(levels.filter(p => p.max === max).length, [8,11,41][max-2]);
  for (const p of levels) {
    assert.equal(E.validPuzzle(p), true);
    for (let value = 0; value <= p.max; value++) assert.equal(p.grid.filter(n => n === value).length, p.max + 2);
    const independent = independentSolutions(p), result = E.solve(p);
    assert.equal(independent.length, 1, p.id); assert.equal(result.exhausted, false);
    assert.deepEqual(canonical(result.solutions[0]), canonical(independent[0]), p.id);
    assert.deepEqual(canonical(p.solution), canonical(independent[0]), p.id);
    let state = E.createState(p);
    for (const [a, b] of independent[0]) state = E.act(p, state, { type:'join', a, b }).state;
    assert.equal(E.analyze(p, state.joins).complete, true, p.id);
    assert.equal(E.analyze(p, E.act(p, state, { type:'undo' }).state.joins).complete, false);
  }
});
test('seed 0xc0ffee: exact-cover solver agrees with independent search on 120 shuffled balanced grids', () => {
  const random = seeded(0xc0ffee);
  for (let trial = 0; trial < 120; trial++) {
    const max = 2 + trial % 3, grid = [];
    for (let v = 0; v <= max; v++) for (let k = 0; k < max + 2; k++) grid.push(v);
    for (let i = grid.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [grid[i], grid[j]] = [grid[j], grid[i]]; }
    const p = { id:`random-${trial}`, max, rows:max + 1, cols:max + 2, grid };
    const expected = independentSolutions(p), result = E.solve(p);
    assert.equal(result.exhausted, false, p.id); assert.equal(result.solutions.length, expected.length, p.id);
    for (const solution of result.solutions) assert.equal(E.analyze(p, solution).complete, true, p.id);
  }
});
test('seed 0x182430: 6000 random actions preserve geometry, disjoint coverage and save/undo fidelity', () => {
  const random = seeded(0x182430);
  for (const p of levels) {
    let state = E.createState(p);
    for (let k = 0; k < 100; k++) {
      const a = Math.floor(random() * p.grid.length), b = a + (random() < .5 ? 1 : p.cols);
      const type = ['join', 'wall', 'undo', 'restart'][Math.floor(random() * 4)];
      const previous = JSON.stringify(state);
      const result = E.act(p, state, { type, a, b });
      assert.equal(JSON.stringify(state), previous);
      state = result.state;
      const covered = state.joins.flat(); assert.equal(new Set(covered).size, covered.length);
      for (const [x, y] of [...state.joins, ...state.walls]) {
        const distance = Math.abs(Math.floor(x / p.cols) - Math.floor(y / p.cols)) + Math.abs(x % p.cols - y % p.cols);
        assert.equal(distance, 1);
      }
      assert.deepEqual(E.restore(p, E.saveString(state)), state);
    }
  }
});
test('save/resume preserves borders, undo history and time without sharing mutable arrays', () => {
  let state = E.act(tiny, E.createState(tiny), { type:'join', a:0, b:1 }).state;
  state = E.act(tiny, state, { type:'wall', a:1, b:2 }).state; state.seconds = 91;
  const restored = E.restore(tiny, E.saveString(state)); assert.deepEqual(restored, state);
  assert.deepEqual(E.act(tiny, restored, { type:'undo' }).state.walls, []);
  restored.joins[0][0] = 5; assert.equal(state.joins[0][0], 0);
});
test('malformed, wrong-level, oversized, invalid-geometry and invalid-history saves reset safely', () => {
  const base = E.createState(tiny);
  const corrupt = ['{', 'null', '[]', { ...base, puzzleId:'wrong' }, { ...base, version:2 },
    { ...base, joins:[[0, 1], [1, 2]] }, { ...base, joins:[[2, 3]] }, { ...base, walls:[[0, 1], [1, 0]] },
    { ...base, joins:[[0, 1]], walls:[[0, 1]] }, { ...base, seconds:-1 }, { ...base, moves:Infinity },
    { ...base, hints:'0' }, { ...base, history:[null] }, { ...base, history:Array(201).fill({ joins:[], walls:[] }) }];
  for (const value of corrupt) assert.deepEqual(E.restore(tiny, value), base);
});
test('undo is bounded and a no-op at the start; restart has no stale history', () => {
  let state = E.createState(tiny); assert.equal(E.act(tiny, state, { type:'undo' }).changed, false);
  for (let k = 0; k < 210; k++) state = E.act(tiny, state, { type:'wall', a:0, b:1 }).state;
  assert.equal(state.history.length, 200); assert.deepEqual(E.restore(tiny, state), state);
  for (let k = 0; k < 200; k++) state = E.act(tiny, state, { type:'undo' }).state;
  assert.equal(E.act(tiny, state, { type:'undo' }).changed, false);
  assert.deepEqual(E.act(tiny, state, { type:'restart' }).state, E.createState(tiny));
});
test('storage disabled, read denied and quota exhaustion never stop play', () => {
  const throwing = () => { throw new Error('blocked'); };
  for (const storage of [null, { getItem:throwing, setItem:throwing }, { getItem:() => null, setItem:throwing }]) {
    const persistence = S.create(storage, levels), archive = persistence.load();
    archive.states[levels[0].id] = E.act(levels[0], E.createState(levels[0]), { type:'hint' }).state;
    assert.equal(persistence.save(archive), false); assert.equal(persistence.available, false);
    assert.equal(archive.states[levels[0].id].joins.length, 1);
  }
});
test('archive safely recovers corruption and preserves separate level progress', () => {
  for (const raw of ['{broken', null, '[]', '{"version":99}']) assert.deepEqual(S.parse(raw, levels), S.blank());
  const p = levels[0], q = levels[1], archive = S.blank(); archive.current = 1;
  archive.states[p.id] = E.act(p, E.createState(p), { type:'hint' }).state;
  archive.states[q.id] = E.act(q, E.createState(q), { type:'wall', a:0, b:1 }).state;
  archive.stars[p.id] = 3;
  let serialized; const persistence = S.create({ getItem:() => serialized, setItem:(_key, value) => { serialized = value; } }, levels);
  assert.equal(persistence.save(archive), true); assert.deepEqual(persistence.load(), archive);
  const malformed = { ...archive, current:70, stars:{ [p.id]:99 }, states:{ [p.id]:{ wrong:true } } };
  const repaired = S.parse(malformed, levels); assert.equal(repaired.current, 0); assert.deepEqual(repaired.stars, {});
  assert.deepEqual(repaired.states[p.id], E.createState(p));
});
test('all fourteen translations have complete keys and matching replacement tokens', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const keys = Object.keys(messages.en).sort();
  const tokens = text => (text.match(/\{\w+\}/g) || []).sort();
  for (const [locale, entries] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(entries).sort(), keys, locale);
    for (const key of keys) { assert.ok(entries[key].trim(), `${locale}.${key}`); assert.deepEqual(tokens(entries[key]), tokens(messages.en[key]), `${locale}.${key}`); }
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const match of html.matchAll(/data-i18n(?:-label|-title)?="domino\.([^"]+)"/g)) assert.ok(messages.en[match[1]], match[1]);
  assert.match(html, /\.\.\/\.\.\/i18n\.js/); assert.match(html, /\.\.\/\.\.\/analytics\.js/);
});

test('first 24 positions, IDs, order and stored answers match the legacy release', () => {
  const digest=require('node:crypto').createHash('sha256').update(JSON.stringify(levels.slice(0,24))).digest('hex');
  assert.equal(digest,'1651f2da54d2a46dd2069316efd645b9a4c591130b0d2580204da827423b9071');
});
test('all 48 daily bases and 366 local dates have one independent solution',()=>{
  assert.equal(levels.daily.length,48);
  const recent=[];
  for (let i=0;i<366;i++) {
    const p=E.daily(levels.daily,new Date(2026,0,i+1,0,1));
    assert.deepEqual(p,E.daily(levels.daily,new Date(2026,0,i+1,23,59)));
    assert.ok(!recent.includes(p.grid.join('')));
    recent.push(p.grid.join('')); if(recent.length>=48) recent.shift();
    const sols=independentSolutions(p);
    assert.equal(sols.length,1);
    assert.deepEqual(canonical(p.solution),canonical(sols[0]));
  }
});
test('notebook, fork witnesses and reviews agree with independent solutions for the whole pool',()=>{
  const types={};
  for(const p of [...levels,...levels.daily]){
    const proof=E.walkthrough(p);
    assert.equal(proof.length,p.solution.length);
    const answer=independentSolutions(p);
    assert.equal(answer.length,1);
    assert.deepEqual(canonical(answer[0]),canonical(proof.at(-1).joins));
    let joins=[];
    for(const step of proof){
      const n=E.notebook(p,{joins});
      types[step.reason]=(types[step.reason]||0)+1;
      if(step.reason==='onlyPair') assert.deepEqual(n.pairs[step.pair],[step.edge]);
      if(step.reason==='onlyCell') assert.deepEqual(n.cells[step.cell],[step.edge]);
      if(step.other){
        const bad=[...joins,step.other];
        assert.equal(independentSolutions(p,bad).length,0);
        const m=E.notebook(p,{joins:bad});
        if(step.reason==='noPair') assert.ok(m.missing.includes(step.pair) && !m.pairs[step.pair].length);
        if(step.reason==='noCell') assert.ok(m.uncovered.includes(step.cell) && !m.cells[step.cell].length);
      }
      joins=step.joins;
    }
  }
  console.log('Proof steps:',types);
  for(const type of ['onlyPair','onlyCell','branch','noPair','noCell']) assert.ok(types[type]);
});
test('trial and paid reveal survive saves, rolling back preserves cost and is undoable',()=>{
  const p=levels[0];
  let state=E.act(p,E.createState(p),{type:'trial'}).state;
  const revealed=E.act(p,state,{type:'reveal'}).state;
  assert.equal(revealed.hints,1);assert.deepEqual(revealed.joins,[]);
  state=E.act(p,revealed,{type:'join',a:0,b:4}).state;
  assert.deepEqual(E.restore(p,E.saveString(state)),state);
  const restored=E.act(p,state,{type:'rollback'}).state;
  assert.deepEqual(restored.joins,[]);assert.equal(restored.hints,1);
  assert.deepEqual(E.act(p,restored,{type:'undo'}).state.joins,state.joins);
  assert.ok(!E.restore(p,{...state,trial:{joins:[[0,10]],walls:[]}}).trial);
  assert.equal(E.deduction(p,{joins:[[0,1]],walls:[]}).reason,'badTile');
  assert.equal(E.deduction(p,{joins:[],walls:[[0,4]]}).reason,'badWall');
});


test('every deep branch in the published walkthroughs has a checkable chain of forced moves',()=>{
  let proofs=0,steps=0;
  for (const p of [...levels,...levels.daily]) for(const step of E.walkthrough(p)){
    if(step.reason!=='branch')continue;
    proofs++;
    const frames=step.frames;
    assert.deepEqual(frames[0].joins,[...step.joins.slice(0,-1),step.other]);
    for(let i=1;i<frames.length-1;i++){
      const n=E.notebook(p,frames[i-1]), frame=frames[i];
      assert.deepEqual(frame.reason==='onlyCell'?n.cells[frame.cell]:n.pairs[frame.pair],[frame.edge]);
      assert.deepEqual(frame.joins,[...frames[i-1].joins,frame.edge]);steps++;
    }
    const last=frames.at(-1), n=E.notebook(p,last);
    assert.ok(last.reason==='noCell'? n.uncovered.includes(last.cell)&&!n.cells[last.cell].length :
      n.missing.includes(last.pair)&&!n.pairs[last.pair].length);
  }
  console.log({proofs,steps});
  assert.ok(proofs>0 && steps>=proofs);
});
