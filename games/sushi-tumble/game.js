(() => {
  'use strict';
  const J = JoyPlay,
    { c, oval, box, line, sprite, star, shadow, label, TAU, tone, add, clamp } = J;
  const wood = '#935533';
  function special(f) {
    const egg = f.kind === 'egg';
    c.save();
    c.translate(f.x, f.y);
    c.rotate(-0.18);
    if (egg) {
      box(-18, -8, 36, 21, 8, '#fffae8', '#a46536');
      box(-20, -14, 40, 18, 6, J.wash('#fff482', '#ffb53a', -14, 6), '#b9772b');
      box(-5, -14, 10, 27, 2, '#525636', '#665034', 1);
      star(16, -14, 7);
    } else {
      oval(0, 0, 21, 20, '#f0ffc285', '#629469', 1.7);
      oval(0, 3, 15, 13, '#476854', '#63573a');
      oval(0, -2, 15, 13, '#faffd9', '#63573a');
      for (let k = 0; k < 4; k++)
        oval(
          Math.cos((k * TAU) / 4) * 5,
          Math.sin((k * TAU) / 4) * 5 - 2,
          4.5,
          4.5,
          k % 2 ? '#a9d26d' : '#75af56'
        );
      star(17, -13, 6, '#76b883');
    }
    c.restore();
  }
  function create(l, rnd) {
    const wheels = [],
      food = [],
      pegs = [];
    let guideX = 210,
      magnet = 0,
      bonusJumps = 0;
    let aim = 210,
      cat = null,
      reset = 0,
      plate = 210,
      shine = 0,
      drag = false,
      boost = 0,
      caught = 0,
      facing = 0;
    const speed = 0.28 + l * 0.026;
    const rows = [
      [
        [112, 163],
        [308, 163],
        [210, 277],
        [99, 375],
        [321, 375]
      ],
      [
        [210, 139],
        [90, 238],
        [330, 238],
        [173, 365],
        [288, 380]
      ],
      [
        [95, 145],
        [253, 169],
        [338, 286],
        [154, 273],
        [214, 397]
      ],
      [
        [130, 165],
        [295, 150],
        [90, 301],
        [244, 285],
        [320, 396]
      ]
    ][l % 4];
    rows.forEach(([x, y], i) => {
      const w = {
        x,
        y,
        r: 22 + ((l + i) % 3),
        a: rnd() * TAU,
        speed: (i % 2 ? 1 : -1) * speed * (1 + rnd() * 0.5)
      };
      wheels.push(w);
      for (let k = 0; k < 4; k++)
        food.push({ w, offset: (k * TAU) / 4, id: (i + k + l) % 2 ? 10 : 11, missing: 0 });
    });
    food[l % 4].kind = 'egg';
    food[4 + ((l + 2) % 4)].kind = 'green';
    food[8 + ((l + 1) % 4)].kind = l % 2 ? 'egg' : 'green';
    if (l >= 4) food[12 + (l % 4)].kind = 'egg';
    for (const y of [208, 343]) for (const x of [27, 393]) pegs.push({ x, y, r: 14, kick: true });
    if (l >= 4) pegs.push({ x: l % 2 ? 192 : 222, y: 211, r: 12, kick: true });
    if (l >= 8) pegs.push({ x: l % 2 ? 70 : 343, y: 438, r: 13, kick: true });
    function position(f) {
      const { w, offset } = f,
        a = w.a + offset;
      f.x = w.x + Math.cos(a) * 54;
      f.y = w.y + Math.sin(a) * 54;
    }
    for (const f of food) position(f);
    let start, draft, stick, used;
    function chopstick(x, y) {
      if (!start || Math.abs(x - start.x) < 40) return;
      const x2 = clamp(x, 28, 392);
      const dx = clamp(x2 - start.x, -150, 150);
      if (Math.abs(dx) < 38) return;
      const slope = clamp((y - start.y) / (x2 - start.x), -.6, .6);
      const dy = clamp(start.y + slope * dx, 310, 453) - start.y;
      return { x: start.x, y: start.y, dx, dy };
    }
    function deflect() {
      if (!stick || cat.vy <= 0 || cat.age >= 8) return;
      const { x, y, dx, dy } = stick;
      const t = ((cat.x - x) * dx + (cat.y - y) * dy) / (dx * dx + dy * dy);
      if (t < 0 || t > 1) return;
      const a = dy / dx, len = Math.hypot(1, a);
      const height = y + t * dy - cat.y;
      if (height < 0 || height * len > cat.r + 5) return;
      const speed = (cat.vy - cat.vx * a) / len;
      if (speed <= 0) return;
      cat.vx = clamp(cat.vx + 1.6 * speed * a / len, -305, 305);
      cat.vy = Math.min(-158, cat.vy - 1.64 * speed / len);
      cat.happy = .26;
      J.sparks(cat.x, cat.y + cat.r, 7);
      tone(440, .18, .045, 802);
      stick = null;
    }
    function move(x, y) {
      if (start) draft = chopstick(x, y);
      guideX = x;
      if (!cat) aim = clamp(x, 57, 363);
    }
    function drop(x, y) {
      drag = false;
      if (start) {
        const line = chopstick(x, y);
        start = draft = null;
        if (!cat) return;
        if (line) {
          stick = line;
          used = true;
          return;
        }
      }
      if (reset > 0) return;
      if (cat) {
        if (boost > 0 && cat.y < 447 && cat.age > 0.13) {
          cat.vx = x < cat.x ? -225 : 225;
          cat.vy = -175;
          boost--;
          cat.happy = 0.28;
          J.sparks(cat.x, cat.y);
          tone(341, 0.19, 0.05, 845);
        }
        return;
      }
      if (!game.left) return;
      move(x);
      game.left--;
      game.started = true;
      used = false;
      stick = null;
      caught = 0;
      boost = 1;
      magnet = 0;
      bonusJumps = 0;
      cat = { x: aim, y: 55, vx: 0, vy: 40, r: 18, happy: 0, age: 0 };
      tone(460, 0.24, 0.046, 170);
    }
    function bounce(o) {
      const dx = cat.x - o.x,
        dy = cat.y - o.y,
        d = Math.hypot(dx, dy),
        sum = cat.r + o.r;
      if (d >= sum || d < 0.01) return;
      const nx = dx / d,
        ny = dy / d;
      cat.x = o.x + nx * sum;
      cat.y = o.y + ny * sum;
      const impact = nx * cat.vx + ny * cat.vy;
      if (impact >= 0) return;
      cat.vx -= (o.kick ? 1.94 : 1.61) * impact * nx;
      cat.vy -= (o.kick ? 1.94 : 1.61) * impact * ny;
      cat.vx += (o.speed || 0) * 45 + (Math.abs(cat.vx) < 22 ? (cat.x < 210 ? 35 : -35) : 0);
      if (o.kick) cat.vy = Math.min(cat.vy, -130);
      if (impact < -28) {
        o.flash = 0.16;
        tone(o.kick ? 760 : 330, 0.115, 0.041, o.kick ? 1080 : 278, 0, 'triangle');
      }
    }
    const game = {
      left: 4,
      feat: 0,
      down(x, y) {
        drag = true;
        if (cat && !used && y >= 300) start = {x:clamp(x,28,392),y:clamp(y,310,453)};
        move(x, y);
      },
      move,
      hover: move,
      up: drop,
      cancel() {
        start = draft = null;
        drag = false;
      },
      key(k) {
        if (cat && !used && (k === 'ArrowUp' || k === 'ArrowDown')) {
          const dx = k === 'ArrowUp' ? -144 : 144;
          start = {x:clamp(cat.x - dx / 2, dx < 0 ? 172 : 28, dx < 0 ? 392 : 248),y:389};
          drop(start.x + dx, 445);
          return;
        }
        if (k === 'ArrowRight' || k === 'ArrowLeft') {
          if (cat) drop(k === 'ArrowLeft' ? 0 : 420);
          else move(aim + (k === 'ArrowRight' ? 12 : -12));
        } else if (k === ' ' || k === 'Enter') drop(aim);
      },
      update(dt, t) {
        plate = 210 + Math.sin(t * (0.92 + 0.05 * l)) * 112;
        for (const o of [...pegs, ...wheels]) {
          if (o.flash > 0) o.flash -= dt;
          if (o.speed) o.a += dt * o.speed;
        }
        for (const f of food) {
          position(f);
          if (f.missing > 0) f.missing -= dt;
        }
        shine -= dt;
        reset -= dt;
        magnet -= dt;
        if (!cat) return;
        cat.age += dt;
        cat.happy -= dt;
        facing += cat.vx * dt * 0.003;
        cat.vy = clamp(cat.vy + dt * 552, -310, 470);
        cat.vx = clamp(cat.vx * 0.9994, -315, 315);
        cat.x += cat.vx * dt;
        cat.y += cat.vy * dt;
        const bound = 25 + cat.r;
        if (cat.x < bound || cat.x > 420 - bound) {
          cat.x = clamp(cat.x, bound, 420 - bound);
          cat.vx *= -0.84;
        }
        if (cat.y < 31) {
          cat.y = 31;
          cat.vy = 100;
        }
        for (const f of food)
          if (!(f.missing > 0) && Math.hypot(f.x - cat.x, f.y - cat.y) < cat.r + (magnet > 0 ? 42 : 15)) {
            f.missing = 3.75;
            cat.r = Math.min(33, cat.r + 1.7);
            if (f.kind === 'egg' && bonusJumps < 2) {
              boost = Math.min(2, boost + 1);
              bonusJumps++;
              tone(392, 0.3, 0.048, 1047);
              J.sparks(cat.x, cat.y - 12, 11);
            }
            if (f.kind === 'green') {
              magnet = 0.7;
              tone(660, 0.42, 0.038, 345);
            }
            cat.happy = 0.31;
            J.chime(caught++);
            game.feat = Math.max(game.feat, caught);
            add(10, f.x, f.y, f.kind === 'green' ? '#67ad69' : '#ff9564');
          }
        // A slow cat gets nudged free by the conveyor instead of wedging between hubs.
        if (cat.age > 5 && cat.age - dt <= 5) {
          cat.vx = cat.x < 210 ? -260 : 260;
          cat.vy = -122;
          J.sparks(cat.x, cat.y, 7);
        }
        if (cat.age < 8) for (const o of [...wheels, ...pegs]) bounce(o);
        else cat.vy = Math.max(180, cat.vy);
        deflect();
        if (cat.y > 477) {
          const good = Math.abs(cat.x - plate) < 55;
          if (good && caught) {
            add(10 * caught, plate, 466);
            shine = 0.67;
            J.chime(5);
            tone(1175, 0.35, 0.04, 1175, 0.12);
          } else tone(220, 0.22, 0.04, 122);
          cat = null;
          reset = 0.46;
          if (!game.left) J.end(0.87);
        }
      },
      paint(t) {
        shadow(210, 515, 166);
        box(9, 50, 402, 464, 30, '#cb8752', wood, 1.8);
        box(9, 42, 402, 463, 30, J.wash('#f7cc85', '#efb46e', 62, 484), wood, 1.8);
        box(24, 60, 372, 425, 16, '#ffefd3', wood, 2);
        for (let i = 0; i < 15; i++) line([27, 83 + i * 27, 393, 83 + i * 27], '#e3ad6826', 1);
        for (const x of [16, 404]) for (let i = 0; i < 8; i++) oval(x, 83 + i * 52, 2.1, 2.1, '#93553366');
        for (const w of wheels) {
          oval(w.x, w.y, 54, 54, null, '#edd6b3', 19);
          c.save();
          c.setLineDash([3, 9]);
          c.lineDashOffset = -w.a * 54;
          oval(w.x, w.y, 53, 53, null, '#c29a69', 1.5);
          c.restore();
          oval(w.x, w.y, w.r, w.r, w.flash > 0 ? '#ffd878' : '#c86044', wood, 2);
          oval(w.x, w.y, w.r - 5, w.r - 5, null, '#ffdc95', 1);
          for (let i = 0; i < 5; i++) {
            const a = w.a + (i * TAU) / 5;
            oval(w.x + 8 * Math.cos(a), w.y + 8 * Math.sin(a), 6, 4, '#ffe3ad', null, 0, a);
          }
          oval(w.x, w.y, 4, 4, '#edb555');
        }
        for (const f of food)
          if (!(f.missing > 0)) {
            shadow(f.x, f.y + 12, 16);
            if (f.kind) {
              special(f);
              continue;
            }
            sprite(f.id, f.x, f.y, 34 + (f.id === 10 ? 6 : 0), 0.1 * Math.sin(f.w.a));
          }
        for (const p of pegs) {
          oval(p.x, p.y, p.r, p.r, p.flash > 0 ? '#ffc862' : '#619987', '#6c6345');
          star(p.x, p.y, 8, '#fff2b2');
        }
        box(28, 466, 364, 26, 11, '#b37749', wood, 1.5);
        for (let x = 41; x < 390; x += 25) line([x, 473, x, 485], '#f6cb92', 2);
        oval(plate, 491, 54, 21, '#ce553b', wood);
        oval(plate, 486, 57, 22, shine > 0 ? '#ffe384' : '#fffcde', '#9e513a', 2);
        oval(plate, 486, 49, 17, null, '#e88562', 2);
        if (shine > 0) {
          star(plate + 51, 463, 9);
          star(plate - 50, 456, 12);
        }
        label('×2', plate, 486, 24, '#af4932');
        for (const x of [58, 362]) {
          line([x, 17, x, 52], wood, 2);
          box(x - 15, 32, 30, 37, 12, '#de7051', wood);
          for (let i = 0; i < 3; i++) line([x - 13, 42 + i * 8, x + 13, 42 + i * 8], '#f6ab7d', 1);
          box(x - 7, 68, 14, 5, 2, wood);
        }
        line([37, 17, 383, 17], wood, 3);
        if (cat) {
          if (magnet > 0) {
            const radius = cat.r + 42;
            oval(cat.x, cat.y, radius, radius, '#addf7244', '#548d6188', 1.8);
            for (let j = 0; j < 5; j++) {
              const a = t * 4 + (j * TAU) / 5;
              star(cat.x + radius * Math.cos(a), cat.y + radius * Math.sin(a), 6, '#6aac71');
            }
          }
          if (!used && !draft) {
            line([278,29,322,18], wood, 6);
            line([278,29,322,18], '#dc7250', 3);
            line([313,17,315,23], '#ffc960', 2);
          }
          const s = draft || stick;
          if (s) {
            c.save();
            c.translate(s.x, s.y);
            c.rotate(Math.atan2(s.dy, s.dx));
            const len = Math.hypot(s.dx,s.dy);
            c.globalAlpha = draft ? .79 : 1;
            line([0,0,len,0], '#813e2a', 12);
            line([0,0,len,0], '#d45e36', 8);
            line([3,-2,len-3,-2], '#f99d61', 2);
            for (const x of [6,12,len-12,len-6]) line([x,-4,x,4], '#ffe098', 2);
            c.restore();
          }
          if (boost && drag && !draft && cat.y < 447) {
            const k = guideX < cat.x ? -1 : 1;
            c.save();
            c.translate(cat.x, cat.y);
            c.scale(k, 1);
            c.setLineDash([4, 5]);
            line([0, 0, 25, -16, 46, -23, 61, -25], '#a45731', 2.6);
            c.setLineDash([]);
            line([53, -30, 63, -25, 55, -18], '#a45731', 3);
            c.restore();
          }
          sprite(
            cat.happy > 0 ? 9 : 8,
            cat.x,
            cat.y,
            cat.r * 2.32,
            clamp(cat.vx * 0.0016, -0.4, 0.4) + 0.08 * Math.sin(facing)
          );
          if (cat.y < 447)
            for (let j = 0; j < boost; j++) star(cat.x + (j - (boost - 1) / 2) * 17, cat.y - cat.r - 9, 8);
          if (caught > 0) {
            box(165, 23, 90, 29, 11, '#fff8df', wood);
            sprite(10, 188, 37, 27);
            label('×' + caught, 225, 38, 18);
          }
        } else if (game.left && reset <= 0) {
          c.save();
          c.setLineDash([3, 7]);
          line([aim, 76, aim, drag ? 169 : 123], '#b66f40', 2.3);
          c.restore();
          sprite(8, aim, 52 + Math.sin(t * 3) * 2, 64);
        }
      }
    };
    return game;
  }
  J.mount({
    stickers: [11, 10, 8, 9],
    art: [8, 9, 10],
    color: '#af4c31',
    legacyGold: (l) => 320 + Math.floor(l / 4) * 35,
    goals: (l) => [
      100,
      190 + Math.floor(l / 4) * 10,
      [320, 400, 415, 360, 415, 490, 440, 470, 420, 525, 530, 550][l]
    ],
    create
  });
})();
