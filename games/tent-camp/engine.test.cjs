'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const levels = require('./levels.js');
const messages = require('./i18n.js');
const cellsFor = (p, tents, grasses = []) => Array.from({ length: p.size ** 2 }, (_, i) => tents.includes(i) ? 1 : grasses.includes(i) ? 2 : 0);
const normalized = solutions => solutions.map(a => a.slice().sort((x, y) => x - y).join(',')).sort();

// Independent oracle: assign one location per TREE, not row patterns per board.
// No engine predicates, matching code, or stored solutions are used here.
function oracle(p, marks = Array(p.size ** 2).fill(0), limit = 10000, hits = []) {
  const n = p.size, occupiedTrees = new Set(p.trees), layouts = new Map();
  const candidates = p.trees.map(tree => Array.from({ length: n * n }, (_, i) => i).filter(i => {
    const dr = Math.abs(Math.floor(tree / n) - Math.floor(i / n)), dc = Math.abs(tree % n - i % n);
    return dr + dc === 1 && !occupiedTrees.has(i) && marks[i] !== 2;
  }));
  const placed = [], assigned = new Set(), rows = Array(n).fill(0), cols = Array(n).fill(0);
  function choices(treeIndex) {
    return candidates[treeIndex].filter(i => rows[Math.floor(i / n)] < p.rows[Math.floor(i / n)] && cols[i % n] < p.cols[i % n] && placed.every(j => Math.abs(Math.floor(i / n) - Math.floor(j / n)) > 1 || Math.abs(i % n - j % n) > 1));
  }
  function visit() {
    if (layouts.size >= limit) return;
    if (assigned.size === p.trees.length) {
      if (rows.some((v, i) => v !== p.rows[i]) || cols.some((v, i) => v !== p.cols[i]) || marks.some((v, i) => v === 1 && !placed.includes(i))) return;
      const layout = placed.slice().sort((a, b) => a - b); layouts.set(layout.join(','), layout); hits.push(layout); return;
    }
    let next = -1, available = null;
    for (let t = 0; t < p.trees.length; t++) {
      if (assigned.has(t)) continue;
      const options = choices(t);
      if (!options.length) return;
      if (available === null || options.length < available.length) { next = t; available = options; }
    }
    assigned.add(next);
    for (const i of available) { placed.push(i); rows[Math.floor(i / n)]++; cols[i % n]++; visit(); placed.pop(); rows[Math.floor(i / n)]--; cols[i % n]--; }
    assigned.delete(next);
  }
  visit(); return Array.from(layouts.values());
}

