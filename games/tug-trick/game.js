(() => {
  'use strict';
  const ID = 'tug-trick',
    W = 560,
    H = 440,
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
    focusedActions = new Map(),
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
    if (ptr.size || keys.size) game?.cancel?.();
    ptr.clear();
    keys.clear();
    focusedActions.clear();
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
            t('detail') + '\n\n' + t('rescue') +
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
  function act(i, down, source) {
    el(i ? 'act2' : 'act').classList.toggle('held', down);
    game.action?.(i, down, source);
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
      if (phase !== 'live') return;
      node.setPointerCapture(e.pointerId);
      ptr.set(e.pointerId, slot);
      if (slot === -1) game.down?.(...coords(e));
      else act(slot, true, e.pointerId);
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
      else act(slot, false, e.pointerId);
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
      !['Space', 'KeyA', 'KeyD', 'KeyL', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(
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
    if (e.repeat) return;
    if (phase === 'ready') {
      begin(false);
      return;
    }
    if (phase !== 'live') return;
    keys.add(e.code);
    if (['Space', 'Enter'].includes(e.code) && ['act', 'act2'].includes(e.target.id)) {
      const slot = e.target.id === 'act' ? 0 : 1;
      focusedActions.set(e.code, slot);
      act(slot, true, e.code);
      return;
    }
    if (game.key) game.key(e.code, true);
    else if (e.code === 'Space' || e.code === 'Enter') act(0, true);
  });
  window.addEventListener('keyup', (e) => {
    if (!keys.delete(e.code) || phase !== 'live' || dialog) return;
    if (focusedActions.has(e.code)) {
      act(focusedActions.get(e.code), false, e.code);
      focusedActions.delete(e.code);
      return;
    }
    if (game.key) game.key(e.code, false);
    else if (e.code === 'Space' || e.code === 'Enter') act(0, false);
  });
  for (let i of [0, 1])
    el(i ? 'act2' : 'act').onclick = (e) => {
      if (e.detail === 0 && !dialog && phase === 'live') {
        act(i, true);
        act(i, false);
      }
    };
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

  function tugger(x, y, side, lean, fall, heel) {
    group(
      x,
      y,
      () => {
        shadow(0, 9, 73);
        let cloth = side ? salmon : green,
          fur = side ? '#ba7b4f' : cream;
        for (let j of [-1, 1])
          group(
            j * 32,
            0,
            () => {
              path('M-10 -34L-8 -6Q-11 6 19 5Q34 2 26 -10L9 -16 11 -33Z', fur);
              for (let i = 0; i < 3; i++) line(11 + i * 4, -2, 12 + i * 4, 2, soft, 1);
            },
            1,
            j === 1 ? heel * 0.35 : -0.13,
          );
        group(
          -25 * lean - 21 * fall,
          -44 + fall * 33,
          () => {
            path(
              'M-30 15Q-40 -12 -20 -37L14 -44Q40 -35 34 5L23 23Q0 34 -30 15Z',
              tint(cloth, side ? '#be563a' : pine, -35, 58),
            );
            path('M-31 10Q-2 22 33 5', null, cream, 4);
            ribbon(-24, -25, 0.26, side ? gold : salmon);
            animal(3, -58, side ? 'bear' : 'rabbit', 1.45, -0.1, fall > 0.3 ? 2 : heel > 0.5 ? 1 : 0);
          },
          1,
          -lean * 0.48 - fall * 0.76,
        );
        for (let i of [0, 1]) {
          let sy = -49 - 28 * lean + fall * 16;
          line(-14 * lean, -48 + fall * 25, 37 + i * 24, sy, ink, 24);
          line(-14 * lean, -48 + fall * 25, 37 + i * 24, sy, cloth, 20);
          oval(37 + i * 24, sy, 13, 12, fur);
        }
        if (heel > 0.5) {
          for (let j = -1; j <= 1; j++) line(60, -15 + j * 11, 73, -19 + j * 14, red, 2.2);
        }
      },
      1,
      0,
      side === 1,
    );
  }
  function create(lv, duo) {
    const rnd = seed(412 + lv + shuffle),
      limit = 70;
    let pos = 0,
      arms,
      brain,
      age = 0,
      paused = 0,
      wins = [0, 0],
      falls = [0, 0],
      lastWinner = 0,
      brisk = 0,
      slip = 0,
      roundClock = 0;
    const sequences = ['', 'GHGH', 'GLGG', 'LHHG', 'LHGLH', 'GHLHGL', 'LGHLGLLH'];
    let drums = sequences[tour] || Array.from({ length: 12 }, () => 'GHL'[Math.floor(rnd() * 3)]).join('');
    const pulses = [0, 0];
    let beat = 0,
      remain = 1,
      span = 1,
      pulseFlash = 0,
      lastPulse = [false, false];
    function cue() {
      return drums[beat % drums.length];
    }
    function pulse() {
      const required = cue();
      lastPulse = arms.map((a, i) => {
        const right =
          !a.stun &&
          (required === 'H'
            ? !a.grab && roundClock - a.touched < 1.65
            : required === 'L'
              ? a.held >= 0.7 && a.grab
              : a.held >= 0.16 && a.grab);
        if (right) {
          pulses[i]++;
          a.fatigue = 0;
          spark(i ? 451 : 109, 110);
        }
        return right;
      });
      if (lastPulse[0] !== lastPulse[1]) pos += lastPulse[0] ? -28 : 28;
      pulseFlash = 0.52;
      beat++;
      remain = span = tour < 4 ? 1.68 - tour * 0.08 : 1.19 + 0.3 * (beat % 3 === 0) + 0.22 * rnd();
    }
    const reset = () => {
      beat = (wins[0] + wins[1]) % drums.length;
      remain = span = 1.64;
      pulseFlash = 0;
      arms = [0, 1].map(() => ({
        grab: false,
        touched: -9,
        held: 0,
        stun: 0,
        fatigue: 0,
        rescue: false,
        wait: 0,
        queued: false,
      }));
      brain = 0.65 - rnd() * 0.18;
      pos = 0;
      slip = 0;
      roundClock = 0;
      paused = 0;
    };
    reset();
    const canCatch = a => a.rescue && a.stun <= .9 && a.stun >= .39;
    function set(i, pull) {
      if ((!duo && i === 1 && !bot) || paused) return;
      let a = arms[i],
        b = arms[1 - i],
        side = i === 0 ? 1 : -1;
      // The first new press after a feint commits the catch. Keeping the
      // button down or mashing it before the circle opens cannot rescue you.
      if (pull && a.stun > 0 && a.rescue) {
        const caught = canCatch(a);
        a.rescue = false;
        if (caught) {
          a.stun = 0;
          a.fatigue = Math.max(.68, a.fatigue);
          spark(i ? 448 : 112, 148);
        }
      }
      if (a.stun > 0 || a.wait > 0 || pull === a.grab) return;
      if (pull) {
        a.grab = true;
        a.held = 0;
        return;
      }
      if (a.held >= 0.7 && a.held < 1.04) {
        a.queued = true;
        return;
      }
      a.grab = false;
      a.queued = false;
      a.wait = 0.135;
      if (a.held < 0.11) return;
      pos += side * (a.held < 0.24 ? 2 : 6);
      slip = side * 0.34;
      if (Math.abs(pos) >= limit) return;
      if (b.grab && b.held >= 0.7 && a.held > 0.2) {
        b.grab = false;
        b.queued = false;
        b.held = 0;
        b.stun = 1.07;
        b.rescue = true;
        falls[i]++;
        brisk = 1;
        pos -= side * 9;
        spark(i ? 126 : 434, 212);
      }
    }
    let bot = false;
    function update(dt) {
      age += dt;
      if (paused > 0) {
        paused -= dt;
        if (paused <= 0) {
          if (Math.max(...wins) === 3)
            complete(
              300 * wins[0] + falls[0] * 60 + pulses[0] * 45,
              duo ? 1 : wins[0] === 3 ? 3 - wins[1] : 0,
              wins[0] === 3 ? 'leftWin' : 'rightWin',
            );
          else reset();
        }
        return;
      }
      roundClock += dt;
      brisk = Math.max(0, brisk - dt);
      slip *= Math.exp(-dt * 10);
      if (tour) {
        pulseFlash = Math.max(0, pulseFlash - dt);
        remain -= dt;
        if (remain <= 0) pulse();
      }
      if (!duo) {
        if (tour && remain < 0.37 && cue() === 'H' && arms[1].grab && lv > 5) brain = 0;
        brain -= dt;
        let ai = arms[1];
        if (canCatch(ai) && ai.stun < .67 && lv >= 5) {
          if (rnd() < lv * .045) {
            bot = true;
            set(1, true);
            bot = false;
            brain = .43;
          } else ai.rescue = false;
        }
        if (brain <= 0 && !ai.wait && !ai.stun) {
          bot = true;
          set(1, !ai.grab);
          bot = false;
          brain = ai.grab
            ? lv > 2 && rnd() < lv * 0.04
              ? 0.48 + rnd() * 0.17
              : 0.83 + rnd() * 0.6
            : 0.54 - lv * 0.026 + rnd() * 0.23;
        }
      }
      for (let i = 0; i < 2; i++) {
        let a = arms[i];
        a.wait = Math.max(0, a.wait - dt);
        a.stun = Math.max(0, a.stun - dt);
        if (a.stun < .39) a.rescue = false;
        if (a.grab) {
          a.touched = roundClock;
          a.held += dt;
          a.fatigue = Math.min(1, a.fatigue + dt * 0.48);
          if ((a.queued && a.held >= 1.04) || a.held >= 2.16) {
            if (a.held >= 2.16) {
              a.grab = false;
              a.stun = 0.84;
              a.queued = false;
            } else {
              bot = true;
              set(i, false);
              bot = false;
            }
          }
        } else {
          a.held = 0;
          a.fatigue = Math.max(0, a.fatigue - dt * 0.82);
        }
      }
      let power = (a) =>
        a.grab ? Math.min(1, a.held * 4) * (0.75 + 0.55 * (a.held > 0.7)) * (1 - a.fatigue * 0.57) : 0;
      let factor = (tour ? 35 : 47) + Math.min(46, roundClock * 2.3);
      pos += (power(arms[1]) * (duo ? 1 : 0.79 + 0.022 * lv) - power(arms[0])) * dt * factor;
      if (Math.abs(pos) >= limit) {
        lastWinner = pos < 0 ? 0 : 1;
        wins[lastWinner]++;
        pos = lastWinner ? limit : -limit;
        paused = 1.1;
        spark(280 + pos, 224);
      }
    }
    function draw() {
      const signs = arms.map((a) => [
        Math.min(1, a.held / 0.78),
        Math.min(1, a.stun * 7),
        a.held >= 0.7 ? 1 : 0,
      ]);
      const base = 321;
      line(21, 331, 539, 331, soft, 2);
      line(57, 340, 503, 340, sand, 1.4);
      for (let i = 0; i < 2; i++) {
        let x = i ? 350 : 210;
        dash(() => line(x, 151, x, 330, red, 2.7));
        flag(x, 173, i ? salmon : green, 0.86, !!i);
        for (let j = 0; j < 3; j++) {
          let sx = (i ? 419 : 60) + j * 42;
          oval(sx, 58, 13, 13, j < wins[i] ? gold : cream, soft);
          if (j < wins[i]) diamond(sx, 58, 8, red);
        }
        let p = arms[i];
        if (p.rescue && !paused) {
          const x = i ? 448 : 112, y = 154;
          const active = canCatch(p);
          oval(x, y, 25, 25, cream, active ? pine : soft, 3);
          paws(x, y, 1.36, active ? pine : soft);
          ctx.beginPath();
          ctx.arc(x, y, 31, -Math.PI / 2, -Math.PI / 2 + TAU * clamp((p.stun - .39) / .51, 0, 1));
          ctx.lineWidth = 6;
          ctx.strokeStyle = active ? green : salmon;
          ctx.stroke();
        }
        dial(i ? 380 : 48, 381, 132, clamp(p.held / 1.5, 0, 1), 0.47, 0.71);
        tugger((i ? 438 : 122) + pos * 0.55, base, i, ...signs[i]);
      }
      let y = (i) => base - 49 - 28 * signs[i][0] + 16 * signs[i][1];
      let pathD = `M${157 + pos * 0.55} ${y(0)}Q${280 + pos * 1.45} ${(y(0) + y(1)) / 2 + Math.abs(slip) * 100 + 16} ${403 + pos * 0.55} ${y(1)}`;
      path(pathD, null, ink, 11);
      path(pathD, null, '#edbc73', 7);
      dash(() => path(pathD, null, soft, 3), [2, 7]);
      let knot = 280 + pos;
      let knotY = (y(0) + y(1)) / 2 + 8 + Math.abs(slip) * 50;
      group(knot, knotY, () => {
        path('M-7 0L-12 35 1 28 10 35 7 0Z', salmon);
        oval(0, 0, 11, 10, salmon);
      });
      txt(280, 55, wins[0] + '  ·  ' + wins[1], 30, pine);
      if (tour) {
        const c = cue(),
          tone = c === 'G' ? green : c === 'H' ? salmon : '#528696';
        box(199, 87, 162, 15, 7, cream, soft);
        box(200, 88, Math.max(1, (160 * remain) / span), 13, 6, tone, null);
        group(
          280,
          146,
          () => {
            oval(0, 0, 28, 28, cream, ink, 2);
            oval(0, 0, 24, 23, tone, soft);
            if (c === 'L') {
              arrow(0, 0, -Math.PI / 2, cream, 0.91);
            } else if (c === 'G') paws(0, 0, 1.75, cream);
            else oval(0, 0, 12, 12, null, cream, 4);
          },
          1 + 0.09 * pulseFlash,
        );
        for (let i = 0; i < 2; i++)
          txt(
            i ? 453 : 106,
            104,
            pulseFlash ? (lastPulse[i] ? '✓' : '×') : '♫ ' + pulses[i],
            23,
            pulseFlash && !lastPulse[i] ? red : pine,
          );
      }
      bar(
        '3 ★',
        duo ? '2P' : '1P',
        paused
          ? lastWinner
            ? 'rightWin'
            : 'leftWin'
          : tour
            ? cue() === 'L'
              ? 'blue'
              : cue() === 'H'
                ? 'release'
                : 'green'
            : brisk
              ? 'pull'
              : duo
                ? 'vs'
                : signs[1][2] && arms[0].grab
                  ? 'letgo'
                  : arms[0].stun
                    ? 'stun'
                    : 'hint',
      );
      for (let i = 0; i < (duo ? 2 : 1); i++) {
        const id = i ? 'act2' : 'act', active = !paused && canCatch(arms[i]);
        el(id).classList.toggle('held', arms[i].grab);
        el(id).classList.toggle('rescue', active);
        put(id, t(active ? 'catchRope' : controls[i]));
      }
    }
    // The pad, the canvas and keyboard shortcuts can hold the same end of the rope.
    const held = new Map();
    function pull(i, down, source = 'button' + i) {
      if (down) {
        const alreadyHeld = [...held.values()].includes(i);
        held.set(source, i);
        if (!alreadyHeld) set(i, true);
      } else if (held.delete(source) && ![...held.values()].includes(i)) set(i, false);
    }
    const controls = duo ? ['left', 'right'] : ['act'];
    return {
      actions: controls,
      draw,
      update,
      action: pull,
      down(x, y, id) {
        let i = duo && x > 280 ? 1 : 0;
        pull(i, true, id);
      },
      up(x, y, id) {
        pull(held.get(id), false, id);
      },
      key(k, h) {
        if (['KeyA', 'Space', 'ArrowLeft'].includes(k)) pull(0, h, k);
        if (duo && ['KeyL', 'ArrowRight'].includes(k)) pull(1, h, k);
      },
      cancel() {
        held.clear();
        for (let a of arms) {
          a.grab = false;
          a.held = 0;
          a.queued = false;
        }
      },
      threeStars: () => t('threeStars'),
      summary: () => wins.join('  —  ') + (tour ? '\n♫ ' + pulses.join('  —  ') : ''),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
