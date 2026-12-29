(function () {
  'use strict';

  // Four columns per row. Anchors are measured at the soles in a 320px cell.
  const frames = {
    idle: [0, 165, 290, 272], punch: [1, 141, 292, 269],
    kick: [2, 122, 295, 282], hurt: [3, 178, 292, 272],
    n: [4, 160, 302, 301], g: [5, 152, 302, 298],
    s: [6, 146, 302, 290], h: [7, 160, 302, 280],
    m: [8, 166, 292, 244], low: [9, 134, 286, 279],
    p: [10, 161, 148, 210], lantern: [11, 155, 29, 260]
  };
  const load = file => {
    const img = new Image();
    img.src = './' + file + '.webp';
    return img;
  };
  const green = '#416444';
  const paper = '#fff6dc';
  // Front fist in hundredths of the character height.
  const grip = {idle: [30, -58], punch: [51, -60], kick: [38, -76], low: [48, -35]};

  class Scene {
    constructor(canvas, redraw) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.paper = document.createElement('canvas');
      this.paper.setAttribute('aria-hidden', 'true');
      canvas.before(this.paper);
      this.cast = load('puppets');
      this.places = ['lane', 'bridge', 'roofs', 'portrait'].map(load);
      this.branches = ['peach', 'bamboo', 'maple'].map(load);
      this.light = load('light');
      for (const img of [this.cast, ...this.places, ...this.branches, this.light]) {
        img.onload = () => { this.backdrop = null; redraw(); };
      }
      this.fx = [];
      this.pose = {t: -10, side: 1};
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      new ResizeObserver(() => { this.resize(); redraw(); }).observe(canvas);
      this.resize();
    }

    resize() {
      const {width, height} = this.canvas.getBoundingClientRect();
      this.w = width;
      this.h = height;
      const d = Math.min(2, devicePixelRatio || 1);
      for (const layer of [this.canvas, this.paper]) {
        layer.width = Math.round(width * d);
        layer.height = Math.round(height * d);
        const c = layer.getContext('2d');
        c.scale(d, d);
        c.imageSmoothingQuality = 'high';
        c.lineCap = c.lineJoin = 'round';
      }
      this.backdrop = null;
    }

    event(e) {
      if (e.type === 'hit') {
        this.pose = e;
        this.fx.push(e);
      } else if (e.type === 'miss' && e.reason === 'late') {
        this.pose = {...e, kind: 'hurt'};
      } else if (e.type === 'miss' && (e.reason === 'early' || e.reason === 'wrong')) {
        // The tutorial can freeze enemy time while the player corrects a wrong input.
        this.pose = {...e, kind: 'whiff', started: performance.now() / 1000};
      }
      // A recovery input leaves the previous strike and its timing intact.
    }

    background(chapter, base) {
      const w = this.w, h = this.h, tall = w < h * 1.13;
      const img = this.places[tall ? 3 : chapter];
      if (this.backdrop === chapter || !img.naturalWidth) return;
      this.backdrop = chapter;
      const c = this.paper.getContext('2d');
      const sw = tall ? img.width / 3 : img.width;
      const sx = tall ? sw * chapter : 0;
      // Keep the scenery proportional and align each painting's walkway with the feet.
      const floor = (tall ? [.69, .71, .64] : [.755, .845, .77])[chapter];
      const ground = base - Math.min(h * .065, 40);
      const scale = Math.max(w / (sw - 4), ground / (img.height * floor));
      const y = ground - img.height * floor * scale;
      const srcX = sx + (sw - w / scale) / 2;
      const end = Math.min(h, y + img.height * scale);
      c.fillStyle = '#fcf0da';
      c.fillRect(0, 0, w, h);
      c.globalAlpha = .72;
      const rows = end < h ? img.height * floor : img.height;
      c.drawImage(img, srcX, 0, w / scale, rows, 0, y, w, rows * scale);
      if (end < h) {
        // Extend only the empty foreground on squarer screens.
        const from = floor * img.height;
        c.drawImage(img, srcX, from, w / scale, img.height - from, 0, ground, w, h - ground);
      }
      c.globalAlpha = 1;
      const wash = c.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, '#fff5dc22');
      wash.addColorStop(.46, '#fff5dc44');
      wash.addColorStop(.75, '#fff5dc18');
      wash.addColorStop(1, '#fff5dcd4');
      c.fillStyle = wash;
      c.fillRect(0, 0, w, h);
      // Frame the opposite corner from the cue, leaving the approach lanes clear.
      const branch = this.branches[chapter];
      if (branch.naturalWidth && h > 190) {
        const b = Math.min(w * .36, h * .42, 286);
        c.save();
        c.globalAlpha = .84;
        c.translate(w + b * .09, -b * .18);
        if (chapter !== 1) c.rotate(Math.PI);
        else c.scale(-1, 1);
        const height = b * branch.height / branch.width;
        c.drawImage(branch, 0, chapter === 1 ? 0 : -height, b, height);
        c.restore();
      }
    }

    sprite(name, x, y, size, facing = 1, angle = 0) {
      const c = this.ctx;
      const [i, ax, ay, height] = frames[name];
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(facing * size / height, size / height);
      c.drawImage(this.cast, (i % 4) * 320, Math.floor(i / 4) * 320, 320, 320, -ax, -ay, 320, 320);
      c.restore();
    }

    shadow(x, y, size) {
      const c = this.ctx;
      c.beginPath();
      c.ellipse(x, y + 1, size * .49, size * .037, 0, 0, 2 * Math.PI);
      c.fillStyle = '#65391938';
      c.fill();
    }

    lanterns(fraction) {
      const w = this.w, h = this.h, c = this.ctx;
      if (h < 300) return;
      const size = Math.min(w * .069, h * .082, 48);
      const step = size * 1.34;
      const y = w < 750 ? 46 : 6;
      c.save();
      c.translate(w / 2, y);
      c.beginPath();
      c.moveTo(-step * 3, -y - 1);
      c.quadraticCurveTo(0, size * .96 + y, step * 3, -y - 1);
      c.strokeStyle = '#805938a6';
      c.lineWidth = 1.25;
      c.stroke();
      for (let i = -2; i <= 2; i++) {
        const x = i * step;
        const top = size * .48 - (size * .48 + y) * i * i / 9;
        const lit = fraction >= (i + 3) / 6;
        c.globalAlpha = lit ? 1 : .5;
        if (this.light.naturalWidth) c.drawImage(this.light, x - size / 3, top, size * .67, size);
        else this.sprite('lantern', x, top, size);
        if (lit) {
          const glow = c.createRadialGradient(x, top + size * .48, 0, x, top + size * .48, size * .46);
          glow.addColorStop(0, '#ffed8d');
          glow.addColorStop(1, '#ffbb4000');
          c.fillStyle = glow;
          c.fillRect(x - size / 2, top, size, size);
        }
      }
      c.restore();
    }

    bracket(x, base, side, near, far, ready) {
      const c = this.ctx;
      const depth = Math.min(19, Math.max(9, this.h * .042));
      c.save();
      c.translate(x, base + 3);
      c.scale(side, 1);
      c.beginPath();
      // Ink ribbons are anchored to the actual two timing boundaries.
      c.moveTo(near - 7, -2);
      c.quadraticCurveTo((near + far) / 2, 2, far + 7, -2);
      c.lineTo(far + 3, depth / 2);
      c.lineTo(far + 8, depth + 1);
      c.quadraticCurveTo((near + far) / 2, depth - 1, near - 7, depth + 1);
      c.lineTo(near - 3, depth / 2);
      c.closePath();
      c.fillStyle = ready ? '#356344' : '#fff0c4';
      c.fill();
      c.strokeStyle = green;
      c.lineWidth = 1.3;
      c.stroke();
      for (const edge of [near, far]) {
        c.beginPath();
        c.moveTo(edge, -3);
        c.lineTo(edge, depth + 2);
        c.strokeStyle = green;
        c.lineWidth = 3;
        c.stroke();
      }
      const mid = (near + far) / 2;
      c.translate(mid, depth / 2);
      for (const end of [-1, 1]) {
        c.beginPath();
        c.arc(end * (far - near) * .38, 0, depth * .12, 0, Math.PI * 2);
        c.fillStyle = ready ? '#ffdc75' : '#b98545';
        c.fill();
      }
      c.beginPath();
      c.moveTo(-depth * .65, 0);
      c.lineTo(depth * .65, 0);
      c.moveTo(depth * .3, -depth * .27);
      c.lineTo(depth * .65, 0);
      c.lineTo(depth * .3, depth * .27);
      c.lineWidth = 1.8;
      c.strokeStyle = ready ? paper : green;
      c.stroke();
      c.restore();
    }

    badge(x, y, enemy, side, ready, size, elapsed) {
      const c = this.ctx;
      const r = Math.max(11, Math.min(19, size * .124));
      const swap = enemy.type === 's' || enemy.type === 'm';
      const direction = side < 0 ? '←' : '→';
      const count = enemy.hits - enemy.step;
      const label = enemy.type === 'p' ? '✧' : swap ? (enemy.step ? direction : '↔') + count : String(count);
      const width = r * (swap ? 1.68 : 1.08);
      c.save();
      c.translate(x, y - r - 4);
      c.beginPath();
      c.ellipse(0, 0, width, r, -.045, 0, Math.PI * 2);
      c.fillStyle = ready ? green : paper;
      c.fill();
      c.strokeStyle = ready ? paper : '#886347';
      c.lineWidth = 1.6;
      c.stroke();
      c.fillStyle = ready ? paper : '#593f2e';
      c.font = 'bold ' + Math.round(r * 1.27) + 'px "Segoe UI", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(label, 0, 0);
      // Follow-ups initially have to recover. Show the remaining window and
      // its precise middle band even when the opponent is standing still.
      if (enemy.step) {
        const y = r + 3, span = 2 * width;
        const tick = Math.max(0, Math.min(1, (elapsed - .18) / .68));
        c.fillStyle = paper;
        c.fillRect(-width, y, span, 5);
        c.fillStyle = '#bc842d';
        c.fillRect(-width + span * .10 / .68, y, span * .28 / .68, 5);
        c.strokeStyle = '#65432f'; c.lineWidth = 1;
        c.strokeRect(-width, y, span, 5);
        c.fillStyle = green;
        c.fillRect(-width + span * tick - 1.5, y - 2, 3, 9);
      }
      c.restore();
    }

    enemy(run, enemy, base, near, far, size) {
      const t = run.time, side = run.side(enemy), cx = this.w / 2;
      const open = run.open(enemy), close = run.close(enemy);
      const ready = t >= open && t <= close;
      const follow = enemy.step && t < open;
      const mid = (near + far) / 2;
      const travel = (open - t) / (open - enemy.center + 2.8);
      // Map the two edges of the timing window to the exact bracket endpoints.
      const distance = enemy.step ? mid : t < open
        ? far + travel * (cx + size * .47 - far)
        : near + (close - t) / (close - open) * (far - near);
      let x = cx + side * distance, y = base, angle = 0;
      const flip = follow && (enemy.type === 's' || enemy.type === 'm');
      if (flip && !this.motion.matches) {
        const phase = (t - enemy.lastHit) / (open - enemy.lastHit);
        x = cx + side * mid * (phase * 2 - 1);
        y -= Math.sin(Math.PI * phase) * Math.min(size * .84, base - size - 8);
        angle = side * Math.sin(Math.PI * phase) * .38;
      } else if (!this.motion.matches) {
        angle = follow ? side * .13 : Math.sin(t * 8 + enemy.id) * .022;
      }
      const wheel = enemy.type === 'p';
      if (wheel) {
        this.sprite('p', x, base - size * .55, size * .43, 1, this.motion.matches ? 0 : -side * t * 5);
      } else {
        this.shadow(x, base, size);
        this.sprite(enemy.type, x, y, size, -side, angle);
      }
      if (!flip) {
        this.badge(x, y - size * (wheel ? .86 : enemy.type === 'm' ? 1.06 : 1), enemy, side, ready, size, t - enemy.lastHit);
        // Wide stances and flying pinwheels share the same ground marker.
        const c = this.ctx, r = Math.min(6, size * .06);
        c.beginPath();
        c.moveTo(x - r, base - r);
        c.lineTo(x + r, base - r);
        c.lineTo(x, base + 3);
        c.closePath();
        c.fillStyle = ready ? green : '#93562c';
        c.fill();
        c.strokeStyle = paper;
        c.lineWidth = 1.2;
        c.stroke();
      }
    }

    bamboo(x, y, size, side, pose) {
      const c = this.ctx;
      c.save();
      c.translate(x, y);
      c.scale(side * size / 100, size / 100);
      c.translate(...grip[pose]);
      c.rotate(pose === 'idle' ? -.92 : -.25);
      for (const [color, width] of [['#65532d', 5], ['#9aa157', 3], ['#eee5aa', 1]]) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.beginPath();
        c.moveTo(-9, 0);
        c.lineTo(42, -1);
        c.stroke();
      }
      c.strokeStyle = '#6f6439';
      for (let i = 3; i < 42; i += 15) {
        c.beginPath();
        c.moveTo(i, -3);
        c.lineTo(i + .5, 2);
        c.stroke();
      }
      c.restore();
    }

    impact(e, age, base, size, mid) {
      const c = this.ctx, cx = this.w / 2;
      const phase = age / .52;
      c.save();
      if (e.finished && !this.motion.matches) {
        c.globalAlpha = 1 - phase;
        const x = cx + e.side * (mid + size * phase * 1.5);
        const y = base - size * Math.sin(phase * Math.PI) * .36;
        if (e.kind === 'p') this.sprite('p', x, y - size * .55, size * .43, 1, e.side * age * 12);
        else this.sprite(e.kind, x, y, size, -e.side, e.side * phase * .84);
      }
      c.translate(cx + e.side * size * .8, base - size * .59);
      c.scale(size / 100, size / 100);
      c.globalAlpha = Math.max(0, 1 - phase * 1.5);
      if (!this.motion.matches) {
        c.save();
        c.scale(e.side, 1);
        c.translate(-16, 2);
        c.beginPath();
        c.moveTo(-24, -32);
        c.quadraticCurveTo(50 + phase * 16, -25, 14, 30);
        c.quadraticCurveTo(37, -22, -24, -32);
        c.fillStyle = e.quality === 'perfect' ? '#ffce62' : '#fff7e0';
        c.strokeStyle = '#a16b33';
        c.lineWidth = .7;
        c.fill();
        c.stroke();
        c.restore();
      }
      const inner = this.motion.matches ? 8 : 7 + phase * 29;
      for (let i = 0; i < 9; i++) {
        c.rotate(Math.PI * 2 / 9);
        c.beginPath();
        c.moveTo(inner, -1);
        c.lineTo(inner + (i % 2 ? 10 : 16), -2);
        c.lineTo(inner, 2);
        c.closePath();
        c.fillStyle = e.quality === 'perfect' || e.armed ? '#ffdf82' : paper;
        c.strokeStyle = '#a76c33';
        c.lineWidth = .6;
        c.fill();
        c.stroke();
      }
      c.restore();
    }

    render(run, now) {
      const w = this.w, h = this.h;
      if (!w || !h) return;
      const base = h * (h < 260 ? .68 : .74);
      this.background(run ? Math.floor(run.options.level / 8) : 0, base);
      if (!this.cast.naturalWidth) return;
      const c = this.ctx, cx = w / 2;
      c.clearRect(0, 0, w, h);
      const t = run ? run.time : now;
      const size = Math.min(235, w * .208, h * .395, Math.max(40, base - 58));
      const near = size * .99, far = size * 1.55;
      if (run?.options.mode === 'campaign') this.lanterns(run.kills / run.enemies.length);
      const enemies = run ? run.active : [];
      for (const side of [-1, 1]) {
        const ready = enemies.some(e => run.side(e) === side && t >= run.open(e) && t <= run.close(e));
        this.bracket(cx, base, side, near, far, ready);
      }
      for (let i = enemies.length - 1; i >= 0; i--) this.enemy(run, enemies[i], base, near, far, size);

      const whiff = this.pose.kind === 'whiff';
      const dt = whiff && run?.options.mode === 'tutorial'
        ? Math.max(0, now - this.pose.started) : t - this.pose.t;
      const hurt = this.pose.kind === 'hurt';
      const attack = !hurt && dt >= 0 && dt < .22;
      const pose = hurt && dt >= 0 && dt < .32 ? 'hurt' : attack
        ? (whiff ? 'punch' : ['kick', 'punch', 'low'][this.pose.combo % 3]) : 'idle';
      const side = pose === 'idle' && enemies.length ? run.side(enemies[0]) : this.pose.side;
      const lean = this.motion.matches ? 0 : attack ? side * size * .15 * Math.sin(dt / .22 * Math.PI) : 0;
      this.shadow(cx, base, size);
      this.sprite(pose, cx + lean, base, size, side, this.motion.matches || pose !== 'idle' ? 0 : Math.sin(t * 4) * .017);
      if (run?.weapon > 0 && grip[pose]) this.bamboo(cx + lean, base, size, side, pose);
      this.fx = this.fx.filter(e => t >= e.t && t - e.t < .52);
      for (const e of this.fx) this.impact(e, t - e.t, base, size, (near + far) / 2);
    }
  }
  window.HeroScene = Scene;
})();
