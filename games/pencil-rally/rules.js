const Rules = (() => {
  // Gate x coordinates are half way between columns. Contact with either post counts.
  const levels = [
    [6, 0, 2, [3.5, -1, 3.6], [7.5, 3.4, 9]],
    [2, 6, 8, [4.5, 4, 9], [8.5, -1, 4]],
    [4, 3, 5, [3.5, 2, 5], [7.5, 3, 6]],
    [6, 0, 2, [2.5, -1, 3.6], [5.5, 4.4, 9], [8.5, -1, 2.6]],
    [0, 7, 8, [3.5, 4, 7], [6.5, 0, 3], [9.5, 5, 9]],
    [8, 0, 1, [2.5, 3, 6], [6.5, 4, 6], [8.5, 2, 4]],
    [4, 3, 4, [2.5, -1, 2], [4.5, 3, 6], [7.5, 6, 9], [9.5, 4, 6]],
    [1, 7, 7, [1.5, 2, 4], [4.5, 6, 9], [7.5, 3, 6], [9.5, -1, 2]],
    [7, 0, 0, [2.5, 3, 5], [4.5, -1, 2], [6.5, 3, 5], [8.5, 6, 9]],
    [0, 4, 5, [1.5, -1, 2], [3.5, 3, 5], [5.5, 6, 9], [7.5, 3, 5], [9.5, -1, 2]],
    [8, 1, 1, [1.5, 5, 7], [3.5, 2, 4], [5.5, -1, 1.5], [7.5, 3, 6], [9.5, 5, 7]],
    [3, 7, 8, [1.5, 4, 6], [3.5, 6, 8], [5.5, 2, 5], [7.5, -1, 2], [9.5, 4, 6]],
    [2, 5, 5, [2.5, 5, 7], [4.5, 0, 3], [6.5, 6, 9], [9.5, -1, 2]],
    [4, 4, 4, [1.5, -1, 2], [3.5, 5, 7], [5.5, 1, 3], [7.5, 6, 9], [9.5, 2, 4]],
    [0, 8, 8, [1.5, 1, 3], [3.5, 5, 7], [5.5, 1, 3], [7.5, 4, 6], [9.5, 0, 2]],
    [8, 0, 0, [1.5, 5, 7], [3.5, 1, 3], [5.5, 6, 8], [7.5, 0, 2], [9.5, 4, 6]],
  ];
  const start = (l) => [0, l[0], 0, 0];
  // Trace only up to the finish. Return the first blocked point for the preview
  // using the very same test that decides whether a move may be committed.
  function trace(l, [x, y, u, v], i) {
    const dx = u + (i % 3) - 1,
      dy = v + Math.floor(i / 3) - 1;
    if (x >= 11 || dx < 0 || (!u && !v && !dx && !dy)) return {};
    let stop = dx ? Math.min(1, (11 - x) / dx) : 1;
    let end = [Math.min(11, x + dx), y + dy * stop];
    const border = dy > 0 ? (8 - y) / dy : dy < 0 ? -y / dy : Infinity;
    let hit = border < stop ? [x + dx * border, dy > 0 ? 8 : 0] : null;
    if (hit) stop = border;
    for (let j = 3; j < l.length; j++) {
      let [p, a, b] = l[j];
      if (!dx || p <= x || p > x + dx * stop) continue;
      const height = y + (dy * (p - x)) / dx;
      if (height <= a || height >= b) {
        stop = (p - x) / dx;
        hit = [p, height];
      }
    }
    if (!hit && end[0] === 11 && (end[1] < l[1] || end[1] > l[2])) hit = end;
    return hit ? { hit } : { move: [...end, dx, dy, i] };
  }
  function moves(l, state) {
    const out = [];
    for (let i = 0; i < 9; i++) {
      const { move } = trace(l, state, i);
      if (move) out.push(move);
    }
    return out;
  }
  function solve(l, state = start(l)) {
    let queue = [[state, []]],
      seen = new Set();
    for (let [p, path] of queue) {
      if (p[0] === 11) return path;
      let key = p.slice(0, 4).join();
      if (seen.has(key)) continue;
      seen.add(key);
      for (let m of moves(l, p)) queue.push([m, path.concat([m])]);
    }
    return null;
  }
  return { levels, start, trace, moves, solve };
})();
if (typeof module !== 'undefined') module.exports = Rules;
