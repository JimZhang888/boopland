// node --test tests/folio-300.test.cjs
// Run each shipped script in an isolated VM. Only DOM, drawing, timers and
// storage are stubs. Interactions and fixed time steps use production handlers.
const test = require('node:test');
const vm = require('vm'),
  fs = require('fs'),
  assert = require('node:assert/strict'),
  slugs = [
    'buckle-up',
    'swap-swords',
    'duck-crew',
    'goose-rings',
    'otter-oars',
    'rewind-sleuth',
    'trait-swap',
    'nested-locks',
    'double-stitch',
    'nut-mystery',
    'wok-flip',
    'pearl-bay',
    'desk-skate',
    'cookie-gate',
    'pup-school',
    'tide-sculpt',
    'star-magnets',
    'bench-beasts',
    'flipbook-club',
    'boop-parade',
  ];
function boot(num) {
  let dir = 'games/' + slugs[num - 281] + '/';
  const fake = new Proxy(function () {}, {
    get(a, k) {
      if (k === 'clientHeight' || k === 'scrollHeight') return 200;
      return k === 'width' ? 840 : k === 'globalAlpha' ? 1 : fake;
    },
    apply() {
      return fake;
    },
  });
  let ctx = vm.createContext({
    console,
    Path2D: fake,
    window: fake,
    document: fake,
    localStorage: fake,
    ResizeObserver: class {
      observe() {}
    },
    requestAnimationFrame: fake,
    matchMedia: () => ({ matches: true }),
    BooplandI18n: { languages: [{ code: 'zh-CN' }], register() {}, t: (k) => k },
  });
  for (let f of [dir + 'words.js', 'assets/folio/ink.js', 'assets/folio/stage.js', dir + 'play.js']) {
    let code = fs.readFileSync(require('node:path').resolve(__dirname, '..', f), 'utf8');
    vm.runInContext(code, ctx, { filename: f });
  }
  return (code) => vm.runInContext(code, ctx);
}

test('Folio draws new steps and input at 144 Hz, then sleeps on pause or page hide', () => {
  const run = boot(281);
  run(`
    const dom = document;
    document = { hidden: false, getElementById: dom.getElementById, createElement: dom.createElement };
    let pending = [], steps = 0, paints = 0;
    requestAnimationFrame = cb => pending.push(cb);
    tick = () => steps++;
    draw = () => paints++;
    const advance = time => pending.splice(0).forEach(fn => fn(time));
    queueFrame();
    advance(500);
  `);
  assert.equal(run('pending.length'), 0, 'a stationary edit screen has no pending frames');
  run('invalidate(); invalidate(); advance(800)');
  assert.equal(run('paints'), 1, 'editing wakes the board once');
  assert.equal(run('steps'), 0, 'idle time is not a simulation step');
  assert.equal(run('pending.length'), 0);
  run(`
    paints = 0;
    G.act('play');
    queueFrame();
    queueFrame();
    for (let i = 0; i <= 144; ++i) advance(1000 + i * 1000 / 144);
  `);
  assert.equal(run('pending.length'), 1);
  assert.ok([59, 60].includes(run('steps')));
  assert.equal(run('paints'), run('steps'));
  run('paintPending = true; advance(2000)');
  assert.equal(run('paints'), run('steps + 1'));
  run('modal("help"); advance(2010)');
  assert.equal(run('pending.length'), 0);
  const pausedAt = run('steps');
  run('resume(); advance(9000)');
  assert.equal(run('steps'), pausedAt);
  assert.equal(run('pending.length'), 1);
  run('document.hidden = true; advance(9020); queueFrame()');
  assert.equal(run('pending.length'), 0);
  assert.equal(run('steps'), pausedAt);
});

function exercise(num, fn) {
  let run = boot(num);
  return run(
    `
 const press=(...args)=>{G.down?.(...args);G.up?.(...args)},go=(n=1)=>{for(let j=0;j<n&&!finished;j++)tick(1/60)},need=(test,msg='')=>{if(!test)throw Error('${num} level '+(L+1)+' '+msg)},action=id=>G.act(id),check=()=>{draw();need(finished?.ok,'did not win '+JSON.stringify(s).slice(0,300))},runAll=fn=>seq(G.count,i=>{reset(i);G.cover();draw();fn(i);check();return finished.stars});
 ` +
      '(' +
      fn.toString() +
      ')()',
  );
}

