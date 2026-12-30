(function () {
  'use strict';
  // An appetite is a bit mask. A guest with two portions takes two separate trips down the flume.
  function start([prefs, fruit, pattern = '0', big = -1, pairs, tide]) {
    return {
      pairs,
      ...(tide == null ? {} : { tide }),
      prefs,
      stock: [...fruit].map(Number),
      pattern,
      need: prefs.map((_, i) => (i === big ? 2 : 1)),
      servings: prefs.map(() => []),
      used: 0,
    };
  }
  const moves = s =>
    s.pairs
      ? s.pairs.flatMap((pair, i) => (pair[0] === pair[1] ? [i * 2] : [i * 2, i * 2 + 1]))
      : [...new Set(s.stock)];
  const reverse = s => s.pattern[s.used % s.pattern.length] === '1';
  function take(s, m) {
    const order = s.prefs.map((_, i) => i);
    if (reverse(s)) order.reverse();
    return order.find(i => s.need[i] > 0 && (s.prefs[i] >> m) & 1) ?? -1;
  }
  function single(s, m) {
    const who = take(s, m),
      need = s.need.slice(),
      stock = s.stock.slice();
    stock.splice(stock.indexOf(m), 1);
    const servings = s.servings.map(x => x.slice());
    if (who >= 0) {
      need[who]--;
      servings[who].push(m);
    }
    return {
      ...s,
      need,
      stock,
      servings,
      who,
      ...(who >= 0 && m === s.tide ? { pattern: reverse(s) ? '0' : '1' } : {}),
      last: m,
      used: s.used + 1,
      end: who < 0 ? -1 : !stock.length ? 1 : 0,
    };
  }
  function apply(s, m) {
    if (!s.pairs) return single(s, m);
    const pairs = s.pairs.slice(),
      pair = pairs.splice(m >> 1, 1)[0],
      a = single(s, pair[m % 2]),
      b = a.end ? a : single(a, pair[1 - (m % 2)]);
    return { ...b, pairs };
  }
  function hint(s) {
    return moves(s).find(m => {
      const a = apply(s, m);
      return a.end ? a.end === 1 : hint(a) != null;
    });
  }
  function quality(s) {
    if (s.end) return s.servings.reduce((n,items) => n + items.length,0);
    return Math.max(...moves(s).map(m => quality(apply(s,m))));
  }
  const rules = { start, moves, apply, hint, reverse, take, single, quality };

  if (typeof module === 'object' && module.exports) {
    module.exports = rules;
    return;
  }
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
    T,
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
    stroke,
    hit,
    shade,
    glint,
    star,
    arr,
    heart,
    tick,
    cross,
    animal,
    buddy,
    fruit,
    gear,
    defs,
  } = Ink;
  function delivery(s, m, x) {
    const pair = s.pairs[m >> 1],
      a = rules.single(s, pair[m % 2]),
      b = rules.apply(s, m);
    const order = a.end ? [a] : [a, b];
    return order
      .map(({ who }, j) => {
        const gx = 200 + 122 * ((m >> 1) - (s.pairs.length - 1) / 2) + 26 * (2 * ((m + j) % 2) - 1);
        const mark = g(gx, 290, c(0, 0, 13, J, W) + t(0, 6, j + 1, 16, W));
        return (
          mark +
          (who < 0
            ? cross(j ? 367 : 33, 203, 1.18)
            : g(
                x(who),
                203,
                c(0, 0, 23, '#fff8df', J, 2) +
                  fruit(0, 3, pair[(m + j) % 2], 0.94) +
                  c(-18, -15, 12, J, W) +
                  t(-18, -10, j + 1, 15, W),
              ))
        );
      })
      .join('');
  }

  function portrait(k, taste, need, items, z = 1) {
    const opts = [0, 1, 2, 3, 4].filter(x => (taste >> x) & 1);
    return (
      g(
        0,
        0,
        !need
          ? tick(0, -68, 1.05)
          : q(-40, -94, 80, 41, W, 13, L) +
              d('M-5 -54l4 8 8 -8', W, L, 1.2) +
              opts
                .map((id, i) =>
                  fruit(
                    (i - (opts.length - 1) / 2) * (opts.length > 2 ? 23 : 30),
                    -74,
                    id,
                    opts.length > 2 ? 0.64 : 0.85,
                  ),
                )
                .join(''),
        z,
      ) +
      buddy(0, 0, k, 0.96, need ? 0 : 1) +
      d('M-25 25Q-19 49 0 48Q21 49 25 25Z', '#88bdba') +
      li('M-19 32q19 6 38 0', W, 2.4) +
      items.map((id, i) => fruit(-6 + 11 * i, 20, id, 0.64)).join('') +
      loop(need, i => c((i - (need - 1) / 2) * 12, 38, 3.5, W, J, 1.3))
    );
  }
  function canal(y, rev) {
    return g(
      200,
      y,
      q(-189, -33, 378, 66, '#c7c687', 29) +
        q(-182, -25, 364, 50, '#aad6d4', 23, '#72999b') +
        loop(6, i =>
          g(-146 + 58 * i, 0, li('M-17 -14h19m-6 30h15', W, 2.4) + arr(0, 0, rev ? 180 : 0, '#528587', 0.68)),
        ) +
        loop(4, i => li(`M${-125 + i * 81} -31v5m0 52v5`, '#849154', 4)),
    );
  }
  const view = {
    describe: n => String(n),
    draw(s, h) {
      s = h.fx?.middle || s;
      const n = s.prefs.length,
        w = 378 / n,
        k = Math.min(1, w / 86),
        x = i => 200 + (i - (n - 1) / 2) * w,
        dir = rules.reverse(s);
      let art =
        loop(n, i => g(x(i), 104, portrait(i % 6, s.prefs[i], s.need[i], s.servings[i]), k)) +
        canal(203, dir) +
        loop(s.tide == null ? s.stock.length - 1 : 0, i =>
          arr(
            200 + (i - (s.stock.length - 2) / 2) * 36,
            254,
            s.pattern[(s.used + i + 1) % s.pattern.length] === '1' ? 180 : 0,
            J,
            0.75,
          ),
        );
      let menu = rules.moves(s);
      if (s.pairs)
        art += s.pairs
          .map((pair, j) =>
            g(
              200 + 122 * (j - (s.pairs.length - 1) / 2),
              321,
              q(-56, -41, 112, 82, '#ecd297', 18) +
                dash('M0 -28v56', K) +
                pair
                  .map((id, k) =>
                    hit(
                      pair[0] === pair[1] ? j * 2 : j * 2 + k,
                      g(26 * (2 * k - 1), 0, q(-25, -35, 50, 70, W, 18, L) + fruit(0, 0, id, 1.1)),
                      h.T('eat') + ' ' + (2 * j + k + 1),
                    ),
                  )
                  .join(''),
            ),
          )
          .join('');
      else
        art += menu
          .map((f, j) =>
            hit(
              f,
              g(
                200 + (j - (menu.length - 1) / 2) * Math.min(90, 378 / menu.length),
                312,
                shade(0, 32, 30) +
                (s.tide === f ? c(0, 0, 40, '#ffdc72', '#aa6329', 2.5) + star(-30,-28,.72) : '') +
                (s.tide != null && h.selected === f ? tick(30,-26,.88) : '') +
                  e(0, 0, 34, 30, '#f4e0bf', '#a98160') +
                  e(0, 0, 29, 25, W, L, 1.3) +
                  fruit(0, -3, f, 1.5) +
                  t(0, 58, '× ' + s.stock.filter(y => y === f).length, 19),
              ),
              h.T('eat') + ' ' + (j + 1),
            ),
          )
          .join('');
      if (s.tide != null && h.selected != null && !h.fx) {
        const a = single(s,h.selected);
        if (a.who < 0) art += cross(dir ? 33 : 367,203,1.19);
        else {
          art += g(x(a.who),203,c(0,0,22,'#fffcde',J,2) + fruit(0,0,h.selected,1.08));
          if (a.stock.length) art += g(200,254,q(-46,-15,92,30,W,12,L) + arr(0,0,reverse(a)?180:0,J,1.1));
        }
      }
      if (s.pairs && h.selected != null) art += delivery(s, h.selected, x);
      if (h.fx) {
        const [a, b] = [dir ? 368 : 32, h.fx.who < 0 ? (dir ? 30 : 370) : x(h.fx.who)];
        if (h.fx.who >= 0) art += g(b, 203, li('M-4 -5l24 -67M9 -3l17 -69', K, 3.1));
        art += g(b, 203, `<g class="rush" style="--dx:${a - b}px;--dy:0px">${fruit(0, 0, h.fx.f, 1.1)}</g>`);
      }
      return {
        art,
        h: 386,
        note: s.tide != null ? h.T('trialTip') : '',
        buttons: s.pairs || s.tide != null
          ? h.selected == null
            ? '<button disabled>' + h.T('go') + '</button>'
            : h.tool('ok', h.T('go'), 'strong')
          : '',
        count: h.T('left') + ' ' + s.stock.length + '    ' + (dir ? '←' : '→'),
      };
    },
    select: (s, k, j) => (!s.pairs && s.tide == null ? { move: k } : k === 'ok' || k === j ? { move: j } : { selected: k }),
    animate(s, a, m) {
      if (!s.pairs) return [{ who: a.who, f: m, ms: 327 }];
      const pair = s.pairs[m >> 1],
        first = pair[m % 2],
        other = pair[1 - (m % 2)],
        middle = rules.single(s, first);
      return [
        { who: middle.who, f: first, ms: 429 },
        ...(middle.end ? [] : [{ middle, who: a.who, f: other, ms: 433 }]),
      ];
    },
    result: s => BooplandI18n.t(s.end < 0 ? 'miss' : 'passed'),
    tutorial: () =>
      g(117, 77, portrait(1, 6, 1, []), 0.78) +
      g(282, 77, portrait(2, 1, 1, []), 0.78) +
      arr(216, 71) +
      fruit(171, 73, 0, 1.16),
    cover: () =>
      g(
        320,
        201,
        g(-200, 0, canal(92, false)) +
          g(-102, -23, portrait(0, 3, 1, []), 1.23) +
          g(80, -23, portrait(2, 1, 1, []), 1.23) +
          fruit(-95, 91, 1, 1.48) +
          fruit(54, 91, 0, 1.65) +
          li('M13 88l48 -45M39 97l25 -55', K, 3.7) +
          glint(124, 65),
      ),
  };

  Ink.mount(rules, view);
})();
