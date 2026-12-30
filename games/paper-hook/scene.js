(() => {
  'use strict';
  const E = PaperHook;
  const loadImage = src => {
    const image = new Image();
    image.src = src;
    return image;
  };
  const valley = loadImage('landscape-boop.webp');
  const sprites = {};
  for (const name of ['swing', 'glide', 'ring', 'star', 'spring', 'books', 'wheel', 'flag']) {
    sprites[name] = loadImage('art/' + name + '.webp');
  }
  const sky = '#fff3dd';
  const breeze = new Path2D('M0 20C38 36 85 29 83 7C82 -6 62 1 69 14C78 31 125 26 156 10M39 37Q63 41 80 33M109 17Q122 16 133 11');
  const leaf = new Path2D('M0 0Q1 -14 23 -11Q17 2 0 0Z');

  class Scene {
    constructor(canvas, stage) {
      this.canvas = canvas; this.stage = stage; this.ctx = canvas.getContext('2d');
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
      this.reset();
      this.resize();
    }
    resize() {
      const box = this.stage.getBoundingClientRect();
      this.coverPainted = false;
      this.w = Math.max(1, box.width); this.h = Math.max(1, box.height);
      this.view = Math.max(520, Math.min(1700, this.w / this.h * E.HEIGHT));
      this.scale = Math.min(this.w / this.view, this.h / E.HEIGHT);
      this.ox = (this.w - this.view * this.scale) / 2;
      this.oy = (this.h - E.HEIGHT * this.scale) * .64;
      this.dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
      this.canvas.width = Math.round(this.w * this.dpr); this.canvas.height = Math.round(this.h * this.dpr);
      this.canvas.style.width = this.w + 'px'; this.canvas.style.height = this.h + 'px';
    }
    reset() { this.coverPainted = false; this.camera = 0; this.particles = []; this.trail = []; }
    line(x, y, endX, endY, color, width, dash = []) {
      const c = this.ctx;
      c.beginPath(); c.moveTo(x, y); c.lineTo(endX, endY);
      c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.stroke(); c.setLineDash([]);
    }
    sprite(name, x, y, width) {
      const image = sprites[name];
      if (!image.naturalWidth) return;
      const height = width * image.naturalHeight / image.naturalWidth;
      this.ctx.drawImage(image, x - width / 2, y - height / 2, width, height);
    }
    background(cover, chapter) {
      const c = this.ctx, w = this.w, h = this.h;
      c.fillStyle = sky; c.fillRect(0, 0, w, h);
      if (!valley.naturalWidth) return;
      // Let tall screens show more sky. Pan the valley more slowly than the course.
      const width = Math.max(w * 1.12, (cover ? 1.45 : 2) * h);
      const height = width * valley.naturalHeight / valley.naturalWidth;
      const drift = .36 + chapter * .09 + this.camera * .00012;
      c.drawImage(valley, (w - width) * drift, h - height, width, height);
      const wash = c.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, sky);
      wash.addColorStop(cover ? .62 : .26, cover ? '#fff3e0ed' : '#fff3dfad');
      wash.addColorStop(1, cover ? '#fff3df25' : '#fff3df36');
      c.fillStyle = wash; c.fillRect(0, 0, w, h);
      if (h < 300) return;
      const size = Math.min(1.2, w / 1020, h / 405);
      // A few distant pencil strokes in the empty sky, clear of the swing.
      c.save();
      c.translate(w * .045 - this.camera * .02, h * .13);
      c.scale(size, size); c.rotate(-.15);
      c.strokeStyle = '#ab865a80'; c.lineWidth = 1.5; c.stroke(breeze);
      c.translate(158,8); c.fillStyle = '#a2a569b0'; c.fill(leaf);
      c.restore();
      c.save();
      c.translate(w * .94 - this.camera * .016, h * .18);
      c.scale(-size * .8, size * .8); c.rotate(.23);
      c.strokeStyle = '#be916167'; c.lineWidth = 1.5; c.stroke(breeze);
      c.translate(-8,12); c.fillStyle = '#c69a5480'; c.fill(leaf);
      c.restore();
    }
    platform({x, y, w, bounce}) {
      if (bounce) {
        this.sprite('spring', x + w / 2, y + 29, w + 2);
      } else {
        // The top book cover is 15% down the drawing, just below the leaves.
        this.sprite('books', x + w / 2, y + w * .185, w + 2);
      }
    }
    flag(x, y, label, finish) {
      const c = this.ctx;
      const top = finish ? y : y - 57;
      if (!finish) this.line(x, y, x, top - 10, '#8d5a30', 6);
      this.sprite('flag', x + 37, top - 58, 90);
      c.fillStyle = '#fffbe4'; c.textAlign = 'center';
      c.font = 'bold 14px "Segoe UI", "Microsoft YaHei", sans-serif';
      c.fillText(label, x + 43, top - 78, 59);
      if (!finish) return;
      this.line(x, y - 170, x, y, '#80542e', 2, [4, 6]);
      for (let i = 0; i < 10; i++) {
        c.fillStyle = i % 2 ? '#fff9e9' : '#58694b';
        c.fillRect(x - 15, y - 142 + i * 14, 14, 14);
      }
    }
    anchor(a, lit, active, time) {
      const c = this.ctx, {x,y} = a;
      this.line(x, -this.oy / this.scale, x, y - 21, '#b99e6a', 1.6, [3, 6]);
      if (lit || active) {
        const radius = 33 + (this.reduced.matches ? 0 : 2 * Math.sin(time * 4));
        c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2);
        c.fillStyle = '#fff8cdf5'; c.fill();
        c.lineWidth = 2.4; c.strokeStyle = active ? '#b7762e' : '#637e43'; c.stroke();
        if (lit) {
          this.line(x - 8, y - 50, x, y - 43, '#5b753f', 4);
          this.line(x, y - 43, x + 8, y - 50, '#5b753f', 4);
        }
      }
      this.sprite('ring', x, y, lit || active ? 49 : 44);
    }
    traveler(s, selected) {
      const c = this.ctx;
      const angle = s.rope ? Math.atan2(s.rope.x - s.x, s.y - s.rope.y) - .4
        : Math.max(-.55, Math.min(.85, Math.atan2(s.vy, s.vx) * .58));
      // Both frames pivot at the coat. In the swing pose the grip is at (395, 35).
      const size = 87 / 526;
      const gripX = s.x + size * (100 * Math.cos(angle) + 240 * Math.sin(angle));
      const gripY = s.y + size * (100 * Math.sin(angle) - 240 * Math.cos(angle));
      const target = s.rope || selected;
      if (target) {
        const x = s.rope ? gripX : s.x, y = s.rope ? gripY : s.y;
        const dx = x - target.x, dy = y - target.y, length = Math.hypot(dx, dy);
        if (length > 18) {
          const startX = target.x + dx * 18 / length, startY = target.y + dy * 18 / length;
          if (s.rope) {
            this.line(startX, startY, x, y, '#714721', 5);
            const tint = s.reel < 0 ? '#72d5cb' : s.reel > 0 ? '#f29169' : '#f8c66a';
            this.line(startX, startY, x, y, tint, 2.6, [4, 4]);
            if (s.reel) {
              c.save(); c.translate(startX + dx * .38, startY + dy * .38);
              c.rotate(Math.atan2(dy,dx) + (s.reel < 0 ? Math.PI : 0));
              for (const px of [-10,4]) {
                this.line(px,-9,px+9,0,'#65422a',8); this.line(px,9,px+9,0,'#65422a',8);
                this.line(px,-9,px+9,0,tint,4); this.line(px,9,px+9,0,tint,4);
              }
              c.restore();
            }
          } else this.line(startX, startY, x, y, '#587344cf', 3.4, [3, 10]);
        }
      }
      c.save(); c.translate(s.x, s.y); c.rotate(angle);
      if (s.rope) this.sprite('swing', (263 - 295) * size, (238 - 275) * size, 87);
      else this.sprite('glide', -3, -3, 94);
      c.restore();
    }
    burst(event) {
      if (this.reduced.matches) return;
      const count = event.type === 'won' ? 55 : event.type === 'star' ? 12 : 7;
      const colors = event.type === 'star' ? ['#d8992b', '#f8c653'] : ['#79985d', '#e3a94b', '#d86e49', '#83a4a2'];
      for (let i = 0; i < count; i++) {
        const a = i * 2.399, speed = 45 + Math.random() * 145;
        this.particles.push({ x:event.x, y:event.y, vx:Math.cos(a) * speed, vy:Math.sin(a) * speed - 60,
          life:1, color:colors[i % colors.length], size:event.type === 'won' ? 9 : 6 });
      }
    }
    draw(s, time, dt, t) {
      const c = this.ctx, level = E.LEVELS[s.level], reduced = this.reduced.matches;
      // The opening illustration moves independently in SVG. Repaint its
      // backdrop only after loading, changing pages or resizing the canvas.
      if (s.status === 'ready' && this.coverPainted) return;
      this.coverPainted = s.status === 'ready' && !!valley.naturalWidth;
      const target = Math.max(0, Math.min(level.width - this.view, s.x - this.view * .29));
      this.camera += (target - this.camera) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.background(s.status === 'ready', level.chapter);
      if (s.status === 'ready') return;
      c.translate(this.ox, this.oy); c.scale(this.scale, this.scale);
      c.lineCap = 'round'; c.lineJoin = 'round'; c.translate(-this.camera, 0);
      const left = this.camera - this.ox / this.scale - 60;
      const right = this.camera + this.view + this.ox / this.scale + 60;
      for (const p of level.pads) if (p.x + p.w > left && p.x < right) this.platform(p);
      this.flag(24, 485, t('startFlag'), false);
      this.flag(level.finish, 485, t('finish'), true);
      const selected = !s.rope && s.status === 'playing' ? E.candidate(s) : null;
      for (const a of level.anchors) {
        if (a.x >= left && a.x <= right) this.anchor(a, selected?.id === a.id, s.rope?.id === a.id, time);
      }
      for (const star of level.stars) if (!s.collected.includes(star.id)) {
        const y = star.y + (reduced ? 0 : Math.sin(time * 2 + star.id) * 3);
        c.save(); c.translate(star.x, y); c.rotate(.15);
        this.sprite('star', 0, 0, 49);
        this.line(20, -18, 25, -26, '#b67b20', 2.4);
        this.line(25, -11, 33, -15, '#b67b20', 2.4);
        c.restore();
      }
      for (const h of level.hazards) {
        const pos = E.hazardPosition(h, s.time);
        c.save(); c.translate(pos.x, pos.y); c.rotate(reduced ? 0 : s.time * .8);
        this.sprite('wheel', 0, 0, h.r * 2 + 4); c.restore();
      }
      if (s.status === 'playing' && !reduced && dt > 0) {
        this.trail.push({ x:s.x, y:s.y });
        if (this.trail.length > 22) this.trail.shift();
      }
      this.trail.forEach((p, i) => {
        if (i % 3) return;
        c.beginPath(); c.arc(p.x, p.y, 1.8 + i * .09, 0, Math.PI * 2);
        c.fillStyle = 'rgba(177,79,38,' + i / 34 + ')'; c.fill();
      });
      this.traveler(s, selected);
      for (const p of this.particles) {
        p.life -= dt * 1.2; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt;
        c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.color;
        c.fillRect(p.x, p.y, p.size, p.size * .6);
      }
      this.particles = this.particles.filter(p => p.life > 0); c.globalAlpha = 1;
    }
  }
  window.PaperHookScene = Scene;
})();