const counts = [18, 18, 18, 12, 12, 12, 16, 12, 24, 10, 12, 15, 10, 8, 12, 20, 10, 6, 9, 12];
test('all twenty entries and all fourteen locales', () => {
  const root = require('node:path').resolve(__dirname, '..');
  const w = {};
  vm.runInNewContext(fs.readFileSync(root + '/gamelist.js', 'utf8'), { window: w });
  for (const [i, id] of slugs.entries()) {
    const rows = w.GAME_LIST.filter((a) => a.path === './games/' + id + '/index.html');
    assert.equal(rows.length, 1);
    assert.equal(Object.keys(rows[0].locales).length, 13);
    assert(fs.existsSync(root + '/' + rows[0].cover));
    let words = vm.runInNewContext(
      fs.readFileSync(root + '/games/' + id + '/words.js', 'utf8') + ';book.words',
    );
    for (let line of Object.values(words)) {
      assert.equal(line.split('|').length, 14);
      assert(line.split('|').every((s) => s.trim()));
    }
    assert.equal(boot(281 + i)('G.count'), counts[i]);
  }
});
test('281 buckle-up — all stages', () => {
  const passed = exercise(281, () =>
    runAll(() => {
      action('play');
      go(180);
      need(s.mode === 2 && !finished);
      action('edit');
      let hooks = [];
      for (let i = 0; i <= 4; i++) {
        hooks.push([43 + i * 70, 78], [43 + i * 70, 318]);
        if (i > 0 && i < 4) hooks.push([43, 78 + i * 60], [323, 78 + i * 60]);
      }
      for (let [a, b] of s.solution) {
        G.down(...hooks[a]);
        G.move(...hooks[b]);
        G.up(...hooks[b]);
      }
      action('play');
      go(180);
    }),
  );
  assert.equal(passed.length, counts[0]);
});
test('281 buckle-up — counterexample / invariant', () =>
  exercise(281, () => {
    reset(7);
    need(s.items.some((v) => v.both));
    G.down(43, 78);
    G.cancel();
    need(!s.belts.length);
    action('play');
    go(158);
    need(!finished && s.mode === 2);
  }));
test('282 swap-swords — all stages', () => {
  const passed = exercise(282, () =>
    runAll(() => {
      for (let j of s.plan) {
        let a = s.p[j];
        press(50 + (a % 5) * 80, 60 + floor(a / 5) * 80);
      }
      need(s.m === s.par);
    }),
  );
  assert.equal(passed.length, counts[1]);
});
test('282 swap-swords — counterexample / invariant', () =>
  exercise(282, () => {
    reset(2);
    press(130, 140);
    need(finished && !finished.ok);
    undo();
    need(!finished && s.m === 0);
    reset(0);
    G.down(290, 60);
    G.up(10, 10);
    need(s.m === 0);
  }));
test('283 duck-crew — all stages', () => {
  const passed = exercise(283, () =>
    runAll(() => {
      let pts = [
        [70, 355],
        [215, 355],
        [350, 355],
        [350, 210],
        [215, 210],
        [70, 210],
        [70, 65],
        [215, 65],
        [350, 65],
      ];
      if (!L)
        pts = [
          [78, 288],
          [210, 156],
          [342, 288],
        ];
      for (let i = 0; i < s.par; i++) {
        action('hint');
        need(s.tip >= 0);
        let a = s.sel,
          b = s.tip;
        s.sel = -1;
        press(...pts[a]);
        press(...pts[b]);
        need(s.p.reduce((a, b) => a + b) === s.n);
      }
      need(s.p.at(-1) === s.n);
    }),
  );
  assert.equal(passed.length, counts[2]);
});
test('283 duck-crew — counterexample / invariant', () =>
  exercise(283, () => {
    press(78, 288);
    press(342, 288);
    need(!s.m);
    for (let i = 0; i < 2; i++) {
      press(78, 288);
      press(210, 156);
      press(210, 156);
      press(342, 288);
    }
    press(78, 288);
    press(210, 156);
    need(s.p[0] === 1 && !finished);
  }));
test('284 goose-rings — all stages', () => {
  const passed = exercise(284, () =>
    runAll(() => {
      for (let q of s.toys) {
        if (!q.need || q.got) continue;
        let roll = s.bar && q.y < 150;
        if (!!roll !== s.roll) action('mode');
        let f = s.time + (s.roll ? 0.81 : 0.52);
        let x = q.x + Math.sin(f * q.v + q.phase) * q.a,
          y = q.y + (s.roll ? 51 : 0);
        G.down(210, 380);
        G.move(x, y);
        G.up(x, y);
        go(60);
        need(q.got);
      }
    }),
  );
  assert.equal(passed.length, counts[3]);
});
test('284 goose-rings — counterexample / invariant', () =>
  exercise(284, () => {
    for (let j = 0; j < 6; j++) {
      press(55, 164);
      go(50);
    }
    need(finished && !finished.ok && s.used === s.limit);
  }));
