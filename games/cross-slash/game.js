(() => {
  'use strict';
  const ID = 'cross-slash',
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
    closeModal();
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
            (game.advice && (tour || ID === 'bread-brake') ? '\n\n' + t('advice') : '')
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
  function closeModal() {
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
    node.onlostpointercapture =
      node.onpointercancel =
      node.onpointerup =
        (e) => {
          if (!ptr.delete(e.pointerId) || phase !== 'live' || dialog) return;
          if (slot === -1) game.up?.(...coords(e));
          else act(slot, false);
        };
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !e.repeat) {
      if (!dialog) show('pause');
      else if (phase !== 'done') closeModal();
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
    keys.add(e.code);
    if (game.key) game.key(e.code, true);
    else if (e.code === 'Space' || e.code === 'Enter') act(0, true);
  });
  window.addEventListener('keyup', (e) => {
    if (!keys.delete(e.code) || phase !== 'live' || dialog) return;
    if (game.key) game.key(e.code, false);
    else if (e.code === 'Space' || e.code === 'Enter') act(0, false);
  });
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

  function slashMark(x, y, r = 0, z = 1, col = red) {
    group(
      x,
      y,
      () => {
        path('M-103 -4Q-16 -13 82 -4L122 -2Q46 4 -70 6L-116 4Z', col, null);
        path('M-120 -5Q-24 4 126 4', null, col, 1.8);
        for (let i = 0; i < 3; i++) dot(-112 - i * 9, 6 - i * 2, 2 + i * 0.6, col);
      },
      z,
      r,
    );
  }
  function warrior(x, y, armour = false, z = 1, r = 0) {
    group(
      x,
      y,
      () => {
        shadow(0, 33, 24, 5);
        for (let i of [-1, 1]) oval(i * 12, 25, 9, 6, ink);
        box(-16, 2, 32, 23, 8, armour ? blue : salmon);
        line(-11, 19, 10, 19, ink, 3);
        animal(0, -10, 'fox', 1, 0, 0);
        ribbon(-22, 9, 0.28, armour ? blue : salmon);
        path('M-29 -21Q-4 -26 25 -22L27 -14Q4 -17 -26 -13Z', armour ? '#527b7b' : '#9c4439');
        diamond(0, -18, 5, cream);
        if (armour) {
          oval(15, 20, 15, 19, pine);
          oval(15, 20, 10, 14, null, gold, 1.6);
          diamond(15, 20, 7, gold);
        }
      },
      z,
      r,
    );
  }
  function create(lv) {
    const rnd = seed(551 + lv + shuffle),
      hubs = [
        [137, 158],
        [321, 142],
        [132, 363],
        [320, 385],
        [226, 260],
      ];
    const waves = 6 + Math.floor(lv / 2) + (tour ? 3 : 0),
      radius = 75 - lv,
      target = Math.ceil(waves * (tour ? 0.96 : 0.72));
    let lanterns = 3,
      double = 0,
      elapsed = 0,
      alarm = 0,
      inkLeft = 4,
      refill = 0;
    const track = tour === 7 ? 1 + (shuffle % 6) : tour;
    function lantern(d = 0) {
      let a = (elapsed + d) * (0.62 + tour * 0.059);
      return [
        230 + Math.sin(a) * (track % 2 ? 139 : 109),
        260 +
          Math.sin((track % 3 === 0 ? 2 : 1) * a + (track % 3 === 2 ? 1.57 : 0.4)) * (track === 1 ? 70 : 159),
      ];
    }
    const burns = (r) => tour && r?.ix !== undefined && dist(r.ix, r.iy, ...lantern()) < radius + 18;
    let prev = { x: 230, y: 260, u: 1, v: 0 },
      active = null,
      slash = null,
      fx,
      fy,
      burst = 0,
      n = 0,
      count = 0,
      kills = 0,
      points = 0,
      grace = 0,
      nextHub = 4,
      foes = [],
      cool = 0,
      timer = 0,
      run = 0;
    function add() {
      let idx = nextHub;
      nextHub = Math.floor(rnd() * 4);
      if (nextHub === idx) nextHub = (idx + 1) % 4;
      let [x, y] = hubs[idx],
        num = 1 + ((count + lv) % 3 === 1 ? 1 : 0);
      for (let j = 0; j < num; j++) {
        let vx = (x < 230 ? -1 : 1) * (j ? -1 : 1),
          vy = j ? 1 : -1;
        if (!count) {
          vx = j ? -1 : 1;
          vy = 0;
        }
        const life = 4.1 - lv * 0.14 + (count === 0 ? 1 : 0);
        foes.push({
          x,
          y,
          dx: clamp(x + vx * 134, 35, W - 35) - x,
          dy: clamp(y + vy * 118, 51, H - 52) - y,
          t: 0,
          life,
          hp: lv >= 4 && (count + 2 * j) % 4 === 1 ? 2 : 1,
          step: count,
        });
      }
      count++;
    }
    add();
    function at(f) {
      let p = Math.cos(Math.min(1, f.t / (f.life * 0.65)) * Math.PI * 0.5);
      return [f.x + f.dx * p, f.y + f.dy * p];
    }
    function update(dt) {
      if (slash) dt *= 0.28;
      if (tour && inkLeft < 4) {
        refill += dt;
        if (refill >= 1.2) {
          inkLeft++;
          refill = 0;
        }
      }
      elapsed += dt;
      alarm = Math.max(0, alarm - dt);
      burst = Math.max(0, burst - dt);
      cool = Math.max(0, cool - dt);
      timer += dt;
      for (let f of foes) f.t += dt;
      let exp = foes.filter((f) => f.t >= f.life);
      if (exp.length) {
        run = 0;
        for (let f of exp) spark(...at(f), false);
        foes = foes.filter((f) => f.t < f.life);
        grace = 0.56;
      }
      grace = Math.max(0, grace - dt);
      if (count < waves && ((!foes.length && timer > 0.7) || timer > 3.4 - lv * 0.135)) {
        add();
        timer = 0;
      }
      if (count === waves && !foes.length && burst <= 0.09 && grace <= 0.05) {
        const all =
          waves + Array.from({ length: waves }, (_, j) => j).filter((j) => (lv + j) % 3 === 1).length;
        complete(points + (tour ? lanterns * 75 : 0), stars(kills, target, all));
      }
    }
    function resolve() {
      if (!slash) return null;
      const [x, y, X, Y] = slash,
        d = Math.hypot(x - X, y - Y);
      if (d < 16) return null;
      let u = (X - x) / d,
        v = (Y - y) / d,
        det = u * prev.v - v * prev.u;
      if (Math.abs(det) < 0.075) return { x, y, u, v };
      let t = ((prev.x - x) * prev.v - (prev.y - y) * prev.u) / det,
        ix = x + u * t,
        iy = y + v * t;
      if (ix < 0 || iy < 0 || ix > W || iy > H) return { x, y, u, v };
      return { x, y, u, v, ix, iy };
    }
    function mark(b, clr, weight) {
      let r = Math.atan2(b.v, b.u);
      line(b.x - b.u * 750, b.y - b.v * 750, b.x + b.u * 750, b.y + b.v * 750, clr, weight);
      slashMark(b.x, b.y, r, 0.95, clr);
    }
    function draw() {
      for (let [i, [x, y]] of hubs.entries()) {
        let upcoming = count < waves && i === nextHub;
        oval(x, y, 22, 22, '#f7eacd', upcoming ? green : sand);
        if (upcoming) paws(x, y, 1.3, green);
        else diamond(x, y, 10, sand);
      }
      for (let f of foes) dash(() => line(...at(f), f.x, f.y, soft, 1.7));
      mark(prev, '#476560', 4);
      for (let f of foes) {
        let [x, y] = at(f),
          ratio = clamp(1 - f.t / f.life, 0, 1);
        group(x, y, () => {
          if (ratio > 0.38)
            for (let j = 1; j <= 2; j++) {
              ctx.globalAlpha = 0.13 * (3 - j);
              paws(Math.sign(f.dx) * j * 16, 22 + Math.sign(f.dy) * j * 8, j === 1 ? 0.88 : 0.66, soft);
            }
        });
        warrior(x, y, f.hp > 1, 1, Math.sin(f.t * 8) * 0.075);
        box(x - 25, y + 37, 50, 6, 3, '#d4c198', null);
        box(x - 25, y + 37, ratio * 50, 6, 3, ratio < 0.35 ? red : green, null);
        if (f.hp > 1) txt(x + 27, y - 26, '2', 19, pine);
      }
      let r = resolve();
      if (tour) {
        for (let j = 0; j < 4; j++) {
          box(137 + j * 48, 499, 41, 10, 4, j < inkLeft ? pine : cream, soft, 1.5);
          if (j === inkLeft) box(137 + j * 48, 499, (41 * refill) / 1.2, 10, 4, sea, null);
        }
        const danger = burns(r);
        let [x, y] = lantern();
        for (let j = 1; j <= 6; j++) dot(...lantern(j * 0.14), 3, soft);
        group(x, y, () => {
          oval(0, 0, 26, 30, null, danger || alarm ? red : soft, 1.4);
          box(-10, -23, 20, 7, 3, soft);
          line(0, 17, 0, 29, red, 4);
          oval(0, 0, 16, 18, danger || alarm ? salmon : gold);
          oval(0, 0, 9, 18, null, cream);
          diamond(0, 0, 8, paper);
        });
        txt(230, 23, '◆'.repeat(lanterns) + '◇'.repeat(3 - lanterns) + '   × ' + double, 21, pine);
      }
      if (r) {
        mark(r, '#a5482f99', 3);
        if (r.ix !== undefined) {
          oval(r.ix, r.iy, radius, radius, burns(r) ? '#cf41266b' : '#f4c96944', red, 2.3);
          diamond(r.ix, r.iy, 14, red);
        }
      }
      if (burst > 0) {
        group(
          fx,
          fy,
          () => {
            ctx.globalAlpha = burst / 0.38;
            for (let i = 0; i < 8; i++)
              group(
                0,
                0,
                () => path('M0 0Q-42 -39 0 -71Q41 -39 0 0', '#f4c675ae', salmon, 1.5),
                1,
                (i * TAU) / 8,
              );
            diamond(0, 0, 27, cream);
          },
          ((1 - burst * 0.55) * radius) / 71,
          burst * 0.6,
        );
      }
      if (!kills && count === 1 && !slash) {
        const cx = at(foes[0] || { x: 220, y: 0, t: 0, life: 2, dx: 0, dy: 0 })[0];
        dash(() => line(cx, 198, cx, 343, red, 3));
        arrow(cx, 343, Math.PI / 2, salmon);
      }
      bar(
        '✧ ' + kills + ' / ' + target,
        '× ' + run + '  ·  ' + tally(count, waves),
        tour && alarm
          ? 'burn'
          : tour && !inkLeft
            ? 'refill'
            : burns(r)
              ? 'watch'
              : grace
                ? 'miss'
                : r
                  ? r.ix !== undefined
                    ? 'cut'
                    : 'aim'
                  : tour
                    ? 'intro'
                    : kills
                      ? 'combo'
                      : 'hint',
      );
    }
    return {
      advice: true,
      draw,
      update,
      down(x, y, id) {
        if (!slash && !cool && (!tour || inkLeft)) {
          active = id;
          slash = [x, y, x, y];
        }
      },
      move(x, y, id) {
        if (id === active) {
          slash[2] = x;
          slash[3] = y;
        }
      },
      up(x, y, id) {
        if (id !== active) return;
        slash[2] = x;
        slash[3] = y;
        const r = resolve();
        slash = null;
        active = null;
        if (!r) return;
        prev = r;
        cool = 0.135;
        n++;
        if (tour) inkLeft--;
        if (burns(r)) {
          lanterns--;
          spark(...lantern(), false);
          alarm = 0.73;
          run = 0;
          if (!lanterns) complete(points, 0);
          return;
        }
        if (r.ix === undefined) {
          run = 0;
          return;
        }
        fx = r.ix;
        fy = r.iy;
        burst = 0.38;
        let hits = 0;
        for (let f of foes)
          if (dist(...at(f), fx, fy) <= radius + 9) {
            hits++;
            f.hp--;
            spark(...at(f));
            if (f.hp === 0) kills++;
          }
        foes = foes.filter((f) => f.hp > 0);
        if (tour) inkLeft = Math.min(4, inkLeft + hits);
        if (tour && hits > 1) {
          lanterns = Math.min(3, lanterns + 1);
          double++;
          spark(...lantern());
        }
        run = hits ? run + 1 : 0;
        points += hits * (80 + Math.min(run, 10) * 15) + (hits > 1 ? 65 : 0);
      },
      cancel() {
        slash = null;
        active = null;
      },
      summary: () =>
        t('goal') +
        '  ' +
        kills +
        ' / ' +
        target +
        '   ·   ' +
        t('moves') +
        ' ' +
        n +
        (tour ? '   ◆ ' + lanterns + '   ×2 ' + double : ''),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
