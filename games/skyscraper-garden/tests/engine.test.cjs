'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');
const levels = require('../levels.js');
const translations = require('../translations.js');

const sample = [2, 1, 4, 3, 4, 3, 2, 1, 1, 4, 3, 2, 3, 2, 1, 4];
const clues = { top: [2, 3, 1, 2], right: [2, 4, 3, 1], bottom: [2, 2, 3, 1], left: [2, 1, 2, 2] };
const fixture = () => ({ id: 'fixture', size: 4, clues: structuredClone(clues), givens: Array(16).fill(0), solution: sample.slice() });

// Independent oracle: row-by-row Latin-square search with column bitsets and
// top-view bounds. It does not use engine permutations, visibility or solving.
function seen(values) { return values.filter((value, i) => values.slice(0, i).every(previous => previous < value)).length; }
const permutationCache = new Map();
function independentSolve(puzzle, max = 2) {
  const n = puzzle.size;
  if (!permutationCache.has(n)) {
    const permutations = [];
    function enumerate(values, left) {
      if (!left.length) permutations.push(values);
      else left.forEach((v, i) => enumerate([...values, v], left.filter((_, j) => i !== j)));
    }
    enumerate([], Array.from({ length: n }, (_, i) => i + 1));
    permutationCache.set(n, permutations);
  }
  const choices = Array.from({ length: n }, (_, r) => permutationCache.get(n).filter(row =>
    (!puzzle.clues.left[r] || seen(row) === puzzle.clues.left[r]) &&
    (!puzzle.clues.right[r] || seen(row.slice().reverse()) === puzzle.clues.right[r]) &&
    row.every((value, c) => !puzzle.givens[r * n + c] || puzzle.givens[r * n + c] === value)));
  // Cache valid column prefixes to prune sparse one-sided puzzles.
  const prefixes = Array.from({length:n},(_,c)=>{
    const result = new Set();
    for(const p of permutationCache.get(n)){
      if(puzzle.clues.top[c] && seen(p)!==puzzle.clues.top[c]) continue;
      if(puzzle.clues.bottom[c] && seen(p.slice().reverse())!==puzzle.clues.bottom[c]) continue;
      if(p.some((v,r)=>puzzle.givens[r*n+c] && puzzle.givens[r*n+c]!==v)) continue;
      for(let k=1;k<=n;k++) result.add(p.slice(0,k).join(''));
    }
    return result;
  });
  const masks = Array(n).fill(0), columns = Array.from({ length: n }, () => []), rows = [], answers = [];
  function visit(r) {
    if (r === n) {
      if (columns.every((column, c) => (!puzzle.clues.top[c] || seen(column) === puzzle.clues.top[c]) && (!puzzle.clues.bottom[c] || seen(column.slice().reverse()) === puzzle.clues.bottom[c]))) answers.push(rows.flat());
      return;
    }
    for (const row of choices[r]) {
      if (row.some((value, c) => masks[c] & (1 << value))) continue;
      if (row.some((value, c) => {
        const prefix = [...columns[c], value], clue = puzzle.clues.top[c];
        if (!prefixes[c].has(prefix.join(''))) return true;
        if (!clue) return false;
        const visible = seen(prefix), tallest = Math.max(...prefix);
        return visible > clue || visible + n - tallest < clue;
      })) continue;
      row.forEach((value, c) => { masks[c] |= 1 << value; columns[c].push(value); }); rows.push(row);
      visit(r + 1);
      rows.pop(); row.forEach((value, c) => { masks[c] &= ~(1 << value); columns[c].pop(); });
      if (answers.length >= max) return;
    }
  }
  visit(0); return answers;
}

