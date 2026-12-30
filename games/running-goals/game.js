(() => {
  'use strict';
  const ID = 'running-goals',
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
            t('detail') + '\n\n' + t('curveHelp') +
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
      !['Space', 'KeyA', 'KeyD', 'KeyL', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(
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

  function sneakerGoal(x, y, who, closed, step = 0, z = 1) {
    group(
      x,
      y,
      () => {
        const col = who ? salmon : pine,
          trim = who ? '#eba779' : '#8bc29b';
        for (let i of [-1, 1]) {
          let d = step * i;
          line(i * 32, 26, i * 35 + 12 * d, 56 - Math.abs(d) * 6, ink, 10);
          group(
            i * 34 + 12 * d,
            56 - Math.abs(d) * 6,
            () => {
              path('M-9 -7 L4 -8 Q19 -11 21 4 L18 7 -8 7Z', trim);
              line(-8, 3, 18, 2, cream, 3);
            },
            1,
            d * 0.36,
            i < 0,
          );
        }
        path('M-62 0L-49 34H49L62 0', who ? '#eed8b7' : '#bddbc6', soft, 1.7);
        for (let i = -2; i <= 2; i++) line(i * 20, 2, i * 15, 34, cream, 2.6);
        for (let i = 1; i < 3; i++) line(-54, i * 11, 54, i * 11, cream, 2.6);
        path('M-61 0L-49 32H49L61 0', null, ink, 10);
        path('M-61 0L-49 32H49L61 0', null, col, 6);
        group(
          0,
          36,
          () => animal(0, 0, who ? 'bear' : 'rabbit', 0.82, 0.08 * step, closed ? 0 : 1),
          1,
          who ? Math.PI : 0,
        );
        if (closed) {
          box(-64, -8, 128, 16, 5, col);
          for (let j = -3; j <= 3; j++) line(j * 16 - 4, 5, j * 16 + 5, -5, cream, 3.4);
        } else {
          dash(() => line(-48, 0, 48, 0, col, 2.3));
          for (let i of [-1, 1]) arrow(i * 34, 3, Math.PI / 2, col, 0.82);
        }
        for (let i of [-1, 1]) oval(i * 61, 0, 9, 9, trim);
      },
      z,
      who ? Math.PI : 0,
    );
  }
  function bootBall(x, y, a, z = 1) {
    group(
      x,
      y,
      () => {
        oval(0, 0, 15, 15, tint(paper, '#dcc49f', -14, 29));
        path('M-5 -3L1 -7 7 -3 5 4 -2 6Z', ink, null);
        for (let i = 0; i < 5; i++)
          group(
            0,
            0,
            () => {
              path('M-4 -14Q0 -16 4 -14L2 -11 -2 -11Z', ink, null);
              line(0, -13, 0, -4, soft, 1.1);
            },
            1,
            (i * TAU) / 5 + 0.16,
          );
      },
      z,
      a,
    );
  }
  // On these solo courts the CPU used to catch both of its first serves
  // before the ball could reach the player's half. Bank the first return
  // off the wall or post. Values are the launch offset and angle in radians.
  const bankServe = {
    2: [-45, 0.3], 3: [0, -0.97], 4: [0, -1.01], 5: [0, 1.04], 6: [0, 1.06],
    8: [0, 0.86], 10: [0, -0.99], 11: [0, -1],
    12: [0, -0.81], 13: [0, -0.93], 14: [-15, 1.07], 16: [0, 0.86], 17: [6, -0.99],
  };
  function create(lv, duo) {
    const rnd = seed(5662 + lv * 713 + shuffle),
      base = 179 + lv * 9,
      teams = [0, 1].map((i) => ({
        i,
        x: 230,
        y: i ? 113 : 417,
        tx: 230,
        ty: i ? 113 : 417,
        hand: null,
        closed: i === 0 || duo,
        armed: i === 1 && !duo,
        v: 0,
        score: 0,
        stop: 0,
        moved: 0,
        cut: 0,
      })),
      rocks = tour
        ? [
            { x: 94, y: 264 },
            { x: 366, y: 264 },
          ]
        : [];
    let banked = false,
      waitingForReturn = false,
      bankFlash = 0,
      bankWins = [0, 0],
      ball,
      count = 0,
      flashes = 0,
      notice = '',
      wait = 0.78,
      rebounds = 0,
      goalTime = 0,
      run = 0,
      blocks = 0,
      lastHit = -1;
    const held = new Set(),
      near = (n, a, b) => Math.max(-a, Math.min(n, a));
    function serve() {
      const bank = !duo && count === 1 ? bankServe[stage] : null,
        x = (tour ? 144 + 172 * rnd() : 89 + 282 * rnd()) + (bank ? bank[0] : 0),
        dir = count % 2 ? -1 : 1,
        angle = (rnd() - 0.5) * (lv < 3 ? 1.46 : 2.16),
        a = bank ? bank[1] : angle;
      ball = { x, y: 265, vx: Math.sin(a) * base, vy: Math.cos(a) * base * dir, a: 0 };
      // In a shuffled solo game a direct CPU serve can otherwise count as
      // a goal before the player has any way to reach the ball. The CPU
      // banks it back until it has reached the lower goal area once.
      waitingForReturn = !duo && stage === free && dir < 0;
      goalTime = 0;
      run = 0;
      lastHit = -1;
      banked = false;
      count++;
      teams[1].stop = 0;
    }
    serve();
    function score(p) {
      if (lastHit === p.i && banked) {
        bankWins[p.i]++;
        bankFlash = 0.95;
        spark(p.x, p.y + (p.i ? -33 : 33));
      }
      p.score++;
      spark(p.x, p.y);
      flashes = 0.93;
      notice = p.i ? 'rightWin' : 'leftWin';
      if (p.score === 3) {
        complete(
          teams[0].score * 470 +
            130 * Math.min(4, blocks) +
            190 * bankWins[0] +
            Math.max(0, 160 - Math.floor(now) * 2),
          rate(
            !p.i,
            teams[1].score <= 1 || blocks >= 1,
            teams[1].score === 0 || (teams[1].score <= 1 && blocks >= 2),
          ),
          notice,
        );
        return;
      }
      wait = 1.18;
      serve();
    }
    function control(p, x, y) {
      p.tx = clamp(x, 81, 379);
      p.ty = p.i ? clamp(y, 83, 206) : clamp(y, 324, 447);
    }
    function point(x, y, id) {
      for (let p of teams) if (id === p.hand) {
        control(p, x, y + p.grab);
        const dx = x - p.startX, advance = (y - p.startY) * (p.i ? 1 : -1);
        p.cut = advance >= 32 && Math.abs(dx) >= 27 ? Math.sign(dx) : 0;
      }
    }
    function down(x, y, id) {
      let p = teams[y > 265 ? 0 : 1];
      if (p.hand !== null || (p.i && !duo)) return;
      let diff = (y - p.y) * (p.i ? -1 : 1);
      p.grab = diff > 8 && diff < 71 && Math.abs(p.x - x) < 75 ? p.y - y : 0;
      p.startX = x;
      p.startY = y;
      p.hand = id;
      p.armed = true;
      point(x, y, id);
      p.closed = true;
    }
    function release(x, y, id) {
      for (let p of teams)
        if (id === p.hand) {
          p.hand = null;
          p.cut = 0;
          p.closed = false;
          p.tx = p.x;
          p.ty = p.y;
        }
    }
    function tickPlayer(p, dt) {
      const ai = p.i && !duo,
        b = ball;
      let vel = 515;
      if (ai) {
        vel = 92 + lv * 15;
        p.stop -= dt;
        if (p.stop <= 0) {
          const look = b.vy < 0 ? Math.max(0, (p.y - b.y) / b.vy) : 0;
          let tx = b.x + b.vx * Math.min(0.57, look);
          tx = tx < 31 ? 62 - tx : tx > 429 ? 858 - tx : tx;
          let err = Math.sin(count * 11 + 1.7 * run + 4) * (67 - lv * 4);
          control(p, b.vy < 0 ? tx + err : 230 + Math.sin(count) * 70, 112 + Math.cos(run + 4) * 26);
          p.stop = 0.225 - lv * 0.012;
        }
        p.closed = waitingForReturn || b.vy >= 0 || b.y - p.y > 54 + lv * 2 || Math.abs(b.x - p.x) > 52;
        if (!p.closed) {
          p.tx = p.x;
          p.ty = p.y;
        }
      } else {
        const left = held.has(p.i ? 'KeyA' : 'ArrowLeft'),
          right = held.has(p.i ? 'KeyD' : 'ArrowRight');
        let dx = +right - +left;
        if (p.hand === null) p.cut = held.has(p.i ? 'KeyS' : 'ArrowUp') ? dx : 0;
        if (left || right) p.armed = true;
        p.closed = !p.armed || p.hand !== null || left || right;
        if (dx) control(p, p.x + dx * dt * 340, p.y);
        if (!p.closed) {
          p.tx = p.x;
          p.ty = p.y;
        }
      }
      let dx = p.tx - p.x,
        dy = p.ty - p.y,
        t = Math.min(1, (vel * dt) / (Math.hypot(dx, dy) || 1));
      p.v = (dx * t) / dt || 0;
      p.moved = Math.abs(dx) + Math.abs(dy) > 1;
      p.x += dx * t;
      p.y += dy * t;
    }
    // Integrate a short arc at constant speed. The angle is measured
    // relative to the defending goal, so either half can curve to screen right.
    function curveStep(b, dt) {
      if (!b.spin) return;
      const end = Math.max(0, b.spin.time - dt);
      const a = b.spin.side * 0.85 * (b.spin.time ** 2 - end ** 2);
      const c = Math.cos(a), s = Math.sin(a), vx = b.vx;
      b.vx = c * vx - s * b.vy;
      b.vy = s * vx + c * b.vy;
      if (end) b.spin.time = end;
      else b.spin = null;
    }
    function rebound(p) {
      let b = ball,
        speed = Math.min(398, Math.hypot(b.vx, b.vy) * 1.061 + 6);
      let a = near((b.x - p.x) * 0.0115 + p.v * 0.00104, 1.085);
      b.vx = Math.sin(a) * speed;
      b.vy = Math.cos(a) * speed * (p.i ? 1 : -1);
      b.y = p.y + (p.i ? 24 : -24);
      if (p.cut) b.spin = { side: p.cut * (p.i ? -1 : 1), time: 0.62 };
      else if (b.spin) b.spin = null;
      lastHit = p.i;
      banked = false;
      if (!p.i && p.armed) blocks++;
      rebounds++;
      run++;
      spark(b.x, b.y, false);
    }
    function bump(x, y, r, rail = false) {
      let b = ball,
        dx = b.x - x,
        dy = b.y - y,
        d = Math.hypot(dx, dy);
      if (d >= r || !d) return;
      dx /= d;
      dy /= d;
      b.x = x + r * dx;
      b.y = y + r * dy;
      let s = b.vx * dx + b.vy * dy;
      if (s >= 0) return;
      if (b.spin) b.spin = null;
      if (rail) banked = true;
      b.vx -= 2 * s * dx;
      b.vy -= 2 * s * dy;
      if (Math.abs(b.vy) < 92) b.vy = b.vy < 0 ? -92 : 92;
      let f = Math.min(1, 405 / Math.hypot(b.vx, b.vy));
      b.vx *= f;
      b.vy *= f;
      spark(x, y);
    }
    function update(dt) {
      flashes = Math.max(0, flashes - dt);
      bankFlash = Math.max(0, bankFlash - dt);
      for (let p of teams) tickPlayer(p, dt);
      let b = ball;
      if (wait > 0) {
        wait -= dt;
        return;
      }
      goalTime += dt;
      curveStep(b, dt);
      let prev = b.y;
      b.x += dt * b.vx;
      b.y += dt * b.vy;
      b.a += (dt * (b.vx + b.vy * 0.63)) / 15;
      if (b.x < 31 || b.x > 429) {
        if (b.spin) b.spin = null;
        b.x = clamp(b.x, 31, 429);
        b.vx = -b.vx;
        banked = true;
      }
      for (let i of [-1, 1])
        for (let j of [-1, 1]) {
          let d = i * (b.x - 230) + j * (b.y - 265) - 376;
          if (d > 0) {
            let v = i * b.vx + j * b.vy;
            b.x -= i * d * 0.5;
            b.y -= j * d * 0.5;
            if (v > 0) {
              banked = true;
              if (b.spin) b.spin = null;
              b.vx -= i * v;
              b.vy -= j * v;
              if (Math.abs(b.vy) < 84) b.vy = -j * 84;
              run++;
            }
          }
        }
      if (b.y < 31 || b.y > 499) {
        if (b.spin) b.spin = null;
        b.y = clamp(b.y, 31, 499);
        b.vy = -b.vy;
        banked = true;
        run++;
      }
      if (b.y >= 302) waitingForReturn = false;
      for (let p of teams) {
        let dir = p.i ? -1 : 1,
          dy = (p.y - b.y) * dir,
          dx = Math.abs(b.x - p.x);
        if (dx < 57 && dir * b.vy > 0 && dy <= 0 && dir * (p.y - prev) >= 0 && !p.closed) {
          score(p);
          return;
        }
        if (p.closed && dy >= -1 && dy < 23 && dx < 73 && dir * b.vy > 0) rebound(p);
        for (let i of [-1, 1]) if (dx >= 51 || p.closed) bump(p.x + i * 61, p.y, 22);
      }
      for (let r of rocks) bump(r.x, r.y, 37, true);
      if (goalTime > 16) {
        flashes = 0.8;
        notice = 'reserve';
        wait = 0.9;
        serve();
      }
    }
    function draw() {
      box(13, 13, 434, 504, 28, '#dee9c159', soft, 3);
      for (let i of [-1, 1])
        for (let j of [-1, 1]) {
          let x = i < 0 ? 14 : 446,
            y = j < 0 ? 14 : 516;
          line(x - i * 63, y, x, y - j * 63, ink, 8);
          line(x - i * 63, y, x, y - j * 63, sand, 4);
        }
      line(14, 265, 446, 265, '#cfb58a', 2);
      oval(230, 265, 61, 61, null, '#d4bc8c', 2.3);
      dot(230, 265, 5, sand);
      for (let p of teams) {
        let cc = p.i ? salmon : pine;
        dash(() => line(18, p.i ? 206 : 324, 442, p.i ? 206 : 324, cc, 1.2), [7, 10]);
        for (let i = 0; i < 3; i++)
          oval(204 + 26 * i, p.i ? 13 : 517, 6.5, 6.5, i < p.score ? cc : cream, cc, 1.6);
        if (bankWins[p.i]) {
          jewel(282, p.i ? 13 : 517, bankFlash ? 12 : 9);
          txt(307, p.i ? 13 : 517, '' + bankWins[p.i], 17, pine);
        }
        let eta = (p.y - ball.y) / ball.vy,
          forecast = ball.x + ball.vx * eta;
        if (
          wait <= 0 && !ball.spin &&
          eta > 0 &&
          eta < 0.39 &&
          (p.i ? -1 : 1) * ball.vy > 0 &&
          forecast > 32 &&
          forecast < 428
        ) {
          const match = Math.abs(forecast - p.x) < 51;
          let color = match && !p.closed ? pine : soft;
          dash(() => line(ball.x, ball.y, forecast, p.y, color, 2.2), [4, 6]);
          oval(forecast, p.y, 15, 8, null, color, 2);
          if (match && p.closed)
            arrow(forecast, p.y + (p.i ? 35 : -35), p.i ? -Math.PI / 2 : Math.PI / 2, pine, 0.77);
        }
        if (p.hand !== null) dash(() => line(p.x, p.y, p.tx, p.ty, cc, 1.8));
        sneakerGoal(p.x, p.y, p.i, p.closed, p.moved ? Math.sin(now * 21) : 0);
        if (p.cut) {
          const angle = p.i ? Math.PI : 0;
          group(p.x, p.y, () => {
            path('M0 -28 Q3 -65 43 -73 M32 -82 L45 -73 L36 -60', null, cream, 8);
            path('M0 -28 Q3 -65 43 -73 M32 -82 L45 -73 L36 -60', null, cc, 4);
          }, 0.92, angle, p.i ? p.cut > 0 : p.cut < 0);
        }
      }
      for (let r of rocks) {
        oval(r.x, r.y, 22, 22, blue);
        oval(r.x, r.y, 15, 15, cream);
        jewel(r.x, r.y, 12);
      }
      const b = ball;
      if (b.spin) {
        for (let j = 1; j <= 4; j++) {
          const a = Math.atan2(b.vy, b.vx) - b.spin.side * j * 0.043;
          dot(b.x - Math.cos(a) * (16 + j * 7), b.y - Math.sin(a) * (16 + j * 7), 5 - j * 0.7, pine);
        }
      } else if (wait > 0 || lv < 3) {
        let a = Math.atan2(b.vy, b.vx);
        arrow(b.x + Math.cos(a) * 46, b.y + Math.sin(a) * 46, a, green, 1);
      }
      shadow(b.x, b.y + 15, 14, 4);
      bootBall(b.x, b.y, b.a);
      bar(
        '1   ·   ' + tally(teams[0].score, 3),
        (duo ? '2' : 'CPU') + '   ·   ' + tally(teams[1].score, 3),
        bankFlash
          ? 'bankShot'
          : ball.spin ? 'curve'
          : flashes
            ? notice
            : duo
              ? 'duotip'
              : rebounds === 1 && ball.vy < 0 ? 'angleHint'
              : teams[0].closed && teams[0].armed
                ? 'open'
                : tour
                  ? 'intro'
                  : 'hint',
      );
    }
    return {
      draw,
      update,
      down,
      move: point,
      up: release,
      key(k, h) {
        if (h) held.add(k);
        else held.delete(k);
      },
      cancel() {
        held.clear();
        for (let p of teams) if (p.hand !== null) release(0, 0, p.hand);
      },
      threeStars: () => t('threeStars'),
      summary: () =>
        teams[0].score +
        '   ∶   ' +
        teams[1].score +
        '   ·   ' +
        t('bounce') +
        ' ' +
        rebounds +
        (duo ? '' : '   ·   ' + t('blocks') + ' ' + blocks) +
        '   ·   ✦ ' +
        bankWins[0] +
        ' ∶ ' +
        bankWins[1],
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
