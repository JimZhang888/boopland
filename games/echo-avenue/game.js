Folio({
  art: 'auto flag', icon: 'flag', h: 642, drag: true,
  accepts(data, level, { list, point, index }) {
    const route = (s) => list(s?.via, point) && s.via.length <= level.lines.length &&
      index(s.k, s.via.length) && Number.isFinite(s.time) &&
      (!s.hit || (index(s.hit.i, s.via.length) && (s.hit.j === -1 || index(s.hit.j, s.via.length)) &&
        Number.isFinite(s.hit.t)));
    return route(data.s) && list(data.history, route);
  },
}, (F, l, index, data) => {
  const {
    c,
    t,
    green,
    rust,
    paper,
    line,
    box,
    circle,
    stroke,
    pic,
    text,
    local,
    mix,
    clone,
    clamp,
    burst,
    stats,
    tools,
    say,
    best,
    finish,
    refresh,
    draw,
    ended,
    review,
  } = F;
  const R = Rules;

  let paused = !!data?.paused,
    lines = l.lines,
    n = lines.length,
    mid = (i) => R.mix(...lines[i], 0.5),
    s = data?.s || { via: [mid(0)], k: 0, time: 0 },
    history = data?.history || [],
    run = false,
    drag = '',
    tip = null,
    snapPoint = null,
    notice = '';
  let palette = ['#b44427', '#347665', '#7d56a1', '#b57919', '#3d739e'],
    hues = [0, 160, 280, 42, 200],
    X = (i) => 300 + (i - (n - 1) / 2) * 102;
  function start() {
    if (run) return;
    run = true;
    s.time = 0;
    s.hit = R.crash(l, s.via);
    paused = false;
    tip = null;
    notice = '';
  }
  function move(p) {
    if (run) return;
    if (drag === 'time') {
      s.time = clamp((p[0] - 42) / 516, 0, 1);
      return;
    }
    if (drag !== 'pin' || ended()) return;
    // The entire visible hint circle should select the tested waypoint. On a
    // phone, a single pixel of rounding can otherwise turn it into a collision.
    const split=R.split(s.via[s.k]);
    s.via[s.k] = snapPoint && R.dist(p, snapPoint) <= 23
      ? snapPoint.slice()
      : [clamp(Math.round(p[0]), 40, 560), clamp(Math.round(p[1]), 40, 420)];
    if(split!==.5)s.via[s.k][2]=split;
    s.hit = R.crash(l, s.via);
    tip = null;
    notice = 'clear';
    live();
  }
  function live() {
    stats(['car', s.via.length + '/' + n], ['miles', R.length(l, s.via)], ['goal', l.target]);
    if (paused) say('pause');
    else if (s.hit && !run)
      say('crash', 'warn', { a: s.hit.i + 1, b: s.hit.j < 0 ? t('island') : s.hit.j + 1 });
    else if (!run && notice === 'clear') say('clear', 'good');
    else say(ended() ? 'won' : notice || 'intro');
  }
  function down(p) {
    if (run) return;
    paused = false;
    if (p[1] > 544) {
      let j = s.via.findIndex((_, k) => Math.abs(X(k) - p[0]) < 50);
      if (j >= 0) {
        if(j===s.k&&!ended()){
          history.push(clone(s));if(history.length>64)history.shift();
          const p=s.via[j],when=R.split(p);
          const next=when===.5?.3:when===.3?.7:.5;
          s.via[j]=next===.5?p.slice(0,2):[p[0],p[1],next];
          s.time=next;
          s.hit=R.crash(l,s.via);
        }
        review();
        s.k = j;
        tip = null;
        notice = '';
      }
      return;
    }
    if (p[1] > 467) {
      drag = 'time';
      move(p);
      return;
    }
    if (ended()) return;
    history.push(clone(s));
    if (history.length > 64) history.shift();
    drag = 'pin';
    snapPoint = tip;
    move(p);
  }
  function tick(dt) {
    s.time = Math.min(s.hit?.t ?? 1, s.time + dt / 2.5);
    if (s.time < (s.hit?.t ?? 1)) return;
    run = false;
    if (s.hit) {
      burst(...R.ride(lines[s.hit.i], s.via[s.hit.i], s.time), rust);
      s.k = s.hit.i;
    } else if (s.via.length === n) {
      if (!ended()) finish(true, R.length(l, s.via), s.via);
    } else {
      history.push(clone(s));
      s.k = s.via.length;
      s.via.push(mid(s.k));
      s.time = 0;
      notice = 'saved';
    }
    refresh();
  }
  function paint() {
    box(10, 10, 580, 440, '#f3e7cc', '#c5ae8f', 25);
    for (let i = 0; i < 6; i++)
      stroke(
        [
          [34 + i * 104, 28],
          [34 + i * 104, 430],
        ],
        '#fff8e899',
        20,
      );
    for (let i = 0; i < 5; i++)
      stroke(
        [
          [30, 38 + i * 96],
          [570, 38 + i * 96],
        ],
        '#fff8e899',
        20,
      );
    l.islands.forEach(([x, y, r]) => {
      circle(x, y, r, '#c7c6a0', '#857c53', 3);
      circle(x, y, r - 6, null, paper, 2, [9, 6]);
      stroke(
        [
          [x - r / 2, y],
          [x + r / 2, y],
        ],
        rust,
        7,
      );
    });
    lines.forEach(([a, b], i) => {
      let q = s.via[i],
        col = palette[i];
      if (!run && !ended() && i === s.k && best()?.extra?.[i])
        stroke([a, best().extra[i], b], '#6a9bc2', 3, [4, 7]);
      stroke(
        q ? [a, q, b] : [a, b],
        q ? col : '#b9ac97',
        q ? (i === s.k ? 5 : 3) : 2,
        q && i === s.k ? [] : [9, 9],
      );
      if (q) {
        circle(q[0],q[1], i === s.k ? 20 : 7, paper, col, i === s.k ? 5 : 3);
        if (i === s.k) circle(q[0],q[1], 6, col);
      }
      circle(...a, 14, paper, col);
      text(i + 1, ...a, 19, col);
      pic('flag', b[0] + 5, b[1] - 9, 38);
      circle(...b, 7, col);
    });
    if (tip) {
      circle(tip[0],tip[1], 23, '#ffe0a1', rust, 3, [7, 5]);
      text('＋', tip[0],tip[1], 23);
    }
    s.via.forEach((q, i) => {
      let coord = R.ride(lines[i], q, s.time),
        [a, b] = s.time < R.split(q) ? [lines[i][0], q] : [q, lines[i][1]];
      circle(...coord, 18, '#fff6dd', palette[i], 3);
      local(...coord, Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
        c.filter = 'hue-rotate(' + hues[i] + 'deg)';
        pic('auto', 0, 0, 35);
      });
    });
    if (!run && !paused && s.hit) {
      let { i, j, t } = s.hit;
      for (let k of [i, j])
        if (k >= 0) {
          let p = R.ride(lines[k], s.via[k], t);
          circle(...p, 25, null, rust, 4, [8, 5]);
          if (Math.abs(s.time - t) > 0.01) {
            circle(...p, 17, '#fff5e6eb', palette[k], 3);
            text(k + 1, ...p, 23, palette[k]);
          } else text('!', p[0], p[1] - 32, 30, rust);
        }
    }
    stroke(
      [
        [42, 501],
        [558, 501],
      ],
      '#cfbf9c',
      12,
    );
    stroke(
      [
        [42, 501],
        [42 + s.time * 516, 501],
      ],
      green,
      10,
    );
    if (s.hit && !run)
      stroke(
        [
          [42 + s.hit.t * 516, 478],
          [42 + s.hit.t * 516, 524],
        ],
        rust,
        6,
      );
    const waypoint=42+R.split(s.via[s.k])*516;
    stroke([[waypoint-8,482],[waypoint,490],[waypoint+8,482]],palette[s.k],4);
    circle(42 + s.time * 516, 501, 19, paper, green, 5);
    if ((s.hit && !run) || drag === 'time' || drag === 'pin' || run) {
      const time = drag !== 'time' && !run && s.hit ? s.hit.t : s.time;
      const x = clamp(42 + time * 516, 69, 531);
      const col = !run && s.hit && drag !== 'time' ? rust : green;
      box(x - 46, 436, 92, 43, paper, col, 12);
      text((time * 2.5).toFixed(2) + ' s', x, 457, 23, col, 82);
    }
    for (let i = 0; i < n; i++) {
      let x = X(i),
        col = palette[i];
      box(x - 45, 551, 90, 72, i === s.k ? col : paper, i < s.via.length ? col : line, 19, 3);
      const ink=i===s.k?paper:i<s.via.length?col:line;
      text(i+1,x,s.via[i]?574:588,32,ink);
      if(s.via[i])text(Math.round(R.split(s.via[i])*100)+'%',x,604,22,ink);
    }
  }
  function ui() {
    live();
    tools(
      [
        'undo',
        () => {
          s = history.pop();
          paused = false;
          notice = '';
          tip = null;
          review();
        },
        '',
        run || !history.length,
      ],
      !ended() && [
        'hint',
        () => {
          paused = false;
          tip = R.suggest(l, s.via, s.k);
          notice = tip ? 'more' : 'other';
          s.hit = null;
        },
        '',
        run,
      ],
      [
        run ? 'pause' : paused ? 'resume' : ended() ? 'replay' : 'go',
        () => {
          if (run) {
            paused = true;
            run = false;
          } else if (paused) {
            run = true;
            paused = false;
          } else start();
        },
        'prime',
      ],
    );
  }
  return {
    keys: [
      ['← ↑ ↓ →', 'movePinKey'], ['Shift', 'adjustKey'], ['1–' + n, 'car'],
      ['Enter', 'markKey'], ['Space', 'go', 'pause', 'resume'], ['[  ]', 'replay'],
    ],
    key(code, { digit, confirm, fine, repeat }) {
      if (code === 'Space') return F.activate('pause', 'resume', 'go', 'replay');
      if (run) return;
      if (code === 'BracketLeft' || code === 'BracketRight') {
        const d = (code === 'BracketRight' ? 1 : -1) * (fine ? 0.005 : 0.04);
        s.time = clamp(s.time + d, 0, 1);
        return true;
      }
      if (ended()) return;
      if (digit && digit <= s.via.length) {
        down([X(digit - 1), 588]);
      } else if (F.direction(code)) {
        const step = F.direction(code);
        const to = s.via[s.k].map((v, i) => v + step[i] * (fine ? 1 : 12));
        if (to.every((v, i) => clamp(v, 40, i ? 420 : 560) === s.via[s.k][i])) return true;
        tip = null;
        if (!repeat) down(to);
        else {
          drag = 'pin';
          move(to);
        }
        snapPoint = null;
        drag = '';
      } else if (confirm && tip) {
        down(tip);
        snapPoint = null;
        drag = '';
      } else if (code === 'Escape' && tip) {
        tip = null;
        notice = '';
        s.hit = R.crash(l, s.via);
      } else return false;
      return true;
    },
    inProgress: () => history.length || s.via.length > 1 || run || paused || s.time,
    save: () => ({ s, history, paused: paused || run }),
    draw: paint,
    ui,
    down,
    drag: move,
    up: (p) => {
      move(p);
      drag = '';
      snapPoint = null;
    },
    cancel() {
      if (drag === 'pin' && history.length) {
        s = history.pop();
        tip = snapPoint;
        snapPoint = null;
      }
      drag = '';
      notice = '';
    },
    pause: () => {
      if (run) {
        paused = true;
        run = false;
      }
    },
    tick,
    moving: () => run,
    result: () => R.length(l, s.via) + ' / ' + l.target,
  };
});
