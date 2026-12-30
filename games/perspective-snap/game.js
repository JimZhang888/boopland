(() => {
  'use strict';
  if (!window.SnapSprites || !window.SnapOptics || !window.SnapPaint || !window.BooplandI18n) return;
  const { reels, images, load, layout, judge, fresh, constrain } = SnapOptics;
  const { render, palettes } = SnapPaint;
  const $ = (id) => document.getElementById(id);
  const modal = document.querySelector('dialog'),
    stage = $('stage'),
    zoom = $('zoom');
  const t = (key) => BooplandI18n.t('psnap.' + key);
  const modes = ['main', 'secret', 'free'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const icon = (key) => '<svg aria-hidden="true"><use href="#' + key + '"/></svg>';
  const key = 'boopland.perspective-snap.v1';
  const valid = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
  function camera(c) {
    if (!valid(c?.scene, 6)) return null;
    const safe = fresh(c.scene);
    for (const k of ['x', 'y', 'mm', 'u', 'v']) if (Number.isFinite(c[k])) safe[k] = c[k];
    return constrain(safe);
  }
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      for (let i = 0; i < 12; i++) {
        const saved = other.best?.[i];
        if (saved?.id === i && saved.cam?.scene === Math.floor(i / 2) &&
            valid(saved.stars, 4) && saved.stars && valid(saved.quality, 101) &&
            (!next.best[i] || saved.quality > next.best[i].quality)) next.best[i] = saved;
      }
      // Reapply only local additions and removals, preserving edits from other tabs.
      const key = v => JSON.stringify(v);
      const saved = Array.isArray(other.extra) ? other.extra.filter(v => camera(v?.cam)) : [];
      const original = new Set((Array.isArray(before.extra) ? before.extra : []).map(key));
      const current = new Set(next.extra.map(key));
      const added = next.extra.filter(v => !original.has(key(v)));
      const kept = saved.filter(v => original.has(key(v)) ? current.has(key(v)) : !current.has(key(v)));
      next.extra = added.concat(kept);
    }
  });
  function restore() {
    let data;
    try {
      data = JSON.parse(tabSave.getItem(key));
    } catch {}
    const state = {
      cam: camera(data?.cam) || fresh(window.BooplandFeed?.pick(6) ?? 0),
      mode: modes.includes(data?.mode) ? data.mode : 'main',
      best: {},
      extra: [],
    };
    function photo(p) {
      const cam = camera(p?.cam);
      if (!cam) return null;
      const id = valid(p.id, 12) && Math.floor(p.id / 2) === cam.scene ? p.id : null;
      return {
        cam,
        id,
        quality: valid(p.quality, 101) ? p.quality : 0,
        stars: valid(p.stars, 4) ? p.stars : 0,
      };
    }
    for (let i = 0; i < 12; i++) {
      const p = photo(data?.best?.[i]);
      if (p?.id === i && p.stars) state.best[i] = p;
    }
    if (Array.isArray(data?.extra)) state.extra = data.extra.map(photo).filter(Boolean);
    return state;
  }
  const state = restore();
  let cam = state.cam,
    mode = state.mode,
    framing = false,
    lock = null,
    hints = 0,
    view,
    active,
    initialized = false,
    dirty = false;
  let panel = '',
    preview = null,
    fromAlbum = false,
    savedBest = false,
    confirming = false,
    volatile = false;
  let frame = 0,
    last = 0,
    toastTimer,
    saveTimer;
  function save() {
    clearTimeout(saveTimer);
    if (!dirty) return;
    state.cam = cam;
    state.mode = mode;
    try {
      tabSave.setItem(key, JSON.stringify(state));
      dirty = false;
      volatile = false;
    } catch {
      volatile = true;
    }
  }
  function queueSave() {
    dirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 350);
  }
  const allPhotos = () => Object.values(state.best).concat(state.extra);
  const complete = () => Object.keys(state.best).length;
  const text = (el, s) => {
    if (el.textContent !== s) el.textContent = s;
  };
  const focusedId = () => cam.scene * 2 + Number(mode === 'secret');
  const won = (id) => state.best[id]?.stars || 0;
  function notify(s) {
    const el = $('toast');
    clearTimeout(toastTimer);
    el.textContent = s;
    el.hidden = false;
    toastTimer = setTimeout(() => (el.hidden = true), 2200);
  }
  function refresh() {
    text($('count'), allPhotos().length);
    const n = cam.scene;
    text($('number'), String(n + 1).padStart(2, '0') + ' / 06');
    text($('kind'), t(mode) + ' ⌄');
    text($('won'), mode === 'free' ? '' : '★'.repeat(won(focusedId())));
    $('swap').setAttribute('aria-label', t('switch'));
    const mystery = mode === 'secret' && !won(focusedId()) && hints < 2;
    text($('task'), mode === 'free' ? t('free') : mystery ? t('mystery') : t('t' + focusedId()));
    modes.forEach((m, i) => $(['mission', 'secret', 'freeBtn'][i]).setAttribute('aria-pressed', m === mode));
    $('frameBtn').setAttribute('aria-pressed', framing);
    $('frameBtn')
      .querySelector('use')
      .setAttribute('href', framing ? '#move' : '#frame');
    text($('frameBtn').querySelector('span'), t(framing ? 'move' : 'frame'));
    $('hintBtn').hidden = mode === 'free';
    document.querySelector('.track').hidden = mode === 'free';
    for (const [i, b] of [...$('roll').children].entries()) {
      b.setAttribute('aria-current', n === i);
      b.setAttribute('aria-label', t('t' + i * 2));
      b.title = t('t' + i * 2);
      const marks = (won(i * 2) ? '★' : '') + (won(i * 2 + 1) ? '✧' : '');
      b.lastChild.textContent = marks;
      b.lastChild.hidden = !marks;
    }
  }
  function roll() {
    for (const [i, r] of reels.entries()) {
      const b = document.createElement('button');
      b.style.setProperty('--bg', 'linear-gradient(160deg,' + palettes[i][0] + ',' + palettes[i][2] + ')');
      const img = images[r.hero].cloneNode();
      img.alt = '';
      img.draggable = false;
      b.append(img, document.createElement('small'));
      b.onclick = () => select(i);
      $('roll').append(b);
    }
  }
  function feedback(p) {
    if (p.crop > 1 && p.drift < 1.8) return 'clipped';
    if (p.sizeError > 1 && (hints || p.drift < 2.9)) return cam.mm < p.mm ? 'closer' : 'wider';
    if (hints >= 2 || (hints && mode === 'main')) return 'direction';
    if (mode === 'secret' && hints) return 'c' + cam.scene;
    if (p.drift < 2.3) return 'align';
    if (mode === 'secret') return 'explore';
    return !cam.scene ? 'cat' : 'drag';
  }
  function evaluate() {
    view = layout(cam);
    view.lock = lock;
    stage.dataset.pinned = lock?.name || '';
    const outcomes = judge(view),
      target = outcomes[Number(mode === 'secret')];
    active = outcomes.find((p) => p.stars) || target;
    const ready = !!active.stars && mode !== 'free';
    document.body.classList.toggle('ready', ready);
    let label = mode === 'free' ? 'wander' : ready ? (active.id % 2 ? 'found' : 'ready') : feedback(target);
    if (framing && !ready) label = 'panning';
    if (!ready && !framing) {
      if (lock) label = 'pinned';
      else if (mode === 'free' || label === 'drag') label = 'pin';
    }
    const arrow = $('compass');
    arrow.hidden = label !== 'direction';
    if (!arrow.hidden) {
      text(arrow, '➜');
      arrow.style.transform = 'rotate(' + Math.atan2(target.dy, target.dx) + 'rad)';
    }
    let message = t(label);
    if (ready) message += '  ' + '★'.repeat(active.stars) + '☆'.repeat(3 - active.stars);
    text($('message'), message);
    $('heat').style.width = (ready ? 100 : target.heat) + '%';
    zoom.value = cam.mm;
    text($('f'), cam.mm + ' mm');
    render(stage, view, reduce.matches ? 0 : performance.now() / 1000);
  }
  function update() {
    constrain(cam);
    if (lock && !SnapOptics.register(cam, lock)) lock = null;
    evaluate();
    queueSave();
  }
  function size() {
    const parent = stage.parentElement.parentElement;
    const side = Math.floor(Math.min(parent.clientWidth, parent.clientHeight));
    // Set both outer dimensions so the padding stays inside the square on WebKit.
    stage.parentElement.style.width = stage.parentElement.style.height = side + 'px';
    const px = Math.max(1, Math.min(1600, Math.round(stage.clientWidth * Math.max(1.4, devicePixelRatio))));
    if (stage.width !== px) stage.width = stage.height = px;
    if (initialized) evaluate();
  }
  function tick(now) {
    if (document.hidden || modal.open || reduce.matches) {
      frame = 0;
      return;
    }
    if (now - last > 55) {
      render(stage, view, now / 1000);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function animate() {
    if (!frame && !document.hidden && !modal.open && !reduce.matches) frame = requestAnimationFrame(tick);
  }
  function select(i, m = mode === 'free' ? 'free' : 'main') {
    lock = null;
    cam = fresh((i + 6) % 6);
    mode = m;
    hints = 0;
    framing = false;
    if (m === 'secret') {
      const s = reels[cam.scene].shots[1];
      cam.x = s[8] * [1.11, 0.84, 1.05, 0.82, 0.94, 0.86][cam.scene];
      cam.y = [-95, -109, -103, -66, 115, 63][cam.scene];
      cam.mm = [62, 43, 46, 54, 66, 55][cam.scene];
    }
    if (won(focusedId()) && mode !== 'free') {
      // Give collected scenes a fresh approach while keeping both sprites in reach.
      const drift = () => Math.random() * 2 - 1;
      cam.x += drift() * 32;
      cam.y += drift() * 25;
      cam.mm += Math.round(drift() * 5);
      cam.u = drift() * 12;
    }
    refresh();
    update();
    if (!reduce.matches) stage.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 200 });
  }
  function change(m) {
    if (mode === m) return;
    if (m === 'free') {
      mode = m;
      hints = 0;
      refresh();
      update();
    } else select(cam.scene, m);
  }
  function step(dx, dy) {
    if (framing) {
      cam.u += dx;
      cam.v += dy;
    } else {
      const p = view.props[Number(mode === 'secret')];
      const scale = Math.max(0.42, p.speed - 0.057 * view.props[0].speed);
      cam.x += dx / scale;
      cam.y += dy / scale;
    }
    update();
  }
  // Gentle settle only inside the contact area. Size and framing are still
  // controlled by the player, and free shots never snap to a target.
  function settle() {
    if (mode !== 'free' && !framing) {
      const p = view.props.find((o) => o.drift < 1.14 && o.sizeError < 1.35);
      if (p) {
        cam.x += (0.68 * p.dx) / p.speed;
        cam.y += (0.68 * p.dy) / p.speed;
        update();
      }
    }
    save();
  }
  const touches = new Map();
  let pinch, press;
  function togglePin(x, y) {
    lock = lock ? null : SnapOptics.pin(view, x, y);
    if (lock) {
      framing = false;
      refresh();
    }
    evaluate();
  }
  const distance = () => {
    const [a, b] = touches.values();
    return Math.max(12, Math.hypot(a.x - b.x, a.y - b.y));
  };
  function start(e) {
    if (e.button !== 0 || touches.size >= 2) return;
    stage.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    press = touches.size === 1 ? { x: e.clientX, y: e.clientY } : null;
    if (touches.size === 2) pinch = { d: distance(), mm: cam.mm };
  }
  function drag(e) {
    const prev = touches.get(e.pointerId);
    if (!prev) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) {
      cam.mm = (pinch.mm * distance()) / pinch.d;
      update();
      return;
    }
    const origin = press || prev;
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 4) return;
    press = null;
    const k = 600 / stage.getBoundingClientRect().width;
    step((e.clientX - origin.x) * k, (e.clientY - origin.y) * k);
  }
  function end(e) {
    if (!touches.delete(e.pointerId) || touches.size) return;
    if (press && e.type === 'pointerup') {
      const r = stage.getBoundingClientRect();
      togglePin((press.x - r.left) * 600 / r.width, (press.y - r.top) * 600 / r.height);
    } else settle();
    press = null;
  }
  function adjust(delta) {
    cam.mm += delta;
    update();
  }
  function keydown(e) {
    if (modal.open || e.ctrlKey || e.metaKey || e.altKey) return;
    const d = e.shiftKey ? 3 : 12;
    const arrows = { ArrowUp: [0, -d], ArrowRight: [d, 0], ArrowDown: [0, d], ArrowLeft: [-d, 0] };
    if (e.target === zoom && arrows[e.key]) return;
    if (e.code === 'KeyL' && !e.repeat) {
      if (lock) togglePin(0, 0);
      else {
        const b = view.props[Number(mode === 'secret')].box;
        const x = b.x + b.w / 2, y = b.y + b.h / 2;
        if (x >= 0 && x <= 600 && y >= 0 && y <= 600) togglePin(x, y);
        if (!lock) togglePin(view.hero.x + view.hero.w / 2, view.hero.y + view.hero.h / 2);
      }
    }
    else if (arrows[e.key]) step(...arrows[e.key]);
    else if (['+', '='].includes(e.key)) adjust(1);
    else if (e.key === '-') adjust(-1);
    else if (e.code === 'Space' && !e.target.closest('button,a')) {
      if (!e.repeat) shoot();
    } else return;
    e.preventDefault();
  }
  function element(tag, cls, str) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (str) node.textContent = str;
    return node;
  }
  function button(label, fn, primary = false, symbol = '') {
    const node = element('button', primary ? 'primary' : '');
    if (symbol) node.innerHTML = icon(symbol);
    node.append(t(label));
    node.onclick = fn;
    return node;
  }
  function photoCanvas(p, w) {
    const c = element('canvas');
    c.width = c.height = w;
    const v = layout(p.cam);
    judge(v);
    render(c, v, 0, true);
    return c;
  }
  function caption(p) {
    return p.id == null ? t('free') : t('t' + p.id);
  }
  function exportShot() {
    const a = element('a');
    a.download = 'perspective-' + (preview.id ?? 'free') + '-' + Date.now() + '.png';
    a.href = photoCanvas(preview, 1600).toDataURL('image/png');
    document.body.append(a);
    a.click();
    a.remove();
  }
  function close() {
    modal.close();
    panel = '';
    animate();
  }
  function shoot() {
    if (modal.open) return;
    touches.clear();
    const win = active.stars && mode !== 'free';
    preview = {
      cam: { ...cam },
      stars: win ? active.stars : 0,
      id: win ? active.id : null,
      quality: win ? active.quality : 0,
    };
    fromAlbum = false;
    savedBest = false;
    if (win && (!won(active.id) || preview.quality > state.best[active.id].quality)) {
      state.best[active.id] = preview;
      savedBest = true;
      dirty = true;
      refresh();
    } else if (!win && mode !== 'free') {
      hints = Math.min(2, hints + 1);
      refresh();
      evaluate();
    }
    save();
    show('photo');
  }
  function show(name) {
    panel = name;
    confirming = false;
    if (!modal.open) modal.showModal();
    populate();
    $('inside').scrollTop = 0;
    $('closeBtn').focus({ preventScroll: true });
  }
  function populate() {
    const inside = $('inside');
    inside.replaceChildren();
    const title = $('modalTitle');
    title.textContent = t(
      panel === 'photo' ? (fromAlbum ? 'album' : preview.stars ? 'success' : 'print') : panel
    );
    if (panel === 'help') {
      for (const n of [1, 2, 4, 3]) inside.append(element('p', '', t('guide' + n)));
    } else if (panel === 'switch') {
      const menu = element('div', 'tools');
      for (const m of modes)
        menu.append(
          button(
            m,
            () => {
              close();
              change(m);
            },
            m === mode
          )
        );
      inside.append(menu);
    } else if (panel === 'album') {
      const total = Object.values(state.best).reduce((sum, p) => sum + p.stars, 0);
      title.textContent += ' · ' + complete() + '/12   ★ ' + total + '/36';
      const grid = element('div', 'grid');
      if (!allPhotos().length) inside.append(element('p', '', t('empty')));
      if (complete() === 12) inside.append(element('p', '', t('all')));
      for (const p of allPhotos()) {
        const b = element('button', 'print');
        b.append(
          photoCanvas(p, 300),
          element('span', '', caption(p) + (p.stars ? ' ★'.repeat(p.stars) : ''))
        );
        b.onclick = () => {
          preview = p;
          fromAlbum = true;
          show('photo');
        };
        grid.append(b);
      }
      inside.append(grid);
    } else if (panel === 'photo') {
      const result = element('div', 'result'),
        print = element('div', 'print');
      print.append(photoCanvas(preview, 840), element('h3', '', caption(preview)));
      if (preview.stars) {
        const stars = element('div', 'starline');
        stars.innerHTML = icon('star').repeat(3);
        [...stars.children].slice(0, preview.stars).forEach((i) => (i.style.fill = '#edb945'));
        stars.setAttribute('aria-label', preview.stars + '/3');
        print.append(stars);
      }
      const info = element('div'),
        tools = element('div', 'tools');
      const stored = allPhotos().includes(preview);
      let detail = '';
      if (volatile) detail = t('temporary');
      else if (!fromAlbum && savedBest) detail = t(complete() === 12 ? 'all' : 'best');
      else if (stored) detail = t('stored');
      else if (!preview.stars && mode !== 'free') detail = t(feedback(view.props[Number(mode === 'secret')]));
      else if (preview.stars && preview.stars < 3) detail = t('fine');
      if (detail) info.append(element('p', '', detail));
      tools.append(button('save', exportShot, false, 'save'));
      if (!stored)
        tools.append(
          button('keep', () => {
            state.extra.unshift(preview);
            dirty = true;
            save();
            refresh();
            populate();
          })
        );
      if (fromAlbum) {
        if (state.extra.includes(preview))
          tools.append(
            button(confirming ? 'sure' : 'remove', () => {
              if (!confirming) {
                confirming = true;
                populate();
                return;
              }
              state.extra.splice(state.extra.indexOf(preview), 1);
              dirty = true;
              save();
              refresh();
              show('album');
            })
          );
        tools.append(button('album', () => show('album'), true));
      } else {
        tools.append(
          button(
            'again',
            () => {
              close();
              stage.focus({ preventScroll: true });
              evaluate();
            },
            !preview.stars
          )
        );
        if (preview.stars) {
          const next = button('next', () => {
            close();
            select(cam.scene + 1);
          }, true);
          if (cam.scene === reels.length - 1) text(next, '↻ ' + t('main') + ' 1');
          tools.append(next);
        }
      }
      info.append(tools);
      result.append(print, info);
      inside.append(result);
      if (!fromAlbum && !reduce.matches)
        print.animate(
          [
            { opacity: 0, transform: 'translateY(8px) rotate(-2deg)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 230 }
        );
    }
  }
  function bind() {
    $('helpBtn').onclick = () => show('help');
    $('albumBtn').onclick = () => show('album');
    $('swap').onclick = () => show('switch');
    $('closeBtn').onclick = close;
    modal.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    modal.onclick = (e) => {
      const r = modal.getBoundingClientRect();
      if (
        e.target === modal &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      )
        close();
    };
    $('mission').onclick = () => change('main');
    $('secret').onclick = () => change('secret');
    $('freeBtn').onclick = () => change('free');
    $('prevBtn').onclick = () => select(cam.scene - 1);
    $('nextBtn').onclick = () => select(cam.scene + 1);
    $('resetBtn').onclick = () => select(cam.scene, mode);
    $('frameBtn').onclick = () => {
      lock = null;
      framing = !framing;
      refresh();
      evaluate();
    };
    $('hintBtn').onclick = () => {
      lock = null;
      hints = Math.min(2, hints + 1);
      framing = false;
      refresh();
      evaluate();
      if (active.stars && active.stars < 3) notify(t('fine'));
    };
    $('minus').onclick = () => adjust(-2);
    $('plus').onclick = () => adjust(2);
    zoom.oninput = () => adjust(zoom.valueAsNumber - cam.mm);
    zoom.onchange = settle;
    stage.addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        adjust(-Math.sign(e.deltaY) * 2);
      },
      { passive: false }
    );
    stage.onpointerdown = start;
    stage.onpointermove = drag;
    stage.onpointerup = stage.onlostpointercapture = stage.onpointercancel = end;
    // Some touch browsers suppress click immediately after a quick swipe.
    // Cancel the synthetic click so it cannot hit the dialog behind a finger.
    $('shoot').addEventListener(
      'touchend',
      (e) => {
        if (e.touches.length || !e.cancelable) return;
        e.preventDefault();
        const p = e.changedTouches[0],
          r = $('shoot').getBoundingClientRect();
        if (p.clientX >= r.left && p.clientX <= r.right && p.clientY >= r.top && p.clientY <= r.bottom)
          shoot();
      },
      { passive: false }
    );
    $('shoot').onclick = shoot;
    window.addEventListener('keydown', keydown);
    window.addEventListener('boopland:languagechange', () => {
      refresh();
      evaluate();
      if (modal.open) populate();
      size();
    });
    new ResizeObserver(size).observe(stage.parentElement.parentElement);
    window.addEventListener('resize', size);
    reduce.addEventListener('change', () => {
      evaluate();
      animate();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        touches.clear();
        save();
      } else animate();
    });
    window.addEventListener('pagehide', () => {
      touches.clear();
      save();
    });
    window.addEventListener('pageshow', () => {
      refresh();
      size();
      animate();
    });
  }
  const ready = Promise.all(Object.entries(SnapSprites).map(([name, url]) => load(name, url))).then(() => {
    roll();
    bind();
    refresh();
    initialized = true;
    size();
    animate();
  });
  window.BooplandLoader?.waitFor(ready);
})();
