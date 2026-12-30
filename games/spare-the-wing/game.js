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
      ...(s.reversible ? { phase: 0, step: 1 } : {}),
      toll,
      guard,
      pick: false,
      end: 0,
    };
  }
  function start([hp, route, blocks, par, reversible]) {
    return machine({ hp, route, blocks, par, ...(reversible ? { reversible: true } : {}) }, 0);
  }
  function attack(s, offset = 0) {
    const n=s.cycle.length, index=s.reversible ? s.phase + s.step * offset : s.time+offset;
    return +s.cycle[(index % n+n)%n];
  }
  // Resolve the counterattack after the player's strike, including the last rivet.
  function counter(s, offset = 0, parts = s.parts) {
    const part = attack(s, offset);
    return parts[0] && part && parts[part] ? Math.max(0, s.damage[part] - (part === s.guard ? 2 : 0)) : 0;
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
    const parts = s.parts.slice();
    if (m !== 3) parts[m]--;
    const loss = m === 3 ? 0 : counter(s, 0, parts);
    const hp = Math.max(0, s.hp - loss);
    // A strike on an appendage reverses the spring after the current retaliation.
    const step = s.reversible && (m === 1 || m === 2) ? -s.step : s.step;
    return {
      ...s,
      parts,
      hp,
      time: s.time + 1,
      ...(s.reversible ? {step, phase:(s.phase+step+s.cycle.length)%s.cycle.length} : {}),
      pick: !parts[0],
      blocks: s.blocks - Number(m === 3),
      end: hp ? 0 : -1,
      error: !hp ? 'broken' : null,
    };
  }
  function preview(s, move) {
    const next = apply(s, move);
    const breaksGoal = !s.pick && move === s.goal && !next.parts[move];
    const detour = s.pick && move !== s.goal;
    const risk = breaksGoal || next.end === -1 || detour;
    return { next, breaksGoal, detour, risk };
  }
  function plan(s) {
    const memo = new Map();
    function best(s) {
      if (s.end) return { value: s.end === 1 ? s.hp * 1000 + s.blocks * 10 : -1, path: [] };
      const key = [s.i, s.hp, ...s.parts, s.guard, s.blocks, s.reversible ? s.phase : s.time % s.cycle.length, s.step].join(',');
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
    counter,
    preview,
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
    hit,
    shade,
    glint,
    star,
    arr,
    heart,
    tick,
    cross,
    animal,
  } = Ink;
  const tr = (key, values) => BooplandI18n.t(key, values);
  const names = ['core', 'wing', 'tail', 'block'];
  const partName = i => tr(names[i]);
  const inkRed = '#a13e2d';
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
  // The tag and the illustrated part share a hit area. Green marks the exit's item,
  // while the red motion lines and the first box below show the dragon's turn.
  const wing =
    d('M-24 39Q-44 -4 -25 -30Q-5 -53 54 -47Q34 -31 38 -3Q12 -12 5 16Q-11 8 -24 39', '#9ad0bb') +
    d('M-24 39Q-29 -19 48 -45Q5 -24 5 16Q-11 8 -24 39', '#7bb79f', N) +
    li('M-24 39Q-28 -23 52 -46M-11 14Q-10 -14 20 -31M5 15Q10 -12 30 -30', J, 2) +
    li('M-27 -15Q-17 -39 15 -40M20 -41l6 -1', '#f6fbe1', 3) +
    c(-24, 39, 8, Y) +
    dot(-26, 37, 2.6, W);
  const tail =
    li('M234 225Q312 252 313 168', K, 21) +
    li('M234 225Q312 252 313 168', T, 17) +
    li('M263 223l4 17M294 212l12 12M304 190l17 3', K, 2) +
    li('M242 220l13 3M271 225l13 -3', '#ffe2a6', 3) +
    badge(2, 314, 157, 1.85);
  function shell(stopped) {
    const glasses =
      li('M-39 -2Q-5 -28 38 -5', K, 7) +
      loop(2, i =>
        g(
          i ? 17 : -17,
          -7,
          c(0, 0, 16, Y) +
            c(0, 0, 12, stopped ? '#a5b6a6' : '#83bcbc') +
            (stopped ? li('M-6 0q6 6 12 0', K, 2.4) : e(2, 1, 3.1, 4.6, '#3e483d', N) + dot(3, -1, 1.5, W)) +
            li('M-8 -2l5 -5M4 7l4 -4', W, 2),
        ),
      );
    return (
      shade(188, 274, 120) +
      loop(2, i =>
        g(
          156 + i * 64,
          250,
          q(-12, -16, 25, 36, '#739990') +
            q(-21, 4, 39, 17, Y, 7) +
            li('M-14 10h10', W, 2) +
            dot(1, -7, 4, W),
        ),
      ) +
      d('M94 169Q98 258 177 259Q245 262 260 215L217 169Q181 147 126 179Z', '#92bda9') +
      d('M113 200Q140 255 222 246Q139 278 113 200', '#78a994', N) +
      li('M117 204Q131 246 180 246M241 218l-14 16', '#588f7b', 3) +
      loop(3, i => dot(224 + i * 7, 191 + i * 6, 2.4, J)) +
      g(95, stopped ? 178 : 169, animal(0, 0, 4, 1.5, stopped ? 2 : 0) + glasses, 1, stopped ? 8 : -8)
    );
  }
  const joints = [
    [183, 218, 75, 246, 'M118 246Q150 246 155 223'],
    [201, 161, 158, 95, 'M160 110L177 141'],
    [314, 155, 331, 95, 'M328 110L320 138'],
  ];
  function body(s, k, fx, cover = false) {
    const pieces = [badge(0, 183, 218, 1.31), g(201, 161, wing, 0.95), tail];
    if (cover) return shell(false) + pieces.reverse().join('');
    const part = i => {
      const [x, y, tx, ty, tether] = joints[i];
      const n = s.parts[i],
        keep = i === s.goal,
        active = i === k;
      const color = keep ? J : i === 0 ? '#95591c' : K;
      const fill = keep ? '#def0da' : i === 0 ? '#ffedbd' : '#fffbef';
      if (!n) return g(x, y, c(0, 0, 14, '#af997c') + (i ? cross(0, 0, 0.67) : li('M-5 0H5', W, 3)));
      const target = active ? c(x, y, 43, '#ffedaca6', O, 3) + c(x, y, 39, N, W, 2) : '';
      const warning =
        !s.pick && !s.end && counter(s) && attack(s) === i
          ? g(x - 44, y - 13, li('M0 5l-7 -5M7 0l-4 -10M15 -4v-9', R, 3.4), 1, -12)
          : '';
      const label = g(
        tx,
        ty,
        q(-53, -16, 106, 32, active ? '#ffdf99' : fill, 13, active ? O : color, active ? 2.6 : 1.5) +
          t(-13, 5.5, partName(i), 15, color) +
          c(35, 0, 12, color, N) +
          t(35, 5.5, n, 16, W) +
          (keep ? d('M-55 -18h13V0l-6.5 -5L-55 0Z', J, J) : ''),
      );
      const art =
        li(tether, color, 1.6) +
        target +
        pieces[i] +
        warning +
        label +
        // Leave the lower edge of the wing above the core's touch target.
        q(x - 33, y - (i === 1 ? 40 : 32), 66, 64, 'transparent', 12, N) +
        (i === 0 ? q(105, 207, 57, 48, 'transparent', 10, N) : '');
      return hit(i, art, partName(i) + ' ' + n);
    };
    let art = shell(s.pick) + part(2) + part(1) + part(0);
    if (s.guard)
      art += g(
        330,
        265,
        q(-41, -15, 82, 30, '#e1eadb', 14, '#97b199') + badge(s.guard, -22, 0, 0.56) + t(12, 6, '−2', 17, J),
      );
    if (fx && k < 3 && !s.pick) {
      const [x, y] = joints[k];
      art += g(
        x,
        y,
        fx.b
          ? glint(-24, -28, 0.88) + glint(24, -30, 1.1) + glint(32, 17, 0.75)
          : g(
              -18,
              -8,
              li('M0 -10l-38 35', K, 12) +
                li('M0 -10l-38 35', T, 8) +
                g(1, -11, q(-19, -12, 38, 24, '#c47a4b', 4) + li('M-12 -11v22M12 -11v22', Y, 4), 1, 43),
            ),
        1,
        0,
        1,
        'class="impact"',
      );
    }
    return art;
  }
  const goalName = s => tr(s.goal === 1 ? 'bridge' : 'wall');
  const toll = s => tr('route') + '  −' + s.toll + ' ♥';
  function destination(s, next) {
    const missing = !s.parts[s.goal];
    const name = missing ? tr('lostPart', { part: partName(s.goal) }) : goalName(s);
    const red = missing || (next && !s.pick && !next.parts[s.goal]);
    const card =
      q(5, 5, 268, 62, red ? '#fbe5d7' : '#e2ecda', 16, red ? '#ca8870' : '#a6ba98') +
      gate(s.goal, 41, 36, 0.78) +
      t(160, 30, name, name.length > 15 ? 15 : 18, red ? inkRed : J) +
      t(158, 53, toll(s), 14, '#815239', 600) +
      li('M254 31l5 5 -5 5', J, 2.2);
    const hp = next && next.hp !== s.hp ? s.hp + '→' + next.hp : s.hp;
    return (
      hit('study', card, tr('study') + ' · ' + name + ' · ' + toll(s)) +
      heart(302, 24, 0.91) +
      t(353, 32, hp, hp.length > 3 ? 20 : 25, inkRed) +
      loop(3, i => star(293 + 16 * i, 53, 0.46)) +
      t(365, 59, '≥ ' + s.par, 16, K)
    );
  }
  function forecast(s, k, next) {
    // Only the first hit can be shielded. Broken parts stay out for the entire row.
    const parts = next?.parts ?? s.parts;
    const loss = k === 3 ? 0 : counter(s, 0, parts);
    let art =
      q(6, 301, 151, 74, loss ? '#fae3d9' : '#e3eddb', 14, loss ? '#d79880' : '#a7b99a') +
      t(81, 325, tr('thisTurn'), 15, loss ? inkRed : J);
    art += loss
      ? badge(attack(s), 30, 350, 0.73) +
        t(79, 356, partName(attack(s)), partName(attack(s)).length > 5 ? 14 : 16) +
        t(133, 357, '−' + loss, 20, inkRed)
      : t(81, 356, tr('safe'), 17, J);
    art +=
      t(277, 323, (s.reversible ? ((next || s).step < 0 ? '↶ ' : '↷ ') : '')+tr('coming'), 15, '#655d4e') + li('M171 318h42M341 318h48l-6 -5m6 5l-6 5', '#b5a486', 1.5);
    return (
      art +
      loop(4, i => {
        const forecast=next || s, offset=next ? i : i+1;
        const n = counter(forecast, offset, parts);
        return g(
          196 + 57 * i,
          352,
          q(-26, -20, 52, 40, n ? '#fffaf0' : '#edeedd', 11, n ? L : '#cccdb6', 1.2) +
            (n
              ? badge(attack(forecast, offset), -13, 0, 0.49) + t(12, 5, '−' + n, 14, inkRed)
              : li('M-6 0h12', J, 2.4)),
        );
      })
    );
  }
  function salvage(s, k) {
    if (s.end) return t(200, 344, tr(s.end === 1 ? 'win' : 'loss'), 18, s.end === 1 ? J : inkRed);
    const next = s.route[s.i + 1];
    if (!next)
      return g(200, 337, q(-194, -34, 388, 68, '#edf0da', 16, '#b4c3a0') + t(0, 6, tr('pickPart'), 19, J));
    const damage = i =>
      t(
        i === 1 ? 248 : 352,
        358,
        '−' + Math.max(0, next[2 + i] - (k === i ? 2 : 0)),
        18,
        k === i ? J : inkRed,
      );
    return (
      t(200, 317, tr('nextDragon'), 16, J) +
      gate(next[1], 44, 352, 0.75) +
      badge(0, 112, 352, 0.73) +
      t(144, 358, next[0], 18) +
      badge(1, 212, 352, 0.8) +
      damage(1) +
      badge(2, 316, 352, 0.8) +
      damage(2)
    );
  }
  function lesson(s) {
    // Only teach the two introductory boards. Find the next step from the live
    // position so the lesson also works after a different opening or an undo.
    if (s.route !== book[0][1] && s.route !== book[1][1]) return null;
    const move = rules.hint(s);
    if (move == null) return { text: tr('stuck') };
    let key = 'keepGoing';
    if (s.pick) key = 'take';
    else if (move === 2) key = 'teachHammer';
    else if (move === 1) key = 'teachWing';
    else if (s.parts[0] === 1) key = 'lastHit';
    else if (!s.time) key = 'teachCore';
    return { move, text: tr(key, { n: s.parts[0], part: partName(s.goal) }) };
  }
  function advice(s) {
    if (!s.parts[s.goal] && s.hp <= s.toll) return tr('stuck');
    if (s.pick) return tr(s.route[s.i + 1] ? 'guard' : 'loot');
    if (s.parts[0] === 1) return tr('lastHit');
    if (s.reversible) return tr('turnSpring');
    if (attack(s) && s.parts[attack(s)] > 1) return tr('armour');
    if (s.blocks && counter(s)) return tr('useShield');
    return tr('keepGoing', { n: s.parts[0] });
  }
  function explain(s, m, p) {
    const { next, breaksGoal, detour } = p;
    if (detour) return tr('pay', { n: s.toll }) + (!next.hp ? ' · ' + tr('fatal') : '');
    if (!next.hp) return tr('lethal', { part: partName(attack(s)) });
    if (breaksGoal)
      return (
        tr('wouldBreak', { part: partName(m), n: s.toll }) + (s.toll >= next.hp ? ' · ' + tr('fatal') : '')
      );
    if (s.pick) return tr('take', { part: partName(m) });
    if (m === 3) return tr('blocked');
    if (next.pick) return tr('lastHit');
    const hit = partName(m) + ' ' + s.parts[m] + ' → ' + next.parts[m];
    return (
      hit +
      '  ·  ' +
      (next.hp === s.hp ? tr('safe') : tr('retaliate', { part: partName(attack(s)), n: s.hp - next.hp }))
    );
  }
  function icon(pic) {
    return (
      '<svg aria-hidden="true" viewBox="-26 -26 52 52" stroke-linecap="round" stroke-linejoin="round">' +
      pic +
      '</svg>'
    );
  }
  function costLabel(s, i, p) {
    if (!p) return i === 3 ? '—' : tr('gone');
    if (!p.next.hp) return tr('fatal');
    if (p.breaksGoal) return toll(s);
    if (p.next.hp !== s.hp) return '−' + (s.hp - p.next.hp) + ' ♥';
    return tr(s.pick ? 'free' : 'safe');
  }
  function actions(s, k, guide, tool) {
    const legal = moves(s);
    const cells = s.pick ? [...legal] : [0, 1, 2, ...(s.blocks ? [3] : [])];
    const choices = cells
      .map(i => {
        const disabled = !legal.includes(i);
        const p = disabled ? null : preview(s, i);
        const key = s.pick
          ? ['', 'takeWing', 'takeHammer', 'route'][i]
          : ['hitCore', 'hitWing', 'hitHammer', 'block'][i];
        const label =
          disabled && i !== 3 ? partName(i) : tr(key) + (i === 3 && !s.pick ? ' ×' + s.blocks : '');
        const picture = icon(i === 3 && s.pick ? arr(0, 0, 0, O, 1.3) : badge(i, 0, 0));
        const detail = costLabel(s, i, p);
        const tone = p?.risk || (p && p.next.hp < s.hp) ? 'cost' : 'free';
        const face = picture + '<b>' + label + '</b><small class="' + tone + '">' + detail + '</small>';
        if (disabled) return '<button class="action" disabled>' + face + '</button>';
        const classes = 'action' + (k === i ? ' chosen' : k == null && guide === i ? ' suggested' : '');
        return tool(i, face, classes).replace('<button ', '<button aria-pressed="' + (k === i) + '" ');
      })
      .join('');
    let result = '<div class="actions">' + choices + '</div>';
    if (k != null) {
      const p = preview(s, k);
      result +=
        '<div class="preview' +
        (p.risk ? ' danger' : '') +
        '">' +
        '<span role="status">' +
        explain(s, k, p) +
        '</span>' +
        tool('ok', icon(tick(0, 0, 1.55)) + tr('confirm'), 'strong') +
        '</div>';
    }
    return result;
  }
  const view = {
    study: s => s.route.slice(s.i).map((_, i) => ({ ...s, scout: s.i + i })),
    result(s) {
      const key = s.error || (s.item !== s.goal ? 'viaDetour' : s.goal === 1 ? 'flew' : 'smashed');
      return tr(key) + '\n♥ ' + s.hp + '   ·   ★★★ ≥ ' + s.par;
    },
    select(s, k, j) {
      // A double tap can never accidentally destroy the exit item or spend the last heart.
      if (k === 'ok' || (k === j && !preview(s, k).risk)) return { move: j };
      return { selected: k };
    },
    animate: (s, b, m) => [
      { ms: 155, act: m },
      { ms: 255, act: m, b },
    ],
    value: s => s.hp,
    draw(s, { tool, fx, selected }) {
      const scout = s.scout != null;
      if (scout && s.scout !== s.i) s = machine(s, s.scout);
      const k = fx?.act ?? selected;
      const next = k == null ? null : preview(s, k).next;
      const guide = !scout && !s.end ? lesson(s) : null;
      const phase = s.pick ? tr('pick') : tr('roundN', { n: s.time + 1 });
      const count = (s.route.length > 1 ? s.i + 1 + '/' + s.route.length + ' · ' : '') + phase;
      let art = '<g class="destination">' + destination(s, next) + '</g>' + body(s, k, fx);
      if (fx?.b) {
        const loss = s.hp - next.hp;
        art += g(
          67,
          112,
          q(-40, -16, 80, 32, loss ? inkRed : J, 13, W) +
            (loss ? t(0, 6, '−' + loss + ' ♥', 18, W) : tick(0, 0)),
          1,
          0,
          1,
          'class="impact"',
        );
      }
      art += '<g class="forecast">' + (s.pick || s.end ? salvage(s, k) : forecast(s, k, next)) + '</g>';
      return {
        art,
        count,
        h: 382,
        note: guide?.text || advice(s),
        buttons: scout || s.end ? '' : actions(s, k, guide?.move, tool),
      };
    },
    tutorial: () =>
      badge(0, 54, 65, 1.42) +
      t(54, 122, partName(0) + ' → 0', 15, J) +
      dash('M121 9V134') +
      badge(1, 187, 38, 1.1) +
      arr(253, 38) +
      gate(1, 326, 40, 0.95) +
      badge(2, 187, 105, 1.1) +
      arr(253, 105) +
      gate(2, 326, 105),
    cover: () =>
      g(18, -60, body(null, -1, null, true), 1.48) +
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
    control(s, key, label) {
      const i = +key, word = k => label('heart', k);
      if (i >= 90) return [word(i - 90) + ' · ' + (i === 90 ? s.hp : s.blocks)];
      const index = Math.floor(i / 10), row = s.route[index], j = i % 10;
      const part = n => n === 1 ? tr('wing') : n === 2 ? tr('tail') : tr('safe');
      const name = j === 0 ? tr('core') + ' ' + row[0]
        : j === 1 ? word(row[1] + 1)
        : j < 7 ? word(4) + ' ' + (j - 1) + ' · ' + part(+row[2][j - 2])
        : part(j - 6) + ' · ' + word(5) + ' ' + row[j - 4];
      return [(index + 1) + ' · ' + name];
    },
    metric: 'hp',
    height: 303,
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
      const result = plan(start(forgeRow(s)));
      return result.path ? Math.floor((result.value + 99) / 1000) : 0;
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
