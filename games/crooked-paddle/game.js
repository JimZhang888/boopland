(() => {
  'use strict';
  const ID = 'crooked-paddle',
    W = 460,
    H = 544,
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
    lastSlot = free + 2;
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
  const { book, store } = ledger;
  let persist = ledger.persistent;
  const runKey = (slot) => ID + '.series.' + slot;
  let checkedAt = 0,
    writeRun;
  function readRun(slot) {
    try {
      const raw = store?.getItem(runKey(slot));
      if (!raw || raw.length > 48000) return null;
      const run = JSON.parse(raw);
      return validateRun(run, slot) ? run : null;
    } catch {
      return null;
    }
  }
  function checkpoint() {
    if (phase !== 'live' || stage <= free || !game) return;
    checkedAt = now;
    try {
      persist = writeRun(JSON.stringify(game.snapshot()));
    } catch {
      persist = false;
    }
  }
  function offer(slot) {
    const packet = readRun(slot);
    if (!packet) {
      boot(slot);
      return;
    }
    boot(slot, true, packet);
  }
  function removeRun() {
    if (stage <= free) return;
    if (!writeRun(null)) persist = false;
  }

  function save() {
    persist = ledger.save(!tour);
    // A marathon banks its score after each board without opening a result dialog.
    if (phase === 'live' && stage === free + 2) refreshRecord();
  }
  function put(id, value) {
    let e = el(id);
    if (e.textContent !== value) e.textContent = value;
  }
  function bar(a, b, tip) {
    if (tour && phase === 'ready') tip = stage > free ? 'relayTip' : 'intro';
    if (readyTime > 0 && phase === 'live' && !dialog) tip = 'prepare';
    if (phase === 'ending' || phase === 'done')
      tip = stage === free + 2 ? 'runEnd' : outcome.stars ? 'won' : 'lost';
    put('dots', a);
    put('stat', outcome ? String(outcome.points) : b);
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
    removeRun();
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
    if (intro && !tour) {
      let has = !!(readRun(33) || readRun(34));
      put('relay', t(has ? 'saved' : 'relay'));
      el('relay').classList.toggle('available', has);
    }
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
      stage > free
        ? t('relay') + ' ' + (stage === free + 1 ? '×3' : '∞')
        : tour
          ? '✦ ' + (stage === free ? '∞' : tour + ' / ' + cards)
          : '▦ ' + String(stage + 1).padStart(2, '0') + ' / ' + stages,
    );
    const picker = el('levels');
    picker.title = t(stage > free ? 'relay' : tour ? 'cup' : 'choose');
    picker.setAttribute('aria-label', picker.title + ' ' + picker.textContent);
    put('statusName', t(stage > free ? 'statusVariant' : 'statusPrimary'));
    refreshRecord();
    el('actions').hidden = !intro && !list.length;
  }
  function boot(level, auto = false, packet = null) {
    if (level !== stage) checkpoint();
    if (packet) shuffle = packet.seed;
    checkedAt = 0;
    if (level > free && (!auto || packet)) writeRun = ledger.track(runKey(level));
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
    if (packet) game.restore(packet);
    closeModal(false);
    buttons();
    resize();
    if (packet) show('pause');
    else if (auto) checkpoint();
  }
  function show(kind) {
    if (phase === 'ending') return;
    ledger.refresh();
    checkpoint();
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
    put(
      'caption',
      t(kind === 'end' ? (stage === free + 2 ? 'runEnd' : outcome.stars ? 'won' : 'lost') : kind),
    );
    if (kind === 'help' || kind === 'pause') {
      box.textContent =
        kind === 'help'
          ? (stage > free
              ? t('relay') + ' · ' + t('relayRules') + '\n' + t('riskRules') + '\n\n'
              : tour
                ? t('cup') + ' · ' + t('rules') + '\n\n'
                : '') +
            t('guide') + '\n\n' + t('flip') + ' (F) · ' + t('flipTip') +
            '\n\n' +
            t('detail') +
            (game.advice ? '\n\n' + t('advice') : '')
          : t('title') + '　' + el('levels').textContent;
      btn(phase === 'ready' ? 'close' : 'resume', closeModal, true);
      if (
        kind === 'pause' &&
        stage > free &&
        phase === 'live' &&
        persist &&
        !window.BooplandFeed?.saveNote &&
        readRun(stage)
      )
        box.append(document.createTextNode('\n' + t('banked')));
      if (phase !== 'ready') btn('retry', () => boot(stage, true));
      btn(stage > free ? 'relay' : tour ? 'cup' : 'choose', () =>
        show(stage > free ? 'relay' : tour ? 'cup' : 'choose'),
      );
    } else if (kind === 'relay') {
      box.textContent = t('relayRules') + '\n\n' + t('riskRules');
      for (let i of [1, 2]) {
        let level = free + i,
          keep = readRun(level);
        btn(i === 1 ? 'triple' : 'endless', () => offer(level), i === 1);
        let b = ops.lastElementChild;
        if (keep)
          b.textContent =
            t('resume') +
            ' ' +
            b.textContent +
            ' · ' +
            (keep.round + 1) +
            '/' +
            (i === 1 ? 3 : '∞') +
            ' · ' +
            keep.points;
        else b.textContent += ' · ' + t('best') + ' ' + (book.best[level] || '—');
      }
      btn('choose', () => show('choose'));
      btn('close', () => (phase === 'done' ? show('end') : closeModal()));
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
      if (lastSlot > free) btn('relay', () => show('relay'));
      btn('close', () => (phase === 'done' ? show('end') : closeModal()));
    } else {
      refreshRecord();
      BooplandResult.show(box, t, {
        outcome,
        best: book.best[stage],
        previous,
        summary: game.summary(),
        medals: book.medals,
        range: stage > free ? null : [tour ? stages : 0, tour ? free + 1 : stages],
        target: game.threeStars(),
      });
      if (outcome.stars && stage < (tour ? free - 1 : stages - 1)) btn('next', () => boot(stage + 1), true);
      if (outcome.stars && stage === stages - 1) btn('cup', () => show('cup'), true);
      btn(
        'retry',
        () => boot(stage, true),
        stage > free || !outcome.stars || stage === (tour ? free - 1 : stages - 1),
      );
      if (stage === free || stage === free + 2) btn('again', () => boot(stage), true);
      btn(stage > free ? 'relay' : tour ? 'cup' : 'choose', () =>
        show(stage > free ? 'relay' : tour ? 'cup' : 'choose'),
      );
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
  let compactPanel = false;
  function resize() {
    compactPanel = el('actions').clientWidth < 224;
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
    if (phase === 'live' && stage > free && now - checkedAt >= 1) checkpoint();
    if (phase === 'live' || phase === 'ending') request();
  }
  function begin() {
    boot(stage, true);
  }
  el('riskButton').onclick = () => {
    if (phase === 'live' && !dialog) {
      game.toggleWager();
      paint(0);
      checkpoint();
    }
  };
  el('flip').onclick = () => {
    if (dialog || phase !== 'live') return;
    game.key('KeyF', true);
    paint(0);
    checkpoint();
  };
  el('go').onclick = begin;
  if (lastSlot > free) el('relay').onclick = () => show('relay');
  el('special').onclick = () => show(tour ? 'choose' : 'cup');
  el('levels').onclick = () => show(stage > free ? 'relay' : tour ? 'cup' : 'choose');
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
        'KeyF',
        'KeyZ',
        'KeyH',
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

  // G = gold, L/R = wedge, S = spring, P = gum, H = armored, X = firecracker.
  // A tilde marks a sliding rail. One-character seeds at the right are starting slots.
  const boards = [
    ['...G..G/.aa.aa./..LR...', 'L..'],
    ['G.....G/a.a.a.a/.LR.RL./...L...', '...'],
    ['.G...G./a.aaa.a/...G.../.LS.SR.', '..R'],
    ['G..a..G/a.aSa.a/.a...a./S..L..S', '.S.'],
    ['..G.G../aG...Ga/.aL.Ra./.P...P.', '..R'],
    ['a.GGG.a/.a.a.a./L.P.H.R/..L.R..', '.P.'],
    ['G..G..G/Ha...aH/.HS.SH./..L.R..', 'L..'],
    ['G.a.a.G/.HHPHH./G..S..G/.L.a.R.', '..R'],
    ['G..G..G/aaHaHaa/..X.X../.LPSPR.', '...'],
    ['.HG.GH./.X.H.X./G..G..G/.PS.SP./.L...R.', '..R'],
    ['~.G...G./a.aPa.a/.LHRHL./S.....S', 'L..'],
    ['...G.../~.HaGaH./G.aLa.G/~.SP.PS./a.aRa.a', '..R'],
    ['G.G.G.G/H.S.S.H/.XHaHX./a.LPR.a/.a...a.', '...'],
    ['~.GHaHG./a.P.S.a/~..GXG../.La.aR./H..P..H', '.P.'],
    ['..G.G../.HaSaH./Ga.X.aG/.aHaHa./P..L..P', 'L.R'],
    ['G..G..G/HH...HH/.S.G.S./.P.H.P./~.LR.SL.', '...'],
    ['~..GaG../Ha.P.aH/G.L.R.G/.XHHHX./..SaS..', '..R'],
    ['.G.H.G./.a.X.a./..GaG../~.HS.SH./a..P..a/L.....R', 'L..'],
    ['..G.G../~.PL.HS./G.HXH.G/~.SH.RP./.a.G.a./..L.R..', '.S.'],
    ['G..G..G/.HH.HH./L.XGX.R/H.S.S.H/~.Pa.aP./...G...', 'L..'],
    ['~.GPGPG./.H.S.H./G.aXa.G/.PS.SR./H.H.H.H/.L...R.', '...'],
    ['G.G.G.G/H.HXH.H/~.S.P.S./.aHaHa./.L.G.R./S.....S', 'L.R'],
    ['..G.G../~.GaHaG./.H.X.H./.SLPRS./~.a.G.a./R..H..L', '.P.'],
    ['G..G..G/HX.a.XH/~.SG.GS./.HHRHH./G.P.P.G/.SL.RS.', '...'],
    ['G.a.a.G/.R.H.L./a..G..a/.P.S.P.', 'L..'],
    ['.aGaGa./~.S.L.R./.aHXHa./.P.G.P.', '...'],
    ['GHH.HHG/.XPSPX./~..G.G../.HL.RH./S..a..S', '..R'],
    ['~.G.S.G./.HaRaH./Ga.X.aG/~.HPLPH./L.....R', '...'],
    ['G.aGa.G/.H.X.H./~.GS.SG./.RHaHL./P..S..P', 'L..'],
    ['G.P.P.G/HHaGaHH/~.XSSSX./.L.G.R./H..P..H', '...'],
    ['~.GLGRG./.aXaXa./H..G..H/.PSHSP./~.G.a.G./L.....R', '...'],
    ['G.HGH.G/~.LXSXR./.GHaHG./P.HSH.P/~.S.G.S./L..H..R', '...'],
  ];
  function pattern(slot, roll) {
    const rng = seed(roll);
    let [layout, load] = boards[slot === 32 ? 15 + Math.floor(17 * rng()) : slot];
    let rows = layout.split('/');
    let list = [];
    for (const [row, raw] of rows.entries()) {
      const moving = raw.startsWith('~'),
        line = raw.replace('~', '');
      for (let i = 0; i < 7; i++) {
        let type = line[i];
        if (type === '.') continue;
        if (slot === 32 && 'LRSPa'.includes(type)) type = 'LRSPa'[Math.floor(rng() * 5)];
        let x = 230 + 60 * ((slot === 32 ? -1 : 1) * (i - 3));
        list.push({
          row,
          x,
          start: x,
          y: 60 + row * 36,
          moving,
          type,
          hp: type === 'H' ? 2 : 1,
          w: 56,
          h: 30,
          flash: 0,
        });
      }
    }
    return { list, slots: [...load.trim()].map((t) => (t === '.' ? null : t)) };
  }
  const diskRadius = 9,
    rim = 16,
    paddleY = 455;
  function catchZone(x) {
    return x <= -29 ? 0 : x >= 29 ? 2 : 1;
  }
  function aimAngle(dx, dy) {
    return clamp(Math.atan2(dx, Math.max(1, dy)), -1.09, 1.09);
  }
  // The ball's center selects the slot before the surface is sampled.
  // A seam belongs to the wing. Contacts resolve only during downward travel.
  const wedge = kind => kind === 'L' || kind === 'R';
  function contact(slots, x) {
    const i = catchZone(x),
      kind = slots[i],
      local = clamp(x - 58 * (i - 1), -29, 29);
    let side = kind === 'L' ? 1 : kind === 'R' ? -1 : 0;
    let top = !kind ? 0 : side ? 14 - side * local * 0.42 : 23;
    return {
      i,
      kind,
      y: paddleY - top,
      angle: side ? side * 0.79 : clamp(x / (kind ? 84 : 54), -1, 1) * 1.04,
    };
  }
  // Follow the same wall, pickup and paddle constraints as live play. Only a
  // change of player input or an intervening brick can change the projection.
  function paddleSides(slots, narrow = false) {
    const bare = narrow ? 39 : 55;
    return [slots[0] ? 88 : bare, slots[2] ? 88 : bare];
  }
  function glide(slots, narrow) {
    let mass = Number(!!slots[0]) + Number(!!slots[1]) + Number(!!slots[2]);
    return (655 - 58 * mass) * (narrow ? 1.18 : 1);
  }
  function attach(v, x, slots, limit, narrow) {
    let p = v.x - x,
      [left, right] = paddleSides(slots, narrow);
    if (p < -left - 16 || p > right + 16) return -2;
    let i = catchZone(p);
    if (slots[i] || slots.filter(Boolean).length >= limit) return -1;
    let kind = v.type;
    if (kind === 'L' || kind === 'R') kind = i === 0 ? 'L' : i === 2 ? 'R' : kind;
    slots[i] = kind;
    return i;
  }
  function projection(
    px,
    slots,
    ball,
    goal = px,
    loose = [],
    limit = 3,
    narrow = false,
    dir = 0,
    assist = 0,
    uses = 0,
  ) {
    if (!Number.isFinite(ball.vy) || ball.vy <= 0) return null;
    let x = ball.x,
      y = ball.y,
      vx = ball.vx,
      path = [],
      result;
    let held = slots.slice(),
      drops = loose.map((v) => ({ x: v.x, y: v.y, type: v.type, vy: v.vy })),
      [l, r] = paddleSides(held, narrow);
    let velocity = glide(held, narrow);
    for (let i = 0; i < 510 && y <= paddleY + diskRadius + 3; i++) {
      let step = 1 / 120;
      if (assist > 0) {
        assist -= step;
        step *= 0.38;
      }
      let travel = velocity * step;
      px = clamp(px + (dir ? dir * travel : clamp(goal - px, -travel, travel)), rim + l, W - rim - r);
      x += vx * step;
      y += ball.vy * step;
      if (x < rim + diskRadius || x > W - rim - diskRadius) {
        x = clamp(x, rim + diskRadius, W - rim - diskRadius);
        vx = -vx;
        path.push({ x, y });
      }
      for (let v of drops)
        if (!v.used) {
          v.y += v.vy * step;
          if (v.y >= paddleY - 6) {
            v.used = true;
            if (attach(v, px, held, limit, narrow) >= 0) {
              [l, r] = paddleSides(held, narrow);
              px = clamp(px, rim + l, W - rim - r);
              velocity = glide(held, narrow);
              if (!uses) assist = 0.34;
            }
          }
        }
      if (y + diskRadius < paddleY - 28) continue;
      let d = x - px,
        h = contact(held, d);
      let inside = d >= -l - 5 && d <= r + 5 && y + diskRadius >= h.y && y <= paddleY + diskRadius + 3;
      if (inside || !result || Math.abs(y - paddleY + diskRadius) < Math.abs(result.y - paddleY + diskRadius))
        result = { x, y, h, inside, px, path: path.slice() };
      if (inside) break;
    }
    return result;
  }
  function drawLanding(ball, point) {
    if (!point) return;
    const { x, h, inside, px, path: turns } = point,
      paint = inside ? pine : salmon;
    let X = ball.x,
      Y = ball.y;
    dash(() => {
      for (let node of turns) {
        line(X, Y, node.x, node.y, paint + '87', 1.75);
        X = node.x;
        Y = node.y;
      }
      line(X, Y, x, point.y, paint + '87', 1.75);
    }, [3, 7]);
    for (let node of turns) oval(node.x, node.y, 4, 4, cream, paint, 1.8);
    if (inside) {
      let y = h.y - diskRadius;
      oval(x, y, 9, 9, '#ffedb37a', paint, 2.1);
      if (h.kind === 'P') {
        gum(x, y - 25, 0.78);
      } else {
        let a = h.angle,
          endX = x + 60 * Math.sin(a),
          endY = y - 60 * Math.cos(a);
        if (endX < 25 || endX > 435) {
          let side = endX < 25 ? 25 : 435,
            midY = mix(y, endY, (side - x) / (endX - x));
          line(x, y, side, midY, paint, 2.2);
          endX = side * 2 - endX;
          line(side, midY, endX, endY, paint, 2.2);
          a = -a;
        } else dash(() => line(x, y, endX, endY, paint, 2.3), [6, 4]);
        arrow(endX, endY, a - Math.PI / 2, paint, 0.62);
      }
      arrow(x, 491, -Math.PI / 2, paint, 0.71);
    } else {
      arrow(x, 491, -Math.PI / 2, paint, 0.8);
      let s = x < px ? -1 : 1;
      for (let k of [0, 1]) arrow(x - s * (22 + k * 15), 491, s < 0 ? Math.PI : 0, paint, 0.62);
    }
  }
  function leagueLayout(index, seedValue) {
    const pool = Array.from({ length: 24 }, (_, i) => 8 + i),
      rng = seed(seedValue + Math.floor(index / 24) * 7213);
    let chosen;
    for (let i = 0; i <= index % 24; i++) {
      let candidates = index < 24 && i < 3 ? 14 - i : pool.length;
      chosen = pool.splice(Math.floor(rng() * candidates), 1)[0];
    }
    return chosen;
  }

  function tile(x, y, type, z = 1, tier = 1, flash = false, row = 0) {
    const palette = {
      a: [
        ['#bcdbb6', '#79a678'],
        ['#f6d9ac', '#db9f6e'],
        ['#b0d8d3', '#6eaeac'],
      ][row % 3],
      L: ['#ffc790', '#df7747'],
      R: ['#ffc790', '#df7747'],
      S: ['#bde6f0', '#6da6c6'],
      P: ['#f9cfc5', '#e79083'],
      G: ['#ffe18b', '#eda846'],
      H: ['#cfced6', '#a794ac'],
      X: ['#f9ae8a', '#de6559'],
    };
    group(
      x,
      y,
      () => {
        const [a, b] = flash ? [paper, cream] : palette[type];
        box(-28, -14, 56, 30, 6, '#987252', ink, 1.6);
        box(-28, -15, 56, 27, 6, tint(a, b, -14, 23), ink, 1.65);
        path('M-22 8H19Q24 8 24 5', null, '#905d323d', 1.6);
        path('M-23 -8Q-23 -11 -19 -11L-4 -11', null, '#fff8d9cc', 2.2);
        for (let i of [-1, 1]) line(i * 22, 5, i * 24, 2, '#fff8d952', 1.1);
        if (type === 'G') {
          jewel(0, -1, 12, cream);
          for (let i of [-1, 1]) {
            diamond(i * 17, -2, 4, '#fffde0');
            dot(i * 21, 4, 1.3, cream);
          }
        } else if (type === 'H') {
          for (let i of [-18, 18]) dot(i, -1, 2, soft);
          if (tier > 1) path('M-10 -7L0 -10 10 -7Q10 3 0 8Q-10 4 -10 -7Z', '#efe0cc', ink, 1.35);
          else path('M-1 -14L6 -5 -3 -1 4 4 -2 12', null, ink, 1.9);
        } else if (type === 'L' || type === 'R')
          group(
            0,
            -1,
            () => {
              path('M-15 7V-8L15 7Z', cream, ink, 1.45);
            },
            1,
            0,
            type === 'R',
          );
        else if (type === 'S') coil(0, -1, 0.72);
        else if (type === 'P') gum(0, -1, 0.74);
        else if (type === 'X') {
          for (let i = 0; i < 8; i++)
            group(0, -2, () => line(5, 0, i % 2 ? 8 : 11, 0, cream, 2.25), 1, (i * Math.PI) / 4);
          dot(0, -2, 3.2, ink);
        } else {
          path('M-19 3Q-7 1 -2 3T14 3M18 -7h3M10 0h5', null, '#805a3938', 1.15);
          dot(18, -6, 1.5, cream);
        }
      },
      z,
    );
  }
  function coil(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        path('M-15 -11H15M-15 10H15', null, ink, 3);
        path('M-11 9L10 4 -10 -2 10 -8H-9', null, ink, 4);
        path('M-11 9L10 4 -10 -2 10 -8H-9', null, paper, 1.8);
      },
      z,
    );
  }
  function gum(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        path('M-12 7C-12 -2 -5 -3 -5 -11Q-2 -14 7 -5C14 1 14 10 5 11Q-12 13 -12 7Z', '#ffe3cc', red, 1.65);
        line(-6, 1, -3, -3, paper, 2.5);
        oval(-1, 5, 2, 2.4, salmon, null);
      },
      z,
    );
  }
  function fitting(x, y, type, z = 1, angle = 0) {
    group(
      x,
      y,
      () => {
        if (type === 'L' || type === 'R')
          group(
            0,
            0,
            () => {
              path(
                'M-29 0L-29 -24Q-29 -28 -26 -27L27 -3Q30 -1 26 0Z',
                tint('#ffce8c', '#e68044', -24, 25),
                ink,
                1.8,
              );
              path('M-24 -21L6 -8M-24 -18V-9', null, cream, 2);
              dot(-18, -6, 2.3, soft);
              line(-11, -5, -4, -5, soft, 1.2);
            },
            1,
            0,
            type === 'R',
          );
        if (type === 'S') {
          box(-24, -21, 48, 21, 5, '#abd5dc', ink, 1.6);
          coil(0, -10, 0.87);
          box(-28, -24, 56, 5, 2, '#6caec1', ink, 1.3);
        }
        if (type === 'P') {
          path(
            'M-26 0Q-29 -17 -21 -21C-15 -26 -11 -16 -4 -21Q2 -25 9 -20C20 -11 26 -33 27 -9V0Z',
            tint('#ffd1b8', '#e98778', -23, 21),
            ink,
            1.7,
          );
          gum(0, -10, 0.77);
          dot(-18, -16, 2.2, paper);
          dot(17, -8, 1.8, cream);
        }
      },
      z,
      angle,
    );
  }
  function racquet(x, y, slots, z = 1, hot = -1, aim = false, angle = 0, narrow = false) {
    group(
      x,
      y,
      () => {
        let [w, u] = paddleSides(slots, narrow);
        shadow((u - w) / 2, 29, (u + w) * 0.55, 6.8);
        box(
          -w,
          0,
          w + u,
          21,
          10,
          narrow ? tint('#f9c978', '#ce7249', 2, 21) : tint('#a6c695', '#488872', 2, 21),
          ink,
          2.2,
        );
        line(-w + 10, 5, u - 9, 5, '#f7f5c9', 2.1);
        for (let i of [-1, 1]) line(i * 29, 3, i * 29, 17, '#507457', 1.2);
        for (let i of [0, 1, 2]) {
          let xx = 58 * (i - 1);
          if (slots[i]) fitting(xx, 0, slots[i]);
          if (aim && i === hot) {
            dash(() => box(xx - 29, -33, 58, 57, 9, '#ffefa72c', red, 2.25), [6, 4]);
            arrow(xx, -47, -1.57, red, 0.8);
          }
        }
        for (let i of [-1, 1]) dot(i > 0 ? u - 10 : -w + 10, 11, 3, cream);
        paws(0, 11, 0.79, '#fbe5a2');
      },
      z,
      angle,
    );
  }
  function ballArt(x, y, z = 1, hot = false) {
    group(
      x,
      y,
      () => {
        oval(0, 0, 9, 9, tint(hot ? '#cdfaff' : '#ffe69d', hot ? '#61aacd' : '#ed9d30', -8, 16), ink, 1.75);
        line(-4, -3, -1, -6, paper, 2.6);
        dot(3.7, 4.3, 1.75, hot ? cream : '#dc7f39');
      },
      z,
    );
  }
  function saveRun(points, rounds) {
    book.best[stage] = Math.max(book.best[stage] || 0, points);
    book.medals[stage] = Math.max(book.medals[stage] || 0, Math.min(3, rounds));
    save();
  }
  // Only the two league slots are resumable. Boards are reconstructed from their
  // seed and round. Projectile contacts refer to brick indices, not shared objects.
  function validateRun(s, slot) {
    if (!s || s.version !== 1 || s.slot !== slot || ![33, 34].includes(slot)) return false;
    const number = (v, min, max) => Number.isFinite(v) && v >= min && v <= max;
    const whole = (v, min, max) => Number.isSafeInteger(v) && number(v, min, max);
    const part = (v) => ['L', 'R', 'P', 'S'].includes(v);
    if (!whole(s.seed, 0, 999999) || !whole(s.round, 0, slot === 33 ? 2 : 1e5) || s.completed !== s.round)
      return false;
    if (!['shop', 'fly', 'aim', 'throw'].includes(s.mode) || !['aim', 'fly'].includes(s.savedMode))
      return false;
    if (!whole(s.hp, 1, 3) || !whole(s.focus, 0, 3) || !whole(s.repairSlot, 0, 2) || !whole(s.reward, 0, 2))
      return false;
    if (!Array.isArray(s.slots) || s.slots.length !== 3 || !s.slots.every((v) => v === null || part(v)))
      return false;
    if (
      !whole(s.choice, -1, 2) ||
      (s.choice === -1 && s.slots.some(Boolean)) ||
      (s.choice >= 0 && !s.slots[s.choice])
    )
      return false;
    if (s.mode === 'throw' && (!s.charged || s.choice === -1)) return false;
    if (s.mode === 'shop' && s.round === 0) return false;
    if (['charged', 'narrow', 'wager'].some((k) => typeof s[k] !== 'boolean')) return false;
    if (
      ['points', 'uses', 'caught', 'bounces', 'chain', 'bestChain', 'streak', 'bonuses'].some(
        (k) => !whole(s[k], 0, 1e10),
      )
    )
      return false;
    if (
      !number(s.time, 0, 1e7) ||
      !number(s.flight, 0, 1e7) ||
      !number(s.assist, -1, 1) ||
      !number(s.px, 40, 420) ||
      !number(s.goal, 0, W) ||
      !number(s.targetX, 0, W) ||
      !number(s.targetY, 0, paddleY)
    )
      return false;
    let layout = slot === 33 ? [10, 16, 23][s.round] : leagueLayout(s.round, s.seed);
    let { list } = pattern(layout, s.seed);
    if (
      !Array.isArray(s.blocks) ||
      s.blocks.length !== list.length ||
      !s.blocks.every((v, i) => whole(v, 0, list[i].hp))
    )
      return false;
    if (!list.some((b, i) => b.type === 'G' && s.blocks[i])) return false;
    const projectile = (v) =>
      v &&
      number(v.x, 0, W) &&
      number(v.y, 0, H) &&
      number(v.vx, -700, 700) &&
      number(v.vy, -700, 700) &&
      whole(v.recent, -1, list.length - 1);
    if (!projectile(s.ball) || !whole(s.ball.power, 0, 2)) return false;
    if ((s.mode === 'fly' || (s.mode === 'throw' && s.savedMode === 'fly')) && Math.abs(s.ball.vy) < 50)
      return false;
    if (
      !Array.isArray(s.darts) ||
      s.darts.length > 12 ||
      !s.darts.every((v) => projectile(v) && part(v.type) && whole(v.energy, 1, 2) && number(v.age, 0, 2.4))
    )
      return false;
    if (
      !Array.isArray(s.loose) ||
      s.loose.length > list.length ||
      !s.loose.every(
        (v) =>
          v &&
          number(v.x, 0, W) &&
          number(v.y, 0, H) &&
          number(v.vy, 90, 200) &&
          part(v.type) &&
          number(v.life, 0, 6),
      )
    )
      return false;
    return true;
  }

  function create(lv) {
    const series = stage > 32,
      marathon = stage === 34;
    let round = 0,
      completed = 0,
      bricks = [],
      slots = [],
      target = 0,
      charged = false,
      repairSlot = 1,
      reward = 0;
    let streak = 0,
      narrow = false,
      wager = false,
      bonuses = 0;
    const maxLoad = tour && !series ? 1 : 3;
    let count = 0,
      hp = 3,
      points = 0,
      uses = 0,
      caught = 0,
      bounces = 0,
      chain = 0,
      bestChain = 0;
    let time = 0,
      loose = [],
      trail = [],
      darts = [],
      crumbs = [],
      mode = 'aim',
      savedMode = 'fly',
      press = null,
      drag = null,
      assist = 0,
      tip = '',
      expires = 0;
    let px = 230,
      goal = px,
      startSpeed = 0,
      kick = 0,
      choice = -1,
      flight = 0,
      focus = 0;
    let ball = { x: 230, y: 423, vx: 0, vy: 0, power: 0 },
      targetX = 230,
      targetY = 42,
      offset = 0,
      aiming = false;
    let clearBonus = 0;
    function setup() {
      const layout = series ? (marathon ? leagueLayout(round, shuffle) : [10, 16, 23][round]) : stage;
      const board = pattern(layout, shuffle);
      bricks = board.list;
      if (!round) slots = board.slots;
      target = bricks.filter((b) => b.type === 'G').length;
      startSpeed = series ? 285 + Math.min(65, round * 13) : 242 + lv * 4.45 + (tour ? 12 : 0);
      count = 0;
      chain = 0;
      bounces = 0;
      time = 0;
      narrow = false;
      wager = false;
      charged = false;
      focus = 0;
      loose = [];
      darts = [];
      crumbs = [];
      drag = press = null;
      aiming = false;
      choice = slots.findIndex(Boolean);
      expires = 0;
      goal = 230;
      home();
      if (round) {
        mode = 'shop';
        repairSlot = slots.findIndex((v) => !v);
        if (repairSlot === -1) repairSlot = 1;
        reward = 0;
      }
    }
    function snapshot() {
      if (!series) return null;
      const pack = (o) => ({ ...o, recent: bricks.indexOf(o.recent) });
      return {
        version: 1,
        slot: stage,
        seed: shuffle,
        round,
        completed,
        charged,
        repairSlot,
        reward,
        hp,
        points,
        uses,
        caught,
        bounces,
        chain,
        bestChain,
        focus,
        time,
        flight,
        mode,
        savedMode,
        assist,
        px,
        goal,
        choice,
        targetX,
        targetY,
        streak,
        narrow,
        wager,
        bonuses,
        slots: slots.slice(),
        blocks: bricks.map((b) => b.hp),
        ball: pack(ball),
        darts: darts.map(pack),
        loose: loose.map((v) => ({ ...v })),
      };
    }
    function restore(s) {
      if (!series || s?.seed !== shuffle || !validateRun(s, stage)) return false;
      round = s.round;
      setup();
      ({
        completed,
        charged,
        repairSlot,
        reward,
        hp,
        points,
        uses,
        caught,
        bounces,
        chain,
        bestChain,
        focus,
        time,
        flight,
        mode,
        savedMode,
        assist,
        px,
        goal,
        choice,
        targetX,
        targetY,
        streak,
        narrow,
        wager,
        bonuses,
      } = s);
      slots = s.slots.slice();
      loose = s.loose.map((v) => ({ ...v }));
      const unpack = (o) => ({ ...o, recent: bricks[o.recent] || null });
      ball = unpack(s.ball);
      darts = s.darts.map(unpack);
      count = 0;
      for (let [i, b] of bricks.entries()) {
        b.hp = s.blocks[i];
        if (b.moving) b.x = b.start + Math.sin(time * 1.23) * (b.row % 2 ? -42 : 42);
        if (b.type === 'G' && !b.hp) count++;
      }
      return true;
    }
    function toggleWager() {
      if (mode === 'shop') wager = !wager;
    }
    function bonus() {
      return Math.min(900, 300 + 150 * streak);
    }
    function moveDirection() {
      return (
        Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'))
      );
    }

    function take(i) {
      narrow = wager;
      if (!narrow) streak = 0;
      if (i === 0) {
        if (hp < 3) hp++;
        else points += 200;
      } else {
        slots[repairSlot] = i === 1 ? 'S' : 'P';
        choice = repairSlot;
      }
      home();
      spark(px, paddleY - 26);
    }
    function workshop() {
      for (let i = 0; i < 3; i++) {
        let x = 100 + 130 * i;
        box(
          x - 56,
          302,
          112,
          85,
          17,
          i === reward ? '#f4e3b9' : '#fff7e4',
          i === reward ? pine : sand,
          i === reward ? 2.6 : 1.7,
        );
        if (!i) {
          if (hp < 3) ribbonHeart(x, 330, 17);
          else jewel(x, 331, 15);
        } else fitting(x, 342, i === 1 ? 'S' : 'P');
        txt(x, 365, i ? t(i === 1 ? 'pickSpring' : 'pickGum') : hp < 3 ? '+1' : '+200', 19, ink, 103);
      }
      dash(() => box(px + 58 * (repairSlot - 1) - 29, 419, 58, 62, 8, '#f4ae4335', pine, 2.5), [4, 5]);
      arrow(px + 58 * (repairSlot - 1), 406, Math.PI / 2, pine, 0.75);
    }

    const mass = () => slots.filter(Boolean).length;
    const edges = () => paddleSides(slots, narrow);
    const speed = () => Math.min(414, startSpeed + 5 * bounces);
    const notice = (s, len = 1.6) => {
      tip = s;
      expires = now + len;
    };
    const launch = (a, power = 0) => {
      let v = speed();
      ball.vx = v * Math.sin(a);
      ball.vy = -v * Math.cos(a);
      ball.power = power;
    };
    function home() {
      mode = 'aim';
      offset = 0;
      px = goal = 230;
      ball = { x: px, y: paddleY - (slots[1] ? 25 : 0) - diskRadius - 0.3, vx: 0, vy: 0, power: 0 };
      let opening = bricks.find((b) => b.type === 'G' && b.hp > 0);
      targetX = opening.x;
      targetY = opening.y;
      assist = 0;
      flight = 0;
      trail = [];
    }
    setup();
    function source() {
      return mode === 'aim' ? ball : { x: px + 58 * (choice - 1), y: paddleY - 17 };
    }
    function desired() {
      let src = source();
      return aimAngle(targetX - src.x, src.y - targetY);
    }
    function choose(x, y) {
      if (y > paddleY - 62) return false;
      targetX = clamp(x, rim, W - rim);
      targetY = clamp(y, 23, paddleY - 66);
      return true;
    }
    function shoot() {
      let origin = source(),
        a = desired();
      if (mode === 'aim') {
        mode = 'fly';
        launch(a);
        flight = 0;
      } else if (mode === 'throw' && choice >= 0) {
        darts.push({
          x: origin.x,
          y: origin.y,
          type: slots[choice],
          vx: Math.sin(a) * 630,
          vy: -Math.cos(a) * 630,
          energy: 2,
          age: 0,
        });
        slots[choice] = null;
        charged = false;
        uses++;
        choice = slots.findIndex(Boolean);
        mode = savedMode;
        assist = 0.27;
        notice('sent', 0.85);
      }
      press = null;
      aiming = false;
      drag = null;
    }
    function enter() {
      if (mode === 'throw') {
        mode = savedMode;
        press = null;
        aiming = false;
        return;
      }
      if (!mass() || !charged) {
        notice(mass() ? 'waitCatch' : 'need');
        return;
      }
      savedMode = mode;
      mode = 'throw';
      let live = bricks.filter((b) => b.hp && b.type === 'G');
      let pick = live.sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px))[0];
      targetX = pick.x;
      targetY = pick.y;
      press = null;
      aiming = false;
    }
    function cycle(step = 1) {
      for (let j = 0; j < 3; j++) {
        choice = (choice + step + 3) % 3;
        if (slots[choice]) break;
      }
    }
    function handle(i, h) {
      if (!h) return;
      if (mode === 'shop') {
        if (i === 0) take(reward);
        else repairSlot = (repairSlot + 1) % 3;
        return;
      }
      if (i === 0) {
        if (mode === 'fly') enter();
        else shoot();
      } else if (mode !== 'fly') enter();
      else if (focus >= 3) {
        focus = 0;
        offset = 0;
        px = clamp(px, rim + edges()[0], W - rim - edges()[1]);
        ball.x = px;
        ball.y = paddleY - (slots[1] ? 25 : 0) - diskRadius - 0.3;
        mode = 'aim';
        press = null;
        drag = null;
        trail = [];
        aiming = false;
        chain = 0;
        let pick = bricks.find((b) => b.hp && b.type === 'G');
        if (pick) {
          targetX = pick.x;
          targetY = pick.y;
        }
      } else notice('charge');
    }
    function down(x, y, id) {
      if (mode === 'shop') {
        if (y > 405 && Math.abs(x - px) <= 105) repairSlot = catchZone(x - px);
        else if (y >= 294 && y <= 399) reward = clamp(Math.round((x - 100) / 130), 0, 2);
        return;
      }
      if (mode === 'fly') {
        if (drag !== null) return;
        drag = id;
        goal = x;
      } else if (press === null) {
        if (mode === 'throw' && y > paddleY - 60) {
          let i = catchZone(x - px);
          if (slots[i]) choice = i;
          else cycle();
          return;
        }
        press = id;
        aiming = choose(x, y);
      }
    }
    function move(x, y, id) {
      if (mode === 'fly') {
        if (drag === id) {
          goal = x;
        }
      } else if (press === id && choose(x, y)) aiming = true;
    }
    function up(x, y, id) {
      if (id === drag) drag = null;
      if (id !== press) return;
      press = null;
      if (aiming) {
        if (y < paddleY - 50) shoot();
        else aiming = false;
      }
    }
    function flipWedges() {
      if ((mode !== 'aim' && mode !== 'fly') || !slots.some(wedge)) return;
      if (mode === 'fly') {
        if (!focus) return;
        focus--;
      }
      slots = slots.map(kind => !wedge(kind) ? kind : kind === 'L' ? 'R' : 'L');
      notice('flipTip', 2.5);
    }
    function key(k, h) {
      if (!h) return;
      if (k === 'KeyF') return flipWedges();
      if (mode === 'shop' && k === 'KeyL') {
        toggleWager();
        return;
      }
      if (mode === 'shop' && ['ArrowLeft', 'ArrowRight', 'KeyD', 'KeyA'].includes(k))
        reward = (reward + (k === 'KeyA' || k === 'ArrowLeft' ? 2 : 1)) % 3;
      else if (k === 'Enter' || k === 'Space') handle(0, true);
      else if (k === 'KeyB' || k === 'ArrowDown') handle(1, true);
      else if (mode === 'throw' && (k === 'ArrowUp' || k === 'KeyH')) cycle();
      else if (mode !== 'fly' && ['ArrowLeft', 'ArrowRight', 'KeyD', 'KeyA'].includes(k)) {
        let dir = k === 'ArrowLeft' || k === 'KeyA' ? -1 : 1;
        targetX = clamp(targetX + dir * 15, rim, W - rim);
      }
    }
    function award(b, from) {
      if (!b.hp) return;
      b.hp--;
      b.flash = 0.15;
      if (b.hp > 0) {
        points += 15;
        return;
      }
      spark(b.x, b.y);
      if (b.type === 'G') {
        count++;
        points += 180;
      }
      if (from === 'ball') chain++;
      bestChain = Math.max(bestChain, chain);
      points += 40 + 10 * Math.min(6, chain);
      if ('LRPS'.includes(b.type)) loose.push({ x: b.x, y: b.y, type: b.type, vy: 119 + lv * 1.15, life: 0 });
      if (!reduced.matches)
        for (let i = -1; i < 2; i++)
          crumbs.push({ x: b.x + 9 * i, y: b.y, vx: 84 * i, vy: -68 + 28 * i, life: 0.38, type: b.type });
      if (b.type === 'X')
        for (let v of bricks) {
          if (v.hp && Math.abs(v.x - b.x) < 69 && Math.abs(v.y - b.y) < 39) award(v, from);
        }
    }
    function hitBrick(o, dt, throwing) {
      let x0 = o.x,
        y0 = o.y,
        r = throwing ? 7 : diskRadius;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      if (o.x < rim + r) {
        o.x = rim + r;
        o.vx = Math.abs(o.vx);
      }
      if (o.x > W - rim - r) {
        o.x = W - rim - r;
        o.vx = -Math.abs(o.vx);
      }
      if (o.y < 22 + r) {
        o.y = 22 + r;
        o.vy = Math.abs(o.vy);
        if (throwing) o.energy = 0;
      }
      let candidate = null,
        deep = Infinity;
      for (let b of bricks) {
        if (!b.hp || b === o.recent) continue;
        let dx = Math.abs(o.x - b.x),
          dy = Math.abs(o.y - b.y);
        if (dx > b.w / 2 + r || dy > b.h / 2 + r) continue;
        let gap = Math.hypot(Math.max(0, dx - b.w / 2), Math.max(0, dy - b.h / 2));
        if (gap <= r && gap < deep) {
          candidate = b;
          deep = gap;
        }
      }
      let b = candidate;
      if (o.recent && dist(o.recent.x, o.recent.y, o.x, o.y) > 49) o.recent = null;
      if (!b) return;
      o.recent = b;
      award(b, throwing ? 'throw' : 'ball');
      if (throwing) {
        o.energy--;
        return;
      }
      if (o.power > 0) {
        o.power--;
        return;
      }
      let rx = 28 + r,
        ry = 15 + r;
      let side = Math.abs(x0 - b.x) >= rx - 0.25 && Math.abs(y0 - b.y) < ry - 0.25;
      if (!side && Math.abs(y0 - b.y) < ry - 0.25 && Math.abs(x0 - b.x) < rx - 0.25) {
        let dx = rx - Math.abs(x0 - b.x),
          dy = ry - Math.abs(y0 - b.y);
        side = dx / Math.max(1, Math.abs(o.vx)) < dy / Math.abs(o.vy);
      }
      if (side) {
        let direction = x0 < b.x ? -1 : 1;
        o.x = clamp(b.x + direction * (rx + 0.1), rim + r, W - rim - r);
        o.vx = direction * Math.abs(o.vx);
      } else {
        let direction = y0 < b.y ? -1 : 1;
        o.y = Math.max(22 + r, b.y + direction * (ry + 0.1));
        o.vy = direction * Math.abs(o.vy);
      }
    }
    function grab(v) {
      let i = attach(v, px, slots, maxLoad, narrow);
      if (i === -2) return;
      if (i < 0) {
        notice(tour && !series ? 'limit' : 'busy', 1);
        return;
      }
      let kind = slots[i];
      choice = i;
      px = clamp(px, rim + edges()[0], W - rim - edges()[1]);
      spark(px + 58 * (i - 1), paddleY - 10);
      caught++;
      if (!uses) assist = 0.34;
      notice(kind === 'S' ? 'spring' : kind === 'P' ? 'gum' : 'wedge', 2.1);
    }
    function impact() {
      let d = ball.x - px,
        [l, r] = edges(),
        foot = contact(slots, d);
      if (
        ball.vy <= 0 ||
        ball.y + diskRadius < foot.y ||
        ball.y - diskRadius > paddleY + 3 ||
        d < -l - 5 ||
        d > r + 5
      )
        return;
      bounces++;
      charged = true;
      focus = Math.min(3, focus + 1);
      chain = 0;
      let { i, kind, y, angle } = foot;
      ball.y = y - diskRadius - 0.3;
      if (kind) {
        uses++;
        spark(ball.x, y);
      }
      if (kind === 'P') {
        slots[i] = null;
        choice = slots.findIndex(Boolean);
        mode = 'aim';
        press = null;
        drag = null;
        offset = clamp(d, -50, 50);
        ball.x = px + offset;
        ball.y = paddleY - 11 - (slots[catchZone(offset)] ? 25 : 0);
        let pick = bricks.find((b) => b.hp && b.type === 'G');
        if (pick) {
          targetX = pick.x;
          targetY = pick.y;
        }
        trail = [];
        aiming = false;
      } else {
        if (kind === 'S') notice('pierce', 1.4);
        launch(angle, kind === 'S' ? 2 : 0);
      }
      kick = 0.18;
      flight = 0;
    }
    function update(dt) {
      if (mode === 'shop' || mode === 'throw' || (mode === 'aim' && !darts.length)) return;
      if (assist > 0) {
        assist -= dt;
        dt *= 0.38;
      }
      time += dt;
      kick = Math.max(0, kick - dt);
      let dir = moveDirection();
      let amount = glide(slots, narrow) * dt;
      if (dir && mode === 'fly') goal = px + dir * amount * 1.01;
      let [l, r] = edges();
      px = clamp(px + clamp(goal - px, -amount, amount), rim + l, W - rim - r);
      for (let v of bricks) {
        v.flash = Math.max(0, v.flash - dt);
        if (v.moving) v.x = v.start + Math.sin(time * 1.23) * (v.row % 2 ? -42 : 42);
      }
      for (let v of crumbs) {
        v.x += v.vx * dt;
        v.y += v.vy * dt;
        v.vy += dt * 520;
        v.life -= dt;
      }
      crumbs = crumbs.filter((v) => v.life > 0);
      for (let v of darts) {
        v.age += dt;
        hitBrick(v, dt, true);
      }
      darts = darts.filter((v) => v.energy > 0 && v.age < 2.4);
      if (mode === 'fly') {
        flight += dt;
        if (!reduced.matches && (!trail.length || dist(ball.x, ball.y, trail.at(-1).x, trail.at(-1).y) > 7)) {
          trail.push({ x: ball.x, y: ball.y });
          if (trail.length > 8) trail.shift();
        }
        hitBrick(ball, dt, false);
      }
      for (let v of loose) {
        v.y += v.vy * dt;
        v.life += dt;
        if (v.y >= paddleY - 6) {
          grab(v);
          v.dead = true;
        }
      }
      loose = loose.filter((v) => !v.dead);
      if (count === target) {
        completed++;
        if (narrow) {
          let earned = bonus();
          points += earned;
          bonuses += earned;
          streak++;
        }
        if (series && (marathon || round < 2)) {
          round++;
          points += 320 + Math.max(0, 300 - 10 * bounces);
          if (marathon) saveRun(points, completed);
          setup();
          return;
        }
        clearBonus = 240 * hp + Math.max(0, 460 - 9 * bounces) + Math.min(uses, 6) * 30;
        complete(points + clearBonus, uses && hp === 3 ? 3 : hp >= 2 ? 2 : 1);
        return;
      }
      if (mode === 'fly') {
        impact();
        if (ball.y > paddleY + 52) {
          hp--;
          narrow = false;
          streak = 0;
          spark(ball.x, paddleY + 28, false);
          if (!hp) {
            complete(points, marathon ? Math.min(3, completed) : 0);
            return;
          }
          slots.fill(null);
          choice = -1;
          loose = [];
          darts = [];
          focus = 0;
          charged = false;
          chain = 0;
          drag = press = null;
          aiming = false;
          home();
          notice('miss');
        }
        if (flight > 6.2) {
          focus = 3;
          notice('charged');
        }
      }
    }
    function guide() {
      if (mode === 'shop') return wager ? 'riskTip' : 'shopTip';
      if (mode === 'throw') return 'targetBrick';
      if (now < expires && tip === 'flipTip') return tip;
      if (mode === 'aim') return hp < 3 && now < expires ? 'miss' : lv === 0 && slots[0] === 'L' ? 'first' : 'serveTip';
      if (now < expires) return tip;
      if (narrow && flight < 0.9) return 'fastTip';
      if (loose.length) return 'catch';
      if (mass() && !charged) return 'waitCatch';
      if (mass() && !uses) return 'slotTip';
      if (focus >= 3) return 'charged';
      return 'move';
    }
    function draw() {
      let zoom = phase === 'live' && !reduced.matches ? 1 : 0;
      path('M15 485V35Q15 20 31 20H427Q444 20 444 36V485', null, '#cfaa70', 3);
      path('M11 480V40M449 475V38M30 15Q230 10 429 15', null, '#ebd6ab', 1.3);
      for (let i of [0, 1]) {
        line(i ? 444 : 16, 454, i ? 444 : 16, 478, pine, 5);
        dot(i ? 444 : 16, 455, 4, gold);
      }
      for (let row of new Set(bricks.filter((v) => v.moving && v.hp).map((v) => v.row))) {
        dash(() => line(29, 60 + row * 36, 431, 60 + row * 36, '#a47c575e', 2), [9, 6]);
      }
      for (let v of bricks) if (v.hp) tile(v.x, v.y, v.type, 1, v.hp, v.flash > 0.08, v.row);
      for (let c of crumbs)
        group(
          c.x,
          c.y,
          () => {
            ctx.globalAlpha = c.life * 2.2;
            tile(0, 0, c.type, 0.2);
          },
          1,
          c.life * 19,
        );
      for (let v of loose) {
        dash(() => line(v.x, v.y + 3, v.x, paddleY - 6, '#aa794355', 1.45), [4, 6]);
        fitting(v.x, v.y, v.type, 0.96, zoom * Math.sin(6 * v.life) * 0.06);
        if (v.y < paddleY - 74) arrow(v.x, v.y + 22, Math.PI / 2, pine, 0.58);
      }
      for (let d of darts) {
        speed(d.x - 8, d.y + 4, 0.54, salmon);
        fitting(d.x, d.y + 12, d.type, 0.92, Math.atan2(d.vx, -d.vy));
      }
      let offset = Math.sin((kick / 0.18) * Math.PI) * 5;
      racquet(
        px,
        paddleY + offset,
        slots,
        1,
        choice,
        mode === 'throw',
        0,
        narrow || (mode === 'shop' && wager),
      );
      if (mode === 'aim') slots.forEach((kind, i) => {
        if (wedge(kind)) arrow(px + 58 * (i - 1), paddleY - 43, kind === 'L' ? -0.78 : -2.36, red, 0.79);
      });
      for (let [i, v] of trail.entries()) dot(v.x, v.y, 1 + i * 0.64, ball.power ? '#6ab0c07a' : '#ecaa4777');
      if (mode !== 'shop') ballArt(ball.x, ball.y, 1, ball.power);
      if (mode === 'shop') workshop();
      else if (mode !== 'fly') {
        let src = source(),
          a = desired(),
          vx = Math.sin(a),
          vy = -Math.cos(a),
          color = mode === 'throw' ? red : pine;
        let x = src.x,
          y = src.y;
        let limit = mode === 'throw' ? 2 : 1,
          recent = new Set();
        for (let i = 1; i < 100; i++) {
          x += vx * 7;
          y += vy * 7;
          if (x < rim + 8 || x > W - rim - 8) {
            vx *= -1;
            x = clamp(x, rim + 8, W - rim - 8);
          }
          if (y < 29) break;
          let v = bricks.find(
            (v) => v.hp && !recent.has(v) && Math.abs(x - v.x) < 34 && Math.abs(y - v.y) < 22,
          );
          if (v) {
            recent.add(v);
            limit--;
            box(v.x - 28, v.y - 15, 56, 30, 6, '#fffce332', color, 2.4);
          }
          if (!limit) break;
          if (i % 2 === 0) dot(x, y, 2.45, color);
        }
        arrow(x, y, Math.atan2(vy, vx), color, 0.86);
      } else if (ball.vy > 0 && ball.y > 125 && !bricks.some((b) => b.hp && ball.y <= b.y + 24)) {
        drawLanding(
          ball,
          projection(px, slots, ball, goal, loose, maxLoad, narrow, moveDirection(), assist, uses),
        );
      }
      hearts(46, 520, hp, 3);
      for (let i = 0; i < 3; i++)
        box(178 + i * 36, 511, 31, 16, 5, i < focus ? '#8ab18b' : '#f0e4ca', i < focus ? pine : sand, 1.5);
      jewel(333, 519, 12);
      txt(388, 520, count + ' / ' + target, 22, ink);
      bar(
        series ? round + 1 + '/' + (marathon ? '∞' : 3) : '×' + chain,
        String(points),
        guide(),
      );
      const flip = el('flip');
      flip.hidden = phase !== 'live' || !['aim', 'fly'].includes(mode);
      if (!flip.hidden) {
        const compact = compactPanel && t('flip').length > 5;
        put('flip', (compact ? '⇄' : t('flip')) + (mode === 'fly' ? ' −1' : ''));
        const label = t('flip') + ' (F) · ' + t('flipTip');
        if (flip.title !== label) {
          flip.title = label;
          flip.setAttribute('aria-label', label);
        }
        const disabled = !slots.some(wedge) || (mode === 'fly' && !focus);
        if (disabled !== flip.disabled) flip.disabled = disabled;
      }
      el('riskButton').toggleAttribute('hidden', mode !== 'shop' || phase !== 'live');
      if (mode === 'shop') {
        put('riskButton', (wager ? '✓ ' : '○ ') + t('fast') + '  +' + bonus());
        el('riskButton').setAttribute('aria-pressed', String(wager));
      }
      if (phase === 'live') {
        put(
          'act',
          t(mode === 'shop' ? 'equip' : mode === 'throw' ? 'send' : mode === 'aim' ? 'serve' : 'fling'),
        );
        put(
          'act2',
          mode === 'shop'
            ? t('swapSlot')
            : mode === 'throw'
              ? t('back')
              : mode === 'aim'
                ? t('fling')
                : t('recall') + ' ' + focus + '/3',
        );
        el('act').toggleAttribute('disabled', mode === 'fly' && (!mass() || !charged));
        el('act2').toggleAttribute('disabled', (mode === 'aim' && (!mass() || !charged)) || (mode === 'fly' && focus < 3));
      }
    }
    return {
      draw,
      update,
      snapshot,
      restore,
      toggleWager,
      down,
      move,
      up,
      key,
      advice: true,
      actions: ['serve', 'fling'],
      action: handle,
      cancel() {
        drag = press = null;
        aiming = false;
        goal = px;
      },
      threeStars: () => t(marathon ? 'runGoal' : 'threeStars'),
      summary() {
        return (
          (series
            ? t('cleared') + ' ' + completed + (bonuses ? '　' + t('fast') + ' +' + bonuses : '') + '\n'
            : '') +
          '★ ' +
          count +
          '/' +
          target +
          '　' +
          t('rally') +
          ' ×' +
          bestChain +
          '\n' +
          t('use') +
          ' ×' +
          uses +
          '　' +
          t('received') +
          ' ×' +
          caught +
          (clearBonus ? '　' + t('clearBonus') + ' +' + clearBonus : '')
        );
      },
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
