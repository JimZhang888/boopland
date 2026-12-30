(() => {
  'use strict';
  const ID = 'bread-brake',
    W = 560,
    H = 440,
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
  const ledger = BooplandResult.openBook(ID, stages, free, refreshRecord, {
    validTrace: (x) =>
      x === null ||
      (Array.isArray(x) &&
        (x.length === 2 || (x.length === 3 && Number.isInteger(x[2]) && x[2] >= 100 && x[2] <= 1150)) &&
        Number.isSafeInteger(x[0]) &&
        typeof x[1] === 'boolean'),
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
    put('dots', a);
    put('stat', b);
    put('liveScore', phase === 'ready' ? '' : t('score') + ' ' + game.liveScore());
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
      'bestScore',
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
            t('detail') +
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
    return n + ' / ' + max;
  }

  function loaf(x, y, z = 1, r = 0) {
    group(
      x,
      y,
      () => {
        shadow(0, 14, 29, 4);
        path(
          'M-35 0C-33 -13 -16 -18 5 -16Q31 -15 35 -1Q38 14 16 15L-20 14Q-37 13 -35 0Z',
          tint('#ffdf86', '#d48639', -16, 31),
          ink,
          1.9,
        );
        path('M-30 6Q-22 12 6 11Q21 11 29 6', null, '#fff4c8', 3);
        for (let i = -1; i <= 1; i++)
          group(i * 17, -7, () => {
            path('M-7 -6Q-1 -6 4 6Q-3 5 -7 -6', '#ffedb4', '#b77035', 1.2);
          });
        dot(-21, 4, 1.4, soft);
        dot(16, 6, 1, soft);
      },
      z,
      r,
    );
  }
  function truck(x, y, rot = 0, happy = 0, stock = true, angle = 0) {
    group(
      x,
      y,
      () => {
        shadow(-5, 0, 93, 8);
        path('M-91 -27L-89 -89Q-86 -98 -76 -98H21Q32 -98 32 -88V-25Z', tint('#f9b478', '#dc7445', -97, 74));
        box(-93, -102, 130, 9, 3, cream);
        box(-93, -36, 183, 12, 5, cream);
        dash(() => line(-81, -90, 20, -90, red, 1.2), [3, 4]);
        dash(() => line(-81, -40, 20, -40, red, 1.2), [3, 4]);
        oval(-31, -66, 31, 21, cream, red, 1.5);
        loaf(-31, -65, 0.69, -0.18);
        path('M31 -26V-77Q38 -91 59 -84Q70 -79 81 -52L91 -45V-21H30Z', tint('#fee997', '#dfa559', -82, 61));
        path('M37 -48V-74Q42 -83 58 -78Q70 -67 74 -49Z', '#b5d2cd');
        animal(55, -61, 'bear', 0.54, 0, happy);
        box(37, -42, 12, 4, 1, sand, soft, 1);
        box(81, -41, 10, 10, 3, cream);
        for (let i of [-61, 58])
          group(
            i,
            -18,
            () => {
              oval(0, 0, 19, 19, '#69594d');
              oval(0, 0, 12, 12, sand);
              dot(0, 0, 5, '#faf2df');
              for (let j = 0; j < 5; j++)
                dot(8 * Math.cos((j * TAU) / 5), 8 * Math.sin((j * TAU) / 5), 1.4, soft);
            },
            1,
            rot,
          );
        box(-95, -119, 7, 22, 2, sand);
        box(-34, -117, 6, 19, 2, sand);
        loaf(-63, -116, 0.73, -0.08);
        if (stock) loaf(0, -118, 0.9, 0.07);
      },
      1,
      angle,
    );
  }
  function basket(x, y, w, hi = false, lift = 0) {
    group(
      x,
      y,
      () => {
        let b = w / 2;
        path(`M${-b} 0L${-b + 10} 52Q0 58 ${b - 10} 52L${b} 0Z`, tint('#e4ba74', '#c7864c', 0, 51));
        for (let i = -b + 15; i < b - 12; i += 14) {
          line(i, 11, i * 0.8, 51, '#a5653b', 2);
          line(i + 3, 10, i * 0.8 + 3, 50, '#f4d49d', 1.5);
        }
        for (let j = 14; j < 51; j += 8) line(-b + 12, j, b - 12, j, '#f4c888', 2);
        oval(0, 0, b, 10, hi ? '#b06840' : '#8f6943', ink, 2);
        box(-b - 5, 0, w + 10, 10, 4, hi ? salmon : green);
        path('M-17 4L-13 37 0 30 13 37 17 4', hi ? '#f3c260' : cream, soft, 1.4);
        if (hi) diamond(0, 17, 10, red);
        else if (!tour) paws(0, 17, 0.85, pine);
        else oval(0, 17, 6, 6, sea, pine, 1.5);
      },
      1,
      lift,
    );
  }
  // Wind continues to act after the paper chute has checked the loaf's speed.
  function flightX(b, h, wind) {
    const free = b.x + b.v * h + 0.5 * wind * h * h;
    if (!b.brake || h <= b.brake) return free;
    const forward = Math.max(0, b.v + wind * b.brake);
    return free - 0.68 * forward * (h - b.brake);
  }
  function chute(x, y) {
    group(x, y, () => {
      line(-27, -37, -15, -10, ink, 1.6);
      line(27, -37, 15, -10, ink, 1.6);
      line(0, -38, 0, -12, ink, 1.6);
      path('M-34 -34 C-28 -74 28 -74 34 -34 Q24 -43 13 -34 Q0 -43 -13 -34 Q-24 -43 -34 -34Z', salmon);
      path('M-13 -34 Q-9 -81 0 -64 Q10 -65 13 -34 Q0 -43 -13 -34Z', cream, ink, 1.4);
    });
  }
  function create(lv) {
    const total = 6 + Math.floor(lv / 4),
      target = Math.ceil(total * (tour ? 0.72 : 0.58)),
      rnd = seed(lv + 51 + shuffle);
    let count = 0,
      hits = 0,
      streak = 0,
      score = 0,
      x,
      spd,
      fire,
      age,
      ss,
      v,
      bins,
      hit,
      distErr,
      slope,
      promote,
      flash;
    let wind = 0,
      ballast = false,
      uses = 2,
      wrong = false,
      precision = 0;
    const stops = [],
      prior = book.traces[stage] || [];
    const orders = Array.from({ length: total }, (_, i) =>
      tour === 7
        ? rnd() < 0.5
        : !!Number(
            ['', '10101010', '11001100', '00101101', '10110100', '01101110', '10100111'][tour || 1][i],
          ),
    );
    const wanted = () => !!orders[count],
      acc = () => (ballast ? 0 : wind);
    function road(X) {
      return 338 + slope * (X - 185);
    }
    function delivery() {
      x = count ? -44 : 108;
      spd = 107 + lv * 4 + rnd() * (18 + lv * 3);
      slope = lv >= 2 ? (((count + lv) % 3) - 1) * 0.115 : 0;
      fire = null;
      age = 0;
      hit = false;
      distErr = 0;
      flash = 0;
      promote = 0;
      bins = [{ x: 398 + rnd() * 59, y: road(410) - 53, w: 104 - lv * 2, v: lv >= 4 ? 18 + lv * 1.8 : 0 }];
      if (lv > 0 && count % 3 === 1) bins[0].y -= 55 + rnd() * 26;
      if (lv >= 3 && count % 2 === 0)
        bins.push({ x: 298, y: road(298) - 156 + rnd() * 11, w: 71, v: lv >= 7 ? 13 : 0, high: true });
      if (tour) {
        wrong = false;
        ballast = false;
        wind = ((tour > 2 ? rnd() > 0.5 : count % 2) ? 1 : -1) * (44 + 12 * tour);
        bins[0].y = road(410) - 53;
        bins[1] = {
          x: 277,
          y: road(303) - 143,
          w: tour > 4 ? 66 : 79,
          v: tour > 1 ? 9 + tour * 2 : 0,
          high: true,
        };
      }
    }
    delivery();
    let guide = true;
    const center = (b, time) => b.x + b.v * Math.sin(time * 1.85 + count);
    function traj(X, V, Y, h) {
      return [X + V * h + 0.5 * acc() * h * h, Y - 358 * h + 450 * h * h];
    }
    function timeFor(b, Y) {
      let z = 358 ** 2 + 1800 * (b.y - Y - 9);
      return z < 0 ? Infinity : (358 + Math.sqrt(z)) / 900;
    }
    function release() {
      if (fire) {
        if (!fire.landed && !fire.brake && fire.t >= 0.1) fire.brake = fire.t;
        return;
      }
      if (age < 0.08) return;
      if (ballast) uses--;
      fire = { x, y: road(x) - 118, v: spd, t: 0 };
      v = spd;
    }
    function update(dt) {
      age += dt;
      if (!fire) {
        spd = Math.max(82, spd + slope * dt * 156);
        x += spd * dt;
        if (x > 488) release();
        return;
      }
      let b = fire,
        t = b.t;
      b.t += dt;
      x += v * dt;
      v *= Math.exp(-dt * 17);
      if (!b.landed) {
        for (let slot of [...bins].reverse()) {
          const at = timeFor(slot, b.y),
            xx = flightX(b, at, acc()),
            cx = center(slot, age - b.t + at);
          if (t < at && b.t >= at) {
            if (Math.abs(xx - cx) < slot.w / 2) {
              if (tour && !!slot.high !== wanted()) {
                wrong = true;
                b.landed = age;
                streak = 0;
                b.slot = slot;
                spark(cx, slot.y, false);
                break;
              }
              if (Math.abs(xx - cx) < slot.w * 0.18) {
                precision++;
                if (tour) score += ballast ? 15 : 80;
              }
              stops[count] = [Math.round(b.x), ballast];
              if (b.brake) stops[count].push(Math.round(b.brake * 1000));
              hit = true;
              hits++;
              streak++;
              promote = slot.high ? 1 : 0;
              score +=
                100 + streak * 10 + promote * 65 + Math.round(40 * (1 - (Math.abs(xx - cx) * 2) / slot.w));
              b.landed = age;
              b.slot = slot;
              spark(cx, slot.y - 9);
              break;
            }
            if (!slot.high) distErr = xx - cx;
          }
        }
        const fx = flightX(b, b.t, acc()), fy = traj(b.x, b.v, b.y, b.t)[1];
        if (!b.landed && !hit && (fy >= road(fx) - 9 || b.t > 1.1)) {
          b.landed = age;
          b.missX = fx;
          streak = 0;
          spark(fx, fy, false);
        }
      }
      if (b.landed) {
        flash = age - b.landed;
        if (flash > 0.82) {
          if (++count >= total) complete(score, stars(hits, target, total));
          else delivery();
        }
      }
    }
    function draw() {
      let Y = road(x) - 118,
        valid = false;
      line(8, road(8), 552, road(552), soft, 2.4);
      line(32, road(32) + 8, 515, road(515) + 8, '#d7be90', 1.5);
      for (let j = 16; j < 560; j += 54) {
        line(j, road(j) + 12, j, road(j) + 26, soft, 1.6);
        line(j + 27, road(j + 27) + 12, j + 27, road(j + 27) + 19, sand, 1.5);
      }
      if (!fire && Number.isFinite(prior[count]?.[0]) && prior[count][1] === ballast) {
        let dx = prior[count][0],
          dy = road(dx) + 35;
        diamond(dx, dy, 10, green);
        line(dx, dy - 7, dx, dy - 25, green, 2);
      }
      truck(x, road(x), x / 18, fire?.landed ? (hit ? 1 : 2) : 0, !fire, Math.atan(slope));
      if (!fire) speed(x - 98, road(x) - 66);
      for (let b of bins) {
        let cx = center(b, age),
          py = b.y + 53;
        if (b.v) dash(() => line(b.x - b.v - 26, py + 5, b.x + b.v + 26, py + 5, pine, 2));
        if (road(cx) - py > 20) {
          for (let i of [-1, 1])
            box(cx + 32 * i - 4, py + 4, 9, Math.max(3, road(cx) - py - 5), 3, sand, soft, 1.5);
          box(cx - b.w * 0.65, py, 1.3 * b.w, 9, 3, sand);
        }
        basket(cx, b.y, b.w, b.high, hit && b === fire.slot ? Math.sin(flash * 18) * 0.05 : 0);
        if (!fire) {
          let at = timeFor(b, Y),
            dx = x + spd * at + 0.5 * acc() * at * at - center(b, age + at);
          if (tour && !!b.high === wanted()) {
            oval(cx, b.y - 47, 20, 20, cream, pine, 2.3);
            paws(cx, b.y - 47, 1.23, pine);
            line(cx - 9, b.y + 8, cx + 9, b.y + 8, gold, 4);
          }
          if (Math.abs(dx) < b.w / 2 && (!tour || !!b.high === wanted()) && tour < 5) {
            valid = true;
            arrow(cx, b.y - (tour ? 80 : 42), Math.PI / 2, pine, 0.9);
          }
        }
      }
      if (!fire) {
        const at = timeFor(bins[tour && wanted() ? 1 : 0], Y);
        for (let j = 1; guide && j <= 13; j++) {
          let [px, py] = traj(x, spd, Y, (at * j) / 13);
          if (lv < 5 || j <= 8 || valid) dot(px, py, j === 13 ? 6 : 3, valid ? pine : '#a87445ac');
        }
      } else if (!fire.landed) {
        const xx = flightX(fire, fire.t, acc()), yy = traj(fire.x, fire.v, fire.y, fire.t)[1];
        if (fire.brake) chute(xx, yy);
        else if (Number.isInteger(prior[count]?.[2]) && prior[count][1] === ballast) {
          const at = prior[count][2] / 1000;
          const [gx, gy] = traj(fire.x, fire.v, fire.y, at);
          diamond(gx, gy, 9, green);
        }
        shadow(xx, road(xx), 21);
        loaf(xx, yy, 0.86, fire.brake ? 0 : fire.t * 6);
      } else if (hit || wrong) {
        let cx = center(fire.slot, age);
        loaf(cx, fire.slot.y - 12, 0.88, 0.1);
        if (!wrong) shine(cx, fire.slot.y - 56);
        else txt(cx, fire.slot.y - 57, '×', 43, red);
      } else {
        let ux = clamp(fire.missX, 40, 520);
        loaf(ux, road(ux) - 13, 0.8, 0.23);
      }
      if (tour) {
        group(278, 55, () => {
          arrow(0, 0, wind < 0 ? Math.PI : 0, ballast ? sand : pine, 1.27);
          txt(wind < 0 ? 44 : -44, 0, Math.abs(wind), 19, soft);
        });
        put('act2', t(ballast ? 'light' : 'weight') + ' × ' + uses);
        el('act2').disabled = !!fire || (!uses && !ballast);
        el('act2').classList.toggle('held', ballast);
      } else el('act2').disabled = false;
      el('act').toggleAttribute('data-cue', valid);
      const airborne = fire && !fire.landed && !fire.brake;
      put('act', t(airborne ? 'chute' : 'act'));
      el('act').disabled = !!fire && (!airborne || fire.t < 0.1);
      const tip = wrong
        ? 'wrong'
        : hit
          ? 'hit'
          : airborne ? 'catchWind'
          : fire?.brake && !fire.landed ? 'glide'
          : fire?.landed
            ? distErr > 0
              ? 'late'
              : 'early'
            : valid
              ? 'aligned'
              : tour
                ? 'intro'
                : 'hint';
      bar(hits >= target ? '✓ ' + hits : '◎ ' + tally(hits, target), tally(Math.min(total, count + 1), total), tip);
      txt(98, 59, '× ' + streak, 25, red);
      txt(445, 59, Math.round(spd) + ' ››', 24, pine);
      if (hit) txt(281, tour ? 103 : 62, promote ? '★ +65' : '✓', 30, pine);
    }
    return {
      advice: true,
      trace: () => stops,
      actions: ['act', tour ? 'weight' : 'hide'],
      liveScore: () => score,
      draw,
      update,
      down: release,
      action: (i, h) => {
        if (!h) return;
        if (!i) release();
        else if (tour) {
          if (!fire && uses > 0) ballast = !ballast;
        } else {
          guide = !guide;
          put('act2', t(guide ? 'hide' : 'reveal'));
        }
      },
      threeStars: () => t('threeStars'),
      summary: () => t('goal') + '  ' + tally(hits, total) + '   ◎ × ' + precision,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
