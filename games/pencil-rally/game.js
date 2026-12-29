Folio({
  art: 'auto pencil', icon: 'auto', h: 734, drag: true,
  accepts(route, level, { list, point }) {
    return list(route, (p) => point(p) && p.length >= 4) &&
      route.length > 0 && route[0][1] === level[0];
  },
}, (F, l, index, data) => {
  const {
    c,
    t,
    ink,
    green,
    gold,
    paper,
    line,
    box,
    circle,
    stroke,
    pic,
    shadow,
    text,
    local,
    dist,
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

  let route = data || [R.start(l)],
    par = R.solve(l).length,
    plan = null,
    probe = null,
    tip = null,
    elapsed = 1;
  const last = () => plan?.at(-1) || route.at(-1),
    options = () => R.moves(l, last()),
    xy = ([x, y]) => [46 + 46 * x, 57 + y * 46];
  const pad = (i) => [367 + (i % 3) * 82, 526 + Math.floor(i / 3) * 80];
  function candidate(p) {
    if (ended() || plan?.length === 3 || last()[0] === 11) return;
    if (p[0] > 325 && p[1] > 485) {
      let i = [0, 1, 2, 3, 4, 5, 6, 7, 8].find((j) =>
        pad(j).every((v, k) => Math.abs(v - p[k]) <= (k ? 40 : 41)),
      );
      if (i != null) return i;
    }
    // Keep a small amount of finger drift from switching adjacent targets.
    if (probe?.move && dist(p, xy(probe.move)) < 27) return probe.i;
    return options()
      .sort((a, b) => dist(p, xy(a)) - dist(p, xy(b)))
      .find((a) => dist(p, xy(a)) < 31)?.[4];
  }
  function preview(p) {
    let i = candidate(p);
    if (i === probe?.i) return;
    if (i == null) {
      probe = null;
      ui();
      return;
    }
    elapsed = 1;
    const { move, hit } = R.trace(l, last(), i);
    probe = { i, move, hit, after: move ? R.moves(l, move) : [] };
    if (hit) say('blockedPath', 'warn');
    else if (move) say(move[0] < 11 && !probe.after.length ? 'trap' : 'nextDots');
    else ui();
  }
  function pick(i) {
    probe = null;
    if (ended() || i == null || plan?.length === 3) return;
    const m = R.trace(l, last(), i).move;
    if (!m) return;
    if (plan) plan.push(m);
    else drive([m]);
  }
  function sketch() {
    plan = [];
    probe = tip = null;
    elapsed = 1;
  }
  function discard() {
    plan = probe = null;
  }
  function drive(moves) {
    if (!moves.length) return;
    route.push(...moves);
    discard();
    tip = null;
    elapsed = reduce.matches ? 1 : 0;
    burst(...xy(last()));
    if (last()[0] === 11) finish(true, route.length - 1, route);
  }
  function hint() {
    probe = null;
    let v = R.solve(l, last());
    tip = v?.[0] || false;
  }
  function ui() {
    let [x, y, u, v] = last(),
      opts = options();
    stats(['steps', plan?.length ? (route.length - 1) + '+' + plan.length : route.length - 1], ['goal', par], ['best', best()?.value ?? '–']);
    if (ended()) say('won', 'good');
    else if (probe?.hit) say('blockedPath', 'warn');
    else if (probe?.move) say(probe.move[0] < 11 && !probe.after.length ? 'trap' : 'nextDots');
    else if (plan && (x === 11 || plan.length === 3 && opts.length)) say('planReady', 'good');
    else if (tip === false || !opts.length) say('stuck', 'warn');
    else if (plan) say('plot', '', { n: plan.length });
    else
      say(
        tip
          ? 'more'
          : route.length === 1 && best()
            ? 'ghost'
            : u && !opts.some((a) => a[4] === 4)
              ? 'brake'
              : 'intro',
      );
    if (plan) {
      tools(
        ['undo', () => { plan.pop(); probe = null; }, '', !plan.length],
        ['erase', discard],
        ['drive', () => drive(plan), 'prime', !plan.length],
      );
      return;
    }
    tools(
      [
        'undo',
        () => {
          route.pop();
          review();
          probe = tip = null;
          elapsed = 1;
        },
        '',
        route.length === 1,
      ],
      !ended() && ['hint', hint],
      !ended() && ['sketch', sketch],
    );
  }
  function drawBoard() {
    let [x, y, u, v] = last(),
      a = xy(last()),
      opts = options();
    box(9, 11, 582, 459, '#f9efd9', '#cab997', 25);
    for (let j = 0; j < 2; j++)
      for (let k = 0; k <= (j ? 8 : 11); k++)
        stroke(j ? [xy([0, k]), xy([11, k])] : [xy([k, 0]), xy([k, 8])], '#d8ccb6', 1.35);
    let sy = xy([0, l[1]])[1] - 14,
      ey = xy([0, l[2]])[1] + 14;
    for (let Y = sy, i = 0; Y < ey; Y += 10, i++)
      for (let k = 0; k < 2; k++)
        box(542 + k * 10, Y, 10, Math.min(10, ey - Y), (i + k) % 2 ? paper : ink, null, 0);
    for (let [q, lo, hi] of l.slice(3)) {
      for (let [f, b] of [
        [-0.62, lo],
        [hi, 8.62],
      ])
        if (f < b) {
          let [X, Y] = xy([q, f]),
            h = (b - f) * 46;
          box(X - 6, Y, 14, h, '#b96c42', '#844b34', 6);
          for (let j = 9; j < h - 4; j += 20)
            stroke(
              [
                [X - 4, Y + j + 3],
                [X + 6, Y + j - 4],
              ],
              '#ffdea1',
              6,
            );
          circle(X, Y + (lo === b ? h : 0), 6, '#e99a50', ink);
        }
    }
    if (best()?.extra) stroke(best().extra.map(xy), '#5591b7', 4, [8, 7]);
    let trailer = route.map(xy),
      pos = a;
    if (elapsed < 1) {
      pos = a.map((z, i) => mix(trailer.at(-2)[i], z, 1 - (1 - elapsed) ** 3));
      trailer[trailer.length - 1] = pos;
    }
    stroke(trailer, '#af5c44', 5);
    for (let p of trailer) circle(...p, 5, ink);
    if (plan?.length) {
      const path = [route.at(-1), ...plan].map(xy);
      stroke(path, '#276c8c', 5, [9, 5]);
      for (const point of path) circle(...point, 7, paper, '#276c8c', 3);
      pos = a;
    }
    if (!ended() && x < 11 && (u || v)) {
      c.save();
      c.beginPath();
      c.rect(10, 10, 580, 457);
      c.clip();
      stroke([a, xy([x + u, y + v])], green, 3, [6, 7]);
      c.restore();
    }
    if (plan?.length === 3) opts = [];
    for (let q of opts) {
      let pt = xy(q);
      circle(...pt, 16, '#b5d9ac', green, 2.6);
      circle(...pt, 6, green);
      if (q[4] === 4) circle(...pt, 21, null, green, 2, [4, 6]);
    }
    if (probe?.move) {
      const dest = xy(probe.move);
      stroke([a, dest], '#377fa0', 5, [10, 4]);
      circle(...dest, 22, null, '#347d9f', 4);
      for (let q of probe.after) circle(...xy(q), 9, '#84c6df', '#286686', 3);
    }
    local(...pos, Math.atan2(v, u), () => {
      shadow(0, 9, 24, 12);
      pic('auto', 0, 0, 52);
    });
    if (opts.some((q) => !q[2] && !q[3])) circle(...a, 24, null, green, 4);
    if (tip) circle(...xy(tip), 22, null, '#e99820', 6);
    if (probe?.hit) {
      const [px, py] = xy(probe.hit);
      stroke([a, [px, py]], F.rust, 5, [6, 6]);
      circle(px, py, 17, paper, F.rust, 3);
      text('×', px, py, 33, F.rust);
    }
    if (probe?.move) {
      u = probe.move[2];
      v = probe.move[3];
    }
    pic('pencil', 75, 573, 99);
    if (plan) text(plan.length + ' / 3', 75, 673, 33, '#276c8c');
    text(t('speed'), 209, 534, 29, ink, 122);
    text('→ ' + u + '   ' + (v <= 0 ? '↑ ' : '↓ ') + Math.abs(v), 208, 604, 41, green);
    for (let j = 0; j < 9; j++) {
      let pt = pad(j);
      let go = opts.some((m) => m[4] === j);
      box(
        pt[0] - 37,
        pt[1] - 36,
        74,
        72,
        probe?.i === j ? (go ? '#b5dfef' : '#f5cec1') : go ? '#d5e6c9' : '#eae5d8',
        tip && tip[4] === j ? gold : go ? green : line,
        18,
        tip && tip[4] === j ? 6 : 2,
      );
      text('↖↑↗←●→↙↓↘'[j], ...pt, 35, go ? green : '#b9b09f');
    }
    F.mark(pad(probe?.i ?? tip?.[4] ?? 4), 65);
  }
  return {
    keys: [['P', 'sketch', 'drive'], ['← ↑ ↓ →', 'chooseKey'], ['Enter', 'confirmKey'], ['789 / 456 / 123', 'speed']],
    key(code, { confirm, digit }) {
      if (ended()) return;
      if (code === 'KeyP') {
        if (plan) drive(plan);
        else sketch();
      } else if (digit) {
        pick([6, 7, 8, 3, 4, 5, 0, 1, 2][digit - 1]);
      } else if (F.direction(code)) {
        preview(pad(F.choose(code, probe?.i ?? 4, 3, 3)));
      } else if (confirm) {
        const i = probe?.i ?? tip?.[4];
        if (i == null) preview(pad(4));
        else pick(i);
      } else if (code === 'Escape') discard();
      else return false;
      return true;
    },
    inProgress: () => route.length > 1,
    save: () => route,
    ui,
    draw: drawBoard,
    down: preview,
    drag: preview,
    cancel() {
      probe = null;
    },
    up(p) {
      pick(candidate(p));
    },
    moving: () => elapsed < 1,
    tick: (dt) => (elapsed = Math.min(1, elapsed + dt * 5)),
    result: () => t('steps') + ' ' + (route.length - 1) + '  /  ' + par,
  };
});
