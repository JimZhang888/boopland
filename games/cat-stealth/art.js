(() => {
  'use strict';
  const sketches = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of 'carton biscuit keeper tin treats basil'.split(' ')) {
      const image = new Image();
      image.src = './' + key + '.webp';
      sketches[key] = image;
    }
  }
  const tabbyArt = typeof Image === 'function' ? new Image() : null;
  if (tabbyArt) tabbyArt.src = './tabby.webp';
  const catArt = typeof Image === 'function' ? new Image() : null;
  if (catArt) catArt.src = './cat.webp';
  const E = CatStealth, ink = '#66705c';
  function paint(canvas, s, options) {
    const c = canvas.getContext('2d'), scale = canvas.width / E.WIDTH;
    c.setTransform(scale, 0, 0, scale, 0, 0); c.clearRect(0, 0, E.WIDTH, E.HEIGHT);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 1.3; c.strokeStyle = ink;
    const line = (pts, color = ink, width = 1.3, close = false, fill) => {
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); if (close) c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = color; c.lineWidth = width; c.stroke();
    };
    const ellipse = (x, y, rx, ry, fill, stroke = ink) => {
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.2; c.stroke(); }
    };
    const text = (value, x, y, size = 12, color = ink) => { c.font = `${size}px "Segoe UI","Microsoft YaHei",sans-serif`; c.textAlign = 'center'; c.fillStyle = color; c.fillText(value, x, y); };
    const paw = (x, y, size, color) => { c.save(); c.translate(x, y); c.scale(size, size); ellipse(0, 3, 6, 5, color, null); for (const [a, b] of [[-6, -3], [-2, -7], [3, -7], [7, -2]]) ellipse(a, b, 2.5, 3, color, null); c.restore(); };
    // Plank joints follow the walkable grid. Keep the floor quieter than the patrol wash.
    c.fillStyle = '#fbf5e5'; c.fillRect(0, 0, E.WIDTH, E.HEIGHT);
    const planks = [['#f7e8cc','#f3e1c2'],['#e3e4cb','#e9e8d3'],['#e2dfd4','#dadad5']];
    for (let row = 1; row < E.ROWS - 1; row++) {
      const y = row * 48;
      c.fillStyle = planks[s.index][row % 2]; c.fillRect(48, y, 672, 48);
      line([[48, y], [392, y + .6], [720, y]], '#bb946d99', 1.2);
      line([[48, y + 2], [718, y + 2]], '#fffae8', 1);
      for (let x = 48 + (row % 3) * 48; x < 720; x += 144) {
        line([[x, y + 1], [x + .5, y + 48]], '#bf94696e', 1);
        const j = 11 + ((x + row * 5) % 18);
        line([[x + 8, y + j], [x + 20, y + j + 1], [x + 39, y + j]], '#c697613c', 1.1);
        if (x < 628) line([[x + 53, y + j + 6], [x + 84, y + j + 5]], '#fff6e3', 1.1);
      }
    }
    line([[45, 48], [718, 46], [721, 528], [49, 530], [45, 48]], '#947553', 2.4);
    line([[41, 42], [725, 41], [726, 534], [43, 536], [41, 42]], '#b1a07c', 1);
    line([[50, 525], [51, 51], [717, 51]], '#82643e28', 6);
    for (let x = 55; x < 715; x += 21) {
      line([[x, 33], [x + 8, 41]], '#cab99a', .9);
      line([[x, 538], [x + 8, 546]], '#cab99a', .9);
    }
    // Light through the shop window stays below all interactive pieces.
    c.save();
    c.beginPath(); c.rect(48,48,672,480); c.clip();
    c.globalAlpha=.28;
    for (const x of [18,143,268]) {
      line([[x,48],[x+106,48],[x+341,528],[x+235,528]],'#fffbe1',1,true,'#fffbe1');
    }
    c.restore();
    if (sketches.basil?.naturalWidth) {
      for (const [x,y] of [[5,10],[702,7],[710,512]]) c.drawImage(sketches.basil,x,y,55,55);
    }
    // The exit mat is the same location as the starting point.
    c.save(); c.translate(s.exit.x, s.exit.y);
    line([[-25, -24], [25, -25], [26, 25], [-26, 24]], '#61834c', 1.3, true, '#b8d698');
    c.setLineDash([4,3]);
    line([[-20,-20],[20,-20],[20,20],[-20,20]],'#fff9d7',1.8,true);
    c.setLineDash([]);
    paw(0, -1, 1.35, '#648452'); text(options.t('exit'), 0, 41, 14, '#485d40'); c.restore();
    if (s.fish.every(f => f.taken)) {
      c.setLineDash([5, 5]); c.strokeStyle = '#7f9a6b'; c.lineWidth = 2; c.beginPath(); c.arc(s.exit.x, s.exit.y, 34, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    }
    if (options.routes) for (const g of s.guards) {
      const route = [];
      for (let i = 0; i < g.route.length; i++) route.push(g.route[i], ...(E.path(s, g.route[i], g.route[(i + 1) % g.route.length]) || []));
      c.setLineDash([6, 7]); line(route.map(p => [p.x, p.y]), '#607f81', 2.4); c.setLineDash([]);
      for (const p of g.route) ellipse(p.x, p.y, 4, 4, '#fff6dc', '#53787b');
    }
    // Cast each cone ray against the shelf geometry. Drawing and detection share occlusion.
    for (const g of s.guards) {
      c.beginPath(); c.moveTo(g.x, g.y);
      for (let i = 0; i <= 36; i++) {
        const a = g.angle - .57 + 1.14 * i / 36; let r = 0;
        while (r < g.range && !E.solid(s, g.x + Math.cos(a) * r, g.y + Math.sin(a) * r)) r += 4;
        c.lineTo(g.x + Math.cos(a) * Math.min(r, g.range), g.y + Math.sin(a) * Math.min(r, g.range));
      }
      const alert = g.suspicion > .3;
      const wash = c.createRadialGradient(g.x, g.y, 10, g.x, g.y, g.range);
      wash.addColorStop(0, alert ? '#de6145b0' : '#faa331a8');
      wash.addColorStop(1, alert ? '#df634e63' : '#f4af354d');
      c.closePath(); c.fillStyle = wash; c.fill();
      c.strokeStyle = alert ? '#ac4334' : '#af6e2c'; c.lineWidth = 2; c.stroke();
    }
    // One continuous shelf per obstacle. The top, plinth and side rails end at its collision bounds.
    for (let i = 0; i < s.level.blocks.length; i++) {
      const [col, row, w, h] = s.level.blocks[i], width = w * 48, height = h * 48;
      c.save(); c.translate(col * 48, row * 48);
      c.fillStyle = '#74562e32'; c.fillRect(-3, 5, width, height);
      line([[2, 3], [width - 2, 2], [width - 1, height - 2], [2, height - 1]], '#625b43', 2, true, '#93a486');
      line([[8, 7], [width - 8, 6], [width - 8, height - 8], [9, height - 8]], '#626047', 1.3, true, '#778369');
      for (let r = 0; r < h; r++) {
        const y = r * 48;
        for (let j = 0; j < w; j++) {
          const x = j * 48 + 24;
          const goods=(j+r+i)%3===0 ? sketches.treats : sketches.tin;
          if (goods?.naturalWidth) {
            c.drawImage(goods, x-19, y+5, 38, 38);
          } else if ((j + r + i) % 3 === 0) {
            // Two lidded tins, one with a tiny paper label.
            for (const dx of [-7, 7]) {
              ellipse(x + dx, y + 38, 8, 2, '#5a5c43', null);
              c.fillStyle = dx > 0 ? '#d0b07c' : '#cdd1b4';
              c.fillRect(x + dx - 6, y + 16, 12, 21);
              ellipse(x + dx, y + 16, 6.4, 2.6, '#eae3bf', '#625d49');
              line([[x + dx - 5, y + 23], [x + dx + 5, y + 23]], '#f6e6c7', 3);
              line([[x + dx - 3, y + 28], [x + dx - 3, y + 34]], '#fff1c6', 1);
            }
          } else {
            line([[x - 13, y + 15], [x + 12, y + 14], [x + 13, y + 38], [x - 13, y + 38]], '#625a47', 1.3, true, '#b1c3ad');
            line([[x - 13, y + 14], [x + 12, y + 13]], '#e1c187', 4);
            line([[x - 9, y + 20], [x - 9, y + 34]], '#f7edd4', 1.4);
            ellipse(x + 2, y + 27, 6, 3.5, '#e8dcc1', '#847359');
            line([[x - 4, y + 27], [x - 7, y + 24], [x - 7, y + 30]], '#847359', 1, true, '#e8dcc1');
          }
        }
        line([[6, y + 42], [width - 6, y + 42]], '#635038', 6);
        line([[6, y + 41], [width - 6, y + 40]], '#cda172', 4);
      }
      line([[1, 2], [width - 2, 1], [width, 9], [1, 10]], '#625941', 1.6, true, '#a9b598');
      line([[5, 5], [width - 12, 4]], '#e5dcc0', 1.4);
      line([[5, 14], [5, height - 6]], '#d4cfac', 1.4);
      c.restore();
    }
    // Cardboard folds and flaps; the cat's ears peek out while hidden.
    s.boxes.forEach((b, i) => {
      c.save(); c.translate(b.x, b.y);
      if (s.player.hidden === i && catArt?.naturalWidth) {
        c.drawImage(catArt, -29, -23, 58, 44);
        c.restore();
        return;
      }
      if (sketches.carton?.naturalWidth && s.player.hidden !== i) {
        c.drawImage(sketches.carton,-26,-20,52,42);
        if (s.status === 'playing' && E.nearbyBox(s) === i) text('E',0,-30,13,'#486335');
        c.restore();
        return;
      }
      ellipse(2, 17, 24, 7, '#8e8a6120', null);
      line([[-19, -13], [17, -15], [21, 19], [-18, 21]], '#ad9873', 1.4, true, '#d9c59e');
      line([[-19, -13], [-6, -23], [6, -11], [17, -15], [29, -6], [11, 1], [-7, -1], [-28, -5]], '#a18d6b', 1.2, true, '#e6d5ae');
      line([[-7, -1], [11, 1], [17, -15], [6, -11]], '#a18d6b', 1, true, '#8f8267');
      line([[-4, 3], [-3, 19], [4, 19], [3, 3]], '#c2ad82', .7, true, '#e8dabb');
      line([[-14, 9], [-9, 9], [-10, 15], [-15, 15]], '#b09a74', .7, true);
      line([[-16, 17], [-7, 16], [-4, 16]], '#a38762', .85);
      line([[8, 14], [16, 13], [18, 14]], '#b18e67', .85);
      line([[-23, -5], [-19, -8], [-15, -8]], '#f4e8c7', 1.2);
      line([[16, -12], [23, -7], [20, -6]], '#b28e60', .85);
      if (s.player.hidden === i) {
        line([[-8, -6], [-9, -18], [-2, -12], [7, -14], [11, -21], [13, -7]], ink, 1.3, true, '#cfa778');
        text('· ·', 2, -3, 15, '#4d5846');
      } else if (s.status === 'playing' && E.nearbyBox(s) === i) { text('E', 0, -30, 13, '#658052'); }
      c.restore();
    });
    for (const f of s.fish) if (!f.taken) {
      const bob = options.reduced ? 0 : Math.sin(s.time * 2.6 + f.x) * 2;
      c.save(); c.translate(f.x, f.y + bob); c.rotate(-.17);
      if (sketches.biscuit?.naturalWidth) {
        ellipse(0, 10, 19, 5, '#ab663532', null);
        c.drawImage(sketches.biscuit,-23,-16,46,32);
        line([[11, -19], [14, -24]], '#98652b', 2);
        line([[17, -15], [22, -18]], '#98652b', 2);
        c.restore();
        continue;
      }
      ellipse(1, 11, 18, 4, '#b0a17418', null);
      line([[-8, 0], [-20, -9], [-18, 10]], '#a68d58', 1.2, true, '#d8bc7d');
      c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(3, -18, 20, 0); c.quadraticCurveTo(3, 18, -9, 0); c.fillStyle = '#e0c486'; c.fill(); c.strokeStyle = '#a68d58'; c.stroke();
      ellipse(12, -2, 1.5, 1.5, '#646445', null); line([[0, -7], [-2, 0], [0, 7]], '#b39d65', 1);
      line([[21, -16], [21, -10]], '#b9a66e', 1); line([[18, -13], [24, -13]], '#b9a66e', 1); c.restore();
    }
    if (s.target && s.player.hidden < 0) {
      c.setLineDash([3, 5]); line([[s.player.x, s.player.y], ...s.path.map(p => [p.x, p.y])], '#91a981', 1.1); c.setLineDash([]);
      ellipse(s.target.x, s.target.y, 6, 6, '#9bac8325', '#9aaa84');
    }
    for (const n of s.noises) {
      c.globalAlpha = Math.max(0, 1 - n.age / 2.5); c.strokeStyle = '#a38d60'; c.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(n.x, n.y, 12 + ((n.age * 34 + i * 18) % 65), 0, Math.PI * 2); c.stroke(); }
      c.globalAlpha = 1; ellipse(n.x, n.y, 5, 5, '#fffdf0', '#a8ab92');
    }
    for (const g of s.guards) {
      c.save(); c.translate(g.x, g.y); ellipse(0, 16, 21, 7, '#707b5e20', null);
      if (sketches.keeper?.naturalWidth) {
        c.rotate(g.angle);
        c.drawImage(sketches.keeper, -27, -27, 54, 54);
      } else {
        c.rotate(g.angle + Math.PI / 2);
        // The cap and muzzle point along the same axis as the cone.
        ellipse(-10, 13, 6, 9, '#667c61'); ellipse(10, 13, 6, 9, '#667c61');
        ellipse(0, 6, 18, 14, '#849d82', '#4f644f');
        line([[-14, 9], [0, 14], [14, 9]], '#53694e', 1.5);
        ellipse(-17, -7, 7, 12, '#a57750', '#77563f'); ellipse(17, -7, 7, 12, '#a57750', '#77563f');
        ellipse(0, -9, 17, 16, '#e4b67c', '#785740');
        ellipse(0, -20, 10, 7, '#ffe7c0', '#906d50');
        ellipse(0, -25, 4, 3, '#544330', null);
        for (const side of [-1,1]) {
          ellipse(8 * side, -15, 2.2, 2.8, '#4b3a2d', null);
          line([[side * 18, -13], [side * 19, -8], [side * 18, -5]], '#ddb080', 1.4);
        }
        ellipse(0, -6, 15, 5, '#496553');
        line([[-17, -6], [0, -9], [17, -6], [14, 4], [0, 9], [-14, 4]], '#506246', 1.5, true, '#93ad83');
        line([[-11, -3], [-1, -5], [10, -4]], '#c9d8ac', 1.2);
        ellipse(0, 0, 3.5, 3.5, '#f1cf79');
      }
      c.restore();
      if (g.suspicion > .04 || g.mode !== 'patrol') {
        const alert = g.suspicion > .35;
        ellipse(g.x + 22, g.y - 27, 11, 11, alert ? '#f0d5bc' : '#faf4df', alert ? '#b38863' : '#c6b68c');
        text(alert ? '!' : '?', g.x + 22, g.y - 23, 15, alert ? '#a76e53' : '#998857');
      }
    }
    if (s.player.hidden < 0) {
      const p = s.player;
      c.save(); c.translate(p.x, p.y); ellipse(0, 15, 20, 6, '#99835420', null);
      if (tabbyArt?.naturalWidth) {
        c.rotate(p.angle);
        c.drawImage(tabbyArt, -30, -18, 54, 36);
        line([[5, -15], [1, -7], [0, 1], [2, 12], [5, 15]], '#375e56', 4);
        ellipse(2, 11, 3, 3, '#ffda83', '#775332');
      } else {
        // Keep the face upright, with a little lean toward the direction of travel.
        const flip = Math.cos(p.angle) < -.2 ? -1 : 1; c.scale(flip, 1);
        c.beginPath(); c.moveTo(12, 9); c.bezierCurveTo(32, 17, 33, -5, 23, -5); c.strokeStyle = '#b68b5e'; c.lineWidth = 6; c.stroke();
        c.lineWidth = 1.2; ellipse(0, 6, 13, 16, '#d2ad7b'); ellipse(-8, 17, 5, 4, '#e4c795'); ellipse(8, 17, 5, 4, '#e4c795');
        line([[-15, -8], [-15, -24], [-5, -17], [7, -17], [16, -25], [17, -6], [10, 3], [-8, 3]], '#927d59', 1.5, true, '#ddbb85');
        line([[-11, -18], [-11, -12], [-6, -14]], '#bd9781', 1, true, '#d3a38c');
        line([[12, -18], [8, -13], [13, -12]], '#bd9781', 1, true, '#d3a38c');
        ellipse(-6, -7, 2, 2.5, '#555e47', null); ellipse(8, -7, 2, 2.5, '#555e47', null);
        line([[0, -4], [3, -4], [1.5, -2]], '#a47766', 1, true, '#ba8d77');
        line([[1, -1], [-2, 1], [-5, 0]], '#8e7756', 1); line([[2, -1], [5, 1], [8, 0]], '#8e7756', 1);
        for (const side of [-1, 1]) { line([[side * 11, -3], [side * 22, -5]], '#9c8a63', .8); line([[side * 11, 0], [side * 21, 2]], '#9c8a63', .8); }
        line([[-3, -16], [-1, -12]], '#b8905a', 2); line([[3, -17], [3, -13]], '#b8905a', 2);
        line([[-11, 4], [4, 5], [11, 2], [10, 8], [4, 12], [-9, 9]], '#657b60', 1, true, '#a9b899');
        line([[5, 8], [13, 8], [18, 16], [10, 15]], '#657b60', .9, true, '#8ea685');
        ellipse(-9, -2, 2.2, 1.1, '#d89c82b0', null); ellipse(10, -2, 2, 1.1, '#d89c82b0', null);
      }
      c.restore();
    }
    if (options.aim) {
      c.save(); c.setLineDash([7, 6]); c.strokeStyle = '#a78d59'; c.lineWidth = 1.5; c.beginPath(); c.arc(s.player.x, s.player.y, 240, 0, Math.PI * 2); c.stroke(); c.restore();
    }
    // A few fixed grain flecks; no flicker between frames.
    c.fillStyle = '#807b6410';
    for (let i = 0; i < 460; i++) c.fillRect((i * 157 + 31) % E.WIDTH, (i * 79 + 17) % E.HEIGHT, 1, 1);
  }
  window.CatStealthArt = { paint };
})();
