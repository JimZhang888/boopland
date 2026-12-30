(function () {
  'use strict';
  function start([w, h, tiles, pairs, komi = 0]) {
    return {
      w,
      h,
      tiles,
      pairs,
      box: [0, 0, w, h],
      komi,
      points: [0, komi],
      stock: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      turn: 0,
      owners: Array(w * h).fill(-1),
    };
  }
  function area([x, y, w, h]) {
    return w * h;
  }
  function cuts([x, y, w, h]) {
    return [
      ...Array.from({ length: w - 1 }, (_, i) => x + i + 1),
      ...Array.from({ length: h - 1 }, (_, i) => 10 + y + i + 1),
    ];
  }
  function split([x, y, w, h], m) {
    const k = m % 10;
    const a =
      m < 10
        ? [
            [x, y, k - x, h],
            [k, y, x + w - k, h],
          ]
        : [
            [x, y, w, k - y],
            [x, k, w, y + h - k],
          ];
    return area(a[0]) > area(a[1]) ? a.reverse() : a;
  }
  function options(s) {
    return s.pending ? s.pending : [s.box];
  }
  function moves(s) {
    return s.end
      ? []
      : options(s).flatMap((box, i) => (area(box) === 1 ? [0] : cuts(box)).map(m => m + 20 * i));
  }
  function inside(s, [x, y, w, h], k) {
    const row = Math.floor(k / s.w),
      col = k % s.w;
    return x <= col && col < x + w && y <= row && row < y + h;
  }
  function collect(s, box, who) {
    const counts = s.stock[who],
      taken = [];
    for (let j = 0; j < s.tiles.length; j++)
      if (inside(s, box, j)) {
        s.owners[j] = who;
        counts[s.tiles[j]]++;
        taken.push(j);
      }
    const sets = Math.min(...counts);
    for (let j = 0; j < 4; j++) counts[j] -= sets;
    s.points[who] +=
      taken.length + sets * 5 + 4 * s.pairs.filter(pair => pair.every(j => taken.includes(j))).length;
  }
  function apply(s, m) {
    const b = {
      ...s,
      turn: 1 - s.turn,
      stock: s.stock.map(a => a.slice()),
      points: s.points.slice(),
      owners: s.owners.slice(),
      pending: null,
      last: m,
    };
    if (s.pending) collect(b, s.pending[1 - Math.floor(m / 20)], b.turn);
    const source = options(s)[Math.floor(m / 20)];
    if (area(source) === 1) {
      collect(b, source, s.turn);
      b.box = source;
      const diff = b.points[0] - b.points[1];
      b.end = diff === 0 ? 2 : diff > 0 ? 1 : -1;
      return b;
    }
    const halves = split(options(s)[Math.floor(m / 20)], m % 20);
    b.box = halves[1];
    b.pairs = s.pairs.filter(([a, c]) => inside(s, halves[0], a) === inside(s, halves[0], c));

    if (area(halves[0]) === area(halves[1])) {
      b.pending = halves;
      b.box = options(s)[Math.floor(m / 20)];
    } else collect(b, halves[0], s.turn);
    return b;
  }
  function evaluate(s) {
    const memo = new Map();
    function score(b) {
      const diff = (b.points[0] - b.points[1]) * (b.turn ? -1 : 1);
      if (b.end) return diff;
      const key =
        (b.pending || b.box).join(',') +
        '|' +
        b.stock[b.turn].join(',') +
        '|' +
        b.stock[1 - b.turn].join(',');
      if (memo.has(key)) return memo.get(key) + diff;
      let best = -Infinity;
      for (const m of moves(b)) best = Math.max(best, -score(apply(b, m)));
      memo.set(key, best - diff);
      return best;
    }
    const values = moves(s).map(move => ({ move, value: -score(apply(s, move)) }));
    return values.sort((a, b) => b.value - a.value)[0];
  }
  // Try both seats on the same board. A line is transient and never enters the real move log.
  function preview(s, selection) {
    const line = selection?.line || [];
    const at = line.reduce((board, m) => apply(board, m), s);
    const pick = line.length ? selection.pick : selection;
    return { at, line, pick };
  }
  function select(s, key, selection) {
    const { at, line, pick } = preview(s, selection);
    const chose = n => ({ selected: line.length ? { line, pick: n } : n });
    if (key === 'rewind' && line.length) {
      const n = line.at(-1);
      return { selected: line.length === 1 ? n : { line: line.slice(0, -1), pick: n } };
    }
    if (key === 'test' && moves(at).includes(pick))
      return { selected: { line: [...line, pick], pick: null } };
    if (key === 'ok' && !line.length && moves(at).includes(pick)) return { move: pick };
    if (at.pending && (key === 50 || key === 51))
      return chose(area(at.pending[0]) === 1 ? (key - 50) * 20 : key - 50 + 100);
    return moves(at).includes(key) ? chose(key) : { selected: selection };
  }
  const rules = { select, preview, start, moves, apply, evaluate, hint: s => evaluate(s).move, options, cuts, split, area };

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
  const colors = ['#a0c69b', '#8ec7d5', '#f0b765', '#d3b6d4'];
  function seal(i, x, y, z = 1) {
    return g(
      x,
      y,
      q(-27, -27, 54, 54, W, 2, '#ac8561', 1) +
        q(-23, -23, 46, 46, colors[i], 1, N) +
        loop(4, r =>
          g(
            0,
            0,
            loop(6, k => dot(-21 + k * 8.4, -26, 1.6, '#b89673')),
            1,
            r * 90,
          ),
        ) +
        [
          loop(5, k => g(0, 0, e(0, -10, 6, 9, '#ffcfbd'), 1, k * 72)) + c(0, 0, 6, Y),
          loop(9, k => g(0, 0, li('M0 -14v-4', K, 1.8), 1, k * 40)) +
            c(0, 0, 11, Y) +
            li('M-5 1q5 7 10 0', K, 1.6),
          d('M-3 12Q-20 4 -15 -17Q6 -15 11 2Q10 17 -3 12', O) + li('M10 16L-7 -7M3 6l1 -11M1 5l-10 -1', K, 2),
          loop(6, k => g(0, 0, li('M0 0V-18M0 -10l-6 -5M0 -10l6 -5', W, 3.5), 1, 60 * k)) + dot(0, 0, 4, B),
        ][i],
      z,
    );
  }
  const scissors = (x, y, z = 1, r = 0) =>
    g(
      x,
      y,
      d('M0 1L-6 -15Q0 -15 2 -2L7 -15Q13 -13 1 6', '#ced8ce') +
        li('M-7 10L5 -6M6 10L-4 -5', K, 2) +
        c(-7, 11, 6, O) +
        c(7, 11, 6, O) +
        dot(-7, 11, 3, W) +
        dot(7, 11, 3, W) +
        c(0, 0, 2.5, Y),
      z,
      r,
    );
  const view = {
    duo: true,
    result: s =>
      tr('green') +
      ' ' +
      s.points[0] +
      '  /  ' +
      tr('red') +
      ' ' +
      s.points[1] +
      (s.komi ? ' · ' + tr('bonus') + ' +' + s.komi : ''),
    select,
    guide: (m, s) => (s.pending ? [50 + Math.floor(m / 20), m] : [m]),
    animate: (s, b, m) => [
      { ms: 190, m },
      { ms: 270, b },
    ],
    draw(s, { T, fx, selected, tool }) {
      const { at, line, pick } = preview(s, fx ? null : selected);
      s = fx?.b || at;
      const m = fx?.m ?? pick,
        z = Math.min(66, 319 / s.w, 260 / s.h),
        ox = 221 - (s.w * z) / 2,
        oy = 218 - (s.h * z) / 2;
      const index = m == null ? -1 : m >= 100 ? m - 100 : Math.floor(m / 20),
        picking = !!s.pending && m == null,
        box = options(s)[Math.max(0, index)];
      const ready = m != null && m < 100,
        b = ready
          ? apply(s, m)
          : index < 0
            ? s
            : {
                ...s,
                stock: s.stock.map(a => a.slice()),
                points: s.points.slice(),
                owners: s.owners.slice(),
              };
      if (index >= 0 && !ready) collect(b, s.pending[1 - index], 1 - s.turn);
      let art = line.length ? q(2, 51, 396, 307, '#fff2d4', 13, O, 2) : '';
      for (let u = 0; u < 2; u++)
        art += g(
          6 + u * 199,
          1,
          q(0, 0, 189, 46, W, 14, u ? R : J, 2) +
            t(25, 31, b.points[u], 24, u ? R : J) +
            loop(4, i => seal(i, 63 + i * 34, 16, 0.47) + t(63 + i * 34, 42, b.stock[u][i], 15)),
        );
      const xy = i => [ox + ((i % s.w) + 0.5) * z, oy + (Math.floor(i / s.w) + 0.5) * z];
      for (let i = 0; i < s.tiles.length; i++) {
        const [x, y] = xy(i),
          owner = b.owners[i],
          now = owner !== s.owners[i];
        art += g(
          x,
          y,
          seal(s.tiles[i], 0, 0, z / 59) +
            (owner < 0
              ? ''
              : q(
                  -z * 0.47,
                  -z * 0.47,
                  z * 0.94,
                  z * 0.94,
                  owner ? '#cc51472b' : '#39794627',
                  3,
                  owner ? R : J,
                  3,
                )),
          1,
          0,
          owner < 0 || now ? 1 : 0.37,
        );
      }
      for (let [a, f] of b.pairs) {
        const [x, y] = xy(a),
          [u, v] = xy(f);
        if (b.owners[a] !== b.owners[f]) continue;
        art += g(
          (x + u) / 2,
          (y + v) / 2,
          e(-5, 0, 9, 5, N, K, 5) + e(5, 0, 9, 5, N, K, 5) + e(-5, 0, 9, 5, N, Y, 3) + e(5, 0, 9, 5, N, Y, 3),
          0.95,
          x === u ? 90 : 0,
        );
      }
      if (s.pending && !ready)
        art += s.pending
          .map(([x, y, w, h], i) =>
            hit(
              i + 50,
              q(
                ox + x * z,
                oy + y * z,
                w * z,
                h * z,
                i === index ? '#61ac6e24' : '#ffe57c22',
                5,
                i === index ? J : O,
                3,
              ) +
                (i === index || !picking
                  ? ''
                  : num(ox + (x + w / 2) * z, oy + (y + h / 2) * z, i + 1, i === index ? J : O)),
            ),
          )
          .join('');
      if (!picking && !s.end)
        for (let a of cuts(box)) {
          const v = a < 10,
            x = v ? ox + a * z : ox - 26,
            y = v ? oy - 21 : oy + (a - 10) * z,
            k = a + Math.max(index, 0) * 20;
          const [l, r, w, h] = box;
          art += hit(
            k,
            pad(x - 24, y - 24, 48, 48) +
              scissors(x, y, m === k ? 1.26 : 1, v ? 180 : 90) +
              (m === k
                ? dash(v ? `M${x} ${oy + r * z}v${h * z}` : `M${ox + l * z} ${y}h${w * z}`, R, 4)
                : ''),
            T('select') + k,
          );
        }
      if (s.end)
        art += t(200, 376, T('green') + ' ' + s.points[0] + '   /   ' + T('red') + ' ' + s.points[1], 18, J);
      else if (ready && b.pending) {
        const gains = b.pending.map(box => {
          const u = s.turn,
            test = {
              ...b,
              stock: b.stock.map(a => a.slice()),
              points: b.points.slice(),
              owners: b.owners.slice(),
            };
          collect(test, box, u);
          return test.points[u] - b.points[u];
        });
        art +=
          t(
            200,
            376,
            T(s.turn ? 'red' : 'green') + '   ① +' + gains[0] + '     ② +' + gains[1],
            18,
            s.turn ? R : J,
          ) +
          b.pending
            .map(([x, y, w, h], i) => num(ox + (x + w / 2) * z, oy + (y + h / 2) * z, i + 1, O))
            .join('');
      } else if (m != null)
        art += loop(2, u =>
          t(
            100 + 200 * u,
            376,
            s.points[u] + ' + ' + (b.points[u] - s.points[u]) + ' → ' + b.points[u],
            18,
            u ? R : J,
          ),
        );
      else
        art += t(
          200,
          376,
          T(s.turn ? 'red' : 'green') + '    ' + (s.turn ? '●' : '◆') + '     4 × 1  →  +5       ∞  →  +4',
          16,
          s.turn ? R : J,
        );
      return {
        art,
        count: T(s.end ? (s.end === 2 ? 'tie' : s.end === 1 ? 'green' : 'red') : s.turn ? 'red' : 'green'),
        buttons:
          (line.length ? tool('rewind', '↶ ' + T('step') + ' ' + line.length) : '') +
          (ready ? tool('test', T('probe')) : '') +
          (ready && !line.length ? tool('ok', T('confirm'), 'strong') : ''),
        note:
          line.length
            ? T('probe') + ' ' + line.length + ' · ' +
              T(s.end ? (s.end === 2 ? 'tie' : s.end === 1 ? 'greenWin' : 'redWin') : picking ? 'choose' : 'probeNote')
            : s.komi && !s.last && m == null
            ? T('bonus') + ' +' + s.komi + ' · ' + T('quick')
            : T(picking ? 'choose' : ready && b.pending ? 'equal' : 'quick'),
      };
    },
    tutorial: () => loop(4, i => seal(i, 46 + i * 70, 65, 1.18)) + t(336, 75, '+5', 34, J),
    cover: () =>
      g(
        320,
        183,
        loop(6, i =>
          g(
            ((i % 3) - 1) * 121,
            (Math.floor(i / 3) - 0.5) * 124,
            seal([3, 1, 2, 0, 1, 3][i], 0, 0, 2.12),
            1,
            i % 3 === 0 ? -4 : 0,
          ),
        ) +
          dash('M-60 -143V130', R, 4) +
          scissors(-66, 120, 3.6) +
          e(46, -62, 24, 12, N, K, 10) +
          e(74, -62, 24, 12, N, K, 10) +
          e(46, -62, 24, 12, N, Y, 7) +
          e(74, -62, 24, 12, N, Y, 7),
        1,
        -7,
      ),
  };

  function issue(code) {
    const tiles = code.slice(1, 17).split('').map(Number);
    const pairs = code
      .slice(17)
      .split('')
      .map(a => parseInt(a, 16));
    if (pairs[0] % 4 === 3 || pairs[1] > 11) return;
    const links = [
      [pairs[0], pairs[0] + 1],
      [pairs[1], pairs[1] + 4],
    ];
    if (new Set(links.flat()).size !== 4) return;
    return [4, 4, tiles, links];
  }
  view.creator = {
    control(row, key, label) {
      const i = +key, word = k => label('seal', k);
      if (i < 16) return [word(0) + ' ' + (i + 1) + ' · ' + word(1 + row[2][i])];
      return [word(i - 11) + ' · ' + row[3][i - 16].map(j => j + 1).join(' + ')];
    },
    metric: 'duel',
    height: 320,
    code: s => 'S' + s[2].join('') + s[3].map(pair => pair[0].toString(16)).join(''),
    decode: issue,
    open(code) {
      if (!code) return issue('S303202211201321119');
      if (/^S[0-3]{16}[0-9a-f]{2}$/.test(code)) return issue(code);
    },
    toggle(row, k) {
      k = +k;
      if (k < 16) row[2][k] = (row[2][k] + 1) % 4;
      else {
        const i = k - 16,
          code = this.code(row).split('');
        for (let a = 1; a < 16; a++) {
          code[i + 17] = ((row[3][i][0] + a) % 16).toString(16);
          const next = issue(code.join(''));
          if (next) {
            row[3] = next[3];
            break;
          }
        }
      }
    },
    check(row) {
      let s = start(row),
        l = 0;
      while (!s.end) {
        s = apply(s, rules.hint(s));
        l++;
      }
      return s.end === 1 ? l : 0;
    },
    draw(row) {
      const xy = i => [54 + (i % 4) * 74, 46 + Math.floor(i / 4) * 74];
      return (
        loop(16, i => hit(i, seal(row[2][i], ...xy(i), 1.32))) +
        loop(2, i => {
          const [x, y] = xy(row[3][i][0]),
            link =
              e(-7, 0, 11, 6, N, K, 6) +
              e(7, 0, 11, 6, N, K, 6) +
              e(-7, 0, 11, 6, N, Y, 4) +
              e(7, 0, 11, 6, N, Y, 4);
          return (
            g(x + (i ? 0 : 37), y + (i ? 37 : 0), link, 1, i * 90) +
            hit(16 + i, q(323, 61 + i * 99, 63, 72, W) + g(354, 97 + i * 99, link, 1.27, i * 90))
          );
        })
      );
    },
  };
  Ink.mount(rules, view);
})();
