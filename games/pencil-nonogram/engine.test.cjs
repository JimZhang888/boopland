const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const puzzles = require('./puzzles.js');

for (const puzzle of puzzles) {
  test(puzzle.id + ' has exactly one solution matching its clues, and hints can finish it', () => {
    const { rows, cols } = E.clues(puzzle), size = puzzle.size;
    const rowOptions = rows.map(clue => E.options(size, clue));
    const colOptions = cols.map(clue => E.options(size, clue));
    // Prune unsupported values before the original row-by-row search on larger grids.
    if (size > 10) {
      const proof = E.deduce(puzzle);
      assert.ok(proof.complete);
      rowOptions.forEach((options,r) => {
        rowOptions[r] = options.filter(row => row.every((v,c) => v === +(proof.board[r*size+c] === 1)));
      });
    }
    const solutions = [];
    function visit(row, remaining, chosen) {
      if (row === size) { solutions.push(chosen.flat()); return; }
      for (const option of rowOptions[row]) {
        const candidates = remaining.map((list, col) => list.filter(line => line[row] === option[col]));
        if (candidates.every(list => list.length)) visit(row + 1, candidates, [...chosen, option]);
        if (solutions.length > 1) return;
      }
    }
    visit(0, colOptions, []);
    assert.deepEqual(solutions, [puzzle.solution]);
    const lines = E.linesFor(puzzle);
    const marks = Array(size * size).fill(0);
    for (let step = 0; step < marks.length && !E.solved(marks, puzzle); step++) {
      const hint = E.hint(marks, puzzle, lines);
      assert.ok(hint && !hint.correction);
      assert.equal(marks[hint.index], 0);
      assert.ok(hint.choices.length && hint.choices.every(row => row[hint.pos] === +(hint.value === 1)));
      marks[hint.index] = hint.value;
    }
    assert.ok(E.solved(marks, puzzle));
  });
}
test('a full local calendar cycle has 366 distinct logic-solvable motifs', () => {
  const seen = new Set(puzzles.map(p => p.solution.join('')));
  assert.equal(seen.size, 48);
  for (let day=0; day<366; day++) {
    const p = puzzles.daily(day), proof = E.deduce(p);
    assert.ok(proof.complete && E.solved(proof.board,p));
    assert.deepEqual(p.solution,puzzles.daily(day+366).solution);
    assert.ok(!seen.has(p.solution.join('')));
    seen.add(p.solution.join(''));
  }
});
test('ambiguous drafts are rejected and bad marks can be corrected', () => {
  assert.equal(E.deduce({size:2,solution:[1,0,0,1]}).complete,false);
  const board=Array(25).fill(0);
  board[1]=1;
  board[0]=-1;
  assert.deepEqual(E.mistakes(board,puzzles[0]),[0,1]);
  assert.deepEqual(E.hint(board,puzzles[0]),{index:0,value:1,correction:true});
});
