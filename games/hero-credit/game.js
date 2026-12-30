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
  const T = (k, values) => BooplandI18n.t(k, values);
  const dayLabel = n => T('date', { n });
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
  const jobIcon = (type, x, y, z = 1) =>
    g(
      x,
      y,
      animal(0, 2, [1, 0, 2][type], 0.85, 0, type === 1 ? 7 : -6) +
        (type === 0
          ? shield(17, 14, 0.67)
          : type === 1
            ? li('M6 22l21 -14', K, 4) + arr(20, 13, -32, G, 0.56)
            : coin(19, 15, 0.85)),
      z,
    );
  const draw = (s, { selected, focus, fx, tool }) => {
    if (fx) s = fx.state;
    const mask = selected?.mask ?? s.reserved ?? 0,
      next = selected?.next || 0,
      day = selected?.day ?? Math.min(s.day, s.days.length - 1),
      browsing = day !== s.day || (s.market.length > 0 && selected?.day != null);
    const post = s.end ? s : rules.apply(s, mask);
    const planning = day === s.day + 1 && !post.end;
    const after = planning ? rules.apply(post, next) : post;
    let v = browsing && day !== s.day ? post : s;
    while (!v.end && v.day < day) v = rules.apply(v, v.day === post.day ? next : 0);
    v = { ...v, day };
    const festival = s.market.length > 0,
      dy = festival ? 54 : 0;
    let bill = 0,
      legal = rules.dispatches(planning ? post : s);
    const bookings = s.jobs.slice();
    for (const [date, picks] of [[s, mask], [post, next]])
      if (!date.end)
        for (let j = 0; j < 3; j++)
          if ((picks >> j) & 1) bookings.push(rules.plan(date, j));
    let art =
      soft(10, 8, 380, 55, '#f1ead2', L) +
      shield(31, 34, 0.9) +
      pen(
        68,
        41,
        rules.transfer(v) ? v.supply + ' +' + rules.transfer(v) : v.supply,
        rules.transfer(v) ? 16 : 21,
        J,
      ) +
      coin(121, 35, 1.08) +
      pen(180, 42, v.cash + ' / ' + s.goal, 19, J) +
      arr(252, 35, -22, leaf, 0.86) +
      pen(285, 41, v.road, 19) +
      target(328, 34, s.par);
    const gap = 380 / s.days.length;
    art += loop(s.days.length, (i) => {
      const plans = bookings.filter((k) => k.due === i + 1);
      let due = plans.reduce((z, w) => z + w.cost + Number(w.type === 0), 0);
      let tile = g(
        10 + gap * (i + 0.5),
        105,
        soft(
          -gap / 2 + 2,
          -30,
          gap - 4,
          60,
          i === day ? '#ffe39b' : i < s.day ? '#ded8ce' : ivory,
          i === s.day ? J : due ? rose : L,
          9,
          i === day || due ? 2.4 : 1.25,
        ) +
          pen(0, -5, i + 1, 18) +
          (s.storm.includes(i + 1)
            ? pen(0, 18, (due ? '+' + due : '') + '−1', due ? 13 : 15, R)
            : due
              ? pen(0, 18, '+' + due, 16, J)
              : dot(0, 11, 2, L)),
      );
      if (i === s.day + 1 && next)
        tile += Ink.tick(10 + gap * (i + 0.5) + gap * 0.31, 83, 0.65);
      const need = s.market[i];
      if (need?.length) {
        const met = rules.award(need, plans);
        tile += g(
          10 + gap * (i + 0.5),
          163,
          soft(-gap / 2 + 2, -19, gap - 4, 40, met ? '#d4e8b4' : ivory, met ? J : L, 8) +
            flat(need, (t, k) =>
              g(
                k ? 12 : -12,
                0,
                animal(0, -3, [1, 0, 2][t], 0.38) + dot(0, 14, 3.4, plans.some((p) => p.type === t) ? J : L),
              ),
            ),
          1,
          0,
          i < s.day ? 0.45 : 1,
        );
      }
      return i >= s.day ? hit(40 + i, tile, dayLabel(i + 1), day === i) : tile;
    });
    art += loop(3, (i) => {
      let a = rules.plan(v, i),
        chosen = planning ? next : mask,
        on = (!browsing || planning) && (chosen >> i) & 1,
        can = legal.includes(chosen ^ (1 << i)) && (!browsing || planning);
      const [x, y] = [71 + i * 129, 247 + dy];
      bill += on ? a.cost : 0;
      const tile = g(
        x,
        y,
        soft(-59, -96, 118, 194, on ? '#e6edca' : a.ok ? ivory : '#eae3d4', on ? J : L, 15, on ? 3 : 1.4) +
          stitch(-53, -90, 106, 182) +
          jobIcon(a.type, 0, -45, 1.31) +
          shield(-24, 8, 0.77) +
          pen(16, 15, a.cost, 21, J) +
          pen(0, 49, T('due', { n: a.due }), 17, a.ok ? K : R) +
          coin(-21, 71, 0.85) +
          pen(15, 77, plus(a.price), 18) +
          (on ? Ink.tick(38, -76, 1) : !a.ok ? Ink.cross(39, -76, 0.9) : can ? dot(39, -76, 5.5, G) : ''),
        1,
        0,
        !a.ok ? 0.62 : 1,
      );
      if (!can) return tile;
      const label = T('contract', {
        i: i + 1, who: T(['bear', 'rabbit', 'cat'][a.type]),
        cost: a.cost, when: T('due', { n: a.due }), pay: a.price,
      });
      // A reservation belongs to a different day. Give it a distinct focus
      // target so leaving the forecast restores today's selected contract.
      return planning
        ? hit(i + 10, tile, dayLabel(day + 1) + ' · ' + label, !!on)
        : hit(i, tile, label, !!on);
    });
    const need = s.market[day];
    if (browsing && need?.length) {
      const jobs = day === s.day || planning ? after.home || [] : v.jobs.filter((job) => job.due === day + 1);
      const ok = rules.award(need, jobs);
      art += soft(16, 406, 368, 54, ok ? '#e2eeca' : ivory, L, 11);
      art +=
        pen(48, 440, dayLabel(day + 1), 16) +
        flat(need, (type, j) =>
          g(
            119 + j * 92,
            434,
            animal(0, 0, [1, 0, 2][type], 0.69) +
              (jobs.some((a) => a.type === type) ? Ink.tick : Ink.cross)(32, 0, 0.71),
          ),
        ) +
        coin(297, 433, 0.87) +
        pen(336, 440, '+6', 20, ok ? J : stone);
    } else
      art += browsing && !planning
        ? pageNote(T('forecast', { n: day + 1 }), 200, 387 + dy)
        : shield(53, 379 + dy, 0.77) +
          pen(116, 385 + dy, v.supply + ' → ' + after.supply) +
          coin(211, 378 + dy, 0.86) +
          pen(299, 385 + dy, v.cash + ' → ' + after.cash);
    return {
      art,
      h: 410 + dy,
      count: dayLabel(Math.min(s.day + 1, s.days.length)) + '/' + s.days.length,
      note: planning ? T('plan')
        : selected?.conflict ? T('clash')
        : browsing ? T('forecast', { n: day + 1 })
        : next ? T('booked')
        : s.reserved && selected == null ? T('savedPlan')
        : mask
          ? T('return')
          : rules.transfer(s)
            ? T('relay')
            : T(festival ? 'trialTip' : 'quick'),
      buttons: browsing
        ? (planning && next ? tool('drop', T('select')) : '') +
          tool('clear', T(planning && next ? 'hold' : 'resume'), 'strong')
        : tool('clear', T('select'), '', !mask && !next) +
          tool('ok', mask ? T('loan') + ' ×' + bill : T('wait'), mask ? 'strong' : ''),
    };
  };
  finish({
    draw,
    select(s, m, u) {
      const mask = u?.mask ?? s.reserved ?? 0, next = u?.next || 0;
      if (m === 'clear') {
        if (u?.day != null) return { selected: next || mask !== (s.reserved ?? 0) ? { mask, next } : null };
        return { selected: s.reserved ? { mask: 0 } : null };
      }
      if (m === 'drop') return { selected: { ...u, next: 0 } };
      if (m === 'ok') return { move: mask | (next << 3) };
      if (m >= 40) {
        if (m - 40 === s.day && !s.market.length) return { selected: { mask, next } };
        return { selected: { mask, next, day: m - 40 } };
      }
      if (m >= 10 && m < 13 && u?.day === s.day + 1)
        return { selected: { ...u, next: next ^ (1 << (m - 10)) } };
      const changed = mask ^ (1 << m);
      const conflict = next !== 0 && !rules.moves(s).includes(changed | (next << 3));
      return { selected: { mask: changed, next: conflict ? 0 : next, conflict } };
    },
    guide: (m) => (m ? [0, 1, 2].filter((i) => (m >> i) & 1) : ['ok']),
    animate: (s, u) => [
      { state: u, ms: 215, text: T('return') + '  ' + plus(u.cash - s.cash) + (u.bonus ? '  ★ +6' : '') },
    ],
    tutorial: () =>
      loop(3, (i) => jobIcon(i, 62 + 134 * i, 53, 1.27)) +
      shield(62, 112, 0.94) +
      arr(196, 112, -20, J, 1.14) +
      coin(330, 112, 1.18),
    value: (s) => s.cash,
    result: (s) => T('total') + ' ' + s.cash + ' / ' + s.goal + '　★ ' + s.par,
  });
})();

