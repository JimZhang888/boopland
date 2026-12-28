(() => {
  'use strict';
  const ID = 'wool-disguise',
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
      .slice(0, lastQuest + 1)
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
        for (let i = 0; i <= lastQuest; i++) {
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
      cap.textContent +=
        ' · ' + book.medals.slice(first, last).filter((x) => x > 0).length + ' / ' + (last - first);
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
                book.medals
                  .slice(
                    quest ? free + 1 : tour ? stages : 0,
                    quest ? lastQuest + 1 : tour ? free + 1 : stages,
                  )
                  .filter((x) => x > 0).length +
                '/' +
                (quest ? tracks : tour ? cards + 1 : stages)),
        ),
      );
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

  function sheep(x, y, z = 1, mine = false, eat = false, a = 0, flip = false) {
    group(
      x,
      y,
      () => {
        shadow(0, 21, 26, 6);
        for (let i of [-1, 1]) {
          oval(i * 13, 15, 4, 9, '#bb906f', ink, 1.8, a * i);
        }
        path(
          'M-27 -3Q-32 -17 -20 -17Q-17 -27 -6 -23Q3 -30 11 -21Q23 -24 24 -10Q33 -4 25 5Q22 16 11 13Q2 20 -7 15Q-18 19 -21 9Q-32 6 -27 -3Z',
          tint('#fffdf4', '#f2dbb8', -21, 38),
        );
        path('M-17 -9q4 -5 7 -1q1 -8 7 -5M-16 8q5 2 7 -3', null, sand, 1.6);
        if (mine) {
          ribbon(9, 1, 0.04, salmon);
          box(7, -2, 13, 11, 4, salmon);
        }
        group(
          16,
          eat ? 8 : -6,
          () => {
            for (let i of [-1, 1]) oval(i * 14, -4, 9, 5, '#dba67d', ink, 1.6, i * 0.42);
            oval(0, 1, 14, 15, tint('#ffddb1', '#dc9a67', -5, 24));
            for (let i of [-1, 1]) {
              if (eat) path(`M${i * 7 - 3} 3q3 3 6 0`, null, ink, 1.6);
              else oval(i * 7, 3, 1.8, 2.6, ink, null);
              oval(i * 9, 8, 3, 1.7, '#e7866d', null);
            }
            path('M-2 7L0 9 2 7M0 9Q-1 13 -4 10M0 9Q1 13 4 10', null, ink, 1.3);
            path(
              'M-10 -3Q-20 -6 -13 -14Q-9 -19 -3 -17Q4 -23 10 -17Q18 -16 15 -10Q16 -3 9 -4Q2 0 -3 -5Q-7 -1 -10 -3Z',
              paper,
            );
          },
          1,
          eat ? 0.45 : -0.09,
        );
      },
      z,
      a * 0.13,
      flip,
    );
  }
  function bell(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        shadow(0, 20, 16, 4);
        oval(0, -16, 6, 7, cream);
        dot(0, 16, 6, soft);
        path(
          'M-17 14Q-12 6 -12 -4Q-11 -18 1 -17Q12 -17 13 -3Q12 7 18 13Q7 17 -17 14Z',
          tint('#fee589', '#e99b37', -16, 28),
        );
        line(-7, 2, -5, -8, paper, 3);
        line(-12, 10, 12, 10, '#b47034');
        shine(15, -16, 0.4);
      },
      z,
    );
  }
  function watchdog(x, y, z = 1) {
    group(
      x,
      y,
      () => {
        box(-20, 14, 41, 10, 4, green);
        oval(0, 0, 27, 23, tint('#f7c683', '#d68c54', -21, 37));
        for (let i of [-1, 1]) {
          oval(i * 23, -5, 10, 18, '#996345', ink, 1.7, i * -0.25);
          dot(i * 10, 0, 3);
          line(i * 6, -6, i * 13, -9, ink, 2.3);
        }
        oval(0, 9, 14, 11, cream, soft);
        oval(0, 6, 5, 3, ink, null);
        path('M-5 13Q-2 13 0 10Q1 13 5 13', null, ink, 1.7);
      },
      z,
    );
  }
  function create(lv) {
    let rng = seed(487 + lv * 203 + tour * 31 + shuffle),
      bells = [],
      flock = [],
      food = lv === 0 ? 0 : lv > 6 ? 2 : 1,
      round = 0,
      laps = lv < 2 ? 1 : lv < 6 ? 2 : 3,
      batch = lv === 0 ? 3 : 4 + Math.floor(lv / 5),
      count = batch * laps,
      limit = lv === 0 ? 35 : 16 + count * 2.45,
      phaseEnd = 2.3,
      run = true,
      focus = lv % 3,
      risk = 0,
      peak = 0,
      last = 0,
      trace = [],
      best = [],
      time = 0,
      replay = -1,
      ended = false,
      walk = false,
      way = null,
      fruit = null,
      player = { x: 129, y: 295, left: false },
      center = { x: 129, y: 295 },
      parts = [0, 0, 0];
    const grassMode = quest > 6,
      grass = Array.from({ length: 3 }, (_, i) => {
        let angle = (i * TAU) / 3 + quest * 0.78;
        return { x: 230 + Math.cos(angle) * 104, y: 311 + Math.sin(angle) * 99, until: 0 };
      });
    let wrapped = false,
      carry = null,
      delivered = 0,
      home = { x: 230 + ((quest % 3) - 1) * 44, y: 308 + (quest % 2 ? 20 : -20) },
      horizontal = quest % 2 === 0;
    if (quest) {
      laps = 1;
      batch = count = 4 + Math.floor(((quest - 1) % 6) / 2) + (grassMode ? 1 : quest % 2 === 0 ? 1 : 0);
      limit = 21 + count * (grassMode ? 7.3 : 5);
      food = 2;
    }
    function scan(at) {
      let beam = (horizontal ? 314 : 230) + 154 * Math.sin(at * (0.65 + quest * 0.067) + quest);
      let safe = grassMode && grass.some((g) => g.until <= at && dist(g.x, g.y, player.x, player.y) < 37);
      return {
        beam,
        exposed:
          !safe &&
          Math.abs((horizontal ? player.y : player.x) - beam) < 36 &&
          (!fruit || at - fruit.time > 2.42),
      };
    }
    for (let i = 0; i < 8; i++) {
      let a = (TAU * i) / 8;
      flock.push({ x: Math.cos(a) * 91, y: Math.sin(a) * 76 });
    }
    function wave() {
      for (let i = 0; i < batch; i++) {
        let a = (i / batch) * TAU + 0.04 + lv * 0.54 + round * 0.73;
        bells.push({
          x: 230 + Math.cos(a) * (134 + rng() * 34),
          y: 308 + Math.sin(a) * (115 + rng() * 39),
          done: false,
        });
      }
    }
    wave();
    function capture() {
      return {
        ...scan(time),
        grass: grassMode ? grass.map((g) => ({ ...g })) : [],
        wrapped,
        carry,
        off: fruit && time - fruit.time <= 2.42,
        x: player.x,
        y: player.y,
        left: player.left,
        center: { ...center },
        run,
        walk,
        risk,
        focus,
        parts: [...parts],
        targets: bells.filter((v) => !v.done),
        time,
      };
    }
    function update(dt) {
      if (ended) {
        if (replay >= 0) {
          replay += dt * 24;
          if (replay >= best.length) replay = -1;
        }
        return;
      }
      time += dt;
      if (time >= phaseEnd) {
        run = !run;
        phaseEnd = time + (run ? 2.16 : 1.93) + (tour ? rng() - 0.5 : 0);
        if (tour) focus = (focus + 1) % 3;
      }
      let dx = way ? way.x - player.x : +keys.has('ArrowRight') - keys.has('ArrowLeft'),
        dy = way ? way.y - player.y : +keys.has('ArrowDown') - keys.has('ArrowUp'),
        d = Math.hypot(dx, dy);
      walk = d > (way ? 6 : 0);
      if (walk) {
        player.x = clamp(player.x + (dx / d) * (carry ? 107 : 134) * dt, 31, 429);
        player.y = clamp(player.y + (dy / d) * (carry ? 107 : 134) * dt, 136, 487);
        if (Math.abs(dx) > 0.15) player.left = dx < 0;
      }
      center.x += (player.x - center.x) * dt * (run ? 1.73 : 0.52);
      center.y += (player.y - center.y) * dt * (run ? 1.73 : 0.52);
      let gap = Math.hypot(player.x - center.x, player.y - center.y);
      parts = [run !== walk ? (walk ? 1 : 0.57) : 0, !run && walk ? 1 : 0, clamp((gap - 73) / 46, 0, 1)];
      let extra = parts[0] * 21 + parts[1] * 12 + parts[2] * 18 + parts[focus] * 11;
      if (quest && scan(time).exposed) extra = walk ? 69 : 0;
      risk = clamp(risk + (extra ? extra * (lv === 0 ? 0.62 : 1 + lv * 0.018) : -15) * dt, 0, 100);
      if (time - last >= 1 / 24) {
        last = time;
        trace.push(capture());
        if (trace.length > 72) trace.shift();
        if (peak <= risk) {
          peak = risk;
          best = trace.slice();
        }
      }
      if (grassMode && carry && !wrapped) {
        for (let g of grass)
          if (time >= g.until && dist(g.x, g.y, player.x, player.y) < 37) {
            g.until = time + 7;
            wrapped = true;
            spark(g.x, g.y);
            break;
          }
      }
      if (quest && carry && (!grassMode || wrapped) && dist(home.x, home.y, player.x, player.y) < 36) {
        carry.done = true;
        carry = null;
        wrapped = false;
        delivered++;
        spark(home.x, home.y);
      }
      for (let b of bells)
        if (!b.done && !carry && dist(b.x, b.y, player.x, player.y) < 36) {
          if (quest) carry = b;
          else b.done = true;
          spark(b.x, b.y);
        }
      if (round < laps - 1 && bells.every((v) => v.done)) {
        round++;
        wave();
        phaseEnd = time + 1.55;
        run = false;
        if (tour) focus = (focus + 1) % 3;
      }
      if (risk >= 100 || time > limit || bells.every((v) => v.done)) {
        ended = true;
        way = null;
        if (risk >= 100) {
          peak = 100;
          best = trace.slice();
        }
        if (best.length < 25) best = trace.slice();
      }
    }
    function action(i, h) {
      if (!h) return;
      if (ended) {
        if (i) {
          replay = 0;
          return;
        }
        let n = bells.filter((b) => b.done).length,
          win = n === count && risk < 100;
        complete(
          n * 235 + (win ? Math.round((limit - time) * 13 + (100 - peak) * 3) : 0),
          rate(win, peak < 70, peak < 36 && time < limit * 0.8),
        );
        return;
      }
      if (!food) return;
      food--;
      run = true;
      phaseEnd = time + 2.8;
      fruit = { time, x: player.x, y: player.y };
      spark(player.x, player.y);
    }
    function draw() {
      let a = replay < 0 ? capture() : best[Math.floor(replay)];
      watchdog(40, 34, 0.95);
      track(87, 15, 350, a.risk / 100, a.risk > 65 ? salmon : green, 18);
      for (let i = 0; i < 3; i++) {
        let x = 135 + i * 127,
          c = a.parts[i] > 0.1 ? red : pine;
        if (a.focus === i) box(x - 55, 42, 110, 36, 14, '#f7de9f', soft, 1.5);
        txt(x, 59, t(['pace', 'posture', 'gap'][i]), 21, c, 103);
        if (a.parts[i] > 0.1) line(x - 37, 75, x + 37, 75, salmon, 3);
      }
      track(25, 91, 409, (phaseEnd - time) / 2.83, run ? green : gold);
      box(7, 113, 446, 407, 38, '#dce7c585', '#92a888', 2);
      if (quest) {
        let v = a.beam;
        if (!a.off)
          box(
            horizontal ? 9 : v - 36,
            horizontal ? v - 36 : 115,
            horizontal ? 442 : 72,
            horizontal ? 72 : 401,
            20,
            '#e873585e',
            salmon,
            1.7,
          );
        oval(home.x, home.y, 36, 36, '#d6f4ac', pine, 3);
        if (a.carry && (!grassMode || a.wrapped)) flag(home.x, home.y + 15, green, 0.6);
      }
      if (way && !ended) dash(() => line(a.x, a.y, way.x, way.y, green, 2.2));
      let bounce = !reduced.matches ? Math.sin(a.time * 17) : 0;
      for (let [i, v] of flock.entries()) {
        let x = clamp(a.center.x + v.x, 30, 430),
          y = clamp(a.center.y + v.y, 137, 485);
        ctx.save();
        if (quest && dist(x, y, home.x, home.y) < 55) ctx.globalAlpha = 0.5;
        sheep(x, y + (a.run ? bounce * 3 : 0), 0.88, false, !a.run, a.run ? bounce * 0.34 : 0, a.left);
        ctx.restore();
      }
      for (let g of a.grass) {
        let ready = g.until <= a.time;
        oval(g.x, g.y, 28, 22, ready ? '#c4dc91' : cream, ready ? pine : soft);
        if (ready) {
          group(g.x, g.y, () => {
            path('M-13 8Q-17 -8 -23 -12Q-8 -10 -5 -5L-4 -22Q4 -17 7 -4Q18 -18 21 -14L13 8Z', green, pine);
            line(1, 6, -2, -9, cream);
          });
        } else txt(g.x, g.y, Math.ceil(g.until - a.time), 21, soft);
      }
      for (let b of a.targets)
        if (b !== a.carry) {
          oval(b.x, b.y, 25, 25, '#fffbe0ab', null);
          bell(b.x, b.y);
        }
      if (fruit && time - fruit.time < 1) {
        let u = time - fruit.time;
        oval(fruit.x + 64 * u, fruit.y - 86 * Math.sin(Math.PI * u), 12, 12, salmon);
      }
      if (!ended && time < 2 && !a.carry) pin(a.x, a.y - 31);
      sheep(a.x, a.y + (a.walk ? bounce * 3 : 0), 1.04, true, !a.walk, a.walk ? bounce * 0.44 : 0, a.left);
      if (a.carry) {
        if (a.wrapped) oval(a.x + 15, a.y - 28, 22, 22, '#b6d792', pine);
        bell(a.x + 15, a.y - 28, 0.8);
        if (!grassMode || a.wrapped) dash(() => line(a.x, a.y, home.x, home.y, pine, 2.4));
        else for (let g of a.grass) if (g.until <= a.time) dash(() => line(a.x, a.y, g.x, g.y, pine, 2));
      }
      if (replay >= 0) txt(229, 488, '◀  ' + t('retryStep'), 22, pine);
      let n = bells.filter((b) => b.done).length;
      if (laps > 1)
        for (let i = 0; i < laps; i++)
          oval(230 + (i - (laps - 1) / 2) * 23, 505, 7, 7, i <= round ? green : paper, pine);
      if (ended) control(0, 'finish');
      else if (phase === 'live') el('act').toggleAttribute('disabled', !food);
      control(1, 'retryStep', ended);
      if (phase === 'live') {
        el('act2').toggleAttribute('hidden', !ended);
        el('act').toggleAttribute('hidden', !ended && lv === 0);
        el('actions').toggleAttribute('hidden', lv === 0 && !ended);
      }
      if (!ended && phase === 'live' && el('act').textContent !== t('kick') + ' ×' + food)
        put('act', t('kick') + ' ×' + food);
      bar(
        tally(n, count),
        Math.max(0, Math.ceil(limit - time)) + ' s',
        ended
          ? 'reveal'
          : quest && a.exposed
            ? 'freeze'
            : grassMode && a.carry && !a.wrapped
              ? 'tuft'
              : quest && a.carry && run
                ? 'home'
                : time < 0.7
                  ? 'hint'
                  : run
                    ? 'run'
                    : 'stop',
      );
    }
    return {
      draw,
      update,
      actions: ['kick', 'retryStep'],
      action,
      down(x, y, id) {
        way = { x, y, id };
      },
      move(x, y, id) {
        if (way?.id === id) way = { x, y, id };
      },
      up(x, y, id) {
        if (way?.id === id) way = null;
      },
      cancel() {
        way = null;
      },
      summary: () => t('risk') + ' ' + Math.round(peak) + '%  ·  ' + t('time') + ' ' + time.toFixed(1) + ' s',
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
