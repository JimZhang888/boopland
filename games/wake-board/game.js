(() => {
  'use strict';
  const ID = 'wake-board',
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
    validTrace: (x) => x === null || x === 1 || x === -1,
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
            t('detail') + '\n\n' + t('sling') +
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
      if (phase !== 'live' || [...ptr.values()].includes(slot)) return;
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

  function boat(x, y, angle = 0, z = 1) {
    group(
      x,
      y,
      () => {
        path(
          'M-29 50Q-42 -10 -12 -58Q0 -73 13 -57Q40 -12 29 49Q0 61 -29 50',
          tint('#ffefa6', '#c76246', -55, 110),
        );
        path('M-23 44Q-30 -10 0 -55Q28 -7 24 44Z', paper);
        path('M-22 2Q-20 -21 0 -32Q20 -21 22 2Q0 11 -22 2', blue);
        box(-16, 12, 32, 22, 6, '#cf8860');
        animal(0, 11, 'bear', 0.58);
        box(-10, 41, 20, 17, 5, '#766657');
        dot(0, 50, 3, gold);
        for (let i of [-1, 1]) path(`M${i * 28} -32q${22 * i} 44 ${18 * i} 65`, null, cream, 4);
      },
      z,
      angle,
    );
  }
  function rider(x, y, z, rise) {
    group(
      x,
      y,
      () => {
        group(
          0,
          4,
          () => {
            path(
              'M-41 -4Q-29 -18 20 -14Q53 -11 40 7Q26 17 -22 14Q-48 13 -41 -4Z',
              tint(gold, salmon, -10, 25),
            );
            path('M-32 1Q-22 8 27 7', null, cream, 3);
            for (let i of [-1, 1]) oval(i * 14, -4, 10, 6, ink);
          },
          1,
          rise * 0.12,
        );
        box(-16, -35, 32, 27, 9, green);
        line(-22, -18, 22, -18, ink, 4);
        for (let i of [-1, 1]) oval(15 * i, -19, 6, 6, sand);
        animal(1, -44, 'bear', 0.96, rise * 0.18, rise !== 0 ? 1 : 0);
        ribbon(-20, -26, 0.34, salmon);
      },
      z,
    );
  }
  function ring(x, y, high, hit, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, high ? 54 : 25, 31);
        if (high) {
          line(-29, 1, -29, 53, soft, 3);
          line(29, 1, 29, 53, soft, 3);
        }
        oval(0, 0, 35, high ? 34 : 20, null, ink, 10);
        oval(0, 0, 35, high ? 34 : 20, null, hit ? green : high ? gold : salmon, 6);
        for (let i of [-1, 1]) line(i * 31, -3, i * 38, -3, cream, 5);
        if (high) diamond(0, 0, 14, gold);
      },
      z,
    );
  }
  function create(lv) {
    const total = 9 + Math.floor(lv / 2),
      target = Math.ceil(total * (tour ? 0.71 : 0.53)),
      rnd = seed(998 + lv + shuffle),
      gap = 2.7 - lv * 0.066;
    let x = 230,
      y = 414,
      vx = 0,
      tx = 230,
      tow = 0,
      air = 0,
      flight = 0,
      down = false,
      stick = 0,
      count = 0,
      hits = 0,
      flips = 0,
      streak = 0,
      points = 0,
      flash = 0,
      lastGood = false,
      items = [];
    let charges = 1,
      golds = 0,
      pumps = 0,
      freestyle = 0,
      manual = false;
    const quota = tour ? Math.floor(total * 0.34) + Math.floor(tour / 3) : 0;
    function launch() {
      if (charges < 1 || !tour || air > 0.02) return;
      manual = true;
      charges--;
      pumps++;
      air = 0.98;
      flips++;
      spark(x, y);
    }
    let side = rnd() < 0.5 ? -1 : 1;
    for (let i = 0; i < total; i++) {
      if (tour) {
        if (tour === 1 ? i % 2 === 0 : tour === 2 ? i % 3 === 1 : rnd() < 0.56) side = -side;
        let at = i === 0 ? 2.21 : items.at(-1).at + gap + (tour >= 3 ? rnd() * 0.47 - 0.19 : 0);
        let tx = 230 - side * (tour < 3 ? 14 : 12 + 36 * rnd());
        items.push({ x: tx, high: true, low: 230 + side * (115 + rnd() * 34), at, done: false, got: false });
        continue;
      }
      const tall = i > 0 && (i % 3 === 2 || (lv > 5 && i % 3 === 0));
      if (i % 2 === 0 || tall) side = -side;
      items.push({
        x: tall ? 230 + side * (3 + 30 * rnd()) : 230 + side * (80 + 48 * rnd()),
        high: tall,
        at: 2.03 + gap * i,
        done: false,
        got: false,
      });
    }
    const height = (o) => 420 + (now - o.at) * (tour ? 90 : 143);
    const route = [],
      prior = book.traces[stage] || [];
    function center(t) {
      return 230 + Math.sin(t * 0.86) * 54 + Math.sin(t * 1.24) * 23;
    }
    function separation(X, Y, time) {
      return Math.abs(X - center(time - 0.004 * (Y - 120))) - 0.32 * (Y - 120);
    }
    let pull = 0, grip = 0, held = false, released = 0, carving = 0;
    function slingTarget() {
      if (pull < 0.48 || air > 0 || separation(x, y, now) <= 7) return null;
      const inward = x < center(now - 0.004 * (y - 120)) ? 1 : -1;
      return clamp(x + inward * (92 + 128 * pull), 49, 411);
    }
    function unwind() {
      const aim = slingTarget();
      if (aim !== null) {
        // Release only changes speed and aim. A jump still requires a real
        // crossing of the boat's moving wake at the usual threshold.
        tx = aim;
        vx = Math.sign(aim - x) * (145 + pull * 180);
        released = 0.58;
      }
      pull = 0;
    }
    function update(dt) {
      if (held) pull = Math.min(1, pull + dt * 1.8);
      released = Math.max(0, released - dt);
      carving = Math.max(0, carving - dt);
      let start = separation(x, y, now - dt);
      if (stick && !down) tx = clamp(tx + stick * dt * 285, 49, 411);
      tow = mix(tow, down || stick || held ? 1 : 0, dt * 6);
      y = 431 - 70 * tow;
      vx += ((tx - x) * 36 - vx * 10) * dt;
      x = clamp(x + vx * dt, 42, 418);
      let after = separation(x, y, now);
      if (air <= 0 && start > 0 && after <= 0 && Math.abs(vx) > 115) {
        manual = false;
        if (released) carving = 0.56;
        released = 0;
        air = 0.98;
        flips++;
        spark(x, y);
      }
      air = Math.max(0, air - dt);
      flight = air ? 72 * Math.sin((air / 0.98) * Math.PI) : 0;
      flash = Math.max(0, flash - dt);
      for (let o of items) {
        let cy = height(o);
        if (o.done) continue;
        if (tour && Math.abs(cy - y) < 39 && Math.abs(x - o.low) < 42) {
          route[count] = -1;
          o.done = o.got = true;
          o.lowWin = true;
          charges = Math.min(2, charges + 1);
          streak++;
          hits++;
          count++;
          points += 90 + streak * 10;
          flash = 0.5;
          lastGood = true;
          spark(o.low, cy - 14);
          continue;
        }
        if (Math.abs(cy - y) < 39 && Math.abs(x - o.x) < 48 && (!o.high || flight > 21)) {
          if (tour) {
            golds++;
            if (!manual) {
              freestyle++;
              points += 110;
            }
          }
          route[count] = 1;
          o.done = true;
          o.got = true;
          streak++;
          hits++;
          points += 100 + 20 * streak + (o.high ? 120 : 0);
          count++;
          flash = 0.65;
          lastGood = true;
          spark(o.x, cy - 20);
        }
        if (cy > 475 && !o.done) {
          o.done = true;
          count++;
          streak = 0;
          flash = 0.65;
          lastGood = false;
          spark(o.x, y, false);
        }
      }
      if (now > items.at(-1).at + 1.1) complete(points, golds >= quota ? stars(hits, target, total) : 0);
    }
    function draw() {
      group(0, 0, () => {
        box(11, 18, 438, 494, 52, tint('#c3e5df', '#91c4c5', 28, 477), '#7eacac', 2);
        for (let j = 0; j < 10; j++) {
          let yy = 38 + ((j * 47 + now * 58) % 454),
            x0 = 30 + ((j * 53) % 321);
          path(`M${x0} ${yy}q11 9 23 0t24 0`, null, '#f7ffeb92', 2);
        }
        for (let sign of [-1, 1]) {
          let s = '';
          for (let i = 0; i <= 20; i++) {
            let yy = 120 + 18 * i,
              xx = center(now - 0.004 * (yy - 120)) + sign * (yy - 120) * 0.32;
            s += (i ? 'L' : 'M') + xx + ' ' + yy;
          }
          path(s, null, '#fff6e191', 14);
          dash(() => path(s, null, paper, 4), [11, 12]);
        }
        let pending = items.find((o) => !o.done);
        if (!tour && pending?.high && !air && pending.at - now < 2.18) {
          const outside = separation(x, y, now) > 0,
            side = x > center(now - 1) ? 1 : -1;
          let bx = clamp(center(now - 1) + side * (outside ? 64 : 121), 46, 414);
          arrow(bx, y - 73, side * (outside ? -1 : 1) > 0 ? 0 : Math.PI, pine, 1.05);
        }
        let bx = center(now);
        const aim = slingTarget();
        line(bx, 137, x, y - flight - 18, aim === null ? ink : '#9a4e22', 2.2 + pull * 2);
        if (pull > 0.05) {
          box(x - 29, y - 85, 58, 7, 3, cream, ink, 1);
          box(x - 29, y - 85, 58 * pull, 7, 3, aim === null ? sand : gold, null);
        }
        if (aim !== null) {
          dash(() => line(x, y - 12, aim, 426, '#7d5429', 2));
          diamond(aim, 426, 13, gold);
        }
        boat(bx, 86, 0.23 * Math.cos(now * 0.86), 0.88);
        for (let o of items) {
          let yy = height(o);
          if (yy < (tour ? 199 : 76) || yy > 480) continue;
          if (o.got) shine(o.lowWin ? o.low : o.x, yy - 45);
          else {
            if (tour && prior[count] && o === pending)
              diamond(prior[count] === 1 ? o.x : o.low, yy + 22, 8, pine);
            if (tour) {
              dash(() => line(o.x, yy, o.low, yy, '#fff9d9', 3));
              ring(o.low, yy - 18, false, false, 0.79 + yy * 0.0004);
            }
            ring(o.x, yy - (o.high ? 54 : 18), o.high, false, 0.83 + yy * 0.0004);
          }
        }
        shadow(x, y + 8, 42, 13);
        if (flight === 0) for (let i of [-1, 1]) line(x + i * 31, y + 7, x + i * 54, y + 27, cream, 4);
        rider(x, y - flight, 1 + flight * 0.002, flight ? Math.sign(vx) : 0);
        txt(66, 62, '× ' + streak, 24, pine);
        txt(tour ? 379 : 387, 62, tour ? '✦ ' + golds + '/' + quota : '↗ ' + flips, 22, pine);
        if (tour) {
          put('act', t('pump') + ' × ' + charges);
          el('act').disabled = charges < 1 || air > 0.02;
        }
      });
      bar(
        hits >= target ? '✓ ' + hits : '◎ ' + tally(hits, target),
        tally(count, total),
        slingTarget() !== null ? 'slingReady' :
          carving ? 'carve' :
          !air && separation(x, y, now) > 7 && (down || stick || held) ? 'sling' :
          flash
          ? lastGood
            ? 'hit'
            : 'miss'
          : tour
            ? 'intro'
            : items.find((o) => !o.done)?.high
              ? 'jump'
              : 'hint',
      );
    }
    function move(a, b = grip) {
      tx = clamp(a, 49, 411);
      if (!held) pull = clamp((b - grip) / 115, 0, 1);
    }
    function press(a, b = 0) {
      down = true; grip = b;
      move(a, b);
    }
    function release() {
      if (!held) unwind();
      down = false;
    }
    return {
      advice: true,
      trace: () => route,
      liveScore: () => points,
      draw,
      update,
      actions: tour ? ['pump'] : [],
      action(i, h) {
        if (h) launch();
      },
      down: press,
      move,
      up: release,
      key(k, h) {
        if (k === 'Space' && h) launch();
        if (k === 'ArrowDown') {
          if (held && !h) unwind();
          held = h;
        }
        const direction = [...keys].reverse().find(code => ['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(code));
        stick = direction ? (['ArrowLeft', 'KeyA'].includes(direction) ? -1 : 1) : 0;
      },
      cancel() {
        pull = 0; held = false;
        release();
        stick = 0;
      },
      threeStars: () => t('threeStars') + (quota ? '  ✦ ≥ ' + quota : ''),
      summary: () =>
        t('goal') +
        ' ' +
        tally(hits, total) +
        '   ·   ' +
        t('jumpCount') +
        ' ' +
        flips +
        (tour ? '\n✦ ' + (golds >= quota ? '✓ ' + golds : tally(golds, quota)) + '   ·   ' + t('pump') + ' ' + pumps : ''),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