test('every supplied level has a valid schema and a unique identity', () => {
  assert.equal(levels.length, 60); assert.equal(new Set(levels.map(p => p.id)).size, 60);
  for (const p of levels) assert.equal(E.assertPuzzle(p), true);
  assert.deepEqual(levels.map(p => p.size), [5, 6, 7, 8, 7, 7, 8, 8, 8, 8].flatMap(n => Array(6).fill(n)));
});
for (const [i, puzzle] of levels.entries()) {
  test('independent tree-assignment solver proves level ' + (i + 1) + ' has exactly one layout', () => {
    const expected = oracle(puzzle, undefined, 2), actual = E.solve(puzzle, { limit: 2 }).solutions;
    assert.equal(expected.length, 1); assert.deepEqual(normalized(actual), normalized(expected));
    assert.deepEqual(normalized([puzzle.solution]), normalized(expected));
    assert.equal(E.evaluate(puzzle, cellsFor(puzzle, expected[0])).complete, true);
  });
}
test('mere adjacency cannot substitute for a one-to-one tree/tent matching', () => {
  const p = { id: 'hall', size: 5, trees: [1, 19, 23], rows: [2, 0, 0, 0, 1], cols: [1, 0, 1, 0, 1] }, tents = [0, 2, 24];
  assert.ok(tents.every(i => p.trees.some(j => E.adjacent(i, j, 5))));
  assert.ok(p.trees.every(j => tents.some(i => E.adjacent(i, j, 5))));
  const result = E.evaluate(p, cellsFor(p, tents));
  assert.deepEqual(result.rows, p.rows); assert.deepEqual(result.cols, p.cols);
  assert.equal(result.matching.count, 2); assert.equal(result.complete, false);
  assert.deepEqual(result.errors.map(e => e.code), ['matching']);
});
test('matching reassigns an earlier tent rather than using a greedy tree choice', () => {
  const p = { id: 'augment', size: 3, trees: [1, 3], rows: [2, 0, 0], cols: [1, 0, 1] };
  const result = E.evaluate(p, cellsFor(p, [0, 2]));
  assert.equal(result.complete, true); assert.equal(result.matching.count, 2);
  assert.ok(result.matching.pairs.some(p => p.tree === 3 && p.tent === 0));
});
test('diagonally touching tents fail even with correct quotas and matching', () => {
  const p = { id: 'diagonal', size: 3, trees: [1, 7], rows: [1, 1, 0], cols: [1, 1, 0] };
  const result = E.evaluate(p, cellsFor(p, [0, 4]));
  assert.equal(result.matching.count, 2); assert.equal(result.complete, false); assert.ok(result.errors.some(e => e.code === 'touch'));
});
test('horizontal contact, row wrapping, and boundary adjacency are handled', () => {
  assert.equal(E.touching(0, 1, 3), true); assert.equal(E.touching(2, 3, 3), false);
  assert.equal(E.adjacent(2, 3, 3), false); assert.deepEqual(E.neighbors(0, 3), [3, 1]);
});
test('column quotas are mandatory even when tents pair and do not touch', () => {
  const p = { id: 'quotas', size: 3, trees: [1, 7], rows: [1, 0, 1], cols: [1, 0, 1] };
  const result = E.evaluate(p, cellsFor(p, [0, 6]));
  assert.equal(result.matching.count, 2); assert.equal(result.complete, false); assert.ok(result.errors.some(e => e.code === 'colOver'));
});
test('row quotas reject an otherwise valid arrangement', () => {
  const p = { id: 'rows', size: 3, trees: [1, 7], rows: [2, 0, 0], cols: [1, 0, 1] };
  const result = E.evaluate(p, cellsFor(p, [0, 8]));
  assert.equal(result.complete, false); assert.ok(result.errors.some(e => e.code === 'rowOver'));
});
test('a tent without an orthogonal tree is rejected', () => {
  const p = { id: 'orphan', size: 3, trees: [0], rows: [0, 0, 1], cols: [0, 0, 1] };
  assert.ok(E.evaluate(p, cellsFor(p, [8])).errors.some(e => e.code === 'orphan'));
});
test('zero quota, missing tent, and grass are not completion', () => {
  const p = levels[0]; assert.equal(E.evaluate(p, Array(p.size ** 2).fill(0)).complete, false);
  assert.equal(E.evaluate(p, cellsFor(p, p.solution.slice(1))).complete, false);
  const grass = Array.from({ length: p.size ** 2 }, (_, i) => i).filter(i => !p.trees.includes(i) && !p.solution.includes(i));
  assert.equal(E.evaluate(p, cellsFor(p, p.solution, grass)).complete, true);
});
test('marking a solution square as grass removes all solutions; clearing it restores one', () => {
  const p = levels[0], cells = cellsFor(p, [], [p.solution[0]]);
  assert.equal(E.solve(p, { cells }).solutions.length, 0); assert.equal(oracle(p, cells).length, 0);
  cells[p.solution[0]] = 0; assert.equal(E.solve(p, { cells }).solutions.length, 1);
});
test('invalid puzzle schemas and invalid cell values cannot silently pass', () => {
  assert.throws(() => E.assertPuzzle({ ...levels[0], trees: [1, 1] }));
  assert.throws(() => E.assertPuzzle({ ...levels[0], rows: [1] }));
  assert.throws(() => E.evaluate(levels[0], []));
  const cells = E.createState(levels[0]).cells; cells[levels[0].trees[0]] = 1;
  assert.throws(() => E.evaluate(levels[0], cells));
});

