// Nine-cell majority lens. An anchored tile votes, but never changes.
const rules = (() => {
  const centers = Array.from({ length: 15 }, (_, j) => 8 + j + 2 * Math.floor(j / 5));
  const region = (j) => [-8, -7, -6, -1, 0, 1, 6, 7, 8].map((o) => centers[j] + o);
  const cells = centers.map((_, i) => region(i));
  function route(k, start, end) {
    let queue = [[start]],
      seen = new Set([start]);
    for (let arr of queue) {
      let a = arr.at(-1);
      if (a === end) return arr;
      for (let b of [a - 7, a + 7, a - 1, a + 1])
        if (!seen.has(b) && k[b] === k[start] && Math.abs((b % 7) - (a % 7)) <= 1) {
          seen.add(b);
          queue.push(arr.concat(b));
        }
    }
    return [];
  }
  function links(k, stops = []) {
    return [0, 28].map((a, j) => {
      const b = stops[j];
      if (b == null) return route(k, a, a + 6);
      const left = route(k, a, b);
      if (!left.length) return [];
      const right = route(k, b, a + 6);
      return right.length ? left.concat(right.slice(1)) : [];
    });
  }
  function paint(k, m, locks) {
    const a = cells[m],
      grass = a.reduce((v, i) => v + Number(k[i]), 0),
      tone = grass >= 5 ? '1' : '0';
    let u = k.split('');
    for (let i of a) if (!locks.includes(i)) u[i] = tone;
    return { k: u.join(''), grass, legal: u[0] + u[6] + u[28] + u[34] === '1100' && u.join('') !== k };
  }
  // Twin lenses resolve in order. Only the first one is under the player's hand.
  function cast(k, m, locks, twin) {
    const first = paint(k, m, locks);
    if (!twin) return first;
    // On a tide lens the first vote sets the second axis before any recount.
    const across = m + 4 - 2 * (m % 5);
    const mirror = twin === 1 ? 14 - m : twin === 3 && first.grass < 5 ? 14 - across : across;
    if (m === mirror) return first;
    const second = paint(first.k, mirror, locks);
    return {
      ...first,
      k: second.k,
      mirror,
      mid: first.k,
      other: second.grass,
      legal: first.legal && second.k !== k && [0, 6, 28, 34].every((i) => k[i] === second.k[i]),
    };
  }
  function solve(k, locks, limit = 7, stops = [], twin = 0) {
    const todo = [[k, []]],
      seen = new Set([k]);
    for (const [u, p] of todo) {
      if (links(u, stops).every((a) => a.length)) return p;
      if (p.length >= limit) continue;
      for (let i = 0; i < 15; i++) {
        let z = cast(u, i, locks, twin);
        if (z.legal && !seen.has(z.k)) {
          todo.push([z.k, p.concat(i)]);
          seen.add(z.k);
        }
      }
    }
    return null;
  }
  function start([k, locks = [], par, stops = [], twin = 0]) {
    return { k, locks, par, stops, twin, steps: 0, end: 0 };
  }
  const moves = (s) =>
    s.end ? [] : cells.map((_, i) => i).filter((j) => cast(s.k, j, s.locks, s.twin).legal);
  function apply(s, m) {
    const { k } = cast(s.k, m, s.locks, s.twin),
      steps = s.steps + 1;
    const next = {
      ...s,
      k,
      steps,
      end: links(k, s.stops).every((a) => a.length) ? 1 : steps >= s.par + 3 ? -1 : 0,
    };
    if (!next.end && !moves(next).length) next.end = -1;
    return next;
  }
  const remaining = (s) => solve(s.k, s.locks, s.par + 3 - s.steps, s.stops, s.twin);
  const quality = (s) => {
    if (s.end === 1) return -s.steps;
    const a = s.end ? null : remaining(s);
    return a ? -s.steps - a.length : -99;
  };
  return {
    start,
    moves,
    apply,
    solve,
    quality,
    paint,
    cast,
    centers,
    cells,
    links,
    stars: (s) => Math.max(1, 3 + s.par - s.steps),
    hint: (s) => remaining(s)?.[0],
  };
})();

