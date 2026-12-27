(function () {
  'use strict';
  // A machine records its winding, route, attack cycle, damage and rivets.
  function machine(s, i, guard = 0) {
    const [core, goal, cycle, wing, hammer, a, b, toll] = s.route[i];
    return {
      ...s,
      i,
      goal,
      cycle,
      damage: [0, wing, hammer],
      parts: [core, a, b],
      time: 0,
      toll,
      guard,
      pick: false,
      end: 0,
    };
  }
  function start([hp, route, blocks, par]) {
    return machine({ hp, route, blocks, par }, 0);
  }
  function attack(s) {
    return +s.cycle[s.time % s.cycle.length];
  }
  function moves(s) {
    if (s.end) return [];
    if (s.pick) return [1, 2, 3].filter(i => i === 3 || s.parts[i]);
    return [0, 1, 2, 3].filter(i => (i === 3 ? s.blocks && s.parts[attack(s)] && attack(s) : s.parts[i]));
  }
  function apply(s, m) {
    if (s.pick) {
      const hp = Math.max(0, s.hp - (m === s.goal ? 0 : s.toll)),
        last = s.i + 1 === s.route.length;
      return last || !hp
        ? { ...s, hp, end: hp ? 1 : -1, item: m, error: !hp ? 'detour' : null }
        : machine({ ...s, hp }, s.i + 1, m === 3 ? 0 : m);
    }
    const parts = s.parts.slice(),
      atk = attack(s);
    if (m !== 3) parts[m]--;
    const struck = parts[0] && atk && parts[atk] && m !== 3;
    const loss = struck ? Math.max(0, s.damage[atk] - (s.guard === atk ? 2 : 0)) : 0;
    const hp = Math.max(0, s.hp - loss);
    return {
      ...s,
      parts,
      hp,
      time: s.time + 1,
      pick: !parts[0],
      blocks: s.blocks - Number(m === 3),
      end: hp ? 0 : -1,
      error: !hp ? 'broken' : null,
    };
  }
  function plan(s) {
    const memo = new Map();
    function best(s) {
      if (s.end) return { value: s.end === 1 ? s.hp * 1000 + s.blocks * 10 : -1, path: [] };
      const key = [s.i, s.hp, ...s.parts, s.guard, s.blocks, s.time % s.cycle.length].join(',');
      if (memo.has(key)) return memo.get(key);
      let result = { value: -1 };
      for (const m of moves(s)) {
        const v = best(apply(s, m));
        if (v.value - 1 > result.value) result = { value: v.value - 1, path: [m, ...v.path] };
      }
      memo.set(key, result);
      return result;
    }
    return best(s);
  }
  const rules = {
    start,
    moves,
    apply,
    plan,
    attack,
    hint: s => plan(s).path?.[0],
    stars: s => (s.hp >= s.par ? 3 : 2),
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
  const pad = (x, y, w, h, f = N) => q(x, y, w, h, f, 11, 'transparent', 0);
  const band = (x, y, body, color = Y) => g(x, y, q(-25, -13, 50, 26, color, 12, K, 1.4) + body);
  const halo = (x, y, r = 32) => c(x, y, r + 4, '#fff3af99', '#e39936', 3) + c(x, y, r, N, '#fff4c9', 2);
  const num = (x, y, v, col = K) => c(x, y, 12, col, W) + t(x, y + 6, v, 16, W);
  const badge = (i, x, y, z = 1) =>
    g(
      x,
      y,
      [
        loop(8, i => g(0, 0, q(-5, -24, 10, 11, Y, 2), 1, i * 45)) +
          c(0, 0, 18, Y) +
          c(0, 0, 13, W) +
          li('M-10 -2C-9 -17 17 -13 10 5C4 16 -9 7 -5 0Q-1 -6 3 1', O, 3),
        d('M-20 13Q-6 -18 23 -17Q9 -10 9 5L-1 1 -3 13 -10 9Z', '#a8d3c2') +
          li('M-19 12Q-7 -5 16 -13M-10 8Q-8 -3 -3 -4M-1 1L0 -7', J),
        li('M-13 19L7 -9', K, 8) +
          li('M-13 19L7 -9', T, 5) +
          g(6, -8, q(-18, -9, 36, 18, B, 2) + q(-19, -11, 6, 22, Y, 1) + q(13, -11, 6, 22, Y, 1), 1, 32),
        d('M-16 -12L0 -18 16 -12Q18 10 0 19Q-18 10 -16 -12', B) + star(0, -1, 0.61),
      ][i],
      z,
    );
  function gate(k, x, y, z = 1) {
    return g(
      x,
      y,
      k === 2
        ? loop(3, r => loop(2, i => q(-22 + i * 22 + (r % 2) * 4, -21 + r * 14, 22, 14, '#d6b392', 3)))
        : d('M-35 19V-7H-10L-15 2 -7 9 -12 19M35 19V-7H10L15 2 7 9 12 19', T) +
            li('M-26 -8v-15M26 -8v-15M-33 -17l25 5M33 -17l-25 5', K, 3) +
            li('M-31 -6h18m43 0h-17', G, 4),
      z,
    );
  }
  const wing =
    d('M-25 41Q-54 -7 -31 -34Q-8 -62 50 -50Q23 -28 34 -2Q7 -12 2 19Q-13 7 -25 41', '#a8d3c2') +
    li('M-25 40Q-17 -30 42 -48M-13 8Q-8 -21 17 -36M6 -6Q8 -29 28 -41', J, 3) +
    li('M-34 -17Q-28 -33 -2 -41', W, 4) +
    c(-23, 38, 8, Y);
  function body(s, active = -1, cover = false) {
    const parts = s.parts,
      hot = attack(s),
      head =
        animal(107, 17, 4, 1.47, parts[0] ? 0 : 2, -8) +
        g(
          107,
          17,
          li('M-37 -4Q0 -30 36 -5', K, 6) +
            loop(2, i =>
              g(
                i ? 17 : -17,
                -8,
                c(0, 0, 16, Y) + c(0, 0, 12, '#91c6c5') + li('M-6 -2l6 -5m-4 11 10 -10', W, 2),
              ),
            ),
          1,
          -8,
        );
    const shell =
      shade(183, 120, 126) +
      loop(2, i =>
        g(154 + i * 65, 99, q(-12, -16, 25, 36, '#739990') + q(-21, 5, 37, 16, Y, 7) + dot(1, -7, 4, W)),
      ) +
      d('M110 29Q92 110 184 109Q247 109 260 64L212 16Q183 -1 137 25Z', '#90b7a5') +
      li('M123 53Q128 95 178 94M242 67l-18 22', '#598971', 4) +
      head;
    const tail =
      li('M228 74Q319 92 306 4', K, 20) +
      li('M228 74Q319 92 306 4', T, 16) +
      li('M265 73l4 16M293 59l11 10M298 34l16 3', K, 3) +
      badge(2, 307, -2, 1.79);
    const part = (i, x, y, pic) => {
      if (!parts[i]) return cover ? '' : g(x, y, c(0, 0, 15, '#beab92') + cross(0, 0, 0.7));
      const on = s.pick ? i === s.goal : i === hot;
      const art =
        (cover ? '' : active === i || on ? halo(x, y, active === i ? 41 : 34) : '') +
        pic +
        (cover
          ? ''
          : num(x + 25, y + 22, parts[i], active === i ? J : K) + (on ? star(x - 31, y - 18, 0.62) : ''));
      return cover ? art : hit(i, art + pad(x - 34, y - 33, 68, 66), tr(['core', 'wing', 'tail'][i]));
    };
    return (
      shell +
      part(2, 306, -3, tail) +
      part(1, 205, -14, g(205, -14, wing)) +
      part(0, 181, 63, badge(0, 181, 63, 1.29))
    );
  }
  const view = {
    study: s => s.route.slice(s.i).map((row, i) => ({ ...s, scout: i ? s.i + i : s.i })),
    result: s => tr(s.error || 'passed') + ' · ♥ ' + s.hp + ' / ★ ' + s.par,
    select(s, k, j) {
      return k === 'ok' || k === j ? { move: j } : { selected: k };
    },
    animate: (s, b, m) => [
      { ms: 190, act: m },
      { ms: 235, act: m, b },
    ],
    value: s => s.hp,
    draw(s, { T, fx, selected, tool }) {
      if (s.scout != null) {
        const k = s.scout,
          pos = k === s.i ? s : machine(s, k);
        let art =
          t(42, 37, k + 1 + ' / ' + s.route.length, 19, J) +
          gate(pos.goal, 156, 33, 0.82) +
          badge(pos.goal, 216, 31, 0.98) +
          t(309, 37, '−' + pos.toll, 21, R) +
          heart(348, 32, 0.74);
        art +=
          g(0, 148, body(pos)) +
          loop(pos.cycle.length, i => {
            const a = +pos.cycle[(pos.time + i) % pos.cycle.length];
            return g(
              200 + (i - (pos.cycle.length - 1) / 2) * 75,
              323,
              q(-34, -27, 68, 54, i ? W : '#ffefc6', 11, L) +
                (!a || !pos.parts[a]
                  ? li('M-7 0h14', L, 3)
                  : badge(a, -13, 0, 0.66) +
                    t(14, 6, '−' + Math.max(0, pos.damage[a] - (pos.guard === a ? 2 : 0)), 16, R)),
            );
          });
        return { art, h: 378 };
      }
      const k = fx?.act ?? selected,
        u = k != null ? apply(s, k) : null;
      let art =
        heart(25, 25, 0.91) +
        t(52, 31, s.hp, 23) +
        star(86, 23, 0.64) +
        t(106, 30, s.par, 17) +
        hit(
          'study',
          q(153, 2, 138, 52, '#ffedbd', 14, L) +
            gate(s.goal, 192, 28, 0.74) +
            badge(s.goal, 242, 25, 0.8) +
            t(275, 34, '›', 23, J),
          T('study'),
        ) +
        t(335, 31, '−' + s.toll, 18, R) +
        heart(366, 26, 0.58);
      art +=
        g(0, 150, body(s, k), 1, 0, 1) +
        (s.guard ? badge(s.guard, 48, 219, 0.85) + t(47, 255, '−2', 16, J) : '');
      if (fx?.b) art += g(198, 125, band(0, 0, t(0, 6, '−' + (s.hp - u.hp), 18, W), u.hp < s.hp ? R : J));
      const names = ['core', 'wing', 'tail', s.pick ? 'route' : 'block'];
      if (!s.pick)
        art += loop(5, i => {
          let a = +s.cycle[(s.time + i) % s.cycle.length],
            v = a && s.parts[a] ? Math.max(0, s.damage[a] - (s.guard === a ? 2 : 0)) : 0;
          const inactive = !a || !(u || s).parts[a] || u?.pick || (!i && k === 3);
          return g(
            49 + i * 74,
            311,
            q(-33, -24, 66, 48, i ? '#f9edd7' : '#ffd990', 11, i ? L : O) +
              (inactive
                ? li('M-7 0h14', a && s.parts[a] ? J : L, 3)
                : badge(a, -13, 0, 0.66) + t(14, 6, '−' + v, 16, R)),
          );
        });
      else if (s.route[s.i + 1]) {
        const [core, goal, cycle, wing, hammer] = s.route[s.i + 1];
        art +=
          arr(29, 311) +
          gate(goal, 84, 311, 0.74) +
          badge(0, 135, 312, 0.68) +
          t(159, 318, core, 17) +
          badge(1, 205, 310, 0.71) +
          t(238, 318, '−' + wing, 17, R) +
          badge(2, 291, 310, 0.74) +
          t(322, 318, '−' + hammer, 17, R);
      } else art += gate(s.goal, 200, 313, 0.86);
      function button(i, name, icon, on) {
        const svg =
          '<svg width="27" height="27" viewBox="-26 -26 52 52" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">' +
          icon +
          '</svg>';
        return tool(i, svg + (i === 3 && !s.pick ? s.blocks : ''), on ? 'strong' : '').replace(
          '<button ',
          '<button aria-label="' + name + '" title="' + name + '" ',
        );
      }
      const buttons =
        moves(s)
          .map(i =>
            button(
              i,
              T(names[i]) + (i === 3 && !s.pick ? ' ' + s.blocks : ''),
              i === 3 && s.pick ? arr(0, 0, 0, O, 1.3) : badge(i, 0, 0),
              i === k,
            ),
          )
          .join('') + (k != null ? button('ok', T('confirm'), tick(0, 0, 1.67), true) : '');
      art +=
        k != null
          ? (k < 3 && !s.pick
              ? badge(k, 54, 366, 0.71) + t(126, 373, s.parts[k] + ' → ' + u.parts[k], 20, J)
              : t(95, 372, T(names[k]), 15, J)) +
            heart(234, 368, 0.76) +
            t(266, 374, s.hp, 19) +
            arr(297, 366, 0, J, 0.7) +
            t(334, 374, u.hp, 23, u.hp ? J : R)
          : t(200, 375, T(s.pick ? 'loot' : 'select'), 16, J);
      return {
        art,
        buttons,
        count: s.i + 1 + ' / ' + s.route.length,
        note: s.pick ? T(s.route.length > 1 ? 'guard' : 'loot') : T('quick'),
      };
    },
    tutorial: () =>
      badge(1, 51, 39, 1.13) +
      arr(117, 40) +
      gate(1, 176, 44) +
      badge(2, 50, 108, 1.1) +
      arr(117, 108) +
      gate(2, 177, 109) +
      badge(0, 302, 75, 1.8) +
      glint(362, 49),
    cover: () =>
      g(18, 163, body({ parts: [3, 1, 1], cycle: '12', time: 0 }, -1, true), 1.48) +
      glint(409, 56, 1.35) +
      glint(278, 71, 1.02) +
      g(
        246,
        270,
        li('M-22 28L19 -24', K, 13) +
          li('M-22 28L19 -24', T, 9) +
          g(19, -24, q(-26, -14, 50, 28, '#cf8051', 5) + q(-28, -15, 10, 30, Y, 4), 1, 32),
        1.45,
      ) +
      li('M213 205l-23 -10M216 189l-9 -15', O, 4),
  };

  // Encode route choices and attack order. Derive the star goal by searching all legal sequences.
  function forgeRow(s) {
    return [s.hp, s.route, s.blocks];
  }
  function makeRoute(code) {
    const numbers = code.slice(3).split('').map(Number),
      route = [];
    for (let i = 0; i < numbers.length; i += 12) {
      const [a, b, ...tail] = numbers.slice(i, i + 12);
      route.push([a, b, tail.slice(0, 5).join(''), ...tail.slice(5)]);
    }
    return { hp: parseInt(code[1], 16), blocks: +code[2], route };
  }
  view.creator = {
    height: 295,
    code: s => 'D' + s.hp.toString(16) + s.blocks + s.route.map(a => a.join('')).join(''),
    decode(code) {
      const row = forgeRow(makeRoute(code)),
        v = plan(start(row));
      return [...row, Math.floor((v.value + 99) / 1000)];
    },
    open(code) {
      if (!code) return makeRoute('D92' + '311212123113' + '421121223113');
      if (/^D[4-9a-c][0-2](?:[3-5][12][0-2]{5}[2-4]{2}[12]{2}[2-6]){2}$/.test(code)) return makeRoute(code);
    },
    check(s) {
      return plan(start(forgeRow(s))).path?.length || 0;
    },
    toggle(s, k) {
      k = +k;
      if (k === 90) {
        s.hp = s.hp === 12 ? 4 : s.hp + 1;
        return;
      }
      if (k === 91) {
        s.blocks = (s.blocks + 1) % 3;
        return;
      }
      const row = s.route[Math.floor(k / 10)],
        key = k % 10;
      if (key === 0) row[0] = row[0] === 5 ? 3 : row[0] + 1;
      else if (key === 1) row[1] = 3 - row[1];
      else if (key < 7) {
        let a = row[2].split('');
        a[key - 2] = (+a[key - 2] + 1) % 3;
        row[2] = a.join('');
      } else row[key - 4] = row[key - 4] === 4 ? 2 : row[key - 4] + 1;
    },
    draw: s =>
      hit(90, q(100, 3, 94, 55, W) + heart(126, 30, 0.84) + t(166, 37, s.hp, 22)) +
      hit(91, q(206, 3, 94, 55, W) + badge(3, 232, 30, 0.88) + t(273, 37, s.blocks, 22)) +
      loop(2, i => {
        const row = s.route[i];
        return g(
          0,
          109 + i * 116,
          hit(i * 10, q(4, -37, 55, 62, W) + badge(0, 31, -15, 0.72) + t(32, 17, row[0], 17)) +
            hit(i * 10 + 1, q(64, -37, 63, 62, W) + gate(row[1], 95, -6, 0.84)) +
            loop(5, k =>
              hit(
                i * 10 + 2 + k,
                q(131 + k * 53, -37, 50, 62, W) +
                  (+row[2][k] ? badge(+row[2][k], 156 + k * 53, -7, 0.87) : t(156 + k * 53, -2, '—')),
              ),
            ) +
            loop(2, k =>
              hit(
                i * 10 + 7 + k,
                q(92 + k * 110, 29, 103, 44, '#ffefc4') +
                  badge(k + 1, 119 + k * 110, 52, 0.78) +
                  t(160 + k * 110, 59, '−' + row[3 + k], 18, R),
              ),
            ),
        );
      }),
  };
  Ink.mount(rules, view);
})();
