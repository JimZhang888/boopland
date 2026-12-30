'use strict';
(() => {
  const species = ['bear', 'hog', 'frog', 'fox', 'bun', 'cat'],
    power = [3, 2, 2, 4, 2, 3],
    hp = [6, 5, 6, 4, 5, 5],
    skill = ['↻', '↑ 3', '♥ +2', '× 4', '➜ 2', '+ 1'];

  // Pick only encounters with at least two winning lineups for this exact roster.
  // Later rounds deliberately make the last winning order a poor default.
  function permutations(team) {
    return team.length === 1
      ? [team]
      : team.flatMap((k) => permutations(team.filter((i) => i !== k)).map((p) => [k, ...p]));
  }
  function setup() {
    s.sel = -1;
    s.pick = false;
    s.battle = null;
    const original = s.team,
      choices = permutations(s.team);
    let best = Infinity,
      match;
    const target = max(3, 17 - L * 2 - s.round * 2);
    for (let j = 0; j <= 54; j++) {
      // If sampling misses, this matchup has a winning permutation for
      // every four-species roster. Score it with the same battle engine.
      const fallback = j === 54;
      if (fallback && match) break;
      s.enemies = fallback ? [0, 1, 2] : shuffle(seq(6), R).slice(0, 3);
      s.bonus = fallback ? 1 : clamp(floor((s.round + L) / 4) + ((j % 3) - 1), 0, 3);
      let wins = 0,
        defaultWin = false,
        plan;
      for (let i = 0; i < choices.length; i++) {
        s.team = choices[i];
        let pair = create();
        for (let turn = 0; turn < 80 && pair[0].length && pair[1].length; turn++) duel(pair, turn);
        if (pair[0].length && !pair[1].length) {
          wins++;
          plan = choices[i].slice();
          if (i === 0) defaultWin = true;
        }
      }
      if (wins < 2 || wins === 24) continue;
      let diff =
        abs(wins - target) +
        (defaultWin && (s.round >= 2 || L > 0) ? 16 : 0) +
        (!defaultWin && !L && !s.round ? 12 : 0);
      if (diff < best) {
        best = diff;
        match = [s.enemies, s.bonus, wins, plan];
      }
      if (diff === 0) break;
    }
    s.team = original;
    if (match) [s.enemies, s.bonus, s.variants, s.plan] = match;
    s.show = false;
  }
  function create() {
    return [s.team.slice(0, 3), s.enemies].map((row, j) =>
      row.map((k) => ({ k, h: hp[k] + (j ? s.bonus : 1), attack: power[k] })),
    );
  }
  function duel(b, turn, entry = false) {
    let a = b[turn % 2],
      e = b[1 - (turn % 2)],
      m = a[0];
    let k = m.k;
    if (entry && k === 1) e[0].h -= 3;
    if (k === 2 && a[1]) a[1].h = min(10, a[1].h + 2);
    if (k === 4 && e[1]) e[1].h -= 2;
    if (k === 5) m.attack++;
    e[0].h -= m.attack;
    if (k === 0 && a.length > 1) {
      a.push(a.shift());
      if (a[0].k === 1) e[0].h -= 3;
    }
    for (let i = e.length - 1; i >= 0; i--)
      if (e[i].h <= 0) {
        e.splice(i, 1);
        if (!i && e[0]?.k === 1) m.h -= 3;
      }
    if (m.h <= 0) a.splice(a.indexOf(m), 1);
  }
  function play() {
    s.battle = create();
    s.reserve = s.team[3];
    s.swap = null;
    s.turn = 0;
    s.interval = 0.48;
    s.sel = -1;
  }
  function nominate(i) {
    if (!s.battle || s.pick || s.reserve == null || !s.battle[1].length) return;
    const selected = s.battle[0][i];
    if (selected) s.swap = s.swap === selected ? null : selected;
  }
  function substitute() {
    // Follow the actual fighter, even when a bear rotates or a rival hits
    // the back row. A fallen target never spends this encounter's substitution.
    const pos = s.battle[0].indexOf(s.swap);
    if (pos < 0 || s.reserve == null) return false;
    const k = s.reserve;
    s.battle[0][pos] = { k, h: min(s.swap.h, hp[k] + 1), attack: power[k] };
    s.swap = s.reserve = null;
    flash(76 + 134 * pos, 300, pine);
    return pos === 0;
  }
  function card(x, y, m, on) {
    let i = m.k;
    tile(x - 52, y - 66, 104, 132, on ? '#ffde99' : paper, on ? red : oak);
    sticker(x, y - 2, 29, species[i], 0, on);
    txt('♥ ' + m.h + '    ⚔ ' + m.attack, x, y - 49, 15, red);
    txt(skill[i], x, y + 41, 18, pine);
  }
  mount({
    count: 6,
    live: true,
    running: () => !!s.battle && !s.pick,
    init() {
      s.team = [0, 1, 2, 4];
      s.round = s.loss = 0;
      setup();
    },
    help: () => t('skills'),
    tip: () => (s.pick ? t('recruit') : s.battle ? t(s.reserve == null ? 'skills' : 'sub') : t('tip')),
    buttons: () =>
      s.pick
        ? []
        : s.battle
          ? ['edit', ['slow', t('slow'), rate < 1 ? 'on' : '']]
          : ['fight', s.loss && s.plan ? 'hint' : null],
    act(k) {
      if (k === 'hint') {
        s.show = true;
        return;
      }
      if (k === 'slow') rate = rate === 1 ? 0.45 : 1;
      else if (k === 'edit') {
        s.battle = null;
        rate = 1;
      } else play();
    },
    key(e) {
      if (!e.repeat && /^[1-3]$/.test(e.key)) nominate(+e.key - 1);
    },
    down(x, y) {
      if (s.pick) {
        let i = [143, 277].findIndex((u) => near(x, y, u, 200, 68));
        if (i >= 0) {
          s.team[3] = s.options[i];
          setup();
        }
        return;
      }
      let i = [76, 210, 344].findIndex((u) => abs(u - x) < 59 && abs(300 - y) < 72);
      if (s.battle) return nominate(i);
      if (near(x, y, 210, 405, 42)) i = 3;
      if (i < 0) return;
      if (s.sel < 0) {
        s.sel = i;
        return;
      }
      let a = s.sel;
      [s.team[a], s.team[i]] = [s.team[i], s.team[a]];
      s.sel = -1;
      flash(210, 301);
    },
    step(d) {
      if (!s.battle || s.pick || (s.interval -= d) > 0) return;
      let b = s.battle;
      s.interval = 0.63;
      if (!b[0].length || !b[1].length) {
        rate = 1;
        if (!b[0].length) {
          s.loss++;
          s.battle = null;
          tell('lose', t('edit'), 2.5);
          return;
        }
        s.round++;
        if (s.round === 5) {
          end(true, 3 - s.loss, '✓  5 / 5');
          return;
        }
        s.pick = true;
        s.options = shuffle(
          seq(6).filter((i) => !s.team.slice(0, 3).includes(i)),
          R,
        ).slice(0, 2);
        return;
      }
      const entry = s.turn % 2 === 0 && substitute();
      duel(b, s.turn++, entry);
      if (s.swap && !b[0].includes(s.swap)) s.swap = null;
      flash(76, s.turn % 2 ? 122 : 281, red);
    },
    hud: () => t('match') + ' ' + min(5, s.round + 1) + ' / 5    ·    × ' + s.loss,
    draw() {
      if (s.pick) {
        s.options.forEach((k, i) => card(143 + i * 134, 200, { k, h: hp[k] + 1, attack: power[k] }, false));
        return;
      }
      let b = s.battle || create();
      b.forEach((row, j) =>
        row.forEach((m, i) =>
          card(
            76 + i * 134,
            (j ? 91 : 300) +
              (i === 0 && s.battle && s.turn > 0 && s.turn % 2 !== j
                ? (j ? 1 : -1) * sin(s.interval * 5) * 16
                : 0),
            m,
            j === 0 && (s.battle ? m === s.swap : i === s.sel),
          ),
        ),
      );
      if (s.show && !s.battle) {
        s.plan.slice(0, 3).forEach((k, i) => sticker(76 + 134 * i, 196, 23, species[k], 0, 0.1));
      }
      if (!s.battle) {
        sticker(210, 407, 26, species[s.team[3]]);
        if (s.sel === 3) halo(210, 407, 29);
        txt('↔', 158, 407, 26);
        txt(skill[s.team[3]], 265, 407, 16);
      }
      if (s.battle && s.reserve != null) {
        sticker(210, 405, 25, species[s.reserve]);
        txt(s.swap ? '↑' + (s.battle[0].indexOf(s.swap) + 1) : '↔', 157, 405, 22, pine);
        txt(skill[s.reserve], 266, 405, 16);
        if (s.swap) halo(210, 405, 29);
      }
      if (s.battle || !s.show) {
        if (s.battle && s.turn % 2 === 1) arrow(76, 214, 76, 172, pine, 5);
        else if (s.battle) arrow(76, 170, 76, 215, red, 5);
        else {
          arrow(76, 180, 76, 212, red, 4);
          arrow(92, 212, 92, 180, pine, 4);
        }
        txt(s.battle ? '⚔  ' + s.turn : '①      ②      ③', 228, 195, 20);
      }
    },
    cover() {
      animal(102, 226, 60, 'bear');
      animal(210, 232, 47, 'hog');
      animal(313, 223, 49, 'frog');
      path('M95 153Q178 80 285 141', null, pine, 4);
      arrow(264, 131, 287, 142, pine, 4);
      star(203, 305, 19);
    },
  });
})();
