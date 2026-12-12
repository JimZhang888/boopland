(() => {
  'use strict';

  const engine = RabbitMerge, art = RabbitArt, i18n = BooplandI18n;
  const t = (key, values) => i18n.t(`rabbitMerge.${key}`, values);
  const get = id => document.getElementById(id);
  const game = engine.createGame();
  const field = get('field'), ctx = field.getContext('2d');
  const stage = get('stage'), score = get('score'), bestScore = get('best');
  const dropButton = get('drop'), soundButton = get('sound'), next = get('next-rabbit');
  const recipe = get('recipe'), status = get('status');
  const panel = get('panel'), action = get('panel-action'), restart = get('restart');
  const reached = new Set();
  const growth = Array.from({ length: engine.RADII.length }, (_, level) => {
    const item = document.createElement('li');
    const icon = document.createElement('canvas');
    icon.width = icon.height = 56;
    icon.setAttribute('aria-hidden', 'true');
    icon.dataset.rabbit = level;
    const number = document.createElement('span');
    number.textContent = level + 1;
    item.append(icon, number);
    get('growth-list').append(item);
    return item;
  });
  const icons = document.querySelectorAll('[data-rabbit]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let numberFormat = new Intl.NumberFormat(i18n.language);
  let aim = engine.WIDTH / 2, pointerId = null, lastFrame = 0, pendingFrame = 0;
  let view = '', message = null, sparks = [], audio;

  function read(key) {
    try { return localStorage.getItem(`boopland-rabbit-merge-${key}`); } catch { return null; }
  }

  function save(key, value) {
    try { localStorage.setItem(`boopland-rabbit-merge-${key}`, String(value)); } catch { /* The current run stays playable. */ }
  }

  let best = Math.max(0, Number(read('best')) || 0);
  let sound = read('sound') === 'on';
  soundButton.setAttribute('aria-pressed', String(sound));

  function unlockSound() {
    if (!sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function tone(type, level = 0) {
    if (!sound || !audio || audio.state !== 'running' || document.hidden) return;
    const oscillator = audio.createOscillator(), gain = audio.createGain(), time = audio.currentTime;
    const frequency = type === 'merge' ? 340 + level * 39 : 190;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, time);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * (type === 'merge' ? 1.33 : .74), time + .11);
    gain.gain.setValueAtTime(.001, time);
    gain.gain.exponentialRampToValueAtTime(.065, time + .016);
    gain.gain.exponentialRampToValueAtTime(.001, time + .17);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(time);
    oscillator.stop(time + .18);
  }

  function refreshScore() {
    if (game.score > best) {
      best = game.score;
      save('best', best);
    }
    score.textContent = numberFormat.format(game.score);
    bestScore.textContent = numberFormat.format(best);
    growth.forEach((item, level) => {
      const seen = reached.has(level);
      item.toggleAttribute('data-seen', seen);
      if (game.drops > 0 && level === game.highest) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
      item.title = t(seen ? 'level' : 'unseen', { level: level + 1 });
    });
  }

  function refreshPreview() {
    art.preview(next, game.next);
    get('next-level').textContent = t('level', { level: game.next + 1 });
  }

  function draw() {
    ctx.setTransform(field.width / engine.WIDTH, 0, 0, field.height / engine.HEIGHT, 0, 0);
    ctx.clearRect(0, 0, engine.WIDTH, engine.HEIGHT);
    art.paint(ctx, game, engine.aimX(game, aim), sparks, reducedMotion.matches);
  }

  function resize([{ contentRect: bounds }]) {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(bounds.width * scale));
    const height = Math.max(1, Math.round(bounds.height * scale));
    if (field.width !== width || field.height !== height) {
      field.width = width;
      field.height = height;
    }
    draw();
  }

  function refreshStatus() {
    const warning = game.mode === 'playing' && game.danger > 0;
    const text = warning ? t('warning', { seconds: Math.max(1, Math.ceil(engine.DANGER_TIME - game.danger)) }) :
      message && message.until > game.time ? t(message.key) : '';
    stage.toggleAttribute('data-danger', warning);
    dropButton.toggleAttribute('data-cooldown', game.cooldown > 0);
    if (status.textContent !== text) status.textContent = text;
    status.hidden = !text;
  }

  function events() {
    for (const event of engine.drainEvents(game)) {
      switch (event.type) {
        case 'drop':
          tone('drop');
          recipe.hidden = true;
          reached.add(event.level);
          refreshScore();
          refreshPreview();
          break;
        case 'merge':
          tone('merge', event.level);
          sparks.push({ ...event, time: game.time });
          if (event.royal) message = { key: 'moon', until: game.time + 2 };
          reached.add(event.level);
          refreshScore();
          break;
        case 'blocked':
          message = { key: 'blocked', until: game.time + 1.6 };
          break;
        case 'over':
          openPanel('over');
          break;
      }
    }
  }

  function frame(timestamp) {
    pendingFrame = 0;
    if (lastFrame) engine.advance(game, (timestamp - lastFrame) / 1000);
    lastFrame = timestamp;
    events();
    sparks = sparks.filter(spark => game.time - spark.time < .8);
    refreshStatus();
    draw();
    schedule();
  }

  function schedule() {
    if (!pendingFrame && game.mode === 'playing' && game.drops && !document.hidden) {
      pendingFrame = requestAnimationFrame(frame);
    }
  }

  function drop() {
    if (panel.open || game.mode !== 'playing') return;
    unlockSound();
    engine.drop(game, aim);
    aim = engine.aimX(game, aim);
    events();
    refreshStatus();
    draw();
    schedule();
  }

  function aimAt(event) {
    const bounds = field.getBoundingClientRect();
    aim = engine.aimX(game, (event.clientX - bounds.left) * engine.WIDTH / bounds.width);
    draw();
  }

  function clearPointer() {
    if (pointerId !== null && field.hasPointerCapture(pointerId)) field.releasePointerCapture(pointerId);
    pointerId = null;
  }

  function refreshPanel() {
    if (!view) return;
    const over = view === 'over', help = view === 'help';
    get('panel-title').textContent = t(view === 'pause' ? 'paused' : view);
    get('help-copy').hidden = !help;
    get('panel-summary').hidden = !over;
    if (over) get('panel-summary').textContent = t('result', {
      score: numberFormat.format(game.score), level: game.highest + 1, chain: game.bestCombo
    });
    action.textContent = t(over ? 'again' : help && !game.drops ? 'close' : 'resume');
    restart.hidden = view !== 'pause' || !game.drops;
  }

  function openPanel(kind) {
    if (panel.open) return;
    clearPointer();
    engine.pause(game);
    cancelAnimationFrame(pendingFrame);
    lastFrame = pendingFrame = 0;
    message = null;
    view = kind;
    refreshPanel();
    panel.showModal();
    action.focus();
    refreshStatus();
    draw();
  }

  function closePanel(reset = false) {
    if (!panel.open) return;
    panel.close();
    view = '';
    if (reset) newGame();
    else engine.resume(game);
    lastFrame = 0;
    refreshStatus();
    draw();
    schedule();
  }

  function newGame() {
    engine.start(game);
    aim = engine.WIDTH / 2;
    message = null;
    sparks = [];
    reached.clear();
    recipe.hidden = false;
    refreshScore();
    refreshPreview();
  }

  field.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || panel.open) return;
    pointerId = event.pointerId;
    field.setPointerCapture(pointerId);
    aimAt(event);
  });
  field.addEventListener('pointermove', event => {
    if (event.pointerId === pointerId || (pointerId === null && event.pointerType === 'mouse')) aimAt(event);
  });
  field.addEventListener('pointerup', event => {
    if (event.pointerId !== pointerId) return;
    aimAt(event);
    clearPointer();
    drop();
  });
  for (const type of ['pointercancel', 'lostpointercapture']) field.addEventListener(type, event => {
    if (event.pointerId === pointerId) clearPointer();
  });
  dropButton.addEventListener('click', drop);
  get('help').addEventListener('click', () => openPanel('help'));
  get('pause').addEventListener('click', () => openPanel('pause'));
  action.addEventListener('click', () => closePanel(view === 'over'));
  restart.addEventListener('click', () => closePanel(true));
  panel.addEventListener('cancel', event => {
    event.preventDefault();
    if (view !== 'over') closePanel();
  });
  soundButton.addEventListener('click', () => {
    sound = !sound;
    soundButton.setAttribute('aria-pressed', String(sound));
    save('sound', sound ? 'on' : 'off');
    unlockSound();
    if (sound) tone('drop');
    else if (audio) audio.suspend().catch(() => {});
  });

  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (event.repeat || view === 'over') return;
      if (panel.open) closePanel(); else openPanel('pause');
      return;
    }
    if (/^p$/i.test(event.key) && !event.repeat && view !== 'over') {
      if (panel.open) closePanel(); else openPanel('pause');
      return;
    }
    if (panel.open) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      aim = engine.aimX(game, aim + (event.key === 'ArrowLeft' ? -17 : 17));
      draw();
    }
    if (event.code === 'Space' && !event.target.closest?.('a, button')) {
      event.preventDefault();
      if (!event.repeat) drop();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.drops && game.mode === 'playing') openPanel('pause');
  });
  window.addEventListener('boopland:languagechange', () => {
    numberFormat = new Intl.NumberFormat(i18n.language);
    refreshScore(); refreshPreview(); refreshStatus(); refreshPanel();
  });

  function redrawArt() {
    icons.forEach(icon => art.preview(icon, Number(icon.dataset.rabbit)));
    refreshPreview();
    draw();
  }

  newGame();
  if (!CSS.supports('width', '1cqh')) {
    new ResizeObserver(([entry]) => {
      stage.style.setProperty('--arena-height', entry.contentRect.height + 'px');
    }).observe(stage.parentElement);
  }
  new ResizeObserver(resize).observe(stage);
  art.atlas.addEventListener('load', redrawArt);
  reducedMotion.addEventListener('change', draw);
  redrawArt();
})();
