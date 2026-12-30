(() => {
  'use strict';
  const ID = 'comet-knot',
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

  function gong(x, y, c = salmon, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 30, 29, 5);
        oval(0, 0, 29, 29, c);
        oval(0, 0, 24, 24, tint('#ffe7a1', '#d89d46', -21, 42));
        oval(0, 0, 16, 16, null, soft, 1.2);
        oval(0, 0, 10, 10, tint(cream, c, -10, 19));
        path('M-17 -10Q-12 -18 -5 -19', null, paper, 2);
      },
      z,
    );
  }
  function bolt(x, y, z = 1, a = 0, c = blue) {
    group(
      x,
      y,
      () => {
        path(
          'M-11 -11Q-31 -18 -48 -3L-33 -3 -44 9 -29 7 -24 15 -10 9Z',
          tint(cream, gold, -13, 24),
          soft,
          1.5,
        );
        line(-29, 3, -18, 3, cream, 3);
        oval(0, 0, 18, 18, tint('#edf1d8', c, -16, 25));
        path('M-10 -8Q-4 -15 3 -11', null, paper, 3.5);
        dot(7, 5, 2.4);
      },
      z,
      a,
    );
  }
  function post(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 21, 19, 7);
        box(-15, -11, 30, 33, 9, tint(sand, '#bd8152', -8, 29));
        for (let i of [-8, 4, 11]) line(i, 1, i - 1, 16, soft, 1.1);
        oval(0, -9, 15, 10, cream);
        oval(0, -9, 8, 5, null, soft, 1.4);
      },
      z,
    );
  }
  function shield(x, y, a = 0, z = 1) {
    group(
      x,
      y,
      () => {
        plank(-45, -15, 90);
        plank(-45, 4, 90);
        box(-7, -16, 14, 41, 4, green);
        dot(0, -6, 2, cream);
        dot(0, 17, 2, cream);
      },
      z,
      a,
    );
  }
  function salvo(lv, round, rounds, record) {
    const rng = seed(lv + tour * 14 + shuffle + round * 117),
      phi = lv === 0 ? 0 : rng() * TAU,
      dir = (lv + round) % 2 ? -1 : 1,
      omega = 1.64 + lv * 0.14,
      pivot = { x: 230, y: 263 },
      p = (x, y) => ({
        x: 230 + Math.cos(phi) * x - dir * Math.sin(phi) * y,
        y: 263 + Math.sin(phi) * x + dir * Math.cos(phi) * y,
      }),
      orbit = (a, r) => p(r * Math.cos(a), r * Math.sin(a)),
      rad = 121 + Math.floor(rng() * 31),
      theta = 2.26 + rng() * 0.74,
      g = orbit(theta, rad),
      release = theta + 0.42 + rng() * 0.21,
      end = orbit(release, rad),
      g2 = {
        x: end.x + Math.cos(phi + dir * (release + Math.PI / 2)) * 117,
        y: end.y + Math.sin(phi + dir * (release + Math.PI / 2)) * 117,
      },
      s = orbit(theta - 0.24, 71),
      speed = lv === 0 ? 120 : 124 + rng() * 49;
    const transfer = theta + 0.68 + quest * 0.04,
      hub = orbit(transfer, 68),
      reach = rad - 68,
      delta = 0.84 + quest * 0.055,
      blueSpot = phi + dir * (transfer + delta),
      second = transfer + delta + 0.65,
      blueGong = { x: hub.x + Math.cos(blueSpot) * reach, y: hub.y + Math.sin(blueSpot) * reach };
    const winding = quest > 6,
      deviation = winding ? ((quest + round) % 2 ? 48 : -48) : 0;
    let attached = false,
      C = { x: 230, y: 263 },
      spool = 0;
    function canHook() {
      return (
        radial > 86 &&
        hits === 1 &&
        !attached &&
        state === 2 &&
        Math.abs(Math.sin((angle - phi - dir * transfer) * 0.5)) < 0.125
      );
    }
    if (quest) {
      let target = phi + dir * second;
      g2.x = hub.x + reach * Math.cos(target) - dir * 116 * Math.sin(target);
      g2.y = hub.y + reach * Math.sin(target) + dir * 116 * Math.cos(target);
    }
    let variant = (lv + round) % 3,
      tilt = variant === 0 ? 0 : variant === 1 ? 0.49 : -0.37;
    let ammo = [
      [0, -79, 0, 0],
      [
        rad * Math.cos(tilt) + Math.sin(tilt) * speed * 0.66,
        rad * Math.sin(tilt) - Math.cos(tilt) * speed * 0.66,
        rad * Math.cos(tilt),
        rad * Math.sin(tilt),
      ],
    ];
    if (winding) {
      ammo[1][2] += deviation * Math.cos(tilt);
      ammo[1][3] += deviation * Math.sin(tilt);
    }
    if (lv > 0) ammo.push(variant === 2 ? [85, 3, 73, 48] : [69, -135, 69, -52]);
    if (lv >= 4 || tour) ammo.push([10, -164, 58, -38]);
    if (lv >= 8) ammo.push([100, 111, 39, 70]);
    const shots = ammo.map(([x, y, u, v], i) => ({
      i,
      ...p(x, y),
      end: p(u, v),
      z: i === 3 || (i === 1 && variant === 1) ? 1.23 : 1,
    }));
    let picked = [],
      time = 0,
      state = 0,
      dart = null,
      trail = [],
      hits = 0,
      tries = 0,
      touch = null,
      angle = 0,
      radial = 0,
      lead,
      main,
      twist = 1,
      velocity = 0,
      cut = false,
      steered = false;
    const turnLimit = Math.PI * 24 / 180;
    const canSteer = () => state === 3 && time < .84 && !steered;
    function steer(by) {
      if (!canSteer()) return;
      const heading = Math.atan2(dart.vy, dart.vx);
      const turn = clamp(Math.atan2(Math.sin(by),Math.cos(by)), -turnLimit, turnLimit);
      const v = Math.hypot(dart.vx, dart.vy);
      dart.vx = v * Math.cos(heading + turn);
      dart.vy = v * Math.sin(heading + turn);
      angle += turn;
      steered = true;
      spark(dart.x,dart.y);
    }
    function prep() {
      if (picked.length !== 2) return;
      let [a, b] = picked.sort(
        (x, y) => Math.hypot(x.end.x - 230, x.end.y - 263) - Math.hypot(y.end.x - 230, y.end.y - 263),
      );
      lead = a;
      main = b;
      radial = clamp(dist(230, 263, b.end.x, b.end.y) + [0, -48, 48][spool], 36, 207);
      angle = Math.atan2(b.end.y - 263, b.end.x - 230);
      twist = Math.sign((b.end.x - 230) * (b.end.y - b.y) - (b.end.y - 263) * (b.end.x - b.x));
      velocity = ((omega * twist) / b.z) * (winding ? clamp(136 / radial, 0.72, 1.48) : 1);
    }
    function select(x, y, X, Y) {
      if (state || !touch) return;
      for (let b of shots)
        if (gap1(b.x, b.y, x, y, X, Y) < 31 && !touch.used.includes(b)) {
          touch.used.push(b);
          if (picked.includes(b)) {
            if (picked.length === 2) picked = [b];
            continue;
          }
          if (picked.length === 2) picked = [lead];
          picked.push(b);
          prep();
          spark(b.x, b.y);
        }
    }
    function point(a) {
      return { x: C.x + Math.cos(a) * radial, y: C.y + Math.sin(a) * radial };
    }
    function action(i, h) {
      if (!h) return;
      if (i && winding && state === 0 && picked.length === 2) {
        spool = (spool + 1) % 3;
        prep();
        return;
      }
      if (i) {
        spool = 0;
        C = { x: 230, y: 263 };
        attached = false;
        state = 0;
        dart = null;
        hits = 0;
        trail = [];
        picked = [];
        cut = false;
        touch = null;
        return;
      }
      if (!state && picked.length === 2) {
        prep();
        tries++;
        state = 1;
        time = 0;
        trail = [];
        hits = 0;
        cut = false;
      } else if (state === 2) {
        if (quest && !attached) {
          if (!canHook()) {
            spark(hub.x, hub.y, false);
            return;
          }
          attached = true;
          C = hub;
          angle = phi + dir * transfer;
          radial -= 68;
          velocity *= 1.23;
          time = 0;
          dart = point(angle);
          spark(hub.x, hub.y);
          trail = [];
          return;
        }
        cut = true;
        steered = false;
        state = 3;
        dart = {
          ...point(angle),
          vx: -Math.sin(angle) * radial * velocity,
          vy: Math.cos(angle) * radial * velocity,
        };
        time = 0;
      }
    }
    function update(dt) {
      if (!state) return;
      time += dt;
      if (state === 1) {
        if (time > 0.74) {
          if (lead.i !== 0) {
            state = 4;
            spark(lead.end.x, lead.end.y, false);
            return;
          }
          spark(230, 263);
          state = 2;
          dart = point(angle);
          time = 0;
        }
        return;
      }
      if (state === 4) return;
      if (state === 2) {
        let aim = point(angle),
          dx = g2.x - aim.x,
          dy = g2.y - aim.y;
        if (quest && !attached && hits && Math.abs(Math.sin((angle - phi - dir * transfer) * 0.5)) < 0.36)
          dt *= 0.27;
        if ((!quest || attached) && hits && Math.abs(dx * Math.cos(angle) + dy * Math.sin(angle)) < 62)
          dt *= 0.34;
        angle += velocity * dt;
        dart = point(angle);
      } else {
        dart.x += dart.vx * dt;
        dart.y += dart.vy * dt;
      }
      if (!trail.length || dist(trail.at(-1).x, trail.at(-1).y, dart.x, dart.y) > 9) trail.push({ ...dart });
      if (!attached && !quest && dist(dart.x, dart.y, s.x, s.y) < 36) {
        state = 4;
        spark(dart.x, dart.y, false);
        return;
      }
      if (!hits && dist(dart.x, dart.y, g.x, g.y) < 39) {
        hits++;
        spark(g.x, g.y);
      }
      if (attached && hits === 1 && !cut && dist(dart.x, dart.y, blueGong.x, blueGong.y) < 28) {
        hits++;
        spark(blueGong.x, blueGong.y);
      }
      if (hits === (quest ? 2 : 1) && cut && dist(dart.x, dart.y, g2.x, g2.y) < 36) {
        hits++;
        spark(g2.x, g2.y);
      }
      if (
        hits === (quest ? 3 : 2) ||
        time > (quest ? 11 : 6.6) ||
        dart.x < 1 ||
        dart.x > 459 ||
        dart.y < 1 ||
        dart.y > 529
      ) {
        state = 4;
        if (hits > (quest ? 2 : tour ? 1 : 0)) record(hits, tries);
      }
    }
    function draw() {
      if (rounds > 1)
        for (let i = 0; i < rounds; i++) {
          let x = 230 + (i - (rounds - 1) / 2) * 57;
          box(x - 21, 473, 42, 36, 11, i < round ? green : i === round ? gold : paper, soft);
          txt(x, 491, i < round ? '✓' : i + 1, 21, ink);
        }
      if (state === 0 && picked.length === 2 && lead.i === 0) {
        dash(() => oval(230, 263, radial, radial, null, green, 2.3));
        for (let i of [0.7, 1.9]) {
          let a = angle + twist * i,
            q = point(a);
          arrow(q.x, q.y, a + (twist * Math.PI) / 2, green, 0.75);
        }
      }
      trail.slice(-90).forEach((v, i) => dot(v.x, v.y, 2.5, '#af704248'));
      if (canSteer()) {
        const a = Math.atan2(dart.vy,dart.vx);
        ctx.beginPath();
        ctx.moveTo(dart.x,dart.y);
        ctx.arc(dart.x,dart.y,149,a-turnLimit,a+turnLimit);
        ctx.closePath();
        ctx.fillStyle = '#e5ae4350';
        ctx.fill();
        for (const k of [-1,0,1]) {
          let end = a + k*turnLimit;
          dash(() => line(dart.x,dart.y,dart.x+149*Math.cos(end),dart.y+149*Math.sin(end),k ? soft : pine,2.7));
        }
        track(104,15,252,1-time/.84,gold);
      }
      if (!attached) gong(g.x, g.y);
      if (!quest || attached) gong(g2.x, g2.y, gold, 0.82);
      if (attached) {
        gong(blueGong.x, blueGong.y, blue, 0.76);
        if (hits >= 2) settle(blueGong.x, blueGong.y, pine);
        dash(() => oval(hub.x, hub.y, radial, radial, null, green));
      }
      if (quest) {
        if (!attached && state === 2 && hits) {
          let mark = point(phi + dir * transfer);
          dash(() => oval(mark.x, mark.y, 25, 25, canHook() ? '#c7eac0' : null, pine, 3));
          if (canHook()) txt(230, 39, t('hook'), 26, pine, 285);
        }
        oval(hub.x, hub.y, 26, 26, canHook() ? '#b4d994' : '#dbe6bd', pine, canHook() ? 5 : 2);
        post(hub.x, hub.y, 0.78);
      }
      if (hits && !attached) settle(g.x, g.y, pine);
      if (hits > (quest ? 2 : 1)) settle(g2.x, g2.y, pine);
      if (!attached && !quest) shield(s.x, s.y, phi + dir * (theta - 0.24) + Math.PI / 2, 0.87);
      if (!attached) post(230, 263);
      if (state < 2) {
        let moving = (b) => {
          let dest = b === main && winding ? point(angle) : b.end;
          return state === 0 ? b : { x: mix(b.x, dest.x, time / 0.74), y: mix(b.y, dest.y, time / 0.74) };
        };
        if (picked.length === 2) {
          let a = moving(lead),
            b = moving(main);
          line(a.x, a.y, b.x, b.y, soft, 5);
          dash(() => line(a.x, a.y, b.x, b.y, cream, 2));
        }
        for (let v of shots) {
          if (state && !picked.includes(v)) continue;
          let q = moving(v);
          dash(() => line(q.x, q.y, v.end.x, v.end.y, soft));
          if (picked.includes(v) || lv === 0) oval(q.x, q.y, 26, 26, null, pine, 2.6);
          bolt(q.x, q.y, v.z, Math.atan2(v.end.y - v.y, v.end.x - v.x), v.i === 0 ? green : blue);
        }
      } else if (state < 4 || (dart && hits)) {
        if (!dart) return;
        if (!cut) {
          line(C.x, C.y, dart.x, dart.y, canHook() ? green : soft, 5);
          dash(() => line(C.x, C.y, dart.x, dart.y, cream, 2));
          if (!quest || attached)
            dash(() =>
              line(
                dart.x,
                dart.y,
                dart.x - Math.sin(angle) * twist * 173,
                dart.y + Math.cos(angle) * twist * 173,
                pine,
                3,
              ),
            );
          if (!attached) bolt(230, 263, 0.77, phi, green);
        }
        bolt(dart.x, dart.y, 1, angle + (twist * Math.PI) / 2);
      }
      control(
        0,
        state >= 1 ? (quest && !attached ? 'hook' : 'cut') : 'cast',
        (!state && picked.length === 2) || (state === 2 && (!quest || attached || canHook())),
      );
      if (winding && !state && picked.length === 2 && phase === 'live') {
        el('act2').disabled = false;
        put('act2', t('spool') + ' ' + ['±0', '−48', '+48'][spool]);
        txt(230, 29, '↔ ' + Math.round(radial), 24, ink);
      } else control(1, 'restart', picked.length > 0);
      bar(
        !tour && hits === 2 ? '◎ 1 / 1  + ★' : '◎ ' + hits + ' / ' + (quest ? 3 : tour ? 2 : 1),
        '× ' + tries,
        canSteer() ? 'bend'
          : quest && state === 2
          ? attached
            ? 'blueAim'
            : 'prime'
          : winding && !state && picked.length === 2
            ? 'prime2'
            : state === 4 && hits === 1
              ? 'againShot'
              : hits
                ? 'intro'
                : state === 4 || (picked.length === 2 && lead.i !== 0)
                  ? 'need'
                  : picked.length === 2
                    ? 'arc'
                    : 'hint',
      );
    }
    return {
      draw,
      update,
      advice: true,
      actions: ['cast', 'restart'],
      key(code, h) {
        if (!h) return;
        if (code === 'Space' || code === 'Enter') action(0,true);
        else if (code === 'ArrowLeft' || code === 'ArrowRight') steer(code === 'ArrowRight' ? turnLimit : -turnLimit);
      },
      action,
      down(x, y, id) {
        if (canSteer()) {
          if (dist(x,y,dart.x,dart.y)>6)
            steer(Math.atan2(y-dart.y,x-dart.x) - Math.atan2(dart.vy,dart.vx));
          return;
        }
        if (quest && state === 2) {
          action(0, true);
          return;
        }
        touch = { x, y, id, used: [] };
        select(x, y, x, y);
      },
      move(x, y, id) {
        if (touch?.id === id) {
          select(touch.x, touch.y, x, y);
          touch.x = x;
          touch.y = y;
        }
      },
      up() {
        touch = null;
      },
      cancel() {
        touch = null;
      },
      threeStars: () => I.t(ID + '.threeStars', { n: rounds + 2 }),
      summary: () => t('try') + ' ' + tries + '   ◎ ' + hits + '/2',
    };
  }
  function create(lv) {
    const rounds = lv < 2 ? 1 : lv < 8 ? 2 : 3;
    let round = 0,
      hits = 0,
      tries = 0;
    function record(a, b) {
      hits += a;
      tries += b;
      if (++round === rounds) {
        complete(
          900 * rounds + (hits - rounds) * 460 - Math.min(490, tries * 35),
          rate(true, tries < rounds * 3, hits === rounds * (quest ? 3 : 2) && tries <= rounds + 2),
        );
      } else {
        const summary = game.summary;
        Object.assign(game, salvo(lv, round, rounds, record));
        game.summary = summary;
      }
    }
    let game = salvo(lv, round, rounds, record);
    game.summary = () => t('try') + ' ' + tries + '  ◎ ' + hits + '/' + rounds * (quest ? 3 : 2);
    return game;
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
