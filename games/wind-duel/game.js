(function () {
  'use strict';
  // Solve the joint moves on pairs of positions. A score of zero includes perpetual play.
  const vectors = [-4, 1, 4, -1];
  function sail(s, x, d) {
    if (s.swirls?.includes(x)) d = (d + (s.ebb ? 3 : 1)) % 4;
    const y = x + vectors[d];
    return y < 0 || y >= s.size || Math.abs((y % 4) - (x % 4)) > 1 || s.rocks.includes(y) ? x : y;
  }
  function shift(s, d) {
    const [a, b] = s.pos,
      x = sail(s, a, d),
      y = sail(s, b, d);
    return x === y || (x === b && y === a) ? [a, b] : [x, y];
  }
  const moves = s => [0, 1, 2, 3].filter(d => shift(s, d).some((p, i) => p !== s.pos[i]));
  function goal(s) {
    const [x, y] = s.pos.map((p, i) => p === s.flags[i]);
    return x && y ? 2 : x ? 1 : y ? -1 : 0;
  }
  function start([a, b, A, B, size, ...rocks]) {
    const plan = Array.isArray(rocks[0]),
      swirls = plan ? rocks.shift() : [];
    const tides = rocks[0] === 'tide';
    if (tides) rocks.shift();
    return { plan, swirls, ...(tides ? { tides, ebb: false } : {}), pos: [a, b], flags: [A, B], rocks, size, turn: 0, ply: 0, visited: [] };
  }
  // A becalmed boat reverses every current for the next turn. Distinguish
  // both phases when counting repeated positions and solving the endgame.
  const key = s => s.pos[0] * 64 + s.pos[1] * 2 + s.turn + (s.ebb ? 2048 : 0);
  function next(s, m) {
    const pos = shift(s, m);
    if (!s.tides) return { ...s, pos };
    const held = pos.some((p, i) => p === s.pos[i]);
    return { ...s, pos, ebb: held ? !s.ebb : s.ebb };
  }
  function apply(s, m) {
    const a = { ...next(s, m), turn: 1 - s.turn, ply: s.ply + 1, visited: [...s.visited, key(s)] };
    a.end =
      goal(a) || (!moves(a).length || a.visited.filter(x => x === key(a)).length >= 2 || a.ply >= 80 ? 2 : 0);
    return a;
  }
  let cached, cache;
  function policy(s) {
    const id = [s.tides ? 1 : 0, s.size, ...s.flags, -1, ...(s.swirls || []), -1, ...s.rocks].join();
    if (id === cached) return cache;
    const todo = [],
      scores = new Int16Array(s.tides ? 4096 : 2048);
    for (const ebb of s.tides ? [false, true] : [false]) {
      for (let i = 0; i < s.size; i++)
        for (let j = 0; j < s.size; j++) {
          if (i === j || s.rocks.includes(i) || s.rocks.includes(j)) continue;
          const p = { ...s, ebb, pos: [i, j], turn: 0 };
          if (goal(p)) {
            const v = goal(p) === 2 ? 0 : goal(p) * 512;
            scores[key(p)] = v;
            scores[key(p) + 1] = -v;
            continue;
          }
          const dest = moves(p).map(m => key(next(p, m)));
          if (dest.length) todo.push([key(p), dest]);
        }
    }
    // Assign forced mates in increasing distance so a known loss is delayed as long as possible.
    let pending = true;
    for (let depth = 1; pending && depth < 511; depth++) {
      pending = false;
      for (const [k, edges] of todo)
        for (let turn = 0; turn <= 1; turn++) {
          if (scores[k + turn]) continue;
          let best = Infinity;
          for (const p of edges) {
            const v = scores[p + 1 - turn];
            best = Math.min(best, Math.abs(v) <= 512 - depth ? 0 : v);
          }
          if (best !== 0) {
            scores[k + turn] = Math.sign(-best) * (512 - depth);
            pending = true;
          }
        }
    }
    cache = scores;
    cached = id;
    return scores;
  }
  function hint(s) {
    const scores = policy(s);
    let best = -Infinity,
      move = null;
    for (const m of moves(s)) {
      const a = apply(s, m),
        score = a.end === 2 ? 0 : -scores[key(a)];
      if (score > best) {
        move = m;
        best = score;
      }
    }
    return move;
  }
  const rules = { start, moves, apply, hint, policy, key, shift };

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
  function swirl(x, y, z, ebb = false, tidal = false) {
    const curl =
      li('M-29 7A30 30 0 1 1 9 30M-23 -18l6 2M24 -15l5 3', '#548ca3', 2.3) +
      d('M12 24L0 29 12 35Z', '#487c91', '#487c91') +
      li('M11 12C-10 25 -23 -2 -7 -12Q12 -26 16 -5Q15 5 3 6Q-5 6 0 -2', '#548ca3', 2.1);
    return g(
      x,
      y,
      c(0, 0, 38, ebb ? '#d3cced' : '#b1d5da', B, 1) +
        (ebb ? '<g transform="scale(-1,1)">' : '<g>') + curl +
        g(26, -26, c(0, 0, 13, W, J) + li('M-8 1Q-8 -10 2 -8Q10 -6 6 5', J, 2.5) + d('M1 2L4 9 10 3Z', J, J, 1)) + '</g>',
      z, 0, 1, tidal ? 'data-tide="' + (ebb ? 'ccw' : 'cw') + '"' : '',
    );
  }
  function preview(s, m, x, y, z) {
    const dest = rules.shift(s, m);
    return s.pos
      .map((p, j) => {
        const a = dest[j],
          dx = x(a) - x(p),
          dy = y(a) - y(p);
        if (p === a) return cross(x(p) - 21 * z, y(p) - 21 * z, 0.9 * z);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        return g(x(p) + dx / 2, y(p) + dy / 2, c(0, 0, 18, W, hues[j], 2) + arr(0, 0, angle, hues[j], 0.88), z);
      })
      .join('');
  }

  const hues = ['#508565', '#d5644a'];
  function skiff(x, y, k, z = 1, a = 0) {
    return g(
      x,
      y,
      e(0, 25, 32, 5, '#5c96a850', N) +
        li('M0 -32v52', K, 3) +
        d('M-4 -26L-24 8 -3 8Z', W) +
        d('M3 -29Q24 -17 24 9L3 8Z', hues[k]) +
        li('M9 -18l7 9', W, 1.6) +
        (k ? dot(11, 0, 4, W) : d('M11 -6l5 8H6Z', W, N)) +
        d('M-30 14L28 13 18 24 -18 24Z', T) +
        li('M-23 18H21M-22 27q7 5 13 0q8 5 16 0q6 5 14 0', W, 1.6),
      z,
      a,
    );
  }
  function harbor(x, y, k, z) {
    return g(
      x,
      y,
      e(-2, 22, 26, 8, '#f9e1a2') +
        li('M-13 -28V22', K, 3) +
        d(k ? 'M-11 -26Q0 -33 21 -24L20 1Q0 -7 -11 2Z' : 'M-11 -27L24 -12 -11 2Z', hues[k]) +
        (k ? dot(4, -15, 4.8, W) : d('M1 -18l5 9H-4Z', W, N)) +
        li('M2 17h9m-3 5h9', O, 2),
      z,
    );
  }
  function arrows(h, ok, on) {
    return ['↑', '→', '↓', '←']
      .map((b, i) => (ok.includes(i) ? h.tool(i, b, on === i ? 'strong' : '') : `<button disabled>${b}</button>`))
      .join('');
  }
  const view = {
    duo: true,
    draw(s, h) {
      const step = s.size === 20 ? 82 : 94,
        x = i => 200 + step * ((i % 4) - 1.5),
        y = i => 8 + step * (0.5 + Math.floor(i / 4)),
        z = step / 84;
      let art = loop(s.size, i =>
        g(
          x(i),
          y(i),
          q(-40, -40, 80, 80, i % 2 === Math.floor(i / 4) % 2 ? '#cae3db' : '#d8ebe4', 12, '#94babc', 1.15) +
            li('M-30 -18q4 4 9 0t9 0M12 20q4 4 9 0t9 0', W, 2) +
            (s.rocks.includes(i)
              ? e(0, 17, 29, 7, '#a5caca', N) +
                d('M-26 16L-15 -12 -4 -23 11 -20 25 10 17 18Z', '#aea699') +
                d('M-16 -12L-5 -22 12 -19 5 -7Z', '#e4dfc6', K, 1.2) +
                li('M5 -5l5 16M-13 0l-4 8', K, 1.6)
              : ''),
          z,
        ),
      );
      for (const p of s.swirls || []) art += swirl(x(p), y(p), z, s.ebb, s.tides);
      s.flags.forEach((p, k) => {
        art += harbor(x(p), y(p), k, z);
      });
      s.pos.forEach((p, k) => {
        const b = h.fx?.to[k] ?? p,
          flag = s.flags.includes(b);
        let boat = skiff(flag ? 10 : 0, flag ? 10 : 0, k, z * (flag ? 0.73 : 1), h.fx ? 6 : -3);
        if (h.fx) boat = `<g class="rush" style="--dx:${x(p) - x(b)}px;--dy:${y(p) - y(b)}px">${boat}</g>`;
        art += g(x(b), y(b), boat);
      });
      if (h.selected != null) art += preview(s, h.selected, x, y, z);
      const tide = s.ebb ? '↶' : '↷';
      const flip = s.tides && h.selected != null && next(s, h.selected).ebb !== s.ebb;
      return {
        art,
        h: (step * s.size) / 4 + 16,
        count: h.T('turn') + ' ' + h.T(s.turn ? 'red' : 'green') + '  ·  ' + s.ply + ' / 80',
        buttons: arrows(h, rules.moves(s), h.selected),
        note: s.tides
          ? (flip ? tide + ' → ' + (s.ebb ? '↷' : '↶') + '  ' + h.T('tideFlip') : tide + '  ' + h.T('tideNow'))
          : h.vs ? h.T('duo') + ' · ' + h.T('turn') + ' ' + h.T(s.turn ? 'red' : 'green') : '',
      };
    },
    select: (s, k, j) => ((s.swirls?.length || s.plan) && j !== k ? { selected: k } : { move: k }),
    animate: (s, a) => [{ ms: 322, to: a.pos }],
    result: s => BooplandI18n.t(s.end === 2 ? 'tie' : s.end === 1 ? 'greenWin' : 'redWin'),
    tutorial: () =>
      skiff(62, 67, 0, 1.1) +
      arr(116, 72) +
      harbor(166, 67, 0, 1) +
      skiff(331, 69, 1, 1.1) +
      arr(273, 73, 180) +
      harbor(222, 67, 1, 1),
    cover: () =>
      g(
        320,
        196,
        d('M-226 18Q-206 -54 -12 -24T237 20Q255 87 83 113T-226 18', '#b4d8d6', N) +
          li('M-213 11q13 11 26 0t26 0m195 71q17 12 36 0t34 0M-75 93q8 7 18 1t20 0', W, 4) +
          skiff(-92, -16, 0, 2.63, -7) +
          skiff(91, 6, 1, 2.43, 8) +
          g(-16, -108, li('M-69 -9h87q34 0 27 -20q-5 -10 -15 2M-52 6h112q28 0 19 14q-3 5 -11 0', B, 4.8)),
      ),
  };

  // The player can move a boat or flag, add currents and reefs and test a forced win.
  view.creator = {
    control(a, key, label) {
      const tool = key[0] === 't', i = +key.slice(1);
      const part = tool ? key[1] : a.cells[i];
      const name = label('harbor', '.#~abAB'.indexOf(part));
      return [tool ? name : label('tile') + ' ' + (i + 1) + ' · ' + name, a.tool === part];
    },
    metric: 'duel',
    pending: a => a.tool != null,
    height: 436,
    open(code, strict = false) {
      if (!code && !strict) code = 'W..a#.A..##..b.~B';
      if (!/^W[.#~abAB]{16}$/.test(code) || [...'abAB'].some(k => code.split(k).length !== 2)) return null;
      return { cells: [...code.slice(1)], tool: null };
    },
    code(a) {
      return 'W' + a.cells.join('');
    },
    row(a) {
      const at = ch => a.cells.flatMap((v, i) => (v === ch ? [i] : []));
      return [...'abAB'].map(k => at(k)[0]).concat([16, at('~'), ...at('#')]);
    },
    check(a) {
      const s = rules.start(this.row(a)),
        val = rules.policy(s)[rules.key(s)];
      return val > 432 ? 512 - val : 0;
    },
    decode(code) {
      const a = this.open(code, true);
      return a && this.check(a) ? this.row(a) : null;
    },
    toggle(a, key) {
      if (key[0] === 't') {
        a.tool = a.tool === key[1] ? null : key[1];
        return;
      }
      const j = +key.slice(1),
        k = a.cells[j],
        old = a.tool;
      if (old) {
        const i = a.cells.indexOf(old);
        a.cells[i] = 'abAB'.includes(k) ? k : '.';
        a.cells[j] = old;
        a.tool = null;
      } else if ('abAB'.includes(k)) a.tool = k;
      else a.cells[j] = k === '.' ? '#' : k === '#' ? '~' : '.';
    },
    draw(a, T) {
      const piece = k =>
        k === '#'
          ? d('M-22 18L-11 -14 4 -21 15 -10 24 17Z', '#ada596') + li('M-11 -13l14 10 12 -6', K, 2)
          : k === '~'
            ? swirl(0, 0, 0.81)
            : k === '.'
              ? li('M-18 3q7 5 14 0t14 0', W, 2.8)
              : 'ab'.includes(k)
                ? skiff(0, 0, +(k === 'b'), 0.93)
                : harbor(0, 0, +(k === 'B'), 0.92);
      return (
        a.cells
          .map((v, i) =>
            hit(
              'p' + i,
              g(
                74 + (i % 4) * 84,
                43 + 84 * Math.floor(i / 4),
                q(-39, -39, 78, 78, v === a.tool ? '#ffe79e' : '#d5e8e0', 12, B) + piece(v),
              ),
            ),
          )
          .join('') +
        [...'abAB']
          .map((v, j) =>
            hit(
              't' + v,
              g(74 + 84 * j, 391, q(-37, -36, 74, 72, v === a.tool ? '#f8d889' : W, 15, L) + piece(v)),
            ),
          )
          .join('')
      );
    },
  };

  Ink.mount(rules, view);
})();
