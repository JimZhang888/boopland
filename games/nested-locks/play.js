'use strict';
(() => {
  const sig = ['✿', '◆', '☾', '★', '♣', '♥'];
  function dial(x, y, i, k = 1) {
    at(x, y, k, 0, () => {
      dot(0, 0, 85, '#8e5530');
      dot(0, 0, 80, '#ebbe75');
      dot(0, 0, 71, '#855331');
      dot(0, 0, 67, '#fae3ad');
      for (let j = 0; j < s.n; j++) {
        let a = (tau * j) / s.n,
          u = sin(a) * 47,
          v = -cos(a) * 47;
        dot(u, v, 16, j === 0 ? '#ffeebd' : '#e8c486', oak);
        txt(sig[(j + s.d[i]) % s.n], u, v, 19, j ? ink : red);
      }
      path('M-10 -87H10L0 -66Z', pink);
      dot(0, 0, 21, honey);
      rect(-5, -11, 10, 22, ink, null, 5);
    });
  }
  let pull = 0;
  function setBox(randomise) {
    if (randomise) {
      const previous = data.boxTurns?.[L];
      const turns = Number.isSafeInteger(previous) && previous>0 && previous<1000000 ? previous+1 : 1;
      if (!data.boxTurns || typeof data.boxTurns !== 'object') data.boxTurns = {};
      data.boxTurns[L] = turns;
      data.gearLevel = L;
      save();
    }
    const turns = data.boxTurns?.[L];
    s.gears = data.gearLevel === L && Number.isSafeInteger(turns) && turns > 0;
    R = random(719 + L * 2503 + (s.gears ? 2903 * turns : 0));
    s.n = min(6, 4 + floor(L / 4));
    s.face = 0;
    s.done = [false, false, false];
    s.code = shuffle(seq(s.n), R).slice(0, 3);
    s.d = s.code.map((v) => (v + 1 + floor(R() * (s.n - 1))) % s.n);
    s.tries = 0;
    s.chain = [-1, -1, -1];
    let [a, b, j] = shuffle([0, 1, 2], R);
    if (L > 1) s.chain[b] = a;
    if (L > 4) s.chain[j] = b;
    s.direction = R() < .5 ? 1 : -1;
    s.touched = false;
    pull = 0;
  }
  const neighbour = i => (i + s.direction + 3) % 3;
  function rotate(i) {
    if (s.done[i]) return;
    s.d[i] = (s.d[i] + 1) % s.n;
    const j = neighbour(i);
    if (s.gears && !s.done[j]) s.d[j] = (s.d[j] + s.n - 1) % s.n;
    s.touched = true;
    s.click = T;
  }
  function nested() {
    let a = s.order[s.slot],
      q = s.done.filter(Boolean).length;
    tile(66, 46, 288, 349, tan, oak, 16);
    plank(66, 17, 288, 30, oak);
    tile(86, 74, 248, 238, '#965b37', ink);
    tile(101, 91, 218, 194, '#dfb270', ink);
    for (let j = 0; j < 3; j++) {
      token(134 + 76 * j, 142, 28, s.order[j] + 1, j < s.slot ? '#b7cd98' : paper);
      if (s.slot === j) halo(134 + 76 * j, 142, 31);
    }
    rect(134, 187, 151, 62, oak);
    if (s.slot < 3) txt('↓  ' + sig[s.code[a]], 210, 217, 34, paper);
    else gift(210, 217, 34);
    for (let i = 0; i < 3; i++) {
      let x = 130 + 80 * i;
      token(x, 352, 31, sig[s.code[i]], s.order.slice(0, s.slot).includes(i) ? '#c3df9f' : honey);
      txt(i + 1, x, 306, 15);
    }
  }
  function open(i) {
    if (s.done[i]) return;
    s.tries++;
    if (s.chain[i] >= 0 && !s.done[s.chain[i]]) {
      tell('lock', ' · ' + (s.chain[i] + 1));
      return;
    }
    if (s.d[i] !== s.code[i]) {
      s.bad = T;
      tell('wrong');
      return;
    }
    s.done[i] = true;
    flash(282, 345);
    if (s.done.every(Boolean)) {
      s.inside = true;
      s.slot = 0;
      s.order = shuffle([0, 1, 2], R);
    }
  }
  mount({
    count: 12,
    animating: () => T - s.bad < 0.32 || T - s.flip < 0.18,
    init() {
      setBox(false);
    },
    tip: () => (s.inside ? t('keys') : t(s.gears ? 'gears' : 'tip')),
    buttons: () =>
      s.inside
        ? []
        : [
            ['left', '‹  ' + (((s.face + 2) % 3) + 1)],
            !s.touched && !s.tries && ['shuffle', t(s.gears ? 'classic' : 'gearBox'), 'secondary'],
            ['right', ((s.face + 1) % 3) + 1 + '  ›'],
          ],
    key(e) {
      if (e.repeat || e.target.closest?.('button,a')) return;
      if (s.inside) {
        if (/^[1-3]$/.test(e.key)) {this.down(130+(Number(e.key)-1)*80,352);display();}
        return;
      }
      if (e.key==='ArrowLeft' || e.key==='ArrowRight') this.act(e.key==='ArrowLeft'?'left':'right');
      else if (e.code==='Space') rotate(s.face);
      else if (e.key==='Enter') open(s.face);
      else return;
      e.preventDefault();
      display();
    },
    act(k) {
      pull = 0;
      if (k === 'shuffle') {
        if (!s.touched && !s.tries && !s.inside) {
          if (s.gears) {
            delete data.gearLevel;
            save();
            setBox(false);
          } else setBox(true);
          flash(206,218);
        }
        return;
      }
      s.face = (s.face + (k === 'left' ? 2 : 1)) % 3;
      s.flip = T;
    },
    down(x, y) {
      if (s.inside) {
        let j = s.order[s.slot];
        if (near(x, y, 130 + j * 80, 352, 39)) {
          flash(x, y);
          if (++s.slot === 3) end(true, 6 - s.tries, () => '◆ ' + s.tries + ' / 3');
        } else tell('wrong');
        return;
      }
      let i = s.face;
      if (s.done[i]) return;
      if (near(x, y, 206, 218, 94)) {
        rotate(i);
      }
      if (y >= 310 && y < 387 && x >= 78 && x < 210) pull = 1;
    },
    move(x) {
      if (pull) pull = clamp(x - 130, 1, 148);
    },
    cancel() {
      pull = 0;
    },
    up(x) {
      if (pull && x > 238) open(s.face);
      pull = 0;
    },
    hud: () =>
      s.done.map((v, i) => (v ? '✓' : i === s.face ? '●' : '○')).join('   ') +
      '     ·    ' +
      s.done.filter(Boolean).length +
      ' / 3',
    draw() {
      if (s.inside) {
        nested();
        return;
      }
      let i = s.face,
        j = (i + (L % 2 ? 2 : 1)) % 3;
      shade(213, 396, 161);
      at(210, 215, 1, 0, () => {
        c.scale(1 - 0.13 * clamp(1 - (T - (s.flip ?? -2)) * 6), 1);
        c.translate(-210, -215);
        path('M49 52L83 27H376L348 52L348 393L376 360V27', '#ad723d');
        path('M49 52L83 27H376L348 52Z', '#eec288');
        tile(44, 49, 308, 346, '#c1844e', '#765336', 12);
        for (let k = 0; k < 6; k++) plank(55, 64 + k * 53, 286, 53, k % 2 ? '#e6ac71' : '#df9d61');
        for (let x of [61, 333]) for (let y of [65, 378]) dot(x, y, 7, honey);
        token(95, 95, 22, i + 1, honey);
        rect(179, 69, 143, 44, tan);
        txt(j + 1 + '   →   ' + sig[s.code[j]], 249, 91, 24);
        dial(206, 218, i);
        if (s.gears && !s.done[i]) {
          const k = neighbour(i);
          tile(53, 174, 56, 87, s.done[k] ? leaf : tan, oak, 9);
          txt(k + 1 + (s.done[k] ? ' ✓' : ' ↶'), 81, 196, 18);
          token(81, 231, 19, sig[s.d[k]], paper);
        }
        rect(86, 315, 235, 53, '#875331');
        line(126, 341, 280, 341, ink, 12);
        arrow(183, 340, 223, 340, paper);
        let offset = T - s.bad < 0.32 ? sin(T * 68) * 5 : 0;
        let z = 130 + (s.done[i] ? 148 : pull) + offset;
        token(z, 341, 25, s.done[i] ? '✓' : '›', s.done[i] ? leaf : honey);
        if (s.chain[i] >= 0 && !s.done[s.chain[i]]) {
          line(235, 312, 235, 366, ink, 5);
          token(235, 341, 21, s.chain[i] + 1, '#a3b5ad');
        }
        if (s.done[i]) gift(206, 218, 32);
      });
    },
    cover() {
      tile(71, 115, 276, 209, '#dd9e61', ink);
      for (let i = 0; i < 3; i++) plank(80, 130 + i * 58, 253, 56);
      dial(171, 214, 0, 0.96);
      rect(266, 151, 49, 133, oak);
      token(291, 190, 19, '◆', honey);
    },
  });
})();
