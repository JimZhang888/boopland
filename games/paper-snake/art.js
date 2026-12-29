// The illustrated page and the 20 × 20 game share the same drawing primitives.
window.SnakeArt = (() => {
  'use strict';
  const turn = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
  const tau = Math.PI * 2;

  function paint(c, path, fill, stroke, width = 1) {
    if (typeof path === 'string') path = new Path2D(path);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(path); }
  }

  function oval(c, x, y, rx, ry, fill, stroke, width) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, 0, tau);
    paint(c, p, fill, stroke, width);
  }

  function wash(c, x, y, radius, colors) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }

  // A fixed tile of crossed coloured-pencil strokes. Keep the grain independent
  // of Math.random(), which is used to place the next apple.
  function texture(striped) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 192;
    const c = tile.getContext('2d');
    let seed = 72;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    if (striped) {
      const band = c.createLinearGradient(0, 0, 192, 192);
      for (let i = 0; i < 2; i++) {
        ['#99b855', '#94b04f', '#abc05c', '#e6dc73', '#e9dc7a', '#bcca60', '#99b855']
          .forEach((color, j) => band.addColorStop(i / 2 + j / 12, color));
      }
      c.fillStyle = band;
      c.fillRect(0, 0, 192, 192);
    }
    for (let i = 0; i < 360; i++) {
      const x = rand() * 245 - 25, y = rand() * 225 - 25;
      const dx = (i % 3 ? -1 : 1) * (8 + rand() * 26);
      c.strokeStyle = i % 4 ? '#64532a12' : '#ffffec2a';
      c.lineWidth = .3 + rand() * 1.2;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + dx / 2 + rand() * 3, y + 13, x + dx, y + 24 + rand() * 10);
      c.stroke();
    }
    for (let i = 0; i < 7200; i++) {
      c.fillStyle = i % 2 ? '#ffffec1c' : '#4e351510';
      c.fillRect(rand() * 192, rand() * 192, 1.25, 1.25);
    }
    return c.createPattern(tile, 'repeat');
  }
  const bands = texture(true), pencil = texture(false);

  function apple(c, x, y, size) {
    c.save();
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    c.lineCap = c.lineJoin = 'round';
    oval(c, 3, 37, 40, 9, '#93632b23');
    oval(c, 1, 36, 31, 6, '#87502c22');
    const skin = new Path2D('M-1-23C-29-41-51-17-39 13Q-28 49-6 39Q-1 37 5 40C30 50 51-4 36-21Q23-37-1-23Z');
    paint(c, skin, wash(c, -23, -12, 67, ['#ffca7a','#f58e57','#e75c42','#c03d33','#9d3e2d']));
    c.save();
    c.clip(skin);
    paint(c, 'M-42-15Q-22 53 23 29L18 44H-45Z', '#ffc55e4a');
    paint(c, 'M-9-23Q8-12 21-24Q3-17 0 33Q-1-9-9-23', '#ffd98247');
    for (let i = -7; i <= 7; i++) {
      const a = i * 5;
      c.beginPath();
      c.moveTo(a * .72, -21 - Math.cos(i * 2) * 4);
      c.bezierCurveTo(a * 1.4, -10, a * 1.14, 19, a * .63, 34 + Math.sin(i) * 4);
      c.lineWidth = i % 2 ? 1.2 : 2.4;
      c.strokeStyle = i % 3 ? '#ffe18340' : '#b6342b35';
      c.stroke();
    }
    c.restore();
    paint(c, skin, pencil, '#8e472d', Math.max(1.9, 86 / size));
    paint(c, 'M-35 4Q-31 36-12 40M12 42Q30 40 37 15M-10-21Q-2-14 10-20', null, '#8641239a', 1.1);
    paint(c, 'M-30-3Q-29-12-22-15M-30 3L-29 5', null, '#fff9d6c9', 4.2);
    paint(c, 'M-2-19Q-4-37 2-46Q6-48 7-44Q0-34 1-19Z', '#996036', '#663f29', 1.8);
    const leaf = 'M3-30Q13-54 39-48Q29-27 3-30Z';
    paint(c, leaf, '#96ad4b', '#666733', 1.8);
    paint(c, 'M4-31Q17-40 37-47Q16-54 4-31', '#c5cb67');
    paint(c, leaf, pencil);
    paint(c, 'M2-29Q16-39 31-44M16-37L20-43M22-40L28-39', null, '#697133', 1.3);
    c.restore();
  }

  function head(c, x, y, radius, direction, mood) {
    c.save();
    c.translate(x, y);
    c.rotate(turn[direction]);
    c.scale(radius / 40, radius / 40);
    if (mood === 'ready' || mood === 'playing') {
      paint(c, 'M38 0Q54 4 59 0L69-6M58 1L68 7', null, '#b84f39', mood === 'ready' ? 2.6 : 4);
    }
    const face = 'M-39 2C-40-25-23-39 1-38C23-38 42-22 41 1C40 24 24 38-1 38C-23 38-38 26-39 2Z';
    paint(c, face, wash(c, -17, -21, 68, ['#fff3a6','#d5db76','#acbf54','#839742']));
    paint(c, face, pencil, '#636533', Math.max(2, 38 / radius));
    paint(c, 'M-35 19Q-11 48 19 34M-34-20Q-27-33-14-36', null, '#62663877', 1.1);
    paint(c, 'M-25-21L-21-25M-23-14L-16-21M-16-13L-13-16', null, '#ffffbc9c', 2.4);
    for (const side of [-1, 1]) {
      const ey = side * 18;
      oval(c, 3, side * 26, 6, 3.8, '#e4915e9e');
      c.save();
      c.translate(18, ey);
      if (mood === 'paused' || mood === 'won') {
        c.scale(1, side);
        paint(c, 'M-7-6Q-4 3 4 6', null, '#59402d', 3.4);
      } else if (mood === 'over') {
        c.scale(1, side);
        paint(c, 'M-6 4L-1-5L5 4', null, '#59402d', 3.2);
      } else {
        oval(c, 0, 0, 10.8, 11.4, '#fff9dc', '#817440', 1.4);
        oval(c, 4, -side, 6.7, 7.6, '#503b28');
        oval(c, 6, -side - 3, 2.3, 2.4, '#fffef0');
      }
      c.restore();
      oval(c, 34, side * 4, 1.4, 1.7, '#736535');
    }
    c.restore();
  }

  // A continuous centreline keeps corners connected and adjacent rows separate.
  function snake(c, points, direction, width, mood) {
    const path = new Path2D();
    const [x, y] = points[0];
    path.moveTo(x, y);
    for (let i = 1; i < points.length - 1; i++) {
      const [a, b] = points[i], [px, py] = points[i - 1], [nx, ny] = points[i + 1];
      const bend = width * .38;
      path.lineTo(a + Math.sign(px - a) * bend, b + Math.sign(py - b) * bend);
      path.quadraticCurveTo(a, b, a + Math.sign(nx - a) * bend, b + Math.sign(ny - b) * bend);
    }
    path.lineTo(...points.at(-1));
    c.save();
    c.lineCap = c.lineJoin = 'round';
    function layer(color, weight, dx = 0, dy = 0) {
      c.save();
      c.translate(width * dx, width * dy);
      paint(c, path, null, color, width * weight);
      c.restore();
    }
    layer('#865a2a18', 1.14, .065, .13);
    layer('#83572031', 1.04, .04, .088);
    layer('#606032', 1 + Math.max(.052, 1.75 / width));
    bands.setTransform(new DOMMatrix().scale(width / 147));
    layer(bands, 1);
    layer('#535d2845', .92, .022, .04);
    layer(bands, .80, -.015, -.055);
    layer('#fff8a642', .67, -.04, -.112);
    layer('#fffbd937', .32, -.06, -.22);
    if (mood !== 'playing') layer(pencil, .96);
    head(c, x, y, width * .61, direction, mood);
    c.restore();
  }

  function sketch(canvas, mood, reason) {
    const c = canvas.getContext('2d');
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 420, 217);
    c.lineJoin = c.lineCap = 'round';
    if (mood === 'ready') {
      snake(c, [[236,111],[166,111],[166,177],[52,177],[52,90],[100,90],[100,37],[218,37]], 'right', 43, mood);
      apple(c, 350, 109, 77);
      paint(c, 'M305 62L296 53M319 55L314 39M334 52L337 43', null, '#c48b3d', 2.7);
      paint(c, 'M14 137Q11 154 16 167M22 181L27 190M154 68L182 67', null, '#998654aa', 1.5);
      paint(c, 'M252 172Q263 171 265 159Q266 170 277 172Q267 175 265 186Q263 176 252 172Z', '#f5d881', '#b1914e', 1.2);
    } else if (reason === 'self') {
      snake(c, [[243,111],[151,111],[151,181],[321,181],[321,35],[65,35],[65,121]], 'right', 54, mood);
      paint(c, 'M288 96L278 74M285 111L274 111M288 126L276 144', null, '#b36639', 5);
    } else {
      snake(c, [[279,130],[210,130],[210,63],[113,63],[113,130],[62,130]], 'right', 66, mood);
      if (mood === 'paused') {
        paint(c, 'M325 91L346 89L327 68L346 66M357 56L385 54L358 27L383 25', null, '#767d61', 5);
      } else if (mood === 'over') {
        paint(c, 'M335 70L343 36L365 50L395 33L382 64L401 82L364 81L354 99Z', '#f5cd75', '#ab7844', 3);
        paint(c, 'M334 105L334 173M345 117L345 157', null, '#9c7655', 4);
      } else {
        paint(c, 'M236 67L222 14L256 37L275 5L296 36L329 13L317 67Z', '#f2c55d', '#936430', 4);
      }
    }
  }

  function grid(c, size, count) {
    const step = size / count;
    c.fillStyle = '#fff4de';
    c.fillRect(0, 0, size, size);
    c.fillStyle = wash(c, size * .48, size * .4, size * .8, ['#fffdf0b3','#fff9e946','#e6c48d3d']);
    c.fillRect(0, 0, size, size);
    c.lineWidth = .76;
    for (let i = 1; i < count; i++) {
      const d = i * step, drift = .6 * Math.sin(i * 37);
      c.strokeStyle = i % 5 ? '#b1966340' : '#ad8d5551';
      c.beginPath();
      c.moveTo(0, d); c.quadraticCurveTo(size / 2, d + drift, size, d);
      c.moveTo(d, 0); c.quadraticCurveTo(d - drift, size / 2, d, size);
      c.stroke();
    }
  }

  function pieces(c, game, cell) {
    const centers = game.snake.map(p => [(p.x + .5) * cell, (p.y + .5) * cell]);
    snake(c, centers, game.direction, cell * .77, game.status);
    if (game.partner) apple(c, (game.partner.x + .5) * cell, (game.partner.y + .5) * cell, cell);
    if (game.food) apple(c, (game.food.x + .5) * cell, (game.food.y + .5) * cell, cell);
  }

  function spark(c, x, y, cell, progress) {
    c.save();
    c.translate(x * cell, y * cell);
    c.globalAlpha = 1 - progress;
    c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8);
      const d = cell * (.54 + progress * .73);
      c.strokeStyle = i % 2 ? '#bb5437' : '#d49729';
      c.lineWidth = cell * (1 - progress * .5) * .09;
      c.beginPath(); c.moveTo(d, 0); c.lineTo(d + cell * .23, 0); c.stroke();
    }
    c.restore();
  }
  return { apple, grid, pieces, spark, sketch };
})();
