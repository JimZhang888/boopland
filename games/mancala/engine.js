/* Kalah rules and match state. No DOM, clock, storage or network dependencies. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Mancala = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TOTAL = 48;
  const LEVELS = Object.freeze(['easy', 'normal', 'hard']);
  const own = (pit, player) => Number.isInteger(pit) && (player === 0 ? pit >= 0 && pit <= 5 : pit >= 7 && pit <= 12);
  const store = player => player === 0 ? 6 : 13;
  const side = (board, player) => board.slice(player === 0 ? 0 : 7, player === 0 ? 6 : 13).reduce((a, b) => a + b, 0);
  const winner = board => board[6] === board[13] ? 2 : board[6] > board[13] ? 0 : 1;
  const copy = state => ({ board: state.board.slice(), turn: state.turn, over: state.over, winner: state.winner, moves: state.moves });

  function createGame(first = 0) {
    if (first !== 0 && first !== 1) throw new RangeError('Invalid first player');
    return { board: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: first, over: false, winner: null, moves: 0 };
  }

  function validGame(state) {
    if (!state || !Array.isArray(state.board) || state.board.length !== 14 ||
      !state.board.every(n => Number.isInteger(n) && n >= 0 && n <= TOTAL) ||
      state.board.reduce((a, b) => a + b, 0) !== TOTAL ||
      ![0, 1].includes(state.turn) || typeof state.over !== 'boolean' ||
      !Number.isSafeInteger(state.moves) || state.moves < 0 || state.moves > 10000) return false;
    if (state.over) return side(state.board, 0) === 0 && side(state.board, 1) === 0 && state.winner === winner(state.board);
    return state.winner === null && side(state.board, 0) > 0 && side(state.board, 1) > 0;
  }

  function legalMoves(state) {
    if (state.over) return [];
    const start = state.turn === 0 ? 0 : 7;
    return Array.from({ length: 6 }, (_, i) => start + i).filter(i => state.board[i] > 0);
  }

  function sow(state, pit) {
    if (!validGame(state)) throw new TypeError('Invalid game');
    if (state.over || !own(pit, state.turn) || state.board[pit] === 0) throw new RangeError('Illegal move');
    const next = copy(state);
    const player = state.turn;
    const home = store(player), skip = store(1 - player);
    let seeds = next.board[pit], cursor = pit;
    next.board[pit] = 0;
    const path = [];
    while (seeds > 0) {
      cursor = (cursor + 1) % 14;
      if (cursor === skip) continue;
      next.board[cursor]++;
      path.push(cursor);
      seeds--;
    }
    let captured = 0, opposite = null;
    if (own(cursor, player) && next.board[cursor] === 1 && next.board[12 - cursor] > 0) {
      opposite = 12 - cursor;
      captured = next.board[opposite] + 1;
      next.board[home] += captured;
      next.board[cursor] = 0;
      next.board[opposite] = 0;
    }
    const extra = cursor === home;
    const sweep = [0, 0];
    if (side(next.board, 0) === 0 || side(next.board, 1) === 0) {
      for (let p = 0; p < 2; p++) {
        sweep[p] = side(next.board, p);
        next.board[store(p)] += sweep[p];
        for (let i = 0; i < 14; i++) if (own(i, p)) next.board[i] = 0;
      }
      next.over = true;
      next.winner = winner(next.board);
    }
    next.turn = extra ? player : 1 - player;
    next.moves++;
    return { state: next, event: { player, pit, path, lastPit: cursor, captured, opposite, extra: extra && !next.over, sweep } };
  }

  function evaluate(state, player) {
    const difference = state.board[store(player)] - state.board[store(1 - player)];
    if (state.over) return difference === 0 ? 0 : Math.sign(difference) * 10000 + difference * 100;
    // Deposited seeds are safe; seeds in pits and immediate repeat turns matter less.
    let value = difference * 18 + (side(state.board, player) - side(state.board, 1 - player));
    for (let i = 0; i < 14; i++) {
      if (i === 6 || i === 13 || state.board[i] === 0) continue;
      const owner = i < 6 ? 0 : 1;
      if (state.board[i] % 13 === store(owner) - i) value += owner === player ? 5 : -5;
    }
    return value;
  }

  function seededRandom(seed) {
    let value = seed >>> 0;
    return function () {
      value += 0x6D2B79F5;
      let n = Math.imul(value ^ value >>> 15, 1 | value);
      n ^= n + Math.imul(n ^ n >>> 7, 61 | n);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }

  function chooseMove(state, level = 'normal', random = Math.random) {
    if (!validGame(state)) throw new TypeError('Invalid game');
    if (!LEVELS.includes(level)) throw new RangeError('Invalid difficulty');
    const moves = legalMoves(state);
    if (!moves.length) return null;
    if (level === 'easy') {
      const roll = Number(random());
      return moves[Math.min(moves.length - 1, Math.max(0, Math.floor((Number.isFinite(roll) ? roll : 0) * moves.length)))];
    }
    const player = state.turn;
    const depth = level === 'hard' ? 7 : 3;
    const budget = level === 'hard' ? 18000 : 1600;
    let nodes = 0;
    function search(position, remaining, alpha, beta) {
      if (position.over || remaining === 0 || nodes++ >= budget) return evaluate(position, player);
      const maximizing = position.turn === player;
      const candidates = legalMoves(position).map(pit => sow(position, pit).state)
        .sort((a, b) => maximizing ? evaluate(b, player) - evaluate(a, player) : evaluate(a, player) - evaluate(b, player));
      let best = maximizing ? -Infinity : Infinity;
      for (const next of candidates) {
        // Turn comes from the rule engine, so a repeat turn keeps the same side.
        const score = search(next, remaining - 1, alpha, beta);
        best = maximizing ? Math.max(best, score) : Math.min(best, score);
        if (maximizing) alpha = Math.max(alpha, best); else beta = Math.min(beta, best);
        if (alpha >= beta) break;
      }
      return best;
    }
    let selected = moves[0], best = -Infinity;
    // Stable move order and node budget make stronger levels reproducible.
    for (const pit of moves) {
      const score = search(sow(state, pit).state, depth - 1, -Infinity, Infinity);
      if (score > best) { best = score; selected = pit; }
    }
    return selected;
  }

  function createMatch(mode = 'series', level = 'normal') {
    if (!['single', 'series'].includes(mode) || !LEVELS.includes(level)) throw new RangeError('Invalid match options');
    return { version: 1, mode, level, round: 1, results: [], game: createGame(), history: [] };
  }
  function roundResult(game) { return { winner: game.winner, stores: [game.board[6], game.board[13]], moves: game.moves }; }
  function play(match, pit) {
    const result = sow(match.game, pit);
    const history = match.game.turn === 0 ? [...match.history, copy(match.game)].slice(-120) : match.history.slice();
    return { match: { ...match, game: result.state, history }, event: result.event };
  }
  function undo(match) {
    if (!match.history.length) return null;
    return { ...match, game: copy(match.history[match.history.length - 1]), history: match.history.slice(0, -1) };
  }
  const totalRounds = match => match.mode === 'series' ? 3 : 1;
  const complete = match => match.game.over && match.round === totalRounds(match);
  function nextRound(match) {
    if (!match.game.over || complete(match)) throw new RangeError('Next round unavailable');
    return { ...match, round: match.round + 1, results: [...match.results, roundResult(match.game)],
      game: createGame(match.round % 2), history: [] };
  }
  function restartRound(match) {
    return { ...match, game: createGame((match.round - 1) % 2), history: [] };
  }
  function standings(match) {
    const results = match.results.concat(match.game.over ? [roundResult(match.game)] : []);
    const points = [0, 0], seeds = [0, 0];
    for (const result of results) {
      if (result.winner === 2) { points[0]++; points[1]++; } else points[result.winner] += 2;
      seeds[0] += result.stores[0]; seeds[1] += result.stores[1];
    }
    const champion = points[0] === points[1] ? 2 : points[0] > points[1] ? 0 : 1;
    return { points, seeds, champion, results };
  }

  function restore(serialized) {
    try {
      if (typeof serialized !== 'string' || serialized.length > 120000) return null;
      const m = JSON.parse(serialized);
      if (!m || m.version !== 1 || !['single', 'series'].includes(m.mode) || !LEVELS.includes(m.level) ||
        !Number.isInteger(m.round) || m.round < 1 || m.round > totalRounds(m) ||
        !validGame(m.game) || !Array.isArray(m.results) || m.results.length !== m.round - 1 ||
        !Array.isArray(m.history) || m.history.length > 120) return null;
      for (const r of m.results) {
        if (!r || !Array.isArray(r.stores) || r.stores.length !== 2 ||
          !r.stores.every(n => Number.isInteger(n) && n >= 0 && n <= TOTAL) || r.stores[0] + r.stores[1] !== TOTAL ||
          r.winner !== (r.stores[0] === r.stores[1] ? 2 : r.stores[0] > r.stores[1] ? 0 : 1) ||
          !Number.isSafeInteger(r.moves) || r.moves < 1 || r.moves > 10000) return null;
      }
      let previous = -1;
      for (const state of m.history) {
        if (!validGame(state) || state.over || state.turn !== 0 || state.moves <= previous || state.moves >= m.game.moves) return null;
        previous = state.moves;
      }
      return { version: 1, mode: m.mode, level: m.level, round: m.round,
        results: m.results.map(r => ({ winner: r.winner, stores: r.stores.slice(), moves: r.moves })),
        game: copy(m.game), history: m.history.map(copy) };
    } catch { return null; }
  }
  return Object.freeze({ TOTAL, LEVELS, own, store, side, createGame, validGame, legalMoves, sow, seededRandom,
    chooseMove, createMatch, play, undo, nextRound, restartRound, totalRounds, complete, standings, restore });
});
