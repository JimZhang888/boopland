'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('./engine.js');
const records = require('./puzzles.js');
const M = require('./translations.js');
const independent = require('./independent-solver.cjs');
const puzzles = records.map(E.buildPuzzle);
const fixture = E.buildPuzzle({ id: 'fixture', difficulty: 'easy', layout: ['###', '#12', '#31'] });
const empty = p => Array(p.width * p.height).fill(0);
let seed = 0x1234beef;
function rand() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }

test('catalogue contains 90 book puzzles and 42 daily puzzles, all distinct', () => {
  assert.equal(records.length, 132);
  assert.equal(new Set(records.map(p => p.id)).size, 132);
  assert.equal(new Set(puzzles.map(p => JSON.stringify(p.runs.map(r => [r.cells, r.sum])))).size, 132);
  for (const level of ['easy', 'medium', 'hard']) {
    assert.equal(puzzles.filter(p => p.difficulty === level && !p.id.startsWith('day-')).length,30);
    assert.equal(puzzles.filter(p => p.difficulty === level && p.id.startsWith('day-')).length,14);
  }
});
for (const record of records) test(record.id + ': independently unique, with valid sums and no repetitions', () => {
  const p = E.buildPuzzle(record), independentPuzzle = independent.parse(record);
  assert.equal(p.runs.length, independentPuzzle.runs.length);
  for (const run of independentPuzzle.runs) {
    assert.ok(run.cells.length >= 2 && run.cells.length <= 9);
    const digits = run.cells.map(i => p.solution[i]);
    assert.equal(new Set(digits).size, digits.length);
    assert.equal(digits.reduce((a, b) => a + b, 0), run.sum);
    assert.deepEqual(p.runs.find(r => JSON.stringify(r.cells) === JSON.stringify(run.cells)).sum, run.sum);
  }
  const noAnswer = { ...p, solution: [] };
  const engineResult = E.solve(noAnswer), verifierResult = independent.solveRecord(record);
  assert.equal(engineResult.exhausted, false);
  assert.equal(engineResult.solutions.length, 1);
  assert.equal(verifierResult.solutions.length, 1);
  assert.deepEqual(engineResult.solutions[0], independentPuzzle.source);
  assert.deepEqual(verifierResult.solutions[0], independentPuzzle.source);
  assert.equal(E.isComplete(p, engineResult.solutions[0]), true);
});
test('combination arithmetic agrees with exhaustive independent subset enumeration', () => {
  for (let count = 0; count <= 9; count++) for (let sum = 0; sum <= 45; sum++) {
    const masks = [];
    for (let m = 0; m < 512; m++) {
      const numbers = [...Array(9)].flatMap((_, i) => m & 2 ** i ? [i + 1] : []);
      if (numbers.length === count && numbers.reduce((a, b) => a + b, 0) === sum) masks.push(m);
    }
    assert.deepEqual(E.combinations(count, sum).sort((a, b) => a - b), masks);
  }
  assert.deepEqual(E.combinations(2, 3, 1), []);
});
test('invalid layouts and repeated source digits are rejected', () => {
  for (const layout of [['###', '#1#', '#2#'], ['123', '456', '789'], ['###', '#12', '#13'], ['###', '#0.', '#..']]) assert.throws(() => E.buildPuzzle({ id: 'bad', layout }));
});
test('a repeated number fails even when its total equals the clue', () => {
  const info = E.runInfo({ cells: [0, 1, 2], sum: 6 }, [1, 1, 4]);
  assert.equal(info.sum, 6); assert.equal(info.repeated, true); assert.equal(info.possible, false);
});
test('incomplete runs reject oversized, undersized and unavailable remainder sums', () => {
  const run = { cells: [0, 1, 2], sum: 6 };
  assert.equal(E.runInfo(run, [9, 0, 0]).possible, false);
  assert.equal(E.runInfo(run, [1, 4, 0]).possible, false);
  assert.equal(E.runInfo(run, [1, 2, 0]).possible, true);
  assert.equal(E.runInfo({ cells: [0, 1], sum: 19 }, [0, 0]).possible, false);
});
test('solver distinguishes impossible, ambiguous and unique puzzles without an answer key', () => {
  assert.equal(E.solve(fixture).solutions.length, 1);
  const wrong = empty(fixture); wrong[4] = 9;
  assert.equal(E.solve(fixture, wrong).solutions.length, 0);
  const ambiguous = E.buildPuzzle({ id: 'ambiguous', layout: ['###', '#12', '#21'] });
  assert.equal(E.solve({ ...ambiguous, solution: [] }).solutions.length, 2);
  assert.equal(E.solve(ambiguous, undefined, 2, 0).exhausted, true);
});
test('conflicts flag both duplicate digits and impossible intersecting runs', () => {
  const values = empty(fixture); values[4] = 2; values[5] = 2;
  const bad = E.conflicts(fixture, values);
  assert.ok(bad.cells.includes(4)); assert.ok(bad.cells.includes(5)); assert.ok(bad.runs.length);
  assert.equal(E.conflicts(fixture, empty(fixture)).cells.length, 0);
  assert.equal(E.conflicts(fixture, [0]).invalid, true);
});
test('completion requires every cell, all sums and no duplicate digits', () => {
  assert.equal(E.isComplete(fixture, fixture.solution), true);
  const missing = fixture.solution.slice(); missing[4] = 0;
  assert.equal(E.isComplete(fixture, missing), false);
  const wrong = fixture.solution.slice(); wrong[4] = 2;
  assert.equal(E.isComplete(fixture, wrong), false);
  const black = fixture.solution.slice(); black[0] = 1;
  assert.equal(E.isComplete(fixture, black), false);
  assert.equal(E.isComplete(fixture, fixture.solution.map(x => String(x))), false);
});
test('number entry and notes are immutable, bounded and mutually exclusive', () => {
  const start = E.newGame(fixture), noted = E.toggleNote(fixture, start, 4, 3);
  assert.equal(start.notes[4], 0); assert.equal(noted.notes[4], 4); assert.equal(noted.history.length, 1);
  assert.equal(E.toggleNote(fixture, noted, 4, 3).notes[4], 0);
  const filled = E.setValue(fixture, noted, 4, 1);
  assert.equal(filled.notes[4], 0); assert.equal(noted.values[4], 0);
  assert.equal(E.toggleNote(fixture, filled, 4, 2), filled);
  for (const d of [-1, 10, 1.5, NaN]) assert.equal(E.setValue(fixture, filled, 4, d), filled);
  assert.equal(E.setValue(fixture, filled, 0, 2), filled);
  assert.equal(E.setValue(fixture, noted, 4, 0).notes[4], 0);
});
test('candidate notes are legal local choices and can be undone', () => {
  const s = E.newGame(fixture), noted = E.writeCandidates(fixture, s, 4);
  // Across 3 allows {1,2}; down 4 allows {1,3}, so their intersection is {1}.
  assert.deepEqual(E.digits(noted.notes[4]), [1]);
  assert.deepEqual(E.undo(fixture, noted).notes, s.notes);
});
test('winning, undoing the last move, and replaying the move preserve rules', () => {
  let s = E.newGame(fixture);
  for (const cell of fixture.white) s = E.setValue(fixture, s, cell, fixture.solution[cell]);
  assert.equal(s.status, 'solved');
  assert.equal(E.setValue(fixture, s, 4, 9), s);
  const undone = E.undo(fixture, s); assert.equal(undone.status, 'playing');
  assert.equal(E.isComplete(fixture, undone.values), false);
  const cell = fixture.white.find(i => !undone.values[i]);
  assert.equal(E.setValue(fixture, undone, cell, fixture.solution[cell]).status, 'solved');
});
test('surrender is a distinct terminal state, does not permit undo, and restart is clean', () => {
  let s = E.setValue(fixture, E.newGame(fixture), 4, 9);
  s = E.surrender(fixture, s);
  assert.equal(s.status, 'revealed'); assert.deepEqual(s.values, fixture.solution); assert.equal(s.history.length, 0);
  assert.equal(E.setValue(fixture, s, 4, 1), s); assert.equal(E.undo(fixture, s), s); assert.equal(E.getHint(fixture, s), null);
  const restarted = E.newGame(fixture); assert.equal(restarted.status, 'playing'); assert.equal(restarted.elapsed, 0);
  assert.equal(restarted.hintsUsed, 0); assert.ok(restarted.values.every(v => v === 0));
});
test('hints correct mistakes and cannot inject a wrong answer', () => {
  const wrong = E.setValue(fixture, E.newGame(fixture), 4, 9), hint = E.getHint(fixture, wrong);
  assert.equal(hint.kind, 'correction'); assert.equal(hint.cell, 4); assert.equal(hint.value, 1);
  assert.equal(E.applyHint(fixture, wrong, { ...hint, value: 8 }), wrong);
  const fixed = E.applyHint(fixture, wrong, hint);
  assert.equal(fixed.values[4], 1); assert.equal(fixed.hintsUsed, 1);
  const undo = E.undo(fixture, fixed); assert.equal(undo.values[4], 9); assert.equal(undo.hintsUsed, 0);
});
test('seeded partial solutions keep the correct digit as a candidate; hints never damage known answers', () => {
  for (const p of puzzles) for (let trial = 0; trial < 25; trial++) {
    let s = E.newGame(p);
    p.white.forEach(i => { if (rand() < 0.7) s.values[i] = p.solution[i]; });
    if (p.white.every(i => s.values[i])) s.values[p.white[0]] = 0;
    assert.equal(E.conflicts(p, s.values).cells.length, 0);
    for (const i of p.white) if (!s.values[i]) assert.ok(E.candidates(p, s.values, i).includes(p.solution[i]));
    const before = s.values.slice(), hint = E.getHint(p, s), next = E.applyHint(p, s, hint);
    assert.ok(hint); assert.equal(hint.value, p.solution[hint.cell]);
    for (const i of p.white) if (before[i]) assert.equal(next.values[i], before[i]);
    assert.equal(E.solve(p, next.values, 2).solutions.length, 1);
  }
});
test('repeated hints finish all 132 puzzles and remain reversible', () => {
  for (const p of puzzles) {
    let s = E.newGame(p), count = 0;
    while (s.status === 'playing' && count++ < p.white.length + 1) s = E.applyHint(p, s, E.getHint(p, s));
    assert.equal(s.status, 'solved'); assert.deepEqual(s.values, p.solution);
    assert.equal(s.hintsUsed, p.white.length); assert.equal(E.undo(p, s).status, 'playing');
  }
});
test('save round-trip preserves notes, history, selected cell, mode and timing', () => {
  let s = E.toggleNote(fixture, E.newGame(fixture), 4, 1);
  s = E.setValue(fixture, s, 5, 2); s.elapsed = 120.75; s.noteMode = true;
  const loaded = E.restore(fixture, JSON.stringify(s)); assert.deepEqual(loaded, s);
  assert.deepEqual(E.undo(fixture, loaded).notes, E.undo(fixture, s).notes);
});
test('corrupt or malicious save fields are rejected or safely repaired', () => {
  for (const raw of ['{', null, '{}', '[]', JSON.stringify({ ...E.newGame(fixture), puzzleId: 'other' }), JSON.stringify({ ...E.newGame(fixture), elapsed: -3 })]) assert.equal(E.restore(fixture, raw), null);
  const s = E.newGame(fixture); s.values[0] = 9; assert.equal(E.restore(fixture, s), null);
  s.values[0] = 0; s.notes[0] = 1; assert.equal(E.restore(fixture, s), null);
  s.notes[0] = 0; s.status = 'solved'; s.history = [null, {}, { values: [], notes: [] }];
  const fixed = E.restore(fixture, s); assert.equal(fixed.status, 'playing'); assert.equal(fixed.history.length, 0);
  s.status = 'revealed'; assert.equal(E.restore(fixture, s), null);
});
test('won and surrendered games resume without changing their outcome', () => {
  let s = E.newGame(fixture); for (const i of fixture.white) s = E.setValue(fixture, s, i, fixture.solution[i]);
  assert.equal(E.restore(fixture, JSON.stringify(s)).status, 'solved');
  const lost = E.surrender(fixture, E.newGame(fixture)); assert.equal(E.restore(fixture, JSON.stringify(lost)).status, 'revealed');
});
test('seeded input/undo/save fuzzing preserves state invariants', () => {
  const p = puzzles[19]; let s = E.newGame(p);
  for (let n = 0; n < 1200; n++) {
    const cell = p.white[Math.floor(rand() * p.white.length)], digit = 1 + Math.floor(rand() * 9), action = Math.floor(rand() * 5);
    const previous = JSON.stringify(s);
    const next = action === 0 ? E.toggleNote(p, s, cell, digit) : action === 1 ? E.undo(p, s) : E.setValue(p, s, cell, action === 2 ? 0 : digit);
    assert.equal(JSON.stringify(s), previous); s = next;
    assert.equal(E.validValues(p, s.values), true); assert.ok(s.history.length <= 200);
    for (const i of p.white) assert.ok(!s.values[i] || !s.notes[i]);
    assert.deepEqual(E.restore(p, JSON.stringify(s)), s);
  }
});
test('browser UMD exports work without CommonJS, DOM, storage or network', () => {
  const sandbox = {}; vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8'), sandbox);
  assert.equal(typeof sandbox.PencilKakuro.solve, 'function');
  assert.equal(sandbox.PencilKakuro.isComplete(fixture, fixture.solution), true);
});
test('all fourteen locales contain every key and identical interpolation parameters', () => {
  assert.deepEqual(Object.keys(M).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const keys = Object.keys(M.en).sort(), variables = s => [...s.matchAll(/\{(\w+)\}/g)].map(x => x[1]).sort();
  for (const [locale, messages] of Object.entries(M)) {
    assert.deepEqual(Object.keys(messages).sort(), keys, locale);
    for (const key of keys) { assert.ok(messages[key].trim(), locale + ':' + key); assert.deepEqual(variables(messages[key]), variables(M.en[key]), locale + ':' + key); }
  }
});
test('entry point uses local scripts, all paths resolve, and static translations exist', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(x => x[1]);
  assert.equal(scripts.filter(s => s === '../../analytics.js').length, 1);
  const paths = scripts.map(src => src.split(/[?#]/)[0]);
  assert.ok(paths.includes('../../i18n.js') && paths.indexOf('../../i18n.js') < paths.indexOf('game.js'));
  for (const file of scripts.concat('style.css')) assert.ok(fs.existsSync(path.resolve(__dirname, file.split('?')[0])));
  for (const [, key] of html.matchAll(/data-i18n(?:-label|-title)?="pencilKakuro\.([^"]+)"/g)) assert.ok(M.en[key], key);
  assert.ok(html.includes('href="../../games.html"'));
  assert.equal(/\bfetch\s*\(|https?:\/\//.test(fs.readFileSync(path.join(__dirname, 'puzzles.js'), 'utf8')), false);
});

test('the second edition uses 108 new connected shapes without recycling a mask',()=>{
  const shapes=new Set();
  for (const [n,p] of puzzles.entries()){
    const shape=JSON.stringify([p.width,p.height,p.white]);
    if(n>=24) assert.ok(!shapes.has(shape),p.id);
    shapes.add(shape);
    const seen=new Set([p.white[0]]);
    for(const i of seen)for(const id of p.memberships[i])for(const j of p.runs[id].cells)seen.add(j);
    assert.equal(seen.size,p.white.length);
  }
  assert.equal(shapes.size,116);
});
test('positional filters agree with independent ordered assignment enumeration',()=>{
  // The verifier builds tuples digit by digit, never using combinations or support.
  let sets=0;
  for (const p of puzzles) {
    const values=empty(p);
    const {info,domains}=E.local(p,values);
    for(const run of p.runs) {
      const r=info[run.id];
      for(const [include,exclude] of [[0,0],[1,0],[0,256],[2,4]]){
        const answers=new Set(),allowed=r.empty.map(()=>0);
        function assign(index,used,left,row) {
          if(index===r.empty.length) {
            if (left || (used&include)!==include) return;
            answers.add(used);row.forEach((d,j)=>allowed[j]|=d);return;
          }
          for(let d=1;d<=9&&d<=left;d++) {
            const mask=2**(d-1);
            if((used|exclude)&mask || !(domains[r.empty[index]]&mask))continue;
            assign(index+1,used|mask,left-d,[...row,mask]);
          }
        }
        assign(0,0,r.remaining,[]);
        const supported=E.support(r,domains,include,exclude);
        assert.deepEqual(new Set(supported.sets),answers,p.id);
        assert.deepEqual(supported.allowed,allowed,p.id);sets++;
      }
    }
  }
  console.log('Filter cases',sets);
});
test('proofs and hint paths derive the solution with no answer lookups on blank cells',()=>{
  const counts={single:0,chain:0,trial:0}, levels={};
  for(const p of puzzles){
    let s=E.newGame(p);
    while(s.status==='playing'){
      const guarded={...p,solution:new Proxy(p.solution,{get(arr,k){
        if(p.white.includes(+k) && !s.values[k])throw Error('read unknown answer');
        return arr[k];
      }})};
      const hint=E.getHint(guarded,s);counts[hint.kind]++;
      const level=p.id.startsWith('day-')?'daily':p.difficulty;
      levels[level]??={single:0,chain:0,trial:0}; levels[level][hint.kind]++;
      if(hint.kind==='chain') assert.equal(hint.trace.at(-1).to,E.bit(hint.value));
      for(const t of hint.trials) {
        const guess=s.values.slice(); guess[hint.cell]=t.digit;
        const result=E.solve({...p,solution:null},guess);
        assert.equal(result.exhausted,false); assert.equal(result.solutions.length,0);
      }
      assert.equal(hint.value,p.solution[hint.cell]);
      s=E.applyHint(p,s,hint);
    }
  }
  console.log('Proof counts',JSON.stringify({counts,levels}));
  assert.ok(counts.single && counts.chain && counts.trial);
});
test('checkpoints restore digits, notes and selection, preserve costs, support undo and immutable writes',()=>{
  const p=puzzles[0], [i,j]=p.white;
  let s=E.writeMask(p,E.newGame(p),i,12);
  s.noteMode=true;const mark=E.checkpoint(s);
  s=E.setValue(p,s,j,9);s.elapsed=45;s.hintsUsed=2;s.noteMode=false;
  const restored=E.rewind(p,s,mark);
  assert.equal(restored.values[j],0);assert.equal(restored.notes[i],12);
  assert.equal(restored.hintsUsed,2);assert.equal(restored.elapsed,45);
  assert.equal(restored.selected,i);assert.equal(restored.noteMode,true);
  assert.deepEqual(E.undo(p,restored).values,s.values);
  assert.equal(E.writeMask(p,s,j,15),s);
  for(const m of [-1,512,7.2,'3']) assert.equal(E.writeMask(p,s,i,m),s);
});
test('flow cycles in both orders, skipping filled cells, and daily dates cover the full deck',()=>{
  for (const p of puzzles){
    for (const mode of ['across','down']){
      const s=E.newGame(p),seen=new Set();
      for(let n=0;n<p.white.length;n++){
        assert.ok(!seen.has(s.selected));seen.add(s.selected);
        s.values[s.selected]=p.solution[s.selected];
        s.selected=E.nextCell(p,s,mode);
      }
      assert.equal(E.isComplete(p,s.values),true);
    }
  }
  const deck=records.filter(r=>r.id.startsWith('day-'));
  const seen=new Set();
  for(let k=0;k<42;k++){
    const id=E.dailyId(new Date(2026,11,16+k));
    const puzzle=E.dailyPuzzle(id,deck);
    seen.add(puzzle.solution.join(''));
    assert.deepEqual(puzzle.solution,E.dailyPuzzle(E.dailyId(new Date(2026,11,16+k,23,59)),deck).solution);
  }
  assert.equal(seen.size,42);
  for (const id of ['daily-x',null,'daily-99999999',{}])assert.equal(E.dailyPuzzle(id,deck),null);
});
