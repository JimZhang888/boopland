/* A route is a string of orthogonal steps. All changes, previews, hints
   and save replays use this same transition, including the last drop. */
(() => {
  'use strict';
  const directions = 'URDL';
  function board([height, map, par], detour = null) {
    const rows = map.split('/');
    const width = rows[0].length;
    const cells = [...rows.join('')];
    const start = cells.indexOf('S');
    const wind = detour?.[2] === 'wind' ? detour[1] : null;
    let wax = 0, lamps = 0;
    const tiles = cells.map((c, i) => {
      if (c === '#') return null;
      const col = i % width;
      const near = [i - width, col < width - 1 ? i + 1 : -1, i + width, col ? i - 1 : -1]
        .map(p => !cells[p] || cells[p] === '#' ? -1 : p);
      const min = /[A-Z]/.test(c) && c !== 'S' ? c.charCodeAt(0) - 64 : 0;
      return {
        near, min, max: Number(c) || 0, gust: !!wind?.includes(i),
        pickup: c === '+' ? 1 << wax++ : 0,
        lamp: min ? 1 << lamps++ : 0
      };
    });
    const flag = detour && !wind && { pos: detour[1], last: detour[2] === 'last' };
    return { width, rows: rows.length, tiles, flag, par: detour?.[3] ?? par, lamps, all: (1 << lamps) - 1,
      initial: { pos: start, h: height, taken: 0, lit: 0 } };
  }

  // A low flame can pass under a wick without lighting it. Only an
  // actual new light can conflict with the requested order.
  function outOfOrder(b, state, pos) {
    if (!b.flag) return false;
    const tile = b.tiles[pos];
    if (!tile?.lamp || state.h - 1 < tile.min || (state.lit & tile.lamp)) return false;
    return b.flag.last ? pos === b.flag.pos && (state.lit | tile.lamp) !== b.all
      : !state.lit && pos !== b.flag.pos;
  }

  function step(b, state, dir) {
    if (!state.h || state.lit === b.all) return null;
    const pos = b.tiles[state.pos].near[dir];
    if (pos == null || pos < 0) return null;
    const tile = b.tiles[pos];
    const h = Math.max(0, state.h - (tile.gust ? 2 : 1));
    if ((tile.max && h > tile.max) || outOfOrder(b,state,pos)) return null;
    // At zero the flame is already out, even on a wax tile.
    const gain = h && (tile.pickup & ~state.taken) ? 3 : 0;
    return { pos, h: h + gain, taken: state.taken | (gain ? tile.pickup : 0),
      lit: state.lit | (h >= tile.min ? tile.lamp : 0) };
  }

  function key(s) {
    return (((s.taken * 64 + s.lit) * 64 + s.h) * 64 + s.pos);
  }

  // Breadth first search. A failed search leaves only unsolvable states
  // in seen, so stepping backwards through history needn't visit them twice.
  function hint(b, history) {
    const seen = new Set();
    for (let at = history.length - 1; at >= 0; at--) {
      const root = history[at];
      if (seen.has(key(root))) continue;
      seen.add(key(root));
      const queue = [{ state: root, first: -1 }];
      for (let i = 0; i < queue.length; i++) {
        const { state, first } = queue[i];
        for (let d = 0; d < 4; d++) {
          const next = step(b, state, d);
          if (!next || !next.h || seen.has(key(next))) continue;
          const go = first < 0 ? d : first;
          if (next.lit === b.all) return { back: history.length - 1 - at, dir: go };
          seen.add(key(next));
          queue.push({ state: next, first: go });
        }
      }
    }
  }

  globalThis.CandleRoute = { directions, board, step, hint, key, outOfOrder };
})();

