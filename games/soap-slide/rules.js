// A board is a row-major grid. The low bits of a state hold the position.
// Each muddy tile owns a bit. A puddle starts with an additional wet bit:
// its first crossing clears only that bit; the return trip removes the mud.
(function (root) {
  'use strict';
  const directions = [[0,-1],[1,0],[0,1],[-1,0]];
  function rink(rows) {
    const width = rows[0].length, height = rows.length, grid = rows.join('');
    const start = grid.indexOf('S'), home = grid.indexOf('H');
    const dirt = [], water = [], tracks = [];
    let bit = 1, all = 0;
    for (const c of grid) {
      dirt.push(c === '*' || c === '~' ? bit : 0);
      water.push(c === '~' ? bit << 1 : 0);
      all |= dirt.at(-1) | water.at(-1);
      if (dirt.at(-1)) bit <<= c === '~' ? 2 : 1;
    }
    // The raised half of each paired mat flips on contact. Dirt and water
    // keep their original bit positions for older rinks and saved replays.
    const latch = grid.includes('a') ? bit : 0;
    const raised = (c,mask) => c === (mask & latch ? 'b' : 'a');
    const initial = start | (all << 6);
    for (let p = 0; p < grid.length; p++) {
      tracks.push(directions.map(([dx,dy]) => {
        const path = [];
        let x = p % width, y = Math.floor(p / width);
        while (true) {
          x += dx; y += dy;
          const n = y * width + x;
          if (x < 0 || x >= width || y < 0 || y >= height || grid[n] === '#') break;
          path.push(n);
          if (n === home || grid[n] === '+') break;
        }
        return path;
      }));
    }

    function slide(state, dir) {
      let pos = state & 63, mask = state >>> 6;
      for (const n of tracks[pos][dir]) {
        pos = n;
        if (raised(grid[n],mask)) { mask ^= latch; break; }
        if (water[n] & mask) mask ^= water[n];
        else if (dirt[n] & mask) { mask ^= dirt[n]; break; }
      }
      if (pos === home && !(mask & all)) return home;
      return pos | mask << 6;
    }

    // Build the reverse graph of legal moves once, including cycles.
    // Distances from the unique clean finish answer both hints and dead ends.
    function solve() {
      const back = new Map([[initial, []]]);
      for (const s of back.keys()) {
        if (s === home) continue;
        for (let d = 0; d < 4; d++) {
          const next = slide(s,d);
          if (next === s) continue;
          if (!back.has(next)) back.set(next, []);
          back.get(next).push(s);
        }
      }
      const dist = new Map([[home,0]]);
      for (const [s,len] of dist) {
        for (const prev of back.get(s) || []) {
          if (!dist.has(prev)) dist.set(prev,len + 1);
        }
      }
      return dist;
    }

    function remaining(state) {
      const mask = state >>> 6;
      let count = 0;
      for (const b of dirt) if (b & mask) count++;
      return count;
    }

    return { width, height, grid, home, initial, raised, dirt, water, slide, solve, remaining };
  }
  root.SoapRules = { rink, directions };
})(typeof window === 'undefined' ? module.exports : window);
