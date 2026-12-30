(() => {
  'use strict';
  const ID = 'sandglass-mouse',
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
            '\n\n' + t('shovel') +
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

  function mouseArt(x, y, z = 1, flip = false, c = '#ad9990') {
    group(
      x,
      y,
      () => {
        shadow(0, 16, 21, 5);
        path('M-14 7Q-32 11 -26 -4T-38 -9', null, '#d98979', 3);
        oval(-4, 1, 19, 15, tint('#e5d2b7', c, -12, 27));
        oval(1, 14, 10, 3.5, cream);
        path('M-11 -9Q-4 -27 12 -14L26 -3Q20 11 4 9', tint(c, '#f5dfb9', -16, 20));
        oval(-5, -13, 12, 12, c);
        dot(-5, -13, 8, '#f6ab9b');
        oval(13, -6, 2.7, 3.6, ink, null);
        dot(14, -7, 1, cream);
        dot(25, -2, 3.4, ink);
        oval(7, 0, 4, 2.7, '#ea9785', null);
        ribbon(-5, 5, 0.1, salmon);
      },
      z,
      0,
      flip,
    );
  }
  function cart(x, y, d, active, need, taken) {
    group(x, y, () => {
      for (let u of [-21, 21]) {
        oval(u, 20, 8, 8, '#9e754e');
        dot(u, 20, 3, cream);
      }
      path('M-37 -17L37 -17 29 17 -29 17Z', active ? '#b6d1a0' : '#efd19b');
      box(-40, -20, 80, 9, 4, active ? green : sand);
      if (active) arrow(0, -40, d === 1 ? 0 : Math.PI, pine, 1.15);
      txt(0, 2, taken + '/' + need, 21, ink, 55);
    });
  }
  function grain(x, y, s) {
    group(x, y, () => {
      const dark = s === 2;
      path(
        'M-17 -13Q-13 -18 -4 -17L12 -17Q18 -15 17 -7L18 10Q17 18 9 17L-13 17Q-18 16 -17 8Z',
        tint(dark ? '#e7b589' : '#ffe9aa', dark ? '#c2885c' : '#e9bd70', -16, 33),
        dark ? '#b07b45' : '#ce9f59',
        1.25,
      );
      if (dark) {
        path('M-14 5L-3 -7 8 -2 14 -5', null, '#ad7749', 1.6);
      }
      for (let [i, j] of [
        [3, 8],
        [-8, -7],
        [8, -4],
        [-9, 5],
        [7, -10],
      ])
        dot(i, j, dark ? 2.5 : 1.2, '#a1673f80');
      line(-11, -12, -5, -14, '#fff7cc', 1.8);
    });
  }
  function create(lv) {
    const chute = quest > 6,
      chapter = quest ? (quest - 1) % 6 : 0;
    const orders = ['LLR', 'RLRL', 'LRRLL', 'RRLLRL', 'LRLRRLL', 'RLLRLRRL'];
    let wanted = chute ? [...orders[chapter]].map((v) => (v === 'R' ? 1 : -1)) : [],
      lane = 0,
      caught = 0,
      loaded = [],
      falling = new Map(),
      previous = null,
      latch = null;
    let rng = seed(
        lv +
          497 +
          tour * 18 +
          (tour === 7
            ? [5557, 16671, 22228, 33342, 38899, 44456, 50013, 55570, 61127, 66684, 72241, 77798, 83355][
                shuffle % 13
              ]
            : 0),
      ),
      N = 11,
      Ht = 13,
      cell = 36,
      X = (i) => 230 + (i - 5) * cell,
      Y = (i) => 265 + (i - 6) * cell,
      edge = [0, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0],
      grid = Array.from({ length: 13 }, () => Array(N).fill(0)),
      mouse = { x: 5, y: 10, left: false },
      key = { x: lv % 2 ? 9 - (lv % 3) : 1 + (lv % 3), y: lv === 0 ? 0 : lv > 8 ? 2 : 1 },
      exit = { x: lv > 7 ? (lv % 2 ? 3 : 7) : lv % 2 ? 1 : 9, y: lv > 7 ? 10 : 11 },
      friend = { x: lv % 2 ? 3 : 7, y: lv > 4 ? 2 : 1 },
      saved = [],
      got = false,
      rescue = false,
      flips = 0,
      hold = null,
      timer = 0,
      clock = 0,
      plug = false,
      spin = 0,
      dir = 1,
      shoveled = 0;
    const routes = [
      [
        [1, 1],
        [9, 11],
        [8, 1],
      ],
      [
        [9, 1],
        [3, 1],
        [7, 11],
        [1, 1],
      ],
      [
        [3, 1],
        [1, 11],
        [8, 1],
        [8, 11],
        [6, 1],
      ],
      [
        [7, 1],
        [4, 11],
        [9, 11],
        [1, 1],
        [6, 1],
      ],
      [
        [2, 1],
        [9, 11],
        [3, 1],
        [7, 11],
        [1, 1],
      ],
      [
        [8, 1],
        [1, 11],
        [7, 1],
        [8, 11],
        [3, 1],
        [2, 11],
        [9, 1],
      ],
    ];
    let queue = quest ? routes[chapter].map(([x, y]) => ({ x, y })) : [],
      collected = 0,
      quota = quest ? [4, 4, 6, 4, 6, 8][chapter] + (chute ? 2 : 0) : 3;
    const count = queue.length;
    if (quest) {
      key = queue.shift();
      friend = { x: 5, y: 1 };
      exit = { x: quest % 2 ? 2 : 8, y: 11 };
    }
    let sand = chute ? wanted.length + 6 : quest ? 7 + quest : lv === 0 ? 6 : 10 + lv;
    for (let i = 0; i < sand; i++) {
      let x = 5 + ((i % 9) % 2 ? 1 : -1) * Math.ceil((i % 9) / 2),
        y = 12 - Math.floor(i / 9);
      grid[y][x] = tour && x >= 3 && x <= 7 && rng() < 0.4 ? 2 : 1;
    }
    mouse.y = 9;
    function blocked(x, y) {
      return y < 0 || y >= Ht || x < edge[y] || x >= N - edge[y] || !!grid[y][x] || (plug && y === 6);
    }
    // Move one real grain out from under the mouse. Both cells in its
    // horizontal arc must be clear. Gravity handles its landing normally.
    function scoopTarget(d) {
      const { x, y } = mouse;
      if (spin > 0 || ![-1, 1].includes(d) || !grid[y + 1]?.[x] ||
          (plug && y + 1 === 6) || blocked(x + d, y) || blocked(x + 2 * d, y)) return null;
      return { x: x + 2 * d, y };
    }
    function scoop(d) {
      const dest = scoopTarget(d);
      if (!dest) return;
      const { x, y } = mouse;
      previous = { ...mouse };
      grid[dest.y][dest.x] = grid[y + 1][x];
      grid[y + 1][x] = 0;
      falling.delete((y + 1) * N + x);
      falling.set(dest.y * N + dest.x, { x, y: y + 1 });
      mouse.y++;
      mouse.left = d < 0;
      latch = null;
      shoveled = now + 1.1;
      spark(X(dest.x), Y(dest.y));
    }
    function turn() {
      if (spin > 0) return;
      if (saved.length > 20) saved.shift();
      saved.push(
        JSON.stringify({
          lane,
          caught,
          queue,
          collected,
          mouse,
          key,
          exit,
          friend,
          grid,
          got,
          rescue,
          clock,
          plug,
          timer,
        }),
      );
      flips++;
      shoveled = 0;
      hold = null;
      latch = null;
      loaded = [];
      falling.clear();
      previous = null;
      spin = reduced.matches ? 0 : 0.35;
      timer = 0;
      grid = grid.reverse().map((row) => row.reverse());
      for (let v of [mouse, key, friend, exit, ...queue]) {
        v.x = 10 - v.x;
        v.y = 12 - v.y;
      }
      mouse.left = !mouse.left;
    }
    function step() {
      clock++;
      previous = { ...mouse };
      falling.clear();
      let sign = clock % 4 < 2 ? 1 : -1;
      if (clock % 2 === 0)
        for (let y = 11; y >= 0; y--)
          for (let i = 0; i < N; i++) {
            let x = sign > 0 ? i : 10 - i,
              s = grid[y][x];
            if (!s || (plug && y === 6) || (s === 2 && clock % 4 === 2)) continue;
            if (chute && y === 6 && lane !== 0 && wanted[caught] === lane) {
              loaded.push({ from: x, s, lane, at: now });
              caught++;
              grid[y][x] = 0;
              spark(230 + lane * 152, 265);
              continue;
            }
            const bias = chute && lane && y >= 6 && y <= 9 ? lane : 0;
            for (let u of bias ? [x + bias, x, x - bias] : [x, x + sign, x - sign]) {
              if (blocked(u, y + 1) || (mouse.y === y + 1 && mouse.x === u)) continue;
              falling.set((y + 1) * 11 + u, { x, y });
              grid[y + 1][u] = s;
              grid[y][x] = 0;
              break;
            }
          }
      let m = mouse;
      if (!blocked(m.x, m.y + 1)) m.y++;
      else if (m.y > 8 && !blocked(m.x, m.y - 1)) {
        // A neighbouring pile can slide under the mouse, lifting it without deleting sand.
        for (let x of [m.x + 1, m.x - 1])
          if (grid[m.y][x] && grid[m.y - 1][x]) {
            grid[m.y][m.x] = grid[m.y - 1][x];
            grid[m.y - 1][x] = 0;
            m.y--;
            break;
          }
      }
      if (latch && (latch.x === m.x || latch.until < now || keys.size)) latch = null;
      let dx = hold
        ? Math.sign(hold.x - m.x)
        : latch
          ? Math.sign(latch.x - m.x)
          : Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
      if (dx) {
        m.left = dx < 0;
        if (!blocked(m.x + dx, m.y)) m.x += dx;
        else if (!blocked(m.x + dx, m.y - 1) && !blocked(m.x, m.y - 1)) {
          m.x += dx;
          m.y--;
        }
      } else if (m.y <= 5 && blocked(m.x, m.y + 1) && !plug) {
        let d = Math.sign(5 - m.x);
        if (d && !blocked(m.x + d, m.y)) m.x += d;
      }
      const reach = (v) => Math.abs(v.x - m.x) < 1 && Math.abs(v.y - m.y) <= 1 && !grid[v.y][v.x];
      if (!got && reach(key)) {
        collected++;
        if (queue.length) key = queue.shift();
        else got = true;
        spark(X(m.x), Y(m.y));
      }
      if (!rescue && reach(friend)) {
        rescue = true;
        spark(X(m.x), Y(m.y));
      }
      if (got && caught === wanted.length && reach(exit)) {
        spark(X(m.x), Y(m.y));
        complete(
          1100 + caught * 85 + (rescue ? 450 : 0) - Math.min(650, flips * 47 + clock),
          rate(true, rescue, rescue && flips <= quota),
        );
      }
    }
    function update(dt) {
      if (spin > 0) {
        spin -= dt;
        return;
      }
      timer += dt;
      if (timer > 0.132) {
        timer -= 0.132;
        step();
      }
    }
    function draw() {
      group(
        230,
        265,
        () => {
          ctx.translate(-230, -265);
          path(
            'M22 20Q10 144 136 225Q175 263 136 305Q10 386 22 505L438 505Q450 386 324 305Q285 263 324 225Q450 144 438 20Z',
            tint('#ecf4e9', '#d9eae5', 25, 462),
            '#849d92',
            3,
          );
          for (let j = 0; j < 13; j++)
            for (let i = edge[j]; i < N - edge[j]; i++) {
              let x = X(i),
                y = Y(j),
                v = grid[j][i];
              if (v) {
                let f = falling.get(j * 11 + i),
                  u = reduced.matches ? 1 : clamp(timer / 0.123, 0, 1);
                if (f) {
                  x = mix(X(f.x), x, u);
                  y = mix(Y(f.y), y, u * u);
                }
                grain(x, y, v);
              } else if (i > edge[j] && i < 10 - edge[j]) dot(x, y, 1.5, '#8ba19969');
            }
          plank(19, 6, 422);
          plank(19, 502, 422);
          if (quest)
            for (let [i, p] of queue.entries()) {
              let x = X(p.x),
                y = Y(p.y);
              dash(() => oval(x, y, 16, 16, '#fff4dfcc', soft, 1.5), [3, 5]);
              txt(x, y, collected + 2 + i, 18, soft);
            }
          for (let v of [exit, ...(got ? [] : [key]), ...(rescue ? [] : [friend])]) {
            let x = X(v.x),
              y = Y(v.y);
            if (v === key) {
              keyGem(x, y, 0.95);
              if (quest) {
                dot(x + 13, y - 12, 11, pine);
                txt(x + 13, y - 12, collected + 1, 16, paper);
              }
            } else if (v === exit)
              flag(x - 8, y + 16, got && caught === wanted.length ? green : salmon, 0.63);
            else mouseArt(x, y, 0.58, true, '#d9a55e');
            if (grid[v.y][v.x]) {
              box(x - 17, y - 17, 34, 34, 4, '#c48b4a8a', null);
              line(x - 13, y + 13, x + 13, y - 13, red, 3);
            }
          }
          let stride = previous && !reduced.matches ? clamp(timer / 0.11, 0, 1) : 1;
          let jump = previous && mouse.x !== previous.x ? Math.sin(Math.PI * stride) * 7 : 0;
          let ax = mix(X(previous?.x ?? mouse.x), X(mouse.x), stride),
            ay = mix(Y(previous?.y ?? mouse.y), Y(mouse.y), stride) - jump;
          if (rescue) mouseArt(ax + (mouse.left ? 30 : -30), ay + 5, 0.5, mouse.left, '#d9a55e');
          mouseArt(ax, ay, 0.9, mouse.left);
          if (hold?.grain && hold.atX === mouse.x && hold.atY === mouse.y) {
            for (const dir of [-1, 1]) {
              const dest = scoopTarget(dir);
              if (!dest) continue;
              const hot = hold.side === dir;
              dash(() => line(ax, ay + 34, X(dest.x), Y(dest.y), hot ? pine : soft, hot ? 4 : 2));
              arrow(X(dest.x), Y(dest.y), dir > 0 ? 0 : Math.PI, hot ? pine : soft, hot ? 1.2 : 0.85);
            }
          } else if (hold || latch) pin(X((hold || latch).x), clamp(Y(mouse.y) - 26, 65, 480));
          if (chute) {
            for (let i = 0; i < wanted.length; i++) {
              let x = 230 + (i - (wanted.length - 1) / 2) * 41;
              box(x - 19, 1, 38, 32, 8, i < caught ? green : i === caught ? '#ffdd75' : paper, soft);
              if (i < caught) txt(x, 17, '✓', 21, paper);
              else arrow(x, 17, wanted[i] === 1 ? 0 : Math.PI, i === caught ? red : soft, 0.86);
            }
            for (let d of [-1, 1]) {
              let x = 230 + d * 152,
                next = wanted[caught] === d,
                ready = next && lane === d;
              if (next) {
                let pulse = reduced.matches ? 0 : Math.sin(now * 5) * 3;
                box(
                  x - 48 - pulse,
                  235 - pulse,
                  96 + 2 * pulse,
                  62 + 2 * pulse,
                  17,
                  ready ? '#b3d69859' : '#ffd56569',
                  ready ? pine : '#cb803a',
                  3,
                );
              }
              dash(() =>
                line(x, 265, 230 + d * 52, 265, ready ? pine : next ? '#ce7b40' : soft, next ? 4 : 2),
              );
              if (next) arrow(230 + d * 86, 265, d === 1 ? 0 : Math.PI, ready ? pine : '#bd6533', 0.88);
              cart(
                x,
                265,
                d,
                lane === d,
                wanted.filter((v) => v === d).length,
                wanted.slice(0, caught).filter((v) => v === d).length,
              );
            }
            for (let b of loaded) {
              let u = (now - b.at) / 0.34;
              if (u >= 0 && u < 1)
                group(
                  mix(X(b.from), 230 + b.lane * 152, u),
                  251 - 26 * Math.sin(u * Math.PI),
                  () => grain(0, 0, b.s),
                  0.6,
                );
            }
            if (plug) plank(177, 253, 106);
            else dash(() => box(179, 244, 102, 42, 13, null, '#759666', 1.5));
            if (caught < wanted.length && wanted[caught] !== lane) pin(230 + wanted[caught] * 152, 208);
          } else if (tour) {
            if (plug) plank(176, 253, 108);
            box(71, 238, 72, 54, 14, plug ? '#efb779' : paper, soft);
            txt(107, 266, plug ? 'Ⅱ' : '▶', 26);
            dash(() => line(146, 265, 178, 265, soft));
          }
        },
        1,
        Math.PI * clamp(spin / 0.35, 0, 1),
      );
      control(0, 'flip', spin <= 0);
      control(1, 'undo', !!saved.length && spin <= 0);
      let target = got ? exit : key;
      if (chute) {
        const waiting = grid.slice(0, 7).some((r) => r.some(Boolean)),
          open = caught < wanted.length;
        const tip = plug
          ? 'gate'
          : spin > 0
            ? 'prime2'
            : open
              ? !waiting
                ? flips
                  ? 'turnNow'
                  : 'prime2'
                : wanted[caught] === lane
                  ? 'aligned'
                  : wanted[caught] < 0
                    ? 'cartLeft'
                    : 'cartRight'
              : target.y < 6 && mouse.y > 6
                ? 'keyHigh'
                : grid[target.y][target.x]
                  ? 'drain'
                  : 'full';
        bar('↻ ' + flips + '/' + quota, '◆ ' + collected + '/' + count + (rescue ? ' ★' : ''), tip);
        return;
      }
      if (quest) {
        bar(
          '↻ ' + flips + '/' + quota,
          '◆ ' + collected + '/' + count + (rescue ? ' ★' : ''),
          grid[target.y][target.x] ? 'drain' : got ? 'againFlip' : 'prime',
        );
        return;
      }
      bar(
        '↻ ' + flips,
        (got ? '✓' : '○') + '   ★ ' + Number(rescue),
        shoveled > now ? 'thrown' : grid[target.y][target.x] ? 'drain' :
          got && exit.y < 6 ? 'againFlip' : scoopTarget(1) || scoopTarget(-1) ? 'shovel' : 'hint',
      );
    }
    function action(i, h) {
      if (!h || spin > 0) return;
      if (!i) turn();
      else if (saved.length) {
        ({ lane, caught, queue, collected, mouse, key, exit, friend, grid, got, rescue, clock, plug, timer } =
          JSON.parse(saved.pop()));
        flips--;
        shoveled = 0;
        hold = null;
        falling.clear();
        previous = latch = null;
        loaded = [];
      }
    }
    function down(x, y, id) {
      if (spin > 0) return;
      if (chute && Math.abs(y - 265) < 67 && Math.abs(x - 230) > 90) {
        lane = x < 230 ? -1 : 1;
        return;
      }
      if (tour && Math.abs(x - (chute ? 230 : 107)) < (chute ? 65 : 43) && Math.abs(y - 265) < 35) {
        if (mouse.y !== 6) plug = !plug;
        else spark(chute ? 230 : 109, 265, false);
        return;
      }
      if (hold) return;
      latch = null;
      hold = { x: clamp(Math.round((x - 50) / 36), 0, 10), id, at: clock };
      if (Math.abs(x - X(mouse.x)) < 24 && Math.abs(y - Y(mouse.y + 1)) < 22 &&
          (scoopTarget(1) || scoopTarget(-1))) {
        hold = { ...hold, grain: true, x: mouse.x, atX: mouse.x, atY: mouse.y, origin: x, side: 0 };
      }
    }
    return {
      draw,
      update,
      actions: ['flip', 'undo'],
      action,
      down,
      move(x, y, id) {
        if (hold?.id !== id) return;
        if (hold.grain) hold.side = Math.abs(x - hold.origin) > 24 ? Math.sign(x - hold.origin) : 0;
        else hold.x = clamp(Math.round((x - 50) / 36), 0, 10);
      },
      up(x, y, id) {
        if (hold?.id === id) {
          if (hold.grain) {
            if (Math.abs(x - hold.origin) > 24 && hold.atX === mouse.x && hold.atY === mouse.y)
              scoop(Math.sign(x - hold.origin));
          } else if (hold.at === clock) latch = { x: hold.x, until: now + 2.6 };
          hold = null;
        }
      },
      key(code, down) {
        if (code === 'Space' || code === 'Enter') return action(0, down);
        if (down && !hold && (code === 'KeyA' || code === 'KeyD')) scoop(code === 'KeyA' ? -1 : 1);
      },
      cancel() {
        hold = null;
        latch = null;
      },
      threeStars: () => I.t(ID + '.threeStars', { n: quota }),
      summary: () => t('flips') + ' ' + flips + '  ·  ★ ' + Number(rescue),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
