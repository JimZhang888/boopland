(() => {
  'use strict';
  const ID = 'puppy-leash',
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

  function puppy(x, y, sc = 1, walk = 0, flip = false) {
    group(
      x,
      y,
      () => {
        shadow(1, 18, 29, 5);
        group(
          -19,
          2,
          () => path('M5 -2Q-3 -4 -8 -13C-20 -14 -19 8 3 9', cream),
          1,
          0.2 * Math.sin(walk * 14),
        );
        for (let i of [-1, 1]) oval(i * 13, 14 + Math.sin(walk * 24) * 3 * i, 7, 6, cream);
        oval(0, 3, 22, 13, tint('#f5cc89', '#e3a357', -9, 23));
        box(1, -7, 22, 10, 4, salmon);
        dot(19, 1, 3, gold);
        group(14, -13 + Math.sin(walk * 24) * 1.7, () => {
          path(
            'M-17 9Q-21 -9 -10 -16Q2 -22 14 -13Q20 -6 19 5Q21 13 3 16Q-12 17 -17 9',
            tint('#ffe09a', '#e5a04f', -17, 30),
          );
          path('M-4 13Q-3 -6 3 -10Q8 -7 10 -1Q22 0 24 6Q22 16 8 16', cream, null);
          for (let i of [-1, 1]) {
            oval(6 + i * 8, -3, 2.3, 3.2, ink, null);
            dot(7 + i * 8, -4, 0.9, paper);
          }
          oval(13, 4, 4, 3, ink);
          path('M7 9Q11 13 15 8', null, ink, 1.4);
          path('M8 11Q11 20 14 10', salmon, ink, 1.1);
          path('M-9 -15Q-27 -21 -28 1Q-23 12 -14 5Q-12 -3 -9 -15', '#b86743');
        });
      },
      sc,
      0,
      flip,
    );
  }
  function trunk(x, y, r) {
    group(
      x,
      y,
      () => {
        shadow(0, 17, 33, 9);
        box(-27, -21, 54, 43, 13, tint('#d4ab72', '#aa6740', -21, 41));
        for (let i = -2; i <= 2; i++) line(9 * i, 3, 9 * i - 2, 15, soft, 2);
        path(
          'M-24 -7Q-39 -10 -29 -25Q-36 -38 -17 -42Q-10 -59 6 -49Q27 -51 26 -35Q40 -27 28 -15Q30 -1 14 1Q2 11 -8 2Q-20 6 -24 -7',
          tint('#dce6a8', '#82a66e', -45, 50),
          pine,
          1.9,
        );
        path('M-14 -33q6 -8 11 -2M0 -22q7 -9 14 -2M15 -36q3 -4 6 0', null, cream, 2);
        oval(0, 4, 25, 12, '#b67b51', soft, 2);
      },
      r / 26,
    );
  }
  function bell(x, y, ok = false, sc = 1) {
    group(
      x,
      y,
      () => {
        if (ok) oval(0, 1, 22, 22, '#d2deb0', pine);
        oval(0, -12, 4, 5, null, soft, 2);
        dot(0, 11, 4, soft);
        path(
          'M-14 7Q-10 3 -10 -4Q-6 -18 5 -12Q11 -10 11 0L15 8Q2 14 -14 7Z',
          ok ? gold : '#ffe8a1',
          ink,
          1.7,
        );
        line(-10, 5, 11, 5, soft, 1.5);
        line(-5, -6, -6, -1, paper, 2.5);
        if (ok) {
          diamond(-15, -18, 6);
          diamond(16, -11, 5);
        }
      },
      sc,
      ok ? 0.14 : -0.15,
    );
  }
  function create(lv) {
    const rnd = seed(510 + lv * 13 + shuffle),
      qty = tour ? 3 + (tour > 3 ? 1 : 0) : Math.min(4, 1 + Math.floor(lv / 3)),
      side = rnd() < 0.5 ? -1 : 1;
    const offset = (lv % 3 === 1 ? 65 : lv % 3 === 2 ? -68 : 0) * side;
    const posts = [],
      verts = [],
      route = [],
      base = [230 + offset, 465],
      finish = [230 - offset, 73];
    for (let i = 0; i < qty; i++) {
      let x = 215 + rnd() * 30 + offset * (1 - (2 * (i + 1)) / (qty + 1)),
        y = 466 - ((i + 1) * 391) / (qty + 1),
        r = (qty === 4 ? 19 : 25) + Math.floor(rnd() * 4);
      let dir = (i % 2 ? -1 : 1) * side;
      if (((lv === 4 && i === 1) || (lv === 7 && i === 2) || (lv === 10 && i === 1)) && !tour) dir = -dir;
      posts.push([x, y, r]);
      for (let k = 0; k < 16; k++)
        verts.push([x + r * Math.cos((k * TAU) / 16), y + r * Math.sin((k * TAU) / 16)]);
      route.push([x + dir * 83, y + 29], [x + dir * 83, y - 30]);
    }
    route.push(finish);
    let dog = [base[0], 432],
      chain = [base],
      limit = 1e6,
      spent = 33,
      log = [],
      target = null,
      clock = 0,
      face = false,
      hint = false,
      rewind = false,
      stalled = 0,
      travel = 0,
      penalty = 0,
      hints = 0;
    const cross = (p, a, b) => (a[0] - p[0]) * (b[1] - p[1]) - (a[1] - p[1]) * (b[0] - p[0]);
    const length = (p, q) => dist(...p, ...q);
    function pull(to, plan = false) {
      let next = chain.slice(),
        old = dog;
      for (let pass = 0; pass < 12; pass++) {
        let u = next.at(-1),
          z = next.at(-2);
        if (z && cross(z.p || z, u.p, to) * u.dir <= 0) {
          next.pop();
          continue;
        }
        let a = u.p || u,
          sw = cross(a, old, to);
        if (Math.abs(sw) < 1e-7) break;
        let best = Infinity,
          at = null;
        for (let v of verts) {
          if (v === a || v === z?.p) continue;
          let l = cross(a, old, v) / sw,
            h = cross(a, v, to) / sw;
          if (l < -1e-6 || h < 1e-7 || l + h > 1.00001) continue;
          let f = l / (l + h);
          if (f < best) {
            best = f;
            at = v;
          }
        }
        if (!at) break;
        next.push({ p: at, dir: Math.sign(sw) });
      }
      let needed = 0,
        anchor = base;
      for (let j = 1; j < next.length; j++) {
        needed += length(anchor, next[j].p);
        anchor = next[j].p;
      }
      needed += length(anchor, to);
      if (needed > limit + 0.1) {
        if (!plan) stalled = 0.43;
        return false;
      }
      if (!plan) {
        if (log.length > 4600) log.splice(0, 500);
        log.push([dog, chain, spent]);
        travel += length(dog, to);
        clock = now;
        face = to[0] < dog[0];
      }
      dog = to;
      chain = next;
      spent = needed;
      return true;
    }
    function run(p, amount, plan = false) {
      let len = length(dog, p),
        dx = p[0] - dog[0],
        dy = p[1] - dog[1],
        f = Math.min(1, amount / (len || 1));
      let dest = [clamp(dog[0] + dx * f, 34, 425), clamp(dog[1] + dy * f, 52, 488)];
      for (let [x, y, r] of posts) {
        let d = dist(...dest, x, y),
          a = r + (qty === 4 ? 14 : 21);
        if (d < a) dest = [x + ((dest[0] - x) * a) / (d || 1), y + ((dest[1] - y) * a) / (d || 1)];
      }
      if (length(dest, dog) > 0.025) pull(dest, plan);
    }
    const rope = () => [base, ...chain.slice(1).map((z) => z.p), dog];
    for (let p of route) for (let k = 0; k < 120 && length(dog, p) > 0.1; k++) run(p, 4, true);
    const pathPts = rope(),
      rings = [];
    for (let i = 1; i < pathPts.length; i++) {
      let a = pathPts[i - 1],
        b = pathPts[i];
      let f = tour ? (i % 2 ? 0.37 : 0.66) : 0.5;
      if (length(a, b) > 43) rings.push([mix(a[0], b[0], f), mix(a[1], b[1], f)]);
    }
    if (!rings.length) rings.push([230, 260]);
    limit = spent + Math.max(18, 85 - lv * 4 - (tour ? 17 : 0));
    const optimum = spent;
    dog = [base[0], 432];
    chain = [base];
    spent = 33;
    const touching = (q, pts) => pts.slice(1).some((p, i) => gap1(...q, ...pts[i], ...p) < (tour ? 10 : 14));
    let lit = [],
      hits = 0,
      finished = false,
      owner = null,
      undoTime = 0,
      undoLeft = 0;
    // Short taps lay a trail. Dragging or steering takes over immediately.
    const trail = [];
    let press = null, stuck = 0;
    function follow(stepTime) {
      if (!trail.length) return;
      const prev = dog;
      run(trail[0], 410 * stepTime);
      if (length(dog, trail[0]) < 1) trail.shift();
      stuck = length(prev, dog) < 0.03 ? stuck + stepTime : 0;
      if (stalled || stuck > .15) trail.length = 0;
    }
    function resume(x, y, k) {
      if (!rewind && (owner === null || k === owner)) {
        owner = k;
        target = [x, y];
        if (press && length(target, press.at) > 10) {
          trail.length = 0;
          press = null;
        }
      }
    }
    function update(dt) {
      stalled = Math.max(0, stalled - dt);
      if (rewind) {
        undoTime += dt;
        undoLeft += dt * Math.min(890, 275 + undoTime * 650);
        while (log.length) {
          let d = length(dog, log.at(-1)[0]);
          if (d > undoLeft) break;
          undoLeft -= d;
          penalty += d * 0.012;
          [dog, chain, spent] = log.pop();
        }
        if (!log.length) rewind = false;
      } else if (target) {
        if (press && now - press.start > .22) {
          press = null;
          trail.length = 0;
        }
        // Steer on contact. While a tap is appending to a route, keep
        // following its current leg until the pointer takes control.
        if (press?.extend) follow(dt);
        else if (!press?.clear) run(target, dt * 410);
      }
      else {
        let dx = +keys.has('ArrowRight') - keys.has('ArrowLeft'),
          dy = +keys.has('ArrowDown') - keys.has('ArrowUp');
        if (dx || dy) {
          trail.length = 0;
          run([dog[0] + dx * 20, dog[1] + dy * 20], dt * 199);
        } else follow(dt);
      }
      const pts = rope();
      for (let [i, q] of rings.entries()) {
        let yes = touching(q, pts);
        if (yes && !lit[i]) spark(...q);
        lit[i] = yes;
      }
      hits = lit.filter(Boolean).length;
      if (hits === rings.length && length(dog, finish) < 27) {
        finished = true;
        let points =
          1400 + qty * 120 + Math.max(0, optimum - spent) * 16 - travel * 0.33 - penalty - hints * 86;
        complete(
          points,
          rate(true, travel < 1600, !hints && travel < 870 + qty * 130 && spent <= optimum + 10),
        );
      }
    }
    function draw() {
      let pts = rope();
      track(55, 15, 350, 1 - spent / limit, stalled ? salmon : green, 11);
      txt(230, 41, Math.floor(Math.max(0, limit - spent) + 1e-8) + ' / ' + Math.ceil(limit), 18, ink);
      oval(...finish, 32, 17, '#d9e6bd', pine, 1.7);
      flag(finish[0] + 18, 76, green, 0.49);
      for (let p of posts) trunk(...p);
      box(base[0] - 16, 448, 32, 34, 5, '#b6774c');
      oval(base[0], 448, 16, 7, sand);
      oval(base[0], 448, 10, 4, null, soft, 1.3);
      for (const [i,q] of trail.entries()) {
        dash(() => line(...(trail[i-1] || dog), ...q, pine, 3));
        dot(...q, 14, pine);
        txt(q[0], q[1]+1, String(i+1), 18, paper);
      }
      if (hint)
        for (let [i, q] of route.entries()) {
          let a = route[i - 1] || [base[0], 432];
          dash(() => line(...a, ...q, green, 2.5));
          paws(...q, 0.94, pine);
        }
      for (let i = 1; i < pts.length; i++) {
        let a = pts[i - 1],
          b = pts[i];
        line(...a, ...b, '#804931', 6);
        line(...a, ...b, stalled ? salmon : '#edb467', 3.1);
      }
      const missing = length(dog, finish) < 41 && hits < rings.length;
      for (let [i, q] of rings.entries()) {
        if (missing && !lit[i]) dash(() => oval(...q, 22, 22, null, red, 2.7));
        bell(...q, lit[i], 0.9);
      }
      if (stalled || rewind || missing) {
        for (let i = 1; i <= 4; i++) {
          let ghost = log.at(-i * 8);
          if (ghost) paws(...ghost[0], 0.68, stalled ? red : pine);
        }
      }
      puppy(...dog, qty === 4 ? 0.73 : 0.9, now - clock < 0.07 ? now : 0, face);
      if (target && length(target, dog) > 32) paws(...target, 0.9, green);
      if (finished) shine(...finish);
      bar(
        '♪ ' + tally(hits, rings.length),
        '↝ ' + Math.floor(travel),
        stalled ? 'tight' : missing ? 'missBell' : hits === rings.length ? 'home' : phase === 'live' && !target ? 'plot' : 'hint',
      );
    }
    function action(i, h) {
      if (i) {
        press = null;
        trail.length = 0;
        rewind = h && !!log.length;
        target = null;
        owner = null;
        undoTime = undoLeft = 0;
      } else if (h) {
        hint = !hint;
        if (hint) hints = 1;
        put('act', t(hint ? 'hide' : 'route'));
      }
    }
    return {
      draw,
      update,
      down(x,y,k) {
        if (rewind || (owner !== null && owner !== k)) return;
        if (owner === null) {
          const clear = length(dog,[x,y]) < 31;
          press = {at:[x,y],start:now,clear,extend:!clear && !!trail.length};
        } else {
          press = null;
          trail.length = 0;
        }
        resume(x,y,k);
      },
      move(x, y, k) {
        if (owner === k) resume(x, y, k);
      },
      up(x, y, k) {
        if (owner === k) {
          if (press) {
            if (press.clear) trail.length = 0;
            else if (trail.length < 10) {
              trail.push([clamp(x,34,425),clamp(y,52,488)]);
              stuck = 0;
            }
          }
          press = null;
          owner = null;
          target = null;
        }
      },
      cancel() {
        press = null;
        rewind = false;
        owner = null;
        target = null;
      },
      get actions() {
        return [hint ? 'hide' : 'route', 'rewind'];
      },
      action,
      key(k, h) {
        if (k === 'Space') action(1, h);
      },
      threeStars: () => I.t(ID + '.threeStars', { n: 870 + qty * 130, m: Math.round(limit - optimum) - 10 }),
      summary: () =>
        tally(hits, rings.length) + ' ♪   ↝ ' + Math.floor(travel) + '   ·   ' + t('left') + ' ' + Math.floor(limit - spent + 1e-8),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
