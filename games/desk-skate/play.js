'use strict';
(() => {
  let origin;
  function deck(x, y, a) {
    at(x, y, 1, 0, () => {
      c.scale(1, cos(a));
      for (let d of [-1, 1]) {
        dot(d * 25, 10, 8, honey);
        dot(d * 25, 10, 3, ink);
      }
      path(
        'M-49 -10Q-38 -3 -24 -3H23Q38 -3 49 -10L46 0Q34 7 20 7H-22Q-38 7 -47 0Z',
        cos(a) > 0 ? pink : blue,
      );
      star(0, 2, 9);
    });
  }
  function rail(x, y) {
    plank(x, y, 108, 23);
    for (let i = 0; i < 11; i++) line(x + i * 10 + 3, y + 2, x + i * 10 + 3, y + (i % 5 ? 8 : 15), ink, 1);
  }
  function obstacle() {
    s.u = 0;
    s.h = 0;
    s.v = 0;
    s.a = 0;
    s.flipping = false;
    s.grind = false;
    s.hit = false;
    s.spin = 0;
    s.fly = false;
    s.start = false;
    origin = null;
  }
  function miss() {
    s.falls++;
    tell('miss', '', 0.8);
    flash(140, 292, red);
    obstacle();
  }
  mount({
    count: 10,
    live: true,
    init() {
      s.i = s.pts = s.falls = 0;
      s.list = seq(4 + floor(L / 2), (i) => ({
        rail: i % 3 === 1,
        y: 38 + floor(R() * (40 + L * 5)),
        v: 184 + L * 6 + R() * 34,
      }));
      obstacle();
    },
    tip: () => (s.list[s.i].rail ? t('grind') : L >= 4 ? t('trick') : t('tip')),
    hud: () => s.i + 1 + ' / ' + s.list.length + '    ·    ★ ' + s.pts + '   ·   × ' + s.falls,
    down(x, y) {
      if (!s.start) origin = y;
      else if (s.fly) {
        if (s.flipping) {
          if (cos(s.a) < 0.58 || s.a < 5.33) {
            miss();
            return;
          }
          s.spin += round(s.a / tau);
          s.flipping = false;
          s.a = 0;
        } else s.flipping = true;
      }
    },
    cancel() {
      origin = null;
    },
    up(x, y) {
      if (origin != null && origin - y > 20) {
        s.start = s.fly = true;
        s.v = 350 + clamp(origin - y, 20, 255) * 1.25;
      }
      origin = null;
    },
    step(d) {
      if (!s.start) return;
      let q = s.list[s.i],
        prev = s.h;
      s.u += q.v * d;
      if (s.fly) {
        s.v -= 930 * d;
        s.h += s.v * d;
        if (s.flipping) s.a += d * 8.7;
        if (s.h <= 0) {
          if (s.flipping) {
            miss();
            return;
          }
          s.fly = false;
          s.h = 0;
        }
      }
      if (s.u >= 101 && s.u <= (q.rail ? 254 : 202) && s.h < q.y) {
        if (q.rail && prev >= q.y - 0.01 && !s.flipping) {
          s.h = q.y;
          s.fly = false;
          s.grind = true;
        } else {
          miss();
          return;
        }
      }
      if (s.u > 254 && s.grind && !s.fly && s.h > 0) {
        s.fly = true;
        s.v = 0;
      }
      if (s.u > 274 && !s.fly) {
        if ((q.rail && !s.grind) || (L >= 4 && !q.rail && s.spin === 0)) {
          miss();
          return;
        }
        s.pts += 1 + s.spin + (s.grind ? 1 : 0);
        flash(122, 300);
        if (s.i + 1 === s.list.length) {
          end(
            true,
            s.pts >= s.list.length * 2 ? 3 : s.pts > s.list.length ? 2 : 1,
            '★ ' + s.pts + '    × ' + s.falls,
          );
          return;
        }
        s.i++;
        obstacle();
      }
    },
    draw() {
      let q = s.list[s.i],
        x = 253 - s.u;
      plank(9, 338, 402, 36);
      if (q.rail) {
        for (let dx of [15, 84]) plank(x + dx, 338 - q.y, 13, q.y);
        rail(x, 338 - q.y);
      } else {
        tile(x, 338 - q.y, 57, q.y, pink);
        rect(x + 2, 342 - q.y, 53, q.y * 0.45, paper, null);
      }
      shade(114, 337, 46);
      deck(114, 320 - s.h, s.a);
      if (q.rail) {
        star(x + 58, 310 - q.y, 13);
      } else if (L >= 4) txt('↻ × 1', 260, 55, 23, red);
      if (!s.start) {
        dash(() => arrow(116, 270, 116, 108, oak, 4));
        star(116, 86, 20);
      }
      if (s.flipping) {
        arc(335, 63, 33, 0, tau, oak, 4);
        arc(335, 63, 33, -0.95, 0.95, pine, 6);
        dot(335 + 33 * cos(s.a), 63 + 33 * sin(s.a), 7, honey);
      }
      txt('★ ' + (s.spin + (s.grind ? 1 : 0)), 60, 47, 22, pine);
    },
    cover() {
      at(171, 209, 2, -0.35, () => deck(0, 0, 0));
      at(179, 286, 1.5, 0, () => rail(0, 0));
      star(287, 134, 25);
      for (let i = 0; i < 3; i++) line(37 + i * 15, 181 + i * 10, 87 + i * 15, 165 + i * 10, oak, 2);
    },
  });
})();
