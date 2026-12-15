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
  // Each digit is a stack height. Mirror each half-row, then mirror
  // four-row patterns vertically. Every layer has even cardinality.
  const shapes = {
    pond: '012333 123222 231000 231000',
    sails: '000104 001204 012304 123404',
    wings: '321000 432101 232112 012122',
    arches: '001232 012332 023212 132001',
    isles: '033003 244114 033003 000002',
    comet: '000012 001123 011234 111345',
    lantern: '000123 011222 112222 112332',
    bow: '100000 221000 333212 333223',
    pages: '112222 111222 111222 111122',
    crown: '300004 310012 321223 333333 222222 111111 011111 001111',
    spiral: '111111 122222 120000 120444 120500 120444 120000 122222',
    shell: '000011 001122 012333 123444 133333 122222 011111 000011',
    hearth: '003330 033334 122233 122222 012222 001222 000122 000011',
    anchor: '000044 000013 003333 000013 200013 321013 123334 012333',
    tide: '000110 001220 012321 123012 230123 301234 011222 123333',
    cross: '000022 000033 111222 223334',
    peaks: '000030 010030 020240 031341 132232 243222 122222 111111',
    maze: '333333 200001 202321 202001',
    gates: '222222 111111 122013 122013 122013 122013 111111 222222',
    ridge: '111111 111111 111111 123444',
    vault: '001111 001222 001334 001445',
  };
  const layoutIds = Object.freeze(['garden', 'bridge', 'stairs', ...Object.keys(shapes)]);
  const levels = Object.freeze(['easy', 'classic', 'expert']);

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
    } else if (Object.hasOwn(shapes, id)) {
      const rows = shapes[id].split(' ');
      if (rows.length === 4) rows.push(...rows.slice().reverse());
      rows.forEach((half, y) => {
        const full = [...half, ...[...half].reverse()];
        full.forEach((h, x) => {
          for (let z = 0; z < Number(h); z++) row(1, x * 2, y * 2, z);
        });
      });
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

  function geometrySolution(tiles, rng, level) {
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
        // In a gentle deal, expose complete groups of four together.
        if (level === 'easy' && free.length >= 4 && result.length % 2 === 0) {
          const group = shuffle(free, rng).slice(0, 4).map(tile => tile.id);
          result.push(group.slice(0, 2), group.slice(2));
          state.removed.push(...group);
          continue;
        }
        const first = free.splice(Math.floor(rng() * free.length), 1)[0].id;
        const second = free[Math.floor(rng() * free.length)].id;
        result.push([first, second]);
        state.removed.push(first, second);
      }
      if (!remaining(state)) return result;
    }
    throw new Error('Invalid layout geometry');
  }

  function dealFaces(deck, solution, tiles, rng, level) {
    if (level === 'classic') return shuffle(deck, rng); // v1 RNG order
    const groups = shuffle(Array.from({ length: 36 }, (_, i) => deck.slice(2 * i, 2 * i + 2)), rng);
    if (level === 'easy') return groups.flat();
    // Up to nine choices where a copy covering its twin should be
    // removed first. Cross-pairing the other copies can lock the stack.
    const deal = [], graph = graphFor(tiles);
    const slots = shuffle(solution.map((_, i) => i), rng);
    for (const i of slots) {
      if (deal[i] || groups.length <= 27) continue;
      const j = slots.find(j => j > i && !deal[j] &&
        solution[j].some(id => graph[id].above.some(top => solution[i].includes(top))));
      if (j !== undefined) [deal[i], deal[j]] = groups.pop();
    }
    const rest = shuffle(groups.flat(), rng);
    return solution.map((_, i) => deal[i] || rest.pop());
  }

  function verify(state, path = state.solution) {
    if (!Array.isArray(path) || path.length * 2 !== remaining(state)) return false;
    for (const pair of path) {
      if (!Array.isArray(pair) || pair.length !== 2) return false;
      const move = removePair(state, ...pair);
      if (!move.ok) return false;
      state = move.state;
    }
    return !remaining(state);
  }

  function createGame(layout = 'garden', seed = 1, level = 'classic') {
    if (!levels.includes(level)) throw new RangeError('Unknown difficulty');
    const normalized = seedNumber(seed), rng = random(normalized);
    const base = positions(layout);
    const solution = geometrySolution(base, rng, level);
    const deck = NORMAL_FACES.flatMap(face => [[face, face], [face, face]]);
    for (const suit of ['flower', 'season']) {
      const faces = shuffle(SPECIAL_FACES.filter(face => face.startsWith(suit)), rng);
      deck.push(faces.slice(0, 2), faces.slice(2));
    }
    const deal = dealFaces(deck, solution, base, rng, level);
    const tiles = base.map(tile => ({ ...tile }));
    solution.forEach((pair, i) => pair.forEach((id, j) => {
      tiles[id].face = deal[i][j];
      tiles[id].match = matchKey(deal[i][j]);
    }));
    tiles.forEach(Object.freeze);
    Object.freeze(tiles);
    const state = { version: VERSION, layout, level, seed: normalized, tiles, solution, removed: [], history: [] };
    if (tiles.length !== 144 || !verify(state)) throw new Error('Invalid deal');
    return state;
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
  const restart = state => createGame(state.layout, state.seed, state.level);

  function coversTwin(state, id) {
    const tile = state.tiles[id];
    return state.tiles.some(t => t.match === tile.match && t.z < tile.z &&
      Math.abs(t.x - tile.x) < 2 && Math.abs(t.y - tile.y) < 2 && !state.removed.includes(t.id));
  }

  function blockers(state, id) {
    const edges = graphFor(state.tiles)[id];
    if (!edges || state.removed.includes(id)) return [];
    const alive = ids => ids.filter(n => !state.removed.includes(n));
    const top = alive(edges.above);
    if (top.length) return top;
    const a = alive(edges.left), b = alive(edges.right);
    return a.length && b.length ? a.concat(b) : [];
  }

  function released(state, pair) {
    const before = new Set(freeTiles(state).map(tile => tile.id));
    return freeTiles(removePair(state, ...pair).state).filter(tile => !before.has(tile.id)).map(tile => tile.id);
  }

  function intactPath(state) {
    const gone = new Set(state.removed);
    if (!state.solution.length || !state.solution.every(([a,b]) => gone.has(a) === gone.has(b))) return null;
    return state.solution.filter(([a]) => !gone.has(a));
  }

  // Safe reductions are monotone: the final two of a kind, or four
  // simultaneously exposed copies, can be taken before any other moves.
  function solve(state, budget = { left: 650 }) {
    const original = intactPath(state);
    if (original) return original;
    const graph = graphFor(state.tiles);
    const seen = new Set();
    function search(s) {
      if (!remaining(s)) return [];
      if (--budget.left < 0) return null;
      const gone = new Set(s.removed), live = new Map();
      for (const tile of s.tiles) if (!gone.has(tile.id)) {
        if (!live.has(tile.match)) live.set(tile.match, []);
        live.get(tile.match).push(tile.id);
      }
      const choices = [];
      let forced;
      for (const ids of live.values()) {
        if (ids.length === 2 && ids.some(id => graph[id].above.some(n => ids.includes(n)))) return null;
        const free = ids.filter(id => {
          const { above, left, right } = graph[id];
          return above.every(n => gone.has(n)) && (left.every(n => gone.has(n)) || right.every(n => gone.has(n)));
        });
        if (free.length < 2) continue;
        if (ids.length === free.length) forced = free.slice(0, 2);
        else for (let i = 1; i < free.length; i++) for (let j = 0; j < i; j++) choices.push([free[j], free[i]]);
      }
      if (!forced) {
        const key = s.removed.slice().sort((a,b) => a-b).join(',');
        if (seen.has(key)) return null;
        seen.add(key);
        const height = ([a,b]) => s.tiles[a].z + s.tiles[b].z;
        choices.sort((a,b) => height(b) - height(a));
      }
      for (const p of forced ? [forced] : choices) {
        if (budget.left < 0) break;
        const rest = search(removePair(s, ...p).state);
        if (rest) return [p, ...rest];
      }
      return null;
    }
    return search(state);
  }

  function recover(state) {
    const budget = { left: 650 };
    let game = state;
    while (game.history.length) {
      game = undo(game);
      const path = solve(game, budget);
      if (path && verify(game, path)) return { game, path, count: state.history.length - game.history.length };
    }
    return null;
  }

  function hint(state) {
    const available = pairs(state);
    if (!available.length) return null;
    const route = solve(state);
    if (route?.length && verify(state, route)) return { pair: route[0].slice(), certified: true };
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
    return { version: VERSION, layout: state.layout, level: state.level, seed: state.seed, moves: state.history.map(pair => pair.slice()) };
  }
  function restore(data) {
    try {
      if (!data || data.version !== VERSION || !layoutIds.includes(data.layout) || !Number.isInteger(data.seed) || data.seed < 0 || data.seed > 0xFFFFFFFF || !Array.isArray(data.moves) || data.moves.length > 72) return null;
      let state = createGame(data.layout, data.seed, data.level);
      for (const pair of data.moves) {
        if (!Array.isArray(pair) || pair.length !== 2) return null;
        const next = removePair(state, ...pair);
        if (!next.ok) return null;
        state = next.state;
      }
      return state;
    } catch { return null; }
  }

  function daily(day) {
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
        !Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0,10) !== day) throw new RangeError('Invalid day');
    const index = Math.floor(Date.parse(day) / 86400000);
    const mode = layoutIds[((index * 7 % 24) + 24) % 24];
    const level = ['classic','easy','classic','expert','classic','easy','expert'][((index % 7) + 7) % 7];
    return { ...createSession(mode, 'paper:' + day, level), day };
  }

  function createSession(mode = 'journey', seed = 1, level = 'classic') {
    if (mode !== 'journey' && !layoutIds.includes(mode)) throw new RangeError('Unknown mode');
    const seedBase = seedNumber(seed);
    const seeds = [seedBase, seedNumber(`${seedBase}:bridge`), seedNumber(`${seedBase}:stairs`)];
    return { mode, round: 0, seeds, game: createGame(mode === 'journey' ? layoutIds[0] : mode, seeds[0], level), seconds: 0, hints: 0, undos: 0 };
  }
  function advance(session) {
    if (session.mode !== 'journey' || session.round >= 2 || status(session.game) !== 'won') return session;
    const round = session.round + 1;
    return { ...session, round, game: createGame(layoutIds[round], session.seeds[round], session.game.level) };
  }
  function sessionSnapshot(session) {
    return { version: VERSION, mode: session.mode, round: session.round, seeds: session.seeds.slice(), game: snapshot(session.game), seconds: session.seconds, hints: session.hints, undos: session.undos, day: session.day };
  }
  function restoreSession(data) {
    if (!data || data.version !== VERSION || (data.mode !== 'journey' && !layoutIds.includes(data.mode))) return null;
    if (!Number.isInteger(data.round) || data.round < 0 || data.round > 2 || (data.mode !== 'journey' && data.round !== 0)) return null;
    if (!Array.isArray(data.seeds) || data.seeds.length !== 3 || !data.seeds.every(seed => Number.isInteger(seed) && seed >= 0 && seed <= 0xFFFFFFFF)) return null;
    if (!Number.isInteger(data.seconds) || data.seconds < 0 || data.seconds > 315360000 || !Number.isInteger(data.hints) || data.hints < 0 || data.hints > 1000000) return null;
    const game = restore(data.game);
    const expectedLayout = data.mode === 'journey' ? layoutIds[data.round] : data.mode;
    if (!game || game.layout !== expectedLayout || game.seed !== data.seeds[data.round]) return null;
    const undos = data.undos === undefined ? 0 : data.undos;
    if (!Number.isSafeInteger(undos) || undos < 0) return null;
    const session = { mode: data.mode, round: data.round, seeds: data.seeds.slice(), game, seconds: data.seconds, hints: data.hints, undos };
    if (data.day !== undefined) {
      try {
        const expected = daily(data.day);
        if (expected.mode !== session.mode || expected.game.seed !== game.seed || expected.game.level !== game.level) return null;
        session.day = data.day;
      } catch { return null; }
    }
    return session;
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

  return Object.freeze({ VERSION, levels, daily, verify, solve, recover, coversTwin, blockers, released, FACES, NORMAL_FACES: Object.freeze(NORMAL_FACES), layoutIds, positions, matchKey, seedNumber, random, createGame, access, freeTiles, pairs, remaining, status, removePair, undo, restart, hint, snapshot, restore, createSession, advance, sessionSnapshot, restoreSession, readSave, writeSave });
});
