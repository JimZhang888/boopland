(function () {
  'use strict';
  // Two banks of three slides. A hero checks the next bank only after missing the first.
  // Arrivals collect before a new party looks. All decisions on the same beat see the same pots.
  function start([heroes, walls, budget, par, chute = 0]) {
    return { heroes, walls, budget, par, ...(chute && { chute }), pots: [0, 0, 0, 0, 0, 0] };
  }
  function see(s, lane, k) {
    const floor = Math.floor(k / 3);
    return (
      Math.abs(lane - (k % 3)) <= 1 &&
      (lane === k % 3 || !(s.walls & (1 << (2 * floor + Math.min(lane, k % 3)))))
    );
  }
  function race(s) {
    const pots = s.pots.slice(),
      queue = s.heroes.map(([time, lane, min, speed], id) => ({ id, time, lane, min, speed, step: 0 })),
      frames = [];
    for (let time = 0; queue.length; time++) {
      let active = queue.filter(a => a.time === time);
      const grabs = active.filter(a => a.pick != null);
      // Collect first, then pass one coin down each marked, nonempty slide.
      // Two heroes arriving together cannot forward the same coin twice.
      const drops = [];
      for (const a of grabs) {
        if (a.pick < 3 && (s.chute & (1 << a.pick)) && pots[a.pick]) drops.push(a.pick + 3);
        pots[a.pick] = 0;
        queue.splice(queue.indexOf(a), 1);
      }
      for (const k of drops) pots[k] = Math.min(3, pots[k] + 1);
      const events = [];
      for (const a of active.filter(a => a.pick == null)) {
        const root = a.step * 3,
          order = [root, root + 1, root + 2].filter(k => see(s, a.lane, k) && pots[k] >= a.min);
        order.sort(
          (i, j) => pots[j] - pots[i] || Math.abs(a.lane - (i % 3)) - Math.abs(a.lane - (j % 3)) || i - j,
        );
        const pick = order[0];
        events.push({ ...a, pick });
        if (pick != null) {
          a.pick = pick;
          a.time += a.speed + Number(a.lane !== pick % 3);
        } else if (a.step === 0) {
          a.step++;
          a.time += a.speed;
        } else queue.splice(queue.indexOf(a), 1);
      }
      if (active.length) frames.push({ time, pots: pots.slice(), events, grabs: grabs.map(a => a.pick) });
    }
    return frames;
  }
  function escaped(frames) {
    return frames.flatMap(f => f.events.filter(e => e.step === 1 && e.pick == null).map(e => e.id));
  }
  function sum(a) {
    return a.reduce((n, v) => n + v, 0);
  }
  function moves(s) {
    return s.end
      ? []
      : [
          ...s.pots.flatMap((v, i) => (v || sum(s.pots) < s.budget ? [i] : [])),
          6,
          ...s.pots.flatMap((v, i) => (v ? [20 + i] : [])),
        ];
  }
  function apply(s, m) {
    if (m === 6) return { ...s, end: escaped(race(s)).length ? -1 : 1 };
    const pots = s.pots.slice();
    if (m >= 20) pots[m - 20]--;
    else pots[m] = sum(pots) >= s.budget ? 0 : (pots[m] + 1) % 4;
    return { ...s, pots };
  }
  function plans(s) {
    const out = [],
      pots = s.pots.slice();
    function plan(i, budget) {
      if (i === 6) {
        if (!escaped(race({ ...s, pots })).length) out.push(pots.slice());
        return;
      }
      for (let v = 0; v <= Math.min(3, budget); v++) {
        pots[i] = v;
        plan(i + 1, budget - v);
      }
    }
    plan(0, s.budget);
    return out;
  }
  function hint(s) {
    if (!escaped(race(s)).length) return 6;
    const a = plans(s);
    if (!a.length) return;
    a.sort((x, y) => sum(x) - sum(y));
    let idx = s.pots.findIndex((v, i) => v > a[0][i]);
    return idx < 0 ? s.pots.findIndex((v, i) => v < a[0][i]) : 20 + idx;
  }
  const rules = {
    start,
    moves,
    apply,
    hint,
    race,
    see,
    escaped,
    plans,
    stars: s => (sum(s.pots) <= s.par ? 3 : 2),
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
  function advent(x, y, slow, z = 1) {
    const color = slow ? B : '#d98260';
    return g(
      x,
      y,
      shade(0, 27, 22) +
        q(-13, 0, 26, 24, G, 6) +
        e(-10, 24, 8, 4, T) +
        e(10, 24, 8, 4, T) +
        e(0, 0, 18, 16, '#ffddb3') +
        dot(-6, 2, 2) +
        dot(6, 2, 2) +
        dot(-12, 6, 2.6, P) +
        dot(12, 6, 2.6, P) +
        li('M-3 7q3 3 6 0') +
        d('M-17 -8Q-20 -31 12 -28Q10 -22 19 -6', color) +
        q(-21, -10, 42, 9, color, 4) +
        c(9, -28, 5, Y) +
        d('M10 10L26 6Q30 20 19 28Q9 25 10 10', Y) +
        star(18, 16, 0.36, W),
      z,
    );
  }
  const gold = (x, y, z = 1) =>
    g(x, y, e(0, 3, 10, 8, O) + c(0, 0, 10, Y) + c(0, 0, 6, N, O) + li('M-5 -6l3 -2', W, 1.6), z);
  function slide(x, y, v, z = 1) {
    return g(
      x,
      y,
      shade(0, 21, 40) +
        d('M-34 -8Q-7 -4 0 9Q10 24 34 7L34 13Q8 34 -12 14L-34 4Z', B) +
        li('M-33 -4Q-8 2 -1 13Q11 25 34 11', W, 2) +
        q(-38, -15, 48, 11, '#d59a61', 5) +
        loop(v, i => gold(-25 + 12 * i, -19 - (i % 2) * 8, 0.92)),
      z,
    );
  }
  const chest = (x, y, z = 1) =>
    g(
      x,
      y,
      shade(0, 20, 40) +
        q(-30, -19, 60, 39, T, 11) +
        q(-31, -4, 62, 24, '#b47140', 4) +
        loop(2, i => q(i ? 15 : -21, -18, 7, 38, Y, 2)) +
        q(-7, -6, 14, 15, Y, 3) +
        dot(0, 0, 2),
      z,
    );
  function routeArt(s, frame, hero) {
    const take = hero === 'take';
    if (take) hero = null;
    const pots = frame?.pots || s.pots,
      x = i => 80 + 120 * (i % 3),
      y = i => (i < 3 ? 168 : 277);
    let art = '';
    for (let j = 0; j < 3; j++) {
      const team = s.heroes
        .map(([time, lane, min, speed], id) => ({ time, lane, min, speed, id }))
        .filter(h => h.lane === j);
      const pos = x(j),
        w = Math.min(51, 121 / Math.max(1, team.length));
      art +=
        dash(`M${pos} 81V320L200 356`, L, 3) +
        team
          .map((a, i) =>
            hit(
              10 + a.id,
              g(
                pos + (i - (team.length - 1) / 2) * w,
                47,
                (hero === a.id ? halo(0, 0, 19) : '') +
                  advent(0, 0, a.speed === 2, Math.min(0.75, w / 60)) +
                  t(0, -24, a.time, 15) +
                  gold(-8, 36, 0.54) +
                  t(7, 41, a.min, 15) +
                  pad(-w / 2, -43, w, 88),
              ),
              String(a.id + 1),
            ),
          )
          .join('');
    }
    for (let i = 0; i < 4; i++)
      if (s.walls & (1 << i))
        art += g(
          140 + (i % 2) * 120,
          131 + Math.floor(i / 2) * 109,
          loop(3, j => q(-9, 15 * j - 22, 18, 15, '#bb9c86', 3)),
        );
    for (let i = 0; i < 6; i++) {
      if (i < 3 && (s.chute & (1 << i))) {
        art += g(x(i), 220, q(-20, -13, 40, 25, '#dcf0da', 10, J) + gold(-8, 0, .66) + arr(8, 3, 90, J, .56));
      }
      const legal = moves(s).includes(take ? 20 + i : i);
      const tag = g(
        x(i),
        y(i),
        (hero != null && !see(s, s.heroes[hero][1], i)
          ? q(-45, -44, 90, 82, '#79584322')
          : q(-45, -44, 90, 82, '#fff7e3', 16, L)) +
          slide(1, 6, pots[i], 1.06) +
          (legal && take ? num(29, -29, '−', R) : !pots[i] && legal ? t(-8, -7, '+', 20, J) : ''),
      );
      art += legal ? hit(i, tag, tr('coins') + ' ' + pots[i]) : tag;
    }
    if (!frame && sum(pots))
      art += hit(
        'take',
        g(
          56,
          354,
          q(-38, -26, 76, 52, take ? '#ffd992' : W, 14, take ? O : L) +
            gold(12, 0, 1.13) +
            t(-15, 8, '−', 24, R),
        ),
        tr('take'),
      );
    art +=
      chest(200, 357, 1.17) +
      animal(139, 355, 4, 0.77) +
      (frame ? t(301, 363, '◷ ' + frame.time, 22, J) : '');
    if (hero != null && !frame) {
      const [time, lane, need, speed] = s.heroes[hero];
      art += g(
        298,
        356,
        q(-64, -20, 144, 42, W, 8, L) +
          t(-39, 6, '◷' + time, 16) +
          gold(-9, -1, 0.74) +
          t(7, 6, need, 16) +
          arr(32, -1, 0, J, 0.55) +
          t(54, 6, speed, 16),
      );
    }
    const events =
      frame?.events ||
      (hero != null
        ? race(s)
            .flatMap(f => f.events)
            .filter(e => e.id === hero)
        : []);
    for (const a of events) {
      const xx = x(a.lane),
        yy = a.step ? 208 : 95,
        b = a.pick != null,
        dest = b ? x(a.pick) : a.step ? 200 : xx,
        ey = b ? y(a.pick) - 20 : a.step ? 348 : 208;
      art +=
        li(`M${xx} ${yy}L${dest} ${ey}`, b ? J : R, 4) +
        arr(dest, ey, (Math.atan2(ey - yy, dest - xx) * 180) / Math.PI, b ? J : R, 0.65) +
        advent((xx + dest) / 2 - 8, (yy + ey) / 2, a.speed === 2, 0.74);
    }
    for (const k of frame?.grabs || []) art += glint(x(k), y(k) - 15, 1.8);
    return art;
  }
  const view = {
    guide: m => (m >= 20 ? ['take', m - 20] : [m]),
    result: s =>
      s.end === 1
        ? tr('coins') + ' ' + sum(s.pots) + ' / ★ ' + s.par
        : tr('fled') + ' ' + escaped(race(s)).length + ' / ' + s.heroes.length,
    select: (s, k, j) =>
      k === 'take'
        ? { selected: j === 'take' ? null : 'take' }
        : k === 'hero'
          ? { selected: typeof j !== 'number' ? 0 : j === s.heroes.length - 1 ? null : j + 1 }
          : k >= 10
            ? { selected: j === k - 10 ? null : k - 10 }
            : { move: j === 'take' && k !== 6 ? 20 + k : k },
    value: s => -sum(s.pots),
    study: s => [s, ...race(s).map(frame => ({ ...s, frame }))],
    animate: (s, b, m) => (m === 6 ? race(s).map(frame => ({ ms: 450, frame })) : []),
    draw(s, { T, fx, tool, selected }) {
      const left = s.budget - sum(s.pots);
      return {
        art: routeArt(s, fx?.frame || s.frame, selected),
        count: T('coins') + ' ' + left + ' / ' + s.budget + '   ★ ≤' + s.par,
        note: T(selected === 'take' ? 'take' : s.chute ? 'drop' : s.walls ? 'newRule' : 'quick'),
        buttons:
          tool(
            'hero',
            (typeof selected !== 'number' ? '♙ 1' : selected + 1 + ' / ' + s.heroes.length) + ' ›',
          ).replace('<button ', '<button aria-label="' + T('nextUp') + '" ') +
          tool('study', T('study')) +
          tool(6, T('go'), 'strong'),
      };
    },
    tutorial: () =>
      advent(51, 68, false, 1.4) +
      arr(114, 68) +
      slide(198, 70, 2, 1.4) +
      cross(278, 74) +
      chest(341, 74, 1.2),
    cover: () =>
      g(
        317,
        203,
        dash('M-187 4Q-73 14 -45 -46T51 -68', O, 5) +
          advent(-152, 0, false, 2.9) +
          g(63, -21, slide(0, 0, 3, 2.62), 1, 10) +
          chest(88, 91, 1.7) +
          animal(165, 50, 4, 1.5, 1, 12) +
          glint(34, -132, 1.31) +
          glint(99, -92, 1.22),
      ),
  };

  function assemble(code) {
    let party = [];
    for (let i = 0; i < 24; i += 4)
      party.push(
        code
          .slice(i + 1, i + 5)
          .split('')
          .map(Number),
      );
    return [party, parseInt(code[25], 16), 7];
  }
  const price = row => {
    const v = plans(start(row));
    return v.length ? Math.min(...v.map(sum)) : 0;
  };
  view.creator = {
    control(row, key, label) {
      const i = +key, word = k => label('slide', k);
      if (i >= 24) return [label('heart', 3) + ' ' + (i - 23), !!(row[1] & (1 << (i - 24)))];
      const hero = Math.floor(i / 4), j = i % 4;
      return [word(0) + ' ' + (hero + 1) + ' · ' + word(j + 1) + ' ' + (row[0][hero][j] + Number(j === 1))];
    },
    metric: 'price',
    height: 315,
    code: row => 'G' + row[0].map(a => a.join('')).join('') + row[1].toString(16),
    decode: code => {
      let row = assemble(code);
      return [...row, price(row)];
    },
    open(code) {
      if (!code) return JSON.parse(JSON.stringify(book[20]));
      if (/^G(?:[0-5][0-2][1-3][12]){6}[a-f0-9]$/.test(code)) return assemble(code);
    },
    check: price,
    toggle(row, k) {
      k = +k;
      if (k >= 24) row[1] ^= 1 << (k - 24);
      else {
        const hero = row[0][Math.floor(k / 4)],
          i = k % 4;
        hero[i] = ((hero[i] + (i < 2 ? 1 : 0)) % [6, 3, 3, 2][i]) + (i < 2 ? 0 : 1);
      }
    },
    draw: row =>
      loop(6, i =>
        g(
          36 + i * 65,
          0,
          loop(4, k =>
            hit(
              i * 4 + k,
              q(-29, 5 + 55 * k, 57, 52, W, 10, L) +
                (k === 3
                  ? advent(0, 196, row[0][i][3] === 2, 0.79)
                  : k === 2
                    ? gold(-12, 140, 0.8) + t(9, 147, row[0][i][2], 19)
                    : k === 1
                      ? loop(3, j => c((j - 1) * 16, 86, 6, row[0][i][1] === j ? J : W))
                      : t(0, 39, row[0][i][0], 20)),
            ),
          ),
        ),
      ) +
      loop(4, i =>
        hit(
          i + 24,
          g(
            85 + 78 * i,
            266,
            q(-32, -31, 64, 69, W, 10, L) +
              loop(3, j => q(-11, j * 15 - 19, 22, 14, row[1] & (1 << i) ? T : W, 3, L)),
          ),
        ),
      ),
  };
  Ink.mount(rules, view);
})();
