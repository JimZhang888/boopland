(() => {
  'use strict';
  const E = PaperHook;
  const ink = '#626e58';
  // Reuse the pencil outlines as the joints turn with the swing.
  const outlines = new Map();
  function paint(c, data, fill, edge = '#705037', width = 1.45) {
    if (!outlines.has(data)) outlines.set(data, new Path2D(data));
    const path = outlines.get(data);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(path); }
  }
  class Scene {
    constructor(canvas, stage) {
      this.canvas = canvas; this.stage = stage; this.ctx = canvas.getContext('2d');
      this.camera = 0; this.particles = []; this.trail = [];
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.landscape = new Image();
      this.landscape.src = './landscape-boop.webp';
      this.resize();
    }
    resize() {
      const box = this.stage.getBoundingClientRect();
      this.w = Math.max(1, box.width); this.h = Math.max(1, box.height);
      this.view = Math.max(520, Math.min(1600, this.w / this.h * E.HEIGHT));
      this.scale = Math.min(this.w / this.view, this.h / E.HEIGHT);
      this.ox = (this.w - this.view * this.scale) / 2; this.oy = (this.h - E.HEIGHT * this.scale) / 2;
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
      this.dpr = dpr; this.canvas.width = Math.round(this.w * dpr); this.canvas.height = Math.round(this.h * dpr);
      this.canvas.style.width = this.w + 'px'; this.canvas.style.height = this.h + 'px';
    }
    reset() { this.camera = 0; this.trail = []; this.particles = []; }
    line(points, color = ink, width = 1.5, dash = []) {
      const c = this.ctx; c.beginPath(); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash);
      points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
    }
    circle(x, y, r, fill, stroke = ink, width = 1.5) {
      const c = this.ctx; c.beginPath(); c.ellipse(x, y, r, r * .97, -.12, 0, Math.PI * 2);
      if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }
    star(x, y) {
      const c = this.ctx;
      c.save(); c.translate(x, y); c.rotate(.17);
      paint(c, 'M-4 -14 Q0 -25 5 -14 L8 -7 17 -6 Q24 -5 18 1 L12 7 13 16 Q13 22 7 19 L0 15 -8 19 Q-15 22 -13 13 L-12 6 -19 0 Q-25 -7 -14 -7 L-8 -8Z', '#ffd161', '#9e692e', 1.9);
      paint(c, 'M-11 14L-2 9 Q6 7 17 -3L10 6 11 17 1 12Z', '#efaa43', null);
      paint(c, 'M-15 -4L-6 -5 -1 -15 M-6 1L-2 -3', null, '#fff2af', 2.6);
      paint(c, 'M16 -18l4 -6m0 11 8 -4', null, '#c28a39', 1.9);
      c.restore();
    }
    leaf(x, y, size) {
      const c = this.ctx; this.line([[x, y], [x + 2, y - size]], '#99a58a', 1);
      for (let i = 1; i < 5; i++) {
        const yy = y - i * size / 5, side = i % 2 ? 1 : -1;
        c.beginPath(); c.moveTo(x + 1, yy); c.quadraticCurveTo(x + side * 17, yy - 3, x + side * 14, yy - 14); c.quadraticCurveTo(x + 2, yy - 13, x + 1, yy); c.fillStyle = '#d5ddc7'; c.fill(); c.strokeStyle = '#a5b197'; c.lineWidth = .8; c.stroke();
      }
    }
    cloud(x, y, size) {
      const c = this.ctx; c.save(); c.translate(x, y); c.scale(size, size); c.beginPath(); c.moveTo(-46, 12); c.bezierCurveTo(-65, -4, -48, -23, -30, -18); c.bezierCurveTo(-29, -53, 15, -52, 22, -24); c.bezierCurveTo(52, -30, 70, 9, 42, 13); c.closePath(); c.fillStyle = '#f1f0e5'; c.fill(); c.strokeStyle = '#d7dbcd'; c.lineWidth = 1; c.stroke(); this.line([[-38, 20], [25, 21]], '#e1e4d7', .8); c.restore();
    }
    background(time, level) {
      const c = this.ctx, camera = this.camera;
      c.fillStyle = '#faf7eb'; c.fillRect(0, 0, this.view, E.HEIGHT);
      if (this.landscape.complete && this.landscape.naturalWidth) {
        const w = Math.max(this.view * 1.12, E.HEIGHT * this.landscape.naturalWidth / this.landscape.naturalHeight);
        const h = w * this.landscape.naturalHeight / this.landscape.naturalWidth;
        const drift = .54 + Math.sin(camera * .00055) * .32;
        c.drawImage(this.landscape, (this.view - w) * drift, E.HEIGHT - h, w, h);
      } else {
        for (let y = 45; y < E.HEIGHT; y += 42) this.line([[0, y], [this.view, y + .5]], '#e8ecdf', .6);
        for (let i = -1; i < this.view / 350 + 2; i++) {
          const x = i * 350 - (camera * .16 % 350);
          this.cloud(x + 170, 100 + Math.sin(i * 4) * 45, .65 + (i % 2) * .14);
        }
        const base = Math.floor(camera * .25 / 420);
        for (let i = base - 1; i < base + this.view / 420 + 2; i++) {
          const x = i * 420 - camera * .25, top = 430 - Math.sin(i * 8) * 52;
          c.beginPath(); c.moveTo(x - 130, 620); c.lineTo(x + 105, top); c.lineTo(x + 190, top + 30); c.lineTo(x + 370, 620); c.closePath(); c.fillStyle = level.chapter === 2 ? '#e7ece5' : '#e9eddf'; c.fill();
          this.line([[x - 130, 620], [x + 105, top], [x + 190, top + 30], [x + 370, 620]], '#d6decc', 1.2);
          this.line([[x + 105, top], [x + 128, top + 85], [x + 160, 610]], '#d9e0d1', 1);
          for (let n = 0; n < 8; n++) this.line([[x + 170 + n * 10, top + 100 + n * 10], [x + 185 + n * 10, top + 112 + n * 10]], '#d4ddc9', .7);
        }
      }
      // Two little paper birds follow the distant breeze.
      const bx = this.view - 150 - camera * .04 % 100, by = 155 + (this.reduced ? 0 : Math.sin(time * .7) * 6);
      this.line([[bx - 13, by], [bx, by + 5], [bx + 14, by - 2]], '#aeb8a0', 1.4);
      this.line([[bx + 25, by - 22], [bx + 34, by - 18], [bx + 44, by - 23]], '#bac2ae', 1);
      for (let x = 15 - camera * .4 % 110; x < this.view; x += 110) {
        this.line([[x, 608], [x + 30, 607]], '#cbd5bf', 1.1);
        this.line([[x + 42, 618], [x + 66, 617]], '#dde3d4', .8);
      }
    }
    platform(pad) {
      const c = this.ctx, { x, y, w, bounce } = pad;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + w - 2, y - 1); c.lineTo(x + w + 3, y + 18); c.lineTo(x - 2, y + 20); c.closePath(); c.fillStyle = bounce ? '#ecc18a' : '#c3d093'; c.fill(); c.strokeStyle = bounce ? '#8f542d' : '#758254'; c.lineWidth = 1.5; c.stroke();
      this.line([[x + 3, y + 4], [x + w - 5, y + 3]], bounce ? '#b39071' : '#92a080', 1);
      if (bounce) {
        for (let xx = x + 12; xx < x + w - 8; xx += 18) this.line([[xx, y + 15], [xx + 5, y + 8]], '#c19c76', .8);
        this.line([[x + w / 2 - 13, y - 13], [x + w / 2, y - 23], [x + w / 2 + 13, y - 13]], '#b08a61', 1.6);
        this.line([[x + 13, y + 23], [x + 19, y + 31], [x + 11, y + 36], [x + 19, y + 42], [x + 13, y + 48]], '#886748', 2.2);
        this.line([[x + w - 18, y + 23], [x + w - 12, y + 31], [x + w - 20, y + 36], [x + w - 12, y + 42], [x + w - 18, y + 48]], '#886748', 2.2);
      } else {
        c.beginPath(); c.moveTo(x, y + 21); c.lineTo(x + w, y + 19); c.lineTo(x + w - 11, 620); c.lineTo(x + 13, 620); c.closePath(); c.fillStyle = '#f0e4c8'; c.fill(); c.strokeStyle = '#ad9067'; c.lineWidth = 1.5; c.stroke();
        // Folded sides of the paper plinth.
        this.line([[x, y + 21], [x + 49, y + 46], [x + w - 1, y + 21]], '#baa17a', 1.3);
        this.line([[x + 49, y + 46], [x + 16, 619]], '#c5b08c', 1.3);
        this.line([[x + 11, y + 26], [x + 20, 610]], '#dae1cd', .8); this.leaf(x + 30, y, 58);
        for (let i = 0; i < 7; i++) this.line([[x + w - 60 + i * 6, y + 31], [x + w - 48 + i * 6, y + 41]], '#ced7bd', .8);
      }
    }
    flag(x, y, text, finish) {
      const c = this.ctx; this.line([[x, y], [x + 1, y - 120]], '#839474', 2);
      c.beginPath(); c.moveTo(x + 1, y - 119); c.lineTo(x + 72, y - 111); c.lineTo(x + 58, y - 87); c.lineTo(x + 1, y - 94); c.closePath(); c.fillStyle = finish ? '#bdcfae' : '#e7d9ae'; c.fill(); c.strokeStyle = '#98a78b'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = '#637655'; c.font = '10px "Segoe UI", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.fillText(text, x + 32, y - 100, 61); this.circle(x + 1, y - 122, 3, '#a7b99a');
    }
    wheel(h, time) {
      const c = this.ctx, pos = E.hazardPosition(h, time); c.save(); c.translate(pos.x, pos.y); c.rotate(this.reduced ? 0 : time * .8);
      c.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? h.r - 7 : h.r + 3; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#ead0c2'; c.fill(); c.strokeStyle = '#b98470'; c.lineWidth = 1.5; c.stroke();
      this.circle(0, 0, h.r - 12, '#f4e3d5', '#be8e77', 1); this.line([[-6, -6], [6, 6]], '#b58069', 2); this.line([[6, -6], [-6, 6]], '#b58069', 2); c.restore();
    }
    traveler(s, time) {
      const c = this.ctx, swinging = !!s.rope;
      const moving = s.status === 'playing' && !this.reduced;
      const tilt = swinging ? -.36 - .72 * Math.atan2(s.x - s.rope.x, s.y - s.rope.y)
        : s.status === 'playing' ? Math.atan2(s.vy, s.vx) * .42 : -.08;
      // The cord terminates at the lifted palm, in the same frame as the figure.
      if (swinging) {
        const x = s.x + 20 * Math.cos(tilt) + 30 * Math.sin(tilt);
        const y = s.y + 20 * Math.sin(tilt) - 30 * Math.cos(tilt);
        const dx = x - s.rope.x, dy = y - s.rope.y;
        const k = 15 / (Math.hypot(dx, dy) || 1);
        const cord = [[s.rope.x + dx * k, s.rope.y + dy * k], [x, y]];
        this.line(cord, '#75512e', 4);
        this.line(cord, '#f2cd82', 1.7, [4, 4]);
      }
      c.save(); c.translate(s.x, s.y); c.rotate(tilt);
      const kick = moving ? Math.sin(time * 11) * .17 : 0;
      const leg = (turn, cloth) => {
        c.save(); c.translate(-2, 4); c.rotate(turn);
        paint(c, 'M-6 0Q-3 -7 5 -3L14 5 10 17 1 15 4 8Q-6 7 -6 0Z', cloth);
        paint(c, 'M3 11L11 13 M6 8L10 6', null, '#c1ccbe', 1.2);
        paint(c, 'M1 14L11 16Q20 14 19 22Q17 25 -1 21Z', '#b97542');
        paint(c, 'M0 19 Q11 23 18 21M10 17l-1 2m4-2 -1 2', null, '#ffdc9e', 1.3);
        c.restore();
      };
      leg(-.67 + kick, '#71888b'); leg(.28 - kick, '#89a3aa');
      c.save(); c.translate(-7, -9); c.rotate(moving ? Math.sin(time * 8) * .1 : 0);
      paint(c, 'M3 -3C-21 -8 -22 6 -45 -4L-37 4 -46 8Q-31 15 -17 6L1 4Z', '#da5b39', '#9c4c2c');
      paint(c, 'M-38 3Q-28 8 -14 1M-34 1L-29 2', null, '#f59c5d');
      c.restore();
      paint(c, 'M-9 -10L8 -9Q13 0 8 11Q-2 13 -15 7L-12 -3Z', '#adba72');
      paint(c, 'M-12 -3Q-9 6 9 7L8 10Q-6 12 -14 6Z', '#879553', null);
      paint(c, 'M5 -4L4 7M-9 1l7 1 -1 4 -6 -1Z', null, '#667248', 1);
      // Hair, cheeks and the brim are separate silhouettes at phone scale.
      paint(c, 'M-16 -23Q-21 -17 -27 -14L-22 -13 -26 -9Q-15 -4 -7 -9L4 -17Z', '#905335');
      paint(c, 'M-15 -23Q-11 -36 4 -30Q11 -28 11 -21L13 -18 11 -16Q10 -8 -1 -9Q-15 -10 -15 -23Z', '#ffdbac');
      paint(c, 'M-17 -26L8 -29Q5 -24 0 -24L1 -27Q-1 -22 -7 -19L-7 -23 -11 -17Q-13 -14 -17 -17Z', '#8b512d');
      this.circle(5, -21, 1.9, '#492e21', null);
      this.circle(.5, -16.5, 2.4, '#ef9877', null);
      paint(c, 'M5 -15Q7 -12 9 -16 M2 -25l4 -1', null, '#754929', 1.2);
      paint(c, 'M-20 -20Q-24 -34 -12 -39Q0 -45 9 -31L15 -31Q16 -28 -1 -27Q-13 -24 -20 -20Z', '#a7b269');
      paint(c, 'M-19 -23Q-13 -28 8 -31M-10 -39Q-5 -37 -5 -29', null, '#697042', 1.2);
      paint(c, 'M-17 -30Q-15 -36 -10 -36M-16 -28l4 -2', null, '#e6d99d', 1.7);
      paint(c, 'M-12 -13Q-5 -9 6 -10L7 -6Q-5 -4 -14 -9Z', '#e8633c', '#a24729');
      c.save();
      if (!swinging) c.rotate(.54);
      paint(c, 'M-5 -5Q-3 -10 4 -7L12 -11 15 -27 23 -25Q23 -3 3 1Q-4 2 -5 -5Z', '#c2c884');
      paint(c, 'M15 -23L22 -21M-2 -6Q3 -3 9 -9', null, '#f5de99');
      paint(c, 'M15 -27Q13 -31 16 -31Q17 -37 23 -34Q28 -31 22 -25Z', '#ffdaac');
      c.restore(); c.restore();
    }
    burst(event) {
      if (this.reduced) return;
      const count = event.type === 'won' ? 55 : event.type === 'star' ? 12 : 7;
      const colors = event.type === 'star' ? ['#c7a45e', '#e0c886'] : ['#b3c79e', '#d5b88c', '#cb9d86', '#9eb5b0'];
      for (let i = 0; i < count; i++) {
        const a = i * 2.399, speed = 45 + Math.random() * 145;
        this.particles.push({ x: event.x, y: event.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60, life: 1, color: colors[i % colors.length], size: event.type === 'won' ? 5 : 3 });
      }
    }
    draw(s, time, dt, t) {
      const c = this.ctx, level = E.LEVELS[s.level];
      const target = Math.max(0, Math.min(level.width - this.view, s.x - this.view * .29));
      this.camera += (target - this.camera) * (this.reduced ? 1 : 1 - Math.exp(-dt * 7));
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h);
      c.translate(this.ox, this.oy); c.scale(this.scale, this.scale); c.lineCap = 'round'; c.lineJoin = 'round';
      this.background(time, level); c.save(); c.translate(-this.camera, 0);
      for (const p of level.pads) if (p.x + p.w > this.camera - 70 && p.x < this.camera + this.view + 70) this.platform(p);
      this.flag(60, 485, t('startFlag'), false); this.flag(level.finish + 35, 485, t('finish'), true);
      if (level.finish < this.camera + this.view + 30) {
        this.line([[level.finish, 340], [level.finish, 483]], '#b3c39e', 1.5, [4, 6]);
        for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) { c.fillStyle = '#a7b995'; c.fillRect(level.finish - 12 + j * 12, 350 + i * 12, 12, 12); }
      }
      const selected = !s.rope && (s.status === 'playing' || s.status === 'ready') ? E.candidate(s) : null;
      if (selected) this.line([[s.x, s.y - 23], [selected.x, selected.y]], '#9fb28c99', 1.5, [3, 9]);
      for (const a of level.anchors) {
        if (a.x < this.camera - 40 || a.x > this.camera + this.view + 40) continue;
        const active = s.rope?.id === a.id, targetRing = selected?.id === a.id;
        this.line([[a.x - 2, 12], [a.x, a.y - 18]], '#dddccd', .9, [2, 5]);
        if (targetRing || active) this.circle(a.x, a.y, 29 + (this.reduced ? 0 : Math.sin(time * 3) * 2), '#eff2dd', '#819574', 1.25);
        this.circle(a.x, a.y, 18, active || targetRing ? '#eeb24d' : '#e9cf90', targetRing || active ? '#815020' : '#916e40', 2.4);
        this.circle(a.x, a.y, 10, '#fffaf0', '#a27841', 1.6);
        c.beginPath(); c.ellipse(a.x - .8, a.y + 1.5, 14, 14, -.2, 3, Math.PI * 1.84); c.strokeStyle = '#fff1bd'; c.lineWidth = 2.3; c.stroke();
        if (targetRing) this.line([[a.x - 5, a.y - 42], [a.x, a.y - 36], [a.x + 5, a.y - 42]], '#8da276', 1.5);
      }
      for (const star of level.stars) if (!s.collected.includes(star.id)) {
        const yy = star.y + (this.reduced ? 0 : Math.sin(time * 2 + star.id) * 3);
        this.star(star.x, yy);
      }
      for (const h of level.hazards) this.wheel(h, s.time);
      if (s.status === 'playing' && !this.reduced && dt > 0) { this.trail.push({ x: s.x, y: s.y }); if (this.trail.length > 23) this.trail.shift(); }
      this.trail.forEach((p, i) => { if (i % 3 === 0) this.circle(p.x, p.y, 1.5 + i / 25, '#a9b799' + Math.round(i / 23 * 65).toString(16).padStart(2, '0'), null); });
      this.traveler(s, time);
      for (const p of this.particles) {
        p.life -= dt * 1.2; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt;
        c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.color; c.fillRect(p.x, p.y, p.size, p.size * .6);
      }
      this.particles = this.particles.filter(p => p.life > 0); c.globalAlpha = 1; c.restore();
    }
  }
  window.PaperHookScene = Scene;
})();
