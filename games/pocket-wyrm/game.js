(function () {
  'use strict';
  // Backpack cells: . gap, * apple, + plum, # parcel, $ crown, o body.
  const dirs = [-5, 1, 5, -1];
  function start([board, head, dir, par, gates, tail]) {
    return { board, head, dir, par, gates, eaten: 0, ...(tail != null ? { body: [head, tail] } : {}) };
  }
  function ahead(s, path = []) {
    let p = s.head;
    while (true) {
      const t = p + dirs[s.dir];
      if (t < 0 || t >= s.board.length || Math.abs((t % 5) - (p % 5)) > 1) return -1;
      if (s.gates?.includes(t)) {
        if (path.includes(t)) return -1;
        p = s.gates.find(v => v !== t);
        path.push(t, p);
        continue;
      }
      path.push(t);
      if (s.board[t] !== '.') return t;
      p = t;
    }
  }
  const moves = s => [
    0,
    1,
    2,
    3,
    ...[...s.board].flatMap((v, i) =>
      v !== 'o' && v !== '.' && v !== '@' && s.board.includes('.') ? [4 + i] : [],
    ),
  ];
  function feed(s, m) {
    let board = [...s.board],
      dir = m < 4 ? m : s.dir;
    if (m >= 4) {
      const gap = board.indexOf('.');
      board[gap] = board[m - 4];
      board[m - 4] = '.';
    }
    const next = { ...s, board: board.join(''), dir };
    const path = [],
      target = ahead(next, path),
      cell = board[target];
    const error = target === -1 ? 'empty' : cell === 'o' ? 'self' : cell === '$' ? 'crown' : cell === '#' ? 'pack' : '';
    if (error) return { ...next, error, end: -1, target, path };
    board[target] = '.';
    // Keep the body in feeding order. Portals can make consecutive segments
    // non-adjacent, so walking neighbouring grid cells cannot recover the tail.
    const grow = cell === '*' ? path.find(v => board[v] !== '@') : null;
    const body = s.body && (grow != null ? [grow, ...s.body] : s.body.slice().reverse());
    const head = body ? body[0] : (grow ?? s.head);
    board[head] = 'o';
    return {
      ...next,
      head,
      ...(body ? { body } : {}),
      path,
      board: board.join(''),
      target,
      meal: cell,
      eaten: s.eaten + 1,
      end: board.some(v => v === '*' || v === '+') ? 0 : 1,
    };
  }
  function hint(s, seen = new Set()) {
    const key = s.board + ',' + s.head + ',' + s.dir + (s.body ? '/' + s.body.join() : '');
    if (seen.has(key)) return null;
    seen.add(key);
    for (const m of moves(s)) {
      const a = feed(s, m);
      if (a.end === 1 || (!a.end && hint(a, seen) != null)) return m;
    }
    return null;
  }
  const rules = { start, moves, apply: feed, hint, ahead };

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
  function pocket(on) {
    return (
      d('M-24 -20Q0 -23 24 -20L22 15Q0 32 -22 15Z', on ? '#8bbfae' : '#8bb5c2') +
      dash('M-19 -12v24Q0 25 19 12v-24', W, 1.5) +
      e(0, -18, 23, 6, '#3d6573') +
      li('M-19 -20q17 -3 33 0', W, 1.2) +
      g(0, 1, arr(0, 0, 90, W, 0.73)) +
      (on ? glint(20, -16, 0.78) : '')
    );
  }
  function jumpMeal(s, pr, fx, board, x, y) {
    const [entry, exit] = pr.path.filter(p => s.gates.includes(p));
    const a = fx.jump === 1 ? pr.target : entry,
      b = fx.jump === 1 ? exit : s.head;
    return g(
      x(b),
      y(b),
      `<g class="rush" style="--dx:${x(a) - x(b)}px;--dy:${y(a) - y(b)}px">${treasure(board[pr.target], 0, 0, 0.82)}</g>`,
    );
  }
  function pathMarks(s, a, x, y) {
    const at = a.path.indexOf(s.gates[0]),
      bt = a.path.indexOf(s.gates[1]),
      color = a.error ? R : J;
    const p = a.path[Math.min(at, bt)],
      q = a.path[Math.max(at, bt)];
    return (
      dash(`M${x(p)} ${y(p) - 19}L${x(q)} ${y(q) - 19}`, '#386779', 2.7) +
      arr(x(q), y(q), (a.dir - 1) * 90, color, 0.87)
    );
  }

  function chest(x, y, w, h) {
    return g(
      x,
      y,
      q(w / 2 - 47, -22, 94, 34, T, 10) +
        q(w / 2 - 36, -13, 72, 19, W, 6) +
        q(-7, 0, w + 14, h + 11, '#c5844f', 18) +
        q(1, 7, w - 2, h - 5, '#ffe9bc', 12) +
        loop(2, j => g(j ? w - 42 : 19, -2, q(0, -4, 23, 14, Y, 4) + li('M7 3h9'))),
    );
  }
  function treasure(v, x, y, z = 1) {
    const shape =
      v === '*'
        ? fruit(0, 0, 2, 1.28)
        : v === '+'
          ? fruit(0, 0, 4, 1.26)
          : v === '$'
            ? d('M-20 10L-24 -14 -9 -5 0 -20 9 -6 24 -14 20 12Z', Y) +
              q(-21, 9, 42, 8, Y, 3) +
              c(0, 1, 4, R) +
              glint(21, -17, 0.66)
            : q(-22, -16, 44, 34, '#d6ae88', 5) +
              li('M-9 -16v34M9 -16v34M-6 -17v-6H6v6', K, 2.4) +
              q(-5, -4, 10, 8, Y, 2);
    return g(x, y, shade(0, 17, 24) + shape, z);
  }
  const arrows = ['↑', '→', '↓', '←'];
  const view = {
    draw(s, h) {
      const sel = h.fx?.choice ?? h.selected,
        dir = sel != null && sel < 4 ? sel : s.dir,
        n = s.board.length,
        w = 72,
        x = i => 56 + (i % 5) * w,
        y = i => 74 + Math.floor(i / 5) * w;
      const pr = sel == null || s.end ? null : rules.apply(s, sel),
        gap = s.board.indexOf('.'),
        board = [...s.board],
        can = rules.moves(s);
      if (sel >= 4) {
        board[gap] = board[sel - 4];
        board[sel - 4] = '.';
      }
      let art = chest(20, 32, 360, (n / 5) * w + 5);
      art += loop(n, i => {
        let bg = q(
          -34,
          -34,
          68,
          68,
          pr?.target === i ? (pr.error ? '#ffbfa6' : '#c7dfad') : '#faeacc',
          8,
          pr?.target === i ? K : L,
          pr?.target === i ? 2.3 : 1,
        );
        let v = board[i],
          key = i === gap && sel >= 4 ? sel : i + 4;
        if (v === '.')
          return g(
            x(i),
            y(i),
            bg + dash('M-21 -22h42v44h-42Z', L, 2) + (i === gap || sel === i + 4 ? arr(0, 0, 90, J, 0.8) : ''),
          );
        if (v === '@') return g(x(i), y(i), bg + pocket(pr?.path.includes(i)));
        if (v === 'o')
          return g(
            x(i),
            y(i),
            bg + (i !== s.head ? c(0, 0, 27, '#91be96') + li('M-14 -4q6 10 13 0t14 0M-9 8q6 8 14 0', J, 2) : ''),
          );
        if (h.fx && pr?.target === i && !pr.error) return g(x(i), y(i), bg);
        const piece = g(x(i), y(i), bg + treasure(v, 0, 0) + (sel === key ? tick(23, -22, 0.85) : ''));
        return can.includes(key) ? hit(key, piece, h.T('swap') + ' ' + (i + 1)) : piece;
      });
      if (pr && s.gates && pr.path.some(v => s.gates.includes(v))) {
        art += '<g pointer-events="none">' + pathMarks(s, pr, x, y) + '</g>';
      }
      if (s.body) {
        const tail = s.body.at(-1);
        const swap = pr?.meal === '+';
        art += g(x(tail), y(tail),
          (swap ? c(0, 0, 31, N, '#814495', 3) : '') +
          (swap ? animal(0, 0, 4, 0.78) : '') +
          g(17, -17, c(0, 0, 15, '#814495', W, 2) +
            li('M-8 -4H8L3 -9M8 4H-8L-3 9', W, 2.5)),
          1, 0, 1, 'class="tail" data-cell="' + tail + '" pointer-events="none"');
      }
      if (h.fx?.jump) art += jumpMeal(s, pr, h.fx, board, x, y);
      else if (h.fx && pr?.target >= 0 && !pr.error) {
        const tx = pr.target;
        art += g(
          x(s.head),
          y(s.head),
          `<g class="rush" style="--dx:${x(tx) - x(s.head)}px;--dy:${y(tx) - y(s.head)}px">${treasure(board[tx], 0, 0, 0.8)}</g>`,
        );
      }
      art += g(
        x(s.head),
        y(s.head),
        animal(0, 0, 4, 0.87, h.fx ? 1 : 0, dir === 3 ? -7 : 6) +
          g(0, 0, arr(32, 0, 0, pr?.error ? R : J, 0.92), 1, (dir - 1) * 90),
        1, 0, 1, 'pointer-events="none"',
      );
      const by = (n / 5) * w + 89;
      art += loop(4, j =>
        hit(
          j,
          g(
            83 + j * 78,
            by,
            q(-33, -27, 66, 54, dir === j ? '#aacc99' : W, 16, dir === j ? J : L, 2) +
              arr(0, 0, (j - 1) * 90, J, 1.18),
          ),
          arrows[j],
        ),
      );
      return {
        art,
        h: by + 35,
        count: h.T('eat') + ' ' + s.eaten + ' / ' + s.par,
        note: pr
          ? h.T(pr.error === 'crown' ? 'crownRisk' : pr.error || (pr.meal === '+' ? (s.body ? 'flipMeal' : 'berry') : 'grow'))
          : s.body ? h.T('tailMeal') : '',
        warning: !!pr?.error,
        buttons:
          sel == null ? '<button disabled>' + h.T('eat') + '</button>' : h.tool('ok', h.T('eat'), 'strong'),
      };
    },
    select: (s, k, j) => (k === 'ok' ? { move: j } : { selected: k === j ? null : k }),
    animate: (s, a, m) =>
      a.gates && !a.error && a.path.some(i => a.gates.includes(i))
        ? [
            { choice: m, jump: 1, ms: 295 },
            { choice: m, jump: 2, ms: 290 },
          ]
        : [{ choice: m, ms: 285 }],
    tutorial: () =>
      animal(77, 71, 4, 1.24) +
      arr(152, 72) +
      fruit(225, 73, 2, 1.55) +
      treasure('$', 320, 71, 1.29) +
      cross(352, 41),
    cover: () =>
      g(
        320,
        204,
        chest(-172, -99, 344, 188) +
          treasure('#', -111, -42, 1.55) +
          treasure('$', 110, -43, 1.62) +
          treasure('#', 114, 40, 1.46) +
          animal(-57, 18, 4, 1.83, 0, 9) +
          fruit(43, 31, 2, 1.87) +
          glint(70, -63),
        1.18,
        -5,
      ),
  };

  Ink.mount(rules, view);
})();
