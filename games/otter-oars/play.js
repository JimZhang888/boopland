'use strict';
(() => {
  function boat(x, y, r, angle, cd = [0, 0]) {
    at(x, y, r, angle, () => {
      dot(0, 5, 39, '#397e8a40', null, 1, 63);
      path('M0 -65 Q51 -36 26 49 Q0 66 -26 49 Q-51 -36 0 -65', wash(-65, 120, oak));
      path('M0 -54 Q37 -32 20 43Q0 54 -20 43Q-37 -32 0 -54', tan);
      for (let i = 0; i < 2; i++) {
        let d = i * 2 - 1;
        at(15 * d, 0, 1, d * (0.3 - cd[i] * 3), () => {
          line(0, 0, 52 * d, 0, ink, 6);
          line(0, 0, 51 * d, 0, honey, 3);
          rect(d > 0 ? 39 : -63, -7, 24, 14, oak);
        });
        sticker(0, i * 38 - 19, 20, i ? 'bear' : 'otter');
      }
    });
  }
  function lift(x,y,id) {
    delete s.held[id];
  }
  function paddle(i) {
    if (s.cool[i] > 0) return;
    s.go = true;
    let sync = data.crew && s.cool[1 - i] > 0.22;
    if (sync) {
      flash(s.x, 285, blue);
      s.speed = min(185, s.speed + 54);
    }
    s.cool[i] = 0.32;
    s.v = clamp(s.v + (i ? -97 : 97), -180, 180);
    s.speed = min(sync ? 185 : 136, s.speed + 32);
  }
  mount({
    count: 12,
    live: true,
    running: () => s.go,
    multi: true,
    init() {
      s.x = 210;
      s.v = s.dist = s.speed = s.idx = s.miss = s.ducks = 0;
      s.cool = [0, 0];
      s.held = {};
      s.brake = [false, false];
      s.gates = seq(7 + floor(L / 2), (i) => ({
        x: 210 + round(sin(i * (0.85 + L * 0.056) + L) * min(109, 50 + L * 8)),
        w: 98 - 3 * L,
        d: 210 + 252 * i,
        offset: i % 2 ? 29 : -29,
      }));
    },
    buttons: () => [['crew', t(data.crew ? 'two' : 'one'), data.crew ? 'on' : '']],
    act() {
      data.crew = !data.crew;
      save();
    },
    tip: () => t('steer'),
    help: () => t('brake'),
    down(x, y, id) {
      const side = +(x >= 210);
      paddle(side);
      s.held[id] = { side, elapsed: 0 };
    },
    up: lift,
    cancel: lift,
    key(e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const side = +(e.key === 'ArrowRight');
      if (e.shiftKey) {
        if (!e.repeat) {
          paddle(side);
          s.held['key'+side] = { side, elapsed:0, timed:true };
        }
      } else paddle(side);
    },
    hud: () => s.idx + ' / ' + s.gates.length + '    ·    ♥ ' + (3 - s.miss) + '    ·    ★ ' + s.ducks,
    step(d) {
      if (!s.go) return;
      s.cool = s.cool.map((a) => max(0, a - d));
      // Keeping a blade immersed after the drive creates drag on that side.
      s.brake.fill(false);
      for (const [id, o] of Object.entries(s.held)) {
        o.elapsed += d;
        if (o.timed && o.elapsed > .72) delete s.held[id];
        else if (o.elapsed >= .2) s.brake[o.side] = true;
      }
      const [left,right] = s.brake;
      const drag = left && right ? 164 : left || right ? 31 : 0;
      if (left !== right) {
        const turn = (right ? 1 : -1) * (112 + .55*s.speed);
        s.v += (turn-s.v) * (1 - Math.exp(-d*10));
      } else if (left) s.v *= Math.exp(-d*12);
      s.speed = max(0, s.speed - (49 + drag) * d);
      if (!s.speed) {
        s.v = 0;
        s.go = false;
        s.brake.fill(false);
        s.held = {};
        s.cool.fill(0);
        return;
      }
      s.dist += s.speed * d;
      s.v *= Math.exp((data.crew ? -3.1 : -3.35) * d);
      s.x = clamp(s.x + (s.v + L * 2.7 * sin(s.dist / 84) * min(1, s.speed / 60)) * d, 37, 383);
      let g = s.gates[s.idx];
      if (s.dist >= g.d) {
        s.idx++;
        if (abs(s.x - g.x) > g.w - 20) {
          s.miss++;
          tell('miss', '', 1);
          flash(s.x, 285, red);
        } else if (abs(s.x - g.x - g.offset) < 29) {
          s.ducks++;
          flash(s.x, 285);
        }
        if (s.idx === s.gates.length || s.miss >= 3)
          end(
            s.miss < 3,
            s.miss ? 1 : s.ducks >= floor(s.idx * 0.6) ? 3 : 2,
            '★ ' + s.ducks + ' / ' + s.gates.length + '    ♥ ' + (3 - s.miss),
          );
      }
    },
    draw() {
      rect(7, 3, 406, 433, '#c7e6e2', '#96b8ad', 38);
      for (let i = 0; i < 26; i++) {
        let x = ((i * 127) % 365) + 24,
          y = ((i * 67 + s.dist) % 409) + 12;
        path('M' + x + ' ' + y + 'q4 5 10 0t11 0', null, '#ffffffa1', 2);
      }
      for (let g of s.gates) {
        let y = 285 + s.dist - g.d;
        if (y < -14 || y > 344) continue;
        dash(() => line(g.x - g.w, y, g.x + g.w, y, pine));
        for (let sign of [-1, 1]) {
          let x = g.x + g.w * sign;
          dot(x, y, 15, sign < 0 ? pink : leaf);
          dot(x, y, 7, paper);
        }
        if (s.dist < g.d) sticker(g.x + g.offset, y, 18, 'duck');
      }
      let next = s.gates[s.idx];
      if (next) arrow(next.x, 14, next.x, 34, pine, 3);
      s.brake.forEach((on,i)=>{
        if (!on) return;
        const x = s.x+(i?55:-55);
        for (let j=0; j<3; j++) {
          const y=288+(T*72+j*14)%42;
          line(x-8,y,x+8,y,'#fff7dc',3);
        }
      });
      boat(s.x, 285, 0.86, s.v * 0.003, s.cool);
      [0, 1].forEach((i) => {
        let x = i ? 327 : 93;
        if (s.brake[i]) {
          token(x,387,33,i?'↷':'↶',honey);
        } else token(x, 387, 33, i ? '↙' : '↘', paper);
        arc(x, 387, 30, -PI / 2, -PI / 2 + tau * (1 - s.cool[i] / 0.32), pine, 4);
        if (data.crew) txt(i + 1, x, 355, 15);
      });
    },
    cover() {
      dot(209, 231, 173, sky, null, 0, 101);
      boat(184, 220, 1.75, 0.53);
      sticker(329, 172, 32, 'duck');
      dot(320, 275, 21, pink);
    },
  });
})();
