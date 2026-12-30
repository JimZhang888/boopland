(() => {
  'use strict';
  const J = JoyPlay,
    { c, oval, box, line, star, wash, sprite, shadow, clamp, TAU, tone, add } = J;
  const outline = '#956344',
    stripe = '#ffffff96';
  const kinds = [
    { r: 10, need: 0 },
    { r: 15, need: 6 },
    { r: 20, need: 13 },
    { r: 27, need: 20 },
    { r: 36, need: 26 },
    { r: 56, need: 31 }
  ];
  const colors = ['#da7561', '#81ae99', '#e5a350', '#6598aa', '#b28da8'];
  function item(o, x = o.x, y = o.y, angle = o.angle, size = 1) {
    const { r, type, color } = o;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    if (type === 6) {
      box(-13, 7, 26, 7, 3, '#c57145', outline);
      line([-10, 8, -3, -13, 3, -13, 10, 8, -10, 8], outline, 1.6, '#ef8d47');
      line([-6, -2, 6, -2], '#fff6dc', 4);
    } else if (type === 7 || type === 8) {
      const half = type === 7 ? 23 : 37;
      for (const sign of [-1, 1]) {
        oval(sign * (half - 10), 12, 7, 7, '#685445', outline);
        oval(sign * (half - 10), 12, 3, 3, '#f6ce89');
      }
      box(-half, -13, half * 2, 23, 6, color, outline, 1.8);
      box(-half + 3, -19, half * 2 - 10, 17, 5, color, outline);
      for (let u = -half + 7; u <= half - 18; u += 14) box(u, -15, 11, 10, 2, '#fff5db', outline, 1);
      line([-half + 4, 2, half - 5, 2], '#fff6d5', 2);
      oval(half - 3, 3, 3, 3, '#ffe588', outline, 1);
    } else if (type === 9) {
      box(-41, -12, 82, 53, 5, '#f8d5a4', outline, 2);
      box(16, -39, 14, 27, 2, '#dd8450', outline);
      line([-50, -8, 0, -46, 50, -8, -50, -8], outline, 2, '#be6251');
      line([-33, -14, 0, -37, 32, -14], '#f3a878', 3);
      box(-10, 9, 20, 32, [9, 9, 0, 0], '#719681', outline);
      for (const sign of [-1, 1]) {
        box(25 * sign - 7, 5, 14, 17, 2, '#fff5ca', outline);
        line([25 * sign, 5, 25 * sign, 22], outline, 1);
      }
    } else if (type === 0) {
      oval(0, 1, r, r, '#bd8c65', outline);
      oval(0, -1, r, r, color, outline, 1);
      oval(0, -1, r - 3, r - 3, null, stripe, 1);
      for (let a of [-1, 1]) for (let b of [-1, 1]) oval(a * 2.5, -1 + b * 2.5, 1.4, 1.4, '#6e503d');
    } else if (type === 1) {
      c.beginPath();
      c.moveTo(9, 7);
      c.bezierCurveTo(22, 2, 13, 21, 24, 12);
      c.strokeStyle = color;
      c.lineWidth = 2.5;
      c.stroke();
      oval(0, 0, r, r, color, outline, 1.4);
      c.save();
      c.clip();
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.moveTo(-18, -4 + i * 4);
        c.quadraticCurveTo(-3, 17 + i * 4, 18, -4 + i * 4);
        c.lineWidth = 1.2;
        c.strokeStyle = stripe;
        c.stroke();
      }
      for (let i = 0; i < 4; i++) line([-20, 9 + i * 4, 6 + i * 4, -18], stripe, 1.3);
      c.restore();
    } else if (type === 2) {
      line([-11, 0, -23, -10, -23, 10, -11, 1], outline, 1.4, color);
      oval(3, 0, 17, 12, color, outline, 1.5);
      oval(11, -3, 2, 2, '#604431');
      line([3, -10, 0, 0, 3, 10], stripe, 2);
      c.setLineDash([2, 3]);
      line([-8, 5, 4, 5, 13, 5], stripe);
      c.setLineDash([]);
    } else if (type === 3) {
      box(-23, -20, 46, 43, 4, '#c18752', outline);
      box(-23, -15, 46, 37, 3, '#edb976', outline);
      box(-24, -23, 48, 12, 3, '#ffda99', outline);
      box(-6, -22, 12, 23, 1, '#fff3cc');
      line([-6, 0, -6, -22, 6, -22, 6, 0], '#c2975b', 1);
      oval(0, 13, 5, 3, outline);
      for (const x of [-5, 0, 5]) oval(x, x ? 8 : 6.5, 1.7, 2, outline);
    } else if (type === 4) {
      box(-28, -27, 56, 57, 18, '#b67d46', outline, 2);
      box(-31, -29, 62, 56, 16, color, outline, 1.7);
      c.setLineDash([3, 4]);
      box(-26, -24, 52, 46, 13, null, stripe, 1.5);
      c.setLineDash([]);
      for (const x of [-11, 11])
        for (const y of [-9, 9]) {
          oval(x, y, 3, 3, '#60332055');
          oval(x, y + 2, 1, 1, stripe);
        }
    } else {
      for (const x of [-41, 41]) box(x - 6, 30, 12, 11, 3, '#ae7443', outline);
      box(-55, -39, 110, 73, 18, color, outline, 2);
      line([-44, -30, 44, -30], stripe, 2);
      box(-47, -7, 94, 34, 10, '#fff2ce', outline);
      for (let i = -1; i < 2; i++) {
        box(i * 29 - 14, -9, 28, 36, 5, '#f8cf92', outline, 1);
        line([i * 29 - 9, -2, i * 29 + 9, -2], stripe);
        oval(i * 29, -22, 2.8, 2.8, '#65302266');
      }
      for (const x of [-52, 52]) box(x - 8, -11, 16, 43, 7, color, outline, 1.5);
    }
    c.restore();
  }
  function create(l, random) {
    const things = [],
      stuck = [],
      trail = [];
    const [rug, binding] = [
      ['#fff2d8', '#cb9661'],
      ['#e6efdb', '#819873'],
      ['#f9e1cd', '#c4866f'],
      ['#e2ecea', '#7e9b9e']
    ][Math.floor(l / 3)];
    const ball = { x: 210, y: 291, r: 19, angle: 0, vx: 0, vy: 0 };
    const thread = [], spool = 930;
    let drafting = false, hold = 0, length = 0;
    function unwind() {
      drafting = false;
      length = hold = 0;
      thread.length = 0;
    }
    function trace(x, y) {
      const a = thread.at(-1) || ball;
      const pad = .74 * ball.r;
      const dx = clamp(x, 22 + pad, 398 - pad) - a.x, dy = clamp(y, 45 + pad, 494 - pad) - a.y;
      const d = Math.hypot(dx, dy);
      if (d < 15 || length >= spool) return;
      const step = Math.min(d, spool - length);
      thread.push({ x: a.x + dx * step / d, y: a.y + dy * step / d });
      length += step;
    }
    function prepare() {
      unwind();
      game.started = true;
      target = null;
      drafting = true;
      ball.vx = ball.vy = 0;
      tone(625, 0.14, 0.04, 840);
    }
    let target = null,
      combo = 0,
      quiet = 0,
      comboShow = 0,
      happy = 0,
      done = false;
    // Each room has more items of the current size than needed to reach the next size.
    const counts = [
      [11, 8, 6, 4, 2, 1],
      [10, 9, 7, 3, 2, 1],
      [8, 9, 8, 4, 2, 1],
      [8, 8, 7, 5, 3, 1]
    ][Math.floor(l / 3)];
    for (let type = 5; type >= 0; type--)
      for (let i = 0; i < counts[type]; i++) {
        const { r, need } = kinds[type];
        let choice = null,
          best = -Infinity;
        for (let k = 0; k < 90; k++) {
          const x = 30 + r + random() * (360 - 2 * r),
            y = 50 + r + random() * (438 - 2 * r);
          const d = Math.min(
            Math.hypot(x - 210, y - 291) - 45,
            ...things.map((o) => Math.hypot(x - o.x, y - o.y) - o.r)
          );
          if (d > best) {
            choice = { x, y };
            best = d;
          }
          if (d >= r + 13) break;
        }
        things.push({
          ...choice,
          r,
          need,
          type,
          angle: (random() - 0.5) * (type >= 4 ? 0.34 : 1.8),
          color: colors[(i + l + type) % 5],
          wobble: 0
        });
      }
    let street = false,
      zoom = 0,
      drift = 0;
    // Keep the classic room's score. A second scale opens after the sofa.
    function openStreet() {
      street = true;
      target = null;
      drift = 0;
      quiet = 0;
      trail.length = 0;
      ball.x = 210;
      ball.y = 270;
      ball.vx = ball.vy = 0;
      ball.r = 23;
      for (let k = 0; k < 16; k++) {
        const [type, r, need] =
          k === 15 ? [9, 52, 47] : k >= 13 ? [8, 35, 43] : k >= 8 ? [7, 24, 38] : [6, 14, 32];
        const slot = (k * [3, 5, 7, 9][l % 4] + l + 5) % 16;
        const x = 71 + (slot % 4) * 92,
          y = 94 + Math.floor(slot / 4) * 111;
        things.push({
          x,
          y,
          base: x,
          need,
          type,
          r,
          color: colors[(k + l) % 5],
          angle: 0,
          phase: random() * TAU,
          wobble: 0
        });
      }
      J.sparks(210, 270, 21);
      tone(280, 0.52, 0.055, 880);
    }
    function aim(x, y) {
      target = { x, y };
      game.started = true;
    }
    function eat(o) {
      const a = Math.atan2(o.y - ball.y, o.x - ball.x) - ball.angle;
      stuck.push({ ...o, a });
      if (o.type === 1 && !o.pulling) {
        const mate = things.find((b) => b.type === 1 && b.color === o.color && !b.pulling);
        if (mate) {
          mate.pulling = 0.48;
          mate.fromX = mate.x;
          mate.fromY = mate.y;
          tone(410, 0.32, 0.04, 1020);
        }
      }
      game.left--;
      combo = quiet < 0.86 ? combo + 1 : 1;
      quiet = 0;
      game.feat = Math.max(combo, game.feat);
      const bonus = combo >= 4 ? (street ? 2 : 5) : 0;
      add((street ? 2 : 10) + bonus, o.x, o.y, o.color);
      J.chime((combo - 1) % 7);
      if (combo >= 4) comboShow = 0.68;
      if (kinds.some((k) => k.need === stuck.length)) {
        happy = 1.3;
        J.sparks(ball.x, ball.y, 17);
        tone(540, 0.4, 0.05, 1000);
      }
      if (o.type === 5) {
        unwind();
        zoom = 0.86;
        target = null;
        tone(520, 0.7, 0.048, 156);
      }
      if (!game.left) {
        done = true;
        happy = 2;
        J.end(1.34);
      }
    }
    const game = {
      staticStart: true,
      left: 48,
      feat: 0,
      down(x, y) {
        unwind();
        aim(x, y);
        if (Math.hypot(ball.x - x, ball.y - y) < ball.r + 10 && zoom <= 0) {
          hold = 0.26;
          target = null;
        }
      },
      move(x, y) {
        if (drafting) trace(x, y);
        else if (hold <= 0 || Math.hypot(ball.x - x, ball.y - y) > ball.r + 12) {
          hold = 0;
          aim(x, y);
        }
      },
      up(x, y) {
        if (drafting) {
          trace(x, y);
          drafting = false;
        } else aim(x, y);
        hold = 0;
      },
      cancel() {
        unwind();
        target = null;
      },
      key(k) {
        const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
        if ((k === ' ' || k === 'Enter') && zoom <= 0) {
          if (drafting) drafting = false;
          else prepare();
        } else if (dir) {
          const p = drafting && thread.at(-1) || ball;
          if (drafting) trace(p.x + dir[0] * 73, p.y + dir[1] * 73);
          else { unwind(); aim(ball.x + dir[0] * 73, ball.y + dir[1] * 73); }
        }
      },
      update(dt) {
        quiet += dt;
        happy -= dt;
        comboShow -= dt;
        if (zoom > 0) {
          zoom -= dt;
          ball.r = 22 + Math.max(0, zoom) * 52;
          ball.x += (210 - ball.x) * dt * 5;
          ball.y += (270 - ball.y) * dt * 5;
          if (zoom <= 0) openStreet();
          return;
        }
        if (street) {
          drift += dt;
          for (const o of things)
            if (o.type === 7 || o.type === 8) {
              o.x = o.base + Math.sin(drift * (1.15 + l * 0.065) + o.phase) * (o.type === 8 ? 9 : 17);
            }
        }
        const radius = street ? 23 + (stuck.length - 32) * 3.1 : 19 + stuck.length * 1.52;
        ball.r += (radius - ball.r) * dt * 8;
        // Reaching a wall also ends the roll when the finger is beyond the ball’s travel limit.
        const pad = 0.74 * ball.r;
        if (hold > 0 && (hold -= dt) <= 0) prepare();
        const rolling = !drafting && thread.length > 0;
        if (rolling) target = thread[0];
        const dx = target ? clamp(target.x, 22 + pad, 398 - pad) - ball.x : 0,
          dy = target ? clamp(target.y, 45 + pad, 494 - pad) - ball.y : 0,
          d = Math.hypot(dx, dy);
        const speed = rolling ? Math.min(485, d / dt) : Math.min(290 + stuck.length * 2, d * 11);
        const u = d ? speed / d : 0;
        ball.vx += (dx * u - ball.vx) * dt * 19;
        ball.vy += (dy * u - ball.vy) * dt * 19;
        if (rolling) {
          ball.vx = dx * u;
          ball.vy = dy * u;
          if (d <= speed * dt + 0.01) {
            thread.shift();
            target = null;
          }
        }
        const old = ball.x;
        ball.x = clamp(ball.x + ball.vx * dt, 22 + pad, 398 - pad);
        ball.y = clamp(ball.y + ball.vy * dt, 45 + pad, 494 - pad);
        ball.angle += (ball.x - old + ball.vy * dt * 0.6) / ball.r;
        // Land on the marked end of a route. Only free rolling keeps momentum.
        if (rolling && !thread.length) ball.vx = ball.vy = 0;
        if (speed < 20) ball.angle -= Math.sin(ball.angle) * dt * 6;
        if (target && d < 3) target = null;
        for (let i = trail.length - 1; i >= 0; i--) if ((trail[i].life -= dt) < 0) trail.splice(i, 1);
        if (!done && speed > 80 && (trail.length === 0 || trail.at(-1).life < 0.33))
          trail.push({ x: ball.x, y: ball.y, life: 0.4 });
        for (let i = things.length - 1; i >= 0; i--) {
          const o = things[i];
          if (o.pulling) {
            o.pulling = Math.max(0, o.pulling - dt);
            const u = o.pulling / 0.48;
            o.x = ball.x * (1 - u) + o.fromX * u;
            o.y = ball.y * (1 - u) + o.fromY * u;
            o.angle += dt * 10;
          }
          const x = o.x - ball.x,
            y = o.y - ball.y,
            r = Math.hypot(x, y);
          o.wobble -= dt;
          if (r >= ball.r + o.r * 0.8) continue;
          if (stuck.length >= o.need) {
            things.splice(i, 1);
            eat(o);
          } else if (o.wobble < -0.36) {
            o.wobble = 0.36;
            tone(137, 0.18, 0.025, 87);
          }
        }
      },
      paint(t) {
        shadow(210, 505, 174);
        box(10, 24, 400, 484, 38, '#daaa70', outline, 1.8);
        box(10, 19, 400, 483, 35, wash('#f3d39e', '#ffeaca', 20, 490), outline, 1.6);
        c.save();
        c.clip();
        for (let i = 0; i < 10; i++) {
          const y = 30 + i * 55;
          line([11, y, 411, y], '#b276422b', 1.8);
          line([((i * 139) % 290) + 53, y, ((i * 139) % 290) + 53, y + 55], '#aa693531', 1.3);
          for (let j = 0; j < 3; j++) line([39 + j * 153, y + 18, 84 + j * 153, y + 17], '#a8713b21', 1);
        }
        box(33, 45, 354, 436, 52, street ? '#e8eed4' : rug, binding, 2);
        box(40, 52, 340, 422, 46, null, binding, 1);
        c.setLineDash([4, 5]);
        box(46, 58, 328, 410, 41, null, '#deb58b', 1);
        c.setLineDash([]);
        for (let i = 0; i < 7; i++)
          for (let j = 0; j < 8; j++) oval(72 + 46 * i, 91 + j * 49, 2, 2, '#caa26e40');
        if (street) {
          // A printed road mat. Crossings sit between the four lanes of pickups.
          for (let row = 0; row < 4; row++) {
            const y = 94 + row * 111;
            const crossing = (row + l) % 2 ? 302 : 118;
            box(36, y - 29, 348, 58, 19, '#b7bbb1', '#fff8dc', 2);
            c.setLineDash([16, 10]);
            line([43, y, 377, y], '#fffbea', 3);
            c.setLineDash([]);
            box(crossing - 13, y - 24, 26, 48, 1, '#b7bbb1');
            for (let d = -20; d <= 20; d += 8) {
              line([crossing - 9, y + d, crossing + 9, y + d], '#fffbea', 4);
            }
            if (row === 3) break;
            for (const x of [118, 210, 302]) {
              const mid = y + 56;
              if (x === 210) {
                for (const dir of [-1, 1])
                  line(
                    [x - 9 + dir * 21, mid - 3, x + dir * 21, mid + 2, x + 9 + dir * 21, mid - 3],
                    '#afc5a1',
                    3
                  );
              } else {
                line([x - 22, mid + 6, x + 22, mid + 6], '#94b188', 2);
                for (const dx of [-11, 6]) {
                  const height = dx < 0 ? 12 : 8;
                  oval(x + dx, mid - height + 4, height, height, '#b8d09e', '#94b188', 1.2);
                  line([x + dx, mid + 5, x + dx, mid - height + 1], '#91ad83', 2);
                }
              }
            }
          }
        }
        if (!street && stuck.length >= 6) {
          for (const o of things) {
            if (o.type !== 1) continue;
            const end = o.pulling
              ? ball
              : things.find((p) => p.type === 1 && p !== o && p.color === o.color && p.x > o.x);
            if (!end) continue;
            c.save();
            c.lineWidth = o.pulling ? 3.5 : 1.7;
            c.globalAlpha = o.pulling ? 1 : 0.56;
            c.strokeStyle = o.color;
            if (!o.pulling) c.setLineDash([5, 5]);
            c.beginPath();
            c.moveTo(o.x, o.y);
            c.quadraticCurveTo((o.x + end.x) * 0.5, (o.y + end.y) * 0.5 + (o.pulling ? 8 : 30), end.x, end.y);
            c.stroke();
            c.restore();
          }
        }
        for (const o of things) {
          const ok = stuck.length >= o.need;
          shadow(o.x, o.y + o.r * 0.78, o.r * 0.97);
          if (ok) {
            oval(o.x, o.y, o.r + 5, o.r + 5, '#fffef5', '#fffef5', 5);
            oval(o.x, o.y, o.r + 6, o.r + 6, null, '#e6b364', 1.2);
            star(o.x + o.r * 0.75, o.y - o.r * 0.91, 4.6 + Math.sin(t * 4 + o.x) * 1.5, '#db972c');
          } else c.globalAlpha = 0.66;
          item(o, o.x, o.y, o.angle + (o.wobble > 0 ? 0.11 * Math.sin(o.wobble * 34) : 0));
          c.globalAlpha = 1;
          if (o.wobble > 0 && !ok) {
            box(o.x - 21, o.y - o.r - 8, 42, 18, 8, '#fffdfa', outline);
            J.label('+' + (o.need - stuck.length), o.x, o.y - o.r + 1, 14);
          }
        }
        for (const p of trail) oval(p.x, p.y, ball.r * p.life * 1.8, ball.r * p.life * 1.8, '#f4ae5422');
        if (hold > 0) {
          c.save();
          c.beginPath();
          c.arc(ball.x, ball.y, ball.r + 10, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - hold / .26));
          c.lineWidth = 5;
          c.strokeStyle = '#c68423';
          c.stroke();
          c.restore();
        }
        if (drafting || thread.length) {
          let from = ball;
          for (const p of thread) {
            line([from.x, from.y, p.x, p.y], '#fff8d8', 7);
            line([from.x, from.y, p.x, p.y], '#a74b2b', 3);
            from = p;
          }
          if (drafting) {
            oval(ball.x, ball.y, ball.r + 10, ball.r + 10, null, '#c68423', 5);
            box(111, 27, 198, 10, 5, '#fff9ec', outline, 1);
            box(113, 29, Math.max(1, 194 * (1 - length / spool)), 6, 3, '#bd652e');
          }
          if (thread.length) star(from.x, from.y, 13, '#e9952b');
        }
        if (target && !thread.length) {
          c.setLineDash([3, 6]);
          line([ball.x, ball.y, target.x, target.y], '#bc733ca6', 2);
          c.setLineDash([]);
          oval(target.x, target.y, 9, 9, null, '#ab613b', 2);
        }
        shadow(ball.x, ball.y + ball.r, ball.r * 1.15);
        for (const o of stuck.slice(street ? Math.max(31, stuck.length - 8) : -8)) {
          const a = o.a + ball.angle,
            d = ball.r * 0.89;
          item(
            o,
            ball.x + d * Math.cos(a),
            ball.y + d * Math.sin(a),
            a + o.angle,
            Math.min(1, (ball.r * 0.58) / o.r)
          );
        }
        sprite(12, ball.x, ball.y, ball.r * 2.29, ball.angle);
        if (zoom > 0) {
          star(126, 240, 14);
          star(302, 257, 20);
          star(283, 330, 9);
        }
        if (comboShow > 0)
          J.label('×' + combo, clamp(ball.x, 43, 360), Math.max(44, ball.y - ball.r - 22), 20, '#965026');
        c.restore();
        sprite(13, 328, 481 + Math.sin(t * 3) * 2 - (happy > 0 ? Math.sin(happy * 9) * 6 : 0), 95);
        if (happy > 0) {
          star(272, 456, 9);
          star(292, 441, 6);
        }
      }
    };
    return game;
  }
  J.mount({
    stickers: [12, 3, 13, 8],
    art: [12, 13, 12],
    color: '#9e5431',
    legacyGold: (l) => 390 + 5 * Math.floor(l / 2),
    goals: (l) => [160, 320, 400 + 5 * l],
    create
  });
})();
