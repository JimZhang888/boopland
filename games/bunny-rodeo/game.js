Folio(
  {
    art: 'bunny bull bell', icon: 'bull', h: 591, drag: true, onPress: ['dodge', 'now'],
    accepts({ state, target, run }, level, { list, point, index }) {
      return point(state?.origin) && (!state.alternate || point(state.alternate)) && list(state.bells, point) && point(target) &&
        index(state.left, level.left + 1) && index(state.hearts, level.hearts + 1) &&
        (!run || (Number.isFinite(run.v) && Number.isFinite(run.wind) && Number.isFinite(run.jumpAt)));
    },
  },
  (F, l, index, data) => {
    const {
      c,
      t,
      green,
      rust,
      paper,
      box,
      circle,
      stroke,
      pic,
      shadow,
      dist,
      mix,
      clamp,
      burst,
      stats,
      tools,
      say,
      finish,
      refresh,
      draw,
      ended,
    } = F;
    const R = Rules;

    let {
        state: s,
        target,
        run,
        notice,
      } = data || { state: l, target: index === 0 ? [445, 151] : [320, 254], run: null, notice: 'intro' },
      paused = !!run;
    let tappedRun = false,
      lastMark = data?.lastMark;
    let shot = R.aim(s.origin, target);
    target = shot.target;
    function aim(p) {
      if (run || ended()) return;
      if (p[1] > 500) return;
      lastMark = null;
      shot = R.aim(s.origin, p);
      target = shot.target;
      notice = shot.distance < 170 ? 'near' : 'intro';
    }
    function swapStart() {
      if (run || ended() || !s.alternate) return;
      s = R.swap(s);
      aim(target);
      if (notice !== 'near') notice = 'precision';
    }
    function act() {
      if (ended()) return;
      if (!run) {
        if (shot.distance < 170) {
          notice = 'near';
          return;
        }
        lastMark = null;
        run = { wind: 0.3, v: 0, choice: '', jumpAt: 0 };
        notice = 'wait';
        paused = false;
        return;
      }
      if (paused) {
        paused = false;
        return;
      }
      if (run.choice) return;
      run.choice = R.phase(shot.distance, run.v) === 'now' ? 'safe' : 'early';
      run.jumpAt = run.v;
      notice = run.choice;
      if (notice === 'safe') burst(...target);
    }
    function tick(dt) {
      if (run.wind > 0) {
        run.wind -= dt;
        if (run.wind > 0) return;
        dt = -run.wind;
        run.wind = 0;
      }
      let was = run.v;
      run.v = Math.min(shot.limit, R.advance(shot.distance, run.v, l.speed, index, dt));
      let phase = R.phase(shot.distance, run.v);
      for (let p of s.bells) {
        let z = shot.contact(p);
        if (was < z && run.v >= z && notice !== 'late') burst(...p);
      }
      if (!run.choice && phase === 'now' && notice !== 'now') {
        notice = 'now';
        refresh();
      }
      if (phase === 'late' && run.choice !== 'safe' && run.choice !== 'late') {
        run.choice = 'late';
        if (notice !== 'early') notice = 'late';
        burst(...target, rust);
        refresh();
      }
      if (run.v < shot.limit) return;
      let good = run.choice === 'safe';
      lastMark = { distance: shot.distance, at: notice === 'late' ? shot.distance - 43 : run.jumpAt, good };
      s = R.result(s, shot, good, run.jumpAt);
      if (good) target = shot.jump;
      run = null;
      shot = R.aim(s.origin, target);
      target = shot.target;
      if (!s.bells.length) finish(true, l.left - s.left);
      else if (!s.left || !s.hearts) finish(false, l.left - s.left, null, null, good ? 'few' : notice);
      else if (good) notice = s.alternate ? 'precision' : 'intro';
      refresh();
    }
    function paint() {
      box(6, 6, 588, 488, '#f6e4bb', '#aa7953', 35, 5);
      box(18, 18, 564, 464, null, '#fff5d7', 24, 5);
      for (let i = 0; i < 12; i++) for (let y of [11, 489]) circle(40 + i * 47, y, 6, '#c28e5a', '#91633f');
      let d = run?.v || 0,
        now = notice === 'now',
        pos = shot.at(d),
        jump = run?.choice === 'safe',
        late = run?.choice === 'late';
      let end = shot.end;
      const hits = s.bells.filter((p) => shot.contact(p) <= shot.limit);
      const ready = shot.distance >= 170;
      if (!ended()) {
        if (ready) {
          stroke([s.origin, end], hits.length ? '#ffda743f' : '#ffeec36e', 54);
          stroke([shot.at(shot.distance - 134), shot.at(shot.distance - 43)], now ? green : '#66946099', 10);
          stroke([s.origin, end], '#a96f44', 3, [8, 10]);
        }
        circle(...end, 15, null, rust, 4);
        if (!run && s.alternate) {
          const [x, y] = s.alternate;
          circle(x, y, 27, '#fff3be', '#b47923', 3, [5, 4]);
          F.text('⇄', x, y, 30, '#7c5016');
        }
        c.save();
        c.beginPath();
        c.rect(17, 17, 566, 466);
        c.clip();
        if (!jump && !late) {
          circle(
            ...target,
            134,
            now ? '#a5ca8588' : '#fffcf52b',
            now ? green : '#b49369',
            now ? 6 : 2,
            [9, 8],
          );
          circle(...target, 43, '#ffe1af88', '#ac5932', 2);
        }
        c.restore();
      }
      for (let b of s.bells) {
        let z = shot.contact(b);
        if (run && !late && d >= z) continue;
        if (!run && !ended() && z <= shot.limit) circle(...b, 29, '#ffed96', green, 4);
        shadow(b[0], b[1] + 17, 22, 6);
        pic('bell', ...b, 48);
      }
      if (!run && !ended())
        for (let b of s.bells) if (R.dist(b, target) < 52) circle(...b, 36, null, '#bc771e', 4, [6, 7]);
      let k = jump ? clamp((d - run.jumpAt) / 39, 0, 1) : 0,
        p = target.map((x, i) => mix(x, shot.jump[i], k));
      if (run)
        for (let i = 1; i < 7; i++)
          if (d > i * 16) {
            let [x, y] = shot.at(d - i * 16);
            circle(x + shot.dir[1] * (i % 2 ? 9 : -9), y, 5, '#9e6c3c55');
          }
      shadow(p[0], p[1] + 23, 25, 7);
      pic('bunny', p[0], p[1] - Math.sin(Math.PI * k) * 22, 62, 64, late ? -0.7 : 0, pos[0] > p[0]);
      shadow(pos[0], pos[1] + 22, 36, 9);
      pic(
        'bull',
        pos[0] - (run?.wind && !F.reduce.matches ? 6 * Math.sin(run.wind * 10) * shot.dir[0] : 0),
        pos[1] +
          (run?.wind && !F.reduce.matches ? Math.sin(run.wind * 10) * 5 : run ? Math.cos(d * 0.17) * 2 : 0),
        83,
        78,
        shot.dir[1] * 0.42,
        shot.dir[0] < 0,
      );
      if (!run && !ended())
        for (let b of s.bells)
          if (R.dist(b, target) < 42) {
            circle(b[0] + 23, b[1] - 24, 19, paper, '#a9742b');
            pic('bell', b[0] + 23, b[1] - 24, 33);
          }
      const marker =
        lastMark ||
        (run?.choice
          ? { distance: shot.distance, at: notice === 'late' ? shot.distance - 43 : run.jumpAt, good: jump }
          : null);
      const range = Math.max(marker?.distance || shot.distance, 200);
      const at = (v) => 104 + (1 - v / range) * 451;
      const show = marker || ready;
      pic('bell', 31, 548, 41);
      F.text('×' + hits.length, 74, 549, 26, hits.length && ready ? green : F.ink, 47);
      box(104, 541, 451, 16, '#ead7b9', null);
      if (show) {
        box(at(134), 535, at(43) - at(134), 28, '#7fba81', green, 9);
        if (s.left > 1 || marker && s.alternate)
          box(at(106), 536, at(70) - at(106), 26, '#ffdd74', '#b77323', 6);
        const dx = at(clamp(marker ? marker.distance - marker.at : shot.distance - d, 0, range));
        const color = marker ? (marker.good ? green : rust) : now ? green : rust;
        if (marker) {
          circle(dx, 549, 18, paper, color, 3);
          F.text(marker.good ? '✓' : '×', dx, 549, 26, color);
        } else {
          circle(dx, 549, 14, color, paper, 3);
          if (now) circle(dx, 549, 21, null, green, 3);
        }
      }
    }
    function ui() {
      stats(
        ['runs', s.left - (run ? 1 : 0)],
        ['bells', s.bells.length],
        ['left', '♥ ' + (s.hearts - +(run?.choice === 'late'))],
      );
      say(
        paused ? 'pause' : ended() && !s.bells.length ? 'won' : notice,
        ['late', 'early', 'near'].includes(notice) ? 'warn' : notice === 'now' ? 'good' : '',
      );
      tools(
        !ended() && [
          paused ? 'resume' : !run ? 'wave' : notice === 'now' ? 'now' : 'dodge',
          act,
          notice === 'now' ? 'rush' : 'prime',
          !paused && run?.choice,
        ],
        !ended() && (!run && s.alternate
          ? ['swap', swapStart]
          : ['pause', () => (paused = true), '', !run || paused]),
      );
    }
    return {
      keys: [
        ['← ↑ ↓ →', 'aimKey'], ['Shift', 'adjustKey'],
        ['B', 'swap'], ['Space', 'wave', 'dodge'], ['P', 'pause', 'resume'],
      ],
      key(code, { confirm, fine }) {
        if (ended()) return;
        if (confirm) act();
        else if (code === 'KeyB' && !run && s.alternate) swapStart();
        else if (code === 'Escape' && run && !paused) paused = true;
        else if (code === 'KeyP') return F.activate('pause', 'resume');
        else if (!run && F.direction(code)) {
          const d = F.direction(code);
          aim(target.map((v, i) => v + (fine ? 1 : 12) * d[i]));
        } else return false;
        return true;
      },
      inProgress: () => run || s.left !== l.left || F.dist(target, index === 0 ? [445, 151] : [320, 254]) > 0.01,
      save: () => ({ state: s, target, run, notice, lastMark }),
      down(p) {
        if (!run && s.alternate && R.dist(p,s.alternate)<32) {
          tappedRun = true;
          swapStart();
          return;
        }
        tappedRun = !!run;
        if (tappedRun) {
          if (!paused) {
            act();
            refresh();
          }
        } else aim(p);
      },
      drag(p) {
        if (!tappedRun) aim(p);
      },
      up(p) {
        if (!tappedRun) aim(p);
        tappedRun = false;
      },
      moving: () => !!run && !paused,
      ui,
      draw: paint,
      tick,
      pause: () => {
        if (run) paused = true;
      },
      result: () => t('bells') + ' ' + (l.bells.length - s.bells.length) + ' / ' + l.bells.length,
    };
  },
);
