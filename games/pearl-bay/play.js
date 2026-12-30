'use strict';
(() => {
  function bubble(x, y, r, solid) {
    dot(x, y, r, solid ? '#ffefd4' : '#f4ffff6a', solid ? oak : pine, 2);
    arc(x, y, r * 0.8, 3.6, 4.7, '#ffffffd0', max(1, r * 0.09));
    if (r > 18) {
      gleam(x - r * 0.4, y - r * 0.4, r * 0.14);
      arc(x, y, r * 0.89, 1, 2, solid ? '#f6bfa8' : '#89c9ca', r * 0.1);
    }
  }
  function fish(x, y, a) {
    at(x, y, 1, a, () => {
      for (let j = 0; j < 8; j++) at(0, 0, 1, (j * PI) / 4, () => path('M-4 -11L0 -17L4 -11', oak));
      dot(0, 0, 13, pink);
      path('M-11 -2L-19 -6L-19 7L-11 3', pink);
      dot(5, -3, 4, paper);
      dot(6, -3, 2, ink);
    });
  }
  const room = (x, y) =>
    min(x - 12, 408 - x, y - 13, 409 - y, ...s.pearls.map((q) => hypot(x - q.x, y - q.y) - q.r));
  const score = (extraRadius = 0) =>
    floor((s.pearls.reduce((a, b) => a + PI * b.r * b.r, PI * extraRadius ** 2) / 396 ** 2) * 100);
  function tow(p, d) {
    if (!p.aim) return false;
    const dx = p.aim.x - p.x, dy = p.aim.y - p.y;
    const dist = hypot(dx, dy);
    if (dist < 6) return false;
    // A larger bubble drifts more slowly. Slide along a pearl's tangent,
    // then recheck the whole bay in case a second pearl blocks that route.
    const scale = min(1, (195 - p.r * 1.18) * d / dist);
    let u = dx * scale, v = dy * scale;
    for (const q of s.pearls) {
      const x = p.x - q.x, y = p.y - q.y, r = hypot(x, y);
      if (hypot(x + u, y + v) >= p.r + q.r) continue;
      const inward = min(0, (x * u + y * v) / (r * r || 1));
      u -= inward * x;
      v -= inward * y;
    }
    const x = clamp(p.x + u, 12 + p.r, 408 - p.r);
    const y = clamp(p.y + v, 13 + p.r, 409 - p.r);
    if (room(x, y) < p.r - 1e-7 || hypot(x - p.x, y - p.y) < 1e-5) return false;
    p.x = x;
    p.y = y;
    return true;
  }
  function stop(good) {
    let p = s.active;
    s.active = null;
    if (good) {
      delete p.aim;
      s.pearls.push(p);
      flash(p.x, p.y);
    } else {
      flash(p.x, p.y, red);
      tell('miss', '', 0.65);
    }
    s.left--;
    if (score() >= s.goal || !s.left) end(score() >= s.goal, s.left + 1, score() + '% / ' + s.goal + '%');
  }
  mount({
    count: 15,
    live: true,
    running: () => !!s.active || s.left < 8,
    animating: () => true,
    init() {
      s.pearls = [];
      s.goal = 26 + L * 2;
      s.left = 8;
      s.fish = seq(1 + floor(L / 5), (i) => {
        let a = R() * tau,
          v = 63 + L * 4;
        return { x: 100 + 100 * i, y: 75 + R() * 257, vx: cos(a) * v, vy: sin(a) * v };
      });
    },
    hud: () => score() + '%  /  ' + s.goal + '%      ·      ◯ × ' + s.left,
    down(x, y) {
      if (room(x, y) > 6) s.active = { x, y, r: 4 };
    },
    move(x, y) {
      if (s.active) s.active.aim = { x, y };
    },
    up() {
      if (s.active) stop(true);
    },
    cancel() {
      s.active = null;
    },
    step(d) {
      for (let f of s.fish) {
        f.x += f.vx * d;
        f.y += f.vy * d;
        for (let pass = 0; pass < 3; pass++) {
          for (let p of s.pearls) {
            let x = f.x - p.x,
              y = f.y - p.y,
              r = hypot(x, y) || 0.01;
            if (r < p.r + 16) {
              x /= r;
              y /= r;
              let k = min(0, f.vx * x + f.vy * y);
              f.x = p.x + (p.r + 16) * x;
              f.y = p.y + (p.r + 16) * y;
              f.vx -= 2 * k * x;
              f.vy -= 2 * k * y;
            }
          }
          for (let [k, v, a, b] of [
            ['x', 'vx', 28, 392],
            ['y', 'vy', 29, 393],
          ])
            if (f[k] < a || f[k] > b) {
              f[v] = f[k] < a ? abs(f[v]) : -abs(f[v]);
              f[k] = clamp(f[k], a, b);
            }
        }
      }
      let p = s.active;
      if (p) {
        const drifting = tow(p, d);
        p.r = min(105, room(p.x, p.y), p.r + (drifting ? 24 : 75) * d);
        if (s.fish.some((f) => near(p.x, p.y, f.x, f.y, p.r + 16))) stop(false);
      }
    },
    draw() {
      rect(12, 13, 396, 396, '#c5e5df', '#76a5a5', 8, 3);
      s.pearls.forEach((p) => bubble(p.x, p.y, p.r, true));
      if (s.active) {
        const { x, y, r } = s.active;
        const a = s.active.aim;
        if (a && hypot(a.x - x, a.y - y) > r + 4) {
          const u = clamp(a.x, 20, 400), v = clamp(a.y, 21, 401);
          dash(() => line(x, y, u, v, pine, 2));
          dot(u, v, 8, sky, pine, 2);
        }
        bubble(x, y, r, false);
        const risk = s.fish.some((f) => near(x, y, f.x, f.y, r + 43));
        if (risk) dash(() => dot(x, y, max(3, r - 3), null, red, 3));
        if (r > 21) {
          const gain = score(r) - score();
          txt(gain ? '+' + gain + '%' : '<1%', x, y, clamp(r * 0.5, 15, 22), risk ? red : pine);
        }
      }
      s.fish.forEach((f) => fish(f.x, f.y, atan2(f.vy, f.vx)));
      rect(15, 421, 390, 10, tan, null);
      if (s.active) rect(15, 421, 390 * min(score(s.active.r) / s.goal, 1), 10, honey, null);
      rect(15, 421, 390 * min(score() / s.goal, 1), 10, pine, null);
    },
    cover() {
      dot(210, 218, 178, sky, null, 0, 117);
      bubble(162, 210, 90, true);
      bubble(279, 282, 42, true);
      at(300, 156, 2.36, PI, () => fish(0, 0, 0));
    },
  });
})();
