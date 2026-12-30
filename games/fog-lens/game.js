(() => {
  const {
    K,
    W,
    P,
    Y,
    O,
    R,
    B,
    G,
    J,
    L,
    T: oak,
    N,
    loop,
    d,
    li,
    dash,
    g,
    e,
    c,
    dot,
    q,
    t,
    shade,
    glint,
    star,
    arr,
    animal,
    gear,
    fruit,
    hit,
    heart,
    defs,
  } = Ink;
  const stone = '#ae8c61',
    ivory = '#fff9ed',
    leaf = '#8eac74',
    sea = '#afd6dd',
    cyan = '#417c8a',
    rose = '#c86950';
  const T = (k) => BooplandI18n.t(k);
  const soft = (x, y, w, h, color = ivory, stroke = stone, rx = 12, z = 1.4) =>
    q(x, y + 3, w, h, '#93663b26', rx, N) + q(x, y, w, h, color, rx, stroke, z);
  const pen = (x, y, v, size = 18, col = K) => t(x, y, v, size, col, 650);
  const inert = (s) => '<g pointer-events="none">' + s + '</g>';
  const stitch = (x, y, w, h, col = L) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${col}" stroke-dasharray="3 4" stroke-width="1.1"/>`;
  const sprite = (s, x, y, z = 1, r = 0) => g(x, y, s, z, r);
  const choice = (m, s, txt) => hit(m, s, txt ?? String(m));
  const page = (s) => s;
  const plus = (n) => (n > 0 ? '+' + n : String(n));
  const flat = (xs, fn) => xs.map(fn).join('');
  const clickArt = (s) => '<g class="fresh">' + s + '</g>';

  const tuft = (x, y, z = 1) =>
    g(
      x,
      y,
      d(
        'M-14 6Q-18 -6 -9 -1L-3 4Q-8 -16 -1 -11Q2 -9 3 0Q10 -12 12 -8Q15 -5 8 5Z',
        '#79a865',
        '#628652',
        1.1,
      ) +
        li('M-1 -8l3 10', '#c7dfa3', 1.5) +
        dot(13, 5, 1.4, '#6e944c'),
      z,
    );

  const ripple = (x, y, z = 1) =>
    g(
      x,
      y,
      li('M-19 -4q5 6 11 0t11 0t11 0M-10 5q6 5 11 0t9 0', '#5397a6', 2.1) +
        li('M-17 0l5 1m9 -1h4M6 8h6', '#f8f8e4', 2),
      z,
    );

  const boat = (x, y, z = 1, r = 0) =>
    g(
      x,
      y,
      e(0, 16, 23, 4, '#6ca3b9', N) +
        d('M-24 4L23 3L14 14Q2 19 -15 14Z', oak) +
        li('M-19 9Q0 13 18 8', R, 2.7) +
        li('M-2 -23V3', K, 2.2) +
        d('M1 -19Q14 -9 17 -1L1 1Z', '#fff9d6') +
        d('M-5 -15L-18 0L-5 0Z', P) +
        d('M-1 -23l9 3 -9 3Z', R) +
        li('M-26 16q6 5 12 1M12 16q7 4 14 0', '#fdf7da', 2.7),
      z,
      r,
    );
  const tile = (x, y, land, z = 1, i = -1, lock = false) =>
    g(
      x,
      y,
      soft(-25, -25, 50, 50, land ? '#c9da9b' : '#b5dce1', land ? '#9ab078' : '#80b1bc', 8, 1.25) +
        li('M-21 -17Q-22 -21 -15 -21h9', '#fffde194', 2.4) +
        li('M14 20q8 1 7 -8', '#73502526', 2) +
        (i === 0 || i === 6
          ? animal(0, 8, 0, 0.64, 1, i === 6 ? -9 : 9)
          : i === 28 || i === 34
            ? boat(0, 0, 0.86, -6)
            : land
              ? tuft(-2, 0, 0.9)
              : ripple(1, -1, 0.94)) +
        (lock ? c(15, -15, 7, Y) + li('M12 -15h6M15 -18v6', K, 1.8) : ''),
      z,
    );

  const target = (x, y, n) => star(x, y, 0.65) + pen(x + 26, y + 6, n, 18, J);
  const pageNote = (v, x = 200, y = 23) => pen(x, y, v, 17, J);
  const fxLine = (x1, y1, x2, y2) => inert(li('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, rose, 4));
  const finish = (view) => Ink.mount(rules, { describe: (n) => (n === -99 ? '×' : String(n)), ...view });
  // Keep the original single tap. While dragging, preview until release, without spending a turn.
  const board = document.getElementById('stage');
  let sliding = null;
  board.dataset.swipe = '';
  board.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-choice]');
    if (!el || e.button || !e.isPrimary || board.getAttribute('aria-busy') === 'true') return;
    sliding = {
      id: e.pointerId,
      button: el,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      last: +el.dataset.choice,
      matrix: el.ownerSVGElement.getScreenCTM().inverse(),
    };
  });
  board.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sliding?.id) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(sliding.matrix);
    const x = Math.round((p.x - 90) / 55),
      y = Math.round((p.y - 127) / 55),
      m = y * 5 + x;
    if (x < 0 || x > 4 || y < 0 || y > 2 || m === sliding.last) return;
    board.setPointerCapture(e.pointerId);
    sliding.moved = true;
    sliding.last = m;
    board
      .querySelector('[data-choice="' + m + '"]')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  for (let t of ['pointerup', 'pointercancel'])
    window.addEventListener(
      t,
      (e) => {
        if (e.pointerId !== sliding?.id) return;
        const press = sliding;
        sliding = null;
        // Previewing a new square replaces the SVG during the gesture. The
        // board owns touch taps too, so a fast swipe cannot swallow Confirm.
        if (t === 'pointerup' && e.pointerType === 'touch' && !press.moved &&
            board.contains(press.button) && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 12) {
          press.button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
      },
      true,
    );
  const loc = (i) => [35 + 55 * (i % 7), 72 + 55 * Math.floor(i / 7)];
  const map = (k, locks, edit = false) =>
    loop(35, (i) => {
      const z = tile(...loc(i), k[i] === '1', 1, i, locks.includes(i)),
        j = rules.centers.indexOf(i);
      if (edit) return [0, 6, 28, 34].includes(i) ? z : choice(i, z, i + 1);
      return j < 0 ? z : choice(j, z, (i % 7) + 1 + ' · ' + (Math.floor(i / 7) + 1));
    });
  function paint(s, { selected, tool, focus, fx }) {
    const m = fx?.m ?? selected ?? focus[0] ?? null,
      p = m == null ? null : rules.cast(s.k, +m, s.locks, s.twin);
    let k = fx?.half ? p.mid : fx ? p.k : s.k;
    let proposal = !fx && p?.legal;
    let links = rules.links(proposal ? p.k : k, s.stops);
    let art = map(k, s.locks) + animal(32, 21, 0, 0.45, 1) + boat(367, 21, 0.61) + target(178, 21, s.par);
    links.forEach((a, i) => {
      art += (a.length ? Ink.tick : Ink.cross)(i ? 330 : 67, 20, 0.88);
      if (a.length) art += inert(dash('M' + a.map((j) => loc(j).join(' ')).join('L'), i ? cyan : J, 3.2));
    });
    if (p) {
      let [x, y] = loc(rules.centers[m]);
      if (proposal)
        art += inert(
          Array.from({ length: 35 }, (_, i) => i)
            .filter((i) => s.k[i] !== p.k[i])
            .map((i) => g(...loc(i), tile(0, 0, p.k[i] === '1', 1, i) + stitch(-22, -22, 44, 44, K)))
            .join(''),
        );
      art += inert(
        q(x - 82, y - 82, 164, 164, p.grass > 4 ? '#d0e89324' : '#94ccf72a', 13, p.legal ? rose : L, 3.8) +
          c(x, y, 16, '#fff9e888', p.legal ? R : K, 2.4) +
          li('M' + (x + 12) + ' ' + (y + 12) + 'l9 8', K, 5),
      );
      if (p.mirror != null) {
        let [a, b] = loc(rules.centers[p.mirror]);
        if (s.twin === 3) {
          art += inert(dash('M' + x + ' ' + y + 'L' + a + ' ' + b, cyan, 2.5) +
            pen((x + a) / 2, (y + b) / 2 + 7, p.grass > 4 ? '↔' : '↕', 23, K));
        }
        const badge = (x, y, i, col) => g(x - 61, y - 61, c(0, 0, 13, col, W, 1.5) + pen(0, 6, i, 17, W));
        art += inert(
          g(a, b, stitch(-80, -80, 160, 160, cyan) + c(0, 0, 14, '#edfaf593', cyan, 2.6)) +
            badge(x, y, 1, rose) +
            badge(a, b, 2, cyan),
        );
        art += loop(2, (j) => {
          let n = j ? p.other : p.grass;
          return g(
            97 + j * 201,
            358,
            c(-77, 0, 13, j ? cyan : rose, W, 1.6) +
              pen(-77, 6, j + 1, 16, W) +
              tuft(-44, 0, 0.92) +
              pen(-22, 6, n, 18) +
              ripple(9, 0, 0.94) +
              pen(29, 6, 9 - n, 18) +
              tile(68, 0, n > 4, 0.68),
          );
        });
      } else
        art +=
          tuft(91, 358, 1.2) +
          pen(120, 365, p.grass, 22) +
          ripple(169, 358, 1.2) +
          pen(202, 365, 9 - p.grass, 22) +
          arr(249, 357, 0, K, 0.8) +
          (p.legal ? tile(300, 356, p.grass > 4, 0.9) : Ink.cross(300, 357, 1.2));
    } else art += pageNote(T(s.twin ? 'trialTip' : 'quick'), 200, 362);
    if (s.stops?.length)
      art += inert(
        flat(s.stops, (i, j) => {
          const [x, y] = loc(i);
          return g(
            x,
            y,
            c(0, 0, 19, ivory, j ? cyan : J, 2.5) +
              (j ? boat(0, 1, 0.49) : animal(0, 2, 0, 0.44, 1)) +
              star(13, -13, 0.55),
          );
        }),
      );
    return {
      art,
      h: 387,
      count: T('step') + ' ' + s.steps + '/' + (s.par + 3),
      note: p
        ? p.legal
          ? T(s.twin === 3 ? 'tide' : s.twin ? 'trialTip' : 'preview')
          : T('blocked')
        : T(s.twin === 3 ? 'tide' : s.stops?.length ? 'via' : s.locks.length ? 'newRule' : 'aim'),
      buttons:
        tool('clear', T('select'), '', selected == null) +
        tool('apply', T('confirm'), 'strong', selected == null || !p?.legal),
    };
  }
  // The original L codes remain valid. Bit 1 marks a pinned tile, the prefix selects a second lens.
  function parse(code) {
    const values = [...code.slice(1)].map(Number);
    const locks = values.flatMap((v, i) => (v > 1 ? [i] : []));
    const k = values.map((v) => v % 2).join(''),
      twin = 'LRMV'.indexOf(code[0]);
    return [k, locks, rules.solve(k, locks, 5, [], twin)?.length || 0, [], twin];
  }
  const creator = {
    control(v, key, label) {
      const i = +key, word = k => label('lens', k);
      if (i === 39) return [T('tide'), v[4] === 3];
      if (i >= 35) return [word(i - 33), i === 35 ? !!v.pin : v[4] === i - 36];
      const name = label('tile') + ' ' + (i + 1) + ' · ' + word(v[0][i] === '1' ? 0 : 1);
      return [name + (v[1].includes(i) ? ' · ' + word(2) : '')];
    },
    height: 407,
    open(code, strict) {
      if (/^[LRMV]1[0-3]{5}1[0-3]{21}0[0-3]{5}0$/.test(code)) return parse(code);
      if (!strict) return parse('L' + book[0][0]);
    },
    code: (v) => 'LRMV'[v[4]] + [...v[0]].map((n, i) => +n + 2 * Number(v[1].includes(i))).join(''),
    decode: parse,
    check: (v) => rules.solve(v[0], v[1], 5, [], v[4])?.length || 0,
    toggle(v, i) {
      i = +i;
      if (i === 35) {
        v.pin = !v.pin;
        return;
      }
      if (i >= 36) {
        v[4] = i - 36;
        return;
      }
      if (v.pin) {
        v[1] = v[1].includes(i) ? v[1].filter((j) => j !== i) : v[1].concat(i);
        return;
      }
      const k = [...v[0]];
      k[i] = k[i] === '1' ? '0' : '1';
      v[0] = k.join('');
    },
    draw: (v) =>
      map(v[0], v[1], true) +
      loop(5, (i) => {
        const on = i === 0 ? v.pin : v[4] === i - 1;
        return choice(
          35 + i,
          g(
            40 + 80 * i,
            363,
            soft(-36, -26, 72, 52, on ? '#ffe1a5' : ivory, on ? R : L, 9, on ? 2.5 : 1.3) +
              (i === 0
                ? c(0, 0, 15, Y, oak) + pen(0, 7, '+', 21)
                : pen(0, 7, ['', '①', '① ⤢ ②', '① ↔ ②', '↔ / ↕'][i], 17, on ? R : J)),
          ),
          [T('chapter'), '1', '1 ↘ 2', '1 ↔ 2', T('tide')][i],
        );
      }),
  };
  finish({
    creator,
    describe: (n) => (n === -99 ? '×' : String(-n)),
    draw: paint,
    tutorial: () =>
      loop(9, (i) => tile(49 + (i % 3) * 40, 29 + Math.floor(i / 3) * 40, i < 5, 0.73)) +
      arr(198, 69, 0, J, 1.35) +
      loop(9, (i) => tile(265 + (i % 3) * 41, 29 + Math.floor(i / 3) * 40, true, 0.75)),
    select: (s, m, a) =>
      typeof m === 'number'
        ? { selected: m }
        : m === 'apply' && a != null && rules.moves(s).includes(a)
          ? { move: a }
          : { selected: null },
    animate: (s, u, m) =>
      s.twin && rules.cast(s.k, m, s.locks, s.twin).mid
        ? [
            { m, half: true, ms: 260 },
            { m, ms: 180 },
          ]
        : [{ m, ms: 190 }],
    result: (s) =>
      T(s.end === 1 ? 'passed' : 'retryNote') + ' · ' + T('step') + ' ' + s.steps + ' / ★ ' + s.par,
  });
})();

