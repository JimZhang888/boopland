'use strict';
(() => {
  const hooks = [];
  for (let i = 0; i <= 4; i++) {
    hooks.push([43 + i * 70, 78], [43 + i * 70, 318]);
    if (i > 0 && i < 4) hooks.push([43, 78 + i * 60], [323, 78 + i * 60]);
  }
  function gap(x, y, [a, b]) {
    let [u, v] = hooks[a],
      [m, n] = hooks[b],
      k = clamp(((x - u) * (m - u) + (y - v) * (n - v)) / ((m - u) ** 2 + (n - v) ** 2));
    return hypot(mix(u, m, k) - x, mix(v, n, k) - y);
  }
  function make() {
    let lines = [];
    hooks.forEach(([x, y], i) =>
      hooks.slice(i + 1).forEach(([u, v], j) => {
        if (hypot(x - u, y - v) > 215) lines.push([i, j + i + 1]);
      }),
    );
    for (let attempt = 0; attempt < 5000; attempt++) {
      let [a, b] = shuffle(lines, R),
        arr = [];
      if (L > 4) {
        const [[u, v], [m, n]] = a.map((i) => hooks[i]),
          [[e, f], [r, t]] = b.map((i) => hooks[i]);
        let den = (m - u) * (t - f) - (n - v) * (r - e);
        if (abs(den) < 28000) continue;
        let k = ((e - u) * (t - f) - (f - v) * (r - e)) / den,
          x = mix(u, m, k),
          y = mix(v, n, k);
        if (x < 102 || x > 264 || y < 129 || y > 267 || gap(x, y, b) > 1) continue;
        arr.push({ x, y, both: true, type: 1 });
      }
      for (let j of [a, b]) {
        let [x, y] = hooks[j[0]],
          [u, v] = hooks[j[1]];
        for (let f of shuffle([0.5, 0.27, 0.73, 0.35, 0.65], R)) {
          let X = mix(x, u, f),
            Y = mix(y, v, f);
          if (X < 70 || X > 297 || Y < 105 || Y > 291 || arr.some((z) => near(z.x, z.y, X, Y, 55))) continue;
          arr.push({
            x: X,
            y: Y,
            type: arr.length % 3,
            both: L > 4 && gap(X, Y, a) < 10 && gap(X, Y, b) < 10,
          });
          if (arr.length === (L < 2 ? 3 : 5)) break;
        }
        if (arr.length === (L < 2 ? 3 : 5)) break;
      }
      if (
        arr.length >= (L < 2 ? 3 : L < 7 ? 4 : 5) &&
        arr.some((q) => gap(q.x, q.y, b) > 18) &&
        arr.some((q) => gap(q.x, q.y, a) > 18)
      ) {
        s.items = arr;
        s.solution = [a, b];
        return;
      }
    }
    throw Error('rack');
  }
  const secured = (q) => s.belts.filter((e) => gap(q.x, q.y, e) <= 14).length >= (q.both ? 2 : 1);
  function cargo(x, y, k) {
    if (k === 0) {
      dot(x, y, 25, '#8faf63');
      for (let m of [-13, 0, 13]) path('M' + (x + m) + ' ' + (y - 20) + 'q-9 20 0 40', null, pine, 3);
    }
    if (k === 1) {
      rect(x - 24, y - 24, 48, 48, '#c0dbdc');
      line(x - 23, y - 7, x + 23, y - 7);
      line(x + 16, y - 1, x + 16, y + 8, ink, 3);
    }
    if (k === 2) {
      for (let m = 0; m < 3; m++)
        rect(x - 22 + m * 4, y + 10 - 14 * m, 44 - 8 * m, 15, m === 1 ? pink : paper, ink, 4);
      fruit(x, y - 21, 9);
    }
  }
  function truck(u) {
    rect(320, 228, 85, 103, pink, ink, 19);
    rect(337, 238, 55, 40, sky, ink, 8);
    rect(333, 288, 19, 5, paper);
    rect(26, 312, 380, 30, oak, ink, 7);
    for (let x of [90, 320])
      at(x, 352, 1, u, () => {
        dot(0, 0, 27, '#5e5953');
        dot(0, 0, 16, tan);
        line(-11, 0, 11, 0);
      });
  }
  function attach(i) {
    let j = s.start;
    if (j < 0 || i === j) {
      s.start = i;
      return;
    }
    if (s.belts.some((a) => a.includes(i) && a.includes(j))) {
      s.start = -1;
      return;
    }
    s.start = -1;
    mark();
    if (s.belts.length >= 2) s.belts.shift();
    s.belts.push([j, i]);
    flash(...hooks[i]);
  }
  mount({
    count: 18,
    live: true,
    running: () => s.mode === 1,
    init() {
      s.belts = [];
      s.start = -1;
      s.time = 0;
      s.mode = 0;
      make();
    },
    buttons: () =>
      s.mode
        ? [s.mode === 2 ? 'edit' : ['slow', t('slow'), rate < 1 ? 'on' : '']]
        : ['play', ['undo', t('undo'), historySteps.length ? '' : 'disabled']],
    act(id) {
      if (id === 'play') {
        s.mode = 1;
        s.start = -1;
        s.time = 0;
        s.items.forEach((q) => Object.assign(q, { dx: 0, dy: 0, v: 0, w: 0, angle: 0, spin: 0 }));
      }
      if (id === 'edit') {
        noticeTime = 0;
        rate = 1;
        s.mode = s.time = 0;
      }
      if (id === 'slow') rate = rate < 1 ? 1 : 0.38;
    },
    down(x, y) {
      if (s.mode) return;
      let i = hooks.findIndex((p) => near(...p, x, y, 22));
      if (i >= 0) {
        s.start < 0 ? (s.start = i) : attach(i);
        s.pos = [x, y];
      } else {
        let j = s.belts.findIndex((e) => gap(x, y, e) < 18);
        s.start = -1;
        if (j >= 0) {
          mark();
          s.belts.splice(j, 1);
        }
      }
    },
    move(x, y) {
      s.pos = [x, y];
    },
    cancel() {
      s.start = -1;
    },
    up(x, y) {
      let i = hooks.findIndex((p) => near(...p, x, y, 23));
      if (s.start < 0) return;
      // Releasing on the first hook arms a second tap. A missed drag ends here.
      if (i < 0) s.start = -1;
      else if (i !== s.start) attach(i);
    },
    step(d) {
      if (s.mode !== 1) return;
      s.time += d;
      // Road shocks, braking and the springs in the belt are integrated at 60 Hz.
      // Loose cargo carries horizontal momentum and bounces off the truck bed.
      for (let q of s.items) {
        let held = secured(q),
          mass = [0.87, 1.36, 1][q.type],
          k = held ? 410 / mass : 0,
          brake = s.time > 0.56 && s.time < 0.92,
          shock = abs(s.time - 0.36) < 0.008 || abs(s.time - 1.28) < 0.008;
        if (shock) {
          q.w -= held ? 97 : 230;
          q.spin += (held ? 0.4 : 2) / mass;
        }
        q.v += ((brake ? 630 : 0) - (s.time > 1.21 ? 790 : 0) - k * q.dx - (held ? 16 : 1) * q.v) * d;
        q.w += ((held ? 0 : 498) - k * q.dy - (held ? 17 : 0) * q.w) * d;
        q.dx += q.v * d;
        q.dy += q.w * d;
        if (!held && q.x + q.dx > 33 && q.x + q.dx < 324 && q.y + q.dy > 287) {
          q.dy = 287 - q.y;
          q.w = -abs(q.w) * 0.47;
          q.spin = 0.026 * q.v;
        }
        q.angle += q.spin * d;
        if (held) q.spin += (-13 * q.spin - 145 * q.angle) * d;
      }
      if (s.time >= 2.6) {
        rate = 1;
        s.mode = 2;
        if (s.items.every(secured))
          end(
            true,
            s.items.every((q) => s.belts.some((b) => gap(q.x, q.y, b) < 11)) ? 3 : 2,
            '✓  ' + s.items.length + '/' + s.items.length,
          );
        else tell('edit', ' · ' + s.items.filter(secured).length + '/' + s.items.length, 3);
      }
    },
    hud: () =>
      s.items.filter(secured).length + ' / ' + s.items.length + '     ·     ◉ ' + s.belts.length + ' / 2',
    draw() {
      let u = s.time,
        bump = s.mode === 1 ? abs(sin(u * 6)) * min(1, u) * 13 : 0;
      for (let j = 0; j < 5; j++) {
        let x = ((j * 105 + 3200 - u * 797) % 525) - 55;
        line(x, 382, x + 52, 382, '#bca17d', 3);
      }
      at(0, -bump, 1, 0, () => {
        truck(8 * u);
        rect(43, 78, 280, 240, '#f1d8ac', '#ac7851', 3);
        for (let i = 1; i <= 3; i++) line(44, 78 + i * 60, 321, 78 + i * 60, '#c4936480');
        s.items.forEach((q, i) => {
          let ok = secured(q);
          shade(q.x, q.y + 23, 29);
          at(q.x + (u ? q.dx : 0), q.y + (u ? q.dy : 0), 1, u ? q.angle : 0, () => cargo(0, 0, q.type));
          dot(q.x, q.y, 14, ok ? '#e2f7b8cd' : '#fff8e8bb', ok ? pine : red, 2);
          if (q.both) dot(q.x, q.y, 9, null, ink);
          txt(ok ? '✓' : q.both ? '×' : '·', q.x, q.y, 16, ok ? pine : red);
        });
        s.belts.forEach(([a, b], i) => {
          line(...hooks[a], ...hooks[b], ink, 10);
          line(...hooks[a], ...hooks[b], i ? blue : pink, 7);
          dash(() => line(...hooks[a], ...hooks[b], paper, 1));
        });
        if (s.start >= 0 && s.pos) dash(() => line(...hooks[s.start], ...s.pos, red, 4));
        hooks.forEach(([x, y], i) => {
          dot(x, y, 11, i === s.start ? honey : paper);
          dot(x, y, 4, ink);
        });
      });
    },
    cover() {
      at(2, -42, 0.975, 0, () => {
        truck(0);
        at(248, 276, 1.65, 0, () => cargo(0, 0, 1));
        at(157, 272, 1.6, 0, () => cargo(0, 0, 0));
        at(212, 201, 1.35, 0, () => cargo(0, 0, 2));
        for (let d of [-1, 1]) {
          line(202, 159, 205 + d * 107, 321, ink, 10);
          line(202, 159, 205 + d * 107, 321, d === 1 ? pine : red, 7);
          dot(205 + d * 107, 321, 8, honey);
        }
      });
    },
  });
})();
