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
    // In small endings drive the stronger side towards the last defender.
    const own = [], other = [];
    state.board.forEach((p, i) => { if (p) (p > 0 ? own : other).push(i); });
    if (own.length + other.length <= 8 && own.length !== other.length) {
      const leading = own.length > other.length ? own : other;
      const trailing = leading === own ? other : own;
      for (const i of leading) {
        const distance = Math.min(...trailing.map(j => Math.max(Math.abs(row(i)-row(j)), Math.abs(col(i)-col(j)))));
        score += (leading === own ? 1 : -1) * (7 - distance) * 3;
      }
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
    const maxDepth = level === 'easy' ? 1 : level === 'medium' ? 3 : state.board.filter(Boolean).length <= 8 ? 9 : 7;
    const budget = level === 'hard' ? 19500 : 3500;
    let nodes = 0, exhausted = false, best = ordered[0].move;
    function search(s, depth, alpha, beta, distance) {
      if (++nodes > budget) { exhausted = true; return evaluate(s); }
      const options = legalMoves(s), result = outcome(s, options);
      if (result) return result.winner === 0 ? 0 : -100000 + distance;
      // Resolve compulsory trades at the horizon. Each extension
      // removes at least one piece, so there are no quiet cycles.
      if (depth <= 0 && (level === 'easy' || !options[0].captures.length)) return evaluate(s);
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
      if (Math.abs(score) > 99000) break;
      ordered.sort((a, b) => Number(equalPath(b.move.path, best.path)) - Number(equalPath(a.move.path, best.path)));
    }
    return copyMove(best);
  }

  // Authored exercises and a fixed daily deck. Notation: b/r, optional K, square.
  const lessons = [
    [1,"bc3 ba3 rd4 rf6"],
    [1,"bb4 rc5 re7"],
    [1,"bKc3 rd4 rf4 rf2 rd2"],
    [2,"bKe7 rd6 ra5 bKe5"],
    [2,"bKd2 rh2 rKg1"],
    [2,"bKd8 rKg7 rKc5 be5"],
    [2,"ba5 rKc5 bKe5 re3 bb2 rKa1"],
    [2,"bc7 re7 re5 bf2 rKg1"],
    [3,"rf6 rKe5 be3 bh2"],
    [3,"ra7 bKc5 bKd4 rKa1"],
    [4,"rd6 rKf6 bKa5 rKd4 bc3 bKe1"],
    [4,"rh6 bg3 bKb2 rd2 rKh2 bKg1"]
  ];
  const deck = [
    [3,"bKf8 ba7 rKe7 rg7 re5"],
    [4,"rd8 bKe7 rg5 bg1"],
    [2,"rKd8 bKc7 rb4 bKb2"],
    [4,"rd6 bKa5 bKe5 rf4"],
    [2,"ba7 rKb4 rKf4 bKc3 be3 rd2"],
    [3,"rd6 bKc5 rb4 bKf4"],
    [3,"bKh8 rg7 rf2 be1"],
    [4,"rb6 rf4 bf2 bKe1"],
    [2,"bKb8 rKd8 be7 rKb6 rd6 ba3"],
    [3,"bKd8 rc7 bc5 rd4 bKf4 rKe3"],
    [4,"rd8 bKe3 rKa1 bKc1"],
    [3,"rg7 bKh6 rb2 bKc1"],
    [4,"bKb6 rh6 rKc5 bb4"],
    [4,"rc5 bKb4 bKh4 rc3"],
    [2,"bKd2 rh2 ba1 rKg1"],
    [3,"bKb8 ra7 bKf6 rKh6"],
    [4,"bKb6 rKh6 rKc5 bb4"],
    [2,"rd4 bKf4 rd2 bKg1"],
    [3,"bKf6 rKe5 bKa3 rKe3 rb2"],
    [2,"bKd6 rKe5 rf2 bh2 rKe1 bKg1"],
    [3,"rd8 bKf8 be5 rKg5"],
    [4,"rKd8 bKc7 rg5 bg1"],
    [2,"bKg7 rf6 rKg3 bh2"],
    [3,"bKc7 rf6 rh4 bf2"],
    [4,"rf6 rd4 bh4 bc3 bKe3 rKa1"],
    [2,"bKb8 bKd8 rc7 rKa5 rKe5 bd2"],
    [3,"rc7 bc5 rd4 bc1"],
    [4,"ba7 rKf6 bKb4 rc3 re3 bKb2"],
    [2,"bKb8 rd8 bc7 rKd4 rKf4 ba1"],
    [3,"bKe7 rf6 bKc3 rb2"],
    [4,"ra7 rb4 bKa3 bKc3 rb2 bh2"],
    [2,"rKf8 bc5 rKe5 bf4 rKe3 bf2"],
    [3,"bKf8 rh8 rf4 be1"],
    [4,"re7 rKc3 bKb2 bd2"],
    [2,"bKb8 bKb2 rd2 rKe1"],
    [3,"bKd8 re7 bKg5 rf4"],
    [4,"ra7 rg7 ba5 bd2"],
    [2,"rKd2 rKa1 bKc1 bKe1"],
    [3,"re7 bKd4 rh4 bh2"],
    [4,"rf6 rh6 bKh4 bKe3"],
    [2,"rKd8 re5 bKh4 rg3 bh2"],
    [3,"rKd8 bKe5 rc3 bc1"],
    [4,"rh8 bKg7 rf6 rKf4 be3"],
    [2,"rKf6 bKa5 bKe5 rKb4 rf4 bKe3"],
    [3,"rc7 bKb6 bKd4 rc3"],
    [4,"bKd6 rc5 bd4 rKa1"],
    [2,"bKh8 ra5 rKd4 rf2 be1 bKg1"],
    [3,"rf6 ra3 be3 bKa1"],
    [4,"bKb8 ra7 rKc7 bg7 re5 bKd4"],
    [2,"bKb8 rc7 re7 bd6 rf4 bg3"],
    [3,"bKd8 rh8 rh6 bKe3"],
    [4,"rf8 bKf6 bKc5 rg5 rKd4 bKf2"],
    [2,"rh8 rKe5 bKb4 rc3 bb2"],
    [3,"bKd8 rf6 re5 be3 rKd2"],
    [4,"bKd8 rg7 rf6 bKf4"],
    [2,"rb6 bKa5 rd4 ra3 be3 ba1"],
    [3,"bKb8 rc7 bb6 rKc5 bg3 rb2"],
    [4,"bKf8 re7 ra5 bKe3 rd2 be1"],
    [2,"rh6 be3 rh2 bKg1"],
    [3,"ra5 rh4 bKd2 bf2"]
  ];
  const study = s => s.mode === 'lesson' || s.mode === 'daily';
  const local = s => s.mode === 'local' || s.mode === 'cup';
  const multi = s => s.mode === 'series' || s.mode === 'cup';
  const seat = (s, color) => color * (s.mode === 'cup' && s.results.length % 2 ? -1 : 1);
  // Daily construction uses a private deterministic stream. Exhaust both
  // colours' legal replies; reject trivial, shorter and ambiguous solutions.
  const generated = new Map();
  function challenge(day, variant) {
    const id=day*3+variant;
    if(generated.has(id))return generated.get(id);
    const random=rng(Math.imul(id,0x9e3779b1));
    const goal=variant+1;
    const squares=Array.from({length:32},(_,i)=>2*i+1-Math.floor(i/4)%2);
    // Verified fallback keeps open time bounded on every device.
    let selected=variant===1?[2,'bKe7 rd6 ra5 bKe5']:[3,'rf6 rKe5 be3 bh2'];
    for(let attempt=0;attempt<160;attempt++){
      const board=Array(64).fill(0),free=squares.slice();
      const pieces=attempt%7===0?[1,1,-1,-1]:attempt%3===0?[1,1,1,-1]:[1,1,-1];
      for(const color of pieces) {
        const i=free.splice(Math.floor(random()*free.length),1)[0];
        board[i]=color*(crowns(color,i)||random()<.42?2:1);
      }
      const state=position(board),moves=legalMoves(state);
      if(moves.length<2)continue;
      let winning=null;
      for(const move of moves) {
        const next=applyKnown(state,move);
        if(!forced(next,goal*2-2)) continue;
        if(winning||forced(next,goal*2-4)){winning=null;break;}
        winning=next;
      }
      if(!winning)continue;
      const notation=board.map((p,i)=>p?(p>0?'b':'r')+(Math.abs(p)===2?'K':'')+
        String.fromCharCode(97+col(i))+(8-row(i)):'').filter(Boolean).join(' ');
      selected=[goal,notation];
      // Prefer a fork in the defence for the longer problem.
      if(variant===1 || legalMoves(winning).length>=2 || attempt>60)break;
    }
    if(generated.size>=18)generated.delete(generated.keys().next().value);
    generated.set(id,selected);
    return selected;
  }
  const task = s => s.mode === 'daily' ? s.variant ? challenge(s.day,s.variant) : deck[s.day % deck.length] : lessons[s.lesson];
  const limit = s => task(s)[0];
  function opening(s) {
    if (!study(s)) return initial();
    const board = Array(64).fill(0);
    for (const token of task(s)[1].split(' ')) {
      const i = (8 - Number(token.at(-1))) * 8 + token.at(-2).charCodeAt(0) - 97;
      if (board[i]) throw new Error('Duplicate square');
      board[i] = (token[0] === 'b' ? BLACK : RED) * (token.length === 4 ? 2 : 1);
    }
    return position(board);
  }

  // Black must win against EVERY defence. Red refutes an unsound move, or
  // chooses a line which takes as long as possible for Black to finish.
  function forced(state, plies) {
    const options = legalMoves(state), end = outcome(state, options);
    if (end) return end.winner === BLACK;
    if (plies <= 0) return false;
    const leadsToWin = m => forced(applyKnown(state, m), plies - 1);
    return state.turn === BLACK ? options.some(leadsToWin) : options.every(leadsToWin);
  }
  function studyMove(s) {
    const state = s.game, left = 2 * limit(s) - 1 - state.ply;
    const choices = candidates(s);
    if (state.turn === BLACK) return choices.find(m => forced(applyKnown(state, m), left - 1));
    for (let depth = left - 1; depth >= 1; depth -= 2) {
      const defence = choices.find(m => !forced(applyKnown(state, m), depth));
      if (defence) return defence;
    }
    return choices[0];
  }
  function resultOf(s) {
    const end = outcome(s.game);
    if (end || !study(s)) return end;
    const left = 2 * limit(s) - 1 - s.game.ply;
    if (left <= 0 || (s.game.turn === BLACK && s.game.ply > 0 && !forced(s.game, left)))
      return { winner: RED, reason: 'limit' };
    return null;
  }
  function createSession(options = {}) {
    const mode = options.mode ?? 'series', difficulty = options.difficulty ?? 'medium';
    if (!['series', 'single', 'local', 'cup', 'lesson', 'daily'].includes(mode) || !LEVELS.includes(difficulty)) throw new Error('Invalid settings');
    const s = { version: 1, mode, difficulty, seed: (options.seed ?? 1) >>> 0, results: [], moves: [], pending: [] };
    if (mode === 'lesson') {
      if (!Number.isInteger(options.lesson) || !lessons[options.lesson]) throw new Error('Invalid lesson');
      s.lesson = options.lesson;
    }
    if (mode === 'daily') {
      if (!Number.isInteger(options.day) || options.day < 0 || options.day > 3650000) throw new Error('Invalid date');
      s.day = options.day;
      const variant=options.variant??0;
      if(![0,1,2].includes(variant))throw new Error('Invalid daily variant');
      if(variant)s.variant=variant;
    }
    s.game = opening(s);
    return s;
  }


  function candidates(session, path = session.pending) {
    return outcome(session.game) ? [] : legalMoves(session.game).filter(m => prefix(m.path, path));
  }

  function playPath(session, path) {
    if (!Array.isArray(path) || path.length < 2 || !path.every(Number.isInteger)) throw new Error('Invalid path');
    if (session.pending.length && !prefix(path, session.pending)) throw new Error('Continue the same capture');
    if (study(session) && resultOf(session)) throw new Error('Exercise ended');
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

  function replay(paths, session) {
    let game = opening(session);
    for (const path of paths) {
      if (study(session) && resultOf({ ...session, game })) throw new Error('Exercise ended');
      game = applyMove(game, path);
    }
    return game;
  }

  function undo(session) {
    if (session.pending.length) return { ...session, pending: [] };
    const count = Math.max(0, session.moves.length - (local(session) || session.moves.length % 2 ? 1 : 2));
    const moves = session.moves.slice(0, count);
    return { ...session, moves, pending: [], game: replay(moves, session) };
  }

  function restartRound(session) { return { ...session, game: opening(session), moves: [], pending: [] }; }
  function roundLevel(session) { return LEVELS[Math.min(2, LEVELS.indexOf(session.difficulty) + (session.mode === 'series' ? session.results.length : 0))]; }
  function nextRound(session) {
    const result = outcome(session.game);
    if (!result || !multi(session) || session.results.length >= 2) throw new Error('No next round');
    return { ...restartRound(session), results: session.results.concat(seat(session, result.winner)) };
  }

  function serialize(session) {
    return JSON.stringify({ version: 1, mode: session.mode, difficulty: session.difficulty, seed: session.seed,
      lesson: session.lesson, day: session.day, variant: session.variant, results: session.results, moves: session.moves, pending: session.pending });
  }

  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 300000) return null;
      const d = JSON.parse(raw);
      if (!d || d.version !== 1 || typeof d.mode !== 'string' || !LEVELS.includes(d.difficulty) || !Number.isInteger(d.seed) || d.seed < 0 || d.seed > 4294967295 ||
          !Array.isArray(d.results) || d.results.length > (multi(d) ? 2 : 0) || !d.results.every(v => [-1, 0, 1].includes(v)) ||
          !Array.isArray(d.moves) || d.moves.length > 1200 || !Array.isArray(d.pending) || d.pending.length > 13) return null;
      // Older replays always refer to the authored daily pack.
      let session = createSession({...d,variant:d.variant??0});
      session = { ...session, results: d.results.slice(), moves: d.moves.map(p => {
        if (!Array.isArray(p) || p.length < 2 || p.length > 13 || !p.every(n => Number.isInteger(n) && n >= 0 && n < 64)) throw new Error('Invalid replay');
        return p.slice();
      }) };
      session.game = replay(session.moves, session);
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
    study, local, multi, seat, opening, limit, forced, studyMove, resultOf, lessonCount: lessons.length, deckSize: deck.length,
    roundLevel, serialize, restore, squareName: n => String.fromCharCode(97 + col(n)) + (8 - row(n)) });
});
