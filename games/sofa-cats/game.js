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
    tell
  } = ui;
  const coats = [
    ['#fff2d8', '#fcc06c', '#ee873e', '#b96434'],
    ['#f1f3ed', '#b3c7d1', '#778fa5', '#52687e'],
    ['#fff7e6', '#ffebc5', '#b57853', '#89563f'],
    ['#ecd8c3', '#b69182', '#6c4c49', '#543b39'],
    ['#fff1b8', '#ffc954', '#ef8533', '#ad5628']
  ];
  const radius = [27, 36, 47, 61, 151],
    ink = '#724832',
    floor = 449;
  function kitten(k, eyes) {
    const [light, fur, stripe, edge] = coats[k];
    let body =
      'M-45 7 Q-47 -5 -40 -16 Q-43 -30 -34 -42 Q-31 -45 -17 -34 Q-7 -38 -4 -36 L-6 -40 L3 -37 L7 -40 L9 -36 Q16 -36 20 -33 Q34 -45 37 -39 Q44 -28 41 -14 Q47 -6 46 5 L49 4 L46 10 L49 11 Q47 16 44 18 C39 40 22 43 0 43 Q-37 44 -43 24 L-47 20 L-44 19 L-49 13 L-45 14Z';
    path(body, grad(-39, 42, light, fur, fur, '#ba743e'), edge, 1.9);
    for (let side of [-1, 1])
      local(
        0,
        0,
        side,
        0,
        () => {
          path('M23 -30 Q32 -40 34 -36 Q39 -25 37 -20 Q30 -28 23 -30', '#edaa93', edge, 1);
          path('M28 -28 l3 -3 l0 4 l4 -2 l-1 6', '#ffeed6');
          path('M45 -4 Q39 -6 31 -1 Q34 1 45 2 M46 7 Q40 6 34 10 Q41 11 45 13', stripe);
          path('M41 20 q-1 4 -6 6 M39 21 l-4 2 M15 -29 l-3 -2 M19 -28 l-1 -2', null, edge, 0.9);
        },
        1
      );
    if (k === 2) path('M-40 -17 Q-42 -32 -33 -41 L-17 -33 Q-3 -30 -7 -17 C-11 2 -30 -10 -40 -17', '#c57c41');
    if (k === 3) oval(0, -6, 32, 24, '#714e49');
    if (k !== 2)
      for (let j = -1; j <= 1; j++)
        local(j * 10, -35, 1, j * 0.17, () => path('M-3 0 Q-2 16 0 14 Q3 12 3 0Z', stripe));
    path(
      'M-33 27 Q-30 17 -17 19 Q-14 9 -6 10 Q1 6 9 11 Q15 10 20 18 Q32 19 35 27 Q32 43 1 41 Q-31 42 -33 27',
      light
    );
    for (let side of [-1, 1])
      local(
        0,
        0,
        side,
        0,
        () => {
          oval(23, 6, 6, 3, '#ee897989');
          let pen = k === 3 ? '#ffebc6' : '#54352a';
          if (eyes === 0) {
            oval(15, -2, 3.2, 4.6, pen);
            oval(14, -4, 1, 1, '#fff');
          } else path(eyes === 1 ? 'M10 0 Q15 6 21 -1' : 'M10 0 Q15 -7 21 -1', null, pen, 2.5);
          path('M29 7 Q38 4 49 5 M29 11 Q40 10 48 15 M1 6 Q4 11 8 6', null, pen, 1.25);
          path(
            'M8 36 Q10 27 21 29 Q30 30 30 38 Q29 45 17 44 Q6 45 8 36Z',
            grad(28, 45, '#fff6e5', light, fur),
            edge,
            1.55
          );
          path('M15 43 l1 -5 M21 43 l1 -4', null, edge, 1);
        },
        1
      );
    path('M-3 3 Q0 1 3 3 Q1 8 -1 6Z', '#d97870', ink, 0.9);
    if (k === 4) {
      path('M-17 -37 L-23 -56 L-8 -48 L0 -65 L9 -48 L23 -56 L17 -36 Q0 -40 -17 -37', '#ffce49', ink, 1.6);
      star(0, -49, 6, '#fc8b62');
    }
  }
  function paws(k, reach) {
    const [light, fur, stripe, edge] = coats[k];
    oval(0, 11, 5 * reach, 8 * reach, '#833e34', ink, 1.6);
    oval(0, 15, 3.4 * reach, 2.6 * reach, '#f6a294');
    for (const side of [-1, 1]) {
      local(0, 0, side, 0, () => {
        const x = 20 + reach * 47, y = 36 - reach * 22;
        const limb = 'M17 35 Q36 35 ' + x + ' ' + y;
        path(limb, null, edge, 21);
        path(limb, null, grad(11, 41, fur, light), 18);
        local(x, y, 1, -0.5 * reach, () => {
          oval(0, 0, 13, 14, light, edge, 1.7);
          oval(0, 3, 6, 5, '#e99989');
          for (let i = -1; i <= 1; i++) oval(6 * i, -7 + 2 * Math.abs(i), 2.4, 3, '#e99989');
          if (reach > 0.45) {
            line(16, -4, 25, -8, stripe, 2.7);
            line(17, 3, 26, 5, stripe, 2.7);
          }
        });
      }, 1);
    }
  }
  function cat(x, y, k, r, a = 0, s = 1, eyes = 0, reach = 0) {
    local(
      x,
      y,
      (r / 45) * s,
      a,
      () => {
        let tip = 7 * Math.sin(ui.time * 3 + x);
        path('M29 30 Q60 29 50 ' + (-3 + tip), null, ink, 14);
        path('M29 30 Q60 29 50 ' + (-3 + tip), null, coats[k][1], 11);
        oval(51, -2 + tip, 5.7, 6, coats[k][2]);
        sprite('cat' + k + eyes, 0, 0, 106, 138, () => kitten(k, eyes), k === 4 ? 5 : 3);
        if (reach > 0.05) paws(k, reach);
      },
      r / 45 / s
    );
  }
  function sofa(s) {
    oval(199, 498, 177, 10, '#a46b4024');
    for (let x of [46, 322]) path('M' + x + ' 464 l4 32 q11 5 19 1 l7 -33Z', '#ac7447', ink, 2);
    let seam = '#55746a';
    rect(22, 235, 356, 232, 45, grad(235, 457, '#c1d8be', '#93b9a6', '#79a38f'), seam, 2);
    for (let i = 0; i < 2; i++) {
      let x = 27 + i * 173;
      rect(x, 241, 173, 182, 38, grad(240, 419, '#daead1', '#adceb7', '#80ab96'), seam);
      rect(x + 7, 249, 159, 150, 34, null, '#faf7d996', 2);
      local(x + 87, 327, 1, 0, () => {
        path('M-23 -22 Q-1 -4 18 17 M20 -21 Q3 -6 -16 18', null, '#648c7866');
        oval(0, 2, 8, 7, '#779d88');
        oval(0, 0, 6, 6, '#bcd2b3', seam);
      });
    }
    rect(18, 426, 364, 62, 23, grad(443, 490, '#88b39b', '#65967f'), seam, 2);
    let top = 'M26 446';
    for (let x = 26; x <= 374; x += 4) {
      let dip = 0;
      for (let b of s.cats) {
        let r = radius[b.k];
        if (b.y + r > floor - 14)
          dip = Math.max(dip, (7 + b.sq * 25) * Math.max(0, 1 - ((x - b.x) / (r * 1.28)) ** 2));
      }
      top += ' L' + x + ' ' + (443 + dip);
    }
    path(
      top + ' Q389 462 367 473 Q196 478 33 473 Q15 462 26 446Z',
      grad(443, 475, '#e6efd5', '#8bb8a2'),
      seam,
      1.7
    );
    line(45, 466, 355, 466, '#f9ffdfbb', 1, [4, 4]);
    for (let x of [19, 381]) {
      rect(x - 17, 368, 34, 108, 16, grad(368, 475, '#d5ebcf', '#86b79e', '#69957f'), seam, 2);
      rect(x - 11, 376, 22, 87, 11, null, '#e9f1d5a1');
    }
  }
  const make = (x, y, k) => ({ x, y, k, vx: 0, vy: 0, a: 0, spin: 0, sq: 0, age: 0 });
  function init() {
    return {
      score: 0,
      cats: [make(75, 413, 1), make(147, 422, 0), make(201, 422, 0), make(291, 402, 2)],
      cur: 0,
      next: 1,
      energy: 4,
      turn: 0,
      live: 0,
      combo: 0
    };
  }
  function stretch(s, b) {
    if (!b) return;
    b.reach = 0.9;
    b.sq = 0.31;
    b.vy = -88;
    burst(b.x, b.y, '#fbad75');
    for (let p of s.cats)
      if (p !== b) {
        let dx = p.x - b.x,
          dy = p.y - b.y,
          d = Math.hypot(dx, dy);
        let f = clamp(1 - d / 210, 0, 1);
        p.vx += Math.sign(dx || 1) * 445 * f;
        p.vy -= 280 * f;
        p.spin = dx * 0.025;
      }
  }
  function merge(s) {
    for (const b of s.cats) {
      let trio = [b];
      for (const p of trio)
        for (const q of s.cats) {
          if (q.k !== b.k || trio.includes(q) || Math.hypot(q.x - p.x, q.y - p.y) > radius[b.k] * 2 + 5)
            continue;
          trio.push(q);
          if (trio.length === 3) {
            let k = b.k + 1,
              r = radius[k],
              n = make(
                clamp(
                  trio.reduce((v, c) => v + c.x / 3, 0),
                  35 + r,
                  365 - r
                ),
                Math.min(
                  floor - r,
                  trio.reduce((v, c) => v + c.y / 3, 0)
                ),
                k
              );
            s.cats = s.cats.filter((c) => !trio.includes(c));
            s.cats.push(n);
            s.combo++;
            gain(20 * 3 ** b.k * s.combo, n.x, n.y - r);
            burst(n.x, n.y, coats[k][2], 20);
            tell('combo', { n: s.combo });
            n.vy = -120;
            n.sq = 0.22;
            n.sleep = 1.2;
            s.live = 0.001;
            if (k === 4) {
              s.cats = [n];
              n.x = 200;
              n.y = 298;
              s.victory = true;
            } else if ((s.turn + s.combo) % 4 === 0) stretch(s, n);
            return;
          }
        }
    }
  }
  function step(s, dt) {
    s.live += dt;
    for (let b of s.cats) {
      b.age += dt;
      if (b.reach) b.reach = Math.max(0, b.reach - dt);
      b.sleep = Math.max(0, (b.sleep || 0) - dt);
      b.sq *= 0.87;
      b.vy += 1230 * dt;
      b.vx *= 0.985;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.spin += (-b.a * 18 + b.vx * 0.06 - b.spin * 6) * dt;
      b.a = clamp(b.a + b.spin * dt, -1.1, 1.1);
    }
    // Resolve equal and opposite impulses before testing connected triples.
    for (let it = 0; it < 15; it++)
      for (let [i, b] of s.cats.entries()) {
        let r = radius[b.k];
        for (let j = 0; j < i; j++) {
          let c = s.cats[j],
            q = radius[c.k],
            dx = c.x - b.x,
            dy = c.y - b.y,
            d = Math.hypot(dx, dy);
          if (d >= r + q) continue;
          let nx = d ? dx / d : 1,
            ny = d ? dy / d : 0,
            h = (q * q) / (q * q + r * r),
            overlap = (r + q - d) * 0.9;
          b.x -= nx * h * overlap;
          b.y -= ny * h * overlap;
          c.x += nx * (1 - h) * overlap;
          c.y += ny * (1 - h) * overlap;
          let v = (c.vx - b.vx) * nx + (c.vy - b.vy) * ny;
          if (v < 0) {
            let f = v * (v < -85 ? 1.23 : 1);
            b.vx += f * nx * h;
            b.vy += f * ny * h;
            c.vx -= f * nx * (1 - h);
            c.vy -= f * ny * (1 - h);
            if (v < -120) {
              b.sq = c.sq = Math.min(0.21, -v * 0.0003);
              b.spin += nx * 2;
            }
          }
        }
        let x = clamp(b.x, 34 + r, 366 - r);
        if (x !== b.x) {
          b.x = x;
          b.vx *= -0.24;
        }
        if (b.y + r >= floor) {
          b.y = floor - r;
          if (b.vy > 105) {
            b.sq = Math.min(0.26, b.vy * 0.00036);
            b.vy *= -0.31;
          } else b.vy = Math.min(0, b.vy);
          b.vx *= 0.91;
        }
      }
    merge(s);
    if (s.victory && s.live > 1.35) {
      s.end = 'king';
      s.live = 0;
      return;
    }
    if (!s.victory && s.live > 0.46 && !s.cats.some((b) => b.reach) &&
        (s.live >= 1.9 || s.cats.every((b) => Math.hypot(b.vx, b.vy) < 31))) {
      s.live = 0;
      for (let b of s.cats) {
        b.vx = b.vy = b.spin = b.sq = 0;
        b.a = clamp(b.a, -0.28, 0.28);
      }
      if (s.cats.some((b) => b.y - radius[b.k] < 108)) s.end = 'full';
      if (s.beforeStretch) {
        // A tightly packed pile can spring right back. Do not spend a charge for that.
        const unchanged = s.beforeStretch.length === s.cats.length &&
          s.cats.every((b, i) => Math.hypot(b.x - s.beforeStretch[i].x, b.y - s.beforeStretch[i].y) < 5);
        s.beforeStretch = null;
        if (unchanged) {
          s.energy = 4;
          tell('tight', {}, 2.4);
          return;
        }
        // Use the real collision radii to suggest a landing for the next cat.
        let gap = aim(s, 200);
        for (let x = 60; x <= 340; x += 3) {
          const landing = aim(s, x);
          if (landing.y > gap.y) gap = landing;
        }
        s.gap = gap.x;
        if (!s.combo) tell('gap', {}, 2.2);
      }
    }
  }
  function aim(s, x) {
    let r = radius[s.cur];
    x = clamp(x, 34 + r, 366 - r);
    let y = floor - r;
    for (let b of s.cats) {
      let q = (r + radius[b.k]) ** 2 - (x - b.x) ** 2;
      if (q >= 0) y = Math.min(y, b.y - Math.sqrt(q));
    }
    return { x, y };
  }
  function spring(x, y) {
    if (!(y >= 166 && y <= 282 && (x <= 48 || x >= 352))) return 0;
    return (x < 200 ? 1 : -1) * (115 + (y - 166) * 3.65);
  }
  function launchGuide(s, vx) {
    // Use the same fixed step and drag as the pile solver, up to first contact.
    const r = radius[s.cur];
    let x = aim(s, vx > 0 ? 0 : 400).x, y = 52, vy = 0;
    for (let i = 0; i < 60; i++) {
      vx *= .985;
      vy += 1230 / 60;
      x += vx / 60;
      y += vy / 60;
      if (y >= floor - r || s.cats.some(b => Math.hypot(x - b.x, y - b.y) < r + radius[b.k])) break;
      if (i % 2 === 0) oval(x, y, 3, 3, '#b85931', '#fffbdb');
    }
    oval(x, Math.min(y, floor - r), r, r, '#ffe7b96b', '#b85931', 2);
  }
  function draw(s) {
    sofa(s);
    if (!s.victory) {
      line(30, 108, 370, 108, '#c88169aa', 1.6, [6, 6]);
      for (let x of [23, 377]) oval(x, 108, 3, 3, '#c88169');
      if ((!s.live || (s.live >= 0.45 && !s.cats.some((b) => b.y - radius[b.k] < 108))) && !s.end) {
        const vx = spring(ui.aim?.x, ui.aim?.y);
        for (const x of [24, 376]) {
          const d = x < 200 ? 1 : -1;
          rect(x - 20, 166, 40, 116, 18, vx * d > 0 ? '#ffdb91' : '#fff0cfec', '#c48a53', 1.4);
          for (let i = 0; i < 3; i++) {
            const y = 186 + 36 * i, w = 6 + i * 2;
            line(x - d * w, y - 7, x + d * w, y + 7, '#a34f2d', 3);
            line(x + d * w, y + 7, x + d * w, y - 4, '#a34f2d', 3);
            line(x + d * w, y + 7, x - d * (12 - w), y + 7, '#a34f2d', 3);
          }
          if (vx * d > 0) oval(x + d * 18, ui.aim.y, 5, 5, '#b85931', '#fffbdb');
        }
        let { x, y } = aim(s, ui.aim?.x ?? s.gap ?? 174),
          r = radius[s.cur];
        const suggest = !!s.gap && !ui.aim;
        if (vx) launchGuide(s, vx);
        else {
          line(x, 60 + r, x, y, suggest ? '#407658' : '#b28a59', 2, [3, 8]);
          oval(x, y, r, r, suggest ? '#feffce81' : '#fff6cf4d', suggest ? '#407658' : '#ad905d99', suggest ? 2.6 : 1.4);
          if (suggest) path('M' + (x - 8) + ' ' + (y - 3) + 'l8 8 8 -8', null, '#407658', 3.4);
        }
        cat(x, 52 + Math.sin(ui.time * 2) * 2, s.cur, r, 0.06 * Math.sin(ui.time * 2), 0.97);
      }
    }
    // Keep the outstretched paws visible in front of the cats being nudged.
    const stretching = s.cats.find((b) => b.reach);
    const order = stretching ? s.cats.filter((c) => c !== stretching).concat(stretching) : s.cats;
    for (let b of order) {
      let r = radius[b.k],
        blink = Math.sin(ui.time * 2 + b.x) > 0.99;
      const reach = b.reach ? (ui.reduced ? 0.85 : Math.min(1, (0.9 - b.reach) * 5, b.reach * 3.6)) : 0;
      if (b.y + r > floor - 9) oval(b.x, floor + 3, r, 6, '#52423338');
      cat(
        b.x,
        b.y,
        b.k,
        r,
        b.a,
        1 + b.sq + reach * 0.12 + 0.012 * Math.sin(ui.time * 2 + b.x),
        reach || b.sleep || blink || s.victory ? 1 : b.vy > 140 ? 2 : 0,
        reach
      );
      if (!reach && (b.sleep || s.victory)) label('z', b.x + r * 0.62, b.y - r, 18, '#735139', true);
    }
  }
  return {
    height: 515,
    init,
    valid: (s) => Array.isArray(s.cats) && s.cats.length > 0 &&
      s.cats.every(b => b && Number.isInteger(b.k) && radius[b.k] &&
        [b.x,b.y,b.vx,b.vy,b.a,b.spin,b.sq,b.age].every(Number.isFinite)) &&
      [0,1,2].includes(s.cur) && [0,1,2].includes(s.next) && Number.isFinite(s.live) &&
      (!s.beforeStretch || (Array.isArray(s.beforeStretch) &&
        s.beforeStretch.every(p => Number.isFinite(p?.x) && Number.isFinite(p.y)))),
    draw,
    step,
    active: (s) => s.live > 0,
    preview: (s, p) => spring(p.x, p.y) ? t('arc') : '',
    tap(s, x, y) {
      if ((s.live && s.live < 0.45) || s.victory || s.cats.some((b) => b.y - radius[b.k] < 108)) return;
      const drop = make(aim(s, x).x, 52, s.cur);
      drop.vx = spring(x, y);
      s.cats.push(drop);
      s.gap = null;
      s.beforeStretch = null;
      s.live = 0.001;
      s.combo = 0;
      s.turn++;
      gain(1);
      s.energy = Math.min(4, s.energy + 1);
      s.cur = s.next;
      s.next = rand(100) < (s.turn > 8 ? 14 : 0) ? 2 : rand(100) < 40 ? 1 : 0;
    },
    action(s) {
      if (s.live || s.energy < 4) return;
      s.energy = 0;
      s.combo = 0;
      s.beforeStretch = s.cats.map(({ x, y }) => ({ x, y }));
      tell('push', {}, 1.2);
      const leverage = (b) => b.y - Math.abs(b.x - 200) * 0.6;
      stretch(s, s.cats.reduce((a, b) => leverage(a) > leverage(b) ? a : b));
      s.live = 0.001;
    },
    hud: (s) => [
      s.end ? String(s.turn) : t('next'),
      s.end ? 5 : s.next,
      t(s.turn % 3 === 0 ? 'bank' : s.energy === 4 ? 'ready' : 'hint'),
      t('stretch') + ' ' + s.energy + '/4',
      !!s.live || s.energy < 4
    ],
    icon: (s) => cat(19, 20, s.end ? 0 : s.next, 16),
    ribbonId: (s) => s.cur,
    ribbon: (s) => {
      let k = s.cur;
      for (let j = 0; j < 3; j++) cat(62 + j * 53, 35, k, 21, 0, 1, j === 1 ? 2 : 0);
      label('→', 216, 34, 22);
      cat(272, 35, k + 1, 30, 0, 1, 1);
    },
    guide: () => {
      for (let i = 0; i < 5; i++) {
        cat(28 + i * 69, 38, i, 19 + i * 1.45, 0, 1, i === 4 ? 1 : 0);
        if (i < 4) label('›', 63 + i * 69, 34, 22);
      }
    }
  };
});
