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
  const ink = '#744736',
    X = (i) => 40 + 64 * (i % 6),
    Y = (i) => 86 + Math.floor(i / 6) * 65;
  const treasures = ['', 'ore', 'chest', 'bomb', 'drill', 'fossil', 'ruin', 'pet', 'core', 'bend', 'bend'];
  const layer = (n) => Math.floor(((n - 1) % 100) / 25);
  const strata = [
    ['#f4cea0', '#ca8a59', '#955c3f'],
    ['#ffc8a5', '#d47e67', '#9d5651'],
    ['#b7dce2', '#799db0', '#486080'],
    ['#eda271', '#b0594b', '#783943']
  ];
  const isDrill = (k) => k === 4 || k === 9 || k === 10;
  // A slanted bit moves over one lane as it enters the next row.
  function nextCell(i, k) {
    return i + 6 + (k === 9 && i % 6 > 0 ? -1 : k === 10 && i % 6 < 5 ? 1 : 0);
  }
  function treasure(k, awake = false) {
    if (k === 9 || k === 10) {
      const side = k === 9 ? -1 : 1;
      local(0, -3, 0.83, -side * Math.PI / 4, () => treasure(4));
      local(side * 17, 15, 1, 0, () => {
        oval(0, 0, 11, 11, '#fff7d4', ink, 1.5);
        line(-side * 5, -5, side * 5, 5, ink, 2.6);
        line(-side * 3, 5, side * 5, 5, ink, 2.6);
        line(side * 5, -3, side * 5, 5, ink, 2.6);
      });
      return;
    }
    if (k === 1 || k === 8) {
      for (let i of [-1, 1, 0])
        local(i * 10, 7, i ? 0.65 : 1, i * 0.59, () => {
          path(
            'M-10 -13L0 -25L10 -13L8 8L-1 14L-10 7Z',
            grad(
              -25,
              14,
              ...(k === 8 ? ['#fff8be', '#ff9d40', '#d44b44'] : ['#f5fff9', '#74ebdb', '#1f918f'])
            ),
            '#725239',
            1.7
          );
          path('M-10 -13L-3 -10L0 -25L4 -11L10 -13M-3 -10L-1 13M4 -11L4 10', null, '#fff9d8', 1.6);
          path('M-10 -12L-3 -9L-1 13L-9 6', '#65709955');
        });
      star(13, -14, 6);
    } else if (k === 2) {
      rect(-21, -16, 42, 31, 6, grad(-16, 15, '#ffbe68', '#c35f35', '#ac512e'), ink, 2);
      for (let x of [-16, 11]) rect(x, -15, 6, 29, 2, '#ffd666', ink);
      rect(-22, -4, 44, 6, 2, '#ffc456', ink);
      rect(-6, -5, 12, 11, 3, '#ffe59c', ink);
      oval(0, 0, 2, 3, ink);
      star(17, -17, 7);
    } else if (k === 3) {
      path('M5 -12 Q3 -24 15 -20', null, ink, 3);
      star(15, -20, 8, '#ffd969', '#b34c30');
      rect(-2, -18, 10, 11, 3, '#c2b29b', ink);
      oval(-2, 3, 18, 17, grad(-14, 20, '#80858b', '#433d46'), ink, 2);
      path('M-14 -2 Q-11 -9 -6 -9', null, '#f9f4e1', 3);
      line(-18, 7, 14, 7, '#ed825a', 5);
    } else if (k === 4) {
      path('M-14 -1L0 23L14 -1Z', '#c0d4d1', ink, 2);
      path('M-8 7L10 2M-5 14L5 11', null, ink, 2);
      rect(-17, -18, 34, 18, 5, '#ffc557', ink, 2);
      for (let i = -1; i <= 1; i++) line(i * 9 + 3, -14, i * 9 - 2, -5, ink, 4);
    } else if (k === 5) {
      path('M15 15 C-5 23 -23 9 -18 -8 C-13 -26 16 -21 17 -6 Q18 11 5 9 Q21 9 15 15Z', '#fff0c2', ink, 2);
      path(
        'M14 14 C-2 15 -12 4 -8 -7 C-4 -16 10 -13 10 -4 C10 4 0 5 0 -2 Q0 -6 4 -4 M-17 -10 L-8 -7 M-17 2 L-8 0 M-10 12 L-4 7 M-4 -18 L-2 -12',
        null,
        '#af7246',
        1.8
      );
    } else if (k === 6) {
      rect(-20, 13, 40, 6, 2, '#f5da9b', ink);
      for (let i = -1; i <= 1; i++) rect(i * 13 - 4, -6, 8, 19, 2, grad(-6, 13, '#c59969', '#ffe7ad'), ink);
      path('M-22 -6L-1 -21L22 -6Z', '#f2dba1', ink, 2);
      star(0, -11, 4);
    } else if (k === 7) {
      oval(0, 2, 20, 17, grad(-15, 19, '#a5836d', '#604c47'), ink, 2);
      oval(0, 9, 16, 9, '#fff0d4');
      for (let x of [-9, 9]) {
        if (awake) {
          oval(x, -2, 4.5, 5.8, '#fff8dc', '#412f28', 1);
          oval(x, -2, 2.5, 3, '#412f28');
        } else path('M' + (x - 4) + ' 0q4 5 8 0', null, '#412f28', 2);
        oval(x, 16, 7, 4, '#ffe3c7', ink);
      }
      oval(0, 5, 6, 4, '#ee958a', ink);
      if (awake) oval(0, 12, 3, 3, '#733c31');
      label(awake ? '!' : 'z', 16, -16, awake ? 23 : 17, awake ? '#be4825' : ink, true);
    }
  }
  function pick() {
    path('M-16 20 L9 -12', null, ink, 10);
    line(-16, 20, 9, -12, '#edac62', 6);
    path(
      'M-11 -23 Q17 -22 25 6 Q15 -6 6 -8 Q-2 -21 -11 -23Z',
      grad(-24, 5, '#fffbe4', '#a9c3c5', '#729096'),
      ink,
      1.8
    );
  }
  function tile(k, n) {
    const [a, b, c] = strata[k];
    rect(-30, -30, 61, 62, 9, c);
    rect(-30, -30, 60, 58, 9, grad(-30, 27, a, b, b), c);
    path('M-26 -19 Q-26 -26 -20 -26 L18 -26', null, '#fff3d751', 2);
    for (let i = 0; i < 9; i++) {
      let x = ((i * 37 + n * 5) % 48) - 24,
        y = ((i * 13 + n * 11) % 45) - 23;
      oval(x, y, 1 + (i % 3), 1.2, i % 2 ? '#ffefc44d' : '#673c352e', null, 1, n + 0.3);
    }
  }
  function row(n) {
    let r = Array.from({ length: 6 }, () => (Math.random() < 0.22 ? 1 + rand(7) : 0));
    if (n % 4 === 2) r[rand(6)] = [7, 4, 1, 2][layer(n)];
    let j = rand(5);
    if (n % 3 === 1) r[j] = r[j + 1] = 1;
    if (n % 5 === 0) r[rand(6)] = [2, 5, 6, 3][layer(n)];
    // A burrow changes lanes every five metres. No permanent safe column.
    if (n % 5 === 3) r[Math.floor(n / 5) % 6] = 7;
    // Two early bends teach the rule. Deeper veins can weave twice in one dig.
    if (n === 18 || n === 74 || (n > 100 && n % 4 === 2)) {
      const left = rand(2) === 0;
      r[rand(5) + Number(left)] = left ? 9 : 10;
    }
    if (n % 100 === 0) r.fill(8);
    return r;
  }
  function init() {
    let a = [0, 1, 1, 3, 0, 2, 7, 0, 4, 0, 1, 1, 0, 5, 0, 3, 0, 0, 1, 1, 6, 0, 0, 4];
    for (let j = 5; j <= 7; j++) a.push(...row(j));
    // Keep the opening drill a reliable demonstration of a safe detour.
    for (let i = 26; i < 42; i += 6) if (a[i] === 7) a[i] = 1;
    return { score: 0, a, top: 1, depth: 0, charge: 0, waves: [], wait: 0, pop: [], slide: 0, chain: 0, safe: 0, wakes: 0 };
  }
  // Use the same shaft for the held preview and the actual dig, including drills.
  function shaft(s, x, y) {
    const cells = [];
    if (x < 8 || x >= 392 || y < 53 || y > 509) return cells;
    let drill = false;
    for (let i = Math.floor((x - 8) / 64); i < 42; i = nextCell(i, s.a[i])) {
      if (s.a[i] < 0) continue;
      if (!drill && cells.length && Y(i) > y + 32.5) break;
      cells.push(i);
      if (s.a[i] === 7) break;
      if (isDrill(s.a[i])) drill = true;
    }
    return cells;
  }
  function start(s, waves, quake = false) {
    s.quake = quake;
    s.woke = false;
    s.waves = waves;
    // Keep the route chosen at release even if a chain reaction clears a bend.
    s.shaft = quake ? [] : waves.flat();
    s.chain = 0;
    s.wait = 0.01;
  }
  function step(s, dt) {
    if (s.celebration) {
      s.celebration = Math.max(0, s.celebration - dt);
      return;
    }
    if (s.slide) {
      s.slide = Math.max(0, s.slide - dt * 4.8);
      if (!s.slide) {
        s.previous = [];
        if (s.reached) {
          s.reached = false;
          s.celebration = 1.9;
          for (let x of [90, 200, 310]) burst(x, 230, '#ffcf4c', 16);
        }
      }
      return;
    }
    s.wait -= dt;
    if (s.wait > 0) return;
    s.pop = [];
    s.hit = null;
    if (!s.waves.length) {
      let shift = Math.max(0, s.depth - s.top - 1);
      if (shift) {
        const saved = s.a.slice(0, shift * 6).filter((k) => k === 7).length;
        if (saved) {
          s.safe = (s.safe || 0) + saved;
          ui.collect(7);
          gain(saved * 70, 300, 100);
          tell(s.woke ? 'mixed' : 'saved', { n: saved, v: 70 * saved }, 2.4);
        }
        s.previous = s.a.slice(0, shift * 6);
        for (let j = 0; j < shift; j++) {
          s.a.splice(0, 6);
          s.a.push(...row(++s.top + 6));
        }
        s.shift = shift;
        s.slide = 1;
      }
      s.wait = 0;
      return;
    }
    let wave = s.waves.shift(),
      extra = new Set(),
      best = 0,
      bonus = 0;
    for (let i of wave) {
      let k = s.a[i];
      if (k < 0 || k == null) continue;
      s.hit ??= i;
      s.a[i] = -1;
      if (k === 7) {
        s.woke = true;
        s.wakes = (s.wakes || 0) + 1;
        s.pop.push({ i, k });
        s.waves = [];
        s.wait = 0.85;
        tell('awake', {}, 2.6);
        return;
      }
      s.depth = Math.max(s.depth, s.top + Math.floor(i / 6));
      if (!s.quake || k) s.charge = Math.min(12, s.charge + 1);
      if (k === 8 && (s.core || 0) < s.top + Math.floor(i / 6)) {
        s.core = s.top + Math.floor(i / 6);
        s.reached = true;
      }
      s.chain++;
      let v = [2, 12, 85, 16, 22, 50, 65, 0, 180, 22, 22][k] + Math.min(15, s.chain - 1);
      gain(v);
      burst(X(i), Y(i), k === 1 ? '#61d4cf' : '#edbb75', k ? 10 : 5);
      if (k) {
        ui.collect(isDrill(k) ? 4 : k);
        s.pop.push({ i, k });
        if (v > bonus) {
          best = k;
          bonus = v;
        }
      }
      // Collateral effects never break into a burrow outside the selected route.
      if (isDrill(k) && !s.shaft?.includes(i)) {
        for (let j = nextCell(i, k); j < 42 && s.a[j] !== 7; j = nextCell(j, s.a[j])) extra.add(j);
      }
      if (k === 1 || k === 3 || k === 6)
        for (let j = 0; j < 42; j++) {
          let dx = Math.abs((i % 6) - (j % 6)),
            dy = Math.abs(Math.floor(i / 6) - Math.floor(j / 6));
          if (
            (k === 1 && dx + dy === 1 && s.a[j] === 1) ||
            (k === 3 && Math.max(dx, dy) <= 1) ||
            (k === 6 && !dy)
          )
            extra.add(j);
        }
    }
    if (best) tell(treasures[best]);
    let more = [...extra].filter((i) => s.a[i] >= 0 && s.a[i] !== 7);
    s.waves = s.waves.filter((next) => next.some((j) => s.a[j] >= 0));
    if (more.length) s.waves.unshift(more);
    s.wait = s.waves.length ? 0.115 : best ? 0.38 : 0.23;
  }
  function draw(s) {
    rect(6, 49, 388, 465, 15, grad(49, 514, '#ad8161', '#71503e'), '#80583d', 2);
    let ly = layer(s.depth || 1);
    label(t(['soil', 'rock', 'ice', 'lava'][ly]), 68, 23, 17, strata[ly][2]);
    if (s.chain > 1) label('× ' + s.chain, 201, 23, 19);
    for (let i = 0; i < 2; i++) {
      local(269 + i * 72, 24, 0.72, 0, () => treasure(7, i === 1));
      label(String((i ? s.wakes : s.safe) || 0), 303 + i * 72, 23, 17, i ? '#a04626' : '#39736a');
    }
    const route = ui.aim && !active(s) ? shaft(s, ui.aim.x, ui.aim.y) : [];
    ui.pen.save();
    ui.pen.beginPath();
    ui.pen.roundRect(6, 49, 388, 465, 15);
    ui.pen.clip();
    let before = s.previous || [];
    for (let [i, k] of (before.length ? before.concat(s.a) : s.a).entries()) {
      let x = X(i),
        y = Y(i) + 65 * ((s.shift || 0) * s.slide ** 2 - before.length / 6),
        n = s.top + Math.floor(i / 6) - before.length / 6;
      if (k === -1) {
        oval(x, y, 22, 17, '#3f26181c');
        continue;
      }
      let l = layer(n),
        v = (n * 7 + i) % 5;
      sprite(l + 't' + v, x, y, 66, 66, () => tile(l, v));
      if (k) {
        local(x, y, 1, v * 0.11 - 0.2, () =>
          path(
            'M-29 -12L-19 -7L-16 -10L-9 -3M21 25L17 14L22 12L14 5M12 -27L7 -15L10 -11L3 -5',
            null,
            strata[l][2],
            1.7
          )
        );
        if (i - before.length >= 24 && k < 7) {
          let hue = ['', '#89f2dc', '#ffe26b', '#473841', '#f9b937', '#fff5ca', '#f8d893', '#d9b397'][k];
          path('M' + (x - 14) + ' ' + (y - 1) + 'l9 -10 9 5 8 -2 1 9 -10 9 -13 -4Z', strata[l][2]);
          local(x, y, 0.68, 0, () => sprite('loot' + k, 0, 0, 60, 60, () => treasure(k)));
          local(x, y, 1, 0, () => {
            path('M-20 6 L-11 3 L-7 8 L2 2 L8 5 L18 0 L19 19 L-20 19Z', strata[l][1]);
            path('M-20 6 L-11 3 L-7 8 L2 2 L8 5 L18 0', null, strata[l][2], 1.5);
            oval(-15, -7, 2, 2, hue);
          });
        } else
          local(x, y, 0.93 + 0.02 * Math.sin(i + ui.time * 2), isDrill(k) ? 0 : v * 0.07 - 0.1, () =>
            sprite('loot' + k, 0, 0, 60, 60, () => treasure(k))
          );
        if (k === 2 || k === 1 || k === 8) star(x - 19, y - 14, 3.7 + 2 * Math.sin(ui.time * 3 + i));
      }
      if (route.includes(i)) {
        rect(x - 29, y - 29, 58, 58, 10, k === 7 ? '#fb5b3433' : '#fff7ce38', k === 7 ? '#b3321d' : '#fff4ab', 3.5);
        if (k === 7) label('!', x - 19, y - 16, 24, '#b3321d', true);
      }
    }
    ui.pen.restore();
    if (s.hit != null && !s.pop.length) local(X(s.hit), Y(s.hit), 1, 0.27 - s.wait * 3, () => pick());
    for (let { i, k } of s.pop) {
      const jump = k === 7 && !ui.reduced ? 13 * Math.sin(Math.PI * s.wait / 0.85) : 0;
      local(X(i), Y(i) - 14 - jump, k === 7 ? 1.58 : 1.24, -0.16, () => treasure(k, k === 7));
    }
    if (s.celebration) {
      fade(s.celebration * 5, () => {
        rect(40, 181, 320, 192, 28, '#fff3d9f5', '#ab6234', 2);
        local(200, 239, 1.7, 0, () => treasure(8));
        for (let x of [119, 281]) star(x, 236, 13);
        label(s.core + ' m', 200, 284, 18);
        label(t('core'), 200, 309, 20);
        label(t('summary', { n: s.safe || 0, m: s.wakes || 0 }), 200, 343, 16, '#48694a');
      });
    }
  }
  const cell = i => Number.isInteger(i) && i >= 0 && i < 42;
  const block = k => Number.isInteger(k) && k >= -1 && k <= 10;
  const active = (s) => s.wait > 0 || s.slide > 0 || s.celebration > 0 || s.waves.length > 0;
  return {
    height: 530,
    init,
    step,
    draw,
    active,
    valid: (s) => Array.isArray(s.a) && s.a.length === 42 && s.a.every(block) &&
      (!s.shaft || (Array.isArray(s.shaft) && s.shaft.every(cell))) &&
      Array.isArray(s.waves) && s.waves.every(wave => Array.isArray(wave) && wave.every(cell)) &&
      Array.isArray(s.pop) && s.pop.every(b => b && cell(b.i) && block(b.k)) &&
      (!s.previous || (Array.isArray(s.previous) && s.previous.every(block))) &&
      [s.top,s.depth,s.charge,s.wait,s.slide,s.chain].every(Number.isFinite),
    tap(s, x, y) {
      if (active(s)) return;
      const waves = shaft(s, x, y).map((i) => [i]);
      if (waves.length) start(s, waves);
    },
    action(s) {
      if (s.charge === 12 && !active(s)) {
        let i = Math.floor(s.a.findIndex((k) => k >= 0 && k !== 7) / 6);
        if (i < 0) return;
        s.charge = 0;
        start(s, [Array.from({ length: 12 }, (_, j) => i * 6 + j).filter((j) => s.a[j] !== 7)], true);
      }
    },
    hud: (s) => [
      s.depth + ' m',
      layer(s.depth || 1),
      t(s.a.some(k => k === 9 || k === 10) ? 'bend' : 'hint'),
      t('quake') + ' ' + s.charge + '/12',
      active(s) || s.charge < 12
    ],
    preview(s, aim) {
      if (active(s)) return '';
      const route = shaft(s, aim.x, aim.y);
      if (route.some(i => s.a[i] === 7)) return t('danger');
      return route.some(i => s.a[i] === 9 || s.a[i] === 10) ? t('bend') : '';
    },
    icon: () => local(20, 20, 0.73, 0, () => treasure(4)),
    ribbon: () => {
      for (let k = 1; k <= 8; k++)
        local(21 + (k - 1) * 42, 35, 0.79, 0, () => fade(ui.found & (1 << k) ? 1 : 0.31, () => treasure(k)));
    },
    guide: () => {
      for (let k = 1; k <= 8; k++)
        local(21 + (k - 1) * 42, 35, 0.79, 0, () => {
          if (ui.found & (1 << k)) treasure(k);
          else label('?', 0, 0, 24, '#b29572');
        });
    }
  };
});
