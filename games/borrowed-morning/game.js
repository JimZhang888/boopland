(function () {
  'use strict';
  // Each day has two time slots. Overtime uses the *next* slot without changing the weather.
  function start([calendar, target, paint, stitch, next = []]) {
    return {
      calendar,
      target,
      paint,
      stitch,
      next,
      at: 0,
      shows: 0,
      cloth: 0,
      set: 0,
      wet: 0,
      reserve: 0,
      drying: false,
      ready: false,
      ticket: true,
      night: false,
      used: -1,
      history: [],
    };
  }
  function day(s) {
    return Math.floor(s.at / 2) - Number(s.night);
  }
  // There is room backstage for either the next set or the next batch of costumes.
  const nextBill = s => s.next[0] || [s.paint, s.stitch];
  const overtime = m => m >= 5 && m < 10;
  function moves(s) {
    if (s.end) return [];
    const weather = s.calendar[day(s)],
      out = [];
    if (s.set < s.paint && !s.ready) out.push(1);
    if (s.cloth < s.stitch && !s.ready) out.push(2);
    if (s.set === s.paint && !s.wet && s.cloth === s.stitch && !s.ready && weather === '0') out.push(3);
    if (s.ready && weather !== '2' && (s.at % 2 || s.night)) out.push(4);
    if ((s.ticket || s.reserve) && s.shows + 1 < s.target && s.set === s.paint && s.cloth === s.stitch) {
      const [paint, stitch] = nextBill(s);
      if (s.reserve >= 0 && s.reserve < paint) out.push(11);
      if (s.reserve <= 0 && -s.reserve < stitch) out.push(12);
    }
    if (s.ticket && s.at % 2 && !s.night && s.at + 1 < s.calendar.length * 2)
      return [...out, 0, ...out.filter(k => k < 5).map(k => k + 5), 5];
    return [...out, 0];
  }
  function apply(s, m) {
    const b = { ...s, history: [...s.history, m % 5 + (m >= 10 ? 10 : 0)] },
      k = m % 5;
    if (m >= 10) {
      b.ticket = false;
      b.reserve += k === 1 ? 1 : -1;
      b.drying = b.reserve === nextBill(s)[0];
    } else if (k === 1) {
      b.set++;
      if (b.set === s.paint) b.wet = 1;
    }
    if (k === 2 && m < 10) b.cloth++;
    if (k === 3) b.ready = true;
    if (k === 4) {
      b.shows++;
      if (s.next.length) {
        [b.paint, b.stitch] = s.next[0];
        b.next = s.next.slice(1);
      }
      b.set = Math.max(0, s.reserve);
      b.cloth = Math.max(0, -s.reserve);
      b.wet = Number(s.drying);
      b.reserve = 0;
      b.drying = false;
      b.ready = false;
    }
    b.at++;
    b.night = overtime(m);
    if (b.night) {
      b.ticket = false;
      b.used = day(s);
    }
    if (day(b) !== day(s)) {
      b.wet = 0;
      b.drying = false;
    }
    if (b.shows === s.target) b.end = 1;
    else if (b.at === s.calendar.length * 2) b.end = -1;
    return b;
  }
  function plan(s) {
    const memo = new Map();
    function find(a) {
      if (a.end)
        return a.end === 1 ? { value: 100 - a.at + Number(a.ticket) * 0.25, path: [] } : { value: -1 };
      const id = [a.at, a.shows, a.cloth, a.set, a.wet, a.reserve, +a.drying, +a.ready, +a.ticket, +a.night].join();
      if (memo.has(id)) return memo.get(id);
      let res = { value: -1 };
      for (const m of moves(a)) {
        const v = find(apply(a, m));
        if (v.value > res.value) res = { value: v.value, path: [m, ...v.path] };
      }
      memo.set(id, res);
      return res;
    }
    return find(s);
  }
  const rules = { start, day, apply, moves, plan, hint: s => plan(s).path?.[0] };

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
  const pad = (x, y, w, h, f = N) => q(x, y, w, h, f, 11, 'transparent', 0);
  const band = (x, y, body, color = Y) => g(x, y, q(-25, -13, 50, 26, color, 12, K, 1.4) + body);
  const halo = (x, y, r = 32) => c(x, y, r + 4, '#fff3af99', '#e39936', 3) + c(x, y, r, N, '#fff4c9', 2);
  const num = (x, y, v, col = K) => c(x, y, 12, col, W) + t(x, y + 6, v, 16, W);
  const sun = (x, y, z) =>
    g(x, y, loop(8, i => g(0, 0, li('M0 -14v-4', O, 2), 1, i * 45)) + c(0, 0, 10, Y), z);
  const sky = (i, x, y, z = 1) =>
    g(
      x,
      y,
      +i === 0
        ? sun(0, 0, 1)
        : d('M-12 3Q-23 1 -16 -8L-11 -9Q-7 -22 5 -13L9 -7Q20 -8 17 2Z', i == 2 ? '#a49bac' : '#bdced3') +
            (i == 2 ? d('M1 0L-9 12H-1L-4 20 9 7H3L7 0Z', Y) : li('M-8 7l-3 6M1 7l-3 6M10 7l-3 6', B, 3)),
      z,
    );
  const act = (i, x, y, z = 1) =>
    g(
      x,
      y,
      [
        d('M8 -18Q-27 1 14 12Q0 27 -14 10Q-26 -10 8 -18', Y),
        g(
          0,
          0,
          q(-4, -2, 8, 23, T, 4) +
            q(-13, -18, 26, 18, W, 2) +
            q(-14, -19, 28, 8, G, 2) +
            li('M-8 -10v4M7 -9v3', G, 2),
          1,
          21,
        ),
        d('M-5 -15Q0 -9 6 -15L19 -6 14 1 8 -1 16 17H-16L-8 -1 -14 1 -19 -6Z', P) +
          li('M-9 1H9M-12 11h24', W, 3),
        d('M-19 -12Q-3 -4 19 -13Q19 14 0 18Q-19 11 -19 -12', Y) +
          e(-8, 0, 4, 3, K) +
          e(8, 0, 4, 3, K) +
          li('M-6 7q6 6 12 0', R, 2.5),
        star(0, 0, 1.22),
      ][i],
      z,
    );
  const jobMark = (k, x, y) =>
    act(k % 5, x, y, 0.61) + (k >= 10 ? arr(x + 10, y - 10, 0, J, 0.37) : '');
  const theater = (x, y, z = 1, shown = false) =>
    g(
      x,
      y,
      shade(0, 53, 121) +
        q(-119, -39, 238, 87, '#f9dfae', 5) +
        q(-129, 34, 258, 17, T, 4) +
        d('M-117 34V-36H118V34', '#bad2c0') +
        d('M-105 34Q-66 -15 -26 20Q16 -7 100 26V34', '#7da677', N) +
        sun(29, -16, 0.79) +
        loop(2, i =>
          g(
            i ? 115 : -115,
            0,
            d('M0 -45H49Q42 -2 18 9L34 34Q18 42 -3 32Z', '#d6785d') +
              li('M24 -26Q21 -4 9 3M10 17L16 32', '#a2503d', 3) +
              li('M-1 8L20 6', Y, 5),
            i ? '-1 1' : 1,
          ),
        ) +
        q(-128, -49, 256, 21, '#ca654d', 8) +
        loop(11, i => c(-110 + i * 22, -39, 4, '#ffe9a4')) +
        (shown
          ? buddy(-15, 3, 0, 0.72, 1, 7) + buddy(23, 6, 1, 0.64, 1, -11) + glint(54, -9)
          : act(3, 0, 5, 1.1)),
      z,
    );
  const view = {
    select(s, k, j) {
      return k === 9 ? { selected: j === 9 ? null : 9 } : { move: k + (j === 9 ? 5 : 0) };
    },
    guide: m => (overtime(m) ? [9, m - 5] : [m]),
    animate: (s, b, m) => [{ ms: m % 5 === 4 ? 500 : 190, b, job: m % 5 }],
    draw(s, { T, fx, tool, selected }) {
      s = fx?.b || s;
      const names = T('jobs').split('/'),
        cur = day(s),
        w = Math.min(64, 382 / s.calendar.length),
        ms = moves(s),
        possible = ms.includes(5),
        later = selected === 9;
      let art =
        theater(200, 59, 0.99, s.ready || fx?.job === 4) +
        g(42, 58, act(4, 0, -8, 1.14) + t(0, 26, s.shows + '/' + s.target, 17));
      if (s.shows + 1 < s.target) {
        const [paint, stitch] = nextBill(s);
        art += g(
          360,
          53,
          arr(0, -34, 0, J, 0.56) +
            act(1, -12, -4, 0.58) +
            t(13, 2, (s.reserve > 0 ? s.reserve + '/' : '') + paint, 17, s.reserve > 0 ? J : K) +
            act(2, -12, 24, 0.58) +
            t(13, 30, (s.reserve < 0 ? -s.reserve + '/' : '') + stitch, 17, s.reserve < 0 ? J : K),
        );
      }
      art += loop(s.calendar.length, i => {
        const time = i === cur,
          skip = (s.used >= 0 && i === s.used + 1) || (later && i === cur + 1);
        let card =
          q(-w / 2 + 2, -23, w - 4, 121, time ? '#ffe7a1' : W, 8, time ? O : L, time ? 2.8 : 1.4) +
          sky(s.calendar[i], 0, 0, 0.88);
        for (let j = 0; j < 2; j++) {
          const k = i * 2 + j,
            y = 43 + 32 * j;
          card += q(
            -17,
            y - 15,
            34,
            30,
            k === s.at && !s.night ? '#b5d8bd' : '#f6ebd3',
            7,
            k === s.at && !s.night ? J : L,
          );
          if (skip && !j) card += li(`M-12 ${y + 10}l24 -20`, R, 3);
          else if (k < s.at) card += jobMark(s.history[k], 0, y);
          else if (k === s.at && !s.night) card += arr(0, y, 0, J, 0.61);
        }
        if (s.used === i || (later && time))
          card += g(
            w * 0.35,
            95,
            c(0, 0, 15, Y) +
              (i * 2 + 2 < s.at ? jobMark(s.history[i * 2 + 2], 0, 0) : arr(0, 0, 0, J, 0.6)),
          );
        return g(200 + (i - (s.calendar.length - 1) / 2) * w, 144, card);
      });
      for (let i = 1; i <= 4; i++) {
        const prep = !later && ms.includes(i + 10);
        const choice = prep ? i + 10 : i;
        let ok = ms.includes(choice),
          amount = prep ? nextBill(s)[i - 1] : [0, s.paint, s.stitch, 1, 1][i],
          now = prep ? Math.abs(s.reserve) : [0, s.set, s.cloth, +s.ready, 0][i];
        const tag = g(
          48 + 78 * (i - 1),
          321,
          q(-35, -46, 70, 94, prep ? '#d8ebd3' : ok ? W : '#f5e9d3', 11, ok ? J : L, ok ? 2.4 : 1.2) +
            act(i, 0, -10, 1.25) +
            loop(amount, j => c((j - (amount - 1) / 2) * 16, 27, 6, j < now ? G : W, L)) +
            (prep
              ? arr(18, -31, 0, J, 0.57)
              : i === 1 && s.wet
              ? act(0, 21, -31, 0.57)
              : i === 3
                ? sun(21, -31, 0.5)
                : i === 4
                  ? arr(20, -32, 0, O, 0.49)
                  : ''),
          1,
          0,
          ok || now ? 1 : 0.45,
        );
        art += ok ? hit(choice, tag, (prep ? T('next') + ' · ' : '') + names[i]) : tag;
      }
      art += hit(0, g(357, 320, q(-31, -45, 62, 93, W, 12, L) + act(0, 0, 0, 1.13)), names[0]);
      return {
        art,
        count: '★ ' + s.shows + '/' + s.target,
        buttons: possible ? tool(9, T('ticket') + (later ? ' ✓' : ''), later ? 'strong' : '') : '',
        note: T(
          s.night
            ? 'now'
            : later
              ? 'borrow'
              : ms.includes(11) || ms.includes(12)
                ? 'reserve'
                : s.ready && !ms.includes(4)
                ? 'showtime'
                : s.wet
                  ? 'dry'
                  : s.set === s.paint && s.cloth === s.stitch && !s.ready && !ms.includes(3)
                    ? 'sunny'
                    : s.calendar[cur] === '2'
                      ? 'newRule'
                      : 'quick',
        ),
      };
    },
    result: s =>
      '★ ' +
      s.shows +
      ' / ' +
      s.target +
      ' · ◷ ' +
      s.at +
      ' / ' +
      s.calendar.length * 2 +
      ' · ' +
      tr(s.end > 0 ? 'passed' : 'retryNote'),
    value: s => -s.at,
    tutorial: () =>
      loop(4, i => act(i + 1, 55 + 97 * i, 76, 1.5) + (i < 3 ? arr(107 + i * 97, 73, 0, J, 0.66) : '')),
    cover: () =>
      theater(320, 164, 1.76, true) +
      g(
        294,
        289,
        q(-95, -24, 190, 67, W, 6) +
          dash('M13 -24V43') +
          sun(-50, 10, 1.33) +
          arr(0, 10) +
          act(0, 54, 10, 1.38),
        1.1,
        -10,
      ) +
      glint(466, 262, 1.45),
  };

  // A seven-day playbill can be shared offline. Validate the calendar before enabling play.
  const parseWeek = code => [code.slice(1, 8), +code[8], +code[9], +code[10]];
  view.creator = {
    control(row, key, label) {
      const i = +key;
      if (i < 7) return [BooplandI18n.t('inkMaker.date', { n: i + 1 }) + ' · ' + label('weather', +row[0][i])];
      return [label('weather', i - 4) + ' · ' + row[i - 6]];
    },
    metric: 'half',
    height: 238,
    code: row => 'W' + row.join(''),
    decode: parseWeek,
    open(code) {
      if (!code) return ['0010020', 2, 2, 2];
      if (/^W[0-2]{7}[1-3][1-3][1-2]$/.test(code)) return parseWeek(code);
    },
    check: row => plan(start(row)).path?.length || 0,
    toggle(row, k) {
      if (+k < 7) {
        let days = row[0].split('');
        days[k] = (+days[k] + 1) % 3;
        row[0] = days.join('');
      } else row[k - 6] = (row[k - 6] % (+k === 9 ? 2 : 3)) + 1;
    },
    draw: row =>
      loop(7, i =>
        hit(
          i,
          g(
            35 + 55 * i,
            53,
            q(-24, -44, 48, 94, W, 10, L) + t(0, -14, i + 1, 17) + sky(row[0][i], 0, 17, 1.08),
          ),
        ),
      ) +
      loop(3, i =>
        hit(
          i + 7,
          g(
            77 + 123 * i,
            167,
            q(-55, -43, 110, 87, '#ffe9c0', 16, L) +
              act([4, 1, 2][i], -20, 0, 1.18) +
              t(28, 8, row[1 + i], 25),
          ),
        ),
      ),
  };
  Ink.mount(rules, view);
})();
