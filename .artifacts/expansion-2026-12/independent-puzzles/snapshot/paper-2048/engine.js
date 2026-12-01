/* Pure 2048 rules. No DOM, storage, clock or implicit randomness. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Paper2048 = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const SIZE = 4;
  const MILESTONES = Object.freeze([2048, 4096, 8192]);
  const DIRECTIONS = Object.freeze(['left', 'up', 'right', 'down']);
  const snapshot = g => ({ board: g.board.slice(), score: g.score, moves: g.moves, seed: g.seed, stage: g.stage });

  function random(seed) {
    const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return { seed: next, value: next / 4294967296 };
  }

  function spawn(board, seed) {
    const empty = board.map((n, i) => n === 0 ? i : -1).filter(i => i >= 0);
    if (!empty.length) return { board: board.slice(), seed, index: -1, value: 0 };
    const position = random(seed);
    const tile = random(position.seed);
    const index = empty[Math.floor(position.value * empty.length)];
    const result = board.slice();
    const value = tile.value < 0.9 ? 2 : 4;
    result[index] = value;
    return { board: result, seed: tile.seed, index, value };
  }

  function lineIndices(direction, line) {
    return Array.from({ length: SIZE }, (_, i) => {
      if (direction === 'left') return line * SIZE + i;
      if (direction === 'right') return line * SIZE + SIZE - 1 - i;
      if (direction === 'up') return i * SIZE + line;
      return (SIZE - 1 - i) * SIZE + line;
    });
  }

  function slide(board, direction) {
    if (!DIRECTIONS.includes(direction)) throw new RangeError('Unknown direction');
    const result = Array(16).fill(0);
    const merged = [];
    const motion = [];
    let gained = 0;
    for (let line = 0; line < SIZE; line++) {
      const indices = lineIndices(direction, line);
      const occupied = indices.filter(i => board[i] !== 0);
      let dest = 0;
      for (let j = 0; j < occupied.length; j++) {
        const from = occupied[j];
        const to = indices[dest++];
        let value = board[from];
        motion.push({ from, to, value });
        if (j + 1 < occupied.length && value === board[occupied[j + 1]]) {
          motion.push({ from: occupied[++j], to, value });
          value *= 2;
          gained += value;
          merged.push(to);
        }
        result[to] = value;
      }
    }
    return { board: result, gained, merged, motion, moved: result.some((v, i) => v !== board[i]) };
  }

  function canMove(board) {
    if (board.some(v => v === 0)) return true;
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const i = r * SIZE + c;
      if (c < SIZE - 1 && board[i] === board[i + 1]) return true;
      if (r < SIZE - 1 && board[i] === board[i + SIZE]) return true;
    }
    return false;
  }

  function status(game) {
    if (game.stage < MILESTONES.length && Math.max(...game.board) >= MILESTONES[game.stage]) return 'won';
    return canMove(game.board) ? 'playing' : 'over';
  }

  function create(seed = 1) {
    const first = spawn(Array(16).fill(0), seed >>> 0);
    const second = spawn(first.board, first.seed);
    return { board: second.board, score: 0, moves: 0, seed: second.seed, stage: 0, undo: null };
  }

  function move(game, direction) {
    if (!DIRECTIONS.includes(direction) || status(game) !== 'playing') return { game, changed: false, gained: 0, spawned: -1, merged: [], motion: [] };
    const shifted = slide(game.board, direction);
    if (!shifted.moved) return { game, changed: false, gained: 0, spawned: -1, merged: [], motion: [] };
    const added = spawn(shifted.board, game.seed);
    return {
      game: { board: added.board, score: game.score + shifted.gained, moves: game.moves + 1, seed: added.seed, stage: game.stage, undo: snapshot(game) },
      changed: true, gained: shifted.gained, spawned: added.index, merged: shifted.merged, motion: shifted.motion
    };
  }

  function undo(game) {
    return game.undo ? { ...snapshot(game.undo), undo: null } : game;
  }

  function continueGame(game) {
    return status(game) === 'won' ? { ...snapshot(game), stage: game.stage + 1, undo: game.undo ? snapshot(game.undo) : null } : game;
  }

  function validSnapshot(value) {
    if (!value || typeof value !== 'object' || !Array.isArray(value.board) || value.board.length !== 16) return null;
    if (!value.board.every(n => Number.isSafeInteger(n) && (n === 0 || n >= 2 && n <= 1073741824 && Number.isInteger(Math.log2(n))))) return null;
    if (value.board.filter(Boolean).length < 2) return null;
    if (!Number.isSafeInteger(value.score) || value.score < 0 || value.score > 1e12 || value.score % 4 !== 0) return null;
    if (!Number.isSafeInteger(value.moves) || value.moves < 0 || value.moves > 1e9) return null;
    if (!Number.isInteger(value.seed) || value.seed < 0 || value.seed > 4294967295) return null;
    if (!Number.isInteger(value.stage) || value.stage < 0 || value.stage > MILESTONES.length) return null;
    if (value.stage && Math.max(...value.board) < MILESTONES[value.stage - 1]) return null;
    return snapshot(value);
  }

  function serialize(game, best) {
    return JSON.stringify({ version: 1, game, best: Math.max(game.score, best) });
  }

  function deserialize(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 32768) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1) return null;
      const game = validSnapshot(data.game);
      if (!game) return null;
      game.undo = null;
      const previous = validSnapshot(data.game.undo);
      // A separately corrupted history must not invalidate a playable board.
      // Replaying verifies score, RNG and board rather than trusting its shape.
      if (previous && previous.moves + 1 === game.moves && previous.stage <= game.stage) {
        for (const direction of DIRECTIONS) {
          const next = move({ ...previous, undo: null }, direction);
          if (next.changed && next.game.score === game.score && next.game.seed === game.seed && next.game.board.every((n, i) => n === game.board[i])) {
            game.undo = previous;
            break;
          }
        }
      }
      const best = Number.isSafeInteger(data.best) && data.best >= 0 && data.best <= 1e12 && data.best % 4 === 0 ? Math.max(data.best, game.score) : game.score;
      return { game, best };
    } catch { return null; }
  }

  return Object.freeze({ SIZE, MILESTONES, DIRECTIONS, random, spawn, slide, canMove, status, create, move, undo, continueGame, serialize, deserialize });
});
