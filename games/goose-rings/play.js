'use strict';
(() => {
  let aim;
  function goose(x, y, r) {
    at(x, y, r, 0, () => {
      dot(0, -17, 25, paper, ink, 1.6, 17);
      path('M-21 -22Q-28 -46 -16 -59Q-7 -71 4 -61Q13 -49 -7 -46L-3 -23', paper);
      dot(-4, -56, 2.6, ink, null);
      path('M6 -56l13 5 -14 4', honey);
      path('M-10 -21q6 -9 27 -2q-9 18 -25 10', '#f4e6c9');
      path('M-22 -39l17 -2 1 7 -18 3Z', pink);
    });
  }
  function ring(x, y, r, h) {
    dot(x, y, r, null, '#95602f', 8, h);
    dot(x, y - 1, r, null, honey, 5, h);
    dot(x, y - 2, r, null, '#ffe4a6', 1, h);
  }
  function pos(q) {
    return [q.x + sin(s.time * q.v + q.phase) * q.a, q.y];
  }
  function target(x, y) {
    return [clamp(x, 31, 389), clamp(y, s.bar ? 150 : 55, 305)];
  }
  function tug(direction) {
    const f = s.fly;
    if (!f || f.tug || f.t >= 0.48) return;
    const x = f.p[0];
    const shift = direction * (1 - f.t / 0.52) * (s.roll ? 72 : 100);
    f.tug = { at: f.t, from: x };
    f.p[0] = clamp(x + shift, 31, 389);
  }
  const left = () => s.toys.filter((q) => q.need && !q.got).length;
  mount({
    count: 12,
    live: true,
    running: () => s.used > 0,
    animating: () => s.used > 0 || s.toys.some((q) => q.a && !q.got),
    init() {
      s.bar = L >= 4;
      s.roll = false;
      s.time = 0;
      s.used = 0;
      s.limit = 6;
      s.toys = seq(6, (i) => ({
        x: L > 2 && i === 4 ? 167 : 86 + (i % 3) * 124,
        y: 104 + floor(i / 3) * 150,
        need: i === 1 || i === 3 || i === 5 || (L > 1 && i === 0) || L > 7,
        goose: i % 2 === 1,
        v: 1.3 + L * 0.14 + R(),
        a: L && i % 2 ? (i === 3 ? 20 : 29 + L * 2) : 0,
        phase: R() * tau,
      }));
      aim = null;
    },
    tip: () => t(s.bar && !s.roll && s.toys.some((q) => q.y < 150 && q.need && !q.got) ? 'behind' : 'tip'),
    buttons: () => [['mode', t(s.roll ? 'roll' : 'flat'), s.roll ? 'on' : '']],
    act() {
      if (!s.fly) s.roll = !s.roll;
    },
    hud: () => '◎ ' + (s.limit - s.used) + '    ·    ★ ' + left(),
    key(e) {
      if (!e.repeat && s.fly && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        tug(e.key === 'ArrowRight' ? 1 : -1);
      }
    },
    down(x, y) {
      if (s.fly) tug(x < 210 ? -1 : 1);
      if (!s.fly) aim = target(x, y);
    },
    move(x, y) {
      if (aim) aim = target(x, y);
    },
    cancel() {
      aim = null;
    },
    up(x, y) {
      if (aim && y < 330) {
        s.fly = { p: target(x, y), t: 0 };
        s.used++;
      }
      aim = null;
    },
    step(d) {
      s.time += d;
      if (!s.fly) return;
      let z = s.fly;
      z.t += d;
      if (z.t < 0.52 + (s.roll ? 0.29 : 0)) return;
      let [x, y] = z.p;
      y -= s.roll ? 51 : 0;
      let caught = 0;
      s.toys.forEach((q) => {
        let [u, v] = pos(q);
        if (!q.got && hypot(x - u, (y - v) * 1.25) <= 46) {
          q.got = true;
          caught++;
          flash(u, v);
        }
      });
      // Keep the actual footprint visible briefly, including on a miss.
      s.land = { x, y, at: T, caught };
      s.fly = null;
      if (!caught) tell('miss', '', 0.7);
      if (!left() || s.used === s.limit)
        end(
          !left(),
          3 - s.used + s.toys.filter((q) => q.need).length,
          '◎ ' + s.used + ' / ' + s.limit + '   ★ ' + s.toys.filter((q) => q.got && q.need).length,
        );
    },
    draw() {
      rect(12, 12, 396, 318, '#f6e3c5', '#c2a275', 24);
      for (let y of [132, 281]) plank(22, y, 376, 15);
      s.toys.forEach((q) => {
        let [x, y] = pos(q);
        if (q.got) ring(x, y, 44, 27);
        shade(x, y, 29);
        if (q.goose) goose(x, y, 1);
        else animal(x, y - 25, 29, 'bun');
        if (q.need && !q.got) star(x + 32, y - 51);
        token(x, y, 9, q.got ? '✓' : '', q.got ? leaf : honey);
      });
      if (s.bar) plank(20, 161, 380, 10, oak);
      if (s.land && T - s.land.at < 0.85) {
        const { x, y, caught } = s.land;
        fade(1 - (T - s.land.at) / 0.85, () => {
          dot(x, y, 46, null, caught ? pine : red, 3, 36.8);
          txt(caught ? '+' + caught : '×', x, y - 32, 20, caught ? pine : red);
        });
      }
      if (aim) {
        dash(() => {
          line(210, 383, ...aim, red);
          dot(...aim, 46, null, red, 2, 36);
        });
        if (s.roll) arrow(...aim, aim[0], aim[1] - 51, red);
      }
      if (s.fly) {
        let {
            p: [x, y],
            t: u,
            tug: pull,
          } = s.fly,
          k = clamp(u / 0.52),
          z = clamp((u - 0.52) / 0.29);
        const landing = y - (s.roll ? 51 : 0);
        dash(() => dot(x, landing, 46, null, pull ? pine : red, 2, 36));
        let shift = 0;
        if (pull) {
          if (k < 1) {
            const t = clamp((u - pull.at) / (0.52 - pull.at));
            shift = (x - pull.from) * (t * t * (3 - 2 * t) - k);
          }
          if (abs(x - pull.from) > 5) arrow(pull.from, landing, x, landing, pine);
        } else if (u < 0.48) {
          arrow(165, 381, 95, 381, red, 3);
          arrow(255, 381, 325, 381, red, 3);
        }
        ring(
          mix(210, x, k) + shift,
          mix(384, y, k) - sin(k * PI) * 63 - z * 51,
          46,
          s.roll ? mix(48, 28, z) : 24 + 12 * k,
        );
      } else {
        ring(210, 384, 59, s.roll ? 45 : 27);
        for (let i = s.used; i < s.limit; i++) dot(41 + 13 * i, 383, 5, honey);
      }
    },
    cover() {
      at(213, 293, 2.5, 0, () => goose(0, 0, 1));
      at(193, 159, 1, -0.21, () => ring(0, 0, 100, 45));
      star(313, 131, 21);
    },
  });
})();
