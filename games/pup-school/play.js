'use strict';
(() => {
  function task(x, y, r, k) {
    at(x, y, r / 29, 0, () => {
      if (k === 0) {
        rect(-23, -8, 44, 25, pink);
        dot(-13, -6, 10, sky);
        line(-22, 10, 19, 10, paper);
      }
      if (k === 1) {
        path('M-22 -7H22L14 16H-14Z', tan);
        for (let j = -1; j <= 1; j++) line(j * 9, -5, j * 8, 13, oak);
        arc(0, -4, 15, PI, tau, oak, 3);
      }
      if (k === 2) letter(0, 0, 22);
      if (k === 3) {
        dot(0, 0, 19, blue);
        path('M-18 0Q0 17 16 -5', null, paper, 3);
      }
      if (k === 4) gift(0, 0, 19);
      if (k === 5) fruit(0, 0, 19);
    });
  }
  function dog(x, y, n) {
    animal(x, y, 69, 'dog', n === 1 ? 0.3 : -0.08, 0.4);
    if (n === 1) at(x, y + 18, 2.8, 0, () => task(0, 0, 29, 1));
    else task(x, y - 1, 43, n);
  }
  function cue(j, x, y) {
    token(x, y, 24, ['☀', '☂', '☾'][j], ['#f7d088', '#accee6', '#ccbce0'][j]);
  }
  const cur = () => (s.testing ? s.order[s.i] : s.i);
  const signalX = (j) => 210 + (j - (s.goal.length - 1) / 2) * 139;
  const slotX = (i, j) => 210 + (j - (s.goal[i].length - 1) / 2) * 74;
  function select(i) {
    s.i = i;
    s.replace = -1;
    s.praise = -1;
  }
  function teach(k) {
    const m = s.mem[s.i];
    const j = s.replace >= 0 ? s.replace : m.length;
    if (j >= s.goal[s.i].length) {
      flash(slotX(s.i, 0), 303, honey);
      return;
    }
    mark();
    m[j] = k;
    s.replace = -1;
    if (s.wrong) s.wrong[s.i] = s.wrong[s.i].filter((n) => n !== j);
    s.praised = k;
    s.praise = T;
    flash(204, 192);
    s.moves++;
  }
  function advanceFilm() {
    s.phase = 0;
    s.roll.unshift(s.roll.pop());
  }
  function test() {
    s.order = shuffle(seq(s.goal.length), R);
    s.wrong = s.goal.map(() => []);
    s.replace = -1;
    s.i = 0;
    s.testing = true;
    s.at = 0;
    s.good = 0;
    s.which = 0;
  }
  const tipKey = () => s.testing ? 'watch' :
    s.replace >= 0 || s.mem[s.i].length === s.goal[s.i].length ? 'revise' :
    s.backward[s.i] ? 'mirror' : L > 0 ? 'film' : 'tip';
  mount({
    count: 12,
    live: true,
    running: () => s.testing,
    animating: () => true,
    init() {
      // Keep each first lesson reproducible. Graduates get fresh routines on replay.
      const roll = data.grades?.[L] ? Math.random : R;
      s.goal = seq(min(3, 1 + floor(L / 3)), () => shuffle(seq(6), roll).slice(0, 1 + (L % 3)));
      // A backwards cue changes the reading order of the wish, not the memory slots.
      s.backward = s.goal.map((row, i) => L >= 4 && row.length > 1 && (i + L) % 2 === 0);
      s.mem = s.goal.map(() => []);
      select(0);
      s.phase = 0;
      s.moves = 0;
      s.cost = s.goal.flat().length;
      s.roll = seq(6);
      s.errors = 0;
    },
    help: () => ['select', 'film', 'mirror'].filter(key => key !== tipKey()).map(key => t(key)).join(' '),
    tip: () => t(tipKey()),
    buttons: () =>
      s.testing
        ? []
        : [
            ['undo', t('undo'), historySteps.length ? '' : 'disabled'],
            s.goal.length > 1 ? ['switch', '↔ ' + (s.i + 1)] : null,
            ['run', t('run'), 'primary'],
          ],
    act(id) {
      if (id === 'switch') select((s.i + 1) % s.goal.length);
      if (id === 'run') {
        let i = s.mem.findIndex((m, j) => m.length < s.goal[j].length);
        if (i >= 0) {
          select(i);
          tell('wrong');
          return;
        }
        historySteps = [];
        test();
      }
    },
    down(x, y) {
      if (s.testing) return;
      if (y >= 8 && y <= 105) {
        const i = s.goal.findIndex((_, j) => abs(x - signalX(j)) <= 67);
        if (i >= 0) select(i);
      } else if (y > 105 && y < 271 && abs(x - 210) <= 97) {
        advanceFilm();
        flash(278, 236, honey, 4);
      } else if (y >= 271 && y <= 335) {
        const i = s.mem[s.i].findIndex((_, j) => abs(x - slotX(s.i, j)) <= 35);
        s.replace = i === s.replace ? -1 : i;
      } else if (y > 339) {
        let i = floor((x - 9) / 134);
        if (i >= 0 && i < 3) teach(s.roll[i]);
      }
    },
    step(d) {
      if (!s.testing) {
        s.phase += d;
        if (s.phase > 1.15) advanceFilm();
        return;
      }
      s.at += d;
      if (s.at < 0.89) return;
      s.at = 0;
      let i = cur();
      if (s.mem[i][s.which] === s.goal[i][s.which]) {
        s.good++;
        flash(202, 199);
      } else {
        s.errors++;
        s.bad = i;
        s.wrong[i].push(s.which);
        flash(200, 200, red);
      }
      if (++s.which === s.mem[i].length) {
        s.which = 0;
        if (++s.i === s.order.length) {
          s.testing = false;
          select(s.bad || 0);
          if (s.wrong[s.i].length) s.replace = s.wrong[s.i][0];
          if (s.good === s.cost) end(true, 3 - s.errors, '✓ ' + s.good + ' / ' + s.cost);
          else tell('edit', s.good + ' / ' + s.cost);
        }
      }
    },
    hud: () => (s.testing ? '✓ ' + s.good + ' / ' + s.cost : '✿ ' + s.mem.flat().length + ' / ' + s.cost),
    draw() {
      let i = cur();
      s.goal.forEach((row, j) => {
        const x = signalX(j);
        tile(x - 65, 10, 130, 91, i === j ? '#ffdda4' : paper, i === j ? red : oak);
        cue(j, x, 33);
        if (!s.testing && s.wrong?.[j].length) token(x + 46, 31, 13, '!', '#ffada1');
        if (s.backward[j]) txt('←', x - 44, 33, 29, red, 37, 800);
        row.forEach((v, k) => {
          const col = s.backward[j] ? row.length - 1 - k : k;
          task(x + (col - (row.length - 1) / 2) * 40, 77, 22, v);
        });
      });
      shade(210, 265, 94);
      dog(210, 204, s.testing ? s.mem[i][s.which] : T - s.praise < 0.7 ? s.praised : s.roll[0]);
      if (!s.testing) token(282, 240, 19, '↻', '#fff0bb', oak);
      for (let j = 0; j < s.goal[i].length; j++) {
        const x = slotX(i, j);
        const chosen = !s.testing && s.replace === j;
        const checked = s.testing && s.which === j;
        const wrong = checked ? s.mem[i][j] !== s.goal[i][j] : !s.testing && s.wrong?.[i].includes(j);
        tile(
          x - 31,
          276,
          62,
          54,
          wrong ? '#ffada1' : checked ? '#c5de91' : chosen ? '#ffdda4' : paper,
          chosen ? red : oak,
        );
        if (j < s.mem[i].length) task(x, 303, 28, s.mem[i][j]);
        else txt('?', x, 303);
        if (chosen) token(x + 23, 280, 12, '↔', '#ffdda4');
      }
      if (!s.testing) {
        for (let j = 0; j < 3; j++) {
          tile(15 + j * 134, 349, 122, 78, paper, oak);
          task(76 + j * 134, 388, 39, s.roll[j]);
          star(114 + j * 134, 366, 9);
        }
        line(20, 338, 20 + (380 * s.phase) / 1.15, 338, leaf, 4);
      }
    },
    cover() {
      dog(192, 218, 1);
      task(310, 242, 52, 0);
      star(287, 127, 20);
      star(119, 156, 12);
    },
  });
})();
