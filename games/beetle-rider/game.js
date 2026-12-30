(() => {
  'use strict';
  const ID = 'beetle-rider',
    W = 528,
    H = 490,
    stages = 24,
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
  const cards = 8,
    free = stages + cards,
    lastSlot = free + 26;
  let tour = 0,
    shuffle = 0,
    previous = 0,
    stage = 0,
    game,
    phase = 'ready',
    dialog = '',
    returnFocus = null,
    outcome = null,
    now = 0,
    last = 0,
    handle = 0;
  const ledger = BooplandResult.openBook(ID, stages, lastSlot, refreshRecord, {
    storage: window.BooplandFeed?.storage,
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
    if (tour && phase === 'ready') tip = stage > free + 2 ? 'ringTip' : stage > free ? 'relayTip' : 'intro';
    if (readyTime > 0 && phase === 'live' && !dialog) tip = 'prepare';
    if (phase === 'ending' || phase === 'done') tip = outcome.stars ? 'won' : 'lost';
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
  function complete(points, stars) {
    if (phase !== 'live') return;
    phase = 'ending';
    outcome = { points: Math.max(0, Math.round(points)), stars };
    last = 0;
    ledger.refresh();
    previous = book.best[stage] || 0;

    book.best[stage] = Math.max(book.best[stage] || 0, outcome.points);
    book.medals[stage] = Math.max(book.medals[stage] || 0, stars);
    if (!tour) book.level = stars ? Math.min(stage + 1, stages - 1) : stage;
    save();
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
  function cardCode(i) {
    let ix = i - (free + 3);
    return String(1 + Math.floor(ix / 2)).padStart(2, '0') + (ix % 2 ? 'B' : 'A');
  }
  function refreshRecord() {
    let notice = window.BooplandFeed?.saveNote || (!persist ? t('temporary') : '');
    let medal = book.medals[stage] || 0;
    put(
      'record',
      (medal ? '★'.repeat(medal) + '  ·  ' : '') +
        t('best') +
        ' ' +
        (book.best[stage] ?? '—') +
        (notice ? '　' + notice : ''),
    );
  }
  function buttons() {
    let intro = phase === 'ready';
    el('precision').hidden = intro;
    el('special').hidden = !intro;
    put('special', tour ? t('choose') : '✦ ' + t('cup'));
    el('go').hidden = !intro;
    if (lastSlot > free) el('relay').hidden = !intro || !!tour;
    const list = game.actions || [];
    for (let i = 0; i < 2; i++) {
      let id = i ? 'act2' : 'act';
      el(id).hidden = intro || !list[i];
      if (list[i]) put(id, t(list[i]));
    }
    put(
      'levels',
      stage > free + 2
        ? '◎ ' + cardCode(stage)
        : stage > free
          ? t('relay') + ' ' + (stage === free + 1 ? '×3' : '×5')
          : tour
            ? '✦ ' + (stage === free ? '∞' : tour + ' / ' + cards)
            : '▦ ' + String(stage + 1).padStart(2, '0') + ' / ' + stages,
    );
    const picker = el('levels');
    picker.title = t(stage > free + 2 ? 'guard' : stage > free ? 'relay' : tour ? 'cup' : 'choose');
    picker.setAttribute('aria-label', picker.title + ' ' + picker.textContent);
    put('statusName', t(stage > free + 2 ? 'statusVariant' : 'statusPrimary'));
    refreshRecord();
    el('actions').hidden = !intro && !list.length;
  }
  function boot(level, auto = false) {
    clearHands();
    readyTime = 0;
    stage = level;
    phase = auto ? 'live' : 'ready';
    now = 0;
    outcome = null;
    effects.length = 0;
    tour = stage >= stages ? stage - stages + 1 : 0;
    if (!auto) {
      shuffle = stage === free || stage === free + 2 ? (Math.random() * 1e6) | 0 : 0;
      if (!tour && level !== book.level) {
        book.level = level;
        save();
      }
    }
    game = create(tour ? Math.min(stages - 1, 4 + 2 * tour) : stage);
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
    put('caption', t(kind === 'end' ? (outcome.stars ? 'won' : 'lost') : kind));
    const menu = stage > free + 2 ? 'guard' : stage > free ? 'relay' : tour ? 'cup' : 'choose';
    if (kind === 'help' || kind === 'pause') {
      box.textContent =
        kind === 'help'
          ? (stage > free + 2
              ? t('ringRules') + '\n\n'
              : stage > free
                ? t('relay') + ' · ' + t('relayRules') + '\n\n'
                : tour
                  ? t('cup') + ' · ' + t('rules') + '\n\n'
                  : '') +
            t('guide') +
            '\n\n' +
            t('detail') +
            '\n\n' +
            t('accurate') + '\n\n' + t('focusRule') +
            (game.advice ? '\n\n' + t('advice') : '')
          : t('title') + '　' + el('levels').textContent;
      btn(phase === 'ready' ? 'close' : 'resume', closeModal, true);
      if (phase !== 'ready') btn('retry', () => boot(stage, true));
      btn(menu, () => show(menu));
    } else if (kind === 'relay') {
      box.textContent = t('relayRules');
      for (let i of [1, 2]) {
        let level = free + i;
        btn(i === 1 ? 'triple' : 'endless', () => boot(level), i === 1);
        let b = ops.lastElementChild;
        b.textContent += ' · ' + t('best') + ' ' + (book.best[level] || '—');
      }
      btn('guard', () => show('guard'));
      btn('choose', () => show('choose'));
      btn('close', () => (phase === 'done' ? show('end') : closeModal()));
    } else if (kind === 'choose' || kind === 'cup' || kind === 'guard') {
      const special = kind === 'cup',
        escort = kind === 'guard',
        first = escort ? free + 3 : special ? stages : 0,
        last = escort ? lastSlot + 1 : special ? free + 1 : stages;
      const cap = el('caption');
      if (special || escort) {
        let details = document.createElement('p');
        details.textContent = escort ? t('ringRules') : t('rules') + (game.advice ? ' ' + t('advice') : '');
        box.append(details);
      }
      let grid = document.createElement('div');
      grid.className = 'levelGrid';
      box.append(grid);
      for (let i = first; i < last; i++) {
        let b = document.createElement('button');
        b.className = i === stage ? 'solid' : '';
        b.textContent = escort ? cardCode(i) : i === free ? '∞' : String(i + 1 - first).padStart(2, '0');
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
      if (!escort) btn('guard', () => show('guard'));
      btn('relay', () => show('relay'));
      btn('close', () => (phase === 'done' ? show('end') : closeModal()));
    } else {
      refreshRecord();
      BooplandResult.show(box, t, {
        outcome,
        best: book.best[stage],
        previous,
        summary: game.summary(),
        medals: book.medals,
        range: stage > free + 2 ? [free + 3, lastSlot + 1] : stage > free ? null : [tour ? stages : 0, tour ? free + 1 : stages],
        target: game.threeStars(),
      });
      if (outcome.stars && stage < (stage > free + 2 ? lastSlot : tour ? free - 1 : stages - 1))
        btn('next', () => boot(stage + 1), true);
      if (outcome.stars && stage === stages - 1) btn('cup', () => show('cup'), true);
      btn(
        'retry',
        () => boot(stage, true),
        stage === lastSlot ||
          (stage > free && stage <= free + 2) ||
          !outcome.stars ||
          stage === (tour ? free - 1 : stages - 1),
      );
      if (stage === free || stage === free + 2) btn('again', () => boot(stage), true);
      btn(menu, () => show(menu));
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
    if (resuming && dialog && phase === 'live' && !game.turns) readyTime = 0.84;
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
  function begin() {
    boot(stage, true);
  }
  el('go').onclick = begin;
  if (lastSlot > free) el('relay').onclick = () => show('relay');
  el('special').onclick = () => show(tour ? 'choose' : 'cup');
  el('levels').onclick = () =>
    show(stage > free + 2 ? 'guard' : stage > free ? 'relay' : tour ? 'cup' : 'choose');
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
        begin();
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
      ![
        'Space',
        'KeyA',
        'KeyD',
        'KeyL',
        'KeyB',
        'KeyZ',
        'KeyH',
        'KeyC',
        'KeyF',
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Enter',
      ].includes(e.code)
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
      begin();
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
  for (let [id, code] of [
    ['previousMount', 'ArrowLeft'],
    ['stay', 'KeyC'],
    ['nextMount', 'ArrowRight'],
  ])
    el(id).onclick = () => {
      if (!dialog && phase === 'live') {
        game.key(code, true);
        paint(0);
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

  const escorts = [
    ['0136136..', 2, 1, 5, 3, 2, 3],
    ['d..e..0de', 2, 1, 8, 4, 3, 3],
    ['c..61ee..', 2, 1, 5, 3, 6, 4],
    ['67.ce.6de', 2, 1, 8, 3, 4, 4],
    ['0j2df.7f.', 2, 1, 7, 3, 4, 3],
    ['83.6e30d.', 2, 1, 5, 3, 1, 3],
    ['cj.123id3', 2, 1, 5, 3, 8, 3],
    ['de36f.jk9', 2, 1, 4, 3, 2, 3],
    ['6jk63.0l.', 2, 1, 7, 3, 4, 3],
    ['i1k6de1k.', 2, 2, 7, 4, 2, 4],
    ['0jfief1..', 2, 2, 5, 4, 2, 4],
    ['0d.d..d..', 2, 2, 6, 5, 1, 5],
  ];
  const formations = [
    [['2..a..3..', 0, 0]],
    [['7..1..6..', 1, 0]],
    [['3..72.7..', 1, 0]],
    [['1..c2.7..', 1, 0]],
    [['7..2..c83', 1, 0]],
    [['72.c3.6..', 1, 0]],
    [['72f62.d..', 1, 0]],
    [['7e.0f.72.', 1, 0]],
    [['62.67f0..', 2, 0]],
    [['8..0836de', 2, 0]],
    [['83.68fe..', 1, 1]],
    [['c..6188f.', 1, 1]],
    [['7..c7e83.', 1, 1]],
    [['2..62.67f', 2, 1]],
    [['0..68f63.', 2, 1]],
    [['63.d8fd8.', 2, 1]],
    [
      ['72.1..6..', 1, 0],
      ['7e.61.0..', 1, 0],
    ],
    [
      ['c7.01.6..', 1, 0],
      ['6d26d.0..', 1, 0],
    ],
    [
      ['1..7e.d83', 1, 0],
      ['6e.c727..', 1, 1],
    ],
    [
      ['67f1f.7..', 1, 1],
      ['c7.1..672', 2, 1],
    ],
    [
      ['83.67f0..', 2, 1],
      ['73.6dfd8.', 2, 1],
    ],
    [
      ['61.de.7e9', 2, 1],
      ['67f2..72.', 2, 1],
    ],
    [
      ['07.68f3..', 2, 1],
      ['7e46de6..', 2, 1],
    ],
    [
      ['61e6dg6..', 2, 1],
      ['6..61e6eg', 2, 1],
    ],
    [['1k.4..2..', 1, 0]],
    [['idf6727k.', 2, 1]],
    [['78ld8fidk', 2, 1]],
    [['idk6dkc7e', 2, 2]],
    [
      ['i7.c7f18l', 2, 1],
      ['i7lc7f6dk', 2, 1],
    ],
    [
      ['i7ld8fcj8', 2, 1],
      ['cje6jec7k', 2, 2],
    ],
    [
      ['ijec7e6dk', 2, 2],
      ['idkcje67e', 2, 2],
    ],
    [
      ['i3.67f6dk', 2, 1],
      ['7e96dejkl', 2, 1],
      ['d8l7eldel', 2, 2],
    ],
  ];
  const supplies = [
    '02.kf.i72',
    '78.8f.0e.',
    '18.0dfe..',
    '6127f.c2.',
    'cj.13.07k',
    'i..72f0j2',
    '0k.8f.0..',
    '72.83.0..',
    '0..2f.cje',
    '67.6k.12.',
    'ik.1f.c2.',
    '2..8f.0d.',
    'id.dklk..',
    '0..1f.ck.',
    '0..0kf2..',
    '7..c2302.',
    'i1.6dfk..',
    '0..c2fi7k',
    'ie.01ljk9',
    'ik.d23cje',
    'i720d30..',
    'ck.d837..',
    '62.7l.0..',
    'i2.23.0..',
  ];
  // Bent three-lane turnpike. Each beat consists of a transfer, a rear volley, then movement.
  function column(formation) {
    return Array.from(formation, (ch, i) => {
      let n = parseInt(ch, 36),
        kind = Math.floor(n / 6);
      return {
        id: i,
        lane: Math.floor(i / 3),
        col: n % 6,
        hp: kind === 2 ? 2 : 1,
        pace: kind === 1 ? 2 : 1,
        burst: kind === 3,
      };
    }).filter((b) => b.col >= 0 && b.col < 6);
  }
  const carries = (a, b, jumps) =>
    !a || a.id === b.id || (jumps > 0 && Math.abs(a.col - b.col) <= 1 && Math.abs(a.lane - b.lane) === 1);
  const behind = (a, b) => b.col < a.col && a.col - b.col <= 2 && Math.abs(a.lane - b.lane) <= 1;
  function focusOptions(herd, mount) {
    const group = herd.filter(v => behind(mount, v));
    return group.length >= 2 ? group.map(v => v.id) : [];
  }
  function plan(herd, horse, brake, focused = null) {
    const old = herd.find((v) => v.id === horse);
    const point = focused != null && focusOptions(herd, old).includes(focused);
    const next = herd.map((v) => ({
      ...v, hp: Math.max(0, v.hp - (point ? 2 * Number(v.id === focused) : Number(behind(old, v)))),
    }));

    const powder = next.filter((b) => b.burst && b.hp === 0);
    for (const hit of powder)
      for (let b of next) {
        if (b.id !== horse && b.hp > 0 && Math.abs(b.lane - hit.lane) + Math.abs(b.col - hit.col) === 1) {
          b.hp--;
          if (!b.hp && b.burst) powder.push(b);
        }
      }
    for (let lane = 0; lane < 3; lane++) {
      let cap = 6;
      for (let b of next.filter((b) => b.lane === lane && b.hp > 0).sort((a, b) => b.col - a.col)) {
        b.col = Math.min(cap, b.col + (brake && horse === b.id ? 0 : b.pace));
        cap = b.col - 1;
      }
    }
    return next;
  }

  // The same lookahead powers the one-move hint and checks mixed convoys.
  function nextOrder(herd, jumps, brakes, rider, protect = null, focusMemo = null) {
    const key = focusMemo && [jumps, brakes, rider?.id, ...herd.map(v => '' + v.id + v.col + v.hp)].join('/');
    if (focusMemo?.has(key)) return focusMemo.get(key);
    let best = null;
    for (const b of herd) {
      if (!carries(rider, b, jumps)) continue;
      let left = jumps - Number(!!rider && rider.id !== b.id);
      const shots = focusMemo ? [null, ...focusOptions(herd, b)] : [null];
      for (const focus of shots) for (let hold = 0; hold <= Number(brakes > 0); hold++) {
        let pack = plan(herd, b.id, hold, focus).filter((v) => v.hp > 0);
        if (protect !== null && !pack.some((v) => v.id === protect)) continue;
        let next =
          pack.length === 1
            ? { cost: 0 }
            : pack.some((v) => v.col >= 6)
              ? null
              : nextOrder(
                  pack,
                  left,
                  brakes - hold,
                  pack.find((v) => v.id === b.id),
                  protect,
                  focusMemo,
                );
        let cost = 1 + hold * 0.1 + (left < jumps ? 0.03 : 0) + (next?.cost || 0);
        if (next && (!best || cost < best.cost)) best = { id: b.id, hold: !!hold, cost, focus };
      }
    }
    focusMemo?.set(key, best);
    return best;
  }
  function relaySeries(value) {
    const rng = seed(value),
      result = [];
    for (let start of [4, 10, 25]) {
      let limit = start === 4 ? 10 : start === 10 ? 24 : 32;
      let series = formations[start + Math.floor((limit - start) * rng())];
      let [code, j, b] = series[Math.floor(series.length * rng())];
      if (rng() < 0.5) code = code.slice(6) + code.slice(3, 6) + code.slice(0, 3);
      for (let spin = 0; spin < 12; spin++) {
        let idx = Math.floor(rng() * 9),
          node = parseInt(code[idx], 36);
        if (Number.isNaN(node)) continue;
        let alt = ((node % 6) + 6 * Math.floor(rng() * (start > 24 ? 4 : 3))).toString(36);
        let swap = code.slice(0, idx) + alt + code.slice(idx + 1);
        if (swap !== code && nextOrder(column(swap), j, b, null)?.cost >= 2) {
          code = swap;
          break;
        }
      }
      result.push([code, j, b]);
    }
    return result;
  }
  function scarab(x, y, v, z = 1, walk = 0, face = 0) {
    group(
      x,
      y,
      () => {
        let armor = v.hp > 1,
          quick = v.pace > 1,
          fuse = v.burst;
        let upper = armor ? '#bcca88' : quick ? '#ffbd6f' : fuse ? '#f6a78e' : '#d8b2c8',
          lower = armor ? '#64875e' : quick ? '#db6f3f' : fuse ? '#bd4f40' : '#997297';
        let beat = Math.sin(walk) * 2;
        shadow(-1, 18, 27, 4);
        for (let i = -1; i <= 1; i++) {
          let foot = i * 15 - 6 + beat * i,
            leg = i * 12 - 5;
          path(`M${leg} 6Q${leg - 1} 11 ${foot} ${17 + beat * i * 0.5}l-4 .4`, null, ink, 3.1);
        }
        oval(-5, 6, 22, 7, '#a76643');
        group(0, -Math.abs(beat) * 0.6, () => {
          path(
            'M-29 4C-29 -12 -15 -19 1 -16Q17 -14 18 5Q4 12 -20 9Q-28 9 -29 4Z',
            tint(upper, lower, -17, 27),
            ink,
            1.85,
          );
          path('M-26 -3Q-18 -17 0 -13', null, '#fff2d7bb', 2.6);
          path('M-25 5Q-17 7 -7 6M-9 -14Q-19 -8 -15 7', null, '#6d472e58', 1.3);
          if (armor) {
            path('M-22 -10Q-20 -21 -9 -21L2 -15Q-8 -17 -14 -11L-16 -5Z', '#9aad78', ink, 1.5);
            path('M-13 -2L-7 -5 -1 -2Q-1 4 -7 6Q-12 4 -13 -2Z', '#f7dc91', ink, 1.3);
            line(-7, -2, -7, 3, cream, 1.9);
          } else if (fuse) {
            oval(-8, -2, 8, 8, '#655048', '#f3c383', 1.4);
            path('M-11 -6q1 -9 5 -11', null, ink, 2.2);
            diamond(-5, -15, 5, gold);
            dot(-11, -5, 1.7, paper);
          } else if (quick) {
            for (let i of [-14, -8]) path(`M${i} -5l4 4 -4 4`, null, cream, 2.7);
          } else {
            dot(-10, -3, 4, cream);
            dot(-1, 1, 2.4, cream);
            dot(-21, -1, 2.25, cream);
          }
          path('M17 -5Q10 -18 5 -19M19 -6Q21 -18 28 -18', null, ink, 1.7);
          dot(4, -19, 2.4);
          dot(28, -18, 2.4);
          oval(17.5, 2, 12.4, 11.5, tint('#ffe09b', '#eca54b', -10, 21), ink, 1.85, 0.11);
          oval(11, 5, 3, 1.65, '#e68960', null);
          if (face) path('M13 1l4 1 -4 2M24 1l-2 1 2 2', null, ink, 1.6);
          else {
            oval(16, 0.5, 1.45, 2.2, ink, null);
            dot(16.4, -0.4, 0.56, paper);
            oval(25, 0.3, 1.25, 2.1, ink, null);
          }
          path('M19 5q1 2 3 0', null, ink, 1.25);
          path('M11 -5l3 -1', null, '#fff1b3', 1.75);
        });
      },
      z,
    );
  }
  function barrel(x, y, z = 1, kick = 0) {
    group(
      x + kick,
      y,
      () => {
        box(-13, 11, 28, 8, 2, '#b07944', ink, 2);
        path('M-2 -10L-38 -8V7L-2 10Z', tint('#accbc6', '#4d7b82', -9, 17), ink, 1.8);
        line(-34, -4, -13, -6, paper, 1.9);
        box(-43, -10, 8, 20, 2, tint('#f1c570', '#cc8b43', -10, 19), ink, 1.8);
        oval(-42, 0, 2.4, 7.2, '#664940', ink, 1.25);
        box(-19, -9, 4, 18, 1, '#5d8382', ink, 1);
        oval(0, 0, 16, 16, tint('#fbe8ac', '#d6943f', -16, 32), ink, 2);
        oval(0, 0, 12, 12, tint('#f6cc65', '#eca149', -12, 24), soft, 1.1);
        jewel(0, 0, 10.5, cream);
        dot(10, -10, 1.4, paper);
      },
      z,
    );
  }
  function tower(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 45, 32, 6);
        box(-19, -19, 38, 65, 2, tint('#f6d4a2', '#d8a871', -22, 70), soft, 1.8);
        path('M-20 14h8v-7h-8M-20 36h11v8M19 -3H8v-7M18 28H7v-7H18', null, '#ad8357', 1.2);
        path('M-10 46V25C-10 11 10 11 10 25V46Z', '#987048', ink, 1.7);
        for (let k of [-5, 0, 5]) line(k, 21, k, 44, '#735335', 1);
        line(-8, 33, 9, 33, '#d8a373', 3);
        box(-23, -25, 46, 12, 3, '#be7045', ink, 1.5);
        for (let i of [-1, 0, 1]) box(i * 16 - 6, -34, 12, 12, 2, '#ea9b63', ink, 1.6);
        ribbonHeart(0, 1, 10);
        path('M-17 -10h12', null, cream, 2);
      },
      z,
    );
  }
  function mine(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 8, 24, 5);
        path('M-19 8L-14 -1Q0 -5 14 -1L19 8Z', tint('#a8a59b', '#766f61', -4, 13), ink, 2);
        oval(0, -4, 8, 6, salmon);
        line(-2, -7, 1, -7, paper, 1.8);
        for (let i = -1; i <= 1; i++) dot(i * 9, 4, 1.4, cream);
      },
      z,
    );
  }
  function bellBadge(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        oval(0, 0, 15, 15, '#fff8d9', soft, 1.7);
        dot(0, 7, 3.5, salmon);
        path('M-9 5Q-6 0 -6 -4Q-5 -10 0 -10Q6 -10 6 -4Q6 1 9 5Z', gold, ink, 1.5);
        line(-3, -6, -4, -2, cream, 1.7);
        line(-9, 5, 9, 5, ink, 2.4);
        dot(0, -10, 2, ink);
      },
      z,
    );
  }
  function create(lv) {
    const escort = stage > free + 2 ? escorts[Math.floor((stage - free - 3) / 2)] : null;
    const goalIndex = 3 + 2 * ((stage - free - 3) % 2),
      protect = escort ? escort[goalIndex] : null,
      par = escort ? escort[goalIndex + 1] : Infinity;
    const campaign = stage > free && !escort;
    const stock = stage === free + 2 ? 2 : 1,
      reserve = [stock, stock];
    let shopping = false,
      gear = -1;
    function expedition() {
      let order = [7, 3, 2];
      if (stock === 2) {
        let random = seed(shuffle),
          ids = supplies.map((_, i) => i);
        order = Array.from({ length: 5 }, () => ids.splice(Math.floor(random() * ids.length), 1)[0]);
      }
      return order.map((i, k) => [supplies[i], 1, Number(k === 0)]);
    }
    const kit = escort
      ? [escort]
      : campaign
        ? expedition()
        : stage === free
          ? relaySeries(shuffle)
          : formations[stage];
    let initial = null,
      wave = 0,
      history = [],
      herd,
      jumps,
      brakes,
      rider,
      chosen,
      focused = null,
      aimHand = null,
      guide,
      during,
      score = 0,
      tally = 0,
      hints = 0,
      undos = 0,
      ended = false,
      caught = false,
      saved = 0,
      flash = '',
      expire = 0;
    const turnAt = (x, y) => (y < 3 ? 104 + y * 130 + 14 * Math.cos((x - 2) * 1.44 + y * 0.35) : 0);
    const spot = (b) => ({ x: 45 + b.col * 68, y: turnAt(b.col, b.lane) });
    const tell = (word, len = 2) => {
      flash = word;
      expire = now + len;
    };
    const active = (id) => herd.find((b) => b.id === id);
    const available = () => herd.filter((v) => carries(active(rider), v, jumps));
    function waveStart() {
      let [map, j, b] = kit[wave];
      herd = column(map);
      jumps = j;
      brakes = b;
      rider = null;
      focused = aimHand = null;
      guide = null;
      during = null;
      caught = false;
      chosen =
        lv < 4 && !tour ? nextOrder(herd, j, b, null).id : herd.reduce((a, v) => (v.col > a.col ? v : a)).id;
      initial = chosen;
      history = [];
      flash = '';
      expire = 0;
      shopping = campaign && wave > 0;
      gear = -1;
    }
    waveStart();
    function claim(i) {
      if (!shopping || !reserve[i]) return;
      gear = i;
      shopping = false;
      reserve[i]--;
      if (i) brakes++;
      else jumps++;
      tell(i ? 'tookBrake' : 'tookJump', 2.4);
    }
    function undo() {
      if (!history.length && gear !== -1 && !during) {
        reserve[gear]++;
        gear = -1;
        jumps = 1;
        brakes = 0;
        shopping = true;
        guide = null;
        expire = 0;
        return;
      }
      if (during || !history.length) return;
      [herd, jumps, brakes, rider, chosen, score, tally, focused] = history.pop();
      aimHand = null;
      caught = false;
      undos++;
      guide = null;
      flash = '';
      expire = 0;
    }
    function advise() {
      if (during || caught || shopping) return;
      hints++;
      guide = nextOrder(herd, jumps, brakes, active(rider), protect) ||
        nextOrder(herd, jumps, brakes, active(rider), protect, new Map());
      if (guide) {
        chosen = guide.id;
        focused = guide.focus;
        expire = 0;
      } else tell('stuck', 4);
    }
    function select(id) {
      if (during || caught) return;
      if (!available().some((b) => b.id === id)) {
        tell(jumps ? 'bridge' : 'noRide');
        return;
      }
      if (chosen !== id || focused !== null) guide = null;
      focused = aimHand = null;
      chosen = id;
      expire = 0;
    }
    function cancelSwap() {
      if (during || caught || shopping) return;
      if (focused !== null) {
        focused = guide = null;
        return;
      }
      if (chosen !== (rider ?? initial)) {
        chosen = rider ?? initial;
        guide = null;
        tell('unarmed', 1.6);
      }
    }
    function risk() {
      if (!escort || caught || during || ended) return false;
      return !plan(herd, chosen, false, focused).some((v) => v.id === protect && v.hp > 0);
    }
    function shoot(brake) {
      if (during || ended || caught || shopping) return;
      if (brake && !brakes) {
        tell('empty');
        return;
      }
      history.push([herd, jumps, brakes, rider, chosen, score, tally, focused]);
      if (rider !== null && rider !== chosen) jumps--;
      if (brake) brakes--;
      let next = plan(herd, chosen, brake, focused);
      let survivors = next.filter((b) => b.hp > 0);
      let broken = !!escort && !survivors.some((v) => v.id === protect);
      let gate = !broken && (survivors.length === 1 || survivors.some((b) => b.col >= 6));
      if (!broken && survivors.length === 1) survivors[0].col = 6;
      during = { brake, next, survivors, gate, broken, t: 0, focused };
      focused = aimHand = null;
      guide = null;
      expire = 0;
      tally++;
    }
    function finish() {
      ended = true;
      complete(
        score + Math.max(0, 900 - 30 * tally - 80 * undos - 130 * hints),
        hints ? 1 : undos || tally > par ? 2 : 3,
      );
    }
    function update(dt) {
      if (!during) return;
      let a = during,
        prev = a.t;
      a.t += dt * (reduced.matches ? 1.4 : 1);
      if (prev < 0.44 && a.t >= 0.44)
        for (let b of a.next)
          if (active(b.id).hp !== b.hp) {
            let p = spot(active(b.id));
            spark(p.x, p.y, !b.hp);
          }
      if (a.gate && a.t >= 1.12 && prev < 1.12) {
        let leader = a.survivors.find((b) => b.col === 6);
        let p = spot(leader);
        spark(p.x, p.y, a.survivors.length === 1);
      }
      if (a.t < (a.gate ? 1.55 : 1.04)) return;
      score += (herd.length - a.survivors.length) * 100;
      herd = a.survivors;
      rider = chosen;
      during = null;
      if (a.broken) {
        caught = true;
        return;
      }
      if (a.gate) {
        if (herd.length > 1) {
          caught = true;
          return;
        }
        saved++;
        score += 180 + 35 * jumps + 45 * brakes;
        if (wave + 1 === kit.length) finish();
        else {
          wave++;
          waveStart();
          if (!campaign) tell('wave');
        }
      }
    }
    function message() {
      if (shopping) return reserve[0] && reserve[1] ? 'supplyTip' : 'lastKit';
      if (caught) return escort && !active(protect) ? 'dropped' : 'leak';
      if (during?.broken) return 'dropped';
      if (during)
        return during.gate && during.survivors.length === 1 ? 'trap' : during.brake ? 'braking' : 'firing';
      if (risk()) return 'risk';
      if (now < expire) return flash;
      if (focused !== null) return 'focusShot';
      if (guide) return guide.hold ? 'holdHint' : 'normalHint';
      if (!shopping && lv >= 3 && focusOptions(herd,active(chosen)).length) return 'focusRule';
      if (rider === null) {
        if (!tour && lv < 1) return 'hint';
        if (!tour && lv === 1) return 'orange';
        if (!tour && lv === 3) return 'shell';
        if (!tour && lv === 10) return 'teachBrake';
        if (escort) return 'ringTip';
        if (campaign) return herd.some((b) => b.burst) ? 'intro' : brakes ? 'teachBrake' : 'select';
        if (tour) return 'intro';
        return brakes ? 'teachBrake' : 'select';
      }
      if (chosen !== rider) return 'swapped';
      if (available().length > 1) return 'bridge';
      if (!herd.some((v) => behind(active(chosen), v))) return brakes ? 'teachBrake' : 'wait';
      return 'normalHint';
    }
    function mark(x, y, v, col) {
      group(
        x,
        y,
        () => {
          for (let a = 0; a < 4; a++)
            group(0, 0, () => path('M-9 -29h-13q-9 1 -9 9v7', null, col, 2.7), 1, (a * TAU) / 4);
          if (v?.hp > 1) txt(0, -41, '−1', 18, red);
        },
        1,
        0.015,
      );
    }
    function row(y) {
      let road = new Path2D();
      for (let k = -0.5; k <= 6.2; k += 0.08) {
        let x = 45 + k * 68,
          Y = turnAt(k, y) + 5;
        if (k === -0.5) road.moveTo(x, Y);
        else road.lineTo(x, Y);
      }
      for (let [w, c] of [
        [69, '#dfc79f'],
        [66, '#f8e9c9'],
        [54, '#f6e3bf'],
      ]) {
        ctx.lineWidth = w;
        ctx.strokeStyle = c;
        ctx.stroke(road);
      }
      dash(() => {
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#c392625d';
        ctx.stroke(road);
      }, [6, 10]);
      for (let i = 0; i < 6; i++) {
        let { x, y: Y } = spot({ col: i, lane: y });
        oval(x, Y + 6, 13, 8, '#fcf1d463', '#dec499', 1.4);
        path(`M${x - 3} ${Y + 2}l7 4 -7 4`, null, '#ba966a', 2);
      }
    }
    function draw() {
      const a = during,
        b = active(chosen),
        mount = active(rider),
        p = spot(b),
        tween = a?.t || 0,
        change = mount && mount !== b;
      let live = !a && !caught && !ended,
        slow = reduced.matches || phase !== 'live';
      const advance = clamp((tween - 0.59) / 0.49, 0, 1),
        m = advance * advance * (3 - 2 * advance);
      const dst = (v) => a?.next.find((q) => q.id === v.id) || v;
      const coord = (v) => {
        const x = mix(v.col, dst(v).col, m);
        return spot({ ...v, col: x });
      };
      const motion = slow ? 0 : now * 5;
      for (let i = 0; i < 3; i++) row(i);
      for (let y = 65; y < 409; y += 22) box(473, y, 39, 19, 3, '#efd9b9', '#c59d71', 1.3);
      flag(489, 63, salmon, 0.83, true);
      for (let i = 0; i < 3; i++) tower(491, turnAt(6, i), 0.98);
      if (!a && change && live) {
        let q = spot(mount);
        dash(() => line(p.x, p.y, q.x, q.y, pine, 3.5));
        arrow(mix(q.x, p.x, 0.53), mix(q.y, p.y, 0.53), Math.atan2(p.y - q.y, p.x - q.x), pine, 0.92);
      }
      const point = a?.focused ?? focused;
      let targets = herd.filter((v) => point === null ? behind(b, v) : v.id === point);
      if (live) {
        for (let l = Math.max(0, b.lane - 1); l <= Math.min(2, b.lane + 1); l++)
          for (let i = Math.max(0, b.col - 2); i < b.col; i++) {
            let q = spot({ lane: l, col: i });
            oval(q.x, q.y + 1, 32, 30, '#e399572f', '#d5945199', 1.6);
          }
      }
      if (live || (a && tween < 0.48))
        for (let v of targets) {
          let q = spot(v);
          let x = p.x - 11,
            y = p.y - 32;
          if (live) dash(() => line(x, y, q.x, q.y, '#ba592fb8', 2.75), [5, 7]);
          else if (tween >= 0.19) {
            let t = clamp((tween - 0.19) / 0.25, 0, 1);
            line(x, y, mix(x, q.x, t), mix(y, q.y, t), '#de7c44b8', 4);
            oval(mix(x, q.x, t), mix(y, q.y, t), 7, 7, gold, ink, 1.6);
          }
        }
      for (let v of herd) {
        let q = coord(v),
          hit = dst(v).hp < v.hp;
        if (v.col === 6 || ended || (a && tween >= 1.12 && dst(v).col === 6)) continue;
        if (live) {
          if (v === b) oval(q.x, q.y, 34, 32, '#fff6d399', pine, 3.8);
          else if (mount && carries(mount, v, jumps))
            dash(() => oval(q.x, q.y, 33, 31, null, pine, 3), [7, 4]);
          if (targets.includes(v)) {
            if (point == null) mark(q.x, q.y, v, salmon);
            else {
              mark(q.x, q.y, null, red);
              box(q.x - 20, q.y - 55, 40, 23, 8, red, cream, 1.4);
              txt(q.x, q.y - 43, '×2', 17, paper);
            }
          }
        }
        if (a && tween > 0.49 && !dst(v).hp) continue;
        scarab(
          q.x,
          q.y,
          tween > 0.48 ? dst(v) : v,
          1.02 + 0.018 * Math.sin(motion + v.id),
          m > 0 && m < 1 ? motion * 5 : 0,
          hit && tween > 0.4,
        );
        if (!a) {
          let dx = q.x - (v.pace === 2 ? 9 : 0),
            Y = q.y + 39;
          arrow(dx, Y, 0, v.pace === 2 ? red : soft, 0.61);
          if (v.pace === 2) arrow(dx + 17, Y, 0, red, 0.61);
        }
      }
      if (!caught && !ended && (!a || tween < 1.12)) {
        let q = coord(b),
          old = change ? spot(mount) : q;
        let t = a ? clamp(tween / 0.2, 0, 1) : 1;
        barrel(
          mix(old.x, q.x, t) - 6,
          mix(old.y, q.y, t) - 32 - Math.sin(t * Math.PI) * 20,
          0.91,
          Math.max(0, 1 - Math.abs(tween - 0.23) * 13) * 7,
        );
        if (live && change) {
          box(old.x - 13, old.y - 45, 26, 25, 9, cream, pine, 1.8);
          txt(old.x, old.y - 31, '↶', 22, pine);
        }
        if (live && guide) shine(q.x + 20, q.y - 43, 0.9);
      }
      if (a?.gate && tween < 1.12) {
        let q = spot(a.survivors.find((v) => v.col === 6));
        mine(q.x, q.y + 13, 0.84);
      }
      if (escort) {
        let v = active(protect);
        if (v && !ended && (!a || !a.broken || a.t < 0.45) && (!a || a.t < 1.12)) {
          let pos = coord(v);
          bellBadge(pos.x + 17, pos.y - 31, 1);
        }
      }
      const lowY = 454;
      if (shopping) {
        for (let i = 0; i < 2; i++) {
          let x = 10 + 261 * i,
            col = i ? red : pine;
          box(
            x,
            425,
            246,
            58,
            13,
            reserve[i] ? (i ? '#ffe4c8' : '#e0edcf') : '#eddfc6',
            reserve[i] ? col : sand,
            2,
          );
          txt(x + 90, 455, t(i ? 'buyBrake' : 'buyJump'), 22, reserve[i] ? col : soft, 137);
          for (let j = 0; j < stock; j++) {
            let X = x + 190 + 30 * j;
            oval(X, 454, 13, 13, j < reserve[i] ? gold : cream, soft, 1.7);
            if (j < reserve[i]) {
              if (i) {
                line(X - 4, 449, X - 4, 459, ink, 3.7);
                line(X + 4, 449, X + 4, 459, ink, 3.7);
              } else arrow(X, 454, 0.15, pine, 0.63);
            } else line(X - 5, 454, X + 5, 454, soft, 2);
          }
        }
      } else {
        for (let i of [0, 1]) {
          let x = 14 + 380 * i;
          box(
            x,
            425,
            118,
            58,
            16,
            !i && !history.length && gear === -1 ? '#f2e8ce' : '#fff9e9',
            i ? soft : sand,
            1.8,
          );
          txt(
            x + 59,
            455,
            (i ? '✧ ' : '↶ ') + t(i ? 'hintBtn' : !history.length && gear !== -1 ? 'repack' : 'undo'),
            20,
            i ? ink : history.length ? pine : soft,
            105,
          );
        }

        path('M148 462q16 -35 34 -8', null, pine, 2.8);
        arrow(181, 456, 0.75, pine, 0.58);
        txt(208, lowY, '×' + jumps, 22, pine);
        mine(260, 455, 0.82);
        txt(299, lowY, '×1', 21, ink);
        tower(350, 453, 0.52);
      }
      bar(
        escort ? '★ ' + tally + '/' + par : '⚑ ' + (wave + 1) + ' / ' + kit.length,
        herd.length + ' → 1',
        message(),
      );
      if (phase === 'live') {
        let options = available(),
          position = options.indexOf(b) + 1,
          loc = (v) => 'ABC'[v.lane] + (v.col + 1);
        let armed = focused !== null || chosen !== (rider ?? initial);
        put(
          'stay',
          caught
            ? '—'
            : shopping
              ? '✓'
              : change && live
                ? loc(mount) + '→' + loc(b) + ' ↶'
                : armed && live
                  ? loc(b) + ' ↶'
                  : loc(b) + '  ·  ' + position + '/' + options.length,
        );
        el('stay').classList.toggle('armed', armed && live && !shopping);
        el('stay').toggleAttribute('disabled', !armed || !live || shopping);
        const locked = !live || shopping || options.length < 2;
        el('previousMount').toggleAttribute('disabled', locked);
        el('nextMount').toggleAttribute('disabled', locked);
        if (live && !shopping) {
          let top = p.y - 63;
          box(p.x - 18, top - 11, 36, 22, 9, pine, cream, 1.5);
          txt(p.x, top, loc(b), 16, paper, 32);
        }
      }
      if (phase === 'live') {
        put(
          'act',
          shopping
            ? t('buyJump') + ' ×' + reserve[0]
            : t(caught ? 'retry' : !targets.length ? 'step' : 'fire'),
        );
        put(
          'act2',
          shopping ? t('buyBrake') + ' ×' + reserve[1] : caught ? t('undo') : t('brake') + ' ×' + brakes,
        );
        el('act').toggleAttribute('disabled', shopping && !reserve[0]);
        el('act2').toggleAttribute('disabled', shopping ? !reserve[1] : !caught && !brakes);
        el('act').classList.toggle('hinted', !!guide && !guide.hold);
        el('act2').classList.toggle('hinted', !!guide && guide.hold);
      }
    }
    function action(i, h) {
      if (!h || during) return;
      if (shopping) {
        claim(i);
        return;
      }
      if (caught) {
        if (i) undo();
        else {
          while (history.length) undo();
        }
        return;
      }
      shoot(i === 1);
    }
    return {
      draw,
      update,
      actions: ['fire', 'brake'],
      turns: true,
      advice: true,
      action,
      down(x, y, id) {
        if (shopping && y > 419) claim(Number(x >= 264));
        else if (y > 415 && x < 147) undo();
        else if (y > 415 && x > 375) advise();
        else {
          let best = 54,
            pick = null;
          for (let b of herd) {
            let p = spot(b),
              r = dist(x, y, p.x, p.y);
            if (r < best) {
              best = r;
              pick = b;
            }
          }
          if (pick) {
            select(pick.id);
            if (!during && !caught && !shopping && chosen === pick.id) aimHand = id;
          }
        }
      },
      up(x, y, id) {
        if (aimHand !== id || during || caught || shopping) return;
        aimHand = null;
        const targets = focusOptions(herd, active(chosen));
        for (const i of targets) {
          const p = spot(active(i));
          if (dist(x,y,p.x,p.y) <= 36) {
            focused = i;
            guide = null;
            return;
          }
        }
      },
      cancel() { aimHand = null; },
      key(k, h) {
        if (!h || during) return;
        if (['KeyH'].includes(k)) advise();
        if (k === 'KeyZ') undo();
        if (k === 'KeyC') cancelSwap();
        if (k === 'KeyF' && !caught && !shopping) {
          const targets = focusOptions(herd,active(chosen));
          focused = targets[targets.indexOf(focused) + 1] ?? null;
          guide = null;
        }
        if (k === 'Space' || k === 'Enter') action(0, true);
        if (k === 'KeyB') action(1, true);
        if (['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'KeyA', 'KeyD'].includes(k)) {
          let vs = available(),
            i = vs.findIndex((b) => b.id === chosen);
          select(
            vs[(i + vs.length + (['ArrowLeft', 'ArrowUp', 'KeyA'].includes(k) ? -1 : 1)) % vs.length].id,
          );
        }
      },
      threeStars: () => escort ? I.t(ID + '.guardGoal', { n: par }) : t('threeStars'),
      summary() {
        return (
          (escort
            ? t('shots') + ' ' + tally + ' / ' + par
            : t('rounds') + ' ' + saved + ' / ' + kit.length + '　' + t('shots') + ' ' + tally) +
          '\n' +
          t('undo') +
          ' ' +
          undos +
          '　' +
          t('hintBtn') +
          ' ' +
          hints
        );
      },
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
