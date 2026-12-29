/* Each umbrella is one horizontal row. The simulator is also used for
   previews, animation planning, and the exhaustive nearest-solution search. */
(() => {
  'use strict';
  const directions = level => level.split ? [-1, 0, 1] : [-1, 1];
  function valid(level, rows) {
    return Array.isArray(rows) && rows.length === level.start.length &&
      rows.every(row => row && Number.isInteger(row.x) && row.x >= 2 &&
        row.x < level.rain.length && directions(level).includes(row.d));
  }

  // Column 1 is the leftmost source. Spouts in columns 0 and N+1 pour
  // off the board. Only untouched rain may fall on empty ground.
  function simulate(level, rows, log = false) {
    const n = level.rain.length, water = [0, ...level.rain, 0];
    const touched = Array(n + 2).fill(0), flows = [];
    for (const {x, d} of rows) {
      const count = water[x - 1] + water[x] + water[x + 1];
      const left = d === -1 ? count : d === 0 ? Math.floor((count + (level.wind ? 0 : 1)) / 2) : 0;
      if (log) flows.push({count, left, right:count-left, incoming: water.slice(x-1, x+2)});
      for (let i=x-1; i<=x+1; ++i) water[i] = touched[i] = 0;
      water[x-2] += left;
      water[x+2] += count-left;
      touched[x-2] += left;
      touched[x+2] += count-left;
    }
    const wet = level.cats.filter(i => water[i] > 0);
    const short = [], over = [];
    for (const [x, goal] of level.pots) {
      touched[x] = 0;
      if (water[x] < goal) short.push(x);
      if (water[x] > goal) over.push(x);
    }
    const lost = touched.reduce((sum,v) => sum+v,0);
    return {water, flows, wet, short, over, lost,
      ok: !wet.length && !short.length && !over.length && !lost};
  }

  function eachLayout(level, visit) {
    const choices = directions(level);
    const rows = level.start.map(() => ({x:2, d:-1}));
    function walk(i) {
      if (i === rows.length) return visit(rows);
      for (let x=2; x < level.rain.length; ++x) for (const d of choices) {
        rows[i].x = x;
        rows[i].d = d;
        walk(i+1);
      }
    }
    walk(0);
  }
  const cache = new WeakMap();
  const copy = rows => rows.map(({x,d}) => ({x,d}));
  function solutions(level) {
    if (!cache.has(level)) {
      const list = [];
      eachLayout(level, rows => { if (simulate(level, rows).ok) list.push(copy(rows)); });
      cache.set(level,list);
    }
    return cache.get(level);
  }
  function hint(level, rows, selected) {
    const dirs = directions(level);
    let best = Infinity, nearest;
    // Shipped stages have one verified solution. Keep the exhaustive search
    // for custom stages without a target and for the independent level tests.
    for (const goal of level.target ? [level.target] : solutions(level)) {
      const cost = goal.reduce((acc, {x,d},i) => acc + Math.abs(rows[i].x-x) +
        (dirs.indexOf(d) - dirs.indexOf(rows[i].d) + dirs.length) % dirs.length, 0);
      if (cost < best) { nearest = goal; best = cost; }
    }
    if (!best || !nearest) return null;
    for (let k=0; k<rows.length; ++k) {
      const i=(selected+k)%rows.length, target=nearest[i], row=rows[i];
      const delta = target.x-row.x;
      if (delta || target.d !== row.d) {
        return {i, action: delta<0?'left':delta>0?'right':'tilt', steps:Math.abs(delta), cost:best};
      }
    }
  }
  window.KittenRain = Object.freeze({directions,valid,simulate,eachLayout,solutions,hint,copy});
})();
