(() => {
  'use strict';
  const ID = 'recoil-jar',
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
  const tracks = 6,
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
            (game.advice ? '\n\n' + t('advice') + '\n\n' + t('portion') : '')
          : t('title') + '　' + el('levels').textContent;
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
      !['Space', 'KeyA', 'KeyD', 'KeyL', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter',
        'Digit1', 'Digit2', 'Digit3'].includes(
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

  function pig(x, y, z = 1, a = -2.6) {
    group(
      x,
      y,
      () => {
        for (let i of [-1, 1]) {
          oval(i * 14, 15, 5, 8, '#ec9274');
          path(`M${i * 7} -14q${i * 18} -21 ${i * 12} 7Z`, '#ee9980');
        }
        oval(0, 0, 24, 19, tint('#ffd9b5', '#ee997d', -21, 37));
        box(-9, -17, 18, 3, 1, ink);
        for (let i of [-1, 1]) {
          dot(11 * i, -2, 2.4);
          oval(16 * i, 4, 5, 3, '#dc785e', null);
        }
        oval(0, 6, 10, 7, '#ef957a');
        dot(-4, 6, 1.7);
        dot(4, 6, 1.7);
        group(
          0,
          0,
          () => {
            box(19, -7, 15, 14, 4, green);
            box(30, -9, 7, 18, 3, gold);
            line(22, -3, 28, -3, cream);
          },
          1,
          a,
        );
      },
      z,
    );
  }
  function bulls(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 24, 23, 4);
        for (let i = 3; i > 0; i--)
          oval(0, 0, 8 * i, 8 * i, i % 2 ? salmon : paper, i === 3 ? ink : red, 1.4);
        path('M-18 -9q2 -6 9 -9', null, cream, 2);
        dot(-5, -20, 1.5, cream);
      },
      z,
    );
  }
  function create(lv) {
    const rng = seed(491 + shuffle + lv + tour * 100),
      alt = lv % 2 ? -1 : 1,
      n = lv < 3 ? 1 : lv < 9 ? 2 : 3,
      G = 578,
      F = lv === 0 ? 194 : 232;
    const platforms = Array.from({ length: n + 1 }, (_, i) => {
      let a = i % 2 ? alt : -alt,
        x = 230 + a * (92 + rng() * 41),
        y = (n === 1 ? 331 : 451) - i * (n > 1 ? 107 + rng() * 6 : lv === 0 ? 35 : 110);
      return { x, y, w: i === 0 ? 132 : lv === 0 ? 185 : 132 - lv * 2 };
    });
    const targets = [],
      coins = [];
    for (let i = 0; i < n; i++) {
      const p = platforms[i],
        q = platforms[i + 1],
        s = Math.sign(q.x - p.x);
      targets.push({ x: p.x - s * 64, y: p.y - 23, done: false });
      coins.push({ x: (p.x + q.x) / 2, y: p.y - (lv === 0 ? 140 : 172), done: false });
    }
    let motion = 0,
      receipts = [],
      index = 0,
      player = { x: platforms[0].x, y: platforms[0].y - 23, vx: 0, vy: 0 },
      aim = null,
      shots = [],
      locked = 0,
      pulse = null,
      spent = 0,
      mark = 0,
      drops = 0,
      air = false,
      bolts = [],
      angle = alt > 0 ? Math.PI : 0;
    const unit = (x, y) => Math.atan2(y - player.y, x - player.x);
    const fans = ['#509283', '#cc804b', '#698ab6'];
    function aimHit(a) {
      return targets.find(
        (v) =>
          (quest || !v.done) &&
          gap1(v.x, v.y, player.x, player.y, player.x + 800 * Math.cos(a), player.y + 800 * Math.sin(a)) < 26,
      );
    }
    function blowing(i, trial) {
      let wind = (i + quest) % 2 ? -1 : 1;
      if (targets[i].reverse) wind *= -1;
      if (trial && trial === targets[i]) wind *= -1;
      return wind;
    }
    function hammer(at, i) {
      return {
        x: 230 + Math.sin(at * 1.8 + i * 1.6) * 85,
        y: platforms[i].y - 132 + Math.cos(at * 3.6 + i * 3.2) * 67,
      };
    }
    function fire(a) {
      if (shots.length >= 3) return;
      shots.push(a);
      spent++;
      angle = a;
      let hit = aimHit(a);
      receipts.push(hit ? { hit, done: hit.done, reverse: hit.reverse } : null);
      if (hit) {
        hit.done = true;
        hit.reverse = !hit.reverse;
        spark(hit.x, hit.y);
      }
      bolts.push({ x: player.x, y: player.y, a });
    }
    function launch(arr) {
      let p = { ...player };
      for (let a of arr) {
        p.vx -= Math.cos(a) * F;
        p.vy -= Math.sin(a) * F;
      }
      return p;
    }
    function step(p, dt, at, trial) {
      if (quest && p.x > 169 && p.x < 291) {
        for (let i = 0; i < n; i++)
          if (p.y < platforms[i].y - 82 && p.y > platforms[i].y - 162) {
            p.vx += blowing(i, trial) * (94 + quest * 19) * dt;
            break;
          }
      }
      let old = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt + (G * dt * dt) / 2;
      p.vy += G * dt;
      if (tour && !quest)
        for (let i = 0; i < n; i++) {
          let h = hammer(at, i);
          if (dist(h.x, h.y, p.x, p.y) < 30) return -1;
        }
      if (p.y > 540 || p.x < 6 || p.x > 454 || p.y < 8) return -1;
      for (let i = n; i >= index; i--) {
        const q = platforms[i];
        if (old <= q.y - 23 && p.y > q.y - 23 && Math.abs(p.x - q.x) < q.w / 2 + 9) return i + 1;
      }
      return 0;
    }
    function precise(a) {
      if (shots.length !== 2 || air) return a;
      for (let i = 0; i <= 10; i++) {
        let b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.017;
        let p = launch([...shots, b]),
          trial = quest ? aimHit(b) : null;
        for (let j = 1; j < 245; j++) {
          let r = step(p, 1 / 120, motion + j / 120, trial);
          if (r > index + 1) return b;
          if (r) break;
        }
      }
      return a;
    }
    function update(dt) {
      if (aim || pulse) return;
      motion += dt;
      for (let b of bolts) {
        b.x += Math.cos(b.a) * dt * 795;
        b.y += Math.sin(b.a) * dt * 795;
      }
      bolts = bolts.filter((b) => b.x > 0 && b.x < W && b.y > 0 && b.y < H);
      if (!air) return;
      let r = step(player, dt, motion);
      for (let v of coins)
        if (!v.done && dist(v.x, v.y, player.x, player.y) < 39) {
          v.done = true;
          spark(v.x, v.y);
        }
      if (!r) return;
      air = false;
      aim = null;
      if (r === -1) {
        spark(player.x, player.y, false);
        mark = now + 1.7;
        drops++;
        locked = 0;
        shots = [];
        receipts = [];
      } else {
        index = r - 1;
        spark(player.x, player.y);
      }
      const q = platforms[index];
      player = {
        x: r < 0 ? q.x : clamp(player.x, q.x - q.w * 0.46, q.x + q.w * 0.46),
        y: q.y - 23,
        vx: 0,
        vy: 0,
      };
      if (index === n) {
        let a = targets.every((v) => v.done);
        complete(
          500 +
            n * 360 +
            targets.filter((v) => v.done).length * 95 +
            coins.filter((v) => v.done).length * 145 -
            Math.min(350, spent * 11 + drops * 25),
          rate(true, a, a && coins.every((v) => v.done)),
        );
      }
    }
    function draw() {
      let trial =
        quest && aim && shots.length < 3 && dist(aim.x, aim.y, player.x, player.y) > 23
          ? aimHit(precise(unit(aim.x, aim.y)))
          : null;
      let lining = quest && (aim || shots.length || air);
      if (quest)
        for (let i = 0; i < n; i++) {
          let y = platforms[i].y - 162,
            c = fans[i],
            v = targets[i],
            wind = blowing(i, trial),
            hot = trial === v;
          box(169, y, 122, 80, 16, c + (lining ? '10' : '22'), c, hot ? 3.6 : 1.6);
          if (lining) {
            let x = platforms[i].x > 230 ? 394 : 66;
            box(x - 26, y + 22, 52, 36, 14, hot ? '#fff1ac' : paper, c, 2.5);
            arrow(x, y + 40, wind > 0 ? 0 : Math.PI, c, 1.23);
          } else for (let j = 0; j < 3; j++) arrow(190 + j * 39, y + 40, wind > 0 ? 0 : Math.PI, c, 0.86);
          dash(() => oval(v.x, v.y, 30, 30, null, c, 3.5));
        }
      for (let i = 0; i <= n; i++) {
        let q = platforms[i];
        plank(q.x - q.w / 2, q.y, q.w, 1, i <= index ? '#b0c492' : '#ecc685');
        if (i === n) flag(q.x, q.y, salmon, 1, q.x > 230);
        if (tour && !quest && i < n) {
          let h = hammer(motion, i);
          oval(h.x, h.y, 17, 17, salmon);
          path(`M${h.x - 6} ${h.y - 6}l12 12m-12 0l12 -12`, null, cream, 4);
        }
      }
      for (let v of targets) {
        if (v.done && !quest) settle(v.x, v.y, pine);
        else {
          bulls(v.x, v.y);
          if (v.done) settle(v.x, v.y, pine);
        }
      }
      for (let v of coins)
        if (!v.done) {
          oval(v.x, v.y, 19, 19, '#ffdd7f45', null);
          jewel(v.x, v.y, 15);
        }
      let arr = pulse ? [shots[pulse.slot]] : shots.slice();
      if (aim && dist(player.x, player.y, aim.x, aim.y) > 23 && arr.length < 3) {
        angle = precise(unit(aim.x, aim.y));
        arr.push(angle);
        dash(() =>
          line(player.x, player.y, player.x + 700 * Math.cos(angle), player.y + 700 * Math.sin(angle), soft),
        );
      }
      let r = 0,
        destination = null;
      if (!arr.length && phase === 'ready' && !quest) {
        let sign = Math.sign(platforms[1].x - player.x);
        arr.push(sign > 0 ? Math.PI : 0, Math.PI / 2, Math.PI / 2);
      }
      if (arr.length) {
        let q = launch(arr),
          a = Math.atan2(q.vy, q.vx);
        for (let i = 1; i <= 240; i++) {
          r = step(q, 1 / 120, motion + i / 120, trial);
          if (i % 5 === 0) {
            if (quest) dot(q.x, q.y, 6.4, paper);
            dot(q.x, q.y, quest ? 4.2 : 3.1, quest ? pine : '#638262b0');
          }
          if (r) break;
        }
        if (r > 0) {
          destination = q;
          oval(q.x, q.y + 20, 23, 8, '#94c69866', pine, 3.6);
          if (r > index + 1) settle(q.x, Math.max(20, q.y - 12), pine);
        } else settle(clamp(q.x, 18, W - 18), clamp(q.y, 18, H - 18), red, false);
        arrow(player.x + 48 * Math.cos(a), player.y + 48 * Math.sin(a), a, pine, 1.26);
      }
      if (aim && phase === 'live') {
        let left = player.x > 230 ? 73 : 387;
        box(left - 73, 474, 146, 50, 12, paper, sand);
        arrow(left - 46, 500, angle, soft, 0.97);
        txt(left + 24, 501, Math.round(((angle * 180) / Math.PI + 360) % 360) + '°', 25, ink, 76);
      }
      pig(player.x, player.y, 1, angle);
      for (let v of bolts)
        group(
          v.x,
          v.y,
          () => {
            box(-7, -5, 15, 10, 2, sand);
            line(-5, 1, 6, 2, soft);
          },
          1,
          v.a,
        );
      if (!air && shots.length === 1 && lv < 2) {
        let x = player.x,
          y = player.y + 75;
        dash(() => oval(x, y, 20, 20, null, green, 2));
        arrow(x, y, Math.PI / 2, green);
      }
      for (let i = 0; i < 3; i++) {
        let x = 174 + i * 56;
        const chosen = pulse?.slot === i;
        const stored = pulse ? shots : arr;
        box(x - 22, 481, 44, 42, 11, chosen ? '#fed16c' : i < locked ? '#c7e8ee'
          : stored.length > i ? '#f7df9f' : paper, chosen ? pine : soft, chosen ? 3.5 : 1.4);
        if (i < stored.length) arrow(x, 502, stored[i] + Math.PI, i === shots.length ? soft : pine);
        if (shots.length > 1 && i < shots.length) txt(x - 15, 488, i + 1, 12, ink, 12);
      }
      control(0, 'blast', !!shots.length && !pulse);
      control(1, 'undo', shots.length > locked && !pulse);
      bar(
        '◎ ' + tally(targets.filter((v) => v.done).length, n),
        '★ ' + tally(coins.filter((v) => v.done).length, n),
        phase === 'ready'
          ? 'hint'
          : pulse
            ? 'single'
            : !aim && locked && shots.length === locked
              ? 'stored'
              : aim
            ? shots.length === 2 && r > index + 1
              ? 'fine'
              : 'focus'
            : mark > now
              ? 'drop'
              : !arr.length
                ? quest
                  ? 'prime'
                  : 'hint'
                : r > index + 1
                  ? 'goNow'
                  : shots.length === 3
                    ? 'portionShort'
                    : 'more',
      );
    }
    function burst(slot = -1) {
      const impulses = slot < 0 ? shots.splice(0) : shots.splice(slot, 1);
      if (!impulses.length) return;
      player = launch(impulses);
      // All corks already hit their targets. A saved impulse must not be
      // refunded after a jump or undo a wind reversal used in flight.
      receipts = [];
      locked = shots.length;
      air = true;
      mark = 0;
      aim = null;
      spark(player.x, player.y);
    }
    const slotAt = (x, y) => y < 474 ? -1 : Math.round((x - 174) / 56);
    function hold(slot, id) {
      if (aim || pulse || shots.length < 2 || slot < 0 || slot >= shots.length) return false;
      pulse = { slot, id };
      return true;
    }
    function action(i, h) {
      if (!h || !shots.length || pulse || (i && shots.length <= locked)) return;
      if (i) {
        shots.pop();
        let v = receipts.pop();
        if (v) {
          v.hit.done = v.done;
          v.hit.reverse = v.reverse;
        }
        spent--;
      } else burst();
    }
    return {
      advice: true,
      draw,
      update,
      actions: ['blast', 'undo'],
      down(x, y, id) {
        if (hold(slotAt(x, y), id) || pulse) return;
        if (!aim && shots.length < 3) aim = { x, y, id };
      },
      move(x, y, id) {
        if (aim?.id === id) aim = { x, y, id };
      },
      up(x, y, id) {
        if (pulse?.id === id) {
          const { slot } = pulse;
          pulse = null;
          if (slotAt(x, y) === slot) burst(slot);
          return;
        }
        if (aim?.id !== id) return;
        aim = null;
        if (dist(x, y, player.x, player.y) > 23) fire(precise(unit(x, y)));
      },
      key(code, down) {
        if (code === 'Space' || code === 'Enter') return action(0, down);
        if (!code.startsWith('Digit')) return;
        const slot = Number(code.at(-1)) - 1;
        if (down) hold(slot, code);
        else if (pulse?.id === code) {
          pulse = null;
          burst(slot);
        }
      },
      cancel() {
        pulse = null;
        aim = null;
      },
      action,
      threeStars: () => t('threeStars'),
      summary: () =>
        t('step') +
        ' ' +
        spent +
        '  ·  ◎ ' +
        targets.filter((v) => v.done).length +
        '/' +
        n +
        '  ★ ' +
        coins.filter((v) => v.done).length +
        '/' +
        n,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
