/* A position is a bipartite graph. Rows and columns are vertices, and a
   pile is an edge. Crossing it scores its weight and removes it forever. */
(function (root) {
  'use strict';

  // Arrow piles consume one edge as usual, but send the opposite player
  // to the next parallel lane. Hint search and replays share this same map.
  const arrowPile = (n, i) => (Math.floor(i / n) + i % n) % 3 === 0;
  function position(piles, start, moves = [], shift = false) {
    const n = Math.sqrt(piles.length);
    const lines = Array.from({length: n * 2}, () => 0);
    let mask = 0, line = start, count = 0;
    const score = [0, 0];
    const next = new Uint8Array(2 * n * n);
    piles.forEach((v, i) => {
      const row = Math.floor(i / n), col = n + i % n;
      const step = shift && arrowPile(n,i) ? 1 : 0;
      next[i] = n + (col - n + step) % n;
      next[i + piles.length] = (row + step) % n;
      if (v) {
        count++;
        mask |= 1 << i;
        lines[row] |= 1 << i;
        lines[col] |= 1 << i;
      }
    });
    let side = 0;
    for (const i of moves) {
      if (!Number.isInteger(i) || i < 0 || i >= piles.length || !(mask & lines[line] & 1 << i)) {
        throw new Error('Illegal move');
      }
      mask ^= 1 << i;
      score[side] += piles[i];
      line = next[i + side * piles.length];
      side ^= 1;
      count--;
    }
    const options = piles.flatMap((v, i) => mask & lines[line] & 1 << i ? [i] : []);
    return {piles, n, mask, count, lines, line, next, side, score, options};
  }

  // Score from the mover's perspective. Only complete depth passes are
  // compared. A partially explored branch must never look like a forced win.
  function rank(state, skill = 2) {
    const {piles, n, mask, count, lines, next, side, options} = state;
    const depth = skill === 0 ? 1 : skill === 1 ? 3 : count <= 16 ? count : 7;
    const budget = count <= 16 ? Infinity : 14000;
    let nodes = 0;
    const exhausted = {};
    function pass(limit) {
      const memo = new Map();
      function value(left, at, steps) {
        if (++nodes > budget) throw exhausted;
        let choices = left & lines[at];
        if (!choices || !steps) return 0;
        const key = left * 10 + at;
        if (memo.has(key)) return memo.get(key);
        const offset = at >= n ? piles.length : 0;
        let best = -Infinity;
        while (choices) {
          const bit = choices & -choices, i = 31 - Math.clz32(bit);
          best = Math.max(best, piles[i] - value(left ^ bit, next[i + offset], steps - 1));
          choices ^= bit;
        }
        memo.set(key, best);
        return best;
      }
      return options.map(i => ({
        i, margin: piles[i] - value(mask ^ 1 << i, next[i + side * piles.length], limit - 1)
      })).sort((a, b) => b.margin - a.margin || b.i - a.i);
    }
    let used = Math.min(depth, count), choices;
    try { choices = pass(used); }
    catch (err) {
      if (err !== exhausted) throw err;
      used = 5;
      // At most 5 + 5×4 + … + 5×4⁴ further visits on a fresh board.
      nodes = 0;
      choices = pass(used);
    }
    return {choices, exact: used === count, depth: used, nodes};
  }

  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function deal(n, rng = Math.random) {
    const piles = Array.from({length: n*n}, () => 1 + Math.floor(rng()*6));
    const start = Math.floor(rng()*n);
    return {piles, start};
  }

  // Fixed puzzles use at most sixteen live piles, even on a 5×5 grid.
  const book = [
    [1,"615152161"],
    [2,"603600041"],
    [1,"330406206"],
    [0,"205030116"],
    [0,"124005625"],
    [2,"360424245"],
    [1,"520246666"],
    [1,"434431631"],
    [3,"0110643000350045"],
    [0,"1130014340566000"],
    [1,"3455300526001120"],
    [3,"6056542604152010"],
    [0,"4032514542002625"],
    [0,"5303341555610552"],
    [3,"5623622304461234"],
    [3,"5212212221654343"],
    [0,"2300002002005500603016105"],
    [3,"0242205030434005050060000"],
    [4,"0260030004162140301000301"],
    [4,"3600000500062325100212043"],
    [0,"2043000040014203500120135"],
    [4,"2520441006600205040441040"],
    [0,"2304000052036066216002654"],
    [1,"6640303612234200002501500"]
  ];
  function puzzle(index) {
    const [start, cells] = book[index];
    return {piles: Array.from(cells, Number), start};
  }

  function daily(date) {
    const rng = random(Number(date) + 327);
    for (let t = 0; t < 20; t++) {
      const board = deal(4, rng);
      board.piles[Math.floor(rng()*16)] = 0;
      board.piles[Math.floor(rng()*16)] = 0;
      const [best, second] = rank(position(board.piles, board.start)).choices;
      if (second && best.margin > 0 && second.margin <= 0) return board;
    }
    return puzzle(8 + Math.floor(rng()*8));
  }

  function match(n, human, shift = false) {
    let candidate, penalty = Infinity;
    for (let t = 0; t < 6; t++) {
      const board = deal(n);
      const best = rank(position(board.piles, board.start, [], shift)).choices[0].margin;
      const p = Math.abs(best) + (human || best > 0 ? 0 : 10);
      if (p < penalty) { candidate = board; penalty = p; }
      if (penalty <= 2) break;
    }
    return candidate;
  }
  const api = {position, arrowPile, rank, deal, random, puzzle, daily, match, total: book.length};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AcornDuel = api;
})(globalThis);
