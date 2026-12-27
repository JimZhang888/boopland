(() => {
  'use strict';
  const ID = 'freeze-step',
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

  function freezeBox(x, y, locked, sc = 1) {
    group(
      x,
      y,
      () => {
        box(-61, -21, 122, 42, 7, tint('#e6bf78', '#ca895a', -19, 41));
        for (let i of [-1, 1]) {
          let u = i * 30;
          for (let j of [-1, 1]) line(u + j * 20, -13, u - j * 20, 13, soft, 5);
          for (let j of [-1, 1]) dot(u + j * 23, 13, 2, ink);
        }
        box(-62, -24, 124, 9, 4, cream);
        if (locked) {
          box(-66, -28, 132, 54, 9, null, pine, 4);
          oval(0, 1, 18, 18, pine);
          for (let j of [-1, 1]) line(5 * j, -7, 5 * j, 9, paper, 5);
        }
      },
      sc,
    );
  }
  function windmill(x, y, r, locked = false, sc = 1) {
    group(
      x,
      y,
      () => {
        group(
          0,
          0,
          () => {
            for (let i of [0, 1])
              group(
                0,
                0,
                () => {
                  path('M4 -5L83 -14Q92 -11 87 14L8 12Z', i ? '#e98559' : '#e6b555');
                  for (let j = 0; j < 4; j++) line(22 + j * 17, -6, 26 + j * 17, 10, cream, 3);
                },
                1,
                i * Math.PI,
              );
          },
          1,
          r,
        );
        oval(0, 0, 19, 19, locked ? pine : cream, ink, 2);
        if (locked) for (let i of [-1, 1]) line(i * 5, -6, i * 5, 6, cream, 3);
        else dot(0, 0, 8, salmon);
      },
      sc,
    );
  }
  function hopper(x, y, z = 1, m = 0, face = 0) {
    group(
      x,
      y,
      () => {
        for (let i of [-1, 1]) oval(i * (10 + m * 6), -4, 13, 6, paper);
        dot(-20, -19, 9, paper);
        box(-17, -38, 35, 31, 11, '#7dada5');
        animal(2, -47, 'rabbit', 0.78, 0.14, face);
        ribbon(-16, -28, 0.26, salmon);
        oval(14, -23, 8, 6, paper);
      },
      z,
    );
  }
  function create(lv) {
    const rnd = seed(lv * 751 + shuffle + 555),
      total = 3 + Math.floor(lv * 0.24),
      spd = 47 + lv * 1.55,
      L = 492,
      ground = 299;
    const rooms = Array.from({ length: total }, (_, i) => ({
      i,
      x: 204 + i * L,
      y: 1.9 + rnd() * TAU,
      angle: rnd() * TAU,
      cy: 1.42 + lv * 0.034 + rnd() * 0.19,
      omega: 1.19 + rnd() * 0.26 + lv * 0.032,
      door: tour || (lv >= 4 && i % 2 === 0),
      opened: false,
      gap: 0,
      mill: 0,
    }));
    let progress = 0,
      frozen = null,
      shield = 0,
      life = 3,
      hits = 0,
      perfect = 0,
      consecutive = 0,
      points = 0,
      flashes = 0,
      notice = '',
      stops = 0,
      opened = 0;
    const XX = (x) => 133 + x - progress;
    const YY = (r) => ground + 23 + 81 * Math.sin(r.y);
    const readyBox = (r) => Math.abs(Math.sin(r.y)) < 0.42;
    const readyMill = (r) => Math.abs(Math.sin(r.angle)) < 0.57;
    const locked = (r, k) => frozen?.r === r && frozen.k === k;
    const good = (r, k) => locked(r, k) && (k ? readyMill(r) : readyBox(r));
    function stop(r, k) {
      if (locked(r, k)) {
        frozen = null;
        return;
      }
      if (r.mill || (!k && r.gap && (!r.door || r.opened))) return;
      frozen = { r, k };
      stops++;
      spark(XX(r.x) + (k ? 188 : 0), k ? ground - 111 : YY(r), good(r, k));
    }
    function cross(r, k) {
      if (good(r, k) && (k === 0 || !r.door || r.opened)) {
        hits++;
        consecutive++;
        points += 100 + consecutive * 16;
        notice = 'hit';
        spark(133, ground - 57);
        if (Math.abs(Math.sin(k ? r.angle : r.y)) < 0.17) {
          perfect++;
          points += 102;
          notice = 'exact';
          spark(133, ground - 100);
        }
        if (k === 0) r.gap = 1;
        else r.mill = 1;
      } else {
        life--;
        shield = 0.68;
        consecutive = 0;
        notice = k ? (!r.opened && r.door ? 'gate' : 'blade') : 'fall';
        if (k === 0) r.gap = -1;
        else r.mill = -1;
        spark(133, ground + 2, false);
      }
      flashes = 0.67;
    }
    function update(dt) {
      shield = Math.max(0, shield - dt);
      flashes = Math.max(0, flashes - dt);
      progress += spd * dt;
      for (let r of rooms) {
        if (!locked(r, 0)) r.y += dt * r.cy;
        if (!locked(r, 1)) r.angle += dt * r.omega;
        let d = progress - r.x;
        if (d >= -36 && d <= 44 && !r.gap && !good(r, 0)) cross(r, 0);
        if (d >= 44 && !r.gap) cross(r, 0);
        if (
          r.gap &&
          d >= 44 &&
          r.door &&
          !r.opened &&
          d < 172 &&
          Math.abs(Math.sin(r.y)) > 0.71 &&
          !locked(r, 0)
        ) {
          r.opened = true;
          opened++;
          points += 70;
          spark(XX(r.x + 80), ground + 57);
        }
        if (d >= 170 && !r.mill) cross(r, 1);
      }
      if (life <= 0 || progress >= total * L) {
        const won = life > 0 && (!tour || opened >= total - 1);
        complete(
          points + life * 60 + Math.max(0, 200 - stops * 4),
          rate(won, life >= 2, life === 3 && stops <= total * 3 && perfect >= Math.ceil(total * 0.6)),
        );
      }
    }
    function down(x, y) {
      let best = 1e4,
        choice;
      for (let r of rooms)
        for (let k of [0, 1]) {
          let d = dist(x, y, XX(r.x + k * 188), k ? ground - 111 : YY(r));
          if (d < (k ? 90 : 73) && d < best) {
            best = d;
            choice = [r, k];
          }
        }
      if (choice) stop(...choice);
    }
    function current() {
      return rooms.find((r) => !r.gap || !r.mill) || rooms.at(-1);
    }
    function draw() {
      let start = 0,
        foot = ground,
        tip = 'hint';
      for (let r of rooms) {
        let cx = XX(r.x),
          mx = cx + 188;
        if (mx < -100) continue;
        if (cx > 650) break;
        const intact = good(r, 0);
        if (cx - 65 > start) {
          box(start, ground, cx - 65 - start, 39, 7, tint('#e2c18b', '#e7c193', ground, 39), soft, 1.6);
          line(start + 2, ground, cx - 68, ground, green, 5);
        }
        start = cx + 65;
        if (cx > -95) {
          dash(() => line(cx, ground - 64, cx, ground + 108, soft, 2.2));
          box(cx - 63, ground - 11, 126, 26, 8, '#bee0a655', green, 1.8);
          let y = YY(r);
          if (!locked(r, 0))
            arrow(cx + 48, y - 37, Math.cos(r.y) > 0 ? Math.PI / 2 : -Math.PI / 2, soft, 0.7);
          else dash(() => line(cx + 76, y, cx + 76, ground + 23 + 81 * Math.sin(r.y + 0.7), pine, 2.2));
          freezeBox(cx, y, locked(r, 0));
          if (readyBox(r) && Math.abs(Math.sin(r.y)) < 0.17) jewel(cx, y - 45, 14);
          if (readyBox(r) || locked(r, 0)) oval(cx, y, 72, 33, null, readyBox(r) ? pine : red, 3);
          if (r.door) {
            line(cx + 68, ground + 88, cx + 108, ground + 88, r.opened ? green : soft, 5);
            box(cx + 60, ground + 75, 21, 21, 6, r.opened ? green : salmon);
            if (!r.opened && r.gap) track(cx + 58, ground + 61, 63, Math.abs(Math.sin(r.y)) / 0.71, green, 7);
            if (r.opened) settle(cx + 95, ground + 88, pine);
          }
        }
        if (mx >= -95 && mx < 660) {
          const yy = ground - 111;
          line(mx, yy, mx, ground, soft, 10);
          dash(() => line(mx - 77, yy, mx + 77, yy, pine, 2.1));
          if (r.door && !r.opened) {
            box(mx - 28, ground - 68, 16, 67, 5, salmon);
            line(mx - 26, ground - 52, mx - 13, ground - 58, cream, 3);
          }
          if (locked(r, 1))
            dash(() =>
              line(mx, yy, mx + 87 * Math.cos(r.angle + 0.6), yy + 87 * Math.sin(r.angle + 0.6), pine, 2.2),
            );
          if (readyMill(r) || locked(r, 1)) oval(mx, yy, 98, 66, null, readyMill(r) ? green : red, 2.3);
          windmill(mx, yy, r.angle, locked(r, 1));
          if (Math.abs(Math.sin(r.angle)) < 0.17) jewel(mx, yy - 42, 14);
        }
        if (Math.abs(progress - r.x) < 57)
          foot = intact
            ? YY(r) - 22
            : r.gap < 0
              ? ground + Math.sin(((progress - r.x + 57) / 114) * Math.PI) * 63
              : ground;
      }
      if (start < 560) {
        box(start, ground, 560 - start, 39, 6, sand, soft);
        line(start, ground, 560, ground, green, 5);
      }
      if (progress > total * L - 330) flag(XX(total * L), ground, green);
      const cur = current();
      tip = !cur.gap
        ? good(cur, 0)
          ? 'stay'
          : readyBox(cur)
            ? 'freeze'
            : 'hint'
        : cur.door && !cur.opened && locked(cur, 0)
          ? 'thaw'
          : !good(cur, 1)
            ? readyMill(cur)
              ? 'freeze'
              : 'mill'
            : 'stay';
      if (
        (!cur.gap && locked(cur, 0) && !good(cur, 0)) ||
        (cur.gap && !cur.mill && locked(cur, 1) && !good(cur, 1))
      )
        tip = 'offAxis';
      if (cur.gap < 0 && cur.door && !cur.opened) tip = locked(cur, 0) ? 'thaw' : 'mill';
      shadow(133, foot, 22);
      hopper(133, foot - 4 - Math.abs(Math.sin(now * 9)) * 6, 0.79, Math.sin(now * 9), shield > 0 ? 2 : 0);
      hearts(47, 44, life, 3);
      track(166, 37, 342, progress / (total * L));
      if (tour) txt(76, 87, '◆ ' + tally(opened, total - 1), 21, pine);
      txt(274, 87, '✦ ' + perfect, 19, pine);
      bar('✓ ' + tally(hits, 2 * total), 'Ⅱ ' + stops, flashes ? notice : tip);
    }
    function act(i, h) {
      if (!h) return;
      let c = current();
      stop(c, i);
    }
    return {
      update,
      draw,
      down,
      actions: ['crate', 'millKey'],
      action: act,
      key(k, h) {
        act(k === 'ArrowRight' || k === 'KeyD' ? 1 : 0, h);
      },
      summary: () =>
        tally(hits, total * 2) + ' ✓   ·   Ⅱ ' + stops + '   ·   ✦ ' + perfect + '   ·   ◆ ' + opened,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
