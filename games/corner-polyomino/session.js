(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.CornerSession = factory(root.CornerEngine);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
  'use strict';
  const DIFFICULTIES = ['easy', 'normal', 'hard'];
  function create(options = {}) {
    return { difficulty: DIFFICULTIES.includes(options.difficulty) ? options.difficulty : 'normal',
      rounds: options.rounds === 1 ? 1 : 3, seed: (options.seed === undefined ? 2026 : options.seed) >>> 0,
      finished: [], game: E.newGame({map:options.map}), undo: [] };
  }
  function play(session, move) {
    return { ...session, game: E.applyMove(session.game, move),
      undo: session.game.turn === 0 ? [...session.undo, session.game.history.length] : session.undo.slice() };
  }
  function chooseAI(session) {
    if (session.game.status !== 'playing' || session.game.turn !== 1) return null;
    return E.chooseMove(session.game, session.difficulty,
      E.rng(session.seed ^ Math.imul(session.game.history.length + 1, 2654435761) ^ session.finished.length * 97));
  }
  function undo(session) {
    if (!session.undo.length) return session;
    const target = session.undo[session.undo.length - 1];
    return { ...session, undo: session.undo.slice(0, -1),
      game: E.replay(session.game.history.slice(0, target), { first: session.finished.length % 2, map:session.game.map }) };
  }
  const complete = session => session.game.status === 'over' && session.finished.length + 1 >= session.rounds;
  function nextRound(session) {
    if (session.game.status !== 'over' || complete(session)) throw new Error('round');
    const finished = [...session.finished, session.game];
    return { ...session, finished, game: E.newGame({ first: finished.length % 2, map:session.game.map }), undo: [] };
  }
  function standings(session) {
    const games = session.game.status === 'over' ? [...session.finished, session.game] : session.finished;
    const points = [0, 0], remaining = [0, 0];
    for (const game of games) {
      const result = E.score(game);
      if (result.winner === null) { points[0] += 0.5; points[1] += 0.5; }
      else points[result.winner]++;
      remaining[0] += result.remaining[0]; remaining[1] += result.remaining[1];
    }
    const difference = points[0] - points[1] || remaining[1] - remaining[0];
    return { points, remaining, winner: difference === 0 ? null : difference > 0 ? 0 : 1 };
  }
  function serialize(session) {
    return JSON.stringify({ format: 'corner-polyomino', version: 1, map:session.game.map, difficulty: session.difficulty,
      rounds: session.rounds, seed: session.seed, finished: session.finished.map(g => g.history),
      moves: session.game.history, undo: session.undo });
  }
  function restore(text) {
    try {
      if (typeof text !== 'string' || text.length > 100000) return null;
      const data = JSON.parse(text);
      if (!data || data.format !== 'corner-polyomino' || data.version !== 1 ||
          (data.map !== undefined && !E.validMap(data.map)) || !DIFFICULTIES.includes(data.difficulty) || ![1, 3].includes(data.rounds) ||
          !Number.isInteger(data.seed) || data.seed < 0 || data.seed > 4294967295 ||
          !Array.isArray(data.finished) || data.finished.length >= data.rounds ||
          !Array.isArray(data.moves) || !Array.isArray(data.undo) || data.undo.length > 21) return null;
      const finished = data.finished.map((history, i) => E.replay(history, { first: i % 2, map:data.map }));
      if (finished.some(g => g.status !== 'over')) return null;
      const game = E.replay(data.moves, { first: finished.length % 2, map:data.map });
      if (data.undo.some((n, i) => !Number.isInteger(n) || n < 0 || n >= game.history.length ||
          (i > 0 && n <= data.undo[i - 1]) || game.history[n].player !== 0)) return null;
      return { difficulty: data.difficulty, rounds: data.rounds, seed: data.seed, finished, game, undo: data.undo.slice() };
    } catch { return null; }
  }
  return Object.freeze({ create, play, chooseAI, undo, complete, nextRound, standings, serialize, restore });
});
