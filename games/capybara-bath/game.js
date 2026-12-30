(() => {
  'use strict';
  const J = JoyPlay,
    { c, sprite, oval, box, line, wash, star, clamp, TAU, tone, add } = J;
  const ink = '#826442';
  function create(level, random) {
    const herd = [],
      fruit = [],
      ripples = [],
      jumps = [],
      ducks = [];
    const inset = (level % 3) * 9;
    const water = [
      ['#72bcaf', '#b5e1cd'],
      ['#76b8bf', '#c6eadb'],
      ['#81acbb', '#a8ddda'],
      ['#72b4a1', '#cce0ad']
    ][Math.floor(level / 3)];
    const x0 = 42 + inset,
      y0 = 56,
      x1 = 420 - x0,
      y1 = 478;
    const cap = (x, y) => ({ x, y, vx: 0, vy: 0, phase: random() * TAU, r: 39, joy: 0, age: 0 });
    let nFruit = 0,
      chainTime = 0;
    let held = null, blocked = false;
    function lift(x, y) {
      if (pending > 0 || !game.left) return;
      held = fruit.filter(f => f.flight <= 0 && Math.hypot(f.x - x, f.y - y) < 28)
        .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    }
    function landing(x, y) {
      if (!held || !fruit.includes(held) || held.flight > 0) return;
      const d = Math.hypot(x - held.x, y - held.y);
      if (d < 40) return;
      const reach = Math.min(1, 198 / d);
      return {
        x: held.x, y: held.y, t: 0,
        dx: clamp(held.x + (x - held.x) * reach, x0 + 20, x1 - 20) - held.x,
        dy: clamp(held.y + (y - held.y) * reach, y0 + 20, y1 - 20) - held.y
      };
    }
    let cursor = null,
      pending = 0,
      spent = 0,
      combo = 0,
      rest = 0;
    function contain(o, r) {
      const x = clamp(o.x, x0 + r, x1 - r),
        y = clamp(o.y, y0 + r, y1 - r);
      if (x !== o.x) o.vx *= -0.73;
      if (y !== o.y) o.vy *= -0.73;
      o.x = x;
      o.y = y;
    }
    function orange(x, y) {
      fruit.push({ x, y, sun: nFruit++ % 5 === 0, vx: 0, vy: 0, phase: random() * TAU, flight: 0 });
    }
    function stock() {
      let pick,
        best = -Infinity;
      for (let k = 0; k < 30; k++) {
        const x = x0 + 24 + random() * (x1 - x0 - 48),
          y = y0 + 24 + random() * 374;
        const d = Math.min(
          ...herd.map((p) => Math.hypot(x - p.x, y - p.y) - 43),
          ...fruit.map((p) => Math.hypot(x - p.x, y - p.y) - 22)
        );
        if (d > best) {
          best = d;
          pick = [x, y];
        }
      }
      orange(...pick);
    }
    const off = (level % 4) * 11;
    herd.push(cap(120 + off, 151), cap(294 - off, 237), cap(143 + off, 383));
    orange(202, 186);
    orange(221, 323);
    orange(304, 390);
    orange(106, 268);
    for (let k = 0; k < 3 + (level % 3); k++) stock();
    for (let k = 0; k < Math.floor(level / 4); k++)
      ducks.push({ x: 193 + k * 58, y: 130 + k * 265, vx: 0, vy: 0, r: 24, phase: 0 });
    function pulse(x, y, power, sunny = false) {
      ripples.push({ x, y, t: 0, sunny });
      for (const o of [...fruit, ...herd, ...ducks]) {
        if (o.lob) continue;
        const dx = o.x - x,
          dy = o.y - y,
          d = Math.hypot(dx, dy);
        if (d < 2) {
          if (!o.r) o.flight = 0.42;
          continue;
        }
        if (d > 230) continue;
        const force = power * (1 - d / 263);
        o.vx += (dx / d) * force * (o.r ? 0.18 : 1);
        o.vy += (dy / d) * force * (o.r ? 0.18 : 1);
        if (!o.r) {
          o.flight = Math.max(o.flight, 0.62);
          if (sunny) {
            // The second wave curves toward the closest unserved guest.
            const nearest = herd
              .filter((b) => b.joy === 0 && b.age >= 0)
              .map((b) => ({ b, d: Math.hypot(b.x - o.x, b.y - o.y) }))
              .sort((a, b) => a.d - b.d)[0];
            if (nearest && nearest.d < 154) {
              o.vx = (nearest.b.x - o.x) * 3.1;
              o.vy = (nearest.b.y - o.y) * 3.1;
            }
          }
        }
      }
      tone(235, 0.23, 0.05, 557);
      tone(352, 0.16, 0.035, 760, 0.09);
    }
    function dip(x, y) {
      const arc = landing(x, y), f = held;
      cursor = held = null;
      // A previous wave can carry the selected fruit away while aiming.
      // Never turn that lost throw into a dive at the intended receiver.
      if (!game.left || pending > 0 || f && (!fruit.includes(f) || f.flight > 0)) return;
      if (arc) {
        f.lob = arc;
        f.flight = .72;
        f.vx = f.vy = 0;
        x = f.x;
        y = f.y;
      }
      const p = cap(x, y);
      contain(p, 37);
      p.age = -0.25;
      herd.push(p);
      game.started = true;
      game.left--;
      pending = 0.67;
      rest = 0;
      combo = 0;
      tone(470, 0.21, 0.055, 140);
    }
    function catchFruit(p, f) {
      p.joy = 1.35;
      p.sun = f.sun;
      chainTime = 1.25;
      p.vx *= 0.32;
      p.vy *= 0.32;
      jumps.push({ x: f.x, y: f.y, p, t: 0 });
      combo++;
      game.feat = Math.max(game.feat, combo);
      J.chime(combo + 1);
      add(10 + Math.min(5, combo - 1) * 5, p.x, p.y - 55, '#fdaf3a');
      rest = 0;
    }
    function motion(o, dt, t) {
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.vx *= 1 - dt * 2.45;
      o.vy *= 1 - dt * 2.45;
      if (!o.r) {
        o.flight -= dt;
        o.x += Math.cos(t * 0.85 + o.phase) * dt * (6 + level);
        o.y += Math.sin(t * 0.84 + o.phase) * dt * 7;
      }
      contain(o, o.r || 20);
    }
    function separate(a, b, distance) {
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy);
      if (d >= distance) return;
      const x = d ? dx / d : 1,
        y = d ? dy / d : 0;
      const shift = (distance - d) * 0.5;
      a.x -= shift * x;
      a.y -= shift * y;
      b.x += shift * x;
      b.y += shift * y;
      const speed = Math.max(0, (a.vx - b.vx) * x + (a.vy - b.vy) * y) * 0.78;
      a.vx -= speed * x;
      a.vy -= speed * y;
      b.vx += speed * x;
      b.vy += speed * y;
    }
    const game = {
      left: 8,
      feat: 0,
      down(x, y) {
        blocked = pending > 0 || !game.left;
        if (!blocked) { lift(x, y); this.move(x, y); }
      },
      move(x, y) {
        if (blocked) return;
        cursor = { x, y, vx: 0, vy: 0 };
        contain(cursor, held ? 20 : 37);
      },
      cancel() {
        blocked = false;
        cursor = held = null;
      },
      up(x, y) {
        if (blocked) this.cancel();
        else dip(x, y);
      },
      key(k) {
        const { x, y } = cursor || { x: 210, y: 270 };
        if (k === ' ' && !held) {
          lift(x, y);
          if (held) this.move(held.x, held.y);
          else dip(x, y);
        }
        else if (k === ' ' || k === 'Enter') dip(x, y);
        else
          this.move(
            x + ({ ArrowLeft: -17, ArrowRight: 17 }[k] || 0),
            y + ({ ArrowUp: -17, ArrowDown: 17 }[k] || 0)
          );
      },
      update(dt, t) {
        pending -= dt;
        chainTime -= dt;
        for (let i = ripples.length - 1; i >= 0; i--) if ((ripples[i].t += dt) > 0.93) ripples.splice(i, 1);
        for (let i = jumps.length - 1; i >= 0; i--) if ((jumps[i].t += dt) > 0.22) jumps.splice(i, 1);
        for (const p of herd) {
          const entering = p.age < 0;
          p.age += dt;
          if (entering && p.age >= 0) pulse(p.x, p.y, 505);
          if (p.joy > 0) {
            p.joy -= dt;
            if (p.joy <= 0) p.joy = -1;
            if (p.joy <= 1 && p.joy > 1 - dt) pulse(p.x, p.y, 218);
            if (p.sun && p.joy <= 0.67 && p.joy > 0.67 - dt) {
              pulse(p.x, p.y, 380, true);
              J.sparks(p.x, p.y - 32, 9, '#f5b536');
              J.chime(6);
            }
          }
        }
        const bodies = [...herd, ...ducks].filter((p) => !(p.age < 0));
        for (const p of bodies) motion(p, dt, t);
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          for (let k = 0; k < i; k++) separate(a, bodies[k], a.r + bodies[k].r);
          contain(a, a.r);
        }
        for (let i = fruit.length - 1; i >= 0; i--) {
          const f = fruit[i];
          if (f.lob) {
            // This orange travels above the ducks until it touches the water.
            const arc = f.lob;
            arc.t = Math.min(1, arc.t + dt / .52);
            f.x = arc.x + arc.dx * arc.t;
            f.y = arc.y + arc.dy * arc.t;
            if (arc.t < 1) continue;
            f.lob = null;
            f.flight = .22;
            f.vx = arc.dx * .38;
            f.vy = arc.dy * .38;
            ripples.push({ x: f.x, y: f.y, t: .1, sunny: f.sun });
          }
          motion(f, dt, t);
          for (let k = 0; k < i; k++) if (!fruit[k].lob) separate(f, fruit[k], 35);
          for (const b of bodies) {
            if (b.age === undefined || b.joy > 0) {
              separate(f, b, 52);
              continue;
            }
            if (f.flight > 0 && Math.hypot(f.x - b.x, f.y - b.y) < 59) {
              fruit.splice(i, 1);
              catchFruit(b, f);
              break;
            }
            if (f.flight <= 0) separate(f, b, 58);
          }
        }
        for (let i = herd.length - 1; i >= 0; i--) {
          const p = herd[i];
          if (p.joy < 0 || (herd.length > 6 && i === 0 && p.joy <= 0)) {
            ripples.push({ x: p.x, y: p.y, t: 0.25 });
            herd.splice(i, 1);
          }
        }
        if (herd.length < 2 && game.left) herd.unshift(cap(103 + random() * 206, 119));
        if (game.left && fruit.length < 7 && pending <= 0 && (spent += dt) > 0.36) {
          stock();
          spent = 0;
        }
        if (!game.left && rest < 2 && (rest += dt) > 1.75) {
          rest = 2;
          J.end(0.25);
        }
      },
      paint(t) {
        J.shadow(210, 504, 153);
        box(x0 - 24, 35, x1 - x0 + 48, 479, 70, '#cb915b', ink, 2);
        for (let x = 72; x < 374; x += 32)
          line([x, 479, x, 502 - Math.pow(Math.abs(x - 210) / 140, 4) * 17], '#956739', 1);
        box(x0 - 23, 22, x1 - x0 + 46, 475, 68, wash('#ffdf9f', '#f9ca86', 21, 490), ink, 2);
        box(x0 - 16, 29, x1 - x0 + 32, 460, 62, null, '#c69a60');
        box(x0 - 6, 41, x1 - x0 + 12, 442, 53, '#94744f', ink);
        box(x0 - 4, 51, x1 - x0 + 8, 429, 50, wash(...water, 46, 469), '#4b9587');
        c.save();
        c.clip();
        for (let j = 0; j < 35; j++) {
          const x = 52 + ((j * 183) % 320) + Math.sin(t + j) * 3,
            y = 64 + ((j * 143) % 408);
          oval(x, y, 4 + (j % 9), 1.4, '#fff7d966');
          if (j % 3 === 0) oval(x + 7, y - 6, 2.4, 2.4, null, '#ffffefaa', 1);
        }
        for (const w of ripples) {
          c.globalAlpha = 1 - w.t;
          for (const s of [1, 0.74])
            oval(
              w.x,
              w.y,
              (12 + 185 * w.t) * s,
              (11 + 153 * w.t) * s,
              null,
              w.sunny ? '#ffee87' : '#faffed',
              4 - w.t * 3
            );
          c.globalAlpha = 1;
        }
        c.restore();
        for (const b of [...herd, ...ducks].sort((a, b) => a.y - b.y)) {
          const x = b.x,
            fall = Math.min(0, b.age || 0),
            y = b.y + Math.sin(t * 2.4 + b.phase) * 3 + fall * 278;
          oval(x, b.y + 24, b.r * 1.16, 9, '#44887955', '#f7ffe8', 1.5);
          if (b.age === undefined) {
            sprite(7, x, y, 56, 0.12 * Math.cos(t));
            continue;
          }
          c.save();
          if (b.joy > 0) c.globalAlpha = Math.min(1, b.joy * 3);
          sprite(
            b.joy > 0 && b.joy < 1.14 ? 5 : 4,
            x,
            y - (b.joy > 0 ? 7 : 2),
            87,
            0.065 * Math.sin(t * 1.7 + b.phase)
          );
          c.beginPath();
          c.moveTo(x - 48, y + 24);
          c.quadraticCurveTo(x, y + 33, x + 48, y + 23);
          c.strokeStyle = '#fffde1';
          c.lineWidth = 3;
          c.stroke();
          if (b.joy > 0) {
            star(x + 41, y - 26, 9);
            star(x - 35, y - 41, 5);
          }
          c.restore();
        }
        for (const f of fruit) {
          const lift = f.lob ? Math.sin(f.lob.t * Math.PI) * 70 : Math.max(0, f.flight) * 25;
          oval(f.x, f.y + 13, 23, 6, '#59886533', '#fcffe4', 1);
          if (f.sun) {
            oval(f.x, f.y - lift, 23, 23, '#ffef985e', '#fff6b2', 2);
            star(f.x + 18, f.y - 17 - lift, 8 + Math.sin(t * 3) * 1.2, '#ffbb28');
          }
          sprite(6, f.x, f.y - lift + Math.sin(t * 3 + f.phase), 42, 0.22 * Math.sin(t + f.phase));
        }
        for (const j of jumps) {
          const r = j.t / 0.22;
          sprite(
            6,
            j.x * (1 - r) + j.p.x * r,
            j.y * (1 - r) + (j.p.y - 45) * r - Math.sin(Math.PI * r) * 30,
            40 - r * 7
          );
        }
        if (chainTime > 0 && combo > 1) {
          box(164, 477, 92, 32, 14, '#fff4d2', ink);
          J.label('× ' + combo, 210, 494, 23, '#397a6e');
        }
        if (cursor && pending <= 0 && game.left) {
          const arc = landing(cursor.x, cursor.y);
          if (held && fruit.includes(held)) oval(held.x, held.y, 27, 27, null, '#fff9c5', 3);
          if (arc) {
            const tx = arc.x + arc.dx, ty = arc.y + arc.dy;
            // The wave starts where the guest jumps in. The arc only
            // carries this orange; other fruit will be pushed by the wave.
            oval(clamp(arc.x, x0 + 37, x1 - 37), clamp(arc.y, y0 + 37, y1 - 37),
              49, 40, '#fff7ce1c', '#fff8c0c9', 2);
            const ready = herd.find(b => b.joy === 0 && b.age >= 0 && Math.hypot(tx - b.x, ty - b.y) < 59);
            if (ready) oval(ready.x, ready.y, 47, 44, null, '#fff5b2', 3);
            oval(tx, ty, 33, 22, '#f9ec7547', '#fff6a0', 3);
            for (let i = 1; i < 12; i++) {
              const u = i / 12;
              oval(arc.x + u * arc.dx, arc.y + u * arc.dy - 70 * Math.sin(u * Math.PI),
                3, 3, '#fffac4', '#a87639', 1);
            }
            sprite(6, tx, ty, 32);
            return;
          }
          // Show the direction of the first push, before fruit or guests collide.
          for (const f of fruit) {
            const dx = f.x - cursor.x,
              dy = f.y - cursor.y,
              d = Math.hypot(dx, dy);
            if (d < 35 || d > 205) continue;
            const len = Math.min(130, 158 * (1 - d / 263));
            if (len <= 33) continue;
            for (const b of herd) {
              const along = ((b.x - f.x) * dx + (b.y - f.y) * dy) / d;
              const across = Math.abs((b.x - f.x) * dy - (b.y - f.y) * dx) / d;
              if (b.joy === 0 && along > 0 && along < len + 35 && across < 43) {
                oval(b.x, b.y, 47, 44, null, '#fff5b2', 3);
                star(b.x, b.y - 45, 10);
              }
            }
            c.save();
            c.translate(f.x, f.y);
            c.rotate(Math.atan2(dy, dx));
            c.setLineDash([4, 5]);
            line([22, 0, len, 0], '#fffddd', 2.7);
            c.setLineDash([]);
            line([len - 5, -4, len, 0, len - 5, 4], '#fffddd', 2.5);
            c.restore();
          }
          oval(cursor.x, cursor.y, 51, 44, '#fffacd39', '#fff8cd', 2);
          c.globalAlpha = 0.78;
          sprite(4, cursor.x, cursor.y, 78);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          const x = 170 + i * 40;
          c.moveTo(x, 47);
          c.bezierCurveTo(x + 18, 34, x - 17, 27, x + Math.cos(t + i) * 9, 9);
          c.strokeStyle = '#b9ac8b99';
          c.lineWidth = 3;
          c.stroke();
        }
      }
    };
    return game;
  }
  J.mount({
    stickers: [6, 7, 4, 5],
    art: [4, 5, 6],
    color: '#357667',
    goals: (l) => [30, 65 + 5 * Math.floor(l / 4), 95 + 5 * Math.floor(l / 4)],
    create
  });
})();
