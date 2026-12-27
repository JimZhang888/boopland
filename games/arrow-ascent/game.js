(() => {
  'use strict';
  const ID = 'arrow-ascent',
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

  function shaft(x, y, left = false, sc = 1, color = green) {
    group(
      x,
      y,
      () => {
        line(-5, 0, 101, 0, ink, 7);
        line(-4, -1, 101, -1, '#f3c076', 4);
        path('M-8 0L12 -9 13 9Z', '#91b0ae');
        path('M70 0L82 -10H108L96 0L109 11H83Z', color);
        line(79, 0, 98, 0, cream, 2);
        line(82, -6, 89, -1, cream, 1.4);
      },
      sc,
      0,
      !left,
    );
  }
  function archer(x, y, face, angle = 0, active = 0, z = 1) {
    group(
      x,
      y,
      () => {
        for (let i of [-1, 1]) {
          line(i * 6, -22, i * 11, -5 - i * active * 5, ink, 12);
          oval(i * 11, -4 - i * active * 5, 9, 5, soft);
        }
        box(-16, -43, 32, 28, 8, green);
        ribbon(-14, -30, 0.27);
        animal(0, -52, 'fox', 0.87, 0.04);
        path('M-23 -64Q-3 -72 21 -66L24 -59Q0 -62 -22 -58Z', green);
        diamond(10, -63, 5, gold);
        group(
          11,
          -32,
          () => {
            path('M17 -24Q45 -1 18 23', null, ink, 6);
            path('M17 -24Q45 -1 18 23', null, gold, 3);
            path('M17 -24L5 0 18 23', null, ink, 1.4);
            line(-6, 0, 40, 0, soft, 3);
            oval(8, 0, 7, 6, cream);
          },
          1,
          angle,
        );
      },
      z,
      0,
      !face,
    );
  }
  function create(lv) {
    const rnd = seed(4400 + lv * 353 + shuffle),
      total = 7 + Math.floor(lv * 0.63),
      goal = total * 97,
      quota = Math.ceil(total * (tour ? 0.75 : 0.4));
    const sections = Array.from({ length: total }, (_, i) => {
      let h = (i + 1) * 97,
        side = i % 2 ? 0 : 1,
        cloth = i > 0 && (tour ? i % 2 === 1 : lv >= 3 && i % 4 === 2);
      return { h, side, cloth, visited: false, second: i > 0 && (rnd() > 0.47 || i === total - 1) };
    });
    // A blue winch trades three steady landings for one higher, timed jump.
    for (let i = 2 + (lv > 2 && rnd() > 0.5 ? 1 : 0); i < total - 2; i += 4 + (rnd() > 0.5 ? 1 : 0)) {
      const board = sections[i];
      board.second = true;
      board.winch = true;
      board.previous = sections[i - 1];
    }
    let descent = null,
      returns = 0,
      lifts = 0,
      quick = 0,
      bulls = 0,
      hero = { side: 0, x: 116, h: 0 },
      cam = 0,
      arrows = [],
      shot = null,
      aim = null,
      selected = null,
      jump = null,
      starsWon = 0,
      n = 0,
      life = 3,
      alert = '',
      flash = 0,
      grace = -1,
      recalled = 0,
      slips = 0;
    const bull = (q) => q.h + (lv >= 4 || tour ? Math.sin(q.h * 0.37 + now * 1.56) * 21 : 0);
    const height = (h) => 423 + cam - h,
      wall = (j) => (j ? 424 : 36),
      tail = (j) => (j ? 339 : 121);
    function tip(k) {
      flash = 0.58;
      alert = k;
    }
    function material(side, h) {
      const r = sections.find((r) => Math.abs(h - r.h) < 37);
      if (!r || (r.side !== side && !r.second)) return 'stone';
      if (r.side !== side && r.winch && !r.lifted) return 'lift';
      return r.side === side && r.cloth ? 'cloth' : 'wood';
    }
    function lineAim(x, y, a, b) {
      let side = 1 - hero.side,
        u = x - a,
        v = y - b;
      if (Math.hypot(u, v) < 18) {
        let h = 423 + cam - y;
        if (Math.abs(x - wall(side)) > 74) return null;
        return { side, h };
      }
      if (u * (side ? 1 : -1) < 17) return null;
      let h = hero.h + 31 - (v / Math.abs(u)) * Math.abs(wall(side) - hero.x);
      return { side, h };
    }
    const can = (r) => r.side !== hero.side && r.h - hero.h <= 239 && r.h > hero.h - 139;
    function fire(o) {
      if (!o) return;
      n++;
      let m = material(o.side, o.h);
      if (m === 'stone' || o.h < 20 || o.h > goal + 36) {
        tip('stone');
        spark(wall(o.side), height(o.h), false);
        return;
      }
      if (arrows.length >= 3) {
        if (arrows[0] === hero) {
          grace = 1.27;
          recalled++;
        }
        arrows.shift();
      }
      let sec = sections.find((r) => Math.abs(r.h - o.h) < 37);
      const span = m === 'lift' ? 5.65 : m === 'cloth' ? (tour ? 3.85 : 4.63) : Infinity;
      shot = {
        ...o,
        sec,
        h: m === 'lift' ? sec.h : o.h,
        accurate: sec && Math.abs((m === 'lift' ? sec.h : bull(sec)) - o.h) < 13,
        m,
        age: 0,
        t: 0,
        x: tail(o.side),
        span,
        life: span,
      };
    }
    function launch(p) {
      if (!can(p)) {
        tip('far');
        return;
      }
      p.life = Math.max(p.life, p.m === 'lift' ? 3.2 : 1.4);
      jump = { from: hero, to: p, t: 0, early: p === shot };
      grace = -1;
    }
    function shortAtTop() {
      return !jump && !descent && hero.h >= goal - 36 && starsWon < quota;
    }
    function retreat() {
      if (!shortAtTop()) return;
      let missing = sections.filter((q) => !q.visited && q.h < goal - 36).at(-1) || sections.at(-1);
      const sec = sections.filter((q) => q.h < missing.h && !q.cloth).at(-1);
      let to = sec
        ? {
            sec,
            side: sec.side,
            x: tail(sec.side),
            h: sec.h,
            m: 'wood',
            life: Infinity,
            span: Infinity,
            age: 0,
          }
        : { x: 116, h: 0, side: 0 };
      descent = { from: hero, to, cam, t: 0 };
      shot = null;
      arrows = [];
      grace = -1;
      aim = selected = null;
      returns++;
    }
    function down(x, y, k) {
      if (jump || selected || descent) return;
      if (shortAtTop() && Math.abs(x - 230) < 138 && Math.abs(y - 149) < 40) {
        retreat();
        return;
      }
      if (shot) {
        if (dist(x, y, shot.x, height(shot.h)) < 57) launch(shot);
        return;
      }
      let p = arrows
        .slice()
        .reverse()
        .find((r) => dist(x, y, r.x, height(r.h)) < 43);
      if (p) {
        launch(p);
        return;
      }
      selected = [x, y, k];
      aim = lineAim(x, y, x, y);
    }
    function move(x, y, k) {
      if (selected?.[2] === k) aim = lineAim(x, y, selected[0], selected[1]);
    }
    function fail() {
      life--;
      slips++;
      tip('slip');
      grace = -1;
      jump = null;
      shot = null;
      selected = null;
      aim = null;
      const fallback = arrows.filter((a) => a.h < hero.h && a.m === 'wood').sort((a, b) => b.h - a.h);
      hero = fallback[0] || { side: 0, x: 116, h: 0 };
      cam = hero.h;
    }
    function update(dt) {
      flash = Math.max(0, flash - dt);
      if (descent) {
        const d = descent;
        d.t = Math.min(1, d.t + dt * 1.16);
        const f = d.t * d.t * (3 - 2 * d.t);
        hero = { x: mix(d.from.x, d.to.x, f), side: d.to.side, h: mix(d.from.h, d.to.h, f) };
        cam = mix(d.cam, d.to.h, f);
        if (d.t >= 1) {
          hero = d.to;
          if (hero.sec) arrows.push(hero);
          descent = null;
          spark(hero.x, height(hero.h));
        }
        return;
      }
      if (selected) dt *= 0.19;
      if (grace >= 0) {
        grace -= dt;
        if (grace <= 0) {
          if (shortAtTop()) {
            retreat();
            return;
          }
          fail();
        }
      }
      for (let p of arrows) {
        p.life -= dt;
        p.age += dt;
      }
      for (let p of arrows.filter((p) => p.life <= 0)) {
        if (p === hero && !jump) grace = 1.19;
      }
      arrows = arrows.filter((a) => a.life > 0);
      if (!jump && hero.climb > 0 && grace < 0) {
        hero.climb = Math.max(0, hero.climb - dt);
        const a = 1 - hero.climb;
        hero.h = hero.sec.h + 97 * a * a * (3 - 2 * a);
      }
      if (shot) {
        shot.t += dt * 4.4;
        if (shot.t >= 1) {
          arrows.push(shot);
          spark(shot.x, height(shot.h));
          shot = null;
        }
      }
      if (jump) {
        let p = jump.to;
        jump.t += dt * 1.65;
        if (jump.t >= 1) {
          if (!arrows.includes(p)) {
            fail();
            return;
          }
          let early = jump.early;
          hero = p;
          jump = null;
          let seg = p.sec;
          if (p.m === 'lift' && !seg.lifted) {
            seg.lifted = true;
            hero.climb = 1;
            lifts++;
            for (let q of [seg.previous, seg])
              if (!q.visited) {
                starsWon++;
                q.visited = true;
              }
            if (early) quick++;
            if (p.accurate) bulls++;
            tip('rise');
            spark(p.x, height(p.h));
          } else if (seg.side === p.side && !seg.visited) {
            seg.visited = true;
            starsWon++;
            if (p.accurate) bulls++;
            if (early) {
              quick++;
              tip('quick');
            }
            spark(p.x, height(p.h));
          }
          if (p.h >= goal - 36) {
            if (starsWon >= quota)
              complete(
                220 * total +
                  starsWon * 75 +
                  bulls * 64 +
                  lifts * 116 +
                  quick * 22 +
                  life * 70 -
                  n * 36 -
                  returns * 85 -
                  now * 2,
                rate(
                  true,
                  slips < 2 && n <= total + 4,
                  slips === 0 &&
                    n <= total &&
                    starsWon >= quota &&
                    bulls + quick + lifts >= Math.floor(quota * 0.5),
                ),
              );
            else tip('more');
          }
        }
      }
      cam = mix(cam, hero.h - (shortAtTop() ? 105 : 0), 1 - Math.exp(-dt * 7));
      if (life <= 0) complete(starsWon * 90, 0);
    }
    function draw() {
      for (let side = 0; side < 2; side++) {
        let x = side ? 424 : 5;
        for (let q of sections) {
          let y = height(q.h);
          if (y < -60 || y > 588) continue;
          let mat = material(side, q.h),
            color =
              mat === 'lift'
                ? '#579fa8'
                : mat === 'cloth'
                  ? '#d77b5b'
                  : mat === 'stone'
                    ? '#a6aeab'
                    : '#deb37f';
          box(x, y - 47, 31, 94, 4, '#adada4', soft, 1.3);
          box(x, y - 36, 31, 72, 5, color, soft, 1.5);
          if (mat === 'lift') {
            let tx = side ? 396 : 64,
              ty = y - 47;
            line(tx, y + 12, tx, ty, ink, 4);
            line(tx, y + 12, tx, ty, sand, 2);
            oval(tx, ty, 12, 12, cream);
            oval(tx, ty, 6, 6, blue);
            arrow(x + 15, y, -Math.PI / 2, cream, 1);
            line(x + 7, y + 19, x + 24, y + 19, paper, 3);
            let j = 0;
            for (let s of [q, q.previous]) if (!s.visited) jewel(tx, y + 22 - j++ * 22, 10);
            if (can({ side, h: q.h })) dash(() => box(x - 2, y - 40, 35, 80, 7, null, pine, 2.4));
          }
          if (mat === 'wood')
            for (let i = 0; i < 3; i++) line(x + 6 + i * 8, y - 28, x + 5 + i * 8, y + 28, '#ba7d4b', 1.4);
          if (mat === 'stone') path(`M${x + 10} ${y - 31}l10 20 -11 6 8 23`, null, '#7f8277', 2);
          if (mat === 'cloth') dash(() => box(x + 5, y - 29, 21, 59, 3, null, cream, 1.5), [4, 5]);
          if (q.side === side && !q.visited) {
            let spot = height(bull(q));
            line(x + 7, spot, x + 24, spot, cream, 6);
            jewel(side ? 395 : 65, spot, 12);
          }
          if (q.h === goal && y > 35) flag(side ? 377 : 83, y - 8, pine, 0.72, !!side);
        }
      }
      if (cam < 104) {
        box(20, height(0), 124, 22, 8, sand);
        line(22, height(0), 142, height(0), green, 5);
      }
      for (let [i, r] of arrows.entries()) {
        let y = height(r.h);
        shaft(wall(r.side), y, !r.side, 0.85, r.m === 'lift' ? blue : r.m === 'cloth' ? salmon : green);
        if (r.accurate) diamond(r.x - 23, y - 13, 8, gold);
        if (can(r)) dash(() => oval(r.x, y, 22, 19, null, pine, 2.3));
        if (i === 0 && arrows.length === 3) txt(r.x, y + 27, '①', 23, red);
        if (Number.isFinite(r.life))
          track(r.x - 22, y + 15, 44, r.life / r.span, r.m === 'lift' ? blue : salmon, 6);
      }
      let u = hero.x,
        y = height(hero.h),
        a = 0;
      if (jump) {
        u = mix(u, jump.to.x, jump.t);
        y = mix(y, height(jump.to.h), jump.t) - 86 * Math.sin(jump.t * Math.PI);
      }
      if (aim || shot) {
        let p = aim || shot,
          cy = height(p.h),
          cx = wall(p.side),
          valid = can(p) && material(p.side, p.h) !== 'stone';
        a = Math.atan2(cy - y + 31, Math.abs(cx - u));
        dash(() => line(u, y - 31, cx, cy, valid ? pine : red, 3));
        if (shot) {
          if (!jump && valid) dash(() => oval(p.x, cy, 26, 20, null, pine, 2.7));
          group(
            mix(u, cx, shot.t),
            mix(y - 31, cy, shot.t),
            () => shaft(0, 0, false, 0.5),
            1,
            Math.atan2(cy - y + 31, cx - u),
          );
        } else oval(cx, clamp(cy, 19, 508), 17, 17, null, valid ? pine : red, 3);
      }
      if (descent) {
        line(u, 0, u, y - 30, soft, 4);
        line(u - 3, 0, u - 3, y - 27, sand, 2);
      }
      archer(u, y, !hero.side, a, jump ? Math.sin(Math.PI * jump.t) : 0, 0.92);
      if (grace > 0) track(u - 45, y + 24, 90, grace / 1.27, salmon);
      if (!arrows.length && !selected && hero.h === 0) arrow(364, 325, -0.33, pine, 1.05);
      box(42, 477, 376, 38, 12, '#fff9e8ec', sand, 1.25);
      txt(69, 496, '◎ ' + bulls, 20, pine);
      hearts(147, 496, life, 3);
      for (let j = 0; j < 3; j++) oval(271 + j * 26, 496, 8, 8, j < arrows.length ? green : cream);
      txt(388, 496, '⇈ ' + lifts, 20, '#346b77');
      if (shortAtTop()) {
        box(96, 120, 268, 58, 16, cream, pine, 2.5);
        arrow(125, 149, Math.PI / 2, pine, 1.12);
        txt(244, 149, t('retreat'), 20, pine, 206);
      }
      let choice = sections.some(
        (q) => q.winch && !q.lifted && q.side === hero.side && q.h > hero.h + 120 && q.h <= hero.h + 239,
      );
      bar(
        '✦ ' + tally(starsWon, quota),
        Math.round(hero.h / 97) + ' / ' + total,
        shortAtTop()
          ? 'more'
          : flash
            ? alert
            : grace >= 0
              ? 'hurry'
              : aim
                ? 'aim'
                : shot
                  ? 'jump'
                  : arrows.some((a) => can(a) && a.h > hero.h)
                    ? 'jump'
                    : choice
                      ? 'lift'
                      : tour
                        ? 'intro'
                        : 'hint',
      );
    }
    return {
      advice: true,
      draw,
      update,
      down,
      move,
      up(x, y, k) {
        if (k === selected?.[2]) {
          move(x, y, k);
          fire(aim);
          aim = selected = null;
        }
      },
      cancel() {
        aim = selected = null;
      },
      key(k, h) {
        if (descent) return;
        if (k === 'ArrowDown' && h) {
          retreat();
          return;
        }
        if (h && k === 'Space' && !jump && !selected) {
          let p = shot || arrows.filter(can).at(-1);
          if (p) launch(p);
        }
      },
      summary: () =>
        tally(starsWon, total) +
        ' ✦    ↗ ' +
        n +
        '   ·   ◎ ' +
        bulls +
        '\n⇈ ' +
        lifts +
        '   ·   ⚡ ' +
        quick +
        '   ·   ↶ ' +
        recalled +
        '   ·   ↓ ' +
        returns,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
