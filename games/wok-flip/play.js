'use strict';
(() => {
  let start, aim, paired = false;
  const rateFor = (type) => [1, 0.82, 1.22][type];
  function pan(x, y) {
    at(x, y, 1, 0, () => {
      line(52, 19, 131, 69, ink, 19);
      line(57, 22, 131, 69, oak, 13);
      path('M-91 0Q-67 92 0 88Q70 82 91 0Z', wash(0, 80, '#839394'));
      dot(0, 0, 92, '#494948', ink, 2, 28);
      dot(0, -3, 82, '#736963', '#adb7b1', 2, 21);
    });
  }
  function food(x, y, type, gold, k = 1) {
    at(x, y, 0.78 + abs(k) * 0.22, 0, () => {
      c.scale(1, 0.15 + 0.85 * abs(k));
      let f = gold ? '#dc8134' : '#fff0d6';
      if (type === 0) {
        path('M-32 7Q-23 -24 0 -19Q25 -20 32 7Q27 19 -32 7Z', wash(-18, 28, f));
        for (let i = -2; i < 3; i++) line(i * 9, -13, i * 11, -2, oak, 1.5);
      }
      if (type === 1) {
        dot(0, 0, 28, f, ink, 1.6, 18);
        dot(3, -2, 12, honey);
      }
      if (type === 2) {
        path('M-27 8Q-8 -31 26 -7L32 -17L30 9L25 4Q-3 20 -27 8', f);
        for (let i = -1; i <= 1; i++) line(i * 11, -8, i * 11 + 5, 7, red, 2);
      }
      if (gold) gleam(16, -6);
    });
  }
  function recipe() {
    // Identical foods with opposite faces cannot both brown on a shared toss.
    // Separate their rotations in the wok before plating them together.
    const twins = s.served % 3 === 1;
    const type = twins ? s.type : (s.type + 1 + (L + s.served) % 2) % 3;
    s.pair = paired ? { type, gold: twins || (L + s.served) % 2 === 1 } : null;
  }
  function next() {
    s.side = R() < 0.5 ? -1 : 1;
    s.type = L < 2 ? 0 : floor(R() * 3);
    s.gold = false;
    s.bias = 1 + R() * L * 0.059;
    recipe();
  }
  function calc(x, y) {
    let h = clamp(start[1] - y, 0, 295),
      dx = clamp((x - start[0]) * 1.36, -228, 228),
      rise = clamp(h * 1.14, 15, 249),
      focus = s.pair && abs(dx) < 62 && abs(start[0] - 210) > 12 ? Math.sign(start[0] - 210) : 0;
    const flip = (item, side) => {
      const spin = focus && focus !== side ? 0 : h * s.bias * rateFor(item.type) / 100;
      return { spin, face: cos(PI * spin) * (item.gold ? 1 : -1) > 0.02 };
    };
    return { dx: focus ? 0 : dx, h, rise, ...flip(s, -1), second: s.pair && flip(s.pair, 1), focus, u: 0 };
  }
  function willServe(f) {
    return abs(f.dx - 151 * s.side) <= 40 && f.face && (!s.pair || f.second.face) && f.rise >= 72;
  }
  function platter(x, y, shot = null, preview = false) {
    function render(item, rotation, side) {
      const k = shot?.u || 0;
      const face = rotation ? cos(k * rotation.spin * PI) * (item.gold ? 1 : -1) : item.gold ? 1 : -1;
      const lift = shot && (!shot.focus || shot.focus === side) ? 4 * k * (1 - k) * shot.rise : 0;
      const spacing = s.served === s.goal ? 21 : shot && abs(shot.dx) >= 62 ? 31 - 10 * (preview ? 1 : k) : 31;
      const X = x + (s.pair ? side * spacing : 0);
      const Y = y - lift;
      const gold = preview ? rotation.face : face > 0;
      at(X, Y, s.pair ? 0.73 : 1, 0, () => food(0, 0, item.type, gold, preview ? 1 : face));
      if (preview && s.pair) token(X, Y - 29, 12, gold ? '✓' : '×', gold ? '#b8dc9a' : '#ffb9a6');
    }
    render(s, shot, -1);
    if (s.pair) render(s.pair, shot?.second, 1);
  }
  mount({
    count: 12,
    live: true,
    running: () => !!s.flight,
    init() {
      s.lives = 3;
      s.goal = 3 + floor(L / 3);
      s.served = s.m = 0;
      aim = start = null;
      next();
    },
    buttons: () => !s.m ? [paired ? 'solo' : 'pair'] : [],
    act(id) {
      if (s.m || start || !['pair', 'solo'].includes(id)) return;
      paired = id === 'pair';
      recipe();
    },
    tip: () => t(s.pair ? 'pairTip' : 'tip'),
    help: () => t('pair') + ' · ' + t('pairTip'),
    hud: () => s.served + ' / ' + s.goal + '     ♥ ' + s.lives + '    ·    ' + t('move') + ' ' + s.m,
    down(x, y) {
      if (!s.flight && y > 198) start = [x, y];
    },
    move(x, y) {
      if (start) aim = calc(x, y);
    },
    cancel() {
      aim = start = null;
    },
    up(x, y) {
      if (start) {
        let f = calc(x, y);
        if (f.h >= 37) {
          s.flight = f;
          s.m++;
        }
      }
      aim = start = null;
    },
    step(d) {
      let f = s.flight;
      if (!f) return;
      f.u += d / (0.35 + f.rise * 0.0025);
      if (f.u < 1) return;
      s.flight = null;
      s.gold = f.face;
      if (s.pair) s.pair.gold = f.second.face;
      if (abs(f.dx) < 62) {
        flash(210, 278);
        return;
      }
      if (willServe(f)) {
        s.served++;
        flash(210 + f.dx, 291);
        if (s.served < s.goal) next();
      } else {
        s.lives--;
        tell('miss', '', 0.65);
      }
      if (s.lives === 0 || s.served === s.goal)
        end(s.lives > 0, s.lives, '♥ ' + s.lives + '   ✓ ' + s.served + ' / ' + s.goal);
    },
    draw() {
      for (let d of [-1, 1]) {
        let x = 210 + d * 151;
        if (s.side === d && s.served < s.goal) {
          halo(x, 293, 50);
          if (!aim || !s.pair) star(x, 224, 17);
        }
        dot(x, 305, 52, sky, pine, 2, 21);
        dot(x, 305, 42, paper, pine, 1, 15);
      }
      pan(210, 307);
      let f = s.flight;
      if (s.served === s.goal) {
        const x = 210 + s.side * 151;
        platter(x, 295);
        token(x, 238, 18, '✓', '#b8dc9a');
      } else if (!s.pair || !aim || abs(aim.dx) >= 62) {
        platter(210 + (f ? f.dx * f.u : 0), 283, f);
      }
      if (aim) {
        for (let i = 1; i <= 19; i++) {
          let k = i / 20;
          dot(210 + aim.focus * 31 + aim.dx * k, 283 - 4 * k * (1 - k) * aim.rise, 3, pine, null);
        }
        const target = 210 + clamp(aim.dx, s.pair ? -166 : -182, s.pair ? 166 : 182);
        platter(target, 283, aim, true);
        const ok = willServe(aim);
        const sign = ok ? '✓' : abs(aim.dx) < 62 ? '↻' : aim.rise < 72 ? '↑' : '×';
        token(target, s.pair ? 217 : 250, 16, sign, ok ? '#b8dc9a' : paper);
      } else if (s.pair && !f && s.served < s.goal) {
        for (const x of [179, 241]) dash(() => arrow(x, 253, x, 135, oak, 3));
        txt('↻', 179, 112, 24, pine);
        txt('↻', 241, 112, 24, pine);
      } else if (!s.m) {
        dash(() => arrow(207, 253, 207, 107, oak, 3));
        star(210, 83, 18);
      }
    },
    cover() {
      at(196, 237, 1.3, -0.23, () => pan(0, 0));
      at(201, 153, 1.7, 0.38, () => food(0, 0, 0, true));
      food(125, 196, 1, false);
      food(268, 193, 2, true);
      gleam(238, 116, 10);
    },
  });
})();
