(() => {
  'use strict';
  const ID = 'key-bazaar',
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

  function knight(x, y, z = 1, sword = false, left = false) {
    group(
      x,
      y,
      () => {
        shadow(0, 19, 25, 6);
        for (let i of [-1, 1]) oval(i * 10, 14, 7, 6, '#99634a');
        box(-15, -3, 30, 18, 7, green);
        ribbon(-2, 0, -0.05);
        animal(0, -12, 'bear', 0.73, 0.04);
        path('M-19 -19Q-20 -38 -2 -39Q16 -39 18 -21L-3 -24Z', tint('#bbd5cd', '#76aaa4', -39, 20));
        path('M-3 -38Q-7 -55 -22 -46Q-13 -47 -8 -37Z', salmon);
        box(-24, -24, 47, 6, 3, '#a1bfb6');
        group(
          15,
          7,
          () => {
            path('M-4 -5L-5 -32 0 -43 5 -33 4 -6Z', '#e8ede1');
            line(0, -9, 0, -32, blue, 1.3);
            box(-11, -9, 22, 5, 2, gold);
            oval(0, 0, 5, 6, sand);
          },
          0.86,
          sword ? 1.14 : 0.56,
        );
      },
      z,
      0,
      left,
    );
  }
  function chest(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 16, 20, 5);
        box(-20, -15, 40, 30, 7, tint('#faab62', '#bc6345', -15, 33));
        box(-20, -5, 40, 5, 2, gold);
        box(-5, -6, 10, 12, 3, cream);
        dot(0, -1, 2);
        for (let i of [-1, 1]) {
          line(14 * i, -11, 14 * i, 11, gold, 3);
        }
        shine(9, -21, 0.63);
      },
      z,
    );
  }
  function create(lv) {
    const builder = quest > 6;
    let bridge = null,
      spent = 0;
    const rng = seed(479 + lv * 29 + tour * 21 + shuffle),
      rows = lv < 2 ? 4 : 5,
      rooms = quest ? 5 : 3,
      X = (i) => 38 + i * 64,
      Y = (j) => 391 - j * 69;
    let area,
      room = 0,
      bag = 0,
      moves = 0,
      gain = 0,
      mask = 0,
      loc,
      history = [],
      shop = false,
      options = [],
      ani = null,
      sold = [],
      maps = [],
      warn = 0;
    const directions = [0, 1, -1];
    function trans(p, d, m, borrow = false) {
      if (borrow) {
        const bit = 1 << directions.indexOf(d);
        if (p.borrowed || !(m & bit)) return null;
        m ^= bit;
      }
      let x = p.x,
        y = p.y;
      if (d === 0) {
        if (m & 1 || !area.floor[y + 1]?.[x]) return null;
        y++;
      } else {
        x = clamp(x + (d === 1 && m & 2 ? 2 : d < 0 && m & 4 ? -2 : d), 0, 6);
        if (x === p.x) return null;
        if ((m & 1 || (d < 0 && m & 4)) && area.floor[y + 1]?.[x]) y++;
        while (!area.floor[y][x]) y--;
      }
      if (area.trap?.x === x && area.trap.y === y) y = 0;
      return { x, y, borrowed: borrow || !!p.borrowed, gold: p.gold || (x === area.gem.x && y === area.gem.y) };
    }
    function reached(p) {
      return p.x === area.end && p.y === rows - 1;
    }
    function check(m, from = { x: 0, y: 0, gold: false }, allowLoan = false) {
      let seen = new Set(),
        q = [from],
        ok = 0;
      for (let p of q) {
        let k = p.x + 7 * p.y + (p.gold ? 50 : 0) + (p.borrowed ? 100 : 0);
        if (seen.has(k)) continue;
        seen.add(k);
        if (reached(p)) {
          ok = Math.max(ok, p.gold ? 2 : 1);
          continue;
        }
        for (let d of [-1, 0, 1]) {
          let v = trans(p, d, m);
          if (v) q.push(v);
          if (allowLoan) {
            const loan = trans(p,d,m,true);
            if (loan) q.push(loan);
          }
        }
      }
      return ok;
    }
    function make() {
      for (let trial = 0; trial < 500; trial++) {
        let floor = [Array(7).fill(true)];
        let span = lv === 0 ? 5 : 3 + Math.floor(rng() * 3),
          lo = 0;
        for (let y = 1; y < rows; y++) {
          if (trial < 460) lo = clamp(lo + (Math.floor(rng() * 6) - 2), 0, 7 - span);
          else lo = 0;
          floor.push(Array.from({ length: 7 }, (_, x) => trial >= 460 || (x >= lo && x < lo + span)));
        }
        let y = 1 + Math.floor(rng() * (rows - 2)),
          spots = [0, 1, 2, 3, 4, 5, 6].filter((i) => floor[y][i]);
        area = {
          floor,
          end: lo + span - 1,
          gem: { x: spots[Math.floor(rng() * spots.length)], y },
          trap: null,
        };
        if (tour) area.trap = { x: Math.min(6, lo + 1), y: rows - 1 };
        if (check(0) === 2 && check(1) && check(2) && (check(1) === 2 || check(2) === 2)) return area;
      }
    }
    function slots() {
      area.slots = [];
      if (!builder) return;
      let list = [];
      for (let y = 1; y < rows - 1; y++)
        for (let x = 0; x <= 6; x++) {
          if (!area.floor[y][x] || (area.gem.x === x && area.gem.y === y)) continue;
          area.floor[y][x] = false;
          let score = rng() + [0, 1, 2, 4].reduce((a, m) => a + 2 - check(m), 0);
          area.floor[y][x] = true;
          list.push({ x, y, score });
        }
      const gap = list.sort((u, v) => v.score - u.score)[0];
      area.floor[gap.y][gap.x] = false;
      area.slots.push(gap);
      for (let z = 0; z < 2; z++) {
        let proposals = [];
        for (let y = 1; y < rows - 1; y++)
          for (let x = 0; x <= 6; x++) {
            if (area.floor[y][x] || area.slots.some((s) => s.x === x && s.y === y)) continue;
            if (area.floor[y][x + 1] || area.floor[y][x - 1]) proposals.push({ x, y });
          }
        if (proposals.length) area.slots.push(proposals[Math.floor(rng() * proposals.length)]);
      }
    }
    function preview(m, p) {
      let best = check(m, p, true),
        slot = null;
      if (!bridge)
        for (let s of area.slots) {
          area.floor[s.y][s.x] = true;
          let k = check(m, p, true);
          area.floor[s.y][s.x] = false;
          if (k > best) {
            slot = s;
            best = k;
          }
        }
      return { best, slot };
    }
    for (let i = 0; i < rooms; i++) {
      maps.push(make());
      slots();
    }
    function enter() {
      area = maps[room];
      bridge = null;
      history = [];
      loc = { x: 0, y: 0, gold: false };
      ani = null;
      shop = room > 0;
      warn = 0;
      options = (quest ? [1, 2, 4] : [1, 2]).map((bit) => ({ bit, able: preview(mask ^ bit).best }));
      if (!options.some((o) => o.able)) options[0] = { bit: mask, reset: true, able: preview(0).best };
    }
    enter();
    function trade(i) {
      let o = options[i];
      if (!o?.able) return;
      sold.push(mask);
      gain += o.reset ? -gain : mask & o.bit ? -1 : 1;
      mask ^= o.bit;
      shop = false;
      spark(X(0), Y(0) - 23);
    }
    function step(d, borrow = false) {
      if (shop || ani) return;
      let v = trans(loc, d, mask, borrow);
      if (!v) {
        warn = now + 0.7;
        return;
      }
      warn = null;
      history.push(loc);
      moves++;
      ani = { from: loc, d, born: now };
      loc = v;
      if (v.gold && !ani.from.gold) spark(X(v.x), Y(v.y) - 22);
    }
    function update() {
      if (ani && now - ani.born > 0.21) {
        ani = null;
        if (reached(loc)) {
          bag += +loc.gold;
          spark(X(loc.x), Y(loc.y));
          if (room === rooms - 1) {
            complete(
              1200 + bag * 255 + gain * 97 + (builder ? (rooms - spent) * 93 : 0) - Math.min(650, moves * 7),
              rate(true, bag >= rooms - 1, bag === rooms),
            );
            return;
          }
          room++;
          enter();
        }
      }
    }
    function draw() {
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < 7; x++)
          if (area.floor[y][x]) {
            let drop = area.trap?.x === x && area.trap.y === y;
            plank(X(x) - 31, Y(y), 62, 1, drop ? '#dc8868' : y % 2 ? '#bfc993' : '#f0c383');
            if (drop) txt(X(x), Y(y) + 10, '×', 24, red);
          }
      if (builder) {
        if (!bridge)
          for (let s of area.slots) {
            let x = X(s.x),
              y = Y(s.y);
            dash(() => box(x - 29, y - 2, 58, 26, 6, '#fff4d4', soft));
            txt(x, y + 10, '+', 25, pine);
          }
        else {
          let x = X(bridge.x),
            y = Y(bridge.y);
          line(x - 23, y + 6, x + 23, y + 6, green, 5);
        }
      }
      flag(X(area.end), Y(rows - 1), salmon, 0.86, true);
      if (!loc.gold) chest(X(area.gem.x), Y(area.gem.y) - 22);
      if (!shop && !ani)
        for (let d of [-1, 0, 1]) {
          let v = trans(loc, d, mask);
          if (!v) continue;
          oval(X(v.x), Y(v.y) - 24, 22, 22, '#fefcf348', pine, 2.5);
          if (v.y < loc.y) dash(() => line(X(v.x), Y(loc.y) - 23, X(v.x), Y(v.y) - 49, green));
          arrow(X(v.x), Y(v.y) - 24, d === 0 ? -Math.PI / 2 : d === 1 ? 0 : Math.PI, pine, 0.84);
        }
      let f = ani ? Math.min(1, (now - ani.born) / 0.21) : 1;
      knight(
        X(ani ? mix(ani.from.x, loc.x, f) : loc.x),
        Y(ani ? mix(ani.from.y, loc.y, f) : loc.y) - 20 - Math.sin(f * Math.PI) * 21,
        0.92,
        ani?.d === 1,
        ani?.d === -1,
      );
      for (let i = 0; i < rooms; i++) {
        let x = 230 + (i - (rooms - 1) / 2) * 74;
        box(x - 27, 14, 54, 37, 14, i === room ? '#e9bd79' : i < room ? '#c5dab3' : paper, soft);
        txt(x, 33, i < room ? '✓' : i + 1, 24, ink);
        if (i < rooms - 1) line(x + 27, 33, x + 47, 33, soft);
      }
      if (shop) {
        for (let [i, o] of options.entries()) {
          let w = quest ? 151 : 227,
            x = 6 + i * w,
            icon = o.reset ? '↺' : ['↑', '→', '←'][i],
            bought = !!(o.bit & mask);
          box(x, 434, w - 8, 83, 15, o.able ? (bought ? '#d3e6d5' : '#ffebbc') : '#e3ddd1', soft);
          txt(
            x + (w - 8) / 2,
            460,
            (o.able === 2 ? '★ ' : o.able ? '✓ ' : '× ') +
              icon +
              (bought ? '  −' + (o.reset ? gain : 1) : '  +1'),
            24,
            o.able ? pine : red,
            w - 14,
          );
          txt(x + (w - 8) / 2, 493, t(bought ? 'buy' : ['climb', 'dash', 'leap'][i]), 22, ink, w - 15);
        }
      } else {
        if (mask && !loc.borrowed && !ani) {
          for (const [i,d] of directions.entries()) {
            if (!(mask & (1 << i))) continue;
            const x = quest ? 78 + 152*i : 118 + 221*i;
            const w = quest ? 144 : 212;
            const can = trans(loc,d,mask,true);
            if (can) {
              const px = X(can.x), py = Y(can.y)-24;
              dash(() => oval(px, py, 25, 25, '#fff4b04d', '#ad661e', 3));
              txt(px,py,['A','D','L'][i],21,'#8f501d');
            }
            box(x-w/2,434,w,85,13,can ? '#ffe6a4' : '#eee6d3',can ? '#b87428' : soft,2.6);
            txt(x,quest ? 446 : 453, ['A','D','L'][i] + ' · ' + (can ? '×1' : '–'),17,ink);
          }
        }
        if (quest) {
          for (let i = 0; i < 3; i++) {
            let x = 78 + 152 * i;
            txt(x, 469, ['↑', '→', '←'][i], 24, ink);
            txt(
              x,
              501,
              mask & (1 << i) ? t(['climb', 'dash', 'leap'][i]) : '✓',
              22,
              mask & (1 << i) ? red : pine,
              140,
            );
          }
        } else
          for (let i = 0; i < 2; i++) {
            let x = 16 + i * 221,
              b = !!(mask & (1 << i));
            txt(
              x + 102,
              481,
              b ? (i ? '→  ' : '↑  ') + t(i ? 'dash' : 'climb') : i ? t('dash') + '  ×' : t('jump') + '  ✓',
              22,
              b ? red : pine,
              194,
            );
          }
      }
      if (warn?.until > now && !shop && !ani) pin(X(warn.v.x), Y(warn.v.y) - 49);
      control(
        0,
        mask & 2 ? 'dash' : mask & 1 ? 'show' : 'jump',
        !shop && !ani && (((mask & 1) > 0 && !(mask & 2)) || !!trans(loc, mask & 2 ? 1 : 0, mask)),
      );
      control(1, 'undo', !shop && !ani && (room > 0 || !!history.length));
      bar(
        '⚑ ' + (room + 1) + ' / ' + rooms,
        '★ ' + Math.min(rooms, bag + Number(loc.gold && !reached(loc))) + '  ◉ ' + gain,
        shop
          ? 'shop'
          : !ani && !preview(mask, loc).best
            ? 'stuck'
            : mask && !loc.borrowed && directions.some(d=>trans(loc,d,mask,true))
              ? 'loan'
            : builder && !bridge
              ? 'prime2'
              : mask & 4
                ? 'vault'
                : mask & 1
                  ? 'climbing'
                  : mask & 2
                    ? 'swing'
                    : 'hint',
      );
    }
    function down(x, y) {
      if (shop) {
        if (y >= 411) trade(quest ? clamp(Math.floor((x - 2) / 151), 0, 2) : x >= 230 ? 1 : 0);
        return;
      }
      if (y > 430 && mask && !loc.borrowed) {
        const d = directions[quest ? clamp(Math.floor((x - 2) / 151),0,2) : x >= 230 ? 1 : 0];
        step(d, true);
        return;
      }
      if (y > 430 || y < 52) return;
      if (builder && !bridge && !ani) {
        let s = area.slots.find((v) => Math.abs(x - X(v.x)) < 33 && Math.abs(y - Y(v.y) - 10) < 23);
        if (s) {
          history.push({ patch: true });
          area.floor[s.y][s.x] = true;
          bridge = s;
          spent++;
          spark(X(s.x), Y(s.y));
          return;
        }
      }
      for (let d of [-1, 0, 1]) {
        let v = trans(loc, d, mask);
        if (v && dist(x, y, X(v.x), Y(v.y) - 23) < (mask && !loc.borrowed ? 32 : 37)) {
          step(d);
          return;
        }
      }
      for (const d of directions) {
        const v = trans(loc,d,mask,true);
        if (v && dist(x,y,X(v.x),Y(v.y)-24) < 32) {
          step(d,true);
          return;
        }
      }
      step(Math.abs(x - X(loc.x)) < 36 ? 0 : x > X(loc.x) ? 1 : -1);
    }
    function action(i, h) {
      if (!h || shop || ani) return;
      if (!i) {
        if (mask & 1 && !(mask & 2)) {
          let q = [[loc, []]],
            seen = new Set(),
            sol;
          for (let [p, way] of q) {
            let tag = p.x + 7 * p.y + (p.gold ? 50 : 0) + (p.borrowed ? 100 : 0);
            if (seen.has(tag)) continue;
            seen.add(tag);
            if (reached(p)) {
              sol = way;
              if (p.gold) break;
              continue;
            }
            for (let d of directions) {
              let a = trans(p, d, mask);
              if (a) q.push([a, way.concat(a)]);
              const loan = trans(p, d, mask, true);
              if (loan) q.push([loan, way.concat(loan)]);
            }
          }
          if (sol?.length) {
            spark(X(sol[0].x), Y(sol[0].y) - 25);
            warn = { v: sol[0], until: now + 2 };
          }
          return;
        }
        step(mask & 2 ? 1 : 0);
        return;
      }
      if (history.length) {
        warn = null;
        let last = history.pop();
        if (last.patch) {
          area.floor[bridge.y][bridge.x] = false;
          bridge = null;
          spent--;
          return;
        }
        loc = last;
        moves = Math.max(0, moves - 1);
      } else if (room > 0) {
        mask = sold.pop();
        gain = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
        enter();
      }
    }
    return {
      draw,
      down,
      update,
      advice: true,
      actions: ['jump', 'undo'],
      action,
      key(code, h) {
        if (!h) return;
        const index = ['KeyA','KeyD','KeyL'].indexOf(code);
        if (index >= 0) {
          if (shop) trade(index);
          else step(directions[index], true);
          return;
        }
        if (code === 'ArrowLeft') step(-1);
        else if (code === 'ArrowRight') step(1);
        else if (code === 'ArrowUp') step(0);
        else if (code === 'ArrowDown') action(1,true);
        else if (code === 'Space') action(0, h);
      },
      threeStars: () => t('threeStars'),
      summary: () =>
        (builder ? '◈ ' + (rooms - spent) + '  ·  ' : '') +
        t('step') +
        ' ' +
        moves +
        '  ·  ★ ' +
        bag +
        '/' +
        rooms,
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
