(() => {
  'use strict';
  const ID = 'pole-raft',
    W = 460,
    H = 530,
    stages = 12,
    canPair = false,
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
  const focusedActions = new Map();
  let readyTime = 0;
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
  const ledger = BooplandResult.openBook(ID, stages, free, refreshRecord, {
    validTrace: (x, i, a) =>
      Array.isArray(x) &&
      x.length === 2 &&
      x.every(Number.isSafeInteger) &&
      x[1] >= 0 &&
      (!i || x[1] >= a[i - 1][1]),
  });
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
    if (readyTime > 0 && phase === 'live' && !dialog) tip = 'prepare';
    put('dots', a.startsWith('✓ ') && a.endsWith(' ✓') ? a.slice(0, -2) : a);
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
    readyTime = 0;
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
            t('detail') + '\n\n' + t('lever') +
            (game.advice ? '\n\n' + t('advice') : '')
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
    if (resuming && dialog && phase === 'live') readyTime = 0.84;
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
    if (readyTime > 0 && phase === 'live') {
      readyTime = Math.max(0, readyTime - dt);
    } else if (phase === 'live' && dt > 0) {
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
    if (down) readyTime = 0;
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
      readyTime = 0;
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
    readyTime = 0;
    keys.add(e.code);
    if (['Space', 'Enter'].includes(e.code) && ['act', 'act2'].includes(e.target.id)) {
      let slot = e.target.id === 'act' ? 0 : 1;
      focusedActions.set(e.code, slot);
      act(slot, true);
      return;
    }
    if (game.key) game.key(e.code, true);
    else if (e.code === 'Space' || e.code === 'Enter') act(0, true);
  });
  window.addEventListener('keyup', (e) => {
    if (!keys.delete(e.code) || phase !== 'live' || dialog) return;
    if (focusedActions.has(e.code)) {
      act(focusedActions.get(e.code), false);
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
    return n > max ? n + ' ✓' : n + ' / ' + max;
  }
  function track(x, y, w, f, col = green, h = 10) {
    box(x, y, w, h, h * 0.48, '#e7d3ae', '#af8f61', 1.2);
    if (f > 0) box(x + 0.7, y + 0.7, (w - 1.4) * clamp(f, 0, 1), h - 1.4, h * 0.45, col, null);
  }
  function jewel(x, y, r = 13, c = gold) {
    group(
      x,
      y,
      () => {
        path('M0 -15L5 -5 15 -4 8 4 9 14 0 9 -10 14 -8 4 -15 -4 -5 -6Z', c, soft, 1.6);
        line(-4, -4, 0, -10, cream, 2);
      },
      r / 15,
    );
  }
  function settle(x, y, c, good = true) {
    box(x - 17, y - 17, 34, 34, 13, cream, c, 2);
    if (good) {
      line(x - 9, y, x - 3, y + 7, c, 4);
      line(x - 3, y + 7, x + 9, y - 8, c, 4);
    } else {
      line(x - 7, y - 7, x + 7, y + 7, c, 4);
      line(x - 7, y + 7, x + 7, y - 7, c, 4);
    }
  }
  function ribbonHeart(x, y, size = 12, c = salmon) {
    group(
      x,
      y,
      () => path('M0 12Q-20 -1 -10 -10Q-4 -14 0 -7Q5 -14 11 -9Q19 0 0 12Z', c, soft, 1.25),
      size / 12,
    );
  }
  function hearts(x, y, hp, max) {
    for (let i = 0; i < max; i++) ribbonHeart(x + i * 29, y, 11, i < hp ? salmon : cream);
  }
  function gap1(x, y, a, b, X, Y) {
    let dx = X - a,
      dy = Y - b,
      t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return dist(x, y, a + dx * t, b + dy * t);
  }
  function rate(won, clean, perfect) {
    return !won ? 0 : perfect ? 3 : clean ? 2 : 1;
  }

  function raft(x, y, angle, sc, paddle = true) {
    group(
      x,
      y,
      () => {
        oval(0, 4, 35, 42, '#477d7b40', null);
        for (let i = -2; i <= 2; i++) {
          let u = i * 11;
          box(
            u - 5,
            -37 + Math.abs(i) * 3,
            11,
            76 - Math.abs(i) * 4,
            5,
            tint('#ffdc87', '#c38f51', -30, 61),
            soft,
            1.7,
          );
          for (let j of [-1, 1]) line(u - 4, 17 * j, u + 4, 17 * j, soft, 2);
          line(u - 2, 0, u - 2, 16, cream, 1);
        }
        for (let j of [-1, 1]) {
          line(-28, 22 * j, 28, 22 * j, ink, 4);
          line(-29, 23 * j, 29, 23 * j, sand, 2);
        }
        oval(0, 5, 15, 18, green);
        animal(0, -11, 'bear', 0.68, 0, 0);
        if (paddle) {
          line(-30, 37, 26, -41, soft, 6);
          line(-31, 37, 25, -41, gold, 2);
        }
      },
      sc,
      angle,
    );
  }
  function create(lv) {
    const rnd = seed(570 + lv * 31 + shuffle),
      bends = Math.min(9, 3 + Math.floor(lv * 0.61) + (tour ? 2 : 0)),
      span = 292 - lv * 2,
      width = 108 - lv * 1.5;
    const unit = 74 + lv * 2.6,
      length = (bends + 1) * span,
      sign = rnd() < 0.5 ? -1 : 1,
      amplitude = 94 + lv * 0.6;
    const turns = Array.from({ length: bends + 3 }, (_, i) =>
      i && i <= bends ? (i % 2 ? -1 : 1) * sign * (amplitude + rnd() * 6) : 0,
    );
    const center = (s) => {
      let z = clamp(s / span, 0, bends + 1),
        i = Math.floor(z);
      return 230 + mix(turns[i], turns[i + 1], 0.5 - 0.5 * Math.cos(Math.PI * (z - i)));
    };
    const rings = Array.from({ length: bends }, (_, i) => ({
      s: (i + 1) * span,
      x: center((i + 1) * span) + (i % 2 ? 1 : -1) * sign * (tour ? -6 : 28),
      passed: false,
      got: false,
    }));
    const history = [],
      record = stage === free ? null : book.traces[stage];
    let x = 230,
      s = 0,
      vx = 0,
      vy = unit,
      peg = null,
      dents = 0,
      safe = 0,
      count = 0,
      flags = 0,
      plants = 0,
      tip = '',
      hint = 0,
      id = null,
      chain = 0,
      best = 0;
    const hull = 4 + Math.floor(bends / 2),
      need = tour ? Math.ceil(bends * 0.73) : Math.ceil(bends * 0.54);
    function lift() {
      peg = null;
      id = null;
      vy = clamp(vy, unit * 0.82, unit * 1.31);
    }
    function cue(k) {
      tip = k;
      hint = 0.65;
    }
    function plant(px, ps, key) {
      if (peg) return;
      let offset = Math.abs(px - center(ps)),
        r = dist(x, s, px, ps);
      if (offset < width * 0.53 || offset > width + 7 || r < 28 || r > 154) {
        cue('deep');
        return;
      }
      let a = Math.atan2(s - ps, x - px);
      let side = Math.sign((x - px) * vy - (s - ps) * vx) || 1;
      if (Math.abs(x - px) < 18 || side * (x - px) < 0) {
        cue('deep');
        return;
      }
      peg = {
        x: px, s: ps, a, r, side, speed: clamp(Math.hypot(vx, vy), unit, unit * 1.35), rotation: 0,
        reach: r, neutral: r, short: Math.max(28, r - 39), long: Math.min(154, r + 39),
      };
      id = key;
      plants++;
      spark(px, 350 + s - ps);
    }
    function marker(side) {
      let mid = center(s);
      let r = (mid - x) * side,
        reach = clamp(r + width * 0.82, 34, 151);
      return reach - r >= width * 0.54 && reach - r <= width * 0.98 ? x + side * reach : null;
    }
    function assist(i, h) {
      const key = 'side' + i;
      if (!h) {
        if (id === key) lift();
        return;
      }
      let px = marker(i ? 1 : -1);
      if (px === null) {
        cue('deep');
        return;
      }
      if (peg && id !== key && typeof id === 'string') lift();
      plant(px, s, key);
    }
    function update(dt) {
      hint = Math.max(0, hint - dt);
      safe = Math.max(0, safe - dt);
      if (peg) {
        const p = peg;
        const pull = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
        if (pull) p.reach = clamp(p.reach + pull * dt * 113, p.short, p.long);
        // Slide the grip gradually. Limit inward travel so a tight turn cannot reverse the current.
        const step = Math.min(p.speed * 0.85, Math.max(0, p.side * p.speed * Math.cos(p.a) * 0.85)) * dt;
        p.r += clamp(p.reach - p.r, -step, step);
        const da = (dt * p.speed) / p.r;
        p.a += p.side * da;
        p.rotation += da;
        x = p.x + p.r * Math.cos(p.a);
        s = p.s + p.r * Math.sin(p.a);
        vx = -p.side * p.speed * Math.sin(p.a);
        vy = p.side * p.speed * Math.cos(p.a);
        if (p.rotation > 1.4 || vy < unit * 0.24) lift();
      } else {
        let drift = (center(s + 35) - center(s - 35)) / 70;
        vy = mix(vy, unit, dt * 0.8);
        vx += dt * (-1.19 * vx + 0.67 * drift * unit);
        x += dt * vx;
        s += dt * vy;
      }
      if (s >= history.length * 18) history.push([Math.round(x), Math.round(now * 100)]);
      let mid = center(s),
        dx = x - mid,
        edge = width - 19;
      if (Math.abs(dx) > edge) {
        if (!safe) {
          dents++;
          safe = 1.55;
          chain = 0;
          cue('bank');
          spark(x, 350, false);
        }
        lift();
        x = mid + Math.sign(dx) * (edge - 3);
        vx = -Math.sign(dx) * unit * 0.88;
        vy = unit * 0.92;
      }
      for (let g of rings)
        if (!g.passed && s >= g.s) {
          g.passed = true;
          count++;
          if (Math.abs(x - g.x) < (tour ? 47 : 57)) {
            chain++;
            flags++;
            g.got = true;
            best = Math.max(best, chain);
            spark(g.x, 350);
            cue('hit');
          } else {
            chain = 0;
            cue('miss');
          }
        }
      if (s >= length || dents >= hull) {
        let won = s >= length && flags >= need && dents < hull;
        complete(
          flags * 220 + best * 55 + Math.max(0, (hull - dents) * 80 + 350 - plants * 13 - now * 4),
          rate(
            won,
            flags >= need && dents <= Math.ceil(hull / 2),
            flags === bends && dents <= 1 && plants <= bends * 2 + 2,
          ),
        );
      }
    }
    function draw() {
      const world = (t) => 350 + s - t;
      function bank(side) {
        let d = '';
        for (let k = 0; k <= 56; k++) {
          let y = 5 + k * 9.3;
          d += (k ? 'L' : 'M') + (center(s + 350 - y) + width * side) + ' ' + y;
        }
        return d;
      }
      const left = bank(-1);
      let area = left;
      for (let k = 56; k >= 0; k--) area += 'L' + (center(s + 345 - k * 9.3) + width) + ' ' + (5 + k * 9.3);
      path(area + 'Z', '#b5ded4', null);
      let deep = bank(-0.53);
      for (let k = 56; k >= 0; k--)
        deep += 'L' + (center(s + 345 - k * 9.3) + width * 0.53) + ' ' + (5 + k * 9.3);
      path(deep + 'Z', '#83bdc5', null);
      for (let k of [-1, 1]) {
        path(bank(k), null, soft, 2.4);
        dash(() => path(bank(k * 0.53), null, '#fff9d99e', 2), [6, 6]);
        for (let j = 0; j < 11; j++) {
          let yy = j * 55 + (s % 55) - 45,
            xx = center(s + 350 - yy) + width * k * 0.78;
          if (yy > 10 && yy < 510) {
            oval(xx, yy, 6, 3, '#d8cfa1', null);
            dot(xx + 7 * k, yy + 6, 2, sand);
          }
        }
      }
      if (Array.isArray(record)) {
        let h = record.findIndex((p) => Array.isArray(p) && Number.isFinite(p[1]) && p[1] > now * 100);
        if (h > 0 && Array.isArray(record[h - 1])) {
          let a = record[h - 1],
            b = record[h],
            f = clamp((now * 100 - a[1]) / (b[1] - a[1] || 1), 0, 1);
          let y = world(18 * (h - 1 + f));
          if (y > 0 && y < 510)
            group(0, 0, () => {
              ctx.globalAlpha = 0.31;
              raft(mix(a[0], b[0], f), y, 0, 0.8, false);
            });
        }
      }
      for (let g of rings) {
        let y = world(g.s);
        if (y < 6 || y > 517) continue;
        let r = tour ? 47 : 57;
        for (let k of [-1, 1]) {
          oval(g.x + r * k, y, 9, 7, g.passed ? (g.got ? green : salmon) : gold);
          line(g.x + r * k - 6, y, g.x + r * k + 6, y, cream, 2);
        }
        if (!g.passed) {
          dash(() => line(g.x - r + 11, y, g.x + r - 11, y, cream, 2));
          jewel(g.x, y, 12);
        }
      }
      if (world(length) > 0) {
        dash(() => line(150, world(length), 310, world(length), pine, 6));
        flag(296, world(length), green, 0.7);
      }
      if (peg) {
        let py = world(peg.s);
        oval(peg.x, py, 12, 7, null, paper, 3);
        line(peg.x, py, x, 350, ink, 7);
        line(peg.x, py, x, 350, gold, 4);
        group(peg.x, py, () => {
          for (let i = 12; i < peg.r - 19; i += 12) line(i, -2.5, i, 2.5, soft, 2);
          if (Math.abs(peg.reach - peg.neutral) > 1) {
            const color = peg.reach < peg.neutral ? salmon : pine;
            arrow(peg.r * 0.45, -11, peg.reach < peg.neutral ? Math.PI : 0, color, 0.66);
          }
        }, 1, -peg.a);
        let fx = x,
          fy = s,
          dx = vx,
          dy = clamp(vy, unit * 0.82, unit * 1.31),
          a = 0,
          c = pine;
        for (let i = 1; i <= 22; i++) {
          dy = mix(dy, unit, 0.08);
          dx += 0.1 * (-1.19 * dx + ((0.67 * (center(fy + 35) - center(fy - 35))) / 70) * unit);
          fx += 0.1 * dx;
          fy += 0.1 * dy;
          a = Math.atan2(-dy, dx);
          if (Math.abs(fx - center(fy)) > width - 19) {
            c = red;
            break;
          }
          if (rings[count] && fy >= rings[count].s) {
            c = Math.abs(fx - rings[count].x) < (tour ? 47 : 57) ? pine : soft;
            break;
          }
          if (i % 2 === 0) dot(fx, world(fy), 2.5, cream);
        }
        arrow(fx, world(fy), a, c, 0.85);
      } else {
        for (let side of [-1, 1]) {
          let px = marker(side);
          if (px !== null) oval(px, 350, 16, 12, '#fff8dfaa', pine, 1.6);
        }
      }
      for (let i of [-1, 1]) path(`M${x + i * 19} 369q${i * 7} 14 ${i * 12} 27`, null, cream, 3);
      if (!peg && Math.abs(vx) > 5) {
        let a = x + vx * 0.57,
          b = 350 - vy * 0.57;
        dash(() => line(x, 350, a, b, cream, 2.5));
        arrow(a, b, Math.atan2(-vy, vx), pine, 0.72);
      }
      raft(x, 350, Math.atan2(vx, vy), 0.9, !peg);
      if (safe > 0) oval(x, 350, 36, 42, null, salmon, 2);
      box(12, 10, 115, 35, 12, cream, sand, 1.25);
      txt(70, 28, '⚑ ' + tally(count, bends), 19);
      box(320, 10, 129, 35, 12, cream, sand, 1.25);
      txt(383, 28, '↻ ' + plants + '  ×' + chain, 18);
      track(18, 498, 424, s / length);
      bar('✦ ' + tally(flags, need), '♥ ' + (hull - dents), hint ? tip : peg ? 'grip' : 'hint');
    }
    return {
      draw,
      update,
      down(px, y, k) {
        let mx = marker(px > x ? 1 : -1);
        if (mx !== null && dist(px, y, mx, 350) < 21) plant(mx, s, k);
        else plant(px, s + 350 - y, k);
        if (peg && id === k) peg.startY = y;
      },
      move(px, y, k) {
        if (!peg || id !== k) return;
        const delta = y - peg.startY;
        peg.reach = clamp(peg.neutral + Math.sign(delta) * Math.max(0, Math.abs(delta) - 6) * 0.7,
          peg.short, peg.long);
      },
      up(px, y, k) {
        if (k === id) lift();
      },
      actions: ['left', 'right'],
      action: assist,
      key(k, h) {
        if (['ArrowLeft', 'KeyA'].includes(k)) assist(0, h);
        if (['ArrowRight', 'KeyD'].includes(k)) assist(1, h);
      },
      cancel: lift,
      trace: () => history,
      threeStars: () => I.t(ID + '.threeStars', { n: bends * 2 + 2 }),
      summary: () =>
        tally(flags, bends) + ' ✦   ↻ ' + plants + '   ·   ' + t('crashes') + ' ' + dents + '   ·   ' + now.toFixed(1) + 's',
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
