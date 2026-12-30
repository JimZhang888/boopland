const Rules = (() => {
  const levels = [
    { w: 5, h: 4, rocks: [], shells: [6, 14], limit: 6, par: 4 },
    { w: 5, h: 4, rocks: [], shells: [7, 17], limit: 5, par: 5 },
    { w: 5, h: 4, rocks: [0, 17, 11, 2], shells: [5, 10], limit: 4, par: 3 },
    { w: 5, h: 4, rocks: [19, 1, 14, 15, 5], shells: [7, 11], limit: 4, par: 4 },
    { w: 5, h: 5, rocks: [5, 24, 20, 18, 0, 1], shells: [3, 23], limit: 5, par: 4 },
    { w: 5, h: 5, rocks: [10, 14], shells: [2, 12], limit: 5, par: 5 },
    { w: 5, h: 5, rocks: [14, 19, 13], shells: [9, 21], limit: 5, par: 4 },
    { w: 5, h: 5, rocks: [22, 9, 4, 23], shells: [6, 14], limit: 5, par: 4 },
    { w: 5, h: 4, rocks: [17, 7, 14, 12, 0], shells: [4, 13, 18], limit: 5, par: 4 },
    { w: 5, h: 5, rocks: [23, 19, 14, 4, 12, 13], shells: [5, 9, 21], limit: 7, par: 6 },
    { w: 5, h: 5, rocks: [6, 10], shells: [11, 13, 15], limit: 7, par: 7 },
    { w: 5, h: 5, rocks: [4, 5, 3], shells: [6, 14, 16], limit: 8, par: 7 },
    { w: 6, h: 5, rocks: [20, 12, 28, 19], shells: [8, 13, 29], limit: 8, par: 7 },
    { w: 6, h: 5, rocks: [23, 15, 9, 19, 3], shells: [13, 16, 25], limit: 7, par: 6 },
    { w: 6, h: 5, rocks: [3, 2, 1, 13, 0, 4], shells: [14, 16, 19], limit: 7, par: 7 },
    { w: 6, h: 5, rocks: [25, 5], shells: [12, 14, 16], limit: 8, par: 8 },
    { w: 6, h: 5, rocks: [3, 18, 1], shells: [7, 14, 16], limit: 8, par: 8 },
    { w: 6, h: 5, rocks: [27, 6, 22, 21], shells: [9, 14, 28], limit: 7, par: 6 },
  ];
  function layouts({ w, h, rocks, shells }) {
    let choices = [];
    function walk(prefix, j) {
      if (prefix.length === shells.length) {
        choices.push(prefix);
        return;
      }
      for (let i = j; i < w * h; i++) if (!rocks.includes(i)) walk([...prefix, i], i + 1);
    }
    walk([], 0);
    return choices;
  }
  function read(w, a, p) {
    let d = Infinity;
    for (let b of a)
      d = Math.min(d, Math.abs((p % w) - (b % w)) + Math.abs(Math.floor(p / w) - Math.floor(b / w)));
    return d;
  }
  function fixed(choices) {
    return choices[0].filter((p) => choices.every((s) => s.includes(p)));
  }
  // Only public evidence enters this function. Minimize the largest remaining group,
  // then expected group size. Already excluded sand remains a useful probe site.
  function distribution(w, choices, p) {
    const bins = [];
    for (const row of choices) {
      const d = read(w, row, p);
      if (Number.isFinite(d)) bins[d] = (bins[d] || 0) + 1;
    }
    return Array.from(bins, (n) => n || 0);
  }
  // Counterfactual readings use the same public candidates as the histogram.
  function forecast(w, choices, p, distance) {
    const branch = choices.filter((a) => read(w, a, p) === distance);
    if (!branch.length) return null;
    const counts = [];
    for (const a of branch) for (const i of a) counts[i] = (counts[i] || 0) + 1;
    return { total: branch.length, counts };
  }
  function advise({ w, h, rocks }, choices, probes, found) {
    let certain = fixed(choices);
    if (certain.length) return certain[0];
    let best = Infinity,
      pos;
    for (let p = 0; p < w * h; p++) {
      if (probes.includes(p) || found.includes(p) || rocks.includes(p)) continue;
      const bins = distribution(w, choices, p);
      let score = Math.max(...bins) * 1e9 + bins.reduce((v, n) => v + n * n, 0);
      if (score < best) {
        best = score;
        pos = p;
      }
    }
    return pos;
  }
  // Keep all previous constraints when the nearest shell disappears.
  function replay(l, history) {
    let previous = [],
      choices = layouts(l),
      hidden = l.shells.slice(),
      probes = [],
      found = [],
      changed = [];
    for (let p of history) {
      let dig = fixed(choices).includes(p);
      if (dig) {
        found.push(p);
        hidden = hidden.filter((x) => x !== p);
        choices = choices.map((a) => a.filter((x) => x !== p));
      } else if (probes.includes(p) || found.includes(p) || l.rocks.includes(p) || probes.length >= l.limit)
        continue;
      else probes.push(p);
      let values = probes.map((i) => read(l.w, hidden, i));
      changed = probes.filter((q, i) => i < previous.length && previous[i] !== values[i]);
      previous = values;
      choices = choices.filter((row) => probes.every((q, i) => read(l.w, row, q) === values[i]));
    }
    return {
      choices,
      probes,
      found,
      certain: fixed(choices),
      values: probes.map((i) => read(l.w, choices[0], i)),
      changed,
    };
  }
  return { levels, layouts, read, distribution, forecast, fixed, advise, replay };
})();
if (typeof module !== 'undefined') module.exports = Rules;