test('285 otter-oars — all stages', () => {
  const passed = exercise(285, () =>
    runAll(() => {
      for (let i = 0; i < 4100 && !finished; i++) {
        let g = s.gates[s.idx],
          err = g.x + g.offset - s.x - s.v * 0.24;
        if (Math.abs(err) > 15 || !s.go) press(err >= 0 ? 55 : 356, 390);
        else if (s.cool.every((q) => q <= 0) && g.d - s.dist > 50) {
          press(50, 377);
          press(370, 378);
        }
        go();
      }
      need(s.miss < 3);
    }),
  );
  assert.equal(passed.length, counts[4]);
});
test('285 otter-oars — counterexample / invariant', () =>
  exercise(285, () => {
    for (let k = 0; k < G.count; k++) {
      reset(k);
      press(60, 340);
      go(500);
      need(!s.go && !finished && s.idx === 0);
    }
    reset(11);
    for (let j = 0; j < 140 && !finished; j++) {
      press(45, 393, 0);
      press(334, 393, 1);
      go(20);
    }
    need(s.miss >= 3 && !finished.ok);
  }));
test('286 rewind-sleuth — all stages', () => {
  const passed = exercise(286, () =>
    runAll(() => {
      press(16, 340);
      need(s.errors === 1 && !s.stamps.length);
      for (let i = 0; i < s.times.length; i++) {
        let u = s.times[i];
        press(34 + 35.2 * u, 398);
        let point = (a) => [
            78 + (a % 3) * 132 + 12 * sin(u + a),
            153 + floor(a / 3) * 155 + 6 * cos(a + 2 * u),
          ],
          a = point(s.route[i]),
          b = point(s.route[i + 1]);
        press((a[0] + b[0]) / 2 + 16, (a[1] + b[1]) / 2 - 82);
      }
      need(s.stamps.length === s.times.length);
    }),
  );
  assert.equal(passed.length, counts[5]);
});
test('286 rewind-sleuth — counterexample / invariant', () =>
  exercise(286, () => {
    go(800);
    need(s.u === 10 && !s.auto && !finished);
    action('back');
    need(s.u === 0 && s.auto);
    press(300, 380);
    need(!s.stamps.length && !s.auto);
  }));
test('287 trait-swap — all stages', () => {
  const passed = exercise(287, () =>
    runAll(() => {
      for (let j = 0; j < s.par; j++) {
        action('hint');
        need(s.hint);
        for (let i of s.hint) press(80 + (i % 2) * 209, 220 + (floor(i / 2) - (s.n / 2 - 1) / 2) * 144);
      }
      need(s.want.join() === s.p.join());
      action('run');
      go(80);
    }),
  );
  assert.equal(passed.length, counts[6]);
});
test('287 trait-swap — counterexample / invariant', () =>
  exercise(287, () => {
    action('run');
    go(100);
    need(!finished);
    action('edit');
    press(80, 220);
    press(289, 220);
    undo();
    need(s.m === 0 && s.p.join() === '0,1');
  }));
test('288 nested-locks — all stages', () => {
  const passed = exercise(288, () =>
    runAll(() => {
      for (let j = 0; j < 3; j++) {
        let i = s.chain.findIndex((v, k) => !s.done[k] && (v === -1 || s.done[v]));
        need(i >= 0);
        while (i !== s.face) action('right');
        let n = (s.code[i] - s.d[i] + s.n) % s.n;
        for (let k = 0; k < n; k++) press(206, 218);
        G.down(130, 342);
        G.move(288, 342);
        G.up(288, 342);
        need(s.done[i]);
      }
      for (let key of s.order) press(130 + key * 80, 352);
    }),
  );
  assert.equal(passed.length, counts[7]);
});
test('288 nested-locks — counterexample / invariant', () =>
  exercise(288, () => {
    G.down(130, 342);
    G.up(288, 342);
    need(!s.done[0]);
    G.down(130, 342);
    G.cancel();
    G.up(288, 342);
    need(!s.done[0]);
  }));
