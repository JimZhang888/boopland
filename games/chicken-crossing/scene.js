/* The painted strips move with the camera. Only traffic, ripples and the player
   are animated. All coordinates come from the simulation's column and row. */
(() => {
  'use strict';
  const { COLS, HOP } = ChickenCrossing;
  const middle = (COLS - 1) / 2;
  const cars = ['olive', 'coral', 'pickup', 'blue'];
  const sprites = ['back', 'hop', 'front', 'side', 'tree', 'apple', 'rock', 'daisies',
    'bush', 'fence', 'log', 'engine', 'carriage', ...cars];
  const noise = n => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  function oval(c, x, y, rx, ry, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }

  function stroke(c, x, y, endX, endY, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(endX, endY);
    c.stroke();
  }

  // A seamless, low-contrast paper grain at two scales.
  function paper() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 256;
    const c = tile.getContext('2d');
    const pixels = c.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const n = noise(i) - .5;
      const tone = n > 0 ? 255 : 73;
      pixels.data.set([tone, tone - 7, tone - 20, Math.abs(n) * 38], i * 4);
    }
    c.putImageData(pixels, 0, 0);
    for (let i = 0; i < 1050; i++) {
      oval(c, noise(i + 22) * 256, noise(i + 16) * 256, 1 + noise(i) * 2, .9,
        i % 2 ? '#a4875511' : '#fffcec23');
    }
    return c.createPattern(tile, 'repeat');
  }

  class Scene {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
      this.paper = paper();
      this.strips = new Map();
      this.art = {};
      for (const key of sprites) {
        const img = new Image();
        img.onload = () => { this.dirty = true; };
        img.src = 'art/' + key + '.webp';
        this.art[key] = img;
      }
      this.resize();
    }

    resize() {
      const { width, height } = this.canvas.getBoundingClientRect();
      this.width = width;
      this.height = height;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(width * this.dpr));
      this.canvas.height = Math.max(1, Math.round(height * this.dpr));
      this.ctx.scale(this.dpr, this.dpr);
      this.ctx.lineCap = this.ctx.lineJoin = 'round';
      this.unit = Math.min(width / (COLS + 1.2), height / 8.25);
      this.rowH = Math.min(this.unit * 1.46, Math.max(this.unit * .93, height / 11));
      this.strips.clear();
      this.dirty = true;
    }

    x(col) { return this.width / 2 + (col - middle) * this.unit; }
    y(row) { return this.bottom - (row - this.camera) * this.rowH; }

    // Cache individual rows, discarding rows that scroll off screen. This also
    // keeps the pencil marks still when vehicles pass over them.
    paintStrip(game, row) {
      const lane = game.lane(row);
      const type = lane?.type || 'grass';
      const s = this.unit, h = this.rowH, w = this.width;
      const seed = lane?.seed ?? row * 17;
      const rand = i => noise(seed + i);
      const tile = document.createElement('canvas');
      tile.width = this.canvas.width;
      tile.height = Math.ceil(h * this.dpr);
      const c = tile.getContext('2d');
      c.scale(tile.width / w, tile.height / h);
      c.lineCap = c.lineJoin = 'round';
      const wash = c.createLinearGradient(0, 0, 0, h);
      const colors = {
        grass: row % 2 ? ['#dae2ad', '#e7e9bb', '#e3e7b7'] : ['#d4dfa9', '#dde6b4', '#dbe3ab'],
        road: ['#d9c6b4', '#e6d5c5', '#dfcbb8'],
        river: ['#8fc6be', '#a9d8cf', '#9bccca'],
        rail: ['#d4c199', '#efe1be', '#d8c59c']
      };
      colors[type].forEach((tone, i) => wash.addColorStop(i / 2, tone));
      c.fillStyle = wash;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < w / s * 6; i++) {
        const x = rand(i) * w, y = rand(i + 111) * h, r = (.22 + rand(i + 222)) * s;
        const pool = c.createRadialGradient(x, y, 0, x, y, r);
        const color = i % 3 ? '#fff9be' : '#927457';
        pool.addColorStop(0, color + (i % 3 ? '31' : '15'));
        pool.addColorStop(1, color + '00');
        c.fillStyle = pool;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      const edge = (y, color, weight) => {
        c.beginPath();
        c.moveTo(0, y);
        for (let x = 0; x < w + s; x += s * .12) c.lineTo(x, y + (rand(x) - .5) * h * .038);
        c.strokeStyle = color;
        c.lineWidth = weight;
        c.stroke();
      };
      const above = game.lane(row + 1)?.type, below = game.lane(row - 1)?.type;
      if (type === 'grass') {
        for (let i = 0; i < w / s * 1.3; i++) {
          const x = rand(i + 432) * w, y = (.15 + rand(i + 29) * .8) * h;
          const r = (.05 + rand(i) * .07) * s;
          if (i % 4 === 1) {
            oval(c, x, y, r * .36, r * .19, '#a3a65860');
            oval(c, x + .8 * r, y - r * .3, r * .2, r * .13, '#fffbe0');
          } else {
            for (let j = -1; j <= 1; j++) {
              stroke(c, x + j * r * .34, y, x + j * r * .9, y - r * (j ? .65 : 1), '#83903fa3', r * .27);
            }
          }
        }
        if (row >= 0 && above === 'grass') edge(0, '#9ea65844', 1);
      }
      if (type === 'road') {
        if (above !== 'road') {
          edge(h * .024, '#ad977e', .04 * h);
          edge(h * .07, '#fff3d9', .044 * h);
        } else {
          for (let x = this.x(-10); x < w; x += 1.34 * s) {
            stroke(c, x, .019 * h, x + s * .64, .016 * h, '#fff7dc', .067 * h);
          }
        }
        if (below !== 'road') {
          edge(h * .93, '#fff5dd', .044 * h);
          edge(h * .99, '#a89678', .038 * h);
        }
        for (let i = 0; i < w / s * 4; i++) {
          const x = rand(i + 81) * w, y = rand(i + 143) * h;
          stroke(c, x, y, x + s * .075, y - .01 * s, '#956f4a38', .016 * h);
        }
      }
      if (type === 'river') {
        for (const sign of [1, -1]) {
          if ((sign === 1 ? above : below) === 'river') continue;
          const bank = sign === 1 ? 0 : h;
          edge(bank, '#a6a564', h * .096);
          edge(bank + sign * h * .062, '#6a9a85', h * .052);
          edge(bank + sign * h * .107, '#edf7dc', h * .03);
        }
        for (let i = 0; i < w / s * 2; i++) {
          const x = rand(i) * w, y = (.12 + rand(i + 30) * .76) * h;
          stroke(c, x, y, x + s * .21, y, i % 2 ? '#659fa080' : '#fffbe5ab', .021 * s);
        }
      }
      if (type === 'rail') {
        for (let i = 0; i < w / s * 10; i++) {
          oval(c, rand(i) * w, rand(i + 347) * h, s * .055, s * .034, i % 2 ? '#afa0809c' : '#fff2ce');
        }
        for (let x = 0; x < w; x += .43 * s) {
          stroke(c, x, h * .16, x + s * .02, h * .84, '#917050', s * .135);
          stroke(c, x - .03 * s, h * .16, x, h * .82, '#c49a69', s * .05);
        }
        for (const y of [h * .29, h * .71]) {
          stroke(c, 0, y, w, y, '#706b58', s * .086);
          stroke(c, 0, y - s * .016, w, y - s * .016, '#ede5c8', s * .033);
        }
      }
      c.globalAlpha = .68;
      c.fillStyle = this.paper;
      c.fillRect(0, 0, w, h);
      return tile;
    }

    sprite(key, x, y, w, h, dir = 1) {
      const img = this.art[key], c = this.ctx;
      if (!img.naturalWidth || x < -w / 2 || x > this.width + w / 2) return;
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      c.drawImage(img, -w / 2, -h / 2, w, h);
      c.restore();
    }
    meadow(row, lane) {
      const c = this.ctx, s = this.unit, y = this.y(row);
      const seed = lane?.seed ?? 17 * row;
      const half = this.width / (2 * s);
      const tree = (col, scale) => {
        const x = this.x(col), d = scale * s;
        oval(c, x + .05 * d, y + .24 * d, .46 * d, .2 * d, '#68582c31');
        this.sprite(noise(seed + col) > .45 ? 'tree' : 'apple', x, y - .11 * d, d, d);
      };
      // Keep decorative shrubs outside the eleven playable columns.
      for (const sign of [-1, 1]) {
        for (let k = 6.45; k < half + .5; k += 1.8) {
          const key = seed + k * sign;
          if (noise(key + 2) < .37 || row === -1) continue;
          const col = middle + sign * (k + noise(key) * .36);
          if (noise(key + 1) > .54) tree(col, 1.18);
          else this.sprite('bush', this.x(col), y + .08 * s, 1.45 * s, .8 * s);
        }
      }
      if (row === -1) {
        for (let col = 0; col < COLS; col += 2) {
          if (col === 4 || col === 6) continue;
          this.sprite('fence', this.x(col), y, 2.17 * s, .92 * s);
        }
        for (const col of [1, 3.25, 6.75, 8.85]) this.sprite('bush', this.x(col), y + .36 * s, 1.36 * s, .76 * s);
      }
      if (row < -1) {
        for (let col = 0; col < COLS; col += 2) {
          if (Math.abs(col - middle) > 1 && noise(seed - col) > .25) tree(col + noise(seed + col), 1.65);
        }
      }
      for (let i = 0; i < 3; i++) {
        const col = i * 3.6 + noise(seed + i) * 2.8;
        if (Math.abs(middle - col) < 1 || noise(seed + i * 4) < .28 ||
            lane?.blocks.some(b => Math.abs(b.x - col) < .65)) continue;
        const r = (.32 + noise(seed + col) * .18) * s;
        this.sprite('daisies', this.x(col), y + (noise(seed + i * 8) - .5) * s * .5, r, r * .91);
      }
      if (!lane) return;
      for (const b of lane.blocks) {
        if (b.kind === 'tree') tree(b.x, 1.03);
        else {
          oval(c, this.x(b.x), y + .22 * s, .37 * s, .12 * s, '#6e5d353b');
          this.sprite('rock', this.x(b.x), y, .92 * s, .65 * s);
        }
      }
    }

    resultArt(game) {
      if (game.reason === 'train') return 'engine';
      if (game.reason === 'water' || game.reason === 'drift') return 'log';
      if (game.reason === 'car') return cars[game.hitColor] || 'coral';
      return 'front';
    }

    traffic(lane) {
      const s = this.unit, c = this.ctx, y = this.y(lane.row), dir = lane.dir;
      for (const o of lane.objects) {
        const x = this.x(o.x), w = o.width * s;
        if (x + w < 0 || x - w > this.width) continue;
        const h = Math.min(w * .58, this.rowH * .92);
        oval(c, x + .03 * s, y + .1 * h, w * .51, h * .42, '#76472445');
        for (const offset of [-.13, .12]) {
          const tail = x - (w * .5 + .06 * s) * dir;
          stroke(c, tail, y + h * offset, tail - (offset < 0 ? .2 : .12) * s * dir,
            y + h * offset, '#a9794966', s * .038);
        }
        this.sprite(cars[o.color], x, y, w, h, dir);
      }
    }

    river(lane, time) {
      const s = this.unit, c = this.ctx, y = this.y(lane.row);
      const drift = this.reduced.matches ? 0 : Math.sin(time * 1.6) * .1;
      for (let i = -6; i < COLS + 6; i++) {
        const x = this.x(i + noise(lane.seed + i) + drift);
        const top = y + (noise(i + lane.seed * 3) - .5) * this.rowH * .77;
        c.beginPath();
        c.moveTo(x, top);
        c.quadraticCurveTo(x + s * .14, top + .05 * s, x + s * .33, top);
        c.strokeStyle = '#f7fff0cf';
        c.lineWidth = s * .028;
        c.stroke();
      }
      for (const o of lane.objects) {
        const x = this.x(o.x), w = o.width * s;
        if (x + w < 0 || x - w > this.width) continue;
        const h = Math.min(this.rowH, s * 1.2);
        oval(c, x, y + .14 * h, w * .51, h * .24, '#437d6a59');
        this.sprite('log', x, y - .12 * h, w, h, lane.dir);
        for (const sign of [-1, 1]) {
          c.beginPath();
          c.moveTo(x + sign * (w * .5 + s * .13), y + .12 * h);
          c.quadraticCurveTo(x + sign * w * .5, y + .34 * h, x + sign * w * .34, y + .32 * h);
          c.strokeStyle = '#fffee5';
          c.lineWidth = s * .033;
          c.stroke();
        }
      }
    }

    railway(lane, time) {
      const c = this.ctx, s = this.unit, y = this.y(lane.row);
      if (lane.train) {
        for (let i = 0; i < 4; i++) {
          const x = this.x(lane.train.x + (3 - i * 2) * lane.dir);
          oval(c, x, y + .15 * s, s, .3 * s, '#70472345');
          this.sprite(i ? 'carriage' : 'engine', x, y, 2.02 * s, .86 * s, lane.dir);
        }
      }
      const active = lane.phase !== 'wait';
      for (const col of [-.82, COLS - .18]) {
        c.save();
        c.translate(this.x(col), y);
        c.scale(s, s);
        stroke(c, 0, .35, 0, -.56, '#684933', .108);
        stroke(c, 0, .3, 0, -.56, '#fff3cf', .055);
        for (const sign of [-1, 1]) {
          stroke(c, -.21, -.5 - .14 * sign, .21, -.5 + .14 * sign, '#a05333', .127);
          stroke(c, -.2, -.5 - .14 * sign, .2, -.5 + .14 * sign, '#fff3cc', .065);
        }
        stroke(c, -.14, -.1, .14, -.1, '#514938', .32);
        for (const sign of [-1, 1]) {
          const lit = active && (this.reduced.matches || (Math.floor(time * 4) % 2 ? 1 : -1) === sign);
          if (lit) oval(c, sign * .14, -.1, .24, .24, '#ff513165');
          oval(c, sign * .14, -.1, .109, .109, lit ? '#ff4921' : '#ad9571');
          oval(c, sign * .14 - .022, -.135, .033, .033, '#fffbd6');
        }
        c.restore();
      }
    }

    chick(x, y, s) {
      const c = this.ctx;
      c.save(); c.translate(x, y); c.scale(s, s);
      oval(c, 0, .32, .31, .09, '#78532e55');
      for (const sign of [-1, 1]) stroke(c, sign * .1, .16, sign * .14, .31, '#af581f', .07);
      for (const [r, fill] of [[.29, '#855021'], [.245, '#ffe060']]) {
        oval(c, 0, .045, r, r * .83, fill);
        oval(c, -.04, -.14, r * .9, r * .9, fill);
      }
      oval(c, -.14, -.16, .033, .044, '#4b351b');
      oval(c, .055, -.16, .033, .044, '#4b351b');
      oval(c, -.04, -.065, .07, .04, '#d6672b');
      oval(c, .135, .085, .087, .064, '#fff4bf');
      c.restore();
    }

    nest(row, col) {
      const c = this.ctx, s = this.unit;
      c.save(); c.translate(this.x(col), this.y(row)); c.scale(s, s);
      oval(c, 0, .09, .46, .26, '#8e522b');
      oval(c, 0, .025, .435, .218, '#f5b950');
      oval(c, 0, .02, .31, .14, '#a4672d');
      for (let i = -2; i <= 2; i++) {
        const x = i * .14, y = .25 - x * x;
        stroke(c, x - .08, y + .02, x + .06, y - .06, '#ffda7f', .044);
      }
      for (const sign of [-1, 1]) stroke(c, sign * .15, -.33, 0, -.17, '#b7442d', .082);
      c.restore();
    }

    chicken(game) {
      const c = this.ctx, s = this.unit, p = game.player;
      const x = this.x(p.x), y = this.y(p.visualRow);
      const lift = p.hop ? Math.sin(Math.PI * p.hop.elapsed / HOP) : 0;
      // On short screens keep the comb clear of passing cars one row ahead.
      const bank = Math.min(.55 * s, .44 * this.rowH);
      const footing = row => game.lane(row)?.type === 'river' ? .22 * s : bank;
      const feet = p.hop ? footing(p.row) + (footing(p.hop.toRow) - footing(p.row)) * p.hop.elapsed / HOP : footing(p.row);
      const size = Math.min(1.55 * s, this.rowH + Math.max(0, this.rowH - s) * .28);
      const key = p.facing === 'up' ? (p.hop ? 'hop' : 'back') : p.facing === 'down' ? 'front' : 'side';
      const img = this.art[key];
      const width = img.naturalWidth ? size * img.naturalWidth / img.naturalHeight : size * .7;
      oval(c, x, y + feet - .09 * s, (.41 - .1 * lift) * s, .14 * s, '#77511b5c');
      // A light ring marks the actual landing tile, also when riding a log.
      c.beginPath();
      c.ellipse(x, y + feet - .14 * s, .44 * s, .18 * s, 0, 0, Math.PI * 2);
      c.lineWidth = s * .052;
      c.strokeStyle = '#fffbe8';
      c.stroke();
      const hop = this.reduced.matches ? 0 : lift * .28 * s;
      this.sprite(key, x, y + feet - size / 2 - hop, width, size, p.facing === 'left' ? -1 : 1);
      if (game.escort) this.chick(x + (p.x < 5 ? .37 : -.37) * s, y + feet - .24 * s - hop, s * .69);
      if (game.score === 0 && !p.hop && p.row === 0) {
        const tip = this.y(1) - .48 * s;
        for (const sign of [-1, 1]) stroke(c, x + sign * .15 * s, tip + .16 * s, x, tip, '#738346', .076 * s);
        stroke(c, x, tip, x, tip + .26 * s, '#738346', .08 * s);
      }
    }

    draw(game) {
      if (!this.width || !this.height) return;
      if (!this.dirty && this.time === game.time && this.lanes === game.lanes) return;
      if (game.lanes !== this.lanes) this.strips.clear();
      this.lanes = game.lanes;
      this.dirty = false;
      this.time = game.time;
      const c = this.ctx, h = this.rowH;
      this.bottom = this.height * (this.width < this.height ? .83 : .78);
      // Follow permitted backward hops before the player reaches the bottom.
      this.camera = Math.min(game.camera, game.player.visualRow + (this.height - this.bottom) / h - .63);
      const top = Math.ceil(this.camera + this.bottom / h + 1);
      const bottom = Math.floor(this.camera - (this.height - this.bottom) / h - 1);
      for (const row of this.strips.keys()) {
        if (row < bottom || row > top) this.strips.delete(row);
      }
      for (let row = top; row >= bottom; row--) {
        if (!this.strips.has(row)) this.strips.set(row, this.paintStrip(game, row));
        c.drawImage(this.strips.get(row), 0, this.y(row) - h / 2, this.width, h + 1 / this.dpr);
      }
      const margin = this.x(-.5);
      c.fillStyle = '#fff5d429';
      c.fillRect(0, 0, margin, this.height);
      c.fillRect(this.width - margin, 0, margin, this.height);
      c.setLineDash([this.unit * .085, this.unit * .12]);
      for (const x of [margin, this.width - margin]) stroke(c, x, 0, x, this.height, '#7a6c4f70', 1);
      c.setLineDash([]);
      for (let row = top; row >= bottom; row--) {
        const lane = game.lane(row);
        switch (lane?.type) {
          case 'road': this.traffic(lane); break;
          case 'river': this.river(lane, game.time); break;
          case 'rail': this.railway(lane, game.time); break;
          default:
            this.meadow(row, lane);
            if (lane?.chick) this.chick(this.x(lane.chick.x), this.y(row), this.unit * 1.2);
            if (game.escort?.row === row) this.nest(row, game.escort.x);
        }
      }
      this.chicken(game);
    }
  }

  window.ChickenScene = Scene;
})();
