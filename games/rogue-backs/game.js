(function () {
  'use strict';
  const r = RogueBacks,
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
  const wood = '#c68151',
    pale = '#f6d69d',
    teal = '#61958c',
    steel = '#99b9bb',
    moss = '#a1bd7d';

  const gloss = li('M-13 -8q3 -6 9 -7', '#fff5d5ac', 2.5);
  function eyes(y, sad) {
    return g(
      0,
      y,
      loop(2, (i) =>
        g(
          i ? 8 : -9,
          0,
          sad ? li('M-3 -3l4 3 -4 3', K, 2.5) : e(0, 0, 2.3, 3.3, K, N) + dot(0, -1, 1, W),
          i ? '-1 1' : 1,
        ),
      ) +
        e(-14, 3, 4, 2, P, N) +
        e(14, 3, 4, 2, P, N) +
        li(sad ? 'M-3 6q3 -4 6 0' : 'M-3 4q3 4 6 0'),
    );
  }
  function beast(x, y, k, z = 1, sad = false) {
    const kind = r.front(k);
    const base = shade(0, 23, 26) + e(-12, 19, 7, 5, wood) + e(12, 19, 7, 5, wood);
    let body;
    if (kind === 0)
      body =
        d('M-22 6Q-24 -7 -3 -20L0 -25L5 -20C33 -2 26 21 1 20Q-22 20 -22 6Z', wood) +
        d('M-20 9Q0 4 21 8Q18 20 0 20Q-16 20 -20 9', pale, N) +
        li('M-14 8l1 7M-8 9l3 8M11 10l-1 6', '#ad683a', 1.2) +
        eyes(0, sad) +
        li('M0 -22Q-3 -32 7 -33Q14 -33 14 -28', K, 3.3) +
        glint(15, -28, 0.68) +
        li('M20 -34l3 -4M22 -27l5 -2', O, 2) +
        li('M-16 -5l8 -7', '#ffedc2', 2.7);
    else if (kind === 1)
      body =
        d('M-19 11Q-25 -15 1 -16Q25 -15 19 11L13 19H-11Z', '#90ae8a') +
        d('M-17 -12L-26 -26Q-13 -22 -9 -15M12 -16L24 -26Q24 -15 18 -11', Y) +
        d('M-24 -5Q-19 -22 -1 -21Q18 -23 24 -5Z', steel) +
        q(-24, -10, 48, 9, teal, 3) +
        dot(-19, -6, 1.8, Y) +
        dot(20, -6, 1.8, Y) +
        li('M-15 -13q5 -6 11 -5', W, 2.1) +
        eyes(5, sad) +
        g(15, 13, d('M0 -10L12 -6Q13 6 0 14Q-12 6 -11 -7Z', steel) + star(0, 1, 0.43), 1.06, 10);
    else if (kind === 2)
      body =
        d('M0 -16Q-21 -12 -21 3Q-21 20 -2 20Q23 21 21 0Q15 -17 0 -16Z', moss) +
        li('M1 -12L0 -23', J, 2.4) +
        d('M0 -19Q0 -33 18 -30Q16 -17 0 -19M0 -20Q-3 -32 -17 -27Q-17 -16 0 -20', teal) +
        gloss +
        eyes(2, sad);
    else if (kind === 3)
      body =
        d(
          'M-21 12L-28 2L-21 0L-27 -11L-15 -9L-14 -22L-7 -18L-1 -28L6 -16L14 -22L16 -9L28 -11L21 0L26 6L17 14Q0 25 -21 12Z',
          '#dc8466',
        ) +
        e(0, 4, 18, 14, '#fac49b', '#ba7442', 1.2) +
        eyes(3, sad) +
        li('M-14 -10l6 4M14 -10l-7 4', K, 2);
    else
      body =
        d('M-17 18L-24 4L-20 -17L-2 -24L16 -19L23 -4L19 16L8 21Z', '#b1a6bf') +
        d('M-17 -14L-9 -6L10 -7L16 -17L-2 -23Z', '#d5cbd8', N) +
        d('M15 -15L9 -7L14 13L1 20L17 16L22 -3Z', '#917e9966', N) +
        li('M-19 -15L-10 -6M-9 -6L-10 -2M-10 -7L10 -7L15 -14M11 11L17 14M-14 11L-18 14', '#816e83', 1.15) +
        gloss +
        eyes(4, sad) +
        d('M-14 -17L-16 -31L-7 -27L-2 -35L5 -27L13 -30L10 -19Z', Y) +
        dot(-2, -26, 3, R);
    return g(x, y, base + body, z);
  }
  function pebble(x, y, z = 1) {
    return g(
      x,
      y,
      d('M-15 4Q-12 -10 0 -10Q14 -10 16 3Q12 11 -4 10Q-17 9 -15 4Z', '#9fa8a9') +
        li('M-10 2q3 -7 11 -8', W, 2) +
        dot(6, 3, 1.4) +
        dot(10, 1, 1),
      z,
    );
  }
  function mouse(x, y, z = 1, shoot = false) {
    return g(
      x,
      y,
      shade(0, 34, 33) +
        li('M-11 22Q-39 31 -42 14Q-43 2 -35 7', K, 4.1) +
        li('M-11 22Q-39 31 -42 14Q-43 2 -35 7', P, 2) +
        e(-7, 31, 11, 5, wood) +
        e(13, 31, 10, 5, wood) +
        d('M-11 4Q-26 32 -1 30Q24 33 16 10Z', teal) +
        li('M-9 26h16', W, 1.4) +
        e(-15, -18, 14, 15, T) +
        e(-15, -18, 9, 10, P) +
        e(15, -19, 13, 13, T) +
        e(15, -19, 9, 8, P) +
        d('M-24 -2C-19 -27 10 -27 18 -14L29 0Q22 17 -4 16Q-25 17 -24 -2Z', '#e8b578') +
        d('M-9 8Q0 -2 27 0Q20 16 0 15L-6 14Z', '#fff2ce', N) +
        dot(26, -2, 3) +
        e(6, -5, 2.7, 3.7, K) +
        dot(7, -6, 1, W) +
        dot(19, -6, 2.3) +
        e(-3, 2, 6, 3, P, N) +
        li('M13 6q4 5 7 0M0 4l-17 -1M1 7l-14 2', K, 1.2) +
        d('M-24 -6Q-23 -26 -6 -25Q9 -24 16 -13L25 -11Q20 -7 7 -9Q-7 -14 -24 -6Z', teal) +
        li('M-15 -16Q-6 -24 3 -19', '#e5eecb', 2) +
        star(-7, -14, 0.39) +
        d('M-13 11Q4 20 14 12L12 19Q-4 24 -14 16L-25 22L-23 14Z', '#c2613e') +
        e(-9, 22, 7, 6, T) +
        e(18, 18, 6, 7, T) +
        g(
          22,
          20,
          li('M0 8V-10L-8 -25M0 -10L10 -25', K, 6) +
            li('M0 8V-10L-8 -25M0 -10L10 -25', T, 3) +
            li(shoot ? 'M-8 -25l16 -2 2 2' : 'M-8 -25L-28 -8L10 -25', R, 1.8) +
            (shoot ? '' : pebble(-28, -8, 0.44)),
          0.92,
          shoot ? 43 : 17,
        ),
      z,
    );
  }
  const effects = ['4 →', '← 4', '1 × ∞', '2 + 2', '⇄ 2', '5 ↑'];
  function face(x, y, v, z = 1) {
    const fig = [
      () => gear(0, 0, 0, 0.8),
      () =>
        g(
          0,
          0,
          li('M-17 13L16 -14', K, 4) +
            li('M-17 13L16 -14', T, 2.4) +
            d('M6 -15L21 -18L16 -4Z', steel) +
            d('M-13 3L-23 12L-19 16L-14 19L-4 10L-13 10Z', R),
        ),
      () => loop(3, (i) => g(i * 13 - 13, 1, li('M-8 -14L6 11', K, 3.3) + d('M-2 10L10 17L10 4Z', teal))),
      () => gear(-9, 1, 2, 0.61) + gear(10, -1, 2, 0.61),
      () => arr(0, -8, 0, R) + arr(0, 8, 180, J),
      () =>
        g(
          0,
          0,
          d('M-18 -4L-8 -5L-2 -20L4 -11L16 -15L10 -3L19 4L5 7L2 19L-6 9L-16 12L-12 2Z', Y) +
            star(0, 0, 0.45, W),
        ),
    ];
    return g(x, y, fig[v](), z);
  }
  function card(x, y, id, z = 1, on = false, link = false) {
    const v = r.front(id),
      a = r.back(id);
    return g(
      x,
      y,
      q(-32, -60, 66, 127, '#dbc8a1', 9, N) +
        q(-33, -64, 66, 128, on ? '#fff0c4' : W, 9, on ? J : '#ba9066', on ? 2.7 : 1.6) +
        q(-28, -59, 56, 55, ['#f6ddc1', '#d1e4de', '#e4ecd6', '#f3dbb8', '#dcd5e7', '#ffe6b8'][v], 6, N) +
        face(0, -39, v, 0.9) +
        t(0, -10, effects[v], 15, K) +
        dash('M-27 1H27', L, 1.2) +
        (link ? q(-30, 5, 60, 56, '#d5eacc', 6, J, 1.5) : '') +
        beast(-3, 35, r.spawn(a), 0.78) +
        c(18, 48, 10, W, R, 1.4) +
        t(18, 53, r.life[a], 14, R),
      z,
    );
  }

  const token = (k, body, label) =>
    `<g data-pick="${k}" role="button" aria-label="${label}" tabindex="0">${body}</g>`;
  const hp = (x, y, n) => g(x, y, heart(-10, -2, 0.64) + t(9, 4, n, 16, R));
  const pitch = (s, tr, shot = false, land = false, focus = []) => {
    const count = s.queue.length,
      gap = Math.min(83, 270 / Math.max(1, count)),
      z = Math.min(1.22, gap / 61);
    return (
      mouse(49, 77, 0.96, shot) +
      hp(45, 25, s.hp) +
      (s.queue.length ? arr(94, 74, 0, shot ? O : J, 0.57) : '') +
      s.queue
        .map((id, i) => {
          const x = 111 + gap * (i + 0.5);
          const art =
            (focus.includes(i) ? e(0, 6, 30, 34, '#f6d79569', O) : '') +
            beast(0, 0, id, z, shot && i === 0) +
            hp(0, 46, r.back(id)) +
            (r.front(id) === 3 ? t(17, -27, '×2', 14, R) : '');
          return g(x, 73, land ? '<g class="pop">' + art + '</g>' : art);
        })
        .join('') +
      g(240, 19, t(0, 5, tr('wave') + ' ' + (s.turn + 1) + ' / ' + s.rounds, 16, J)) +
      (shot ? pebble(114, 70, 0.63) : '')
    );
  };
  const summoned = m => m === r.RUSH || m === r.FLANK;
  function suggest(m) {
    return m >= r.SWAP ? { link: true, id: (m - r.SWAP) >> 3, m } : { m };
  }
  function targets(s, m) {
    if (!s.queue.length || summoned(m) || m >= r.BELL || m == null) return [];
    if (m === r.ROCK) return [0];
    const type = r.front(s.hand[m]);
    return [
      [0],
      [s.queue.length - 1],
      s.queue.map((_, j) => j),
      [0, 1],
      [s.queue.length - 1],
      [s.queue.map(r.back).indexOf(Math.max(...s.queue.map(r.back)))],
    ][type].filter((j) => j < s.queue.length);
  }
  function paint(s, p, tr, i, fx = '') {
    const m = p?.m,
      link = p?.link,
      hand = s.hand,
      available = r.moves(s),
      active = available.includes(m),
      next = s.next.slice(),
      canSwap = available.some((x) => x >= r.SWAP);
    if (active && m < r.FLANK) next.push(r.spawn(r.back(hand[m])));
    const preview = active ? r.play(s, m) : null;
    let body =
      defs +
      pitch(s, tr, fx === 'rock', fx === 'enter', active ? targets(s, m) : []) +
      dash('M8 140H375', L, 1.35);

    body += g(
      65,
      194,
      t(0, -27, tr('nextWave'), 14, J) +
        t(0, 18, (s.turn + 1 < s.rounds ? s.turn + 2 : '—') + ' / ' + s.rounds, 20, K),
    );
    body += loop(2, (j) => {
      const id = next[j];
      return g(
        166 + j * 72,
        193,
        q(
          -31,
          -37,
          62,
          73,
          id ? '#fff8e9' : '#f8eed6',
          11,
          next.length > s.next.length && j === s.next.length ? O : L,
          1.5,
        ) +
          (id
            ? beast(-4, -2, id, 0.84) + c(17, 20, 10, W, R) + t(17, 25, r.back(id), 14, R)
            : t(0, 7, j + 1, 19, '#ab8862')),
      );
    });
    const canRush = available.includes(r.RUSH);
    if (s.rush) {
      // The empty slot still counts against this turn's limit after a rush.
      body += g(112, 195, arr(0, 0, -90, canRush ? R : L, 0.6));
      if (canRush)
        body += token(
          'rush',
          q(132, 154, 68, 79, 'transparent', 11, summoned(m) ? J : O, 3) +
            g(167, 155, q(-21, -11, 42, 22, '#fce3a0', 9, O, 1.2) + arr(0, 0, -90, J, 0.49)),
          tr('rush'),
        );
    } else {
      body += arr(115, 192, 0, J, 0.63);
      if (s.played > s.next.length && next.length < 2)
        body += g(238, 193, q(-29, -33, 58, 66, '#f8eed6', 10, N) + li('M-22 23L22 -23', L, 3));
    }
    body += token(
      'rock',
      g(
        331,
        194,
        q(-37, -37, 74, 73, m === 8 ? '#ffebb5' : W, 15, m === 8 ? J : L, m === 8 ? 2.2 : 1.2) +
          pebble(-7, -9, 0.94) +
          t(17, -4, '1', 15) +
          t(0, 22, tr('rock'), 14, J) +
          (!s.rock ? li('M-28 25L29 -26', R, 3) : ''),
        1,
        0,
        available.includes(r.ROCK) ? 1 : 0.44,
      ),
      tr('rock'),
    );
    const step = Math.min(94, 372 / hand.length);
    body += hand
      .map((id, j) => {
        const x = 192 + (j - (hand.length - 1) * 0.5) * step;
        if (id < 0)
          return g(
            x,
            320,
            dash(
              'M-24 -55H25Q32 -55 32 -45V49Q32 62 26 62H-25Q-32 62 -32 56V-48Q-32 -55 -24 -55',
              L,
              1.25,
            ) + t(0, 8, '✓', 20, G),
          );
        const chosen = link
          ? p.id === j || (active && ((m - r.SWAP) % 8 === j || (m - r.SWAP) >> 3 === j))
          : j === m;
        const shown = link && active ? preview.hand[j] : id;
        const label = tr('f' + r.front(shown)) + ' · ' + tr('b' + r.back(shown));
        return token(
          'card' + j,
          g(
            x,
            chosen ? 309 : 323,
            card(0, 0, shown, step > 90 ? 1.1 : 1, chosen, link && chosen),
            1,
            0,
            available.includes(j) || link ? 1 : 0.74,
          ),
          label,
        );
      })
      .join('');
    if (fx === 'rock' && s.queue.length && r.front(s.queue[0]) === 0)
      body += g(
        111 + Math.min(83, 270 / s.queue.length) / 2,
        71,
        '<g class="pop">' +
          glint(0, 0, 1.6) +
          loop(6, (j) => g(0, 0, li('M0 -30L0 -40', O, 3), 1, j * 60)) +
          '</g>',
      );
    let cue = s.queue.length ? tr('damage', { n: r.damage(s.queue) }) : tr('go'),
      note = tr(
        i === 0 && !s.turn
          ? 'opening'
          : s.turn + 1 === s.rounds
            ? 'last'
            : s.played === 2
              ? 'full'
              : 'pickCard',
      );
    let actions = [
      ['rock', tr('rock'), false, !available.includes(8)],
      ['bell', tr('bell'), !s.queue.length, !available.includes(9)],
    ];
    if (canSwap) actions.push(['swap']);
    if (canRush) actions.push(['rush', tr('rush'), true]);
    if (!s.queue.length) note = tr('previewBack');
    else if (available.length === 1 && available[0] === 8) note = tr('last');
    if (s.rush) note = tr(canRush ? 'rushNow' : 'rushWait');
    if (s.flank && s.rush && (!canRush || available.includes(r.FLANK))) note = tr('flankWait');
    if (link) {
      cue = tr('swap');
      note = tr(p.id == null ? 'pair' : 'pair2');
      actions = [['clear'], ['confirm', tr('swap'), true, !active]];
      if (active) note = tr('paired', { i: p.id + 1, j: ((m - 10) % 8) + 1 });
    } else if (summoned(m)) {
      const middle = m === r.FLANK;
      const label = tr(middle ? 'flank' : 'rush');
      cue = label + ' · ' + tr('b' + r.front(s.next[0]));
      note = tr(middle ? 'flankNow' : 'rushNow');
      actions = [['clear'], ['inspect']];
      if (available.includes(r.FLANK)) actions.push(['position', middle ? tr('rush') + ' 1' : tr('flank')]);
      actions.push(['confirm', label, true, !active]);
      const gap = Math.min(83, 270 / s.queue.length);
      body += g(111 + (middle ? gap : 0), 108,
        q(-13, -3, 26, 25, '#f6c261', 7, O) + t(0, 15, middle ? 2 : 1, 16, K) + arr(0,-13,-90,J,0.55));

    } else if (m != null) {
      const name =
        m === r.ROCK
          ? 'rockInfo'
          : m === r.BELL
            ? s.queue.length
              ? 'damage'
              : 'go'
            : 'f' + r.front(hand[m]);
      cue = tr(name, { n: r.damage(s.queue) });
      if (m < 8) note = tr('owed') + ' · ' + tr('b' + r.back(hand[m]));
      else note = tr(m === r.ROCK ? 'rockHelp' : 'previewBack');
      if (!active) note = tr('full');
      if (preview?.error) note = tr(preview.error);
      actions = [
        ['clear'],
        ...(active ? [['inspect']] : []),
        ['confirm', tr(m === r.ROCK ? 'rock' : m === r.BELL ? 'bell' : 'use'), true, !active],
      ];
    }
    if (m == null && hand.length >= 4 && hand.some((v) => v >= 0)) actions.push(['fan']);
    return { body, cue, note, actions, warn: !!preview?.error };
  }
  function select(s, p, k, to) {
    const moves = r.moves(s);
    if (k === 'clear') return {};
    if (k === 'confirm') return { m: p?.m };
    if (k === 'swap') return { pick: { link: true } };
    if (k === 'position' && moves.includes(r.FLANK))
      return { pick: suggest(p?.m === r.FLANK ? r.RUSH : r.FLANK) };
    if (k === 'key6' && moves.includes(r.FLANK))
      return p?.m === r.FLANK ? { m: r.FLANK } : { pick: suggest(r.FLANK) };
    if ((k === 'rush' || k === 'key7') && moves.includes(r.RUSH))
      return p?.m === r.RUSH ? { m: r.RUSH } : { pick: suggest(r.RUSH) };
    if (k === 'rock' || k === 'bell') {
      const m = k === 'rock' ? 8 : 9;
      if (!moves.includes(m)) return null;
      return { m };
    }
    if (k.startsWith('key')) k = 'card' + (+k[3] - 1);
    if (!k.startsWith('card')) return null;
    const id = +k[4];
    if (!(s.hand[id] >= 0)) return null;
    if (p?.link || (to?.startsWith('card') && s.swaps)) {
      if ((p?.id == null && !to) || p?.id === id) return { pick: { link: true, id } };
      const other = to?.startsWith('card') ? +to[4] : p.id;
      const m = 10 + 8 * Math.min(id, other) + Math.max(id, other);
      return moves.includes(m) ? { pick: suggest(m) } : { pick: { link: true, id }, tip: 'same' };
    }
    if (p?.m === id && moves.includes(id)) return { m: id };
    return { pick: { m: id } };
  }
  function beats(s, m, a, tr) {
    const gap = Math.min(83, 270 / Math.max(1, s.queue.length));
    const hit = (j) => 111 + gap * (j + 0.5);
    const arc = (x, y, tx, ty, sprite) =>
      `<g><animateMotion path="M${x} ${y} Q${(x + tx) / 2 - 12} ${Math.min(y, ty) - 30} ${tx} ${ty}" dur=".22s" fill="freeze"/>${sprite}</g>`;
    let travel = '';
    if (m === 8) travel = arc(74, 68, hit(0), 76, pebble(0, 0, 0.62));
    if (summoned(m))
      travel = arc(
        166,
        193,
        111 + Math.min(83, 270 / a.queue.length) * (m === r.FLANK ? 1.5 : 0.5),
        73,
        beast(0, 0, s.next[0], 0.96),
      );
    if (m < r.FLANK) {
      const type = r.front(s.hand[m]),
        x = 192 + (m - (s.hand.length - 1) * 0.5) * Math.min(94, 372 / s.hand.length);
      travel =
        targets(s, m)
          .map((j) => arc(x, 279, hit(j), 70, face(0, 0, type, 0.85)))
          .join('') +
        arc(x, 340, 166 + s.next.length * 72, 193, beast(0, 0, r.spawn(r.back(s.hand[m])), 0.7));
    }
    if (m >= 10) {
      const step = Math.min(94, 372 / s.hand.length);
      const ids = [(m - 10) >> 3, (m - 10) % 8],
        pos = (j) => 192 + (ids[j] - (s.hand.length - 1) * 0.5) * step;
      travel = [0, 1]
        .map((j) => arc(pos(j), 340, pos(1 - j), 340, beast(0, 0, r.spawn(r.back(s.hand[ids[j]])), 0.84)))
        .join('');
    }
    if (m === 9)
      travel = s.next
        .map((id, j) =>
          arc(
            166 + j * 72,
            193,
            111 + Math.min(83, 270 / Math.max(1, a.queue.length)) * (s.queue.length + j + 0.5),
            73,
            beast(0, 0, id, 0.83),
          ),
        )
        .join('');
    const flash = (a.bursts || [])
      .map((j) =>
        g(
          hit(j),
          71,
          '<g class="pop">' +
            glint(0, 0, 1.5) +
            loop(7, (j) => g(0, 0, li('M0 -25L0 -38', O, 3), 1, j * 51)) +
            '</g>',
        ),
      )
      .join('');
    return [
      [paint(s, suggest(m), tr, 1).body + travel, 230],
      [paint(a, null, tr, 1, 'enter').body + flash, 210],
    ];
  }
  function guide(tr, art) {
    return (
      art(
        card(52, 72, 0) +
          card(132, 72, 11) +
          arr(198, 72) +
          beast(259, 71, 1, 1.16) +
          beast(338, 71, 13, 1.15),
        '0 0 384 144',
      ) +
      '<p>' +
      tr('steps') +
      '</p><p>' +
      tr('fight') +
      '</p>' +
      loop(
        6,
        (j) =>
          '<div class="line">' +
          art(face(27, 28, j), '0 0 54 56', 'legend') +
          '<span>' +
          tr('f' + j) +
          '</span></div>',
      ) +
      loop(
        5,
        (j) =>
          '<div class="line">' +
          art(beast(36, 38, r.spawn(j)), '0 0 72 70', 'legend') +
          '<span>' +
          tr('b' + j) +
          '</span></div>',
      ) +
      '<p>' +
      tr('rebind') +
      '</p>'
    );
  }
  function outcome(s, ok, tr) {
    if (ok) return mouse(142, 74, 1.43, true) + star(245, 70, 2.3) + glint(208, 45) + glint(282, 86);
    return pitch(s.queue.length ? s : { ...s, queue: s.next }, tr);
  }
  const goal = (s, n, tr) =>
    tr('goal', {
      h: s.hp,
      p: Math.floor(n / 100),
      c: s.hand.length - s.used,
      q: Math.floor(n / 10) % 10,
      u: s.rounds - (n % 10),
    });
  function fields(row, tr) {
    const pieces = [
      { name: '♥', list: [1, 2, 3, 4, 5], at: row[0] - 1, set: (a, j) => (a[0] = j + 1) },
      { name: tr('swap'), list: [0, 1], at: row[4], set: (a, j) => (a[4] = j) },
    ];
    row[2].forEach((id, k) => {
      pieces.push({
        name: k + 1 + ' · ' + tr('use'),
        list: effects.map((v, j) => v + ' · ' + tr('f' + j)),
        symbol: effects,
        describe: effects.map((v, j) => tr('f' + j)),
        at: r.front(id),
        set: (a, j) => (a[2][k] = j * 10 + r.back(a[2][k])),
      });
      pieces.push({
        name: k + 1 + ' · ' + tr('owed'),
        list: r.life.map((hp, j) => hp + ' ♥ · ' + tr('b' + j)),
        symbol: r.life.map((hp, j) =>
          '<svg viewBox="0 0 48 48">' + beast(24, 24, r.spawn(j), 0.64) + '</svg>' + hp + ' ♥'
        ),
        describe: r.life.map((hp, j) => tr('b' + j)),
        at: r.back(id),
        set: (a, j) => (a[2][k] = 10 * r.front(a[2][k]) + j),
      });
    });
    return pieces;
  }

  const badge = () =>
    card(52, 50, 30, 0.7) +
    arr(104, 51) +
    beast(156, 54, 1, 1.13) +
    arr(204, 51) +
    beast(255, 54, 1, 1.14) +
    beast(326, 54, 13, 1.18);
  function fan(s, p, tr, art, button) {
    return (
      (p?.link ? '<small>' + tr(p.id == null ? 'pair' : 'pair2') + '</small>' : '') +
      '<div class="fan">' +
      s.hand
        .map((id, i) => {
          if (id < 0) return '';
          const same = p?.id != null && r.back(s.hand[p.id]) === r.back(id);
          const label =
            art(card(40, 70, id, 1, p?.id === i), '0 0 80 140') +
            '<span><strong>' +
            (i + 1) +
            ' · ' +
            tr('f' + r.front(id)) +
            '</strong><br>' +
            tr('b' + r.back(id)) +
            '</span>';
          return button('enlarge' + i, label, false, same);
        })
        .join('') +
      '</div>'
    );
  }
  function inspect(s, m, tr, art) {
    const a = r.play(s, m),
      play = m < r.FLANK;
    const figure = play
      ? card(86, 82, s.hand[m], 1.18, true) +
        arr(167, 82) +
        face(217, 82, r.front(s.hand[m]), 1.27) +
        beast(300, 86, r.spawn(r.back(s.hand[m])), 1.35)
      : '';
    const subtitle = play
      ? tr('f' + r.front(s.hand[m])) + '<br>' + tr('owed') + ' · ' + tr('b' + r.back(s.hand[m]))
      : tr(m === r.FLANK ? 'flankNow' : m === r.RUSH ? 'rushNow' : m === r.ROCK ? 'rockInfo' : 'previewBack');
    return (
      (play ? art(figure, '0 0 384 166') : '') +
      '<strong>' +
      subtitle +
      '</strong>' +
      art(pitch(s, tr, false, false, targets(s, m)), '0 0 384 135') +
      '<div class="caption">↓ ' +
      tr('inspect') +
      (a.bursts?.length ? ' · ' + tr('burst') + ' × ' + a.bursts.length : '') +
      '</div>' +
      art(pitch(a, tr), '0 0 384 135') +
      '<small>' +
      (a.end ? tr(a.error || 'won') : tr('damage', { n: r.damage(a.queue) })) +
      '</small>'
    );
  }
  window.DuelBook.push(...window.FlankBook);
  openJournal(r, {
    badge,
    inspect,
    fan,
    fields,
    tag: 'c',
    select,
    paint,
    suggest,
    beats,
    guide,
    outcome,
    goal,
  });
})();
