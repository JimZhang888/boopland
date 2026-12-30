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

  const coin = (x, y, z = 1) =>
    g(
      x,
      y,
      c(0, 1, 12, '#c88636') +
        c(0, -1, 12, '#f3c962', '#996234') +
        c(0, -1, 8, '#e9ae46', '#fff0a1', 1.3) +
        q(-3, -4, 6, 6, '#b47937', 1.2, '#a66631', 1) +
        li('M-7 -8l4 -2', '#ffffcb', 2),
      z,
    );
  const shield = (x, y, z = 1) => g(x, y, gear(0, 0, 1, 0.78), z);

  const cog = (x, y, z = 1, color = '#d97957', r = 0) =>
    g(
      x,
      y,
      d(
        'M-5 -26H5L6 -20L11 -17L17 -21L23 -13L18 -8L19 -5L26 -4L26 6L19 7L17 11L21 16L14 23L9 18L5 20L4 26L-6 26L-7 19L-12 16L-18 20L-24 12L-19 8L-20 5L-26 4L-26 -6L-19 -7L-17 -11L-21 -17L-13 -23L-9 -18L-5 -20Z',
        color,
      ) +
        c(0, 0, 14, '#fff0c62e', '#a85c34', 1.3) +
        c(0, 0, 8, ivory) +
        li('M-13 -6Q-8 -17 2 -14M-3 -23h4M12 11l2 -3', '#ffdf99', 2.3),
      z,
      r,
    );
  const wheel = (x, y, z = 1) =>
    g(
      x,
      y,
      c(0, 0, 23, '#697574') +
        c(-1, -1, 17, '#edc583') +
        c(-1, -1, 11, '#b3764b') +
        c(-1, -1, 5, W) +
        li('M-17 -10q6 -10 17 -10', '#b0beb7', 2),
      z,
    );
  const chest = (x, y, z = 1) =>
    g(
      x,
      y,
      q(-22, -9, 44, 28, oak, 4) +
        q(-23, -19, 46, 18, '#e7a660', 6) +
        li('M-14 -17v34M15 -17v34', '#a06440', 4) +
        q(-5, -6, 10, 13, Y, 2) +
        dot(0, 0, 2) +
        li('M-19 -13h5m5 0h12', W),
      z,
    );

  const target = (x, y, n) => star(x, y, 0.65) + pen(x + 26, y + 6, n, 18, J);
  const pageNote = (v, x = 200, y = 23) => pen(x, y, v, 17, J);
  const fxLine = (x1, y1, x2, y2) => inert(li('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, rose, 4));
  const finish = (view) => Ink.mount(rules, { describe: (n) => (n === -99 ? '×' : String(n)), ...view });
  const part = (i, x, y, z) => [cog, wheel, chest][i % 3](x, y, z);
  function forecast(s, side) {
    return rules.settle(s, side);
  }
  const draw = (s, { tool, selected, fx, vs, focus }) => {
    if (fx) s = fx.state;
    const draft = selected?.reply && rules.quoteTrial(s, (selected.side || 0) * 10 + selected.price,
      selected.reply, selected.counter);
    if (draft) {
      s = { ...draft.account, price: -1, turn: s.turn };
      selected = { price: draft.price };
    }
    const speed = s.turn,
      first = s.price < 0,
      sel = selected || {},
      side = first ? 0 : sel.side,
      v = side ? forecast(s, side) : s;
    const last = v.index >= v.orders.length,
      cap = last ? 0 : rules.cap(v);
    let art = loop(2, (i) => {
      const color = i ? rose : J;
      return g(
        98 + i * 204,
        52,
        soft(-92, -46, 184, 89, i ? '#fae1d3' : '#e3edd1', color, 13, s.turn === i ? 3 : 1) +
          animal(-53, 4, i ? 2 : 0, 0.92, s.end === i * -2 + 1 ? 1 : 0, i ? 7 : -7) +
          pen(29, -21, T(i ? 'red' : 'green'), 16, color) +
          coin(8, -1, 0.79) +
          pen(46, 5, v.cash[i], 19) +
          chest(8, 24, 0.48) +
          pen(46, 31, v.bank[i], 18) +
          (s.pairs.length
            ? loop(2, (k) =>
                v.held[i] & (1 << k)
                  ? g(-82 + k * 21, -34, c(0, 0, 10, ivory, color, 1.3) + pen(0, 5, k ? 'B' : 'A', 14, color))
                  : '',
              )
            : '') +
          (side && i === v.buyer ? (v.built ? Ink.tick : Ink.cross)(78, -31, 0.76) : ''),
      );
    });
    let price = s.price;
    art += loop(s.orders.length, (j) => {
      let active = j === s.index,
        used = j < s.index;
      const tag = s.pairs[j],
        isPair = s.pairs.length > 0;
      return g(
        200,
        124 + j * 41,
        soft(
          -191,
          -18,
          382,
          36,
          active ? '#ffe6ad' : used ? '#e8e2d6' : ivory,
          active ? O : L,
          9,
          active ? 2.3 : 1,
        ) +
          (isPair
            ? g(0, 0, part(tag, -14, 0, 0.54) + pen(14, 6, tag ? 'B' : 'A', 16))
            : part(j, 0, 0, 0.59)) +
          loop(2, (i) => {
            let [pay, fee] = s.orders[j][i],
              paired = isPair && active && s.held[i] & (1 << tag);
            return g(
              i ? 106 : -106,
              0,
              (paired ? soft(6, -15, 68, 27, '#e5efc0', J, 8) : '') +
                coin(-50, 0, 0.65) +
                pen(-21, 6, fee ? '−' + fee : '0', 17, R) +
                chest(21, 0, 0.4) +
                pen(50, 6, '+' + (pay + (paired ? 5 : 0)), 17, J),
            );
          }) +
          (used ? Ink.tick(0, 0, 0.84) : ''),
        1,
        0,
        used ? 0.45 : 1,
      );
    });
    const y = 152 + s.orders.length * 41;
    let buttons = '';
    if (!first && !s.end) {
      art += coin(180, y + 9, 0.93) + pen(210, y + 16, price, 21);
      for (let i of [1, 2]) {
        const at = forecast(s, i);
        if (!side)
          art += inert(
            g(
              i === 1 ? 79 : 321,
              y + 61,
              coin(-51, 0, 0.65) +
                pen(-26, 6, at.cash[s.turn], 17) +
                chest(14, 0, 0.39) +
                pen(48, 6, at.bank[s.turn], 17, J),
            ),
          );
        art += choice(
          's' + i,
          g(
            i === 1 ? 79 : 321,
            y + 9,
            soft(-72, -22, 144, 44, i === side ? '#ffe398' : ivory, i === side ? O : L, 13, 2) +
              pen(-13, 6, T(i === 1 ? 'buy' : 'sell'), 17) +
              (at.built ? Ink.tick : Ink.cross)(52, 0, 0.8),
          ),
          T(i === 1 ? 'buy' : 'sell'),
        );
      }
    }
    let fy = y + (first ? 5 : 70);
    if ((first || side) && !last) {
      art += pageNote(T(draft ? 'counterBid' : 'quote'), 200, fy - 5);
      art += loop(cap || 1, (i) => {
        const m = cap ? i + 1 : 0,
          hot = sel.price === m || (!cap && !last),
          dist = Math.min(60, 370 / (cap || 1));
        return choice(
          'p' + m,
          g(
            200 + (i - ((cap || 1) - 1) / 2) * dist,
            fy + 32,
            soft(-26, -25, 52, 50, hot ? '#ffdf86' : ivory, hot ? R : L, 12, hot ? 3 : 1.5) +
              coin(0, 0, 1.6) +
              dot(0, -1, 12, '#ffe5a0') +
              pen(0, 7, m, 21),
          ),
          m + '',
        );
      });
    }
    if (sel.price != null && !last) {
      const response = { ...v, price: sel.price, turn: 1 - s.turn };
      art += loop(2, (j) => {
        const tail = draft ? draft.results[1 - j] : forecast(response, j + 1),
          a = rules.net(tail) * (s.turn ? -1 : 1);
        const label = T(j ? 'buy' : 'sell');
        const line = g(
          101 + j * 197,
          fy + 88,
          soft(-92, -20, 184, 38, a >= 0 ? '#e7efd5' : '#ffe4ce', L) +
            pen(-32, 5, label, 16) +
            pen(42, 6, plus(a), 18, a >= 0 ? J : R) +
            (draft ? (tail.built ? Ink.tick : Ink.cross)(73, 0, 0.63) : pen(74, 6, '›', 21, J)),
        );
        return draft ? line : choice('q' + (j + 1), line, label + ' ' + plus(a));
      });
    }
    if (draft) {
      const amount = rules.net(s) * (speed ? -1 : 1);
      const marker = s.built ? Ink.tick : Ink.cross;
      art += marker(177 + s.buyer * 204, 21, 0.78);
      if (last) art += pageNote(T('result') + '  ' + plus(amount), 200, fy + 42);
      return {
        art, h: Math.max(337, y + 152),
        count: '↳ ' + T(speed ? 'red' : 'green') + ' · ' + plus(amount),
        note: last ? T('balance') : T('counterRule'),
        buttons: tool('returnBid', '↶ ' + T('returnBid'), 'strong'),
      };
    }
    let ready = (first || side) && (last || !cap || sel.price != null);
    buttons =
      tool('clear', T('select'), '', selected == null) +
      tool('ok', T('confirm'), 'strong', !ready);
    let note = first
      ? T(s.pairs.length ? 'trialTip' : 'quick')
      : !side
        ? T('choose')
        : !v.built
          ? T('broke')
          : last
            ? T('finish')
            : T('nextAsk');
    if (sel.price != null && !last) note = T('probe');
    return {
      art,
      h: Math.max(337, y + 182),
      buttons,
      count:
        T(speed ? 'red' : 'green') + ' · ' + Math.min(s.index + 1, s.orders.length) + '/' + s.orders.length,
      note,
    };
  };
  const view = {
    draw,
    duo: true,
    select(s, m, u) {
      if (m === 'clear') return { selected: null };
      if (m === 'returnBid') return { selected: { side: u.side, price: u.price } };
      if (m[0] === 'q') return { selected: { ...u, reply: +m[1] } };
      if (u?.reply) return { selected: m[0] === 'p' ? { ...u, counter: +m[1] } : u };
      if (m[0] === 's') return { selected: { side: +m[1] } };
      if (m[0] === 'p') return { selected: { ...u, price: +m[1] } };
      if (m === 'ok') {
        let move = (u?.side || 0) * 10 + (u?.price || 0);
        if (rules.moves(s).includes(move)) return { move };
      }
      return { selected: u };
    },
    guide(m, s) {
      let side = Math.floor(m / 10);
      return (side ? ['s' + side] : []).concat(
        side && forecast(s, side).index === s.orders.length ? [] : ['p' + (m % 10)],
      );
    },
    value: rules.net,
    animate: (s, u, m) => [
      {
        state: u,
        ms: 250,
        text:
          s.price < 0 ? T('quote') + ' ' + u.price : T(u.built ? 'passed' : 'broke') + (u.bonus ? ' +5' : ''),
      },
    ],
    tutorial: () =>
      animal(56, 65, 0, 1.18, 1) +
      animal(343, 67, 2, 1.17) +
      cog(109, 83, 0.88) +
      cog(286, 82, 0.9) +
      coin(200, 40, 1.6) +
      arr(200, 84, 0, J, 1.25) +
      arr(200, 110, 180, R, 1.22),
    result: (s) =>
      [0, 1]
        .map(
          (i) =>
            T(i ? 'red' : 'green') + '  ' + s.cash[i] + ' + ' + s.bank[i] + ' = ' + (s.cash[i] + s.bank[i]),
        )
        .join('　'),
  };
  finish(view);
})();

