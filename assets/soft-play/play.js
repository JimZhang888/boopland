'use strict';
function softPlay(factory) {
  const $ = (id) => document.getElementById(id),
    canvas = $('play'),
    scope = document.documentElement.dataset.i18nScope,
    I = window.BooplandI18n,
    t = (key, v) => I.t(scope + '.' + key, v),
    storage = 'boopland.' + scope + '.v1';
  const common = {
    pause:
      '暂停与玩法|Pause & tips|一時停止と遊び方|일시 정지 및 방법|Pause et règles|Pause und Hilfe|Pausa y ayuda|Pausa e ajuda|Tạm dừng và cách chơi|Duraklat ve yardım|Jeda dan panduan|暫停與玩法|Пауза и правила|Pausa e regole',
    restart: '再来一局|Restart|やり直す|다시 시작|Rejouer|Neustart|Reiniciar|Recomeçar|Chơi lại|Baştan|Main lagi|再來一局|Заново|Rigioca',
    resume: '继续|Continue|つづける|계속|Continuer|Weiter|Continuar|Continuar|Tiếp tục|Devam|Lanjut|繼續|Продолжить|Continua',
    score: '得分|Score|スコア|점수|Score|Punkte|Puntos|Pontos|Điểm|Puan|Skor|得分|Счёт|Punti',
    best: '最高分|Best|最高記録|최고 점수|Record|Rekord|Récord|Recorde|Kỷ lục|Rekor|Rekor|最高分|Рекорд|Record'
  };
  const messages = {};
  for (const [k, row] of Object.entries({ ...common, ...playWords })) {
    const parts = row.split('|');
    I.languages.forEach(({ code }, i) => ((messages[code] ??= {})[k] = parts[i]));
  }
  I.register(scope, messages);
  const tau = Math.PI * 2,
    clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    rand = (n) => Math.floor(Math.random() * n);
  let ctx = canvas.getContext('2d'),
    time = 0,
    state,
    record = 0,
    collection = 0,
    paused = false,
    dirty = false,
    move = null,
    fx = [],
    note = null;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motion.matches;
  function local(x, y, scale, angle, fn, sy = scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, sy);
    fn();
    ctx.restore();
  }
  function finish(p, f, l, w) {
    if (f) {
      ctx.fillStyle = f;
      ctx.fill(p);
    }
    if (l) {
      ctx.lineWidth = w;
      ctx.strokeStyle = l;
      ctx.stroke(p);
    }
  }
  function path(str, f, l, w = 1.4) {
    finish(new Path2D(str), f, l, w);
  }
  function oval(x, y, rx, ry, f, l, w = 1.4, a = 0) {
    let p = new Path2D();
    p.ellipse(x, y, rx, ry, a, 0, tau);
    finish(p, f, l, w);
  }
  function rect(x, y, w, h, r, f, l, lw = 1.4) {
    let p = new Path2D();
    p.roundRect(x, y, w, h, r);
    finish(p, f, l, lw);
  }
  function line(x, y, u, v, l, w = 1.5, dash = []) {
    ctx.setLineDash(dash);
    const p = new Path2D();
    p.moveTo(x, y);
    p.lineTo(u, v);
    finish(p, null, l, w);
    ctx.setLineDash([]);
  }
  function grad(top, bottom, ...colors) {
    let g = ctx.createLinearGradient(0, top, 0, bottom);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }
  function label(str, x, y, size, ink = '#74492e', outline = false) {
    ctx.font = 'bold ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (outline) {
      ctx.strokeStyle = '#fffaeb';
      ctx.lineWidth = 4;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = ink;
    ctx.fillText(str, x, y);
  }
  function star(x, y, r, color = '#ffc152', l = '#a86432') {
    local(x, y, r / 10, 0, () => path('M0 -12 Q1 -2 9 0 Q1 1 0 12 Q-1 2 -9 0 Q-2 -1 0 -12Z', color, l, 1));
  }
  function fade(alpha, fn) {
    ctx.save();
    ctx.globalAlpha *= clamp(alpha, 0, 1);
    fn();
    ctx.restore();
  }
  function withCanvas(el, w, h, k, fn) {
    const parent = ctx;
    el.width = Math.ceil(w * k);
    el.height = Math.ceil(h * k);
    ctx = el.getContext('2d');
    ctx.scale(k, k);
    ctx.lineCap = ctx.lineJoin = 'round';
    fn();
    ctx = parent;
  }
  const cache = new Map();
  function sprite(id, x, y, w, h, fn, k = 2.5) {
    let el = cache.get(id);
    if (!el) {
      el = document.createElement('canvas');
      withCanvas(el, w, h, k, () => local(w / 2, h / 2, 1, 0, fn));
      cache.set(id, el);
    }
    ctx.drawImage(el, x - w / 2, y - h / 2, w, h);
  }
  const addFx = (o) => {
    if (fx.length >= 130) fx.shift();
    fx.push(o);
  };
  function burst(x, y, color = '#e29b46', n = 9) {
    for (let i = 0; i < (reduced ? 2 : n); i++) {
      let a = i * 2.4,
        d = 22 + Math.random() * 46;
      addFx({
        x,
        y,
        dx: d * Math.sin(a),
        dy: d * Math.cos(a),
        color,
        p: 0,
        dur: 0.4 + Math.random() * 0.3,
        i
      });
    }
  }
  function float(str, x, y, color) {
    addFx({ str, x: clamp(x, 40, 360), y: clamp(y, 44, game.height - 12), p: 0, dur: 0.94, color });
  }
  function gain(n, x, y) {
    state.score += n;
    record = Math.max(state.score, record);
    if (x != null) float('+' + n, x, y);
    dirty = true;
  }
  function tell(key, values = {}, secs = 1.65) {
    note = { key, values, secs };
  }
  function collect(i) {
    const fresh = !(collection & (1 << i));
    collection |= 1 << i;
    dirty = true;
    return fresh;
  }
  const api = {
    t,
    tau,
    clamp,
    rand,
    local,
    path,
    oval,
    rect,
    line,
    grad,
    label,
    star,
    fade,
    sprite,
    burst,
    float,
    gain,
    tell,
    collect,
    get found() {
      return collection;
    },
    get time() {
      return reduced ? 0 : time;
    },
    get aim() {
      return move;
    },
    get pen() {
      return ctx;
    },
    get reduced() {
      return reduced;
    }
  };
  const game = factory(api),
    H = game.height;
  function mergeCollection(next, other) {
    // Only the active run can be restarted. Keep discoveries and high scores.
    if (Number.isSafeInteger(other.record)) next.record = Math.max(next.record, other.record);
    if (Number.isSafeInteger(other.collection) && other.collection >= 0) next.collection |= other.collection;
  }
  const progress = globalThis.BooplandFeed?.storage ?? globalThis.BooplandProgress?.({ merge: mergeCollection });
  function save() {
    if (!dirty) return;
    try {
      (progress ?? localStorage).setItem(storage, JSON.stringify({ state, record, collection }));
    } catch {}
    dirty = false;
  }
  try {
    const data = JSON.parse((progress ?? localStorage).getItem(storage));
    // Malformed animation frames must not erase achievements from earlier games.
    if (Number.isSafeInteger(data?.record) && data.record > 0) record = data.record;
    if (Number.isSafeInteger(data?.collection) && data.collection > 0) collection = data.collection;
    if (Number.isFinite(data?.state?.score) && data.state.score >= 0 && game.valid(data.state)) {
      state = data.state;
      record = Math.max(record, state.score);
    }
  } catch {}
  state ??= game.init();
  const ribbon = document.createElement('canvas');
  ribbon.id = 'ribbon';
  ribbon.setAttribute('aria-hidden', 'true');
  canvas.after(ribbon);
  let ribbonKey = '';
  function resize() {
    const box = canvas.parentNode.getBoundingClientRect(),
      scale = Math.min(box.width / 400, box.height / H),
      k = Math.min(3, scale * (devicePixelRatio || 1) * 1.25);
    const gap = box.height - H * scale;
    const strip = Math.min(box.width * 0.85, 380);
    ribbon.hidden = !!state.end || gap < strip * 0.21 + 24 || !game.ribbon;
    ribbon.style.width = strip + 'px';
    ribbon.style.top = (box.height + H * scale) * 0.5 - strip * 0.05 + 'px';
    canvas.style.transform = ribbon.hidden ? '' : 'translateY(' + -strip * 0.115 + 'px)';
    canvas.style.width = 400 * scale + 'px';
    canvas.style.height = H * scale + 'px';
    withCanvas(canvas, 400, H, k, () => {});
    render();
  }
  function change(id, v) {
    if ($(id).textContent !== String(v)) $(id).textContent = v;
  }
  let hudKey = '';
  function render() {
    ctx.clearRect(0, 0, 400, H);
    game.draw(state);
    for (const f of fx) {
      let p = f.p;
      fade((1 - p) * 2, () => {
        if (f.str) label(f.str, f.x, f.y - 36 * p, 21, f.color, true);
        else {
          let x = f.x + f.dx * p,
            y = f.y + f.dy * p + 39 * p * p,
            r = (1 - p) * 5 + 1;
          if (f.i % 3 === 0) star(x, y, r * 1.3, f.color);
          else oval(x, y, r * 0.8, r * 0.54, f.color, null, 0, p * 5 + f.i);
        }
      });
    }
    if (!ribbon.hidden) {
      let key = String(collection) + '/' + (game.ribbonId?.(state) ?? '');
      if (key !== ribbonKey) {
        ribbonKey = key;
        withCanvas(ribbon, 340, 70, 2.5, () => game.ribbon(state));
      }
    }
    change('score', state.score);
    change('best', record);
    let [meter, icon, hint, act, disabled] = game.hud(state);
    change('status', meter);
    if (icon !== hudKey) {
      hudKey = icon;
      withCanvas($('icon'), 40, 40, 3, () => game.icon(state));
    }
    const preview = move && game.preview?.(state, move);
    change('hint', state.end ? t('restart') : preview || (note ? t(note.key, note.values) : hint));
    $('hint').style.color = preview || note ? 'var(--ink)' : '';
    change('act', act);
    const blocked = !!disabled || paused || !!state.end;
    if ($('act').disabled !== blocked) $('act').disabled = blocked;
    canvas.style.cursor = state.end ? 'default' : 'pointer';
  }
  function panel(show) {
    const sheet = $('sheet');
    const opening = show && sheet.hidden;
    const restore = !show && !sheet.hidden && sheet.contains(document.activeElement);
    move = null;
    paused = show;
    last = 0;
    if (paused) stopFrames();
    else run();
    sheet.hidden = !show;
    sheet.classList.toggle('result', !!state.end);
    $('act').hidden = !!state.end;
    $('hint').hidden = !!state.end;
    $('resume').hidden = !!state.end;
    if (show) {
      if (state.end) resize();
      change('heading', t(state.end || 'pause'));
      change('info', t('score') + '  ' + state.score + '   ·   ' + t('best') + '  ' + record);
      change('help', t('help'));
      withCanvas($('guide'), 340, game.guideH || 70, 2.5, () => game.guide(state));
      const card = sheet.querySelector('aside');
      if (opening) {
        card.tabIndex = -1;
        card.scrollTop = 0;
        card.focus({ preventScroll: true });
      }
      save();
    } else if (restore) {
      $('pause').focus({ preventScroll: true });
    }
    render();
  }
  function reset() {
    fx = [];
    note = null;
    state = game.init();
    dirty = true;
    panel(false);
    resize();
    save();
  }
  $('restart').onclick = $('again').onclick = reset;
  $('resume').onclick = () => panel(false);
  $('pause').onclick = () => panel(state.end ? true : !paused);
  $('act').onclick = () => {
    if (!paused && !state.end) {
      move = null;
      note = null;
      game.action(state);
      dirty = true;
      render();
      save();
      run();
    }
  };
  function pos(e) {
    let r = canvas.getBoundingClientRect();
    return {
      id: e.pointerId,
      x: (400 * (e.clientX - r.left)) / r.width,
      y: (H * (e.clientY - r.top)) / r.height
    };
  }
  canvas.onpointerdown = (e) => {
    if (!paused && !state.end && !move && e.button === 0 && e.isPrimary) {
      canvas.setPointerCapture(e.pointerId);
      move = pos(e);
      render();
      run();
    }
  };
  canvas.onpointermove = (e) => {
    if (move?.id === e.pointerId) move = pos(e);
  };
  canvas.onpointerup = (e) => {
    if (move?.id !== e.pointerId) return;
    move = null;
    let { x, y } = pos(e);
    if (x >= 0 && x <= 400 && y >= 0 && y <= H && !paused && !state.end) {
      note = null;
      game.tap(state, x, y);
      dirty = true;
      save();
    }
    render();
    run();
  };
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (move?.id === e.pointerId) {
      move = null;
      render();
    }
  };
  canvas.oncontextmenu = (e) => e.preventDefault();
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.key === 'Escape' && !state.end) panel(!paused);
  });
  addEventListener('boopland:languagechange', () => panel(paused));
  new ResizeObserver(() => {
    move = null;
    resize();
  }).observe(canvas.parentNode);
  let last = 0,
    acc = 0,
    raf = 0,
    idleTimer = 0,
    blurred = false,
    wasActive = false;
  function tick(now) {
    raf = 0;
    const dt = last ? Math.min(0.066, (now - last) / 1000) : 0;
    last = now;
    if (!paused && !blurred && !document.hidden) {
      time += dt;
      acc += dt;
      let active = game.active(state);
      while (active && acc >= 1 / 60) {
        game.step(state, 1 / 60);
        acc -= 1 / 60;
        dirty = true;
        active = game.active(state);
      }
      if (!active) acc = 0;
      if (wasActive && !active) save();
      const hadEffects = fx.length || (note && note.secs <= dt);
      if (note && (note.secs -= dt) <= 0) note = null;
      for (const f of fx) f.p += dt / f.dur;
      if (fx.length) fx = fx.filter((f) => f.p < 1);
      if (state.end && !fx.length) panel(true);
      else if (active || wasActive || move || hadEffects || !reduced) render();
      wasActive = active;
      if (paused) return;
      if (active || move || fx.length || note) run();
      // Decorative motion is the only work left on a settled board.
      else if (!reduced) idleTimer = setTimeout(run, 46);
      else last = 0;
    }
  }
  function stopFrames() {
    clearTimeout(idleTimer);
    idleTimer = 0;
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }
  function suspend() {
    if (move) {
      move = null;
      render();
    }
    save();
    stopFrames();
  }
  function run() {
    if (idleTimer && game.active(state)) last = 0;
    clearTimeout(idleTimer);
    idleTimer = 0;
    if (!blurred && !paused && !document.hidden && !raf) raf = requestAnimationFrame(tick);
  }
  motion.addEventListener?.('change', () => {
    reduced = motion.matches;
    render();
    run();
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? suspend() : run()));
  addEventListener('pagehide', suspend);
  addEventListener('pageshow', run);
  addEventListener('blur', () => {
    blurred = true;
    suspend();
  });
  addEventListener('focus', () => {
    blurred = false;
    run();
  });
  resize();
  if (state.end) panel(true);
  run();
}
