'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../engine.js');
const levels = require('../levels.js');
const locales = require('../locales.js');
const { solve } = require('./independent-solver.cjs');
const puzzle = islands => E.build({ islands });
const edge = (p, a, b) => p.edges.find(e => e.a === Math.min(a, b) && e.b === Math.max(a, b)).id;
function oracle(islands, pairs, values) {
  if (values.length !== pairs.length || values.some(v => !Number.isInteger(v) || v < 0 || v > 2)) return { legal: false, won: false };
  const degree = islands.map(() => 0), graph = islands.map(() => []);
  for (let i = 0; i < pairs.length; i++) {
    const [a, b] = pairs[i]; degree[a] += values[i]; degree[b] += values[i];
    if (values[i]) { graph[a].push(b); graph[b].push(a); }
  }
  let legal = degree.every((v, i) => v <= islands[i][2]);
  const orientation = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) {
    if (!values[i] || !values[j]) continue;
    const [a, b] = pairs[i].map(k => islands[k]), [c, d] = pairs[j].map(k => islands[k]);
    if (orientation(a, b, c) * orientation(a, b, d) === -1 && orientation(c, d, a) * orientation(c, d, b) === -1) legal = false;
  }
  const seen = new Set();
  function visit(a) { if (seen.has(a)) return; seen.add(a); graph[a].forEach(visit); }
  visit(0);
  return { legal, won: legal && degree.every((v, i) => v === islands[i][2]) && seen.size === islands.length };
}

