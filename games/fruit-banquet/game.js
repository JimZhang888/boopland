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

  const plate = (x, y, k, z = 1, col = W) =>
    g(
      x,
      y,
      shade(0, 24, 28) +
        c(0, 1, 26, col, '#b68f60', 1.4) +
        c(0, 0, 21, '#fff7e4', '#d3ac7e', 1.35) +
        fruit(0, 0, k, 1.04) +
        li('M-10 -3l3 -2', W, 2.3),
      z,
    );
  const tableCols = ['#add7d4', '#f1b3a2', '#ebce7a'];

  const target = (x, y, n) => star(x, y, 0.65) + pen(x + 26, y + 6, n, 18, J);
  const pageNote = (v, x = 200, y = 23) => pen(x, y, v, 17, J);
  const fxLine = (x1, y1, x2, y2) => inert(li('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, rose, 4));
  const finish = (view) => Ink.mount(rules, { describe: (n) => (n === -99 ? '×' : String(n)), ...view });
  const seats = ['A', 'B', 'C'];
  // A sweep fills only vacant seats at the current table. Each seat still has its own undo step.
  const stage = document.getElementById('stage');
  let sweep = null,
    painting = false,
    boardState = null,
    active = 0,
    suppress = false;
  stage.style.touchAction = 'none';
  function sweepSeat(n) {
    if (!boardState || boardState.duel || boardState.end || boardState.d[n] !== -1 || active !== sweep.table)
      return;
    if (boardState.d.filter((t) => t === active).length === 5) return;
    const element = stage.querySelector('[data-choice="' + n + '"]');
    if (!element) return;
    painting = true;
    try {
      element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    } finally {
      painting = false;
    }
  }
  stage.addEventListener('pointerdown', (e) => {
    suppress = false;
    const el = e.target.closest('[data-choice]');
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      !el ||
      +el.dataset.choice >= 15 ||
      !boardState ||
      boardState.duel ||
      boardState.end ||
      stage.getAttribute('aria-busy') === 'true'
    )
      return;
    const n = +el.dataset.choice;
    if (boardState.d[n] !== -1) return;
    const mat = el.ownerSVGElement.getScreenCTM().inverse();
    const loc = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(mat);
    sweep = { id: e.pointerId, table: active, loc, last: loc(e), n };
  });
  stage.addEventListener('pointermove', (e) => {
    if (!sweep || sweep.id !== e.pointerId) return;
    const p = sweep.loc(e),
      u = sweep.last,
      dist = Math.hypot(u.x - p.x, u.y - p.y);
    if (!suppress) {
      if (dist < 9) return;
      stage.setPointerCapture(e.pointerId);
      suppress = true;
      sweepSeat(sweep.n);
    }
    const steps = Math.ceil(dist / 15);
    for (let j = 1; j <= steps; j++) {
      let x = Math.round((u.x + ((p.x - u.x) * j) / steps - 44) / 78),
        y = Math.round((u.y + ((p.y - u.y) * j) / steps - 147) / 78);
      if (x >= 0 && x < 5 && y >= 0 && y < 3) sweepSeat(x + 5 * y);
    }
    sweep.last = p;
  });
  for (let type of ['pointerup', 'pointercancel'])
    window.addEventListener(
      type,
      (e) => {
        if (sweep?.id === e.pointerId) sweep = null;
      },
      true,
    );
  stage.addEventListener(
    'click',
    (e) => {
      if (suppress && !painting && e.detail) {
        e.stopImmediatePropagation();
        suppress = false;
      }
    },
    true,
  );
  const draw = (s, { selected, tool, focus, fx, auto }) => {
    if (fx) s = fx.state;
    const ring = selected?.ring;
    // Show votes and table links on the tentative layout. Touches still
    // select from the original tables until the player confirms.
    const before = s;
    if (ring?.length === 3) s = rules.apply(s, rules.cycleCode(ring));
    const swap = selected?.swap,
      a = ring ? -1 : swap != null ? s.d[swap] : (selected ?? s.f),
      { win, score, v, actual } = rules.stats(s),
      full = !s.d.includes(-1),
      duel = s.duel;
    if (!fx && typeof auto === 'boolean') {
      boardState = s;
      active = a;
    }
    let art = flat(v, (obj, i) => {
      let active = a === i && !s.end;
      let card = g(
        69 + 131 * i,
        50,
        soft(-61, -44, 122, 88, tableCols[i], active ? J : stone, 12, active ? 3.7 : 1.5) +
          (active ? stitch(-56, -39, 112, 78, K) : '') +
          pen(-36, -11, seats[i], 22) +
          pen(obj.n === 5 ? 0 : 16, -12, obj.n + '/5', 19) +
          (obj.winner >= 0
            ? fruit(-27, 16, obj.winner, 0.81) + pen(10, 24, obj.score, 20)
            : loop(3, (j) => fruit(-45 + 33 * j, 16, j, 0.49) + pen(-28 + 33 * j, 21, obj.vote[j], 15))) +
          (obj.n === 5 ? (obj.ok && obj.winner !== -1 ? Ink.tick : Ink.cross)(39, -18, 0.86) : ''),
      );
      return duel ? card : choice(50 + i, card, seats[i]);
    });
    let moves = duel ? rules.moves(s) : [];
    art += loop(15, (i) => {
      const x = 44 + (i % 5) * 78,
        y = 147 + Math.floor(i / 5) * 78,
        f = s.d[i],
        cl = tableCols[f],
        ok = duel ? moves.includes(i) : true;
      const body = g(
        x,
        y,
        soft(-37, -37, 74, 74, cl || ivory, duel && ok ? J : stone, 13, duel && ok ? 2.7 : 1.2) +
          (swap === i ? stitch(-32, -32, 64, 64, K) + c(0, 0, 29, '#ffdfa8', K, 2) : '') +
          plate(0, 0, actual[i], 1.03) +
          (s.k[i] !== actual[i] ? g(-24, -22, c(0, 0, 12, ivory, J, 1.5) + fruit(0, 0, s.k[i], 0.5)) : '') +
          (s.stars.includes(i) ? star(-24, -23, 0.64) : '') +
          (cl ? c(24, 24, 12, cl) + pen(24, 30, seats[f], 16) : '') +
          (duel && ok ? dot(26, -25, 4, J) : '') +
          (ring?.includes(i) ? g(21, -21, c(0, 0, 13, tableCols[before.d[i]], K, 2.3) +
            pen(0, 5, 1 + ring.indexOf(i), 16, K)) : ''),
      );
      return ok ? choice(i, body, i + 1) : body;
    });
    art += inert(
      flat(s.arrows, ([i, j]) => {
        const dx = (j % 5) - (i % 5),
          dy = Math.floor(j / 5) - Math.floor(i / 5);
        const active = s.d[i] >= 0 && s.d[i] === s.d[j],
          x = 44 + (i % 5) * 78 + dx * 34,
          y = 147 + Math.floor(i / 5) * 78 + dy * 34;
        return g(
          x,
          y,
          c(0, 0, 13, active ? J : ivory, active ? W : R, 1.6) +
            arr(0, 0, (Math.atan2(dy, dx) * 180) / Math.PI, active ? W : R, 0.63),
        );
      }),
    );
    if (duel) art += pageNote(T('turn') + ' · ' + T(s.f ? 'red' : 'green') + '  ' + seats[s.f], 200, 378);
    else
      art +=
        q(55, 351, 290, 39, '#f7ead0', 14, L) +
        pen(130, 377, T('total') + '  ' + score, 18, J) +
        target(267, 370, s.par);
    const msg =
      ring ? T('cycleRule') : swap != null
        ? T('swap')
        : !full
          ? T(s.arrows.length ? 'trialTip' : 'quick')
          : win
            ? T('ready')
            : v.some((o) => !o.ok)
              ? T('split')
              : T('vote');
    return {
      art,
      h: 400,
      buttons: duel
        ? ''
        : ring
          ? tool('abort', T('close')) + tool('flip', '↔', '', ring.length < 3) +
            tool('commitCycle', T('confirm'), 'strong', ring.length < 3)
        : full
          ? tool('cycle', T('cycle')) + tool(45, T('finish'), win ? 'strong' : '')
          : seats.map((v, j) => tool(50 + j, v, a === j ? 'strong' : '')).join(''),
      note: duel ? T('duel') : msg,
      count: duel
        ? seats[s.f] + ' · ' + T(s.f ? 'red' : 'green')
        : T('left') + ' ' + s.d.filter((x) => x === -1).length,
    };
  };
  const creator = {
    control(a, key, label) {
      return [label('tile') + ' ' + (+key + 1) + ' · ' + label('fruit', a[key])];
    },
    metric: 'points',
    height: 245,
    open(code, strict) {
      if (/^D[012]{15}$/.test(code)) return [...code.slice(1)].map(Number);
      if (!strict) return book[0][0].slice();
    },
    code: (a) => 'D' + a.join(''),
    decode: (code) => {
      let a = [...code.slice(1)].map(Number);
      return [a, [], rules.choices(a, [])[0].score];
    },
    toggle: (a, i) => {
      a[i] = (a[i] + 1) % 3;
    },
    check: (a) => rules.choices(a, [])[0]?.score || 0,
    draw: (a) =>
      loop(15, (i) => choice(i, plate(43 + (i % 5) * 78, 43 + Math.floor(i / 5) * 78, a[i], 1.29))),
  };
  finish({
    describe: (n) => (n < 0 ? '×' : String(n)),
    creator,
    draw,
    guide: (m, s) => (m === 45 ? [m] : [m % 15, 50 + Math.floor(m / 15)]),
    select(s, m, a) {
      if (s.duel || m === 45) return { move: m };
      if (m === 'cycle') return { selected: { ring: [] } };
      if (a?.ring) {
        const ring = a.ring.slice();
        if (m === 'abort') return { selected: null };
        if (m === 'commitCycle' && ring.length === 3) return { move: rules.cycleCode(ring) };
        if (m === 'flip' && ring.length === 3) [ring[1], ring[2]] = [ring[2], ring[1]];
        if (typeof m === 'number' && m < 15) {
          const j = ring.findIndex(i => s.d[i] === s.d[m]);
          if (j < 0) ring.push(m);
          else if (ring[j] === m) ring.splice(j, 1);
          else ring[j] = m;
        }
        return { selected: { ring } };
      }
      if (m >= 50) return { selected: m - 50 };
      if (!s.d.includes(-1) && typeof a !== 'number') {
        if (a?.swap == null) return { selected: { swap: m } };
        const i = a.swap;
        if (i === m) return { move: m + 15 * s.d[m] };
        if (s.d[i] === s.d[m]) return { selected: { swap: m } };
        return { move: 60 + Math.min(i, m) * 15 + Math.max(i, m) };
      }
      let f = a ?? s.f;
      if (s.d[m] >= 0 && s.d[m] !== f && s.d.filter((n) => n === f).length === 5) f = s.d[m];
      return { move: m + 15 * f };
    },
    value: (s) => rules.stats(s).score,
    animate: (s, u, m) => (m === 45 || painting ? [] : [{ state: u, ms: m >= 60 ? 165 : 80 }]),
    tutorial: () =>
      loop(5, (i) => plate(58 + 71 * i, 42, i < 3 ? 1 : i - 3, 1.03)) +
      arr(200, 80, 90, J, 0.67) +
      fruit(200, 119, 1, 1.02),
    result: (s) => {
      let v = rules.stats(s);
      return s.duel
        ? 'A   ' + v.v[0].score + '   /   B   ' + v.v[1].score
        : s.end === 1
          ? T('total') + ' ' + v.score + ' / ★ ' + s.par
          : T('retryNote');
    },
  });
})();