test('289 double-stitch — all stages', () => {
  const passed = exercise(289, () =>
    runAll(() => {
      let used = new Set();
      for (let [i, [a, b]] of s.edges.entries()) {
        need(s.i === a);
        let e = [a, b].sort().join();
        need(!used.has(e));
        used.add(e);
        press(
          210 + (((b % s.n) - (s.n - 1) / 2) * 236) / (s.n - 1),
          158 + ((floor(b / s.n) - (s.n - 1) / 2) * 236) / (s.n - 1),
        );
        need(s.used.length === i + 1);
      }
    }),
  );
  assert.equal(passed.length, counts[8]);
});
test('289 double-stitch — counterexample / invariant', () =>
  exercise(289, () => {
    press(92, 158);
    need(!s.used.length);
    press(210, 40);
    press(92, 40);
    need(s.used.length === 1);
    undo();
    need(!s.used.length);
  }));
test('290 nut-mystery — all stages', () => {
  const passed = exercise(290, () =>
    (() => {
      let tests = 0;
      for (let l = 0; l < G.count; l++) {
        reset(l);
        for (let h of s.set) {
          reset(l);
          s.secret = h;
          for (let j = 0; j < 3 && !finished; j++) {
            action('hint');
            action('weigh');
            need(s.set.includes(h));
          }
          check();
          need(s.set.length === 1);
          tests++;
        }
      }
      return tests;
    })(),
  );
  assert.equal(passed, 114);
});
test('290 nut-mystery — counterexample / invariant', () =>
  exercise(290, () => {
    reset(3);
    press(113, 201);
    action('weigh');
    need(s.left === 2);
    press(210, 201);
    press(210, 201);
    s.secret = 7;
    action('weigh');
    need(s.set.length === 7);
    action('clear');
    press(307, 201);
    press(113, 290);
    press(113, 290);
    action('weigh');
    need(finished && !finished.ok);
  }));
test('291 wok-flip — all stages', () => {
  const passed = exercise(291, () =>
    runAll(() => {
      for (let j = 0; j < s.goal; j++) {
        let dx = s.side * 111,
          dy = 100 / (s.bias * [1, 0.82, 1.22][s.type]);
        if (dy < 67) dy *= 3;
        G.down(210, 311);
        G.move(210 + dx, 311 - dy);
        G.up(210 + dx, 311 - dy);
        go(84);
        need(s.served === j + 1, 'serve ' + j);
      }
    }),
  );
  assert.equal(passed.length, counts[10]);
});
test('291 wok-flip — counterexample / invariant', () =>
  exercise(291, () => {
    for (let i = 0; i < 3; i++) {
      G.down(210, 331);
      G.up(210 - s.side * 113, 241);
      go(90);
    }
    need(s.lives === 0 && !finished.ok);
  }));
test('292 pearl-bay — all stages', () => {
  const passed = exercise(292, () =>
    runAll(() => {
      for (let j = 0; j < 30 && !finished; j++) {
        let best = [0],
          snap = clone(s),
          forecast = [];
        for (let n = 0; n < 84; n++) {
          go();
          forecast.push(s.fish.map((f) => [f.x, f.y]));
        }
        s = snap;
        for (let x = 62; x < 376; x += 18)
          for (let y = 63; y < 377; y += 18) {
            let v = min(
              105,
              x - 12,
              408 - x,
              y - 13,
              409 - y,
              ...s.pearls.map((p) => hypot(x - p.x, y - p.y) - p.r),
            );
            if (v < best[0]) continue;
            for (let k = 0; k < forecast.length && 4 + k * 1.25 < v; k++)
              if (forecast[k].some(([u, w]) => near(x, y, u, w, 22 + k * 1.25))) {
                v = 4 + k * 1.25;
                break;
              }
            if (v > best[0]) best = [v, x, y];
          }
        if (best[0] < 33) {
          go(30);
          continue;
        }
        G.down(best[1], best[2]);
        go(floor((best[0] - 4) / 1.25));
        G.up();
      }
      need(s.left >= 0);
    }),
  );
  assert.equal(passed.length, counts[11]);
});
test('292 pearl-bay — counterexample / invariant', () =>
  exercise(292, () => {
    G.down(210, 210);
    G.cancel();
    need(s.left === 8 && !s.active);
    for (let i = 0; i < 8; i++) {
      G.down(s.fish[0].x, s.fish[0].y);
      go(2);
    }
    need(finished && !finished.ok && s.pearls.length === 0);
  }));
