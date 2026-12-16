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
  // Obstacles have 180° symmetry. The two stars stay in their original positions.
  const maps = [
    [],
    [[6,0],[6,1],[6,2],[7,4],[7,5],[6,6]],
    [[2,2],[2,3],[3,2],[3,3],[10,2],[11,2],[10,3],[11,3],[6,6],[7,6]],
    [[4,1],[5,1],[8,1],[9,1],[1,4],[1,5],[12,4],[12,5],[4,7],[5,7],[8,7],[9,7]]
  ];
  const validMap = n => Number.isInteger(n) && n >= 0 && n < maps.length;
  function newGame(options = {}) {
    const first = options.first === 1 ? 1 : 0;
    const map = validMap(options.map) ? options.map : 0;
    const board = Array(SIZE * SIZE).fill(-1);
    for (const [x, y] of maps[map]) board[y * SIZE + x] = board[195 - y * SIZE - x] = -2;
    return { map, board, used: [[], []], turn: first, first,
      history: [], passes: 0, skipped: [], status: 'playing' };
  }
  function moveCells(move) {
    const piece = move && typeof move.piece === 'string' && BY_ID[move.piece];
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
    if (cells.some(([x, y]) => cell(state, x, y) !== -1)) return { ok: false, reason: cells.some(([x,y]) => cell(state,x,y) === -2) ? 'rock' : 'overlap' };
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
  // Build the edge exclusion mask once per enumeration. Each candidate must
  // contain an anchor. Test every square against this mask, including terrain.
  function* moves(state, player = state.turn, pieceId) {
    if (state.status !== 'playing') return;
    const available = anchors(state, player);
    if (!available.length) return;
    const free = state.board.map((v, i) => v === -1 &&
      (i % SIZE === 0 || state.board[i-1] !== player) &&
      (i % SIZE === 13 || state.board[i+1] !== player) &&
      state.board[i-SIZE] !== player && state.board[i+SIZE] !== player);
    const seen = new Uint8Array(196);
    let mark = 0;
    for (const piece of PIECES) {
      if ((pieceId && piece.id !== pieceId) || state.used[player].includes(piece.id)) continue;
      for (let orientation = 0; orientation < piece.variants.length; orientation++) {
        const shape = piece.variants[orientation];
        mark++;
        for (const [ax, ay] of available) candidate: for (const [cx, cy] of shape) {
          const x = ax - cx, y = ay - cy, index = y * SIZE + x;
          if (x < 0 || y < 0 || seen[index] === mark) continue;
          seen[index] = mark;
          for (const [dx, dy] of shape)
            if (x + dx >= SIZE || !free[index + dy * SIZE + dx]) continue candidate;
          yield { piece: piece.id, orientation, x, y };
        }
      }
    }
  }
  // The union counts each cell at most once. It describes a single future
  // placement with the present tray, not a promise of eventual territory.
  function space(state, player) {
    const list = legalMoves(state, player), cells = new Set(), pieces = new Set();
    for (const move of list) {
      pieces.add(move.piece);
      for (const [dx,dy] of BY_ID[move.piece].variants[move.orientation])
        cells.add((move.y + dy) * SIZE + move.x + dx);
    }
    const corners = anchors(state, player).filter(([x,y]) => cells.has(y * SIZE + x));
    return { list, cells, pieces, corners };
  }
  function contacts(state, move, player) {
    const links = [], clashes = [];
    for (const [x,y] of moveCells(move)) {
      if (!inside(x,y)) continue;
      if (cell(state,x,y) !== -1) clashes.push([x+.5,y+.5]);
      for (const [dx,dy] of DIAGONALS)
        if (cell(state,x+dx,y+dy) === player) links.push([x+.5+dx/2,y+.5+dy/2]);
      for (const [dx,dy] of EDGES)
        if (cell(state,x+dx,y+dy) === player) clashes.push([x+.5+dx/2,y+.5+dy/2]);
    }
    return { links, clashes };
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
  // Full search for low-branching endings, including repeated turns. A node
  // cap aborts the entire search rather than favouring partially explored moves.
  function solve(state, budget = 600) {
    const root = state.turn, exhausted = {};
    let nodes = 0;
    function search(game, alpha, beta) {
      if (++nodes > budget) throw exhausted;
      if (game.status === 'over') return { value: remaining(game,1-root) - remaining(game,root), line: [] };
      const max = game.turn === root;
      let best = { value: max ? -Infinity : Infinity };
      for (const move of moves(game)) {
        const child = search(applyMove(game,move),alpha,beta);
        if (max ? child.value > best.value : child.value < best.value)
          best = { value: child.value, line: [move,...child.line] };
        if (max) alpha = Math.max(alpha,best.value);
        else beta = Math.min(beta,best.value);
        if (alpha >= beta) break;
      }
      return best;
    }
    try { return { ...search(state,-Infinity,Infinity), nodes }; }
    catch (error) { if (error === exhausted) return null; throw error; }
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
    if (list.length <= 8 && legalMoves(state, enemy).length <= 8) {
      const exact = solve(state, 220);
      if (exact) return exact.line[0];
    }
    // Re-evaluate a bounded shortlist by the corners each placement opens and closes.
    const shortlist = [];
    for (const candidate of ranked.slice(0, 64)) {
      const board = state.board.slice(), used = state.used.map(a => a.slice());
      for (const [x, y] of moveCells(candidate.move)) board[y * SIZE + x] = player;
      used[player].push(candidate.move.piece);
      const simulated = { ...state, board, used };
      const own = anchors(simulated, player), other = anchors(simulated, enemy);
      const spread = new Set(own.map(([x, y]) => `${Math.floor(x / 4)},${Math.floor(y / 4)}`)).size;
      const value = candidate.value + (own.length - oldAnchors) * 2.3 +
        (enemyAnchors.length - other.length) * 1.8 + spread * 1.7;
      shortlist.push({move:candidate.move, value, simulated});
    }
    let bestValue = -Infinity, best;
    for (const candidate of shortlist.sort((a,b) => b.value-a.value).slice(0,7)) {
      const own = space(candidate.simulated,player), other = space(candidate.simulated,enemy);
      const value = candidate.value + (own.cells.size-other.cells.size)*.42 +
        (own.pieces.size-other.pieces.size)*1.35 + (own.corners.length-other.corners.length)*1.1;
      if (value > bestValue) { bestValue = value; best = candidate.move; }
    }
    return best;
  }
  return Object.freeze({ SIZE, STARTS, PIECES, BY_ID, TOTAL, normalize, shapeKey, transform,
    orientations, newGame, moveCells, validateMove, anchors, moves, legalMoves, hasMove,
    settle, applyMove, remaining, score, replay, rng, chooseMove, solve, validMap, space, contacts });
});
