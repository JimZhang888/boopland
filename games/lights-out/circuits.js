/* Row-major bit positions stay the same even when a tile is missing. */
const NightSigns = (() => {
  'use strict';
  const P = typeof module === 'object' ? require('./puzzle.js') :
    typeof LightsOutPuzzle === 'undefined' ? null : LightsOutPuzzle;
  const rules = ['cross', 'diagonal', 'beam', 'wrap', 'mixed'];
  const shapes = {
    square: ['###','###','###'],
    step: ['##.', '###', '.##'],
    box: ['####','####','####','####'],
    gate: ['.##.', '####', '####', '#..#'],
    loop: ['####', '#..#', '#..#', '####'],
    jewel: ['..#..','.###.','#####','.###.','..#..'],
    bow: ['#...#','##.##','#####','##.##','#...#'],
    bell: ['.###.', '.###.', '.###.', '#####', '..#..'],
    heart: ['.###.','#####','#####','.###.','..#..'],
    window: ['#####','##.##','#...#','##.##','#####'],
    crown: ['#.#.#','#####','#####','.###.','.###.'],
    star: ['..#..','#####','.###.','##.##','#...#'],
    plus: ['.###.', '#####', '#####','#####','.###.'],
    hollow: ['#####','#####','##.##','#####','#####'],
    full: ['#####','#####','#####','#####','#####']
  };
  const cache = new Map();
  function layout(rule, shape) {
    const key = rule + ':' + shape;
    if (cache.has(key)) return cache.get(key);
    const rows = shapes[shape], size = rows.length;
    const cells = [...rows.join('')].flatMap((c, i) => c === '#' ? [i] : []);
    const mask = cells.reduce((m, i) => m | 1 << i, 0);
    const links = [], kinds = [];
    for (const i of cells) {
      const x = i % size, y = Math.floor(i / size);
      const kind = kinds[i] = rule === 'mixed' ? ((x + y) % 2 ? 'diagonal' : 'cross') : rule;
      const directions = kind === 'diagonal' ? [[1,1],[1,-1],[-1,1],[-1,-1]] : [[1,0],[0,1],[-1,0],[0,-1]];
      let flip = 1 << i;
      for (const [dx, dy] of directions) {
        for (let d = 1; d <= (kind === 'beam' ? size - 1 : 1); d++) {
          let a = x + dx*d, b = y + dy*d;
          if (kind === 'wrap') {
            a = (a + size) % size;
            b = (b + size) % size;
          }
          if (rows[b]?.[a] !== '#') break;
          flip |= 1 << (b*size + a);
        }
      }
      links[i] = flip;
    }

    // Reduce each switch effect together with the combination that produced it.
    // Dependent columns form an independent basis of zero-effect press sets.
    const pivots = [], kernel = [0];
    function reduce(value, presses) {
      while (value) {
        const pivot = pivots[31 - Math.clz32(value)];
        if (!pivot) break;
        value ^= pivot.value;
        presses ^= pivot.presses;
      }
      return {value, presses};
    }
    for (const i of cells) {
      const row = reduce(links[i], 1 << i);
      if (row.value) pivots[31 - Math.clz32(row.value)] = row;
      else kernel.push(...kernel.map(k => k ^ row.presses));
    }
    function shortest(board) {
      if (!Number.isSafeInteger(board) || board < 0 || board > mask || board & ~mask) return [];
      const {value, presses} = reduce(board, 0);
      if (value) return [];
      let best = Infinity;
      const sets = [];
      for (const k of kernel) {
        const candidate = presses ^ k;
        const n = P.count(candidate);
        if (n < best) { best = n; sets.length = 0; }
        if (n === best) sets.push(candidate);
      }
      return sets.map(set => cells.filter(i => set & 1 << i));
    }
    const apply = (board, moves) => moves.reduce((b, i) => b ^ links[i], board);
    const result = {rule, shape, size, cells, kinds, mask, links, shortest, apply};
    cache.set(key, result);
    return result;
  }

  // When several moves keep the minimum, prefer the one that leaves fewer stars.
  function guide(grid, board) {
    const paths = grid.shortest(board);
    const options = [...new Set(paths.flat())];
    const [index] = options.sort((a,b) => P.count(board ^ grid.links[a]) - P.count(board ^ grid.links[b]));
    if (index === undefined) return null;
    const flip = grid.links[index], off = P.count(board & flip);
    return {index, off, on:P.count(flip)-off, distance:paths[0].length, required:paths.every(path => path.includes(index))};
  }


  // Retracing a wire erases its tail. A new wire toggles existing draft
  // switches, preserving the play order of untouched ones.
  function extend(grid, wire, i) {
    if (!grid.cells.includes(i) || i===wire.at(-1)) return wire;
    const at=wire.indexOf(i);
    return at<0 ? wire.concat(i) : wire.slice(0,at+1);
  }
  function circuit(grid, lamps, draft, wire=[]) {
    const moves=draft.filter(i=>!wire.includes(i)).concat(wire.filter(i=>!draft.includes(i)));
    let touched=0, flips=0;
    for (const i of moves) {
      touched |= grid.links[i];
      flips ^= grid.links[i];
    }
    return {moves, display:lamps ^ flips, unchanged:touched & ~flips, flips};
  }

  // Stable chapter order. Values are the lit tiles, never a prescribed solution.
  const chapters = [
    [['square',186],['square',45],['step',42],['gate',38496],['loop',24591],['box',45300],['plus',10496996],['full',28453083]],
    [['square',261],['square',488],['box',61542],['jewel',342020],['heart',480394],['plus',473418],['hollow',348021],['full',23036362]],
    [['square',45],['loop',27024],['gate',7686],['box',1753],['window',328031],['bell',4526532],['crown',10835088],['full',3360384]],
    [['square',360],['box',24685],['gate',39264],['bow',18171744],['window',10831178],['plus',11501898],['hollow',33073179],['full',11518986]],
    [['square',144],['box',7062],['jewel',145728],['star',15012],['bell',4329802],['crown',473760],['hollow',11518986],['full',14829418]]
  ];
  function sign(id, grid, original) {
    const paths = grid.shortest(original);
    if (!original || !paths.length) return null;
    return {id, grid, original, par:paths[0].length};
  }
  function level(n) {
    const c = Math.floor(n/8);
    const [shape, original] = chapters[c][n%8];
    return sign('L'+n, layout(rules[c],shape), original);
  }
  function classic(n, original) {
    return sign('C'+n, layout('cross', ['square','box','full'][n-3]), original ?? P.generate(n));
  }
  // Local civil date written as a day number. No UTC midnight or DST drift.
  function today(date = new Date()) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  }
  function daily(day) {
    let seed = Math.imul(day+73,0x9e3779b1);
    function random(n) {
      seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
      return Math.floor(n * ((seed>>>0) / 2**32));
    }
    const pool = ['box','gate','jewel','bow','bell','heart','window','crown','star','plus','hollow','full'];
    const grid = layout(rules[day%5],pool[random(pool.length)]);
    let best;
    for (let i=0; i<64; i++) {
      const original = grid.mask & random(1<<25);
      const result = sign('D'+day,grid,grid.apply(0,grid.cells.filter(x=>original & 1<<x)));
      if (!result || P.count(result.original) < 3) continue;
      if (!best || best.par < result.par) best = result;
      if (best.par >= Math.ceil(grid.cells.length*.32)) break;
    }
    return best || sign('D'+day,grid,grid.links[grid.cells[0]]);
  }
  return Object.freeze({rules, chapters, layout, guide, extend, circuit, level, daily, today, classic});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = NightSigns;
