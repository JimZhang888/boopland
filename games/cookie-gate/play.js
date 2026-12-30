'use strict';
(() => {
  let pulls = {};
  function cookie(x, y, kind) {
    dot(x, y, 18, kind ? tan : '#bf8158');
    arc(x, y, 14, PI, 5.4, '#ffe5b1', 2);
    for (let i = 0; i < 5; i++) dot(x + 10 * sin(i * 1.25), y + 9 * cos(i * 1.25), 2.8, ink, null);
    dot(x, y, 3, ink, null);
  }
  const top = () => s.p.filter((b) => b.y < 220).length;
  // Signed bow of the pull relative to its chord. A straight pull, including
  // an ordinary two-point flick, still launches exactly as before.
  function bend(p, dx, dy) {
    const length = hypot(dx, dy);
    if (length < 30) return 0;
    let offset = 0;
    for (const [x, y] of p.trace) {
      const u = -(x * dx + y * dy) / (length * length);
      if (u < .08 || u > .92) continue;
      const cross = (y * dx - x * dy) / length;
      if (abs(cross) > abs(offset)) offset = cross;
    }
    return Math.sign(offset) * clamp((abs(offset) - 7) / 27);
  }
  function turn(b, dt) {
    if (!b.spin) return;
    const a = b.spin * dt, v = b.v, w = b.w;
    b.v = cos(a) * v - sin(a) * w;
    b.w = sin(a) * v + cos(a) * w;
    b.spin *= Math.exp(-3.8 * dt);
    if (abs(b.spin) < .01) b.spin = 0;
  }
  function launch(b, x, y, curve) {
    let r = hypot(x, y) || 1,
      v = min(900, r * 12) * (1 - abs(curve) * .12);
    b.spin = curve * 4.5;
    b.v = (x / r) * v;
    b.w = (y / r) * v;
  }
  function shoot(b, x, y, curve = 0) {
    launch(b, x, y, curve);
    s.play = true;
  }
  function hit(b, h) {
    let x = h.x - b.x,
      y = h.y - b.y,
      r = hypot(x, y) || 1;
    if (r >= 36 || b.y < 220 !== h.y < 220) return;
    x /= r;
    y /= r;
    let v = max(0, (b.v - h.v) * x + (b.w - h.w) * y) * 0.93;
    for (let [z, i] of [
      [b, -1],
      [h, 1],
    ]) {
      z.x += i * x * (36 - r) * 0.5;
      z.y += i * y * (36 - r) * 0.5;
      if (v > 4 && z.spin) z.spin *= .4;
      z.v += x * i * v;
      z.w += y * i * v;
    }
  }
  function step(d) {
    if (!s.play) return;
    s.time -= d;
    s.ai -= d;
    s.cool -= d;
    if (!data.two && s.ai < 0) {
      let a = s.p.filter((p) => p.y < 182 && abs(p.w) < 140);
      if (a.length) {
        let b = a[floor(R() * a.length)];
        shoot(b, s.gate - b.x + (R() - 0.5) * (74 - 7 * L), 220 - b.y);
        s.ai = 1.65 - L * 0.146 + R() * 0.42;
      }
    }
    let n = top();
    if (!n || n === s.p.length || s.time <= 0) {
      const win = n > s.p.length / 2;
      end(
        data.two ? n !== s.p.length / 2 : win,
        abs(n - s.p.length / 2),
        () => {
          const bottom = data.two ? t('player') + ' 1' : t('player'),
            upper = data.two ? t('player') + ' 2' : t('cpu'),
            result = n === s.p.length / 2 ? t('draw') : '★ ' + (win ? bottom : upper);
          return result + ' · ' + t('remaining') + ' · ' + bottom + ' ' + (s.p.length - n) + ' / ' + upper + ' ' + n;
        },
        n === s.p.length / 2 ? 'draw' : '',
      );
      return;
    }
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < s.p.length; j++) {
        let b = s.p[j];
        for (let h of s.p.slice(j + 1)) hit(b, h);
        let side = b.y < 220 ? -1 : 1;
        turn(b, d / 3);
        b.x += (b.v * d) / 3;
        b.y += (b.w * d) / 3;
        b.v *= 0.994;
        b.w *= 0.994;
        if (b.x < 30 || b.x > 390) {
          b.x = clamp(b.x, 30, 390);
          b.v *= -0.82;
          if (b.spin) b.spin *= -.43;
        }
        if (b.y < 34 || b.y > 406) {
          b.y = clamp(b.y, 34, 406);
          b.w *= -0.63;
          if (b.spin) b.spin *= -.43;
        }
        if (abs(b.x - s.gate) > s.width - 15 && (b.y - 220) * side < 26) {
          b.y = 220 + side * 26;
          b.w = side * abs(b.w) * 0.7;
          if (b.spin) b.spin *= -.43;
          if (abs(b.x - 210) < 23 && s.cool <= 0) {
            s.gate = 420 - s.gate;
            s.cool = 0.6;
            flash(210, 220);
          }
        }
        if (abs(b.y - 220) < 29 && abs(b.w) < 75) b.w = side * 96;
      }
    }
  }
  mount({
    count: 8,
    multi: true,
    live: true,
    running: () => s.play,
    init() {
      s.p = seq(8, (i) => ({ x: 69 + (i % 4) * 94, y: i < 4 ? 100 : 340, v: 0, w: 0 }));
      s.time = 45;
      s.width = 64 - L * 3;
      s.gate = L % 2 ? 302 : 118;
      s.cool = 0;
      s.ai = 1.5;
      s.ready = [0, 0];
      pulls = {};
    },
    tip: () => (Object.keys(pulls).length ? t('curve') : t('tip')),
    buttons: () => [['two', t(data.two ? 'two' : 'one'), data.two ? 'on' : '']],
    act() {
      data.two = !data.two;
      reset();
    },
    hud: () =>
      '1   ·   ' +
      (s.p.length - top()) +
      '   |   ' +
      Math.ceil(s.time) +
      's   |   ' +
      (data.two ? '2' : t('cpu')) +
      '   ·   ' +
      top(),
    down(x, y, id) {
      if (!data.two && y < 220) return;
      let b = s.p
        .filter((p) => near(x, y, p.x, p.y, 36) && abs(p.w) < 220)
        .sort((a, b) => hypot(x - a.x, y - a.y) - hypot(x - b.x, y - b.y))[0];
      if (!b || T < s.ready[+(b.y > 220)]) return;
      if (b && (data.two || b.y > 220) && !Object.values(pulls).some((q) => b.y < 220 === q.b.y < 220))
        pulls[id] = { b, x, y, dx: 0, dy: 0, trace: [] };
    },
    move(x, y, id) {
      let p = pulls[id];
      if (p) {
        p.dx = p.x - x;
        p.dy = p.y - y;
        p.trace.push([-p.dx, -p.dy]);
        if (p.trace.length > 80) p.trace = p.trace.filter((_, i) => i % 2 === 0);
      }
    },
    up(x, y, id) {
      let p = pulls[id];
      if (p && hypot(p.x - x, p.y - y) > 6 && (data.two || p.b.y > 220)) {
        shoot(p.b, p.x - x, p.y - y, bend(p, p.x - x, p.y - y));
        s.ready[+(p.b.y > 220)] = T + 0.27;
      }
      delete pulls[id];
    },
    cancel(x, y, id) {
      delete pulls[id];
    },
    step,
    draw() {
      tile(11, 12, 398, 416, '#f6e3be', oak, 23);
      rect(14, 15, 392, 205, '#d4e4de', null, 18);
      for (let y of [100, 340]) dash(() => line(31, y, 389, y, oak));
      plank(14, 211, s.gate - s.width - 14, 18);
      plank(s.gate + s.width, 211, 406 - s.gate - s.width, 18);
      token(210, 220, 19, '↔', pink);
      for (let i of [0, 1])
        line(35, i ? 420 : 20, 35 + 350 * clamp(1 - (s.ready[i] - T) / 0.27), i ? 420 : 20, pine, 3);
      for (let b of s.p) cookie(b.x, b.y, b.y >= 220);
      for (const p of Object.values(pulls)) {
        const { b, dx, dy } = p;
        line(b.x - 20, b.y, b.x - dx, b.y - dy, red, 4);
        line(b.x + 20, b.y, b.x - dx, b.y - dy, red, 4);
        const curve = bend(p, dx, dy);
        if (!curve) {
          arrow(b.x, b.y, b.x + dx * 2, b.y + dy * 2, pine, 3);
          continue;
        }
        const preview = { ...b };
        launch(preview, dx, dy, curve);
        for (let i = 0; i < 62; i++) {
          turn(preview, 1 / 180);
          preview.x += preview.v / 180;
          preview.y += preview.w / 180;
          preview.v *= .994;
          preview.w *= .994;
          if (preview.x < 30 || preview.x > 390 || preview.y < 34 || preview.y > 406 ||
            (abs(preview.x - s.gate) > s.width - 15 && abs(preview.y - 220) < 26) ||
            s.p.some(q => q !== b && near(q.x, q.y, preview.x, preview.y, 36))) break;
          if (i % 4 === 3) dot(preview.x, preview.y, 3.2, pine, paper);
        }
        token(b.x, b.y, 13, curve > 0 ? '↻' : '↺', honey);
      }
    },
    cover() {
      plank(38, 206, 129, 28);
      plank(252, 206, 130, 28);
      at(207, 257, 2, 0, () => cookie(0, 0, 1));
      at(288, 143, 1.5, 0, () => cookie(0, 0, 0));
      arrow(207, 204, 207, 122, pine, 5);
      line(80, 270, 217, 318, red, 6);
      line(217, 318, 320, 270, red, 6);
    },
  });
})();
