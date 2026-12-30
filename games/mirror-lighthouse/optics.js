/* Rows run north to south. / and \ are mirrors; s and z are splitters in those two positions. */
const MirrorOptics = (() => {
  'use strict';
  const layouts = [
    [
      '......',
      '...T..',
      '......',
      '......',
      '>..\\..',
      '......'
    ],
    [
      '......',
      '......',
      '.\\../.',
      '......',
      '..T.\\.',
      '.^....'
    ],
    [
      '..#...',
      '>./.#.',
      '....\\T',
      '......',
      '#./.\\.',
      '....#.'
    ],
    [
      '..T...',
      '.....T',
      '......',
      '>.z..\\',
      '..#...',
      '.....#'
    ],
    [
      'T/....',
      '...\\./',
      '..#...',
      './.s#.',
      '.....T',
      '...^..'
    ],
    [
      '.\\./..',
      './..\\.',
      '...T..',
      '>z../.',
      '.....#',
      './.T#.'
    ]
  ];
  layouts.push(...[["......",".T/...",".\\\\...",".//...",">.\\...","......"],["...\\./",".\\.\\.T","......",">\\....","......","......"],["......","..\\/..",">.\\...","......","....\\T",".../\\."],["......","......",">./...",".\\\\...","\\\\....","T....."]]);
  layouts.push(
    ["......",">..p..",".....T","#.\\..\\","......",".p/..."],
    [".....v","./.../","p\\...#","...\\p.","......","..T\\.."],
    ["..T..#",".p....",">s\\...","....//","...T.\\","....p."],
    [".v.\\/#","p/....","..T\\..","..T.s.","......","....\\p"],
    ["....\\/","....Tp","../...",".\\.T..","...p..",">zs\\.."],
    ["...\\a#",">.../.","......","..Tb..","......","......"],
    ["#.v...","\\./...","a..a..","......","......",".../T."],
    ["......","......","....bT",".bT...",">z...\\",".#..//"],
    ["..b\\..",">../..","......",".Tz\\T.","..a\\..","......"],
    ["..#.v.","...Tz.","p.../a","/.\\..p",".T....","./b..."],
    [">s\\...",".G....","......","....T.","..\\o\\.",".T..#."],
    [">\\#...",".....T",".\\sG.\\","......","..o...","../T.."],
    [".#...v","...\\os",".\\.../",".G....","T.....","/\\.T.."],
    ["...//.","...o..","..T...",".....T",">s.sG\\","./\\..#"],
    ["..T\\..","p..G..","//./o/",".....p","Ts...#",">/...."],
    ["...T/.","#...zT",".T..s.","./../.","......",">/...."],
    ["vT./.#","s...T.","sz/...","\\../..","......","..T..."],
    ["..#...","......","..b\\T/","..Ts.b",">s./..","T\\...."],
    ["..Tz/.",".../.T",">p....","..././","...Ts/","...p\\."],
    ["#...Tv","../z./","..s.\\.","..o...","\\./G..","/T.T.."],
    ["..\\a..","..T.T/","..psz/",".....T","#.../b",">p...."],
    ["Tz/.\\/",">.sGz/",".....T","......",".o....","./T.#."],
    ["..v...","#.soGT","..z./.","\\../..","aT..T.","..\\b.."],
    [">z\\...",".o..T.",".p/Gz/",".....T","...T/p","#.../\\"],
    [".p...v","T....p","/z...#",".s/...","b/.a..","T./sT."],
    ["....Ta","#...\\s","..TG\\p","...T/.",".p\\ob.",">z/..."],
    ["./\\...",">.s.s\\","...T.\\","....T.","Tz...#","./T..."],
    ["...v..","....T.",".T.z./",".a\\s\\T","...s.T","../b.#"],
    ["..//.T",">.s..\\","...p..","..p.T.","T.z/\\.","../zT#"],
    ["#.\\T..","..o...",".T....","\\..T.T","\\Gz\\.\\",">zz/.."],
    ["....#v","T/..\\s","Ts.s.\\",".sa...",".T/.b.","...T.."],
    [".\\/bT.",">s..p.",".#To..",".pzz/T","..G.a\\",".T\\..."]
  );
  const tides = [
    [".....#",">zp...","...T/.",".\\/.//",".Tz.p\\","..T..."],
    ["./a...",">.z/..","...T..","T.....","az/T..","#/\\..."],
    ["..\\/\\T","..T.o.",">s.s/.",".G....","..T...",".\\\\#.."],
    ["..\\s/#",">.s./.",".T.z..","...s.T",".../T.","..T..."],
    ["..T...",">z.p..","#/z//a","..p../","..T\\..","....aT"],
    ["...p\\.","\\o/.z\\","/..z.\\","..TT..","....G.",">p..T."],
    [">s\\...","bs/oa.","/.T...","\\.../.","TG....",".T...."],
    ["..\\/..","T.s\\T.",">.sp..",".....T","..p.z\\","...T\\#"],
    [">a.T..","./.../",".../sz","../.sb","..T...","....T."],
    [".../s/","..T.o\\",">.z/..","..G...","...TT.","../\\.."],
    [">p....","..\\T..",".b.\\.T",".T../\\","../.s.","..psb#"],
    [">z/...","Toz...","pzG..#","./.T..",".b./Tp",".T\\b.."]
  ];
  // p: paired tidal tunnels. a/b: coupled mirrors (/ and \). o: buoy, G: gate.
  const directions = [[0,-1],[1,0],[0,1],[-1,0]];
  function chart(rows) {
    const width = rows[0].length;
    const optics = [], targets = [], ports = [], pairs = [];
    let source, start = 0, linked, gate, buoy;
    const cells = rows.flatMap((row, y) => Array.from(row, (kind, x) => {
      const cell = { id:y * width + x, x, y, kind };
      if ('/\\szab'.includes(kind)) {
        cell.index = optics.length;
        cell.split = 'sz'.includes(kind);
        cell.linked = 'ab'.includes(kind);
        if (cell.linked && linked) {
          cell.index = linked.index;
          cell.inverted = cell.kind !== linked.kind;
        } else {
          if ('\\zb'.includes(kind)) start |= 1 << cell.index;
          optics.push(cell);
        }
        if (cell.linked) { linked = cell; pairs.push(cell); }
      } else if ('^>v<'.includes(kind)) {
        source = cell;
        cell.direction = '^>v<'.indexOf(kind);
      } else if (kind === 'T') targets.push(cell);
      else if (kind === 'p') ports.push(cell);
      else if (kind === 'G') gate = cell;
      else if (kind === 'o') buoy = cell;
      return cell;
    }));
    return { width, height:rows.length, source, cells, targets, optics, ports, pairs, gate, buoy, start };
  }

  const falls = (cell, mask) => Boolean(mask & (1 << cell.index)) !== Boolean(cell.inverted);
  // One visit per (cell,incoming heading). The buoy only opens the gate for
  // this trace. Rays that arrived early continue once, in their old direction.
  // The selected tower can also be traced backwards. Mirrors and tunnels
  // are reciprocal. A splitter has two possible inputs. Only real light,
  // never the survey line, can lift a gate by reaching a buoy.
  function trace(map, mask, survey = null) {
    const { width, height, source, ports } = map;
    const queue = survey ? directions.map((_,d)=>[survey.tower,d]) : [[source,source.direction]];
    const waiting = [], seen = new Set();
    const lit = new Set(), active = new Set(), segments = [], stops = [], hits = [];
    let repeats = 0, open = !!survey?.open, tidal = false;
    for (let i = 0; i < queue.length; i++) {
      const [from, d] = queue[i];
      const [dx,dy] = directions[d], x = from.x + dx, y = from.y + dy;
      const outside = x < 0 || x >= width || y < 0 || y >= height;
      const reach = outside ? .49 : 1;
      segments.push([from.x,from.y,from.x + dx * reach,from.y + dy * reach]);
      if (outside) { stops.push({kind:'edge',cell:from,d}); continue; }
      const cell = map.cells[y * width + x];
      const state = cell.id * 4 + d;
      if (seen.has(state)) { repeats++; continue; }
      seen.add(state);
      if (cell.kind === 'T') lit.add(cell.id);
      else if (cell.index !== undefined) {
        active.add(cell.index);
        hits.push(cell);
        queue.push([cell, d ^ (falls(cell,mask) ? 3 : 1)]);
        if (cell.split) queue.push([cell,d]);
      } else if (cell.kind === 'p') {
        tidal = true;
        queue.push([ports[0] === cell ? ports[1] : ports[0], d]);
      } else if (cell.kind === 'G' && !open) waiting.push([cell,d]);
      else if (cell.kind === 'o' || cell.kind === 'G' || cell.kind === '.') {
        if (cell.kind === 'o' && !open && !survey) {
          open = true;
          queue.push(...waiting);
        }
        queue.push([cell,d]);
      } else stops.push({kind:'block',cell,d});
    }
    if (waiting.length && !open) stops.unshift({kind:'gate',cell:map.gate});
    return {lit, active, segments, stops, hits, repeats, states:seen.size, open, tidal,
      complete:lit.size === map.targets.length};
  }

  // One bit per independent touch (including both members of a linked pair).
  // Every touch is an involution, so Hamming distance to the nearest winning
  // configuration gives the exact remaining cost even after a wrong turn.
  function distance(a,b) {
    let bits = a ^ b, n = 0;
    while (bits) { bits &= bits - 1; n++; }
    return n;
  }
  const solutions = new WeakMap();
  function winningMasks(map) {
    if (!solutions.has(map)) {
      const winners = [];
      for (let m = 0; m < 1 << map.optics.length; m++) {
        if (trace(map,m).complete) winners.push(m);
      }
      solutions.set(map,winners);
    }
    return solutions.get(map);
  }
  function remaining(map,mask) {
    let best = Infinity;
    for (const win of winningMasks(map)) best = Math.min(best,distance(mask,win));
    return best;
  }
  function shortest(map) {
    const par = remaining(map,map.start);
    return winningMasks(map).filter(mask => distance(mask,map.start) === par);
  }
  function hint(map,mask) {
    const ray = trace(map,mask);
    if (ray.complete) return null;
    const n = remaining(map,mask);
    return ray.hits.find(cell => remaining(map, mask ^ (1 << cell.index)) === n - 1);
  }
  // Local calendar date, separate charts and starts from the campaign.
  function daily(day) {
    let seed = 0;
    for (const ch of day) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const serial = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
    const rows = tides[((serial % tides.length) + tides.length) % tides.length];
    const vertical = (seed >> 3) & 1, horizontal = (seed >> 7) & 1;
    const reflect = (c,pairs) => pairs.includes(c) ? pairs[pairs.indexOf(c) ^ 1] : c;
    const flip = c => {
      if (vertical) c = reflect(c,'^v/\\szab');
      if (horizontal) c = reflect(c,'<>/\\szab');
      return c;
    };
    const grid = rows.map(row => (horizontal ? [...row].reverse() : [...row]).map(flip).join(''));
    const map = chart(vertical ? grid.reverse() : grid);
    const choices = [];
    for (let m = 0; m < 1 << map.optics.length; m++) {
      if (remaining(map,m) >= 4 && !trace(map,m).lit.size) choices.push(m);
    }
    map.start = choices[seed % choices.length] ?? map.start;
    return map;
  }
  return { maps:layouts.map(chart), trace, hint, remaining, falls, daily, shortest };
})();
