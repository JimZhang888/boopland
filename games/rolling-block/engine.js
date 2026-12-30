(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RollingBlock = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DIRECTIONS = Object.freeze(['up', 'right', 'down', 'left']);
  const VECTORS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
  // x/y are the north-west cell. U=standing, X=east-west, Y=north-south.
  function footprint(p) {
    const a = [[p.x, p.y]];
    if (p.o === 'X') a.push([p.x + 1, p.y]);
    if (p.o === 'Y') a.push([p.x, p.y + 1]);
    return a;
  }
  function roll(p, direction) {
    const v = VECTORS[direction];
    if (!v) throw new RangeError('Unknown direction');
    let { x, y, o } = p;
    const [dx, dy] = v;
    if (o === 'U') {
      if (dx) { x += dx > 0 ? 1 : -2; o = 'X'; }
      else { y += dy > 0 ? 1 : -2; o = 'Y'; }
    } else if (o === 'X') {
      if (dx) { x += dx > 0 ? 2 : -1; o = 'U'; }
      else y += dy;
    } else if (o === 'Y') {
      if (dy) { y += dy > 0 ? 2 : -1; o = 'U'; }
      else x += dx;
    } else throw new RangeError('Unknown orientation');
    return { x, y, o };
  }
  function tile(level, x, y) { return level.rows[y]?.[x] || ' '; }
  function supported(level, p, mask) {
    return footprint(p).every(([x, y]) => {
      const t = tile(level, x, y);
      if (t === '1') return !!(mask & 4);
      if (t === '2') return !(mask & 4);
      return t !== ' ' && t !== '.' && (t !== 'a' && t !== 'b' || !!(mask & (t === 'a' ? 1 : 2)));
    });
  }
  function activeSwitches(level, p) {
    const cells = footprint(p);
    return (level.switches || []).filter(s => (!s.hard || p.o === 'U') && cells.some(([x, y]) => x === s.x && y === s.y));
  }
  // Bits 0/1 are the old bridges. Bit 2 is the tide, higher bits remember gems.
  function gems(level, mask) {
    return (level.gems || []).filter((_, i) => !(mask & (8 << i)));
  }
  function initial(level) {
    return { x: level.start[0], y: level.start[1], o: 'U', mask: level.initialMask || 0, moves: 0, status: 'playing', reason: null };
  }
  function step(level, state, direction) {
    if (state.status !== 'playing' || !DIRECTIONS.includes(direction)) return state;
    const next = { ...state, ...roll(state, direction), moves: state.moves + 1, reason: null };
    const fail = reason => ({ ...next, status: 'failed', reason });
    // A switch cannot rescue an unsupported landing. The whole footprint lands first.
    if (level.tide) next.mask ^= 4;
    if (!supported(level, next, next.mask)) {
      const sank = footprint(next).some(([x,y]) => ['1','2'].includes(tile(level,x,y)) &&
        !supported(level, {x,y,o:'U'}, next.mask));
      return fail(sank ? 'tideFall' : 'edge');
    }
    if (next.o === 'U' && tile(level, next.x, next.y) === '~') return fail('fragile');
    const previous = new Set(activeSwitches(level, state));
    // All newly pressed switches fire together. XOR is order-independent; holding one does not repeat it.
    for (const s of activeSwitches(level, next)) if (!previous.has(s)) next.mask ^= s.mask;
    if (!supported(level, next, next.mask)) return fail('bridge');
    // Only the first upright contact teleports. Exits are normal ground.
    if (next.o === 'U' && level.portals) {
      const i = level.portals.findIndex(([x,y]) => next.x === x && next.y === y);
      if (i !== -1) [next.x,next.y] = level.portals[1-i];
    }
    if (level.gems) {
      const cells = footprint(next);
      level.gems.forEach(([x,y], i) => {
        if (cells.some(([a,b]) => a === x && b === y)) next.mask |= 8 << i;
      });
    }
    if (next.o === 'U' && !gems(level,next.mask).length && next.x === level.goal[0] && next.y === level.goal[1]) next.status = 'won';
    return next;
  }
  // An L gesture consists of two ordinary landings. Re-evaluate support
  // after the first switch, portal, tide or gem. Never jump over a gap.
  function corner(level, state, first, second) {
    if (state.status !== 'playing' || !DIRECTIONS.includes(first) || !DIRECTIONS.includes(second) ||
        !!VECTORS[first][0] === !!VECTORS[second][0]) return null;
    const via=step(level,state,first);
    if (via.status==='won') return null;
    const to=step(level,via,second);
    return {first,second,via,to,safe:to.status!=='failed'};
  }
  function key(s) { return `${s.x},${s.y},${s.o},${s.mask}`; }
  function solve(level, from = initial(level), limit = 100000) {
    if (from.status === 'failed') return null;
    if (from.status === 'won') return [];
    const queue = [{ state: from, parent: -1, direction: null }];
    const seen = new Set([key(from)]);
    for (let i = 0; i < queue.length && i < limit; i++) {
      for (const d of DIRECTIONS) {
        const s = step(level, queue[i].state, d);
        if (s.status === 'failed' || seen.has(key(s))) continue;
        const node = { state: s, parent: i, direction: d };
        const index = queue.push(node) - 1;
        if (s.status === 'won') {
          const path = [];
          for (let at = index; queue[at].parent !== -1; at = queue[at].parent) path.push(queue[at].direction);
          return path.reverse();
        }
        seen.add(key(s));
      }
    }
    return null;
  }
  function createRun(level) { return { levelId: level.id, state: initial(level), history: [], path: [], hinted: false }; }
  function move(level, run, direction) {
    const s = step(level, run.state, direction);
    if (s === run.state) return run;
    return { ...run, state: s, history: [...run.history, run.state], path: [...run.path, direction] };
  }
  function undo(run) {
    if (!run.history.length) return run;
    return { ...run, state: run.history[run.history.length - 1], history: run.history.slice(0, -1), path: run.path.slice(0, -1) };
  }
  function restart(level) { return createRun(level); }
  function pack(run) { return { levelId: run.levelId, path: [...run.path], hinted: !!run.hinted }; }
  function restore(levels, raw) {
    try {
      if (!raw || !Number.isInteger(raw.levelId) || !Array.isArray(raw.path) || raw.path.length > 10000) return null;
      const level = levels.find(l => l.id === raw.levelId);
      if (!level || !raw.path.every(d => DIRECTIONS.includes(d)) || typeof raw.hinted !== 'boolean') return null;
      let run = createRun(level);
      for (const direction of raw.path) {
        if (run.state.status !== 'playing') return null;
        run.history.push(run.state);
        run.path.push(direction);
        run.state = step(level,run.state,direction);
      }
      return { ...run, hinted: raw.hinted };
    } catch { return null; }
  }
  return Object.freeze({ DIRECTIONS, gems, footprint, roll, tile, supported, activeSwitches, initial, step, corner, key, solve, createRun, move, undo, restart, pack, restore });
});
