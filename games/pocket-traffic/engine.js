/* Pocket Traffic — immutable, dependency-free rules, shared by browsers and Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PocketTraffic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SIZE = 6;

  function initial(level) { return level.vehicles.map(v => v.position); }
  function won(level, state) { return state[0] === SIZE; }
  function occupancy(level, state) {
    const cells = new Int8Array(SIZE * SIZE).fill(-1);
    level.vehicles.forEach((v, i) => {
      if (i === 0 && state[i] === SIZE) return;
      for (let j = 0; j < v.length; j++) {
        const x = v.axis === 'h' ? state[i] + j : v.lane;
        const y = v.axis === 'h' ? v.lane : state[i] + j;
        cells[y * SIZE + x] = i;
      }
    });
    return cells;
  }
  function validate(level, state = initial(level)) {
    if (!level || !Array.isArray(level.vehicles) || !level.vehicles.length || level.vehicles.length > 18) throw new Error('Invalid vehicles');
    if (!Array.isArray(state) || state.length !== level.vehicles.length) throw new Error('Invalid state');
    const ids = new Set(), cells = new Set();
    level.vehicles.forEach((v, i) => {
      if (typeof v.id !== 'string' || !v.id || ids.has(v.id)) throw new Error('Invalid vehicle ID');
      ids.add(v.id);
      if (!['h', 'v'].includes(v.axis) || ![2, 3].includes(v.length) || !Number.isInteger(v.lane) || v.lane < 0 || v.lane >= SIZE) throw new Error('Invalid vehicle');
      if (i === 0 && (v.id !== 'X' || v.axis !== 'h' || v.lane !== 2 || v.length !== 2)) throw new Error('Invalid target');
      const p = state[i];
      if (i === 0 && p === SIZE) return;
      if (!Number.isInteger(p) || p < 0 || p + v.length > SIZE) throw new Error('Outside board');
      for (let j = 0; j < v.length; j++) {
        const key = v.axis === 'h' ? v.lane * SIZE + p + j : (p + j) * SIZE + v.lane;
        if (cells.has(key)) throw new Error('Overlapping vehicles');
        cells.add(key);
      }
    });
    return true;
  }
  function move(level, state, action) {
    if (!action || (level.fixed && level.fixed === action.id) || won(level, state)) return null;
    const i = level.vehicles.findIndex(v => v.id === action.id);
    if (i < 0) return null;
    const v = level.vehicles[i], { dx, dy } = action;
    if (!Number.isInteger(dx) || !Number.isInteger(dy) || (dx === 0 && dy === 0)) return null;
    if ((v.axis === 'h' && dy !== 0) || (v.axis === 'v' && dx !== 0)) return null;
    const to = state[i] + (v.axis === 'h' ? dx : dy);
    const exiting = i === 0 && to === SIZE;
    if (!exiting && (to < 0 || to > SIZE - v.length)) return null;
    const cells = occupancy(level, state);
    // Check every swept cell, not only the destination: cars cannot jump.
    const from = Math.min(state[i], to), end = Math.min(SIZE, Math.max(state[i], to) + v.length);
    for (let p = from; p < end; p++) {
      const at = v.axis === 'h' ? v.lane * SIZE + p : p * SIZE + v.lane;
      if (cells[at] !== -1 && cells[at] !== i) return null;
    }
    const next = state.slice();
    next[i] = to;
    return next;
  }
  function neighbors(level, state) {
    if (won(level, state)) return [];
    const cells = occupancy(level, state), result = [];
    level.vehicles.forEach((v, i) => {
      if (v.id === level.fixed) return;
      for (const direction of [-1, 1]) {
        for (let to = state[i] + direction; to >= 0 && to <= SIZE - v.length; to += direction) {
          const edge = direction < 0 ? to : to + v.length - 1;
          const at = v.axis === 'h' ? v.lane * SIZE + edge : edge * SIZE + v.lane;
          if (cells[at] !== -1 && cells[at] !== i) break;
          const next = state.slice(); next[i] = to;
          result.push({ state: next, action: { id: v.id, dx: v.axis === 'h' ? to - state[i] : 0, dy: v.axis === 'v' ? to - state[i] : 0 } });
        }
      }
    });
    const exit = { id: 'X', dx: SIZE - state[0], dy: 0 };
    const escaped = move(level, state, exit);
    if (escaped) result.push({ state: escaped, action: exit });
    return result;
  }
  function legalMoves(level, state) { return neighbors(level, state).map(n => n.action); }
  const keyOf = state => state.join('');
  const stateOf = key => Array.from(key, Number);
  function createSolver(level, start = initial(level), options = {}) {
    validate(level, start);
    const limit = options.limit ?? 400000, startKey = keyOf(start);
    const queue = [startKey], seen = new Map([[startKey, null]]);
    let cursor = 0, result = null;
    function finish(key) {
      const moves = [];
      while (seen.get(key)) {
        const item = seen.get(key); moves.push(item.action); key = item.parent;
      }
      moves.reverse();
      return { solvable: true, moves, explored: seen.size, truncated: false };
    }
    return {
      step(budget = 1500) {
        if (result) return result;
        let processed = 0;
        while (cursor < queue.length && processed++ < budget) {
          const key = queue[cursor++], state = stateOf(key);
          if (won(level, state)) return (result = finish(key));
          for (const next of neighbors(level, state)) {
            const nextKey = keyOf(next.state);
            if (seen.has(nextKey)) continue;
            if (seen.size >= limit) return (result = { solvable: false, moves: [], explored: seen.size, truncated: true });
            seen.set(nextKey, { parent: key, action: next.action });
            if (won(level, next.state)) return (result = finish(nextKey));
            queue.push(nextKey);
          }
        }
        if (cursor === queue.length) result = { solvable: false, moves: [], explored: seen.size, truncated: false };
        return result;
      },
      get explored() { return seen.size; }
    };
  }
  function solve(level, state = initial(level), options) {
    const search = createSolver(level, state, options);
    let result;
    while (!(result = search.step(5000))) { /* synchronous Node/test helper */ }
    return result;
  }
  function newSession(level) { return { positions: initial(level), history: [], trail: [] }; }
  function play(level, session, action) {
    const positions = move(level, session.positions, action);
    if (!positions) return null;
    return { positions, history: [...session.history, session.positions.slice()], trail: [...session.trail, { id: action.id, dx: action.dx, dy: action.dy }] };
  }
  function undo(session) {
    if (!session.history.length) return session;
    return { positions: session.history.at(-1).slice(), history: session.history.slice(0, -1), trail: session.trail.slice(0, -1) };
  }
  function restoreSession(level, trail) {
    if (!Array.isArray(trail) || trail.length > 10000) return null;
    let session = newSession(level);
    for (const action of trail) {
      session = play(level, session, action);
      if (!session) return null;
    }
    return session;
  }
  function stars(moves, optimal) { return moves <= optimal ? 3 : moves <= optimal + 3 ? 2 : 1; }
  return Object.freeze({ SIZE, initial, won, validate, occupancy, move, legalMoves, createSolver, solve, newSession, play, undo, restoreSession, stars });
});
