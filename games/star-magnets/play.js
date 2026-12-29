'use strict';
(() => {
  const col = [pink, blue];
  const points = seq(20, (i) =>
    i < 12
      ? [210 + 176 * sin((i * tau) / 12), 220 - 176 * cos((i * tau) / 12)]
      : [210 + 95 * sin(((i + 0.5) * PI) / 4), 220 - 95 * cos(((i + 0.5) * PI) / 4)],
  );
  function magnet(x, y, k, v) {
    at(x, y, k, -0.3, () => {
      path('M-16 -17V4A16 16 0 0 0 16 4V-17H5V4A5 5 0 0 1 -5 4V-17Z', col[v]);
      for (let i of [-16, 5]) rect(i, -18, 11, 8, paper, ink, 1);
    });
  }
  function predict(state, i) {
    let q = clone(state),
      a = q.m;
    a.push(i);
    q.stars.forEach((p) => {
      if (p.owner != null) return;
      let u = 0,
        v = 0;
      for (let j of a) {
        let [x, y] = points[j],
          dx = x - p.x,
          dy = y - p.y,
          r = max(6, hypot(dx, dy));
        u += dx / r ** 3;
        v += dy / r ** 3;
      }
      let speed = min(31 / (hypot(u, v) || 0.1), 180000);
      p.x += u * speed;
      p.y += v * speed;
      let dist = Infinity,
        owner;
      for (let h = 0; h < a.length; h++) {
        let [x, y] = points[a[h]],
          r = hypot(p.x - x, p.y - y);
        if (r < dist - 0.0001) {
          dist = r;
          owner = h % 2;
        }
      }
      if (dist <= 25 || a.length === 12) p.owner = owner;
    });
    q.score = [0, 1].map((k) => q.stars.filter((p) => p.owner === k).length);
    return q;
  }
  function place(i) {
    s.last = s.field;
    s.field = predict(s.field, i);
    s.sel = -1;
    s.at = T;
    s.wait = 0.67;
    let [a, b] = s.field.score;
    if (max(a, b) >= 4)
      end(
        data.two || a > b,
        abs(a - b),
        () =>
          t(a > b ? 'player' : data.two ? 'player' : 'cpu') +
          (data.two ? ' ' + (a > b ? 1 : 2) : '') +
          '   ·   ' +
          a +
          ' : ' +
          b,
      );
  }
  const valid = (f) => seq(points.length).filter((i) => !f.m.includes(i));
  const val = (f) => f.score[1] - f.score[0];
  function ai(f) {
    let options = valid(f);
    return options
      .map((i) => {
        let p = predict(f, i),
          v = val(p);
        if (L >= 3 && max(...p.score) < 4) v += min(...valid(p).map((j) => val(predict(p, j)))) * 0.7;
        return [i, v + R() * (L < 2 ? 1.45 : 0.2)];
      })
      .sort((a, b) => b[1] - a[1])[0][0];
  }
  mount({
    count: 10,
    animating: () => (!data.two && s.field.m.length % 2 === 1) || T - s.at < 0.35,
    init() {
      // These two layouts need a small rotation so a three-star margin
      // is attainable against the same opponent. Socket positions stay fixed.
      const offset = L === 4 ? -0.005 : L === 9 ? 0.02 : 0;
      s.field = {
        stars: seq(7, (i) => {
          let a = (i * tau) / 7 + L * 0.23 + offset,
            r = (i % 2 === 0 ? 49 : 134) + R() * 5;
          return { x: 210 + r * sin(a), y: 220 - r * cos(a) };
        }),
        m: [],
        score: [0, 0],
      };
      s.sel = -1;
      s.wait = 0;
    },
    buttons: () => [['two', t(data.two ? 'two' : 'one'), data.two ? 'on' : '']],
    act() {
      data.two = !data.two;
      reset();
    },
    down(x, y) {
      if (!data.two && s.field.m.length % 2) return;
      let i = points.findIndex((a) => near(x, y, ...a, 28));
      if (!valid(s.field).includes(i)) return;
      if (i === s.sel) place(i);
      else s.sel = i;
    },
    step(d) {
      if (s.field.m.length % 2 && !data.two && (s.wait -= d) <= 0) place(ai(s.field));
    },
    hud: () =>
      '1   ·   ' +
      s.field.score[0] +
      ' / 4     |     ' +
      (data.two ? '2' : t('cpu')) +
      '   ·   ' +
      s.field.score[1] +
      ' / 4',
    draw() {
      let f = s.field,
        a = s.sel >= 0 ? predict(f, s.sel) : null;
      dot(210, 220, 207, '#f2dfbb', oak);
      dash(() => dot(210, 220, 146, null, oak));
      points.forEach(([x, y], i) => {
        let j = f.m.indexOf(i);
        dot(x, y, 23, paper, j < 0 ? oak : ink);
        if (j >= 0) magnet(x, y, 1, j % 2);
        else if (i === s.sel) {
          halo(x, y, 25);
          magnet(x, y, 1, f.m.length % 2);
        } else dot(x, y, 5, col[f.m.length % 2], null);
      });
      f.stars.forEach((p, j) => {
        let b = s.last?.stars[j] || p,
          k = clamp((T - (s.at ?? -1)) * 3);
        if (p.owner != null && k === 1) return;
        let x = mix(b.x, p.x, k),
          y = mix(b.y, p.y, k);
        if (a) {
          let q = a.stars[j];
          arrow(x, y, q.x, q.y, pine, 2);
          if (q.owner != null) halo(q.x, q.y, 9, col[q.owner]);
        }
        star(x, y, 14);
      });
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 4; j++)
          star(i ? 393 - j * 24 : 27 + j * 24, i ? 32 : 410, 11, f.score[i] > j ? col[i] : paper);
    },
    cover() {
      at(105, 244, 2.7, 1.5, () => magnet(0, 0, 1, 0));
      at(312, 188, 2.7, -1.5, () => magnet(0, 0, 1, 1));
      for (let i = 0; i < 3; i++) star(217 - 17 * i, 156 + i * 58, 20);
    },
  });
})();
