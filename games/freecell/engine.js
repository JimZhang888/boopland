/* FreeCell rules. No DOM, clock, storage or random global state. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FreeCellEngine = factory();
}(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const MAX_SEED = 999999999;
  const rank = card => Math.floor(card / 4) + 1;
  const suit = card => card % 4;
  const red = card => suit(card) === 1 || suit(card) === 2;
  const card = (r, s) => (r - 1) * 4 + s;
  const seedValid = seed => Number.isInteger(seed) && seed >= 1 && seed <= MAX_SEED;
  const clone = board => ({ seed: board.seed, moves: board.moves, columns: board.columns.map(c => c.slice()), cells: board.cells.slice(), foundations: board.foundations.slice() });
  const isWon = board => board.foundations.every(n => n === 13);
  const on = (upper, lower) => rank(upper) === rank(lower) + 1 && red(upper) !== red(lower);

  function deal(seed) {
    if (!seedValid(seed)) throw new RangeError('seed');
    let rng = seed >>> 0;
    const deck = Array.from({ length: 52 }, (_, i) => i);
    const columns = Array.from({ length: 8 }, () => []);
    // The classic 32-bit LCG deal: draw from a rank-major C,D,H,S deck.
    for (let n = 52; n > 0; n--) {
      rng = (Math.imul(rng, 214013) + 2531011) >>> 0;
      const j = ((rng >>> 16) & 32767) % n;
      columns[(52 - n) % 8].push(deck[j]);
      deck[j] = deck[n - 1];
    }
    return { seed, moves: 0, columns, cells: [null, null, null, null], foundations: [0, 0, 0, 0] };
  }

  function validBoard(board) {
    if (!board || !seedValid(board.seed) || !Number.isInteger(board.moves) || board.moves < 0 || board.moves > 1000000) return false;
    if (!Array.isArray(board.columns) || board.columns.length !== 8 || !Array.isArray(board.cells) || board.cells.length !== 4 || !Array.isArray(board.foundations) || board.foundations.length !== 4) return false;
    const seen = new Set();
    function add(c) { if (!Number.isInteger(c) || c < 0 || c > 51 || seen.has(c)) return false; seen.add(c); return true; }
    for (const col of board.columns) {
      if (!Array.isArray(col) || col.length > 52) return false;
      for (const c of col) if (!add(c)) return false;
    }
    for (const c of board.cells) if (c !== null && !add(c)) return false;
    for (let s = 0; s < 4; s++) {
      const h = board.foundations[s];
      if (!Number.isInteger(h) || h < 0 || h > 13) return false;
      for (let r = 1; r <= h; r++) if (!add(card(r, s))) return false;
    }
    return seen.size === 52;
  }

  function validRef(ref, source) {
    return !!ref && ['column', 'cell', ...(source ? [] : ['foundation'])].includes(ref.type) &&
      Number.isInteger(ref.index) && ref.index >= 0 && ref.index < (ref.type === 'column' ? 8 : 4);
  }
  function capacity(board, targetColumn) {
    const free = board.cells.filter(c => c === null).length;
    // The empty destination is occupied by the moving run, so cannot be a buffer.
    const buffers = board.columns.reduce((n, col, i) => n + (col.length === 0 && i !== targetColumn ? 1 : 0), 0);
    return (free + 1) * Math.pow(2, buffers);
  }
  function runLength(column) {
    if (!column.length) return 0;
    let n = 1;
    for (let i = column.length - 2; i >= 0 && on(column[i], column[i + 1]); i--) n++;
    return n;
  }
  function movingCards(board, move) {
    if (move.from.type === 'cell') return [board.cells[move.from.index]];
    return board.columns[move.from.index].slice(-move.count);
  }
  function checkMove(board, move) {
    const fail = error => ({ ok: false, error });
    if (!move || !validRef(move.from, true) || !validRef(move.to, false) || !Number.isInteger(move.count) || move.count < 1 || move.count > 52) return fail('invalid');
    if (isWon(board)) return fail('finished');
    const { from, to, count } = move;
    if (from.type === to.type && from.index === to.index) return fail('same');
    if (from.type === 'cell' && (count !== 1 || board.cells[from.index] === null)) return fail('source');
    if (from.type === 'column') {
      const col = board.columns[from.index];
      if (count > col.length) return fail('source');
      if (count > runLength(col)) return fail('sequence');
    }
    const cards = movingCards(board, move);
    const first = cards[0];
    if (to.type === 'cell') {
      if (count !== 1) return fail('single');
      if (board.cells[to.index] !== null) return fail('occupied');
    } else if (to.type === 'foundation') {
      if (count !== 1) return fail('single');
      if (suit(first) !== to.index || rank(first) !== board.foundations[to.index] + 1) return fail('foundation');
    } else {
      const dest = board.columns[to.index];
      if (dest.length && !on(dest[dest.length - 1], first)) return fail('alternating');
      const limit = capacity(board, to.index);
      if (count > limit) return { ok: false, error: 'capacity', capacity: limit };
    }
    return { ok: true, cards };
  }
  function applyMove(board, move) {
    const result = checkMove(board, move);
    if (!result.ok) return { ...result, board };
    const next = clone(board);
    if (move.from.type === 'column') next.columns[move.from.index].splice(-move.count);
    else next.cells[move.from.index] = null;
    if (move.to.type === 'column') next.columns[move.to.index].push(...result.cards);
    else if (move.to.type === 'cell') next.cells[move.to.index] = result.cards[0];
    else next.foundations[move.to.index]++;
    next.moves++;
    return { ok: true, board: next };
  }
  function listMoves(board, meaningful = false) {
    if (isWon(board)) return [];
    const moves = [];
    const targets = [...Array.from({ length: 4 }, (_, index) => ({ type: 'foundation', index })),
      ...Array.from({ length: 8 }, (_, index) => ({ type: 'column', index })),
      ...Array.from({ length: 4 }, (_, index) => ({ type: 'cell', index }))];
    for (const type of ['column', 'cell']) for (let index = 0; index < (type === 'column' ? 8 : 4); index++) {
      const max = type === 'column' ? runLength(board.columns[index]) : board.cells[index] === null ? 0 : 1;
      for (let count = 1; count <= max; count++) for (const to of targets) {
        if (meaningful && ((type === 'cell' && to.type === 'cell') || (type === 'column' && to.type === 'column' && !board.columns[to.index].length && count === board.columns[index].length))) continue;
        const move = { from: { type, index }, to, count };
        if (checkMove(board, move).ok) moves.push(move);
      }
    }
    return moves;
  }
  function safeFoundation(board, c) {
    const r = rank(c), s = suit(c);
    if (board.foundations[s] + 1 !== r) return false;
    return r <= 2 || board.foundations.every((height, other) => other === s || height >= r - (red(card(1, other)) === red(c) ? 2 : 1));
  }
  function collectMoves(board) {
    let current = board;
    const result = [];
    for (let n = 0; n < 52; n++) {
      const move = listMoves(current).find(m => m.to.type === 'foundation' && safeFoundation(current, movingCards(current, m)[0]));
      if (!move) break;
      result.push(move);
      current = applyMove(current, move).board;
    }
    return result;
  }
  // Expose a chosen card by spending one real free cell per blocker. Never
  // borrow a foundation or displace an occupied cell. playTurn checks each leg.
  function park(board, column, depth) {
    if (!Number.isInteger(column) || !Number.isInteger(depth) || depth < 0) return [];
    const cards = board.columns[column];
    if (!cards || depth >= cards.length - 1) return [];
    const needed = cards.length - depth - 1;
    const empty = board.cells.flatMap((c, index) => c === null ? [index] : []);
    if (empty.length < needed) return [];
    return empty.slice(0, needed).map(index => ({
      from: { type: 'column', index: column }, to: { type: 'cell', index }, count: 1
    }));
  }

  function hints(board, previousMove) {
    const moves = listMoves(board, true);
    const score = m => {
      const first = movingCards(board, m)[0];
      let value = 0;
      if (m.to.type === 'foundation') value += safeFoundation(board, first) ? 100 : 25;
      if (m.to.type === 'column') value += board.columns[m.to.index].length ? 16 + m.count : 4;
      if (m.from.type === 'cell') value += 15;
      if (m.from.type === 'column') {
        const col = board.columns[m.from.index];
        if (col.length === m.count) value += 20;
        else if (safeFoundation(board, col[col.length - m.count - 1])) value += 35;
      }
      if (m.to.type === 'cell') value -= 10;
      if (previousMove && m.from.type === previousMove.to.type && m.from.index === previousMove.to.index && m.to.type === previousMove.from.type && m.to.index === previousMove.from.index && m.count === previousMove.count) value -= 200;
      return value;
    };
    return moves.sort((a, b) => score(b) - score(a));
  }

  function newGame(seed) { return { board: deal(seed), history: [] }; }
  function playTurn(game, moves) {
    if (!Array.isArray(moves) || !moves.length || moves.length > 52) return { ok: false, error: 'invalid', game };
    let board = game.board;
    const clean = [];
    for (const move of moves) {
      const result = applyMove(board, move);
      if (!result.ok) return { ...result, game };
      clean.push({ from: { type: move.from.type, index: move.from.index }, to: { type: move.to.type, index: move.to.index }, count: move.count });
      board = result.board;
    }
    return { ok: true, game: { board, history: [...game.history, { board: game.board, moves: clean }] } };
  }
  function play(game, move) { return playTurn(game, [move]); }
  function undo(game) {
    if (!game.history.length) return game;
    return { board: game.history[game.history.length - 1].board, history: game.history.slice(0, -1) };
  }
  function serialize(game) {
    return JSON.stringify({ version: VERSION, seed: game.board.seed, turns: game.history.map(h => h.moves) });
  }
  function deserialize(text) {
    try {
      if (typeof text !== 'string' || text.length > 5000000) throw new Error('size');
      const data = JSON.parse(text);
      if (!data || data.version !== VERSION || !seedValid(data.seed) || !Array.isArray(data.turns) || data.turns.length > 10000) throw new Error('schema');
      let game = newGame(data.seed);
      for (const moves of data.turns) {
        const result = playTurn(game, moves);
        if (!result.ok) throw new Error('move');
        game = result.game;
      }
      return { ok: true, game };
    } catch { return { ok: false, error: 'save' }; }
  }
  return Object.freeze({ VERSION, MAX_SEED, rank, suit, red, card, seedValid, deal, validBoard, clone, isWon, capacity, runLength, movingCards, checkMove, applyMove, listMoves, safeFoundation, collectMoves, park, hints, newGame, play, playTurn, undo, serialize, deserialize });
}));
