// Tiny painted surfaces are shared by the board, bag, hand and key.
window.PegArt = (() => {
  'use strict';
  const sheet = (w, h, scale) => {
    const c = document.createElement('canvas');
    c.width = w * scale;
    c.height = h * scale;
    const g = c.getContext('2d');
    g.scale(scale, scale);
    g.lineJoin = g.lineCap = 'round';
    return g;
  };
  function paint(g, d, fill, stroke, width = 1) {
    const path = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) { g.fillStyle = fill; g.fill(path); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(path); }
  }
  function round(g, x, y, r, ...colors) {
    const p = new Path2D();
    p.arc(x, y, r, 0, 2 * Math.PI);
    paint(g, p, ...colors);
  }
  function wash(gradient, ...colors) {
    colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c));
    return gradient;
  }
  const inks = {
    normal: ['#e6edb6', '#b1c682', '#82945c', '#61693e'],
    crit: ['#fff5b7', '#ffce59', '#eea02c', '#98501b'],
    refresh: ['#edffff', '#abdce6', '#74b7d1', '#296581'],
    stone: ['#b5dfc6', '#68a58d', '#32685e', '#294c45'],
    needle: ['#fff2a8', '#edaf46', '#b36b24', '#85441b'],
    ward: ['#cee7f3', '#8ab9d4', '#4776a1', '#2b5070'],
    bloom: ['#ffdfcc', '#ed9989', '#bc5765', '#8c4253'],
    comet: ['#e0d9ff', '#a295c4', '#64568b', '#433861']
  };
  const star = 'M0 -13 L4 -4.5 L13 -4 L6 2 L8 11 L0 6 L-8 11 L-6 2 L-13 -4 L-4 -4.5 Z';
  const symbols = {
    crit: star, comet: star,
    needle: 'M-8 10 Q-11 -2 10 -12 Q8 8 -8 10 M-8 10 L4 -5',
    ward: 'M-10 -7 L0 -11 L10 -7 Q10 6 0 12 Q-11 7 -10 -7 Z M0 -8 V8',
    bloom: 'M0 -5 C-9 -17 -16 -6 -7 0 C-17 7 -6 16 0 6 C7 16 17 7 7 0 C17 -7 7 -17 0 -5'
  };
  const tokens = {};
  for (const [type, [light, base, shade, ink]] of Object.entries(inks)) {
    const g = sheet(48, 48, 3);
    g.translate(24, 22);
    round(g, 1, 3, 19.7, '#70482635');
    round(g, 0, 0, 19, wash(g.createRadialGradient(-8, -10, 0, -5, -6, 27), light, base, shade), ink, 1.8);
    paint(g, 'M-15 6 Q-6 22 11 11', null, ink + '77', 1.4);
    paint(g, 'M-14 -10 Q-4 -21 9 -13', null, '#fff9dfad', 1.4);
    if (type === 'normal') round(g, 0, 1, 3.8, '#687842', ink, .8);
    if (type === 'refresh') paint(g, 'M9 -6 A11 11 0 1 0 9 6 M9 -12 L10 -4 L2 -4', null, ink, 3.2);
    if (symbols[type]) paint(g, symbols[type], type === 'crit' ? '#ae5a19' : '#fff1c3', ink, 1.35);
    round(g, -9, -10, type === 'stone' ? 4 : 2.8, '#fffdebeb');
    tokens[type] = g.canvas;
  }

  function token(type) {
    const source = tokens[type], c = document.createElement('canvas');
    c.width = c.height = 96;
    c.className = 'marble';
    c.setAttribute('aria-hidden', 'true');
    c.getContext('2d').drawImage(source, 0, 0, 96, 96);
    return c;
  }

  function bead(ctx, type, x, y, radius) {
    const k = radius / 19;
    ctx.drawImage(tokens[type], x - 24 * k, y - 22 * k, 48 * k, 48 * k);
  }

  // A stable, seeded paper texture. Never consume the expedition's random stream.
  function frame() {
    const g = sheet(360, 440, 3);
    const edge = 'M19 2 Q160 0 339 2 Q357 2 358 20 L358 418 Q358 436 339 437 Q161 439 20 437 Q2 437 2 419 L2 21 Q2 2 19 2Z';
    const page = 'M21 13 Q180 11 339 13 Q347 13 347 24 L347 414 Q347 425 337 425 Q208 427 23 425 Q13 425 13 414 L13 24 Q13 13 21 13Z';
    paint(g, edge, wash(g.createLinearGradient(0, 0, 20, 440), '#f9ca8a', '#e2a667', '#f1b877', '#c68b50'), '#86502b', 1.35);
    paint(g, 'M5 417 Q5 433 23 433 Q179 435 339 433 Q355 433 355 418 M5 25 L5 217 M354 75 L355 368', null, '#8c502d97', 1.2);
    paint(g, 'M5 160 L5 21 Q5 4 22 5 Q194 3 336 5 Q352 4 354 19 M26 428 Q131 431 316 428', null, '#ffe4adb0', 2);
    for (let i = 0; i < 34; i++) {
      const x = 6 + i * 7 % 5, y = 23 + (i * 61) % 357;
      for (const side of [x, 360 - x]) paint(g, 'M' + side + ' ' + y + 'q1 15 0 30', null, '#8e4e2438', .6);
    }
    paint(g, page, wash(g.createLinearGradient(0, 10, 25, 426), '#f4deb5', '#fff5df', '#fff8e9', '#fff5dc', '#f5e2be'), '#985f34', 1.3);
    g.save();
    g.clip(new Path2D(page));
    let seed = 326;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 15500; i++) {
      g.fillStyle = i % 2 ? '#b2773610' : '#ffffff65';
      g.fillRect(360 * rand(), 440 * rand(), rand() * 2, .5);
    }
    paint(g, page, null, '#a8672924', 7);
    g.restore();
    for (const x of [10, 350]) for (const y of [10, 428]) {
      round(g, x, y, 3.5, '#eed09b', '#965c33', .95);
      paint(g, 'M' + (x - 2) + ' ' + (y + 2) + 'l4 -4', null, '#93562d', 1.25);
    }
    // Airmail envelope, trail and little sprigs along the lower rail.
    for (const dir of [-1, 1]) {
      g.save();
      g.translate(180, 410);
      g.scale(dir, 1);
      paint(g, 'M16 0 Q70 3 116 -1 M125 1 Q136 2 147 -6', null, '#b49059', .95);
      paint(g, 'M134 0 Q127 -3 129 -8 Q135 -6 134 0 M139 -2 Q148 -2 150 2 Q145 5 139 -2 M145 -5 Q148 -11 154 -11 Q152 -5 145 -5', '#a7ac70', '#878651', .75);
      g.restore();
    }
    paint(g, 'M169 404 L191 404 L191 416 L169 416Z M169 404 L180 412 L191 404', '#ffedc6', '#ad8049', 1.2);
    round(g, 180, 411, 2.4, '#b36342');
    return g.canvas;
  }

  let wood;
  function board(ctx, pegs) {
    wood ||= frame();
    ctx.drawImage(wood, 0, 0, 360, 440);
    for (const p of pegs) {
      if (p.active) bead(ctx, p.type, p.x, p.y, p.type === 'normal' ? 6.9 : 9.6);
      else round(ctx, p.x, p.y, 2.2, '#96633033', '#8c59294a', .65);
    }
  }
  return { token, bead, board };
})();