test('nearest orthogonal neighbors only; islands cannot be passed through', () => {
  const p = puzzle([[0, 0, 1], [1, 0, 2], [2, 0, 1], [0, 1, 1]]);
  assert.deepEqual(p.edges.map(e => [e.a, e.b]), [[0, 1], [0, 3], [1, 2]]);
  const s = E.createSession(p);
  for (const pair of [[0, 2], [2, 3], [0, 0]]) assert.equal(E.connect(p, s, ...pair).error, 'neighbor');
  assert.deepEqual(s.values, [0, 0, 0]);
});
test('horizontal and vertical crossings are rejected, in both drawing orders', () => {
  const p = puzzle([[0, 1, 2], [2, 1, 2], [1, 0, 2], [1, 2, 2]]);
  for (const order of [[0, 1], [1, 0]]) {
    let s = E.createSession(p);
    s = E.change(p, s, order[0], 1).session;
    const blocked = E.change(p, s, order[1], 2);
    assert.equal(blocked.error, 'crossing'); assert.equal(blocked.session, s);
    s = E.change(p, s, order[0], 0).session;
    assert.equal(E.change(p, s, order[1], 2).ok, true);
  }
  assert.equal(E.analyze(p, [1, 1]).legal, false);
});
test('bridges meeting at a shared island are not crossings', () => {
  const p = puzzle([[0, 0, 2], [1, 0, 1], [0, 1, 1]]);
  let s = E.connect(p, E.createSession(p), 0, 1).session;
  const result = E.connect(p, s, 0, 2);
  assert.equal(result.ok, true); assert.equal(result.analysis.won, true);
});
test('bridge multiplicities cycle 0 → 1 → 2 → 0 and erase removes one', () => {
  const p = puzzle([[0, 0, 2], [1, 0, 3], [2, 0, 1]]), id = edge(p, 0, 1);
  let s = E.createSession(p);
  for (const expected of [1, 2, 0, 1, 2]) { s = E.connect(p, s, 0, 1).session; assert.equal(s.values[id], expected); }
  s = E.connect(p, s, 0, 1, true).session; assert.equal(s.values[id], 1);
  s = E.connect(p, s, 0, 1, true).session; assert.equal(s.values[id], 0);
  assert.equal(E.connect(p, s, 0, 1, true).error, 'unchanged');
});
test('degree counts doubles at both ends and rejects overfilling either endpoint', () => {
  const p = puzzle([[0, 0, 1], [1, 0, 2], [2, 0, 1]]);
  const s = E.connect(p, E.createSession(p), 0, 1).session;
  assert.deepEqual(E.analyze(p, s.values).degrees, [1, 1, 0]);
  assert.equal(E.connect(p, s, 0, 1).error, 'degree');
  assert.equal(E.change(p, s, 1, 2).error, 'degree');
  assert.equal(E.change(p, s, 0, 3).error, 'invalid');
  assert.equal(E.change(p, s, -1, 1).error, 'neighbor');
});
test('all degree clues satisfied in disconnected components is not a win', () => {
  const p = puzzle([[0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]]);
  let s = E.connect(p, E.createSession(p), 0, 1).session;
  s = E.connect(p, s, 2, 3).session;
  const result = E.analyze(p, s.values);
  assert.equal(result.legal, true); assert.equal(result.satisfied, 4); assert.equal(result.components, 2);
  assert.equal(result.disconnected, true); assert.equal(result.won, false);
  assert.equal(E.undo(p, s).ok, true); assert.equal(E.connect(p, s, 2, 3, true).ok, true);
});
test('connectivity without exact degrees is not enough', () => {
  const p = puzzle([[0, 0, 2], [1, 0, 3], [2, 0, 1]]);
  const result = E.analyze(p, [1, 1]);
  assert.equal(result.components, 1); assert.equal(result.won, false);
  assert.equal(E.analyze(p, [2, 1]).won, true);
});
test('winning move, immutable undo, rejected moves and restart boundaries', () => {
  const p = puzzle([[0, 0, 2], [1, 0, 3], [2, 0, 1]]);
  const initial = E.createSession(p), first = E.change(p, initial, 0, 2).session;
  const win = E.change(p, first, 1, 1);
  assert.equal(win.analysis.won, true); assert.deepEqual(initial.values, [0, 0]);
  assert.equal(E.change(p, win.session, 0, 0).error, 'finished');
  const back = E.undo(p, win.session);
  assert.equal(back.analysis.won, false); assert.deepEqual(back.session.values, first.values);
  assert.deepEqual(win.session.values, [2, 1]); assert.equal(back.session.moves, 2);
  const empty = E.undo(p, back.session).session;
  assert.deepEqual(empty.values, initial.values); assert.equal(E.undo(p, empty).error, 'empty');
  const restarted = E.createSession(p);
  assert.deepEqual(restarted, { values: [0, 0], history: [], moves: 0, hints: 0, elapsed: 0 });
});
test('invalid definitions and malformed boards fail safely', () => {
  for (const def of [null, {}, { islands: [] }, { islands: [[0, 0, 1], [0, 0, 1]] }, { islands: [[0, 0, 9], [1, 0, 1]] }]) assert.throws(() => E.build(def));
  const p = E.build(levels[0]);
  for (const values of [null, [], [NaN, 0, 0], [0.5, 0, 0], [-1, 0, 0], [3, 0, 0], ['1', 0, 0]]) { assert.equal(E.analyze(p, values).legal, false); assert.equal(E.analyze(p, values).won, false); }
});
test('restore preserves pending moves, undo and completed state without shared arrays', () => {
  const p = E.build(levels[0]);
  let s = E.createSession(p); s.elapsed = 92.4;
  const id = levels[0].solution.findIndex(v => v > 0);
  s = E.change(p, s, id, 1).session;
  const restored = E.restoreSession(p, JSON.stringify(s));
  assert.deepEqual(restored, s); assert.notEqual(restored.values, s.values);
  assert.deepEqual(E.undo(p, restored).session.values, p.edges.map(() => 0));
  while (!E.analyze(p, s.values).won) s = E.hint(p, s, levels[0].solution).session;
  const won = E.restoreSession(p, JSON.stringify(s));
  assert.equal(E.analyze(p, won.values).won, true);
  assert.equal(E.undo(p, won).analysis.won, false);
});
test('corrupt saves, versions, histories, elapsed values and indices are contained', () => {
  const p = E.build(levels[0]), fresh = E.createSession(p);
  const corrupt = ['{', null, [], {}, { ...fresh, values: [999] }, { ...fresh, elapsed: -1 }, { ...fresh, hints: 1 }, { ...fresh, history: [fresh.values, fresh.values], moves: 2 }, { ...fresh, elapsed: Infinity }, { ...fresh, moves: '2' }];
  corrupt.forEach(raw => assert.deepEqual(E.restoreSession(p, raw), fresh));
  const puzzles = levels.map(E.build);
  for (const raw of ['{broken', null, { version: 9, runs: [] }]) {
    const result = E.restoreProgress(puzzles, raw);
    assert.equal(result.current, 0); assert.equal(result.runs.length, 84); assert.equal(result.completed.length, 0);
  }
  const progress = E.restoreProgress(puzzles, { version: 1, current: 999, completed: [0, 0, -1, 90, '1'], runs: [fresh], introSeen: true });
  assert.equal(progress.current, 0); assert.deepEqual(progress.completed, [0]); assert.equal(progress.introSeen, true);
});
test('campaign resume retains separate levels and infers a saved win', () => {
  const puzzles = levels.map(E.build), progress = E.restoreProgress(puzzles, null);
  progress.current = 6;
  progress.runs[0] = { ...E.createSession(puzzles[0]), values: levels[0].solution.slice() };
  progress.runs[6] = E.hint(puzzles[6], progress.runs[6], levels[6].solution).session;
  const restored = E.restoreProgress(puzzles, JSON.stringify(progress));
  assert.equal(restored.current, 6); assert.deepEqual(restored.completed, [0]);
  assert.deepEqual(restored.runs[6], progress.runs[6]);
  assert.equal(E.undo(puzzles[6], restored.runs[6]).ok, true);
});
test('independent exhaustive rule oracle agrees on 2,187 board assignments', () => {
  const islands = [[0, 0, 2], [1, 0, 3], [2, 0, 2], [0, 1, 2], [1, 1, 3], [2, 1, 2]];
  const p = puzzle(islands), pairs = solve(islands).pairs;
  let checked = 0;
  // This board has seven legal segments, so this actually explores 2,187 assignments.
  for (let mask = 0; mask < 3 ** pairs.length; mask++) {
    let code = mask; const values = pairs.map(() => { const v = code % 3; code = Math.floor(code / 3); return v; });
    const expected = oracle(islands, pairs, values), actual = E.analyze(p, values);
    assert.equal(actual.legal, expected.legal); assert.equal(actual.won, expected.won); checked++;
  }
  assert.equal(checked, 2187);
});
test('seed 0x5eed1234: 8,400 random edits agree with independent geometry and degree rules', () => {
  let seed = 0x5eed1234;
  const random = max => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed % max; };
  for (const definition of levels) {
    const p = E.build(definition), pairs = solve(definition.islands).pairs;
    assert.deepEqual(p.edges.map(e => [e.a, e.b]), pairs);
    let state = E.createSession(p);
    for (let i = 0; i < 100; i++) {
      if (random(7) === 0) { state = E.undo(p, state).session; continue; }
      const e = random(pairs.length), value = random(3), values = state.values.slice(); values[e] = value;
      const expected = oracle(definition.islands, pairs, values), current = oracle(definition.islands, pairs, state.values);
      const result = E.change(p, state, e, value);
      assert.equal(result.ok, expected.legal && !current.won && value !== state.values[e]);
      if (result.ok) { assert.equal(result.analysis.won, expected.won); state = result.session; }
      else assert.equal(result.session, state);
      assert.equal(oracle(definition.islands, pairs, state.values).legal, true);
    }
  }
});
test('hint repairs wrong bridges first and always reaches a valid victory', () => {
  let repairs = 0;
  for (const def of levels) {
    const p = E.build(def); let s = E.createSession(p);
    for (let e = 0; e < p.edges.length; e++) {
      if (def.solution[e] < 2) {
        const wrong = E.change(p, s, e, def.solution[e] + 1);
        if (wrong.ok) { s = wrong.session; break; }
      }
    }
    let steps = 0;
    while (!E.analyze(p, s.values).won) {
      const result = E.hint(p, s, def.solution);
      assert.equal(result.ok, true); if (result.repaired) repairs++;
      assert.equal(result.session.hints, s.hints + 1); s = result.session;
      assert.ok(++steps <= p.edges.length + 1);
    }
    assert.deepEqual(s.values, def.solution);
    assert.equal(E.hint(p, s, def.solution).error, 'finished');
  }
  assert.ok(repairs > 10);
});
test('all 84 published puzzles are independently solvable and unique', async t => {
  assert.equal(levels.length, 84); assert.equal(new Set(levels.map(l => l.id)).size, 84);
  for (const [i, def] of levels.entries()) await t.test(`chart ${i + 1}: ${def.islands.length} islands, exactly one solution`, () => {
    const independent = solve(def.islands, 2), p = E.build(def);
    assert.equal(independent.solutions.length, 1);
    assert.deepEqual(independent.solutions[0], def.solution);
    assert.equal(E.analyze(p, independent.solutions[0]).won, true);
    assert.equal(def.tier, Math.floor(i / 6));
    if (i) assert.ok(def.islands.length >= levels[i - 1].islands.length);
  });
});
test('fourteen complete dictionaries preserve every interpolation and static binding', () => {
  const expected = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];
  assert.deepEqual(Object.keys(locales).sort(), expected.sort());
  const keys = Object.keys(locales.en).sort();
  const slots = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const [lang, dictionary] of Object.entries(locales)) {
    assert.deepEqual(Object.keys(dictionary).sort(), keys, lang);
    for (const key of keys) { assert.ok(dictionary[key].trim().length, `${lang}.${key}`); assert.deepEqual(slots(dictionary[key]), slots(locales.en[key]), `${lang}.${key}`); }
  }
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  for (const match of html.matchAll(/data-i18n(?:-label|-title)?="pencil-bridges\.([\w]+)"/g)) assert.ok(locales.en[match[1]], match[1]);
  assert.match(html, /src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/);
  assert.match(html, /src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/);
});

