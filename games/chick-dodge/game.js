(() => {
  'use strict';
  const ID = 'chick-dodge',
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
            t('detail') + '\n\n' + t('wing') +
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

  function chick(x, y, flap = 0, move = 0, left = false, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 26, 26, 6);
        for (let i of [-1, 1]) {
          line(i * 9, 12, i * 11, 22 + move * i, '#bb6535', 4);
          line(i * 11, 22 + move * i, i * 11 + 6, 23 + move * i, '#bb6535', 3);
        }
        path('M-24 2Q-25 -31 4 -29Q30 -26 24 3Q26 23 3 22Q-22 23 -24 2', tint('#ffe696', '#e3ab49', -24, 47));
        oval(3, 11, 15, 10, '#fff3c7', null);
        path('M-9 -28Q-17 -39 -8 -40L-2 -32Q-1 -44 7 -39L5 -29', salmon);
        for (let i of [-1, 1]) {
          dot(i * 11 + 3, -9, 3.1);
          dot(i * 11 + 4, -10, 1, cream);
          oval(i * 15 + 2, -2, 5, 3, '#e5805c', null);
          group(
            i * 20,
            7,
            () => path('M1 -7Q20 -4 17 6Q15 15 1 11Q-9 7 1 -7', '#ffde7b'),
            1,
            0.6 - flap * 1.46,
            i < 0,
          );
        }
        path('M-3 -5L7 -8 14 -4 4 2Z', salmon);
      },
      z,
      move * 0.024,
      left,
    );
  }
  function bean(x, y, r, z = 1, col = salmon) {
    group(
      x,
      y,
      () => {
        path('M-17 -14Q1 -10 16 -14Q12 -1 17 13Q0 10 -16 15Q-12 1 -17 -14', col);
        dash(() => box(-11, -9, 22, 18, 5, null, cream, 1.65), [3, 4]);
        line(-10, -9, -15, -12, ink, 2);
        line(11, 9, 15, 11, ink, 2);
        diamond(0, 0, 7, cream);
      },
      z,
      r,
    );
  }
  function create(lv) {
    const rnd = seed(lv * 191 + shuffle + 221),
      total = 10 + lv,
      need = tour ? Math.ceil(total * 0.41) : lv < 2 ? 1 : Math.ceil(total * 0.19);
    const bagSpeed = 259 + lv * 11,
      delay = 1.12 - lv * 0.032,
      rest = 0.89 - lv * 0.023;
    let x = 230,
      y = 269,
      ty = y,
      grip = false,
      pid = null,
      face = false,
      armed = 0,
      spread = 0,
      swat = 0,
      startX = 0,
      lock = 0,
      recovery = 0.79,
      hearts = 2,
      sent = 0,
      caught = 0,
      evade = 0,
      hits = 0,
      streak = 0,
      score = 0,
      longest = 0,
      flash = 0,
      tip = '',
      balls = [],
      shot,
      left = false,
      ghost = 0,
      wait = 0;
    const windowTime = 0.34 - lv * 0.006;
    const towards = (o) => (x - o.x) * Math.sign(o.v);
    function ready(o) {
      if (!o || !grip || armed <= 0.115 || lock > 0 || ghost > 0) return false;
      let d = towards(o);
      return d >= 0 && d <= 31 + (windowTime - 0.025) * Math.abs(o.v) && Math.abs(y - o.aim) <= 31;
    }
    function windup() {
      let dir = sent === 0 ? -1 : tour && rnd() < 0.32 ? (left ? -1 : 1) : left ? 1 : -1;
      left = dir === -1;
      let fake = sent && (lv > 2 || tour) && rnd() < (tour ? 0.58 : 0.39);
      let yy = clamp(y + (rnd() - 0.5) * (lv > 3 ? 85 : 30), 104, 426);
      shot = {
        left,
        aim: yy,
        feint: fake ? clamp(yy + (yy > 260 ? -1 : 1) * 122, 98, 429) : yy,
        t: delay,
        fake,
      };
    }
    windup();
    function event(k, good) {
      tip = k;
      flash = 0.56;
      spark(x, y, good);
    }
    // A quick wing block sends the bag back. It is an evasion, never a rescue.
    function parry(side) {
      if (lock > 0 || ghost > 0) return false;
      face = side < 0;
      swat = 0.21;
      lock = recovery = 0.53;
      grip = false;
      armed = 0;
      ty = y;
      pid = null;
      return true;
    }
    function release() {
      if (grip && armed > 0.115 && lock <= 0) {
        spread = windowTime;
        lock = recovery = 0.79;
        face = balls[0]?.left ?? left;
      }
      grip = false;
      armed = 0;
      pid = null;
      ty = y;
    }
    function update(dt) {
      flash = Math.max(0, flash - dt);
      ghost = Math.max(0, ghost - dt);
      spread = Math.max(0, spread - dt);
      swat = Math.max(0, swat - dt);
      lock = Math.max(0, lock - dt);
      if (grip) {
        armed += dt;
        if (keys.has('ArrowUp')) ty -= dt * 355;
        if (keys.has('ArrowDown')) ty += dt * 355;
        ty = clamp(ty, 83, 448);
        if (lock < 0.37) y += clamp(ty - y, -dt * 522, dt * 522);
        y = clamp(y, 83, 448);
      }
      if (!spread && !swat) face = balls[0]?.left ?? left;
      if (shot) {
        shot.t -= dt;
        if (shot.t <= 0) {
          balls.push({
            x: shot.left ? 63 : 397,
            y: shot.aim,
            left: shot.left,
            v: (shot.left ? 1 : -1) * bagSpeed * (lv < 3 ? 1 : 0.75 + rnd() * 0.45),
            aim: shot.aim,
            bend: !tour || sent % 3 ? 0 : (shot.aim > 265 ? -1 : 1) * 46,
            alive: true,
          });
          sent++;
          shot = null;
          wait = rest;
        }
      } else if (sent < total) {
        wait -= dt;
        if (wait <= 0) windup();
      }
      for (let o of balls) {
        o.x += o.v * dt;
        let d = Math.abs(x - o.x);
        if (o.returning) {
          o.y -= dt * 115;
          if (o.x < -16 || o.x > 476) o.alive = false;
          continue;
        }
        o.y = o.aim + o.bend * Math.sin(Math.PI * Math.min(1, (167 - d) / 136));
        if (swat && o.left === face && towards(o) >= 0 && d < 66 && Math.abs(y - o.y) < 57) {
          o.returning = true;
          o.v *= -1.6;
          swat = 0;
          evade++;
          score += 32;
          event('deflected', true);
          continue;
        }
        if (o.alive && d <= 31 && Math.abs(y - o.y) < 36) {
          if (spread > 0 && towards(o) >= 0 && o.left === face && Math.abs(y - o.y) <= 31 && ghost <= 0) {
            o.alive = false;
            caught++;
            score += 145 + streak * 18;
            streak++;
            longest = Math.max(longest, streak);
            hearts = Math.min(3, hearts + 1);
            lock = 0.2;
            spread = 0;
            event('hit', true);
          } else if (d < 21 && ghost <= 0) {
            o.alive = false;
            ghost = 0.64;
            hearts--;
            hits++;
            streak = 0;
            event(lock > 0 && !spread ? 'early' : grip || !spread ? 'late' : 'miss', false);
          }
        }
        if (o.x < -16 || o.x > 476) {
          o.alive = false;
          evade++;
          score += 32;
        }
      }
      balls = balls.filter((o) => o.alive);
      if (hearts <= 0 || (sent === total && !balls.length)) {
        const won = hearts > 0 && caught >= need;
        complete(
          score + hearts * 80,
          rate(won, caught >= need + 1 || hits === 0, hits === 0 && caught >= Math.ceil(total * 0.66)),
        );
      }
    }
    function draw() {
      box(75, 61, 310, 405, 40, '#f6e6c7', soft, 2.2);
      dash(() => box(88, 76, 284, 375, 28, null, paper, 3));
      line(230, 82, 230, 443, '#f8faf0', 5);
      oval(230, 265, 72, 72, null, paper, 4);
      for (let k = 0; k < 3; k++)
        group(158 + 74 * k, 27, () => {
          oval(0, 0, 22, 21, k < hearts ? '#e8edcd' : cream, sand, 1.6);
          if (k < hearts) chick(0, 4, 0, 0, false, 0.5);
          else ribbonHeart(0, 0, 9, sand);
        });
      let targetY = shot ? (shot.fake && shot.t > delay * 0.44 ? shot.feint : shot.aim) : (balls[0]?.y ?? y);
      for (let i = 0; i < 2; i++) {
        let hot = left === (i === 0),
          px = i ? 417 : 43,
          py = hot ? targetY : 270;
        if (hot && shot) {
          let fake = shot.fake && shot.t > delay * 0.44;
          dash(() => line(px, py, 230, py, fake ? soft : red, 2.4), [6, 6]);
          oval(230, py, 23, 23, null, fake ? soft : red, 2);
          track(px - 34, py + 50, 68, 1 - shot.t / delay, fake ? soft : salmon, 8);
        }
        animal(px, py - 9, i ? 'fox' : 'cat', 1.08, (i ? -1 : 1) * (hot ? 0.16 : 0), 0, !!i);
        group(px, py + 15, () => {
          let up = hot && shot ? (shot.fake && shot.t > delay * 0.44 ? 0.74 : -0.61) : 0.22;
          group(
            i ? -4 : 4,
            0,
            () => {
              line(0, 0, 27, 0, ink, 16);
              line(0, 0, 27, 0, sand, 12);
              if (hot && shot) bean(33, 0, up, 0.76);
            },
            1,
            up,
            !!i,
          );
        });
      }
      if (grip && Math.abs(ty - y) > 24) paws(x, clamp(ty, 90, 439), 1.2, pine);
      if (swat) {
        const side = face ? -1 : 1;
        oval(x + 39 * side, y, 18, 54, '#daf3e7bb', pine, 3);
        arrow(x + 71 * side, y, face ? Math.PI : 0, pine, 0.83);
      }
      if (spread > 0) {
        oval(x, y, 48, 42, '#ceebbdac', pine, 2.5);
        arrow(x + (face ? -49 : 49), y, face ? Math.PI : 0, pine, 0.7);
      }
      group(0, 0, () => {
        if (ghost > 0) ctx.globalAlpha = 0.67;
        chick(x, y, spread || swat ? 1 : grip ? 0.27 : 0, grip ? Math.sin(now * 18) * 3 : 0, face, 1);
      });
      for (let o of balls) {
        if (o.returning) speed(o.x + (o.left ? 29 : -29), o.y, 0.7, pine);
        else if (towards(o) > 0) {
          if (o.bend) dash(() => line(o.x, o.y, x, o.aim, soft, 2));
          if (ready(o)) oval(x, y, 43, 38, null, pine, 2.6);
          else if (Math.abs(y - o.aim) > 31) dash(() => oval(x, o.aim, 26, 25, null, soft, 1.8));
        }
        bean(o.x, o.y, o.x * 0.041);
      }
      if (streak > 1) txt(405, 27, '× ' + streak, 22, pine);
      const good = tip === 'hit' || tip === 'deflected';
      if (flash) settle(x + 42, y - 43, good ? pine : red, good);
      track(
        95,
        487,
        270,
        lock > 0 ? 1 - lock / recovery : grip ? Math.min(1, armed / 0.115) : 1,
        lock > 0 ? salmon : green,
      );
      bar(
        caught >= need ? '✓ ' + caught : '◎ ' + tally(caught, need),
        tally(Math.min(sent + (shot ? 1 : 0), total), total),
        swat ? 'wing' : flash
          ? tip
          : spread
            ? 'open'
            : lock > 0
              ? 'wait'
              : ready(balls[0])
                ? 'release'
                : tour
                  ? 'intro'
                  : phase === 'live' && !grip ? 'wing' : 'hint',
      );
    }
    function press(a, b, id) {
      if (pid !== null) return;
      grip = true;
      startX = a;
      ty = clamp(b, 83, 448);
      pid = id;
    }
    return {
      draw,
      update,
      down: press,
      move(a, b, k) {
        if (k === pid) ty = clamp(b, 83, 448);
      },
      up(a, b, k) {
        if (k !== pid) return;
        if (Math.abs(a - startX) >= 68 && parry(a - startX)) return;
        release();
      },
      key(k, h) {
        if (k === 'ArrowLeft' || k === 'ArrowRight') {
          if (h) parry(k === 'ArrowLeft' ? -1 : 1);
          return;
        }
        if (h) press(0, y, 'key');
        else if (pid === 'key' && ![...keys].some(code => code !== 'ArrowLeft' && code !== 'ArrowRight')) release();
      },
      cancel() {
        grip = false;
        pid = null;
        armed = 0;
        ty = y;
      },
      threeStars: () => I.t(ID + '.threeStars', { n: Math.ceil(total * 0.66) }),
      summary: () =>
        tally(caught, total) +
        ' ✓   ·   ↝ ' +
        evade +
        '   ·   ♥ ' +
        Math.max(0, hearts) +
        '   ·   × ' +
        longest,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
