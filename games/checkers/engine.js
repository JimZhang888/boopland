/* Pure English draughts rules and replayable sessions. Browser + Node.js. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Checkers = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const BLACK = 1, RED = -1, DRAW_LIMIT = 80;
  const LEVELS = ['easy', 'medium', 'hard'];
  const row = n => Math.floor(n / 8), col = n => n % 8;
  const dark = n => (row(n) + col(n)) % 2 === 1;
  const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const key = (board, turn) => `${turn}:${board.join(',')}`;
  const equalPath = (a, b) => Array.isArray(b) && a.length === b.length && a.every((n, i) => n === b[i]);
  const prefix = (a, b) => b.length <= a.length && b.every((n, i) => n === a[i]);
  const copyMove = m => ({ path: m.path.slice(), captures: m.captures.slice(), promotes: m.promotes });
  const directions = piece => Math.abs(piece) === 2 ? [-1, 1] : [-Math.sign(piece)];
  const crowns = (piece, square) => Math.abs(piece) === 1 && row(square) === (piece === BLACK ? 0 : 7);

  function validBoard(board) {
    return Array.isArray(board) && board.length === 64 && board.every((p, i) =>
      Number.isInteger(p) && p >= -2 && p <= 2 && (p === 0 || dark(i))) &&
      board.filter(p => p > 0).length <= 12 && board.filter(p => p < 0).length <= 12;
  }

  function position(board, turn = BLACK, options = {}) {
    if (!validBoard(board) || ![BLACK, RED].includes(turn)) throw new Error('Invalid position');
    const quiet = options.quiet ?? 0, ply = options.ply ?? 0;
    if (!Number.isInteger(quiet) || quiet < 0 || !Number.isInteger(ply) || ply < 0) throw new Error('Invalid counters');
    return { board: board.slice(), turn, quiet, ply, seen: [key(board, turn)], lastMove: null };
  }

  function initial() {
    const board = Array(64).fill(0);
    for (let i = 0; i < 64; i++) if (dark(i)) board[i] = row(i) < 3 ? RED : row(i) > 4 ? BLACK : 0;
    return position(board);
  }

  // Every returned capture is a COMPLETE turn. A man reaching the crown row
  // stops immediately, even if its new king could jump backwards.
  function legalMoves(state) {
    const captures = [], quiet = [], board = state.board;
    function jumps(work, square, piece, path, taken) {
      let continued = false;
      for (const dr of directions(piece)) for (const dc of [-1, 1]) {
        const r = row(square), c = col(square), nr = r + dr * 2, nc = c + dc * 2;
        if (!inside(nr, nc)) continue;
        const over = (r + dr) * 8 + c + dc, to = nr * 8 + nc;
        if (work[to] || Math.sign(work[over]) !== -state.turn) continue;
        continued = true;
        const next = work.slice(); next[square] = 0; next[over] = 0; next[to] = piece;
        const route = path.concat(to), victims = taken.concat(over);
        if (crowns(piece, to)) captures.push({ path: route, captures: victims, promotes: true });
        else jumps(next, to, piece, route, victims);
      }
      if (!continued && taken.length) captures.push({ path, captures: taken, promotes: false });
    }
    for (let from = 0; from < 64; from++) if (Math.sign(board[from]) === state.turn) {
      const piece = board[from];
      jumps(board, from, piece, [from], []);
      for (const dr of directions(piece)) for (const dc of [-1, 1]) {
        const r = row(from) + dr, c = col(from) + dc;
        if (inside(r, c) && !board[r * 8 + c]) quiet.push({ path: [from, r * 8 + c], captures: [], promotes: crowns(piece, r * 8 + c) });
      }
    }
    return captures.length ? captures : quiet;
  }

  function outcome(state, moves) {
    const available = moves || legalMoves(state);
    if (!available.length) return { winner: -state.turn, reason: state.board.some(p => Math.sign(p) === state.turn) ? 'blocked' : 'captured' };
    if (state.quiet >= DRAW_LIMIT) return { winner: 0, reason: 'quiet' };
    const current = key(state.board, state.turn);
    if (state.seen.filter(k => k === current).length >= 3) return { winner: 0, reason: 'repetition' };
    return null;
  }

  function applyKnown(state, move) {
    const board = state.board.slice(), from = move.path[0], to = move.path[move.path.length - 1], piece = board[from];
    board[from] = 0;
    for (const victim of move.captures) board[victim] = 0;
    board[to] = move.promotes ? state.turn * 2 : piece;
    const quiet = move.captures.length || Math.abs(piece) === 1 ? 0 : state.quiet + 1;
    const turn = -state.turn;
    return { board, turn, quiet, ply: state.ply + 1,
      seen: quiet === 0 ? [key(board, turn)] : state.seen.concat(key(board, turn)), lastMove: copyMove(move) };
  }

  function applyMove(state, request) {
    const moves = legalMoves(state);
    if (outcome(state, moves)) throw new Error('Game has ended');
    const path = Array.isArray(request) ? request : request?.path;
    const move = moves.find(m => equalPath(m.path, path));
    if (!move) throw new Error('Illegal or incomplete move');
    return applyKnown(state, move);
  }

  function rng(seed) {
    let x = seed >>> 0;
    return () => { x += 0x6d2b79f5; let z = x; z = Math.imul(z ^ z >>> 15, z | 1); z ^= z + Math.imul(z ^ z >>> 7, z | 61); return ((z ^ z >>> 14) >>> 0) / 4294967296; };
  }

  function evaluate(state) {
    let score = 0;
    for (let i = 0; i < 64; i++) {
      const p = state.board[i]; if (!p) continue;
      const side = Math.sign(p), advancement = side === BLACK ? 7 - row(i) : row(i);
      score += side * (Math.abs(p) === 2 ? 185 + (3.5 - Math.abs(row(i) - 3.5)) * 3 : 100 + advancement * 5);
      score += side * (3.5 - Math.abs(col(i) - 3.5)) * 2;
    }
    return score * state.turn;
  }

  function chooseMove(state, level = 'medium', seed = 1) {
    if (!LEVELS.includes(level)) throw new Error('Unknown AI level');
    const moves = legalMoves(state);
    if (outcome(state, moves)) return null;
    const random = rng(seed);
    const ordered = moves.map(move => ({ move, tie: random() })).sort((a, b) =>
      b.move.captures.length - a.move.captures.length || Number(b.move.promotes) - Number(a.move.promotes) || a.tie - b.tie);
    if (level === 'easy' && random() < 0.42) return copyMove(ordered[Math.floor(random() * ordered.length)].move);
    const maxDepth = level === 'easy' ? 1 : level === 'medium' ? 3 : 5;
    const budget = level === 'hard' ? 12000 : 3500;
    let nodes = 0, exhausted = false, best = ordered[0].move;
    function search(s, depth, alpha, beta, distance) {
      if (++nodes > budget) { exhausted = true; return evaluate(s); }
      const options = legalMoves(s), result = outcome(s, options);
      if (result) return result.winner === 0 ? 0 : -100000 + distance;
      if (depth === 0) return evaluate(s);
      let value = -Infinity;
      options.sort((a, b) => b.captures.length - a.captures.length || Number(b.promotes) - Number(a.promotes));
      for (const m of options) {
        value = Math.max(value, -search(applyKnown(s, m), depth - 1, -beta, -alpha, distance + 1));
        alpha = Math.max(alpha, value);
        if (alpha >= beta || exhausted) break;
      }
      return value;
    }
    for (let depth = 1; depth <= maxDepth; depth++) {
      let score = -Infinity, candidate = best;
      for (const { move } of ordered) {
        const value = -search(applyKnown(state, move), depth - 1, -Infinity, -score, 1);
        if (exhausted) break;
        if (value > score) { score = value; candidate = move; }
      }
      if (exhausted) break;
      best = candidate;
      ordered.sort((a, b) => Number(equalPath(b.move.path, best.path)) - Number(equalPath(a.move.path, best.path)));
    }
    return copyMove(best);
  }

  function createSession(options = {}) {
    const mode = options.mode ?? 'series', difficulty = options.difficulty ?? 'medium';
    if (!['series', 'single'].includes(mode) || !LEVELS.includes(difficulty)) throw new Error('Invalid settings');
    return { version: 1, mode, difficulty, seed: (options.seed ?? 1) >>> 0, results: [], game: initial(), moves: [], pending: [] };
  }

  function candidates(session, path = session.pending) {
    return outcome(session.game) ? [] : legalMoves(session.game).filter(m => prefix(m.path, path));
  }

  function playPath(session, path) {
    if (!Array.isArray(path) || path.length < 2 || !path.every(Number.isInteger)) throw new Error('Invalid path');
    if (session.pending.length && !prefix(path, session.pending)) throw new Error('Continue the same capture');
    const options = candidates(session, path);
    if (!options.length) throw new Error('Illegal path');
    const full = options.find(m => equalPath(m.path, path));
    if (full) return { ...session, game: applyMove(session.game, full), moves: session.moves.concat([full.path.slice()]), pending: [] };
    return { ...session, pending: path.slice() };
  }

  function preview(session) {
    const board = session.game.board.slice(), path = session.pending;
    for (let n = 1; n < path.length; n++) {
      const from = path[n - 1], to = path[n], piece = board[from];
      board[from] = 0; board[to] = piece;
      if (Math.abs(row(to) - row(from)) === 2) board[(from + to) / 2] = 0;
    }
    return board;
  }

  function replay(paths) {
    let game = initial();
    for (const path of paths) game = applyMove(game, path);
    return game;
  }

  function undo(session) {
    if (session.pending.length) return { ...session, pending: [] };
    const count = Math.max(0, session.moves.length - (session.moves.length % 2 ? 1 : 2));
    const moves = session.moves.slice(0, count);
    return { ...session, moves, pending: [], game: replay(moves) };
  }

  function restartRound(session) { return { ...session, game: initial(), moves: [], pending: [] }; }
  function roundLevel(session) { return LEVELS[Math.min(2, LEVELS.indexOf(session.difficulty) + (session.mode === 'series' ? session.results.length : 0))]; }
  function nextRound(session) {
    const result = outcome(session.game);
    if (!result || session.mode !== 'series' || session.results.length >= 2) throw new Error('No next round');
    return { ...restartRound(session), results: session.results.concat(result.winner) };
  }

  function serialize(session) {
    return JSON.stringify({ version: 1, mode: session.mode, difficulty: session.difficulty, seed: session.seed,
      results: session.results, moves: session.moves, pending: session.pending });
  }

  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 300000) return null;
      const d = JSON.parse(raw);
      if (!d || d.version !== 1 || !Number.isInteger(d.seed) || d.seed < 0 || d.seed > 4294967295 ||
          !Array.isArray(d.results) || d.results.length > (d.mode === 'series' ? 2 : 0) || !d.results.every(v => [-1, 0, 1].includes(v)) ||
          !Array.isArray(d.moves) || d.moves.length > 1200 || !Array.isArray(d.pending) || d.pending.length > 13) return null;
      let session = createSession(d);
      session = { ...session, results: d.results.slice(), moves: d.moves.map(p => {
        if (!Array.isArray(p) || p.length < 2 || p.length > 13 || !p.every(n => Number.isInteger(n) && n >= 0 && n < 64)) throw new Error('Invalid replay');
        return p.slice();
      }) };
      session.game = replay(session.moves);
      if (d.pending.length) {
        const partial = playPath(session, d.pending);
        if (!partial.pending.length) return null;
        session = partial;
      }
      return session;
    } catch { return null; }
  }

  return Object.freeze({ BLACK, RED, DRAW_LIMIT, LEVELS, initial, position, legalMoves, outcome, applyMove,
    rng, chooseMove, createSession, candidates, playPath, preview, undo, restartRound, nextRound,
    roundLevel, serialize, restore, squareName: n => String.fromCharCode(97 + col(n)) + (8 - row(n)) });
});
