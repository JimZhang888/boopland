'use strict';
(() => {
  function pos(i) {
    return [80 + (i % 2) * 209, 220 + (floor(i / 2) - (s.n / 2 - 1) / 2) * 144];
  }
  function delta(k, p) {
    if (k === 0) return [0, -48 * p];
    if (k === 1) return [0, 48 * p];
    // A leap ends on an upper shelf; a slide stays on the floor.
    return [81 * p, k === 2 ? -38 * p - 29 * sin(PI * p) : 0];
  }
  const joins = (pair, i, j) => !pair || pair.includes(i) || pair.includes(j);
  function solve(p) {
    // The last swapped pair is part of the position in relay play.
    const key = (a, pair) => a.join() + ':' + (pair || '');
    let q = [[p, [], s.pair]],
      seen = new Set([key(p, s.pair)]);
    for (let [a, m, pair] of q) {
      if (a.join() === s.want.join()) return m;
      for (let [i, j] of s.edges) {
        if (!joins(pair, i, j)) continue;
        const link = s.relay ? [i, j] : null;
        let b = a.slice();
        [b[i], b[j]] = [b[j], b[i]];
        if (!seen.has(key(b, link))) {
          seen.add(key(b, link));
          q.push([b, m.concat([[i, j]]), link]);
        }
      }
    }
  }
  function item(x, y, i) {
    if (i === 0) {
      path('M' + x + ' ' + (y + 20) + 'q-3 8 3 12t0 12', null, ink);
      dot(x, y - 5, 22, pink, ink, 1.5, 25);
      gleam(x - 7, y - 16);
    } else if (i === 1)
      at(x, y, 1, 0, () =>
        path('M-25 -18H25V-9L9 -4V9L22 13V20H-22V13L-9 9V-4L-25 -9Z', wash(-18, 38, '#829699')),
      );
    else if (i === 2) gift(x, y, 23);
    else sticker(x, y, 22, ['fox', 'otter', 'cat'][i - 3]);
  }
  function badge(x, y, k) {
    token(x, y, 16, ['↑', '↓', '↗', '→'][k], [tan, '#c2ccd0', '#bdd59c', sky][k]);
  }
  mount({
    count: 16,
    undo: true,
    animating: () => s.test === 1,
    init() {
      s.n = L === 0 ? 2 : L < 5 ? 4 : 6;
      s.edges = [];
      for (let i = 0; i < s.n; i++) {
        if (i % 2 === 0) s.edges.push([i, i + 1]);
        if (i > 1 && (!(i % 3 === 0) || L % 2)) s.edges.push([i - 2, i]);
      }
      s.p = seq(s.n, (i) => i % 4);
      s.sel = -1;
      s.relay = false;
      s.pair = null;
      s.m = 0;
      for (let k = 0; k < 60; k++) {
        s.want = shuffle(s.p, R);
        s.par = solve(s.p).length;
        if (s.par >= min(5, 1 + floor(L / 3)) || (k > 44 && s.par)) break;
      }
    },
    down(x, y) {
      if (s.test) return;
      // The star and the power badge on the same card select the same object.
      let i = seq(s.n).find((j) => {
        const [px, py] = pos(j);
        return x >= px - 62 && x <= px + 119 && Math.abs(y - py) <= 62;
      });
      if (i === undefined) return;
      let a = s.sel;
      if (a === i) {
        s.sel = -1;
        return;
      }
      s.hint = null;
      if (a < 0) {
        s.sel = i;
        return;
      }
      if (!s.edges.some((e) => e.includes(a) && e.includes(i))) {
        s.sel = i;
        tell('lock');
        return;
      }
      if (!joins(s.pair, a, i)) {
        s.sel = -1;
        tell('join');
        return;
      }
      s.sel = -1;
      mark();
      if (s.relay) s.pair = [a, i].sort((x, y) => x - y);
      s.m++;
      [s.p[i], s.p[a]] = [s.p[a], s.p[i]];
      flash(...pos(i));
      flash(...pos(a));
    },
    tip: () => t(s.relay ? (s.pair ? 'join' : 'firstLink') : 'tip'),
    help: () => t('relayOpen') + ' ' + t('join'),
    buttons: () => s.test ? ['edit'] : [
      'run', 'hint',
      s.n > 2 && !s.m && ['relay', t('relay'), s.relay ? 'on' : '']
    ],
    act(id) {
      if (id === 'relay' && !s.m && s.n > 2) {
        s.sel = -1;
        s.hint = null;
        s.relay = !s.relay;
        s.par = solve(s.p).length;
      } else if (id === 'run') {
        s.test = 1;
        s.start = T;
        s.sel = -1;
      } else if (id === 'edit') s.test = 0;
      else {
        s.sel = -1;
        s.hint = solve(s.p)[0];
        if (!s.hint) tell('run');
      }
    },
    step() {
      if (s.test === 1 && T - s.start > 1) {
        s.test = 2;
        if (s.p.join() === s.want.join())
          end(true, 3 - s.m + s.par, () => {
            const total = t('move') + ' ' + s.m + ' / ' + s.par;
            if (s.relay) return t('relay') + ' ✓ · ' + total;
            return L ? total : total + ' · ' + t('relayOpen');
          });
        else tell('edit');
      }
    },
    hud: () => t('move') + ' ' + s.m + '    ·    ★★★ ≤ ' + s.par,
    draw() {
      for (let [i, j] of s.edges) {
        const best = s.hint?.includes(i) && s.hint.includes(j);
        if (s.pair && joins(s.pair, i, j)) line(...pos(i), ...pos(j), best ? red : pine, 5);
        else dash(() => line(...pos(i), ...pos(j), best ? red : oak, 3));
      }
      if (!L) {
        dash(() => arc(210, 224, 131, 3.63, 5.8, oak, 3));
        arrow(307, 138, 328, 164, oak, 4);
        dash(() => arc(210, 211, 131, 0.49, 2.65, oak, 3));
        arrow(110, 298, 92, 272, oak, 4);
        badge(210, 102, 0);
        badge(210, 330, 1);
      }
      s.p.forEach((k, i) => {
        let [x, y] = pos(i),
          w = s.want[i];
        tile(x - 62, y - 62, 181, 124, stroke(i), '#bda783');
        let [a, b] = delta(w, 1);
        star(x + a, y + b, 15);
        if (w === 2) {
          rect(x + 34, y - 14, 15, 39, oak);
          plank(x + 50, y - 13, 58, 10);
        }
        if (w >= 2) plank(x - 20, y + 25, 123, 12);
        let [u, v] = delta(k, s.test ? clamp((T - s.start) * 1.45) : 0);
        if (w === 2 && k === 3) u = min(u, 11);
        if (s.test === 2 && k !== w) txt('×', x + 98, y - 44, 29, red);
        item(x + u, y + v, i);
        badge(x - 38, y + 6, k);
        if (s.pair?.includes(i) && !s.test) {
          dot(x - 38, y + 6, 21, null, pine, 4);
          dot(x - 38, y + 6, 24, null, paper, 1);
        }
        if (s.sel === i || s.hint?.includes(i)) halo(x, y, 35);
      });
    },
    cover() {
      at(118, 191, 1.8, 0, () => item(0, 0, 0));
      at(307, 242, 1.85, 0, () => item(0, 0, 1));
      badge(94, 256, 1);
      badge(302, 174, 0);
      arrow(166, 190, 247, 190, red, 4);
      arrow(247, 230, 166, 230, pine, 4);
    },
  });
  function stroke(i) {
    return s.sel === i ? '#fae0a6' : s.test === 2 && s.p[i] === s.want[i] ? '#d4e8c0' : '#fff5e5';
  }
})();
