(function () {
  'use strict';
  // Each stop replenishes rainwater. A tank stores two extra days; a sail catches wind.
  // An orchard earns one fruit per completed leg. A lantern is required in a tunnel.
  function start([gear, road, limit, par, forks]) {
    return { gear, road, limit, par, forks, i: 0, days: 0, fruit: 0 };
  }
  const moves = s => (s.forks ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4]);
  function estimate(s, m) {
    const route = m >= 5 ? s.forks : s.road;
    m %= 5;
    const gear = s.gear ^ (m ? 1 << (m - 1) : 0),
      [dist, sky, due, bonus] = route[s.i];
    const weight = [1, 2, 4, 8].reduce((a, n) => a + Number(!!(gear & n)), 0);
    const speed = Math.max(1, 3 - weight + (sky === 1 && gear & 2 ? 4 : 0));
    const water = 2 + (gear & 1 ? 2 : 0) + (sky === 2 ? 2 : 0),
      days = Math.ceil(dist / speed);
    const fruit = s.fruit + (bonus || 0) + (gear & 4 ? 1 : 0);
    const error = sky === 3 && !(gear & 8) ? 'dark' : days > water ? 'dry' : s.days + days > due ? 'late' : '';
    return { gear, days, fruit, speed, water, error };
  }
  function apply(s, m) {
    const p = estimate(s, m),
      i = s.i + 1;
    const parked = { ...s.parked };
    if (m % 5 && s.gear & (1 << ((m % 5) - 1))) parked[s.i] = (m % 5) - 1;
    return {
      ...s,
      ...p,
      parked,
      route: [...(s.route || []), +(m >= 5)],
      last: m,
      days: s.days + p.days,
      i,
      end: p.error ? -1 : i === s.road.length ? 1 : 0,
    };
  }
  // Project only the legs the player asked about. Route and gear are
  // recalculated from the real departure, including cumulative bridge times.
  function itinerary(s, plan) {
    const legs = {};
    let at = s;
    for (let i = s.i; i <= plan.last && !at.end; i++) {
      const move = plan.moves[i] ?? 0;
      legs[i] = { gear: at.gear, move, arrival: apply(at, move) };
      at = legs[i].arrival;
    }
    return legs;
  }
  function amend(s, plan, key) {
    let cursor = plan?.cursor ?? s.i;
    const choices = { ...plan?.moves };
    if (typeof key === 'string') {
      const [kind, leg] = key.split('-');
      cursor = leg === undefined ? s.i : Number(leg);
      const prev = choices[cursor] ?? 0;
      if (kind === 'up' || kind === 'down') choices[cursor] = (kind === 'down' ? 5 : 0) + prev % 5;
    } else {
      const prev = choices[cursor] ?? 0;
      choices[cursor] = (prev >= 5 ? 5 : 0) + (prev % 5 === key ? 0 : key);
    }
    return { cursor, last: Math.max(plan?.last ?? s.i, cursor), moves: choices };
  }
  function value(s, memo = new Map()) {
    if (s.end) return s.end === 1 ? s.fruit * 100 + 99 - s.days : -1;
    const key = [s.i, s.gear, s.days, s.fruit].join();
    if (!memo.has(key)) memo.set(key, Math.max(...moves(s).map(m => value(apply(s, m), memo))));
    return memo.get(key);
  }
  function hint(s) {
    const cache = new Map(),
      val = value(s, cache);
    return val < 0 ? null : moves(s).find(m => value(apply(s, m), cache) === val);
  }
  const rules = { start, moves, apply, value, hint, estimate, itinerary, amend, stars: s => (s.fruit >= s.par ? 3 : 2) };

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
  function forkMap(s, plan, i, w, h) {
    const top = g(0, 0, li('M22 35H378M22 100H378', L, 3));
    return (
      top +
      loop(s.road.length, j => {
        const x = 200 + (j - (s.road.length - 1) / 2) * w;
        let art = loop(2, k => {
          const [dist, sky, due, apple] = (k ? s.forks : s.road)[j],
            chosen = (j >= i && j <= plan.last && !s.end ? Number((plan.moves[j] ?? 0) >= 5) : s.route?.[j]) === k;
          let tag = g(
            x,
            34 + k * 66,
            q(-24, -27, 48, 56, chosen ? '#ffebac' : W, 12, chosen ? J : L, chosen ? 2.5 : 1) +
              t(0, 0, dist, 19) +
              g(0, 15, forecast(sky), 0.73) +
              (apple ? fruit(17, -19, 2, 0.55) : '') +
              (chosen ? tick(-18, -19, 0.62) : ''),
            1,
            0,
            j < i && !chosen ? 0.38 : 1,
          );
          const side = k ? 'down' : 'up';
          return j >= i ? hit(j === i ? side : side + '-' + j, tag,
            h.T('step') + ' ' + (j + 1) + (k ? ' B ' : ' A ') + dist, chosen) : tag;
        });
        return art + g(x, 143, li('M-14 -6h9l-9 11h9Z', K, 1.4) + t(6, 5, s.road[j][2], 15));
      })
    );
  }

  function cabin(id, x, y, z = 1) {
    const a = [
      q(-19, -23, 38, 43, '#94ccd1', 9) +
        e(0, -19, 19, 6, B) +
        li('M-18 9h36M-17 -9h34', K, 2) +
        d('M0 -9Q-15 9 0 13Q15 8 0 -9', W),
      li('M-18 18h37M-6 -28v45', K, 4) +
        d('M-3 -28Q28 -13 21 6L-3 9Z', W) +
        d('M-2 -21Q15 -9 16 -6L-2 -4Z', P, N) +
        d('M-8 -27L-26 -22 -9 -17Z', R),
      li('M0 17v-24m-15 24h30', K, 6) +
        d('M-18 4C-35 1 -21 -36 -9 -26C-5 -41 22 -32 16 -18Q36 8 11 5Q0 15 -18 4Z', G) +
        fruit(-8, -11, 2, 0.53) +
        fruit(10, -16, 2, 0.44),
      li('M-8 -17C-9 -40 10 -39 9 -17', K, 2.6) +
        q(-16, -15, 32, 33, '#ffdf89', 8) +
        q(-18, -22, 36, 8, R, 4) +
        q(-19, 13, 38, 8, R, 4) +
        glint(0, -1, 1.08) +
        li('M-27 -12l-6 -4M27 -12l6 -4M26 5l7 4M-26 5l-7 4', O, 2),
    ];
    return g(x, y, a[id], z);
  }
  function town(x, y, mask, z = 1, move = 0) {
    let list = [0, 1, 2, 3].filter(i => (mask >> i) & 1);
    return g(
      x,
      y,
      shade(0, 62, 144) +
        d(
          'M-146 45Q-112 46 -78 26L57 26Q80 27 87 -11C92 -31 127 -24 127 -3Q132 31 119 49Q66 71 -126 56Q-156 54 -146 45',
          '#d4c785',
        ) +
        d('M-106 33C-104 -56 -58 -65 2 -60Q66 -56 68 26C24 42 -34 52 -106 33Z', '#dd9a65') +
        d('M-72 34C-89 -20 17 -56 38 8Q40 44 -14 38C-65 26 -13 -15 3 10Q11 27 -9 20', N, '#975c3d', 6) +
        li('M-81 21q3 -25 27 -36M-78 32l-2 -4', '#f9dc94', 4) +
        q(-106, -53, 181, 15, T, 6) +
        q(-53, -96, 51, 43, W, 5) +
        d('M-61 -88L-28 -116 6 -89Z', R) +
        q(-35, -74, 14, 21, B, 4) +
        c(-28, -96, 4, Y) +
        list.map((id, j) => cabin(id, [-82, 50, 9, -32][j], -71, 0.87)).join('') +
        li('M93 -14L86 -49M121 -17L135 -49', K, 3) +
        c(86, -49, 9, W) +
        dot(89, -50, 4) +
        c(135, -49, 9, W) +
        dot(138, -50, 4) +
        e(110, -4, 29, 22, '#efde94') +
        li('M101 -2q6 10 13 0', K, 2) +
        e(94, -4, 5, 3, P, N) +
        e(124, -4, 5, 3, P, N) +
        loop(4, j => li(`M${-80 + 49 * j} 48l8 -2`, '#f8e5aa', 3)),
      z,
      move,
    );
  }
  function forecast(k) {
    return [
      c(0, 0, 8, Y) + loop(8, i => g(0, 0, li('M0 -12v-3', O, 2), 1, 45 * i)),
      li('M-14 -5H6q7 0 5 -5q-3 -4 -5 0M-16 1h26M-10 7H1q10 -1 7 5', J, 2.5),
      d('M-12 2q-8 -4 -1 -11q5 -9 12 -3q10 -5 12 3q9 11 -3 11Z', B) +
        li('M-9 7l-2 5M0 7l-2 5M9 7l-2 5', '#478caa', 2.7),
      d('M-13 12V0C-13 -19 13 -19 13 0V12Z', L) + d('M-7 12V1Q0 -16 7 1V12Z', K),
    ][k];
  }
  // Tentative choices follow the live trip only. Saves, redos and replays
  // continue to contain exactly the confirmed actions.
  const queued = new WeakMap();
  let departure;
  const view = {
    draw(s, h) {
      const i = Math.min(s.i, s.road.length - 1),
        n = s.road.length,
        w = 380 / n,
        selected = !h.fx && !s.end && (h.selected || queued.get(s)),
        plan = selected || { cursor: i, last: i, moves: { [i]: h.fx?.choice || 0 } },
        legs = itinerary(s, plan),
        stop = legs[plan.cursor] ? plan.cursor : Number(Object.keys(legs).at(-1) ?? i),
        sel = plan.moves[stop] ?? 0,
        pr = s.end ? s : legs[stop].arrival,
        issue = Object.values(legs).find(leg => leg.arrival.error);
      let art = s.forks
        ? forkMap(s, plan, i, w, h)
        : s.road
            .map(([dist, sky, due], j) => {
              const tag = g(
                200 + (j - (n - 1) / 2) * w,
                48,
                q(-21, -44, 42, 90, j === plan.cursor ? '#fae39f' : W, 12, j === i ? K : L) +
                  t(0, -22, dist, 18) +
                  forecast(sky) +
                  g(-12, 28, li('M-5 -7H5L-5 7H5Z'), 0.75) +
                  t(5, 34, due, 16) +
                  (s.parked?.[j] != null ? cabin(s.parked[j], 0, 60, 0.42) : ''),
                1,
                0,
                j < i ? 0.52 : 1,
              );
              return j >= i ? hit('leg-' + j, tag, h.T('step') + ' ' + (j + 1), j === plan.cursor) : tag;
            })
            .join('');
      if (selected) art += Object.entries(legs).map(([index, leg]) => {
        const j = Number(index), m = leg.move % 5;
        const active = j === stop, bad = leg.arrival.error;
        return g(200 + (j - (n - 1) / 2) * w, s.forks ? 168 : 116,
          q(-22, -13, 44, 26, active ? '#fff1ac' : W, 8, bad ? R : active ? J : L, active ? 2.6 : 1.4) +
          (m ? cabin(m - 1, -10, 0, 0.37) : '') +
          t(m ? 9 : 0, 5, bad ? '!' : leg.arrival.days, 15, bad ? R : J));
      }).join('');
      art += town(h.fx ? 222 : 200, s.forks ? 264 : 228, pr.gear, s.forks ? 0.67 : 0.8, h.fx ? -3 : 0);
      art += t(
        200,
        s.forks ? 328 : 308,
        (selected ? (stop + 1) + ' · ' : '') + h.T('speed') +
          ' ' +
          pr.speed +
          '    ·    ' +
          h.T('water') +
          ' ' +
          pr.water +
          '    ·    ' +
          pr.days +
          ' / ' +
          s.road[stop][2] +
          ' ' +
          h.T('day'),
        17,
        pr.error ? R : J,
      );
      art += loop(4, j => {
        const have = !!(((legs[stop]?.gear ?? s.gear) >> j) & 1),
          on = sel % 5 === j + 1;
        return hit(
          j + 1,
          g(
            56 + 96 * j,
            s.forks ? 383 : 363,
            q(-40, -37, 80, 74, on ? '#fae29f' : have ? '#d9ead1' : W, 15, on ? K : L, on ? 2.5 : 1.6) +
              cabin(j, 0, 3, 0.91) +
              (have ? tick(30, -26, 0.88) : '') +
              (on ? t(-29, -12, have ? '−' : '+', 19, J) : ''),
          ),
          (have ? '−' : '+') + ' ' + h.T('cabin' + j),
        );
      });
      return {
        art,
        h: s.forks ? 430 : 410,
        count:
          h.T('apple') +
          ' ' +
          (selected ? s.fruit + '→' + pr.fruit : s.fruit) +
          ' / ' +
          s.par +
          '   ·   ' +
          s.days +
          ' / ' +
          s.limit +
          ' ' +
          h.T('day'),
        note: issue && selected ? issue.arrival.i + ' · ' + h.T(issue.arrival.error) :
          !s.end && i < n - 1 && !s.forks ? h.T('plan') : '',
        warning: !!(issue && selected),
        buttons:
          h.tool(0, h.T('hold'), sel % 5 ? '' : 'strong') + h.tool('ok', (i + 1) + ' · ' + h.T('go'), 'strong'),
      };
    },
    select(s, k, j) {
      const plan = j || queued.get(s);
      if (k === 'ok') {
        departure = plan;
        return { move: plan?.moves[s.i] ?? 0 };
      }
      const next = amend(s, plan, k);
      // A rejected leg must be fixed before editing stations beyond it.
      const legs = itinerary(s, next);
      if (!legs[next.cursor]) {
        const path = Object.keys(legs);
        next.cursor = Number(path.at(-1));
      }
      return { selected: next };
    },
    guide(m, s) {
      queued.delete(s);
      return s.forks ? [m >= 5 ? 'down' : 'up', m % 5] : [m];
    },
    animate(s, a, m) {
      if (!a.end && departure?.last >= a.i) queued.set(a, { ...departure, cursor: a.i });
      departure = null;
      return [{ ms: 290, choice: m }];
    },
    tutorial: () => town(129, 91, 1, 0.56) + arr(246, 69) + cabin(1, 312, 70, 1.55),
    cover: () => town(321, 228, 7, 1.52, -3) + glint(501, 85, 1.38) + glint(121, 102, 1.04),
  };

  view.value = s => s.fruit * 100 - s.days;
  Ink.mount(rules, view);
})();
