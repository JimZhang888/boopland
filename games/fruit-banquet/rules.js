// Precompute the 56 connected, unlabelled partitions of a 3 by 5 space.
const rules = (() => {
  const connected = (a) => {
    if (!a.length) return true;
    let set = new Set([a[0]]);
    for (const n of set)
      for (const j of [n + 5, n - 5, n - 1, n + 1])
        if (a.includes(j) && Math.abs((n % 5) - (j % 5)) < 2) set.add(j);
    return set.size === a.length;
  };
  const take = (m) => Array.from({ length: 15 }, (_, i) => i).filter((i) => (m >> i) & 1);
  const blocks = new Set();
  function choose(i, k, m) {
    if (k === 0) {
      if (connected(take(m))) blocks.add(m);
      return;
    }
    for (let j = i; j <= 15 - k; j++) choose(j + 1, k - 1, m | (1 << j));
  }
  choose(0, 5, 0);
  let cuts = [];
  for (let a of blocks)
    if (a & 1)
      for (let b of blocks)
        if (!(a & b) && b < 32767 - a - b && blocks.has(32767 - a - b))
          cuts.push([a, b, 32767 - a - b].map(take));
  function inspect(k, g, stars) {
    let vote = [0, 1, 2].map((v) => g.filter((i) => k[i] === v).length),
      winner = vote.findIndex((v) => v >= 3);
    return {
      vote,
      winner,
      n: g.length,
      ok: connected(g),
      score: g.reduce((n, i) => n + (k[i] === winner ? (stars.includes(i) ? 2 : 1) : 0), 0),
    };
  }
  function evaluate(k, tables, stars, arrows = []) {
    const actual = k.slice();
    for (const [a, b] of arrows) if (tables.some((g) => g.includes(a) && g.includes(b))) actual[a] = k[b];
    const v = tables.map((g) => inspect(actual, g, stars));
    return {
      tables,
      actual,
      v,
      score: v.reduce((n, o) => n + o.score, 0),
      win: v.every((o) => o.n === 5 && o.ok && o.winner !== -1) && new Set(v.map((o) => o.winner)).size === 3,
    };
  }
  function choices(k, stars, arrows = []) {
    return cuts
      .map((a) => evaluate(k, a, stars, arrows))
      .filter((o) => o.win)
      .sort((a, b) => b.score - a.score);
  }
  function start([k, stars, par, duel = 0, arrows = []]) {
    return { k, stars, par, duel, arrows, d: Array(15).fill(-1), f: 0, end: 0 };
  }
  const stats = (s) =>
    evaluate(
      s.k,
      [0, 1, 2].map((t) => s.d.flatMap((v, i) => (v === t ? [i] : []))),
      s.stars,
      s.arrows,
    );
  // Encode a three-table cycle once, starting at the smallest seat number.
  // The opposite direction has a distinct code. Existing pair codes end at 269.
  function cycleCode(group) {
    const i = group.indexOf(Math.min(...group));
    const [a, b, c] = group.slice(i).concat(group.slice(0, i));
    return 300 + a * 225 + b * 15 + c;
  }
  function moves(s) {
    if (s.end) return [];
    let v = [];
    if (s.duel) {
      const valid = new Set();
      for (const sol of choices(s.k, s.stars, s.arrows))
        for (let g of sol.tables)
          for (let h of sol.tables) {
            if (h === g) continue;
            let a = [g, h];
            if (s.d.every((v, i) => v < 0 || a[v]?.includes(i)))
              for (let i of a[s.f]) if (s.d[i] < 0) valid.add(i);
          }
      return [...valid];
    }
    for (let i = 0; i < 15; i++)
      for (let x = 0; x < 3; x++)
        if (s.d[i] === x || s.d.filter((j) => j === x).length < 5) v.push(i + x * 15);
    if (!s.d.includes(-1)) {
      v.push(45);
      for (let i = 0; i < 15; i++)
        for (let j = i + 1; j < 15; j++) if (s.d[i] !== s.d[j]) v.push(60 + i * 15 + j);
      for (let i = 0; i < 13; i++) for (let j = i + 1; j < 14; j++) {
        if (s.d[i] === s.d[j]) continue;
        for (let k = j + 1; k < 15; k++)
          if (s.d[i] !== s.d[k] && s.d[j] !== s.d[k])
            v.push(cycleCode([i, j, k]), cycleCode([i, k, j]));
      }
    }
    return v;
  }
  function apply(s, m) {
    if (s.duel) {
      let d = s.d.slice();
      d[m] = s.f;
      let u = { ...s, d, f: 1 - s.f };
      if (d.filter((n) => n === -1).length === 5) {
        u.d = d.map((n) => (n === -1 ? 2 : n));
        let v = stats(u).v;
        u.end = Math.sign(v[0].score - v[1].score) || 2;
      }
      return u;
    }
    if (m >= 300) {
      const d = s.d.slice(), code = m - 300;
      const i = Math.floor(code / 225), j = Math.floor(code / 15) % 15, k = code % 15;
      [d[i], d[j], d[k]] = [d[j], d[k], d[i]];
      return { ...s, d };
    }
    if (m >= 60) {
      let d = s.d.slice(),
        i = Math.floor((m - 60) / 15),
        j = (m - 60) % 15;
      [d[i], d[j]] = [d[j], d[i]];
      return { ...s, d };
    }
    if (m === 45) return { ...s, end: stats(s).win ? 1 : -1 };
    const d = s.d.slice(),
      i = m % 15,
      a = Math.floor(m / 15);
    d[i] = d[i] === a ? -1 : a;
    const next = [a, (a + 1) % 3, (a + 2) % 3].find((n) => d.filter((v) => v === n).length < 5);
    return { ...s, d, f: next ?? a };
  }
  function hint(s) {
    if (stats(s).win && stats(s).score === s.par) return 45;
    let best = Infinity,
      sol;
    for (let v of choices(s.k, s.stars, s.arrows).filter((t) => t.score === s.par))
      for (let p of [
        [0, 1, 2],
        [1, 0, 2],
        [2, 0, 1],
        [0, 2, 1],
        [2, 1, 0],
        [1, 2, 0],
      ]) {
        const target = s.k.map((_, i) => p[v.tables.findIndex((t) => t.includes(i))]),
          cost = target.reduce((z, t, i) => z + (t !== s.d[i]), 0);
        if (cost < best) {
          sol = target;
          best = cost;
        }
      }
    const f = s.d.findIndex((v, i) => v !== -1 && v !== sol[i]);
    if (f >= 0) return f + s.d[f] * 15;
    const j = s.d.indexOf(-1);
    return j >= 0 ? j + sol[j] * 15 : 45;
  }
  // A partial plan can still realize a division iff each used table corresponds
  // to a distinct connected region of the division.
  function quality(s) {
    const partial = stats(s).tables;
    for (const solution of choices(s.k, s.stars, s.arrows)) {
      const ids = partial
        .filter((a) => a.length)
        .map((a) => solution.tables.findIndex((g) => a.every((n) => g.includes(n))));
      if (!ids.includes(-1) && new Set(ids).size === ids.length) return solution.score;
    }
    return -1;
  }
  return {
    quality,
    start,
    moves,
    cycleCode,
    apply,
    choices,
    stats,
    hint,
    cuts,
    stars: (s) => Math.max(1, 3 + stats(s).score - s.par),
  };
})();

