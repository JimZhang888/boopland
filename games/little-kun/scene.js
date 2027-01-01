(() => {
  'use strict';
  if (!window.LittleKun) return; // The shared loader owns failed-script retry.
  const forms = typeof Image !== 'function' ? [] : window.LittleKun.STAGES.map((_, index) => {
    const image = new Image();
    if (index) image.fetchPriority = 'low';
    image.src = './fish' + index + '.webp';
    return image;
  });
  const shoal = typeof Image === 'function' ? new Image() : null;
  if (shoal) shoal.src = './shoal.webp';
  const guests = typeof Image === 'function' ? new Image() : null;
  if (guests) guests.src = './visitors.svg';
  if (shoal?.decode) {
    for (const image of [shoal, guests, forms[0]]) window.BooplandLoader?.waitFor(image.decode());
  }
  // Source rectangles exclude the empty gutters between fish in the atlas.
  const species = [
    [26,22,321,120], [407,5,331,157], [32,172,308,158],
    [442,170,263,165], [6,339,354,169], [385,340,378,167]
  ];
  const TAU = Math.PI * 2;
  const noise = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  class KunScene {
    constructor(canvas, game) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.game = game;
      this.width = 1; this.height = 1; this.scale = 1; this.camera = { x: game.player.x, y: game.player.y };
      this.particles = []; this.rings = []; this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
    }
    resize() {
      const box = this.canvas.getBoundingClientRect(); this.width = box.width; this.height = box.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(box.width * dpr); this.canvas.height = Math.round(box.height * dpr);
      this.dpr = dpr; this.makePaper(); this.updateCamera(1, true);
    }
    makePaper() {
      const paper = document.createElement('canvas'); paper.width = 160; paper.height = 160;
      const c = paper.getContext('2d');
      for (let i = 0; i < 900; i++) { c.fillStyle = i % 3 ? '#566a5410' : '#fffdf541'; c.fillRect(noise(i) * 160, noise(i + 950) * 160, .7, .7); }
      this.paper = this.ctx.createPattern(paper, 'repeat');
    }
    updateCamera(dt, snap = false) {
      const p = this.game.player, shortSide = Math.min(this.width, this.height);
      const baseView = shortSide < 400 ? 430 : this.width < 700 ? 550 : 700;
      const desiredScale = shortSide / (baseView + this.game.stage * 72);
      this.scale += (desiredScale - this.scale) * (snap ? 1 : 1 - Math.exp(-dt * 2));
      const viewW = this.width / this.scale, viewH = this.height / this.scale;
      this.game.setView(viewW, viewH);
      const ease = snap ? 1 : 1 - Math.exp(-dt * 7);
      this.camera.x += (p.x + p.vx * .13 - this.camera.x) * ease;
      this.camera.y += (p.y + p.vy * .13 - this.camera.y) * ease;
    }
    worldAt(x, y) { return { x: (x - this.width / 2) / this.scale + this.camera.x, y: (y - this.height / 2) / this.scale + this.camera.y }; }
    screenAt(x, y) { return { x: (x - this.camera.x) * this.scale + this.width / 2, y: (y - this.camera.y) * this.scale + this.height / 2 }; }
    effect(event, label) {
      if (event.x === undefined) return;
      const color = event.type === 'hit' ? '#ad7b69' : event.type === 'evolve' || event.type === 'surge' ? '#b8a46c' : '#779784';
      const count = this.reduced.matches ? 3 : event.type === 'evolve' ? 25 : 7;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * TAU, speed = 18 + Math.random() * 65;
        this.particles.push({ x: event.x, y: event.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: .8, total: .8, radius: 2 + Math.random() * 3, color });
      }
      // Merge overlapping catches in a single breath, keeping the fish visible.
      if (label && event.type==='eat' && event.points) {
        const group=this.particles.find(a=>a.label?.startsWith('+') && a.score && a.life>.68 &&
          Math.hypot(a.x-event.x,a.y-event.y)*this.scale<80);
        if(group) {
          group.score+=event.points;
          group.label='+'+group.score;
          group.life=1;
          label='';
        }
      }
      if (label) this.particles.push({ x: event.x, y: event.y - 20, vx: 0, vy: -32, life: 1.1, total: 1.1, label, score:event.points, color });
      if (['evolve', 'surge', 'pearl'].includes(event.type)) this.rings.push({ x: event.x, y: event.y, life: 1.2, type: event.type });
      if (this.particles.length > 180) this.particles.splice(0, this.particles.length - 180);
    }
    fish(c, x, y, r, angle, color, shape = 0, phase = 0, player = false, relation = '') {
      c.save(); c.translate(x, y);
      // The fish may face left, but its eye and fins never turn upside down.
      const flip = Math.cos(angle) < 0; c.rotate(flip ? angle - Math.PI : angle); c.scale(flip ? -1 : 1, 1);
      const form = forms[shape];
      if (!this.reduced.matches) c.rotate(Math.sin(phase) * (player ? .046 : .062));
      if (!player && shape >= 6 && guests?.naturalWidth) {
        c.shadowColor='#fff2ab'; c.shadowBlur=6;
        c.drawImage(guests,0,(shape-6)*300,600,300,-1.5*r,-.75*r,3*r,1.5*r);
        c.restore(); return;
      }
      if (player && form?.naturalWidth) {
        const width = r * 2.7;
        const height = width * form.naturalHeight / form.naturalWidth;
        c.drawImage(form, -1.38 * r, -height / 2, width, height);
        c.restore();
        return;
      }
      if (!player && shape < 6 && shoal?.naturalWidth) {
        const [sx, sy, sw, sh] = species[shape];
        const width = r * 2.44, height = width * sh / sw;
        c.globalAlpha = relation === 'peer' ? .7 : .96;
        c.drawImage(shoal, sx, sy, sw, sh, -1.4*r, -height/2, width, height);
        c.restore();
        if (relation === 'danger') this.dangerMark(c, x, y, r);
        return;
      }
      const tail = Math.sin(phase) * .13, whale = shape >= 4;
      c.lineWidth = Math.max(.9, r * .018); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = player ? '#45686a' : '#667d77';
      const fill = color; c.fillStyle = fill;
      // Uneven graphite contours and a second fine stroke give each fin a drawn edge.
      c.beginPath(); c.moveTo(-r * .65, 0); c.quadraticCurveTo(-r * 1.08, -r * (.22 + tail), -r * 1.38, -r * .49);
      c.quadraticCurveTo(-r * 1.25, 0, -r * 1.4, r * .45); c.lineTo(-r * .65, r * .14); c.closePath(); c.fill(); c.stroke();
      if (shape >= 2) {
        c.beginPath(); c.moveTo(-r * .2, -r * .32); c.quadraticCurveTo(-r * .25, -r * .95, r * .2, -r * .75); c.lineTo(r * .4, -r * .32); c.closePath(); c.fill(); c.stroke();
      }
      c.beginPath(); c.moveTo(r * 1.02, 0);
      c.bezierCurveTo(r * 1.02, -r * .57, -r * .1, -r * (whale ? .69 : .66), -r * .85, -r * .06);
      c.bezierCurveTo(-r * .65, r * .57, r * .8, r * .67, r * 1.02, 0); c.closePath(); c.fill(); c.stroke();
      c.save(); c.clip(); c.fillStyle = '#f3f1df80';
      c.beginPath(); c.ellipse(r * .1, r * .32, r * .94, r * .18, -.04, 0, TAU); c.fill();
      c.strokeStyle = '#4a696528'; c.lineWidth = Math.max(.55, r * .008);
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo((- .48 + i * .15) * r, -r * .18); c.lineTo((-.65 + i * .15) * r, r * .16); c.stroke(); }
      // Broken scale arcs read as light graphite on the large fish without cluttering prey.
      if (r >= 20) {
        c.strokeStyle = '#566a5d5a';
        c.lineWidth = Math.max(.6, r * .012);
        c.beginPath();
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 4; col++) {
            const sx = (col * .17 - .46 + (row % 2) * .08) * r;
            const sy = (row * .15 - .28) * r;
            c.moveTo(sx - r * .04, sy - r * .06);
            c.quadraticCurveTo(sx + r * .12, sy, sx - r * .03, sy + r * .06);
          }
        }
        c.stroke();
      }
      c.restore();
      c.fillStyle = fill; c.strokeStyle = player ? '#45686a' : '#667d77';
      c.beginPath(); c.moveTo(r * .1, r * .15); c.quadraticCurveTo(-r * .1, r * (whale ? 1.03 : .58), -r * .48, r * (whale ? .82 : .38)); c.lineTo(-r * .2, r * .02); c.fill(); c.stroke();
      if (shape === 2 || shape === 5) {
        c.beginPath(); c.moveTo(r * .1, -r * .1); c.bezierCurveTo(-r * .6, -r * 1.1, -r * 1.05, -r * .95, -r * .8, -r * .3); c.lineTo(-r * .25, r * .07); c.fill(); c.stroke();
        if (shape === 5) {
          c.strokeStyle = '#ae9e6a'; c.lineWidth = Math.max(1, r * .02);
          c.beginPath(); c.moveTo(r * .48, -r * .42); c.quadraticCurveTo(r * .3, -r * .94, r * .73, -r * 1.03); c.moveTo(r * .48, -r * .64); c.lineTo(r * .32, -r * .77); c.stroke();
          c.strokeStyle = '#e3dab5'; c.lineWidth = Math.max(1, r * .014);
          for (let i = 0; i < 4; i++) { c.beginPath(); c.arc((- .3 + i * .22) * r, -r * .08, r * .08, 0, Math.PI); c.stroke(); }
          c.strokeStyle = '#557b7d'; c.beginPath(); c.moveTo(r * .86, r * .12); c.bezierCurveTo(r * 1.35, r * .2, r * 1.12, r * .55, r * 1.5, r * .35); c.stroke();
        }
      }
      c.fillStyle = '#f8f5e8'; c.beginPath(); c.arc(r * .66, -r * .12, Math.max(2.1, r * .085), 0, TAU); c.fill();
      c.fillStyle = '#354e50'; c.beginPath(); c.arc(r * .69, -r * .12, Math.max(1.3, r * .045), 0, TAU); c.fill();
      c.strokeStyle = '#4d6966'; c.lineWidth = Math.max(.8, r * .012);
      c.beginPath(); c.moveTo(r * .85, r * .12); c.quadraticCurveTo(r * .95, r * .18, r * 1.01, r * .07); c.stroke();
      c.beginPath(); c.moveTo(r * .42, -r * .19); c.quadraticCurveTo(r * .3, r * .02, r * .43, r * .16); c.stroke();
      c.restore();
      if (relation === 'danger') this.dangerMark(c, x, y, r);
    }
    dangerMark(c, x, y, r) {
      c.save(); c.translate(x, y - r * .85);
      c.fillStyle = '#fff8e5'; c.strokeStyle = '#964d34'; c.lineWidth = 1 / this.scale;
      const s = 7 / this.scale;
      c.beginPath(); c.moveTo(0, -s); c.lineTo(s, s * .7); c.lineTo(-s, s * .7); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#8b402c'; c.font = 'bold ' + 9 / this.scale + 'px sans-serif';
      c.textAlign = 'center'; c.fillText('!', 0, s * .4); c.restore();
    }
    currents(c, left, top) {
      const g = this.game, band = g.won ? 1650 : 840, r = g.won ? 100 : 63;
      const right = left + g.view.w;
      c.save(); c.lineWidth = 1.2 / this.scale; c.lineCap = 'round';
      for (let row = Math.floor((top-g.tide)/band); row <= Math.ceil((top+g.view.h-g.tide)/band); row++) {
        const at = x => g.streamY(x) + row * band;
        if (at(0)+r+50 < top || at(0)-r-50 > top+g.view.h) continue;
        c.beginPath();
        for(let x=left-40; x<right+40; x+=20) c.lineTo(x,at(x)-r);
        for(let x=right+40; x>left-40; x-=20) c.lineTo(x,at(x)+r);
        c.closePath(); c.fillStyle='#3b98ad2e'; c.fill(); c.strokeStyle='#396f815e'; c.stroke();
        for (let j=-1;j<=1;j++) {
          const shift = (this.reduced.matches ? 0 : g.time*85) + j*60;
          for(let x=Math.floor((left-shift)/150)*150+shift; x<right+60; x+=150) {
            const y = at(x)+j*r*.61;
            c.save(); c.translate(x,y); c.rotate(Math.cos(x/225)*.21);
            c.strokeStyle=j ? '#fffeea99' : '#39758594'; c.beginPath(); c.moveTo(-44,4);
            c.quadraticCurveTo(-18,-2,8,0);
            if (!j) { c.moveTo(0,-7); c.lineTo(10,0); c.lineTo(1,8); }
            c.stroke(); c.restore();
          }
        }
      }
      c.restore();
    }
    visitorMark(c, f, w, h) {
      const s = this.scale, dx = (f.x-this.camera.x)*s, dy = (f.y-this.camera.y)*s;
      const k = Math.min(1, (w/2-17)/(Math.abs(dx)||1), (h/2-49)/(Math.abs(dy)||1));
      c.save(); c.translate(this.camera.x + k*dx/s, this.camera.y + k*dy/s);
      c.scale(1/s,1/s);
      if (k < 1) {
        c.rotate(Math.atan2(dy,dx));
        c.fillStyle='#946224'; c.strokeStyle='#fff7dd'; c.lineWidth=1.5;
        c.beginPath(); c.moveTo(12,0); c.lineTo(-1,7); c.lineTo(-1,-7); c.closePath(); c.fill(); c.stroke();
        c.rotate(-Math.atan2(dy,dx));
      } else c.translate(0,-f.radius*s*.74-9);
      c.fillStyle='#ffda70'; c.strokeStyle='#86522a'; c.lineWidth=1.4;
      c.beginPath(); c.moveTo(0,-8); c.quadraticCurveTo(2,-2,7,0); c.quadraticCurveTo(1,2,0,8);
      c.quadraticCurveTo(-1,2,-7,0); c.quadraticCurveTo(-2,-1,0,-8); c.fill(); c.stroke();
      c.restore();
    }
    traitMarks(c,p) {
      const g=this.game, r=p.radius;
      if (!g.traits.length) return;
      c.save(); c.translate(p.x,p.y); c.rotate(p.angle);
      if(Math.cos(p.angle)<0) c.scale(1,-1);
      c.lineWidth=Math.max(1/this.scale,r*.023); c.lineCap='round';
      // Long trailing filaments for the wake, a pair of swept wings for the dash.
      if(g.traits.includes(0)) {
        c.strokeStyle='#427579';
        for(const sign of [-1,1]) {
          const bend = sign*r*.5 + r*Math.sin(g.time*4)*.14;
          c.beginPath(); c.moveTo(-r*.7,0); c.bezierCurveTo(-r*1.35,bend,-1.55*r,-bend,-1.9*r,bend); c.stroke();
          c.fillStyle='#ffe6ab'; c.beginPath(); c.arc(-1.9*r,bend,r*.065,0,TAU); c.fill(); c.stroke();
        }
      } else {
        c.fillStyle='#edb76e'; c.strokeStyle='#91633a';
        for (let j=0;j<2;j++){
          c.beginPath(); c.moveTo(-r*.28,0); c.quadraticCurveTo(-r*(.62+j*.23),-1.08*r,-r*(1+j*.2),-r*(.95-j*.27));
          c.quadraticCurveTo(-r*.99,-r*.45,-r*.4,0); c.fill(); c.stroke();
        }
      }
      c.restore();
      if(g.traits.includes(3)){
        c.strokeStyle='#80506aaf'; c.lineWidth=1.5/this.scale;
        for(let j=0;j<2;j++) { c.beginPath(); c.arc(p.x,p.y,r*(1.46+.21*j),p.angle-.43,p.angle+.43); c.stroke(); }
      }
      if(g.shell || (g.won && g.traits.includes(2))){
        c.strokeStyle='#faf4da'; c.lineWidth=1.7/this.scale;
        c.beginPath(); c.arc(p.x,p.y,r*1.47,0,TAU); c.stroke();
        c.fillStyle='#fff3cd'; c.beginPath(); c.arc(p.x+r,p.y-r,r*.135,0,TAU); c.fill(); c.stroke();
      }
    }
    draw(dt = 0) {
      const c = this.ctx, g = this.game, w = this.width, h = this.height;
      this.updateCamera(dt); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, w, h);
      const wash = c.createLinearGradient(0, 0, w * .3, h); wash.addColorStop(0, ['#f6eac8','#e7efe2','#eee6df'][g.sea]);
      wash.addColorStop(.65, ['#abd8ce','#a1d1d5','#a9c4d2'][g.sea]);
      wash.addColorStop(1, ['#80bab8','#79aeb9','#87a5bc'][g.sea]); c.fillStyle = wash; c.fillRect(0, 0, w, h);
      c.save(); c.translate(w / 2, h / 2); c.scale(this.scale, this.scale); c.translate(-this.camera.x, -this.camera.y);
      const left = this.camera.x - w / this.scale / 2, top = this.camera.y - h / this.scale / 2;
      if (g.sea === 1) this.currents(c,left,top);
      // Anchored ripples make camera motion readable without a grid.
      for (let gx = Math.floor(left / 240); gx <= Math.ceil((left + w / this.scale) / 240); gx++) {
        for (let gy = Math.floor(top / 220); gy <= Math.ceil((top + h / this.scale) / 220); gy++) {
          const seed = gx * 71 + gy * 371, x = gx * 240 + noise(seed) * 150, y = gy * 220 + noise(seed + 1) * 150;
          c.strokeStyle = '#477f8359'; c.lineWidth = 1 / this.scale;
          c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 12, y - 7, x + 26, y + 5, x + 40, y - 2); c.stroke();
          c.strokeStyle = '#f8f5e6a0';
          c.beginPath(); c.moveTo(x + 14, y + 6); c.quadraticCurveTo(x + 28, y + 10, x + 49, y + 4); c.stroke();

          c.strokeStyle = '#38798073';
          for (let b = 0; b < 2; b++) { c.beginPath(); c.arc(x + b * 21, y - 65 + Math.sin(g.time * .4 + seed + b) * 5, 2.5 + b, 0, TAU); c.stroke(); }
        }
      }
      if (g.eddy) {
        const { x, y, radius, life } = g.eddy;
        c.save(); c.translate(x,y); c.rotate(life * 2.4);
        c.globalAlpha = Math.min(1, life * 3);
        c.strokeStyle = '#32777d9a'; c.fillStyle = '#e4ffef40';
        c.lineWidth = 1.4 / this.scale; c.setLineDash([6,5]);
        c.beginPath(); c.arc(0,0,radius,0,TAU); c.fill(); c.stroke();
        c.setLineDash([]); c.strokeStyle = '#fffae5ec';
        c.lineWidth = 2 / this.scale;
        for (let i = 0; i < 4; i++) {
          c.rotate(TAU / 4); c.beginPath(); c.moveTo(radius * .88, 0);
          c.quadraticCurveTo(radius * .35, radius * .58, 0, radius * .16); c.stroke();
        }
        c.restore();
      }
      for (const pearl of g.pearls) {
        c.save(); c.translate(pearl.x, pearl.y); c.strokeStyle = '#8a6430'; c.fillStyle = '#fff9dc'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(0, 0, 12 + Math.sin(g.time * 2) * 1.5, 0, TAU); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.moveTo(0, -5); c.lineTo(0, 5); c.stroke(); c.restore();
      }
      const colors = ['#b8c8a4', '#a4beb7', '#c3c99a', '#b1c3bd'];
      for (const f of g.fish) {
        const rel = g.relation(f), danger = rel === 'danger';
        const speciesIndex = f.rare !== undefined ? f.rare + 6 : f.species;
        if (danger && f.aim > 0) {
          c.save(); c.translate(f.x,f.y); c.rotate(f.bearing); c.lineWidth=2/this.scale;
          c.strokeStyle='#ad553d'; c.setLineDash([10,7]);
          c.beginPath(); c.moveTo(0,0); c.lineTo(190,0); c.stroke();
          c.fillStyle='#9b4729'; c.beginPath(); c.moveTo(190,0); c.lineTo(172,-11); c.lineTo(172,11); c.fill();
          c.restore();
        }
        this.fish(c, f.x, f.y, f.radius, f.angle, danger ? '#b7a9a2' : colors[f.color],
          speciesIndex, g.time * 7 + f.phase, false, rel);
      }
      const p = g.player;
      this.traitMarks(c,p);
      const pull = g.pull();
      if(pull.range || (g.won && g.route===2)){
        c.save(); c.lineWidth=1.4/this.scale; c.strokeStyle=pull.range ? '#fff8d4df' : '#4a648c88';
        c.setLineDash([6,7]); c.beginPath(); c.arc(p.x,p.y,pull.range || g.reach,0,TAU); c.stroke(); c.restore();
      }
      if (g.dash > 0 || g.won) {
        c.save(); c.translate(p.x, p.y); c.rotate(p.angle); c.strokeStyle = '#fff9dfd9'; c.lineWidth = 1.6/this.scale;
        for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-p.radius * (1.5 + i * .1), (i - 1) * p.radius * .4); c.quadraticCurveTo(-p.radius * 2.5, (i - 1) * p.radius * .5, -p.radius * (3.3 + Math.sin(g.time * 3 + i) * .3), (i - 1) * p.radius * .2); c.stroke(); } c.restore();
      }
      if (g.invulnerable > 0) { c.strokeStyle = '#f4edd9'; c.lineWidth = 2 / this.scale; c.beginPath(); c.ellipse(p.x, p.y, p.radius * 1.5, p.radius * 1.25, 0, 0, TAU); c.stroke(); }
      // A small halo keeps the current form legible against the shoal.
      c.save();
      c.shadowColor = '#fff8cc'; c.shadowBlur = 7 * this.dpr;
      this.fish(c, p.x, p.y, p.radius, p.angle, window.LittleKun.STAGES[g.stage].color, g.stage, g.time * (g.dash ? 22 : 9), true);
      c.restore();
      for(const f of g.fish) if(f.rare!==undefined) this.visitorMark(c,f,w,h);
      if (g.time < 6 && g.status === 'playing') {
        c.fillStyle = '#546e60'; c.beginPath(); c.moveTo(p.x - 5 / this.scale, p.y - p.radius - 16 / this.scale); c.lineTo(p.x + 5 / this.scale, p.y - p.radius - 16 / this.scale); c.lineTo(p.x, p.y - p.radius - 10 / this.scale); c.fill();
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i]; ring.life -= dt;
        c.strokeStyle = `rgba(139,160,139,${Math.max(0, ring.life * .5)})`; c.lineWidth = 2 / this.scale;
        c.beginPath(); c.arc(ring.x, ring.y, ring.type === 'surge' ? g.reach * Math.max(0, ring.life) / 1.2 : (1.2 - ring.life) * 180 + 25, 0, TAU); c.stroke();
        if (ring.life <= 0) this.rings.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const a = this.particles[i]; a.life -= dt; a.x += a.vx * dt; a.y += a.vy * dt;
        c.save(); c.globalAlpha = Math.max(0, a.life / a.total); c.fillStyle = a.color;
        if (a.label) { c.font = `${13 / this.scale}px Georgia`; c.textAlign = 'center'; c.strokeStyle='#fffae7'; c.lineWidth=2.6/this.scale; c.strokeText(a.label,a.x,a.y); c.fillStyle='#4c583e'; c.fillText(a.label, a.x, a.y); }
        else { c.beginPath(); c.arc(a.x, a.y, a.radius, 0, TAU); c.fill(); } c.restore();
        if (a.life <= 0) this.particles.splice(i, 1);
      }
      c.restore(); c.fillStyle = this.paper; c.fillRect(0, 0, w, h);
    }
  }
  window.KunScene = KunScene;
})();
