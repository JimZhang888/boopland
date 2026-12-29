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
  const X = (i) => 43 + (i % 5) * 76 + (Math.floor(i / 5) % 2) * 10,
    Y = (i) => 100 + Math.floor(i / 5) * 76;
  const caps = [
    '#ea6957',
    '#f5bd44',
    '#5fa9cb',
    '#f6984e',
    '#b488d2',
    '#7cb653',
    '#ee879b',
    '#67c9aa',
    '#9792dd',
    '#fbda74'
  ];
  const ink = '#684433',
    outline = '#8a5539';
  function mushroom(k, blink = false) {
    let color = caps[k],
      a = k % 3;
    path(
      'M-12 -3 Q-9 4 -15 14 C-23 34 19 33 15 15 Q10 3 12 -4Z',
      grad(-1, 28, '#bc8057', '#fff2cf', '#fff5d8', '#efc28e'),
      outline,
      1.5
    );
    for (let d of [-1, 1]) {
      if (blink) line(d * 6 - 2, 13, d * 6 + 2, 13, ink, 1.6);
      else oval(d * 6, 12, 1.7, 2.5, ink);
      oval(d * 10, 16, 3, 1.5, '#f89880');
    }
    path('M-2 16 Q0 19 3 16', null, ink, 1.5);
    let cap = [
      'M-30 -3 Q-27 -25 -9 -30 Q7 -36 21 -21 Q32 -8 29 -2 Q24 6 3 4 Q-28 6 -30 -3Z',
      'M-26 -1 Q-21 -13 -15 -19 Q-9 -32 -3 -34 Q3 -38 13 -23 Q31 -3 26 1 Q15 6 -6 4 Q-24 6 -26 -1Z',
      'M-32 -4 C-33 -16 -17 -20 -9 -20 Q1 -23 9 -20 Q31 -19 32 -6 Q34 3 16 4 L-12 4 Q-32 4 -32 -4Z'
    ][a];
    oval(0, 0, a === 2 ? 31 : 26, 7, '#ffe1b4', outline);
    path(cap, grad(-32, 5, '#fff1c8', color, color, '#ab5f44'), outline, 1.6);
    for (let i = -1; i <= 1; i++) {
      let x = i * (a === 1 ? 12 : 16),
        y = i === 0 ? (a === 2 ? -13 : -19) : -8;
      if (k < 3) oval(x, y, 5, i === 0 ? 4 : 3.2, '#fff4d7', '#b1634833', 1, i * 0.4);
      else if (k < 6) star(x, y, 5.5, '#fff8cf', '#fce496');
      else {
        for (let j = 0; j < 5; j++)
          oval(x + Math.sin((j * tau) / 5) * 3, y + Math.cos((j * tau) / 5) * 3, 2.3, 2.3, '#fff4d9');
        oval(x, y, 2, 2, '#b06c44');
      }
    }
    path('M-14 -3 Q2 0 16 -3', null, '#fff6cb77', 1.5);
    if (k > 5) {
      local(0, a === 2 ? -19 : -29, k === 9 ? 1 : 0.8, -0.13, () => {
        path(
          'M-10 2L-16 -12L-5 -7L0 -18L6 -7L17 -14L11 2Q0 -1 -10 2Z',
          grad(-14, 3, '#fffac5', '#ffb32a'),
          outline,
          1.3
        );
        oval(0, -5, 2.5, 3, k === 9 ? '#f76a60' : color, outline, 1);
      });
    }
    if (k === 9) for (let x of [-27, 27]) star(x, -21, 6);
  }
  function plant(x, y, k, scale = 1, a = 0, blink = false) {
    local(x, y, scale, a, () =>
      sprite('m' + k + blink, 0, -9, 76, 90, () => local(0, 9, 1, 0, () => mushroom(k, blink)))
    );
  }
  function neighbors(i) {
    return [i - 1, i + 1, i - 5, i + 5].filter(
      (j) => j >= 0 && j < 30 && (Math.abs(j - i) === 5 || Math.floor(i / 5) === Math.floor(j / 5))
    );
  }
  function mix(a, b) {
    if (a === b || b < 0) return a;
    if (a === 9 || b === 9) return 9;
    if (a >= 6 && b >= 6) return 9;
    if (a >= 3 || b >= 3) return 6 + ((a + b) % 3);
    return a + b + 2;
  }
  function init() {
    let a = Array(30).fill(-1);
    a[6] = 0;
    a[18] = 1;
    a[23] = 1;
    a[11] = 2;
    return { a, seed: 0, turn: 0, score: 0, flight: [], p: 0, round: 0, growing: [], harvest: [] };
  }
  function routes(s, list, round) {
    let flight = [];
    for (let i of list) {
      let k = s.a[i],
        dirs = neighbors(i);
      let start = (s.turn + i + k) % dirs.length;
      let candidates = dirs
        .slice(start)
        .concat(dirs.slice(0, start))
        .filter((j) => s.a[j] !== k && s.a[j] !== 9);
      // Give two unlike crowns a chance to meet before spreading into vacant soil.
      if (k >= 6) candidates.sort((a, b) => Number(s.a[b] >= 6) - Number(s.a[a] >= 6));
      for (let j of candidates.slice(0, round === 0 ? 3 : 2)) flight.push({ i, j, k });
    }
    return flight;
  }
  function harvestGroup(s, i) {
    let group = new Set([i]),
      k = s.a[i];
    if (!s.a.includes(-1))
      s.a.forEach((v, j) => {
        if (v === k) group.add(j);
      });
    else for (let j of group) for (let n of neighbors(j)) if (s.a[n] === k) group.add(n);
    return { group, k, points: group.size ** 2 * 5 * (1 + Math.floor(k / 3)) };
  }
  // Keep one transplant from a patch, never a lone crown or the final species.
  const hybrid = (k) => Number.isInteger(k) && k >= 3 && k <= 8;
  const transplant = (group, k) => group.size >= 2 && hybrid(k);
  function nextSeed(s) {
    if (s.seed < 2) return s.seed + 1;
    if (s.seed === 2 && hybrid(s.cutting)) return s.cutting;
    return 0;
  }
  function harvest(s, i) {
    const { group, k, points } = harvestGroup(s, i);
    for (let j of group) {
      s.harvest.push({ j, k });
      s.a[j] = -1;
      burst(X(j), Y(j), caps[k], 4);
    }
    s.p = 0;
    gain(points, X(i), Y(i));
    if (transplant(group, k)) {
      s.cutting = s.seed = k;
      tell('cutting', {}, 2.6);
    } else tell('harvest', { n: group.size });
  }
  function step(s, dt) {
    s.p += dt;
    if (s.harvest.length) {
      if (s.p >= 0.34) s.harvest = [];
      return;
    }
    if (s.growing.length) {
      if (s.p < 0.21) return;
      s.flight = s.round < 2 ? routes(s, s.growing, s.round) : [];
      s.growing = [];
      s.p = 0;
      return;
    }
    if (s.p < 0.36) return;
    // Simultaneous arrivals can hybridize on a previously empty patch.
    let touched = new Set();
    for (let { j, k } of s.flight) {
      s.a[j] = mix(k, s.a[j]);
      touched.add(j);
    }
    for (let j of touched) {
      let k = s.a[j],
        newKind = ui.collect(k) && k >= 3;
      if (newKind) tell('fresh', { n: count() }, 2);
      gain(4 + Math.floor(k / 3) * 10, newKind ? X(j) : null, Y(j) - 14);
      burst(X(j), Y(j), caps[k], k >= 3 ? 10 : 4);
    }
    s.growing = [...touched];
    s.p = 0;
    s.round++;
    s.flight = [];
  }
  const count = () => ((ui.found | 7).toString(2).match(/1/g) || []).length;
  function draw(s) {
    for (let i = 0; i < 10; i++) {
      let x = 29 + i * 38;
      if (s.cutting === i) {
        oval(x, 26, 18, 20, '#fff9d5', '#407354', 1.8);
        oval(x + 11, 12, 6, 3, '#669352', '#407354', 1, -0.6);
      }
      if ((ui.found | 7) & (1 << i)) plant(x, 29, i, 0.48);
      else {
        oval(x, 29, 13, 13, '#f2ebd3', '#c6b88e');
        label('?', x, 29, 14, '#a9916f');
      }
    }
    sprite(
      'garden',
      200,
      291,
      400,
      471,
      () => {
        rect(-196, -230, 392, 460, 38, grad(-230, 230, '#f1edc9', '#ebe4bf', '#ddd9ac'), '#a79b6e', 1.5);
        rect(-190, -224, 380, 448, 33, null, '#fffbe9', 1.6);
        for (let i = 0; i < 30; i++)
          local(X(i) - 200, Y(i) - 271, 1, 0, () => {
            oval(0, 1, 30, 11, '#ab945638');
            oval(0, 1, 22, 7, '#92703e34');
            path('M-21 4 Q-31 2 -31 -7 Q-23 -7 -21 4 Q-23 -6 -16 -9 Q-14 -1 -21 4', '#9fbb69', '#808d4e', 1);
            for (let j = 0; j < 4; j++) oval(15 + j * 4, ((i * j) % 9) - 4, 1.6, 1.1, '#92744170');
          });
      },
      2
    );
    for (let [i, k] of s.a.entries()) {
      let x = X(i),
        y = Y(i),
        p = clamp(s.p / 0.21, 0, 1);
      if (k >= 0) {
        let a = 0.04 * Math.sin(ui.time * 2 + i),
          f = s.growing.includes(i) ? 0.25 + 0.75 * p + 0.28 * Math.sin(p * Math.PI) : 1;
        plant(x, y + 24 * (1 - f), k, f, a, Math.sin(i * 3 + ui.time * 2) > 0.991);
      } else {
        line(x - 7, y + 8, x + 7, y + 8, '#ad925f', 2);
        line(x, y + 1, x, y + 15, '#ad925f', 2);
      }
    }
    for (let { j, k } of s.harvest) plant(X(j), Y(j) - s.p * 122, k, 1 - s.p * 2.8, s.p);
    if (ui.aim && !active(s)) {
      let i = target(ui.aim.x, ui.aim.y);
      if (i >= 0 && s.a[i] < 0) {
        fade(0.7, () => plant(X(i), Y(i), s.seed));
        let a = [...s.a];
        a[i] = s.seed;
        for (let { j } of routes({ a, turn: s.turn + 1 }, [i], 0)) {
          line(X(i), Y(i), X(j), Y(j), '#745637', 2, [4, 5]);
          oval(X(j), Y(j), 31, 30, null, caps[s.seed], 2.7);
        }
      } else if (i >= 0) {
        for (const j of harvestGroup(s, i).group) {
          oval(X(j), Y(j) + 2, 32, 33, null, '#fff9d5', 6);
          oval(X(j), Y(j) + 2, 32, 33, null, '#407354', 3);
        }
      }
    }
    for (let { i, j, k } of s.flight) {
      let p = s.p / 0.36,
        x = X(i) + (X(j) - X(i)) * p,
        y = Y(i) + (Y(j) - Y(i)) * p - 42 * Math.sin(p * Math.PI);
      path(
        'M' +
          X(i) +
          ' ' +
          Y(i) +
          ' Q' +
          (X(i) + X(j)) / 2 +
          ' ' +
          ((Y(i) + Y(j)) / 2 - 77) +
          ' ' +
          X(j) +
          ' ' +
          Y(j),
        null,
        '#946e4677',
        1.7
      );
      oval(x, y, 7, 8, caps[k], ink);
      oval(x - 2, y - 2, 2, 2, '#fffde6');
      star(x - 10, y - 6, 4);
    }
  }
  function target(x, y) {
    let best = -1,
      d = 48;
    for (let i = 0; i < 30; i++) {
      let dist = Math.hypot(x - X(i), y - Y(i) - 4);
      if (dist < d) {
        d = dist;
        best = i;
      }
    }
    return best;
  }
  const cell = i => Number.isInteger(i) && i >= 0 && i < 30;
  const crop = p => p && cell(p.j) && Number.isInteger(p.k) && p.k >= 0 && p.k <= 9;
  const active = (s) => !!(s.flight.length || s.growing.length || s.harvest.length);
  return {
    height: 530,
    init,
    active,
    step,
    draw,
    valid: (s) => Array.isArray(s.a) && s.a.length === 30 && s.a.every(k => Number.isInteger(k) && k >= -1 && k <= 9) &&
      Array.isArray(s.flight) && s.flight.every(b => crop(b) && cell(b.i)) &&
      Array.isArray(s.growing) && s.growing.every(cell) && Array.isArray(s.harvest) && s.harvest.every(crop) &&
      (s.cutting == null || hybrid(s.cutting)) &&
      ([0,1,2].includes(s.seed) || (hybrid(s.seed) && s.seed === s.cutting)) && Number.isFinite(s.p),
    preview(s, { x, y }) {
      if (active(s)) return '';
      const i = target(x, y);
      if (i < 0 || s.a[i] < 0) return '';
      const { group, points, k } = harvestGroup(s, i);
      if (transplant(group, k)) return t('saveSeed', { n: group.size, v: points });
      return t('pickValue', { n: group.size, v: points });
    },
    tap(s, x, y) {
      if (active(s)) return;
      let i = target(x, y);
      if (i < 0) return;
      if (s.a[i] >= 0) {
        harvest(s, i);
        return;
      }
      s.a[i] = s.seed;
      s.turn++;
      if (s.seed === s.cutting) s.cutting = null;
      s.seed = nextSeed(s);
      s.growing = [i];
      s.round = 0;
      s.p = 0;
      gain(1);
    },
    action(s) {
      s.seed = nextSeed(s);
    },
    hud: (s) => [
      t('next'),
      s.seed,
      t(s.seed === s.cutting ? 'cutting' : s.a.filter((k) => k < 0).length <= 4 ? 'pick' :
        (s.a.some(hybrid) && s.cutting == null ? 'patch' : 'hint')),
      t('change'),
      false
    ],
    icon: (s) => plant(20, 21, s.seed, 0.52),
    ribbon: () => {
      let combos = [
          [0, 1, 3],
          [0, 2, 4],
          [1, 2, 5],
          [3, 0, 6],
          [3, 1, 7],
          [3, 2, 8],
          [6, 7, 9]
        ],
        row = combos.find((v) => !(ui.found & (1 << v[2]))) || combos.at(-1);
      for (let [i, k] of row.entries()) plant(76 + i * 93, 40, k, 0.73);
      label('+', 121, 38, 20);
      label('→', 214, 38, 22);
    },
    guideH: 120,
    guide: () => {
      for (let r = 0; r < 3; r++) {
        let y = 20 + r * 40;
        for (let [i, k] of [
          [0, 3, 6],
          [1, 2, 7],
          [3, 8, 9]
        ]
          .map((row) => row[r])
          .entries())
          plant(87 + i * 85, y, k, 0.52);
        label('+', 127, y, 18);
        label('→', 211, y, 18);
      }
    }
  };
});
