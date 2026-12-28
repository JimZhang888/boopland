(() => {
  'use strict';
  const ID = 'lantern-shoal',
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
    outcome = null,
    now = 0,
    last = 0,
    handle = 0,
    store,
    book = { level: 0, best: [], medals: [] },
    persist = false;
  try {
    store = window.BooplandFeed?.storage ?? localStorage;
    let r = JSON.parse(store.getItem(ID + '.v1'));
    if (
      Array.isArray(r?.best) &&
      Array.isArray(r.medals) &&
      Number.isInteger(r.level) &&
      r.level >= 0 &&
      r.level < stages
    )
      book = r;
    persist = true;
  } catch {}
  for (const name of ['best', 'medals'])
    book[name] = book[name]
      .slice(0, free + 1)
      .map((v) =>
        v === null ? null : Number.isSafeInteger(v) && v >= 0 && (name !== 'medals' || v <= 3) ? v : 0,
      );
  if (!Array.isArray(book.traces)) book.traces = [];
  function save() {
    try {
      let other;
      try {
        other = JSON.parse(store.getItem(ID + '.v1'));
      } catch {}
      if (Array.isArray(other?.best) && Array.isArray(other?.medals)) {
        for (let i = 0; i <= free; i++) {
          if (Number.isSafeInteger(other.best[i]) && other.best[i] > (book.best[i] || 0)) {
            book.best[i] = other.best[i];
            if (Array.isArray(other.traces?.[i])) book.traces[i] = other.traces[i];
          }
          if (
            Number.isInteger(other.medals[i]) &&
            other.medals[i] <= 3 &&
            other.medals[i] > (book.medals[i] || 0)
          )
            book.medals[i] = other.medals[i];
        }
      }
      store.setItem(ID + '.v1', JSON.stringify(book));
    } catch {
      persist = false;
    }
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
    let notice = window.BooplandFeed?.saveNote || (!persist ? t('temporary') : '');
    let medal = book.medals[stage] || 0;
    put(
      'record',
      (pair
        ? t('pair')
        : (medal ? '★'.repeat(medal) + '  ·  ' : '') + t('best') + ' ' + (book.best[stage] || '—')) +
        (notice ? '　' + notice : ''),
    );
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
    dialog = kind;
    clearHands();
    el('shade').hidden = false;
    document.querySelector('main').inert = true;
    let box = el('inside'),
      ops = el('options');
    box.replaceChildren();
    ops.replaceChildren();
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
      btn(phase === 'ready' ? 'close' : 'resume', closeModal, true);
      if (phase !== 'ready') btn('retry', () => boot(stage, pair, true));
      btn(tour ? 'cup' : 'choose', () => show(tour ? 'cup' : 'choose'));
    } else if (kind === 'choose' || kind === 'cup') {
      const special = kind === 'cup',
        first = special ? stages : 0,
        last = special ? free + 1 : stages;
      const cap = el('caption');
      cap.textContent +=
        ' · ' + book.medals.slice(first, last).filter((x) => x > 0).length + ' / ' + (last - first);
      if (special) {
        let details = document.createElement('p');
        details.textContent = t('rules') + (game.advice ? ' ' + t('advice') : '');
        box.append(details);
      }
      let grid = document.createElement('div');
      grid.className = 'levelGrid';
      box.append(grid);
      for (let i = first; i < last; i++) {
        let b = document.createElement('button'),
          v = book.medals[i] || 0;
        b.className = i === stage ? 'solid' : '';
        b.textContent = i === free ? '∞' : String(i + 1 - first).padStart(2, '0');
        let tag = document.createElement('small');
        tag.textContent = '★'.repeat(v) + '☆'.repeat(3 - v);
        b.append(tag);
        if (book.best[i]) {
          let r = document.createElement('small');
          r.textContent = book.best[i];
          b.append(r);
        }
        b.onclick = () => boot(i);
        grid.append(b);
      }
      if (special) {
        let b = grid.lastElementChild;
        b.prepend(t('mix') + ' ');
        b.style.gridColumn = 'span 2';
      }
      btn(special ? 'choose' : 'cup', () => show(special ? 'choose' : 'cup'));
      btn('close', () => (phase === 'done' ? show('end') : closeModal()));
    } else {
      let rank = document.createElement('div');
      rank.className = 'rank';
      rank.textContent = pair ? '✦' : '★'.repeat(outcome.stars) + '☆'.repeat(3 - outcome.stars);
      box.append(
        rank,
        document.createTextNode(
          (pair ? '' : t('score') + ' ' + outcome.points + '　' + t('best') + ' ' + book.best[stage] + '\n') +
            game.summary() +
            (pair
              ? ''
              : '\n' +
                (previous && outcome.points > previous ? '▲ +' + (outcome.points - previous) + '  ' : '') +
                t('cleared') +
                '  ' +
                book.medals.slice(tour ? stages : 0, tour ? free + 1 : stages).filter((x) => x > 0).length +
                '/' +
                (tour ? cards + 1 : stages)),
        ),
      );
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
        el('shade').querySelector('article').scrollTop = 0;
        ops.firstElementChild?.focus({ preventScroll: true });
      }
    });
  }
  function closeModal(resuming = true) {
    if (resuming && dialog && phase === 'live') readyTime = 0.84;
    dialog = '';
    el('shade').hidden = true;
    document.querySelector('main').inert = false;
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
    if (e.code === 'Escape' && !e.repeat) {
      if (!dialog) show('pause');
      else if (phase !== 'done') closeModal();
      else if (dialog !== 'end') show('end');
      return;
    }
    if (dialog || e.metaKey || e.altKey || e.ctrlKey || e.target.closest?.('a')) return;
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

  function finfish(x, y, tone = 'little', flip = false, z = 1, wiggle = 0, open = false) {
    group(
      x,
      y,
      () => {
        const shark = tone === 'shark',
          hero = tone === 'hero',
          col = shark ? '#608792' : hero ? '#e5a449' : '#e98559',
          hi = shark ? '#a3c2bc' : hero ? '#ffe488' : '#ffe7bd';
        if (shark) path('M-6 -12Q7 -31 17 -28L13 -6Z', col);
        group(
          21,
          0,
          () => {
            path('M-4 -3Q8 -14 15 -12Q11 -1 16 11Q7 13 -4 4Z', col);
            line(2, -1, 10, -5, hi, 1.3);
            line(3, 2, 10, 6, hi, 1.3);
          },
          1,
          wiggle,
        );
        path('M24 1Q9 20 -13 15Q-27 11 -24 -3Q-23 -19 -4 -17Q15 -15 24 1Z', tint(col, hi, -9, 26));
        path('M-5 3Q10 -2 12 10Q0 13 -5 3Z', col, ink, 1.45);
        if (hero) {
          path('M-1 -16Q-4 -37 -20 -32Q-26 -31 -28 -23', null, ink, 2);
          oval(-28, -24, 7, 7, open ? '#fff59a' : cream);
          if (open) shine(-32, -33, 0.48);
        }
        if (shark) {
          path('M-24 -2L-4 3Q-23 20 -24 -2Z', red);
          path('M-23 -1L-20 4 -17 0 -14 4 -10 2Z', cream, null);
          line(-19, -13, -10, -9, ink, 2.5);
        } else {
          oval(-8, 3, 4, 2, '#e38e6b', null);
          path('M-22 3q3 4 6 0', null, ink, 1.45);
        }
        dot(-14, -5, shark ? 2.3 : 2.9, ink);
        dot(-14, -5.5, 0.85, paper);
        for (let j = 0; j < 2; j++) line(4 + j * 6, -8, 6 + j * 6, -5, hi, 1.8);
      },
      z,
      0,
      flip,
    );
  }
  function reef(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        for (let i of [-1, 1])
          group(
            0,
            0,
            () => {
              const d = 'M70 31Q72 2 55 -20L58 -44 M66 -3Q82 0 87 -28 M82 -11L93 -15 M55 -21L43 -31';
              path(d, null, ink, 12);
              path(d, null, salmon, 8);
              path(d, null, '#ffb08a', 2);
              oval(76, 35, 26, 11, sand);
              oval(56, 41, 19, 11, '#d5b891');
            },
            1,
            0,
            i > 0,
          );
        path(
          'M-63 35Q-64 -42 -15 -41Q39 -57 64 33Q55 45 43 32Q26 -18 1 -18Q-30 -21 -43 33Z',
          tint('#ecc38f', '#c29a6e', -34, 68),
        );
        path('M-43 33Q-32 -18 1 -18Q31 -19 43 33Q2 22 -43 33Z', '#4a7776');
        path('M-48 11Q-12 57 48 11L43 40H-43Z', '#7ab4c23b', null);
        for (let i = 0; i < 3; i++) line(-29 + i * 22, -24, -23 + i * 22, -27, cream, 3.4);
      },
      z,
    );
  }
  function create(lv) {
    const rnd = seed(1700 + shuffle + lv * 623),
      count = 5 + Math.floor(lv * 0.47),
      quota = count - (lv < 3 || tour ? 1 : 2);
    const player = { x: 230, y: 425, tx: 230, ty: 425, right: false, vx: 0, vy: 0 },
      hole = { x: lv < 2 ? 230 : 113 + rnd() * 234, y: 70 };
    const fish = Array.from({ length: count }, (_, i) => ({
      x: lv < 2 ? 230 + (i - 2) * 39 : 95 + (i % 2) * 254 + (rnd() - 0.5) * 94,
      y: lv < 2 ? 326 + (i % 2) * 44 : 198 + Math.floor(i / 2) * 54 + rnd() * 48,
      vx: 0,
      vy: 0,
      panic: 0,
      w: 0,
      home: false,
      right: false,
      k: i,
    }));
    const hunter = { x: 56, y: 153, tx: 56, ty: 153, vx: 0, vy: 0, t: 0, aim: 0, cool: 0, mode: 'watch' };
    const reach = lv < 2 ? 186 : 153,
      limit = lv < 2 ? 36 : 43 + count * 2;
    let life = 3,
      id = null,
      heat = 0,
      total = 0,
      glides = 0,
      flashes = 0,
      notice = '',
      immune = 0,
      lamps = 0,
      along = 0,
      best = 0,
      focus = 0;
    const load = lv < 2 ? 3.04 : 2.35 - 0.035 * lv,
      shSpeed = 333 + lv * 10;
    function move(x, y, k) {
      if (id !== k) return;
      player.tx = clamp(x, 33, 427);
      player.ty = clamp(y, 34, 482);
    }
    function down(x, y, k) {
      if (id !== null || immune > 0.82) return;
      id = k;
      heat = 0;
      lamps++;
      along = 0;
      move(x, y, k);
    }
    function charge() {
      let b = hunter,
        dx = b.tx - b.x,
        dy = b.ty - b.y,
        d = Math.max(1, Math.hypot(dx, dy));
      b.vx = (shSpeed * dx) / d;
      b.vy = (shSpeed * dy) / d;
      b.mode = 'dash';
      b.wind = 0.42 - lv * 0.011;
      b.t = d / shSpeed + 0.19;
      b.aim = 0;
    }
    function off(x, y, k) {
      if (k !== id) return;
      id = null;
      heat = 0;
      player.tx = clamp(player.x + player.vx * 0.56, 33, 427);
      player.ty = clamp(player.y + player.vy * 0.56, 34, 482);
      if (hunter.mode === 'aim' && hunter.aim >= load * 0.5) charge();
    }
    function hunt(dt) {
      const b = hunter,
        p = player;
      if (b.mode === 'dash') {
        if (b.wind > 0) {
          b.wind -= dt;
          return;
        }
        b.t -= dt;
        b.x = clamp(b.x + dt * b.vx, 33, 427);
        b.y = clamp(b.y + dt * b.vy, 43, 475);
        if (b.t <= 0) {
          b.mode = 'rest';
          b.t = 2.17 - lv * 0.018;
        }
        if (immune <= 0 && dist(p.x, p.y, b.x, b.y) < 37) {
          life--;
          immune = 1.55;
          flashes = 0.8;
          notice = 'ouch';
          spark(p.x, p.y, false);
          off(0, 0, id);
        }
        for (let f of fish)
          if (!f.home && dist(f.x, f.y, b.x, b.y) < 44 && f.panic <= 0) {
            f.panic = 0.92;
            f.vx = f.x > b.x ? 159 : -159;
            f.vy = 92;
          }
      } else if (b.mode === 'rest') {
        b.t -= dt;
        if (b.t <= 0) b.mode = 'watch';
      } else if (id !== null) {
        b.mode = 'aim';
        b.aim += dt;
        b.tx = p.x;
        b.ty = p.y;
        if (b.aim >= load) charge();
      } else {
        b.mode = 'watch';
        b.aim = Math.max(0, b.aim - dt * 0.29);
        b.x = clamp(b.x + Math.sin(now * 2) * dt * 22, 36, 424);
      }
    }
    function update(dt) {
      if (dt <= 0) return;
      flashes = Math.max(0, flashes - dt);
      immune = Math.max(0, immune - dt);
      const p = player,
        lit = id !== null,
        vel = lit ? 232 : 195;
      heat = lit ? Math.min(1, heat + dt * 3.15) : 0;
      if (!lit) {
        p.tx = mix(p.tx, p.x, 1 - Math.exp(-dt * 1.6));
        p.ty = mix(p.ty, p.y, 1 - Math.exp(-dt * 1.6));
      }
      let dx = p.tx - p.x,
        dy = p.ty - p.y,
        s = Math.min(1, (vel * dt) / (Math.hypot(dx, dy) || 1));
      if (Math.abs(dx) > 1) p.right = dx > 0;
      p.vx = mix(p.vx, (dx * s) / dt, 1 - Math.exp(-dt * 12));
      p.vy = mix(p.vy, (dy * s) / dt, 1 - Math.exp(-dt * 12));
      p.x += dx * s;
      p.y += dy * s;
      hunt(dt);
      focus = 0;
      for (let f of fish) {
        if (f.home) continue;
        f.panic = Math.max(0, f.panic - dt);
        let dx = p.x - f.x,
          dy = p.y - f.y,
          d = Math.hypot(dx, dy),
          follow = id !== null && !f.panic && d < reach && heat > 0.58;
        if (follow) {
          const v = (Math.min(184 + lv * 2, Math.max(0, d - 9) * 4.25) * heat) / (d || 1);
          focus++;
          f.vx = mix(f.vx, dx * v, 1 - Math.exp(-dt * 8));
          f.vy = mix(f.vy, dy * v, 1 - Math.exp(-dt * 8));
          f.w = 0.65;
        } else {
          f.w = Math.max(0, f.w - dt);
          let g = Math.exp(-dt * (f.w > 0 ? 1.23 : 6));
          f.vx *= g;
          f.vy *= g;
        }
        for (let q of fish)
          if (q !== f && !q.home) {
            const mx = f.x - q.x,
              my = f.y - q.y,
              m = Math.hypot(mx, my);
            if (m < 23 && m > 0) {
              f.vx += (dt * mx * (23 - m) * 22) / m;
              f.vy += (dt * my * (23 - m) * 22) / m;
            }
          }
        f.x = clamp(f.x + dt * f.vx, 20, 440);
        f.y = clamp(f.y + dt * f.vy, 40, 478);
        if (Math.abs(f.vx) > 4) f.right = f.vx > 0;
        if (Math.abs(f.x - hole.x) < 59 && f.y < 109 && (!tour || id === null) && !f.panic) {
          f.home = true;
          total++;
          along++;
          best = Math.max(best, along);
          spark(f.x, f.y);
          if (id === null) {
            glides++;
            notice = 'glide';
            flashes = 0.62;
          }
        }
      }
      if (total === count || now >= limit || life <= 0) finish();
    }
    function finish() {
      const won = total >= quota && life > 0;
      complete(
        total * 255 +
          glides * 120 +
          best * 61 +
          life * 94 +
          Math.round(Math.max(0, limit - now) * 6) -
          lamps * 18,
        rate(
          won,
          life >= 2 && total === count,
          life === 3 && total === count && glides >= Math.ceil(quota * 0.46),
        ),
      );
    }
    function draw() {
      const p = player,
        b = hunter;
      box(10, 12, 440, 480, 28, tint('#b4dbd32b', '#7cb2bd4c', 10, 482), '#729987', 1.6);
      reef(hole.x, 65, 0.98);
      arrow(hole.x, 101, -Math.PI / 2, pine, 1);
      if (id !== null) {
        let glow = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, reach);
        glow.addColorStop(0, '#fff498c9');
        glow.addColorStop(1, '#ffec7136');
        oval(p.x, p.y, reach, reach, glow, null);
        dash(() => oval(p.x, p.y, reach * heat, reach * heat, null, '#bc942f', 2));
      }
      if (b.mode === 'aim' || b.mode === 'dash') {
        dash(() => line(b.x, b.y, b.tx, b.ty, red, 2));
        oval(b.tx, b.ty, 48, 48, null, red, 1.5);
        if (b.mode === 'aim') {
          line(b.tx, b.ty + 43, b.tx, b.ty + 55, ink, 2.7);
          if (b.aim >= load * 0.5) diamond(b.tx, b.ty + 49, 7, salmon);
        }
        ctx.beginPath();
        ctx.arc(b.tx, b.ty, 49, -Math.PI / 2, TAU * (b.mode === 'dash' ? 1 : b.aim / load) - Math.PI / 2);
        ctx.strokeStyle = salmon;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      for (let f of fish)
        if (!f.home) {
          if (f.w > 0 && !f.panic) {
            let glide = (1 - Math.exp(-1.23 * f.w)) / 1.23;
            const endX = clamp(f.x + f.vx * glide, 20, 440),
              endY = clamp(f.y + f.vy * glide, 40, 478);
            const enters = Math.abs(endX - hole.x) < 59 && endY < 109;
            dash(() => line(f.x, f.y, endX, endY, enters ? pine : '#53887c', enters ? 3 : 1.8), [4, 6]);
            if (enters && endY < f.y - 25) diamond(endX, endY, 7, gold);
          }
          finfish(f.x, f.y, 'little', f.right, 0.59, Math.sin(now * 7 + f.k) * 0.32);
          if (f.panic) txt(f.x, f.y - 18, '!', 19, red);
        }
      finfish(b.x, b.y, 'shark', b.tx > b.x, 1.36, Math.sin(now * 8) * 0.3);
      if (b.mode === 'dash' && b.wind > 0) txt(b.x, b.y - 42, '!', 29, red);
      if (b.mode === 'rest') {
        let yy = b.y > 76 ? b.y - 43 : b.y + 42;
        txt(b.x, yy, 'z', 22, pine);
        track(b.x - 24, yy + 12, 48, b.t / (2.17 - lv * 0.018), blue, 6);
      }
      group(0, 0, () => {
        if (immune > 0) ctx.globalAlpha = 0.56;
        finfish(p.x, p.y, 'hero', p.right, 1.03, Math.sin(now * 10) * 0.22, id !== null);
      });
      let nearby = fish.filter((f) => !f.home && !f.panic && dist(f.x, f.y, p.x, p.y) < 37).length;
      if (nearby >= 2) {
        const xx = clamp(p.x + (p.right ? -60 : 60), 45, 415),
          yy = clamp(p.y - 34, 42, 457);
        box(xx - 35, yy - 15, 70, 30, 12, cream, soft, 1.5);
        finfish(xx - 17, yy, 'little', true, 0.46);
        txt(xx + 11, yy, '×' + nearby, 16, pine);
      }
      hearts(43, 514, life, 3);
      track(148, 508, 208, 1 - now / limit, now > limit * 0.8 ? salmon : green);
      txt(404, 513, Math.ceil(limit - now) + ' s', 19);
      el('act').toggleAttribute('disabled', total < quota);
      bar(
        '✓ ' + tally(total, quota),
        '↝ ' + glides + '  ·  ☼ ' + lamps,
        flashes
          ? notice
          : total >= quota
            ? 'all'
            : b.mode === 'dash'
              ? 'dodge'
              : b.mode === 'aim' && b.aim > 0.72 * load
                ? 'off'
                : tour
                  ? 'intro'
                  : focus
                    ? 'lead'
                    : 'hint',
      );
    }
    return {
      down,
      move,
      up: off,
      draw,
      update,
      cancel() {
        if (id === null) return;
        id = null;
        heat = 0;
        player.tx = player.x;
        player.ty = player.y;
        player.vx = player.vy = 0;
        if (hunter.mode === 'aim') hunter.mode = 'watch';
      },
      actions: ['bank'],
      action(i, h) {
        if (h && total >= quota) finish();
      },
      summary: () => tally(total, count) + '   ·   ↝ ' + glides + '   ·   ☼ ' + lamps,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
