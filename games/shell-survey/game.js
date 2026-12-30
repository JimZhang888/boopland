Folio({
  art: 'shell probe spade', icon: 'shell', h: 730,
  accepts(history, level, { list, index }) {
    return list(history, (i) => index(i, level.w * level.h) && !level.rocks.includes(i));
  },
}, (F, l, index, data) => {
  const {
    c,
    t,
    ink,
    green,
    gold,
    paper,
    box,
    circle,
    stroke,
    pic,
    shadow,
    text,
    sparkle,
    burst,
    stats,
    tools,
    say,
    finish,
    draw,
    ended,
    review,
  } = F;
  const R = Rules;

  let history = data || [],
    s = R.replay(l, history),
    lens = false,
    focus = -1,
    bins = [],
    branch = null,
    tip = -1,
    tiles = Array.from({ length: l.w * l.h }, (_, i) => i);
  let cursor = 0;
  let size = 574 / l.w,
    xy = (i) => [
      300 + ((i % l.w) - (l.w - 1) / 2) * size,
      318 + (Math.floor(i / l.w) - (l.h - 1) / 2) * size,
    ];
  function project(d) {
    if (!bins[d]) return false;
    branch = branch?.distance === d ? null : { ...R.forecast(l.w, s.choices, focus, d), distance: d };
    return true;
  }
  function up(p) {
    if (ended()) return;
    if (lens && bins.length && p[1] >= 633) {
      const w = Math.min(90, 574 / bins.length);
      project(Math.floor((p[0] - 300) / w + bins.length / 2));
      return;
    }
    let i = tiles.find((j) => xy(j).every((a, k) => Math.abs(a - p[k]) <= size * 0.49));
    if (i == null || l.rocks.includes(i)) return;
    cursor = i;
    if (lens) {
      if (s.found.includes(i) && !s.probes.includes(i)) return;
      branch = null;
      focus = i;
      bins = s.probes.includes(i) ? [] : R.distribution(l.w, s.choices, i);
      return;
    }
    if (s.found.includes(i)) return;
    let dig = s.certain.includes(i);
    if (!dig && (s.probes.includes(i) || s.probes.length >= l.limit)) return;
    history.push(i);
    tip = -1;
    burst(...xy(i), dig ? gold : '#64958c');
    s = R.replay(l, history);
    if (s.found.length === l.shells.length) finish(true, s.probes.length);
    else if (s.probes.length === l.limit && !s.certain.length)
      finish(false, s.probes.length, null, null, 'out');
  }
  function hint() {
    lens = false;
    focus = -1;
    tip = R.advise({ w: l.w, h: l.h, rocks: l.rocks }, s.choices, s.probes, s.found);
    if (tip >= 0) cursor = tip;
  }
  function paint() {
    box(4, 7, 592, 622, '#f9ebce', '#d3bc8e', 28);
    for (let i of tiles) {
      let [x, y] = xy(i),
        r = size * 0.465,
        k = s.probes.indexOf(i),
        known = s.certain.includes(i),
        out = s.choices.every((a) => !a.includes(i));
      box(
        x - r,
        y - r,
        r * 2,
        r * 2,
        known ? '#fff2be' : k >= 0 ? '#d6e8db' : out ? '#f3e4c8' : '#f4d6a1',
        tip === i ? '#287ba0' : known ? '#ca8726' : '#dbbd86',
        16,
        tip === i ? 6 : 2,
      );
      if (l.rocks.includes(i)) {
        for (let j = 0; j < 3; j++) {
          let u = x + (j - 1) * r * 0.4,
            v = y + (j === 1 ? -6 : 9);
          circle(u, v, r * 0.33, '#aaa99c', '#78766e');
          stroke(
            [
              [u - 6, v - 4],
              [u, v - 8],
            ],
            '#ebe6d5',
            4,
          );
        }
        continue;
      }
      if (lens && branch && !known && k < 0 && !s.found.includes(i) && !out) {
        const n = branch.counts[i] || 0;
        const sure = n === branch.total;
        if (n) {
          circle(x, y, 0.81 * r, sure ? '#fff2be' : '#d9eff8', sure ? '#b17626' : '#397fa3', 3, [7, 5]);
          text(sure ? '◆' : n, x, y, 33, sure ? '#b17626' : '#24617f', r * 1.36);
        } else text('×', x, y, 44, '#397fa3');
      } else if (known) {
        circle(x, y, r * 0.87, null, '#db8f1a', 5);
        pic('spade', x, y, r * 1.28);
        sparkle(x + r * 0.68, y - r * 0.73);
      } else if (s.found.includes(i)) {
        shadow(x, y + r * 0.68, r * 0.6, 8);
        pic('shell', x, y, r * 1.63);
        if (k >= 0 && isFinite(s.values[k])) {
          circle(x + r * 0.64, y - r * 0.67, 19, green);
          text(s.values[k], x + r * 0.64, y - r * 0.67, 25, paper);
        }
      } else if (k >= 0) {
        if (s.changed.includes(i)) circle(x, y, r * 0.81, null, green, 3, [6, 6]);
        text(isFinite(s.values[k]) ? s.values[k] : '–', x, y, r, green);
      } else if (out) text('×', x, y, 44, '#a48d6c');
      else {
        stroke(
          [
            [x - 19, y + 1],
            [x - 9, y - 4],
            [x + 7, y + 3],
            [x + 20, y - 2],
          ],
          '#c49c63',
          3,
        );
        circle(x - 22, y - 16, 2, '#c49c63');
        circle(x + 13, y + 14, 3, '#dec18a');
      }
    }
    if (lens) {
      const k = s.probes.indexOf(focus);
      if (focus >= 0) {
        let [x, y] = xy(focus);
        circle(x, y, size * 0.416, null, '#397fa3', 5, [7, 5]);
      }
      if (k >= 0) {
        for (let i of tiles) {
          if (R.read(l.w, [i], focus) !== s.values[k]) continue;
          const count = s.choices.filter((row) => row.includes(i)).length;
          if (!count) continue;
          const [x, y] = xy(i),
            r = size * 0.414;
          box(x - r, y - r, 2 * r, 2 * r, '#d9eff8', '#397fa3', 12, 4);
          text(count, x, y, 32, '#24617f', 1.72 * r);
        }
      }
      if (bins.length) {
        F.mark(xy(cursor), size * 0.88);
        const w = Math.min(90, 574 / bins.length),
          worst = Math.max(...bins);
        bins.forEach((n, j) => {
          const x = 300 + w * (j - (bins.length - 1) * 0.5);
          box(x - w * 0.46, 641, w * 0.92, 79, paper, F.line, 10);
          const col = n === worst ? F.rust : green;
          box(
            x - w * 0.42,
            716 - (69 * n) / worst,
            w * 0.84,
            (69 * n) / worst,
            n === worst ? '#ffddca' : '#dfeecb',
            null,
            8,
          );
          if (branch?.distance === j) box(x - w * 0.46, 641, w * 0.92, 79, null, '#24617f', 10, 5);
          text(j, x, 661, 24, ink);
          text(n, x, 696, 26, col, w * 0.8);
        });
        return;
      }
    }
    pic('probe', 65, 680, 77);
    for (let i = 0; i < l.limit; i++)
      circle(116 + i * 38, 680, 14, i < s.probes.length ? '#e1d8c2' : green, ink, 1.3);
    for (let i = 0; i < l.shells.length; i++) {
      c.globalAlpha = i < s.found.length ? 1 : 0.38;
      pic('shell', 543 - i * 53, 680, 49);
    }
    c.globalAlpha = 1;
    F.mark(xy(cursor), size * 0.88);
  }
  function ui() {
    stats(
      ['probes', l.limit - s.probes.length],
      ['cases', s.choices.length],
      ['shells', s.found.length + '/' + l.shells.length],
    );
    say(
      ended()
        ? s.found.length === l.shells.length
          ? 'won'
          : 'out'
        : s.certain.length
          ? 'dig'
          : tip >= 0
            ? 'probeTip'
            : s.found.length
              ? 'read'
              : 'intro',
      s.certain.length ? 'good' : '',
    );
    if (lens) {
      if (branch) say('branch', '', { d: branch.distance, n: branch.total });
      else say(focus < 0 ? 'compare' : bins.length ? 'project' : 'ring', '', { n: Math.max(0, ...bins) });
    }
    tools(
      [
        'undo',
        () => {
          lens = false;
          focus = -1;
          history.pop();
          s = R.replay(l, history);
          tip = -1;
          review();
        },
        '',
        !history.length,
      ],
      !ended() && [
        lens ? 'closeLens' : 'lens',
        () => {
          lens = !lens;
          focus = -1;
          branch = null;
          bins = [];
          tip = -1;
        },
        lens ? 'prime' : '',
      ],
      !ended() && ['hint', hint],
    );
  }
  return {
    draw: paint,
    up,
    ui,
    keys: [['← ↑ ↓ →', 'chooseKey'], ['Enter', 'confirmKey'], ['L', 'lens'], ['0–9', 'projectKey']],
    key(code, { confirm }) {
      if (ended()) return;
      if (lens && bins.length && /^(Digit|Numpad)\d$/.test(code)) return project(+code.slice(-1));
      if (F.direction(code)) cursor = F.choose(code, cursor, l.w, l.h);
      else if (code === 'KeyL') return F.activate('lens', 'closeLens');
      else if (confirm) up(xy(cursor));
      else if (code === 'Escape') {
        lens = false;
        focus = tip = -1;
      } else return false;
      return true;
    },
    inProgress: () => history.length,
    save: () => history,
    result: () => t('probes') + ' ' + s.probes.length + ' / ' + l.limit,
  };
});
