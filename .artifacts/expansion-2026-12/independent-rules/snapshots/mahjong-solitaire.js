(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MahjongSolitaire = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION = 1;
  const NORMAL_FACES = [
    ...['leaf', 'stone', 'star'].flatMap(suit => Array.from({ length: 9 }, (_, i) => `${suit}-${i + 1}`)),
    'sun', 'moon', 'cloud', 'rain', 'kite', 'quill', 'ribbon'
  ];
  const SPECIAL_FACES = ['flower', 'season'].flatMap(suit => Array.from({ length: 4 }, (_, i) => `${suit}-${i + 1}`));
  const FACES = Object.freeze([...NORMAL_FACES, ...SPECIAL_FACES]);
  const matchKey = face => /^(flower|season)-[1-4]$/.test(face) ? face.split('-')[0] : face;
  const layoutIds = Object.freeze(['garden', 'bridge', 'stairs']);

  function positions(id) {
    const result = [];
    const row = (count, x, y, z) => {
      for (let c = 0; c < count; c++) result.push({ id: result.length, x: x + c * 2, y, z });
    };
    const rectangle = (cols, rows, x, y, z) => {
      for (let r = 0; r < rows; r++) row(cols, x, y + r * 2, z);
    };
    if (id === 'garden') {
      rectangle(12, 8, 0, 0, 0);
      rectangle(8, 4, 4, 4, 1);
      rectangle(4, 3, 8, 5, 2);
      rectangle(2, 2, 10, 6, 3);
    } else if (id === 'bridge') {
      rectangle(4, 8, 0, 0, 0);
      rectangle(4, 8, 16, 0, 0);
      rectangle(4, 4, 8, 4, 0);
      rectangle(3, 6, 1, 2, 1);
      rectangle(3, 6, 17, 2, 1);
      rectangle(4, 2, 8, 6, 1);
      rectangle(2, 4, 2, 4, 2);
      rectangle(2, 4, 18, 4, 2);
      rectangle(1, 2, 3, 6, 3);
      rectangle(1, 2, 19, 6, 3);
    } else if (id === 'stairs') {
      [4, 8, 12, 12, 12, 12, 8, 4].forEach((n, r) => row(n, 12 - n, r * 2, 0));
      [4, 8, 8, 8, 8, 4].forEach((n, r) => row(n, 12 - n, 2 + r * 2, 1));
      rectangle(6, 4, 6, 4, 2);
      rectangle(4, 2, 8, 6, 3);
    } else throw new RangeError('Unknown layout');
    return result;
  }

  function seedNumber(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return value >>> 0;
    let hash = 2166136261;
    for (const char of String(value)) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
    return hash >>> 0;
  }
  function random(seed) {
    let value = seedNumber(seed);
    return function () {
      value += 0x6D2B79F5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(items, rng) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // A tile occupies [x,x+2) × [y,y+2). Half-tile offsets are intentional.
  // The graph is only a memoized geometric calculation, never mutable game data.
  const graphs = new WeakMap();
  function graphFor(tiles) {
    if (graphs.has(tiles)) return graphs.get(tiles);
    const graph = tiles.map(tile => {
      const above = [], left = [], right = [];
      for (const other of tiles) {
        if (other.id === tile.id) continue;
        const overlapY = other.y < tile.y + 2 && other.y + 2 > tile.y;
        if (!overlapY) continue;
        if (other.z > tile.z && other.x < tile.x + 2 && other.x + 2 > tile.x) above.push(other.id);
        if (other.z === tile.z && other.x + 2 === tile.x) left.push(other.id);
        if (other.z === tile.z && tile.x + 2 === other.x) right.push(other.id);
      }
      return { above, left, right };
    });
    graphs.set(tiles, graph);
    return graph;
  }
  function access(state, id) {
    const tile = state.tiles[id];
    if (!tile || tile.id !== id || state.removed.includes(id)) return { free: false, reason: 'removed' };
    const removed = new Set(state.removed);
    const neighbors = graphFor(state.tiles)[id];
    const covered = neighbors.above.some(other => !removed.has(other));
    const left = neighbors.left.some(other => !removed.has(other));
    const right = neighbors.right.some(other => !removed.has(other));
    return { free: !covered && !(left && right), reason: covered ? 'covered' : left && right ? 'sides' : 'free', covered, left, right };
  }
  function freeTiles(state) {
    const removed = new Set(state.removed);
    const graph = graphFor(state.tiles);
    return state.tiles.filter(tile => {
      if (removed.has(tile.id)) return false;
      const { above, left, right } = graph[tile.id];
      return !above.some(id => !removed.has(id)) &&
        (!left.some(id => !removed.has(id)) || !right.some(id => !removed.has(id)));
    });
  }
  function pairs(state) {
    const groups = new Map();
    for (const tile of freeTiles(state)) {
      if (!groups.has(tile.match)) groups.set(tile.match, []);
      groups.get(tile.match).push(tile.id);
    }
    const result = [];
    for (const ids of groups.values()) for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) result.push([ids[a], ids[b]]);
    return result;
  }
  const remaining = state => state.tiles.length - state.removed.length;
  const status = state => remaining(state) === 0 ? 'won' : pairs(state).length === 0 ? 'stuck' : 'playing';

  function geometrySolution(tiles, rng) {
    for (let attempt = 0; attempt < 25; attempt++) {
      const state = { tiles, removed: [] }, result = [];
      while (remaining(state)) {
        let free = freeTiles(state);
        // The last attempt peels even-sized layers from the top. Each layer
        // always has at least two exposed row endpoints, so it cannot fail.
        if (attempt === 24) {
          const highest = Math.max(...free.map(tile => tile.z));
          free = free.filter(tile => tile.z === highest);
        }
        if (free.length < 2) break;
        const first = free.splice(Math.floor(rng() * free.length), 1)[0].id;
        const second = free[Math.floor(rng() * free.length)].id;
        result.push([first, second]);
        state.removed.push(first, second);
      }
      if (!remaining(state)) return result;
    }
    throw new Error('Invalid layout geometry');
  }

  function createGame(layout = 'garden', seed = 1) {
    const normalized = seedNumber(seed), rng = random(normalized);
    const base = positions(layout);
    const solution = geometrySolution(base, rng);
    const deck = NORMAL_FACES.flatMap(face => [[face, face], [face, face]]);
    for (const suit of ['flower', 'season']) {
      const faces = shuffle(SPECIAL_FACES.filter(face => face.startsWith(suit)), rng);
      deck.push(faces.slice(0, 2), faces.slice(2));
    }
    const deal = shuffle(deck, rng);
    const tiles = base.map(tile => ({ ...tile }));
    solution.forEach((pair, i) => pair.forEach((id, j) => {
      tiles[id].face = deal[i][j];
      tiles[id].match = matchKey(deal[i][j]);
    }));
    tiles.forEach(Object.freeze);
    Object.freeze(tiles);
    return { version: VERSION, layout, seed: normalized, tiles, solution, removed: [], history: [] };
  }
  function removePair(state, first, second) {
    if (!Number.isInteger(first) || !Number.isInteger(second) || first === second || !state.tiles[first] || !state.tiles[second]) return { ok: false, reason: 'invalid', state };
    if (!access(state, first).free || !access(state, second).free) return { ok: false, reason: 'blocked', state };
    if (state.tiles[first].match !== state.tiles[second].match) return { ok: false, reason: 'different', state };
    return { ok: true, reason: 'matched', state: { ...state, removed: [...state.removed, first, second], history: [...state.history, [first, second]] } };
  }
  function undo(state) {
    if (!state.history.length) return state;
    const last = new Set(state.history[state.history.length - 1]);
    return { ...state, removed: state.removed.filter(id => !last.has(id)), history: state.history.slice(0, -1) };
  }
  const restart = state => createGame(state.layout, state.seed);

  function hint(state) {
    const available = pairs(state);
    if (!available.length) return null;
    const removed = new Set(state.removed);
    // Following the intact certificate gives a safe continuation. After a
    // player splits a certificate pair, the hint promises only a legal move.
    const intact = state.solution.every(([a, b]) => removed.has(a) === removed.has(b));
    if (intact) {
      const next = state.solution.find(([a]) => !removed.has(a));
      if (next && next.every(id => access(state, id).free)) return { pair: next.slice(), certified: true };
    }
    const score = pair => {
      const next = removePair(state, ...pair).state;
      return (remaining(next) === 0 ? 1000 : pairs(next).length ? 100 : 0) + freeTiles(next).length;
    };
    let best = available[0], bestScore = score(best);
    for (const pair of available.slice(1)) {
      const value = score(pair);
      if (value > bestScore) { best = pair; bestScore = value; }
    }
    return { pair: best.slice(), certified: false };
  }

  function snapshot(state) {
    return { version: VERSION, layout: state.layout, seed: state.seed, moves: state.history.map(pair => pair.slice()) };
  }
  function restore(data) {
    try {
      if (!data || data.version !== VERSION || !layoutIds.includes(data.layout) || !Number.isInteger(data.seed) || data.seed < 0 || data.seed > 0xFFFFFFFF || !Array.isArray(data.moves) || data.moves.length > 72) return null;
      let state = createGame(data.layout, data.seed);
      for (const pair of data.moves) {
        if (!Array.isArray(pair) || pair.length !== 2) return null;
        const next = removePair(state, ...pair);
        if (!next.ok) return null;
        state = next.state;
      }
      return state;
    } catch { return null; }
  }

  function createSession(mode = 'journey', seed = 1) {
    if (mode !== 'journey' && !layoutIds.includes(mode)) throw new RangeError('Unknown mode');
    const seedBase = seedNumber(seed);
    const seeds = [seedBase, seedNumber(`${seedBase}:bridge`), seedNumber(`${seedBase}:stairs`)];
    return { mode, round: 0, seeds, game: createGame(mode === 'journey' ? layoutIds[0] : mode, seeds[0]), seconds: 0, hints: 0 };
  }
  function advance(session) {
    if (session.mode !== 'journey' || session.round >= 2 || status(session.game) !== 'won') return session;
    const round = session.round + 1;
    return { ...session, round, game: createGame(layoutIds[round], session.seeds[round]) };
  }
  function sessionSnapshot(session) {
    return { version: VERSION, mode: session.mode, round: session.round, seeds: session.seeds.slice(), game: snapshot(session.game), seconds: session.seconds, hints: session.hints };
  }
  function restoreSession(data) {
    if (!data || data.version !== VERSION || (data.mode !== 'journey' && !layoutIds.includes(data.mode))) return null;
    if (!Number.isInteger(data.round) || data.round < 0 || data.round > 2 || (data.mode !== 'journey' && data.round !== 0)) return null;
    if (!Array.isArray(data.seeds) || data.seeds.length !== 3 || !data.seeds.every(seed => Number.isInteger(seed) && seed >= 0 && seed <= 0xFFFFFFFF)) return null;
    if (!Number.isInteger(data.seconds) || data.seconds < 0 || data.seconds > 315360000 || !Number.isInteger(data.hints) || data.hints < 0 || data.hints > 1000000) return null;
    const game = restore(data.game);
    const expectedLayout = data.mode === 'journey' ? layoutIds[data.round] : data.mode;
    if (!game || game.layout !== expectedLayout || game.seed !== data.seeds[data.round]) return null;
    return { mode: data.mode, round: data.round, seeds: data.seeds.slice(), game, seconds: data.seconds, hints: data.hints };
  }
  function readSave(storage, key) {
    try {
      const raw = storage.getItem(key);
      if (!raw) return { session: null, reason: 'empty' };
      if (raw.length > 20000) return { session: null, reason: 'invalid' };
      const session = restoreSession(JSON.parse(raw));
      return { session, reason: session ? 'ok' : 'invalid' };
    } catch (error) { return { session: null, reason: error instanceof SyntaxError ? 'invalid' : 'unavailable' }; }
  }
  function writeSave(storage, key, session) {
    try { storage.setItem(key, JSON.stringify(sessionSnapshot(session))); return true; }
    catch { return false; }
  }

  return Object.freeze({ VERSION, FACES, NORMAL_FACES: Object.freeze(NORMAL_FACES), layoutIds, positions, matchKey, seedNumber, random, createGame, access, freeTiles, pairs, remaining, status, removePair, undo, restart, hint, snapshot, restore, createSession, advance, sessionSnapshot, restoreSession, readSave, writeSave });
});
