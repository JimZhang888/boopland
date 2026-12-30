softPlay((ui) => {
  const {
    local,
    oval,
    path,
    line,
    grad,
    star,
    rect,
    fade,
    burst,
    gain,
    rand,
    clamp,
    t,
    label,
    sprite,
    tell,
    tau
  } = ui;
  const ink = '#85492d',
    flour = '#fff2ce',
    radii = [25, 32, 39, 47, 56, 70];
  function pastry(k, h) {
    const gold = h === 3 || k === 5,
      crust = h > 3 ? '#994120' : gold ? '#c36324' : h === 2 ? '#cd813b' : '#cb9359';
    let fill = grad(
      -38,
      39,
      h >= 3 ? '#ffe5a2' : flour,
      ['#ffeace', '#ffdfa5', '#ffcb75', '#f9a23f', '#de7835'][Math.min(4, h)],
      crust
    );
    function seeds(x, y) {
      for (let i = 0; i < 8; i++)
        oval(x + ((i * 17) % 26) - 12, y + ((i * 7) % 14) - 4, 1.5, 3, '#fff4c6', '#9c582a88', 0.6, i * 2);
    }
    if (k === 0) {
      path(
        'M-40 7 Q-43 -17 -27 -25 C-20 -42 11 -42 24 -29 Q42 -25 40 1 C44 43 -36 52 -40 7Z',
        fill,
        ink,
        2.1
      );
      path('M-27 -14 Q-19 -28 -6 -28 M-21 -13 L-16 -18 M20 21 L25 18', null, flour, 3);
      oval(8, -16, 3, 3, '#fff7dc');
      oval(16, -11, 2, 2, '#fff7dc');
    } else if (k === 1) {
      oval(0, 2, 42, 37, fill, ink, 1.9);
      for (let i = -1; i <= 1; i++)
        local(i * 17, -14 + Math.abs(i) * 5, 1, 0.54, () => {
          path('M-4 -10 Q7 -5 1 14 Q-6 10 -4 -10', flour, '#aa632e', 1.2);
          path('M-2 -7 L1 8', null, '#eaaf5f', 1.6);
        });
      path('M-35 10 Q-26 28 -11 26', null, '#fff3b86b', 3);
    } else if (k === 2) {
      for (let d of [-1, 1])
        local(
          0,
          0,
          d,
          0,
          () => {
            path('M14 -28 Q43 -26 45 -1 Q50 23 20 36 Q26 22 14 13Z', fill, ink, 1.8);
            path('M24 29 Q26 12 38 3 M23 15 Q30 -4 43 -6', null, '#ab592d', 2.4);
            path('M2 -32 Q24 -41 37 -13 Q20 8 25 17 Q15 11 1 10Z', fill, ink, 1.8);
            path('M25 -25 Q29 -21 31 -15 M34 10 L30 17', null, flour, 2.5);
          },
          1
        );
      path('M-21 -28 Q-22 -40 0 -39 Q23 -38 20 -29 L13 11 Q6 17 -12 12Z', fill, ink, 1.8);
      path('M-14 -26 Q-11 -32 9 -30', null, flour, 2.6);
      seeds(1, -17);
    } else if (k === 3) {
      path(
        'M-38 -7 C-58 -30 -27 -49 -1 -37 Q32 -47 42 -24 Q46 -11 36 -4 L35 29 Q34 39 22 38 L-26 38 Q-37 37 -37 28Z',
        fill,
        ink,
        2
      );
      path(
        'M-29 -11 Q-47 -35 0 -30 Q46 -34 27 -8 L27 22 Q26 28 18 28 L-20 28 Q-29 28 -29 21Z',
        grad(-25, 30, '#ffedc3', '#fff1cf', '#f8ce84'),
        crust,
        1.7
      );
      oval(-16, -16, 4, 3, '#efc482');
      oval(-8, -19, 2, 2, '#efc482');
      oval(10, 18, 2.2, 2, '#efc482');
    } else if (k === 4) {
      for (let i = 0; i < 6; i++) local(0, 0, 1, (i * tau) / 6, () => oval(0, -23, 19, 22, fill, ink, 1.3));
      oval(0, 0, 24, 24, fill, ink, 1.6);
      seeds(0, -10);
    } else {
      rect(
        -39,
        -10,
        78,
        46,
        10,
        grad(-10, 36, '#e69c5a', '#fff1ca', '#f49e71', '#fff1ca', '#e09457'),
        ink,
        1.7
      );
      path(
        'M-41 -19 C-38 -44 38 -44 41 -19 L41 7 Q37 18 29 8 Q21 29 12 10 Q4 22 -6 11 Q-21 26 -23 8 Q-43 23 -41 -19Z',
        '#fff4db',
        ink,
        1.7
      );
      oval(0, -16, 40, 17, '#ffe9dd', '#cb785c');
      for (let x of [-24, 0, 24]) {
        let y = x ? -21 : -32;
        path('M' + (x - 10) + ' ' + y + 'q0 -14 18 -6q6 6 -7 17q-10 -5 -11 -11', '#ed6056', '#a84637');
        oval(x - 3, y - 4, 6, 3, '#80a354', ink, 1, -0.3);
        oval(x - 3, y + 2, 1.6, 1.2, '#fff2c7');
      }
    }
    local(0, k === 2 ? 3 : k === 5 ? 21 : 9, k === 2 ? 0.67 : 0.87, 0, () => {
      for (let d of [-1, 1]) {
        oval(17 * d, 4, 4.7, 2.6, '#f27d6177');
        if (h >= 3) path('M' + (d * 11 - 4) + ' -1 q4 -6 8 0', null, '#64361e', 2.3);
        else oval(11 * d, -1, 2.2, 3.5, '#64361e');
      }
      path('M-4 4 Q0 10 4 4', null, '#64361e', 2);
    });
  }
  function bread(x, y, k, h, r, a = 0, s = 1) {
    local(x, y, (r / 41) * s, a, () => sprite(k + 'p' + h, 0, 0, 110, 116, () => pastry(k, h)), r / 41 / s);
  }
  function tray() {
    rect(-193, -236, 386, 475, 38, '#805c4d', ink, 2);
    rect(-193, -242, 386, 470, 38, grad(-240, 230, '#ddd2bd', '#baa899', '#d7bba4'), '#846457', 2);
    rect(-178, -227, 356, 440, 29, '#a78b74', '#816759', 1.6);
    path(
      'M-169 -193 L-173 -212 L-90 -218 L54 -215 L159 -221 L169 -205 L168 75 L173 189 L161 209 L-41 203 L-166 210 L-171 96Z',
      grad(-221, 212, '#ffe7bf', '#fff0d3', '#eed3ad'),
      '#98734f'
    );
    path(
      'M-162 -193 l-11 -19 24 12 M157 178 l4 31 -24 -12 M-162 -93 l11 -34 M-162 -88 l11 -4 M142 -204 l17 -17 -1 24',
      null,
      '#b484534f',
      1.8
    );
    for (let i = 0; i < 124; i++)
      oval(((i * 129) % 310) - 156, ((i * 53) % 395) - 196, 1 + (i % 3) * 0.45, 1.1, '#ae7b4528');
  }
  const ready = (b) => b.h >= 3;
  const hot = (b) => b.k < 5 && b.h >= 4;
  const warms = (b, added) => b.k < 5 && (!added || Math.hypot(b.x - added.x, b.y - added.y) < 126 + b.r);
  const price = (b) => 10 * 2 ** b.k * (b.k === 5 ? 3 : 1);
  const batchValue = (group, auto = false) => {
    const sum = group.reduce((n, b) => n + price(b), 0);
    return auto ? sum / 2 : Math.round(sum * (1 + (group.length - 1) * 0.4));
  };
  function placement(s, x, y) {
    const r = radii[s.cur] * 0.78;
    return { x: clamp(x, 32 + r, 368 - r), y: clamp(y, 44 + r, 477 - r), r };
  }
  const piece = (x, y, k, h = 0) => ({
    x,
    y,
    k,
    h,
    r: radii[k] * (0.78 + 0.12 * h),
    a: (Math.random() - 0.5) * 0.35,
    squash: 0,
    jump: 0
  });
  function init() {
    return {
      score: 0,
      turn: 0,
      cur: 0,
      food: [
        piece(115, 181, 1, 1),
        piece(187, 237, 0, 1),
        piece(270, 162, 2, 2),
        piece(141, 356, 3, 0),
        piece(285, 351, 1, 1)
      ],
      out: [],
      live: 0,
      combo: 0
    };
  }
  function sell(s, group, auto = false) {
    const total = batchValue(group, auto);
    for (let b of group) {
      s.out.push({ ...b, p: 0 });
      burst(b.x, b.y, '#f0b657', 13);
    }
    s.food = s.food.filter((b) => !group.includes(b));
    gain(total, group[0].x, group[0].y);
    tell(auto ? (group.some(hot) ? 'jump' : 'full') : 'batch', { n: group.length, v: total });
    s.live = 0.001;
  }
  function heat(s, added) {
    s.combo = 0;
    s.live = 0.001;
    // Each placement heats a neighborhood. The button warms the entire tray.
    for (let b of s.food) if (warms(b, added)) b.h++;
    if (added) {
      s.food.push(added);
      s.turn++;
      let max = Math.max(1, ...s.food.map((b) => b.k));
      s.cur = rand(100) < 30 ? 0 : rand(1 + Math.min(3, max));
    }
  }
  function merge(s,b,c) {
    const i = s.food.indexOf(b), j = s.food.indexOf(c);
    let k = b.k + 1,
      n = piece((b.x + c.x) / 2, (b.y + c.y) / 2, k, k === 5 ? 3 : 0);
    n.r = b.r;
    n.jump = 1;
    n.squash = 0.22;
    s.food.splice(Math.max(i,j), 1);
    s.food.splice(Math.min(i,j), 1, n);
    s.live = 0.001;
    s.combo++;
    burst(n.x, n.y, '#f8b65d', 12);
    gain(2 ** k * s.combo, n.x, n.y);
    if (k === 5) tell('cake', {}, 2.4);
  }
  function step(s, dt) {
    s.live += dt;
    for (let b of s.out) b.p += dt * 2.35;
    s.out = s.out.filter((b) => b.p < 1);
    for (let b of s.food) {
      b.jump = Math.max(0, b.jump - dt * 3);
      b.squash *= 0.86;
      b.r += (radii[b.k] * (0.78 + 0.12 * Math.min(4, b.h)) - b.r) * 0.15;
    }
    // Expand in place. Only like pastries stick. Others divide the displacement by size.
    for (let it = 0; it < 6; it++)
      for (let i = 0; i < s.food.length; i++) {
        let b = s.food[i];
        for (let j = 0; j < i; j++) {
          let c = s.food[j],
            dx = b.x - c.x,
            dy = b.y - c.y,
            d = Math.hypot(dx, dy),
            over = b.r + c.r - d;
          if (over < 0 && (b.k !== c.k || b.k === 5 || over < -4)) continue;
          if (b.k === c.k && b.k < 5) {
            merge(s,b,c);
            return;
          }
          let nx = d ? dx / d : 1,
            ny = d ? dy / d : 0,
            f = c.r / (c.r + b.r);
          b.x += nx * f * over;
          b.y += ny * f * over;
          c.x -= nx * (1 - f) * over;
          c.y -= ny * (1 - f) * over;
          if (over > 1) {
            b.squash = Math.min(0.2, over * 0.012);
            c.squash = -b.squash;
            if (over > 12) b.jump = 1;
          }
        }
        b.x = clamp(b.x, 32 + b.r, 368 - b.r);
        b.y = clamp(b.y, 44 + b.r, 477 - b.r);
      }
    if (s.live > 0.32) {
      let burnt = s.food.filter((b) => b.h >= 5);
      if (burnt.length) sell(s, burnt, true);
      else if (s.food.length > 18) sell(s, [s.food[0]], true);
      else if (!s.out.length && s.live > 0.43) s.live = 0;
    }
  }
  // A pending drag belongs to the pointer only. Never store a reference in the save.
  const inTray = (x,y) => x >= 14 && x <= 386 && y >= 31 && y <= 493;
  let pick = null;
  function shift(s, x, y) {
    const b = pick?.bun;
    if (!b || !s.food.includes(b) || ready(b) || Math.hypot(x - pick.x, y - pick.y) < 32) return null;
    return {
      bun: b,
      // Dropping over a matching centre locks in that pair before nearby buns expand.
      match: s.food.find(c => c !== b && c.k === b.k && Math.hypot(c.x - x,c.y - y) <= c.r + 4),
      x: clamp(x, 32 + b.r, 368 - b.r),
      y: clamp(y, 44 + b.r, 477 - b.r)
    };
  }
  function draw(s) {
    if (!ui.aim) pick = null;
    sprite('pan', 200, 269, 400, 500, tray, 2.5);
    const move = ui.aim && !s.live && inTray(ui.aim.x,ui.aim.y) ? shift(s, ui.aim.x, ui.aim.y) : null;
    for (let b of s.food) {
      if (move?.match === b) continue;
      let { x, y, k, h, r } = b;
      oval(x, y + r * 0.56, r * 0.94, r * 0.5, '#76370e30');
      y -= Math.sin(b.jump * Math.PI) * 13;
      bread(x, y, k, h, r, b.a, 1 + b.squash + 0.012 * Math.sin(x + ui.time * 2));
      if (ready(b)) {
        for (let i = -1; i <= 1; i++)
          local(x + i * 11, y - r + 3, 1, 0.2 * Math.sin(i + ui.time * 4), () =>
            path('M0 0q-6 -7 0 -13t0 -12', null, '#ba6c3d88', 1.7)
          );
        if (!hot(b)) star(x + r * 0.72, y - r * 0.73, 11 + Math.sin(ui.time * 4), '#ffda56');
      } else
        for (let i = -1; i <= 1; i++)
          oval(x + i * 10, y + r * 0.84, 4, 4, i + 1 < h ? '#ef8328' : '#fff3d9', ink, 1.2);
    }
    if (ui.aim && !s.live && inTray(ui.aim.x,ui.aim.y)) {
      let { x, y } = ui.aim,
        b = target(s, x, y);
      if (move) {
        const { bun, match } = move;
        const spot = match || move;
        for (const c of s.food) if (c !== match && warms(c)) {
          const r = c.r + 4;
          oval(c.x, c.y, r, r, null, hot(c) ? '#bb3928' : '#be672c', hot(c) ? 3.8 : 1.6);
        }
        line(bun.x, bun.y, spot.x, spot.y, '#296c54', 3, [6, 5]);
        oval(bun.x, bun.y, bun.r, bun.r, '#fff3d398', '#296c54', 2);
        const r = match ? radii[bun.k+1] : bun.r;
        if (match) {
          oval(spot.x,spot.y,r+4,r+4,'#e2f0be');
          bread(spot.x,spot.y,bun.k+1,bun.k === 4 ? 3 : 0,r);
        } else bread(spot.x, spot.y, bun.k, bun.h, r, bun.a);
        oval(spot.x, spot.y, r + 4, r + 4, null, '#296c54', 3);
        if (match) {
          oval(spot.x+r*.68,spot.y-r*.8,13,13,'#296c54','#fff8d2',2);
          label('+',spot.x+r*.68,spot.y-r*.8,22,'#fff8d2');
        }
      } else if (b && ready(b)) oval(b.x, b.y, b.r + 4, b.r + 4, null, ink, 2);
      else {
        const spot = placement(s, x, y);
        for (let c of s.food)
          if (warms(c, spot))
            oval(c.x, c.y, c.r + 4, c.r + 4, hot(c) ? '#eb462730' : '#ffb23011', hot(c) ? '#bb3928' : '#be672c', hot(c) ? 3.8 : 1.8);
        fade(0.65, () => bread(spot.x, spot.y, s.cur, 0, spot.r));
      }
    }
    // Draw warnings last so a nearby pastry or a placement preview cannot hide them.
    for (const b of s.food) if (hot(b) && b !== move?.match) {
      let x = b.x + b.r * 0.65, y = b.y - b.r * 0.72;
      oval(x, y, 14, 14, '#bb4025', '#fff7da', 2.5);
      label('!', x, y, 21, '#fff9e0');
    }
    for (let b of s.out)
      fade((1 - b.p) * 2, () =>
        bread(b.x, b.y - b.p * 88, b.k, b.h, b.r * (1 + 0.29 * Math.sin(b.p * Math.PI)), b.a + b.p * 0.5)
      );
  }
  const pastryState = b => b && Number.isInteger(b.k) && radii[b.k] &&
    Number.isInteger(b.h) && b.h >= 0 && [b.x,b.y,b.r,b.a,b.squash,b.jump].every(Number.isFinite);
  const target = (s, x, y) => s.food.find((b) => Math.hypot(b.x - x, b.y - y) < b.r * 0.91);
  return {
    height: 530,
    init,
    step,
    draw,
    active: (s) => s.live > 0,
    valid: (s) => Array.isArray(s.food) && s.food.every(pastryState) &&
      Array.isArray(s.out) && s.out.every(b => pastryState(b) && Number.isFinite(b.p)) &&
      [0,1,2,3].includes(s.cur) && Number.isFinite(s.live),
    tap(s, x, y) {
      if (s.live || !inTray(x,y)) return;
      const move = shift(s, x, y);
      pick = null;
      if (move) {
        const spot = move.match || move;
        Object.assign(move.bun, { x: spot.x, y: spot.y, jump: 1 });
        heat(s);
        if (move.match) merge(s,move.bun,move.match);
        return;
      }
      let b = target(s, x, y);
      if (b && ready(b)) {
        sell(s, [b]);
        return;
      }
      const spot = placement(s, x, y);
      heat(s, piece(spot.x, spot.y, s.cur));
    },
    preview(s, { x, y }) {
      if (ui.aim && !pick) {
        const bun = s.live ? null : target(s, x, y);
        pick = { x, y, bun };
      }
      if (s.live || !inTray(x,y)) return '';
      const b = target(s, x, y);
      const move = shift(s,x,y);
      if (move) return t(s.food.some(c => c !== move.match && hot(c)) ? 'burnShift' : 'shift');
      if (b && ready(b)) return t('single', { v: price(b) });
      const spot = placement(s, x, y);
      return s.food.some((c) => hot(c) && warms(c, spot)) ? t('risk') : t('near');
    },
    action(s) {
      if (s.live) return;
      let group = s.food.filter(ready);
      if (group.length) sell(s, group);
      else heat(s);
    },
    hud(s) {
      const group = s.food.filter(ready), n = group.length;
      return [
        t('next'),
        s.cur,
        group.some(hot) ? t('urgent') : n ? t(n > 1 ? 'batchHint' : 'gold', { v: batchValue(group) }) : t('hint'),
        n ? t('serve', { n }) : t('heat'),
        !!s.live || !s.food.length
      ];
    },
    icon: (s) => bread(20, 20, s.cur, 0, 16),
    ribbon: recipe,
    guide: recipe
  };
  function recipe() {
    for (let i = 0; i < 6; i++) {
      bread(22 + i * 58, 36, i, 3, 16 + i * 1.3);
      if (i < 5) label('›', 50 + i * 58, 36, 19);
    }
  }
});
