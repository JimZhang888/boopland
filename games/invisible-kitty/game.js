(() => {
  'use strict';
  const ID = 'invisible-kitty',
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

  const places = Array.from({ length: 8 }, (_, i) => [
    230 + 163 * Math.sin((i * Math.PI) / 4),
    265 - 192 * Math.cos((i * Math.PI) / 4),
  ]);
  function cushion(x, y, k, delay, decoy = false) {
    const w = clamp(1 - delay, 0, 1),
      active = delay < 1,
      sw = Math.sin(delay * 12) * w;
    group(x, y, () => {
      shadow(0, 33, 53);
      let col = decoy ? salmon : pine;
      if (active) {
        ctx.globalAlpha = 0.12 + w * 0.56;
        oval(0, 0, 55 + 6 * w, 44 + 9 * w, null, col, 3);
        ctx.globalAlpha = 1;
      }
      if (k % 3 === 0) {
        box(-43, -36, 86, 65, 17, tint('#f1c685', '#cf8152', -36, 65));
        path(
          `M-41 -6Q-31 -24 -11 ${-14 + w * 18}Q4 ${-13 + w * 30} 24 -12Q46 -22 46 11L43 24Q35 37 0 32Q-30 36 -43 23Z`,
          tint('#ffe7a6', '#edb26d', -18, 48),
        );
        dash(() => path('M-35 9Q-31 27 0 23Q31 28 39 5', null, soft, 1.3), [3, 4]);
        if (active) oval(0, 8, w * 19 + 5, 3 + 6 * w, '#a4503544', null);
      } else if (k % 3 === 1) {
        for (let i = -2; i <= 2; i++)
          group(
            i * 16,
            -30,
            () => {
              line(0, 1, 0, 60, soft, 1.7);
              for (let j = 0; j < 5; j++) oval(0, j * 11 + 9, 4.9, 5.3, (i + j) % 2 ? sea : gold, soft, 1.25);
              diamond(0, 65, 6, salmon);
            },
            1,
            sw * (i < 0 ? 0.4 : -0.4),
          );
        box(-46, -35, 92, 10, 4, sand);
        dot(-36, -30, 2);
        dot(36, -30, 2);
      } else {
        oval(0, 12, 50, 24, tint('#e0b36a', '#bc804a', -8, 40));
        for (let i = -3; i <= 3; i++) line(i * 11, 20, i * 10 + 5, 29, soft, 1.6);
        oval(0, 4, 50, 24, '#f4d390');
        oval(0, 4, 43, 17, '#98724a');
        oval(0, 6 + w * 6, 39, 14 - w * 6, sea, pine, 1.6);
        dash(() => line(-25, 12, 24, 12, cream, 2), [4, 5]);
        line(-34, 20, -42, 27, red, 3);
      }
      if (active) {
        ctx.globalAlpha = Math.min(1, w * 1.75);
        oval(0, 2, 20, 17, cream, col, 2);
        paws(0, 1, decoy ? 0.96 : 1.5, col);
      }
    });
  }
  // Both cats use the same rhythm. Opposite directions keep the odd
  // separation between them, even when either cat doubles back.
  function pawTrail(origin, dir, n, beat) {
    const path = [origin], strides = [];
    for (let i = 0; i < n; i++) {
      const stride = beat && (i + beat) % 2 === 1 ? 2 : 1;
      strides.push(stride);
      if (i < n - 1) path.push((path.at(-1) + dir * stride + 8) % 8);
    }
    const target = back => (path.at(-1) + (back ? -dir : dir) * strides.at(-1) + 8) % 8;
    return { path, strides, target };
  }
  function create(lv) {
    const rnd = seed(222 + lv + shuffle),
      total = 5 + Math.floor(lv / 3),
      target = Math.ceil(total * 0.62),
      pace = 0.67 - lv * 0.026;
    let trail,
      strides,
      dec,
      step,
      age,
      mode,
      count = 0,
      hits = 0,
      score = 0,
      choice,
      guess,
      timer,
      turn,
      final,
      sol,
      streak = 0;
    let redTurn = false,
      redSol = 0,
      first = -1,
      reruns = 0,
      seen = false;
    const windowTime = tour ? 5.5 - tour * 0.21 : 3.5 - lv * 0.13;
    function plan() {
      let n = 3 + Math.floor(lv / 4),
        origin = Math.floor(rnd() * 8),
        dir = rnd() < 0.5 ? 1 : -1;
      const beat = count === 0 || (count + lv) % 3 === 0 ? 0 : 1 + ((count + lv + n) % 2);
      const greenTrail = pawTrail(origin, dir, n, beat);
      trail = greenTrail.path;
      strides = greenTrail.strides;
      turn = lv >= 2 && (count + lv) % 3 === 1;
      sol = greenTrail.target(turn);
      dec = lv >= 5 ? trail.map((x) => (x + 4) % 8) : [];
      if (tour) {
        const redDir = tour === 1 ? dir : tour === 2 ? -dir : rnd() > 0.5 ? -dir : dir;
        const offset = redDir === dir ? 4 : rnd() > 0.5 ? 3 : 5;
        const redTrail = pawTrail((origin + offset) % 8, redDir, n, beat);
        dec = redTrail.path;
        redTurn = tour > 2 && (tour === 7 ? rnd() < 0.5 : (count + tour) % 3 === 0);
        turn = tour > 1 && (tour === 7 ? rnd() < 0.55 : (count + tour) % 4 === 2);
        sol = greenTrail.target(turn);
        // A two-space turn across a diameter can meet the other cat.
        // Keep both blankets placeable, since tapping the first again removes it.
        if (redTrail.target(redTurn) === sol) redTurn = !redTurn;
        redSol = redTrail.target(redTurn);
        first = -1;
        seen = false;
      }
      guess = -1;
      timer = 0;
      choice = -1;
      step = 0;
      age = 0;
      mode = 'watch';
    }
    plan();
    function catchAt(k) {
      if (mode !== 'pick') return;
      if (tour && k >= 0 && first === -1) {
        first = k;
        guess = dec.at(-1);
        return;
      }
      if (tour && k >= 0 && first === k) {
        first = -1;
        guess = trail.at(-1);
        return;
      }
      mode = 'reveal';
      choice = tour ? first : k;
      final = choice === sol && (!tour || redSol === k);
      age = 0;
      if (final) {
        hits++;
        streak++;
        score += (tour && !seen ? 205 : 100) + streak * 12 + Math.floor(timer * 15);
      } else streak = 0;
      spark(...places[sol], final);
    }
    function update(dt) {
      age += dt;
      if (mode === 'watch' && age >= pace) {
        age = 0;
        if (step < trail.length - 1) step++;
        else {
          mode = 'pick';
          timer = windowTime;
          guess = trail[step];
        }
      } else if (mode === 'pick') {
        timer -= dt;
        if (timer <= 0) catchAt(-1);
      } else if (mode === 'reveal' && age > 1.29) {
        count++;
        if (count >= total) complete(score, stars(hits, target, total));
        else plan();
      }
    }
    function draw() {
      dash(() => oval(230, 265, 163, 192, null, sand, 2));
      let pa = trail[step];
      const jump = strides[step] === 2;
      for (let i = 0; i < 8; i++) {
        let greenHit = trail.indexOf(i),
          other = dec.indexOf(i);
        const elapsed = (idx) =>
          idx < 0 || idx > step
            ? 5
            : Math.min(3, (step - idx) * 0.72 + (age / pace) * 0.76 + (mode !== 'watch' ? 0.52 : 0));
        let a = elapsed(greenHit),
          b = elapsed(other);
        if (mode === 'pick' && pa === i) a = 0.42;
        if (tour && mode === 'pick' && dec[step] === i) b = 0.42;
        const [xx, yy] = places[i];
        cushion(xx, yy, i, Math.min(a, b), b < a);
        if (tour && first === i && mode === 'pick') {
          box(xx - 41, yy - 28, 82, 56, 12, sea, pine);
          paws(xx, yy, 1.55, pine);
        }
        if (mode === 'pick' && guess === i) dash(() => oval(xx, yy, 55, 46, null, pine, 2));
      }
      if (mode === 'watch' || mode === 'pick') {
        if (tour) {
          paws(201, 203, first < 0 ? 1.87 : 1.09, pine);
          paws(259, 203, first < 0 ? 1 : 1.88, red);
          arrow(230, 203, 0, soft, 0.6);
          if (step === trail.length - 1) {
            if (turn) {
              let [x, y] = places[pa];
              txt(x, y - 46, '↶', 31, pine);
            }
            if (redTurn) {
              let [x, y] = places[dec[step]];
              txt(x, y - 46, '↶', 31, red);
            }
          }
        } else paws(230, 203, 1.9, pine);
        txt(230, 259, mode === 'pick' ? '?' : String(step + 1) + ' / ' + trail.length, 33, ink);
        if (jump) {
          box(172, 282, 116, 42, 17, '#fff0bc', soft, 1.8);
          paws(192, 301, 1.05, pine);
          paws(219, 301, 1.05, pine);
          txt(256, 303, '×2', 23, ink);
        }
        if (!tour && turn && step === trail.length - 1) {
          if (!jump) txt(230, 312, '↶', 46, red);
          let [x, y] = places[pa];
          txt(x, y - 48, '↶', 33, red);
        }
        if (mode === 'pick') {
          box(163, 346, 134, 10, 5, '#d3c29c', null);
          box(163, 346, Math.max(1, (134 * timer) / windowTime), 10, 5, timer > 0.65 ? green : salmon, null);
        }
      } else {
        if (choice !== -1) {
          group(...places[choice], () => {
            box(-49, -37, 98, 74, 17, '#8abcb4', pine);
            dash(() => box(-42, -30, 84, 60, 13, null, cream), [4, 6]);
            paws(0, 0, 1.65);
          });
        }
        if (tour) {
          let [rx, ry] = places[redSol];
          animal(rx, ry - 4, 'cat', 1.34, -0.16, final ? 1 : 0);
          ribbon(rx, ry + 20, 0, salmon);
        }
        let [x, y] = places[sol];
        const p = clamp(age * 4, 0, 1);
        animal(x, y - 12, 'cat', 1.58 * (0.45 + 0.55 * p), 0, final ? 1 : 0);
        if (tour) {
          ribbon(x, y + 20, 0, green);
          for (let j = 1; j <= step; j++)
            dash(() => line(...places[dec[j - 1]], ...places[dec[j]], '#bd5935a9', 2.5), [5, 9]);
        }
        if (final) shine(x + 11, y - 54, 0.72);
        txt(230, 245, final ? '✓' : '×', 55, final ? pine : red);
        txt(230, 303, '× ' + streak, 26, soft);
        for (let i = 1; i <= step; i++)
          dash(() => line(...places[trail[i - 1]], ...places[trail[i]], '#66825dc9', 3));
      }
      if (tour) {
        el('act').disabled = seen || mode !== 'pick';
        put('act', t('retryStep') + ' × ' + (seen ? 0 : 1));
      }
      bar(
        hits >= target ? '✓ ' + hits : '◎ ' + tally(hits, target),
        tally(Math.min(total, count + 1), total),
        mode === 'reveal'
          ? final
            ? 'hit'
            : 'miss'
          : jump
            ? tour ? 'leapPair' : step === trail.length - 1 && turn ? 'leapBack' : 'leap'
          : tour
            ? mode === 'pick'
              ? first === -1
                ? 'pickGreen'
                : 'pickRed'
              : 'intro'
            : step === trail.length - 1 && turn
              ? 'turn'
              : mode === 'pick'
                ? 'pick'
                : dec.length
                  ? 'two'
                  : 'hint',
      );
    }
    return {
      liveScore: () => score,
      draw,
      update,
      actions: tour ? ['retryStep'] : [],
      action(i, h) {
        if (h && tour && !seen && mode === 'pick') {
          seen = true;
          first = -1;
          step = age = 0;
          reruns++;
          mode = 'watch';
        }
      },
      down(x, y) {
        let i = places.findIndex(([a, b]) => dist(a, b, x, y) < 65);
        if (i !== -1) catchAt(i);
      },
      key(k, d) {
        if (d && mode === 'pick') {
          if (k === 'Space' || k === 'Enter') catchAt(guess);
          else guess = (guess + (['ArrowLeft', 'ArrowUp'].includes(k) ? 7 : 1)) % 8;
        }
      },
      threeStars: () => t('threeStars'),
      summary: () => t('goal') + '  ' + tally(hits, total) + (tour ? '   ↻ ' + reruns : ''),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
