'use strict';
function Folio(config, create) {
  const id = (x) => document.getElementById(x),
    canvas = id('board'),
    c = canvas.getContext('2d'),
    modal = id('popup'),
    L = BooplandI18n,
    feed = window.BooplandFeed;
  const slug = document.documentElement.dataset.i18nScope,
    key = 'boopland:' + slug + ':1',
    t = (k, v) => L.t(slug + '.' + k, v);
  const W = config.w || 600,
    H = config.h || 600,
    levels = Rules.levels,
    art = {},
    ink = '#523d2f',
    green = '#316957',
    rust = '#b5492a',
    gold = '#f4ba54',
    paper = '#fff9e9',
    line = '#c7b69c';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clone = (a) => JSON.parse(JSON.stringify(a)),
    dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]),
    clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t;
  const path = (d, fill, stroke, width = 2, dash = []) => {
    if (fill) {
      c.fillStyle = fill;
      c.fill(d);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.setLineDash(dash);
      c.stroke(d);
      c.setLineDash([]);
    }
  };
  function box(x, y, w, h, f = paper, s = line, r = 14, l = 2, d = []) {
    let p = new Path2D();
    p.roundRect(x, y, w, h, r);
    path(p, f, s, l, d);
  }
  function circle(x, y, r, f, s, l = 2, d = []) {
    let p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    path(p, f, s, l, d);
  }
  function poly(points, f, s, l = 2, d = [], close = true) {
    let p = new Path2D();
    points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    if (close) p.closePath();
    path(p, f, s, l, d);
  }
  const stroke = (pts, s = ink, l = 2, d = []) => poly(pts, null, s, l, d, false);
  function text(label, x, y, size = 24, col = ink, max = 590, weight = 600) {
    c.fillStyle = col;
    c.font = weight + ' ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, x, y, max);
  }
  function local(x, y, angle, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    fn();
    c.restore();
  }
  function pic(k, x, y, w, h = w, a = 0, flip = false) {
    let im = art[k];
    if (!im?.naturalWidth) return;
    let scale = Math.min(w / im.width, h / im.height);
    local(x, y, a, () => {
      c.scale(flip ? -scale : scale, scale);
      c.drawImage(im, -im.width / 2, -im.height / 2);
    });
  }
  function shadow(x, y, w, h) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    circle(0, 0, 1, '#80502c22');
    c.restore();
  }
  function sparkle(x, y, r = 10, color = gold) {
    poly(
      Array.from({ length: 8 }, (_, j) => [
        x + Math.sin((Math.PI * j) / 4) * r * (j % 2 ? 0.33 : 1),
        y + Math.cos((Math.PI * j) / 4) * r * (j % 2 ? 0.33 : 1),
      ]),
      color,
    );
  }
  let storage;
  try {
    storage = feed?.storage ?? window.BooplandStorage ?? localStorage;
  } catch {}
  const save = Folio.notebook({ storage, key, count: levels.length, levels, max: config.max, carry: config.carry, accepts: config.accepts });
  let g,
    round,
    index,
    finished = null,
    active = null,
    frame = 0,
    prev = 0,
    mode = '',
    epoch = 0,
    fx = [];
  function persist() {
    if (!g || active !== null) return;
    save.persist(index, g.save(), finished, !finished && !!g.inProgress());
  }
  const best = () => save.best[index];
  function say(k, tone = '', values) {
    const b = id('intro');
    b.textContent = best() ? t('best') + '   ★ ' + best().value : k === 'intro' ? '' : t('intro');
    let n = id('note');
    n.textContent = t(k, values);
    n.className = tone;
  }
  function stats(...pairs) {
    let b = id('score');
    b.replaceChildren();
    for (let [k, n] of pairs) {
      let span = document.createElement('span'),
        v = document.createElement('strong');
      v.textContent = n;
      span.append(t(k), v);
      b.append(span);
    }
  }
  function button(k, fn, cls = '', off = false) {
    let el = document.createElement('button');
    el.type = 'button';
    el.dataset.action = k;
    el.textContent = t(k);
    el.disabled = !!off;
    el.className = cls;
    el.onclick = () => {
      if (!el.disabled) {
        fn();
        refresh();
      }
    };
    return el;
  }
  let keyboard = false;
  const direction = (code) => {
    if (code === 'ArrowLeft') return [-1, 0];
    if (code === 'ArrowRight') return [1, 0];
    if (code === 'ArrowUp') return [0, -1];
    if (code === 'ArrowDown') return [0, 1];
  };
  const choose = (code, i, cols, rows) => {
    const d = direction(code);
    if (!d) return i;
    const x = (i % cols + cols + d[0]) % cols;
    const y = (Math.floor(i / cols) + rows + d[1]) % rows;
    return y * cols + x;
  };
  function mark([x, y], w, h = w) {
    if (!keyboard || finished) return;
    const left = x - w / 2, top = y - h / 2, radius = Math.min(12, h / 3);
    box(left, top, w, h, null, '#fffdf4', radius, 7);
    box(left, top, w, h, null, '#135776', radius, 4.5, [10, 5]);
  }
  function shortcuts() {
    const panel = document.createElement('details'),
      title = document.createElement('summary'),
      list = document.createElement('dl');
    panel.className = 'key-guide';
    title.textContent = t('boardKeys');
    const bindings = [
      ...(g.keys || []),
      ['H', 'hint'],
      ['Z', 'undo'],
      ['Esc', 'cancelKey'],
    ];
    for (const [keys, ...labels] of bindings) {
      if (['H', 'Z'].includes(keys) && !toolbar.querySelector('[data-action="' + labels[0] + '"]')) continue;
      const key = document.createElement('dt'), value = document.createElement('dd');
      key.textContent = keys;
      value.textContent = labels.map((k) => t(k)).join(' / ');
      list.append(key, value);
    }
    panel.append(title, list);
    return panel;
  }
  function activate(...names) {
    const control = [...toolbar.children].find((b) => !b.disabled && names.includes(b.dataset.action));
    if (control) control.click();
    return !!control;
  }
  canvas.addEventListener('focus', () => {
    if (canvas.matches(':focus-visible') && active === null) {
      keyboard = true;
      draw();
    }
  });
  canvas.addEventListener('blur', () => {
    if (keyboard) {
      keyboard = false;
      draw();
    }
  });
  function tools(...actions) {
    if (finished) actions.push(['result', () => show('result'), 'prime']);
    let b = id('tools');
    const focused = document.activeElement;
    const position = Array.from(b.children).indexOf(focused);
    b.replaceChildren(...actions.filter(Boolean).map((a) => button(...a)));
    if (position >= 0 && !modal.open) {
      const next = Array.from(b.children).find((el) => el.dataset.action === focused.dataset.action)
        || b.children[position];
      (next && !next.disabled ? next : canvas).focus({ preventScroll: true });
    }
  }
  function burst(x, y, color = gold) {
    if (!reduce.matches) {
      fx.push({ x, y, color, time: 0 });
      animate();
    }
  }
  function finish(win, value, extra, heading, desc) {
    if (finished) return;
    save.sync();
    let previous = best(),
      record = win && (!previous || (config.max ? value > previous.value : value < previous.value));
    if (record) save.best[index] = { value, extra: extra == null ? extra : clone(extra) };
    finished = { win, value, record, heading, desc };
    persist();
    let e = epoch;
    setTimeout(
      () => {
        if (e === epoch && finished && !modal.open) show('result');
      },
      reduce.matches ? 120 : 640,
    );
  }
  function reset(i = index, data = g?.restart?.() ?? null, result = null) {
    epoch++;
    cancelAnimationFrame(frame);
    frame = prev = 0;
    fx = [];
    keyboard = false;
    active = null;
    if (modal.open) modal.close();
    mode = '';
    finished = result;
    index = i;
    save.select();
    round = clone(levels[i]);
    g = create(api, round, index, data);
    id('levels').textContent = (config.labels ? config.labels(i) : i + 1 + ' / ' + levels.length) + ' ▾';
    refresh();
  }
  function visit(i) {
    const viaKeyboard = document.activeElement?.matches(":focus-visible");
    reset(i, save.resume(i));
    if (viaKeyboard) canvas.focus({ preventScroll: true });
  }
  function show(kind) {
    active = null;
    g.cancel?.();
    g.pause?.();
    persist();
    save.sync();
    mode = kind;
    prev = 0;
    let body = document.createElement('section'),
      title = document.createElement('h2'),
      head = document.createElement('div'),
      close = button('close', () => modal.close());
    close.setAttribute('aria-label', t('close'));
    close.textContent = '×';
    head.className = 'row';
    head.append(title, close);
    title.textContent = t(kind);
    title.id = 'dialog-title';
    modal.setAttribute('aria-labelledby', title.id);
    body.append(head);
    let p = document.createElement('p'),
      list = document.createElement('div'),
      im = document.createElement('img');
    im.src = art[config.icon].src;
    im.alt = '';
    list.className = 'menu';
    if (kind === 'levels') {
      list.className = 'grid';
      if (levels.some((_, i) => save.has(i))) {
        const key = document.createElement('small');
        key.className = 'legend';
        key.textContent = t('drafts');
        body.append(key);
      }
      levels.forEach((v, i) => {
        let b = button('play', () => visit(i), (i === index ? 'prime ' : '') + (save.best[i] ? 'done' : ''));
        b.textContent = config.labels ? config.labels(i) : i + 1;
        b.setAttribute('aria-current', String(i === index));
        b.classList.toggle('draft', save.has(i));
        const label = [b.textContent, save.has(i) ? t('resume') : ''];
        if (save.best[i]) {
          let s = document.createElement('small');
          s.textContent = '★ ' + save.best[i].value;
          b.append(s);
          label.push(t('best') + ' ' + save.best[i].value);
        }
        b.setAttribute('aria-label', label.filter(Boolean).join(' · '));
        list.append(b);
      });
      body.append(list);
    } else if (kind === 'help') {
      p.textContent = t('intro') + '\n\n' + t('rules');
      body.append(im, p);
      let tip = document.createElement('small');
      tip.textContent = (best() ? t('best') + ' ' + best().value + '   ' : '') +
        (feed?.saveNote || (save.failed ? t('temporary') : ''));
      body.append(
        tip,
        shortcuts(),
        button('resume', () => modal.close(), 'prime'),
      );
    } else {
      let { win, value, heading, desc, record } = finished;
      title.textContent = t(heading || (win ? 'won' : 'lost'));
      p.style.textAlign = 'center';
      p.textContent = (desc ? g.summary?.(desc) || t(desc) : '') + (record ? '  ' + t('record') : '');
      let data = document.createElement('strong');
      data.textContent = g.result?.() ?? String(value);
      list.append(
        button('back', () => modal.close()),
        button('reset', () => reset(), win ? '' : 'prime'),
      );
      if (win)
        list.append(
          index < levels.length - 1
            ? button('next', () => visit(index + 1), 'prime')
            : button('levels', () => show('levels'), 'prime'),
        );
      body.append(im, data, p, list);
    }
    modal.dataset.kind = kind;
    modal.replaceChildren(body);
    modal.scrollTop = 0;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if (kind === 'levels') list.children[index]?.scrollIntoView({ block: 'nearest' });
    refresh();
  }
  function resize() {
    let r = id('stage').getBoundingClientRect(),
      s = Math.min(r.width / W, r.height / H),
      d = Math.min(devicePixelRatio || 1, 2.5);
    if (s <= 0) return;
    if (
      canvas.width === Math.round(s * W * d) &&
      canvas.height === Math.round(s * H * d) &&
      Math.abs(canvas.getBoundingClientRect().width - s * W) < 0.05
    )
      return;
    canvas.style.width = s * W + 'px';
    canvas.style.height = s * H + 'px';
    canvas.width = Math.round(s * W * d);
    canvas.height = Math.round(s * H * d);
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    c.lineCap = c.lineJoin = 'round';
    draw();
  }
  function draw() {
    if (!g) return;
    c.clearRect(0, 0, W, H);
    c.save();
    g.draw();
    c.restore();
    for (let e of fx) {
      let v = e.time / 0.45;
      for (let j = 0; j < 7; j++)
        sparkle(e.x + Math.sin(j * 2.69) * v * 65, e.y + Math.cos(j * 2.69) * v * 52, 11 * (1 - v), e.color);
    }
  }
  function refresh() {
    if (!g) return;
    g.ui();
    draw();
    persist();
    if (g.moving?.() || fx.length) animate();
  }
  function animate() {
    if (!frame && !document.hidden && !modal.open) frame = requestAnimationFrame(step);
  }
  function step(now) {
    frame = 0;
    if (document.hidden || modal.open) return;
    let dt = prev ? Math.min(0.08, (now - prev) / 1000) : 0;
    prev = now;
    if (g.moving?.()) g.tick(dt);
    fx = fx.filter((e) => (e.time += dt) < 0.45);
    draw();
    if (g.moving?.() || fx.length) animate();
    else prev = 0;
  }
  function point(e) {
    let r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
  }
  canvas.onpointerdown = (e) => {
    if (!g) return;
    if (e.button !== 0 || active !== null || modal.open) return;
    active = e.pointerId;
    keyboard = false;
    canvas.setPointerCapture(active);
    canvas.focus({ preventScroll: true });
    g.down?.(point(e));
    draw();
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId === active && g.drag) {
      g.drag(point(e));
      draw();
    }
  };
  canvas.onpointerup = (e) => {
    if (active !== e.pointerId) return;
    active = null;
    g.up?.(point(e));
    refresh();
  };
  function cancelGesture(e) {
    if (active === null || (e && active !== e.pointerId)) return;
    active = null;
    g.cancel?.();
    refresh();
  }
  canvas.onlostpointercapture = canvas.onpointercancel = cancelGesture;
  function pause() {
    if (!g) return;
    active = null;
    pressed = null;
    g.cancel?.();
    g.pause?.();
    prev = 0;
    refresh();
  }
  addEventListener('pagehide', pause);
  document.addEventListener('freeze', pause);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : refresh()));
  window.addEventListener('blur', () => {
    if (active !== null || g?.pause) pause();
  });
  modal.addEventListener('close', () => {
    if (!modal.open) {
      mode = '';
      refresh();
    }
  });
  window.addEventListener('boopland:languagechange', () => {
    id('intro').textContent = t('intro');
    refresh();
    if (modal.open) {
      const expanded = modal.querySelector('.key-guide')?.open;
      const focused = document.activeElement;
      const action = focused?.dataset?.action;
      const slot = [...modal.querySelectorAll('.grid button')].indexOf(focused);
      const top = modal.scrollTop;
      show(mode);
      const guide = modal.querySelector('.key-guide');
      if (guide && expanded) guide.open = true;
      const target = slot >= 0
        ? modal.querySelectorAll('.grid button')[slot]
        : focused?.matches('summary')
          ? guide?.querySelector('summary')
          : [...modal.querySelectorAll('button')].find((b) => b.dataset.action === action);
      modal.scrollTop = top;
      target?.focus({ preventScroll: true });
      if (target && !target.matches('[data-action="close"]'))
        target.scrollIntoView({ block: 'nearest' });
    }
  });
  window.addEventListener('keydown', (e) => {
    if (!g || e.isComposing || e.keyCode === 229 || e.altKey || e.defaultPrevented) return;
    if (e.target.closest?.('input,textarea,select,[contenteditable]')) return;
    const code = e.code || e.key;
    const confirm = code === 'Enter' || code === 'NumpadEnter' || code === 'Space';
    if (modal.open) {
      if (mode === 'levels' && direction(code) && !e.ctrlKey && !e.metaKey) {
        const choices = Array.from(modal.querySelectorAll('.grid button'));
        let i = choices.indexOf(document.activeElement);
        if (i < 0) i = index;
        else {
          const [x, y] = direction(code);
          i = (i + x + y * 4 + choices.length) % choices.length;
        }
        choices[i].focus({ preventScroll: true });
        choices[i].scrollIntoView({ block: 'nearest' });
        e.preventDefault();
      }
      if (e.repeat && confirm && e.target.closest?.('button')) e.preventDefault();
      return;
    }
    if (active !== null) {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelGesture();
      }
      return;
    }
    const undo = code === 'KeyZ' && !e.shiftKey;
    if ((e.ctrlKey || e.metaKey) && !undo) return;
    if (e.repeat && !direction(code) && code !== 'BracketLeft' && code !== 'BracketRight') {
      if (confirm || undo || code === 'KeyH') e.preventDefault();
      return;
    }
    if (confirm && e.target.closest?.('a,button,summary')) return;
    if (undo || code === 'KeyH') {
      const action = undo ? 'undo' : 'hint';
      if (toolbar.querySelector('[data-action="' + action + '"]:enabled')) {
        e.preventDefault();
        canvas.focus({ preventScroll: true });
        keyboard = true;
        activate(action);
      }
      return;
    }
    const digit = /^(Digit|Numpad)[0-9]$/.test(code) ? +code.slice(-1) : null;
    if (g.key?.(code, { confirm, digit, fine: e.shiftKey, repeat: e.repeat })) {
      e.preventDefault();
      keyboard = true;
      canvas.focus({ preventScroll: true });
      refresh();
    }
  });
  const api = {
    pref: save.pref,
    direction,
    choose,
    activate,
    mark,
    c,
    t,
    ink,
    green,
    rust,
    gold,
    paper,
    line,
    box,
    circle,
    path,
    poly,
    stroke,
    pic,
    shadow,
    text,
    local,
    sparkle,
    dist,
    mix,
    clone,
    clamp,
    burst,
    stats,
    tools,
    say,
    best,
    finish,
    reset,
    refresh,
    draw,
    persist,
    animate,
    ended: () => !!finished,
    review: () => {
      epoch++;
      finished = null;
    },
    reduce,
  };
  // Mobile browsers can suppress click for a short interval after a swipe.
  // Commit on a stationary touch release, keeping native keyboard/mouse activation.
  let pressed = null,
    handledPress = null;
  const toolbar = id('tools');
  // An action may rebuild the toolbar before the browser delivers its
  // compatibility click. Match the press even when painting takes a long time.
  document.addEventListener('pointerdown', (e) => {
    if (e.isPrimary) handledPress = null;
  }, true);
  toolbar.addEventListener('pointerdown', (e) => {
    if (active !== null) return;
    // A timed action must sample the frame the player actually saw at press time.
    if (
      e.isPrimary &&
      e.button === 0 &&
      e.target.matches('button:enabled') &&
      config.onPress?.includes(e.target.dataset.action)
    ) {
      e.preventDefault();
      pressed = null;
      handledPress = e.pointerId;
      e.target.click();
      return;
    }
    if (e.pointerType === 'touch' && e.isPrimary && e.target.matches('button:enabled'))
      pressed = { id: e.pointerId, x: e.clientX, y: e.clientY, button: e.target };
  });
  toolbar.addEventListener('pointercancel', (e) => {
    if (pressed?.id === e.pointerId) pressed = null;
  });
  toolbar.addEventListener('pointerup', (e) => {
    let p = pressed;
    if (!p || p.id !== e.pointerId) return;
    pressed = null;
    handledPress = e.pointerId;
    if (p.button !== e.target || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 18) return;
    p.button.click();
  });
  document.addEventListener(
    'click',
    (e) => {
      if (active !== null && e.target.closest('button')) {
        e.stopImmediatePropagation();
        e.preventDefault();
        return;
      }
      if (
        e.isTrusted &&
        e.detail &&
        handledPress !== null &&
        (!e.pointerId || e.pointerId === handledPress || e.sourceCapabilities?.firesTouchEvents)
      ) {
        handledPress = null;
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );
  let ready = Promise.all(
    config.art.split(' ').map(
      (k) =>
        new Promise((resolve, reject) => {
          let im = (art[k] = new Image());
          im.onload = resolve;
          im.onerror = reject;
          im.src = (['star', 'bunny', 'auto'].includes(k) ? '../../assets/folio/' : './') + k + '.webp';
        }),
    ),
  ).then(() => {
    id('badgeArt').src = art[config.icon].src;
    id('intro').textContent = t('intro');
    id('reset').onclick = () => reset();
    id('help').onclick = () => show('help');
    id('levels').onclick = () => show('levels');
    if (config.drag) canvas.style.touchAction = 'none';
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-describedby', 'note');
    const initial = save.initial;
    const start = feed?.pick(levels.length) ?? initial.index;
    if (start === initial.index) reset(start, initial.data, initial.finished);
    else visit(start);
    new ResizeObserver(resize).observe(id('stage'));
    window.addEventListener('resize', resize);
    resize();
    if (finished) show('result');
  });
  window.BooplandLoader?.waitFor(ready);
}
Folio.register = function (words) {
  const shared = {
    boardKeys: ['键盘操作', 'Keyboard controls', 'キーボード操作', '키보드 조작', 'Commandes au clavier', 'Tastatursteuerung', 'Controles del teclado', 'Controles do teclado', 'Điều khiển bàn phím', 'Klavye kontrolleri', 'Kontrol papan ketik', '鍵盤操作', 'Управление с клавиатуры', 'Comandi da tastiera'],
    chooseKey: ['移动选择框', 'Move the selection', '選択枠を移動', '선택 칸 이동', 'Déplacer la sélection', 'Auswahl bewegen', 'Mover la selección', 'Mover seleção', 'Di chuyển ô chọn', 'Seçimi taşı', 'Geser pilihan', '移動選取框', 'Перемещение курсора', 'Sposta la selezione'],
    confirmKey: ['选中或确认', 'Select or confirm', '選択・決定', '선택 또는 확인', 'Sélectionner ou valider', 'Wählen oder bestätigen', 'Elegir o confirmar', 'Escolher ou confirmar', 'Chọn hoặc xác nhận', 'Seç veya onayla', 'Pilih atau konfirmasi', '選取或確認', 'Выбор или подтверждение', 'Seleziona o conferma'],
    cancelKey: ['取消当前操作', 'Cancel action', '操作を取り消す', '현재 동작 취소', 'Annuler le geste', 'Aktion abbrechen', 'Cancelar acción', 'Cancelar ação', 'Hủy thao tác', 'İşlemi iptal et', 'Batalkan tindakan', '取消目前操作', 'Отменить действие', 'Annulla azione'],
    adjustKey: ['按住微调', 'Hold for fine control', '長押しで微調整', '길게 눌러 미세 조정', 'Maintenir pour ajuster', 'Für Feinschritte halten', 'Mantén para ajustar', 'Segure para ajustar', 'Giữ để chỉnh chính xác', 'İnce ayar için basılı tut', 'Tahan untuk menyetel', '按住微調', 'Удерживай для точности', 'Tieni premuto per regolare'],
    movePinKey: ['挪动转折点', 'Move the waypoint', '中継点を動かす', '경유점 이동', 'Déplacer le point de passage', 'Wegpunkt verschieben', 'Mover el punto de paso', 'Mover o ponto de passagem', 'Dời điểm rẽ', 'Dönüş noktasını taşı', 'Geser titik belok', '移動轉折點', 'Переместить точку поворота', 'Sposta la svolta'],
    markKey: ['采用金色提示点', 'Use the gold hint point', '金色の目印に合わせる', '금색 힌트 지점 적용', 'Utiliser le repère doré', 'Goldenen Hinweis übernehmen', 'Usar la marca dorada', 'Usar a marca dourada', 'Áp dụng dấu gợi ý vàng', 'Altın ipucunu kullan', 'Gunakan tanda emas', '採用金色提示點', 'Принять золотую метку', 'Usa il punto dorato'],
    iceKey: ['先选起点，再确认切线', 'Set the start, then confirm the cut', '始点を決めてから切断', '시작점을 정하고 자르기 확인', 'Fixer le départ puis valider la coupe', 'Startpunkt setzen und Schnitt bestätigen', 'Marca el inicio y confirma el corte', 'Marque o início e confirme o corte', 'Chọn điểm đầu rồi xác nhận đường cắt', 'Başlangıcı seç ve kesimi onayla', 'Tentukan titik awal lalu potong', '先選起點，再確認切線', 'Задай начало и подтверди разрез', 'Scegli l’inizio e conferma il taglio'],
    aimKey: ['移动瞄准点', 'Move the target', '狙いを動かす', '조준점 이동', 'Déplacer la cible', 'Ziel bewegen', 'Mover la mira', 'Mover a mira', 'Di chuyển tâm ngắm', 'Hedefi taşı', 'Geser bidikan', '移動瞄準點', 'Перемещать прицел', 'Sposta il mirino'],
    zoomKey: ['切换放大视图', 'Toggle magnification', '拡大表示を切り替える', '확대 보기 전환', 'Changer le zoom', 'Zoom umschalten', 'Cambiar el zoom', 'Alternar zoom', 'Bật hoặc tắt thu phóng', 'Yakınlaştırmayı değiştir', 'Alihkan pembesaran', '切換放大檢視', 'Изменить масштаб', 'Cambia zoom'],
    drafts: ['带圆点的关卡可以继续玩', 'Resume levels marked with a dot', '点のあるステージは続きから遊べます', '점이 있는 단계는 이어 할 수 있어요', 'Reprends les niveaux marqués d’un point', 'Level mit Punkt fortsetzen', 'Retoma los niveles con un punto', 'Continue as fases com um ponto', 'Tiếp tục màn có dấu chấm', 'Noktalı bölümlere devam et', 'Lanjutkan level bertanda titik', '有圓點的關卡可以繼續玩', 'Точкой отмечены начатые уровни', 'Riprendi i livelli con il pallino'],
    temporary: ['无法保存，进度仅在此页有效。', 'Saving unavailable. Progress lasts until you leave.', '保存できません。このページを離れると進行状況が消えます。', '저장할 수 없어요. 이 페이지를 떠나면 진행 상황이 사라져요.', 'Sauvegarde indisponible. Progression limitée à cette page.', 'Speichern nicht möglich. Fortschritt nur auf dieser Seite.', 'No se puede guardar. El progreso solo dura en esta página.', 'Não foi possível salvar. O progresso só vale nesta página.', 'Không thể lưu. Tiến trình chỉ có trên trang này.', 'Kayıt yapılamıyor. İlerleme bu sayfada kalır.', 'Gagal menyimpan. Progres hanya berlaku di halaman ini.', '無法儲存，進度僅在此頁有效。', 'Не удалось сохранить. Прогресс доступен только на этой странице.', 'Salvataggio non disponibile. I progressi restano solo in questa pagina.'],
    help: ['怎么玩', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "怎麼玩", "Как играть", "Come si gioca"],
    levels: ['选关', 'Levels', 'ステージ', '단계', 'Niveaux', 'Stufen', 'Niveles', 'Fases', "Chọn màn", "Bölümler", "Level", "選關", "Уровни", "Livelli"],
    reset: ['重来', 'Restart', 'やり直す', '다시 시작', 'Rejouer', 'Neustart', 'Reiniciar', 'Reiniciar', "Chơi lại", "Baştan", "Ulang", "重來", "Заново", "Riavvia"],
    close: ['关闭', 'Close', '閉じる', '닫기', 'Fermer', 'Schließen', 'Cerrar', 'Fechar', "Đóng", "Kapat", "Tutup", "關閉", "Закрыть", "Chiudi"],
    undo: ['撤回', 'Undo', '戻す', '무르기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer', "Hoàn tác", "Geri al", "Urung", "撤回", "Отмена", "Annulla"],
    hint: ['提示', 'Hint', 'ヒント', '힌트', 'Indice', 'Tipp', 'Pista', 'Dica', "Gợi ý", "İpucu", "Tips", "提示", "Совет", "Aiuto"],
    start: ['开始', 'Start', '開始', '시작', 'Jouer', 'Start', 'Empezar', 'Iniciar', "Bắt đầu", "Başla", "Mulai", "開始", "Начать", "Inizia"],
    pause: ['暂停', 'Pause', '休止', '일시 정지', 'Pause', 'Pause', 'Pausa', 'Pausar', "Tạm dừng", "Duraklat", "Jeda", "暫停", "Пауза", "Pausa"],
    resume: ['继续', 'Resume', '続ける', '계속', 'Reprendre', 'Weiter', 'Continuar', 'Continuar', "Tiếp tục", "Devam et", "Lanjutkan", "繼續", "Продолжить", "Riprendi"],
    next: ['下一关', 'Next', '次へ', '다음', 'Suite', 'Weiter', 'Siguiente', 'Próxima', "Tiếp", "İleri", "Lanjut", "下一關", "Далее", "Avanti"],
    back: ['看局面', 'Review', '盤面へ', '복기', 'Revoir', 'Ansehen', 'Revisar', 'Rever', "Xem lại", "İncele", "Tinjau", "看局面", "Разбор", "Rivedi"],
    won: ['过关啦！', 'Cleared!', 'クリア！', '성공!', 'Réussi !', 'Geschafft!', '¡Superado!', 'Concluído!', "Đã qua!", "Geçildi!", "Selesai!", "過關啦！", "Пройдено!", "Superato!"],
    lost: [
      '再试一次',
      'Try again',
      'もう一度',
      '다시 도전',
      'Réessaie',
      'Noch mal',
      'Otra vez',
      'Tente de novo',
      "Thử lại",
      "Tekrar dene",
      "Coba lagi",
      "再試一次",
      "Ещё раз",
      "Riprova",
    ],
    best: ['最佳', 'Best', '最高', '최고', 'Record', 'Rekord', 'Récord', 'Recorde', "Kỷ lục", "Rekor", "Terbaik", "最佳", "Рекорд", "Record"],
    goal: ['目标', 'Goal', '目標', '목표', 'But', 'Ziel', 'Meta', 'Meta', "Mục tiêu", "Hedef", "Target", "目標", "Цель", "Obiettivo"],
    left: ['剩余', 'Left', '残り', '남음', 'Reste', 'Übrig', 'Quedan', 'Restam', "Còn lại", "Kalan", "Tersisa", "剩餘", "Осталось", "Restano"],
    round: ['回合', 'Round', 'ラウンド', '라운드', 'Tour', 'Runde', 'Ronda', 'Rodada', "Vòng", "Tur", "Ronde", "回合", "Раунд", "Round"],
    steps: ['步数', 'Moves', '手数', '이동', 'Coups', 'Züge', 'Pasos', 'Jogadas', "Số bước", "Hamle", "Langkah", "步數", "Ходы", "Mosse"],
    stuck: [
      '这条路走不通，撤回试试。',
      'No way through. Undo a move.',
      '行き止まり。戻してみよう。',
      '막혔어요. 한 수 물려 보세요.',
      'Impasse. Annule un coup.',
      'Sackgasse. Geh einen Zug zurück.',
      'Sin salida. Deshaz un paso.',
      'Sem saída. Desfaça uma jogada.',
      "Không đi tiếp được. Hãy hoàn tác một bước.",
      "Yol kapalı. Bir hamle geri al.",
      "Jalan buntu. Urungkan satu langkah.",
      "這條路走不通，撤回試試。",
      "Тупик. Отмени последний ход.",
      "Strada chiusa. Annulla l’ultima mossa.",
    ],
    more: [
      '还有机会，试试金色标记。',
      'Try the gold mark.',
      '金色の印を試そう。',
      '금색 표시를 보세요.',
      'Essaie la marque dorée.',
      'Versuch die goldene Markierung.',
      'Prueba la marca dorada.',
      'Tente a marca dourada.',
      "Vẫn còn cơ hội! Thử chỗ đánh dấu vàng.",
      "Hâlâ şansın var! Altın işareti dene.",
      "Masih ada peluang! Coba tanda emas.",
      "還有機會，試試金色標記。",
      "Ещё есть шанс! Попробуй золотую метку.",
      "Puoi farcela! Prova il segno dorato.",
    ],
    result: ['结算', 'Result', '結果', '결과', 'Bilan', 'Ergebnis', 'Resultado', 'Resultado', "Kết quả", "Sonuç", "Hasil", "結算", "Итог", "Risultato"],
    play: ['开局', 'Play', '遊ぶ', '시작', 'Jouer', 'Spielen', 'Jugar', 'Jogar', "Chơi", "Oyna", "Main", "開局", "Играть", "Gioca"],
    record: ['新纪录！', 'New record!', '新記録！', '신기록!', 'Record !', 'Rekord!', '¡Récord!', 'Recorde!', "Kỷ lục mới!", "Yeni rekor!", "Rekor baru!", "新紀錄！", "Новый рекорд!", "Nuovo record!"],
  };
  const rows = Object.entries({ ...shared, ...words }),
    all = {};
  BooplandI18n.languages.forEach(
    ({ code }, i) => (all[code] = Object.fromEntries(rows.map(([key, values]) => [key, values[i]]))),
  );
  BooplandI18n.register(document.documentElement.dataset.i18nScope, all);
};

// Keep the current game in the original save shape. Only unfinished *other*
// levels need extra space. Merely redrawing an old tab must not be a save.
Folio.notebook = function ({ storage, key, count, max, carry, levels, accepts }) {
  const scores = {}, pref = {};
  let drafts = {}, seen, local, settings, failed = !storage;
  const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const valid = (n) => Number.isInteger(n) && n >= 0 && n < count;
  const copy = (v) => JSON.parse(JSON.stringify(v));
  const better = (a, b) => !b || (max ? a.value > b.value : a.value < b.value);

  // Score, previous attempt and other levels are separate records. An
  // unreadable one must not prevent the rest of the notebook from opening.
  const shape = {
    list: (v, test) => Array.isArray(v) && v.every(test),
    point: (p) => Array.isArray(p) && p.length >= 2 && p.every(Number.isFinite),
    index: (i, size) => Number.isInteger(i) && i >= 0 && i < size,
  };
  function usable(i, data) {
    return !!data && typeof data === 'object' && (!accepts || accepts(data, levels[i], shape));
  }
  function sync() {
    let raw, other;
    try {
      raw = storage?.getItem(key);
      if (raw == null || raw === seen) return;
      other = JSON.parse(raw);
    } catch {
      return;
    }
    if (!object(other)) return;
    seen = raw;
    const next = {};
    for (let i = 0; i < count; i++) {
      const score = other.best?.[i];
      if (Number.isFinite(score?.value) && score.value >= 0 && better(score, scores[i])) {
        if (score.extra != null && !shape.list(score.extra, shape.point)) delete score.extra;
        scores[i] = score;
      }
      const data = other.drafts?.[i];
      if (i !== other.index && usable(i, data)) next[i] = data;
    }
    const index = valid(other.index) ? other.index : 0;
    const data = valid(other.index) && usable(index, other.data) ? other.data : next[index] || null;
    const result = other.finished;
    const finished = data && data === other.data && typeof result?.win === 'boolean' &&
      Number.isFinite(result.value) ? result : null;
    if (other.draft !== false && !finished && data) next[index] = data;
    if (finished && carry?.(data)) next[index] = carry(data);
    drafts = next;
    if (settings === undefined || settings === JSON.stringify(pref)) {
      if (typeof other.pref?.hot === 'boolean') pref.hot = other.pref.hot;
      settings = JSON.stringify(pref);
    }
    return { index, data, finished };
  }
  const initial = sync() || { index: 0 };
  function persist(index, data, finished, resumable) {
    const state = JSON.stringify([index, data, finished, resumable]);
    if (local === state && settings === JSON.stringify(pref)) return;
    sync();
    local = state;
    settings = JSON.stringify(pref);
    delete drafts[index];
    const page = { pref, best: scores, index, data, finished, draft: resumable, drafts };
    try {
      if (storage) {
        const raw = JSON.stringify(page);
        if (seen !== raw) storage.setItem(key, raw);
        seen = raw;
        failed = false;
      }
    } catch {
      failed = true;
    }
    if (resumable) drafts[index] = copy(data);
    else if (finished && carry?.(data)) drafts[index] = copy(carry(data));
  }
  return {
    initial, pref, best: scores, sync, persist,
    get failed() { return failed; },
    has: (n) => !!drafts[n],
    resume(n) {
      sync();
      return drafts[n] ? copy(drafts[n]) : null;
    },
    select() { local = undefined; },
  };
};
