/* Twenty original layouts. All data is local; the same maps run in Node and the browser. */
(function (root, factory) {
  const levels = factory();
  if (typeof module === 'object' && module.exports) module.exports = levels;
  else root.LadderLevels = levels;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  // Each tier lists its two shafts, from the lowest floor to the highest.
  // Gaps are [floor y, start x, length]; their bars allow controlled drops.
  const designs = [
    { shafts: [[3,19],[5,17],[3,19]], exit: 11, gaps: [], guards: [[19,7]], extra: [] },
    { shafts: [[5,18],[3,16],[6,19]], exit: 3, gaps: [[12,10,3]], guards: [[3,7]], extra: [[12,10]] },
    { shafts: [[3,16],[6,19],[4,17]], exit: 19, gaps: [[8,9,4]], guards: [[18,7]], extra: [[11,6]] },
    { shafts: [[6,19],[3,16],[5,18]], exit: 9, gaps: [[12,10,3],[4,12,3]], guards: [[3,7],[19,3]], extra: [[8,14]] },
    { shafts: [[4,18],[7,16],[3,19]], exit: 6, gaps: [[8,10,3],[12,8,3]], guards: [[19,7],[3,3]], extra: [[14,6]] },
    { shafts: [[3,17],[5,19],[7,16]], exit: 20, gaps: [[4,10,3],[8,11,4]], guards: [[17,7],[4,3]], extra: [[11,14],[13,2]] },
    { shafts: [[6,19],[3,15],[5,18]], exit: 2, gaps: [[12,10,4],[8,7,3]], guards: [[18,7],[4,3]], extra: [[9,10],[13,6]] },
    { shafts: [[4,16],[7,19],[3,17]], exit: 12, gaps: [[4,9,4],[12,8,3]], guards: [[19,7],[3,3]], extra: [[11,2],[12,14]] },
    { shafts: [[7,19],[3,17],[6,15]], exit: 4, gaps: [[8,10,4],[12,11,4]], guards: [[17,7],[3,3]], extra: [[8,6],[13,10]] },
    { shafts: [[3,15],[6,19],[4,17]], exit: 20, gaps: [[4,8,3],[8,11,4],[12,9,3]], guards: [[19,7],[3,3],[19,11]], extra: [[12,2],[9,14]] },
    { shafts: [[5,19],[3,16],[7,18]], exit: 3, gaps: [[4,10,4],[8,7,3]], guards: [[19,7],[3,3],[16,11]], extra: [[11,6],[9,10]] },
    { shafts: [[3,17],[7,19],[4,15]], exit: 11, gaps: [[8,10,4],[12,8,4]], guards: [[19,7],[4,3],[17,11]], extra: [[13,2],[9,14]] },
    { shafts: [[6,19],[3,15],[7,17]], exit: 20, gaps: [[4,10,4],[8,8,3],[12,11,4]], guards: [[19,7],[3,3],[17,11]], extra: [[13,6],[9,10]] },
    { shafts: [[4,16],[6,19],[3,18]], exit: 2, gaps: [[4,10,4],[8,11,4],[12,8,4]], guards: [[19,7],[3,3],[17,11]], extra: [[10,2],[11,14]] },
    { shafts: [[7,19],[3,17],[5,16]], exit: 12, gaps: [[4,9,4],[8,10,4],[12,11,4]], guards: [[19,7],[3,3],[17,11]], extra: [[12,6],[8,10]] },
    { shafts: [[3,16],[6,19],[4,18]], exit: 20, gaps: [[4,10,4],[8,11,4],[12,8,4]], guards: [[19,7],[3,3],[17,11],[20,3]], extra: [[13,2],[9,14]] },
    { shafts: [[6,19],[3,15],[7,17]], exit: 2, gaps: [[4,10,4],[8,8,4],[12,11,4]], guards: [[19,7],[3,3],[17,11],[20,3]], extra: [[12,6],[8,10]] },
    { shafts: [[4,16],[7,19],[3,18]], exit: 11, gaps: [[4,10,4],[8,11,4],[12,8,4]], guards: [[19,7],[3,3],[17,11],[20,3]], extra: [[11,2],[12,14]] },
    { shafts: [[7,19],[3,17],[6,15]], exit: 20, gaps: [[4,9,4],[8,10,4],[12,11,4]], guards: [[19,7],[3,3],[17,11],[20,3]], extra: [[11,6],[8,10]] },
    { shafts: [[3,17],[6,19],[4,16]], exit: 2, gaps: [[4,9,5],[8,10,5],[12,8,5]], guards: [[19,7],[3,3],[17,11],[20,3]], extra: [[12,2],[10,6],[9,10],[12,14]] }
  ];
  return Object.freeze(designs.map((d, index) => {
    const w = 23, h = 17, map = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || x === w - 1 || y === 0 || y === h - 1) ? '#' : '.'));
    for (const y of [4,8,12,16]) for (let x = 1; x < w - 1; x++) map[y][x] = 'B';
    for (const [y, x, len] of d.gaps) {
      for (let k = x; k < x + len; k++) map[y][k] = '.';
      for (let k = x - 1; k <= x + len; k++) map[y - 1][k] = '-';
    }
    d.shafts.forEach((xs, tier) => {
      const low = 15 - tier * 4;
      for (const x of xs) for (let y = low - 4; y <= low; y++) map[y][x] = 'H';
    });
    for (let y = 1; y <= 3; y++) map[y][d.exit] = 'H';
    const gold = [];
    for (const y of [3,7,11,15]) for (const x of [1,11 + (index % 3 - 1),21]) gold.push({ x, y });
    // A hanging pocket has a short access ladder and a pencil-thin crossbar.
    for (const [x, y] of d.extra) {
      const nearest = d.shafts[Math.min(2, Math.max(0, Math.floor((14 - y) / 4)))];
      const ax = nearest.reduce((a, b) => Math.abs(a - x) < Math.abs(b - x) ? a : b);
      for (let k = Math.min(ax, x); k <= Math.max(ax, x); k++) if (map[y][k] === '.') map[y][k] = '-';
      map[y][ax] = 'H'; map[y + 1][ax] = 'H';
      gold.push({ x, y });
    }
    // Masonry teeth in later ruins break up the direct route; climb onto the lintel.
    if (index >= 7) {
      const y = index % 2 ? 7 : 11, x = 9;
      if (map[y][x] === '.' && map[y + 1][x] === 'B') {
        map[y][x] = 'B'; map[y][x - 1] = 'H'; map[y - 1][x - 1] = 'H'; map[y - 1][x] = '-'; map[y - 1][x + 1] = 'H'; map[y][x + 1] = 'H';
      }
    }
    return Object.freeze({ id: index + 1, chapter: Math.floor(index / 5) + 1, map: Object.freeze(map.map(r => r.join(''))), start: Object.freeze({ x: 2, y: 15 }), exit: Object.freeze({ x: d.exit, y: 1 }), gold: Object.freeze(gold.map(Object.freeze)), guards: Object.freeze(d.guards.map(([x,y]) => Object.freeze({x,y}))), guardPeriod: index < 5 ? 5 : index < 12 ? 4 : 3, grace: index < 5 ? 28 : 18 });
  }));
});