test('seeded random oracle comparison covers solvable and impossible boards plus partial marks', () => {
  let seed = 0x14badc0d, solvable = 0, impossible = 0;
  const rnd = n => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed % n; };
  // Use the high bits for sampling so LCG low-bit cycles do not bias positions.
  const random = n => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor((seed / 4294967296) * n); };
  for (let trial = 0; trial < 240; trial++) {
    const n = trial % 2 ? 4 : 3, count = 1 + random(3), pool = Array.from({ length: n * n }, (_, i) => i);
    const take = array => array.splice(random(array.length), 1)[0];
    const trees = Array.from({ length: count }, () => take(pool));
    let quotaCells, rows, cols;
    do {
      const available = Array.from({ length: n * n }, (_, i) => i); quotaCells = Array.from({ length: count }, () => take(available)); rows = Array(n).fill(0); cols = Array(n).fill(0);
      quotaCells.forEach(i => { rows[Math.floor(i / n)]++; cols[i % n]++; });
    } while ([...rows, ...cols].some(x => x > Math.ceil(n / 2)));
    const p = { id: 'random-' + trial, size: n, trees, rows, cols }, cells = Array(n * n).fill(0);
    if (trial % 3 === 0) for (let j = 0; j < 2; j++) { const i = pool[random(pool.length)]; cells[i] = 1 + random(2); }
    const expected = oracle(p, cells), actual = E.solve(p, { cells, limit: 10000 }).solutions;
    assert.deepEqual(normalized(actual), normalized(expected), 'seed 0x14badc0d trial ' + trial);
    if (expected.length) solvable++; else impossible++;
  }
  assert.ok(solvable > 10 && impossible > 10, { solvable, impossible });
});
test('seeded edits to known solutions agree with an independent full-board validator', () => {
  let seed = 9714;
  const rand = n => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return Math.floor(seed / 4294967296 * n); };
  for (let trial = 0; trial < 300; trial++) {
    const p = levels[trial % levels.length], cells = cellsFor(p, p.solution);
    for (let edit = 0; edit < trial % 5; edit++) { const i = rand(cells.length); if (!p.trees.includes(i)) cells[i] = rand(3); }
    const wanted = cells.flatMap((v, i) => v === 1 ? [i] : []);
    const independent = wanted.length === p.trees.length && oracle(p, cells, 1).some(solution => normalized([solution])[0] === normalized([wanted])[0]);
    assert.equal(E.evaluate(p, cells).complete, independent, 'seed 9714 trial ' + trial);
  }
});
test('moves are immutable, duplicate marks are no-ops, and trees cannot be changed', () => {
  const p = levels[0], initial = E.createState(p), i = p.solution[0];
  const next = E.mark(p, initial, i, E.TENT);
  assert.equal(initial.cells[i], 0); assert.equal(initial.history.length, 0); assert.equal(next.moves, 1);
  assert.strictEqual(E.mark(p, next, i, E.TENT), next); assert.strictEqual(E.mark(p, next, p.trees[0], E.TENT), next);
  assert.strictEqual(E.mark(p, next, -1, E.TENT), next); assert.strictEqual(E.mark(p, next, cellsFor(p, []).length, 2), next);
});
test('win is immediate; further marks stop; undo leaves victory and permits solving again', () => {
  const p = levels[0]; let state = E.createState(p);
  for (const i of p.solution) state = E.mark(p, state, i, E.TENT);
  assert.equal(state.won, true); assert.strictEqual(E.mark(p, state, p.solution[0], E.EMPTY), state);
  state = E.undo(p, state); assert.equal(state.won, false); assert.equal(state.moves, p.solution.length - 1);
  state = E.mark(p, state, p.solution.at(-1), E.TENT); assert.equal(state.won, true);
});
test('undo on empty history is safe and a restart clears marks, history, time and hints', () => {
  const p = levels[0], clean = E.createState(p); assert.strictEqual(E.undo(p, clean), clean);
  let state = E.hint(p, { ...clean, elapsed: 42 }).state; assert.equal(state.hints, 1);
  state = E.createState(p); assert.deepEqual(state, clean);
});
test('hints repair incorrect grass, are undoable, and eventually win all 60 puzzles', () => {
  const p = levels[0], wrong = E.mark(p, E.createState(p), p.solution[0], E.GRASS), corrected = E.hint(p, wrong);
  assert.equal(corrected.kind, 'repair'); assert.equal(corrected.state.cells[p.solution[0]], E.TENT);
  assert.deepEqual(E.undo(p, corrected.state).cells, wrong.cells);
  for (const puzzle of levels) {
    let state = E.createState(puzzle), safety = 0;
    while (!state.won && safety++ < puzzle.size ** 2 + 1) state = E.hint(puzzle, state).state;
    assert.equal(state.won, true); assert.ok(state.hints > 0);
    assert.strictEqual(E.hint(puzzle, state).state, state);
  }
});
test('undo history is bounded without corrupting newer moves', () => {
  const p = levels[0], i = p.solution[0]; let state = E.createState(p);
  for (let n = 0; n < 220; n++) state = E.mark(p, state, i, n % 2 ? E.EMPTY : E.GRASS);
  assert.equal(state.history.length, 200);
  for (let n = 0; n < 200; n++) state = E.undo(p, state);
  assert.equal(state.moves, 20); assert.equal(state.history.length, 0);
});
test('save and restore preserve each level, marks, elapsed time, history and completion', () => {
  let campaign = E.blankCampaign(levels), state = { ...E.createState(levels[0]), elapsed: 33 };
  state = E.mark(levels[0], state, levels[0].solution[0], E.TENT); campaign = E.record(levels[0], campaign, state);
  let won = E.createState(levels[1]); for (const i of levels[1].solution) won = E.mark(levels[1], won, i, E.TENT);
  campaign = E.record(levels[1], campaign, won); const restored = E.restoreCampaign(levels, JSON.stringify(campaign));
  assert.deepEqual(restored, campaign); assert.equal(restored.sessions[levels[0].id].elapsed, 33);
  assert.equal(E.undo(levels[0], restored.sessions[levels[0].id]).moves, 0);
});
test('restart and undo do not erase a previously earned completion record', () => {
  const p = levels[0]; let state = E.createState(p); for (const i of p.solution) state = E.mark(p, state, i, E.TENT);
  let campaign = E.record(p, E.blankCampaign(levels), state);
  campaign = E.record(p, campaign, E.undo(p, state)); assert.ok(campaign.completed[p.id]);
  campaign = E.record(p, campaign, E.createState(p)); assert.ok(campaign.completed[p.id]); assert.equal(campaign.sessions[p.id].won, false);
});
test('corrupt, incompatible and hostile saved values recover without exceptions', () => {
  const clean = E.blankCampaign(levels);
  for (const data of [null, undefined, '', '{', 'null', '[]', 'false', '42', '{"version":999}', '{"version":1,"sessions":null,"completed":{}}']) assert.deepEqual(E.restoreCampaign(levels, data), clean);
  const p = levels[0], bad = { ...clean, current: 'does-not-exist', sessions: { [p.id]: { ...E.createState(p), cells: [999] } }, completed: { [p.id]: { moves: -1, hints: 0, elapsed: 0 } } };
  assert.deepEqual(E.restoreCampaign(levels, JSON.stringify(bad)), clean);
});
test('restoration recomputes victory instead of trusting a saved boolean', () => {
  const p = levels[0]; let state = E.createState(p); assert.equal(E.restoreState(p, { ...state, won: true }).won, false);
  for (const i of p.solution) state = E.mark(p, state, i, E.TENT);
  assert.equal(E.restoreState(p, { ...state, won: false }).won, true);
  assert.equal(E.restoreState(p, { ...state, history: [{ cells: [], moves: 1 }] }), null);
  assert.equal(E.restoreState(p, { ...state, elapsed: Infinity }), null);
});
test('all fourteen dictionaries have every key and the same placeholder contracts', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const base = messages.en, variables = s => (s.match(/\{\w+\}/g) || []).sort();
  for (const [lang, dictionary] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(dictionary).sort(), Object.keys(base).sort(), lang);
    for (const key of Object.keys(base)) { assert.ok(dictionary[key].trim().length, lang + '.' + key); assert.deepEqual(variables(dictionary[key]), variables(base[key]), lang + '.' + key); }
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const match of html.matchAll(/data-i18n(?:-label)?="camp\.([^"]+)"/g)) assert.ok(base[match[1]], match[1]);
});
test('daily cycle and campaign: independent enumeration counts matches separately from layouts',()=>{
  const seen=new Set(), counts={}, multiple=[];
  for(let i=-levels.length;i<1024;i++){
    const p=i<0?levels[levels.length+i]:E.daily(levels.bank,new Date(2026,11,16+i));
    const key=JSON.stringify([p.trees.slice().sort((a,b)=>a-b),p.rows,p.cols]);
    assert.ok(!seen.has(key),p.id); seen.add(key);
    const hits=[], result=oracle(p,undefined,2,hits);
    assert.deepEqual(result,[p.solution],p.id);
    assert.deepEqual(E.solve(p).solutions,result,p.id);
    const cells=cellsFor(p,p.solution);
    const matches=E.pairings(p,cells);
    assert.equal(matches.length,hits.length);
    assert.equal(E.inspect(p,cells).ambiguous,hits.length>1);
    for(const pairs of matches){
      assert.equal(new Set(pairs.map(x=>x.tent)).size,p.solution.length);
      assert.equal(new Set(pairs.map(x=>x.tree)).size,p.trees.length);
    }
    if(i<0&&hits.length>1)multiple.push([p.id,hits.length]);
    if(i>=0)counts[hits.length]=(counts[hits.length]||0)+1;
  }
  console.log('Multiple campaign pairings',JSON.stringify(multiple),'daily pair frequencies',counts);
  assert.ok(multiple.length>=6);
});
test('local candidate filters preserve the true matching and staged deductions on every prefix',()=>{
  const strategies={};
  for(const p of [...levels,...levels.bank]){
    let st=E.createState(p);
    while(!st.won){
      const info=E.inspect(p,st.cells);
      for(const tree of p.trees)assert.ok(info.options[tree].some(i=>p.solution.includes(i)));
      for(const i of p.solution)assert.equal(info.blocked[i],'');
      const tip=E.advice(p,st);
      strategies[tip.reason]=(strategies[tip.reason]||0)+1;
      assert.ok(p.solution.includes(tip.index)&&!st.cells[tip.index]);
      assert.ok(tip.region.includes(tip.index));
      if(tip.proof){
        const trial=st.cells.slice();trial[tip.index]=E.GRASS;
        for(const step of tip.proof.steps){
          const partial=E.inspect(p,trial);
          if(step.line)assert.ok(E.lineFit(partial.lines.find(l=>l.axis===step.line.axis&&l.k===step.line.k)).forced.includes(step.index));
          else assert.deepEqual(partial.options[step.tree],[step.index]);
          trial[step.index]=E.TENT;
        }
        if(tip.proof.line)assert.equal(E.lineFit(tip.proof.line).count,0);
        else assert.equal(E.inspect(p,trial).options[tip.proof.tree].length,0);
      }
      st=E.mark(p,st,tip.index,tip.value,true);
    }
    assert.equal(E.advice(p,st),null);
  }
  console.log('Deductions',strategies);
});
test('journal replays grass strokes, undo, branches and safe restoration of legacy snapshots',()=>{
  const p=levels[0];
  let st=E.meadow(p,E.createState(p),[0,1,2,10,99]);
  assert.equal(st.moves,1);assert.equal(st.cells[10],0);
  const stroke=E.trail(st)[1];
  st=E.undo(p,st);assert.equal(E.trail(st)[2][0],'u');
  st=E.revisit(p,st,stroke);assert.equal(st.cells[1],2);
  assert.equal(E.trail(st).at(-1)[0],'r');
  assert.deepEqual(E.restoreState(p,st),st);
  const legacy={...st};delete legacy.trail;
  assert.deepEqual(E.trail(E.restoreState(p,legacy)),['m'+'0'.repeat(25),'m'+stroke.slice(1)]);
  assert.deepEqual(E.restoreState(p,{...legacy,trail:['bad']}),legacy);
  assert.equal(E.advice(p,E.mark(p,legacy,p.solution[0],2)).reason,'repair');
});
