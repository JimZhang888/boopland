(function () {
  'use strict';
  // Keep each pearl’s identity as the two sides of the cut close.
  function start([colors, locked = 0, par = 0, backs = '', ends = false]) {
    return {
      ring: [...colors].map((c, i) => [
        +c,
        i,
        !!((locked >> i) & 1),
        backs[i] && backs[i] !== '.' ? +backs[i] : null,
      ]),
      par,
      ...(ends ? { ends } : {}),
      twins: !!backs || ends,
      used: 0,
    };
  }
  // remove() leaves the ends of the thread at the first and last position, even after cascades.
  const moves = s =>
    s.ring.flatMap(([, id, lock], i) =>
      lock || (s.ends && s.used && i !== 0 && i !== s.ring.length - 1) ? [] : [id],
    );
  function remove(ring, id) {
    const i = ring.findIndex(row => row[1] === id);
    const out = ring.slice(i + 1).concat(ring.slice(0, i));
    while (out.length > 1) {
      for (const j of [0, out.length - 1]) {
        const [c, id, locked, b] = out[j];
        if (b != null) out[j] = [b, id, locked, c];
      }
      if (out[0][0] !== out.at(-1)[0]) break;
      out.shift();
      out.pop();
    }
    return out;
  }
  const memo = new Map();
  function solve(s) {
    if (!s.ring.length) return 0;
    const scope = s.ends ? (s.used ? 'ends:' : 'start:') : '';
    const key = scope + s.ring.map(([c, i, l, b]) => String(c + (l ? 5 : 0)) + (b ?? '.')).join('');
    if (memo.has(key)) return memo.get(key);
    let best = 99;
    for (const m of moves(s)) {
      const tail = remove(s.ring, m);
      best = Math.min(best, 1 + solve({ ring: tail, ends: s.ends, used: 1 }));
      if (best <= 1 + (s.ring.length % 2 === 0 ? 1 : 0)) break;
    }
    if (memo.size > 60000) memo.clear();
    memo.set(key, best);
    return best;
  }
  function apply(s, m) {
    const ring = remove(s.ring, m),
      used = s.used + 1;
    return {
      ...s,
      ring,
      used,
      last: m,
      gone: s.ring.length - ring.length,
      end: !ring.length ? 1 : !moves({ ring, used, ends: s.ends }).length ? -1 : 0,
    };
  }
  function hint(s) {
    let d = solve(s);
    return d >= 99 ? null : moves(s).find(m => solve(apply(s, m)) === d - 1);
  }
  function stars(s) {
    return Math.max(1, 3 + s.par - s.used);
  }
  const rules = { start, moves, apply, hint, stars, solve };

  if (typeof module === 'object' && module.exports) {
    module.exports = rules;
    return;
  }
  const {
    K,
    W,
    P,
    Y,
    O,
    R,
    B,
    G,
    J,
    L,
    T,
    N,
    loop,
    d,
    li,
    dash,
    g,
    e,
    c,
    dot,
    q,
    t,
    stroke,
    hit,
    shade,
    glint,
    star,
    arr,
    heart,
    tick,
    cross,
    animal,
    buddy,
    fruit,
    gear,
    defs,
  } = Ink;

  // Carved symbols identify beads independently of color.
  const glaze = ['#e88b78', '#72b5c5', '#edbd52', '#93b486'];
  function pearl(x, y, k, z, lock = false) {
    const glyph = [
      heart(0, 0, 0.88, '#be5d4c'),
      li('M-11 -3q5 -5 11 0t11 0M-11 4q5 -5 11 0t11 0', '#305e75', 2.4),
      star(0, 0, 0.72, '#ffe499'),
      d('M0 12Q-21 1 -9 -11L0 -6 10 -12Q18 3 0 12', '#537a5c'),
    ][k];
    return g(
      x,
      y,
      shade(0, 22, 23) +
        c(0, 0, 24, glaze[k]) +
        d('M-22 5Q-2 26 22 4C17 30 -16 30 -22 5', '#8146262c', N) +
        c(0, 0, 17, '#fff9da20', '#fff8cd99', 1.4) +
        glyph +
        li('M-17 -9q2 -6 9 -8', W, 3) +
        dot(-5, -18, 1.6, W) +
        (lock
          ? g(17, 17, li('M-6 -4v-4a6 6 0 0 1 12 0v4', K, 3.5) + q(-10, -5, 20, 15, Y, 4) + dot(0, 2, 2.5))
          : ''),
      z,
    );
  }
  function angle(i, n) {
    return (i * Math.PI * 2) / n;
  }
  function chain(s, h) {
    const n = s.ring.length,
      rr = Math.min(155, 77 + n * 8),
      sz = Math.min(1.69, (rr * Math.PI) / Math.max(n, 1) / 25.4),
      spot = i => [200 + rr * Math.sin(angle(i, n)), 197 - rr * Math.cos(angle(i, n))];
    const preview = h.selected == null ? null : rules.apply(s, h.selected);
    const playable = moves(s);
    const tips = s.ends && !h.fx && (preview || s.used) ? moves(preview || s) : null;
    const drop = h.fx?.remove || [],
      closing = h.fx?.closing;
    return (
      (n ? c(200, 197, rr, N, '#895d3c', 6) + c(200, 197, rr, N, '#f5c77f', 3) : '') +
      s.ring
        .map(([k, id, lock, back], i) => {
          const [x, y] = spot(i),
            pred = preview?.ring.find(v => v[1] === id),
            face = pred?.[0] ?? k,
            reverse = pred?.[3] ?? back,
            shape =
              (tips?.includes(id)
                ? g(x, y,
                    c(0, 0, 26, N, '#147566', 4) +
                    g(0, -25, dot(0, 0, 8, '#147566') + li('M-4 -1L0 3 4 -1', W, 2.5)),
                    sz, (360 * i) / n + 180, 1, 'class="thread-end"')
                : '') +
              (preview && !pred ? c(x, y, 25 * sz, N, id === h.selected ? R : J, 4) : '') +
              pearl(x, y, face, sz, lock) +
              (reverse != null
                ? g(x - 15 * sz, y - 14 * sz, c(0, 0, 12, W, K, 1.2) + pearl(0, 0, reverse, 0.44), sz)
                : '');
          if (closing) {
            const j = closing.findIndex(v => v[1] === id);
            if (j < 0) return '';
            const a = angle(j, closing.length),
              r = Math.min(155, 77 + closing.length * 8),
              dx = r * Math.sin(a) - x,
              dy = 197 - r * Math.cos(a) - y;
            return `<g class="gather" style="--dx:${dx}px;--dy:${dy}px">${shape}</g>`;
          }
          return drop.includes(id)
            ? h.fx.fresh.includes(id)
              ? g(
                  x,
                  y,
                  glint(0, 0, sz) + loop(4, j => g(0, 0, dot(0, -16 * sz, 2, glaze[k]), 1, j * 90 + 25)),
                  1,
                  0,
                  1,
                  'class="stamp"',
                )
              : ''
            : !playable.includes(id)
              ? shape
              : hit(id, shape, h.T('title') + ' ' + (id + 1));
        })
        .join('') +
      g(
        200,
        194,
        star(0, -29, 1.02) + t(0, 13, s.used + ' / ' + s.par, 25, J) + t(0, 38, '× ' + n, 18, '#997557'),
      )
    );
  }
  const view = {
    select: (s, k, j) => (!s.twins ? { move: k } : k === 'ok' || k === j ? { move: j } : { selected: k }),
    draw(s, h) {
      const cutOff = s.ends && h.selected != null && rules.apply(s, h.selected).end === -1;
      return {
        art: chain(s, h),
        note: cutOff ? h.T('cutOff') : s.ends ? h.T(h.selected != null ? 'endNext' : s.used ? 'endNow' : 'endStart') : null,
        warning: cutOff,
        h: 397,
        buttons: s.twins
          ? h.selected == null
            ? '<button disabled>' + h.T('confirm') + '</button>'
            : h.tool('ok', h.T('confirm') + '   × ' + rules.apply(s, h.selected).gone, 'strong')
          : '',
        count: h.T('target') + ' ' + s.par + '   ·   ' + h.T('step') + ' ' + s.used,
      };
    },
    animate(s, a, m) {
      const i = s.ring.findIndex(row => row[1] === m),
        n = s.ring.length;
      let remove = [m],
        frames = [{ remove, fresh: remove, ms: 145 }];
      for (let k = 1; 2 * k < a.gone; k++) {
        remove = remove.concat(s.ring[(i + k) % n][1], s.ring[(i + n - k) % n][1]);
        frames.push({ remove, fresh: remove.slice(-2), ms: 145 });
      }
      if (a.ring.length) frames.push({ closing: a.ring, remove, ms: 255 });
      return frames;
    },
    tutorial: () =>
      pearl(92, 70, 0, 1.3) +
      pearl(200, 43, 1, 1.12) +
      pearl(308, 70, 0, 1.3) +
      arr(141, 70) +
      arr(259, 70, 180) +
      glint(200, 102, 1.7),
    cover: () =>
      g(
        320,
        196,
        loop(10, i => {
          const a = angle(i, 10);
          return i ? pearl(Math.sin(a) * 154, Math.cos(a) * -101, [0, 0, 1, 2, 1, 0, 3, 2, 1, 0][i], 1.64) : '';
        }) +
          pearl(0, -132, 2, 1.55) +
          arr(-47, -69, 5, R, 1.26) +
          arr(47, -69, 175, R, 1.26) +
          glint(0, -53, 1.4),
      ),
  };

  // Eight double-sided beads fit a compact editable strip. Codes contain only faces and locks.
  view.creator = {
    control(a, key, label) {
      const i = +key.slice(1), [front, back, lock] = a[i];
      const face = key[0] === 'f', on = key[0] === 'l';
      const word = j => label('pearl', j);
      const side = word(on ? 2 : face ? 0 : 1) + ' ' + (i + 1);
      const color = face ? front : back;
      return on ? [side, lock] : [side + ' · ' + (color < 0 ? label('empty') : word(3 + color))];
    },
    height: 268,
    open(code, strict = false) {
      const base = '11120310',
        backs = '.33.....';
      if (!code && !strict) return [...base].map((v, i) => [+v, backs[i] === '.' ? -1 : +backs[i], i === 7]);
      if (!/^P([0-3][0-9]){8}$/.test(code)) return null;
      return Array.from({ length: 8 }, (_, i) => [
        +code[1 + 2 * i],
        (+code[2 + 2 * i] % 5) - 1,
        +code[2 + 2 * i] >= 5,
      ]);
    },
    code(a) {
      return 'P' + a.map(([f, b, l]) => String(f) + (b + 1 + (l ? 5 : 0))).join('');
    },
    row(a) {
      return [
        a.map(v => v[0]).join(''),
        a.reduce((n, v, i) => n + (v[2] ? 1 << i : 0), 0),
        0,
        a.map(v => (v[1] < 0 ? '.' : v[1])).join(''),
      ];
    },
    check(a) {
      const par = rules.solve(rules.start(this.row(a)));
      return par < 99 ? par : 0;
    },
    decode(code) {
      const a = this.open(code, true);
      if (!a) return null;
      const row = this.row(a);
      row[2] = this.check(a);
      return row[2] ? row : null;
    },
    toggle(a, key) {
      const id = +key.slice(1),
        v = a[id];
      if (key[0] === 'f') {
        v[0] = (v[0] + 1) % 4;
        if (v[0] === v[1]) v[1] = (v[1] + 1) % 4;
      }
      if (key[0] === 'b') {
        do {
          v[1] = ((v[1] + 2) % 5) - 1;
        } while (v[1] === v[0]);
      }
      if (key[0] === 'l') v[2] = !v[2];
    },
    draw(a, T) {
      return a
        .map(([f, b, l], i) =>
          g(
            47 + (i % 4) * 101,
            50 + Math.floor(i / 4) * 131,
            t(-33, -32, i + 1, 15) +
              hit('f' + i, pearl(-8, 0, f, 1.25)) +
              hit('b' + i, c(25, -20, 21, W, L) + (b < 0 ? t(25, -14, '+', 20) : pearl(25, -20, b, 0.77))) +
              hit(
                'l' + i,
                q(-32, 33, 70, 44, 'transparent', 10, N) +
                  g(
                    0,
                    54,
                    d('M0 -17L20 0 0 17 -20 0Z', l ? Y : W, l ? K : L) +
                      (l ? li('M-6 2v-4a6 6 0 0 1 12 0v5', K, 2) + q(-8, 0, 16, 9, T, 3) : dot(0, 0, 3, L)),
                  ),
              ),
          ),
        )
        .join('');
    },
  };

  Ink.mount(rules, view);
})();
