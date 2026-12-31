(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CoffeePour = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  // Each cubic ends with the width of the milk ribbon there. Coordinates are in
  // cup space, independent of device scale, finger speed and display size.
  const designs = [
    // Heart
    [[160,235,4], [141,211,85,183,86,137,23], [87,92,139,84,160,125,10],
      [181,84,233,92,234,137,23], [235,183,180,211,160,235,4]],
    // Spiral
    [[152,157,5], [142,137,184,128,185,159,14], [188,201,116,205,115,157,16],
      [114,87,221,82,225,154,18], [230,250,80,262,76,160,21], [75,98,118,63,167,65,3]],
    // Tulip
    [[161,241,3], [140,212,81,207,78,142,15], [96,157,121,157,138,190,11],
      [135,151,101,150,110,102,16], [138,116,156,116,160,154,9],
      [164,116,182,116,210,102,16], [219,150,185,151,182,190,11],
      [199,157,224,157,242,142,15], [239,207,180,212,161,241,5], [161,207,159,161,160,81,3]],
    // Cat with a curled tail
    [[114,214,3], [68,211,64,162,94,144,10], [87,126,89,98,94,84,14],
      [112,91,123,100,133,111,10], [150,106,170,107,187,111,9],
      [197,99,208,90,226,84,13], [231,103,233,124,226,145,10],
      [263,189,218,217,181,218,15], [159,219,133,206,143,183,13],
      [151,164,184,173,173,192,5]],
    // Swan
    [[241,123,3], [233,77,167,73,171,117,14], [173,151,236,170,211,204,19],
      [194,230,137,240,96,186,12], [120,199,167,195,181,177,10],
      [144,187,106,170,81,130,15], [114,151,132,151,153,148,8],
      [119,132,110,110,119,84,15], [133,132,188,141,193,191,4]],
    // Rosetta
    [[159,240,3], [101,230,77,199,75,163,11], [99,192,121,203,146,201,8],
      [110,186,90,161,93,135,13], [115,155,128,164,146,163,8],
      [122,139,112,123,120,103,13], [138,117,150,123,160,138,7],
      [171,123,182,117,200,103,13], [208,123,198,139,174,163,8],
      [192,164,205,155,227,135,13], [230,161,210,186,174,201,8],
      [199,203,221,192,245,163,11], [243,199,219,230,159,240,4],
      [159,205,162,126,160,76,3]]
  ];
  const distance = (a,b) => Math.hypot(b.x - a.x, b.y - a.y);
  function sample([[x,y,w], ...curves]) {
    const points = [{ x, y, w }];
    for (const [u,v,s,t,a,b,r] of curves) {
      const from = points.at(-1);
      for (let i = 1; i <= 64; i++) {
        const f = i / 64, g = 1 - f;
        const cubic = (p,q,h,j) => g*g*g*p + 3*f*g*g*q + 3*f*f*g*h + f*f*f*j;
        const point = { x:cubic(from.x,u,s,a), y:cubic(from.y,v,t,b), w:from.w*g + r*f };
        if (distance(points.at(-1), point) > 2.2 || i === 64) points.push(point);
      }
    }
    return points;
  }
  const patterns = designs.map(sample);
  // Project the chosen pattern onto the takeaway cup after the close-up.
  const motifs = designs.map(([[x,y],...lines]) =>
    'M' + x + ' ' + y + lines.map(c => 'C' + c.slice(0,6).join(' ')).join(''));
  class Trace {
    constructor(design) {
      this.design = design;
      this.path = patterns[design];
      this.line = [];
      this.error = this.travel = this.length = 0;
    }
    get done() { return this.line.length === this.path.length; }
    get head() { return this.path[Math.max(0, this.line.length - 1)]; }
    get progress() { return Math.floor(this.line.length * 100 / this.path.length); }
    get score() {
      if (!this.done) return 0;
      const drift = this.error / this.path.length;
      const excess = Math.max(0, this.travel / this.length - 1.13);
      return Math.max(0, Math.round(100 - drift * 2.2 - excess * 30));
    }
    // A lift is harmless. Resume near the last drop, never at a later crossing.
    begin(p) {
      if (this.done || distance(this.head, p) > 24) return false;
      this.last = p;
      if (!this.line.length) this.line.push(this.head);
      return true;
    }
    move(p) {
      if (!this.last || this.done) return;
      const start = this.last, d = distance(start,p);
      if (d < .35) return;
      this.last = p;
      // Resample fast swipes, then match only a short forward section of the
      // curve. Crossing a loop cannot skip the intervening petals.
      const count = Math.min(256, Math.ceil(d / 2));
      for (let i = 1; i <= count && !this.done; i++) {
        this.travel += d / count;
        const q = {x:start.x+(p.x-start.x)*i/count, y:start.y+(p.y-start.y)*i/count};
        let best = Math.min(distance(q, this.head), 18), next = this.line.length - 1;
        for (let j = this.line.length; j < Math.min(this.path.length, this.line.length+8); j++) {
          const delta = distance(this.path[j],q);
          if (delta < best) { best = delta; next = j; }
        }
        if (this.path.length - next <= 4 && distance(q, this.path.at(-1)) < 9) next = this.path.length - 1;
        this.advance(next, q);
      }
    }
    advance(next, p) {
      while (this.line.length <= next) {
        const a = this.path[this.line.length];
        this.length += distance(this.head,a);
        this.error += distance(a,p);
        this.line.push({ x:a.x*.74+p.x*.26, y:a.y*.74+p.y*.26, w:a.w });
      }
    }
    // Arrow keys steer along the same ordered guide. Change direction at bends.
    steer(dx, dy) {
      if (this.done) return;
      const next = Math.min(this.path.length - 1, this.line.length + 1);
      const target = this.path[next], a = this.head;
      const cosine = ((target.x - a.x) * dx + (target.y - a.y) * dy) / (distance(target,a) || 1);
      if (cosine < .57) return;
      if (!this.line.length) this.line.push(a);
      this.advance(next, target);
    }
  }

  const tau = 2 * Math.PI;
  function disk(ctx,x,y,r,fill,stroke,width = 1) {
    ctx.beginPath(); ctx.arc(x,y,r,0,tau);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function cup(ctx) {
    // A glazed rim and a speckled crema. Cache this layer for the whole pour.
    const radial = (...stops) => {
      const g = ctx.createRadialGradient(155,153,10,160,160,146);
      stops.forEach(([at,color]) => g.addColorStop(at,color));
      return g;
    };
    const ceramic = radial([0,'#f2e6cd'],[.79,'#c5bfa6'],[.86,'#fff9e5'],[.91,'#f7f0db'],[.96,'#b9c6ad'],[1,'#9da78c']);
    ctx.save(); ctx.translate(160,160); ctx.rotate(-.55);
    ctx.lineJoin = ctx.lineCap = 'round';
    const handle = new Path2D('M126 -23 C173 -36 176 29 126 23');
    for (const [w,c] of [[19,'#836745'],[16,'#b4bba2'],[12,'#f7eed8'],[5,'#fff9f0']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(handle);
    }
    ctx.restore();
    disk(ctx,160,160,139,ceramic,'#876f51',1.4);
    disk(ctx,160,160,133,null,'#879679',1.4);
    disk(ctx,160,160,130,null,'#c9ba97',.8);
    disk(ctx,160,160,121,radial([0,'#90502c'],[.52,'#a25c31'],[.72,'#b77540'],[.78,'#d89552'],[.806,'#efb969'],[.82,'#93512a']), '#80512b',1.4);
    // Use a fixed seed so resizing doesn't make the bubbles jump.
    let seed = 768;
    const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i=0; i<1700; i++) {
      const angle=roll()*tau, r=119*(1-Math.pow(roll(),3)), size=roll();
      const x=160+Math.cos(angle)*r, y=160+Math.sin(angle)*r;
      disk(ctx,x,y,.26+size*size*(r>103?1.5:1), i%2?'#ffe4a048':'#71331633');
      if (size>.89 && r>98) disk(ctx,x-.42,y-.5,.6,'#fff0bd81');
    }
    for (let i=0; i<45; i++) {
      const angle=roll()*tau;
      ctx.beginPath(); ctx.arc(160,160,95+roll()*21,angle,angle+roll()*1.5);
      ctx.lineWidth=roll()*2.4; ctx.strokeStyle='#ffd38124'; ctx.stroke();
    }
  }
  function ribbon(ctx,line) {
    if (line.length < 2) return;
    ctx.lineCap='round';
    for (const [extra,ink] of [[5,'#bd7840'],[2,'#f4c781'],[0,'#ffefd0'],[-4,'#fffbe6']]) {
      ctx.strokeStyle = ink;
      for (let i=1; i<line.length; i++) {
        const a=line[i-1], b=line[i];
        ctx.lineWidth=Math.max(.8,(a.w+b.w)/2 + extra);
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
      }
    }
  }
  function paint(ctx, trace) {
    if (!trace.done) {
      const a = trace.head, b = trace.path[Math.min(trace.path.length-1,trace.line.length+6)];
      ctx.save();
      ctx.beginPath(); ctx.moveTo(a.x,a.y);
      for (let i=trace.line.length; i<trace.path.length; i++) ctx.lineTo(trace.path[i].x,trace.path[i].y);
      ctx.lineWidth=2; ctx.lineCap='round'; ctx.setLineDash([3,6]); ctx.strokeStyle='#fff3d9d9'; ctx.stroke();
      ctx.restore();
      ribbon(ctx,trace.line);
      disk(ctx,a.x,a.y,11,'#426249','#fff9db',2);
      ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
      ctx.fillStyle='#fff9db';
      ctx.beginPath(); ctx.moveTo(-4,-5); ctx.lineTo(6,0); ctx.lineTo(-4,5); ctx.fill(); ctx.restore();
    } else ribbon(ctx,trace.line);
  }
  function connect({ $, t, getGame, finish }) {
    const { FOAM, stars, foamTip } = window.CornerCoffee;
    const dialog = $('studio'), surface = $('surface'), ctx = surface.getContext('2d');
    const base = document.createElement('canvas');
    let trace, ticket, finger, frame = 0, direction, previous = 0, activeDesign = 0, suspended;
    const marks = score => '★'.repeat(stars(score)) + '☆'.repeat(3-stars(score));
    const names = ['heart','spiral','tulip','kitten','swan','rosetta'];
    const designs = patterns.map((path, i) => {
      const button = document.createElement('button'), canvas = document.createElement('canvas');
      canvas.width = canvas.height = 120;
      const tile = canvas.getContext('2d');
      tile.scale(.5,.5); tile.translate(-40,-40);
      disk(tile,160,160,118,'#a56137','#df9f5a',5);
      ribbon(tile,path);
      button.append(canvas, document.createElement('small'));
      button.onclick = () => {
        if (i !== activeDesign) reset(i);
        surface.focus({preventScroll:true});
      };
      $('designs').append(button);
      return button;
    });
    function labels() {
      if (!dialog.open) return;
      const album = getGame().profile.album;
      $('studio-title').textContent = t(ticket ? 'pour' : 'practice');
      $('design-name').textContent = t(names[activeDesign]) + '  ·  ★★★ +¥' + FOAM[activeDesign]/10;
      $('design-best').textContent = t('pourBest', { n:album[activeDesign] });
      designs.forEach((button,i) => {
        button.setAttribute('aria-pressed', i === activeDesign);
        button.setAttribute('aria-label', t(names[i]) + ' +¥' + FOAM[i]/10 + ' · ' + stars(album[i]) + '/3');
        button.lastChild.textContent = marks(album[i]);
      });
      $('pour-help').textContent = t('pourGuide') + ' ' + t(ticket ? 'pourTime' : 'practiceHint');
      $('pour-done').textContent = t(ticket ? 'applyFoam' : 'close');
      queue();
    }
    function clearInput() {
      direction = null;
      if (finger != null && surface.hasPointerCapture(finger)) surface.releasePointerCapture(finger);
      finger = null;
    }
    function reset(index) {
      clearInput();
      activeDesign = index;
      trace = new Trace(index);
      labels();
    }
    function clock() {
      if (!dialog.open || !ticket) return;
      if (getGame().selected !== ticket || !getGame().canPour) { dialog.close(); return; }
      const label = '#' + ticket.id + '  ·  ' + Math.ceil(ticket.patience/1000) + 's';
      if ($('studio-clock').textContent !== label) $('studio-clock').textContent = label;
      $('studio-clock').classList.toggle('urgent', ticket.patience < 10000);
    }
    function open(service) {
      const game = getGame();
      if (service ? !game.canPour : game.state === 'playing') return;
      ticket = service ? game.selected : null;
      $('studio-clock').textContent = '';
      dialog.showModal();
      reset(activeDesign);
      clock();
      surface.focus({preventScroll:true});
    }
    // A focus change may interrupt a stroke. Resume only on the same live cup.
    function suspend() {
      if (!dialog.open || !ticket) return;
      suspended = { cup:getGame().shift.cup, trace };
      clearInput();
      dialog.close();
    }
    function resume() {
      if (!suspended) return;
      if (suspended.cup === getGame().shift.cup && getGame().canPour) {
        open(true);
        trace = suspended.trace;
      }
      suspended = null;
    }
    function queue() {
      if (!frame && dialog.open) frame = requestAnimationFrame(draw);
    }
    function draw(now) {
      frame = 0;
      if (!dialog.open) return;
      if (direction && !trace.done) {
        if (now-previous < 35) { queue(); return; }
        const length = trace.line.length;
        trace.steer(...direction);
        previous = now;
        if (trace.line.length === length) direction = null;
      }
      if (direction && !trace.done) {
        queue();
      }
      const size = Math.max(320, Math.round(surface.clientWidth * Math.min(window.devicePixelRatio || 1, 3)));
      if (base.width !== size) {
        surface.width = surface.height = base.width = base.height = size;
        const c = base.getContext('2d');
        c.scale(size/320,size/320); cup(c);
      }
      ctx.clearRect(0,0,size,size); ctx.drawImage(base,0,0);
      ctx.save(); ctx.scale(size/320,size/320); paint(ctx,trace); ctx.restore();
      $('pour-progress').style.transform = 'scaleX(' + trace.progress/100 + ')';
      const score = trace.score;
      const result = trace.done ? marks(score) + '  ' + score + '%  ·  +¥' + foamTip(activeDesign,score)/10 : '★ 60%  ·  ★★ 80%  ·  ★★★ 92%';
      if ($('pour-score').textContent !== result) $('pour-score').textContent = result;
      $('pour-reset').disabled = !trace.line.length;
      $('pour-done').disabled = !!ticket && !stars(score);
    }
    const pos = event => {
      const r = surface.getBoundingClientRect();
      return { x:(event.clientX-r.left)*320/r.width, y:(event.clientY-r.top)*320/r.height };
    };
    surface.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0 || finger != null || !trace.begin(pos(e))) return;
      direction = null;
      finger = e.pointerId;
      surface.setPointerCapture(finger); queue();
    };
    surface.onpointermove = e => {
      if (finger !== e.pointerId || trace.done) return;
      trace.move(pos(e)); queue();
    };
    surface.onpointerup = e => {
      if (finger === e.pointerId) { trace.move(pos(e)); clearInput(); queue(); }
    };
    surface.onpointercancel = surface.onlostpointercapture = e => { if (finger === e.pointerId) clearInput(); };
    const arrows = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] };
    surface.onkeydown = e => {
      if (!Object.hasOwn(arrows,e.key) || finger != null) return;
      e.preventDefault();
      direction = arrows[e.key]; queue();
    };
    surface.onkeyup = e => { if (direction === arrows[e.key]) direction = null; };
    surface.onblur = clearInput;
    dialog.onclose = clearInput;
    $('studio-close').onclick = () => dialog.close();
    $('pour-reset').onclick = () => { reset(activeDesign); surface.focus({preventScroll:true}); };
    $('pour-done').onclick = () => {
      dialog.close();
      if (ticket && ticket === getGame().selected) finish(activeDesign, trace.score);
    };
    $('practice').onclick = () => open(false);
    $('pour').onclick = () => open(true);
    window.addEventListener('resize', queue);
    return { labels, clock, suspend, resume };
  }
  return { Trace, patterns, motifs, connect };
});
