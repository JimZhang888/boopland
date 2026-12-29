'use strict';
(() => {
  const colors = ['#bf6429', '#347d95'];
  const xy = (i) => [
    210 + (((i % s.n) - (s.n - 1) / 2) * 236) / (s.n - 1),
    158 + ((floor(i / s.n) - (s.n - 1) / 2) * 236) / (s.n - 1),
  ];
  function edge(a, b) {
    return min(a, b) * 100 + max(a, b);
  }
  function make() {
    s.n = L < 3 ? 3 : L < 11 ? 4 : 5;
    let n = s.n,
      best = [];
    if (!L) return [0, 1, 4, 3, 0];
    for (let k = 0; k < 160; k++) {
      let trail = [floor(R() * n * n)],
        used = [];
      while (trail.length < min(25, 6 + L)) {
        let i = trail.at(-1),
          j = shuffle([i - n, i + n, i - 1, i + 1], R).find(
            (j) => j >= 0 && j < n * n && abs((i % n) - (j % n)) < 2 && !used.includes(edge(i, j)),
          );
        if (j == null) break;
        trail.push(j);
        used.push(edge(i, j));
      }
      if (
        trail.length > best.length ||
        (trail.length === best.length && new Set(trail).size < new Set(best).size)
      )
        best = trail;
    }
    return best;
  }
  function options(i, used) {
    return s.edges.filter(
      ([a, b], j) => j % 2 === used.length % 2 && (a === i || b === i) && !used.includes(j),
    );
  }
  function solve(i, used) {
    if (used.length === s.edges.length) return [];
    for (let [a, b] of options(i, used)) {
      let j = a + b - i,
        m = solve(j, used.concat(s.edges.findIndex((e) => e[0] === a && e[1] === b)));
      if (m) return [j, ...m];
    }
  }
  function thread(j, done) {
    let [a, b] = s.edges[j],
      A = xy(a),
      B = xy(b),
      col = colors[j % 2];
    if (done) {
      line(...A, ...B, col, 8);
      dash(() => line(...A, ...B, '#ffffff87', 1.7));
    } else dash(() => line(...A, ...B, col, 3));
  }
  function board() {
    tile(58, 9, 304, 299, '#f2dfbe', '#b99669', 34);
    dash(() => rect(68, 19, 284, 279, null, '#b48050', 23));
    s.edges.forEach((_, i) => thread(i, s.used.includes(i)));
    seq(s.n * s.n, (i) => {
      let [x, y] = xy(i);
      dot(x, y, 9, paper, oak);
      dot(x, y, 5, ink, null);
      if (s.tip === i) halo(x, y, 18);
      if (i === s.i) {
        halo(x, y, 17, colors[s.used.length % 2]);
        line(x, y, x + 18, y - 24, ink, 4);
        line(x, y, x + 18, y - 24, paper, 1);
      }
    });
  }
  mount({
    count: 24,
    undo: true,
    init() {
      let p = make();
      s.i = p[0];
      s.edges = p.slice(1).map((v, i) => [p[i], v]);
      s.used = [];
      s.hints = 0;
    },
    help: () => t('hintStars'),
    buttons: () => ['hint'],
    act() {
      let q = solve(s.i, s.used);
      if (q) {
        if (s.tip !== q[0]) s.hints++;
        s.tip = q[0];
      } else tell('undo');
    },
    down(x, y) {
      let pair = options(s.i, s.used).find(([a, b]) => near(x, y, ...xy(a + b - s.i), 32));
      if (!pair) {
        tell('wrong');
        return;
      }
      const next = pair[0] + pair[1] - s.i;
      const used = s.used.concat(s.edges.indexOf(pair));
      // An adjacent stitch may isolate a different unfinished loop.
      if (!solve(next, used)) {
        flash(...xy(next), red);
        tell('trapped', '', 2.5);
        return;
      }
      mark();
      s.tip = null;
      s.i = next;
      s.used = used;
      flash(...xy(s.i));
      if (s.edges.length === s.used.length) end(true, 3 - s.hints, '✓ ' + s.used.length);
    },
    hud: () => s.used.length + ' / ' + s.edges.length + '   ·   ' + (s.used.length % 2 ? 'Ⅱ' : 'Ⅰ'),
    draw() {
      board();
      for (let j = 0; j < 2; j++) {
        let x = 125 + 170 * j;
        rect(x - 71, 321, 142, 113, '#fffaed', colors[j], 16, s.used.length % 2 === j ? 3 : 1);
        txt(j ? 'Ⅱ' : 'Ⅰ', x - 52, 342, 17, colors[j]);
        at(x, 378, 0.37, 0, () => {
          c.translate(-210, -158);
          s.edges.forEach((_, i) => {
            if (i % 2 === j) thread(i, s.used.includes(i));
          });
        });
      }
    },
    cover() {
      at(210, 220, 0.92, 0, () => {
        c.translate(-210, -158);
        board();
        thread(0, true);
        thread(1, true);
      });
      line(208, 212, 292, 106, '#686a64', 8);
      line(208, 212, 292, 106, paper, 2);
      path('M292 106Q375 185 284 254T320 331', null, colors[0], 5);
    },
  });
})();
