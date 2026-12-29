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
  const X = (i) => 48 + (i % 5) * 76,
    Y = (i) => 66 + Math.floor(i / 5) * 79;
  function pad(i) {
    let leaf =
      'M-4 -2 L-25 -19 Q-13 -34 4 -31 C22 -29 34 -17 34 -3 Q37 10 26 19 Q16 30 5 29 Q-10 33 -19 24 C-31 18 -39 0 -31 -12Z';
    path(
      leaf,
      grad(
        -31,
        29,
        ...[
          ['#d6e9a1', '#a5ce83', '#68a782'],
          ['#b6dfae', '#88c5a1', '#589c87'],
          ['#e0e69a', '#aece75', '#88af70']
        ][i]
      ),
      '#507f5f',
      1.25
    );
    for (let j = 0; j < 10; j++)
      local(0, 0, 1, j * 0.56 - 2.1, () => path('M0 0 Q12 -3 27 0 M14 -1 L20 4', null, '#fcffd765', 1.1));
    path('M-18 -21 Q1 -39 21 -22 M-31 0 Q-30 16 -16 21', null, '#f9fed389', 2);
    oval(20, 15, 3.2, 2.5, '#e3ffebaa', '#669a70', 0.7);
    oval(19, 14, 1, 1, 'white');
  }
  function dew(x, y, k, s = 1) {
    let r = [0, 10, 15, 21, 27][k] * s;
    local(x, y, r / 25, 0, () => {
      oval(1, 7, 25, 21, '#295d613f');
      oval(
        0,
        0,
        24,
        24,
        grad(-24, 24, '#e7fffb', k === 4 ? '#42b3d1' : '#78cddb', '#288db6', '#b6fff0'),
        '#30748a',
        1.6
      );
      path('M-19 6 Q-2 15 19 4 Q12 25 -4 21 Q-15 19 -19 6', '#d9fff879');
      path('M-16 -6 Q-13 -16 -3 -18', null, '#fff', 4.8);
      oval(6, -17, 2.4, 2, '#fff');
      if (k === 4) star(2, 1, 11, '#fff4b5', '#f9fcf4');
      else for (let j = 0; j < k; j++) oval((j - (k - 1) / 2) * 6, 9, 1.8, 2, 'white');
    });
  }
  function lotus() {
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 7; i++)
        local(0, 0, row ? 0.68 : 1, ((i + row * 0.5) * tau) / 7, () => {
          path(
            'M0 4 Q-16 -5 0 -29 Q15 -8 0 4Z',
            grad(-29, 1, row ? '#df7793' : '#ed92a5', '#ffcfcc', '#fff5d9'),
            '#be7078',
            1.2
          );
          path('M0 -21 Q-3 -14 0 -4', null, '#fff5e4', 1);
        });
    oval(0, 0, 7, 6, '#ffc963', '#bc7541');
    for (let i = -1; i <= 1; i++) oval(i * 3, -1, 1, 1, '#fff5b3');
  }
  function board(level) {
    if (level === 1)
      return [2, 3, 4, 3, 2, 3, 4, 4, 4, 3, 4, 4, 4, 4, 4, 2, 3, 4, 3, 1, 3, 4, 3, 4, 3, 2, 1, 3, 2, 2];
    let a = Array.from({ length: 30 }, () =>
      Math.min(4, rand(4) + 1 + (Math.random() < Math.max(0.12, 0.42 - level * 0.035) ? 1 : 0))
    );
    if (level >= 3) {
      for (let j = 0; j < 30; j++) if (Math.random() < (level % 4 === 0 ? 0.48 : 0.24)) a[j] = 1;
    }
    let i = 6 + 5 * rand(4) + rand(3);
    a[i] = a[i + 1] = 4;
    return a;
  }
  function init() {
    return {
      score: 0,
      level: 1,
      drops: 12,
      streak: 0,
      a: board(1),
      wave: [],
      chain: 0,
      timer: 0,
      wait: 0,
      rain: 0
    };
  }
  function next(s, hits) {
    let blooms = [];
    for (let i of hits) {
      if (!s.a[i]) continue;
      if (++s.a[i] > 4) {
        s.a[i] = 0;
        blooms.push(i);
        s.chain++;
        gain(s.chain * 5, s.chain === 1 ? X(i) : null, Y(i) - 16);
        burst(X(i), Y(i), '#eb9aae', 7);
        if (s.chain % 2 === 0 && s.drops < 15) {
          s.drops++;
          s.refund++;
          ui.float('+1', X(i), Y(i) + 17, '#176582');
        }
      } else burst(X(i), Y(i), '#7acbe4', 3);
    }
    // Resolve every hit at the same depth before taking a snapshot for the next wave.
    // A flower never turns back into a drop mid-chain: at most 30 blooms.
    s.wave = [];
    s.timer = 0;
    for (let i of blooms)
      for (let d of [-1, 1, -5, 5]) {
        let j = i;
        while (true) {
          if ((d === 1 && j % 5 === 4) || (d === -1 && j % 5 === 0) || j + d < 0 || j + d >= 30) break;
          j += d;
          if (s.a[j]) {
            s.wave.push({ i, j });
            break;
          }
        }
      }
    if (s.chain) tell('chain', { n: s.chain, v: s.refund });
    if (!s.a.some(Boolean)) {
      s.streak++;
      s.wait = 1.23;
      gain(s.streak * 100, 200, 260);
      tell('win', { n: s.streak }, 1.55);
    }
  }
  function step(s, dt) {
    if (s.wait) {
      s.wait = Math.max(0, s.wait - dt);
      if (!s.wait) {
        s.a = board(++s.level);
        s.drops = Math.min(15, Math.max(8, s.drops + 1));
        s.chain = 0;
        s.rain = 0.55;
      }
    } else if (s.rain) s.rain = Math.max(0, s.rain - dt);
    else if ((s.timer += dt * Math.min(1.75, 1 + s.chain * 0.035)) >= 0.255)
      next(
        s,
        s.wave.map((v) => v.j)
      );
  }
  // Adjacent touch targets overlap slightly. Preview and release use the same drop.
  function target(s, x, y) {
    let choice = -1, distance = 39;
    for (let i = 0; i < s.a.length; i++) {
      if (!s.a[i]) continue;
      const d = Math.hypot(X(i) - x, Y(i) - y);
      if (d < distance) {
        distance = d;
        choice = i;
      }
    }
    return choice;
  }
  function draw(s) {
    const aimed = ui.aim && !active(s) && s.drops ? target(s, ui.aim.x, ui.aim.y) : -1;
    sprite(
      'pond',
      200,
      263,
      398,
      500,
      () => {
        rect(-196, -248, 392, 496, 47, grad(-244, 248, '#ddf1e2', '#c1e3dc', '#d8eddf'), '#91b8a1', 1.6);
        rect(-190, -242, 380, 484, 42, null, '#fffbe786', 2);
        for (let i = 0; i < 54; i++) {
          let x = ((i * 167) % 338) - 170,
            y = ((i * 107) % 442) - 220;
          oval(x, y, 5 + (i % 4) * 4, 2 + (i % 5), null, '#ffffff86', 1.5);
        }
      },
      2
    );
    for (let [i, k] of s.a.entries()) {
      let x = X(i),
        y = Y(i) + Math.sin(ui.time * 1.5 + i) * 1.8;
      oval(x, y + 5, 34, 28, '#346f7628');
      local(x, y, 0.98, i * 2.34 + 0.05 * Math.sin(ui.time + i), () =>
        sprite('pad' + (i % 3), 0, 0, 80, 78, () => pad(i % 3))
      );
      if (k) {
        dew(x, y - 2, k, s.rain ? 1 - s.rain : 1);
        if (k === 4) {
          star(x + 17, y - 23, 5 + Math.sin(ui.time * 4 + i) * 2, '#fff9bf', '#b89b42');
        }
      } else local(x, y, 1, ui.time * 0.04 + i, () => sprite('lily', 0, 0, 68, 68, lotus));
      if (i === aimed) oval(x, y, 36, 35, null, '#306e62', 2.4);
    }
    if (s.a[aimed] === 4) {
      const i = aimed;
      for (let d of [-1, 1, -5, 5]) {
        let j = i;
        while (
          j + d >= 0 &&
          j + d < 30 &&
          (Math.abs(d) > 1 || Math.floor(j / 5) === Math.floor((j + d) / 5))
        ) {
          j += d;
          if (s.a[j]) {
            line(X(i), Y(i), X(j), Y(j), '#fff9c7', 4, [5, 6]);
            oval(X(j), Y(j), 33, 33, null, '#e78a53', 3);
            break;
          }
        }
      }
    }
    for (let { i, j } of s.wave) {
      let p = clamp(s.timer / 0.255, 0, 1),
        a = X(i),
        b = Y(i),
        x = a + (X(j) - a) * p,
        y = b + (Y(j) - b) * p;
      line(a, b, x, y, '#fffde4', 8);
      line(a, b, x, y, '#37aace', 4);
      dew(x, y, 1, 1.1);
    }
    if (s.rain)
      for (let i = 0; i < 13; i++) dew(((i * 103) % 350) + 25, (500 - s.rain * 800 + i * 111) % 540, 1, 0.7);
  }
  const active = (s) => !!(s.wave.length || s.wait || s.rain);
  return {
    height: 530,
    init,
    draw,
    active,
    step,
    valid: (s) => Array.isArray(s.a) && s.a.length === 30 && s.a.every(k => Number.isInteger(k) && k >= 0 && k <= 4) &&
      Array.isArray(s.wave) && s.wave.every(v => v && [v.i,v.j].every(i => Number.isInteger(i) && i >= 0 && i < 30)) &&
      [s.wait,s.rain,s.timer,s.level,s.drops,s.chain].every(Number.isFinite),
    preview(s, { x, y }) {
      if (active(s) || !s.drops) return '';
      const i = target(s, x, y);
      return i < 0 ? '' : t('dropsNeeded', { n: 5 - s.a[i] });
    },
    tap(s, x, y) {
      if (s.wait) {
        s.wait = 0.01;
        return;
      }
      if (active(s) || !s.drops) return;
      const i = target(s, x, y);
      if (i < 0) return;
      s.drops--;
      s.chain = 0;
      s.refund = 0;
      next(s, [i]);
    },
    action(s) {
      if (s.drops || active(s)) return;
      s.drops = 8;
      s.streak = 0;
      s.rain = 0.55;
    },
    hud: (s) => [
      '× ' + s.drops,
      1,
      t(!s.drops ? 'empty' : s.a.includes(4) ? 'hint' : 'small'),
      !s.drops && !active(s) ? t('rain') : t('pond', { n: s.level }),
      s.drops || active(s)
    ],
    icon: () => dew(20, 19, 3, 0.79),
    ribbon: stages,
    guide: stages
  };
  function stages() {
    for (let i = 1; i <= 4; i++) {
      dew(i * 65 - 40, 34, i);
      label('›', i * 65 - 8, 32, 23);
    }
    local(290, 35, 1, 0, lotus);
  }
});
