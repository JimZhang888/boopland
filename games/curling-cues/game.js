(() => {
  'use strict';
  const ID = 'curling-cues',
    W = 460,
    H = 530,
    stages = 12,
    canPair = true,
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
  const { book, store } = ledger;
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
  const matchKey = ID + '.match-v1';
  let writeMatch;
  function loadMatch() {
    try {
      const rec = JSON.parse(store.getItem(matchKey));
      if (
        rec &&
        Number.isInteger(rec.q) &&
        rec.q >= 1 &&
        rec.q <= 6 &&
        typeof rec.duo === 'boolean' &&
        Array.isArray(rec.log) &&
        rec.log.length > 0 &&
        rec.log.length <= 384 &&
        Number.isInteger(rec.round) &&
        rec.round >= 1 &&
        rec.round <= 3
      )
        return rec;
    } catch {}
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
    put('quest', quest ? t('cup') : (intro && loadMatch() ? '↻ ' : '') + t('challenge'));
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
    if (quest && !auto) writeMatch = ledger.track(matchKey);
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
      if (expert) {
        const rec = loadMatch();
        if (rec) {
          const resume = document.createElement('button');
          resume.id = 'resumeMatch';
          resume.className = 'solid';
          resume.style.cssText = 'width:100%;margin-bottom:12px';
          resume.textContent =
            '↻ ' +
            t('resume') +
            ' · ' +
            (rec.duo ? t('pair') : t('go')) +
            ' · ◆' +
            rec.q +
            ' · ' +
            rec.round +
            '/3';
          resume.onclick = () => {
            const latest = loadMatch();
            if (!latest || latest.q !== rec.q || latest.duo !== rec.duo || latest.round !== rec.round)
              return show('challenge');
            writeMatch = ledger.track(matchKey);
            boot(free + rec.q, rec.duo, true);
            try {
              game.restore(latest.log);
              effects.length = 0;
              paint(0);
            } catch {
              writeMatch(null);
              boot(free + rec.q);
            }
          };
          box.prepend(resume);
        }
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

  function stone(x, y, c = salmon, z = 1, heavy = false) {
    group(
      x,
      y,
      () => {
        shadow(0, 5, 21, 16);
        oval(0, 3, 20, 20, tint('#d3ccb8', '#ad9d87', -15, 35));
        oval(0, -1, 20, 19, tint(paper, '#d1c2ad', -20, 39));
        oval(0, -1, 15, 14, c);
        if (heavy) oval(0, -1, 11, 10, null, ink, 1.5);
        path(
          'M-10 -4Q-11 -9 -5 -9L8 -8Q14 -6 12 -2L10 4Q6 8 4 3L3 0 -8 0Q-12 0 -10 -4Z',
          tint(paper, c, -10, 14),
        );
        line(-6, -6, 5, -5, paper, 2);
      },
      z,
    );
  }
  function house(x, y, r) {
    for (let i = 0; i < 4; i++)
      oval(
        x,
        y,
        r * [1, 0.73, 0.47, 0.19][i],
        r * [1, 0.73, 0.47, 0.19][i],
        ['#97c4ca', '#fffaf0', '#edaa85', '#fff4d5'][i],
        '#97775799',
        1.5,
      );
    dash(() => line(x - r - 12, y, x + r + 12, y, '#75573760', 1.3));
    dash(() => line(x, y - r - 13, x, y + r + 13, '#75573760', 1.3));
  }
  function create(lv, duo) {
    const rng = seed(503 + lv + tour * 51 + shuffle),
      cx = 230 + (lv ? Math.floor(rng() * 101 - 50) : 0),
      cy = 265 + (lv > 2 ? Math.floor(rng() * 55 - 27) : 0),
      cols = [salmon, '#568fae'],
      radius = 94,
      balls = [],
      pins = [],
      friction = 196,
      late = 0.52;
    let ends = [],
      total = [0, 0],
      spent = [false, false],
      bet = [false, false],
      earned = [0, 0];
    let turn = 0,
      state = 'plan',
      cursor = null,
      preview = null,
      choices = [0, 0],
      rolling = null,
      scores = [0, 0],
      scene = 0,
      winner = 0,
      first = null;
    function setup() {
      balls.length = 0;
      pins.length = 0;
      turn = 0;
      state = 'plan';
      cursor = null;
      preview = rolling = null;
      choices = [0, 0];
      winner = 0;
      bet = [false, false];
      earned = [0, 0];
      for (let i = 0; i < 6; i++) {
        let side = i % 2,
          num = i >> 1,
          x = [230, 100, 360][num] + (lv > 2 ? rng() * 55 - 27 : 0);
        balls.push({
          x,
          y: side ? 55 : 475,
          side,
          id: i,
          mass: lv >= 2 && num === (lv + side + ends.length) % 3 ? 1.95 : 1,
          tx: cx,
          ty: cy,
        });
      }
      if (tour || lv > 6)
        for (let i = 0; i < 2; i++)
          pins.push({ x: cx + (i ? 1 : -1) * (76 + rng() * 44), y: cy + (i ? 1 : -1) * (60 + rng() * 38) });
    }
    setup();
    // A spin bends the path without changing the chosen stop on open ice.
    // Use the same circular arc for the guide and the friction integrator.
    function curveOf(b, distance) {
      const angle = (b.spin || 0) * (b.side ? -1 : 1) * Math.min(1.25, distance / 180) / Math.sqrt(b.mass);
      const length = angle ? distance * angle / (2 * Math.sin(angle / 2)) : distance;
      return { angle, length };
    }
    function guideStone(b, color, width) {
      const r = Math.hypot(b.tx - b.x, b.ty - b.y);
      const { angle, length } = curveOf(b, r);
      if (!angle) return line(b.x, b.y, b.tx, b.ty, color, width);
      const start = Math.atan2(b.ty - b.y, b.tx - b.x) + angle / 2;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      for (let i = 1; i <= 24; i++) {
        const half = angle * i / 48;
        const chord = length * 2 * Math.sin(half) / angle;
        ctx.lineTo(b.x + chord * Math.cos(start - half), b.y + chord * Math.sin(start - half));
      }
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    function start(arr, c) {
      return arr.map((b) => {
        let u = b.tx - b.x,
          v = b.ty - b.y,
          r = Math.hypot(u, v) || 1,
          { angle, length } = curveOf(b, r),
          k = angle ? Math.sqrt(2 * friction * length) / r : Math.sqrt((2 * friction) / r),
          ca = Math.cos(angle / 2), sa = Math.sin(angle / 2),
          delay = c[b.side];
        return {
          ...b,
          vx: (u * ca - v * sa) * k,
          vy: (u * sa + v * ca) * k,
          bend: -angle / length,
          wait: late + (Math.abs(delay) - 1 === b.id >> 1 ? Math.sign(delay) * late : 0),
        };
      });
    }
    function tick(list, dt, impact) {
      let alive = false;
      for (let b of list) {
        if (b.wait > 0) {
          b.wait -= dt;
          alive = true;
          continue;
        }
        let speed = Math.hypot(b.vx, b.vy);
        if (speed < 0.1) {
          b.vx = b.vy = 0;
          continue;
        }
        alive = true;
        let coeff = Math.max(0, 1 - (dt * friction) / speed);
        if (b.bend) {
          const distance = speed * dt * (1 + coeff) * 0.5;
          const turn = distance * b.bend, mid = turn / 2;
          const chord = 2 * Math.sin(mid) / (b.bend * speed);
          const { vx, vy } = b;
          b.x += (vx * Math.cos(mid) - vy * Math.sin(mid)) * chord;
          b.y += (vx * Math.sin(mid) + vy * Math.cos(mid)) * chord;
          b.vx = (vx * Math.cos(turn) - vy * Math.sin(turn)) * coeff;
          b.vy = (vx * Math.sin(turn) + vy * Math.cos(turn)) * coeff;
        } else {
          b.x += b.vx * dt * (1 + coeff) * 0.5;
          b.y += b.vy * dt * (1 + coeff) * 0.5;
          b.vx *= coeff;
          b.vy *= coeff;
        }
        if (b.x < 34 || b.x > 426) {
          b.x = clamp(b.x, 34, 426);
          b.bend = 0;
          b.vx *= -0.76;
        }
        if (b.y < 30 || b.y > 500) {
          b.y = clamp(b.y, 30, 500);
          b.bend = 0;
          b.vy *= -0.76;
        }
        for (let v of pins) {
          let d = dist(b.x, b.y, v.x, v.y) || 0.01;
          if (d > 44) continue;
          let u = (b.x - v.x) / d,
            w = (b.y - v.y) / d,
            f = 1.93 * Math.min(0, u * b.vx + w * b.vy);
          b.bend = 0;
          b.vx -= u * f;
          b.vy -= w * f;
          b.x = v.x + 44 * u;
          b.y = v.y + 44 * w;
        }
      }
      for (let i = 1; i < list.length; i++)
        for (let j = 0; j < i; j++) {
          let a = list[i],
            b = list[j];
          if (a.wait > 0 || b.wait > 0) continue;
          let d = dist(a.x, a.y, b.x, b.y) || 0.01;
          if (d >= 40) continue;
          let nx = (a.x - b.x) / d,
            ny = (a.y - b.y) / d,
            rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          let push = (40 - d) * 0.501;
          a.x += nx * push;
          a.y += ny * push;
          b.x -= nx * push;
          b.y -= ny * push;
          for (let ball of [a, b]) {
            ball.x = clamp(ball.x, 31, 429);
            ball.y = clamp(ball.y, 30, 500);
          }
          if (rv >= 0) continue;
          a.bend = b.bend = 0;
          let k = (1.86 * rv) / (1 / a.mass + 1 / b.mass);
          a.vx -= (nx * k) / a.mass;
          a.vy -= (ny * k) / a.mass;
          b.vx += (nx * k) / b.mass;
          b.vy += (ny * k) / b.mass;
          if (impact && rv < -15) impact((a.x + b.x) / 2, (a.y + b.y) / 2);
        }
      return alive;
    }
    function measure(list) {
      return [0, 1].map((side) =>
        Math.min(999, ...list.filter((v) => v.side === side).map((b) => dist(cx, cy, b.x, b.y))),
      );
    }
    function plan(timing = 0) {
      preview = null;
      let test = start(
        balls.slice(0, Math.min(6, turn + 1)),
        state === 'secret' ? [turn === 6 ? timing : 0, turn === 7 ? timing : 0] : [0, 0],
      );
      for (let i = 0; i < 412 && !preview; i++)
        if (
          !tick(test, 1 / 120, (x, y) => {
            if (!preview) preview = { x, y };
          })
        )
          break;
    }
    function cpu() {
      let b = balls[turn],
        a = rng() * TAU,
        r = (lv < 2 ? 67 : 45 - lv * 2) + rng() * 13;
      let best = -Infinity;
      for (let q = 0; q < 1 + lv * 0.38; q++) {
        let x = cx + r * Math.cos(a),
          y = cy + r * Math.sin(a);
        b.tx = x;
        b.ty = y;
        let test = start(balls.slice(0, turn + 1), [0, 0]);
        for (let i = 0; i < 190 && tick(test, 1 / 60); i++) {}
        let [u, v] = measure(test),
          s = u - v;
        if (s > best) {
          best = s;
          b.plan = { x, y };
        }
        a += 2.4;
        r = 12 + rng() * 47;
      }
      b.tx = b.plan.x;
      b.ty = b.plan.y;
    }
    function beginRoll() {
      state = 'roll';
      preview = null;
      scene = 0;
      rolling = start(balls, choices);
    }
    function score() {
      scores = measure(rolling);
      winner =
        Math.min(...scores) > radius || Math.abs(scores[0] - scores[1]) < 0.12
          ? 0
          : scores[0] < scores[1]
            ? 1
            : 2;
      if (quest) {
        earned = [0, 0];
        for (let b of rolling) {
          let d = dist(b.x, b.y, cx, cy);
          b.points = b.side === winner - 1 && d <= radius && d < scores[1 - b.side];
          if (b.points) earned[b.side] += bet[b.side] ? 2 : 1;
        }
      }
      state = 'review';
    }
    let log = [],
      restoredPass = false;
    function action(i, h) {
      if (
        !h ||
        state === 'roll' ||
        (state === 'pass' && i) ||
        (state === 'plan' && (i ? turn === 0 : !balls[turn].aimed))
      ) {
        if (h && !i && state === 'plan') spark(balls[turn].x, balls[turn].y, false);
        return;
      }
      if (restoredPass) {
        restoredPass = false;
        perform(0);
        return;
      }
      const event =
        state === 'plan'
          ? [i, balls[turn].tx, balls[turn].ty, ...(balls[turn].spin ? [balls[turn].spin] : [])]
          : state === 'secret'
            ? [i, choices[turn - 6]]
            : [i];
      const replay = state === 'review' && i;
      perform(i);
      if (!quest || replay || typeof matchKey === 'undefined') return;
      log.push(event);
      const finished = ends.length === 3 || log.length > 384;
      persist = writeMatch(
        finished ? null : JSON.stringify({ log, q: quest, duo, round: ends.length + 1 }),
      );
    }
    function restore(records) {
      for (let event of records) {
        if (ends.length === 3 || !Array.isArray(event) || ![0, 1].includes(event[0])) throw Error();
        const [i, a, b] = event;
        if (state === 'roll') {
          for (let k = 0; k < 725 && state === 'roll'; k++) update(1 / 120);
        }
        if (state === 'plan') {
          if (
            (event.length !== 3 && (event.length !== 4 || ![-1, 1].includes(event[3]))) ||
            !Number.isFinite(a) ||
            !Number.isFinite(b) ||
            a < 35 ||
            a > 425 ||
            b < 32 ||
            b > 498 ||
            (i && turn === 0)
          )
            throw Error();
          if (!i) {
            balls[turn].spin = event[3] || 0;
            choose(a, b);
          }
        } else if (state === 'secret') {
          if (event.length !== 2 || !Number.isInteger(a) || Math.abs(a) > 3) throw Error();
          choices[turn - 6] = a;
        } else if (event.length !== 1 || i || (state === 'review' && ends.length === 2)) throw Error();
        perform(i);
      }
      log = records.slice();
      if (state === 'secret' && duo && turn === 7) {
        state = 'pass';
        preview = null;
        restoredPass = true;
      }
    }
    function perform(i) {
      cursor = null;
      if (state === 'review') {
        if (i) {
          beginRoll();
          return;
        }
        if (quest) {
          ends.push(earned);
          for (let side of [0, 1]) {
            total[side] += earned[side];
            if (bet[side]) spent[side] = true;
          }
          if (ends.length < 3) {
            setup();
            return;
          }
          let margin = total[0] - total[1],
            win = margin > 0;
          complete(
            300 * total[0] + (win ? 900 + margin * 154 : 0),
            rate(win, margin >= 2, margin >= 3),
            win ? 'leftWin' : margin < 0 ? 'rightWin' : 'drawn',
          );
          return;
        }
        complete(
          winner === 1 ? Math.round(1390 - scores[0] * 6 + Math.min(144, scores[1])) : 0,
          rate(winner === 1, scores[0] < 56, scores[0] < 29),
          winner === 1 ? 'leftWin' : winner === 2 ? 'rightWin' : 'drawn',
        );
        return;
      }
      if (state === 'pass') {
        state = 'secret';
        plan(choices[1]);
        return;
      }
      if (state === 'plan') {
        if (!i && !balls[turn].aimed) {
          spark(balls[turn].x, balls[turn].y, false);
          return;
        }
        if (i && turn > 0) {
          turn -= duo ? 1 : 2;
          plan();
          return;
        }
        turn++;
        if (!duo) {
          cpu();
          turn++;
        }
        if (turn === 6) state = 'secret';
        plan();
        return;
      }
      if (state === 'secret') {
        if (i) {
          let side = turn - 6;
          if (quest && !spent[side]) {
            bet[side] = !bet[side];
            return;
          }
          choices[side] = 0;
          plan();
          return;
        }
        if (turn === 6 && duo) {
          turn = 7;
          state = 'pass';
          preview = null;
          return;
        }
        if (quest && !duo && !spent[1])
          bet[1] =
            ends.length === 2 ||
            (ends.length === 1 && total[1] <= total[0]) ||
            (ends.length === 0 && quest % 3 === 0);
        if (!duo) choices[1] = lv < 2 ? 0 : [-1, 1, 2, -2, 0, -3, 3][Math.floor(rng() * 7)];
        beginRoll();
      }
    }
    function choose(x, y) {
      if (state !== 'plan') return;
      let b = balls[turn];
      b.aimed = true;
      b.tx = clamp(x, 35, 425);
      b.ty = clamp(y, 32, 498);
      plan();
    }
    function down(x, y, id) {
      if (state === 'secret') {
        let side = turn - 6,
          v = balls.find((b) => b.side === side && dist(x, y, b.x, b.y) < 63);
        if (v) {
          let n = 1 + (v.id >> 1);
          choices[side] = choices[side] === n ? 0 : choices[side] === -n ? n : -n;
          plan(choices[side]);
          spark(v.x, v.y);
        }
        return;
      }
      const b = balls[turn];
      if (state === 'plan' && b.aimed && dist(x, y, b.x, b.y) < 35) {
        b.spin = b.spin === 1 ? -1 : b.spin === -1 ? 0 : 1;
        plan();
        return;
      }
      cursor = id;
      choose(x, y);
    }
    function update(dt) {
      if (state !== 'roll') return;
      scene += dt;
      if (!tick(rolling, dt, (x, y) => spark(x, y)) || scene > 6) score();
    }
    function draw() {
      box(12, 9, 436, 512, 27, tint('#eff8ef', '#d9eee9', 10, 500), '#7da8a5');
      house(cx, cy, radius);
      for (let v of pins) {
        oval(v.x, v.y, 24, 24, sand);
        oval(v.x, v.y, 15, 15, cream, soft);
        dot(v.x, v.y, 7, soft);
      }
      let side = turn < 6 ? turn % 2 : turn - 6,
        review = state === 'review',
        hide = state === 'pass';
      if (!rolling && !hide)
        for (let b of balls) {
          if (b.id > turn) continue;
          let c = cols[b.side],
            active = b.id === turn;
          dash(() => guideStone(b, c, active ? 4 : 2));
          if (active && b.aimed)
            txt(b.x + 41, b.y, b.spin > 0 ? '↷' : b.spin < 0 ? '↶' : '↕', 27, pine, 30);
          oval(b.tx, b.ty, 9, 9, active ? c : paper, c, 2);
        }
      if (hide) {
        box(35, 148, 390, 225, 22, paper);
        stone(230, 192, cols[1], 1.35);
        txt(230, 244, t('blue'), 28, cols[1], 338);
        txt(230, 289, t('hand'), 25, ink, 355);
        if (quest) txt(230, 336, ends.length + 1 + '/3   ·   ' + total.join(' – '), 26, ink, 338);
      } else
        for (let b of rolling || balls) {
          let selected = b.id === turn || (state === 'secret' && b.side === side);
          if (selected && !rolling) oval(b.x, b.y, 32, 32, null, pine, 3);
          if (
            review &&
            (quest
              ? b.points
              : b.side === winner - 1 && Math.abs(dist(cx, cy, b.x, b.y) - scores[b.side]) < 0.01)
          )
            oval(b.x, b.y, 29, 29, null, pine, 3.5);
          stone(b.x, b.y, cols[b.side], 1, b.mass > 1);
          let ch = choices[b.side];
          if (
            ((state === 'secret' && b.side === side) || (state === 'roll' && scene < 0.98)) &&
            ch &&
            Math.abs(ch) === 1 + (b.id >> 1)
          )
            txt(b.x, b.y + (b.side ? 50 : -50), ch < 0 ? '−0.52' : '+0.52', 25, ink);
        }
      if (preview) settle(preview.x, preview.y, red, false);
      let current = review
        ? winner === 1
          ? 'leftWin'
          : winner === 2
            ? 'rightWin'
            : 'drawn'
        : side
          ? 'blue'
          : 'red';
      control(
        0,
        review ? (quest && ends.length < 2 ? 'round' : 'finish') : hide ? 'resume' : 'ready',
        state !== 'roll' && (state !== 'plan' || balls[turn].aimed === true),
      );
      control(
        1,
        review
          ? 'retryStep'
          : state === 'secret'
            ? quest && !spent[side]
              ? bet[side]
                ? 'single'
                : 'double'
              : 'keep'
            : 'undo',
        review || state === 'secret' || (state === 'plan' && turn > 0),
      );
      if (quest) {
        let result = total.map((v, j) => v + (review ? earned[j] : 0));
        if (review) {
          for (let i = 0; i < 2; i++) {
            let x = i ? 384 : 77;
            box(x - 46, 16, 92, 41, 11, paper, cols[i]);
            txt(x, 36, (bet[i] ? '×2 ' : '') + '+' + earned[i], 23, cols[i], 82);
          }
        } else if (state === 'plan') {
          for (let i = 0; i < 2; i++) {
            let x = i ? 424 : 37;
            txt(x, 251, result[i], 26, cols[i]);
            if (!spent[i]) txt(x, 279, '×2', 18, ink);
          }
        }
        bar(
          state === 'roll' ? '▶' : review ? '◆' : t(side ? 'blue' : 'red'),
          Math.min(ends.length + 1, 3) + '/3  ' + result.join('–'),
          review
            ? 'aggregate'
            : hide
              ? 'hand'
              : state === 'roll'
                ? 'glide'
                : state === 'secret'
                  ? spent[side]
                    ? 'secret'
                    : 'wager'
                  : balls[turn]?.aimed ? 'curl' : 'hint',
        );
        return;
      }
      bar(
        state === 'roll' ? '▶' : t(current),
        review ? scores.map(Math.round).join(' · ') : Math.min(6, turn + 1) + ' / 6',
        review
          ? 'result'
          : hide
            ? 'hand'
            : state === 'roll'
              ? 'glide'
              : state === 'secret'
                ? 'secret'
                : balls[turn]?.aimed ? 'curl' : 'hint',
      );
    }
    return {
      restore,
      draw,
      update,
      down,
      actions: ['ready', 'undo'],
      advice: true,
      key(code, held) {
        if (!held) return;
        if (code === 'Space' || code === 'Enter') return action(0, true);
        if (state !== 'plan' || !balls[turn].aimed) return;
        if (code === 'KeyA' || code === 'KeyD' || code === 'ArrowDown') {
          balls[turn].spin = code === 'KeyA' ? -1 : code === 'KeyD' ? 1 : 0;
          plan();
        }
      },
      action,
      move(x, y, id) {
        if (cursor === id) choose(x, y);
      },
      up() {
        cursor = null;
      },
      cancel() {
        cursor = null;
      },
      threeStars: () => t(quest ? 'seriesGoal' : 'threeStars'),
      summary: () =>
        quest
          ? total.join(' – ') + '\n' + ends.map((v) => v.join('–')).join('   ·   ')
          : t('red') + ' ' + Math.floor(scores[0]) + '  ·  ' + t('blue') + ' ' + Math.floor(scores[1]),
    };
  }

  boot(window.BooplandFeed?.pick(stages) ?? book.level);
})();
