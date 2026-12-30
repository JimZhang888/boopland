'use strict';
(() => {
  const colors = ['#bf6429', '#347d95'];
  const xy = (i) => [
    210 + (((i % s.n) - (s.n - 1) / 2) * 236) / (s.n - 1),
    158 + ((floor(i / s.n) - (s.n - 1) / 2) * 236) / (s.n - 1),
  ];
  function edge(a, b) {
    return min(a, b) * 100 + max(a, b);
  }
  function make() {
    s.n = L < 3 ? 3 : L < 11 ? 4 : 5;
    let n = s.n,
      best = [];
    if (!L) return [0, 1, 4, 3, 0];
    for (let k = 0; k < 160; k++) {
      let trail = [floor(R() * n * n)],
        used = [];
      while (trail.length < min(25, 6 + L)) {
        let i = trail.at(-1),
          j = shuffle([i - n, i + n, i - 1, i + 1], R).find(
            (j) => j >= 0 && j < n * n && abs((i % n) - (j % n)) < 2 && !used.includes(edge(i, j)),
          );
        if (j == null) break;
        trail.push(j);
        used.push(edge(i, j));
      }
      if (
        trail.length > best.length ||
        (trail.length === best.length && new Set(trail).size < new Set(best).size)
      )
        best = trail;
    }
    return best;
  }
  let sewing = false;
  // Each needle alternates independently as it consumes its end of the thread.
  const side = () => (s.reverse ? s.edges.length - 1 - s.back : s.used.length - s.back) & 1;
  function options(i, used, color=side()) {
    return s.edges.filter(
      ([a, b], j) => j % 2 === color && (a === i || b === i) && !used.includes(j),
    );
  }
  function solve(i, used, color=side()) {
    if (used.length === s.edges.length) return s.pair && i!==s.other ? undefined : [];
    for (let [a, b] of options(i, used, color)) {
      let j = a + b - i,
        m = solve(j, used.concat(s.edges.findIndex((e) => e[0] === a && e[1] === b)), 1-color);
      if (m) return [j, ...m];
    }
  }
  function thread(j, done) {
    let [a, b] = s.edges[j],
      A = xy(a),
      B = xy(b),
      col = colors[j % 2];
    if (done) {
      line(...A, ...B, col, 8);
      dash(() => line(...A, ...B, '#ffffff87', 1.7));
    } else dash(() => line(...A, ...B, col, 3));
  }
  function board() {
    tile(58, 9, 304, 299, '#f2dfbe', '#b99669', 34);
    dash(() => rect(68, 19, 284, 279, null, '#b48050', 23));
    s.edges.forEach((_, i) => thread(i, s.used.includes(i)));
    seq(s.n * s.n, (i) => {
      let [x, y] = xy(i);
      dot(x, y, 9, paper, oak);
      dot(x, y, 5, ink, null);
      if (s.tip === i) halo(x, y, 18);
      if (s.pair && i===s.other) {
        halo(x,y,14,pine);
        line(x,y,x-15,y+21,ink,3);
        token(x-17,y+16,11,s.reverse?'A':'B','#d2e8ce');
      }
      if (i === s.i) {
        halo(x, y, 17, colors[side()]);
        line(x, y, x + 18, y - 24, ink, 4);
        line(x, y, x + 18, y - 24, paper, 1);
        if(s.pair) token(x+18,y-17,11,s.reverse?'B':'A',paper,colors[side()]);
      }
    });
  }
  mount({
    count: 24,
    undo: true,
    init() {
      let p = make();
      sewing = false;
      s.i = p[0];
      s.other = p.at(-1);
      s.back = 0;
      s.reverse = false;
      s.edges = p.slice(1).map((v, i) => [p[i], v]);
      s.used = [];
      s.hints = 0;
    },
    help: () => t('hintStars') + ' ' + t('dual'),
    tip: () => t(s.pair?'dual':'tip'),
    buttons: () => ['hint',['needle',s.pair ? (s.reverse?'B → A':'A → B') : t('needle'), s.pair?'on':'']],
    act(id) {
      if(id==='needle'){
        sewing=false;
        [s.i,s.other]=[s.other,s.i];
        s.pair=true;
        s.reverse=!s.reverse;
        s.tip=null;
        return;
      }
      let q = solve(s.i, s.used);
      if (q) {
        if (s.tip !== q[0]) s.hints++;
        s.tip = q[0];
      } else tell('undo');
    },
    key(e) {
      if(e.repeat)return;
      if(e.code==='KeyB'){this.act('needle');return}
      const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:s.n,ArrowUp:-s.n}[e.key];
      if(d){e.preventDefault();this.down(...xy(s.i+d));sewing=false}
    },
    restore(){sewing=false},
    up(){sewing=false},
    cancel(){sewing=false},
    move(x,y) {
      if(!sewing)return;
      const edge=options(s.i,s.used).find(([a,b])=>near(x,y,...xy(a+b-s.i),24));
      if(edge)this.down(...xy(edge[0]+edge[1]-s.i));
    },
    down(x, y) {
      if(near(x,y,...xy(s.i),25)){sewing=true;return}
      let pair = options(s.i, s.used).find(([a, b]) => near(x, y, ...xy(a + b - s.i), 32));
      if (!pair) {
        tell('wrong');
        return;
      }
      const next = pair[0] + pair[1] - s.i;
      const used = s.used.concat(s.edges.indexOf(pair));
      // An adjacent stitch may isolate a different unfinished loop.
      if (!solve(next, used, 1-side())) {
        sewing=false;
        flash(...xy(next), red);
        tell('trapped', '', 2.5);
        return;
      }
      mark();
      s.tip = null;
      s.i = next;
      s.used = used;
      if(s.reverse)s.back++;
      sewing = true;
      flash(...xy(s.i));
      if (s.edges.length === s.used.length) end(true, 3 - s.hints, '✓ ' + s.used.length);
    },
    hud: () => s.used.length + ' / ' + s.edges.length + '   ·   ' + (side() ? 'Ⅱ' : 'Ⅰ'),
    draw() {
      board();
      for (let j = 0; j < 2; j++) {
        let x = 125 + 170 * j;
        rect(x - 71, 321, 142, 113, '#fffaed', colors[j], 16, side() === j ? 3 : 1);
        txt(j ? 'Ⅱ' : 'Ⅰ', x - 52, 342, 17, colors[j]);
        at(x, 378, 0.37, 0, () => {
          c.translate(-210, -158);
          s.edges.forEach((_, i) => {
            if (i % 2 === j) thread(i, s.used.includes(i));
          });
        });
      }
    },
    cover() {
      at(210, 220, 0.92, 0, () => {
        c.translate(-210, -158);
        board();
        thread(0, true);
        thread(1, true);
      });
      line(208, 212, 292, 106, '#686a64', 8);
      line(208, 212, 292, 106, paper, 2);
      path('M292 106Q375 185 284 254T320 331', null, colors[0], 5);
    },
  });
})();
