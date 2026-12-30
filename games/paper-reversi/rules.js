/* Classic script so the same rules work offline and in the regression tests. */
function createReversi() {
  'use strict';
  const BLACK = 1, WHITE = -1, EMPTY = 0;
  const directions = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];
  const corners = [
    { square: 0, sides: [1, 8], diagonal: 9 },
    { square: 7, sides: [6, 15], diagonal: 14 },
    { square: 56, sides: [48, 57], diagonal: 49 },
    { square: 63, sides: [55, 62], diagonal: 54 }
  ];

  const rays = Array.from({length:64}, (_, i) => directions.map(([dy, dx]) => {
    const line = [];
    let y = i >> 3, x = i & 7;
    while ((y += dy) >= 0 && y < 8 && (x += dx) >= 0 && x < 8) line.push(y*8+x);
    return line;
  }).filter(line => line.length >= 2));

  function captures(board, side, square) {
    const flipped = [];
    if (!side || board[square] !== EMPTY || !Number.isInteger(square)) return flipped;
    for (const ray of rays[square]) {
      if (board[ray[0]] !== -side) continue;
      let n = 1;
      while (board[ray[n]] === -side) n++;
      if (board[ray[n]] === side) for (let k = 0; k < n; k++) flipped.push(ray[k]);
    }
    return flipped;
  }
  function legalMoves(board, side) {
    const moves = [];
    for (let square = 0; square < 64; square++) {
      if (board[square] !== EMPTY) continue;
      const flips = captures(board, side, square);
      if (flips.length) moves.push({ square, flips });
    }
    return moves;
  }

  function resolveTurn(board, next, few=false) {
    const moves = legalMoves(board, next);
    if (moves.length) return { board, few, turn: next, moves, passed: EMPTY };
    const other = legalMoves(board, -next);
    if (other.length) return { board, few, turn: -next, moves: other, passed: next };
    return { board, few, turn: EMPTY, moves: [], passed: EMPTY };
  }

  function opening(few=false) {
    const board = new Int8Array(64);
    board[27] = board[36] = WHITE;
    board[28] = board[35] = BLACK;
    return resolveTurn(board, BLACK, few);
  }

  function place(board, side, move) {
    const next = board.slice();
    next[move.square] = side;
    for (const square of move.flips) next[square] = side;
    return next;
  }

  function play(state, square) {
    const move = state.moves.find(candidate => candidate.square === square);
    return move ? resolveTurn(place(state.board, state.turn, move), -state.turn, state.few) : state;
  }

  function count(board) {
    let black = 0, white = 0;
    for (const disc of board) {
      if (disc === BLACK) black++;
      if (disc === WHITE) white++;
    }
    return { black, white };
  }

  // Evaluate from the perspective of the player choosing the computer move.
  function evaluate(state, perspective) {
    const board = state.board;
    const { black, white } = count(board);
    const sense = state.few ? -1 : 1;
    const margin = (black - white) * perspective * sense;
    if (!state.turn) return Math.sign(margin) * 10000 + margin;

    const otherMoves = state.passed ? 0 : legalMoves(board, -state.turn).length;
    const mobility = (state.moves.length - otherMoves) * state.turn * perspective;
    let value = 8 * mobility + (black + white > 50 ? 4 : 0.5) * margin;
    for (const { square, sides, diagonal } of corners) {
      value += 155 * board[square] * perspective * sense;
      if (board[square] === EMPTY) {
        value -= (32 * board[diagonal] + 16 * (board[sides[0]] + board[sides[1]])) * perspective * sense;
      }
    }
    return value;
  }

  const isCorner = i => i === 0 || i === 7 || i === 56 || i === 63;
  const edge = i => !(i & 7) || (i & 7) === 7 || i < 8 || i >= 56;
  const empties = b => b.reduce((n, x) => n + !x, 0);
  const margin = (b, p) => p * b.reduce((n, x) => n+x, 0);
  const priority = i => isCorner(i) ? 50 : edge(i) ? 5 : 0;

  // Negamax on a private board. A pass changes perspective, never the
  // number of vacant squares. Stop after two passes even if holes remain.
  // Negate the objective at the leaves, including double passes. Reversing
  // the list of optimal standard moves would assume a cooperative rival.
  function endgame(board, side, holes, alpha, beta, sense, passed = false) {
    let best = -65;
    for (const i of holes) {
      if (board[i]) continue;
      const flips = captures(board, side, i);
      if (!flips.length) continue;
      board[i] = side;
      for (const f of flips) board[f] = side;
      const value = -endgame(board, -side, holes, -beta, -alpha, sense);
      board[i] = EMPTY;
      for (const f of flips) board[f] = -side;
      if (value >= beta) return value;
      best = Math.max(value, best);
      alpha = Math.max(value, alpha);
    }
    if (best !== -65) return best;
    return passed ? sense * margin(board, side) : -endgame(board, -side, holes, -beta, -alpha, sense, true);
  }

  function exactMoves(state) {
    if (empties(state.board) > 10) throw new RangeError('Endgame requires ≤ 10 empty squares');
    const holes = Array.from(state.board.keys()).filter(i => !state.board[i]).sort((a,b) => priority(b)-priority(a));
    return state.moves.map(m => ({
      square:m.square, value:-endgame(place(state.board,state.turn,m), -state.turn, holes, -65, 65, state.few ? -1 : 1)
    })).sort((a,b) => b.value-a.value);
  }

  // Frontier discs touch empty space. Connected runs from an occupied
  // corner cannot be flipped, even if the other end of that edge changes.
  const neighbors = Array.from({length:64}, (_, i) => directions.map(([dy,dx]) =>
    (i&7)+dx < 0 || (i&7)+dx > 7 ? -1 : i+8*dy+dx).filter(n => n >= 0 && n < 64));
  function positional(state, p) {
    const b = state.board;
    let value = evaluate(state,p);
    for (let i=0;i<64;i++) {
      if (b[i] && neighbors[i].some(j => !b[j])) value -= 3*b[i]*p;
    }
    for (const {square, sides} of corners) if (b[square]) {
      for (const start of sides) {
        for (let n=1;n<7 && b[square+n*(start-square)]===b[square];n++) value += b[square]*p*(state.few?-10:10);
      }
    }
    return value;
  }

  function search(state, p, depth, alpha, beta, strong) {
    if (!state.turn || depth === 0) return state.turn && strong ? positional(state,p) : evaluate(state,p);
    const maximize = state.turn === p;
    let best = maximize ? -Infinity : Infinity;
    const moves = state.moves;
    if (strong) moves.sort((a,b) => priority(b.square)-priority(a.square) || a.flips.length-b.flips.length);
    for (const move of moves) {
      const next = resolveTurn(place(state.board, state.turn, move), -state.turn, state.few);
      const value = search(next, p, depth - 1, alpha, beta, strong);
      best = maximize ? Math.max(best, value) : Math.min(best, value);
      if (maximize) alpha = Math.max(alpha, best);
      else beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  function rank(state, depth=2, strong=false, limit=8) {
    if (empties(state.board) <= limit) return exactMoves(state);
    return state.moves.map(({square}) => ({
      square, value:search(play(state,square), state.turn, depth-1, -Infinity, Infinity, strong)
    })).sort((a,b) => b.value-a.value);
  }
  function chooseMove(state, level, random = Math.random) {
    if (!state.moves.length) return null;
    const sample = pool => pool[Math.floor(random()*pool.length)].square;
    if (level === 'easy') return sample(state.moves);
    const strong = level === 'expert';
    const ranked = level === 'greedy'
      ? state.moves.map(m => ({square:m.square,value:(state.few?-1:1)*(m.flips.length + (isCorner(m.square)?20:0))})).sort((a,b)=>b.value-a.value)
      : rank(state, strong ? 4 : 2, strong, strong ? 10 : 6);
    return sample(ranked.filter(m => m.value === ranked[0].value));
  }

  function inspect(state, square) {
    const m = state.moves.find(v => v.square === square);
    const next = play(state,square);
    const replies = next.turn === -state.turn ? next.moves : [];
    const gift = replies.find(v => isCorner(v.square))?.square;
    const rays = new Set(m.flips.map(f => Math.sign((f>>3)-(square>>3))*3 + Math.sign((f&7)-(square&7))));
    return {square, flips:m.flips, rays:rays.size, replies:replies.length, gift, pass:!!next.passed,
      corner:isCorner(square), end:!next.turn};
  }
  function analyze(state) {
    const exact = empties(state.board)<=8;
    return rank(state, 2, true).map(m => ({...inspect(state,m.square), value:m.value, exact}));
  }

  // Keep actual and suggested replies on the same scale. Do not call a
  // small heuristic difference an error. Exact swings are in real discs.
  function mistakes(states, line, player) {
    const notes = [];
    line.forEach((square, i) => {
      const state = states[i];
      if (player && state.turn !== player) return;
      const list = analyze(state), best = list[0], actual = list.find(m=>m.square === square);
      const loss = best.value-actual.value;
      if (loss >= (best.exact ? 1 : 30)) notes.push({i,best,actual,loss});
    });
    return notes.sort((a,b) => Number(b.best.exact)-Number(a.best.exact) || b.loss-a.loss);
  }
  return {BLACK, WHITE, EMPTY, captures, legalMoves, resolveTurn, opening, play, count, chooseMove,
    inspect, exactMoves, analyze, mistakes, margin, empties};
}
const PaperReversi = createReversi();
if (typeof module === 'object' && module.exports) module.exports = PaperReversi;
