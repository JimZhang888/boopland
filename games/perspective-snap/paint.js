(() => {
  'use strict';
  if (!window.SnapOptics) return;
  const { images, lip } = SnapOptics;
  const palettes = [
    ['#f8c892', '#ffe7ba', '#ffefcf'],
    ['#9dcfdb', '#d9eeee', '#fdf0d8'],
    ['#536789', '#8da1be', '#f4e4d2'],
    ['#bed8bc', '#e8edd0', '#ffedcb'],
    ['#abdbd8', '#d5efe6', '#fff2d8'],
    ['#aeaace', '#efd3d4', '#ffebca'],
  ];
  // Static paper grain, identical in the viewfinder and in the final print.
  const paper = document.createElement('canvas');
  paper.width = paper.height = 600;
  const pc = paper.getContext('2d'),
    pixels = pc.createImageData(600, 600);
  let seed = 17;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = (seed >>> 13) % 2 ? 255 : 38;
    pixels.data[i + 3] = seed >>> 28;
  }
  pc.putImageData(pixels, 0, 0);
  function glow(c, x, y, w, h, col) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function twinkle(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y - 1, x + 0.7 * r, y);
    c.quadraticCurveTo(x, y + 1, x, y + r);
    c.quadraticCurveTo(x, y + 1, x - 0.7 * r, y);
    c.quadraticCurveTo(x, y - 1, x, y - r);
    c.fill();
  }
  function shadow(c, b) {
    const { name, x, y, w, h } = b;
    if (['cat', 'bear', 'post', 'cup', 'boy', 'water'].includes(name)) {
      const dx = name === 'post' ? 0.66 : name === 'bear' ? 0.4 : 0.47;
      const rad = name === 'post' ? 0.73 : name === 'bear' ? 0.53 : 0.64;
      glow(c, x + w * dx, y + h * 0.98, w * rad, Math.min(33, h * 0.14), '#87583142');
      glow(c, x + w * dx, y + h * 0.977, w * rad * 0.78, Math.min(14, h * 0.08), '#76422442');
    }
  }
  function draw(c, b, t, inside = false) {
    const { name, x, y, w, h } = b;
    if (x > 600 || y > 600 || x + w < 0 || y + h < 0) return;
    if (!inside && (name === 'sun' || name === 'moon')) {
      const k = 0.8 + 0.04 * Math.sin(t * 2);
      glow(c, x + w * 0.48, y + h * 0.5, w * k, h * k, name === 'sun' ? '#fffeb5fd' : '#fff8b8ad');
    }
    if (name === 'water') shadow(c, b);
    c.drawImage(images[name], x, y, w, h);
    if (name === 'water') {
      c.lineWidth = 1.8;
      c.strokeStyle = '#ffffffaf';
      c.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const v = (t * 0.68 + i * 0.231) % 0.72;
        const u = 0.51 + ((i % 3) - 1) * (0.019 + v * 0.088);
        c.beginPath();
        c.moveTo(x + w * u, y + h * v);
        c.lineTo(x + w * u, y + h * (v + 0.046));
        c.stroke();
      }
    }
    if (name === 'moon' || name === 'candy') {
      c.fillStyle = '#ffffdcee';
      twinkle(c, x + w * 0.26, y + h * 0.29, Math.max(0, w * 0.048 * Math.sin(t * 1.9 + 0.4)));
    }
  }
  function render(canvas, view, t = 0, print = false) {
    const { r, hero: b, props } = view,
      scene = props[0].id / 2;
    const c = canvas.getContext('2d'),
      s = canvas.width / 600;
    c.setTransform(s, 0, 0, s, 0, 0);
    c.imageSmoothingQuality = print ? 'high' : 'medium';
    const colors = palettes[scene];
    const wash = c.createLinearGradient(230, 0, 285, 600);
    wash.addColorStop(0, colors[0]);
    wash.addColorStop(0.65, colors[1]);
    wash.addColorStop(1, colors[2]);
    c.fillStyle = wash;
    c.fillRect(0, 0, 600, 600);
    glow(c, 380, 260, 470, 450, scene === 2 ? '#fff4d334' : '#fffce4a0');
    const [main, other] = props.map((p) => p.box);
    shadow(c, b);
    if (!r.front) {
      if (r.hero === 'cup') {
        // Distant objects remain visible around the silhouette. Repaint
        // the exposed part inside the rim over the back wall of the cup.
        draw(c, other, t);
        draw(c, main, t);
        draw(c, b, t);
        c.save();
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(600, 0);
        c.lineTo(600, b.y);
        c.lineTo(b.x + b.w * 0.828, b.y);
        for (let i = 72; i >= 0; i--) {
          const u = 0.108 + i * 0.01;
          c.lineTo(b.x + b.w * u, b.y + b.h * lip(u));
        }
        c.lineTo(b.x + b.w * 0.108, b.y);
        c.lineTo(0, b.y);
        c.closePath();
        c.clip();
      }
      draw(c, other, t, r.hero === 'cup');
      draw(c, main, t, r.hero === 'cup');
      if (r.hero === 'cup') c.restore();
      else draw(c, b, t);
    } else {
      draw(c, b, t);
      draw(c, main, t);
      draw(c, other, t);
    }
    const hit = view.props.find((p) => p.stars);
    if (hit) {
      c.fillStyle = scene === 2 ? '#fff7c6' : '#fffdf1';
      const p = hit.box;
      for (const [i, u, v] of [
        [0, -0.075, 0.28],
        [1, 0.98, 0.13],
        [2, 1.1, 0.39],
      ]) {
        const x = p.x + p.w * u,
          y = p.y + p.h * v;
        if (x < 18 || x > 582 || y < 18 || y > 582) continue;
        twinkle(c, x, y, (i === 1 ? 13 : 8) * (1 + 0.25 * Math.sin(i + t * 3)));
      }
    }
    c.drawImage(paper, 0, 0, 600, 600);
    if (view.lock && !print) {
      c.save();
      c.translate(view.lock.x, view.lock.y);
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        c.moveTo(5, -21);
        c.lineTo(21, -21);
        c.lineTo(21, -5);
        c.rotate(Math.PI / 2);
      }
      c.strokeStyle = '#f9ffe3';
      c.lineWidth = 9;
      c.stroke();
      c.strokeStyle = '#236447';
      c.lineWidth = 5;
      c.stroke();
      c.restore();
    }
  }
  window.SnapPaint = { render, palettes };
})();
