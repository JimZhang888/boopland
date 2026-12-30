(() => {
  'use strict';
  const ID = 'mole-shortcut',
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
            t('detail') + '\n\n' + t('sealHelp') +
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

  function moleCar(x, y, foe = false, z = 1, angle = 0, hot = false) {
    group(
      x,
      y,
      () => {
        shadow(0, 32, 45);
        const col = foe ? salmon : green;
        for (let i of [-1, 1]) {
          box(i * 29 - 8, -15, 16, 34, 6, ink);
          for (let j = 0; j < 4; j++) line(i * 29 - 7, j * 8 - 10, i * 29 + 6, j * 8 - 12, sand, 1.8);
        }
        if (!foe) {
          path('M-18 -21L0 -52 18 -21Z', hot ? salmon : '#9fb7b1');
          line(-6, -41, 9, -35, ink, 2);
          line(-11, -33, 13, -26, ink, 2);
        }
        box(-27, -25, 54, 58, 13, col);
        box(-21, -18, 42, 38, 11, cream);
        animal(0, -1, foe ? 'cat' : 'mole', 0.84, 0, hot ? 2 : 0);
        box(-23, 21, 46, 7, 3, gold);
        for (let i of [-1, 1]) dot(18 * i, -19, 4, cream);
        if (hot) for (let i of [-1, 1]) path(`M${i * 15} -50q-8 -9 0 -19t0 -19`, null, red, 3);
      },
      z,
      angle,
    );
  }
  function create(lv) {
    const rounds = tour ? (tour < 4 ? 3 : 4) : lv < 4 ? 2 : 3,
      laps = tour ? (tour === 6 ? 3 : 2) : lv < 7 ? 2 : 3,
      total = rounds * laps,
      rnd = seed(lv + 77 + shuffle);
    const tracks = Array.from({ length: rounds }, (_, i) => ({
      cost: i === 0 ? 6 : Math.round((4.5 + 2 * rnd()) * 10) / 10,
      fast: i === 0 ? 2 : Math.round((1.65 + 0.85 * rnd()) * 10) / 10,
      opened: false,
      side: i % 2 ? -1 : 1,
    }));
    let ice = 0,
      stamps = 0,
      broken = 0,
      cooled = false;
    const required = tour ? (tour < 3 ? 1 : tour === 6 ? 3 : 2) : 0;
    if (tour) {
      let plan = ['', 'IFN', 'IIF', 'IFN', 'INFI', 'IIFF', 'IFNI'][tour];
      if (tour === 7) plan = rnd() > 0.5 ? 'IIFN' : 'INIF';
      tracks.forEach((t, i) => {
        t.ice = plan[i] === 'I';
        t.fragile = plan[i] === 'F';
        t.side = rnd() < 0.5 ? -1 : 1;
        if (t.fragile) t.fast = 1.45 + rnd() * 0.44;
      });
    }
    let charges = tour ? 2 : lv > 7 ? 2 : 1,
      remain = charges,
      score = 0,
      hot = 0,
      position = 0,
      other = 0.9 - lv * 0.18,
      n = 0,
      attempts = 0;
    let a,
      b,
      sceneTime,
      pre,
      choice = false,
      hasDig = false,
      sealed = false,
      boost = false,
      tapped = false,
      track,
      results = false,
      cool,
      wasOpen,
      aiAt;
    function resetRace() {
      choice = false;
      hasDig = sealed = false;
      boost = false;
      tapped = false;
      results = false;
      sceneTime = 0;
      track = tracks[n % rounds];
      pre = 2.95 - lv * 0.065;
      cool = 0;
      wasOpen = track.opened;
      cooled = false;
      a = { lane: 0, start: pre, progress: -1, done: false };
      b = { lane: 0, start: pre + other, progress: -1, done: false };
      aiAt = clamp(pre + other, pre - 1, pre + 1);
    }
    resetRace();
    function choose(isShort) {
      if (sceneTime >= pre) return;
      if (isShort && !track.opened && !remain) return;
      choice = isShort;
    }
    function point(X) {
      choose((X - 230) * track.side > 0);
    }
    // Only a fresh tunnel can be filled, and only before the rival
    // commits to a lane. The spent drill and this sector's boost are lost.
    const canSeal=()=>hasDig&&!results&&!sealed&&!tapped&&!a.done&&b.progress<0;
    function press(i) {
      if (sceneTime < pre) choose(i === 1);
      else if(i===2||i===1){
        if(canSeal()){
          sealed=true;
          track.opened=false;
          tapped=true;
          spark(230+track.side*130,322,true);
        }
      }
      else if (hot<=0&&a.progress >= 0 && !tapped && !a.done&&!results) {
        tapped = true;
        boost = Math.abs(a.progress - 0.56) < 0.145;
        if (boost && tour && track.ice && !a.lane) {
          ice = Math.min(2, ice + 1);
          spark(230, 195, true);
        }
        if (boost) {
          attempts++;
          score += 60;
          spark(...where(a), true);
        }
      }
    }
    function where(r) {
      let p = clamp(r.progress, 0, 1);
      let init = clamp((sceneTime - (r === b ? aiAt : pre) + 1.2) / 1.2, 0, 1),
        xx = 230 + (r === b ? -21 : 21);
      if (r.progress < 0) return [xx, 484 - init * 46];
      let s = track.side * (r.lane ? 1 : -1);
      return [xx + 130 * s * Math.min(1, Math.sin(Math.PI * p) * 2.45), 438 - 353 * p];
    }
    function update(dt) {
      sceneTime += dt;
      if (results) {
        if ((cool -= dt) <= 0) {
          if (++n >= total) {
            let won = other > 0 && stamps >= required;
            complete(
              score + Math.max(0, Math.round(other * 70)),
              won ? (other > 1.45 ? 3 : other > 0.65 ? 2 : 1) : 0,
            );
          } else {
            if (n % rounds === 0) {
              remain = charges;
              for (const t of tracks)
                if (t.fragile && t.opened) {
                  broken++;
                  t.opened = false;
                }
            }
            resetRace();
          }
        }
        return;
      }
      if (sceneTime >= pre && a.progress < 0) {
        a.lane = choice ? 1 : 0;
        if (choice && !track.opened) {
          track.opened = true;
          hasDig = true;
          remain--;
          hot = 3;
          if (ice > 0) {
            ice--;
            cooled = true;
            hot = 0.5;
            stamps++;
            score += 125;
          }
          spark(230 + track.side * 130, 264, true);
        }
        a.progress = 0;
      }
      if (sceneTime >= aiAt && b.progress < 0) {
        b.lane = track.opened ? 1 : 0;
        b.progress = 0;
      }
      hot = Math.max(0, hot - dt);
      for (let r of [a, b]) {
        if (r.progress < 0 || r.done || (r === a && hot > 0)) continue;
        let speed = r === b ? 1.055 + lv * 0.005 : boost ? 1.64 : 1;
        r.progress += (dt * speed) / (r.lane ? track.fast : track.cost);
        if (r.progress >= 1) {
          r.done = true;
          r.finish = (r === b ? other : 0) + sceneTime - (r === b ? aiAt : pre);
        }
      }
      if (a.done && b.done) {
        results = true;
        cool = 1;
        other = b.finish - a.finish;
        if (other > 0) score += 100;
        if (n + 1 === total && other > 0) spark(230, 77);
      }
    }
    function crystal(x, y, z = 1) {
      group(
        x,
        y,
        () => {
          oval(0, 0, 15, 15, '#e4f4ef', pine, 1.4);
          for (let i = 0; i < 3; i++)
            group(0, 0, () => line(0, -10, 0, 10, '#427c94', 2.4), 1, (i * Math.PI) / 3);
        },
        z,
      );
    }
    function draw() {
      let side = track.side,
        fx = 230 + side * 130,
        rx = 230 - side * 130;
      for (let dir of [-1, 1]) {
        let xx = 230 + 130 * dir,
          fast = dir === side;
        let lane = `M230 487V438Q${xx} 398 ${xx} 370L${xx} 144Q${xx} 109 230 85V42`;
        path(lane, null, soft, 76);
        path(lane, null, fast ? '#efd4a2' : '#e9cda0', 71);
        dash(() => path(lane, null, paper, 3), [14, 14]);
        if(fast&&sealed){
          box(xx-36,326,72,28,6,'#bc9165',ink,2);
          for(const j of [-1,0,1])line(xx+j*20-6,348,xx+j*20+6,332,cream,4);
          line(xx-27,359,xx-27,351,ink,4);line(xx+27,359,xx+27,351,ink,4);
        }
        if (fast && !track.opened&&!sealed) {
          box(xx - 39, 218, 78, 78, 9, tint('#d8a26d', '#b5744d', 218, 76));
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 3; i++) box(xx - 33 + i * 22, 226 + j * 21, 20, 17, 4, sand, soft, 1);
          txt(xx, 257, '◆', 32, red);
        }
        let laneTime = fast ? track.fast : track.cost;
        let label = (!track.opened && fast ? (ice ? '0.5+' : '3+') : '') + laneTime.toFixed(1) + 's';
        if (tour && sceneTime < pre && fast && track.fragile) {
          path(`M${xx - 12} 209l8 22 -12 20 28 23 -16 28`, null, red, 3);
        }
        if (tour && track.ice && !fast && sceneTime < pre) crystal(xx, 246, 1.45);
        if (sceneTime < pre) {
          box(xx - 46, 88, 92, 35, 10, fast ? cream : '#e3efcd', soft, 1.7);
          txt(xx, 105, label, 19, ink, 88);
        }
      }
      if (sceneTime < pre) {
        arrow(choice ? fx : rx, 333, -Math.PI / 2, pine, 1.15);
        txt(230, 191, (pre - sceneTime).toFixed(1), 30, pine);
        txt(230, 263, '◆ × ' + remain, 24, soft);
      } else if (!results) {
        const p = clamp(a.progress, 0, 1);
        dial(161, 281, 138, p, 0.415, 0.705);
        txt(
          230,
          247,
          hot > 0 ? '♨ ' + hot.toFixed(1) : sealed?'⊘':boost ? '↟' : tapped ? '×' : '◆ × ' + remain,
          24,
          hot > 0 ? red : pine,
        );
      }
      if (tour) {
        crystal(196, 151, 0.85);
        txt(248, 151, '× ' + ice, 22, pine);
        txt(230, 325, '✦ ' + stamps + ' / ' + required, 21, pine);
        for (let i = 0; i < rounds; i++) {
          let t = tracks[i],
            x = 230 + (i - (rounds - 1) / 2) * 34;
          if (t.ice) crystal(x, 373, 0.83);
          else if (t.fragile) txt(x, 373, 'ϟ', 25, red);
          else diamond(x, 373, 11, soft);
          if (i === n % rounds) line(x - 12, 390, x + 12, 390, pine, 3);
        }
      }
      flag(199, 83, green, 0.88);
      for (let r of [b, a]) {
        let [x, y] = where(r);
        moleCar(x, y, r === b, 0.64, 0, r === a && hot > 0);
      }
      if (results) txt(230, 256, other > 0 ? '✓' : '×', 43, other > 0 ? pine : red);
      let k = results
        ? other > 0
          ? 'hit'
          : 'miss'
        : sceneTime < pre
          ? tour
            ? choice
              ? ice && !track.opened
                ? 'iced'
                : 'shortcut'
              : track.ice
                ? 'intro'
                : track.fragile
                  ? 'crack'
                  : 'hint'
            : choice
              ? 'shortcut'
              : 'hint'
          : hot > 0
            ? cooled
              ? 'iced'
              : 'cool'
            : tapped
              ? boost
                ? 'hit'
                : 'early'
              : a.progress >= 0.415 && a.progress <= 0.705
                ? 'boost'
                : 'wait';
      if(canSeal()){
        k='sealTip';
        txt(230,201,(aiAt-sceneTime).toFixed(1)+' s',23,red);
      }else if(sealed&&!results)k='sealed';
      bar(
        '⚑ ' + tally(Math.floor(Math.min(n, total - 1) / rounds) + 1, laps),
        tally(Math.min(total, n + 1), total) + '  ' + (other >= 0 ? '+' : '') + other.toFixed(1) + 's',
        k,
      );
      for (let i = 0; i < 2; i++) {
        let id = i ? 'act2' : 'act';
        put(id, t(sceneTime < pre ? (i ? (track.opened ? 'shortcut' : 'dig') : 'detour') : i?'seal':'boost'));
        if (phase === 'live') el(id).hidden = !!(sceneTime >= pre && i&&!canSeal());
        el(id).style.order = sceneTime < pre && track.side === -1 ? 1 - i : i;
        el(id).disabled = sceneTime < pre ? !!(i && !remain && !track.opened) : i?!canSeal():hot > 0 || tapped || a.done;
        el(id).classList.toggle('held', sceneTime < pre && choice === !!i);
      }
    }
    function down(x) {
      if (sceneTime < pre) point(x);
      else press(0);
    }
    return {
      actions: ['detour', 'dig'],
      draw,
      update,
      down,
      move: point,
      action: (i, h) => {
        if (h) press(i);
      },
      key(k, h) {
        if(h&&sceneTime>=pre){press(k==='KeyL'?2:0);return}
        if (h) press((k === 'ArrowRight' || k === 'KeyD') === (track.side === 1) ? 1 : 0);
      },
      threeStars: () => t('threeStars') + (required ? '  ✦ ≥ ' + required : ''),
      summary: () =>
        t('boost') +
        ' × ' +
        attempts +
        (tour ? '   ✦ ' + (stamps >= required ? '✓ ' + stamps : tally(stamps, required)) : '') +
        '   ' +
        (other >= 0 ? '+' : '') +
        other.toFixed(2) +
        's',
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
