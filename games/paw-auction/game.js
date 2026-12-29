Folio({
  art: 'blue orange fish', icon: 'orange', h: 676, max: true, carry: (data) => data?.other,
  accepts(data, [n, style], { list, point, index }) {
    const cards = (a) => list(a, (i) => index(i - 1, n)) && new Set(a).size === a.length;
    function session({ s, turn, sel, secret }) {
      if (!s || !cards(s.a) || !cards(s.b) || !cards(s.prizes) || s.prizes.length !== n ||
        !point(s.score) || !list(s.log, point) || s.log.length + s.a.length !== n ||
        s.a.length !== s.b.length || s.style !== style || !Number.isFinite(s.pot)) return false;
      if (!s.hot && s.a.length && (!s.b.includes(s.bid) || !cards(s.range))) return false;
      const lead = Rules.orangeFirst(s) ? s.b : s.a;
      if ((turn === 1 || turn === 2) && !lead.includes(secret)) return false;
      return index(turn, s.hot ? 4 : 1) && (sel == null || (Rules.orangeTurn(s, turn) ? s.b : s.a).includes(sel));
    }
    return session(data) && (!data.other || (session(data.other) && data.other.s.hot !== data.s.hot));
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
    pic,
    shadow,
    text,
    local,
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

  let s = data?.s || R.start(l, data?.hot ?? F.pref.hot),
    turn = data?.turn || 0,
    secret = data?.secret ?? null,
    sel = data?.sel ?? null,
    other = data?.other || null;
  const session = () => ({ s, turn, secret, sel, hot: s.hot });
  const played = () => !ended() && (s.log.length > 0 || !!turn || sel !== null);
  let n = l[0],
    orange = () => R.orangeTurn(s, turn),
    cover = () => turn === 1 || turn === 3,
    hand = () => (orange() ? s.b : s.a);
  let width = n > 5 ? 110 : 111,
    xy = (i) => [
      300 + ((i % 5) - (Math.min(5, n - Math.floor(i / 5) * 5) - 1) / 2) * width,
      (n > 5 ? 468 : 532) + Math.floor(i / 5) * 127,
    ];
  function up(p) {
    if (ended() || cover()) return;
    for (let i = 0; i < n; i++) {
      let q = xy(i);
      if (Math.abs(p[0] - q[0]) < 53 && Math.abs(p[1] - q[1]) < (n > 5 ? 60 : 86) && hand().includes(i + 1)) {
        sel = sel === i + 1 ? null : i + 1;
        return;
      }
    }
  }
  function bid() {
    if (sel == null) return;
    if (s.hot && !turn) {
      secret = sel;
      sel = null;
      turn = 1;
      return;
    }
    const a = s.hot && !R.orangeFirst(s) ? secret : sel,
      b = !s.hot ? s.bid : R.orangeFirst(s) ? secret : sel;
    s = R.reveal(s, a, b);
    secret = sel = null;
    burst(a > b ? 103 : a < b ? 495 : 300, 100);
    if (!s.a.length) {
      turn = 0;
      let diff = s.score[0] - s.score[1];
      finish(
        diff > 0,
        s.score[0],
        null,
        diff > 0 ? 'blue' : diff < 0 ? 'orange' : 'tie',
        a === b ? 'split' : null,
      );
    } else turn = s.hot ? 3 : 0;
  }
  function paint() {
    let r = s.log.length,
      prev = s.log.at(-1),
      color = ['#326e82', '#b2611e'];
    for (let k = 0; k < 2; k++) {
      let x = k ? 513 : 87;
      shadow(x, 135, 61, 10);
      pic(k ? 'orange' : 'blue', x, 76, 146);
      box(x - 64, 147, 128, 49, k ? '#ffe3b6' : '#dcebf0', color[k], 20);
      text(s.score[k], x, 171, 35, color[k]);
    }
    pic('fish', 300, prev ? 46 : 78, prev ? 130 : 189, prev ? 66 : 91, -0.15);
    if (prev) {
      const [a, b, payout] = prev;
      const colorWin = a === b ? green : color[+(a < b)];
      box(168, 135, 264, 59, '#fcf6e6', colorWin, 16, 2);
      text(a, 198, 165, 33, color[0]);
      text(a === b ? '=' : a > b ? '>' : '<', 230, 165, 24, ink);
      text(b, 262, 165, 33, color[1]);
      if (a === b) text(ended() ? '½' : '↷', 308, 165, 28, colorWin);
      else pic(a > b ? 'blue' : 'orange', 313, 164, 52);
      text('+' + (a === b && ended() ? payout / 2 : payout), 381, 165, 31, colorWin, 79);
    }
    text('× ' + (s.pot || prev?.[2]), 300, prev ? 105 : 160, prev ? 34 : 43, green);
    s.prizes.forEach((v, i) => {
      let w = 526 / n,
        x = 37 + (i + 0.5) * w;
      box(
        x - w * 0.44,
        211,
        w * 0.88,
        52,
        i === r ? '#ffdf94' : i < r ? '#e7decc' : paper,
        i === r ? rust : line,
        14,
      );
      text(v, x, 237, 32, i < r ? '#998977' : ink);
      if (s.log[i]) {
        let [a, b] = s.log[i];
        F.stroke(
          [
            [x - w * 0.31, 263],
            [x + w * 0.31, 263],
          ],
          a === b ? green : color[+(a < b)],
          5,
        );
        text(a, x - w * 0.22, 289, 24, color[0]);
        text(b, x + w * 0.22, 289, 24, color[1]);
        text(a === b ? '=' : a > b ? '>' : '<', x, 289, 17, ink);
      }
    });
    if (cover() && !ended()) {
      box(23, 321, 554, 321, '#f1e5c9', line, 25);
      if (turn === 3 && prev) {
        for (let k = 0; k < 2; k++) {
          let x = k ? 440 : 160;
          pic(k ? 'orange' : 'blue', x, 414, 143);
          box(x - 64, 490, 128, 116, k ? '#ffe3b6' : '#dcebf0', color[k], 16);
          text(prev[k], x, 546, 61, color[k]);
        }
        text(prev[0] === prev[1] ? '=' : prev[0] > prev[1] ? '>' : '<', 300, 546, 44, ink);
        text('+' + prev[2], 300, 414, 36, prev[0] === prev[1] ? green : color[+(prev[0] < prev[1])]);
      } else pic(R.orangeFirst(s)?'blue':'orange', 300, 477, 205);
      return;
    }
    if (ended()) {
      text(s.score.join('  /  '), 300, 463, 63, green);
      if (prev?.[0] === prev?.[1]) text(t('split'), 300, 552, 26, green, 548);
      return;
    }
    let options = !s.hot && !s.style ? s.range : orange() ? s.a : s.b;
    text(
      (s.hot ? t('rival') : !s.style ? t('locked') : t('locked') + ' · ' + t('remaining')) +
        '   ' +
        options.join(!s.hot && !s.style ? ' / ' : '  '),
      300,
      355,
      28,
      orange() ? color[0] : color[1],
      543,
    );
    for (let i = 0; i < n; i++) {
      let [x, y] = xy(i),
        h = n > 5 ? 110 : 170,
        yes = hand().includes(i + 1),
        on = sel === i + 1,
        col = orange() ? color[1] : color[0];
      if (on) y -= 9;
      box(x - 50, y - h / 2 + 5, 100, h, '#d5c2a4', null, 18);
      box(
        x - 50,
        y - h / 2,
        100,
        h,
        !yes ? '#ede6d7' : on ? '#ffdfa0' : orange() ? '#fce1b5' : '#d6eaf0',
        on ? rust : yes ? col : line,
        17,
        on ? 5 : 2,
      );
      if (!yes) {
        text('×', x, y, 48, '#bca98a');
        continue;
      }
      local(x, y - h * 0.23, 0, () => {
        let r = n > 5 ? 0.74 : 1;
        c.scale(r, r);
        circle(0, 10, 16, col);
        for (let j = 0; j < 4; j++) circle(-24 + j * 16, -6 - Math.sin((j * Math.PI) / 3) * 11, 7, col);
      });
      text(i + 1, x, y + h * 0.224, 47, col);
    }
  }
  function ui() {
    let prev = s.log.at(-1),
      tied = prev && prev[0] === prev[1];
    stats(
      ['round', Math.min(n, s.log.length + 1) + ' / ' + n],
      ['pool', s.pot],
      ['rival', t(s.hot ? 'two' : ['hint', 'bold', 'save', 'read'][s.style])],
    );
    say(
      ended()
        ? tied
          ? 'split'
          : s.score[0] > s.score[1]
            ? 'blue'
            : s.score[0] === s.score[1] ? 'tie' : 'orange'
        : s.hot
          ? !s.relay ? ['pick', 'give', 'pick2', 'return'][turn] :
            R.orangeFirst(s) ? ['pick2','giveBlue','blueTurn','leadOrange'][turn]
              : ['pick','give','pick2','leadBlue'][turn]
          : tied
            ? 'roll'
            : prev
              ? 'last'
              : 'intro',
      '',
      prev ? { a: prev[0], b: prev[1], side: t(prev[0] > prev[1] ? 'catA' : 'catB'), n: prev[2] } : {},
    );
    tools(
      [
        s.hot ? 'cpu' : 'two',
        () => {
          F.pref.hot = !s.hot;
          const old = played() ? session() : null;
          s = other?.s || R.start(l, !s.hot);
          sel = other?.sel ?? null;
          secret = other?.secret ?? null;
          turn = other?.turn || 0;
          other = old;
          review();
        },
      ],
      !ended() &&
        (cover()
          ? [turn===3 && s.relay ? 'continueBid' : 'pass', () => (turn = turn === 1 ? 2 : 0), 'prime']
          : ['bid', bid, 'prime', sel === null]),
    );
  }
  return {
    draw: paint,
    up,
    ui,
    keys: [['← → · 1–' + n, 'chooseKey'], ['Enter', 'bid', 'pass']],
    key(code, { confirm, digit }) {
      if (ended()) return;
      if (cover()) return confirm && F.activate('pass','continueBid');
      const cards = hand();
      if (digit && digit <= n) sel = cards.includes(digit) ? digit : null;
      else if (code === 'ArrowLeft' || code === 'ArrowRight') {
        const from = cards.indexOf(sel);
        sel = from < 0 ? (code === 'ArrowLeft' ? cards.at(-1) : cards[0])
          : cards[F.choose(code, from, cards.length, 1)];
      } else if (confirm && sel != null) bid();
      else if (code === 'Escape') sel = null;
      else return false;
      return true;
    },
    inProgress: () => played() || !!other,
    save: () => ({ ...session(), other }),
    restart: () => ({ hot: s.hot, other }),
    result: () => s.score.join('  /  '),
  };
});
