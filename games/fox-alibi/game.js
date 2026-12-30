(() => {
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
    T: oak,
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
    shade,
    glint,
    star,
    arr,
    animal,
    gear,
    fruit,
    hit,
    heart,
    defs,
  } = Ink;
  const stone = '#ae8c61',
    ivory = '#fff9ed',
    leaf = '#8eac74',
    sea = '#afd6dd',
    cyan = '#417c8a',
    rose = '#c86950';
  const T = (k) => BooplandI18n.t(k);
  const soft = (x, y, w, h, color = ivory, stroke = stone, rx = 12, z = 1.4) =>
    q(x, y + 3, w, h, '#93663b26', rx, N) + q(x, y, w, h, color, rx, stroke, z);
  const pen = (x, y, v, size = 18, col = K) => t(x, y, v, size, col, 650);
  const inert = (s) => '<g pointer-events="none">' + s + '</g>';
  const stitch = (x, y, w, h, col = L) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${col}" stroke-dasharray="3 4" stroke-width="1.1"/>`;
  const sprite = (s, x, y, z = 1, r = 0) => g(x, y, s, z, r);
  const choice = (m, s, txt) => hit(m, s, txt ?? String(m));
  const page = (s) => s;
  const plus = (n) => (n > 0 ? '+' + n : String(n));
  const flat = (xs, fn) => xs.map(fn).join('');
  const clickArt = (s) => '<g class="fresh">' + s + '</g>';

  const fox = (x, y, z = 1, r = 0) =>
    g(
      x,
      y,
      d(
        'M-27 0Q-32 -13 -32 -33Q-17 -28 -12 -21Q-1 -26 13 -20Q23 -31 33 -33Q30 -10 28 1L33 8Q20 23 0 26Q-22 22 -34 7Z',
        '#e79957',
      ) +
        d('M-29 -28L-18 -19 -26 -12ZM29 -28L18 -20 25 -12Z', '#925035') +
        d('M-31 6Q-6 7 0 18Q9 7 31 6Q16 22 0 25Q-17 22 -31 6', '#fff6da', N) +
        e(0, 15, 5, 3.8, K, N) +
        dot(-12, 1, 3.4) +
        dot(12, 1, 3.4) +
        li('M-7 -2l3 -5M7 -2l-3 -5', '#f2bd7c', 2) +
        e(-20, 6, 5, 2, '#ef9a80', N) +
        e(20, 6, 5, 2, '#ef9a80', N),
      z,
      r,
    );
  const tree = (x, y, z = 1, r = 0) =>
    g(
      x,
      y,
      shade(1, 23, 30) +
        d('M-6 24l3 -25h7l3 25Z', '#ba865c') +
        d(
          'M-23 13Q-36 2 -22 -8Q-25 -25 -11 -25Q-3 -44 11 -29Q29 -25 22 -10Q42 7 20 13Q7 18 -3 11Q-8 19 -23 13',
          '#9aba76',
          '#738a56',
        ) +
        d('M-22 -3Q-22 -22 -10 -21Q0 -37 13 -25Q-4 -25 -5 -15Q-19 -16 -22 -3', '#d2d999', N) +
        li('M-13 5q4 -4 7 0m12 -18l3 -3m5 14l5 -1', '#6c9559', 2) +
        li('M-2 18v5', oak, 2),
      z,
      r,
    );

  const target = (x, y, n) => star(x, y, 0.65) + pen(x + 26, y + 6, n, 18, J);
  const pageNote = (v, x = 200, y = 23) => pen(x, y, v, 17, J);
  const fxLine = (x1, y1, x2, y2) => inert(li('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, rose, 4));
  const finish = (view) => Ink.mount(rules, { describe: (n) => (n === -99 ? '×' : String(n)), ...view });
  // Five patrols packed as base-36 masks for passing a hand-written puzzle to a friend.
  const patrol = {
    control(v, key, label) {
      const i = +key;
      if (i < 5) return [BooplandI18n.t('inkMaker.night', { n: i + 1 }), v.active === i];
      const on = !!(v.masks[v.active] & (1 << (i - 5)));
      return [label('tile') + ' ' + (i - 4) + ' · ' + T(on ? 'yes' : 'no'), on];
    },
    metric: 'places',
    height: 332,
    open(code, strict) {
      if (/^F[0-9a-z]{10}$/.test(code)) {
        const masks = code
          .slice(1)
          .match(/../g)
          .map((v) => parseInt(v, 36));
        if (masks.every((m) => m > 0 && m < 511)) return { active: 0, masks };
      }
      if (!strict) return { active: 0, masks: book[0][0].map((a) => a.reduce((m, x) => m | (1 << x), 0)) };
    },
    code(v) {
      return 'F' + v.masks.map((m) => m.toString(36).padStart(2, '0')).join('');
    },
    decode(code) {
      const { masks } = this.open(code);
      let regions = masks.map((n) => Array.from({ length: 9 }, (_, i) => i).filter((i) => (n >> i) & 1));
      let solutions = rules.options(regions, rules.paths(3, 5, -1));
      let par = Math.max(...solutions.map((o) => o.n));
      return [regions, 3, -1, par, Math.max(2, par - 1)];
    },
    check(v) {
      if (v.masks.some((m) => m === 0 || m === 511)) return 0;
      const [regions, w, stone, par] = this.decode(this.code(v));
      return par >= 3 && rules.options(regions, rules.paths(w, 5, stone)).some((o) => o.n < par - 1) ? par : 0;
    },
    toggle(v, k) {
      if (+k < 5) v.active = +k;
      else v.masks[v.active] ^= 1 << (+k - 5);
    },
    draw(v) {
      return (
        loop(5, (j) =>
          choice(
            j,
            g(
              43 + j * 78,
              31,
              soft(-33, -27, 66, 54, j === v.active ? '#ffe298' : W) +
                loop(9, (i) =>
                  q(
                    (i % 3) * 14 - 20,
                    Math.floor(i / 3) * 14 - 20,
                    12,
                    12,
                    (v.masks[j] >> i) & 1 ? rose : '#bfdaa3',
                    3,
                    N,
                  ),
                ),
            ),
          ),
        ) +
        loop(9, (i) =>
          choice(
            i + 5,
            g(
              116 + (i % 3) * 84,
              111 + Math.floor(i / 3) * 84,
              soft(-38, -38, 76, 76, (v.masks[v.active] >> i) & 1 ? '#ffc78e' : '#e7edce') + tree(0, 0, 1),
            ),
          ),
        )
      );
    },
  };
  const berry = (x, y, picked) =>
    g(
      x,
      y,
      c(0, 0, 12, ivory, picked ? J : L, 1.5) +
        (picked
          ? Ink.tick(0, 0, 0.71)
          : c(0, 2, 8, rose, K, 1.2) + li('M0 -3Q-2 -12 7 -10', J, 3) + glint(-4, -1, 0.32)),
    );
  // Key pencil marks by the current answer sheet, not the level. Undo can
  // restore its marks, but a fresh start and replays have clean sheets.
  const refuges = new WeakMap();
  function choose(s, m, a) {
    if (m >= 50) {
      const i = m - 50, marked = refuges.get(s.ans) || [];
      refuges.set(s.ans, marked.includes(i) ? marked.filter((k) => k !== i) : marked.concat(i).slice(-2));
      return { selected: a };
    }
    if (m >= 30) return { selected: m === a ? null : m };
    return a != null ? { selected: null } : { move: m };
  }
  const draw = (s, { tool, focus, fx, selected }) => {
    if (fx) s = fx.state;
    let j = s.ans.length,
      night = j === s.regions.length,
      group = s.regions[j] || [],
      left = rules.avail(s),
      ends = new Set(left.map((p) => p.at(-1))),
      moves = rules.moves(s),
      marked = refuges.get(s.ans) || [];
    const peek = selected != null && selected >= 30 ? selected - 30 : null,
      idx = peek ?? j,
      crossing = group.includes(-1);
    let sp = 95,
      ox = 200 - ((s.w - 1) * sp) / 2;
    const at = (i) => [ox + (i % s.w) * sp, 143 + Math.floor(i / s.w) * sp];
    let art = loop(s.regions.length, (n) => {
      let u = s.regions[n],
        w = 392 / s.regions.length;
      const slice = g(
        4 + w * (n + 0.5),
        33,
        soft(
          -w / 2 + 2,
          -26,
          w - 4,
          53,
          n === peek ? '#bddedf' : n === j ? '#ffe69a' : ivory,
          n === j ? O : stone,
          8,
          n === j ? 2.6 : 1.2,
        ) +
          loop(s.w * 3, (i) =>
            q(
              ((i % s.w) - s.w / 2) * 11 + 1,
              Math.floor(i / s.w) * 12 - 16,
              9,
              10,
              i === s.stone ? K : u.includes(i) ? rose : '#cee0bd',
              2,
              N,
            ),
          ) +
          pen(0, 47, n < j ? (s.ans[n] ? '●' : '○') : u.includes(-1) ? '↔' : n + 1, 18, n < j ? R : J),
      );
      return choice(30 + n, slice, '☾ ' + (n + 1));
    });
    art += loop(s.w * 3, (i) => {
      const [x, y] = at(i),
        path = s.track.indexOf(i),
        lit = (s.regions[idx] || []).includes(i),
        ok = moves.includes(i + 2);
      if (i === s.stone)
        return g(
          x,
          y,
          d('M-33 14Q-26 -20 -8 -22Q18 -24 31 12L15 20H-25Z', '#a2a7a0') + li('M-19 -4l10 -9 11 1', W, 2.7),
        );
      let body = g(
        x,
        y,
        soft(
          -42,
          -42,
          84,
          84,
          lit ? '#ffe1be' : path >= 0 ? '#dbe3a7' : night && ok ? '#fff3b1' : '#edf1d8',
          lit ? R : ok ? J : L,
          24,
          lit || ok ? 2.6 : 1.3,
        ) +
          tree(0, 0, 1.03) +
          (ends.has(i) && (night || ends.size < s.w * 3 - Number(s.stone >= 0))
            ? stitch(-37, -37, 74, 74, J)
            : '') +
          (path >= 0 ? fox(0, 0, 0.87) : '') +
          q(-38, 14, 29, 25, path >= 0 ? J : ivory, 10, L) +
          pen(-24, 33, path >= 0 ? path + 1 : i + 1, 16, path >= 0 ? W : K) +
          (ok ? star(28, -25, 0.57) : '') +
          (s.berries.includes(i) ? berry(-26, -22, path >= 0) : ''),
      );
      if (marked.includes(i)) {
        const { remaining, tally } = rules.refuge(s, left, i, idx);
        const color = remaining ? cyan : R;
        body += g(x, y, soft(-38, 11, 76, 29, ivory, color, 10, 2) +
          pen(0, 32, tally.length ? '●' + tally[0] + ' ○' + tally[1] : '⚑ ' + remaining, 14, color) +
          li('M15 -9V-34', color, 2.5) + d('M15 -34L34 -28L15 -21Z', color, color));
      }
      if (!night && (ends.has(i) || marked.includes(i)))
        return choice(50 + i, body, '⚑ ' + (i + 1));
      return ok ? choice(i + 2, body, i + 1) : body;
    });
    if (s.track.length > 1) art += inert(dash('M' + s.track.map((i) => at(i).join(' ')).join('L'), K, 2.3));
    art +=
      fox(31, 407, 0.59, 6) +
      pen(88, 414, left.length, 19) +
      tree(164, 406, 0.58) +
      pen(228, 413, ends.size + ' ≥ ' + s.min, 18, ends.size < s.min ? R : J) +
      target(325, 406, s.par);
    if (s.goal)
      art += berry(143, 451, false) + pen(211, 458, rules.fruit(s, s.track) + ' / ' + s.goal, 21, J);
    let buttons =
      peek !== null
        ? tool(30 + peek, T('resume'), 'strong')
        : night
          ? ''
          : [1, 0]
              .map((n) => {
                let after = rules.filter(left, group, j, n),
                  count = after.length;
                return count
                  ? tool(
                      n,
                      (n ? '● ' : '○ ') +
                        T(crossing ? (n ? 'cross' : 'stay') : n ? 'yes' : 'no') +
                        ' · ' +
                        count +
                        ' / ' +
                        rules.count(after),
                      n ? 'strong' : '',
                    )
                  : '';
              })
              .join('');
    return {
      art,
      h: s.goal ? 478 : 432,
      count: night ? T('step') + ' ' + s.track.length + '/' + j : '☾ ' + (j + 1) + '/' + s.regions.length,
      buttons,
      note:
        peek !== null
          ? T('viewNight') + ' ' + (peek + 1) + ' / ' + s.regions.length
          : night
            ? T('walk')
            : marked.length
              ? T('watch')
              : T(crossing ? 'trialTip' : 'quick') + ' ' + T('markTree'),
    };
  };
  finish({
    select: choose,
    describe: (n) => Math.floor(n / 10) + ' / ' + (n % 10),
    creator: patrol,
    draw,
    animate: (s, u, m) => {
      if (refuges.has(s.ans)) refuges.set(u.ans, refuges.get(s.ans));
      return [{ state: u, ms: m >= 2 ? 105 : 182 }];
    },
    value: rules.quality,
    result: (s) =>
      T('hide') +
      ' ' +
      rules.count(rules.avail(s)) +
      ' / ★ ' +
      s.par +
      (s.goal ? ' · ' + rules.fruit(s, s.track) + ' / ' + s.goal : ''),
    tutorial: () =>
      g(45, 78, fox(0, 0, 1.05)) +
      arr(103, 72, 0, J, 0.9) +
      loop(3, (j) => tree(161 + 90 * j, 70, 1.12, j ? 8 : -6)) +
      dash('M133 97Q211 136 343 95', rose, 3) +
      Ink.tick(247, 47, 0.91),
  });
})();

