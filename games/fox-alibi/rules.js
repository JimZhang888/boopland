// A path is still possible only when it satisfies every answer so far.
const rules = (() => {
  const atlas = new Map();
  function paths(w, n, stone) {
    let key = [w, n, stone].join(',');
    if (atlas.has(key)) return atlas.get(key);
    let out = [];
    function add(p) {
      if (p.length === n) {
        out.push(p);
        return;
      }
      const k = p.at(-1);
      for (const v of [k + 1, k - 1, k + w, k - w])
        if (v >= 0 && v < w * 3 && Math.abs((v % w) - (k % w)) < 2 && v !== stone && !p.includes(v))
          add(p.concat(v));
    }
    for (let x = 0; x < w * 3; x++) if (x !== stone) add([x]);
    atlas.set(key, out);
    return out;
  }
  const filter = (pool, set, i, x) =>
    pool.filter((p) => Number(set.includes(p[i]) !== (set.includes(-1) && set.includes(p[i - 1]))) === x);
  const count = (pool) => new Set(pool.map((p) => p.at(-1))).size;
  function options(regions, pool, ans = [], berries = []) {
    if (ans.length === regions.length)
      return [
        { ans, n: count(pool), bonus: Math.max(...pool.map((p) => fruit({ berries }, p))), sample: pool[0] },
      ];
    return [0, 1].flatMap((x) => {
      let v = filter(pool, regions[ans.length], ans.length, x);
      return v.length ? options(regions, v, ans.concat(x), berries) : [];
    });
  }
  const start = ([regions, w, stone, par, min, berries = [], goal = 0]) => ({
    regions,
    w,
    stone,
    par,
    min,
    berries,
    goal,
    ans: [],
    track: [],
    end: 0,
  });
  function avail(s) {
    let arr = paths(s.w, s.regions.length, s.stone);
    s.ans.forEach((x, i) => (arr = filter(arr, s.regions[i], i, x)));
    return arr;
  }
  const rest = (s) => avail(s).filter((p) => s.track.every((v, j) => p[j] === v));
  const fruit = (s, p) => s.berries.reduce((n, i) => n + Number(p.includes(i)), 0);
  // Personal waypoints never narrow the real set of alibis. Count routes
  // to the chosen tree separately for the two possible patrol answers.
  function refuge(s, pool, dest, night = s.ans.length) {
    const paths = pool.filter((p) => p.at(-1) === dest && s.track.every((x, j) => x === p[j]));
    const tally = s.regions[night]
      ? [1, 0].map((answer) => filter(paths, s.regions[night], night, answer).length)
      : [];
    return { remaining: paths.length, tally };
  }
  function value(s, paths) {
    return count(paths) * 10 + paths.reduce((a, p) => Math.max(a, fruit(s, p)), 0);
  }
  function evaluate(s) {
    const pool = avail(s);
    if (s.ans.length === s.regions.length)
      return count(pool) * 10 + Math.max(...rest(s).map((p) => fruit(s, p)));
    return Math.max(...options(s.regions, pool, s.ans, s.berries).map((o) => o.n * 10 + o.bonus));
  }
  function moves(s) {
    if (s.end) return [];
    let j = s.ans.length;
    if (j < s.regions.length) return [0, 1].filter((x) => filter(avail(s), s.regions[j], j, x).length);
    return [...new Set(rest(s).map((p) => p[s.track.length] + 2))];
  }
  function apply(s, m) {
    if (m >= 2) {
      let track = s.track.concat(m - 2);
      return { ...s, track, end: track.length === s.ans.length ? 1 : 0 };
    }
    let ans = s.ans.concat(m),
      u = { ...s, ans };
    if (ans.length === s.regions.length && count(avail(u)) < s.min) u.end = -1;
    return u;
  }
  function hint(s) {
    if (s.ans.length === s.regions.length)
      return rest(s).sort((p, q) => fruit(s, q) - fruit(s, p))[0][s.track.length] + 2;
    let ideal = options(s.regions, avail(s), s.ans, s.berries).sort(
      (a, b) => b.n - a.n || b.bonus - a.bonus,
    )[0];
    return ideal.n >= s.min ? ideal.ans[s.ans.length] : null;
  }
  return {
    quality: evaluate,
    refuge,
    fruit,
    start,
    moves,
    apply,
    paths,
    filter,
    avail,
    count,
    options,
    hint,
    stars: (s) => Math.max(1, 3 + count(avail(s)) - s.par - Number(fruit(s, s.track) < s.goal)),
  };
})();

