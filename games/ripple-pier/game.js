(() => {
  'use strict';
  const ID = 'ripple-pier',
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
  let readyTime = 0,
    carry = 0;
  const cards = 6,
    free = stages + cards;
  const tracks = 12,
    lastQuest = free + tracks;
  let quest = 0,
    tour = 0,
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
  const ledger = BooplandResult.openBook(ID, stages, lastQuest, refreshRecord);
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
    if (tour && phase === 'ready') tip = quest > 6 ? 'prime2' : quest ? 'prime' : 'intro';
    if (readyTime > 0 && phase === 'live' && !dialog) tip = 'prepare';
    a = String(a);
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
    el('quest').hidden = !intro;
    put('quest', quest ? t('cup') : t('challenge'));
    el('go').hidden = !intro;
    el('pair').hidden = !intro || !canPair;
    const list = game.actions || [];
    for (let i = 0; i < 2; i++) {
      let id = i ? 'act2' : 'act';
      el(id).disabled = false;
      el(id).hidden = intro || !list[i];
      if (list[i]) put(id, t(list[i]));
    }
    put(
      'levels',
      quest
        ? '◆ ' + quest + ' / ' + tracks
        : tour
          ? '✦ ' + (stage === free ? '∞' : tour + ' / ' + cards)
          : '▦ ' + String(stage + 1).padStart(2, '0') + ' / ' + stages,
    );
    const picker = el('levels');
    picker.title = t(quest ? 'challenge' : tour ? 'cup' : 'choose');
    picker.setAttribute('aria-label', picker.title + ' ' + picker.textContent);
    refreshRecord();
    el('actions').hidden = !intro && !list.length;
  }
  function boot(level, duo = false, auto = false) {
    clearHands();
    readyTime = 0;
    carry = 0;
    stage = level;
    pair = duo;
    phase = auto ? 'live' : 'ready';
    now = 0;
    outcome = null;
    effects.length = 0;
    quest = Math.max(0, stage - free);
    tour = stage >= stages ? stage - stages + 1 : 0;
    if (!auto) {
      shuffle = stage === free ? (Math.random() * 1e6) | 0 : 0;
      if (!duo && !tour && level !== book.level) {
        book.level = level;
        save();
      }
    }
    game = create(
      quest ? ((quest - 1) % 6) + 5 : tour ? Math.min(11, 1 + tour + Math.floor(tour / 2)) : stage,
      pair,
    );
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
          ? (tour
              ? t(quest ? 'challenge' : 'cup') +
                ' · ' +
                t(quest > 6 ? 'expert2' : quest ? 'expert' : 'rules') +
                '\n\n'
              : '') +
            t('guide') +
            '\n\n' +
            t('detail') +
            (game.advice ? '\n\n' + t('advice') : '')
          : t('title') + '　' + el('levels').textContent;
      if (kind === 'help' && !pair) BooplandResult.goal(box, game.threeStars());
      btn(phase === 'ready' ? 'close' : 'resume', closeModal, true);
      if (phase !== 'ready') btn('retry', () => boot(stage, pair, true));
      btn(quest ? 'challenge' : tour ? 'cup' : 'choose', () =>
        show(quest ? 'challenge' : tour ? 'cup' : 'choose'),
      );
    } else if (kind === 'choose' || kind === 'cup' || kind === 'challenge') {
      const expert = kind === 'challenge',
        special = kind === 'cup',
        first = expert ? free + 1 : special ? stages : 0,
        last = expert ? lastQuest + 1 : special ? free + 1 : stages;
      const cap = el('caption');
      if (special || expert) {
        let details = document.createElement('p');
        details.textContent = t(expert ? 'expert' : 'rules') + (game.advice ? ' ' + t('advice') : '');
        box.append(details);
      }
      let grid = document.createElement('div');
      grid.className = 'levelGrid';
      box.append(grid);
      for (let i = first; i < last; i++) {
        if (expert && i === free + 7) {
          let info = document.createElement('p');
          info.style.cssText =
            'grid-column:1/-1;margin:10px 0 6px;border-top:1px dashed #cdb486;padding-top:12px';
          info.textContent = '◆ ' + t('chapter') + ' · ' + t('expert2');
          grid.append(info);
        }
        let b = document.createElement('button');
        b.className = i === stage ? 'solid' : '';
        b.textContent = i === free ? '∞' : String(i + 1 - first).padStart(2, '0');
        b.onclick = () => boot(i);
        grid.append(b);
      }
      ledger.bindGrid(grid, cap, first, last);
      if (expert && tracks > 6) grid.style.gridTemplateColumns = 'repeat(3,1fr)';
      if (special) {
        let b = grid.lastElementChild;
        b.prepend(t('mix') + ' ');
        b.style.gridColumn = 'span 2';
      }
      if (!expert) btn('challenge', () => show('challenge'));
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
        range: [quest ? free + 1 : tour ? stages : 0, quest ? lastQuest + 1 : tour ? free + 1 : stages],
        target: game.threeStars(),
        pair,
      });
      if (!pair && outcome.stars && stage < (quest ? lastQuest : tour ? free - 1 : stages - 1))
        btn('next', () => boot(stage + 1), true);
      if (!pair && outcome.stars && stage === stages - 1) btn('cup', () => show('cup'), true);
      btn(
        'retry',
        () => boot(stage, pair, true),
        pair || !outcome.stars || stage === (quest ? lastQuest : tour ? free - 1 : stages - 1),
      );
      if (stage === free) btn('again', () => boot(free, pair, false), true);
      btn(quest ? 'challenge' : tour ? 'cup' : 'choose', () =>
        show(quest ? 'challenge' : tour ? 'cup' : 'choose'),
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
    if (resuming && dialog && phase === 'live') readyTime = 0.84;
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
      carry += dt;
      while (carry >= 1 / 120 && phase === 'live') {
        carry -= 1 / 120;
        now += 1 / 120;
        game.update(1 / 120);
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
  el('quest').onclick = () => show(quest ? 'cup' : 'challenge');
  el('special').onclick = () => show(tour ? 'choose' : 'cup');
  el('levels').onclick = () => show(quest ? 'challenge' : tour ? 'cup' : 'choose');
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
      if (phase === 'ready' && node === cv) begin(false);
      if (phase !== 'live' || [...ptr.values()].includes(slot)) return;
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

  function control(i, key, on = true) {
    if (phase === 'ready') return;
    const id = i ? 'act2' : 'act';
    put(id, t(key));
    if (el(id).disabled === on) el(id).disabled = !on;
  }
  function plank(x, y, w, z = 1, c = '#efc381') {
    group(
      x,
      y,
      () => {
        shadow(w / 2, 22, w / 2 - 2, 6);
        box(0, 1, w, 21, 6, tint(c, '#d89c63', 2, 19), soft);
        path(
          `M4 10Q${w * 0.3} 6 ${w * 0.53} 10T${w - 3} 9 M8 16Q${w * 0.6} 12 ${w - 5} 16`,
          null,
          '#a26a3969',
          1.3,
        );
        box(0, -2, w, 9, 5, c, soft, 1.2);
        for (let a of [9, w - 9]) dot(a, 9, 1.8, ink);
      },
      z,
    );
  }
  function keyGem(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        path('M-2 3L-1 21 13 21 13 15 6 15 6 10 11 10 11 6 5 6 5 1Z', gold);
        oval(1, -6, 11, 11, tint('#fff6af', gold, -13, 16));
        oval(1, -6, 5.4, 5.5, paper, soft);
        line(-6, -10, -4, -13, paper, 2);
      },
      z,
      -0.64,
    );
  }
  function pin(x, y) {
    group(x, y, () => {
      path('M-13 -17Q-14 -31 0 -30Q14 -29 13 -17Q12 -9 0 1Q-10 -6 -13 -17Z', salmon);
      dot(0, -18, 5, cream);
    });
  }

  function skiff(x, y, z = 1, c = salmon, a = 0) {
    group(
      x,
      y,
      () => {
        oval(0, 10, 32, 8, '#5d928c4d', null);
        path('M-30 -9L10 -4 32 -11 18 10 -15 12Z', tint(paper, '#f0cea5', -11, 25));
        path('M-29 -8L16 10 -14 12Z', tint('#fff9e3', '#eec584', -6, 17), soft, 1.6);
        path('M-15 11L30 -10 18 10Z', paper, soft, 1.4);
        path('M-18 -5L-3 -28 16 -4Z', c);
        path('M-3 -27L0 -8 13 -6Z', '#fffced60', null);
        line(-7, -16, -11, -9, cream, 2);
        path('M-35 13Q-19 20 -4 16M9 16Q27 17 31 12', null, '#fffef3', 2.8);
      },
      z,
      a,
    );
  }
  function pier(x, y, c = salmon, z = 1) {
    group(
      x,
      y,
      () => {
        oval(0, 0, 42, 34, '#f9f4ca55', null);
        dash(() => oval(0, 0, 42, 34, null, c, 2.5), [6, 5]);
        plank(-35, 15, 70, 0.98);
        for (let i of [-27, 27]) {
          box(i - 6, 15, 12, 21, 3, sand);
          oval(i, 16, 6, 4, cream);
          dot(i, 16, 2, soft);
        }
        flag(19, 18, c, 1, true);
      },
      z,
    );
  }
  function create(lv) {
    const vortex = quest > 6;
    let pull = false,
      charges = 3,
      uses = 0;
    let twin = lv >= 6 || tour,
      n = twin ? 2 : 1,
      rng = seed(lv * 17 + shuffle + tour),
      boats = [],
      waves = [],
      rocks = [],
      ops = [],
      aim = null,
      total = 0,
      warning = -1;
    let par = (lv === 0 ? 2 : lv < 3 ? 4 : 6) * n + (tour ? 5 : 0);
    for (let i = 0; i < n; i++) {
      let a = lv % 3 === 0 ? 0 : (rng() - 0.5) * 88;
      let x = lv === 0 ? 103 : i ? 356 : 81,
        y = lv === 0 ? 269 : i ? 143 + a : 376 + a;
      boats.push({
        x,
        y,
        vx: 0,
        vy: 0,
        i,
        tx: lv === 0 ? 346 : i ? 83 + 42 * rng() : 373 - 36 * rng(),
        ty: lv === 0 ? 269 : i ? 362 + (rng() - 0.5) * 77 : 141 + (rng() - 0.5) * 90,
        c: i ? '#4488a4' : salmon,
      });
    }
    let number = lv < 2 ? 0 : 1 + Math.floor((lv % 6) / 2);
    for (let i = 0; i < number; i++) {
      let a = (TAU * i) / number + lv * 0.65,
        d = number === 1 ? 0 : 85;
      rocks.push({ x: 230 + Math.cos(a) * d, y: 264 + Math.sin(a) * d, r: 22 + rng() * 13 });
    }
    if (quest) {
      par = vortex ? 14 : quest < 3 ? 10 : 9;
      const routes = [
        [
          [80, 134],
          [364, 391],
        ],
        [
          [230, 416],
          [231, 96],
        ],
        [
          [362, 378],
          [91, 129],
        ],
        [
          [93, 113],
          [354, 405],
        ],
        [
          [236, 98],
          [213, 419],
        ],
        [
          [362, 403],
          [73, 139],
        ],
      ];
      for (let b of boats) {
        let [x, y] = routes[(quest - 1) % 6][b.i];
        b.parcel = { x, y };
        b.full = false;
      }
      rocks = rocks.filter((v) => boats.every((b) => dist(v.x, v.y, b.parcel.x, b.parcel.y) > v.r + 50));
    }
    const horizontal = quest % 2 === 1,
      force = quest % 4 < 2 ? 1 : -1,
      axis = horizontal ? 261 : 228;
    function speedOf(b) {
      return Math.hypot(b.vx, b.vy);
    }
    function valid(x, y) {
      return (
        x >= 10 &&
        x <= 450 &&
        y > 44 &&
        y < 486 &&
        !rocks.some((v) => dist(v.x, v.y, x, y) < v.r) &&
        !boats.some((v) => dist(v.x, v.y, x, y) < 29)
      );
    }
    const halfFan = Math.PI / 5;
    // Dragging from a boat aims a softer fan back toward its starting position.
    // A moving boat can still outrun this arc, and side echoes mirror its heading.
    function makeWaves(x, y, from) {
      const angle = from && dist(x, y, from.x, from.y) > 12 ? Math.atan2(from.y - y, from.x - x) : null;
      return (tour ? [x, 20 - x, 900 - x] : [x]).map((u, i) => ({
        x: u, y, r: 0, power: (i ? 0.51 : 1) * (angle === null ? 1 : 0.58), hit: [], pull,
        angle: i && angle !== null ? Math.PI - angle : angle,
      }));
    }
    function ring(w, r, color, width) {
      if (w.angle == null) return oval(w.x, w.y, r, r, null, color, width);
      const arc = new Path2D();
      arc.arc(w.x, w.y, r, w.angle - halfFan, w.angle + halfFan);
      fillStroke(arc, null, color, width);
    }
    function add(x, y, from) {
      if (!valid(x, y)) {
        warning = now + 1;
        spark(x, y, false);
        return;
      }
      if (ops.length > 70) ops.shift();
      ops.push(JSON.stringify([boats, waves, total, charges, pull, uses]));
      if (pull) {
        charges--;
        uses++;
      }
      waves.push(...makeWaves(x, y, from));
      pull = false;
      total++;
      warning = -1;
    }
    function step(b, dt) {
      if (b.docked) return;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (quest) {
        if (!vortex && dist(b.x, b.y, b.parcel.x, b.parcel.y) < 42) b.full = true;
        if (Math.abs((horizontal ? b.y : b.x) - axis) < 42) {
          const wind = (42 + quest * 5) * dt * force;
          if (horizontal) b.vx += wind;
          else b.vy += wind;
        }
      }
      let d = Math.exp(-0.89 * dt);
      b.vx *= d;
      b.vy *= d;
      for (let v of rocks) {
        let dx = b.x - v.x,
          dy = b.y - v.y,
          r = Math.hypot(dx, dy) || 0.01;
        if (r < v.r + 18) {
          dx /= r;
          dy /= r;
          let m = Math.min(0, b.vx * dx + b.vy * dy);
          b.x = v.x + dx * (v.r + 18);
          b.y = v.y + dy * (v.r + 18);
          b.vx -= 1.48 * dx * m;
          b.vy -= 1.48 * dy * m;
        }
      }
      if (b.x < 32 || b.x > 428) {
        b.x = clamp(b.x, 32, 428);
        b.vx *= -0.51;
      }
      if (b.y < 79 || b.y > 451) {
        b.y = clamp(b.y, 79, 451);
        b.vy *= -0.51;
      }
      if ((!quest || b.full) && dist(b.x, b.y, b.tx, b.ty) < 43 && speedOf(b) < 78) {
        b.docked = true;
        b.x = b.tx;
        b.y = b.ty;
        b.vx = b.vy = 0;
      }
    }
    function collide(w, b) {
      if (b.docked || w.hit[b.i]) return;
      let d = dist(b.x, b.y, w.x, w.y) || 1;
      if (d > w.r) return;
      if (w.angle != null && Math.cos(w.angle - Math.atan2(b.y - w.y, b.x - w.x)) < Math.cos(halfFan)) {
        w.hit[b.i] = 'outside';
        return;
      }
      w.hit[b.i] = true;
      if (w.pull && dist(b.x, b.y, b.parcel.x, b.parcel.y) < 57) b.full = true;
      let force =
        (w.pull ? -0.74 : 1) *
        clamp(231 - d * 0.68, 0, 212) *
        w.power *
        (b.i ? 0.73 : 1) *
        (b.full ? 0.73 : 1);
      b.vx += (force * (b.x - w.x)) / d;
      b.vy += (force * (b.y - w.y)) / d;
      let m = Math.min(1, 335 / (speedOf(b) || 1));
      b.vx *= m;
      b.vy *= m;
    }
    function preview(b, q) {
      const boat = { ...b }, fresh = makeWaves(q.x, q.y, q.from);
      const pond = waves.map(w => ({ ...w, hit: [...w.hit] })).concat(fresh);
      const rings = [], path = [];
      // Match the fixed physics step. Model waves already travelling as well as reflections.
      for (let frame = 0; frame < 300 && !boat.docked; frame++) {
        if (frame < 104) for (const w of pond) {
          if (w.r >= 330) continue;
          w.r += 387 / 120;
          if (w.hit[b.i]) continue;
          collide(w, boat);
          if (w.hit[b.i] === true && fresh.includes(w)) rings.push({ ...w });
        }
        if (frame >= 104 && !rings.length) break;
        step(boat, 1 / 120);
        if (rings.length && (frame % 10 === 0 || boat.docked)) path.push([boat.x, boat.y]);
      }
      return { boat, rings, path };
    }
    function update(dt) {
      for (let w of waves) {
        w.r += 387 * dt;
        for (let b of boats) {
          let old = b.full;
          collide(w, b);
          if (!old && b.full) {
            charges++;
            spark(b.x, b.y);
          }
        }
      }
      waves = waves.filter((w) => w.r < 330);
      for (let b of boats) {
        let d = b.docked,
          empty = !b.full;
        step(b, dt);
        if (empty && b.full) spark(b.x, b.y);
        if (!d && b.docked) spark(b.x, b.y);
      }
      if (boats.every((b) => b.docked))
        complete(Math.max(140, 1000 + par * 68 - total * 51), rate(true, total <= par * 2, total <= par));
    }
    function draw() {
      let water = new Path2D();
      water.roundRect(10, 44, 440, 442, 45);
      fillStroke(water, tint('#ddecdf', '#aed5d0', 44, 442), '#84aba4', 2.5);
      ctx.save();
      ctx.clip(water);
      for (let j = 0; j < 17; j++) {
        let x = 25 + ((j * 197) % 400),
          y = 70 + ((j * 91) % 390);
        path(`M${x} ${y}q13 4 28 -1`, null, '#fffbed8f', 2);
      }
      if (quest) {
        box(
          horizontal ? 10 : axis - 42,
          horizontal ? axis - 42 : 44,
          horizontal ? 440 : 84,
          horizontal ? 84 : 442,
          14,
          '#58959d32',
          null,
        );
        for (let j = 0; j < 6; j++)
          arrow(
            horizontal ? 46 + 73 * j : axis,
            horizontal ? axis : 84 + 73 * j,
            (horizontal ? 0 : Math.PI / 2) + (force < 0 ? Math.PI : 0),
            '#428784',
            0.86,
          );
      }
      for (let b of boats) {
        pier(b.tx, b.ty, b.c);
        if (quest && !b.full) {
          let { x, y } = b.parcel;
          let close = vortex && dist(b.x, b.y, x, y) < 57;
          dash(() =>
            oval(
              x,
              y,
              vortex ? 55 : 37,
              vortex ? 55 : 37,
              close ? '#d7f2a888' : null,
              close ? pine : b.c,
              close ? 3.5 : 2,
            ),
          );
          box(x - 19, y - 19, 38, 38, 7, tint('#ffdfae', '#d7a264', y - 19, 38));
          box(x - 19, y - 4, 38, 8, 2, b.c);
          box(x - 5, y - 19, 10, 38, 2, b.c);
          dot(x, y, 4, cream);
        }
      }
      for (let w of waves) {
        ctx.globalAlpha = (1 - w.r / 330) * (w.angle == null ? w.power : w.power / 0.58);
        ring(w, w.r, w.pull ? gold : paper, 5);
        ring(w, w.r + 2, '#417e85', 1.8);
      }
      ctx.globalAlpha = 1;
      for (let v of rocks)
        group(
          v.x,
          v.y,
          () => {
            shadow(0, 18, 32, 10);
            path(
              'M-30 8Q-30 -10 -15 -19Q-7 -27 11 -22L26 -9Q37 10 21 17Q-4 26 -19 18Z',
              tint('#c6c4ac', '#8d9a8a', -22, 46),
              '#596857',
            );
            path('M-19 -10L-10 -16 3 -16M-26 20Q-11 25 -3 24', null, paper, 2.4);
          },
          v.r / 28,
        );
      let q = aim || (phase === 'ready' ? { x: boats[0].x - 43, y: boats[0].y } : null);
      if (q && valid(q.x, q.y)) {
        dot(q.x, q.y, 6, pine);
        if (q.from) {
          const w = makeWaves(q.x, q.y, q.from)[0];
          if (w.angle != null) {
            ring(w, 42, pine, 3);
            for (const side of [-1, 1]) {
              const a = w.angle + side * halfFan;
              dash(() => line(w.x, w.y, w.x + 100 * Math.cos(a), w.y + 100 * Math.sin(a), pine, 1.6));
            }
          }
        }
        for (const b of boats) {
          if (b.docked) continue;
          const { rings, boat, path } = preview(b, q);
          for (const w of rings) dash(() => ring(w, w.r, '#44766c', 2));
          if (rings.length && !b.full && boat.full) settle(b.parcel.x, b.parcel.y, pine);
          for (const [x, y] of path) dot(x, y, 3, pine);
        }
      }
      for (let b of boats)
        if (b.docked) {
          ctx.globalAlpha = 0.45;
          skiff(b.x, b.y, 0.72, b.c);
          ctx.globalAlpha = 1;
          settle(b.x, b.y, pine);
        }
      for (let b of boats)
        if (!b.docked) {
          skiff(b.x, b.y, b.i ? 1.06 : 1, b.c, b.vx * 0.00068);
          if (b.full) jewel(b.x, b.y - 4, 9);
          if (!b.docked && speedOf(b) > 42)
            arrow(
              b.x + b.vx * 0.24,
              b.y + b.vy * 0.24,
              Math.atan2(b.vy, b.vx),
              speedOf(b) < 78 ? green : red,
            );
        }
      ctx.restore();
      for (let b of boats) {
        let x = b.i ? 263 : 32;
        if (b.full) jewel(x, 20, 11, b.c);
        else dot(x, 20, 7, b.c);
        track(x + 14, 15, 129, speedOf(b) / 335, speedOf(b) < 78 ? green : salmon);
        line(x + 44, 9, x + 44, 31, pine, 3);
      }
      txt(230, 511, '★★★   ≤ ' + par + '  ' + t('waves'), 21, soft);
      control(0, 'undo', !!ops.length);
      if (vortex && phase === 'live') {
        el('act2').disabled = charges < 1;
        put('act2', t(pull ? 'push' : 'pull') + ' ×' + charges);
      }
      bar(
        '≈ ' + total,
        '⚑ ' + tally(boats.filter((v) => v.docked).length, n),
        aim?.from ? 'fan' : warning > now
          ? 'avoid'
          : vortex && boats.some((b) => !b.full && dist(b.x, b.y, b.parcel.x, b.parcel.y) < 68)
            ? 'prime2'
            : boats.some((b) => speedOf(b) > 78 && dist(b.x, b.y, b.tx, b.ty) < 143)
              ? 'brake'
              : quest
                ? boats.every((b) => b.full)
                  ? 'loaded'
                  : 'prime'
                : twin && total === 0 ? 'fan' : 'hint',
      );
    }
    return {
      draw,
      update,
      down(x, y, id) {
        if (aim) return;
        const b = boats.find(b => !b.docked && dist(x, y, b.x, b.y) < 29);
        aim = { x, y, id, from: b ? { x: b.x, y: b.y } : null };
      },
      move(x, y, id) {
        if (aim?.id === id) Object.assign(aim, { x, y });
      },
      up(x, y, id) {
        if (aim?.id === id) {
          const { from } = aim;
          aim = null;
          add(x, y, from);
        }
      },
      actions: vortex ? ['undo', 'pull'] : ['undo'],
      action(i, h) {
        if (!h) return;
        if (i) {
          if (charges > 0) pull = !pull;
          return;
        }
        if (ops.length) {
          [boats, waves, total, charges, pull, uses] = JSON.parse(ops.pop());
          aim = null;
        }
      },
      cancel() {
        aim = null;
      },
      threeStars: () => I.t(ID + '.threeStars', { n: par }),
      summary: () =>
        (vortex ? t('pull') + ' ×' + uses + '  ·  ' : '') + t('waves') + ' ' + total,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
