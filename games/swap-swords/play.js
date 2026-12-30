'use strict';
(() => {
  const pt = (a) => [50 + (a % 5) * 80, 60 + floor(a / 5) * 80],
    dir = [1, 5, -1, -5];
  function trace(p) {
    let lines = [],
      win = false,
      hit = false;
    s.units.forEach(([role, d], i) => {
      if (!['bow', 'bull'].includes(role)) return;
      let a = p[i],
        b = a,
        D = dir[d],
        flip = false;
      for (let k = 0; k < 14; k++) {
        let n = b + D;
        if (n < 0 || n > 24 || abs((n % 5) - (b % 5)) > 1) break;
        b = n;
        if (b === s.gong) {
          win = true;
          break;
        }
        let j = p.indexOf(b);
        if (j === 0) {
          hit = true;
          break;
        }
        if (j > 0) {
          if (!flip && s.units[j][0] === 'shield' && role === 'bow') {
            lines.push([a, b]);
            a = b;
            flip = true;
            D = -D;
            continue;
          }
          if (j !== i || !flip) break;
        }
      }
      if (a !== b) lines.push([a, b]);
    });
    return { lines, win: win && !hit, hit };
  }
  function swap(p, j) {
    let q = p.slice();
    [q[0], q[j]] = [q[j], q[0]];
    return q;
  }
  // A drag links two ordinary exchanges. Check the intermediate attack first:
  // the second exchange can neither dodge a hit nor undo a gong strike.
  function follow(j) {
    if (s.hold <= 0 || j <= 0 || j === s.hold) return null;
    const mid = swap(s.p, s.hold);
    const first = trace(mid);
    if (first.win || first.hit) return { p: mid, stop: true };
    const p = swap(mid, j);
    return { p, stop: trace(p).hit };
  }
  function exchange(j) {
    mark();
    s.m++;
    s.from = [s.p[0], s.p[j], j];
    s.p = swap(s.p, j);
    s.fire = T;
    let r = trace(s.p);
    flash(...pt(s.p[0]));
    if (r.hit || r.win)
      end(r.win, 3 - max(0, s.m - s.par), () =>
        r.hit ? '×  ' + t('undo') : t('move') + ' ' + s.m + ' / ' + s.par,
      );
  }
  const target = (x, y) => s.p.findIndex((a) => near(x, y, ...pt(a), 37));
  function solve(p, cap = 4) {
    let q = [[p, []]],
      seen = new Set([p.join()]);
    for (let [a, m] of q) {
      for (let j = 1; j < a.length; j++) {
        let b = swap(a, j),
          r = trace(b);
        if (r.win) return m.concat(j);
        if (!r.hit && m.length + 1 < cap && !seen.has(b.join())) {
          q.push([b, m.concat(j)]);
          seen.add(b.join());
        }
      }
    }
    return [];
  }
  function setup() {
    if (!L) {
      s.gong = 10;
      s.p = [13, 11, 3, 24];
      s.units = [['bun'], ['bow', 0], ['shield'], ['box']];
      s.plan = [2];
      return;
    }
    for (let k = 0; k < 500; k++) {
      let order = shuffle(seq(25), R);
      s.gong = order.pop();
      s.units = [
        ['bun'],
        ['bow', floor(R() * 4)],
        ['shield'],
        ['box'],
        ['bull', floor(R() * 4)],
        ['box'],
        ['bow', floor(R() * 4)],
      ].slice(0, L < 2 ? 4 : L < 7 ? 5 : 7);
      s.p = order.slice(0, s.units.length);
      if (trace(s.p).win || trace(s.p).hit) continue;
      s.plan = solve(s.p);
      if (s.plan.length >= (k > 200 ? 1 : L < 3 ? 1 : L < 10 ? 2 : 3) && s.plan.length <= 2 + floor(L / 5))
        return;
    }
    throw Error('no gong');
  }
  function piece(i, a) {
    const [x, y] = pt(a),
      [role, d] = s.units[i];
    shade(x, y + 23, 29);
    if (i === 0) animal(x, y, 29, 'bun');
    else if (role === 'box') gift(x, y, 27);
    else if (role === 'shield') {
      path('M' + x + ' ' + (y - 27) + 'l23 8q0 37 -23 46q-23 -9 -23 -46Z', blue);
      star(x, y - 3, 12);
    } else {
      sticker(x, y, 23, role === 'bull' ? 'bear' : 'fox');
      if (role === 'bull')
        for (let j of [-1, 1])
          path('M' + (x + 14 * j) + ' ' + (y - 13) + 'q' + 13 * j + ' 3 ' + 14 * j + ' -15l-6 10', paper);
      at(x, y, 1, (d * PI) / 2, () => arrow(20, 0, 36, 0, red, 4));
    }
  }
  function gong(x, y) {
    plank(x - 30, y - 31, 60, 9);
    dot(x, y, 26, honey);
    dot(x, y, 18, null, oak, 3);
    dot(x, y, 9, red);
  }
  mount({
    count: 18,
    undo: true,
    revise: true,
    animating: () => !!s.from && T - s.fire < 0.6,
    init() {
      s.m = 0;
      s.hold = s.second = -1;
      setup();
      s.par = s.plan.length;
    },
    buttons: () => ['hint'],
    act() {
      // Initial boards are short, but detours can be seven moves from a win.
      // The seen set bounds the search to at most 7! arrangements.
      let sol = solve(s.p, Infinity);
      if (sol.length) s.tip = sol[0];
      else tell('undo');
    },
    down(x, y) {
      s.hold = target(x, y);
      s.second = -1;
    },
    move(x, y) {
      s.second = target(x, y);
    },
    cancel() {
      s.hold = s.second = -1;
    },
    up(x, y) {
      const j = s.hold, k = target(x, y);
      const pair = follow(k);
      s.hold = s.second = -1;
      if (j <= 0 || (pair ? pair.stop : !near(x, y, ...pt(s.p[j]), 39))) return;
      s.tip = 0;
      exchange(j);
      if (pair) exchange(k);
    },
    hud: () => t('move') + ' ' + s.m + '    ·    ★★★ ≤ ' + s.par,
    draw() {
      const chain = follow(s.second);
      let p = chain ? chain.p : s.hold > 0 ? swap(s.p, s.hold) : s.p;
      seq(25, (i) => {
        let [x, y] = pt(i);
        rect(
          x - 38,
          y - 38,
          76,
          76,
          i === s.gong ? '#fae4a6' : i === p[0] ? '#dbe8c9' : '#f8edd6',
          '#d7bd94',
          9,
          1,
        );
      });
      gong(...pt(s.gong));
      if (chain) {
        const via = pt(s.p[s.hold]);
        dash(() => {
          line(...pt(s.p[0]), ...via, oak, 4);
          line(...via, ...pt(s.p[s.second]), chain.stop ? red : pine, 4);
        });
      }
      p.forEach((a, i) => piece(i, a));
      if (s.from && T - s.fire < 0.42) {
        let [i, j] = s.from,
          A = pt(i),
          B = pt(j),
          k = (T - s.fire) / 0.42;
        fade(1 - k, () => {
          dash(() => line(...A, ...B, oak, 3));
          star(mix(A[0], B[0], k), mix(A[1], B[1], k), 9);
        });
      }
      if (s.tip) halo(...pt(s.p[s.tip]), 35);
      let r = trace(p);
      for (let [a, b] of r.lines) {
        let A = pt(a),
          B = pt(b),
          k = T - s.fire;
        fade(s.hold > 0 || k < 0.5 ? 0.95 : 0.48, () => dash(() => arrow(...A, ...B, r.hit ? red : pine, 3)));
        if (k < 0.6) {
          let r = clamp(k / 0.6);
          let bull = s.units[p.indexOf(a)]?.[0] === 'bull';
          if (bull) sticker(mix(A[0], B[0], r), mix(A[1], B[1], r), 22, 'bear', r * 0.46);
          else dot(mix(A[0], B[0], r), mix(A[1], B[1], r), 6, honey);
        }
      }
      if (chain) {
        [s.hold, s.second].forEach((idx, i) => {
          let [x, y] = pt(s.p[idx]);
          dot(x - 24, y - 24, 13, chain.stop && i ? red : pine, paper, 2);
          txt(chain.stop && i ? '×' : i + 1, x - 24, y - 24, 18, paper);
        });
        txt(chain.stop ? '1 → ×' : r.win ? '1 → 2  ✓' : '1 → 2', 210, 423, 20, chain.stop ? red : pine);
      } else if (s.hold > 0) txt(r.hit ? '×' : r.win ? '✓' : '↔', 210, 423, 23, r.hit ? red : pine);
    },
    cover() {
      at(115, 212, 2, 0, () => animal(0, 0, 32, 'bun'));
      at(306, 212, 2, 0, () => gong(0, 0));
      arc(203, 243, 95, 3.8, 5.6, oak, 3);
      arrow(226, 150, 277, 182, red, 6);
      sticker(201, 272, 34, 'fox');
    },
  });
})();