test('84 charts and 42 daily puzzles: two independent searches, exact teaching steps, low-link check', () => {
  assert.equal(levels.daily.length,42);
  const all=levels.concat(levels.daily), coverage={};
  assert.equal(new Set(all.map(l=>JSON.stringify(l.islands))).size,126);
  for (const def of all) {
    const independent=solve(def.islands,2), p=E.build(def), checked=E.inspect(p);
    assert.deepEqual(independent.solutions,[def.solution]);
    assert.equal(checked.stopped,false);
    assert.deepEqual(checked.solutions,independent.solutions);
    const v=p.edges.map(()=>0);
    for (let step=0;!E.analyze(p,v).won;step++) {
      assert.ok(step<p.edges.length*2);
      const info=E.survey(p,v), clue=E.teach(p,v,def.solution);
      assert.deepEqual(info.stranded,[]); assert.equal(info.shortage,-1);
      assert.ok(info.forced.every(j=>def.solution[j]>0));
      assert.ok(clue.target>v[clue.id] && clue.target<=def.solution[clue.id]);
      coverage[clue.rule]=(coverage[clue.rule]||0)+1;
      if (clue.rule==='seal' || clue.rule==='lack') {
        const probe=v.slice(); probe[clue.blocked]++;
        const counter=E.survey(p,probe);
        assert.ok(clue.rule==='seal'?counter.stranded.length:counter.shortage>=0);
      }
      v[clue.id]=clue.target;
    }
    const full=E.network(p,v);
    p.edges.forEach(({id})=>{
      const trial=v.slice(); trial[id]=0;
      assert.equal(full.cuts.includes(id),E.analyze(p,trial).components>1);
    });
  }
  for (const k of ['capacity','cut','seal','trial']) assert.ok(coverage[k]);
  console.log('teaching decisions',coverage);
});

test('editor classifies none, several, one, incomplete search and 500 small random maps',()=>{
  const square=[[0,0,2],[2,0,2],[0,2,2],[2,2,2]];
  assert.equal(E.inspect(puzzle(square)).solutions.length,1);
  assert.equal(E.inspect(puzzle(square.map(([x,y])=>[x,y,3]))).solutions.length,2);
  assert.equal(E.inspect(puzzle([[0,0,1],[2,0,2]])).solutions.length,0);
  assert.equal(E.inspect(puzzle(square),undefined,undefined,0).stopped,true);
  let seed=49037;
  for(let k=0;k<500;k++){
    const arr=Array.from({length:9},(_,i)=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return [i%3,Math.floor(i/3),1+((seed>>>8)%4)];
    });
    const check=E.inspect(puzzle(arr)), other=solve(arr,2);
    assert.equal(check.stopped,false);assert.equal(check.solutions.length,other.solutions.length);
    if(other.solutions.length===1) assert.deepEqual(check.solutions,other.solutions);
  }
});
