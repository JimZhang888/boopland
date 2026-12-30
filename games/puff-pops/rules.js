// Columns read from the floor up. A cell number is column * 10 + height.
const PuffRules = (() => {
  'use strict';
  const count = b => b.reduce((n, c) => n + c.length, 0);
  function groups(board) {
    const seen = new Set(), all = [];
    for (let x = 0; x < board.length; ++x) {
      for (let y = 0; y < board[x].length; ++y) {
        const first = x * 10 + y;
        if (seen.has(first)) continue;
        const cells = [first], kind = board[x][y];
        seen.add(first);
        for (const cell of cells) {
          for (const p of [cell - 1, cell + 1, cell - 10, cell + 10]) {
            if (!seen.has(p) && board[Math.floor(p / 10)]?.[p % 10] === kind) {
              cells.push(p);
              seen.add(p);
            }
          }
        }
        all.push(cells);
      }
    }
    return all;
  }

  function remove(board, cells, moves) {
    const gone = new Set(cells), next = [];
    for (let x = 0; x < board.length; x++) {
      let col = '';
      for (let y = 0; y < board[x].length; y++) {
        const id = x * 10 + y;
        if (gone.has(id)) continue;
        if (moves) moves.push({ id, x: next.length, y: col.length });
        col += board[x][y];
      }
      if (col) next.push(col);
    }
    return next;
  }

  // A seam forms only where the fall or the column slide joins
  // previously separate groups. Singletons can also join this way.
  function connections(previous, moves, after) {
    const origin = new Map();
    for (const m of moves) origin.set(m.x * 10 + m.y, previous.find(g => g.includes(m.id)));
    return after.filter(g => g.some(id => origin.get(id) !== origin.get(g[0])));
  }
  // An exhaustive search with a hard work limit for candidate boards.
  // Negative scores denote dead ends. A single remaining puff of a kind
  // can never be removed, even after columns slide together.
  function search(start, limit = 16000) {
    const cache = new Map();
    let visits = 0;
    function visit(board) {
      if (!board.length) return { score: 0, low: 0, chance: 1, depth: 0 };
      const key = board.join('.');
      if (cache.has(key)) return cache.get(key);
      if (++visits > limit) return null;
      const result = { score: -1, low: Infinity, chance: 0, depth: 0 };
      cache.set(key, result);
      const counts = [0, 0, 0, 0, 0];
      for (const col of board) for (const ch of col) counts[ch]++;
      if (counts.includes(1)) return result;
      const options = groups(board).filter(c => c.length > 1);
      for (const cells of options) {
        const tail = visit(remove(board, cells));
        if (!tail) return null;
        if (tail.score < 0) continue;
        result.chance += tail.chance / options.length;
        const gain = cells.length ** 2;
        result.low = Math.min(result.low, gain + tail.low);
        if (gain + tail.score > result.score) {
          result.score = gain + tail.score;
          result.move = cells[0];
          result.depth = tail.depth + 1;
        }
      }
      return result;
    }
    const best = visit(start);
    return best && { ...best, visits };
  }

  function targets({ score, low }, fraction) {
    return [low + 2 * Math.ceil((score - low) * .20), low + 2 * Math.ceil((score - low) * fraction / 2)];
  }
  function roll(heights, colors, random = Math.random, stick = .27) {
    const board = [];
    for (let x = 0; x < heights.length; ++x) {
      let col = '';
      for (let y = 0; y < heights[x]; ++y) {
        const adj = random() < .5 ? col[y - 1] : board[x - 1]?.[y];
        col += adj != null && random() < stick ? adj : Math.floor(random() * colors);
      }
      board.push(col);
    }
    return board;
  }
  function shuffle() {
    for (let i = 0; i < 80; ++i) {
      const board = roll([4,5,6,6,5,4], 3);
      const solution = search(board, 1200);
      if (solution && solution.score > solution.low && solution.chance > .04) {
        return [board.join('.'), ...targets(solution, .84)];
      }
    }
    // A known clearable design, recolored.
    const b = '0011.0021.2222.0021.0011'.replace(/\d/g, d => (+d + 1) % 3);
    return [b, ...targets(search(b.split('.')), .8)];
  }
  return { groups, remove, connections, count, search, targets, roll, shuffle };
})();