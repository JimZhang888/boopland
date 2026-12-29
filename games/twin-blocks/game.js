Folio({
  art: 'star', icon: 'star', h: 669, drag: true,
  accepts(data, level, { list, index }) {
    const size = level.f.length ** 2;
    return list(data.heights, (v) => index(v, 5)) && data.heights.length === size &&
      list(data.history, (p) => index(p?.[0], size) && index(p[1], 5)) &&
      Number.isInteger(data.turn) && index(data.selected + 1, size + 1) && Math.abs(data.sign) === 1;
  },
}, (F, l, index, data) => {
  const {
    c,
    t,
    ink,
    green,
    rust,
    paper,
    line,
    box,
    circle,
    poly,
    stroke,
    text,
    mix,
    burst,
    stats,
    tools,
    say,
    best,
    finish,
    draw,
    ended,
    review,
    reduce,
  } = F;
  const R = Rules;

  const n = l.f.length,
    blue = '#447898',
    orange = '#b46131',
    width = 276 / n,
    xy = (i) => [308 + width * ((i % n) + 0.5), 376 + width * (Math.floor(i / n) + 0.5)];
  let zoom = false,
    faces = [],
    grip,
    from = 0;
  const limit = (i) => Math.min(l.f[i % n], l.s[Math.floor(i / n)]);
  const sameLine = (i) =>
    selected >= 0 && (selected % n === i % n || Math.floor(selected / n) === Math.floor(i / n));
  let section = -1, draft;
  const visible = (i, focus = draft?.source ?? section) =>
    focus < 0 || focus === i % n || focus === n + Math.floor(i / n);
  const gridIndex = (p) => h.findIndex((_, i) => xy(i).every((a, k) => Math.abs(a - p[k]) < width * 0.5));
  function outline([x, y]) {
    if (zoom || y < 48 || y > 317) return -1;
    const base = x >= 300 ? 310 : 20;
    if (x < base || x >= base + 268) return -1;
    return Math.floor((x - base) * n / 268) + (base === 310 ? n : 0);
  }
  function inspect(source) {
    section = source === section ? -1 : source;
    notice = section < 0 ? '' : 'cross';
    tip = -1;
    zoom = false;
  }
  function aim(p) {
    const dest = outline(p), src = draft.source;
    const crossed = dest >= 0 && (src < n) !== (dest < n);
    const cell = crossed ? Math.min(src, dest) + (Math.max(src, dest) - n) * n : gridIndex(p);
    draft.p = p;
    draft.dest = dest;
    draft.cell = cell;
    draft.plan = cell >= 0 ? R.plan(l, h, src, cell) : null;
  }
  function hitFace(p) {
    // Evaluate in reverse paint order so an occluded square cannot steal a tap.
    for (let j = faces.length - 1; j >= 0; j--) {
      let [i, points] = faces[j];
      let side = points.map(([x, y], k) => {
        let q = points[(k + 1) % points.length];
        return (q[0] - x) * (p[1] - y) - (q[1] - y) * (p[0] - x);
      });
      if (side.every((v) => v >= 0) || side.every((v) => v <= 0)) return i;
    }
    return -1;
  }
  function rotate(d) {
    from = angle;
    turn += d;
    phase = reduce.matches ? 1 : 0;
    if (phase) angle = (turn * Math.PI) / 2;
  }
  let {
      heights: h,
      turn,
      history,
      sign,
      selected,
    } = data || { heights: Array(n * n).fill(0), turn: 0, history: [], sign: 1, selected: -1 },
    tip = -1,
    notice = '',
    phase = 1,
    angle = (turn * Math.PI) / 2;
  let cursor = Math.max(0, selected);
  const minimum = R.solve(l).best;
  const measure = () => R.measure(l, h);
  function profile(arr, actual, k) {
    let col = k ? orange : blue,
      base = k ? 310 : 20,
      u = 268 / n;
    text(t(k ? 'side' : 'front'), base + 135, 28, 26, col, 265);
    arr.forEach((v, i) => {
      let x = base + i * u + 4,
        a = actual[i],
        target = selected >= 0 && (k ? Math.floor(selected / n) : selected % n) === i;
      const id = i + k * n;
      if (id === (draft?.source ?? section) || id === draft?.dest)
        box(x - 1, 53, u - 5, 262, k ? '#ffe8c6' : '#dfedf2', col, 9, 3);
      else if (target) box(x, 57, u - 6, 206, k ? '#ffe8c6' : '#dfedf2', null, 9);
      for (let j = 0; j < a; j++)
        box(x + 4, 229 - (j + 1) * 42, u - 16, 40, j >= v ? '#d88466' : k ? '#f4c48a' : '#a4c7d8', col, 4);
      box(x, 229 - v * 42, u - 7, v * 42, null, col, 5, 3, [7, 6]);
      text(v, x + u / 2 - 3, 255, 26, col);
      text(k ? i + 1 : String.fromCharCode(65 + i), x + u / 2 - 3, 298, 25, a === v ? green : ink);
      if (a === v) text('✓', x + u / 2 - 3, 205 - v * 42, 22, green);
    });
  }
  function model() {
    faces = [];
    let rad = angle + Math.PI / 4,
      cell = 180 / n,
      dx = Math.cos(rad),
      dy = Math.sin(rad);
    function proj(x, y, z) {
      x -= n / 2;
      y -= n / 2;
      return [143 + cell * (dx * x - dy * y), 561 + cell * 0.51 * (dy * x + dx * y) - z * 27.5];
    }
    let order = h
      .map((v, i) => ({ x: i % n, y: Math.floor(i / n), i, v }))
      .sort((a, b) => (a.x - b.x) * dy + (a.y - b.y) * dx);
    for (let { x, y, i, v } of order) {
      let square = (z) =>
        [
          [x, y],
          [x + 1, y],
          [x + 1, y + 1],
          [x, y + 1],
        ].map((a) => proj(...a, z));
      if (!visible(i)) {
        poly(square(0), null, '#ad9a7b77', 1.3, [5, 3]);
        continue;
      }
      faces.push([i, square(0)]);
      poly(
        square(0),
        l.block.includes(i) ? '#a69b89' : selected === i ? '#ffe08d' : sameLine(i) ? '#deeadb' : '#ede8d3',
        '#ad9a7b',
        1.7,
      );
      for (let z = 1; z <= v; z++) {
        let a = square(z),
          b = square(z - 1);
        for (let j = 0; j < 4; j++) {
          let k = (j + 1) % 4;
          if (a[j][0] < a[k][0]) continue;
          faces.push([i, [a[j], a[k], b[k], b[j]]]);
          poly(
            [a[j], a[k], b[k], b[j]],
            z > limit(i) ? '#dc8165' : j % 2 ? '#c98852' : '#eaae70',
            '#895536',
            1.5,
          );
          stroke(
            [
              [mix(a[j][0], b[j][0], 0.27), a[j][1] + 7],
              [mix(a[j][0], a[k][0], 0.56), mix(a[j][1], a[k][1], 0.56) + 7],
            ],
            '#f8d6a783',
            1.6,
          );
        }
        faces.push([i, a]);
        poly(
          a,
          z > limit(i) ? '#ffb39d' : i === selected ? '#ffe18b' : '#ffe1ac',
          i === selected ? green : '#925932',
          i === selected ? 3 : 1.8,
        );
        if (z === v) text(v, ...proj(x + 0.5, y + 0.5, v), 18, v > limit(i) ? rust : ink);
      }
    }
    for (let i = 0; i < n; i++) {
      let q = proj(i + 0.5, dx > 0 ? n + 0.33 : -0.33, 0),
        r = proj(dy > 0 ? n + 0.33 : -0.33, i + 0.5, 0);
      text(String.fromCharCode(65 + i), q[0], q[1] + 9, 19, blue);
      text(i + 1, r[0], r[1] + 9, 19, orange);
    }
  }
  // Follow the front edge of the model as a horizontal drag turns it.
  const rotationCue = new Path2D(
    'M213 356 C218 388 174 387 178 359 M169 371 L178 359 L189 369 ' +
    'M231 356 C226 388 270 387 266 359 M275 371 L266 359 L255 369',
  );
  function paint() {
    let m = measure();
    profile(l.f, m.f, 0);
    profile(l.s, m.s, 1);
    stroke(
      [
        [20, 328],
        [580, 328],
      ],
      line,
      2,
      [6, 7],
    );
    model();
    box(10, 341, 80, 61, paper, line, 12);
    circle(45, 368, 17, null, green, 4);
    stroke(
      [
        [58, 382],
        [72, 396],
      ],
      green,
      6,
    );
    text(zoom ? '−' : '+', 45, 368, 25, green);
    text(sign > 0 ? '+1' : '−1', 129, 366, 28, sign > 0 ? green : rust);
    if (selected >= 0) {
      text(String.fromCharCode(65 + (selected % n)) + (1 + Math.floor(selected / n)), 225, 356, 23, ink);
      text(h[selected] + ' / ' + limit(selected), 225, 383, 23, h[selected] > limit(selected) ? rust : green);
    } else F.path(rotationCue, null, ink, 4.5);
    c.save();
    if (zoom) {
      box(115, 183, 472, 479, '#fff8e9', green, 21, 3);
      c.translate(-292, -282);
      c.scale(1.48, 1.42);
    }
    for (let j = 0; j < n; j++) {
      text(String.fromCharCode(65 + j), xy(j)[0], 356, 23, blue);
      text(j + 1, 294, xy(j * n)[1], 22, orange);
    }
    h.forEach((v, i) => {
      let [x, y] = xy(i),
        b = width * 0.45,
        stop = l.block.includes(i);
      box(
        x - b,
        y - b,
        2 * b,
        2 * b,
        stop
          ? '#ded6c7'
          : v > limit(i)
            ? '#ffdfd4'
            : v
              ? '#f7d8a3'
              : sameLine(i)
                ? selected % n === i % n
                  ? '#e1eff4'
                  : '#ffe8ca'
                : paper,
        selected === i ? green : line,
        11,
        selected === i ? 4 : 1.7,
      );
      if (stop) {
        for (let k = -1; k <= 1; k++)
          stroke(
            [
              [x - b * 0.62, y + (k + 0.38) * b * 0.47],
              [x + b * 0.62, y + (k - 0.38) * b * 0.47],
            ],
            '#918477',
            3,
          );
      } else text(v || '·', x, y, 36, v > Math.min(l.f[i % n], l.s[Math.floor(i / n)]) ? rust : ink);
      if (!visible(i)) box(x - b, y - b, 2 * b, 2 * b, '#fff9e9aa', null, 11);
      else if (draft || section >= 0) box(x - b, y - b, 2 * b, 2 * b, null,
        (draft?.source ?? section) < n ? blue : orange, 11, 3);
      if (i === draft?.cell) {
        const bad = draft.plan.error;
        box(x - b, y - b, 2 * b, 2 * b, bad ? '#ffe4da' : '#deeadb', bad ? rust : green, 11, 3);
        text(bad ? '×' : '+' + draft.plan.cost, x, y, 32, bad ? rust : green);
      }
      if (tip === i) circle(x, y, b - 3, null, '#d68d18', 5);
    });
    F.mark(xy(cursor), width * 0.86);
    c.restore();
    if (draft && draft.p) {
      const color = draft.plan?.error ? rust : green;
      stroke([draft.from, draft.p], color, 4, [8, 6]);
      circle(...draft.from, 6, color);
      circle(...draft.p, 14, paper, color, 4);
    }
  }
  function build(plan) {
    if (plan.error) { notice = plan.error; return; }
    const { cell, height, cost } = plan;
    selected = cursor = cell;
    tip = section = -1;
    notice = '';
    if (cost) commit(cell, height, xy(cell));
  }
  function up(p) {
    if (draft) {
      aim(p);
      const { source, dest, plan } = draft;
      draft = null;
      if (dest === source) inspect(source);
      else if (plan) build(plan);
      return;
    }
    const start = grip;
    grip = null;
    if (start?.dragged) {
      rotate(Math.abs(p[0] - start.x) < 42 ? 0 : p[0] > start.x ? -1 : 1);
      return;
    }
    if (!start && p[0] < 104 && p[1] > 315 && p[1] < 412) {
      zoom = !zoom;
      return;
    }
    if (zoom) p = [(p[0] + 292) / 1.48, (p[1] + 282) / 1.42];
    if (ended()) return;
    let i = start
      ? hitFace(p)
      : gridIndex(p);
    if (i < 0 || (start && start.i !== i)) return;
    if (l.block.includes(i)) {
      notice = 'blocked';
      return;
    }
    selected = cursor = i;
    if (!visible(i)) section = -1;
    tip = -1;
    notice = '';
    if (sign > 0 && measure().total === l.limit) {
      notice = 'full';
      return;
    }
    if (h[i] + sign < 0 || h[i] + sign > 4) return;
    commit(i, h[i] + sign, start ? p : xy(i));
  }
  function commit(i, height, q) {
    history.push([i, h[i]]);
    h[i] = height;
    burst(...(zoom ? [q[0] * 1.48 - 292, q[1] * 1.42 - 282] : q));
    if (measure().match) {
      section = -1;
      zoom = false;
      finish(true, measure().total);
    }
  }
  function hint() {
    section = -1;
    let { answer } = R.solve(l, h);
    tip = h.findIndex((v, i) => v > answer[i]);
    sign = tip >= 0 ? -1 : 1;
    if (sign === 1) tip = h.findIndex((v, i) => v < answer[i]);
    if (tip >= 0) cursor = tip;
    notice = sign > 0 ? 'more' : 'fix';
  }
  function ui() {
    let m = measure();
    stats(['blocks', m.total + ' / ' + l.limit], ['best', best()?.value ?? '–'], ['minimum', minimum]);
    say(
      ended()
        ? 'won'
        : notice ||
            (h.some((v, i) => v > Math.min(l.f[i % n], l.s[Math.floor(i / n)]))
              ? 'over'
              : m.total === l.limit
                ? 'full'
                : 'intro'),
    );
    tools(
      [
        sign > 0 ? 'minus' : 'add',
        () => {
          sign = -sign;
          notice = '';
          tip = -1;
        },
        'prime',
      ],
      [
        'turn',
        () => {
          rotate(1);
        },
      ],
      [
        'undo',
        () => {
          let [i, v] = history.pop();
          h[i] = v;
          review();
          section = -1;
          tip = -1;
          selected = cursor = i;
          notice = '';
        },
        '',
        !history.length,
      ],
      !ended() && ['hint', hint],
    );
  }
  return {
    keys: [
      ['← ↑ ↓ →', 'chooseKey'], ['Enter', 'confirmKey'],
      ['F', 'front'], ['S', 'side'], ['B', 'buildStack'],
      ['+ / −', 'add', 'minus'], ['R', 'turn'], ['M', 'zoomKey'],
    ],
    key(code, { confirm }) {
      if (code === 'KeyR') rotate(1);
      else if (code === 'KeyM') zoom = !zoom;
      else if (code === 'Escape') { zoom = false; section = -1; notice = ''; }
      else if (ended()) return;
      else if (code === 'KeyF') inspect(cursor % n);
      else if (code === 'KeyS') inspect(n + Math.floor(cursor / n));
      else if (code === 'KeyB') {
        const x = cursor % n, y = Math.floor(cursor / n);
        const src = section >= 0 ? section : l.f[x] <= l.s[y] ? x : n + y;
        build(R.plan(l, h, src, cursor));
      }
      else if (F.direction(code)) cursor = F.choose(code, cursor, n, n);
      else if (['NumpadAdd', 'Equal', 'NumpadSubtract', 'Minus'].includes(code)) {
        sign = code === 'Equal' || code === 'NumpadAdd' ? 1 : -1;
        notice = '';
        tip = -1;
      } else if (confirm) {
        const p = xy(cursor);
        up(zoom ? [p[0] * 1.48 - 292, p[1] * 1.42 - 282] : p);
      } else return false;
      return true;
    },
    inProgress: () => history.length || turn || sign !== 1 || selected >= 0,
    save: () => ({ heights: h, history, turn, sign, selected }),
    draw: paint,
    down(p) {
      const source = outline(p);
      if (source >= 0 && !ended()) {
        draft = { source, from: p };
        notice = '';
        say('cross');
        return;
      }
      if (!zoom && p[0] < 284 && p[1] > 330 && !(p[0] < 104 && p[1] < 412)) {
        grip = { x: p[0], i: hitFace(p), base: angle, dragged: false };
      }
    },
    drag(p) {
      if (draft) aim(p);
      if (grip && (grip.dragged || Math.abs(p[0] - grip.x) > 15)) {
        phase = 1;
        grip.dragged = true;
        angle = grip.base - (F.clamp((p[0] - grip.x) / 112, -1, 1) * Math.PI) / 2;
      }
    },
    cancel() {
      draft = null;
      if (grip) {
        grip = null;
        rotate(0);
      }
    },
    ui,
    up,
    moving: () => phase < 1,
    tick: (d) => {
      phase = Math.min(1, phase + 3 * d);
      if (!grip?.dragged) angle = mix(from, (turn * Math.PI) / 2, 1 - (1 - phase) ** 3);
    },
    result: () => t('blocks') + ' ' + measure().total + ' · ' + t('minimum') + ' ' + minimum,
  };
});
