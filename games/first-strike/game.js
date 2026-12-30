(function () {
  'use strict';
  // Positive attacks go right, negative attacks go left. 2 = one shield, 3 = jump over one unit.
  function start([team, order, limit, hero, friend, pivot]) {
    return { team, order: [...order].map(Number), limit, used: 0, friend, ...(pivot ? { pivot } : {}) };
  }
  function moves(s) {
    const result = [];
    s.order.forEach((a, i) => {
      for (let j = i + 1; j < s.order.length; j++) result.push(i * 10 + j);
    });
    return result;
  }
  // The second heart is the shield. A hit changes the future attack, not its slot.
  function facing(s, id, hp) {
    const n = s.team[id];
    return s.pivot && Math.abs(n) === 2 && hp?.[id] <= 1 ? -n : n;
  }
  function battle(s) {
    const hp = s.team.map(n => (Math.abs(n) === 2 ? 2 : 1)),
      frames = [];
    for (const [turn, id] of s.order.entries()) {
      if (!hp[id]) continue;
      const p = facing(s, id, hp),
        step = Math.sign(p);
      let skip = Math.abs(p) === 3 ? 1 : 0,
        target = -1;
      for (let x = id + step; x >= 0 && x < hp.length; x += step)
        if (hp[x] && !skip--) {
          target = x;
          break;
        }
      if (target !== -1) hp[target]--;
      const pivoted = s.pivot && target >= 0 && hp[target] === 1;
      frames.push({ turn, id, target, hp: hp.slice(), ...(pivoted ? { pivoted: true } : {}) });
      if (
        !hp[s.hero] ||
        (s.friend != null && !hp[s.friend]) ||
        hp.filter(Boolean).length === (s.friend != null ? 2 : 1)
      )
        break;
    }
    return {
      frames,
      won:
        !!hp[s.hero] &&
        (s.friend == null ? hp.filter(Boolean).length === 1 : !!hp[s.friend] && hp.filter(Boolean).length === 2),
    };
  }
  function swap(s, m) {
    const order = s.order.slice(),
      i = Math.floor(m / 10),
      j = m % 10;
    if (s.friend != null) order.splice(i, j - i + 1, ...order.slice(i, j + 1).reverse());
    else [order[i], order[j]] = [order[j], order[i]];
    return { ...s, order, used: s.used + 1 };
  }
  function apply(s, m) {
    const a = swap(s, m);
    if (a.used === s.limit) {
      const result = battle(a);
      a.end = result.won ? 1 : -1;
      // The last frame also belongs to a restored game or a review.
      a.final = result.frames.at(-1);
    }
    return a;
  }
  function hint(s) {
    for (const m of moves(s)) {
      const a = apply(s, m);
      if (a.end === 1 || (!a.end && hint(a) != null)) return m;
    }
    return null;
  }
  function init(row) {
    return { ...start(row), hero: row[3] };
  }
  const rules = { start: init, moves, apply, hint, battle };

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

  const badges = ['#e7a56a', '#75b6b5', '#d97866', '#ac8fc1', '#b8bc83', '#e6c65c'];
  function unit(s, id, x, y, z, fx) {
    const n = facing(s, id, fx?.hp),
      hero = s.hero === id,
      k = hero ? 0 : (id % 6) + 1,
      life = fx?.hp?.[id] ?? (Math.abs(n) === 2 ? 2 : 1);
    const tool = hero
      ? g(27, 17, e(0, 0, 12, 11, R) + dot(-1, -1, 5, Y))
      : id % 2
        ? gear(26, 8, 2, 0.62)
        : li('M25 -21Q56 0 25 22ZM24 -22L24 22M13 0h31', K, 2.7);
    const friend = id === s.friend;
    const figure =
      buddy(0, 0, k, 1.07, life ? 0 : 2, fx?.id === id ? 10 : 0) + tool + (friend ? star(-27, -28, 0.9) : '');
    return g(
      x,
      y,
      shade(0, 47, 32) +
        g(0, 0, figure, n < 0 ? '-1 1' : 1, 0, life ? 1 : 0.23) +
        loop(life, j => heart((j - (life - 1) / 2) * 20, -63, 0.63)) +
        (s.pivot && Math.abs(n) === 2 && life
          ? g(0, -93,
              q(-20, -14, 40, 26, life === 2 ? '#d5edf0' : '#fce0bd', 11, K, 1.6) +
              li('M-12 7V4C-12 -10 10 -11 10 1', K, 2.5) + d('M4 0L10 8 16 0Z', K, K, 1),
              n < 0 ? 1 : '-1 1', 0, 1, 'class="pivot-mark" data-facing="' + Math.sign(n) + '"')
          : '') +
        g(
          0,
          69,
          q(-27, -14, 54, 28, badges[id], 10) +
            t(-14, 6, id + 1, 15) +
            arr(9, 0, n < 0 ? 180 : 0, K, 0.68) +
            (Math.abs(n) === 3 ? arr(n < 0 ? -1 : 18, 0, n < 0 ? 180 : 0, K, 0.64) : ''),
        ) +
        (fx?.target === id ? (life ? glint(0, -3, 2) : cross(0, -3, 1.35)) : ''),
      z,
    );
  }
  const view = {
    draw(s, h) {
      const n = s.team.length,
        w = 380 / n,
        x = i => 200 + w * (i - (n - 1) / 2),
        z = Math.min(1.17, w / 92),
        fx = h.fx || s.final;
      if (h.fx) s = { ...s, order: h.fx.order };
      let field = loop(n, i => unit(s, i, x(i), 113, z, fx));
      if (fx && fx.target >= 0) {
        const a = x(fx.id),
          b = x(fx.target);
        field += dash(`M${a} 72Q${(a + b) / 2} 1 ${b} 69`, R, 3) + arr((a + b) / 2, 37, b > a ? 0 : 180, R, 0.77);
      }
      field += dash('M29 230H371', L) + arr(200, 230, 0, L);
      field += s.order
        .map((id, k) => {
          let active = h.selected === k || fx?.turn === k,
            sz = Math.min(1, 360 / n / 81);
          return hit(
            k,
            g(
              x(k),
              311,
              q(-39, -57, 78, 114, active ? '#fcde99' : W, 13, active ? R : L, active ? 3.2 : 1.6) +
                q(-33, 25, 66, 25, badges[id], 8, N) +
                t(0, 44, id + 1, 20) +
                animal(0, -5, s.hero === id ? 0 : (id % 6) + 1, 1.01) +
                (id === s.friend ? star(-27, -45, 0.84) : '') +
                (active ? tick(28, -48, 0.9) : ''),
              sz,
            ),
            h.T('swap') + ' ' + (id + 1),
          );
        })
        .join('');
      return {
        art: field,
        note: s.pivot ? h.T(fx?.pivoted ? 'turned' : 'shieldTurn') : null,
        buttons: h.tool('study', h.T('study')),
        count: h.T(s.friend == null ? 'swap' : 'reverse') + '  ' + s.used + ' / ' + s.limit,
        h: 380,
      };
    },
    study(s) {
      return [{ ...s, final: null }, ...rules.battle(s).frames.map(f => ({ ...s, final: f }))];
    },
    select(s, k, j) {
      if (j == null || j === k) return { selected: j === k ? null : k };
      return { move: 10 * Math.min(j, k) + Math.max(j, k) };
    },
    guide: m => [Math.floor(m / 10), m % 10],
    animate(s, a) {
      if (!a.end) return [];
      let { frames } = rules.battle(a);
      return frames.map(f => ({ ...f, ms: 510, order: a.order }));
    },
    tutorial: s => unit(s, 0, 86, 65, 0.8) + unit(s, 1, 200, 65, 0.8) + unit(s, 2, 314, 65, 0.8),
    cover: () => {
      const s = rules.start([[1, 1, -1], '120', 1, 2]);
      return g(
        320,
        211,
        buddy(-144, 0, 1, 1.8) +
          buddy(0, 0, 2, 1.8) +
          gear(47, 31, 2, 1.25) +
          buddy(150, 0, 0, 1.86) +
          heart(-144, -100, 1.18) +
          heart(0, -100, 1.18) +
          heart(150, -100, 1.18) +
          li('M-156 121H142', L, 3) +
          arr(-125, 121, 0, J, 1.35) +
          arr(0, 121, 0, J, 1.35) +
          arr(125, 121, 180, R, 1.35) +
          arr(-72, -77, -15, R, 1.15) +
          arr(76, -70, 185, J, 1.15),
      );
    },
  };

  Ink.mount(rules, view);
})();
