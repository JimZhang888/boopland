'use strict';
(() => {
  const xy = (i) => [54 + (i % 5) * 78, 58 + floor(i / 5) * 79],
    ends = [10, 14, 2, 22];
  let moving = false, carry = null;
  const cell = (x, y) => seq(25).find((i) => near(x, y, ...xy(i), 39));
  function route(high, map = s.map) {
    let a = high ? 2 : 10,
      b = high ? 22 : 14,
      cost = seq(25, () => 99),
      p = seq(25),
      q = [a];
    cost[a] = 0;
    while (q.length) {
      let i = q.shift();
      for (let j of [i - 1, i + 1, i - 5, i + 5]) {
        if (j < 0 || j >= 25 || abs((i % 5) - (j % 5)) > 1 || map[j] === 3) continue;
        let v = cost[i] + +(map[j] === (high ? 2 : 0));
        if (v < cost[j]) {
          cost[j] = v;
          p[j] = i;
          q.push(j);
        }
      }
    }
    let cells = [];
    if (cost[b] < 99)
      for (let i = b; ; i = p[i]) {
        cells.unshift(i);
        if (i === a) break;
      }
    return { cost: cost[b], cells };
  }
  function minMoves(map = s.map) {
    return max(route(true, map).cost, route(false, map).cost);
  }
  function viable(map, needed) {
    return needed <= min(...[0, 2].map((v) => map.filter((n) => n === v).length));
  }
  // Carry the shoal itself. The ground at its destination takes its place,
  // conserving both the amount of soil and the remaining hill / sea pairs.
  function coast(i) {
    if (!carry || ![0, 2].includes(s.map[i])) return null;
    const next = s.map.slice();
    next[carry.from] = next[i];
    next[i] = 1;
    const needed = minMoves(next);
    return { next, needed, ok: viable(next, needed) };
  }
  function transfer(a, i, next, needed) {
    s.sel = -1;
    s.hint = null;
    if (!viable(next, needed)) {
      flash(...xy(a), red);
      flash(...xy(i), red);
      tell('shortage', '', 2.5);
      return;
    }
    mark();
    s.map = next;
    flash(...xy(i));
    s.m++;
    if (!needed) end(true, 3 - s.m + s.par, () => t('move') + ' ' + s.m + ' / ' + s.par);
  }
  function make() {
    let best = -1,
      copy;
    for (let j = 0; j < 120; j++) {
      s.map = seq(25, (i) => (ends.includes(i) ? 1 : R() < L * 0.009 ? 3 : R() < 0.5 ? 0 : 2));
      let v = minMoves();
      if (
        v > best &&
        v <= min(5, 1 + floor(L / 4)) &&
        v <= min(...[0, 2].map((a) => s.map.filter((q) => q === a).length))
      ) {
        best = v;
        copy = s.map;
        if (v >= 1 + floor(L / 4)) break;
      }
    }
    s.map = copy;
    s.par = best;
  }
  function boat(x, y) {
    at(x, y, 1, 0, () => {
      path('M-25 4H25L14 18H-14Z', oak);
      line(0, -24, 0, 4);
      path('M3 -21V0H21Z', paper);
      path('M-3 -18V0H-19Z', pink);
    });
  }
  function land(x, y, v) {
    tile(x - 36, y - 33, 72, 65, ['#9fcbd4', '#f3d396', '#aecc85', '#bfb6a3'][v], '#806449', 10);
    if (v === 2) {
      dot(x, y + 6, 24, '#8baa5c', pine, 1, 11);
      path('M' + (x - 20) + ' ' + (y + 6) + 'q14 -43 39 0Z', leaf, pine);
    }
    if (v === 0)
      for (let u of [-7, 5]) path('M' + (x - 19) + ' ' + (y + u) + 'q6 7 13 0t13 0t13 0', null, paper, 2);
    if (v === 3) path('M' + (x - 20) + ' ' + (y + 12) + 'l6 -21 15 -12 19 28 -5 10Z', '#9d968a');
  }
  mount({
    count: 20,
    undo: true,
    animating: () => moving,
    tip: () => s.m ? t('shift') : t('tip'),
    restore() {
      carry = null;
    },
    init() {
      carry = null;
      s.sel = -1;
      s.high = false;
      s.m = 0;
      make();
    },
    buttons: () => [['tide', s.high ? t('high') : t('low'), 'on'], 'hint'],
    act(id) {
      carry = null;
      if (id === 'tide') {
        s.high = !s.high;
        return;
      }
      s.sel = -1;
      let a = route(true).cells.find((i) => s.map[i] === 2) ?? s.map.indexOf(2),
        b = route(false).cells.find((i) => s.map[i] === 0) ?? s.map.indexOf(0);
      if (a < 0 || b < 0) tell('undo');
      else s.hint = [a, b];
    },
    down(x, y) {
      let i = cell(x, y);
      carry = null;
      if (s.map[i] === 1 && !ends.includes(i)) {
        carry = { from: i, to: i };
        return;
      }
      if (i == null) return;
      if (s.map[i] === 2) {
        s.sel = i === s.sel ? -1 : i;
        return;
      }
      if (s.sel < 0 || s.map[i] !== 0) {
        tell('wrong');
        return;
      }
      const next = s.map.slice();
      next[s.sel] = next[i] = 1;
      transfer(s.sel, i, next, minMoves(next));
    },
    move(x, y) {
      if (carry) carry.to = cell(x, y);
    },
    cancel() {
      carry = null;
    },
    up(x, y) {
      if (!carry) return;
      const a = carry.from, i = cell(x, y), trial = coast(i);
      carry = null;
      if (trial) transfer(a, i, trial.next, trial.needed);
    },
    hud: () => t('move') + ' ' + s.m + '   ·   ★★★ ≤ ' + s.par,
    draw() {
      moving = false;
      const trial = carry && coast(carry.to);
      const map = trial ? trial.next : s.map;
      map.forEach((v, i) => {
        let [x, y] = xy(i);
        land(x, y, v);
        if (v === 1 && s.high) rect(x - 35, y - 33, 70, 65, '#6db2d1a1', null, 10);
        if ((s.high && v === 2) || (!s.high && v === 0))
          fade(0.33, () => rect(x - 35, y - 33, 70, 65, paper, null, 10));
      });
      for (let h of [false, true]) {
        let r = route(h, map);
        fade(s.high === h || !r.cost ? 0.95 : trial ? 0.7 : 0.25, () => {
          for (let i = 1; i < r.cells.length; i++) {
            let a = xy(r.cells[i - 1]),
              b = xy(r.cells[i]);
            let fn = () => line(...a, ...b, h ? '#226c98' : red, 5);
            if (r.cost) dash(fn);
            else fn();
          }
          if (h === s.high) {
            if (r.cost) {
              for (let a of r.cells) if (map[a] === (h ? 2 : 0)) token(...xy(a), 13, '×', '#ffdbba', red);
            } else {
              moving = true;
              let pos = (T * 1.3) % (r.cells.length - 1),
                j = floor(pos),
                a = xy(r.cells[j]),
                b = xy(r.cells[j + 1]);
              dot(mix(a[0], b[0], pos - j), mix(a[1], b[1], pos - j), 6, paper, pine);
            }
          }
        });
      }
      animal(...xy(10), 22, 'bun');
      boat(...xy(2));
      for (let i of [14, 22]) {
        let [x, y] = xy(i);
        line(x - 10, y + 20, x - 10, y - 20);
        path('M' + (x - 9) + ' ' + (y - 20) + 'l31 11 -31 9Z', i === 14 ? pink : blue);
      }
      if (carry) {
        const from = xy(carry.from);
        halo(...from, 32);
        if (trial) {
          const to = xy(carry.to), color = trial.ok ? pine : red;
          halo(...to, 32, color);
          dash(() => arrow(...from, ...to, color, 4));
          if (!trial.ok) token(...to, 14, '×', paper, red);
        }
      } else {
        if (s.sel >= 0) halo(...xy(s.sel), 33);
        if (s.hint) arrow(...xy(s.hint[0]), ...xy(s.hint[1]), red, 5);
      }
      txt((route(false, map).cost ? '○' : '✓') + '    ·    ' + (route(true, map).cost ? '○' : '✓'), 210, 424, 20, pine);
    },
    cover() {
      at(210, 227, 1.28, 0, () => {
        land(-79, 0, 2);
        land(0, 0, 1);
        land(79, 0, 2);
        land(0, -77, 0);
        land(0, 77, 0);
        animal(-79, -20, 29, 'bun');
        boat(0, 76);
        arrow(-31, 0, 30, 0, red, 3);
      });
    },
  });
})();