test('293 desk-skate — all stages', () => {
  const passed = exercise(293, () =>
    runAll(() => {
      for (let i = 0; i < s.list.length; i++) {
        let q = s.list[i];
        let dur = 226 / q.v,
          v = 465 * dur + q.y / dur,
          dy = q.rail ? (v - 350) / 1.25 : 255;
        G.down(210, 360);
        G.up(210, 360 - dy);
        if (!q.rail) {
          go(3);
          press(210, 230);
          go(43);
          press(210, 230);
        }
        go(135);
        need(!s.falls, 'stage ' + i + ' ' + JSON.stringify(q));
      }
    }),
  );
  assert.equal(passed.length, counts[12]);
});
test('293 desk-skate — counterexample / invariant', () =>
  exercise(293, () => {
    for (let i = 0; i < G.count; i++) {
      reset(i);
      for (let j = 0; j < 8; j++) {
        G.down(210, 385);
        G.up(210, 50);
        go(128);
      }
      need(!finished && s.falls > 0);
    }
  }));
test('294 cookie-gate — all stages', () => {
  const passed = exercise(294, () =>
    runAll(() => {
      for (let i = 0; i < 900 && !finished; i++) {
        let a = s.p.filter((v) => v.y > 245 && abs(v.w) < 150);
        if (a.length) {
          let b = a[0],
            dx = s.gate - b.x,
            dy = 220 - b.y,
            v = 82 / hypot(dx, dy);
          G.down(b.x, b.y, 1);
          G.up(b.x - dx * v, b.y - dy * v, 1);
        }
        go(4);
      }
      need(s.p.length === 8);
    }),
  );
  assert.equal(passed.length, counts[13]);
});
test('294 cookie-gate — counterexample / invariant', () =>
  exercise(294, () => {
    action('two');
    G.down(69, 340, 4);
    G.down(69, 100, 9);
    G.up(69, 405, 4);
    G.up(69, 35, 9);
    need(s.p[0].w > 0 && s.p[4].w < 0);
    go(500);
    need(s.p.every((p) => p.x >= 30 && p.x <= 390 && p.y >= 34 && p.y <= 406));
  }));
test('295 pup-school — all stages', () => {
  const passed = exercise(295, () =>
    runAll(() => {
      for (let i = 0; i < s.goal.length; i++) {
        for (let k of s.goal[i]) {
          for (let m = 0; m < 9 && s.roll.indexOf(k) > 2; m++) go(68);
          let idx = s.roll.indexOf(k);
          need(idx < 3);
          press(76 + idx * 134, 388);
        }
        if (s.goal.length > 1) action('switch');
      }
      action('run');
      go(700);
    }),
  );
  assert.equal(passed.length, counts[14]);
});
test('295 pup-school — counterexample / invariant', () =>
  exercise(295, () => {
    press(76, 388);
    action('run');
    go(120);
    need(!finished && s.errors === 1);
    need(s.mem[0][0] === 0);
  }));
test('296 tide-sculpt — all stages', () => {
  const passed = exercise(296, () =>
    runAll(() => {
      for (let i = 0; i < s.par; i++) {
        action('hint');
        need(s.hint);
        for (let k of s.hint) press(54 + (k % 5) * 78, 58 + floor(k / 5) * 79);
      }
      need(s.m === s.par);
    }),
  );
  assert.equal(passed.length, counts[15]);
});
test('296 tide-sculpt — counterexample / invariant', () =>
  exercise(296, () => {
    press(210, 58);
    need(!s.m);
    action('tide');
    need(s.high);
    let total = s.map.reduce((a, v) => a + v, 0);
    action('hint');
    for (let k of s.hint) press(54 + (k % 5) * 78, 58 + floor(k / 5) * 79);
    need(s.map.reduce((a, v) => a + v, 0) === total);
  }));
test('297 star-magnets — all stages', () => {
  const passed = exercise(297, () =>
    runAll(() => {
      for (let first = 0; first < 20; first++) {
        reset(L);
        for (let i = 0; i < 6 && !finished; i++) {
          let best = null,
            dist = Infinity;
          for (let j = 0; j < 20; j++) {
            if (s.field.m.includes(j)) continue;
            let a = j < 12 ? (j * tau) / 12 : ((j + 0.5) * PI) / 4,
              r = j < 12 ? 176 : 95,
              x = 210 + r * sin(a),
              y = 220 - r * cos(a),
              d = s.field.stars.reduce(
                (v, p) => v + (p.owner == null ? 1 / (hypot(x - p.x, y - p.y) + 5) : 0),
                0,
              );
            if (!i ? j === first : -d < dist) {
              dist = -d;
              best = [x, y];
            }
          }
          press(...best);
          press(...best);
          go(50);
        }
        if (s.field.score[0] >= 4) return;
      }
      need(false);
    }),
  );
  assert.equal(passed.length, counts[16]);
});
test('297 every solo stage admits a three-star win with off-centre taps', () =>
  exercise(297, () => {
    const sockets = [
      [19, 13, 17], [17, 19], [14, 19], [17, 14], [15, 12],
      [18, 12], [15, 13], [13, 15], [19, 7, 12], [16, 19],
    ];
    const jitter = random(2471);
    for (let i = 0; i < G.count; i++) {
      for (let attempt = 0; attempt < 4; attempt++) {
        reset(i);
        for (const j of sockets[i]) {
          const a = j < 12 ? (j * tau) / 12 : ((j + 0.5) * PI) / 4;
          const radius = j < 12 ? 176 : 95;
          const x = 210 + radius * sin(a), y = 220 - radius * cos(a);
          const angle = jitter() * tau, distance = attempt * 7;
          const dx = distance * cos(angle), dy = distance * sin(angle);
          press(x + dx, y + dy);
          need(s.sel === j, 'preview');
          press(x - dx, y - dy);
          go(50);
        }
        need(finished?.ok && finished.stars === 3, 'gold');
      }
    }
  }));

