(function (root) {
  'use strict';
  function runs(line) {
    const result = [];
    let length = 0;
    for (const value of [...line, 0]) {
      if (value === 1) length++;
      else if (length) { result.push(length); length = 0; }
    }
    return result.length ? result : [0];
  }
  const equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  function clues(puzzle) {
    const n = puzzle.size;
    return {
      rows: Array.from({ length: n }, (_, r) => runs(puzzle.solution.slice(r * n, (r + 1) * n))),
      cols: Array.from({ length: n }, (_, c) => runs(Array.from({ length: n }, (_, r) => puzzle.solution[r * n + c])))
    };
  }

  // Generate only legal placements, cached per clue. Never search the answer grid.
  const cache = new Map();
  function options(size, numbers) {
    const key = size + ':' + numbers.join(',');
    if (cache.has(key)) return cache.get(key);
    const found = [], line = Array(size).fill(0);
    function place(at, start) {
      if (at === numbers.length || !numbers[at]) {
        found.push(Object.freeze(line.slice()));
        return;
      }
      const length = numbers[at];
      const last = size - numbers.slice(at).reduce((s,v) => s+v+1, -1);
      for (let i = start; i <= last; i++) {
        line.fill(1, i, i + length);
        place(at + 1, i + length + 1);
        line.fill(0, i, i + length);
      }
    }
    place(0, 0);
    if (cache.size > 1024) cache.clear();
    cache.set(key, Object.freeze(found));
    return found;
  }
  function solved(board, puzzle) {
    return board.length === puzzle.solution.length && board.every((v, i) => Number(v === 1) === puzzle.solution[i]);
  }
  function mistakes(board, puzzle) {
    return board.flatMap((value, i) => value !== 0 && (value === 1 ? 1 : 0) !== puzzle.solution[i] ? [i] : []);
  }

  function linesFor(puzzle) {
    const n = puzzle.size, set = clues(puzzle);
    return ['rows', 'cols'].flatMap(axis => set[axis].map((numbers, line) => ({
      axis, line, numbers, options: options(n, numbers),
      indices: Array.from({length:n}, (_,i) => axis === 'rows' ? line*n+i : i*n+line)
    })));
  }
  function compatible(board, line) {
    return line.options.filter(row => line.indices.every((index,i) => !board[index] || (board[index] === 1) === !!row[i]));
  }
  // Test one player-chosen arrangement against each crossing line. The
  // candidate can be locally consistent and still fail later in the puzzle.
  function tryLine(board, lines, line, row) {
    const size = line.indices.length;
    if (!lines.includes(line) || !compatible(board, line).includes(row)) return null;
    const preview = board.slice();
    line.indices.forEach((index, j) => { preview[index] = row[j] || -1; });
    const offset = line.axis === 'rows' ? size : 0;
    const counts = row.map((_, j) => compatible(preview,lines[offset+j]).length);
    return {preview, counts};
  }
  function forced(board, line, choices) {
    if (!choices.length) return [];
    return line.indices.flatMap((index, i) => {
      if (board[index] || !choices.every(row => row[i] === choices[0][i])) return [];
      return [{ index, pos:i, value:choices[0][i] ? 1 : -1 }];
    });
  }
  // A successful propagation is also a certificate for player-made puzzles.
  function deduce(puzzle) {
    const board = Array(puzzle.size ** 2).fill(0);
    const lines = linesFor(puzzle);
    let turns = 0, changed;
    do {
      changed = false;
      for (const line of lines) {
        line.options = compatible(board, line);
        for (const move of forced(board, line, line.options)) {
          board[move.index] = move.value;
          changed = true;
        }
      }
      if (changed) turns++;
    } while (changed && board.includes(0));
    return { board, turns, complete: !board.includes(0) };
  }
  function hint(board, puzzle, lines = linesFor(puzzle)) {
    const wrong = mistakes(board, puzzle);
    if (wrong.length) {
      const index = wrong[0];
      return { index, value:puzzle.solution[index] || -1, correction:true };
    }
    let best = null;
    for (const line of lines) {
      const choices = compatible(board, line);
      const moves = forced(board, line, choices);
      if (!moves.length) continue;
      const move = moves.find(m => m.value === 1) || moves[0];
      const rank = (move.value === 1 ? 1000 : 0) + 3 * moves.length - choices.length;
      if (!best || rank > best.rank) best = { ...move, rank, line, choices, correction:false };
    }
    return best;
  }
  root.PencilEngine = Object.freeze({ runs, equal, clues, options, solved, mistakes, linesFor, compatible, tryLine, forced, deduce, hint });
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PencilEngine;
})(typeof window === 'undefined' ? globalThis : window);
