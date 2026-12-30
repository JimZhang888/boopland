(function () {
  'use strict';
  function start([fruit, roads, waves, wind, target, par]) {
    return { fruit, roads, waves, wind, target, par, round: 0, used: 0, food: 0 };
  }
  const forks = [0, 2, 4];
  const canShare = (s, left) => Math.abs(s.roads[left] - s.roads[left + 1]) >= 2;
  function moves(s) {
    if (s.end) return [];
    return [
      ...s.roads.map((v, i) => i),
      ...s.roads.flatMap((v, i) => (v ? [6 + i] : [])),
      ...forks.flatMap((left, i) => canShare(s, left) ? [13 + i] : []),
      12,
    ];
  }
  function apply(s, m) {
    const roads = s.roads.slice(),
      fruit = s.fruit.slice(),
      round = s.round + 1;
    if (m < 12) roads[m % 6] = m < 6 ? Math.min(7, roads[m] + 3) : 0;
    if (m > 12) {
      // Share the fork's existing scent. If the sum is odd, favour the formerly weaker trail.
      const i = forks[m - 13], total = roads[i] + roads[i + 1];
      roads[i] = roads[i] < roads[i + 1] ? Math.ceil(total / 2) : Math.floor(total / 2);
      roads[i + 1] = total - roads[i];
    }
    const initial = roads.slice(),
      trail = [],
      wind = s.wind[s.round];
    // Ties alternate with wave and departure order. All workers use the outgoing scent.
    for (let i = 0; i < s.waves[s.round]; i++) {
      const scout = (s.round + i) % 2;
      function choose(k, bias) {
        return roads[k] === roads[k + 1] ? bias : roads[k] < roads[k + 1] ? 1 : 0;
      }
      const fork = choose(0, scout),
        spot = fork * 2 + choose(2 + fork * 2, (scout + fork) % 2);
      const got = fruit[spot] > 0;
      trail.push({ fork, spot, got, scout });
      if (got) fruit[spot]--;
    }
    for (let i = 0; i < 6; i++) roads[i] = Math.max(0, roads[i] - (wind === i ? 4 : 1));
    let food = s.food;
    for (const a of trail)
      if (a.got) {
        food++;
        for (const k of [a.fork, a.spot + 2]) roads[k] = Math.min(7, roads[k] + 2);
      }
    return {
      ...s,
      used: s.used + Number(m !== 12),
      initial,
      roads,
      round,
      trail,
      fruit,
      food,
      end: food >= s.target ? 1 : round === s.waves.length ? -1 : 0,
    };
  }
  function plan(s) {
    const seen = new Map();
    function best(b) {
      if (b.end) return b.end === 1 ? { cost: 0, path: [] } : { cost: Infinity };
      const key = [b.round, ...b.roads, ...b.fruit].join('');
      if (seen.has(key)) return seen.get(key);
      if (b.food + b.waves.slice(b.round).reduce((n, v) => n + v, 0) < s.target) return { cost: Infinity };
      let result = { cost: Infinity };
      for (const m of [12, ...moves(b).slice(0, -1)]) {
        const v = best(apply(b, m)),
          cost = v.cost + Number(m !== 12);
        if (cost < result.cost) result = { cost, path: [m, ...v.path] };
        if (result.cost === 0) break;
      }
      seen.set(key, result);
      return result;
    }
    return best(s);
  }
  const rules = {
    start,
    moves,
    apply,
    plan,
    hint: s => plan(s).path?.[0],
    stars: s => (s.used <= s.par ? 3 : 2),
  };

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
  const tr = k => BooplandI18n.t(k);
  const pad = (x, y, w, h, f = 'transparent') => q(x, y, w, h, f, 11, N, 0);
  const band = (x, y, body, color = Y) => g(x, y, q(-25, -13, 50, 26, color, 12, K, 1.4) + body);
  const halo = (x, y, r = 32) => c(x, y, r + 4, '#fff3af99', '#e39936', 3) + c(x, y, r, N, '#fff4c9', 2);
  const num = (x, y, v, col = K) => c(x, y, 12, col, W) + t(x, y + 6, v, 16, W);
  const ant = (x, y, z = 1, angle = 0, food = -1) =>
    g(
      x,
      y,
      shade(-1, 15, 23) +
        loop(3, i => li(`M${-15 + 10 * i} -2l-5 -10 -4 -1M${-15 + 10 * i} 3l-5 10 -4 1`, K, 2.2)) +
        e(-13, 0, 12, 9, '#b26647') +
        li('M-15 -6l-3 10', T, 2) +
        c(0, 0, 7, O) +
        li('M12 -6q0 -14 8 -11M17 -4q9 -10 13 -6', K, 2) +
        dot(20, -17, 2.5) +
        dot(30, -10, 2.5) +
        c(14, 1, 12, T) +
        e(19, 0, 2, 3, K) +
        dot(13, 4, 3, P) +
        li('M17 7q5 3 7 -1') +
        (food < 0 ? '' : fruit(-5, -14, food, 0.81)),
      z,
      angle,
    );
  const edge = i => [
    i < 2 ? 200 : i < 4 ? 103 : 297,
    i < 2 ? 319 : 184,
    i < 2 ? 103 + 194 * i : 51 + (i - 2) * 99,
    i < 2 ? 184 : 54,
  ];
  function map(s, m, fx, look) {
    const b = s.end ? { ...s, initial: s.roads, trail: [] } : apply(s, m),
      wind = s.wind[look ?? s.round],
      berry = s.fruit.slice();
    if (fx?.phase)
      b.trail.forEach((a, i) => {
        if (a.got && fx.phase - i * 0.28 >= 2) berry[a.spot]--;
      });
    let art = '';
    for (let i = 0; i < 6; i++) {
      const [x, y, u, v] = edge(i),
        val = fx?.phase >= 4.5 ? b.roads[i] : b.initial[i],
        count = b.trail.filter(a => a.fork === i || a.spot + 2 === i).length,
        xx = (x + u) / 2,
        yy = (y + v) / 2,
        angle = (Math.atan2(v - y, u - x) * 180) / Math.PI;
      const line = `M${x} ${y}L${u} ${v}`;
      const road =
        li(line, '#e7cd9d', 26) +
        li(line, '#f6e3bb', 21) +
        li(line, '#74a56d', val * 2.5) +
        (val ? dash(line, '#fff9c999', 1.5) : '') +
        (count ? arr(x + (u - x) * 0.26, y + (v - y) * 0.26, angle, J, 0.58) : '') +
        li(line, 'transparent', 47);
      art += hit(
        i,
        road +
          ((m < 12 && m % 6 === i) || (m > 12 && Math.floor(i / 2) === m - 13) ? halo(xx, yy, 17) : '') +
          (wind === i && look != null ? halo(xx, yy, 21) : '') +
          num(xx, yy, val, m === i ? J : m === i + 6 ? R : K) +
          (wind === i
            ? g(xx + (i % 2 ? 28 : -28), yy - 18, li('M-18 -5h20q12 -4 5 -9M-9 1H7q9 0 5 7M-14 7h11', B, 4))
            : ''),
        String(i + 1) + ' · ' + val,
      );
    }
    if (!s.end) forks.forEach((left, i) => {
      if (!canShare(s, left)) return;
      const chosen = m === 13 + i;
      const base = g([200, 101, 299][i], i ? 91 : 230,
        pad(-22, -22, 44, 44) + q(-19, -16, 38, 32, chosen ? J : W, 11, J, 2) +
        li('M-11 -4H11l-5 -5M11 4H-11l5 5', chosen ? W : J, 2.5));
      art += hit(13 + i, base, tr('share') + ' ' + (left + 1) + ' ↔ ' + (left + 2));
    });
    // Food, shadows and ants are drawn over the selectable roads.
    art += '<g pointer-events="none">';
    art += loop(4, i =>
      g(
        51 + i * 99,
        36,
        shade(0, 20, 32) +
          q(-26, 3, 52, 17, T, 7) +
          fruit(-4, -3, i, 0.97) +
          num(21, 5, berry[i], berry[i] ? J : R),
      ),
    );
    art += g(
      200,
      325,
      shade(0, 20, 49) +
        d('M-46 16Q-23 -38 9 -24Q24 -25 46 16Z', T) +
        d('M-16 16Q-9 -13 4 -8Q18 -5 17 16', K) +
        li('M-26 0l7 -7m32 -4 6 5', W, 2),
    );
    const phase = fx?.phase;
    if (!phase) art += loop(s.waves[s.round] || 0, i => ant(46 + i * 42, 317, 0.75, -7));
    if (!s.end)
      b.trail.forEach((a, i) => {
        const time = phase ? Math.max(0, Math.min(4, phase - i * 0.28)) : 1.76,
          dist = time > 2 ? 4 - time : time,
          track = dist < 1 ? a.fork : a.spot + 2,
          [x, y, u, v] = edge(track),
          k = dist < 1 ? dist : dist - 1;
        if (phase && (time <= 0 || time >= 4)) return;
        art += g(
          x + (u - x) * k + (phase ? 0 : (i - 1) * 13),
          y + (v - y) * k + (phase ? 0 : 6 * i),
          phase
            ? ant(
                0,
                0,
                0.59,
                (Math.atan2(v - y, u - x) * 180) / Math.PI + (time >= 2 ? 180 : 0),
                time >= 2 && a.got ? a.spot : -1,
              )
            : dot(0, 0, 5, a.got ? J : R) + dot(1, -1, 1, W),
        );
      });
    art += '</g>';
    art += t(327, 324, '★ ' + s.used + '/' + s.par, 18, K);
    if (!s.end && m !== 12) {
      const plain = apply(s, 12);
      const route = (trail, x) =>
        trail
          .map((a, i) =>
            g(x + i * 44, 366, fruit(0, 0, a.spot, 0.69) + (a.got ? tick(12, 8, 0.54) : cross(12, 8, 0.54))),
          )
          .join('');
      art +=
        q(21, 345, 358, 41, W, 15, L) +
        route(plain.trail, 49) +
        arr(200, 366, 0, J, 0.78) +
        route(b.trail, 257);
    } else
      art += loop(s.waves.length, i => {
        const x = 200 + (i - (s.waves.length - 1) / 2) * 62,
          can = i >= s.round && s.wind[i] >= 0 && !s.end;
        const cell = g(
          x,
          365,
          q(
            -27,
            -20,
            54,
            40,
            i < s.round ? L : i === look ? Y : i === s.round ? J : W,
            14,
            i === look ? O : L,
          ) +
            t(can ? -9 : 0, 6, s.waves[i], 17, i === s.round && i !== look ? W : K) +
            (can
              ? li('M2 -3h14q7 -2 3 -7M6 3h10q6 0 3 5', i === s.round && i !== look ? W : '#41718a', 2.5)
              : ''),
        );
        return can ? hit(20 + i, cell, tr('breeze') + ' ' + (i + 1)) : cell;
      });
    return art;
  }
  const view = {
    select(s, k, j) {
      if (k === 'go') return { move: j >= 20 ? 12 : (j ?? 12) };
      if (k > 12) return { selected: j === k ? null : k };
      return { selected: j === k ? (s.roads[k] ? k + 6 : null) : j === k + 6 ? null : k };
    },
    guide: m => (m === 12 ? ['go'] : m > 12 ? [m, 'go'] : [m % 6, m >= 6 ? 'erase' : 'scent']),
    result: s => tr('target') + ' ' + s.food + ' / ' + s.target + ' · ★ ' + s.used + ' / ' + s.par,
    value: s => -s.used,
    study: (s, m) =>
      [0, 0.72, 1.45, 2.1, 2.6, 3.4, 4.6].map(phase => ({ ...s, phase, m: m >= 20 ? 12 : (m ?? 12) })),
    animate: (s, b, m) =>
      Array.from({ length: 14 }, (_, i) => ({ ms: i === 6 ? 155 : 54, m, phase: (i + 1) * 0.33 })),
    draw(s, { T, fx, tool, selected, focus }) {
      const look = selected >= 20 ? selected - 20 : null,
        m = fx?.m ?? s.m ?? (look != null ? 12 : (selected ?? 12));
      const mode = focus?.includes('erase') ? 'erase' : focus?.includes('scent') ? 'scent' : null;
      return {
        art:
          map(s, m, fx || s, look) +
          (mode
            ? band(197, 146, t(0, 5, mode === 'erase' ? '× 2' : '+ 3', 16, W), mode === 'erase' ? R : J)
            : ''),
        count: T('target') + ' ' + s.food + '/' + s.target,
        buttons:
          tool('study', T('study')) +
          tool('go', (m === 12 ? '' : T(m > 12 ? 'share' : m < 6 ? 'scent' : 'erase') + ' · ') + T('go'), 'strong'),
        note:
          look != null
            ? '◷ ' + (look + 1) + ' / ' + s.waves.length + ' · ' + T('newRule')
            : m === 12
              ? T(s.wind.some(v => v >= 0) ? 'breeze' : 'quick')
              : m > 12
                ? T('share') + ' · ' + s.roads.slice(2 * (m - 13), 2 * (m - 12)).join(' / ') +
                  ' → ' + apply(s, m).initial.slice(2 * (m - 13), 2 * (m - 12)).join(' / ') +
                  '    ' + T('target') + ' ' + apply(s, m).food + '/' + s.target
                : T(m >= 6 ? 'erase' : 'scent') +
                ' · ' +
                s.roads[m % 6] +
                ' → ' +
                apply(s, m).initial[m % 6] +
                '     ' +
                T('target') +
                ' ' +
                apply(s, m).food +
                '/' +
                s.target,
      };
    },
    tutorial: () =>
      ant(74, 69, 1.47) + arr(149, 70) + fruit(203, 69, 2, 1.2) + arr(257, 70) + ant(329, 73, 1.38, 0, 2),
    cover: () =>
      g(
        318,
        184,
        li('M-217 108Q-86 119 18 6T206 -43', '#ead5a5', 57) +
          li('M-217 108Q-86 119 18 6T206 -43', '#9abe85', 29) +
          dash('M-217 108Q-86 119 18 6T206 -43', W, 4) +
          ant(-119, 67, 2.15, -16, 1) +
          ant(-1, -16, 2.48, -16, 2) +
          g(
            156,
            -53,
            shade(0, 45, 60) +
              fruit(-19, -12, 1, 1.89) +
              fruit(31, -18, 2, 1.6) +
              d('M-54 0H58L46 42H-40Z', T) +
              q(-58, -6, 119, 16, Y, 6) +
              li('M-35 15l4 20M-9 15l2 20M17 15l-2 20M39 15l-4 20', K, 2),
          ) +
          glint(-113, -60, 1.6) +
          glint(134, -125, 1.38),
      ),
  };

  const farmRow = code => [
    code.slice(1, 5).split('').map(Number),
    code.slice(5, 11).split('').map(Number),
    [2, 3, 2, 3],
    code
      .slice(11, 15)
      .split('')
      .map(v => v - 1),
    10,
  ];
  view.creator = {
    control(row, key, label) {
      const i = +key;
      if (i < 4) return [label('fruit', i) + ' · ' + row[0][i]];
      if (i < 10) return [label('fruit', 4) + ' ' + (i - 3) + ' · ' + row[1][i - 4]];
      return [label('fruit', 5) + ' ' + (i - 9) + ' · ' + (row[3][i - 10] + 1 || label('empty'))];
    },
    metric: 'road',
    height: 298,
    code: row => 'A' + row[0].join('') + row[1].join('') + row[3].map(i => i + 1).join(''),
    decode: code => {
      const row = farmRow(code);
      return [...row, plan(start(row)).cost];
    },
    open(code) {
      if (!code) return farmRow('A35233212130000');
      if (/^A[1-5]{4}[0-7]{6}[0-6]{4}$/.test(code)) return farmRow(code);
    },
    preview(row) {
      const result = plan(start(row));
      return result.path ? result.cost : null;
    },
    check(row) {
      return this.preview(row) != null;
    },
    toggle(row, k) {
      k = +k;
      const i = k < 4 ? 0 : k < 10 ? 1 : 3,
        j = k - [0, 4, 0, 10][i];
      row[i][j] =
        ((row[i][j] + 1 - (i === 0 ? 1 : i === 1 ? 0 : -1)) % [5, 8, 0, 7][i]) +
        (i === 0 ? 1 : i === 1 ? 0 : -1);
    },
    draw: row =>
      loop(4, i =>
        hit(
          i,
          q(13 + 96 * i, 7, 86, 58, W, 10, L) +
            fruit(40 + i * 96, 34, i, 0.91) +
            t(77 + i * 96, 41, row[0][i], 21),
        ),
      ) +
      loop(6, i => {
        const x = i < 2 ? 149 + i * 102 : 56 + (i - 2) * 96,
          y = i < 2 ? 176 : 103;
        return hit(
          i + 4,
          band(x, y, t(0, 6, row[1][i], 17), G) + t(x + 34, y + 6, i + 1, 12) + pad(x - 35, y - 28, 70, 56),
        );
      }) +
      loop(4, i =>
        hit(
          i + 10,
          q(14 + 96 * i, 221, 85, 62, W, 12, L) +
            li(`M${30 + i * 96} 243h21q9 0 4 -8m-18 16h22`, B, 3) +
            t(75 + 96 * i, 259, row[3][i] + 1 || '–', 23),
        ),
      ),
  };
  Ink.mount(rules, view); // A short swipe paints the same segment as a tap. Suppress the compatibility click after a swipe.
  if (typeof document !== 'undefined') {
    const stage = document.getElementById('stage');
    stage.style.touchAction = 'none';
    let pulled = null,
      handledPress = null;
    // Neighbouring hit areas overlap at a fork. Choose the closest road
    // in drawing coordinates, independent of SVG paint order.
    function roadAt(node, event) {
      const index = Number(node.dataset.choice);
      if (!(index >= 0 && index < 6)) return node;
      const matrix = node.getScreenCTM();
      if (!matrix) return node;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      let best = index;
      let distance = Infinity;
      for (let i = 0; i < 6; i++) {
        const [x, y, u, v] = edge(i);
        const dx = u - x, dy = v - y;
        const t = ((point.x - x) * dx + (point.y - y) * dy) / (dx * dx + dy * dy);
        const f = Math.max(0, Math.min(1, t));
        const gap = Math.hypot(point.x - x - f * dx, point.y - y - f * dy);
        if (gap < distance) {
          best = i;
          distance = gap;
        }
      }
      return stage.querySelector('[data-choice="' + best + '"]') || node;
    }
    stage.addEventListener('pointerdown', event => {
      if (event.isPrimary) handledPress = null;
      const node = event.target.closest('[data-choice]');
      if (!node || event.button !== 0 || !event.isPrimary || stage.getAttribute('aria-busy') === 'true')
        return;
      pulled = { node: roadAt(node, event), x: event.clientX, y: event.clientY, p: event.pointerId };
      stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointerup', event => {
      if (!pulled || event.pointerId !== pulled.p) return;
      const { x, y, node } = pulled;
      pulled = null;
      const swiped = Math.hypot(event.clientX - x, event.clientY - y) > 9;
      if (swiped || !node.contains(event.target)) {
        handledPress = event.pointerId;
        node.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    });
    for (const ev of ['pointercancel', 'lostpointercapture'])
      stage.addEventListener(ev, event => {
        if (pulled?.p === event.pointerId) pulled = null;
      });
    stage.addEventListener(
      'click',
      event => {
        if (
          handledPress !== null && event.isTrusted && event.detail &&
          (!event.pointerId || event.pointerId === handledPress || event.sourceCapabilities?.firesTouchEvents)
        ) {
          handledPress = null;
          event.stopImmediatePropagation();
        }
      },
      true,
    );
  }
})();
