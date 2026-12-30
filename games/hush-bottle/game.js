(() => {
  'use strict';
  const ID = 'hush-bottle',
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
    put('statusName', t(quest ? 'statusVariant' : 'statusPrimary'));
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

  function flask(x, y, type = 1, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 27, 18, 4);
        path(
          'M-10 -24L-9 -11Q-26 -1 -19 16Q-17 28 -1 27Q21 29 21 7Q22 -5 9 -11L9 -24Z',
          tint('#e5f1e9', '#99cbc0', -24, 51),
        );
        if (type) oval(0, 8, 17, 15, type === 1 ? '#f8d18b' : type === 2 ? '#e49475' : '#d7eda0', null);
        box(-11, -31, 22, 10, 3, sand);
        box(-13, -24, 26, 6, 3, paper);
        path('M-12 -6Q-19 0 -15 8', null, paper, 3);
        if (type === 1) paws(0, 8, 1.32, ink);
        if (type === 2) animal(0, 7, 'cat', 0.48);
        if (type === 3) chime(0, 8, 0.64);
      },
      z,
    );
  }
  function chime(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        oval(0, 12, 5, 6, soft);
        path('M-17 10Q-10 -1 -11 -6Q-8 -17 1 -17Q13 -17 12 -5L16 10Z', gold);
        line(-10, 5, 10, 5, soft);
        line(-7, -2, -5, -9, paper);
      },
      z,
    );
  }
  function guard(x, y, kind, z = 1) {
    group(
      x,
      y,
      () => {
        animal(0, 0, kind === 1 ? 'bear' : 'cat');
        if (kind === 1) {
          for (let i of [-1, 1]) oval(i * 21, -6, 9, 19, '#9d6541', ink, 1.7, -i * 0.36);
          oval(2, 6, 6, 4, ink, null);
        }
        box(-14, 17, 29, 6, 3, salmon);
      },
      z,
    );
  }
  function create(lv) {
    const rng = seed(lv + tour * 14 + shuffle),
      X = (i) => 38 + (i % 7) * 64,
      Y = (i) => 108 + Math.floor(i / 7) * 64,
      span = (i, j) => Math.abs((i % 7) - (j % 7)) + Math.abs(Math.floor(i / 7) - Math.floor(j / 7)),
      range = tour ? 4 : 12,
      near = (i) => [i - 1, i + 1, i - 7, i + 7].filter((j) => j >= 0 && j < 49 && span(i, j) === 1),
      walls = [],
      doors = [],
      items = [],
      ops = [],
      h = (lv * 2 + 1 + tour + shuffle) % 7,
      k = lv > 2 ? (lv * 3 + 2 + tour + Math.floor(shuffle / 9)) % 7 : 3,
      plate = lv >= 5 || tour ? 6 + 7 * clamp(k, 2, 4) : -1;
    let state = {
        p: 42,
        bottle: lv > 4 && lv % 2 === 1 ? 2 : 1,
        guards: [],
        opened: [],
        used: [],
        star: false,
        lit: plate < 0,
      },
      play = false,
      ghost = null,
      fail = 0,
      burst = null,
      steps = 0;
    const goal = 6,
      patrol = quest > 6;
    if (!quest)
      for (let x of lv < 3 && !tour ? [3] : [2, 4]) {
        let d = lv < 3 && !tour ? [3, 5, 1][lv] : x === 2 ? h : k;
        for (let y = 0; y < 7; y++)
          if (y === d) doors.push(y * 7 + x);
          else walls.push(y * 7 + x);
        state.guards.push({ p: yGuard(d, x), kind: state.guards.length ? 3 - state.bottle : state.bottle });
      }
    function yGuard(d, x) {
      return d * 7 + x + 1;
    }
    if (!quest && lv >= 6) {
      items.push({ p: 22, type: 2 });
      if (lv >= 9) items.push({ p: 12, type: 3 });
    }
    if (!quest && lv > 1) {
      let picks = [9, 16, 23, 30, 37].filter(
        (v) => !walls.includes(v) && !doors.includes(v) && state.guards.every((b) => b.p !== v),
      );
      if (lv < 3 && !tour) walls.push(picks[1]);
    }
    let star = lv % 2 ? 0 : 48,
      pads = [];
    if (quest) {
      const plans = [
        ['A......', '..##...', '..#..d.', '......#', '##..b.B', 'a......', '......*'],
        ['...#...', '.B.#..a', '..f..#.', '...#.#.', '##.#.*.', '..b..#A', '....d..'],
        ['*.#A...', '..#..d.', 'c.#..#.', '...#.C.', '##.#.f.', '.a....#', '..#....'],
        ['..#..A.', '.a..#..', '.##.#d.', 'B.f...#', '....#..', '..#b..*', '..#..C.'],
        ['..C.#..', '.#..#.d', '.b.f..#', '..##...', '..#.B#.', 'a...#c.', '..*.#A.'],
        ['...#C..', '.#d#.a.', 'b#...#.', '....f#.', '.##B.#.', '.c#..*.', '...A.#.'],
      ];
      const routes = [
        ['..#....', 'A.#.f..', '..#..#.', '.a..#..', '.#..B#.', '..#.b*.', '.......'],
        ['..#..*.', '...d...', '.B.#.#.', '..#....', '.f.a...', 'b......', '..#..A.'],
        ['.C.#...', '..d..#.', '##.#...', '.b.#.B.', '.*..##.', '.##f..c', '.......'],
        ['.*..#..', '.#.A.d.', '.#....#', '..##.c.', '..#.C#.', 'a.f..#B', '....b..'],
        ['....#..', '.A.#...', '##.d...', '.b..f#.', '...#.C.', 'c....*.', '...aB..'],
        ['C......', '.#.#d#.', '..a..*.', '.#.#..#', '.f..c#B', 'b#.#...', '...A.#.'],
      ];
      const scheme = (patrol ? routes[quest - 7] : plans[quest - 1]).join('');
      state.chord = 0;
      state.lit = true;
      state.guards = [];
      state.bottle = quest === 4 ? 3 : 1;
      for (let i = 0; i < 49; i++) {
        let c = scheme[i];
        if (c === '#') walls.push(i);
        if (c === '*') star = i;
        if (c === 'd' || c === 'f') state.guards.push({ p: i, home: i, timer: 0, kind: c === 'd' ? 1 : 2 });
        if ('abc'.includes(c)) items.push({ p: i, type: 'abc'.indexOf(c) + 1 });
        if ('ABC'.includes(c)) pads.push({ p: i, type: 'ABC'.indexOf(c) + 1 });
      }
    }
    const block = (p, st = state) => st.guards.some((g) => span(p, g.p) <= 1);
    const warning = (p) => patrol && state.guards.some((g) => g.timer === 1 && span(g.home, p) <= 1);
    function hear(g, i, type = state.bottle) {
      return (type === 3 || type === g.kind) && span(g.p, i) <= range;
    }
    function tile(x, y) {
      let i = Math.round((x - 38) / 64),
        j = Math.round((y - 108) / 64);
      return i >= 0 && i < 7 && j >= 0 && j < 7 ? j * 7 + i : -1;
    }
    const soundTile = i => i >= 0 && i < 49 && !walls.includes(i) && !doors.includes(i) && span(state.p,i) >= 2;
    const canEcho = (a,b) => soundTile(a) && soundTile(b) && span(a,b) === 1;
    const echoRisk = p => state.echo && span(p,state.echo.i) <= 1 &&
      state.guards.some(g => hear(g,state.echo.i,state.echo.type));
    function broadcast(next,i,type) {
      for (const [j,g] of next.guards.entries()) {
        if (!hear(state.guards[j],i,type)) continue;
        g.p = i;
        if (patrol) g.timer = 3;
      }
      if (quest) {
        const idx = pads.findIndex(v => v.p === i && v.type === type);
        if (idx !== -1) next.chord |= 1 << idx;
      } else if (type === 3 && plate >= 0 && span(i,plate) <= 1) {
        next.lit = true;
      }
    }
    function act(i, echo = -1) {
      if (i < 0 || i >= 49 || walls.includes(i)) return;
      let next = JSON.parse(JSON.stringify(state));
      if (patrol) for (let g of next.guards) if (g.timer > 0 && --g.timer === 0) g.p = g.home;
      if (play) {
        if (span(state.p, i) < 2 || doors.includes(i)) {
          spark(X(i), Y(i), false);
          return;
        }
        broadcast(next,i,state.bottle);
        if (patrol && block(state.p, next)) {
          fail = now + 1.4;
          play = false;
          return;
        }
        if (canEcho(i,echo)) next.echo = {i: echo, type: state.bottle};
        next.bottle = 0;
        burst = { i, at: now };
        spark(X(i), Y(i));
        play = false;
      } else {
        if (!near(state.p).includes(i) || block(i) || warning(i) || echoRisk(i)) {
          spark(X(i), Y(i), false);
          return;
        }
        next.p = i;
        if (state.echo) {
          broadcast(next,state.echo.i,state.echo.type);
          delete next.echo;
        }
        if (doors.includes(i) && !next.opened.includes(i)) {
          if (i === doors[1] && !state.lit) {
            fail = now + 1.3;
            spark(X(plate), Y(plate), false);
            return;
          }
          if (next.bottle) {
            fail = now + 1.3;
            spark(X(i), Y(i), false);
            return;
          }
          next.opened.push(i);
          next.bottle = 3;
          spark(X(i), Y(i));
        }
        let sound = items.find((v) => v.p === i);
        if (sound && !next.bottle && (quest || !next.used.includes(i))) {
          if (!quest) next.used.push(i);
          next.bottle = sound.type;
        }
        if (i === star) {
          next.star = true;
          spark(X(i), Y(i));
        }
      }
      if (state.echo) {
        burst = {i: state.echo.i, at: now};
        spark(X(state.echo.i), Y(state.echo.i));
      }
      if (!state.lit && next.lit) spark(X(plate),Y(plate));
      ops.push(state);
      state = next;
      steps++;
      fail = -1;
      if (state.p === goal && (!quest || state.chord === (1 << pads.length) - 1))
        complete(
          1450 + (state.star ? 285 : 0) - Math.min(900, steps * 16),
          rate(true, steps <= 26 || state.star, state.star && steps <= (quest ? 38 : 27)),
        );
    }
    function action(i, h) {
      if (!h) return;
      if (i) {
        play = false;
        ghost = null;
        if (ops.length) {
          state = ops.pop();
          steps--;
          burst = null;
        }
      } else if (state.bottle) {
        play = !play;
        ghost = null;
      }
    }
    function draw() {
      const pair = play && ghost && canEcho(ghost.from,ghost.i);
      const aim = pair ? ghost.from : play && ghost ? ghost.i : -1;
      for (let i = 0; i < 49; i++) {
        let x = X(i),
          y = Y(i),
          wall = walls.includes(i),
          alert = block(i) || echoRisk(i);
        let valid = play
          ? span(state.p, i) > 1 && !doors.includes(i)
          : !alert && !warning(i) && near(state.p).includes(i);
        box(
          x - 30,
          y - 30,
          60,
          60,
          10,
          wall ? '#c8b59c' : valid ? '#cee2ba' : warning(i) ? '#f4c577' : alert ? '#f6d4c1' : '#faf0d9',
          valid && !wall ? green : wall ? '#a1896f' : '#e3d5b8',
          1.6,
        );
        if (wall) {
          line(x - 28, y, x + 28, y, '#a1896f', 1.6);
          line(x, y + 1, x, y + 29, '#a1896f', 1.4);
          line(x - 19, y - 21, x + 16, y - 21, cream, 1.4);
        } else if (alert && !play) txt(x, y, '!', 24, red);
        if (!quest && i === plate) {
          oval(x, y, 27, 27, state.lit ? '#d3e5ce' : '#ffdf8b', state.lit ? pine : soft, 2.6);
          if (!state.lit) {
            chime(x, y, 0.85);
            dash(() => oval(x, y, 22, 22, null, red));
          }
        }
        if (doors.includes(i)) {
          if (!state.opened.includes(i)) {
            box(x - 19, y - 24, 38, 48, 6, tint('#eac78f', '#cb9263', y - 21, 43), soft);
            line(x - 11, y + 20, x - 11, y - 18, soft);
            chime(x, y, 0.7);
            if (doors[1] === i && !state.lit) keyGem(x + 15, y + 10, 0.66);
          } else settle(x, y, green);
        }
        if (i === star && !state.star) jewel(x, y, 19);
        if (patrol && state.guards.some((g) => g.home === i && g.timer > 0))
          paws(x, y, 1.5, warning(i) ? red : soft);
        if (i === goal) flag(x - 9, y + 23, salmon, 0.76);
        for (let item of items)
          if (item.p === i && !state.used.includes(i)) {
            if (quest) oval(x, y, 27, 27, '#b0d8de', '#488195', 2);
            flask(x, y, item.type, 0.76);
          }
        if (quest)
          for (let [j, v] of pads.entries())
            if (v.p === i) {
              if (state.chord & (1 << j)) settle(x, y, pine);
              else {
                oval(x, y, 28, 28, '#ffe095', soft, 2.5);
                if (v.type === 1) paws(x, y, 1.85);
                else if (v.type === 2) animal(x, y, 'cat', 0.72);
                else chime(x, y);
              }
            }
      }
      if (pair || state.echo) {
        const q = pair ? ghost.i : state.echo.i;
        if (pair) dash(() => line(X(aim),Y(aim),X(q),Y(q),pine,4));
        oval(X(q),Y(q),29,29,'#92d0ea55','#35748d',4);
        dot(X(q)-16,Y(q)-15,13,'#35748d');
        txt(X(q)-16,Y(q)-15,'Ⅱ',18,paper);
      }
      if (aim >= 0) oval(X(aim),Y(aim),29,29,null,pine,3);
      if (aim >= 0 && tour) {
        let x = X(aim),
          y = Y(aim),
          a = range * 64;
        dash(() =>
          path(
            'M' +
              x +
              ' ' +
              (y - a) +
              'L' +
              (x + a) +
              ' ' +
              y +
              'L' +
              x +
              ' ' +
              (y + a) +
              'L' +
              (x - a) +
              ' ' +
              y +
              'Z',
            null,
            green,
            2.7,
          ),
        );
      }
      if (burst && now - burst.at < 0.64) {
        let r = clamp((now - burst.at) * 427, 0, 260);
        oval(X(burst.i), Y(burst.i), r, r, null, '#5b936d94', 3);
      }
      for (let [idx, g] of state.guards.entries()) {
        let stacked = state.guards.filter((v) => v.p === g.p).length > 1;
        let x = X(g.p) + (stacked ? (idx ? 13 : -13) : 0),
          y = Y(g.p);
        if (aim >= 0 && hear(g, aim)) {
          dash(() => line(x, y, X(aim), Y(aim), pine, 3));
          oval(x, y, 27, 27, null, green, 3);
        }
        guard(x, y, g.kind, stacked ? 0.63 : 0.88);
        if (g.timer) {
          dot(x + 12, y - 18, 12, red);
          txt(x + 12, y - 18, g.timer, 18, paper);
        }
      }
      let x = X(state.p),
        y = Y(state.p);
      animal(x, y, 'fox', 0.84);
      flask(x + 15, y + 14, state.bottle, 0.49);
      flask(49, 36, state.bottle, 0.96);
      txt(147, 36, t(['nil', 'dog', 'cat', 'ring'][state.bottle]), 24, ink, 118);
      if (play) txt(288,36,'D → L',21,pine,110);
      if (!state.star) jewel(393, 36, 17, cream);
      else jewel(393, 36, 17);
      control(0, play ? 'walk' : 'play', !!state.bottle);
      control(1, 'undo', steps > 0);
      if (quest) {
        let done = pads.filter((p, j) => state.chord & (1 << j)).length;
        bar(
          '◎ ' + done + '/' + pads.length,
          '× ' + steps,
          state.echo ? 'echoNext' : play ? 'echo' :
          patrol && (fail > now || state.guards.some((g) => g.timer === 1))
            ? 'watch'
            : done === pads.length
              ? 'escape'
              : !state.bottle
                ? 'supply'
                : 'prime',
        );
        return;
      }
      bar(
        '⚑ ' + state.opened.length + '/' + doors.length,
        '× ' + steps,
        state.echo ? 'echoNext' : play ? 'echo' :
        !state.lit && (state.bottle === 3 || fail > now || state.opened.length)
          ? 'trigger'
          : fail > now
            ? 'empty'
            : state.bottle
                ? 'hint'
                : 'quiet',
      );
    }
    return {
      draw,
      update() {},
      action,
      actions: ['play', 'undo'],
      down(x, y, id) {
        ghost = { id, i: tile(x, y), from: tile(x,y) };
      },
      move(x, y, id) {
        if (ghost?.id === id) ghost.i = tile(x, y);
      },
      up(x, y, id) {
        if (ghost?.id === id) {
          const to = tile(x,y), from = ghost.from;
          ghost = null;
          if (play && canEcho(from,to)) act(from,to);
          else act(to);
        }
      },
      cancel() {
        ghost = null;
      },
      key(c, h) {
        if (!h) return;
        if (c === 'Space') action(0, h);
        else if (c === 'KeyA') action(1,true);
        else {
          const d = { ArrowDown: 7, ArrowUp: -7, ArrowLeft: -1, ArrowRight: 1 }[c];
          if (!play) {
            if (d) act(state.p+d);
          } else if (d) {
            const p = ghost?.i ?? state.p;
            if (near(p).includes(p+d)) ghost = {i:p+d,from:ghost?.from};
          } else if (c === 'KeyD' && ghost && soundTile(ghost.i)) {
            ghost.from = ghost.i;
          } else if ((c === 'KeyL' || c === 'Enter') && ghost) {
            const {i,from}=ghost;
            ghost = null;
            if (canEcho(from,i)) act(from,i);
            else act(i);
          }
        }
      },
      threeStars: () => I.t(ID + '.threeStars', { n: quest ? 38 : 27 }),
      summary: () => t('step') + ' ' + steps + '  ·  ' + (state.star ? '★' : '☆'),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
