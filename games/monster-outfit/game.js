(function () {
  'use strict';
  // The newest two spoils travel with the rabbit. The monster gets the offer first.
  const power = (gear, t) => gear.reduce((sum, x) => sum + (x === t ? 1 : 0), 0);
  function start([hp, rooms, par, draft = false, relay = false]) {
    return { hp, rooms, par, draft, gear: [], room: 0, ...(relay ? { relay: true, carry: null } : {}) };
  }
  function attack(base, gear, defense, round) {
    return Math.max(0, base + power(gear, 0) + (round ? 0 : 2 * power(gear, 2) - power(defense, 1)));
  }
  function duel(s, i) {
    const [life, force, a, b, ambush] = s.rooms[s.room],
      item = i ? b : a,
      enemyGear = s.relay && s.carry != null ? [s.carry, item] : [item],
      own = s.draft ? [...s.gear.slice(-1), i ? a : b] : s.gear;
    let hp = s.hp + (power(own, 3) ? 1 : 0),
      enemy = life + power(enemyGear, 3);
    const frames = [];
    for (let n = 0; enemy > 0 && hp > 0; n++) {
      if (ambush) {
        hp = Math.max(0, hp - attack(force, enemyGear, own, n));
        frames.push({ hp, enemy, hit: 0 });
        if (!hp) break;
      }
      enemy = Math.max(0, enemy - attack(2, own, enemyGear, n));
      frames.push({ hp, enemy, hit: 1 });
      if (enemy > 0 && !ambush) {
        hp = Math.max(0, hp - attack(force, enemyGear, own, n));
        frames.push({ hp, enemy, hit: 0 });
      }
    }
    return { hp, frames, item, own };
  }
  function apply(s, m) {
    const { hp, item, own } = duel(s, m),
      room = s.room + 1;
    return {
      ...s,
      hp,
      ...(s.relay ? { carry: s.rooms[s.room][m ? 2 : 3] } : {}),
      gear: s.draft ? own : [...s.gear.slice(-1), item],
      room,
      last: m,
      end: !hp ? -1 : room >= s.rooms.length ? 1 : 0,
    };
  }
  const moves = s => [0, 1];
  function best(s) {
    if (s.end) return s.hp;
    return Math.max(...moves(s).map(m => best(apply(s, m))));
  }
  function hint(s) {
    const v = moves(s).map(m => best(apply(s, m)));
    return Math.max(...v) ? v.indexOf(Math.max(...v)) : null;
  }
  const rules = {
    start,
    moves,
    apply,
    hint,
    best,
    quality: best,
    duel,
    stars: s => (s.hp >= s.par ? 3 : s.hp >= s.par / 2 ? 2 : 1),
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

  function arch(x, y, z = 1) {
    return g(
      x,
      y,
      d('M-59 63L-60 -8C-56 -89 57 -88 60 -4L58 63Z', '#dfbc8b') +
        d('M-45 62L-44 -6C-42 -68 42 -68 44 -6L44 62Z', '#885e49') +
        li('M-59 8h14M44 8h14M-59 30h14M44 30h14M-40 -48l10 11M40 -48l-10 11M-9 -65l3 15h13l4 -15', K, 1.4) +
        q(-65, 54, 130, 10, T, 4),
      z,
    );
  }
  const bonus = ['+1', '−1', '+2', '+1'];
  function stats(x, y, hp, atk) {
    return g(
      x,
      y,
      q(-74, -18, 148, 36, W, 15, L) +
        heart(-53, 1, 0.71) +
        t(-27, 7, hp, 21, R) +
        gear(10, 0, 0, 0.5) +
        t(44, 7, atk, 20),
    );
  }
  function card(id, x, y, on) {
    return g(
      x,
      y,
      q(-81, -45, 162, 90, on ? '#ffedaf' : W, 17, on ? J : L, on ? 3 : 1.7) +
        gear(-29, 0, id, 1.19) +
        t(33, 8, bonus[id], 25, J) +
        (on ? tick(67, -36, 1) : ''),
    );
  }
  const view = {
    dropZone: [213, 66, 386, 263],
    describe: n => n + ' ♥',
    draw(s, h) {
      const i = Math.min(s.room, s.rooms.length - 1),
        [hp, p, a, b, ambush] = s.rooms[i],
        next = s.rooms[i + 1],
        fx = h.fx || s.preview,
        sel = fx?.choice ?? h.selected;
      const carried = s.relay && s.carry != null && !s.end ? [s.carry] : [];
      const enemyGear = sel != null ? [...carried, [a,b][sel]] : carried;
      let art = next
        ? arr(38, 27) +
          animal(87, 29, 4 + ((i + 1) % 3), 0.59) +
          stats(194, 27, next[0], next[1]) +
          gear(301, 26, next[2], 0.59) +
          gear(354, 26, next[3], 0.59) +
          (next[4] ? arr(66, 13, 180, R, 0.61) : '')
        : star(200, 25, 1.16);
      art +=
        dash('M19 56H381') +
        arch(294, 151, 1.15) +
        buddy(295 - (fx?.hit === 0 ? 25 : 0), 158, (i % 3) + 4, 1.3, fx?.hit === 1 ? 2 : 0, -4) +
        buddy(100 + (fx?.hit === 1 ? 25 : 0), 158, 0, 1.26, fx?.hit === 0 ? 2 : 0, 5);
      const hand = s.draft && sel != null && !s.end ? rules.duel(s, sel).own : s.gear;
      art +=
        stats(104, 249, fx?.hp ?? s.hp, 2 + power(hand, 0)) +
        stats(295, 249, fx?.enemy ?? (hp + power(enemyGear, 3)), p + power(enemyGear, 0));
      art += loop(
        2,
        j =>
          c(39 + 39 * j, 80, 18, W, L) +
          (hand[j] != null ? gear(39 + 39 * j, 80, hand[j], 0.54) : dot(39 + 39 * j, 80, 2.5, L)),
      );
      if (ambush) art += g(182, 96, q(-28, -17, 56, 34, '#fbe3cf', 14, R) + arr(0, 0, 180, R, 1.15));
      if (s.relay && !s.end) {
        if (carried.length) art += c(242, 95, 23, '#ffefca', J) + gear(242, 95, carried[0], .68);
        if (next && sel != null) {
          art += g(148, 97, q(-39, -20, 78, 40, '#fff5d6', 13, J) +
            gear(-18, 0, sel ? a : b, .57) + arr(16, 0, -90, J, .8));
        }
      }
      if (s.draft && sel != null) art += gear(48, 174, sel ? a : b, 0.8);
      if (sel != null) art += gear(347, 178, [a, b][sel], 0.8);
      if (fx?.hit != null) art += glint(fx.hit ? 251 : 145, 157, 2.1);
      if (sel != null && !fx) {
        const hpAfter = rules.duel(s, sel).hp;
        art += g(
          197,
          180,
          q(-28, -19, 56, 38, W, 16, hpAfter ? J : R) +
            heart(-11, 1, 0.61) +
            t(10, 6, hpAfter, 16, hpAfter ? J : R),
        );
      }
      art +=
        hit(0, card(a, 103, 332, sel === 0), h.T('item' + a)) +
        hit(1, card(b, 297, 332, sel === 1), h.T('item' + b));
      return {
        art,
        count: i + 1 + ' / ' + s.rooms.length + '   ·   ★  ≥ ' + s.par + ' ♥',
        buttons:
          sel == null
            ? '<button disabled>' + h.T('fight') + '</button>'
            : h.tool('study', h.T('study')) + h.tool('ok', h.T('fight'), 'strong'),
        note: s.relay && sel == null ? h.T('trialTip') : sel == null ? '' : h.T('item' + [a, b][sel]),
      };
    },
    study(s, m) {
      if (m == null) return [];
      return [
        { ...s, preview: { choice: m } },
        ...rules.duel(s, m).frames.map(f => ({ ...s, preview: { ...f, choice: m } })),
      ];
    },
    select: (s, k, j) => (k === 'ok' ? { move: j } : { selected: k }),
    animate: (s, a, m) => rules.duel(s, m).frames.map(f => ({ ...f, ms: 340, choice: m })),
    tutorial: () =>
      buddy(57, 75, 0) + gear(127, 72, 0, 0.93) + arr(200, 70) + gear(268, 72, 0, 0.93) + buddy(343, 72, 5, 1, 1),
    cover: () =>
      g(
        308,
        196,
        arch(105, -6, 1.84) +
          buddy(107, 8, 5, 2.07, 0, -7) +
          buddy(-116, 11, 0, 1.99, 0, 6) +
          gear(-33, 72, 1, 1.45) +
          gear(18, 41, 0, 1.5) +
          glint(-16, -34, 1.4) +
          glint(172, -79, 1.19),
      ),
  };

  view.value = s => s.hp;
  Ink.mount(rules, view);
})();
