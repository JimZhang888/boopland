/* All artwork is drawn locally: paper washes, pencil lines, and little cut-out travellers. */
(() => {
  'use strict';
  const ink = '#625e4d';
  const paints = ['#a9b75f', '#e8835b', '#e1af55', '#7caabd'];
  const noise = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  class Scene {
    constructor(canvas) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.width = 0; this.height = 0;
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.chick = new Image();
      this.chick.src = 'little-chick.webp';
      const paper = document.createElement('canvas'); paper.width = paper.height = 160;
      const pen = paper.getContext('2d');
      for (let i = 0; i < 1300; i++) {
        pen.fillStyle = i % 2 ? '#3745250b' : '#ffffff30';
        pen.fillRect(noise(i + 1) * 160, noise(i + 2000) * 160, 0.5 + noise(i + 4000), 0.7);
      }
      this.paper = this.ctx.createPattern(paper, 'repeat');
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = rect.width; this.height = rect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(this.width * ratio));
      this.canvas.height = Math.max(1, Math.round(this.height * ratio));
      this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.unit = Math.min(this.width / 13, this.height / 8.6);
      this.rowH = this.unit * 0.82;
      this.bottom = this.height * 0.78;
    }
    point(x, row) { return [this.width / 2 + (x - 5) * this.unit, this.bottom - (row - this.camera) * this.rowH - (x - 5) * this.unit * 0.105]; }
    path(points, fill, stroke = ink, width = 1) {
      const c = this.ctx; c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }
    line(points, color = ink, width = 1) {
      const c = this.ctx; c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      c.strokeStyle = color; c.lineWidth = width; c.stroke();
    }
    ellipse(x, y, rx, ry, color, outline) {
      const c = this.ctx; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = color; c.fill();
      if (outline) { c.strokeStyle = outline; c.lineWidth = 0.025; c.stroke(); }
    }
    paintedShape(draw, fill, outline, width) {
      const c = this.ctx;
      c.beginPath(); draw(c); c.closePath();
      c.fillStyle = fill; c.fill(); c.strokeStyle = outline; c.lineWidth = width; c.stroke();
    }
    ground(row, lane, time) {
      const c = this.ctx, s = this.unit, type = lane?.type || 'grass', seed = lane?.seed || row * 17;
      const fill = type === 'road' ? '#e6d0ba' : type === 'river' ? '#add0cd' : type === 'rail' ? '#e0cfb3' : row % 2 ? '#e2e5ca' : '#d9dfbf';
      this.path([this.point(-12, row + 0.5), this.point(23, row + 0.5), this.point(23, row - 0.5), this.point(-12, row - 0.5)], fill, null);
      if (type === 'grass') {
        for (let i = -6; i < 17; i++) {
          const [x, y] = this.point(i + noise(seed + i * 7) * 0.7, row + noise(seed + i * 3) * 0.6 - 0.3);
          const f = noise(seed + i * 19);
          if (f < 0.6) {
            this.line([[x - s * .07, y], [x - s * .1, y - s * .08]], '#a5b791', .7);
            this.line([[x, y], [x + s * .035, y - s * .11]], '#a5b791', .7);
          } else if (f > .82) {
            this.line([[x, y + s * .11], [x - s * .024, y + s * .034]], '#89976f', .9);
            for (let p = 0; p < 5; p++) {
              const a = p * 2 * Math.PI / 5;
              this.ellipse(x + Math.sin(a) * s * .038, y + Math.cos(a) * s * .033, s * .029, s * .025, '#fbf1d6');
            }
            this.ellipse(x, y, s * .025, s * .022, '#bb9352');
          }
        }
        this.line([this.point(-7, row + .48), this.point(18, row + .48)], '#bac9a44a', .8);
      }
      if (type === 'road') {
        this.line([this.point(-8, row + .48), this.point(18, row + .48)], '#a79e85', 1);
        for (let x = -8; x < 19; x += .34) {
          const offset = (noise(seed + x) - .5) * .06;
          this.line([this.point(x, row + .35 + offset), this.point(x + .11, row + .45)], '#81786460', .7);
        }
        this.line([this.point(-8, row - .47), this.point(18, row - .47)], '#e7e8d9', 1.5);
        for (let x = -7; x < 18; x += 1.5) this.line([this.point(x, row - .02), this.point(x + .65, row - .02)], '#eeeedc', Math.max(1.5, s * .035));
        for (let i = 0; i < 8; i++) {
          const x = -1 + noise(seed + i) * 13, r = row + noise(seed + i * 5) * .8 - .4;
          this.line([this.point(x, r), this.point(x + .12, r)], '#9aa68a55', .8);
        }
      }
      if (type === 'river') {
        this.line([this.point(-9, row + .48), this.point(19, row + .48)], '#7f9f97', 1);
        for (let i = -5; i < 17; i++) {
          const x = i + noise(seed + i) + (this.reduced ? 0 : Math.sin(time * .7 + i) * .1), r = row + noise(seed + i * 3) * .65 - .35;
          this.line([this.point(x, r), this.point(x + .15, r + .015), this.point(x + .4, r)], '#e6eee29e', Math.max(1, s * .022));
          if (i % 3 === 0) this.line([this.point(x + .14, r - .075), this.point(x + .32, r - .065)], '#71999d70', .8);
        }
      }
      if (type === 'rail') {
        for (let x = -9; x < 19; x += .43) {
          this.line([this.point(x, row - .29), this.point(x + .035, row + .29)], '#b4a58a', s * .095);
          this.line([this.point(x - .015, row - .27), this.point(x + .02, row + .27)], '#938b75', .7);
        }
        for (const offset of [-.21, .21]) {
          this.line([this.point(-9, row + offset), this.point(19, row + offset)], '#777f70', s * .055);
          this.line([this.point(-9, row + offset + .022), this.point(19, row + offset + .022)], '#f2eddf', 1);
        }
      }
      if (row >= 0 && row % 5 === 0) {
        const [x, y] = this.point(-.85, row);
        c.font = `${Math.max(8, s * .16)}px Georgia`; c.textAlign = 'center'; c.fillStyle = '#65785580'; c.fillText(String(row).padStart(2, '0'), x, y);
      }
      if (row === 0) {
        for (let x = 3; x <= 7; x++) {
          const [px, py] = this.point(x, -.48);
          this.line([[px - s * .1, py], [px + s * .1, py]], '#95a57f', 1.5);
        }
      }
    }
    tree(x, row, seed) {
      const c = this.ctx, s = this.unit, [px, py] = this.point(x, row);
      c.save(); c.translate(px, py); c.scale(s, s);
      this.ellipse(.12, .08, .4, .12, '#596c4020');
      this.path([[-.08, .03], [.08, .04], [.07, -.55], [-.04, -.59]], '#b4a183', '#7a7c62', .018);
      const paint = c.createRadialGradient(-.24, -.98, .05, -.19, -.92, .74);
      paint.addColorStop(0, '#d7de9d');
      paint.addColorStop(.55, noise(seed) > .5 ? '#a8bf85' : '#c0ca85');
      paint.addColorStop(1, '#889e70');
      this.paintedShape(p => {
        p.moveTo(-.4, -.48); p.quadraticCurveTo(-.48, -.62, -.35, -.75);
        p.quadraticCurveTo(-.45, -.99, -.2, -1.03); p.quadraticCurveTo(-.06, -1.2, .12, -1.08);
        p.quadraticCurveTo(.34, -1.11, .35, -.85); p.quadraticCurveTo(.5, -.69, .36, -.53);
        p.quadraticCurveTo(.45, -.33, .2, -.34); p.quadraticCurveTo(-.03, -.24, -.4, -.48);
      }, paint, '#7b8a69', .022);
      this.line([[-.34, -.48], [-.28, -.68], [-.31, -.83], [-.15, -1.01]], '#edf0cf88', .025);
      for (let i = 0; i < 5; i++) {
        const xx = -.25 + i * .1, yy = -.54 - noise(seed + i) * .27;
        this.line([[xx, yy], [xx + .1, yy - .07]], '#71865c50', .015);
      }
      this.line([[-.06, -.09], [-.036, -.27], [-.15, -.39]], '#795d3a99', .018);
      this.ellipse(-.22, -.88, .058, .034, '#f7e9afc4');
      this.ellipse(-.14, -.98, .035, .029, '#ffffd795');
      this.line([[.02, -.38], [.02, -.63], [-.13, -.75]], '#84916b', .017);
      c.restore();
    }
    rock(x, row) {
      const c = this.ctx, s = this.unit, [px, py] = this.point(x, row);
      c.save(); c.translate(px, py); c.scale(s, s);
      this.ellipse(.1, .07, .35, .1, '#596c401a');
      this.path([[-.31, .02], [-.34, -.23], [-.13, -.43], [.18, -.39], [.35, -.13], [.27, .07], [-.08, .1]], '#c6c9b5', '#8b947c', .025);
      this.line([[-.29, -.21], [-.11, -.33], [.12, -.3], [.2, -.17]], '#e8e7d6', .03);
      this.line([[.18, -.39], [.06, -.14], [.27, .07]], '#a2ac94', .018); c.restore();
    }
    log(o, row) {
      const c = this.ctx, [x, y] = this.point(o.x, row), s = this.unit, w = o.width / 2;
      c.save(); c.translate(x, y); c.transform(s, -s * .105, 0, s, 0, 0);
      this.ellipse(.08, .13, w + .08, .24, '#5e90803a');
      this.line([[-w - .16, .16], [-w, .28], [-w + .48, .3]], '#f5f4dbcf', .032);
      this.line([[w - .48, .31], [w, .26], [w + .1, .2]], '#f5f4dbcf', .028);
      this.path([[-w, -.18], [-w + .12, -.27], [w - .07, -.24], [w, -.12], [w, .16], [w - .1, .24], [-w + .08, .23], [-w, .14]], '#d6aa6b', '#856445', .025);
      this.path([[-w, .05], [w, .05], [w, .18], [w - .1, .24], [-w + .08, .23]], '#b98455', null);
      for (let i = 0; i < 4; i++) this.line([[-w + .19, -.17 + i * .09], [-.2, -.15 + i * .09], [w - .14, -.18 + i * .1]], '#847c5966', .017);
      this.ellipse(-w + .08, -.015, .085, .2, '#f9d99a', '#9b8c67');
      this.ellipse(-w + .08, -.015, .035, .105, '#c6ad7c', '#aa956c');
      this.ellipse(w * .4, -.1, .13, .045, '#c4aa7a', '#a38d63');
      c.restore();
    }
    car(o, row, dir) {
      const c = this.ctx, [x, y] = this.point(o.x, row), s = this.unit, w = o.width / 2;
      const paint = paints[o.color], edge = '#735945', truck = o.width > 1.8;
      c.save(); c.translate(x, y); c.transform(s, -s * .105, 0, s, 0, 0); c.scale(dir, 1);
      this.ellipse(.03, .18, w + .04, .17, '#78593f36');

      // Keep both ends aligned to the lane object, including on the smallest cars.
      this.paintedShape(p => {
        p.moveTo(-w, -.09);
        p.quadraticCurveTo(-w, -.37, -w + .12, -.4);
        if (truck) {
          p.lineTo(w - .71, -.4); p.lineTo(w - .7, -.65);
          p.quadraticCurveTo(w - .68, -.74, w - .38, -.69);
          p.quadraticCurveTo(w - .24, -.69, w - .12, -.37);
        } else {
          p.bezierCurveTo(-w + .24, -.66, -w + .29, -.72, -.12, -.72);
          p.quadraticCurveTo(w - .49, -.73, w - .29, -.4);
        }
        p.quadraticCurveTo(w, -.36, w, -.14);
        p.quadraticCurveTo(w, .08, w - .11, .09);
        p.quadraticCurveTo(0, .12, -w + .12, .09);
        p.quadraticCurveTo(-w, .08, -w, -.09);
      }, paint, edge, .023);
      if (truck) {
        this.paintedShape(p => {
          p.moveTo(-w + .035, -.38); p.lineTo(-w + .06, -.7);
          p.quadraticCurveTo(-w + .08, -.81, -w + .23, -.8);
          p.lineTo(w - .88, -.79); p.quadraticCurveTo(w - .76, -.8, w - .75, -.67);
          p.lineTo(w - .75, -.38);
        }, '#f1ddaf', edge, .021);
        this.line([[-w + .12, -.71], [w - .81, -.71]], '#fff6d8', .04);
        for (let i = -w + .15; i < w - .8; i += .16) this.line([[i, -.65], [i, -.43]], '#b2875759', .018);
      }
      const door = truck ? w - .65 : -.06, front = truck ? w - .19 : w - .36;
      this.paintedShape(p => {
        p.moveTo(door, -.39); p.lineTo(door, -.63);
        p.quadraticCurveTo(front - .18, -.65, front - .13, -.6);
        p.lineTo(front, -.4);
      }, '#cce0d8', edge, .019);
      if (!truck) {
        this.paintedShape(p => {
          p.moveTo(-w + .22, -.4); p.quadraticCurveTo(-w + .17, -.58, -.14, -.635);
          p.lineTo(-.125, -.4);
        }, '#cce0d8', edge, .019);
        this.line([[-w + .31, -.44], [-w + .39, -.55]], '#fffbe6', .033);
        this.line([[-w + .28, -.57], [-w + .18, -.43]], '#ffecbb99', .03);
      }
      this.line([[door + .11, -.43], [door + .2, -.58]], '#fff9e6', .044);
      this.line([[door + .19, -.44], [door + .24, -.52]], '#fff9e6a6', .022);
      this.line([[-w + .16, -.33], [w - .2, -.32]], '#ffeab397', .027);
      this.line([[door - .04, -.35], [door - .035, -.09], [door + .05, -.04]], '#7656489c', .017);
      this.line([[door + .02, -.25], [door + .12, -.255]], edge, .03);
      this.line([[-w + .08, .025], [w - .04, .01]], '#73312035', .09);
      this.ellipse(w - .09, -.22, .065, .078, '#fff2b7', '#96663f');
      this.line([[-w + .04, -.22], [-w + .045, -.13]], '#ac4833', .065);
      this.line([[w - .135, -.03], [w, -.04]], '#f6e4ba', .048);
      for (const axle of [-w + .29, w - .29]) {
        this.ellipse(axle, .075, .17, .17, '#514e43', edge);
        this.ellipse(axle, .064, .098, .098, '#f4dfb1', '#81705c');
        this.ellipse(axle, .067, .04, .04, '#90816c');
        c.beginPath(); c.arc(axle, .075, .19, Math.PI + .13, Math.PI * 2 - .18);
        c.strokeStyle = edge; c.lineWidth = .05; c.stroke();
        c.strokeStyle = '#f3d7a0'; c.lineWidth = .025; c.stroke();
      }
      c.restore();
    }

    signal(lane, x) {
      const c = this.ctx, s = this.unit, [px, py] = this.point(x, lane.row);
      c.save(); c.translate(px, py); c.scale(s, s);
      const active = lane.phase !== 'wait';
      this.line([[0, .1], [0, -.94]], '#7a8169', .055);
      this.line([[-.2, -.94], [.2, -.68]], '#f8f3dc', .1); this.line([[-.2, -.68], [.2, -.94]], '#f8f3dc', .1);
      this.line([[-.2, -.94], [.2, -.68]], '#9a8d6d', .018); this.line([[-.2, -.68], [.2, -.94]], '#9a8d6d', .018);
      this.path([[-.24, -.57], [.24, -.57], [.24, -.32], [-.24, -.32]], '#797f69', null);
      for (let i = 0; i < 2; i++) {
        const flash = active && (this.reduced || Math.floor(this.time * 4) % 2 === i);
        this.ellipse(i ? .12 : -.12, -.445, .075, .075, flash ? '#d4785b' : '#a6a68b');
      }
      if (active) { c.font = 'bold .23px sans-serif'; c.fillStyle = '#875e44'; c.textAlign = 'center'; c.fillText('!', 0, -1.13); }
      c.restore();
    }
    train(lane) {
      for (let i = 0; i < 4; i++) {
        const x = lane.train.x + (3 - i * 2) * lane.dir;
        const [px, py] = this.point(x, lane.row), c = this.ctx, s = this.unit;
        c.save(); c.translate(px, py); c.transform(s, -s * .105, 0, s, 0, 0); c.scale(lane.dir, 1);
        this.ellipse(.1, .13, 1, .22, '#58644728');
        for (const wheel of [-.64, .62]) this.ellipse(wheel, .1, .16, .16, '#666f60');
        this.path([[-.97, -.58], [-.86, -.81], [.76, -.81], [.97, -.54], [.97, .02], [-.97, .02]], i ? '#b7bca4' : '#b88170', '#6f6954', .025);
        this.line([[-.94, -.14], [.96, -.14]], '#e9deaf', .09);
        for (let j = 0; j < 3; j++) this.path([[-.7 + j * .5, -.62], [-.35 + j * .5, -.62], [-.35 + j * .5, -.32], [-.7 + j * .5, -.32]], '#dce4d9', '#819383', .018);
        if (!i) { this.line([[.95, -.45], [.95, -.3]], '#f3edc0', .08); this.path([[.2, -.82], [.48, -.82], [.48, -.94], [.2, -.94]], '#8c9980', '#69765f', .02); }
        this.line([[-.77, -.76], [.68, -.76]], '#eff0d7', .022); c.restore();
      }
    }
    chicken(game) {
      const p = game.player, c = this.ctx, s = this.unit, [px, py] = this.point(p.x, p.visualRow);
      const jumping = p.hop ? Math.sin(p.hop.elapsed / ChickenCrossing.HOP * Math.PI) : 0;
      c.save(); c.translate(px, py); c.scale(s, s);
      this.ellipse(.04, .1, .3 - jumping * .06, .11 - jumping * .025, '#53663c35');
      if (game.status === 'dead' && (game.reason === 'water' || game.reason === 'drift')) {
        c.strokeStyle = '#f3f1d2'; c.lineWidth = .035;
        c.beginPath(); c.ellipse(0, 0, .46, .19, 0, 0, 7); c.stroke();
        c.translate(0, .23); c.globalAlpha = .72;
      }
      c.translate(0, -jumping * .3); c.scale(p.facing === 'left' ? -1 : 1, 1);
      if (game.status === 'dead' && ['car', 'train'].includes(game.reason)) { c.rotate(-.5); c.scale(1.1, .7); }
      if (this.chick.naturalWidth) {
        const height = 1.15, width = height * this.chick.naturalWidth / this.chick.naturalHeight;
        c.drawImage(this.chick, -width / 2, .15 - height, width, height);
        c.restore();
        return;
      }
      this.line([[-.12, -.02], [-.14, .15], [-.23, .15]], '#ae8850', .035);
      this.line([[.09, -.02], [.14, .13], [.23, .13]], '#ae8850', .035);
      this.path([[-.24, -.21], [-.45, -.43], [-.44, -.13], [-.22, -.04]], '#eee0a9', ink, .022);
      c.beginPath(); c.moveTo(-.29, -.23); c.bezierCurveTo(-.39, -.65, .16, -.75, .28, -.39); c.bezierCurveTo(.42, .03, -.22, .18, -.29, -.23); c.fillStyle = '#f2dda1'; c.fill(); c.strokeStyle = ink; c.lineWidth = .025; c.stroke();
      this.ellipse(.12, -.62, .25, .25, '#f7e7b4', ink);
      this.path([[.03, -.85], [-.02, -1], [.07, -1.02], [.13, -.89], [.18, -1.01], [.27, -.98], [.25, -.82]], '#c78e70', ink, .019);
      this.path([[.34, -.66], [.51, -.58], [.34, -.53]], '#d2a35c', '#9d885b', .019);
      this.ellipse(.24, -.67, .033, .041, '#414c3c');
      this.ellipse(.229, -.684, .011, .012, '#fff9e7');
      this.line([[.19, -.727], [.212, -.739], [.242, -.735]], '#867850', .018);
      for (const y of [-.36, -.31, -.25]) {
        this.line([[-.283, y], [-.25, y + .038]], '#a8925a99', .014);
      }
      this.ellipse(.23, -.52, .06, .032, '#dfb890');
      c.beginPath();
      c.moveTo(-.11, -.49); c.quadraticCurveTo(.03, -.39, .28, -.47);
      c.lineTo(.27, -.37); c.quadraticCurveTo(.09, -.29, -.13, -.38);
      c.quadraticCurveTo(-.2, -.23, -.31, -.18); c.lineTo(-.37, -.29);
      c.quadraticCurveTo(-.19, -.36, -.17, -.46); c.closePath();
      c.fillStyle = '#9eb3bc'; c.fill(); c.strokeStyle = '#637f86'; c.lineWidth = .016; c.stroke();
      this.line([[-.32, -.245], [-.28, -.22]], '#e4e9de', .014);
      this.line([[-.28, -.275], [-.24, -.25]], '#e4e9de', .014);
      c.beginPath(); c.moveTo(-.23, -.3); c.bezierCurveTo(-.02, -.51, .16, -.24, -.02, -.12); c.bezierCurveTo(-.1, -.08, -.21, -.1, -.25, -.16); c.strokeStyle = '#a99c66'; c.lineWidth = .022; c.stroke();
      this.line([[-.15, -.22], [-.07, -.28]], '#c2ae70', .018); this.line([[-.13, -.16], [-.05, -.22]], '#c2ae70', .018);
      c.restore();
    }
    draw(game) {
      if (!this.width || !this.height) return;
      const c = this.ctx; this.camera = game.camera; this.time = game.time;
      c.clearRect(0, 0, this.width, this.height); c.lineCap = 'round'; c.lineJoin = 'round';
      c.fillStyle = '#dbe4cc'; c.fillRect(0, 0, this.width, this.height);
      const top = Math.ceil(this.camera + this.bottom / this.rowH + 3), bottom = Math.floor(this.camera - (this.height - this.bottom) / this.rowH - 3);
      for (let row = top; row >= bottom; row--) this.ground(row, game.lane(row), game.time);
      for (let row = top; row >= bottom; row--) {
        const lane = game.lane(row);
        if (lane?.type === 'river') for (const o of lane.objects) this.log(o, row);
      }
      const entities = [];
      for (let row = top; row >= bottom; row--) {
        const lane = game.lane(row);
        if (lane?.type === 'road') for (const o of lane.objects) entities.push({ depth: row + (o.x - 5) * .128, draw: () => this.car(o, row, lane.dir) });
        if (lane?.type === 'rail') {
          for (const x of [-.9, 10.9]) entities.push({ depth: row + (x - 5) * .128, draw: () => this.signal(lane, x) });
          if (lane.train) entities.push({ depth: row + (lane.train.x - 5) * .128, draw: () => this.train(lane) });
        }
        if (lane?.blocks) for (const b of lane.blocks) entities.push({ depth: row + (b.x - 5) * .128, draw: () => b.kind === 'tree' ? this.tree(b.x, row, lane.seed + b.x) : this.rock(b.x, row) });
        if ((!lane || lane.type === 'grass') && row % 2 === 0) {
          for (const x of [-2.1, 12.2]) entities.push({ depth: row + (x - 5) * .128, draw: () => this.tree(x, row, row * 3 + x) });
        }
      }
      entities.push({ depth: game.player.visualRow + (game.player.x - 5) * .128, draw: () => this.chicken(game) });
      entities.sort((a, b) => b.depth - a.depth).forEach(o => o.draw());
      c.fillStyle = this.paper; c.fillRect(0, 0, this.width, this.height);
      // A faint pencil frame marks the traversable eleven-column strip.
      for (const x of [-.5, 10.5]) {
        c.setLineDash([2, 7]); this.line([this.point(x, bottom), this.point(x, top)], '#71836228', .7); c.setLineDash([]);
      }
    }
  }
  window.ChickenScene = Scene;
})();