test('297 star-magnets — counterexample / invariant', () =>
  exercise(297, () => {
    action('two');
    press(210, 44);
    need(s.field.m.length === 0);
    press(210, 44);
    press(210, 44);
    press(210, 44);
    need(s.field.m.length === 1);
  }));
test('298 bench-beasts — all stages', () => {
  const passed = exercise(298, () =>
    runAll(() => {
      let tried = 0;
      for (let i = 0; i < 5; i++) {
        need(s.variants >= 2 && s.variants < 24);
        function perm(a) {
          return a.length === 1
            ? [a]
            : a.flatMap((q) => perm(a.filter((k) => k !== q)).map((b) => [q, ...b]));
        }
        let coords = [
          [76, 300],
          [210, 300],
          [344, 300],
          [210, 405],
        ];
        for (let order of perm(s.team)) {
          tried++;
          order.forEach((k, j) => {
            if (s.team[j] !== k) {
              press(...coords[j]);
              press(...coords[s.team.indexOf(k)]);
            }
          });
          need(s.team.join() === order.join());
          action('fight');
          go(1900);
          if (s.round > i) break;
        }
        need(s.round === i + 1);
        if (s.pick) press(143, 200);
      }
      need(tried > 5);
    }),
  );
  assert.equal(passed.length, counts[17]);
});
test('298 bench-beasts — counterexample / invariant', () =>
  exercise(298, () => {
    reset(4);
    action('fight');
    go(60);
    action('edit');
    need(!s.battle && s.round === 0);
    action('fight');
    go(1800);
    need(s.loss === 1 && !s.pick);
  }));
test('299 flipbook-club — all stages', () => {
  const passed = exercise(299, () =>
    runAll(() => {
      for (let j = 0; j < s.targets.length; j++) {
        press(50 + 80 * (j + 1), 340);
        for (let i = 0; i < 2; i++) {
          let [x, y, span] = s.frames[i][j + 1];
          G.down(x, y);
          G.move(s.targets[j][0] + (i ? 18 : -18), s.targets[j][1]);
          G.up();
        }
      }
      if (!L) {
        press(50, 340);
        press(300, 406);
      }
      action('replay');
      go(380);
    }),
  );
  assert.equal(passed.length, counts[18]);
});
test('299 flipbook-club — counterexample / invariant', () =>
  exercise(299, () => {
    action('replay');
    go(360);
    need(!finished);
    action('free');
    action('save');
    let saved = JSON.stringify(s.frames);
    press(118, 401);
    need(JSON.stringify(s.frames) !== saved);
    action('album');
    need(JSON.stringify(s.frames) === saved && s.go && s.free);
  }));
test('300 boop-parade — all stages', () => {
  const passed = exercise(300, () =>
    runAll(() => {
      for (let i = 0; i < s.par; i++) {
        action('hint');
        need(s.hint != null);
        press(64 + (s.hint % 4) * 97, 61 + floor(s.hint / 4) * 59);
      }
      action('play');
      go(225);
      need(s.moves === s.par);
    }),
  );
  assert.equal(passed.length, counts[19]);
});
test('300 boop-parade — counterexample / invariant', () =>
  exercise(300, () => {
    for (let i = 0; i < G.count; i++) {
      reset(i);
      action('play');
      go(212);
      need(!s.play && !finished);
      action('hint');
      let j = s.hint;
      press(64 + (j % 4) * 97, 61 + floor(j / 4) * 59);
      undo();
      need(!s.moves);
    }
  }));
