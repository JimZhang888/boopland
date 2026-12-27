(function () {
  'use strict';
  // Two queues hear a common broadcast. The choice of front guest controls who can still turn.
  function start([seats, crowd, budget, split = 0]) {
    return { seats, left: seats.slice(), crowd, budget, targets: crowd.map(g => g[0]), spent: 0, i: 0, split };
  }
  function lanes(s) {
    if (!s.split) return [s.i];
    return [0, 1].map(k => s.targets.findIndex((t, j) => t >= 0 && j >= s.split === !!k));
  }
  function moves(s) {
    const opts = [
      0,
      ...s.seats
        .map((n, i) => i + 1)
        .filter(
          id =>
            s.budget > s.spent &&
            s.crowd.some(
              (g, j) =>
                j >= s.i * !s.split && s.targets[j] >= 0 && s.targets[j] !== id - 1 && g[1] & (1 << (id - 1)),
            ),
        ),
    ];
    return lanes(s).flatMap((idx, k) => (idx < 0 ? [] : opts.map(m => 10 * k + m)));
  }
  function redirect(s, m) {
    return s.targets.map((t, j) =>
      m && (s.split || j >= s.i) && t >= 0 && s.crowd[j][1] & (1 << (m - 1)) ? m - 1 : t,
    );
  }
  function apply(s, m) {
    const guest = lanes(s)[Math.floor(m / 10)];
    m %= 10;
    const targets = redirect(s, m),
      left = s.left.slice(),
      who = targets[guest],
      i = s.i + 1;
    if (s.split) targets[guest] = -1;
    left[who]--;
    return {
      ...s,
      i,
      left,
      who,
      targets,
      spent: s.spent + Number(m > 0),
      end: left[who] < 0 ? -1 : i === s.targets.length ? 1 : 0,
    };
  }
  function hint(s, seen = new Set()) {
    const key = [s.i, s.spent, ...s.targets, ...s.left].join();
    if (seen.has(key)) return;
    seen.add(key);
    return moves(s).find(m => {
      const a = apply(s, m);
      return a.end ? a.end === 1 : hint(a, seen) != null;
    });
  }
  const rules = { start, moves, apply, hint, redirect, lanes };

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
  function ripple(s, m) {
    const guest = rules.lanes(s)[Math.floor(m / 10)],
      targets = rules.redirect(s, m % 10);
    return [...(m % 10 ? [{ targets, guest, ms: 437 }] : []), { targets, guest, walking: true, ms: 365 }];
  }
  function streets(s, h) {
    const x = k => 71 + k * 129,
      front = rules.lanes(s),
      lane = h.fx ? Number(h.fx.guest >= s.split) : (h.selected ?? (front[0] < 0 ? 1 : 0));
    const targets = h.fx?.targets || s.targets,
      valid = rules.moves(s);
    let art = s.seats
      .map((v, k) => {
        const stallArt = stall(k, x(k), 55, s.left[k], v, 0.94),
          enabled = valid.includes(10 * lane + k + 1);
        const call = g(x(k) + 38, 89, c(0, 0, 14, Y) + li('M-7 -1h4l6 -5V6l-6 -5h-4ZM7 -4q4 4 0 8', K, 2));
        return enabled ? hit(k + 1, stallArt + call, h.T('radio') + ' ' + (k + 1)) : stallArt;
      })
      .join('');
    for (let k = 0; k < 2; k++) {
      const y = 180 + 132 * k,
        on = lane === k;
      let line = g(
        200,
        y,
        q(-191, -62, 382, 124, on ? '#ebedcf' : '#f9f1dd', 18, on ? J : L, on ? 2.5 : 1.25) +
          t(-166, 6, k ? 'B' : 'A', 19, J) +
          (on ? tick(-166, 32, 0.78) : ''),
      );
      if (front[k] < 0) {
        art += line + tick(200, y);
        continue;
      }
      const length = (k ? s.crowd.length : s.split) - front[k];
      for (let j = 0; j < length; j++) {
        const i = front[k] + j,
          gx = 345 - 82 * j;
        if (h.fx?.walking && h.fx.guest === i) continue;
        line += g(gx, y, guest(targets[i], s.crowd[i][1], 0, 0, i, j === 0), 0.89);
        if (h.fx && targets[i] !== s.targets[i]) line += glint(gx + 25, y - 39, 0.88);
      }
      art += hit('lane' + k, line, k ? 'B' : 'A');
    }
    if (h.fx?.walking) {
      const id = h.fx.guest,
        tx = x(targets[id]);
      art += g(
        tx,
        60,
        `<g class="rush" style="--dx:${345 - tx}px;--dy:${120 + lane * 132}px">${animal(0, 0, [2, 0, 1, 3, 4][id % 5], 0.9, 1)}</g>`,
      );
    }
    return {
      art,
      h: 385,
      count: h.T('left') + ' ' + (s.targets.length - s.i) + ' · ' + h.T('radio') + ' ' + (s.budget - s.spent),
      buttons: h.tool(0, (lane ? 'B' : 'A') + ' · ' + h.T('nextUp'), 'strong'),
    };
  }

  function sign(k, x, y, z) {
    const a = [
      q(-16, -16, 32, 32, '#b2d5bc', 15) +
        d('M-9 -3L-7 9H6L8 -3ZM8 -2Q19 0 7 5', W) +
        li('M-4 -11l1 4M2 -11l1 4'),
      q(-16, -16, 32, 32, '#ffda89', 14) +
        d('M-11 -3Q0 -15 11 -4L9 7Q-1 14 -9 7Z', O) +
        li('M-5 -5l1 4M1 -7l2 5', W, 2),
      q(-16, -16, 32, 32, '#efb5c0', 12) + fruit(0, 0, 2, 0.6),
    ];
    return g(x, y, a[k], z);
  }
  function stall(k, x, y, left, n, z = 1) {
    return g(
      x,
      y,
      q(-47, -36, 94, 87, '#ffeabc', 7) +
        q(-40, -28, 80, 55, '#926956', 3) +
        q(-51, 24, 102, 11, T, 4) +
        loop(6, i =>
          g(-45 + 18 * i, -35, d('M-9 5L-7 -15H7L9 5Q1 20 -9 5Z', i % 2 ? W : [G, O, P][k], K, 1.45)),
        ) +
        sign(k, 0, -2, 1.26) +
        loop(n, i => c((i - (n - 1) / 2) * 17, 44, 5.9, i < left ? W : K, K, 1.4)),
      z,
    );
  }
  function guest(k, mask, x, y, id, now) {
    const opt = [0, 1, 2].filter(j => mask & (1 << j));
    return g(
      x,
      y,
      q(-40, -62, 80, 125, now ? '#fce9b6' : W, 15, now ? J : L, now ? 2.7 : 1) +
        sign(k, 0, -40, 0.99) +
        animal(0, 10, [2, 0, 1, 3, 4][id % 5], 0.71, 0, now ? -6 : 0) +
        opt.map((j, i) => sign(j, 25 * (i - (opt.length - 1) / 2), 44, 0.69)).join(''),
    );
  }
  const view = {
    draw(s, h) {
      if (s.split) return streets(s, h);
      const moves = rules.moves(s),
        x = i => 200 + (i - (s.seats.length - 1) / 2) * 129,
        targets = h.fx?.targets || s.targets;
      let art =
        s.seats
          .map((v, k) => {
            let st = stall(k, x(k), 58, s.left[k], v);
            return moves.includes(k + 1)
              ? hit(
                  k + 1,
                  st + g(x(k) + 41, 96, c(0, 0, 14, Y) + li('M-7 -1h4l6 -5V6l-6 -5h-4ZM7 -4q4 4 0 8', K, 2)),
                  h.T('title') + ' ' + (k + 1),
                )
              : st;
          })
          .join('') +
        dash('M19 138H333') +
        arr(358, 138);
      for (let i = s.i; i < s.crowd.length; i++) {
        const offset = i - s.i,
          row = Math.floor(offset / 5),
          gx = 200 + ((Math.min(5, s.targets.length - s.i) - 1) / 2 - (offset % 5)) * 76,
          gy = (s.targets.length - s.i > 5 ? 204 : 239) + 119 * row,
          id = targets[i];
        if (h.fx?.walking && i === s.i) continue;
        art += g(gx, gy, guest(id, s.crowd[i][1], 0, 0, i, offset === 0), 0.88);
      }
      if (h.fx?.walking) {
        let tx = x(targets[s.i]);
        art += g(
          tx,
          69,
          `<g class="rush" style="--dx:${200 + ((Math.min(5, s.targets.length - s.i) - 1) / 2) * 76 - tx}px;--dy:${s.targets.length - s.i > 5 ? 135 : 170}px">${animal(0, 0, [2, 0, 1, 3, 4][s.i % 5], 0.92, 1)}</g>`,
        );
      }
      return {
        art,
        h: 388,
        count:
          h.T('left') +
          ' ' +
          (s.crowd.length - s.i) +
          '   ·   ' +
          h.T('radio') +
          ' ' +
          (s.budget - s.spent) +
          ' / ' +
          s.budget,
        buttons: h.tool(0, h.T('nextUp'), 'strong') + h.tool('auto', h.T(h.auto ? 'pause' : 'auto')),
      };
    },
    select(s, k, j) {
      if (!s.split) return { move: k };
      if (k === 'lane0' || k === 'lane1') return { selected: +k.slice(-1) };
      return { move: 10 * (j ?? (rules.lanes(s)[0] < 0 ? 1 : 0)) + k };
    },
    guide: (m, s) => (s.split ? ['lane' + Math.floor(m / 10), m % 10] : [m]),
    animate: (s, a, m) =>
      s.split
        ? ripple(s, m)
        : [...(m ? [{ targets: a.targets, ms: 350 }] : []), { targets: a.targets, walking: true, ms: 306 }],
    result: s => BooplandI18n.t(s.end < 0 ? 'full' : 'passed'),
    tutorial: () =>
      guest(0, 3, 74, 72, 0, true) +
      arr(138, 66) +
      stall(1, 210, 68, 1, 2, 0.92) +
      arr(287, 68, 180) +
      guest(0, 3, 340, 72, 1, false),
    cover: () =>
      g(
        317,
        180,
        stall(1, -80, -35, 2, 3, 1.54) +
          stall(0, 84, -34, 2, 3, 1.52) +
          buddy(-109, 83, 2, 1.32, 1, 6) +
          buddy(51, 81, 0, 1.34, 0, -6) +
          d('M-85 75H-69L-25 50V106L-69 89H-84Z', Y) +
          e(-25, 78, 9, 28, O) +
          li('M-5 66l11 -8M-3 79l15 -1M-3 90l9 5', R, 4),
      ),
  };

  view.value = s => -s.spent;
  Ink.mount(rules, view);
})();
