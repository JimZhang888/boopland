(() => {
  'use strict';
  const J = JoyPlay,
    { c, oval, line, box, sprite, shadow, star, clamp, TAU, add, tone } = J;
  const cx = 210,
    cy = 234,
    pan = 173,
    ink = '#93512c';
  function kernel(o, t) {
    c.save();
    c.translate(o.x, o.y);
    c.rotate(o.angle + (o.heat > 0 ? 0.26 * Math.sin(70 * o.heat) : 0));
    if (o.pepper) {
      c.rotate(-o.angle + o.axis);
      c.beginPath();
      c.moveTo(-15, -6);
      c.bezierCurveTo(-2, -13, 5, 5, 18, 0);
      c.bezierCurveTo(13, 14, -21, 9, -15, -6);
      c.fillStyle = '#cb5341';
      c.fill();
      c.strokeStyle = ink;
      c.lineWidth = 1.5;
      c.stroke();
      line([-16, -10, -12, -6, -11, 0], '#53794e', 4);
      line([-8, -4, -1, -1], '#ffc294', 2);
      for (const sign of [-1, 1]) line([15 * sign, -5, 21 * sign, 0, 15 * sign, 5], '#fff4b9', 2.5);
    } else if (o.butter) {
      c.rotate(Math.sin(o.x + t) * 0.16);
      box(-17, -11, 34, 28, 6, '#e29d3b', ink);
      box(-17, -16, 34, 26, 6, '#ffdf68', '#a5612f', 1.6);
      line([-12, 2, -12, -10, 9, -10], '#fff7b6', 3);
      star(0, -2, 8, '#fffdf1');
    } else {
      c.beginPath();
      c.moveTo(-2, 16);
      c.bezierCurveTo(-8, 14, -18, -2, -12, -11);
      c.bezierCurveTo(-7, -17, 9, -16, 13, -8);
      c.bezierCurveTo(17, 1, 6, 16, -2, 16);
      c.fillStyle = J.wash('#ffe481', o.hot ? '#eb763b' : '#f4a32a', -13, 11);
      c.fill();
      c.lineWidth = 1.4;
      c.strokeStyle = ink;
      c.stroke();
      oval(-5, -10, 5, 2, '#fff6b4', null, 0, -0.35);
      oval(-1, 11, 4, 3, '#ffe0a1');
      for (const x of [-5, 5]) oval(x, -1, 1.55, 2.1, '#723c23');
      c.beginPath();
      c.arc(0, 0, 2.2, 0, Math.PI);
      c.lineWidth = 1.15;
      c.stroke();
    }
    c.restore();
  }
  function create(l, rnd, daily = false) {
    const grains = [],
      flying = [],
      jar = [],
      rings = [],
      beams = [];
    let touch = null,
      swipe = null;
    let precise = false, deflected = false, steer = null;
    // Only a hot, moving piece can transfer heat. Freeze the whole pan
    // together so choosing a direction never changes the collision clock.
    const hot = p => p.energy > 0 && p.t + .02 < p.travel;
    function pick(x, y) {
      let dist = Infinity, selected;
      for (const p of flying) {
        if (!hot(p)) continue;
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < dist) { dist = d; selected = p; }
      }
      return selected;
    }
    function hold(x, y, key = false) {
      steer = { x, y, key, p: deflected ? null : pick(x, y), angle: null };
    }
    function direct(p, angle) {
      const speed = Math.hypot(p.vx, p.vy);
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
    }
    function turn() {
      if (steer.p && steer.angle != null && !deflected) {
        direct(steer.p, steer.angle);
        deflected = true;
      }
      steer = null;
    }
    function bounce(p, dt) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const dx = p.x - cx,
        dy = p.y - cy,
        d = Math.hypot(dx, dy),
        v = (dx * p.vx + dy * p.vy) / d;
      if (d > pan - 11 && v > 0) {
        p.vx -= (2 * v * dx) / d;
        p.vy -= (2 * v * dy) / d;
      }
    }
    function forecast() {
      const p = { ...steer.p };
      if (steer.angle != null) direct(p, steer.angle);
      const path = [p.x, p.y];
      // Stop at the first impact. Later motion depends on the rest of
      // the chain and must not consume randomness while aiming.
      for (let t = p.t + 1 / 120; t < p.travel; t += 1 / 120) {
        bounce(p, 1 / 120);
        path.push(p.x, p.y);
        if (grains.some(b => !b.heat && Math.hypot(b.x - p.x, b.y - p.y) < 28)) break;
      }
      line(path, '#703b2a', 6);
      line(path, '#fff6a2', 3);
      oval(p.x, p.y, 6, 6, '#fff4b5', ink, 2);
    }
    let combo = 0,
      rest = 0,
      aim = null,
      busy = false,
      done = false,
      beat = 0;
    const amount = 45 + l,
      offset = rnd() * TAU;
    // Twelve pans alternate spirals, rings and staggered rows. Butter moves between batches.
    const flavors = [
      ['#b76839', '#f8b961'],
      ['#9a6336', '#ebbc79'],
      ['#b35941', '#f4a567'],
      ['#805347', '#e5a075']
    ];
    const butter = [
      [7, 23, 34],
      [3, 20, 38],
      [5, 14, 31],
      [12, 21, 41]
    ][Math.floor(l / 3)];
    const sites = [];
    if (l % 3 === 1) {
      let start = 0;
      for (const [radius, count] of [
        [0, 1],
        [44, 7],
        [85, 12],
        [124, 17],
        [160, amount - 37]
      ]) {
        for (let k = 0; k < count; k++) {
          const a = offset + (k * TAU) / count + start * 0.32;
          sites.push([Math.cos(a) * radius, Math.sin(a) * radius]);
        }
        start += count;
      }
    } else if (l % 3 === 2) {
      for (let row = -4; row <= 4; row++)
        for (let col = -4; col <= 4; col++) {
          const x = (col + (Math.abs(row) % 2) * 0.5) * 40,
            y = row * 35;
          if (Math.hypot(x, y) < 165) sites.push([x, y]);
        }
      sites.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    } else
      for (let i = 0; i < amount; i++) {
        const d = Math.sqrt((i + 0.4) / amount) * (pan - 10),
          a = i * 2.399963 + offset;
        sites.push([Math.cos(a) * d, Math.sin(a) * d]);
      }
    for (let i = 0; i < amount; i++) {
      const [x, y] = sites[i];
      grains.push({
        x: cx + x,
        y: cy + y,
        angle: rnd() * 1.7 - 0.85,
        hot: i % 4 === 0,
        butter: butter.includes(i),
        heat: 0
      });
    }
    // The line of heat can be rotated by dragging on a pepper.
    const peppers = grains.filter((o) => !o.butter);
    for (const k of [0, 1, ...(l > 5 ? [2] : [])]) {
      const o = peppers[[12, 26, 39][k]];
      o.pepper = true;
      o.axis = daily ? rnd() * Math.PI : (((l + k * 2) % 4) * Math.PI) / 4;
    }
    function inBeam(o, b) {
      return Math.abs((b.x - o.x) * Math.sin(o.axis) - (b.y - o.y) * Math.cos(o.axis)) < 19;
    }
    function nearest(x, y) {
      let best,
        dist = Infinity;
      for (const o of grains) {
        const d = Math.hypot(o.x - x, o.y - y);
        if (d < dist) {
          dist = d;
          best = o;
        }
      }
      return best;
    }
    function light(o, dx, dy, energy, delay) {
      if (o.heat > 0) return;
      o.heat = delay;
      o.a = Math.atan2(dy, dx);
      o.energy = energy;
    }
    function pointPepper(x, y) {
      // Pressing the tip or stem is still a tap. A deliberate swipe sets the line.
      const drag = Math.hypot(x - swipe.x, y - swipe.y) > 10;
      touch.axis = drag ? Math.atan2(y - touch.y, x - touch.x) : swipe.axis;
    }
    function targets(pepper) {
      return grains.filter(o => o.butter && inBeam(pepper, o));
    }
    function tap(x, y) {
      if (steer) {
        game.move(x, y);
        turn();
        return;
      }
      if (touch) {
        pointPepper(x, y);
        // Only the initial shot can earn the precision bonus.
        for (const butter of targets(touch)) butter.direct = true;
        x = touch.x;
        y = touch.y;
        touch = swipe = null;
      }
      aim = null;
      if (busy || done || !grains.length || Math.hypot(x - cx, y - cy) > pan + 32) return;
      game.started = true;
      game.left--;
      busy = true;
      rest = 0;
      combo = 0;
      deflected = false;
      const start = nearest(x, y);
      if (start.butter && Math.hypot(x - start.x, y - start.y) < 20) start.direct = true;
      precise = grains.some(o => o.direct);
      light(start, cx - start.x, cy - start.y, 3, 0.1);
      for (const o of grains) if (Math.hypot(o.x - x, o.y - y) < 52) light(o, o.x - x, o.y - y, 2, 0.18);
      rings.push({ x, y, t: 0, r: 53 });
      tone(185, 0.21, 0.04, 660);
    }
    function pop(o) {
      combo++;
      game.feat = Math.max(game.feat, combo);
      beat = 0.22;
      const value = (o.butter ? 5 : combo % 5 === 0 ? 3 : 1)
        + (o.direct ? 7 : 0) + (precise && combo % 15 === 0 ? 2 : 0);
      add(value, o.x, o.y, '#ffe164', combo < 5 || value > 1);
      const f = 205 + (combo % 11) * 39 + rnd() * 60;
      tone(f, 0.083, 0.06, f * 2.8);
      if (combo % 5 === 0) J.chime((combo / 5) % 8);
      if (o.butter) {
        rings.push({ x: o.x, y: o.y, t: 0, r: 96 });
        for (const b of grains)
          if (Math.hypot(o.x - b.x, o.y - b.y) < 96) light(b, b.x - o.x, b.y - o.y, 1, 0.14 + rnd() * 0.07);
      }
      if (o.pepper) {
        beams.push({ x: o.x, y: o.y, axis: o.axis, t: 0 });
        for (const b of grains)
          if (inBeam(o, b)) {
            light(b, b.x - o.x, b.y - o.y, 1, 0.095 + Math.hypot(b.x - o.x, b.y - o.y) / 925);
          }
        tone(245, 0.2, 0.049, 960);
      }
      const a = o.a + (rnd() - 0.5) * 1.5;
      flying.push({
        x: o.x,
        y: o.y,
        vx: Math.cos(a) * 347,
        vy: Math.sin(a) * 347,
        t: 0,
        angle: a,
        energy: o.energy,
        travel: o.energy > 0 ? 0.29 : 0.13
      });
    }
    const game = {
      staticStart: true,
      left: 6,
      feat: 0,
      down(x, y) {
        if (done) return;
        if (busy) { hold(x, y); return; }
        touch = grains.find((o) => o.pepper && Math.hypot(o.x - x, o.y - y) < 24);
        if (touch) swipe = { x, y, axis: touch.axis };
        this.move(x, y);
      },
      move(x, y) {
        if (steer) {
          steer.angle = Math.hypot(x - steer.x, y - steer.y) < 12 ? null :
            Math.atan2(y - steer.y, x - steer.x);
          return;
        }
        if (busy) return;
        if (touch) {
          pointPepper(x, y);
          aim = touch;
        } else aim = { x, y };
      },
      cancel() {
        if (touch) touch.axis = swipe.axis;
        steer = touch = aim = swipe = null;
      },
      up: tap,
      key(k) {
        if (busy) {
          if (deflected) return;
          if (!steer) {
            if (k === ' ' || k === 'Enter') hold(cx, cy, true);
          } else if (k === ' ' || k === 'Enter') {
            turn();
          } else if (steer.p && (k === 'ArrowUp' || k === 'ArrowDown')) {
            const options = flying.filter(hot), i = options.indexOf(steer.p);
            steer.p = options[(i + (k === 'ArrowUp' ? 1 : -1) + options.length) % options.length];
            steer.angle = null;
          } else if (steer.p) {
            steer.angle = (steer.angle ?? Math.atan2(steer.p.vy, steer.p.vx)) +
              (k === 'ArrowLeft' ? -1 : 1) * Math.PI / 18;
          }
          return;
        }
        const { x, y } = aim || { x: cx, y: cy };
        if (k === ' ' || k === 'Enter') tap(x, y);
        else
          this.move(
            clamp(x + ({ ArrowLeft: -16, ArrowRight: 16 }[k] || 0), 36, 384),
            clamp(y + ({ ArrowUp: -16, ArrowDown: 16 }[k] || 0), 60, 408)
          );
      },
      update(dt) {
        if (steer && !deflected) {
          steer.p ||= pick(steer.x, steer.y);
          if (steer.p) return;
        }
        beat -= dt;
        for (let i = beams.length - 1; i >= 0; i--) if ((beams[i].t += dt) > 0.47) beams.splice(i, 1);
        for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 0.39) rings.splice(i, 1);
        for (let i = grains.length - 1; i >= 0; i--) {
          const o = grains[i];
          if (o.heat > 0 && (o.heat -= dt) <= 0) {
            grains.splice(i, 1);
            pop(o);
          }
        }
        for (let i = flying.length - 1; i >= 0; i--) {
          const p = flying[i];
          p.t += dt;
          p.angle += dt * 5;
          if (p.t < p.travel) {
            bounce(p, dt);
            if (p.energy > 0)
              for (const b of grains) {
                if (!b.heat && Math.hypot(b.x - p.x, b.y - p.y) < 28) {
                  light(b, b.x - p.x, b.y - p.y, p.energy - 1, 0.11 + rnd() * 0.06);
                  p.energy--;
                  p.vx *= 0.85;
                  p.vy *= 0.85;
                  if (!p.energy) break;
                }
              }
          } else if (p.t > p.travel + 0.42) {
            jar.push(p);
            flying.splice(i, 1);
          }
        }
        if (busy && !flying.length && !grains.some((o) => o.heat > 0)) {
          if (steer?.key) steer = null;
          if (!game.left || !grains.length) {
            done = true;
            busy = false;
            if (!grains.length && game.left) add(game.left * 4, 210, 407);
            J.end(0.72);
          } else {
            busy = false;
            rest = 1;
          }
        }
        rest -= dt;
      },
      paint(t) {
        shadow(210, 473, 160);
        for (const x of [27, 393]) {
          box(x - 22, 190, 44, 85, 21, '#b84e33', '#83452b', 2);
          box(x - 14, 199, 28, 67, 14, '#ffebc6', '#83452b', 2);
        }
        oval(cx, cy + 9, 193, 193, '#b75234', '#91492f', 2);
        oval(cx, cy, 193, 193, J.wash('#ffa06b', '#ea6b42', 61, 420), ink, 2);
        oval(cx, cy, 188, 188, null, '#ffc79a', 2);
        oval(cx, cy, 179, 179, '#975235', ink, 2);
        oval(cx, cy + 3, 175, 174, J.wash(...flavors[Math.floor(l / 3)], 75, 370), '#ffcf91', 1);
        oval(cx, cy + 9, 163, 162, '#ffdc8e55', '#ffde8a66');
        for (let i = 0; i < 23; i++) {
          const a = i * 2.4,
            d = 28 + ((i * 67) % 124);
          oval(
            cx + d * Math.cos(a),
            cy + d * Math.sin(a),
            2.5 + Math.sin(i + t),
            2.5 + Math.sin(i + t),
            null,
            '#fff9c480',
            1.3
          );
        }
        c.save();
        oval(cx, cy, pan, pan);
        c.clip();
        for (const p of touch ? [touch] : beams) {
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.axis);
          const w = touch ? 365 : Math.min(360, p.t * 1110);
          c.globalAlpha = touch ? 1 : Math.max(0, 1 - p.t / 0.47);
          line([-w, 0, w, 0], touch ? '#fff0ad77' : '#ff6a45b0', 38);
          line([-w, 0, w, 0], '#fff8d4', 2);
          c.restore();
        }
        c.restore();
        for (const o of grains) {
          if (touch && inBeam(touch, o)) oval(o.x, o.y, 19, 19, '#ffec9280', '#fff4bd', 2);
          oval(o.x, o.y + 8, 15, 11, '#83331e38');
          if (o.heat > 0) oval(o.x, o.y, 19, 19, '#ffdf64aa', '#fff8bf', 2);
          kernel(o, t);
        }
        if (touch) for (const butter of targets(touch)) {
          star(butter.x, butter.y - 24, 11, '#fffcd0');
          J.label('+7', butter.x, butter.y, 16, ink);
        }
        if (aim && Math.hypot(aim.x - cx, aim.y - cy) < pan + 32) {
          oval(aim.x, aim.y, 52, 52, '#fff3ba52', '#fffde2', 2.5);
        }
        for (const w of rings)
          oval(
            w.x,
            w.y,
            w.r * Math.sqrt(w.t / 0.39),
            w.r * Math.sqrt(w.t / 0.39),
            null,
            '#ffed97',
            4 - w.t * 9
          );
        box(142, 11, 136, 44, 18, '#cc6740', ink, 2);
        box(142, 6, 136, 44, 18, '#fff1cd', ink, 1.8);
        sprite(14, 171, 27, 37);
        J.label(jar.length + ' / ' + amount, 225, 28, 21);
        if (combo && (busy || rest > 0 || done)) {
          box(262, 457, 94, 42, 21, '#fff4cd', ink, 1.5);
          J.label((precise ? '★ × ' : '× ') + combo, 309, 478, 25, '#a7452d');
        }
        sprite(15, 210, 474 + (beat > 0 ? Math.sin(beat * 28) * 4 : 0), 114);
        for (const p of flying) {
          const u = clamp((p.t - p.travel) / 0.42, 0, 1),
            x = p.x * (1 - u) + 210 * u,
            y = p.y * (1 - u) + 451 * u - Math.sin(u * Math.PI) * 52;
          const active = hot(p);
          c.save();
          if (active && !deflected) oval(x, y, 22, 22, '#beebbb80', '#205b48', 2.5);
          if (!active) c.globalAlpha = steer?.p ? .19 : .63;
          else if (steer?.p && p !== steer.p) c.globalAlpha = .35;
          shadow(x, y + 15, 16);
          sprite(14, x, y, (active ? 39 : 27) + 7 * Math.sin(p.t * 8), p.angle);
          c.restore();
        }
        if (steer?.p) {
          const p = steer.p;
          oval(p.x, p.y, 24, 24, '#fffbe73d', '#fffbe7', 4);
          forecast();
          J.label('Ⅱ', 104, 478, 25, ink);
        } else if (busy && !deflected && flying.some(hot)) {
          box(61, 458, 84, 40, 18, '#eff5cd', '#32664d', 2);
          J.label('↗ ×1', 103, 478, 21, '#275443');
        }
        if (!busy) for (const o of grains) if (o.butter) star(o.x + 14, o.y - 15, 6 + Math.sin(t * 3) * 2);
      }
    };
    return game;
  }
  J.mount({
    stickers: [14, 2, 15, 1],
    art: [15, 15, 14],
    color: '#ae482e',
    legacyGold: (l) => 81 + l + Math.floor(l / 3),
    goals: (l) => [35, 59 + l, [81, 82, 83, 87, 89, 90, 98, 92, 96, 98, 94, 102][l]],
    create
  });
})();