test('298 — five-round campaigns, all 16 binary recruitment sequences per cup', () =>
  exercise(298, () => {
    for (let l = 0; l < 6; l++)
      for (let mask = 0; mask < 16; mask++) {
        reset(l);
        for (let j = 0; j < 5; j++) {
          need(s.variants >= 2 && s.variants < 24);
          const slots = [
            [76, 300],
            [210, 300],
            [344, 300],
            [210, 405],
          ];
          for (let i = 0; i < 4; i++) {
            let j = s.team.indexOf(s.plan[i]);
            if (i !== j) {
              press(...slots[i]);
              press(...slots[j]);
            }
          }
          action('fight');
          go(1400);
          need(s.round === j + 1);
          if (s.pick) press((mask >> j) & 1 ? 277 : 143, 200);
        }
        need(finished.ok);
      }
  }));
test('297 — no star is captured twice and every two-player match terminates', () =>
  exercise(297, () => {
    action('two');
    for (let i = 0; i < G.count; i++) {
      reset(i);
      const ring = shuffle(seq(20), random(i + 403));
      for (let j of ring) {
        let a = j < 12 ? (j * tau) / 12 : ((j + 0.5) * PI) / 4,
          r = j < 12 ? 176 : 95,
          x = 210 + r * sin(a),
          y = 220 - r * cos(a);
        let prior = s.field;
        press(x, y);
        press(x, y);
        need(s.field.m.length === prior.m.length + 1);
        need(s.field.score[0] + s.field.score[1] <= 7);
        need(s.field.stars.every((p, k) => prior.stars[k].owner == null || p.owner === prior.stars[k].owner));
        if (finished) break;
      }
      need(finished?.ok && max(...s.field.score) >= 4);
    }
  }));
test('299 — free playback cannot accidentally complete a lesson', () =>
  exercise(299, () => {
    for (let i = 0; i < G.count; i++) {
      reset(i);
      action('free');
      action('replay');
      go(680);
      need(!finished && s.go);
      action('stop');
      need(!s.go);
    }
  }));

test('lost pointer capture releases only the interrupted drag, including after a second release', () => {
  for (let id = 281; id <= 300; id++)
    exercise(id, () => {
      pressed.set(8, { x: 100, y: 100 });
      pressed.set(9, { x: 250, y: 300 });
      cancelPointer(8);
      cancelPointer(8);
      need(pressed.size === 1 && pressed.has(9));
      releaseAll();
      need(!pressed.size);
      reset(0);
      display();
      draw();
    });
});
test('282 — after a detour, hint can find six- and seven-move continuations', () =>
  exercise(282, () => {
    const move = (i) => press(50 + (s.p[i] % 5) * 80, 60 + floor(s.p[i] / 5) * 80);
    for (let [l, detour, left] of [
      [7, [4, 5, 4, 6, 1], 6],
      [12, [4, 1, 6, 1, 3, 1, 6, 5, 4], 6],
      [17, [1, 2, 6, 2, 3, 6, 1], 7],
    ]) {
      reset(l);
      detour.forEach(move);
      for (let n = 0; n < left; n++) {
        need(!finished);
        action('hint');
        need(s.tip > 0);
        move(s.tip);
      }
      check();
    }
  }));
test('284 — show how to get past the barrier before a flat throw is wasted', () =>
  exercise(284, () => {
    reset(4);
    need(G.tip() === t('behind'));
    action('mode');
    need(G.tip() === t('tip'));
  }));
test('287 — a previous selection does not consume the first click on a hint', () =>
  exercise(287, () => {
    press(80, 220);
    action('hint');
    need(s.sel === -1);
    for (let i of s.hint) press(80 + i * 209, 220);
    action('run');
    go(75);
    check();
  }));
test('289 — all accepted branches can finish, and rejecting a trap costs no stitch', () =>
  exercise(289, () => {
    let rejected = 0;
    for (let l = 0; l < G.count; l++) {
      reset(l);
      const seen = new Set();
      function explore() {
        if (finished) {
          need(finished.ok);
          return;
        }
        let key = s.i + '|' + s.used.slice().sort().join();
        if (seen.has(key)) return;
        seen.add(key);
        let found = 0;
        const from = s.i,
          prior = s.used.slice(),
          stack = historySteps.length;
        for (let [j, [a, b]] of s.edges.entries()) {
          if (j % 2 !== prior.length % 2 || prior.includes(j) || (from !== a && from !== b)) continue;
          let next = a + b - from;
          press(
            210 + (((next % s.n) - (s.n - 1) / 2) * 236) / (s.n - 1),
            158 + ((floor(next / s.n) - (s.n - 1) / 2) * 236) / (s.n - 1),
          );
          if (s.used.length > prior.length) {
            found++;
            explore();
            undo();
          } else rejected++;
          need(s.i === from && s.used.join() === prior.join() && historySteps.length === stack);
        }
        need(found > 0, 'all remaining moves blocked');
      }
      explore();
    }
    need(rejected > 0);
  }));
