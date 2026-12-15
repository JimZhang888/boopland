// The runner's pose follows the simulation without filtering movement or changing the hitbox.
(() => {
  'use strict';
  const ink = '#654328', skin = '#ffe0b9', green = '#51552d';
  const { sin, cos, abs, max, min, PI } = Math;
  const clamp = (x, limit) => max(-limit, min(limit, x));
  const approach = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);
  const angleDelta = a => Math.atan2(sin(a), cos(a));

  class MeadowRunner {
    constructor(ctx, reduced) {
      this.ctx = ctx;
      this.reduced = reduced;
      this.reset();
    }

    reset() {
      this.heading = this.look = this.body = .65;
      this.phase = this.run = this.dash = this.bank = 0;
    }

    update(dt, p, dx, dy) {
      if (dt <= 0) return;
      const speed = Math.hypot(dx, dy) / dt;
      // Zero faces the viewer. Keep the last heading at rest, even against a wall.
      if (speed > 0) this.heading = Math.atan2(dx, dy);
      let gap = angleDelta(this.heading - this.look);
      // Resolve a half-turn consistently through the front on left/right reversals.
      if (abs(gap) > PI - .03 && abs(sin(this.look)) > .5) gap = -Math.sign(sin(this.look)) * PI;
      const turn = clamp(gap * (1 - Math.exp(-32 * dt)), 23 * dt);
      this.look += turn;
      this.body += angleDelta(this.look - this.body) * (1 - Math.exp(-21 * dt));
      this.bank = approach(this.bank, turn / (23 * dt), 16, dt);

      // A short joystick drag takes smaller steps. A dash holds a long airborne stride.
      const pace = min(1, speed / p.speed);
      this.run = approach(this.run, Math.sqrt(pace), pace ? 22 : 17, dt);
      this.dash = approach(this.dash, p.dash > 0 ? pace : 0, p.dash > 0 ? 30 : 17, dt);
      this.phase += min(speed, p.speed) * dt / 10.5 * (1 - this.dash);
    }

    draw(p, time) {
      const ctx = this.ctx;
      const side = sin(this.body), front = cos(this.body);
      const motion = this.reduced ? .25 : 1;
      const run = this.run * motion, dash = this.dash * motion;
      const swing = sin(this.phase) * run * (1 - dash) + dash;
      const pass = cos(this.phase) * run * (1 - dash);
      const bounce = (1 - cos(this.phase * 2)) * run * (1 - dash);
      const breath = this.reduced ? 0 : sin(time * 3.4) * (1 - run);
      const rise = bounce + 3.4 * dash + .48 * breath;
      const bank = this.bank * motion;
      const lean = side * (.13 * run + .17 * dash) + .19 * bank * front + .036 * pass * front;
      const near = side >= 0 ? -1 : 1;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.lineWidth = .95;
      oval(ctx, 0, 17, 13 - rise * .6, 3.4 - rise * .23, '#59633432');
      if (p.invincible > 0) {
        const pulse = this.reduced ? 0 : sin(p.invincible * 22);
        ctx.save();
        ctx.globalAlpha = min(1, p.invincible * 12) * (.8 + .2 * pulse);
        ctx.lineWidth = 1.8;
        oval(ctx, 0, 15, 19 + pulse, 6.5 + pulse * .5, '#fff8c75c', '#fffef1');
        ctx.restore();
      }
      leg(ctx, -near, side, front, swing, pass, rise, dash);
      leg(ctx, near, side, front, swing, pass, rise, dash);

      ctx.translate(0, 4 - rise);
      ctx.rotate(lean);
      ctx.translate(0, -4);
      arm(ctx, -near, side, front, swing, run);
      coat(ctx, side, front, swing, pass, run, dash, p.hero);
      arm(ctx, near, side, front, swing, run);

      ctx.translate(0, -14 - .3 * breath);
      ctx.rotate(-lean * .65 + .045 * pass + bank * .07);
      const blink = this.reduced ? 1 : min(1, abs(time % 3.9 - 3.45) * 17);
      head(ctx, sin(this.look), cos(this.look), blink, run);
      hat(ctx, sin(this.look), cos(this.look), pass, bank, dash, breath,p.hero);
      ctx.restore();
    }
  }

  function oval(ctx, x, y, rx, ry, fill, line, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, tilt, 0, 2 * PI);
    paint(ctx, fill, line);
  }

  function paint(ctx, fill, line) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line) { ctx.strokeStyle = line; ctx.stroke(); }
  }

  // Rounded segments keep the joints connected as the limbs foreshorten.
  function segment(ctx, x, y, endX, endY, width, color, outline) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    if (outline) {
      ctx.lineWidth = width + 1.8;
      paint(ctx, null, outline);
    }
    ctx.lineWidth = width;
    paint(ctx, null, color);
    ctx.lineWidth = .95;
  }

  function leg(ctx, sign, side, front, swing, pass, rise, dash) {
    const stride = sign * swing, lift = max(0, sign * pass);
    const hip = sign * 4 * front;
    const stance = 1 - Math.hypot(swing, pass);
    const x = hip + side * stride * 10 + sign * abs(side) * 2.1 * stance;
    const y = 15 + front * stride * 3.5 - sign * side - 5 * lift - 4 * dash - 2 * stride ** 2;
    const kneeX = hip + side * (stride * 5 + 3.2 * lift);
    const kneeY = (y + 5 - rise) * .5 - lift * 1.7;
    segment(ctx, kneeX, kneeY, x, y - 1, 3.4, skin, ink);
    segment(ctx, hip, 4 - rise, kneeX, kneeY, 5.4, sign * side > 0 ? '#d6b480' : '#f3d29c', ink);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(side * (.7 * lift - .36 * stride));
    oval(ctx, 1.1 * side, 0, 3.2 + abs(side), 2.6, '#995a38', ink);
    segment(ctx, -2, -2, 2, -2, 1.6, '#bd8050', ink);
    segment(ctx, -1 + side, 1.7, 1.6 + side, 1.7, .9, '#6f4227');
    ctx.restore();
  }

  function arm(ctx, sign, side, front, swing, run) {
    const reach = -sign * swing;
    const shoulder = sign * front * 6;
    const elbow = sign * front * 9 + side * reach * 6;
    const hand = sign * front * (11 + run) + side * (reach * 12 + 1.5 * run);
    const y = 3.6 - 3.6 * run - 4 * reach + 1.7 * front * reach;
    segment(ctx, elbow, .5 - run, hand, y, 3.4, skin, ink);
    segment(ctx, shoulder, -4.3, elbow, .4 - run, 5.5, sign * side > 0 ? '#9a9c55' : '#bbc16c', green);
    segment(ctx, elbow - 1.9, -.2 - run, elbow + 1.9, -.2 - run, .9, '#dada8b');
    oval(ctx, hand, y, 2.45, 2.65, skin, ink, -.4 * side);
  }

  function coat(ctx, side, front, swing, pass, run, dash, hero) {
    const tail = -side * (run * 3 + dash * 2);
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.quadraticCurveTo(-6, 0, -10 + tail, 6 + side * run);
    ctx.quadraticCurveTo(-4 + tail, 9 + pass, 1, 7.5);
    ctx.quadraticCurveTo(6, 6 - pass, 10 + tail, 7 - side * run);
    ctx.lineTo(6, -6);
    ctx.closePath();
    paint(ctx, ['#b3ba62','#dd8961','#6aaca3'][hero] || '#b3ba62', green);
    segment(ctx, -5 + tail * .5, 3.5, -6 + tail * .8, 5.8, 1, '#858e42');
    segment(ctx, -6, 2, 6, 1.7, 1.7, '#835438');

    const pouch = -6.7 * front - side * (2 + swing);
    segment(ctx, 4 * front, -5, pouch, 3, 1.4, '#ac7140', '#76492a');
    ctx.save();
    ctx.translate(pouch, 3.5 + .8 * pass);
    ctx.rotate(.13 * front - side * .22 * swing);
    ctx.beginPath();
    ctx.roundRect(-3.7, -2.8, 7.4, 5.8, 1.6);
    paint(ctx, '#b47341', ink);
    segment(ctx, -3.4, -.3, 3.4, -.3, .8, '#77472a');
    oval(ctx, .2, .2, .85, .85, '#ffe088');
    ctx.restore();

    const knot = side * 5;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.quadraticCurveTo(-6, -10, 7, -7);
    ctx.lineTo(8, -5);
    ctx.quadraticCurveTo(3, -4, knot, -2 - front * 1.5);
    ctx.quadraticCurveTo(-5, -4, -8, -6);
    paint(ctx, ['#909c4c','#af5450','#477570'][hero] || '#909c4c', green);
    if (front >= -.2) {
      segment(ctx, knot, -3.6, knot - 2, -.8, 1.2, '#e9a446', ink);
      oval(ctx, knot, -3.5, 1.4, 1.2, '#ffc364', ink);
    }
  }

  // As the head turns away, the visible cheek narrows along the edge of the hair.
  function head(ctx, side, front, blink, run) {
    const back = max(0, -front);
    const profile = abs(side);
    oval(ctx, 0, -.8, 12, 9.2, '#97562e', ink);
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.scale(sign, 1);
      ctx.beginPath();
      ctx.moveTo(8, -3);
      ctx.quadraticCurveTo(10, 3, 13, 3);
      ctx.quadraticCurveTo(10, 6, 7, 4);
      ctx.lineTo(8, 6.7);
      ctx.lineTo(5, 5);
      paint(ctx, '#ac6836', ink);
      ctx.restore();
    }
    const faceWidth = (10.4 - 1.9 * profile) * max(0, 1 - back * 1.5);
    if (faceWidth > 0) {
      ctx.save();
      const faceX = (front < 0 ? Math.sign(side) : side) * (12.2 - faceWidth);
      ctx.translate(faceX, .6 + .55 * front);
      oval(ctx, 0, 0, faceWidth, 7.9 * (1 - back ** 2), '#ffe3bf', ink);
      ctx.clip();
      const gaze = side * (2.7 + 8 * back);
      for (const sign of [-1, 1]) {
        const eye = sign * (4 - profile * .5) + gaze;
        oval(ctx, eye + sign * 1.5, 3.2, 2.2, 1.3, '#f3a27f');
        oval(ctx, eye, .6, 1.07, .24 + 1.55 * blink, '#50311f');
        if (blink > .6) oval(ctx, eye - .24, -.1, .33, .4, '#fff1cf');
        segment(ctx, eye - 1, -2.5, eye + .6, -2.8, .65, '#9a623b');
      }
      oval(ctx, gaze, 4, 1.4, .48 + .96 * run, '#bb5c43', '#87452c', -.15 * side);
      ctx.translate(6 * side * back, 0);
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(9, -6);
      ctx.quadraticCurveTo(7, -4, 3, -4);
      ctx.quadraticCurveTo(4, -2, .3, -1);
      ctx.lineTo(0, -4.5);
      ctx.quadraticCurveTo(-5, .3, -10.5, -.7);
      paint(ctx, '#b67440', ink);
      ctx.restore();
    }
    if (back > 0) {
      ctx.save();
      ctx.globalAlpha *= back;
      ctx.beginPath();
      ctx.moveTo(-7, 1);
      ctx.quadraticCurveTo(-6, 4, -2, 5);
      ctx.lineTo(-2.5, 2.8);
      ctx.quadraticCurveTo(1, 6.5, 5, 5);
      paint(ctx, '#ac6836', '#774022');
      ctx.restore();
    }
    for (const sign of [-1, 1]) {
      const visible = min(1, 1 - .65 * back - max(0, sign * side) * 1.35);
      if (visible <= 0) continue;
      ctx.save();
      ctx.translate(9.2 * sign + (3 - 5 * back) * side, 1.8);
      ctx.scale(sign * visible, visible);
      ctx.beginPath();
      ctx.moveTo(-.5, -1);
      ctx.quadraticCurveTo(2, -3, 5.6, -1.8);
      ctx.quadraticCurveTo(3.5, 2.8, 0, 2);
      paint(ctx, skin, ink);
      segment(ctx, .7, .1, 2.5, -.6, .9, '#e5986f');
      ctx.restore();
    }
  }

  function hat(ctx, side, front, pass, bank, dash, breath, hero) {
    ctx.save();
    ctx.translate(-.7 * side, -7 + front * .75 + .54 * pass);
    ctx.rotate(-.19 * side - .07 * pass - .1 * bank - .11 * side * dash);
    if (hero === 1) {
      for (const sign of [-1,1]) {
        ctx.save();
        ctx.translate(sign*4,-6);
        ctx.rotate(sign*.32 - side*(.32+.4*dash) - pass*.18);
        oval(ctx,0,-6,3.9,10,'#e5915b',ink);
        oval(ctx,0,-7,1.8,6.7,'#ffd1a7');
        segment(ctx,-2,-13,-1,-14,.8,'#fff2ce');
        ctx.restore();
      }
    }
    oval(ctx, 0, 0, 20.2, 4.8 - 1.7 * front, '#edb966', ink);
    oval(ctx, 0, -.7, 18.9, 3.7 - 1.45 * front, '#ffdb8c');
    ctx.beginPath();
    ctx.moveTo(-11.6, 0);
    ctx.bezierCurveTo(-10, -14, 9.5, -14.8, 11.3, -.2);
    ctx.quadraticCurveTo(0, 3.8, -11.6, 0);
    paint(ctx, '#f6c572', ink);
    for (let i = -6; i <= 6; i += 3) {
      segment(ctx, i - 1, -5.3, i + .7, -7.3, .7, '#bf8042aa');
      segment(ctx, i - 1.2, -7, i + 1, -5.2, .7, '#ffeaad');
      segment(ctx, i * 2.6, 1, i * 2.6 + 1, 1.8, .7, '#b8793888');
    }
    ctx.beginPath();
    ctx.moveTo(-11.6, -.2);
    ctx.lineTo(-10.9, -3);
    ctx.quadraticCurveTo(0, -.2, 10.5, -3.2);
    ctx.lineTo(11.4, -.2);
    ctx.quadraticCurveTo(0, 3.8, -11.6, -.2);
    paint(ctx, hero===2?'#3f8378':'#ab6034', ink);

    ctx.translate(-6 * front - 5 * side, -1.4);
    ctx.rotate(-.34 * side - .22 * pass - .35 * bank + .09 * breath);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-7, .5, -9, -7.6);
    ctx.quadraticCurveTo(0, -7, 0, 0);
    paint(ctx, '#9fac43', green);
    segment(ctx, -.4, -.4, -7, -6, .8, '#62722f');
    segment(ctx, -3, -3, -3.5, -5, .7, '#dfdd79');
    if (hero===2) {
      for(let i=0;i<6;i++){
        ctx.rotate(PI/3);
        oval(ctx,0,-4,2.3,3.7,'#fffafa','#976c4c');
      }
      oval(ctx,0,0,3.1,3,'#ffc963',ink);
      oval(ctx,-1,-1,1,.8,'#fff2a3');
    }
    ctx.restore();
  }

  window.MeadowRunner = MeadowRunner;
})();
