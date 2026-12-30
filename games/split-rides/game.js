(() => {
  'use strict';
  const ID = 'split-rides',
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
    validTrace: (x, i, a) => Number.isSafeInteger(x) && x >= 0 && (!i || x >= a[i - 1]),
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
            t('detail') +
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

  function carriage(x, y, col, dir, sc = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 36, 51, 7);
        for (let i of [-1, 1]) {
          oval(27 * i, 29, 10, 10, ink);
          dot(27 * i, 29, 5, sand);
          dot(27 * i, 29, 2, cream);
        }
        path('M-46 3L-42 -10Q-39 -14 -30 -14H29Q35 -14 40 1L48 7V28H-47Z', col);
        box(-43, -15, 84, 17, 5, cream);
        dash(() => line(-35, -6, 32, -6, soft, 1.1), [5, 4]);
        box(-35, 6, 52, 13, 3, '#dcf1e9');
        for (let i = 0; i < 2; i++) line(-17 + 17 * i, 7, -17 + 17 * i, 19, soft, 2);
        box(24, 5, 14, 12, 3, blue);
        dot(43, 20, 3, gold);
        line(-45, 24, 45, 24, cream, 2);
      },
      sc,
      0,
      dir < 0,
    );
  }
  function shoe(x, y, side, sc = 1) {
    group(
      x,
      y,
      () => {
        path('M-13 -18L3 -18L6 -7Q22 -6 21 4Q19 11 1 9L-14 8Z', side ? salmon : green);
        line(-13, 6, 18, 6, cream, 3);
        line(1, -6, 7, -2, cream, 1.7);
        line(-3, -4, 2, 0, cream, 1.6);
      },
      sc,
      0,
      !side,
    );
  }
  function splitBear(x, y, ps, flop = 0) {
    for (let p of ps) {
      line(x, y, p.x, p.y - 13, ink, 17);
      line(x, y, p.x, p.y - 13, '#c28a57', 13);
    }
    group(
      x,
      y,
      () => {
        box(-22, -33, 44, 38, 14, tint('#9bcaca', '#59999d', -28, 31));
        for (let i of [-1, 1]) {
          let xx = i * 35,
            yy = -24 - 10 * flop;
          line(0, -18, xx, yy, ink, 14);
          line(0, -18, xx, yy, blue, 10);
          oval(xx, yy, 8, 8, sand);
        }
        animal(0, -47, 'bear', 1, flop * 0.2, flop > 0.55 ? 2 : 0);
        ribbon(-19, -27, -0.09);
      },
      1,
      flop * 0.095,
    );
    for (let i of [0, 1]) shoe(ps[i].x, ps[i].y, i, 0.95);
  }
  function create(lv) {
    const rnd = seed(lv * 100 + 41 + shuffle),
      total = 6 + Math.floor(lv * 0.52) + (tour ? 2 : 0),
      need = Math.ceil(total * (tour ? 0.82 : 0.47));
    const rows = Array.from({ length: total + 1 }, (_, i) => ({
      a: i ? rnd() * TAU : 0.15,
      rate: 0.74 + lv * 0.024 + rnd() * 0.42,
      mark: i ? Math.floor(rnd() * 2) : -1,
      got: false,
    }));
    const laps = [0],
      record = stage === free ? null : book.traces[stage];
    const feet = [
        { i: 0, j: 0 },
        { i: 0, j: 1 },
      ],
      step = 104,
      reach = 192 - lv * 0.8;
    let camera = 0,
      held = -1,
      hand,
      grip = 0,
      spring = 0,
      tension = 0,
      life = 3,
      starsWon = 0,
      moves = 0,
      drops = 0,
      best = 0,
      tip = '',
      flash = 0,
      idx = null,
      tapped = null;
    const limit = total * (tour ? 6.1 : 7.35);
    function car(i, j) {
      let u = rows[i].a + now * rows[i].rate,
        side = j ? 1 : -1;
      return {
        i,
        j,
        x: 230 + side * (56 + 35 * (1 - Math.cos(u))),
        y: 423 - (i - camera) * step,
        dir: side * Math.sin(u),
      };
    }
    function at(k) {
      let f = feet[k],
        c = car(f.i, f.j);
      c.x += k ? 17 : -17;
      c.y -= 19;
      return c;
    }
    const together = () => feet[0].i === feet[1].i && feet[0].j === feet[1].j;
    const stride = () => reach + (spring >= 1 ? 68 : 0);
    function roof(k, i, j) {
      let p = at(1 - k),
        c = car(i, j);
      return (
        i >= Math.max(0, p.i) && i <= p.i + 1 && dist(p.x, p.y, c.x + (k ? 17 : -17), c.y - 19) <= stride() + 2
      );
    }
    function target(x, y) {
      let support = feet[1 - held];
      for (let i = support.i; i <= Math.min(total, support.i + 1); i++)
        for (let j = 0; j < 2; j++) {
          let c = car(i, j);
          if (Math.abs(x - c.x) < 55 && Math.abs(y - c.y + 3) < 48 && roof(held, i, j)) return { i, j };
        }
      return null;
    }
    function suggested(x, y) {
      let low = Math.min(feet[0].i, feet[1].i);
      for (let i = Math.min(low + 1, total); i >= low; i--)
        for (let j of [0, 1]) {
          let c = car(i, j);
          if (Math.abs(x - c.x) > 52 || y < c.y - 43 || y > c.y + 37) continue;
          let options = [0, 1].filter((k) => (feet[k].i !== i || feet[k].j !== j) && roof(k, i, j));
          if (!options.length) return null;
          const effort = (k) => feet[k].i * 500 + Math.abs(c.x + (k ? 17 : -17) - at(1 - k).x);
          options.sort((a, b) => effort(a) - effort(b));
          return { i, j, foot: options[0] };
        }
      return null;
    }
    function down(x, y, k) {
      if (held >= 0 || tapped) return;
      let a = at(0),
        b = at(1),
        r = dist(x, y, a.x, a.y),
        s = dist(x, y, b.x, b.y);
      if (Math.min(r, s) > 31 || y > (r < s ? a.y : b.y) + 14) {
        let q = suggested(x, y);
        if (q) {
          tapped = { ...q, x, y, k };
          return;
        }
      }
      if (Math.min(r, s) > 48) return;
      held = r < s ? 0 : 1;
      idx = k;
      grip = 0;
      hand = { x, y };
    }
    function release(x, y, k) {
      let q;
      if (tapped?.k === k) {
        let a = tapped;
        tapped = null;
        if (dist(x, y, a.x, a.y) > 24) return;
        if (!roof(a.foot, a.i, a.j)) {
          tip = 'short';
          flash = 0.62;
          return;
        }
        held = a.foot;
        q = { i: a.i, j: a.j };
      } else {
        if (held < 0 || idx !== k) return;
        q = target(x, y);
      }
      if (q) {
        if (q.i !== feet[held].i || q.j !== feet[held].j) {
          if (spring >= 1 && dist(at(1 - held).x, at(1 - held).y,
            car(q.i, q.j).x + (held ? 17 : -17), car(q.i, q.j).y - 19) > reach) {
            spark(x, y);
            tip = 'split';
            flash = 0.45;
          }
          moves++;
          spring = 0;
        }
        feet[held] = q;
        tension = 0;
        let r = rows[q.i];
        if (!r.got && r.mark === q.j) {
          starsWon++;
          r.got = true;
          spark(x, y);
        }
        best = Math.max(best, q.i);
      } else {
        tip = 'short';
        flash = 0.62;
      }
      held = -1;
      idx = null;
    }
    function fail() {
      life--;
      drops++;
      spring = 0;
      tension = 0;
      flash = 0.86;
      tip = held < 0 ? 'split' : 'timeout';
      tapped = null;
      const k = held < 0 ? (feet[0].i < feet[1].i ? 0 : 1) : held;
      feet[k] = { ...feet[1 - k] };
      held = -1;
      idx = null;
      spark(230, 392, false);
    }
    function update(dt) {
      // Both feet must stay on the same moving roof. Carry the stored push through the drag.
      if (held < 0 && together() && spring < 1) {
        spring = Math.min(1, spring + dt / 0.48);
        if (spring >= 1) {
          tip = 'spring';
          flash = 0.95;
        }
      }
      if (held !== -1) {
        grip += dt;
        if (grip > 1.35) fail();
      }
      let low = Math.min(...feet.map((f) => f.i));
      if (laps.length === low) laps.push(Math.round(now * 10));
      camera = mix(camera, low, 1 - Math.exp(-dt * 8));
      let a = at(0),
        b = at(1);
      if (held < 0 && dist(a.x, a.y, b.x, b.y) > reach)
        tension += dt * (1 + Math.max(0, dist(a.x, a.y, b.x, b.y) - reach) / 150);
      else if (held < 0) tension = Math.max(0, tension - dt * 2);
      if (tension > 0.91) fail();
      flash = Math.max(0, flash - dt);
      const lastStar = starsWon + 1 === need && !rows[total].got;
      if ((low === total && !lastStar) || life <= 0 || now >= limit) {
        const won = low === total && life > 0 && starsWon >= need;
        complete(
          Math.max(0, 145 * starsWon + best * 135 + life * 80 + Math.max(0, limit - now) * 9 - moves * 18),
          rate(
            won,
            life >= 2 && starsWon >= need,
            life === 3 && starsWon === total && moves <= total * 2 + 3,
          ),
        );
      }
    }
    function draw() {
      const min = Math.floor(camera);
      for (let i = Math.min(min + 4, total); i >= min; i--) {
        let y = car(i, 0).y;
        if (y < 42 || y > 457) continue;
        dash(() => line(18, y + 35, 442, y + 35, sand, 2));
        if (i === total) {
          flag(51, y + 9, green, 0.8);
          flag(409, y + 9, green, 0.8, true);
        }
        for (let j = 0; j < 2; j++) {
          let c = car(i, j),
            m = rows[i].mark === j && !rows[i].got;
          carriage(c.x, c.y, j ? '#ce805b' : '#719a83', c.dir);
          if (m) jewel(c.x, c.y - 34, 14);
          if (Math.abs(c.dir) > 0.37)
            arrow(c.x + (c.dir > 0 ? 1 : -1) * 60, c.y + 10, c.dir > 0 ? 0 : Math.PI, soft, 0.53);
          if (tapped?.i === i && tapped.j === j) box(c.x - 47, y - 19, 94, 39, 10, '#f3cb6b59', pine, 2.6);
          if (held >= 0 && roof(held, i, j)) {
            let q = target(hand.x, hand.y);
            let chosen = q?.i === i && q?.j === j;
            dash(() => box(c.x - 49, y - 24, 98, 33, 11, chosen ? '#acd9afaa' : null, pine, 3), [7, 5]);
            paws(c.x, y - 7, 1.2, pine);
          }
        }
      }
      if (Array.isArray(record) && laps.length > 1 && Number.isFinite(record[laps.length - 1])) {
        let diff = laps.at(-1) - record[laps.length - 1];
        txt(230, 21, (diff > 0 ? '+' : '') + (diff / 10).toFixed(1) + ' s', 19, diff > 0 ? red : pine);
      }
      let a = at(0),
        b = at(1),
        p = [a, b],
        hang = held !== -1;
      if (hang) {
        let support = p[1 - held],
          d = dist(hand.x, hand.y, support.x, support.y),
          f = Math.min(1, stride() / (d || 1));
        if (spring >= 1) dash(() => oval(support.x, support.y, stride(), stride(), null, pine, 2.7));
        dash(() => oval(support.x, support.y, reach, reach, null, '#63906c99', 1.5));
        p[held] = { x: mix(support.x, hand.x, f), y: mix(support.y, hand.y, f) };
      }
      let mid = (p[0].x + p[1].x) / 2;
      if (!moves && !hang) for (let f of p) dash(() => oval(f.x, f.y, 29, 24, null, pine, 2.4));
      if (spring && !hang) {
        const y = a.y + 25;
        track(mid - 28, y, 56, spring, pine, 7);
        if (spring >= 1) arrow(mid, y + 5, -Math.PI / 2, pine, 0.62);
      }
      splitBear(mid, Math.min(p[0].y, p[1].y) - 45, p, Math.min(1, tension * 2));
      track(68, 492, 324, hang ? 1 - grip / 1.35 : 1 - tension / 0.91, hang || tension ? salmon : green);
      hearts(29, 20, life, 3);
      txt(383, 20, Math.ceil(limit - now) + ' s', 19);
      bar(
        '✦ ' + tally(starsWon, need),
        tally(best, total) + ' · ' + moves,
        flash
          ? tip
          : hang
            ? 'place'
            : spring > 0
              ? 'spring'
              : tension
              ? 'split'
              : best === total && starsWon < need
                ? 'collect'
                : tour
                  ? 'intro'
                  : 'hint',
      );
    }
    return {
      draw,
      update,
      down,
      move(x, y, k) {
        if (idx === k) hand = { x, y };
      },
      up: release,
      key(code, downKey) {
        if (!downKey || held >= 0 || tapped) return;
        let landing;
        if (code === 'ArrowDown') {
          const high = feet[0].i >= feet[1].i ? 0 : 1;
          landing = car(feet[high].i, feet[high].j);
        } else if (code === 'ArrowLeft' || code === 'ArrowRight') {
          landing = car(Math.min(total, Math.min(feet[0].i, feet[1].i) + 1), Number(code === 'ArrowRight'));
        } else return;
        const q = suggested(landing.x, landing.y + 14);
        if (!q) return;
        tapped = { ...q, x: landing.x, y: landing.y, k: code };
        release(landing.x, landing.y, code);
      },
      cancel() {
        held = -1;
        idx = null;
        tapped = null;
      },
      trace: () => laps,
      threeStars: () => I.t(ID + '.threeStars', { n: total * 2 + 3 }),
      summary: () =>
        tally(starsWon, total) + ' ✦   ·   ' + t('moves') + ' ' + moves + '   ·   ' + now.toFixed(1) + ' s',
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
