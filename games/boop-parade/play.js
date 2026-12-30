'use strict';
(() => {
  const X = (i) => 64 + 97 * i,
    Y = (j) => 61 + j * 59;
  const land = 1.58;
  const progress = () => clamp((s.play ? s.u : 0) / land) * (s.rows + 1);
  // A link is a single mechanism. Freeze both pins as soon as either row
  // has been reached, so recomputing the tracks never changes a traversed edge.
  const linked = (i) => s.pair.includes(i) ? s.pair : [i];
  const open = (i) => linked(i).every((j) => progress() < floor(j / 4) + 1);
  function options(x) {
    return [x, x > 0 ? x - 1 : x + 1, ...(x > 0 && x < 3 ? [x + 1] : [])];
  }
  function tracks(a) {
    return s.starts.map((x) => {
      let p = [x];
      for (let i = 0; i < s.rows; i++) {
        let n = 4 * i + x;
        x = options(x)[a[n]];
        p.push(x);
      }
      return p;
    });
  }
  function good(a) {
    let z = tracks(a)
      .map((q) => q.at(-1))
      .sort();
    return z.join() === s.goals.join();
  }
  function rotate(a, j) {
    let b = a.slice();
    for (let k of linked(j)) b[k] = (b[k] + 1) % options(k % 4).length;
    return b;
  }
  function solve(a) {
    let seen = new Set([a.join()]),
      queue = [[a, []]];
    for (let [b, p] of queue) {
      if (good(b)) return p;
      let used = new Set();
      tracks(b).forEach((path) => path.slice(0, -1).forEach((x, i) => used.add(i * 4 + x)));
      for (let j of used) {
        let next = rotate(b, j),
          sig = next.join();
        if (!seen.has(sig)) {
          seen.add(sig);
          queue.push([next, p.concat(j)]);
        }
      }
    }
    return null;
  }
  function ball(x, y, r) {
    dot(x, y, r, blue);
    for (let [u, v] of [
      [-1, -1],
      [0, 1],
      [1, -1],
    ])
      dot(x + u * r * 0.31, y - 3 + v * r * 0.25, r * 0.12, ink);
  }
  function mail(x, y) {
    rect(x - 16, y - 25, 32, 51, pink);
    rect(x - 19, y - 28, 38, 14, pink);
    rect(x - 10, y - 10, 20, 6, ink);
    line(x - 18, y + 24, x + 18, y + 24, red, 6);
  }
  function stamp(x, y, r, i) {
    at(x, y, r, 0, () => {
      rect(-35, -38, 70, 76, '#fffbee', oak, 4);
      dash(() => rect(-31, -34, 62, 68, null, oak, 2));
      if (i % 2) ball(0, -6, 19);
      else sticker(0, -5, 21, 'cat');
      txt('300 · ' + (i + 1), 0, 22, 11, red);
    });
  }
  function souvenir() {
    let before = clone(s);
    s.album = true;
    draw();
    let art = document.createElement('canvas');
    art.width = 1008;
    art.height = 1280;
    let d = art.getContext('2d');
    d.fillStyle = '#fcf2df';
    d.fillRect(0, 0, 1008, 1280);
    d.fillStyle = ink;
    d.font = 'bold 54px Georgia';
    d.textAlign = 'center';
    d.fillText('BOOPLAND    ·    300', 504, 104);
    d.drawImage(cv, 0, 136, 1008, 1056);
    d.font = '36px Georgia';
    d.fillText('✦   ' + Object.keys(data.grades).length + ' / 12   ✦', 504, 1208);
    s = before;
    draw();
    download(art.toDataURL(), 'Boopland-300.png');
  }
  mount({
    count: 12,
    undo: true,
    live: true,
    running: () => s.play,
    revise: true,
    init() {
      s.balls = !!(L % 2);
      s.rows = L < 2 ? 2 : L < 6 ? 3 : 4;
      s.moves = 0;
      for (let k = 0; k < 100; k++) {
        s.starts = shuffle(seq(4), R).slice(0, 2);
        let j = 1 + floor(R() * 2);
        s.goals = s.balls ? shuffle(seq(4), R).slice(0, 2).sort() : [j, j];
        s.pair = L < 4 ? [] : shuffle(seq(4 * s.rows), R).slice(0, 2);
        s.a = seq(4 * s.rows, (i) => floor(R() * options(i % 4).length));
        let p = solve(s.a);
        if (p?.length >= (k > 60 ? 1 : min(4, 1 + floor(L / 3))) && p.length <= 2 + floor(L / 2)) {
          s.par = p.length;
          return;
        }
      }
      throw Error('route');
    },
    prize(m) {
      if (finished.ok) m.append(btn(t('album') + ' · PNG', souvenir));
    },
    buttons: () =>
      s.album
        ? ['edit', ['print', 'PNG']]
        : s.play
          ? ['edit', ['slow', t('slow'), rate < 1 ? 'on' : '']]
          : ['play', 'hint', 'album'],
    tip: () => s.play && !finished ? t('liveTurn') : s.balls ? t('balls') : t('tip'),
    restore() {
      // Undo of a live turn returns to the editable layout, never a running animation.
      s.play = false;
      s.u = 0;
    },
    act(id) {
      if (id === 'print') {
        souvenir();
        return;
      }
      if (id === 'album') {
        s.album = true;
        return;
      }
      if (id === 'edit') {
        s.play = s.album = false;
        rate = 1;
      }
      if (id === 'hint') {
        s.hint = solve(s.a)?.[0];
        if (s.hint == null) tell('play');
      }
      if (id === 'play') {
        s.hint = null;
        s.play = true;
        s.u = 0;
      }
      if (id === 'slow') rate = rate === 1 ? 0.38 : 1;
    },
    down(x, y) {
      if (s.album || finished) return;
      let j = s.a.findIndex((_, i) => near(x, y, X(i % 4), Y(floor(i / 4)), 27));
      if (j < 0) return;
      if (s.play && !open(j)) {
        for (let i of linked(j)) flash(X(i % 4), Y(floor(i / 4)), red);
        return;
      }
      s.hint = null;
      mark();
      s.a = rotate(s.a, j);
      s.moves++;
      flash(x, y);
    },
    step(d) {
      if (!s.play) return;
      s.u += d;
      if (s.u > 3.35) {
        let ok = good(s.a);
        s.play = false;
        rate = 1;
        if (ok) {
          data.paths ??= {};
          data.paths[L] = tracks(s.a);
          s.play = true;
          end(
            true,
            3 - s.moves + s.par,
            () =>
              t('move') +
              ' ' +
              s.moves +
              ' / ' +
              s.par +
              '    ·    ' +
              Object.keys(data.grades).length +
              ' / 12',
          );
        } else tell('edit');
      }
    },
    hud: () =>
      s.album
        ? t('album') + '   ' + Object.keys(data.grades).length + ' / 12'
        : t('move') + ' ' + s.moves + '    ·    ★★★ ≤ ' + s.par,
    draw() {
      if (s.album) {
        seq(12, (i) => {
          let x = 82 + (i % 3) * 128,
            y = 65 + floor(i / 3) * 104;
          if (data.grades[i]) {
            stamp(x, y, 1, i);
            let a = data.paths?.[i];
            if (a)
              for (let p of a)
                for (let j = 1; j < p.length; j++)
                  line(x + 36 + p[j - 1] * 6, y - 29 + j * 9, x + 36 + p[j] * 6, y - 20 + j * 9, pine, 1.5);
          } else dash(() => rect(x - 35, y - 38, 70, 76, null, oak));
        });
        return;
      }
      let q = tracks(s.a),
        u = s.play ? s.u : 0,
        p = progress(),
        z = floor(p),
        d = p - z;
      s.a.forEach((v, i) => {
        let j = floor(i / 4),
          x = i % 4,
          X2 = X(options(x)[v]),
          Y2 = j === s.rows - 1 ? 299 : Y(j + 1);
        line(X(x), Y(j), X2, Y2, '#9e7960', 15);
        line(X(x), Y(j), X2, Y2, tan, 12);
      });
      s.a.forEach((v, i) => {
        let x = i % 4,
          y = Y(floor(i / 4)),
          k = options(x)[v] - x;
        const toggle = !s.play || open(i);
        fade(toggle ? 1 : 0.42, () => {
          token(X(x), y, 21, ['↙', '↓', '↘'][k + 1], s.pair.includes(i) ? '#c8dfde' : paper);
          if (s.pair.includes(i)) dot(X(x) + 16, y - 15, 5, blue);
        });
        if (s.play && toggle && floor(i / 4) === z && q.some((track) => track[z] === x))
          dot(X(x), y, 25, null, pine, 3);
        if (i === s.hint) halo(X(x), y, 25, red);
      });
      let done = good(s.a) && u > land,
        run = clamp((u - 2.14) * 1.2);
      seq(4, (j) => {
        let x = X(j);
        if (!s.balls) plank(x - 35, 301, 70, 21);
        else
          for (let k = -1; k <= 1; k++)
            at(
              x + k * 19,
              322,
              1,
              q.some((a) => a.at(-1) === j) ? clamp((u - land - k * 0.08) * 4) * 1.3 : 0,
              () => {
                rect(-5, -26, 10, 26, oak);
                dot(0, -19, 2, paper, null);
              },
            );
        if (s.goals.includes(j)) star(x, 304, 16);
        if (
          u > land &&
          !done &&
          q.some((a) => a.at(-1) === j) &&
          (!s.goals.includes(j) || (s.balls && q[0].at(-1) === q[1].at(-1)))
        )
          token(x + 28, 272, 13, '×', pink);
      });
      q.forEach((a, j) => {
        let path = [a[0], ...a],
          ys = [23, ...seq(s.rows, Y), 284],
          m = min(z, s.rows);
        let x = mix(X(path[m]), X(path[m + 1]), z > s.rows ? 1 : d),
          y = mix(ys[m], ys[m + 1], z > s.rows ? 1 : d);
        if (s.balls) ball(x, y, 18);
        else if (u < land || a.at(-1) !== q[1 - j].at(-1)) sticker(x, y, 20, 'cat');
        else if (!j) sticker(x, y - 6, 36, 'cat', 0, 1);
      });
      if (!s.balls) {
        let x = X(s.goals[0]);
        mail(x, 360);
        plank(15, 410, 390, 13);
        if (done) plank(x + 17, 377, 13, 34);
        let a = mix(35, done ? x - 9 : 392, run);
        animal(a, 382, 26, 'bun', run * 0.1);
        letter(a + 13, 388, 13);
      } else {
        plank(10, 400, 117, 16);
        plank(293, 400, 117, 16);
        at(127, 401, 1, done ? -0.9 * (1 - clamp((u - land) * 2)) : -0.9, () => plank(0, 0, 166, 14));
        let x = mix(48, done ? 368 : 106, run);
        rect(x - 30, 357, 60, 36, pink);
        for (let dx of [-18, 18]) dot(x + dx, 394, 9, ink);
        letter(x, 374, 13);
      }
    },
    cover() {
      rect(48, 105, 99, 30, oak);
      rect(124, 105, 29, 85, oak);
      sticker(143, 190, 33, 'cat', -0.2);
      sticker(170, 259, 40, 'cat', 0, 1);
      plank(91, 282, 117, 25);
      animal(264, 246, 49, 'bun');
      mail(338, 244);
      letter(297, 252, 25);
      star(229, 131, 22);
    },
  });
})();