test('290 — an uninformative weighing can be rolled back without changing the secret', () =>
  exercise(290, () => {
    reset(3);
    s.secret = 7;
    press(113, 201);
    press(210, 201);
    press(210, 201);
    action('weigh');
    need(s.risky && s.left === 1 && s.set.length === 7 && historySteps.length === 1);
    undo();
    need(s.secret === 7 && s.left === 2 && s.log.length === 0 && s.hints === 1);
    for (let i = 0; i < 2 && !finished; i++) {
      action('hint');
      action('weigh');
    }
    check();
    need(s.set[0] === 7);
  }));
test('296 — try every first transfer, finish from the resulting position, preserve resources on rejection', () =>
  exercise(296, () => {
    const hit = (k) => press(54 + (k % 5) * 78, 58 + floor(k / 5) * 79);
    let rejected = 0,
      legal = 0;
    for (let l = 0; l < G.count; l++) {
      reset(l);
      let original = clone(s);
      for (let [i, a] of original.map.entries())
        if (a === 2)
          for (let [j, b] of original.map.entries())
            if (!b) {
              s = clone(original);
              historySteps = [];
              finished = null;
              hit(i);
              hit(j);
              if (s.m === 0) {
                rejected++;
                need(!historySteps.length && s.map.join() === original.map.join());
              } else legal++;
              for (let k = 0; k < 10 && !finished; k++) {
                action('hint');
                need(s.hint);
                s.hint.forEach(hit);
              }
              check();
            }
    }
    need(rejected === 76 && legal > 1000);
  }));
test('298 — 54 rejected draws fall back to an encounter with a valid plan', () =>
  exercise(298, () => {
    reset(0);
    // The same shuffle produces [1,3,2] at both initial health bonuses.
    // All 24 formations win those matchups, so the sampler rejects all 54.
    const rng = random(68596),
      drawValues = seq(5, () => rng());
    let calls = 0;
    R = () => drawValues[calls++ % 5];
    G.init();
    need(calls === 270 && s.enemies.join() === '0,1,2' && s.bonus === 1 && s.variants === 5);
    R = random(916);
    for (let j = 0; j < 5; j++) {
      const slots = [
        [76, 300],
        [210, 300],
        [344, 300],
        [210, 405],
      ];
      for (let i = 0; i < 3; i++) {
        let k = s.team.indexOf(s.plan[i]);
        need(k >= 0);
        if (i !== k) {
          press(...slots[i]);
          press(...slots[k]);
        }
      }
      action('fight');
      go(1300);
      need(s.round === j + 1);
      if (s.pick) press(143, 200);
    }
    check();
  }));
test('291 — a shallow throw is recoverable without losing the rest of the order', () =>
  exercise(291, () => {
    for (let l = 0; l < G.count; l++) {
      reset(l);
      G.down(210, 311);
      G.up(210 + s.side * 111, 260);
      go(85);
      need(s.lives === 2 && !s.flight && !finished);
      for (let j = 0; j < s.goal; j++) {
        let height = ((s.gold ? 2 : 1) * 100) / (s.bias * [1, 0.82, 1.22][s.type]);
        if (height < 67) height *= s.gold ? 2 : 3;
        G.down(210, 311);
        G.up(210 + s.side * 111, 311 - height);
        go(85);
        need(s.served === j + 1);
      }
      check();
    }
  }));
test('300 — hints continue after wrong turns and an unsuccessful test run', () =>
  exercise(300, () => {
    const rotate = (i) => press(64 + (i % 4) * 97, 61 + floor(i / 4) * 59);
    for (let l = 0; l < G.count; l++) {
      const r = random(867 + l);
      for (let trial = 0; trial < 12; trial++) {
        reset(l);
        for (let i = 0; i < 20; i++) rotate(floor(r() * s.a.length));
        const before = s.a.join();
        action('play');
        go(215);
        need(s.a.join() === before);
        if (!finished) {
          need(!s.play);
          for (let n = 0; n < 20; n++) {
            action('hint');
            if (s.hint == null) break;
            rotate(s.hint);
          }
          action('play');
          go(215);
        }
        check();
      }
    }
  }));
