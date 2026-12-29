const Rules = (() => {
  const levels = [
    { f: [3, 2, 1], s: [1, 3, 2], block: [], limit: 6 },
    { f: [2, 3, 2], s: [3, 1, 3], block: [], limit: 11 },
    { f: [3, 2, 1], s: [2, 3, 3], block: [], limit: 10 },
    { f: [3, 1, 3], s: [1, 3, 2], block: [], limit: 9 },
    { f: [4, 4, 4], s: [3, 2, 4], block: [3], limit: 17 },
    { f: [1, 4, 1], s: [4, 3, 1], block: [8], limit: 9 },
    { f: [4, 2, 2], s: [1, 4, 3], block: [2], limit: 13 },
    { f: [4, 4, 2, 4], s: [2, 3, 4, 2], block: [15], limit: 19 },
    { f: [4, 2, 2, 2], s: [2, 3, 4, 1], block: [14, 2], limit: 14 },
    { f: [4, 4, 4, 3], s: [4, 3, 1, 2], block: [6, 13], limit: 18 },
    { f: [2, 4, 4, 2], s: [2, 4, 1, 4], block: [3, 4], limit: 14 },
    { f: [1, 2, 4, 3], s: [4, 1, 3, 4], block: [0, 1], limit: 14 },
    { f: [2, 3, 4, 3], s: [3, 1, 4, 3], block: [2, 9, 13], limit: 13 },
    { f: [1, 2, 4, 1], s: [4, 2, 4, 1], block: [1, 3, 13], limit: 12 },
    { f: [1, 2, 3, 4], s: [2, 3, 3, 4], block: [11, 12, 8], limit: 14 },
    { f: [2, 4, 1, 4], s: [2, 2, 3, 4], block: [7, 12, 14], limit: 16 },
    { f: [1, 3, 4, 3], s: [1, 4, 1, 2], block: [10, 0, 11, 14], limit: 14 },
    { f: [4, 2, 2, 3], s: [3, 4, 2, 4], block: [2, 10, 6, 5], limit: 15 },
    { f: [4, 1, 4, 1], s: [4, 2, 4, 4], block: [14, 10, 6, 9], limit: 17 },
    { f: [2, 2, 1, 4], s: [1, 3, 1, 4], block: [13, 4, 3, 14], limit: 13 },
    { f: [2, 4, 4, 1], s: [1, 4, 3, 4], block: [10, 11, 2, 1, 6], limit: 14 },
    { f: [2, 3, 4, 3], s: [4, 1, 3, 3], block: [3, 8, 11, 9, 4], limit: 16 },
    { f: [1, 3, 2, 4], s: [1, 2, 4, 2], block: [12, 2, 6, 4, 0], limit: 14 },
    { f: [4, 3, 4, 4], s: [2, 3, 4, 4], block: [12, 2, 5, 13, 4], limit: 20 },
  ];
  function measure(l, h) {
    let n = l.f.length,
      f = l.f.map(() => 0),
      s = f.slice();
    h.forEach((v, i) => {
      let x = i % n,
        y = Math.floor(i / n);
      f[x] = Math.max(f[x], v);
      s[y] = Math.max(s[y], v);
    });
    let match = f.every((v, i) => v === l.f[i] && s[i] === l.s[i]);
    return { f, s, match, total: h.reduce((a, b) => a + b, 0) };
  }
  // In a minimal structure every nonzero column supports at least one silhouette.
  // Branch on an unmet requirement, including when finding a repair near a build.
  function solve(l, current = []) {
    let n = l.f.length,
      h = Array(n * n).fill(0),
      best = Infinity,
      answer,
      cost = Infinity;
    function visit(sum) {
      if (sum > best) return;
      let { f, s, match } = measure(l, h);
      if (match) {
        let d = h.reduce((a, v, i) => a + Math.abs(v - (current[i] || 0)), 0);
        if (sum < best || d < cost) {
          answer = h.slice();
          best = sum;
          cost = d;
        }
        return;
      }
      let x = f.findIndex((v, i) => v !== l.f[i]),
        y = s.findIndex((v, i) => v !== l.s[i]);
      for (let j = 0; j < n; j++) {
        let a = x < 0 ? j : x,
          b = x < 0 ? y : j,
          k = b * n + a,
          v = x < 0 ? l.s[b] : l.f[a];
        if (h[k] || l.block.includes(k) || v > Math.min(l.f[a], l.s[b])) continue;
        h[k] = v;
        visit(sum + v);
        h[k] = 0;
      }
    }
    visit(0);
    return { best, answer };
  }
  // 0..n-1 are the front silhouettes, n..2n-1 the side silhouettes.
  // The chosen outline decides the height, even when the other side is taller.
  function plan(l, h, outline, cell) {
    const n = l.f.length, x = cell % n, y = Math.floor(cell / n);
    if (cell < 0 || cell >= n * n || (outline !== x && outline !== n + y)) return { error: 'cross' };
    if (l.block.includes(cell)) return { error: 'blocked' };
    const height = outline < n ? l.f[x] : l.s[y], cost = height - h[cell];
    if (height > Math.min(l.f[x], l.s[y])) return { error: 'clash' };
    if (cost < 0) return { error: 'over' };
    if (cost + measure(l, h).total > l.limit) return { error: 'short' };
    return { cell, height, cost };
  }
  return { levels, measure, solve, plan };
})();
if (typeof module !== 'undefined') module.exports = Rules;
