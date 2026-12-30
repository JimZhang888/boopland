(() => {
  'use strict';
  const ID = 'lion-poles',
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
            t('detail') + '\n\n' + t('kickHelp') +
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
      if (phase !== 'live' || ptr.size || keys.has('Space') || keys.has('Enter')) return;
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
    if (phase !== 'live' || ptr.size || keys.has('Space') || keys.has('Enter')) return;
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

  function pillar(x, y, w, h = 390 - y) {
    shadow(x, y + h, w * 0.7);
    box(x - w * 0.4, y, w * 0.8, h, 6, tint('#d9975b', '#f2cc8e', y, h), soft, 1.9);
    for (let i = -1; i <= 1; i++)
      line(x + i * w * 0.21, y + 8, x + i * w * 0.22, y + h - 5, '#ae683f57', 1.6);
    box(x - w / 2 - 2, y - 3, w + 4, 14, 5, salmon, ink, 2);
    oval(x, y - 3, w / 2 + 1, 7, '#ffd38c', ink, 2);
    for (let i = -1; i <= 1; i++) dot(x + i * 12, y + 7, 1.7, gold);
    box(x - w * 0.44, y + h - 12, w * 0.88, 12, 3, red);
  }
  function lion(x, y, bx, by, mood = 0) {
    const len = dist(x, y, bx, by),
      a = Math.atan2(y - by, x - bx);
    group(
      bx,
      by - 32,
      () => {
        const rule = `M-7 4 Q${len * 0.42} -50 ${len} -10`;
        path(rule, null, ink, 51);
        path(rule, null, '#d5613a', 47);
        path(rule, null, '#f2be52', 35);
        path(rule, null, '#bc5135', 26);
        for (let j = 1; j <= 5; j++) {
          let p = j / 6;
          let X = len * p,
            Y = (1 - p) * (1 - p) * 4 - 100 * (1 - p) * p - 10 * p * p;
          group(
            X,
            Y,
            () => {
              path('M-8 -14Q-3 -8 -6 0Q9 14 -2 21', null, cream, 6);
              path('M-7 -14Q-2 -8 -5 0Q10 14 -1 21', null, soft, 1.2);
            },
            1,
            (p - 0.5) * 0.9,
          );
        }
        path('M-22 4Q-45 -12 -32 -25Q-25 -36 -16 -24Q-10 -14 -19 -8', cream);
      },
      1,
      a,
    );
    for (let [fx, fy] of [
      [bx, by],
      [x, y],
    ]) {
      box(fx - 13, fy - 36, 24, 28, 8, salmon);
      box(fx - 13, fy - 18, 24, 10, 3, gold);
      for (let i of [-1, 1]) {
        oval(fx + 9 * i, fy - 5, 11, 6, cream);
        line(fx + 9 * i, fy - 2, fx + 9 * i + 2, fy - 6, soft, 1);
      }
    }
    group(
      x + 2,
      y - 65,
      () => {
        for (let i of [-1, 1])
          group(0, 0, () => path('M-15 -21Q-37 -47 -50 -35Q-59 -14 -31 -6', '#dc693b'), 1, 0, i === 1);
        path(
          'M-45 6Q-47 -37 -6 -39Q39 -39 45 -4Q48 27 18 35L-25 27Q-43 18 -45 6Z',
          tint('#ec8740', '#b83625', -40, 76),
        );
        for (let i of [-1, 1]) {
          let u = i * 21 + 3;
          oval(u, -1, 19, 23, cream);
          oval(u + 3, 0, 13, 15, '#354642');
          if (mood === 1) path(`M${u - 6} 2q9 -12 18 0`, null, cream, 3);
          else {
            dot(u + 6, -4, 5, paper);
            dot(u, 4, 2, blue);
          }
          path(`M${u - 14} -21q9 -12 27 0`, null, ink, 12);
          path(`M${u - 14} -21q9 -12 27 0`, null, cream, 8);
        }
        oval(3, -32, 12, 12, gold);
        dot(3, -32, 7, green);
        dot(5, -34, 2, cream);
        for (let i = 0; i < 7; i++) {
          let xx = -24 + i * 9;
          path(`M${xx} 28q3 11 0 ${12 + 5 * (i % 2)}`, null, soft, 4);
          line(xx, 31, xx + 1, 40 + (i % 2) * 5, cream, 2.1);
        }
        path('M-30 18L34 14Q23 43 -24 33Z', ink);
        path('M-25 19Q2 24 29 16L19 26 -18 27Z', cream, soft, 1.2);
        path('M-27 31Q3 40 27 25', null, '#ffe074', 4);
        oval(3, 15, 16, 8, green);
        dot(-3, 15, 3, pine);
        dot(9, 15, 3, pine);
      },
      0.92,
      mood === 2 ? 0.27 : -0.05,
    );
  }
  function create(lv) {
    const rnd = seed(lv + 127 + shuffle),
      total = 5 + Math.floor(lv / 3),
      target = Math.ceil(total * 0.6);
    let charging = false,
      power = 0,
      air = -1,
      dest = 0,
      lock = false,
      kick = null,
      result = '',
      rest = 0,
      rear = 0,
      points = 0,
      hits = 0,
      n = 0,
      combo = 0,
      X,
      Y,
      B,
      C,
      w = 90 - lv * 2;
    const apex = 1.28 - lv * 0.033,
      dur = 1.28 - lv * 0.036;
    let rescue = false,
      carry = 0,
      alt,
      florets = 0,
      recoveries = 0,
      baseX = 0,
      swing = 0;
    const need = tour ? Math.min(total - 1, Math.ceil(total * 0.35) + Math.floor(tour / 3)) : 0;
    const near = (r, x) => Math.abs(r - x) <= (tour ? 22 : w * 0.43);
    const stable = (r) => near(r, B) || (tour && near(r, alt));
    const band = (x) => clamp((x - dest + 194) / 163, 0, 1);
    function layout() {
      rescue = false;
      X = 366 + Math.round(100 * rnd());
      Y = 205 + Math.round(84 * rnd());
      B = X - 93 - Math.round(59 * rnd());
      C = Y + Math.round(30 + rnd() * 55);
      charging = false;
      power = carry;
      air = -1;
      lock = false;
      kick = null;
      result = '';
      rest = 0;
      carry = 0;
      if (tour) {
        X = 392 + Math.round(rnd() * 58);
        Y = 217 + Math.round(rnd() * 62);
        C = Y + 55;
        const swap = tour === 1 ? n % 2 : tour === 2 ? !Math.floor(n / 2) % 2 : rnd() > 0.5;
        let nearX = X - 68 - Math.round(rnd() * 6),
          farX = X - 144 - Math.round(rnd() * 9);
        B = swap ? nearX : farX;
        alt = swap ? farX : nearX;
        baseX = X;
        swing = tour > 2 ? (tour === 3 ? 8 : tour === 4 ? 12 : 16) : 0;
      }
    }
    layout();
    const front = () => 245 + 273 * power;
    const back = () => dest - 194 + Math.min(1, air / dur) * 163;
    const margin = () => w * 0.43;
    const ok = (x, b) => Math.abs(x - b) <= margin();
    const kickReady=()=>!result&&!kick&&!rescue&&air>=0&&air<dur*.84;
    const thrust=()=>air<dur*.5?28:-28;
    function adjust(){
      if(kickReady())kick={at:air,delta:thrust()};
    }
    function press() {
      if (result) return;
      if (air >= 0) {
        if (!lock) {
          lock = true;
          rear = back();
        }
      } else charging = true;
    }
    function release() {
      if (!charging) return;
      charging = false;
      dest = front();
      air = 0;
      rear = back();
    }
    function update(dt) {
      if (result) {
        rest += dt;
        if (rest > 0.95) {
          if (++n >= total) complete(points, florets < need ? 0 : stars(hits, target, total));
          else layout();
        }
        return;
      }
      if (charging) {
        power += dt / apex;
        if (power >= 1) power = 0;
        if (swing) X = baseX + swing * Math.sin(power * TAU * (tour % 2 === 0 ? 1 : 2));
      }
      if (air >= 0) {
        air += dt;
        if(kick&&!rescue){
          // A push during ascent carries both paws farther. Braking after
          // the apex also shifts a locked hind foot, so mind both posts.
          const amount=t=>clamp((t-kick.at)/(dur*.14),0,1);
          const dx=kick.delta*(amount(air)-amount(air-dt));
          dest+=dx;
          if(lock)rear+=dx;
        }
        if (!lock) rear = back();
        if (air >= dur) {
          air = dur;
          if (!ok(dest, X)) result = dest < X ? 'short' : 'long';
          else if (!rescue && (!lock || !stable(rear))) {
            rescue = true;
            recoveries++;
            air = 0;
            lock = false;
            rear = back();
            spark(dest, Y + 5, false);
            return;
          } else if (!lock) result = 'need';
          else if (!stable(rear)) result = rear > B ? 'late' : 'early';
          else {
            hits++;
            result = 'hit';
            combo++;
            if (!rescue && Math.abs(rear - B) > margin() * 0.65) carry = 0.15;
            if (tour && near(rear, B)) {
              florets++;
              points += rescue ? 48 : 103;
              spark(B, C + 29);
            }
            points += (rescue ? 50 : 100) + combo * 20 + Math.round(50 * (1 - Math.abs(dest - X) / margin()));
            spark(dest, Y - 82);
            spark(rear, C - 12);
          }
          if (result !== 'hit') {
            combo = 0;
            spark(dest, Y - 10, false);
          }
        }
      }
    }
    function draw() {
      for (let [xx, yy, ww] of [
        [46, 343, 62],
        [137, 302, 74],
        [B, C, tour ? 53 : w - 6],
        [X, Y, w],
      ])
        pillar(xx, yy, ww);
      if (tour) {
        if (swing && air < 0) dash(() => line(baseX - swing, Y + 31, baseX + swing, Y + 31, pine, 3), [4, 4]);
        pillar(alt, C, 54);
        oval(B, C + 28, 13, 13, green, pine, 1.6);
        diamond(B, C + 28, 10, cream);
        txt(82, 104, '✦ ' + florets + ' / ' + need, 23, pine);
      }
      let inAir = air >= 0,
        p = inAir ? clamp(air / dur, 0, 1) : 0,
        f = front(),
        b = inAir ? rear : B;
      let tx = inAir ? dest : f,
        ty = Y;
      if (!result) {
        if (!inAir) {
          dial(245, 62, 273, power, (X - margin() - 245) / 273, (X + margin() - 245) / 273);
          dash(() =>
            path(`M137 298Q${(137 + tx) / 2} 64 ${tx} ${ty - 9}`, null, ok(tx, X) ? pine : soft, 2.6),
          );
          arrow(tx, ty - 36, Math.PI / 2, ok(tx, X) ? pine : salmon);
        } else {
          dial(
            dest - 194,
            36,
            163,
            (b - dest + 194) / 163,
            band(B - (tour ? 22 : margin())),
            band(B + (tour ? 22 : margin())),
          );
          if (tour) {
            line(dest - 194 + band(alt - 22) * 163, 53, dest - 194 + band(alt + 22) * 163, 53, soft, 4);
            diamond(B, 24, 8, green);
          }
          if(!rescue){
            const end=kick?dest+kick.delta*(1-clamp((air-kick.at)/(dur*.14),0,1)):dest+thrust();
            if(kickReady()){
              dash(()=>line(dest,Y-53,end,Y-53,soft,3));
              arrow(end,Y-53,thrust()>0?0:Math.PI,ok(end,X)?pine:salmon,.72);
            }
            line(dest,Y-15,dest,Y+8,ok(dest,X)?pine:red,4);
            diamond(dest,Y-17,8,ok(dest,X)?green:salmon);
          }
          arrow(b, C - 35, Math.PI / 2, near(b, B) ? pine : tour && stable(b) ? soft : salmon);
          line(b, C - 9, b, C + 6, pine, 3);
        }
      }
      const drop = result && result !== 'hit' ? Math.min(52, rest * 116) : 0;
      let fx = mix(137, tx, p),
        fy = mix(302, Y, p) - Math.sin(p * Math.PI) * 108 + (charging ? power * 16 : 0);
      let bx = mix(46, b, p),
        by = mix(343, C, p) - Math.sin(p * Math.PI) * 94;
      if (rescue) {
        fx = dest;
        fy = Y;
        bx = b;
        by = C + 35 * (1 - p) - 24 * Math.sin(p * Math.PI);
      }
      let miss = drop && !ok(dest, X);
      lion(fx, fy + (miss ? drop : 0), bx, by + drop, result ? (result === 'hit' ? 1 : 2) : 0);
      if (result !== 'hit') {
        group(X + 31, Y - 113, () => {
          line(0, -32, 0, -13, soft, 2);
          for (let i = -1; i <= 1; i++)
            group(
              0,
              0,
              () =>
                path(
                  'M0 12Q-20 10 -16 -5Q-18 -21 1 -19Q18 -25 15 -7Q18 2 0 12',
                  i === 0 ? green : '#abc17c',
                  pine,
                  1.7,
                ),
              0.77,
              i * 0.78,
            );
          line(0, 9, 0, -9, cream, 2);
        });
      } else shine(X + 15, Y - 112);
      bar(
        hits >= target ? '✓ ' + hits : '◎ ' + tally(hits, target),
        tally(Math.min(total, n + 1), total),
        result ||
          (inAir
            ? lock
              ? 'locked'
              : near(b, B)
                ? 'aligned'
                : rescue
                  ? 'rescue'
                  : 'air'
            : charging
              ? ok(f, X)
                ? 'release'
                : 'charge'
              : tour
                ? 'intro'
                : 'hint'),
      );
      put('act2',t(kick?(kick.delta>0?'pushOff':'brake'):inAir&&thrust()<0?'brake':'pushOff'));
      el('act2').disabled=!kickReady();
      el('act2').toggleAttribute('data-cue',kickReady()&&!ok(dest,X)&&ok(dest+thrust(),X));
      put('act', t(inAir ? 'act2' : 'act'));
      el('act').disabled = !!result || lock;
      el('act').toggleAttribute('data-cue', !result && !lock && (inAir ? near(b, B) : charging && ok(f, X)));
      txt(73, 65, '× ' + combo, 26, red);
    }
    return {
      advice: true,
      liveScore: () => points,
      draw,
      update,
      actions: ['act','pushOff'],
      down: press,
      up: release,
      action: (i, h) => i===1 ? h&&adjust() : (h ? press() : release()),
      key(code,down){
        if(code==='Space'||code==='Enter')down?press():release();
        if(code==='KeyD'&&down)adjust();
      },
      cancel() {
        charging = false;
      },
      threeStars: () => t('threeStars') + (need ? '  ✦ ≥ ' + need : ''),
      summary: () =>
        t('goal') +
        '  ' +
        tally(hits, total) +
        (tour ? '   ✦ ' + (florets >= need ? '✓ ' + florets : tally(florets, need)) : '') +
        '   ↶ ' +
        recoveries,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
