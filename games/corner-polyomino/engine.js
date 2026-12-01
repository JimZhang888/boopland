(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CornerEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SIZE = 14;
  const STARTS = Object.freeze([Object.freeze([4, 4]), Object.freeze([9, 9])]);
  const EDGES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIAGONALS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const definitions = [
    ['I1', [[0, 0]]], ['I2', [[0, 0], [1, 0]]],
    ['I3', [[0, 0], [1, 0], [2, 0]]], ['V3', [[0, 0], [0, 1], [1, 1]]],
    ['I4', [[0, 0], [1, 0], [2, 0], [3, 0]]],
    ['O4', [[0, 0], [1, 0], [0, 1], [1, 1]]],
    ['T4', [[0, 0], [1, 0], [2, 0], [1, 1]]],
    ['L4', [[0, 0], [0, 1], [0, 2], [1, 2]]],
    ['Z4', [[0, 0], [1, 0], [1, 1], [2, 1]]],
    ['F5', [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]]],
    ['I5', [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]]],
    ['L5', [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]]],
    ['N5', [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]]],
    ['P5', [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]]],
    ['T5', [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]]],
    ['U5', [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]]],
    ['V5', [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]]],
    ['W5', [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]]],
    ['X5', [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]],
    ['Y5', [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1]]],
    ['Z5', [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]]]
  ];
  function normalize(cells) {
    const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1]));
    return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  const shapeKey = cells => normalize(cells).map(c => c.join(',')).join(';');
  function transform(cells, rotation = 0, mirror = false) {
    let result = cells.map(([x, y]) => [mirror ? -x : x, y]);
    for (let i = 0; i < ((rotation % 4) + 4) % 4; i++) result = result.map(([x, y]) => [-y, x]);
    return normalize(result);
  }
  function orientations(cells) {
    const seen = new Set(), list = [];
    for (const flip of [false, true]) for (let rot = 0; rot < 4; rot++) {
      const shape = transform(cells, rot, flip), key = shapeKey(shape);
      if (!seen.has(key)) { seen.add(key); list.push(shape); }
    }
    return list;
  }
  const PIECES = Object.freeze(definitions.map(([id, cells]) => Object.freeze({
    id, size: cells.length,
    variants: Object.freeze(orientations(cells).map(shape => Object.freeze(shape.map(Object.freeze))))
  })));
  const BY_ID = Object.freeze(Object.assign(Object.create(null), Object.fromEntries(PIECES.map(p => [p.id, p]))));
  const TOTAL = PIECES.reduce((n, p) => n + p.size, 0);
  const inside = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
  const cell = (state, x, y) => inside(x, y) ? state.board[y * SIZE + x] : -2;
  function newGame(options = {}) {
    const first = options.first === 1 ? 1 : 0;
    return { board: Array(SIZE * SIZE).fill(-1), used: [[], []], turn: first, first,
      history: [], passes: 0, skipped: [], status: 'playing' };
  }
  function moveCells(move) {
    const piece = move && BY_ID[move.piece];
    if (!piece || !Number.isInteger(move.orientation) || !piece.variants[move.orientation] ||
        !Number.isInteger(move.x) || !Number.isInteger(move.y)) return null;
    return piece.variants[move.orientation].map(([x, y]) => [x + move.x, y + move.y]);
  }
  function validateMove(state, move, player = state.turn) {
    if (state.status !== 'playing') return { ok: false, reason: 'over' };
    if (player !== 0 && player !== 1) return { ok: false, reason: 'piece' };
    const cells = moveCells(move);
    if (!cells) return { ok: false, reason: 'piece' };
    if (state.used[player].includes(move.piece)) return { ok: false, reason: 'used' };
    if (cells.some(([x, y]) => !inside(x, y))) return { ok: false, reason: 'bounds' };
    if (cells.some(([x, y]) => cell(state, x, y) !== -1)) return { ok: false, reason: 'overlap' };
    if (state.used[player].length === 0) {
      return cells.some(([x, y]) => x === STARTS[player][0] && y === STARTS[player][1])
        ? { ok: true, reason: 'valid' } : { ok: false, reason: 'start' };
    }
    if (cells.some(([x, y]) => EDGES.some(([dx, dy]) => cell(state, x + dx, y + dy) === player)))
      return { ok: false, reason: 'edge' };
    if (!cells.some(([x, y]) => DIAGONALS.some(([dx, dy]) => cell(state, x + dx, y + dy) === player)))
      return { ok: false, reason: 'corner' };
    return { ok: true, reason: 'valid' };
  }
  function anchors(state, player) {
    if (!state.used[player].length) return cell(state, ...STARTS[player]) === -1 ? [STARTS[player].slice()] : [];
    const result = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      if (cell(state, x, y) !== -1) continue;
      if (EDGES.some(([dx, dy]) => cell(state, x + dx, y + dy) === player)) continue;
      if (DIAGONALS.some(([dx, dy]) => cell(state, x + dx, y + dy) === player)) result.push([x, y]);
    }
    return result;
  }
  function* moves(state, player = state.turn, pieceId) {
    if (state.status !== 'playing') return;
    const available = anchors(state, player), seen = new Set();
    for (const piece of PIECES) {
      if ((pieceId && piece.id !== pieceId) || state.used[player].includes(piece.id)) continue;
      for (let orientation = 0; orientation < piece.variants.length; orientation++) {
        const shape = piece.variants[orientation];
        for (const [ax, ay] of available) for (const [cx, cy] of shape) {
          const x = ax - cx, y = ay - cy, key = `${piece.id}:${orientation}:${x}:${y}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const move = { piece: piece.id, orientation, x, y };
          if (validateMove(state, move, player).ok) yield move;
        }
      }
    }
  }
  const legalMoves = (state, player = state.turn, pieceId) => Array.from(moves(state, player, pieceId));
  const hasMove = (state, player = state.turn) => !moves(state, player).next().done;
  function settle(state) {
    if (state.status === 'over') return state;
    const next = { ...state, skipped: [] };
    while (!hasMove(next, next.turn)) {
      next.skipped.push(next.turn);
      next.passes++;
      if (next.passes >= 2) { next.status = 'over'; break; }
      next.turn = 1 - next.turn;
    }
    return next;
  }
  function applyMove(state, move) {
    if (move && move.player !== undefined && move.player !== state.turn) throw new Error('turn');
    const verdict = validateMove(state, move);
    if (!verdict.ok) throw new Error(verdict.reason);
    const player = state.turn, board = state.board.slice(), used = state.used.map(list => list.slice());
    for (const [x, y] of moveCells(move)) board[y * SIZE + x] = player;
    used[player].push(move.piece);
    const record = { player, piece: move.piece, orientation: move.orientation, x: move.x, y: move.y };
    return settle({ ...state, board, used, turn: 1 - player, passes: 0,
      history: [...state.history, record] });
  }
  function remaining(state, player) {
    return PIECES.filter(p => !state.used[player].includes(p.id)).reduce((sum, p) => sum + p.size, 0);
  }
  function score(state) {
    const left = [remaining(state, 0), remaining(state, 1)];
    return { remaining: left, placed: left.map(n => TOTAL - n),
      winner: left[0] === left[1] ? null : left[0] < left[1] ? 0 : 1 };
  }
  function replay(history, options = {}) {
    if (!Array.isArray(history) || history.length > 42) throw new Error('history');
    return history.reduce((state, move) => {
      if (!move || move.player !== state.turn) throw new Error('turn');
      return applyMove(state, move);
    }, newGame(options));
  }
  function rng(seed) {
    let value = seed >>> 0;
    return function () {
      value += 0x6D2B79F5;
      let t = value;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function chooseMove(state, difficulty = 'normal', random = rng(1)) {
    const list = legalMoves(state);
    if (!list.length) return null;
    if (difficulty === 'easy') {
      // A little preference for large pieces, but no planning.
      const bag = list.filter(m => BY_ID[m.piece].size >= (random() < 0.65 ? 4 : 1));
      const choices = bag.length ? bag : list;
      return choices[Math.floor(random() * choices.length)];
    }
    const player = state.turn, enemy = 1 - player;
    const oldAnchors = anchors(state, player).length, enemyAnchors = anchors(state, enemy);
    const ranked = list.map(move => {
      const cells = moveCells(move);
      let central = 0, reach = 0, pressure = 0;
      for (const [x, y] of cells) {
        central += (13 - Math.abs(x - 6.5) - Math.abs(y - 6.5)) / cells.length;
        reach += (Math.abs(x - STARTS[player][0]) + Math.abs(y - STARTS[player][1])) / cells.length;
        if (enemyAnchors.some(([ex, ey]) => ex === x && ey === y)) pressure++;
      }
      return { move, value: cells.length * 12 + central * 0.65 + reach * 0.3 + pressure * 1.2 + random() * 2 };
    }).sort((a, b) => b.value - a.value);
    if (difficulty !== 'hard') return ranked[0].move;
    // Re-evaluate a bounded shortlist by the corners each placement opens and closes.
    let best = ranked[0], bestValue = -Infinity;
    for (const candidate of ranked.slice(0, 64)) {
      const board = state.board.slice(), used = state.used.map(a => a.slice());
      for (const [x, y] of moveCells(candidate.move)) board[y * SIZE + x] = player;
      used[player].push(candidate.move.piece);
      const simulated = { ...state, board, used };
      const own = anchors(simulated, player), other = anchors(simulated, enemy);
      const spread = new Set(own.map(([x, y]) => `${Math.floor(x / 4)},${Math.floor(y / 4)}`)).size;
      const value = candidate.value + (own.length - oldAnchors) * 2.3 +
        (enemyAnchors.length - other.length) * 1.8 + spread * 1.7;
      if (value > bestValue) { bestValue = value; best = candidate; }
    }
    return best.move;
  }
  return Object.freeze({ SIZE, STARTS, PIECES, BY_ID, TOTAL, normalize, shapeKey, transform,
    orientations, newGame, moveCells, validateMove, anchors, moves, legalMoves, hasMove,
    settle, applyMove, remaining, score, replay, rng, chooseMove });
});
