(function () {
  'use strict';
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  function start([a, gift, basket, bag, star = -1]) {
    return { a, gift, basket, bag, star, turn: 0 };
  }
  function match(a, p, star) {
    for (const line of lines) {
      if (!line.includes(p) || line.some(i => a[i] < 0)) continue;
      const [x, y, z] = line.map(i => a[i]);
      if (x % 3 === y % 3 && y % 3 === z % 3) return { line, trait: 0 };
      if (Math.floor(x / 3) === Math.floor(y / 3) && Math.floor(y / 3) === Math.floor(z / 3))
        return { line, trait: 1 };
      if (
        line.includes(star) &&
        new Set([x % 3, y % 3, z % 3]).size === 3 &&
        new Set([x, y, z].map(i => Math.floor(i / 3))).size === 3
      )
        return { line, trait: 2 };
    }
  }
  function moves(s) {
    const out = [];
    if (!s.end)
      s.a.forEach((v, i) => {
        if (v >= 0) return;
        const a = s.a.slice();
        a[i] = s.gift;
        if (match(a, i, s.star) || !a.includes(-1)) out.push(i * 10 + 3);
        else s.basket.forEach((_, j) => out.push(10 * i + j));
      });
    return out;
  }
  function apply(s, m) {
    const p = Math.floor(m / 10),
      j = m % 10,
      a = s.a.slice(),
      basket = s.basket.slice();
    a[p] = s.gift;
    const win = match(a, p, s.star);
    const end = win ? (s.turn ? -1 : 1) : a.includes(-1) ? 0 : 2;
    if (!end) basket[j] = s.bag[0];
    return {
      ...s,
      a,
      basket,
      bag: s.bag.slice(1),
      gift: end ? s.gift : s.basket[j],
      turn: 1 - s.turn,
      win,
      end,
      last: p,
    };
  }
  // Negamax, short wins before long wins. Positions in a book have at most six vacancies.
  function evaluate(s) {
    const memo = new Map();
    function value(b, alpha, beta) {
      if (b.end) return b.end === 2 ? 0 : -1 - b.a.filter(v => v < 0).length;
      const key = b.a.map(v => v + 1).join('') + b.gift + b.basket.slice().sort().join('');
      const known = memo.get(key);
      if (known != null) return known;
      let best = -20;
      const ms = moves(b);
      if (ms.some(m => m % 10 === 3))
        return b.a.filter(v => v < 0).length === 1 ? -value(apply(b, ms[0])) : b.a.filter(v => v < 0).length;
      const old = alpha;
      for (const m of ms) {
        const v = -value(apply(b, m), -beta, -alpha);
        best = Math.max(best, v);
        alpha = Math.max(alpha, v);
        if (alpha >= beta) return best;
      }
      if (best > old) memo.set(key, best);
      return best;
    }
    let best = -20,
      move;
    for (const m of moves(s)) {
      const v = -value(apply(s, m), -20, -best);
      if (v > best) {
        move = m;
        best = v;
      }
    }
    return { move, value: best };
  }
  // The other seat can be tested without drawing from the bag or
  // asking the solver for a reply. The real turn still ends at the gift.
  function choice(s, k, j) {
    const trial = j !== null && typeof j === 'object';
    if (k === 'rehearse') return { selected: { place: j, gift: null, reply: null } };
    if (k === 'cancel') return { selected: j.place };
    if (k === 'ok') return { move: trial ? 10 * j.place + j.gift : 10 * j + 3 };
    if (trial) {
      if (k >= 10) return { selected: { ...j, gift: k - 10 } };
      if (k === j.place) return { selected: j.place };
      return { selected: { ...j, reply: j.reply === k ? null : k } };
    }
    if (k >= 10) return j != null ? { move: 10 * j + k - 10 } : { selected: null };
    return { selected: k === j ? null : k };
  }
  function replyLine(s, j) {
    if (j.gift == null || j.reply == null || s.a[j.reply] !== -1 || j.place === j.reply) return null;
    const a = s.a.slice();
    a[j.place] = s.gift;
    a[j.reply] = s.basket[j.gift];
    return match(a, j.reply, s.star);
  }
  const rules = { choice, replyLine, start, moves, apply, evaluate, match, hint: s => evaluate(s).move };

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
  function pet(v, x, y, z = 1, win = false) {
    const kind = v % 3,
      scarf = Math.floor(v / 3);
    const pattern = loop(5, i =>
      scarf === 0
        ? dot(8 * i - 16, 20, 2.2, W)
        : scarf === 1
          ? li(`M${8 * i - 18} 24l6 -9`, W, 2.8)
          : q(8 * i - 19, i % 2 ? 15 : 19, 6, 5, W, 1, N),
    );
    return g(
      x,
      y,
      shade(0, 32, 28) +
        animal(0, -1, [1, 2, 0][kind], 1, win ? 1 : 0) +
        d('M8 18L21 15 29 32 16 31Z', [R, J, B][scarf]) +
        q(-23, 13, 46, 14, [R, J, B][scarf], 6) +
        pattern,
      z,
    );
  }
  const view = {
    duo: true,
    result: s => (s.win ? tr(['ears', 'scarf', 'rainbow'][s.win.trait]) : '9 / 9'),
    select: choice,
    guide: m => [Math.floor(m / 10), m % 10 === 3 ? 'ok' : (m % 10) + 10],
    animate: (s, b, m) => [{ b, ms: 255 }],
    draw(s, { T, fx, tool, selected: j }) {
      s = fx?.b || s;
      const trial = j !== null && typeof j === 'object' ? j : null;
      if (trial) j = trial.place;
      const tint = s.end ? (s.end === 1 ? J : s.end === 2 ? L : R) : s.turn ? R : J,
        spot = i => [112 + 88 * (i % 3), 47 + 88 * Math.floor(i / 3)];
      let art = q(64, 2, 272, 270, '#e4c28c', 19) + q(66, 4, 268, 264, '#f4d9a5', 17, L);
      const a = s.a.slice();
      if (j != null) a[j] = s.gift;
      const win = s.win || (j != null ? match(a, j, s.star) : null),
        done = j != null && (win || !a.includes(-1));
      const answer = trial && replyLine(s, trial);
      if (trial?.gift != null && trial.reply != null) a[trial.reply] = s.basket[trial.gift];
      for (let i = 0; i < 9; i++) {
        const [x, y] = spot(i),
          sel = j === i || s.last === i;
        let cell =
          q(
            x - 40,
            y - 40,
            80,
            80,
            answer?.line.includes(i) ? '#f6cfb8' : win?.line.includes(i) ? '#ffe384' : sel ? '#fce8b5' : W,
            12,
            sel ? tint : L,
            sel ? 3 : 1.2,
          ) +
          (a[i] >= 0 ? pet(a[i], x, y + 6, 0.94, win?.line.includes(i)) : dot(x, y, 3, L)) +
          (s.star === i ? star(x - 27, y - 26, 0.68) : '');
        if (trial?.reply === i)
          cell += g(x, y, dash('M-34 -34H34V34H-34Z', s.turn ? J : R, 3) +
            (trial.gift == null ? t(0, 8, '?', 22) : ''));
        art += s.a[i] < 0 ? hit(i, cell, String(i + 1)) : cell;
      }
      if (win) {
        let [x, y] = spot(win.line[0]),
          [u, v] = spot(win.line[2]);
        art += li(`M${x} ${y}L${u} ${v}`, '#dd841864', 9) + glint(x - 29, y - 2) + glint(u + 30, v - 3);
      }
      if (answer) {
        const [x, y] = spot(answer.line[0]), [u, v] = spot(answer.line[2]);
        art += '<g pointer-events="none">' + dash('M' + x + ' ' + y + 'L' + u + ' ' + v, R, 5) + '</g>';
      }
      if (s.bag.length) art += pet(s.bag[0], 369, 49, 0.68) + arr(369, 90, 90, L, 0.55);
      art += g(
        0,
        330,
        q(8, -44, 87, 92, '#fff9df', 24, tint, 3) +
          pet(s.gift, 51, 7, 1.07) +
          arr(121, 3, 0, tint) +
          loop(3, i => {
            const x = 183 + i * 82,
              tag =
                q(
                  x - 38,
                  -42,
                  76,
                  89,
                  trial?.gift === i ? '#ffce73' : trial ? W : j != null && !done ? '#ffebac' : '#f7eed9',
                  15,
                  j != null && !done ? O : L,
                ) + pet(s.basket[i], x, 7, 0.94) + (trial?.gift === i ? tick(x + 23, -26, 0.58) : '');
            return j != null && !done ? hit(10 + i, tag, T('give') + (i + 1)) : tag;
          }),
      );
      return {
        art,
        buttons: done ? tool('ok', T('confirm'), 'strong')
          : trial ? tool('cancel', T('close')) + tool('ok', T('confirm'), 'strong', trial.gift == null)
          : j != null ? tool('rehearse', T('rehearse')) : '',
        count:
          T(s.end ? (s.end === 2 ? 'tie' : s.end === 1 ? 'green' : 'red') : s.turn ? 'red' : 'green') +
          ' · ' +
          (9 - s.a.filter(v => v === -1).length) +
          '/9',
        note: trial
          ? answer ? T('rehearse') + ' · ' + T(['ears', 'scarf', 'rainbow'][answer.trait]) : T('testReply')
          : win
          ? T(['ears', 'scarf', 'rainbow'][win.trait])
          : T(done ? 'confirm' : j != null ? 'give' : s.star >= 0 ? 'newRule' : 'quick'),
      };
    },
    tutorial: () => loop(3, i => pet(3 * i, 80 + 110 * i, 69, 1.26, true)) + tick(357, 64, 1.32),
    cover: () =>
      g(
        317,
        155,
        loop(3, i =>
          g(
            -136 + i * 136,
            0,
            shade(0, 70, 59) +
              q(-58, -66, 116, 135, W, 17, L, 2.8) +
              (i === 1 ? dash('M-43 -50H43V51H-43Z', O, 3) : pet(i === 2 ? 6 : 0, 0, 5, 1.62, true)),
            1,
            i === 0 ? -5 : i === 2 ? 5 : 0,
          ),
        ) +
          arr(0, 85, -90, J, 1.3) +
          pet(3, 0, 143, 1.57) +
          glint(91, 114, 1.4) +
          glint(-89, 120, 1.2),
      ),
  };

  const decodePet = code => [
    code
      .slice(1, 10)
      .split('')
      .map(a => +a - 1),
    +code[10],
    code.slice(11, 14).split('').map(Number),
    code.slice(14, 20).split('').map(Number),
    +code[20] - 1,
  ];
  view.creator = {
    control(row, key, label) {
      const i = +key, name = j => label('pet', j);
      const describe = v => v < 0 ? label('empty') : name(v % 3) + ' · ' + name(3 + Math.floor(v / 3));
      if (i === 19) return [name(6) + ' · ' + (row[4] < 0 ? label('empty') : row[4] + 1)];
      if (i < 9) return [label('tile') + ' ' + (i + 1) + ' · ' + describe(row[0][i]) + (i === row[4] ? ' · ' + name(6) : '')];
      if (i === 9) return [name(7) + ' · ' + describe(row[1])];
      const gift = i < 13, j = gift ? i - 10 : i - 13;
      return [name(gift ? 8 : 9) + ' ' + (j + 1) + ' · ' + describe(row[gift ? 2 : 3][j])];
    },
    metric: 'duel',
    height: 379,
    code: row =>
      'P' + row[0].map(v => v + 1).join('') + row[1] + row[2].join('') + row[3].join('') + (row[4] + 1),
    decode: decodePet,
    open(code) {
      if (!code) {
        const row = JSON.parse(JSON.stringify(book.special.at(-1)));
        return row;
      }
      if (/^P[0-9]{9}[0-8]{10}[0-9]$/.test(code)) return decodePet(code);
    },
    check(row) {
      const s = start(row),
        holes = s.a.filter(k => k < 0).length;
      if (holes < 2 || holes > 6 || s.a.some((v, i) => v !== -1 && match(s.a, i, s.star))) return 0;
      const v = evaluate(s).value;
      return v > 0 ? holes - v + 1 : 0;
    },
    toggle(row, k) {
      k = +k;
      if (k < 9) row[0][k] = ((row[0][k] + 2) % 10) - 1;
      else if (k === 9) row[1] = (row[1] + 1) % 9;
      else if (k === 19) row[4] = ((row[4] + 2) % 10) - 1;
      else if (k < 13) row[2][k - 10] = (row[2][k - 10] + 1) % 9;
      else row[3][k - 13] = (row[3][k - 13] + 1) % 9;
    },
    draw: row =>
      loop(9, i =>
        hit(
          i,
          g(
            59 + (i % 3) * 83,
            46 + Math.floor(i / 3) * 83,
            q(-39, -39, 78, 78, W, 12, L) +
              (row[0][i] === -1 ? '' : pet(row[0][i], 0, 5, 0.87)) +
              (i === row[4] ? star(-25, -25, 0.65) : ''),
          ),
        ),
      ) +
      hit(19, q(290, 12, 84, 64, W) + star(330, 43, 1.24)) +
      hit(9, q(290, 108, 84, 84, '#ffefc8') + pet(row[1], 332, 155, 0.92)) +
      loop(3, i => hit(10 + i, pet(row[2][i], 86 + i * 105, 293, 0.82))) +
      loop(6, i => hit(13 + i, pet(row[3][i], 40 + i * 64, 353, 0.62))),
  };
  Ink.mount(rules, view);
})();
