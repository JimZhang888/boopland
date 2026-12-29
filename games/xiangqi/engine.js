/* Pure Xiangqi rules. UMD: directly openable in a browser and require-able in Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Xiangqi = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const W = 9, H = 10;
  const opposite = s => s === 'r' ? 'b' : 'r';
  const index = (x, y) => y * W + x;
  const inside = (x, y) => x >= 0 && x < W && y >= 0 && y < H;
  const palace = (x, y, side) => x >= 3 && x <= 5 && (side === 'r' ? y >= 7 && y <= 9 : y >= 0 && y <= 2);
  const crossed = (y, side) => side === 'r' ? y <= 4 : y >= 5;
  const key = (board, turn) => board.map(p => p || '..').join('') + turn;

  function position(entries, turn = 'r') {
    const board = Array(90).fill(null);
    for (const [piece, x, y] of entries) board[index(x, y)] = piece;
    return stateFromBoard(board, turn);
  }
  function stateFromBoard(board, turn = 'r') {
    return { board: board.slice(), turn, halfmove: 0, ply: 0, keys: [key(board, turn)], checks: [] };
  }
  function initial() {
    const board = Array(90).fill(null);
    const back = ['R', 'H', 'E', 'A', 'K', 'A', 'E', 'H', 'R'];
    for (let x = 0; x < W; x++) {
      board[index(x, 0)] = 'b' + back[x]; board[index(x, 9)] = 'r' + back[x];
      if (x % 2 === 0) { board[index(x, 3)] = 'bP'; board[index(x, 6)] = 'rP'; }
    }
    for (const x of [1, 7]) { board[index(x, 2)] = 'bC'; board[index(x, 7)] = 'rC'; }
    return stateFromBoard(board);
  }
  function scenario(id) {
    if (id === 'classic') return initial();
    const base = [['rK', 4, 9], ['bK', 4, 0]];
    const layouts = {
      rook: [['bA', 4, 1], ['rR', 4, 2], ['rR', 0, 1]],
      cannon: [['rP', 4, 2], ['rP', 3, 1], ['rP', 5, 1], ['rC', 0, 3]],
      pawns: [['rP', 4, 2], ['rP', 3, 1], ['rP', 5, 1], ['rR', 0, 1]],
      horse: [['rH', 2, 6], ['rR', 8, 7], ['rP', 4, 5], ['bR', 0, 2], ['bA', 3, 0], ['bA', 5, 0], ['bP', 6, 4]]
    };
    if (!layouts[id]) throw new Error('Unknown scenario');
    return position(base.concat(layouts[id]));
  }

  // Geometric destinations, including attacks on the opposing general.
  // The legal move filter below never allows playing a general capture.
  function targets(board, from) {
    const piece = board[from];
    if (!piece) return [];
    const side = piece[0], type = piece[1], x = from % W, y = Math.floor(from / W), result = [];
    function add(nx, ny) {
      if (!inside(nx, ny)) return;
      const to = index(nx, ny);
      if (!board[to] || board[to][0] !== side) result.push(to);
    }
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    if (type === 'R' || type === 'C') {
      for (const [dx, dy] of dirs) {
        let screen = false;
        for (let nx = x + dx, ny = y + dy; inside(nx, ny); nx += dx, ny += dy) {
          const to = index(nx, ny), target = board[to];
          if (type === 'R') {
            if (!target) result.push(to);
            else { if (target[0] !== side) result.push(to); break; }
          } else if (!screen) {
            if (!target) result.push(to);
            else screen = true;
          } else if (target) {
            if (target[0] !== side) result.push(to);
            break;
          }
        }
      }
    } else if (type === 'H') {
      for (const [dx, dy] of [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[-1,2],[1,-2],[-1,-2]]) {
        const lx = x + (Math.abs(dx) === 2 ? Math.sign(dx) : 0);
        const ly = y + (Math.abs(dy) === 2 ? Math.sign(dy) : 0);
        if (inside(lx, ly) && !board[index(lx, ly)]) add(x + dx, y + dy);
      }
    } else if (type === 'E') {
      for (const [dx, dy] of [[2,2],[2,-2],[-2,2],[-2,-2]]) {
        const nx = x + dx, ny = y + dy;
        if (inside(nx, ny) && !crossed(ny, side) && !board[index(x + dx / 2, y + dy / 2)]) add(nx, ny);
      }
    } else if (type === 'A') {
      for (const [dx, dy] of [[1,1],[1,-1],[-1,1],[-1,-1]]) if (palace(x + dx, y + dy, side)) add(x + dx, y + dy);
    } else if (type === 'K') {
      for (const [dx, dy] of dirs) if (palace(x + dx, y + dy, side)) add(x + dx, y + dy);
      for (const dy of [-1, 1]) {
        for (let ny = y + dy; inside(x, ny); ny += dy) {
          const p = board[index(x, ny)];
          if (p) { if (p === opposite(side) + 'K') result.push(index(x, ny)); break; }
        }
      }
    } else if (type === 'P') {
      add(x, y + (side === 'r' ? -1 : 1));
      if (crossed(y, side)) { add(x - 1, y); add(x + 1, y); }
    }
    return result;
  }
  function inCheck(board, side) {
    const king = board.indexOf(side + 'K');
    if (king < 0) return true;
    for (let from = 0; from < 90; from++) if (board[from] && board[from][0] !== side && targets(board, from).includes(king)) return true;
    return false;
  }
  function movedBoard(board, move) {
    const next = board.slice(); next[move.to] = next[move.from]; next[move.from] = null; return next;
  }
  function legalMoves(state, side = state.turn) {
    if (!state.board.includes(side + 'K') || !state.board.includes(opposite(side) + 'K')) return [];
    const moves = [];
    for (let from = 0; from < 90; from++) {
      if (!state.board[from] || state.board[from][0] !== side) continue;
      for (const to of targets(state.board, from)) {
        if (state.board[to]?.[1] === 'K') continue;
        const move = { from, to };
        if (!inCheck(movedBoard(state.board, move), side)) moves.push(move);
      }
    }
    return moves;
  }
  function repeatedResult(state) {
    const current = key(state.board, state.turn), occurrences = [];
    state.keys.forEach((k, i) => { if (k === current) occurrences.push(i); });
    if (occurrences.length < 3) return null;
    const start = occurrences[occurrences.length - 3];
    const cycle = state.checks.slice(start);
    const checkers = ['r', 'b'].filter(side => {
      const turns = cycle.filter(c => c.side === side);
      return turns.length > 0 && turns.every(c => c.check);
    });
    if (checkers.length === 1) return { over: true, winner: opposite(checkers[0]), reason: 'perpetual' };
    return { over: true, winner: null, reason: 'repetition' };
  }
  function status(state, suppliedMoves) {
    if (!state.board.includes('rK')) return { over: true, winner: 'b', reason: 'mate' };
    if (!state.board.includes('bK')) return { over: true, winner: 'r', reason: 'mate' };
    const moves = suppliedMoves || legalMoves(state);
    const check = inCheck(state.board, state.turn);
    if (!moves.length) return { over: true, winner: opposite(state.turn), reason: check ? 'mate' : 'stalemate' };
    const repetition = repeatedResult(state);
    if (repetition) return repetition;
    if (state.halfmove >= 120) return { over: true, winner: null, reason: 'quiet' };
    return { over: false, winner: null, reason: check ? 'check' : 'playing' };
  }
  function advance(state, move, track = true) {
    const piece = state.board[move.from], captured = state.board[move.to];
    const board = movedBoard(state.board, move), turn = opposite(state.turn);
    return {
      board, turn, halfmove: captured || piece[1] === 'P' ? 0 : state.halfmove + 1, ply: state.ply + 1,
      keys: track ? state.keys.concat(key(board, turn)) : [],
      checks: track ? state.checks.concat({ side: state.turn, check: inCheck(board, turn) }) : []
    };
  }
  function play(state, move) {
    const legal = legalMoves(state);
    if (status(state, legal).over || !move || !legal.some(m => m.from === move.from && m.to === move.to)) throw new Error('Illegal move');
    return advance(state, move);
  }
  // Look for a capture on the last landing square that admits no legal recapture.
  // This is a two-ply observation, not an evaluation of the whole exchange.
  function looseCaptures(state, to) {
    if (!state.board[to] || state.board[to][0] === state.turn) return [];
    if (!state.board.some((p, i) => p?.[0] === state.turn && targets(state.board, i).includes(to))) return [];
    const moves = legalMoves(state);
    if (status(state, moves).over) return [];
    return moves.filter(m => m.to === to && !legalMoves(advance(state, m, false)).some(reply => reply.to === to));
  }
  const values = { K: 20000, R: 900, C: 450, H: 420, E: 200, A: 200, P: 110 };
  function evaluate(board, side) {
    let score = 0;
    board.forEach((p, i) => {
      if (!p) return;
      const x = i % 9, y = Math.floor(i / 9), progress = p[0] === 'r' ? 9 - y : y;
      let value = values[p[1]];
      if (p[1] === 'P') value += crossed(y, p[0]) ? 95 + (4 - Math.abs(4 - x)) * 10 : progress * 4;
      if (p[1] === 'H' || p[1] === 'C') value += (4 - Math.abs(4 - x)) * 6;
      score += p[0] === side ? value : -value;
    });
    return score;
  }
  function seeded(seed) {
    let n = seed >>> 0;
    return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
  }
  // Deterministic bounded iterative-deepening negamax; budgets count nodes, not wall time.
  function chooseMove(state, difficulty = 'easy', seed = 1) {
    const rootMoves = legalMoves(state);
    if (status(state, rootMoves).over) return null;
    const random = seeded(seed), strong = difficulty === 'strong';
    const limit = strong ? 9000 : 800, maxDepth = strong ? 3 : 1;
    let nodes = 0, aborted = false, reached = 0;
    const order = (s, moves) => moves.map(m => ({ m, rank: s.board[m.to] ? 10 * values[s.board[m.to][1]] - values[s.board[m.from][1]] : 0 })).sort((a,b) => b.rank-a.rank).map(o=>o.m);
    function search(s, depth, alpha, beta, distance) {
      if (++nodes > limit) { aborted = true; return 0; }
      const moves = legalMoves(s);
      if (!moves.length) return -100000 + distance;
      if (s.halfmove >= 120) return 0;
      if (!depth) return evaluate(s.board, s.turn);
      let best = -Infinity;
      for (const m of order(s, moves)) {
        const score = -search(advance(s, m, false), depth - 1, -beta, -alpha, distance + 1);
        if (aborted) return 0;
        best = Math.max(best, score); alpha = Math.max(alpha, score);
        if (alpha >= beta) break;
      }
      return best;
    }
    let ordered = rootMoves.map(m => ({ m, tie: random() })).sort((a,b)=>a.tie-b.tie).map(v=>v.m);
    let bestMove = ordered[0], bestScore = 0;
    for (let depth = 1; depth <= maxDepth; depth++) {
      let iterationMove = bestMove, iterationScore = -Infinity, alpha = -Infinity;
      for (const move of ordered) {
        const next = advance(state, move);
        const repeat = repeatedResult(next);
        const score = repeat ? (repeat.winner === null ? 0 : repeat.winner === state.turn ? 99999 : -99999) : -search(next, depth - 1, -Infinity, -alpha, 1);
        if (aborted) break;
        if (score > iterationScore) { iterationScore = score; iterationMove = move; }
        alpha = Math.max(alpha, score);
      }
      if (aborted) break;
      bestMove = iterationMove; bestScore = iterationScore; reached = depth;
      ordered = [bestMove, ...order(state, rootMoves).filter(m => m.from !== bestMove.from || m.to !== bestMove.to)];
      if (bestScore > 99000) break;
    }
    return { ...bestMove, score: bestScore, depth: reached, nodes };
  }
  return Object.freeze({ W, H, index, inside, palace, crossed, opposite, key, position, stateFromBoard, initial, scenario, targets, inCheck, legalMoves, status, play, looseCaptures, chooseMove, seeded, evaluate });
});
