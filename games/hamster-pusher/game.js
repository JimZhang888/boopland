(() => {
  'use strict';
  const J = JoyPlay,
    { c, box, oval, line, star, wash, sprite, shadow, TAU, clamp, chime, add, tone } = J;
  const edge = '#986639';
  function pip(x, y, r, fill = '#f5c263') {
    oval(x, y, r, r, fill, edge, 1);
    oval(x - 1, y - 1, r * 0.47, r * 0.47, '#fff3b4');
  }
  function coin(o, y = o.y, scale = 1) {
    const { x, r, id } = o;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.rotate(o.a);
    if (id === 2) {
      oval(0, 2, r, r * 0.95, '#c78a3c', '#ad7036', 1);
      sprite(id, 0, -1, r * 2.13);
    } else if (id === 0) {
      oval(0, 1, r, r, '#ffd791', edge);
      oval(0, 0, r - 2, r - 2, '#bd6e47');
      oval(0, 0, 7, 12, '#635141', '#fff0c6', 1.5, 0.22);
      line([-3, 8, 2, -10], '#f6e4bd', 2);
    } else {
      oval(0, 2, r, r, '#f2c483', edge);
      oval(0, 0, r - 2, r - 2, '#fff4d6');
      sprite(id, 0, -2, r * 1.84);
    }
    c.restore();
  }
  function create(level, rnd, daily = false) {
    // The star follows a different rhythm from the carriage.
    let phase = daily ? rnd() * TAU : 0,
      hits = 0,
      flash = 0;
    const lane = () => [210, 104, 316][hits] + Math.sin(phase) * 37;
    let gate = lane();
    const prizes = [3, 7, 8, 1, 13],
      wonToys = [];
    function prizeRain(x) {
      flash = 0.68;
      for (let i = 0; i < 4; i++) {
        const px = clamp(x + (i - 1.5) * 56, 65, 355);
        air.push({
          ...make(px, 68, i === 2 ? prizes[(level + game.feat) % prizes.length] : 2),
          age: -0.18 - i * 0.095
        });
      }
      J.sparks(210, 111, 16);
      tone(520, 0.38, 0.062, 1240);
    }
    const pieces = [],
      air = [],
      won = [],
      posts = [],
      limit = 18;
    const period = 2.38 - level * 0.048;
    let inPlay = false,
      aim = 210,
      hold = null,
      bankAngle = 0,
      delay = 0,
      lip = 133,
      cheer = 0,
      combo = 0,
      quiet = 0,
      settle = null;
    const make = (x, y, id) => ({
      x,
      y,
      id,
      r: id === 2 || !id ? 18 : 20,
      a: rnd() * 0.6 - 0.3,
      vx: 0,
      vy: 0
    });
    for (let row = 0; row < 6; row++)
      for (let k = 0; k < 9; k++) {
        const prize =
          (row === 5 && k === (level * 2 + 2) % 9) ||
          (row === 4 && k === (level + 6) % 9) ||
          (row === 2 && k === 6) ||
          (row === 0 && k === 4);
        pieces.push(
          make(
            65 + k * 36 + (row % 2 ? 3 : -3) + rnd() * 4,
            225 + row * 37 + rnd() * 3,
            prize ? [3, 7, 8][(Math.floor(row / 2) + level) % 3] : rnd() < 0.11 ? 0 : 2
          )
        );
      }
    if (level % 3 === 1) posts.push({ x: 210, y: 303, r: 16 });
    if (level % 3 === 2) posts.push({ x: 123, y: 330, r: 12 }, { x: 295, y: 270, r: 12 });
    if (level >= 6) posts.push({ x: 210, y: 374, r: 11 });
    if (level >= 9) posts.push({ x: 124, y: 225, r: 14 }, { x: 296, y: 225, r: 14 });
    const next = () => (game.left % 5 === 1 ? 0 : 2);
    function move(x) {
      aim = clamp(x, 64, 356);
    }
    // A diagonal pull keeps the slot where the player first aimed.
    // The coin may bank once along the polished rails before touching down.
    function deflect(x, y) {
      if (hold && y - hold.y >= 42 && Math.abs(x - hold.x) > 13) {
        move(hold.x);
        bankAngle = clamp((x - hold.x) * 95 / (y - hold.y), -150, 150);
      } else {
        bankAngle = 0;
        move(x);
      }
    }
    function flight(x, offset) {
      const u = x + offset;
      if (u < 60) return 120 - u;
      if (u > 360) return 720 - u;
      return u;
    }
    function drop(x, y) {
      if (hold) deflect(x, y);
      else move(x);
      const offset = bankAngle;
      hold = null;
      bankAngle = 0;
      if (delay > 0 || !game.left) return;
      const id = next();
      game.left--;
      game.started = true;
      delay = 0.21;
      air.push({ ...make(aim, 88, id), age: 0, offset });
      if (Math.abs(aim - gate) <= 25) {
        hits++;
        chime(hits + 1);
        J.sparks(gate, 105, 9);
        if (hits === 3) {
          hits = 0;
          game.feat++;
          prizeRain(aim);
        }
        gate = lane();
      }
      tone(615, 0.12, 0.038, 305);
      if (!game.left) settle = period + 1.02;
    }
    function bank(p) {
      won.push({ ...p, life: 0 });
      cheer = 0.77;
      if (p.id !== 0 && p.id !== 2) {
        wonToys.push(p.id);
        J.sparks(p.x, 429, 13, '#83b39a');
      }
      if (quiet > 0.48) combo = 0;
      quiet = 0;
      chime(combo++);
      add(p.id === 2 ? 10 : !p.id ? 25 : 50, p.x, 423);
      if (!p.id && game.left > 0) {
        // A striped seed showers the deck with two free paw coins.
        for (const d of [-1, 1]) air.push({ ...make(clamp(p.x + d * 46, 62, 358), 80, 2), age: -0.12 });
      }
    }
    // Non-overlap constraints transmit the carriage force along touching discs.
    function solve() {
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < pieces.length; i++) {
          const a = pieces[i];
          a.x = clamp(a.x, 42 + a.r, 378 - a.r);
          a.y = Math.max(a.y, lip + a.r);
          for (let j = -posts.length; j < i; j++) {
            const b = j < 0 ? posts[-j - 1] : pieces[j],
              dx = b.x - a.x,
              dy = b.y - a.y,
              r = a.r + b.r;
            if (dx * dx + dy * dy >= r * r) continue;
            const d = Math.sqrt(dx * dx + dy * dy);
            const mul = (r - d) * (j < 0 ? 1 : 0.5);
            const ux = d ? dx / d : 0,
              uy = d ? dy / d : 1;
            a.x -= mul * ux;
            a.y -= mul * uy;
            if (j >= 0) {
              b.x += mul * ux;
              b.y += mul * uy;
            }
          }
        }
      }
    }
    // Let the initial pile settle around the pegs before accepting the first coin.
    lip = 211;
    for (let i = 0; i < 26; i++) solve();
    // The extra pegs displace a few coins. Leave the front lane clear of free wins.
    for (let i = pieces.length - 1; i >= 0; i--) if (pieces[i].y > 418) pieces.splice(i, 1);
    const game = {
      left: limit,
      feat: 0,
      down(x, y) {
        hold = { x, y };
        bankAngle = 0;
        move(x);
      },
      move: deflect,
      hover: move,
      up: drop,
      cancel() {
        hold = null;
        bankAngle = 0;
      },
      key(k) {
        if (k === 'ArrowLeft' || k === 'ArrowRight') move(aim + (k === 'ArrowLeft' ? -15 : 15));
        else if (k === 'ArrowUp' || k === 'ArrowDown')
          bankAngle = clamp(bankAngle + (k === 'ArrowUp' ? -30 : 30), -150, 150);
        else if (k === ' ' || k === 'Enter') drop(aim);
      },
      update(dt, time) {
        delay -= dt;
        cheer -= dt;
        quiet += dt;
        flash -= dt;
        phase += dt * (1.15 + level * 0.047);
        gate = lane();
        lip = 131 + 40 * (1 - Math.cos((time * TAU) / period));
        for (let i = air.length - 1; i >= 0; i--) {
          const o = air[i];
          o.age += dt;
          if (o.age >= 0.29) {
            inPlay = true;
            o.y = lip + 18;
            o.vy = 75;
            if (o.offset) {
              const wall = o.x + o.offset < 60 || o.x + o.offset > 360;
              const angle = Math.atan2(o.offset, 155);
              o.x = flight(o.x, o.offset);
              o.vx = 75 * Math.sin(angle) * (wall ? -0.82 : 1);
              o.vy = 75 * Math.cos(angle);
            }
            pieces.push(o);
            air.splice(i, 1);
            J.sparks(o.x, o.y, 4);
            tone(910, 0.09, 0.04, 570, 0, 'triangle');
          }
        }
        for (const p of pieces) {
          if (p.vx) {
            p.x += p.vx * dt;
            p.vx *= 0.93;
            if (Math.abs(p.vx) < 0.01) p.vx = 0;
          }
          p.y += p.vy * dt;
          p.vy *= 0.93;
        }
        if (!inPlay) return;
        solve();
        for (let i = pieces.length - 1; i >= 0; i--)
          if (pieces[i].y > 421) {
            const [p] = pieces.splice(i, 1);
            bank(p);
          }
        for (let i = won.length - 1; i >= 0; i--) if ((won[i].life += dt) > 0.54) won.splice(i, 1);
        if (settle !== null && (settle -= dt) < 0) {
          settle = null;
          J.end(0.46);
        }
      },
      paint(time) {
        // Lacquered wood rails and a sliding brass shelf.
        shadow(210, 516, 169);
        box(16, 54, 388, 436, 38, '#b97742', edge, 2);
        box(16, 47, 388, 434, 36, wash('#f7d493', '#db9b5c', 46, 485), edge, 1.7);
        box(24, 53, 372, 412, 31, null, '#fff1bd', 2);
        box(39, 78, 342, 362, 13, '#734d38', edge);
        box(42, 80, 336, 338, 10, wash('#639b89', '#a6c3a3', 97, 429), '#597b63');
        for (let y = 220; y < 408; y += 22)
          for (let x = 54; x < 370; x += 24) oval(x, y, 1.2, 1.2, '#f3ffca77');
        for (let i = 0; i < 8; i++)
          for (const x of [29, 391])
            pip(x, 116 + i * 43, 4.8, (i + Math.floor(time * 5)) % 4 ? '#e9ab4b' : '#fffdda');
        box(43, 81, 334, lip - 76, 9, '#9e5438', edge);
        box(43, 79, 334, lip - 82, 9, wash('#df7148', '#f3995d', 95, lip), '#874a34');
        for (let x = 82; x <= 340; x += 32)
          line([x - 8, lip - 21, x, lip - 14, x + 8, lip - 21], '#ffe0a0', 4);
        line([51, lip - 5, 369, lip - 5], '#ffcf82', 2);
        for (const p of posts) pip(p.x, p.y, p.r, '#8d674e');
        for (const o of pieces) {
          coin(o);
          if (o.id && o.id !== 2) star(o.x + 12, o.y - 12, 5 + Math.sin(time * 4 + o.x) * 1.7);
        }
        box(37, 417, 346, 43, 11, '#805339', edge);
        box(40, 419, 340, 30, 10, '#5d4535', '#e6b574', 2);
        for (let x = 75; x < 365; x += 45) line([x - 6, 429, x, 435, x + 6, 429], '#e4b579', 2);
        for (const p of won) coin(p, 418 + p.life * 155, 1 - p.life * 1.28);
        for (const p of air) if (p.age > 0) {
          const f = p.age / 0.29;
          const flying = p.offset ? { ...p, x: flight(p.x, p.offset * f), a: p.a + f * p.offset / 32 } : p;
          coin(flying, 77 + (lip - 59) * Math.pow(f, 1.5));
        }
        box(35, 33, 350, 56, 22, '#b46b42', edge);
        box(35, 26, 350, 56, 22, wash('#fff1c1', '#f8cc81', 27, 88), edge, 2);
        box(61, 46, 298, 15, 8, '#7d5136', '#f9e6a5', 2);
        for (const x of [49, 371]) pip(x, 54, 5);
        if (game.left) {
          c.save();
          c.setLineDash([4, 6]);
          if (bankAngle) {
            const points = [];
            for (let i = 0; i <= 16; i++) {
              const f = i / 16;
              points.push(flight(aim, bankAngle * f), 77 + (lip - 59) * Math.pow(f, 1.5));
            }
            line(points, '#704333', 6);
            line(points, '#fff4be', 3);
            const x = flight(aim, bankAngle);
            oval(x, lip + 18, 18, 18, '#ffefae66', '#fffcdd', 3);
            c.setLineDash([]);
            oval(x, lip + 18, 4, 4, '#fffad8', edge, 1.5);
          } else line([aim, 80, aim, lip + 11], hold ? '#fffcce' : '#fff4ceaa', 2);
          c.restore();
          box(aim - 29, 13, 58, 72, 18, delay > 0 ? '#c98258' : '#78ac99', '#6a6347', 2);
          line([aim - 11, 84, aim, 95, aim + 11, 84], edge, 1, '#ffda89');
          coin(makePreview(next(), aim));
        }
        if (game.left) {
          const lined = Math.abs(gate - aim) <= 25;
          box(gate - 25, 95, 50, 23, 11, lined ? '#fff9c4' : '#f6bb5d', '#9c6035', 1.5);
          star(gate, 106, lined ? 13 : 9, lined ? '#e88925' : '#fff6c2');
          for (const d of [-1, 1]) pip(gate + 17 * d, 106, 3.5, lined ? '#d79040' : '#fffbd7');
        }
        box(80, 454, 260, 47, 15, '#bb7641', edge);
        box(80, 450, 260, 43, 13, '#ffdf9e', edge);
        for (let i = 0; i < 3; i++) {
          const x = 98 + 24 * i;
          oval(x, 472, 10, 10, i < hits || flash > 0 ? '#bb7434' : '#dcaa6c', edge, 1);
          star(x, 472, 9, i < hits || flash > 0 ? '#ffdb56' : '#edd3a1');
        }
        if (quiet >= 0.8 || combo <= 1)
          wonToys.slice(-3).forEach((id, i) => sprite(id, 266 + i * 27, 472, 32));
        if (flash > 0) {
          star(181, 440, 12);
          star(239, 440, 12);
        }
        sprite(cheer > 0 ? 1 : 0, 210, 475 + Math.sin(time * 3) * 2 - (cheer > 0 ? 6 : 0), 100);
        if (quiet < 0.8 && combo > 1) J.label('×' + combo, 275, 472, 24);
      }
    };
    function makePreview(id, x) {
      return { id, x, y: 48, r: 21, a: 0 };
    }
    return game;
  }
  J.mount({
    stickers: [2, 0, 3, 1],
    art: [0, 1, 2],
    color: '#97502f',
    legacyGold: (l) => [340, 305, 420, 300, 335, 315, 430, 330, 360, 325, 425, 305][l],
    goals: (l) => [140, 215 + 5 * l, [365, 385, 510, 390, 420, 410, 530, 455, 480, 500, 590, 515][l]],
    create
  });
})();
