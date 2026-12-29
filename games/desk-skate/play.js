'use strict';
(() => {
  let origin, lift;
  const impulse = (rise) => 350 + clamp(rise, 20, 255) * 1.25;
  function contact(q, u, h, prev, flipping) {
    if (u < 101 || u > (q.rail ? 254 : 202) || h >= q.y) return 0;
    return q.rail && prev >= q.y - 0.01 && !flipping ? 1 : -1;
  }
  // Project only the jump. Players still have to time the flip and catch.
  function aim(q) {
    let v = impulse(lift), h = 0, u = 0, hit = 0;
    const points = [];
    for (let i = 1; i <= 90; i++) {
      const prev = h;
      u += q.v / 60;
      v -= 930 / 60;
      h += v / 60;
      hit = contact(q, u, h, prev, false);
      if (hit || u > 264 || h <= 0) break;
      if (i % 3 === 0) points.push([114 + u, 320 - h]);
    }
    const over = q.rail && !hit && u > 254;
    const clear = q.rail ? hit > 0 : u > 202;
    const color = clear ? pine : red;
    for (const p of points) dot(...p, 3.5, color, paper, 1);
    token(351, 57, 22, clear ? '✓' : over ? '↓' : '↑', clear ? '#c5de91' : '#ffb9a6');
  }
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
    s.heldCatch = false;
    s.popped = false;
    s.spin = 0;
    s.fly = false;
    s.start = false;
    origin = null;
  }
  const canCatch = () => s.a >= 5.33 && cos(s.a) >= 0.58;
  // Holding the amber sector queues only the next upright position.
  // Lifting or losing contact before it arrives cancels the catch.
  const approaching = () => s.a % tau >= tau - 1.96 && !canCatch();
  const onRail = () => s.grind && !s.fly && !s.popped && s.u <= 254;
  function catchBoard() {
    s.spin += round(s.a / tau);
    s.flipping = s.heldCatch = false;
    s.a = 0;
    flash(114, 317 - s.h, pine);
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
    running: () => s.start,
    init() {
      s.i = s.pts = s.falls = 0;
      s.list = seq(4 + floor(L / 2), (i) => ({
        rail: i % 3 === 1,
        y: 38 + floor(R() * (40 + L * 5)),
        v: 184 + L * 6 + R() * 34,
      }));
      obstacle();
    },
    help: () => t('aim') + ' ' + t('catch') + ' ' + t('pop'),
    tip: () => s.flipping ? t('catch') : onRail() ? t('pop') : (s.list[s.i].rail ? t('grind') : L >= 4 ? t('trick') : t('tip')),
    hud: () => s.i + 1 + ' / ' + s.list.length + '    ·    ★ ' + s.pts + '   ·   × ' + s.falls,
    down(x, y) {
      if (!s.start) {
        origin = y;
        lift = 0;
      } else if (onRail()) {
        // A player who has banked a grind can risk the landing on a flip out.
        s.popped = s.fly = s.flipping = true;
        s.v = 395;
      } else if (s.fly) {
        if (!s.flipping) s.flipping = true;
        else if (canCatch()) catchBoard();
        else if (approaching()) s.heldCatch = true;
        else miss();
      }
    },
    move(x, y) {
      if (origin != null) lift = origin - y;
    },
    cancel() {
      s.heldCatch = false;
      origin = null;
    },
    up(x, y) {
      s.heldCatch = false;
      if (origin != null && origin - y > 20) {
        s.start = s.fly = true;
        s.v = impulse(origin - y);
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
        if (s.flipping) {
          s.a += d * 8.7;
          if (s.heldCatch && canCatch()) catchBoard();
        }
        if (s.h <= 0) {
          if (s.flipping) {
            miss();
            return;
          }
          s.fly = false;
          s.h = 0;
        }
      }
      const hit = contact(q, s.u, s.h, prev, s.flipping);
      if (hit) {
        if (hit > 0) {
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
            () => t('score') + ' ' + s.pts + ' · ' + t('falls') + ' ' + s.falls,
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
      if (origin != null && lift > 20) aim(q);
      else if (!s.start) {
        dash(() => arrow(116, 270, 116, 108, oak, 4));
        star(116, 86, 20);
      }
      if (onRail()) {
        token(334, 58, 25, '↻', '#c5de91');
        line(304, 94, 304 + 60 * (254 - s.u) / 153, 94, pine, 5);
      }
      if (s.flipping) {
        arc(335, 63, 33, 0, tau, oak, 4);
        const ready = canCatch();
        arc(335, 63, 33, -1.96, -0.95, s.heldCatch ? blue : honey, 6);
        arc(335, 63, 33, -0.95, 0.95, s.a >= PI ? pine : tan, 6);
        token(335, 63, 19, ready ? '✓' : s.heldCatch ? '‖' : '↻', ready ? '#b8dc9a' : s.heldCatch ? blue : paper);
        dot(335 + 33 * cos(s.a), 63 + 33 * sin(s.a), 7, ready ? leaf : honey);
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
