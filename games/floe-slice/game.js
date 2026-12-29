Folio({
  art: 'penguin seal', icon: 'penguin', h: 587, drag: true, max: true,
  accepts(data, level, { list, point, index }) {
    const floe = (s) => (s?.steered===undefined || typeof s.steered==='boolean') && list(s?.ice, point) && s.ice.length >= 3 && index(s.left, level.cuts + 1) &&
      list(s.animals, (a) => point(a) && a.length === 5) && (!s.rings || list(s.rings, point));
    return floe(data.s) && list(data.history, floe);
  },
}, (F, l, index, data) => {
  const {
    c,
    green,
    rust,
    paper,
    line,
    box,
    circle,
    poly,
    stroke,
    pic,
    local,
    dist,
    clone,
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

  let s = data?.s || R.start(l),
    history = data?.history || [],
    on = false,
    guiding = false,
    a,
    b,
    chip,
    // Earlier saves kept positions but no explicit paused flag before the first cut.
    notice =
      data?.paused || history.length || s.animals.some(([x, y], i) => x !== l.animals[i][0] || y !== l.animals[i][1])
        ? 'pause'
        : '',
    acc = 0;
  let cursor = [300, 245];
  const count = () => s.animals.filter((p) => !p[4]).length,
    ratio = () => Math.round((1000 * R.area(s.ice)) / R.area(R.levels[index].poly)) / 10;
  function cancel() {
    a = b = null;
  }
  function toggle() {
    on = !on;
    guiding = false;
    cancel();
    notice = on ? 'slice' : 'pause';
  }
  function toggleSteer() {
    if(!on || s.steered || ended())return;
    guiding=!guiding;
    cancel();
    notice=guiding?'steerHelp':'slice';
  }
  function up(p) {
    if (!a || !on || ended()) return;
    if(guiding) {
      const turn=R.steer(s,a,p);
      cancel();
      if(!turn){notice='steerHelp';return;}
      history.push(clone(s));
      s=turn.state;
      guiding=false;
      notice='steered';
      burst(...s.animals[turn.id].slice(0,2));
      return;
    }
    let r = R.cut(s, a, p);
    cancel();
    if (r.error) {
      notice = r.error;
      return;
    }
    history.push(clone(s));
    s = r.state;
    chip = { ...r, time: 0 };
    notice = 'slice';
    burst(...r.leave[0]);
    if (!count() || !s.left) {
      on = false;
      finish(!count(), ratio(), null, null, count() ? 'few' : null);
    }
  }
  function tick(dt) {
    if (chip && (chip.time += dt) > 0.55) chip = null;
    if (!on || guiding) return;
    acc += dt * (a ? 0.27 : 1);
    while (acc >= 1 / 120) {
      R.tick(s, 1 / 120);
      acc -= 1 / 120;
    }
  }
  function animals(arr) {
    for (let [x, y, v, u, k] of arr) {
      circle(x, y, 22, k ? '#e4f6fd' : '#ffedce', k ? '#498296' : '#b07a47', 1.6);
      pic(k ? 'penguin' : 'seal', x, y, 44, 43, 0.09 * Math.sin(x * 0.075 + y * 0.05), k ? v < 0 : v > 0);
    }
  }
  function floe(points) {
    poly(
      points.map(([x, y]) => [x, y + 10]),
      '#82b9c6',
      '#518b9a',
      3,
    );
    poly(points, '#edfaf9', '#619dac', 3);
  }
  function paint() {
    box(5, 5, 590, 490, '#a8d4db', '#7fb8c8', 23);
    for (let i = 0; i < 16; i++) {
      let x = 34 + ((i * 113) % 496),
        y = 50 + ((i * 97) % 404);
      stroke(
        [
          [x, y],
          [x + 19, y - 3],
          [x + 32, y + 1],
          [x + 45, y - 2],
        ],
        '#d3eef2',
        3,
      );
    }
    if (chip) {
      let v = chip.time / 0.55;
      c.save();
      c.globalAlpha = 1 - v;
      c.translate(...chip.normal.map((x) => x * v * 105));
      floe(chip.piece);
      animals(chip.leave);
      c.restore();
    }
    floe(s.ice);
    let preview;
    for (const p of s.rings || []) {
      local(...p, 0.4, () => {
        circle(0, 0, R.ringRadius - 4, null, '#87513a', 11);
        circle(0, 0, R.ringRadius - 4, null, '#fffbec', 8);
        circle(0, 0, R.ringRadius - 4, null, '#d9593e', 8, [10, Math.PI * 7.5 - 10]);
      });
    }
    if (a) circle(...a, 8, green);
    if(guiding) {
      for (const p of s.animals) if(!p[4]) circle(p[0],p[1],28,null,green,3,[6,4]);
      if(a && b){
        const turn=R.steer(s,a,b);
        if(turn){
          const path=R.trail(turn.state,turn.id);
          stroke(path,green,4,[6,5]);
          const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
          local(path[0][0],path[0][1],angle,()=>{
            poly([[55,0],[37,-9],[37,9]],green);
          });
          circle(...path.at(-1),6,green);
        }
        if(!turn)stroke([a,b],rust,2);
      }
    }else if (a && b && dist(a, b) > 5) {
      let r = R.cut(s, a, b),
        u = a.map((x, i) => ((x - b[i]) * 950) / dist(a, b));
      preview = r;
      if (r.piece) poly(r.piece, '#f3c08d97');
      let d = new Path2D();
      s.ice.forEach(([x, y]) => d.lineTo(x, y));
      d.closePath();
      c.save();
      c.clip(d);
      stroke([a.map((x, i) => x + u[i]), b.map((x, i) => x - u[i])], r.error ? rust : green, 5, [12, 8]);
      c.restore();
      circle(...b, 9, r.error ? rust : green);
    }
    animals(s.animals);
    for (let i = 0; i < l.cuts; i++)
      local(57 + i * 46, 550, -0.25, () => {
        box(-9, -24, 18, 48, i < s.left ? '#b2d6da' : '#ece6d3', i < s.left ? '#508399' : line, 5);
        stroke(
          [
            [0, -16],
            [0, 4],
          ],
          paper,
          4,
        );
      });
    box(208, 537, 338, 24, '#e4decb', line);
    box(208, 537, (338 * ratio()) / 100, 24, '#79babb', null);
    if (preview?.state) {
      let kept = Math.round((1000 * R.area(preview.state.ice)) / R.area(l.poly)) / 10;
      box(208, 537, (338 * kept) / 100, 24, green, null);
      box(235, 516, 246, 60, paper, green, 18, 2);
      F.text(kept + '%', 311, 546, 30, green, 112);
      pic('seal', 392, 546, 47);
      F.text('−' + preview.leave.length, 443, 546, 28, rust);
    } else if (preview?.error) {
      box(184, 513, 403, 67, paper, rust, 14);
      F.text(F.t(preview.error), 386, 548, 24, rust, 382);
    } else pic('penguin', 531, 542, 72);
    if (s.rings?.length) {
      for (let p of s.rings) {
        const overlap = s.animals.some((q) => dist(p, q) < 42);
        if (overlap || preview?.error === 'ring') {
          circle(...p, R.ringRadius, null, paper, 6);
          circle(...p, R.ringRadius, null, rust, 4, [10, 5]);
        }
      }
    }
    F.mark(cursor, 28);
  }
  function ui() {
    stats(['cuts', s.left], ['area', ratio() + '%'], ['seals', count()]);
    say(
      ended()
        ? count()
          ? 'few'
          : 'won'
        : s.rings?.length && (!notice || notice === 'slice')
          ? 'ring'
          : notice || 'intro',
      ['short', 'split', 'touch', 'empty', 'ring'].includes(notice) ? 'warn' : '',
    );
    tools(
      [
        'undo',
        () => {
          review();
          s = history.pop();
          on = false;
          guiding=false;
          chip = null;
          cancel();
          notice = 'pause';
        },
        '',
        !history.length,
      ],
      on && !ended() && [guiding?'cancelSteer':'steer',toggleSteer,guiding?'prime':'',s.steered],
      !ended() && [on ? 'pause' : history.length || notice === 'pause' ? 'resume' : 'start', toggle, 'prime'],
    );
  }
  return {
    ui,
    draw: paint,
    down: (p) => {
      if (on) a = b = p;
    },
    drag: (p) => {
      if (a) b = p;
    },
    cancel,
    up,
    moving: () => on&&!guiding || !!chip,
    tick,
    pause: () => {
      if (on) toggle();
    },
    keys: [
      ['G', 'steer'], ['Space', 'start', 'pause'], ['← ↑ ↓ →', 'aimKey'],
      ['Shift', 'adjustKey'], ['Enter', 'iceKey'],
    ],
    key(code, { confirm, fine }) {
      if (ended()) return;
      if (code === 'Space') toggle();
      else if(code==='KeyG')toggleSteer();
      else if (F.direction(code)) {
        const d = F.direction(code);
        cursor = cursor.map((v, i) => F.clamp(v + d[i] * (fine ? 1 : 16), 5, i ? 490 : 595));
        if (a) b = cursor;
      } else if (confirm && on) {
        if (!a) a = b = cursor;
        else up(cursor);
      } else if (code === 'Escape') { if(guiding)toggleSteer();else cancel(); }
      else return false;
      return true;
    },
    inProgress: () => history.length || notice === 'pause' || on,
    save: () => ({ s, history, paused: on || notice === 'pause' }),
    result: () => ratio() + '%',
  };
});
