(() => {
  'use strict';
  const ID = 'chalk-rally',
    W = 460,
    H = 530,
    stages = 12,
    canPair = true,
    I = BooplandI18n;
  const el = (id) => document.getElementById(id),
    t = (k) => I.t(ID + '.' + k),
    cv = document.querySelector('canvas'),
    ctx = cv.getContext('2d'),
    field = el('field');
  field.style.setProperty('--ratio', H / W);
  const reduced = matchMedia('(prefers-reduced-motion:reduce)'),
    ptr = new Map(),
    keys = new Set(),
    effects = [];
  const cards = 6,
    free = stages + cards;
  let tour = 0,
    shuffle = 0,
    previous = 0,
    stage = 0,
    pair = false,
    game,
    phase = 'ready',
    dialog = '',
    returnFocus = null,
    outcome = null,
    now = 0,
    last = 0,
    handle = 0;
  const ledger = BooplandResult.openBook(ID, stages, free, refreshRecord);
  const { book } = ledger;
  let persist = ledger.persistent;
  function save() {
    persist = ledger.save(!tour);
  }
  function put(id, value) {
    let e = el(id);
    if (e.textContent !== value) e.textContent = value;
  }
  function bar(a, b, tip) {
    if (tour && phase === 'ready') tip = 'intro';
    put('dots', a);
    put('stat', b);
    put('tip', t(tip));
  }
  function spark(x, y, good = true) {
    if (reduced.matches) return;
    for (let i = 0; i < 13; i++) {
      let a = (i * TAU) / 13,
        r = 40 + Math.sin(i * 7) ** 2 * 91;
      effects.push({
        x,
        y,
        vx: Math.cos(a) * r,
        vy: Math.sin(a) * r - 38,
        life: 0.52,
        c: good ? [gold, green, '#fff7ca'][i % 3] : salmon,
      });
    }
  }
  function complete(points, stars, extra = '') {
    if (phase !== 'live') return;
    phase = 'ending';
    outcome = { points: Math.max(0, Math.round(points)), stars, extra };
    last = 0;
    ledger.refresh();
    previous = book.best[stage] || 0;
    if (!pair) {
      if (stage !== free && game.trace && outcome.points > previous) book.traces[stage] = game.trace();
      book.best[stage] = Math.max(book.best[stage] || 0, outcome.points);
      book.medals[stage] = Math.max(book.medals[stage] || 0, stars);
      if (!tour) book.level = stars ? Math.min(stage + 1, stages - 1) : stage;
      save();
    }
    clearHands();
    setTimeout(() => {
      if (phase === 'ending' && outcome) {
        phase = 'done';
        show('end');
      }
    }, 520);
  }
  function clearHands() {
    game?.cancel?.();
    ptr.clear();
    keys.clear();
    el('act').classList.remove('held');
    el('act2').classList.remove('held');
  }
  function refreshRecord() {
    let notice = window.BooplandFeed?.saveNote || (!persist ? t('temporary') : '');
    let medal = book.medals[stage] || 0;
    put(
      'record',
      (pair
        ? t('pair')
        : (medal ? '★'.repeat(medal) + '  ·  ' : '') + t('best') + ' ' + (book.best[stage] ?? '—')) +
        (notice ? '　' + notice : ''),
    );
  }
  function buttons() {
    let intro = phase === 'ready';
    el('special').hidden = !intro;
    put('special', tour ? t('choose') : '✦ ' + t('cup'));
    el('go').hidden = !intro;
    el('pair').hidden = !intro || !canPair;
    const list = game.actions || [];
    for (let i = 0; i < 2; i++) {
      let id = i ? 'act2' : 'act';
      el(id).hidden = intro || !list[i];
      if (list[i]) put(id, t(list[i]));
    }
    put(
      'levels',
      tour
        ? '✦ ' + (stage === free ? '∞' : tour + ' / ' + cards)
        : '▦ ' + String(stage + 1).padStart(2, '0') + ' / ' + stages,
    );
    const picker = el('levels');
    picker.title = t(tour ? 'cup' : 'choose');
    picker.setAttribute('aria-label', picker.title + ' ' + picker.textContent);
    refreshRecord();
    el('actions').hidden = !intro && !list.length;
  }
  function boot(level, duo = false, auto = false) {
    clearHands();
    stage = level;
    pair = duo;
    phase = auto ? 'live' : 'ready';
    now = 0;
    outcome = null;
    effects.length = 0;
    tour = stage >= stages ? stage - stages + 1 : 0;
    if (!auto) {
      shuffle = stage === free ? (Math.random() * 1e6) | 0 : 0;
      if (!duo && !tour && level !== book.level) {
        book.level = level;
        save();
      }
    }
    game = create(tour ? Math.min(11, 1 + tour + Math.floor(tour / 2)) : stage, pair);
    closeModal(false);
    buttons();
    resize();
  }
  function show(kind) {
    if (phase === 'ending') return;
    ledger.refresh();
    if (!dialog && phase === 'ready') returnFocus = document.activeElement;
    dialog = kind;
    clearHands();
    el('shade').hidden = false;
    document.querySelector('main').inert = true;
    let box = el('inside'),
      ops = el('options');
    box.replaceChildren();
    ops.replaceChildren();
    el('shade').classList.toggle('reading', kind === 'help');
    el('shade').classList.toggle('finished', kind === 'end');
    if (kind === 'help' || kind === 'end') box.tabIndex = 0;
    else box.removeAttribute('tabindex');
    const btn = (k, f, solid = false) => {
      let b = document.createElement('button');
      b.textContent = t(k);
      b.className = solid ? 'solid' : '';
      b.onclick = f;
      ops.append(b);
    };
    put('caption', t(kind === 'end' ? (pair ? outcome.extra : outcome.stars ? 'won' : 'lost') : kind));
    if (kind === 'help' || kind === 'pause') {
      box.textContent =
        kind === 'help'
          ? (tour ? t('cup') + ' · ' + t('rules') + '\n\n' : '') +
            t('guide') +
            '\n\n' +
            t('detail') + '\n\n' + t('moveRule') +
            (game.advice && (tour || ID === 'bread-brake') ? '\n\n' + t('advice') : '')
          : t('title') + '　' + el('levels').textContent;
      if (kind === 'help' && !pair) BooplandResult.goal(box, game.threeStars());
      btn(phase === 'ready' ? 'close' : 'resume', closeModal, true);
      if (phase !== 'ready') btn('retry', () => boot(stage, pair, true));
      btn(tour ? 'cup' : 'choose', () => show(tour ? 'cup' : 'choose'));
    } else if (kind === 'choose' || kind === 'cup') {
      const special = kind === 'cup',
        first = special ? stages : 0,
        last = special ? free + 1 : stages;
      const cap = el('caption');
      if (special) {
        let details = document.createElement('p');
        details.textContent = t('rules') + (game.advice ? ' ' + t('advice') : '');
        box.append(details);
      }
      let grid = document.createElement('div');
      grid.className = 'levelGrid';
      box.append(grid);
      for (let i = first; i < last; i++) {
        let b = document.createElement('button');
        b.className = i === stage ? 'solid' : '';
        b.textContent = i === free ? '∞' : String(i + 1 - first).padStart(2, '0');
        b.onclick = () => boot(i);
        grid.append(b);
      }
      ledger.bindGrid(grid, cap, first, last);
      if (special) {
        let b = grid.lastElementChild;
        b.prepend(t('mix') + ' ');
        b.style.gridColumn = 'span 2';
      }
      btn(special ? 'choose' : 'cup', () => show(special ? 'choose' : 'cup'));
      btn('close', () => (phase === 'done' ? show('end') : closeModal()));
    } else {
      refreshRecord();
      BooplandResult.show(box, t, {
        outcome,
        best: book.best[stage],
        previous,
        summary: game.summary(),
        medals: book.medals,
        range: [tour ? stages : 0, tour ? free + 1 : stages],
        target: game.threeStars(),
        pair,
      });
      if (!pair && outcome.stars && stage < (tour ? free - 1 : stages - 1))
        btn('next', () => boot(stage + 1), true);
      if (!pair && outcome.stars && stage === stages - 1) btn('cup', () => show('cup'), true);
      btn(
        'retry',
        () => boot(stage, pair, true),
        pair || !outcome.stars || stage === (tour ? free - 1 : stages - 1),
      );
      if (stage === free) btn('again', () => boot(free, pair, false), true);
      btn(tour ? 'cup' : 'choose', () => show(tour ? 'cup' : 'choose'));
    }
    const link = document.createElement('a');
    link.href = I.withLanguage('../../games.html');
    link.textContent = I.t('common.back');
    ops.append(link);
    requestAnimationFrame(() => {
      if (dialog === kind) {
        BooplandResult.focusPanel(box, ops);
      }
    });
  }
  function closeModal(resuming = true) {
    dialog = '';
    el('shade').hidden = true;
    document.querySelector('main').inert = false;
    if (resuming && phase === 'ready' && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
    last = 0;
    request();
  }
  function resize() {
    let z = Math.min(field.clientWidth / W, field.clientHeight / H),
      d = Math.min(2.4, devicePixelRatio || 1);
    if (z <= 0) return;
    cv.style.width = z * W + 'px';
    cv.style.height = z * H + 'px';
    cv.width = Math.round(W * z * d);
    cv.height = Math.round(H * z * d);
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    paint(0);
  }
  function paint(dt) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    game.draw();
    for (let f of effects) {
      f.life -= dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += dt * 220;
      if (f.life > 0)
        group(
          f.x,
          f.y,
          () => {
            ctx.globalAlpha *= Math.min(1, f.life * 5);
            diamond(0, 0, 3 + f.life * 6, f.c);
          },
          1,
          f.life * 5,
        );
    }
    while (effects.length && effects[0].life <= 0) effects.shift();
  }
  function request() {
    if (!handle && !dialog && !document.hidden && phase !== 'done') handle = requestAnimationFrame(tick);
  }
  function tick(ms) {
    handle = 0;
    if (dialog || document.hidden) return;
    let dt = last ? Math.min(0.05, (ms - last) / 1000) : 0;
    last = ms;
    if (phase === 'live') {
      let parts = Math.max(1, Math.ceil(dt * 120));
      for (let i = 0; i < parts && phase === 'live'; i++) {
        now += dt / parts;
        game.update(dt / parts);
      }
    }
    paint(dt);
    if (phase === 'live' || phase === 'ending') request();
  }
  function begin(duo) {
    boot(stage, duo, true);
  }
  el('go').onclick = () => begin(false);
  el('pair').onclick = () => begin(true);
  el('special').onclick = () => show(tour ? 'choose' : 'cup');
  el('levels').onclick = () => show(tour ? 'cup' : 'choose');
  el('pause').onclick = () => show('pause');
  el('help').onclick = () => show('help');
  function act(i, down) {
    el(i ? 'act2' : 'act').classList.toggle('held', down);
    game.action?.(i, down);
  }
  function coords(e) {
    let r = cv.getBoundingClientRect();
    return [
      clamp(((e.clientX - r.left) * W) / r.width, 0, W),
      clamp(((e.clientY - r.top) * H) / r.height, 0, H),
      e.pointerId,
    ];
  }
  for (let [node, slot] of [
    [cv, -1],
    [el('act'), 0],
    [el('act2'), 1],
  ]) {
    node.oncontextmenu = (e) => e.preventDefault();
    node.onpointerdown = (e) => {
      if (dialog || e.button !== 0) return;
      e.preventDefault();
      if (phase === 'ready' && node === cv) {
        begin(false);
        return;
      }
      if (phase !== 'live' || ([...ptr.values()].includes(slot) && slot !== -1)) return;
      node.setPointerCapture(e.pointerId);
      ptr.set(e.pointerId, slot);
      if (slot === -1) game.down?.(...coords(e));
      else act(slot, true);
    };
    node.onpointermove = (e) => {
      if (ptr.has(e.pointerId) && node === cv && phase === 'live') game.move?.(...coords(e));
    };
    node.onlostpointercapture = node.onpointercancel = (e) => {
      if (ptr.has(e.pointerId) && !dialog && phase === 'live') show('pause');
    };
    node.onpointerup = (e) => {
      if (!ptr.delete(e.pointerId) || phase !== 'live' || dialog) return;
      if (slot === -1) game.up?.(...coords(e));
      else act(slot, false);
    };
  }
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.code === 'Escape' && !e.repeat) {
      if (!dialog) show('pause');
      else if (phase !== 'done') closeModal();
      else if (dialog !== 'end') show('end');
      return;
    }
    if (dialog || e.target.closest?.('a')) return;
    if (
      !['Digit0', 'Digit1', 'Digit2', 'Space', 'KeyA', 'KeyD', 'KeyL', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(
        e.code,
      )
    )
      return;
    if (
      e.target.closest?.('button') &&
      ['Space', 'Enter'].includes(e.code) &&
      !['go', 'act', 'act2'].includes(e.target.id)
    )
      return;
    e.preventDefault();
    if (e.repeat && (phase !== 'live' || !/^(Arrow|Key[AD])/.test(e.code))) return;
    if (phase === 'ready') {
      begin(false);
      return;
    }
    if (phase !== 'live') return;
    keys.add(e.code);
    if (game.key) game.key(e.code, true);
    else if (e.code === 'Space' || e.code === 'Enter') act(0, true);
  });
  window.addEventListener('keyup', (e) => {
    if (!keys.delete(e.code) || phase !== 'live' || dialog) return;
    if (game.key) game.key(e.code, false);
    else if (e.code === 'Space' || e.code === 'Enter') act(0, false);
  });
  function autoPause() {
    if (phase === 'live' && !dialog) show('pause');
    else clearHands();
    last = 0;
  }
  window.addEventListener('blur', autoPause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) autoPause();
    else request();
  });
  window.addEventListener('pagehide', autoPause);
  window.addEventListener('pageshow', request);
  window.addEventListener('boopland:languagechange', () => {
    buttons();
    paint(0);
    if (dialog) show(dialog);
  });
  new ResizeObserver(resize).observe(field);
  const ink = '#634833',
    soft = '#a57a4c',
    sand = '#dfbc87',
    cream = '#fff6dc',
    paper = '#fffaf0',
    gold = '#f0b84e',
    salmon = '#d96a49',
    red = '#a3402e',
    blue = '#7ab4c2',
    sea = '#a4cfca',
    green = '#719066',
    pine = '#3c674e',
    TAU = 2 * Math.PI;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    mix = (a, b, t) => a + (b - a) * t,
    dist = (a, b, x, y) => Math.hypot(a - x, b - y);
  function seed(value) {
    let z = (value + 7) * 65483;
    return () => {
      z = (Math.imul(1664525, z) + 1013904223) >>> 0;
      return z / 4294967296;
    };
  }
  function group(x, y, draw, z = 1, r = 0, flip = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.scale(flip ? -z : z, z);
    draw();
    ctx.restore();
  }
  function tint(a, b, y, h) {
    let g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function fillStroke(p, f, k, w) {
    if (f) {
      ctx.fillStyle = f;
      ctx.fill(p);
    }
    if (k && w) {
      ctx.strokeStyle = k;
      ctx.lineWidth = w;
      ctx.stroke(p);
    }
  }
  function path(d, f = null, k = ink, w = 2.1) {
    fillStroke(new Path2D(d), f, k, w);
  }
  function line(x, y, X, Y, k = ink, w = 2) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.lineWidth = w;
    ctx.strokeStyle = k;
    ctx.stroke();
  }
  function oval(x, y, w, h, f, k = ink, b = 1.9, r = 0) {
    let p = new Path2D();
    p.ellipse(x, y, w, h, r, 0, TAU);
    fillStroke(p, f, k, b);
  }
  function dot(x, y, r, f = ink) {
    oval(x, y, r, r, f, null);
  }
  function box(x, y, w, h, r, f, k = ink, b = 2) {
    let p = new Path2D();
    p.roundRect(x, y, w, h, r);
    fillStroke(p, f, k, b);
  }
  function dash(fn, list = [6, 8]) {
    ctx.save();
    ctx.setLineDash(list);
    fn();
    ctx.restore();
  }
  function txt(x, y, str, size = 24, k = ink, width = W, bold = 650) {
    ctx.fillStyle = k;
    ctx.font = bold + ' ' + size + 'px "Segoe UI","PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y, width);
  }
  function shadow(x, y, w, h = 8) {
    oval(x - 3, y, w, h, '#86603c20', null);
    oval(x - 2, y, w * 0.72, h * 0.61, '#70422018', null);
  }
  function diamond(x, y, r = 10, f = gold) {
    group(x, y, () => path('M0 -12Q2 -2 10 0Q2 2 0 12Q-2 2 -10 0Q-2 -2 0 -12', f, null), r / 10);
  }
  function shine(x, y, r = 1) {
    group(
      x,
      y,
      () => {
        diamond(0, -5, 13, gold);
        diamond(-20, 6, 6, salmon);
        diamond(17, 3, 8, gold);
      },
      r,
    );
  }
  function arrow(x, y, angle = 0, color = pine, s = 1) {
    group(x, y, () => path('M-18 -3 -2 -4 -3 -11 16 0 -3 11 -2 4 -18 3Z', color, '#fff6da', 1.3), s, angle);
  }
  function ribbon(x, y, d = 0, col = salmon) {
    group(
      x,
      y,
      () => {
        path('M2 -2Q-32 -9 -46 -3L-37 2 -45 13Q-24 4 0 9', col);
        line(-7, 4, -29, 4, red, 1.3);
        box(-8, -3, 18, 12, 4, col);
      },
      1,
      d,
    );
  }
  function dial(x, y, w, v, lo, hi, bg = cream) {
    box(x, y, w, 14, 6, bg, soft, 1.4);
    box(x + w * lo, y + 1, w * (hi - lo), 12, 5, green, null);
    line(x + w * lo, y + 2, x + w * lo, y + 13, pine, 2);
    line(x + w * hi, y + 2, x + w * hi, y + 13, pine, 2);
    let xx = x + w * v;
    oval(xx, y + 7, 9, 11, tint(cream, gold, y - 2, 18), ink, 2.2);
    dot(xx, y + 7, 3, red);
  }
  function paws(x, y, r = 1, col = soft) {
    group(
      x,
      y,
      () => {
        oval(0, 3, 7, 5, col, null);
        dot(-7, -3, 2.6, col);
        dot(7, -3, 2.6, col);
        dot(0, -6, 3, col);
      },
      r,
    );
  }
  function animal(x, y, kind = 'bear', z = 1, angle = 0, face = 0, left = false) {
    group(
      x,
      y,
      () => {
        const rabbit = kind === 'rabbit',
          cat = kind === 'cat',
          mole = kind === 'mole',
          fox = kind === 'fox';
        let coat = rabbit ? '#fffbf0' : cat ? '#edac61' : mole ? '#97766a' : fox ? '#e18d4e' : '#d9a371';
        if (rabbit)
          for (let i of [-1, 1]) {
            oval(i * 12, -27, 8, 25, paper, ink, 1.9, i * 0.29);
            oval(i * 12, -28, 4.3, 18, '#eeb8a2', null, 1, i * 0.29);
          }
        if (mole || kind === 'bear')
          for (let i of [-1, 1]) {
            oval(i * 18, -16, 10, 10, coat);
            dot(i * 18, -16, 6, '#c87d60');
          }
        if (cat || fox)
          for (let i of [-1, 1])
            group(
              0,
              0,
              () => {
                path('M-2 -12Q-16 -28 -22 -27Q-26 -24 -24 -3Z', coat);
                path('M-11 -12L-20 -22 -21 -7Z', '#df8e75', null);
              },
              1,
              0,
              i > 0,
            );
        path(
          'M-25 6Q-29 -6 -20 -14Q-10 -21 2 -20Q21 -20 25 -4Q29 11 20 17Q2 27 -19 17Q-26 13 -25 6Z',
          tint(coat, rabbit ? '#f3dec2' : mole ? '#755446' : cat ? '#e08f48' : '#bb7b54', -20, 42),
          ink,
          1.9,
        );
        if (cat) {
          for (let i = -1; i <= 1; i++)
            path(`M${i * 9 - 3} -18 Q${i * 7} -4 ${i * 9 + 3} -18`, '#c5693f', null);
          for (let i of [-1, 1]) for (let j of [0, 6]) line(i * 23, j, i * 18, j + 1, '#bf693c', 2.4);
        }
        if (fox) path('M-24 2Q-9 3 1 9Q15 1 25 0Q24 21 1 21Q-22 21 -24 2', cream, null);
        if (mole) {
          path('M-24 -10Q0 -31 24 -9L26 -4Q10 -11 -25 -4Z', gold);
          box(-27, -8, 55, 6, 3, gold);
          oval(6, -10, 7, 7, cream);
          dot(6, -10, 4, '#fffdf7');
        }
        if (!rabbit && !fox) oval(3, 9, 12, 9, cream, null);
        for (let i of [-1, 1]) {
          let x = 2 + i * 11;
          oval(x + i * 5, 8, 4.6, 2.8, '#eb987a88', null);
          if (face === 1) path(`M${x - 4} 2q4 -6 8 0`, null, ink, 2.2);
          else if (face === 2) path(`M${x - 4} -1q4 5 8 0`, null, ink, 2.2);
          else {
            oval(x, 1, 2.5, 3.6, '#452c20', null);
            dot(x + 0.9, -0.1, 1, '#fff7dc');
          }
          if (cat || rabbit) {
            line(i * 16, 6, i * 32, 3, soft, 1);
            line(i * 17, 9, i * 32, 12, soft, 1);
          }
          line(i * 17, -10, i * 14, -12, '#fff2c493', 1.2);
        }
        oval(3, 6, mole ? 5 : 3, mole ? 3 : 2.2, mole ? '#d67765' : ink, null);
        if (face === 2) oval(3, 12, 2, 3, ink, null);
        else path('M-2 10Q0 14 3 10Q6 14 8 10', null, ink, 1.4);
      },
      z,
      angle,
      left,
    );
  }
  function flag(x, y, c = salmon, z = 1, left = false) {
    group(
      x,
      y,
      () => {
        line(0, 0, 0, -61, soft, 3.5);
        dot(0, -63, 4, gold);
        path('M1 -59Q14 -65 34 -52L24 -45 31 -34Q18 -39 1 -35Z', c);
        line(6, -50, 19, -46, cream, 2);
        line(6, -45, 15, -42, cream, 2);
      },
      z,
      0,
      left,
    );
  }
  function speed(x, y, z = 1, c = soft) {
    group(
      x,
      y,
      () => {
        line(0, -8, -21, -8, c, 2);
        line(0, 1, -36, 1, c, 2.6);
        line(0, 12, -14, 12, c, 2);
      },
      z,
    );
  }
  function stars(score, target, total) {
    return score >= total ? 3 : score >= Math.ceil((target + total) / 2) ? 2 : score >= target ? 1 : 0;
  }
  function tally(n, max) {
    return n + ' / ' + max;
  }

  function paddle(l, c, old = false) {
    group(
      l.x,
      l.y,
      () => {
        let w = l.w;
        line(-w, 0, w, 0, ink, 15);
        line(-w, 0, w, 0, c, 11);
        line(-w, -2, w, -2, old ? '#fff8ec55' : '#fff8ecbb', 3.4);
        for (let s of [-1, 1])
          for (let j = 0; j < 2; j++) line(s * (w - j * 5 - 5), -4, s * (w - j * 5 - 7), 4, cream, 1.45);
      },
      1,
      l.a,
    );
  }
  function ball(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 9, 12, 4);
        oval(0, 0, 10, 10, tint('#fff3ac', gold, -8, 17), ink, 2.1);
        path('M-5 -8Q-2 1 8 5', null, red, 2.25);
        oval(3, -6, 3, 1.8, paper, null);
      },
      z,
    );
  }
  function create(lv, duo) {
    const rnd = seed(13 + lv + shuffle),
      max = 149 - lv * 3,
      colors = [green, salmon],
      points = [0, 0],
      pads = [[], []];
    let orb,
      turn = 0,
      active = false,
      delay = 0.6,
      info = '',
      score = 0,
      won = -1,
      wait = 0,
      bounces = 0,
      round = 0,
      from = null,
      ghost = null,
      replacing = -1,
      blocked = false,
      warn = 0,
      id = null;
    const sets = [
      [],
      [[154, 265]],
      [
        [124, 227],
        [336, 303],
      ],
      [
        [303, 167],
        [157, 363],
      ],
      [
        [127, 182],
        [325, 348],
        [296, 240],
      ],
      [
        [91, 256],
        [369, 274],
        [228, 165],
      ],
      [
        [119, 202],
        [341, 328],
        [310, 146],
        [150, 384],
      ],
    ];
    const posts =
      tour === 7
        ? sets[1 + Math.floor(rnd() * 6)].map(([x, y]) => [x + (rnd() - 0.5) * 44, y + (rnd() - 0.5) * 34])
        : sets[tour];
    const goal = tour ? 4 : 3;
    let erasures = 0,
      bonuses = [0, 0],
      contacts = 0;
    function serve() {
      pads[0] = [];
      pads[1] = [];
      won = -1;
      wait = 0;
      bounces = 0;
      let a = (round % 2 ? -1 : 1) * (0.18 + rnd() * 0.51);
      orb = { x: 230, y: 265, dx: Math.sin(a), dy: Math.cos(a), touch: -1, bonus: -1 };
      beginDraw(round++ % 2);
      if (turn === 1) orb.dy *= -1;
    }
    function beginDraw(i) {
      turn = i;
      active = true;
      delay = 0.79;
      replacing = -1;
      blocked = false;
      ghost = null;
      from = null;
      id = null;
      warn = 0;
    }
    serve();
    function ai() {
      let y = 120 + rnd() * 76;
      let x = orb.x + ((y - orb.y) * orb.dx) / orb.dy,
        dx = orb.dx;
      while (x < 36 || x > 424) {
        x = x < 36 ? 72 - x : 848 - x;
        dx = -dx;
      }
      let error = (rnd() - 0.5) * (206 - lv * 7 + Math.min(65, bounces * 4));
      let p = {
        x: clamp(x + error, 91, 369),
        y,
        a: clamp(Math.asin(dx) * 0.44 + 0.5 * Math.atan2(x - 230, 310) + (rnd() - 0.5) * 0.64, -0.62, 0.62),
        w: max * (0.36 + 0.009 * lv),
      };
      commit(p);
    }
    function commit(p) {
      p.owner = turn;
      if (replacing >= 0) {
        pads[turn][replacing] = p;
      } else {
        if (pads[turn].length === 2) pads[turn].shift();
        pads[turn].push(p);
      }
      replacing = -1;
      blocked = false;
      active = false;
      ghost = null;
      from = null;
      id = null;
    }
    function sim(q, lines, step, real) {
      let { x, y, dx, dy } = q,
        nx = x + dx * step,
        ny = y + dy * step,
        hit = false;
      if (nx < 36 || nx > 424) {
        nx = nx < 36 ? 72 - nx : 848 - nx;
        dx = -dx;
        hit = true;
      }
      if (ny < 58 || ny > 472) {
        if (nx > 107 && nx < 353) {
          q.y = ny;
          q.x = nx;
          return ny < 58 ? 2 : 3;
        }
        ny = ny < 58 ? 116 - ny : 944 - ny;
        dy = -dy;
        hit = true;
      }
      for (let [cx, cy] of posts) {
        const d = dist(nx, ny, cx, cy);
        if (d > 30 || d < 0.01) continue;
        const ux = (nx - cx) / d,
          uy = (ny - cy) / d,
          dot = dx * ux + dy * uy;
        if (dot >= 0) continue;
        dx -= 2 * dot * ux;
        dy -= 2 * dot * uy;
        if (Math.abs(dy) < 0.23) {
          dy = Math.sign(dy || 1) * 0.23;
          dx = Math.sign(dx) * Math.sqrt(1 - dy * dy);
        }
        nx = cx + 30.1 * ux;
        ny = cy + 30.1 * uy;
        q.bonus = q.touch;
        if (real) contacts++;
        hit = true;
        break;
      }
      for (let l of lines) {
        let u = Math.cos(l.a),
          v = Math.sin(l.a);
        let h = (y - l.y) * u - (x - l.x) * v,
          d = -dx * v + dy * u;
        if (
          h * d >= 0 ||
          Math.abs(h) > 16 + step ||
          Math.abs(h + d * step) > 16 ||
          Math.abs((nx - l.x) * u + (ny - l.y) * v) > l.w + 5
        )
          continue;
        if (q.touch !== l.owner) q.bonus = -1;
        q.touch = l.owner;
        dx += 2 * d * v;
        dy -= 2 * d * u;
        if (Math.abs(dy) < 0.27) {
          dy = Math.sign(dy || 1) * 0.27;
          dx = Math.sign(dx) * Math.sqrt(1 - dy * dy);
        }
        nx = x + dx * step;
        ny = y + dy * step;
        hit = true;
        break;
      }
      Object.assign(q, { x: nx, y: ny, dx, dy });
      if (hit && real) {
        spark(nx, ny);
        bounces++;
      }
      return hit ? 1 : 0;
    }
    function allowed() {
      return !turn || duo;
    }
    function update(dt) {
      warn = Math.max(0, warn - dt);
      if (won >= 0) {
        if ((wait -= dt) <= 0) {
          if (points[won] >= goal)
            complete(
              300 * points[0] + score,
              duo ? 1 : won ? 0 : Math.max(1, 3 - Math.floor((points[1] * 3) / goal)),
              won ? 'rightWin' : 'leftWin',
            );
          else serve();
        }
        return;
      }
      if (active) {
        if (!allowed() && (delay -= dt) <= 0) ai();
        return;
      }
      let r = sim(orb, [...pads[0], ...pads[1]], dt * (249 + lv * 9 + Math.min(90, bounces * 12)), true);
      if (r > 1) {
        won = r - 2;
        let extra = tour && orb.bonus === won;
        if (extra) bonuses[won]++;
        points[won] = Math.min(goal, points[won] + (extra ? 2 : 1));
        wait = 0.9;
        spark(orb.x, orb.y);
        return;
      }
      if (bounces > 34) {
        serve();
        return;
      }
      if ((turn === 0 && orb.y < 265) || (turn === 1 && orb.y > 265)) {
        if (!turn) score += 14;
        beginDraw(1 - turn);
      }
    }
    function forecast() {
      const q = { ...orb }, copy = pads[turn].slice();
      if (ghost && !blocked) {
        if (replacing >= 0) copy[replacing] = ghost;
        else { if (copy.length === 2) copy.shift(); copy.push(ghost); }
      }
      const lines = turn ? [...pads[0], ...copy] : [...copy, ...pads[1]];
      let b = 0;
      for (let n = 1; n < 700; n++) {
        let r = sim(q, lines, 2, false);
        if (n % 6 === 0) dot(q.x, q.y, 2.6, q.bonus >= 0 ? red : ghost ? pine : '#9c7049');
        if (r) {
          oval(q.x, q.y, r === 1 ? 7 : 10, r === 1 ? 7 : 10, cream, r > 1 ? salmon : pine, 2);
          if (r > 1 || ++b > 2 || !ghost) break;
        }
      }
    }
    function draw() {
      box(20, 43, 420, 444, 18, '#f9e6bd', soft, 2);
      if (active) box(25, turn ? 48 : 269, 410, 213, 15, turn ? '#efb98559' : '#bad19665', null);
      oval(230, 265, 53, 53, null, '#fff5dc', 4);
      dash(() => line(27, 265, 433, 265, paper, 3), [12, 9]);
      for (let i = 0; i < 2; i++) {
        let y = i ? 47 : 483,
          c = colors[i];
        line(107, y, 353, y, '#fcf2df', 15);
        line(107, y, 353, y, c, 2.7);
        for (let j = 0; j < goal; j++)
          oval(230 + (j - (goal - 1) / 2) * 40, i ? 22 : 508, 11, 11, j < points[i] ? gold : cream, c, 2.1);
        for (let x of [107, 353]) {
          box(x - 7, y - 10, 14, 20, 5, c);
          line(x - 4, y - 3, x + 4, y - 3, cream, 2);
        }
        animal(58, i ? 25 : 507, i ? 'bear' : 'rabbit', 0.73, i ? 0.1 : 0, won === i ? 1 : 0);
        for (let j = 0; j < pads[i].length; j++) {
          const rail = pads[i][j], selectable = active && allowed() && i === turn;
          ctx.save();
          if (selectable && ghost && (replacing === j || (replacing < 0 && !j && pads[i].length === 2))) ctx.globalAlpha = .29;
          paddle(rail, colors[i], pads[i].length === 2 && !j);
          if (selectable) {
            oval(rail.x, rail.y, 12, 12, cream, ink);
            txt(rail.x, rail.y, j + 1, 16, ink);
          }
          ctx.restore();
        }
      }
      for (let [x, y] of posts) {
        shadow(x, y + 20, 20, 4);
        oval(x, y, 20, 20, soft);
        oval(x, y - 3, 19, 19, gold);
        oval(x, y - 3, 13, 13, cream, soft, 1.2);
        diamond(x, y - 3, 9, salmon);
      }
      if (active && allowed()) {
        forecast();
        if (ghost) paddle(ghost, blocked ? red : colors[turn]);
        else if (!pads[turn].length) {
          let x = clamp(orb.x + ((turn ? -1 : 1) * 115 * orb.dx) / orb.dy, 93, 367),
            y = turn ? 150 : 380;
          let a = (turn ? 1 : -1) * clamp((Math.asin(orb.dx) + Math.atan2(x - 230, 340)) * 0.5, -0.63, 0.63);
          group(
            x,
            y,
            () => {
              dash(() => line(-56, 0, 57, 0, colors[turn], 6), [8, 8]);
              arrow(60, 0, 0, colors[turn], 0.83);
            },
            1,
            a,
          );
        }
      }
      if (won < 0) {
        ball(orb.x, orb.y);
        if (orb.bonus >= 0) {
          oval(orb.x, orb.y, 16, 16, null, gold, 3);
          txt(orb.x, orb.y - 24, '×2', 18, colors[orb.bonus]);
        }
      } else {
        shine(230, 217, 1.45);
        animal(230, 267, won ? 'bear' : 'rabbit', 1.3, 0.1, 1);
      }
      bar(
        points.join('  —  '),
        duo ? '2P' : '1P',
        won >= 0
          ? won
            ? 'rightWin'
            : 'leftWin'
          : active
            ? !allowed()
              ? 'cpu'
              : warn || blocked
                ? 'no'
                : ghost
                  ? id === null ? 'keyAim' : replacing >= 0 ? 'slide' : 'drop'
                  : pads[turn].length ? 'reuse' : turn
                    ? 'above'
                    : tour && !duo
                      ? 'intro'
                      : 'below'
            : tour
              ? 'bonus'
              : 'bounce',
      );
    }
    function pt(x, y) {
      return { x: clamp(x, 39, 421), y: turn ? clamp(y, 77, 232) : clamp(y, 298, 453) };
    }
    // Keep both endpoints inside the player's half. Star posts exclude the
    // entire segment, including its tips, for mouse and keyboard alike.
    function position(p) {
      const u = Math.cos(p.a), v = Math.sin(p.a);
      const rx = Math.abs(u) * p.w, ry = Math.abs(v) * p.w;
      p.x = clamp(p.x, 39 + rx, 421 - rx);
      p.y = turn ? clamp(p.y, 77 + ry, 232 - ry) : clamp(p.y, 298 + ry, 453 - ry);
      blocked = posts.some(([x,y]) => {
        const k = clamp((x-p.x)*u + (y-p.y)*v, -p.w, p.w);
        return dist(x,y,p.x+k*u,p.y+k*v) < 27;
      });
      ghost = p;
    }
    function steer(k, down) {
      if (!down || !active || !allowed() || id !== null || k === 'KeyL') return;
      warn = 0;
      if (k === 'Digit1' || k === 'Digit2') {
        const i = k === 'Digit1' ? 0 : 1;
        if (!pads[turn][i]) return;
        replacing = i;
        position({ ...pads[turn][i] });
        return;
      }
      if (k === 'Digit0' || !ghost) {
        replacing = -1;
        const y = turn ? 150 : 380;
        position({x: orb.x + (y - orb.y) * orb.dx / orb.dy, y, w: max / 2, a: 0, owner: turn});
        if (k === 'Digit0') return;
      }
      if (k === 'Enter' || k === 'Space') {
        if (!blocked) commit(ghost);
        return;
      }
      const dx = k === 'ArrowLeft' ? -9 : k === 'ArrowRight' ? 9 : 0;
      const dy = k === 'ArrowUp' ? -9 : k === 'ArrowDown' ? 9 : 0;
      const da = k === 'KeyA' ? -.055 : k === 'KeyD' ? .055 : 0;
      position({ ...ghost, x: ghost.x + dx, y: ghost.y + dy, a: ghost.a + da });
    }
    function move(x, y, k) {
      if (k !== id || !from) return;
      if (replacing >= 0) {
        const old = pads[turn][replacing];
        if (dist(x,y,from.x,from.y)<9) { ghost = null; blocked = false; return; }
        position({ ...old, x: old.x + x - from.x, y: old.y + y - from.y });
        return;
      }
      let p = pt(x, y),
        a = Math.atan2(p.y - from.y, p.x - from.x),
        w = Math.min(max, dist(p.x, p.y, from.x, from.y)) / 2;
      if (tour) {
        for (let [cx, cy] of posts) {
          let u = Math.cos(a),
            v = Math.sin(a),
            sx = cx - from.x,
            sy = cy - from.y;
          let t = sx * u + sy * v,
            offset = sx * v - sy * u;
          if (Math.abs(offset) > 27) continue;
          let chord = Math.sqrt(27 ** 2 - offset ** 2);
          if (t + chord >= 0) w = Math.max(0, Math.min(w, (t - chord) / 2));
        }
      }
      ghost = w < 10 ? null : { x: from.x + Math.cos(a) * w, y: from.y + Math.sin(a) * w, a, w, owner: turn };
    }
    return {
      draw,
      update,
      key: steer,
      down(x, y, k) {
        if (!active || !allowed() || id !== null) return;
        if (turn ? y > 247 : y < 283) {
          warn = 1;
          return;
        }
        ghost = null;
        blocked = false;
        replacing = pads[turn].findIndex(p => dist(x, y, p.x, p.y) <= 23);
        from = pt(x, y);
        id = k;
        warn = 0;
      },
      move,
      up(x, y, k) {
        if (k !== id) return;
        move(x, y, k);
        if (blocked) {
          from = ghost = id = null;
          replacing = -1;blocked = false;warn = 1;
          return;
        }
        if (ghost) commit(ghost);
        else {
          replacing = -1;
          if (dist(x, y, from.x, from.y) > 22) {
            warn = 1;
            from = null;
            id = null;
            return;
          }
          let i = tour
            ? pads[turn].findIndex((l) => {
                let u = Math.cos(l.a),
                  v = Math.sin(l.a),
                  dx = x - l.x,
                  dy = y - l.y;
                return Math.abs(dx * v - dy * u) < 25 && Math.abs(dx * u + dy * v) < l.w + 14;
              })
            : -1;
          if (i >= 0) {
            erasures++;
            pads[turn].splice(i, 1);
            spark(x, y);
            active = false;
          } else warn = 1;
          from = null;
          id = null;
        }
      },
      cancel() {
        replacing = -1;blocked = false;
        from = null;
        id = null;
        ghost = null;
      },
      threeStars: () => I.t(ID + '.threeStars', { n: goal === 4 ? '4–0 / 4–1' : '3–0' }),
      summary: () =>
        points.join('  —  ') + (tour ? '\n✦ ' + bonuses.join('  —  ') + '   ·   ↶ ' + erasures : ''),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