test('visibility: ascending, descending, blocked towers and empty sightline', () => {
  assert.equal(E.visible([1, 2, 3, 4]), 4); assert.equal(E.visible([4, 3, 2, 1]), 1);
  assert.equal(E.visible([2, 1, 4, 3]), 2); assert.equal(E.visible([2, 2, 3, 3]), 2); assert.equal(E.visible([]), 0);
});
test('all four edge directions use the documented indexing', () => {
  assert.deepEqual(E.makeClues(sample, 4), clues);
  assert.deepEqual(E.lineAt(sample, 4, 'right', 1), [1, 2, 3, 4]);
  assert.deepEqual(E.lineAt(sample, 4, 'bottom', 2), [1, 3, 2, 4]);
});
test('reports all repeated cells, including both axes', () => {
  const board = Array(16).fill(0); board[0] = board[1] = board[4] = 2;
  const result = E.analyze(fixture(), board);
  assert.deepEqual(result.conflicts.sort((a, b) => a - b), [0, 1, 4]); assert.equal(result.complete, false);
});
for (const side of ['top', 'right', 'bottom', 'left']) test(`a wrong ${side} clue rejects a complete Latin square`, () => {
  const p = fixture(), expected = p.clues[side][0] % 4 + 1; p.clues[side][0] = expected;
  const report = E.analyze(p, sample);
  assert.deepEqual(report.conflicts, []); assert.equal(report.complete, false);
  assert.deepEqual(report.badClues, [{ side, index: 0, expected, actual: clues[side][0] }]);
});
test('missing clues impose no condition and partial lines are not marked wrong', () => {
  const p = fixture(); p.clues = Object.fromEntries(E.SIDES.map(s => [s, [0, 0, 0, 0]]));
  assert.equal(E.analyze(p, sample).complete, true);
  assert.equal(E.analyze(fixture(), Array(16).fill(0)).valid, true);
  assert.equal(E.analyze(fixture(), Array(16).fill(0)).complete, false);
  const board = sample.slice(); board[0] = 0; p.clues.top[0] = 4;
  assert.equal(E.analyze(p, board).badClues.length, 0);
});
test('fixed heights and invalid values cannot produce a completion', () => {
  const p = fixture(); p.givens[0] = 1;
  assert.deepEqual(E.analyze(p, sample).givenErrors, [0]);
  for (const value of [-1, 5, 1.5, NaN, '2', null]) { const board = sample.slice(); board[0] = value; assert.equal(E.analyze(fixture(), board).malformed, true); }
  assert.equal(E.analyze(fixture(), []).complete, false);
  assert.equal(E.analyze(fixture(), Array(16)).malformed, true);
  assert.deepEqual(E.solve(null), []);
});
test('solver detects impossible and deliberately ambiguous puzzles', () => {
  const p = fixture(); p.clues.left[0] = p.clues.right[0] = 1;
  assert.equal(E.solve(p).length, 0); assert.equal(independentSolve(p).length, 0);
  p.clues = Object.fromEntries(E.SIDES.map(s => [s, [0, 0, 0, 0]]));
  assert.equal(E.solve(p).length, 2); assert.equal(independentSolve(p).length, 2);
});
test('catalogue has three sizes with 24 distinct, nontrivial puzzles each', () => {
  assert.equal(levels.length, 72); assert.equal(new Set(levels.map(l => l.id)).size, 72);
  assert.equal(new Set(levels.map(l => l.solution.join(','))).size, 72);
  for (const size of [4, 5, 6]) assert.equal(levels.filter(l => l.size === size).length, 24);
  levels.forEach(l => { assert.ok(E.validLevel(l)); assert.ok(l.givens.filter(Boolean).length <= 4); assert.equal(E.analyze(l, l.givens).complete, false); });
});
for (const level of [...levels,...levels.daily]) test(`level ${level.id}: both solvers independently prove one exact solution`, () => {
  assert.equal(E.analyze(level, level.solution).complete, true);
  assert.deepEqual(E.solve(level, 2), [level.solution]);
  assert.deepEqual(independentSolve(level, 2), [level.solution]);
});
test('seeded 240 Latin squares: independent sight counts and deliberate mutations', () => {
  let seed = 0x5eed1313;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const shuffle = a => { for (let i = a.length - 1; i; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let trial = 0; trial < 240; trial++) {
    const n = 4 + trial % 3, rows = shuffle(Array.from({ length: n }, (_, i) => i)), cols = shuffle(rows.slice()), values = shuffle(rows.map(i => i + 1));
    const board = rows.flatMap(r => cols.map(c => values[(r + c) % n]));
    const reference = { top: [], right: [], bottom: [], left: [] };
    for (let i = 0; i < n; i++) {
      const row = board.slice(i * n, (i + 1) * n), col = Array.from({ length: n }, (_, r) => board[r * n + i]);
      reference.left.push(seen(row)); reference.right.push(seen(row.reverse())); reference.top.push(seen(col)); reference.bottom.push(seen(col.reverse()));
    }
    assert.deepEqual(E.makeClues(board, n), reference);
    const p = { id: 'random', size: n, givens: Array(n * n).fill(0), clues: reference };
    assert.equal(E.analyze(p, board).complete, true);
    const wrong = board.slice(), index = Math.floor(random() * n * n), peer = Math.floor(index / n) * n + (index % n + 1) % n;
    wrong[index] = wrong[peer]; const errors = E.analyze(p, wrong);
    assert.ok(errors.conflicts.includes(index)); assert.ok(errors.conflicts.includes(peer)); assert.equal(errors.complete, false);
    const partial = board.slice(); partial[index] = 0; assert.equal(E.analyze(p, partial).complete, false);
  }
});
test('notes toggle only on empty editable cells; erase and undo restore exact notes', () => {
  const p = levels[0]; let s = E.createSession(p); const index = s.selected;
  s = E.reduceSession(p, s, { type: 'notes' }); s = E.reduceSession(p, s, { type: 'input', value: 1 });
  s = E.reduceSession(p, s, { type: 'input', value: 3 }); assert.equal(s.notes[index], (1 << 1) | (1 << 3)); assert.equal(s.board[index], 0);
  s = E.reduceSession(p, s, { type: 'input', value: 1 }); assert.equal(s.notes[index], 1 << 3);
  s = E.reduceSession(p, s, { type: 'input', value: 0 }); assert.equal(s.notes[index], 0);
  s = E.reduceSession(p, s, { type: 'undo' }); assert.equal(s.notes[index], 1 << 3);
  s = E.reduceSession(p, s, { type: 'notes' }); s = E.reduceSession(p, s, { type: 'input', value: 2 });
  s = E.reduceSession(p, s, { type: 'notes' }); assert.equal(E.reduceSession(p, s, { type: 'input', value: 3 }), s);
});
test('fixed cells, out-of-range input and empty undo are safe no-ops', () => {
  const p = levels[0]; let s = E.createSession(p);
  assert.equal(E.reduceSession(p, s, { type: 'undo' }), s);
  for (const value of [-1, 5, NaN, 2.2, '1']) assert.equal(E.reduceSession(p, s, { type: 'input', value }), s);
  assert.equal(E.reduceSession(p, s, { type: 'select', index: -1 }), s);
  assert.equal(E.reduceSession(p, s, { type: 'select', index: 16 }), s);
  s = E.reduceSession(p, s, { type: 'select', index: p.givens.findIndex(Boolean) });
  assert.equal(E.reduceSession(p, s, { type: 'input', value: 0 }), s);
});
test('failed check stays editable, a hint fixes a wrong selected cell and can be undone', () => {
  const p = fixture(); let s = E.createSession(p);
  s = E.reduceSession(p, s, { type: 'input', value: 1 }); s = E.reduceSession(p, s, { type: 'select', index: 1 }); s = E.reduceSession(p, s, { type: 'input', value: 1 });
  s = E.reduceSession(p, s, { type: 'check' }); assert.equal(s.status, 'needs-work');
  s = E.reduceSession(p, s, { type: 'select', index: 0 }); s = E.reduceSession(p, s, { type: 'hint' });
  assert.equal(s.board[0], 2); assert.equal(s.hints, 1); assert.equal(s.status, 'playing');
  s = E.reduceSession(p, s, { type: 'undo' }); assert.equal(s.board[0], 1); assert.equal(s.hints, 0);
});
test('hint skips a correct or fixed selected cell without replacing it', () => {
  const p = levels[0]; let s = E.createSession(p), index = p.givens.findIndex(Boolean);
  s = E.reduceSession(p, s, { type: 'select', index }); s = E.reduceSession(p, s, { type: 'hint' });
  assert.equal(s.board[index], p.givens[index]); assert.notEqual(s.selected, index); assert.equal(s.board[s.selected], p.solution[s.selected]);
  const next = E.reduceSession(p, s, { type: 'hint' }); assert.notEqual(next.selected, s.selected);
});
test('completion requires all cells, freezes input/time, supports undo and restart', () => {
  const p = levels[3]; let s = E.createSession(p);
  for (let index = 0; index < p.size ** 2; index++) if (!p.givens[index]) {
    assert.notEqual(s.status, 'won'); s = E.reduceSession(p, s, { type: 'select', index }); s = E.reduceSession(p, s, { type: 'input', value: p.solution[index] });
  }
  assert.equal(s.status, 'won'); assert.equal(E.reduceSession(p, s, { type: 'input', value: 0 }), s); assert.equal(E.reduceSession(p, s, { type: 'tick', seconds: 1 }), s);
  s = E.reduceSession(p, s, { type: 'undo' }); assert.equal(s.status, 'playing'); assert.equal(E.analyze(p, s.board).complete, false);
  s = E.reduceSession(p, s, { type: 'restart' }); assert.deepEqual(s, E.createSession(p));
});
test('tick rejects invalid deltas and never fast-forwards after suspension', () => {
  const p = levels[0], s = E.createSession(p);
  for (const seconds of [0, -1, NaN, Infinity, '1']) assert.equal(E.reduceSession(p, s, { type: 'tick', seconds }), s);
  assert.equal(E.reduceSession(p, s, { type: 'tick', seconds: 1000 }).elapsed, 2);
});
test('undo snapshots are immutable and history is bounded', () => {
  const p = levels[0]; let s = E.createSession(p); s = E.reduceSession(p, s, { type: 'notes' });
  const original = structuredClone(s);
  for (let i = 0; i < 200; i++) s = E.reduceSession(p, s, { type: 'input', value: 1 });
  assert.equal(s.history.length, 160); assert.deepEqual(original.board, p.givens); assert.deepEqual(original.notes, Array(16).fill(0));
  for (let i = 0; i < 160; i++) s = E.reduceSession(p, s, { type: 'undo' });
  assert.equal(s.history.length, 0); assert.equal(E.reduceSession(p, s, { type: 'undo' }), s);
});
test('save/restore retains notes, hints, elapsed, selection and undo', () => {
  const p = levels[0]; let s = E.createSession(p); s = E.reduceSession(p, s, { type: 'notes' }); s = E.reduceSession(p, s, { type: 'input', value: 3 }); s = E.reduceSession(p, s, { type: 'hint' });
  s = E.reduceSession(p, s, { type: 'tick', seconds: 1.25 });
  const restored = E.restoreSession(p, JSON.parse(JSON.stringify(s))); assert.deepEqual(restored, s);
  const undone = E.reduceSession(p, restored, { type: 'undo' }); assert.equal(undone.notes[s.selected], 1 << 3); assert.equal(undone.board[s.selected], 0); assert.equal(undone.elapsed, 1.25);
});
test('malformed saves recover safely and forged victory is recomputed', () => {
  const p = levels[0], fresh = E.createSession(p);
  for (const raw of [null, {}, { ...fresh, board: [1] }, { ...fresh, hints: -1 }, { ...fresh, levelId: 'wrong' }, { ...fresh, notes: Array(16).fill(1 << 7) }]) assert.deepEqual(E.restoreSession(p, raw), fresh);
  assert.equal(E.restoreSession(p, { ...fresh, status: 'won' }).status, 'playing');
  assert.equal(E.restoreSession(p, { ...fresh, board: p.solution }).status, 'won');
  const raw = { ...fresh, history: [{}], elapsed: -5, selected: 999 }; assert.deepEqual(E.restoreSession(p, raw), fresh);
  for (const data of ['{broken', 'null', '{"version":99}', '[]']) assert.equal(E.restoreArchive(data, levels).current, levels[0].id);
});
test('archive preserves different puzzles and filters foreign progress IDs', () => {
  const archive = E.restoreArchive(null, levels); archive.current = levels[8].id;
  archive.sessions[levels[0].id] = E.reduceSession(levels[0], archive.sessions[levels[0].id], { type: 'hint' });
  archive.sessions[levels[8].id] = E.reduceSession(levels[8], archive.sessions[levels[8].id], { type: 'hint' });
  archive.completed = [levels[0].id, levels[0].id, 'foreign'];
  const result = E.restoreArchive(JSON.stringify(archive), levels);
  assert.equal(result.current, levels[8].id); assert.equal(result.sessions[levels[0].id].hints, 1); assert.equal(result.sessions[levels[8].id].hints, 1); assert.deepEqual(result.completed, [levels[0].id]);
});
test('all fourteen translations have identical keys, placeholders and nonempty values', () => {
  assert.deepEqual(Object.keys(translations).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const reference = translations.en, keys = Object.keys(reference).sort();
  for (const [lang, dict] of Object.entries(translations)) {
    assert.deepEqual(Object.keys(dict).sort(), keys, lang);
    for (const key of keys) {
      assert.ok(typeof dict[key] === 'string' && dict[key].trim(), `${lang}.${key}`);
      assert.deepEqual((dict[key].match(/\{\w+\}/g) || []).sort(), (reference[key].match(/\{\w+\}/g) || []).sort(), `${lang}.${key}`);
    }
  }
});

test('96 daily seeds × 8 orientations are unique, legal, and disjoint from the campaign',()=>{
  const used=new Set(levels.map(l=>l.solution.join('')));
  assert.equal(levels.daily.length,96);
  for(let i=0;i<768;i++){
    const date=new Date(2026,11,16+i,12);
    const p=E.dailyLevel(levels.daily,date);
    assert.equal(p.id,'day-'+E.dayKey(date));
    assert.equal(used.has(p.solution.join('')),false);
    used.add(p.solution.join(''));
    assert.deepEqual(independentSolve(p),[p.solution],p.id);
    assert.deepEqual(E.solve(p),[p.solution],p.id);
  }
});
test('new lessons have the promised restrictions',()=>{
  for(const l of levels.slice(24,48)) for(const s of ['left','top'])
    l.clues[s].forEach((v,i)=>assert.notEqual(!!v,!!l.clues[E.opposite[s]][i]));
  for(const l of levels.slice(48)) for(const v of Object.values(l.clues).flat())
    assert.ok(!v || (v>1 && v<l.size));
});
test('candidate intersection never rules out a valid solution. Pencil copy is reversible',()=>{
  for(const p of levels) {
    let state=E.createSession(p);
    for(const [index,value] of p.solution.entries()){
      state=E.reduceSession(p,state,{type:'select',index});
      const d=E.inspect(p,state.board,index);
      assert.ok(d.common.includes(value));
      if(p.givens[index]) continue;
      const noted=E.reduceSession(p,state,{type:'pencil'});
      assert.deepEqual(noted.notes[index],d.common.reduce((m,v)=>m|1<<v,0));
      assert.deepEqual(E.reduceSession(p,noted,{type:'undo'}),state);
      state=E.reduceSession(p,state,{type:'input',value});
    }
    assert.equal(state.status,'won');
  }
});
test('trial by contradiction eliminates exactly the alternatives on empty and partial boards',()=>{
  for(const p of levels){
    const i=p.givens.indexOf(0);
    for(let v=1;v<=p.size;v++) {
      const result=E.trial(p,p.givens,i,v);
      assert.equal(result===null,v===p.solution[i]);
    }
    const almost=p.solution.slice();almost[i]=0;
    assert.equal(E.trial(p,almost,i,p.solution[i]),null);
  }
});
test('live preview ignores gaps and distinguishes blocked floors from visible roofs',()=>{
  assert.deepEqual(E.trace([2,0,3,1,4]).map(t=>[t.seen,t.blockedBy,t.count]),[[true,0,1],[false,2,1],[true,2,2],[false,3,2],[true,3,3]]);
});
test('huge invalid pencil masks cannot wrap to a valid bitset',()=>{
  const l=levels[0],s=E.createSession(l);
  s.notes[0]=4294967298;
  assert.deepEqual(E.restoreSession(l,s),E.createSession(l));
});
