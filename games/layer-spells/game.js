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

  const ripple = (x, y, z = 1) =>
    g(
      x,
      y,
      li('M-19 -4q5 6 11 0t11 0t11 0M-10 5q6 5 11 0t9 0', '#5397a6', 2.1) +
        li('M-17 0l5 1m9 -1h4M6 8h6', '#f8f8e4', 2),
      z,
    );

  const coin = (x, y, z = 1) =>
    g(
      x,
      y,
      c(0, 1, 12, '#c88636') +
        c(0, -1, 12, '#f3c962', '#996234') +
        c(0, -1, 8, '#e9ae46', '#fff0a1', 1.3) +
        q(-3, -4, 6, 6, '#b47937', 1.2, '#a66631', 1) +
        li('M-7 -8l4 -2', '#ffffcb', 2),
      z,
    );
  const shield = (x, y, z = 1) => g(x, y, gear(0, 0, 1, 0.78), z);

  const drops = ['#73b4c8', '#e4b754', '#df8365'];
  const symbol = (v, x, y, z = 1) =>
    g(
      x,
      y,
      [
        d('M0 -19Q-20 5 -10 13Q-1 22 10 12Q18 4 0 -19Z', '#68abc6') + li('M-7 2q-3 6 2 8', W, 2.5),
        d('M-3 -19L-14 3L-3 2L-6 19L14 -7L3 -6L12 -19Z', '#ffda65') + li('M-2 -14l-6 11', W, 2),
        d('M-4 -20Q-16 -3 -14 6Q0 28 13 7Q18 -5 7 -12L5 -5Q-4 -11 -4 -20Z', '#ec885c') +
          d('M-3 -1q-13 17 5 15Q8 10 -3 -1', '#ffe7a1', N),
      ][v],
      z,
    );
  const flask = (x, y, layers, z = 1) =>
    g(
      x,
      y,
      shade(0, 93, 64) +
        d(
          'M-24 -76V-52Q-59 -31 -58 15L-55 63Q-53 89 -29 90H32Q55 87 56 62L58 9Q58 -28 24 -52V-76Z',
          '#ebf3ed',
          K,
          2.6,
        ) +
        q(-23, -99, 46, 25, oak, 4) +
        stitch(-20, -97, 40, 17, K) +
        q(-32, -84, 64, 16, '#c6e0da', 6) +
        loop(layers.length, (i) => {
          let v = +layers[i],
            h = Math.min(34, 112 / layers.length);
          return g(
            0,
            81 - h * (layers.length - i),
            q(-47, 0, 94, h, drops[v], Math.min(h / 3, 8), K, 1.15) +
              li('M-34 3h20M24 3h8', W, 1.3) +
              symbol(v, 0, h * 0.55, h / 45),
          );
        }) +
        li('M-17 -55Q-50 -36 -48 -5M-48 4v10M-48 29v9', W, 5) +
        li('M40 -30q10 15 9 28', B, 2),
      z,
    );

  const target = (x, y, n) => star(x, y, 0.65) + pen(x + 26, y + 6, n, 18, J);
  const pageNote = (v, x = 200, y = 23) => pen(x, y, v, 17, J);
  const fxLine = (x1, y1, x2, y2) => inert(li('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, rose, 4));
  const finish = (view) => Ink.mount(rules, { describe: (n) => (n === -99 ? '×' : String(n)), ...view });
  // A recipe code is an inventory, not executable data. Validate all counts, then solve it.
  const recipe = {
    control(v, key, label) {
      const i = +key, word = k => label('spell', k);
      if (i < 8) return [word(3) + ' ' + (i + 1) + ' · ' + word(v.layers[i])];
      if (i < 14) return [word(4) + ' ' + (i - 9) + ' · ' + label('heart', 0) + ' ' + v.crew[i - 10][0]];
      if (i < 24) return [word(4) + ' ' + (i - 19) + ' · ' + word(5), !!v.crew[i - 20][1]];
      if (i === 34) return [word(6), !!v.wind];
      const full = [v.layers.length <= 4, v.layers.length >= 8, v.crew.length <= 2, v.crew.length >= 4];
      return [word(i % 2 ? 7 : 8) + ' · ' + word(i < 32 ? 3 : 4), undefined, full[i - 30]];
    },
    height: 296,
    open(code, strict) {
      if (/^B[012]{4,8}:[1-8]{2,4}:[01]{2,4}:[01]$/.test(code)) {
        const [layers, hp, fire, turn] = code.slice(1).split(':');
        if (hp.length === fire.length)
          return {
            layers: [...layers].map(Number),
            crew: [...hp].map((h, i) => [+h, +fire[i]]),
            wind: +turn,
          };
      }
      if (!strict)
        return {
          layers: [0, 1, 2, 0, 2, 1],
          crew: [
            [3, 1],
            [3, 0],
            [4, 0],
          ],
          wind: 0,
        };
    },
    code(v) {
      return (
        'B' +
        v.layers.join('') +
        ':' +
        v.crew.map((a) => a[0]).join('') +
        ':' +
        v.crew.map((a) => a[1]).join('') +
        ':' +
        v.wind
      );
    },
    decode(code) {
      let v = this.open(code),
        row = [v.layers.join(''), v.crew, 1, 0, v.layers.length, v.wind],
        s = rules.start(row);
      row[3] = rules.solve(s)?.length || 0;
      return row;
    },
    check(v) {
      return this.decode(this.code(v))[3];
    },
    toggle(v, k) {
      k = +k;
      if (k < 8) v.layers[k] = (v.layers[k] + 1) % 3;
      else if (k < 14) v.crew[k - 10][0] = (v.crew[k - 10][0] % 8) + 1;
      else if (k >= 20 && k < 24) v.crew[k - 20][1] ^= 1;
      else if (k === 30 && v.layers.length > 4) v.layers.pop();
      else if (k === 31 && v.layers.length < 8) v.layers.push(0);
      else if (k === 32 && v.crew.length > 2) v.crew.pop();
      else if (k === 33 && v.crew.length < 4) v.crew.push([3, 0]);
      else if (k === 34) v.wind ^= 1;
    },
    draw(v) {
      const slot = (x, y, n, k) => choice(k, soft(x - 22, y - 22, 44, 44, W) + pen(x, y + 7, n, 22));
      return (
        flat(v.layers, (a, i) =>
          choice(i, g(25 + i * 50, 29, soft(-22, -22, 44, 44, drops[a], K) + symbol(a, 0, 0, 0.88))),
        ) +
        slot(140, 86, '−', 30) +
        slot(200, 86, '+', 31) +
        choice(34, soft(257, 64, 64, 44, v.wind ? Y : W) + arr(289, 86, 0, J, 0.93)) +
        flat(v.crew, ([hp, fire], i) =>
          g(
            50 + i * 100,
            160,
            choice(
              i + 10,
              soft(-41, -40, 82, 80, W) + animal(0, -10, 4 + (i % 3), 0.69) + pen(0, 33, hp, 18),
            ) +
              choice(
                i + 20,
                soft(-32, 45, 64, 38, fire ? '#ffbe92' : W) +
                  symbol(2, 0, 64, 0.66) +
                  (fire ? '' : li('M-16 72l32 -16', K, 3)),
              ),
          ),
        ) +
        slot(168, 271, '−', 32) +
        slot(231, 271, '+', 33)
      );
    },
  };
  const enemy = (x, y, z, id, hp, barrier, after) =>
    g(
      x,
      y,
      shade(0, 18, 27) +
        animal(0, -6, 4 + (id % 3), 0.73, hp === 0 ? 2 : 0, 8 - id * 4) +
        (barrier ? g(-18, 5, symbol(2, 0, 0, 0.96) + li('M-10 -20l-4 -6', O, 2)) : '') +
        pen(0, 36, after != null ? hp + ' → ' + after : hp, 18, after != null && after < hp ? R : J),
      z,
    );
  const castNote = (s, post) => {
    const spell = post.act;
    // The front after rotation need not be the enemy we just hit.
    if (!spell.includes('0')) {
      const hits = s.crew.filter(([hp, , id]) => post.crew.find(e => e[2] === id)?.[0] !== hp);
      if (!hits.length) return T('shielded');
      if ((spell === '11' || spell === '12') && s.crew.slice(0, 2).some(e => e[1]))
        return T('partlyShielded');
    }
    const chain = s.wet && (spell === '1' || spell === '11');
    return T('spell' + spell + (chain ? 'Wet' : ''));
  };
  function compare(s, tool, pick) {
    const samples = rules.recipes(s);
    const left = s.right === null ? [T('pour'), T('mix'), T('pull')] : ['A', 'A+B', 'B'];
    const art = flat(samples, ({ moves, frames, result }, i) => {
      const text = moves.map(m => left[m]).join(' → ');
      // The icons already show the sequence. Keep the first action legible in narrow views.
      const caption = s.right === null ? left[moves[0]] : text;
      const spells = flat(frames, (frame, j) => {
        const x = frames.length === 1 ? 77 : 44 + j * 64;
        return flat([...frame.act], (v, k) => symbol(+v, x + (k - (frame.act.length - 1) / 2) * 31, 8, 0.83));
      });
      const enemyRow = (frame, y) => flat(frame.crew, ([hp, fire, id], j) =>
        g(178 + j * 55, y,
          c(0, 0, 21, fire ? '#fac39d' : '#e2edc4', fire ? R : L, 1.6) +
          pen(0, 6, hp, 18, J) + pen(-16, -12, String.fromCharCode(97 + id), 13, K)));
      return choice('line' + i, g(0, 69 + i * 138,
        soft(8, -61, 384, 123, pick === i ? '#fff1bc' : ivory, pick === i ? J : L, 15, pick === i ? 3.2 : 1.5) +
        pen(77, -27, caption, Math.min(17, 200 / caption.length)) + spells +
        (frames.length > 1 ? arr(76, 9, 0, J, 0.45) + enemyRow(frames[0], -26) : '') +
        enemyRow(result, frames.length > 1 ? 28 : 0) +
        (result.end > 0 ? Ink.tick(258, frames.length > 1 ? 29 : 0, 1.35) : '') +
        (result.end < 0 ? Ink.cross(138, 41, 0.85) : '') +
        (frames[0].wet ? ripple(frames.length > 1 ? 39 : 29, 39, 0.75) : '') +
        (frames.length > 1 && result.wet ? ripple(110, 39, 0.75) : '') +
        pen(75, 46, '+' + moves.length, 16, J)
      ), text);
    });
    return {
      art, h: samples.length * 138,
      count: T('step') + ' ' + s.steps + '/' + s.turns,
      buttons: tool('backMix', '↶ ' + T('select')) + tool('ok', T('firstCast'), 'strong'),
      note: T('splitTip'),
    };
  }
  const draw = (s, { selected, tool, fx }) => {
    if (!fx && selected?.line != null) return compare(s, tool, selected.line);
    const m = fx?.m ?? selected,
      post = m != null ? rules.apply(s, m) : null;
    const v = fx ? post : s;
    let art =
      soft(8, 12, 384, 129, v.wet ? '#d6ebed' : '#f4ead3', L) +
      loop(4, (i) => {
        let slot = v.crew[i];
        return slot
          ? enemy(
              56 + i * 95,
              79,
              1.05,
              slot[2] ?? i,
              slot[0],
              slot[1],
              post && !fx ? (post.crew.find((e) => e[2] === slot[2])?.[0] ?? 0) : null,
            )
          : g(56 + i * 95, 79, stitch(-30, -30, 60, 60) + glint(0, 0, 0.55));
      });
    if (v.wet) art += ripple(199, 130, 1.15);
    if (v.wind) art += arr(378, 25, 0, O, 0.76) + dash(v.ember ? 'M72 25H360' : 'M22 25H360', O);
    if (v.ember) art += g(32, 27, symbol(2, 0, 0, 0.7) + pen(21, 5, 2 - (v.steps % 2), 16, R));
    const dual = s.right !== null;
    if (dual) {
      art += loop(2, (i) => {
        const data = i ? v.right : v.layers,
          x = 86 + 224 * i;
        const label = i ? 'B' : 'A';
        const body = g(
          x,
          254,
          flask(0, 0, data, 0.95) +
            g(-48, -77, c(0, 0, 15, ivory, i ? rose : J, 2) + pen(0, 6, label, 17, i ? R : J)),
        );
        return data && !fx && !s.end ? choice(i ? 2 : 0, body, label) : body;
      });
      art += (post ? '' : arr(161, 248, 0, J, 0.66) + arr(239, 248, 180, R, 0.66)) + target(178, 337, s.par);
    } else
      art +=
        (v.end || fx
          ? flask(98, 264, v.layers, 1.06)
          : choice(0, flask(98, 264, v.layers, 1.06), T('pour'))) +
        q(40, 377, 116, 34, W, 10, L) +
        pen(98, 400, T('left') + ' ' + v.layers.length, 17);
    const ops = rules.moves(s);
    const labels = ['pour', 'mix', 'pull'];
    art += flat(ops, (i) => {
      const z = rules.spell(s, i),
        chosen = m === i;
      if (dual) {
        const label = ['A', 'A + B', 'B'][i];
        return choice(
          i,
          g(
            71 + 129 * i,
            385,
            soft(-58, -25, 116, 48, chosen ? '#ffe3a3' : ivory, chosen ? R : L, 11, chosen ? 2.5 : 1.3) +
              pen(i === 1 ? -29 : -19, 6, label, 16) +
              flat([...z], (el, j) => symbol(+el, 24 + (j - (z.length - 1) / 2) * 24, 0, 0.72)),
          ),
          label,
        );
      }
      return choice(
        i,
        g(
          286,
          188 + i * 65,
          soft(-103, -28, 206, 56, chosen ? '#ffe3a3' : ivory, chosen ? R : L, 13, chosen ? 2.6 : 1.3) +
            flat([...z], (el, j) => symbol(+el, -70 + (j - (z.length - 1) / 2) * 28, 0, 0.78)) +
            pen(20, 6, T(labels[i]) + (i === 2 ? ' ×' + s.pipettes : ''), 17, chosen ? R : J),
        ),
        T(labels[i]),
      );
    });
    if (dual && post && !fx) {
      art +=
        flat(post.crew, (enemy, i) =>
          g(198, 184 + i * 37, c(0, 0, 16, enemy[1] ? '#fac39d' : '#e2edc4') + pen(0, 6, enemy[0], 17)),
        ) + (post.end === 1 ? Ink.tick(198, 195, 1.3) : '');
    } else if (post && !fx) {
      art +=
        flat(post.crew, (enemy, i) =>
          g(211 + i * 50, 386, c(0, 0, 18, enemy[1] ? '#fac39d' : '#e2edc4') + pen(0, 6, enemy[0], 17)),
        ) +
        (post.end === 1 ? Ink.tick(290, 387, 1.4) : '') +
        (post.wet ? ripple(212, 411, 0.8) : '');
    } else if (!dual) art += target(280, 384, s.par);
    return {
      art,
      h: 420,
      count: T('step') + ' ' + v.steps + '/' + v.turns,
      buttons:
        tool('clear', T('select'), '', selected == null) +
        (m === 1 && !fx ? tool('split', T('split')) : '') +
        tool('ok', T('confirm'), 'strong', !post),
      note: post ? castNote(s, post) : T(s.ember ? 'rekindle' : dual ? 'trialTip' : 'quick'),
    };
  };
  finish({
    describe: (n) => (n === -99 ? '×' : String(-n)),
    creator: recipe,
    draw,
    select(s, m, a) {
      if (m === 'split' && a === 1) return { selected: { line: 0 } };
      if (a?.line != null) {
        if (m === 'backMix') return { selected: 1 };
        if (m === 'ok') return { move: rules.recipes(s)[a.line].moves[0] };
        if (typeof m === 'string' && m.startsWith('line')) return { selected: { line: +m.at(-1) } };
      }
      return m === 'ok' && a != null ? { move: a } : { selected: typeof m === 'number' ? m : null };
    },
    animate: (s, u, m) => [{ m, ms: 265, text: castNote(s, u) }],
    value: (s) => -s.steps,
    tutorial: () =>
      flask(68, 73, '012', 0.64) +
      arr(139, 78, 0, J, 0.85) +
      symbol(0, 192, 70, 1.28) +
      symbol(1, 239, 70, 1.28) +
      ripple(323, 106) +
      enemy(325, 66, 0.9, 1, 3, true),
    result: (s) =>
      T(s.end === 1 ? 'passed' : 'retryNote') + ' · ' + T('step') + ' ' + s.steps + ' / ★ ' + s.par,
  });
})();

