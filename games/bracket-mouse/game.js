(function () {
  'use strict';
  const pairs = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (i >> 1 !== j >> 1) pairs.push(10 * i + j);
  function finals(a, c) {
    const rounds = [a.map(id => [id, id])];
    while (rounds.at(-1).length > 1) {
      const b = rounds.at(-1),
        out = [];
      for (let i = 0; i < b.length; i += 2) {
        let [x, y] = [b[i], b[i + 1]];
        if (x[1] < y[1] || (x[1] === y[1] && x[0] > y[0])) [x, y] = [y, x];
        if (x[0] === 8 && y[0] === 4) [x, y] = [y, x];
        out.push([x[0], Math.max(1, x[1] - c[y[0]]), c[y[0]], y[0]]);
      }
      rounds.push(out);
    }
    return rounds;
  }
  function flip(a, m) {
    const b = a.slice(),
      i = Math.floor(m / 10),
      j = m % 10;
    [b[i], b[j]] = [a[j], a[i]];
    return b;
  }
  function won(s, a) {
    const b = finals(a, s.cost);
    return b[3][0][0] === s.goal && (!s.other || b[2].some(x => x[0] === s.other));
  }
  function start([a, cost, goal, other, left]) {
    return { a, cost, goal, other, left };
  }
  function apply(s, m) {
    let a = flip(s.a, m),
      left = s.left - 1;
    return { ...s, a, left, end: won(s, a) ? 1 : left ? 0 : -1 };
  }
  function search(s) {
    if (won(s, s.a)) return [];
    const queue = [[s.a, []]],
      seen = new Set();
    for (const [a, path] of queue) {
      for (const m of pairs) {
        const b = flip(a, m),
          key = b.join('');
        if (seen.has(key)) continue;
        seen.add(key);
        if (won(s, b)) return [...path, m];
        if (path.length + 1 < s.left) queue.push([b, [...path, m]]);
      }
    }
  }
  // Rehearsals are disposable. Only an individual legal swap ever enters
  // the original move log, so saved games and review still use one move per turn.
  function forecast(s, plan) {
    let at = s;
    const steps = [];
    for (const m of plan?.swaps || []) {
      if (at.end || !at.left || !pairs.includes(m)) break;
      steps.push([at.a[Math.floor(m / 10)], at.a[m % 10]]);
      at = apply(at, m);
    }
    return { at, steps };
  }
  function select(s, k, j) {
    const swaps = j?.swaps || [];
    if (k === 'ok' && swaps.length) return { move: swaps[0] };
    if (k === 'trim') {
      const kept = j.from != null ? swaps : swaps.slice(0, -1);
      return { selected: kept.length ? { swaps: kept } : null };
    }
    if (!Number.isInteger(k) || k < 0 || k >= 8) return { selected: j };
    if (swaps.length && forecast(s, j).at.end) return { selected: k };
    const from = typeof j === 'number' ? j : j?.from;
    if (from != null && from >> 1 !== k >> 1) {
      const m = Math.min(k, from) * 10 + Math.max(k, from);
      return { selected: { swaps: [...swaps, m] } };
    }
    const next = from === k ? null : k;
    return { selected: swaps.length ? { swaps, from: next } : next };
  }
  const rules = {
    forecast,
    select,
    start,
    moves: s => (s.end ? [] : pairs),
    apply,
    hint: s => search(s)?.[0],
    search,
    won,
    finals,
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
  const pad = (x, y, w, h, f = 'transparent') => q(x, y, w, h, f, 11, N, 0);
  const band = (x, y, body, color = Y) => g(x, y, q(-25, -13, 50, 26, color, 12, K, 1.4) + body);
  const halo = (x, y, r = 32) => c(x, y, r + 4, '#fff3af99', '#e39936', 3) + c(x, y, r, N, '#fff4c9', 2);
  const num = (x, y, v, col = K) => c(x, y, 12, col, W) + t(x, y + 6, v, 16, W);
  function face(id, x, y, z = 1, win = 0) {
    if (id === 6 || id === 7 || id === 2) return animal(x, y, id === 6 ? 2 : id === 7 ? 1 : 0, z, win);
    const fur = [0, '#f3cc7d', 0, '#c8905c', '#b6adb4', '#e4ba78', 0, 0, '#97b8c3'][id];
    let a = loop(2, i =>
      g(
        i ? 16 : -16,
        -13,
        [
          '',
          d('M-6 4Q-10 -17 3 -8Q10 -6 5 5', fur),
          '',
          li('M0 2L-2 -25M-2 -14L-11 -20', K, 4) + e(-6, 0, 11, 6, fur),
          c(-4, -6, 14, fur) + dot(-4, -6, 9, P),
          e(-5, 4, 10, 18, '#bc744e'),
          '',
          '',
          e(-7, 7, 15, 23, fur) + e(-8, 6, 10, 16, '#e9b19f', N),
        ][id],
        i ? '-1 1' : 1,
      ),
    );
    a += e(0, 1, 26, 22, fur) + li('M-17 -11q6 -6 14 -6', W, 2.5);
    for (const k of [-1, 1])
      a +=
        dot(16 * k, 7, 4, P) + (win ? li(`M${k * 10 - 4} 1q4 -6 8 0`, K, 2.5) : e(k * 10, 0, 2.4, 3.5, K, N));
    a +=
      id === 8
        ? d('M-5 5Q-5 35 12 27L11 18Q5 21 5 5', fur) + li('M-4 12h5m-4 5h3')
        : id === 1
          ? d('M-7 5L0 12 7 5 0 2Z', O)
          : e(0, 9, 10, 7, W, N) +
            e(0, 5, 4, 3, id === 4 ? R : K) +
            li('M0 8q-2 6 -5 3M0 8q2 6 5 3') +
            (id === 4 ? li('M-13 9l-17 -3M-14 14l-16 4M14 9l16 -3M14 14l15 4', K, 1.3) : '');
    return g(x, y, a, z);
  }
  const crown = (x, y, z = 1) =>
    g(
      x,
      y,
      d('M-16 8L-21 -9 -8 -2 0 -16 8 -2 21 -9 16 8Z', Y) +
        li('M-14 3h28', W, 2) +
        dot(-21, -10, 3, O) +
        dot(0, -16, 3, O) +
        dot(21, -10, 3, O) +
        c(0, -3, 3, P),
      z,
    );
  function bracket(s, j, editing = false, round = 3) {
    const { at, steps } = forecast(s, j);
    const a = at.a, b = finals(a, s.cost);
    let art =
      q(103, 3, 194, 51, '#ffefc6', 21, L) +
      crown(130, 31, 0.76) +
      hit(81, face(s.goal, 166, 30, 0.7) + pad(145, 5, 46, 46)) +
      t(204, 34, '›', 25) +
      hit(82, face(s.other || 8, 262, 29, 0.7) + (!s.other ? cross(261, 30) : '') + pad(237, 4, 49, 47)) +
      c(230, 29, 11, '#c2d0cf') +
      t(230, 34, 2, 14);
    if (!s.other && !editing)
      art = q(143, 3, 114, 51, '#ffefc6', 21, L) + crown(175, 31, 0.85) + face(s.goal, 219, 31, 0.78);
    if (!editing) art = art.replaceAll(/ role="button".*? data-choice="8[12]"/g, '');
    const recent = j?.swaps?.at(-1);
    for (let i = 0; i < 8; i++) {
      const y = 98 + 81 * (i % 4),
        x = i < 4 ? 42 : 358,
        X = i < 4 ? 116 : 284,
        dir = i < 4 ? 1 : -1,
        v = a[i],
        sel = j === i || (j?.from != null ? j.from === i : Math.floor(recent / 10) === i || recent % 10 === i);
      art += li(`M${x} ${y}h${dir * 51}v${i % 2 ? -41 : 41}h${dir * 24}`, b[1][i >> 1][0] === v ? G : L, 3);
      art += hit(
        i,
        g(
          x,
          y,
          q(-37, -37, 74, 74, sel ? '#ffdf84' : W, 14, sel ? O : K, sel ? 3 : 1.5) +
            face(v, 0, -8, 0.74) +
            num(-17, 23, v) +
            t(16, 29, '−' + s.cost[v], 17, R),
        ),
        String(v),
      );
      if (editing) art += hit(i + 10, pad(x - 1, y + 3, 38, 35, '#e59a5322'));
    }
    for (let i = 0; i < 4; i++) {
      let x = i < 2 ? 116 : 284,
        y = 139 + (i % 2) * 162,
        z = i < 2 ? 1 : -1;
      art += li(`M${x} ${y}v${i % 2 ? -81 : 81}h${z * 39}`, G, 2.5);
    }
    art += li('M151 220H249M200 220V133', G, 3);
    for (let r = 1; r <= round; r++)
      for (let [i, [id, hp, cost]] of b[r].entries()) {
        const x = r === 1 ? (i < 2 ? 116 : 284) : r === 2 ? (i ? 248 : 152) : 200,
          y = r === 1 ? 139 + (i % 2) * 162 : r === 2 ? 220 : 111;
        art += g(
          x,
          y,
          c(0, 0, 28, r === 3 ? '#ffe5a2' : '#f4efd8', r === 3 ? O : L) +
            face(id, 0, -5, 0.68, Number(r === 3)) +
            num(-11, 23, hp, J) +
            t(17, 29, '−' + cost, 15, R) +
            (r === 3 ? crown(0, -36, 0.78) : ''),
        );
      }
    if (steps.length) {
      steps.forEach(([first, second], i) => {
        const x = 200 + (i - (steps.length - 1) / 2) * 74;
        art += g(x, 358,
          q(-34, -17, 68, 34, i ? '#f4efd8' : '#ffe5a2', 10, i ? L : O) +
          t(0, 6, first + '↔' + second, 17));
      });
    } else if (round === 3) art += face(4, 162, 353, 0.59) + t(200, 359, '>', 20) + face(8, 238, 353, 0.59);
    return art;
  }
  function gamesheet(s, j) {
    const a = forecast(s, j).at.a, b = finals(a, s.cost);
    return b.slice(1).flatMap((round, r) =>
      round.map(([id, hp, tax, loser], i) => {
        const p = b[r].slice(2 * i, 2 * i + 2),
          before = p.find(v => v[0] === id)[1];
        const mouse = id === 4 && loser === 8,
          tie = p[0][1] === p[1][1];
        return { ...s, detail: { r, i, id, hp, tax, p, before, mouse, tie } };
      }),
    );
  }

  function matchCard(s, T) {
    const { r, i, id, hp, tax, p, before, mouse, tie } = s.detail;
    let art =
      loop(3, k =>
        g(
          125 + k * 75,
          28,
          loop(4 >> k, u =>
            c((u - ((4 >> k) - 1) / 2) * 14, 0, 5, k === r && u === i ? O : W, k === r ? J : L),
          ),
        ),
      ) + crown(319, 28, 0.69);
    art += p
      .map(([who, power], u) =>
        g(
          102 + u * 196,
          99,
          q(-83, -43, 166, 86, who === id ? '#ffeab0' : W, 16, who === id ? O : L) +
            face(who, -34, 0, 1.08) +
            num(25, -10, power) +
            t(25, 23, '−' + s.cost[who], 19, R),
        ),
      )
      .join('');
    art += t(200, 107, '×', 24);
    art +=
      q(30, 172, 340, 94, '#e3ecd6', 17, J) +
      face(id, 85, 219, 1.17, 1) +
      t(239, 227, before + ' − ' + tax + ' ' + (before - tax < hp ? '→' : '=') + ' ' + hp, 27, J);
    if (r === 2) art += crown(86, 173, 1.04);
    return { art, h: 286, caption: T(mouse ? 'mouseWins' : tie ? 'tied' : 'drain') };
  }

  const view = {
    study: gamesheet,
    select,
    guide: m => [Math.floor(m / 10), m % 10],
    animate: (s, b) => [1, 2, 3].map(round => ({ ms: 210, round, b })),
    draw(s, { T, fx, tool, selected: j }) {
      if (s.detail) return matchCard(s, T);
      const plan = j?.swaps?.length || 0;
      const chained = plan && s.left > 1;
      return {
        art: bracket(fx?.b || s, j, false, fx?.round),
        count: T('swap') + ' ' + s.left,
        note: chained ? T('rehearse') : !plan ? T(s.other ? 'newRule' : 'quick') : T('power'),
        buttons: tool('study', T('study')) +
          (chained ? tool('trim', '↶ ' + T('trim')) : '') +
          (plan ? tool('ok', T('swap') + (chained ? ' ①' : ''), 'strong') : ''),
      };
    },
    tutorial: () =>
      face(4, 57, 65, 1.55) +
      t(127, 72, '>', 37) +
      face(8, 194, 63, 1.5) +
      arr(260, 65) +
      face(4, 328, 76, 1.42, 1) +
      crown(327, 21),
    cover: () =>
      g(
        310,
        233,
        shade(0, 63, 110) +
          q(-76, 7, 152, 56, T, 4) +
          q(-81, 3, 162, 14, Y, 4) +
          d('M-18 6Q-55 23 -50 58Q-34 54 -17 62L0 29 20 62 45 54 21 9', R) +
          c(0, 26, 20, Y) +
          star(0, 25, 0.8, W) +
          face(4, 0, -41, 2.28, 1) +
          crown(0, -121, 1.8) +
          glint(-79, -74, 1.6) +
          glint(81, -43, 1.4),
        1.11,
      ) +
      g(154, 263, shade(0, 45, 55) + face(8, 0, -2, 1.7), 1, -10) +
      g(488, 260, shade(0, 42, 53) + face(6, 0, 0, 1.7), 1, 9) +
      li('M166 169l-21 -17m39 6 -11 -22M444 145l19 -24m-10 45 22 -11', O, 4),
  };
  const encode = s => 'M' + s.a.join('') + s.cost.slice(1).join('') + s.goal + s.other;
  const decode = code => [
    code.slice(1, 9).split('').map(Number),
    [0, ...code.slice(9, 17).split('').map(Number)],
    +code[17],
    +code[18],
    3,
  ];
  view.creator = {
    control(s, key, label) {
      const i = +key, name = k => label('match', k);
      if (i === 81 || i === 82)
        return [name(i - 81) + ' · ' + (i === 81 ? s.goal : s.other || label('any'))];
      const id = s.a[i % 10], player = name(2) + ' ' + id;
      return i < 10 ? [player, s.sel === i] : [player + ' · ' + name(3) + ' ' + s.cost[id]];
    },
    pending: s => s.sel != null,
    height: 390,
    code: encode,
    decode,
    open(code, strict) {
      if (!code) return start([...book[0].slice(0, 4), 3]);
      if (!/^M[1-8]{8}[0-4]{8}[1-8][0-8]$/.test(code) || new Set(code.slice(1, 9)).size !== 8) return null;
      return start(decode(code));
    },
    toggle(s, k) {
      k = +k;
      if (k === 81) s.goal = (s.goal % 8) + 1;
      else if (k === 82) s.other = (s.other + 1) % 9;
      else if (k >= 10) {
        const id = s.a[k - 10];
        s.cost = s.cost.slice();
        s.cost[id] = (s.cost[id] + 1) % 5;
      } else if (s.sel != null) {
        s.a = flip(s.a, 10 * s.sel + k);
        s.sel = null;
      } else s.sel = k;
    },
    draw: s => bracket(s, s.sel, true),
    check: s => (s.goal === s.other ? 0 : search(s)?.length || 0),
  };

  Ink.mount(rules, view);
})();
