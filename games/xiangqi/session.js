(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./engine.js') : root.Xiangqi);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.XiangqiSession = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
  'use strict';
  const MODES = ['classic', 'match', 'rook', 'cannon', 'pawns', 'horse'];
  function create(mode = 'classic', difficulty = 'easy', previous = []) {
    if (!MODES.includes(mode) || !['easy', 'strong'].includes(difficulty)) throw new Error('Invalid settings');
    const start = E.scenario(mode === 'match' ? 'classic' : mode);
    return { version: 1, mode, difficulty, previous: previous.slice(), moves: [], states: [start] };
  }
  const current = session => session.states[session.states.length - 1];
  function move(session, m) {
    const next = E.play(current(session), m);
    return { ...session, moves: session.moves.concat({ from: m.from, to: m.to }), states: session.states.concat(next) };
  }
  function hint(session) {
    const state = current(session);
    if (state.turn !== 'r' || E.status(state).over) return null;
    // A stalemate also wins, but a one-move lesson asks for mate with a specific piece.
    const piece = { rook: 'rR', cannon: 'rC', pawns: 'rP' }[session.mode];
    if (piece && !session.moves.length) {
      const mate = E.legalMoves(state).find(m => state.board[m.from] === piece &&
        E.status(E.play(state, m)).reason === 'mate');
      if (mate) return mate;
    }
    return E.chooseMove(state, 'strong', 71 + state.ply);
  }
  function undo(session) {
    if (!session.moves.length) return session;
    let count = session.moves.length;
    do { count--; } while (count > 0 && session.states[count].turn !== 'r');
    return { ...session, moves: session.moves.slice(0, count), states: session.states.slice(0, count + 1) };
  }
  function restart(session) { return create(session.mode, session.difficulty, session.previous); }
  function nextRound(session) {
    const result = E.status(current(session));
    if (session.mode !== 'match' || !result.over || session.previous.length >= 2) return null;
    return create('match', session.difficulty, session.previous.concat(result.winner));
  }
  function score(session) {
    const result = E.status(current(session));
    const results = session.previous.concat(result.over ? [result.winner] : []);
    return results.reduce((s, winner) => s + (winner === 'r' ? 2 : winner === null ? 1 : 0), 0);
  }
  function serialize(session) {
    return JSON.stringify({ version: 1, mode: session.mode, difficulty: session.difficulty, previous: session.previous, moves: session.moves });
  }
  function restore(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 150000) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !MODES.includes(data.mode) || !['easy','strong'].includes(data.difficulty) || !Array.isArray(data.moves) || data.moves.length > 2000 || !Array.isArray(data.previous) || data.previous.length > 2 || data.previous.some(r => r !== 'r' && r !== 'b' && r !== null) || (data.mode !== 'match' && data.previous.length)) return null;
      let session = create(data.mode, data.difficulty, data.previous);
      for (const m of data.moves) {
        if (!m || !Number.isInteger(m.from) || !Number.isInteger(m.to) || m.from < 0 || m.from >= 90 || m.to < 0 || m.to >= 90) return null;
        session = move(session, m);
      }
      return session;
    } catch { return null; }
  }
  function load(storage, key) { try { return restore(storage.getItem(key)); } catch { return null; } }
  function save(storage, key, session) { try { storage.setItem(key, serialize(session)); return true; } catch { return false; } }
  return Object.freeze({ MODES, create, current, move, hint, undo, restart, nextRound, score, serialize, restore, load, save });
});
