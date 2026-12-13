/* Local hand-drawn paper scenery and illustrated collectible sprites. */
(() => {
  'use strict';
  const { WIDTH, HEIGHT, PIVOT } = GoldMiner;
  const ink = '#775a3e';
  const oreSprites = new Map();
  for (const kind of ['gold', 'rock', 'diamond', 'bag']) {
    const sprite = new Image();
    sprite.src = './assets/' + kind + '.webp';
    oreSprites.set(kind, sprite);
  }
  class Scene {
    constructor(canvas) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d');
      this.background = document.createElement('canvas'); this.effects = [];
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
      this.width = 0; this.height = 0; this.scale = 1; this.dpr = 1;
      this.scenery = {};
      for (const name of ['miner','cart']) {
        const image = this.scenery[name] = new Image();
        image.onload = () => {
          if (!this.scale) return;
          this.paintBackground();
          if (this.game) this.draw(this.game);
        };
        image.src = './' + name + '.webp';
      }
      for (const sprite of oreSprites.values()) {
        if (!sprite.complete) sprite.addEventListener('load', () => {
          if (this.game) this.draw(this.game);
        }, { once: true });
      }
    }
    resize() {
      const box = this.canvas.getBoundingClientRect();
      this.width = box.width; this.height = box.height;
      this.dpr = Math.min(devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(box.width * this.dpr));
      this.canvas.height = Math.max(1, Math.round(box.height * this.dpr));
      this.background.width = this.canvas.width; this.background.height = this.canvas.height;
      this.scale = Math.min(box.width / WIDTH, box.height / HEIGHT);
      this.x = (box.width - WIDTH * this.scale) / 2;
      this.y = (box.height - HEIGHT * this.scale) / 2;
      this.paintBackground();
      this.labelPositions = new WeakMap();
      this.labels = [];
    }
    path(ctx, points, fill, stroke = ink, width = 1.5, close = true) {
      ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      if (close) ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    }
    line(ctx, path, color = ink, width = 1.5) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(new Path2D(path));
    }
    ellipse(ctx, x, y, rx, ry, fill, stroke = null) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
    }
    world(ctx) {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.translate(this.x, this.y); ctx.scale(this.scale, this.scale);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    }
    paintBackground() {
      const c = this.background.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#f5e0bc'; c.fillRect(0, 0, this.background.width, this.background.height);
      this.world(c);
      const { miner, cart } = this.scenery;
      const left = -this.x / this.scale, top = -this.y / this.scale;
      const width = this.width / this.scale;
      // Only the ground line separates the winding drum from the ore.
      c.fillStyle = '#fff7e7';
      c.fillRect(left, top, width, 184 - top);
      c.fillStyle = '#b28a56';
      c.fillRect(left, 183, width, 2);
      c.fillStyle = '#fff4cc';
      c.fillRect(left, 186, width, 1);
      if (cart.naturalWidth) c.drawImage(cart, 566, 67, 128, 128);
      if (miner.naturalWidth) c.drawImage(miner, 254, 27, 157, 157);
      this.path(c, [[380, 181], [405, 113], [488, 111], [516, 181]], null, '#8b805f', 5);
      this.line(c, 'M397 179l93-2M408 117l73 57M485 116l-74 62', '#a99b75', 2.4);
      this.path(c, [[400, 104], [491, 104], [493, 117], [398, 118]], '#c5b38b', '#8b805f', 1.5);
      this.line(c, 'M406 111q20-2 42 0m13 0 18-2m-68 13q20 2 39 30m-55 6 7-13m89-10 16 38', '#e3cea0', 1.4);
      this.line(c, 'M413 112q9 2 15-1m36 2q8-3 16-1m-31 5q7-2 14-1M415 128l30 29m52-11 9 23', '#99845f', .85);
    }
    ore(c, item, x = item.x, y = item.y, label = true) {
      c.save(); c.translate(x, y); c.rotate(item.rotation); const r = item.radius;
      const sprite = oreSprites.get(item.kind) || oreSprites.get('gold');
      this.ellipse(c, 2, r * .77, r * .86, r * .19, '#8c684531');
      if (sprite?.naturalWidth) {
        const scale = r * 2 / Math.max(sprite.naturalWidth, sprite.naturalHeight);
        const width = sprite.naturalWidth * scale, height = sprite.naturalHeight * scale;
        c.drawImage(sprite, -width / 2, -height / 2, width, height);
      } else {
        this.oreOutline(c, item, r);
      }
      c.restore();
      if (!label) return;
      const value = item.kind === 'bag' ? '?' : String(item.value);
      const size = Math.max(17, Math.min(29, 11 / this.scale));
      c.save();
      c.font = `600 ${size}px Georgia, serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      // Choose clear paper beside the ore if the space below belongs to a neighbour.
      const hw = c.measureText(value).width / 2 + 3, hh = size * .5;
      let pos = this.labelPositions.get(item);
      if (!pos) {
        pos = this.labelPosition(item, hw, hh);
        this.labelPositions.set(item, pos);
        this.labels.push(pos);
      }
      c.strokeStyle = '#fae6c5'; c.lineWidth = 3.4;
      c.strokeText(value, pos.x, pos.y);
      c.fillStyle = item.kind === 'rock' ? '#514e44' : item.kind === 'diamond' ? '#265f61' : '#734925';
      c.fillText(value, pos.x, pos.y);
      c.restore();
    }
    labelPosition(item, hw, hh) {
      const { x, y, radius:r } = item;
      const choices = [[0,1],[0,-1],[1,0],[-1,0],[.75,.75],[-.75,.75],[.75,-.75],[-.75,-.75]];
      for (const [dx, dy] of choices) {
        const left = x + dx * (r + hw + 2), top = y + dy * (r + hh + 2);
        if (top + hh > HEIGHT || top - hh < 195 || left < hw || left + hw > WIDTH) continue;
        if (this.game.items.some(other => !other.taken && other !== item &&
          Math.hypot(Math.max(0, Math.abs(other.x - left) - hw), Math.max(0, Math.abs(other.y - top) - hh)) < other.radius + 1)) continue;
        if (this.labels.some(box => Math.abs(box.x-left) < box.hw + hw && Math.abs(box.y-top) < hh*2)) continue;
        return { x:left, y:top, hw };
      }
      return { x, y:Math.min(y+r+hh, HEIGHT-hh), hw };
    }
    claw(c, hook, tip) {
      // Use the engine's tip as the hinge. The load and the two jaws share its axis.
      const r = hook.cargo?.radius || 0, reach = r ? r * .9 + 3 : 24;
      const center = r ? r * .73 + 9 : 24;
      if (hook.cargo) {
        this.ore(c, hook.cargo, tip.x + Math.sin(hook.angle) * center,
          tip.y + Math.cos(hook.angle) * center, false);
      }
      c.save(); c.translate(tip.x, tip.y); c.rotate(-hook.angle);
      for (const side of [-1, 1]) {
        c.save(); c.scale(side, 1);
        const jaw = r
          ? `M6 1 Q${reach+8} ${center*.35} ${reach*.91} ${center+3} L${reach*.62} ${center+r*.48}`
          : 'M6 1Q27 10 24 24L19 32';
        this.line(c, jaw, '#704527', 9);
        this.line(c, jaw, '#dda253', 5);
        this.line(c, jaw, '#ffdb8a', 1.6);
        c.restore();
      }
      this.ellipse(c, 0, -12, 7, 9, '#e6ac55', '#795330');
      this.ellipse(c, 0, -12, 3, 5, '#fae5b2', '#875a31');
      this.path(c, [[-13,-3],[-9,-8],[9,-8],[13,-3],[12,5],[-12,5]], '#cc8c44', '#6e4526', 2);
      this.line(c,'M-10-2H10','#ffda87',2);
      this.ellipse(c, 0, 1, 5, 5, '#f7c569', '#775036');
      this.ellipse(c, 0, 1, 1.8, 1.8, '#80543b');
      c.restore();
    }

    oreOutline(c, item, r) {
      if (item.kind === 'diamond') {
        this.path(c, [[-r, -r * .25], [-r * .5, -r * .85], [r * .5, -r * .85], [r, -r * .25], [0, r]], '#bcd5cb', '#6b928b', 1.8);
        this.path(c, [[0, r], [r * .4, -r * .25], [r, -r * .25]], '#9bbfb4', null);
        this.line(c, `M${-r} ${-r * .25}H${r}M${-r * .5} ${-r * .85}L0 ${r} ${r * .5} ${-r * .85}`, '#7da79b', 1);
        this.line(c, `M${-r - 6} ${-r - 4}v9m-4-4h8`, '#91a99b', 1.5);
      } else if (item.kind === 'bag') {
        c.fillStyle = '#d7c2a2'; const bag = new Path2D(`M-9 -12Q${-r - 5} 3 ${-r + 4} 14Q0 29 ${r - 3} 14Q${r + 4} 1 9 -12L13 -23 -12 -22Z`); c.fill(bag); c.strokeStyle = '#a18a66'; c.lineWidth = 1.5; c.stroke(bag);
        this.line(c, 'M-10-12l21 1m-22 1 18 2', '#8e795a', 2);
        c.fillStyle = '#967d56'; c.font = '24px Georgia'; c.textAlign = 'center'; c.fillText('?', 1, 14);
      } else {
        const rock = item.kind === 'rock';
        const shape = [[-.92, -.23], [-.56, -.8], [.05, -.94], [.72, -.64], [1, .15], [.48, .84], [-.48, .85], [-1, .3]].map(([a, b]) => [a * r, b * r]);
        this.path(c, shape, rock ? '#bfc3b6' : '#e0c784', rock ? '#858b7b' : '#a0874f', 1.7);
        this.path(c, [[r * -.48, r * .85], [r * -.1, r * .25], [r, r * .15], [r * .48, r * .84]], rock ? '#a8b09e' : '#c9ad69', null);
        this.line(c, `M${r * -.72} ${r * -.18}L${r * -.4} ${r * -.58} ${r * .06} ${r * -.68}M${r * -.44} ${r * .14}L${r * -.17} ${r * .3} ${r * .3} ${r * -.08}`, rock ? '#d6d8cc' : '#f4e3b0', 2);
        this.line(c, 'M'+(-r*.52)+' '+(r*.52)+'l'+(r*.22)+' '+(-r*.11)+'m'+(-r*.12)+' '+(r*.2)+'l'+(r*.22)+' '+(-r*.1)+'m'+(r*.38)+' '+(-r*.04)+'l'+(r*.15)+' '+(-r*.08), rock ? '#81908090' : '#a183508f', .9);
        if (rock) this.line(c, `M${r * -.1} ${r * -.7}l${r * .2} ${r * .5} ${r * .4} ${r * .2}`, '#8e9685', 1);
      }
    }
    effect(event) { if (['collect', 'blast'].includes(event.type)) this.effects.push({ ...event, age: 0 }); }
    clearEffects() { this.effects = []; }
    draw(game, dt = 0) {
      this.game = game;
      const c = this.ctx; if (!c || !this.width || !this.height) return;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.canvas.width, this.canvas.height); c.drawImage(this.background, 0, 0);
      this.world(c);
      if (this.labelItems !== game.items) {
        this.labelItems = game.items;
        this.labels = [];
      }
      for (const item of game.items) if (!item.taken) this.ore(c, item);
      const hook = game.hook, tip = game.tip;
      this.line(c, `M${PIVOT.x} ${PIVOT.y}L${tip.x} ${tip.y}`, '#71492c', 4.6);
      this.line(c, `M${PIVOT.x + 3} ${PIVOT.y}L${tip.x + 2} ${tip.y}`, '#efca8e', 1.55);
      // The wheel and miner's hand turn only while the rope moves.
      const wheelAngle = hook.mode === 'swing' ? 0 : hook.length / 23;
      this.ellipse(c, PIVOT.x, PIVOT.y, 18, 18, '#d9c9a3', '#87795a');
      c.save(); c.translate(PIVOT.x, PIVOT.y); c.rotate(wheelAngle);
      this.line(c, 'M-13 0h26M0-13v26', '#9b8a66', 2); this.ellipse(c, 0, 0, 4, 4, '#8b7f5f'); c.restore();
      this.line(c, `M348 113Q364 136 386 ${122 + Math.sin(wheelAngle) * 4}`, '#7d8b6a', 9);
      this.ellipse(c, 388, 122 + Math.sin(wheelAngle) * 4, 5, 5, '#ddc5a3', '#a79370');
      this.claw(c, hook, tip);
      if (game.phase === 'playing' && !game.paused && hook.mode === 'swing') {
        c.save(); c.setLineDash([4, 9]); this.line(c, `M${tip.x + Math.sin(hook.angle) * 30} ${tip.y + Math.cos(hook.angle) * 30}l${Math.sin(hook.angle) * 65} ${Math.cos(hook.angle) * 65}`, '#886039ad', 2.6); c.restore();
      }
      this.effects = this.effects.filter(effect => effect.age < 1.2);
      for (const effect of this.effects) {
        effect.age += dt; c.save(); c.globalAlpha = Math.max(0, 1 - effect.age / 1.2);
        if (effect.type === 'collect') {
          c.fillStyle = '#8f7439'; c.font = '26px Georgia, serif'; c.textAlign = 'center';
          c.fillText(`+${effect.value}`, 515, 87 - (this.reduced.matches ? 0 : effect.age * 30));
        } else {
          const size = this.reduced.matches ? 18 : 12 + effect.age * 42;
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; this.line(c, `M${effect.x + Math.cos(a) * size} ${effect.y + Math.sin(a) * size}l${Math.cos(a) * 8} ${Math.sin(a) * 8}`, '#a88759', 2); }
        }
        c.restore();
      }
    }
  }
  window.MinerScene = Scene;
})();
