(function () {
  'use strict';
  const r = MatchQuest,
    {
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
      shade,
      glint,
      star,
      arr,
      heart,
      gear,
      defs,
    } = Ink;
  const ink = '#654633',
    gold = '#edb94e',
    teal = '#61958c',
    pale = '#f9e9c7',
    frost = '#b1d4d4';
  const slap = (body) => '<g class="shake">' + body + '</g>';
  const pop = (body) => '<g class="pop">' + body + '</g>';
  const sword = (x, y, z = 1, a = 25) =>
    g(
      x,
      y,
      d('M-6 8L-5 -23L0 -34L6 -22L6 9Z', frost) +
        d('M0 -32L1 7H5L5 -22Z', '#859ea4', N) +
        li('M-3 -19V2', W, 1.6) +
        q(-3.4, 8, 7, 19, '#9e6235', 2) +
        li('M-3 15L3 12M-3 20L3 17', pale, 1.3) +
        c(0, 27, 4, gold) +
        d('M-14 12L-12 6Q-3 9 0 4Q6 9 12 6L14 12Z', gold) +
        c(0, 9, 3.6, R),
      z,
      a,
    );
  function guard(x, y, z = 1, flip = false) {
    return g(
      x,
      y,
      d('M-1 -25Q10 -19 22 -17C24 7 14 18 0 26Q-23 15 -22 -17Q-7 -20 -1 -25Z', '#efbf65') +
        d('M0 -19Q10 -15 17 -13Q18 11 0 20Q-16 9 -16 -13Z', teal) +
        d('M0 -18V19Q-18 7 -15 -13Z', '#d2ede857', N) +
        star(0, -1, 0.72) +
        loop(3, (i) => dot([-18, 18, 0][i], i === 2 ? 22 : -14, 1.2)) +
        li('M-13 -9l2 11m1 4 3 5', W, 1.3),
      z,
      flip ? -15 : 0,
    );
  }
  function dragon(x, y, z, mood = 0, chapter = 0) {
    const skin = ['#b79cbe', '#8cb8aa', '#d89a77', '#aaa4c7', '#83a7bc', '#af83a1'][chapter],
      shadow = '#81577636';
    return g(
      x,
      y,
      shade(-2, 38, 52) +
        d('M-21 15Q-51 -3 -48 -22Q-69 2 -56 23Q-70 23 -69 11Q-81 31 -51 34L-16 33', skin) +
        d('M-26 1Q-40 -25 -59 -16L-50 -4L-63 5Q-46 1 -40 14Z', skin) +
        li('M-51 -10L-33 5L-53 -7', '#855477', 1) +
        e(-8, 17, 30, 23, skin) +
        e(1, 22, 18, 17, '#f5d99d') +
        li('M-10 26h26M-7 31h20', '#cd8e58', 1.3) +
        e(-23, 35, 12, 6, skin) +
        e(13, 35, 12, 6, skin) +
        li('M-28 35v4m5 -4v4M17 35v4M12 35v4') +
        d('M-23 -16Q-42 -29 -47 -10L-32 -3', skin) +
        d('M25 -20Q42 -36 45 -15L30 -7', skin) +
        d('M-24 -19Q-39 -22 -29 -43Q-24 -31 -10 -31M19 -27Q27 -30 31 -43Q40 -22 24 -18', gold) +
        li('M-30 -35l6 5M30 -35l-5 4', '#9b592b', 1.2) +
        d('M-33 -1C-35 -27 -18 -34 2 -32Q30 -33 33 -14Q42 -10 37 4C36 22 -26 26 -33 1Z', skin) +
        d('M-32 -3Q-13 24 37 1Q26 21 0 18Q-29 17 -32 -3', shadow, N) +
        d('M-9 3Q-5 -5 7 0Q24 -5 32 5Q35 17 14 19Q-12 19 -9 3Z', '#f1d7bc', '#93624a', 1.2) +
        dot(6, 4, 1.5) +
        dot(18, 3.5, 1.5) +
        (mood === 2
          ? li('M-15 -12l7 5 -7 4M29 -14l-6 5 5 4', K, 2.3) + li('M5 13q6 -5 12 0')
          : e(-8, -8, 3.1, 4.5, K) +
            dot(-7, -10, 1.1, W) +
            e(26, -9, 2.8, 4, K) +
            dot(27, -11, 1, W) +
            li('M-17 -17l12 5M29 -18l-8 4', K, 2.7) +
            d(
              mood === 1
                ? 'M-1 9Q12 12 25 8Q19 26 1 16Z'
                : 'M-1 10Q13 16 26 8L22 16 18 11Q10 14 5 12L3 17Z',
              mood === 1 ? R : W,
            )) +
        e(-18, 2, 6, 3, '#e89382', N) +
        li('M-21 1l1 -2M-17 2l2 -2', '#bd6d61', 1) +
        d('M-14 -29L-18 -46L-6 -39L0 -53L9 -39L19 -46L15 -29Q1 -25 -14 -29Z', gold) +
        li('M-11 -33H13', '#ab733d') +
        c(1, -36, 3, R) +
        dot(-17, -46, 2, gold) +
        dot(0, -53, 2, gold) +
        dot(19, -46, 2, gold) +
        d('M-28 10Q-36 25 -21 26Q-9 24 -11 15L-17 12', skin) +
        li('M-25 17l3 5M-20 16l3 5') +
        li('M-23 -15q0 -5 8 -9M-9 -25l3 -1', '#fffae7ad', 2.6),
      z,
    );
  }
  function knight(x, y, z, mood = 0) {
    return g(
      x,
      y,
      shade(4, 39, 40) +
        d('M8 5Q33 3 48 35Q25 26 19 35L-8 19Z', '#c5714b') +
        c(24, 26, 9, W) +
        e(-9, 36, 12, 6, '#c68d59') +
        e(13, 36, 12, 6, '#c68d59') +
        d('M-16 0Q-28 37 -2 33Q28 37 16 7Z', teal) +
        li('M-11 30h23', W, 1.2) +
        sword(-37, 6, 1.12, mood === 1 ? -68 : -20) +
        e(-31, 22, 7, 8, W) +
        d('M-20 5Q-5 13 21 5L19 17Q-3 23 -20 13Z', O) +
        g(
          0,
          0,
          loop(2, (i) =>
            g(i ? 12 : -8, -26, e(0, -11, 7, 20, W) + e(-0.5, -12, 3, 14, P, N), 1, i ? 29 : -7),
          ) +
            d('M-27 -4Q-28 -29 -5 -29Q24 -31 26 -7Q32 13 0 14Q-35 12 -27 -4Z', W) +
            (mood === 2
              ? li('M-22 -4l6 4 -5 3M6 -5l-5 4 5 3', K, 2.2)
              : e(-19, -2, 2.3, 3.2, K) + e(1, -2, 2.7, 3.4, K) + dot(1, -3, 1, W)) +
            e(10, 4, 6, 3, P, N) +
            d('M-12 0L-8 0 -10 3Z', K) +
            li('M-10 3q-1 6 -5 3M-10 3q2 5 5 2', K, 1.4) +
            d('M-31 -11Q-26 -36 0 -34Q29 -32 29 -4L18 0Q16 -13 -31 -11Z', teal) +
            d('M-32 -14Q-4 -17 25 -7L24 -2Q1 -11 -33 -9Z', gold) +
            li('M-20 -20q6 -9 15 -9', W, 2.1) +
            li('M4 -32q-6 4 -6 16', '#356358', 1.5) +
            star(10, -21, 0.55),
          1,
          mood === 2 ? 9 : -4,
        ) +
        guard(14, 22, 0.72, true),
      z,
    );
  }
  const bars = [
    [0, -48, 0],
    [24, -24, 90],
    [24, 24, 90],
    [0, 48, 0],
    [-24, 24, 90],
    [-24, -24, 90],
    [0, 0, 0],
  ];
  function matchArea(b, targets) {
    // One move can use the whole digit. Two alternatives are always on
    // opposite sides. Only 8 offers three, including the middle crossbar.
    if (targets.length === 1) return q(-56, -60, 112, 120, 'transparent', 2, N);
    if (!targets.includes(6)) return q(b === 1 ? 0 : -56, -60, 56, 120, 'transparent', 1, N);
    // Split along the diagonals between the lit sticks. The three regions
    // share boundaries without one rectangle swallowing another's corners.
    const regions = {
      1: 'M-3 -60H56V-2H22L-3 -27Z',
      4: 'M3 60H-56V2H-22L3 27Z',
      6: 'M-56 -60H-3V-27L22 -2H56V60H3V27L-22 2H-56Z',
    };
    return d(regions[b], 'transparent', N);
  }
  function stick(active = false) {
    return (
      q(-19, -4, 38, 8, '#733f281a', 4, N) +
      d('M-19 -4L16 -4L18 3L-19 3Z', active ? '#ed8739' : '#e9b66e', active ? '#ac4b26' : '#96653c', 1.3) +
      li('M-17 -2L9 -2', '#ffefbd', 1.3) +
      li('M-12 1h11', '#c28645', 0.8) +
      e(15, -0.3, 6.2, 5.6, active ? '#e65b25' : '#bb5134', '#893b21', 1.1) +
      li('M14 -3l2 .3', '#ffc68a', 1.4)
    );
  }
  function digit(n, active = [], from = -1, to = -1) {
    return bars
      .map(([x, y, a], j) => {
        const on = r.masks[n] & (1 << j),
          hot = active.includes(j);
        return g(
          x,
          y,
          (hot
            ? q(-23, -10, 47, 20, on ? '#ffda87' : '#c6e0bc', 10, on ? '#dd8734' : '#4e8158', 1.5)
            : '') +
            (on
              ? stick(hot || j === to)
              : j === from
                ? dash('M-18 0h35', R, 3)
                : hot
                  ? dash('M-17 0h35', J, 3) + li('M0 -6v12M-6 0H6', J, 2)
                  : q(-20, -3, 40, 6, '#e9dfce', 3, N)),
          1,
          a,
        );
      })
      .join('');
  }
  const symbol = (col, x, y, z) =>
    col === 0 ? dragon(x + 3, y + 2, z * 0.55) : col === 1 ? guard(x, y, z) : sword(x, y, z);
  const cols = ['bite', 'shield', 'blade'];
  const px = (i) => 68 + 124 * i,
    cy = 237;
  const token = (m, body, label) =>
    `<g data-pick="${m}" role="button" aria-label="${label}" tabindex="0">${body}</g>`;
  const box = (x, y, v, k) =>
    g(x, y, q(-32, -14, 64, 28, '#fff8e9', 13, k, 1.3) + heart(-15, 0, 0.64) + t(9, 6, v, 17, k));
  function arena(s, mood = 0, x = 0) {
    return (
      g(68, 78, dragon(0, 0, 0.95, mood === 1 ? 1 : mood === 2 ? 2 : 0, x)) +
      knight(314, 80, 0.99, mood === 1 ? 2 : mood === 2 ? 1 : 0) +
      box(142, 25, s.foe, R) +
      box(241, 25, s.hp, J)
    );
  }
  function intent(n) {
    const k = r.intent(n);
    if (k.mirror) return (n % 10) + ' ⇄';
    return k.double
      ? (n % 10) + '×2'
      : k.armor
        ? (n % 10) + ' / −2'
        : k.lock >= 0
          ? (n % 10) + ' ◈'
          : k.exact
            ? (n % 10) + ' ='
            : String(n);
  }
  function paint(s, p, tr, i, mood = 0) {
    if (p?.test != null) {
      const future = r.play(s, p.test);
      const sample = paint(future, p.tryPick, tr, i);
      const m = p.tryPick?.m;
      return {
        ...sample,
        cue: '↳ ' + tr('drill') + (m == null ? '' : ' · ' + sample.cue),
        actions: m == null
          ? [...sample.actions, ['undrill', '↩', false, false, tr('now')]]
          : [['clear',tr('clear')],['undrill',tr('now'),true]],
      };
    }
    const x = s.relay ? (s.phase ? 1 : 5) : i < 0 ? 0 : Math.floor((i % 72) / 12),
      last = s.end ? s.row[4 + Math.max(0, s.turn - 1)] : s.row[s.turn + 4],
      rule = r.intent(last);
    const initial = s.end ? [s.last ?? last % 10, s.shield, s.sword] : r.values(s),
      opts = r.options(s);
    const choice = opts.find((o) => o.m === p?.m),
      vals = choice?.values || initial;
    const src = p?.src ?? -1,
      dst = choice ? r.decode(choice.m)[1] : -1;
    const after = choice ? r.play(s, choice.m) : null;
    const shown = vals.slice();
    if (!choice && src >= 0) {
      const i = Math.floor(src / 7);
      shown[i] = r.masks.indexOf(r.masks[vals[i]] ^ (1 << (src % 7)));
    }
    const hot = [
      ...new Set(
        opts.filter((o) => src < 0 || r.decode(o.m)[0] === src).map((o) => r.decode(o.m)[src < 0 ? 0 : 1]),
      ),
    ];
    const atk = vals[0] * (rule.double ? 2 : 1),
      lost = Math.max(0, atk - vals[1]),
      strike = Math.max(0, vals[2] - rule.armor);
    let body =
      defs +
      arena(s, mood, x) +
      g(
        191,
        71,
        mood === 1
          ? slap(li('M-55 -6L45 2M-49 1L36 9', R, 3) + glint(54, 3, 1.3))
          : mood === 2
            ? slap(li('M55 -6L-45 2M49 1L-36 9', J, 3) + glint(-54, 3, 1.3))
            : arr(-12, -9, 0, R, 0.7) +
              t(24, -3, rule.double ? vals[0] + '×2' : atk, 18, R) +
              arr(19, 19, 180, J, 0.7) +
              t(-14, 25, rule.armor ? vals[2] + '−2' : strike, 17, J),
      );
    body += loop(3, (col) => {
      const bar = src >= 0 && Math.floor(src / 7) === col ? src % 7 : -1;
      const dest = dst >= 0 && Math.floor(dst / 7) === col ? dst % 7 : -1;
      const targets = hot.filter((b) => Math.floor(b / 7) === col).map((b) => b % 7);
      const locked = rule.lock === col;
      const selected = bar >= 0 || dest >= 0;
      const paper =
        q(
          -58,
          -103,
          116,
          191,
          selected ? '#fff0c9' : locked ? '#e6e4d7' : '#fffaf0',
          14,
          selected ? O : L,
          selected ? 2.3 : 1.35,
        ) +
        symbol(col, -35, -80, 0.53) +
        t(12, -75, tr(cols[col]), tr(cols[col]).length > 8 ? 12 : 14, col ? J : R) +
        (locked
          ? q(-9, 63, 18, 14, T, 3) + li('M-6 63v-3a6 6 0 0 1 12 0v3')
          : t(0, 77, initial[col] + (selected ? ' → ' + shown[col] : ''), 17, col ? J : R));
      const pieces = digit(shown[col], choice ? [] : targets, bar, dest);
      const landing =
        src < 0 && !choice
          ? opts
              .filter((o) => Math.floor(r.decode(o.m)[1] / 7) === col)
              .map((o) => r.decode(o.m)[1] % 7)
              .filter((b, j, v) => v.indexOf(b) === j)
              .map((b) =>
                g(
                  bars[b][0],
                  bars[b][1],
                  '<g data-drop="' +
                    (7 * col + b) +
                    '">' +
                    q(-23, -20, 46, 40, 'transparent', 2, N) +
                    '</g>',
                ),
              )
              .join('')
          : '';
      const layer =
        choice || !targets.length
          ? ''
          : targets
              .map((b) => {
                return token(
                  b + col * 7,
                  matchArea(b, targets),
                  tr(cols[col]) +
                    ' ' +
                    initial[col] +
                    ' → ' +
                    r.masks.indexOf(r.masks[initial[col]] ^ (1 << b)),
                );
              })
              .join('');
      return g(px(col), cy, paper + pieces + layer + landing);
    });
    const relay = s.relay && !s.phase;
    // Both strips are visible before the hand-off. Highlight only the live beat.
    let next = relay ? s.row.slice(4).concat(s.relay[1].slice(1)) : s.row.slice(4),
      offset = relay ? 40 : 192 - (next.length - 1) * 30;
    if (s.relay) {
      body += g(190, 116, q(-22, -12, 44, 23, '#f7ead0', 8, L, 1.1) + t(0, 5, s.phase ? 'II' : 'I', 15, J));
      if (relay)
        body +=
          dash('M192 331v62') +
          g(94, 335, t(0, 5, 'I', 15, R)) +
          g(286, 335, t(-23, 5, 'II', 15, J) + heart(-1, 0, 0.54) + t(17, 5, s.relay[1][0], 14, J));
    }
    body += next
      .map((n, j) =>
        g(
          offset + j * (relay ? 56 : 60) + (relay && j >= 3 ? 24 : 0),
          relay ? 366 : 362,
          q(
            -27,
            -19,
            54,
            38,
            j === s.turn ? '#fde5c6' : '#fff9ec',
            10,
            j === s.turn ? O : L,
            j === s.turn ? 2 : 1.2,
          ) +
            (r.intent(n).lock >= 0
              ? t(-11, 6, n % 10, 17, j === s.turn ? R : K) +
                symbol(r.intent(n).lock, 10, 0, 0.46) +
                dot(20, 11, 3, O)
              : t(0, 6, intent(n), intent(n).length > 4 ? 13 : 17, j === s.turn ? R : K)) +
            (j < s.turn ? li('M-20 13L20 -13', J, 2) : '') +
            (j === s.turn ? d('M-5 24H5L0 18Z', O, O) : ''),
        ),
      )
      .join('');
    const special = rule.mirror ? 'mirror' : rule.double
      ? 'double'
      : rule.exact
        ? 'exact'
        : rule.armor
          ? 'armor'
          : rule.lock >= 0
            ? 'lock'
            : 'first';
    const cue = choice
      ? tr('preview', { d: Math.min(s.hp, lost), a: s.hp > lost ? strike : 0 }) +
        (rule.mirror && !after.end ? ' · ⇄ ' + tr('blade') + ' ' + after.sword : '')
      : tr(special);
    const labels = hot.map((k, i) => {
      const col = Math.floor(k / 7);
      const v = r.masks.indexOf(r.masks[initial[col]] ^ (1 << (k % 7)));
      return [
        'key' + (i + 1),
        '<span class="change"><svg viewBox="-37 -33 70 66">' +
          symbol(col, 0, 0, 0.95) +
          '</svg><span>' +
          initial[col] +
          '→' +
          v +
          '</span></span>',
        false,
        false,
        tr(cols[col]) + ' ' + initial[col] + ' → ' + v,
      ];
    });
    const note =
      choice && after.error
        ? tr(after.error)
        : choice
          ? (s.phase === 0 && after.phase === 1 ? 'II · ' : '') +
            tr('remain', { b: after.shield, h: after.hp, f: after.foe })
          : tr(src < 0 ? 'takeStick' : 'place');
    return {
      body,
      cue,
      note,
      warn: after?.end < 0,
      actions: choice
        ? [
            ['clear', tr('clear')],
            ...(!after.end ? [['drill', tr('drill')]] : []),
            ['fight', tr('fight'), true],
          ]
        : labels.concat(src >= 0 ? [['clear', '×']] : []),
    };
  }
  function select(s, p, k, to) {
    if (p?.test != null) {
      if (k === 'undrill') return { pick: suggest(p.test) };
      if (k === 'fight' || k === 'drill') return null;
      const next = select(r.play(s, p.test), p.tryPick, k, to);
      return next && { pick: { ...p, tryPick: next.pick } };
    }
    if (k === 'drill' && p?.m != null && !r.play(s,p.m).end) return { pick: { test: p.m } };
    if (k === 'clear') return {};
    if (k === 'fight') return { m: p?.m };
    const opts = r.options(s),
      sources = [...new Set(opts.map((o) => r.decode(o.m)[0]))];
    if (k === 'select' || (k === 'key1' && !p)) k = String(sources[0]);
    else if (k.startsWith('key')) {
      const choices =
        p?.src != null
          ? opts.filter((o) => r.decode(o.m)[0] === p.src).map((o) => r.decode(o.m)[1])
          : sources;
      k = String(choices[+k.slice(3) - 1]);
    }
    if (!/^\d+$/.test(k)) return null;
    if (p?.src != null) {
      const m = r.encode(p.src, +k);
      return opts.some((o) => o.m === m) ? { pick: suggest(m) } : null;
    }
    if (!sources.includes(+k)) return null;
    if (to != null) {
      const moving = r.encode(+k, +to);
      if (opts.some((o) => o.m === moving)) return { pick: suggest(moving) };
      const targets = opts.filter(
        (o) => r.decode(o.m)[0] === +k && Math.floor(r.decode(o.m)[1] / 7) === Math.floor(+to / 7),
      );
      if (targets.length === 1) return { pick: suggest(targets[0].m) };
    }
    return { pick: { src: +k } };
  }
  function suggest(m) {
    return { src: r.decode(m)[0], m };
  }
  function beats(s, m, a, tr) {
    const pick = suggest(m);
    const [u, v] = r
      .decode(m)
      .map((bar) => [px(Math.floor(bar / 7)) + bars[bar % 7][0], cy + bars[bar % 7][1], bars[bar % 7][2]]);
    const flight = `<g><animateMotion path="M${u[0]} ${u[1]} Q192 64 ${v[0]} ${v[1]}" dur=".24s" fill="freeze"/><g><animateTransform attributeName="transform" type="rotate" from="${u[2]}" to="${v[2]}" dur=".24s" fill="freeze"/>${stick(true)}</g></g>`;
    return [
      [paint(s, { src: pick.src }, tr, bookIndex(s)).body + flight, 240],
      [paint(s, pick, tr, bookIndex(s), 1).body, 230],
      ...(a.hp ? [[paint({ ...s, hp: a.hp }, pick, tr, bookIndex(s), 2).body, 240]] : []),
      ...(s.phase === 0 && a.phase === 1
        ? [[paint(a, null, tr, -1).body + pop(glint(113, 85) + glint(23, 21) + star(127, 113, 0.8)), 300]]
        : []),
    ];
  }
  function bookIndex(s) {
    return BattleBook.findIndex((o) => o[0] === s.row);
  }
  function guide(tr, art) {
    return (
      art(
        dragon(60, 78, 0.7) +
          g(166, 66, digit(9, [5])) +
          arr(217, 66) +
          g(278, 66, digit(1, [0])) +
          sword(337, 71, 0.88),
        '0 0 384 130',
      ) + ['steps', 'sample', 'more', 'drillRule'].map((k) => '<p>' + tr(k) + '</p>').join('')
    );
  }
  function outcome(s, ok) {
    return (
      arena(
        s,
        ok ? 2 : 1,
        s.relay ? (s.phase ? 1 : 5) : Math.max(0, Math.floor((bookIndex(s) % 72) / 12)),
      ) + g(192, 80, ok ? star(0, 0, 2.2) : guard(0, 0, 1))
    );
  }
  const goal = (s, n, tr) =>
    tr('goal', { h: s.hp, p: Math.floor(n / 100), m: r.elapsed(s), u: r.budget(s) - (n % 100) });
  const drag = (x, y) => g(x, y - 24, stick(true), 1.18, -16, 0.95);
  function fields(row, tr) {
    const part = (i, name, list, start = 0) => ({
      name,
      list,
      at: row[i] - start,
      set: (a, j) => (a[i] = j + start),
    });
    const list = (n) => Array.from({ length: n }, (_, i) => i);
    const pieces = [
      part(
        0,
        '♥ · ' + tr('you'),
        list(9).map((i) => i + 1),
        1,
      ),
      part(
        1,
        '♥ · ' + tr('foe'),
        list(54).map((i) => i + 1),
        1,
      ),
      part(2, tr('shield'), list(10)),
      part(3, tr('blade'), list(10)),
    ];
    const attacks = list(80).map((i) => {
      const u = r.intent(i);
      if (u.mirror) return intent(i) + ' ' + tr('mirror');
      return u.lock < 0 ? intent(i) : (i % 10) + ' ◈ ' + tr(cols[u.lock]);
    });
    return pieces.concat(row.slice(4).map((_, j) => part(j + 4, tr('bite') + ' ' + (j + 1), attacks)));
  }

  const badge = () =>
    dragon(62, 56, 0.78, 2, 5) +
    arr(114, 51) +
    heart(154, 51, 0.8) +
    guard(191, 51, 0.8) +
    sword(226, 51, 0.8) +
    arr(263, 51) +
    dragon(333, 56, 0.85, 1, 1);
  openJournal(r, { badge, fields, tag: 'm', drag, select, paint, suggest, beats, guide, outcome, goal });
})();
