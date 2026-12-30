(() => {
  'use strict';
  PaperTrial.mount(document.getElementById('help-content'),'hook');
  GamePace.mount(document.getElementById('help-content'));
  const E = PaperHook, I = BooplandI18n, $ = id => document.getElementById(id);
  if (PaperTrial.active) E.expertCourse();
  const t = (key, values) => I.t('paperHook.' + key, values);
  const storageKey = 'boopland-paper-hook-v1' + PaperTrial.suffix;
  let storageOK = true;
  const pendingWrites = new Set();
  const read = key => { try { return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key); } catch { storageOK = false; return null; } };
  const write = (key, value) => { try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key, value); pendingWrites.delete(key); } catch { pendingWrites.add(key); } storageOK = !pendingWrites.size; };
  let progress = E.readProgress(read(storageKey));
  const saveNote = $('level-content').querySelector('[data-i18n="paperHook.saveNote"]');
  saveNote.removeAttribute('data-i18n');
  if (window.BooplandFeed) progress.unlocked = window.BooplandFeed.pick(E.LEVELS.length) + 1;
  let state = E.create(Math.min(progress.unlocked - 1, E.LEVELS.length - 1));
  const app = document.querySelector('.app');
  const scene = new PaperHookScene($('game'), $('stage'));
  let lastFrame = 0, accumulator = 0, frameId = 0, visualTime = 0, resultShown = false;
  let soundEnabled = read(storageKey + '-sound') === '1', audio = null;
  let dialogKind = '', dialogWasPlaying = false, dialogReturn = null, primaryAction, secondaryAction;
  const held = new Set();
  let toastKey = '', toastUntil = 0;

  function tone(kind) {
    if (!soundEnabled || document.hidden) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const notes = { hook: [330], release: [440], star: [659, 880], bounce: [260, 520], won: [523, 659, 784, 1047], lost: [220, 165] }[kind] || [440];
      notes.forEach((freq, i) => {
        const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime + i * .09;
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(.045, now + .01); gain.gain.exponentialRampToValueAtTime(.001, now + .17);
        osc.connect(gain); gain.connect(audio.destination); osc.start(now); osc.stop(now + .2);
      });
    } catch { soundEnabled = false; refreshSound(); }
  }
  function refreshSound() {
    $('sound').setAttribute('aria-pressed', String(soundEnabled));
    $('sound').setAttribute('aria-label', t(soundEnabled ? 'soundOn' : 'soundOff'));
    $('sound').title = t(soundEnabled ? 'soundOn' : 'soundOff');
    $('sound-mark').setAttribute('d', soundEnabled ? 'M16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14' : 'm16 9 6 6m0-6-6 6');
  }
  let pull;
  function clearInput() { pull = null; held.clear(); E.stopInput(state); updateControls(); }
  let lastControls, lastStars;
  function updateControls() {
    const down = held.size > 0;
    const key = [state.status, state.level, down, !!state.rope, I.language].join('/');
    if (lastControls === key) return;
    lastControls = key;
    $('hook').classList.toggle('is-held', down);
    $('hook').setAttribute('aria-pressed', String(down));
    const label = state.status === 'paused' ? 'resume' : state.status === 'lost' ? 'retry' : state.status === 'won' ? (state.level === E.LEVELS.length - 1 ? 'fromStart' : 'next') :
      down ? (state.rope ? 'release' : 'waiting') : state.rope ? 'tapRelease' : 'hold';
    if ($('hook-label').textContent !== t(label)) $('hook-label').textContent = t(label);
    $('pause').disabled = !['playing', 'paused'].includes(state.status);
    $('pause').setAttribute('aria-label', t(state.status === 'paused' ? 'resume' : 'pause'));
    $('pause').classList.toggle('resume', state.status === 'paused');
    $('pause').title = t(state.status === 'paused' ? 'resume' : 'pause');
  }
  function drawStars(element, count) {
    if (element.dataset.stars === String(count)) return;
    element.dataset.stars = count;
    element.replaceChildren(...Array.from({ length: 3 }, (_, i) => {
      const star = document.createElement('i');
      if (i < count) star.className = 'earned';
      return star;
    }));
  }
  function hud() {
    const n = Math.round(state.progress * 100);
    if ($('progress-text').textContent !== n + '%') {
      $('progress-fill').style.width = n + '%'; $('progress-text').textContent = n + '%';
      $('progress').setAttribute('aria-valuenow', String(n));
    }
    const stars = I.language + state.collected.length;
    if (lastStars !== stars) {
      lastStars = stars;
      drawStars($('stars'), state.collected.length);
      $('stars').setAttribute('aria-label', t('totalStars', { count: state.collected.length }).replace('36', '3'));
    }
    updateControls();
  }
  function headers() {
    const level = E.LEVELS[state.level];
    $('level-number').textContent = String(state.level + 1).padStart(2, '0');
    $('chapter-name').textContent = t('chapter' + level.chapter);
    $('level-name').textContent = t('level' + state.level);
    $('levels').setAttribute('aria-label', t('levels'));
    $('tip').textContent = t('tip' + level.chapter);
    $('page-stamp').textContent = String(state.level + 1).padStart(2, '0') + ' / 12';
    hud(); refreshSound();
  }
  function showOverlay() {
    const status = state.status;
    app.dataset.state = status;
    if (status === 'playing') { $('overlay').hidden = true; wake(); return; }
    $('overlay').hidden = false;
    $('note-eyebrow').textContent = t('scene' + E.LEVELS[state.level].chapter);
    $('result-stars').hidden = status !== 'won'; $('result-details').hidden = status !== 'won';
    $('secondary-action').hidden = !['won', 'lost'].includes(status);
    if (status === 'ready') {
      $('note-title').textContent = t('ready'); $('note-description').textContent = t('intro');
      $('primary-action').textContent = t('start'); $('note-foot').textContent = t('readyFoot'); primaryAction = begin;
    } else if (status === 'paused') {
      $('note-title').textContent = t('paused'); $('note-description').textContent = t('pausedText');
      $('primary-action').textContent = t('resume'); $('note-foot').textContent = t('shortcuts'); primaryAction = resume;
    } else if (status === 'lost') {
      $('note-title').textContent = t('lost'); $('note-description').textContent = t(state.death === 'hazard' ? 'hazardText' : 'fallText');
      $('primary-action').textContent = t('retry'); $('secondary-action').textContent = t('select');
      $('note-foot').textContent = t('readyFoot'); primaryAction = () => load(state.level, true); secondaryAction = () => openDialog('levels');
    } else if (status === 'won') {
      const final = state.level === E.LEVELS.length - 1;
      const complete = final && progress.times.every(Boolean);
      $('note-title').textContent = t(complete ? 'allWon' : 'won');
      $('note-description').textContent = !final ? t('wonText') : complete && progress.stars.some(n => n < 3)
        ? t('allWonText') : t('totalStars', { count: progress.stars.reduce((sum, n) => sum + n, 0) });
      drawStars($('result-stars'), state.collected.length);
      $('result-details').textContent = t('result', { time: state.time.toFixed(1), hooks: state.hooks, stars: state.collected.length });
      $('primary-action').textContent = t(final ? 'select' : 'next'); $('secondary-action').textContent = t('replay');
      $('note-foot').textContent = t('best', { time: progress.times[state.level]?.toFixed(1) || state.time.toFixed(1) });
      primaryAction = final ? () => openDialog('levels') : () => load(state.level + 1, true); secondaryAction = () => load(state.level, true);
    }
  }
  function load(index, auto = false) {
    pull = null; held.clear(); state = E.create(Math.min(index, progress.unlocked - 1)); scene.reset();
    resultShown = false; accumulator = 0; lastFrame = 0; toastKey = ''; $('scene-status').textContent = '';
    if (auto) E.start(state);
    headers(); showOverlay(); wake();
    if (auto) $('game').focus({ preventScroll: true });
  }
  function begin() { E.start(state); accumulator = 0; lastFrame = 0; showOverlay(); updateControls(); $('game').focus({ preventScroll: true }); }
  function pause() {
    if (state.status !== 'playing') return;
    clearInput(); E.pause(state); showOverlay(); updateControls(); $('primary-action').focus({ preventScroll: true });
  }
  function resume() {
    E.resume(state); accumulator = 0; lastFrame = 0; showOverlay(); updateControls(); $('game').focus({ preventScroll: true });
  }
  function press(source) {
    if ($('dialog').open) return;
    if (state.status === 'won') { load(state.level === E.LEVELS.length - 1 ? 0 : state.level + 1, true); }
    else if (state.status === 'lost') load(state.level, true);
    else if (state.status === 'ready') begin();
    else if (state.status === 'paused') resume();
    held.add(source); E.hold(state, true); updateControls();
  }
  function release(source) {
    if (!held.delete(source)) return;
    if (source === pull?.source) { pull = null; E.reel(state, 0); }
    if (!held.size) E.hold(state, false);
    updateControls();
  }
  for (const element of [$('game'), $('hook')]) {
    element.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      event.preventDefault(); element.focus({ preventScroll: true });
      element.setPointerCapture(event.pointerId); press('pointer-' + event.pointerId);
      pull = { source: 'pointer-' + event.pointerId, y: event.clientY };
    });
    element.addEventListener('pointermove', event => {
      if (pull?.source !== 'pointer-' + event.pointerId) return;
      const shift = event.clientY - pull.y;
      E.reel(state, Math.sign(shift) * Math.max(0, Math.abs(shift) - 10) / 44);
    });
    element.addEventListener('pointerup', event => release('pointer-' + event.pointerId));
    element.addEventListener('pointercancel', event => {
      // Losing a gesture is a pause, not a deliberate launch.
      if (held.has('pointer-' + event.pointerId)) pause();
    });
    element.addEventListener('lostpointercapture', event => release('pointer-' + event.pointerId));
    element.addEventListener('contextmenu', event => event.preventDefault());
  }
  // Native keyboard/assistive-technology activation still works on the hold button.
  $('hook').addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (held.has('toggle')) release('toggle');
    else if (state.status === 'playing' && state.rope && !held.size) {
      E.hold(state, false);
      updateControls();
    } else press('toggle');
  });
  window.addEventListener('pointerup', event => release('pointer-' + event.pointerId));
  window.addEventListener('keydown', event => {
    if ($('dialog').open || event.ctrlKey || event.metaKey || event.altKey) return;
    const interactive = event.target.closest?.('button,a,input,select,textarea');
    const editing = event.target.closest?.('input,select,textarea,[contenteditable="true"]');
    if (held.size && !editing && ['ArrowUp','ArrowDown'].includes(event.code)) {
      event.preventDefault(); E.reel(state, event.code === 'ArrowUp' ? -1 : 1);
    } else if (event.code === 'Space' && (!interactive || event.target === $('hook') || event.target === $('game'))) {
      event.preventDefault(); if (!event.repeat) press('space');
    } else if (!editing && (event.code === 'KeyP' || event.code === 'Escape')) {
      event.preventDefault(); if (!event.repeat) state.status === 'paused' ? resume() : pause();
    } else if (!editing && event.code === 'KeyR' && !event.repeat) { event.preventDefault(); load(state.level, true); }
  });
  window.addEventListener('keyup', event => { if (['ArrowUp','ArrowDown'].includes(event.code)) E.reel(state, 0); });
  window.addEventListener('keyup', event => { if (event.code === 'Space') { release('space'); if (event.target === $('hook')) event.preventDefault(); } });
  $('primary-action').addEventListener('click', () => primaryAction?.());
  $('secondary-action').addEventListener('click', () => secondaryAction?.());
  $('pause').addEventListener('click', () => state.status === 'paused' ? resume() : pause());
  $('restart').addEventListener('click', () => load(state.level, true));
  $('sound').addEventListener('click', () => { soundEnabled = !soundEnabled; write(storageKey + '-sound', soundEnabled ? '1' : '0'); refreshSound(); if (soundEnabled) tone('hook'); });

  function renderLevels() {
    saveNote.textContent = window.BooplandFeed?.saveNote ?? t(storageOK ? 'saveNote' : 'sessionOnly');
    $('total-stars').textContent = t('totalStars', { count: progress.stars.reduce((a, b) => a + b, 0) });
    $('level-grid').replaceChildren();
    E.LEVELS.forEach((level, index) => {
      const button = document.createElement('button'), number = document.createElement('b'), stars = document.createElement('small');
      button.className = 'level-tile' + (state.level === index ? ' current' : '');
      button.disabled = index >= progress.unlocked;
      number.textContent = String(index + 1).padStart(2, '0');
      if (button.disabled) stars.className = 'locked';
      else drawStars(stars, progress.stars[index]);
      button.setAttribute('aria-label', button.disabled ? `${index + 1} · ${t('locked')}` : t('levelLabel', { level: index + 1, name: t('level' + index), stars: progress.stars[index] }));
      if (index === state.level) button.setAttribute('aria-current', 'true');
      button.append(number, stars);
      button.addEventListener('click', () => { dialogWasPlaying = false; $('dialog').close(); load(index, false); });
      $('level-grid').append(button);
    });
  }
  function openDialog(kind) {
    dialogReturn = document.activeElement; dialogWasPlaying = state.status === 'playing';
    if (dialogWasPlaying) { clearInput(); E.pause(state); }
    dialogKind = kind; $('dialog-title').textContent = t(kind === 'help' ? 'help' : 'levels');
    $('help-content').hidden = kind !== 'help'; $('level-content').hidden = kind !== 'levels';
    if (kind === 'levels') renderLevels();
    $('dialog').showModal(); $('close-dialog').focus(); updateControls();
  }
  $('help').addEventListener('click', () => openDialog('help'));
  $('levels').addEventListener('click', () => openDialog('levels'));
  $('close-dialog').addEventListener('click', () => $('dialog').close());
  $('dialog').addEventListener('close', () => {
    if (dialogWasPlaying && !document.hidden) resume();
    else { showOverlay(); dialogReturn?.focus({ preventScroll: true }); }
    dialogWasPlaying = false; dialogKind = ''; wake();
  });
  window.addEventListener('blur', () => { clearInput(); if (!$('dialog').open) pause(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!$('dialog').open) pause(); else dialogWasPlaying = false;
      clearInput(); cancelAnimationFrame(frameId); frameId = 0; audio?.suspend().catch(() => {});
    } else { lastFrame = 0; accumulator = 0; if (!frameId) frameId = requestAnimationFrame(frame); }
  });
  window.addEventListener('pagehide', () => { clearInput(); cancelAnimationFrame(frameId); frameId = 0; audio?.suspend().catch(() => {}); });
  window.addEventListener('pageshow', () => { if (!frameId && !document.hidden) { lastFrame = 0; frameId = requestAnimationFrame(frame); } });
  window.addEventListener('boopland:languagechange', () => {
    headers(); showOverlay();
    if (dialogKind) { $('dialog-title').textContent = t(dialogKind === 'help' ? 'help' : 'levels'); if (dialogKind === 'levels') renderLevels(); }
    if (toastKey) $('scene-status').textContent = t(toastKey);
  });
  function wake() {
    if (!frameId && !document.hidden) frameId = requestAnimationFrame(frame);
  }
  function redraw() {
    scene.resize();
    scene.draw(state, visualTime, 0, t);
  }
  new ResizeObserver(redraw).observe($('stage'));
  window.addEventListener('load', redraw, { once: true });
  scene.reduced.addEventListener?.('change', redraw);
  function frame(now) {
    frameId = 0;
    if (document.hidden || $('dialog').open || state.status === 'paused') return;
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, .05) : 0; lastFrame = now;
    if (state.status === 'playing') {
      accumulator += dt * GamePace.rate;
      while (accumulator >= E.STEP && state.status === 'playing') { E.step(state); accumulator -= E.STEP; }
    } else accumulator = 0;
    for (const event of state.events.splice(0)) {
      tone(event.type); scene.burst(event);
      toastKey = { hook: 'reelHint', release: 'flying', bounce: 'bounce', star: 'star', won: 'complete', lost: '' }[event.type] || '';
      toastUntil = now + 1800; $('scene-status').textContent = toastKey ? t(toastKey) : '';
    }
    if (toastKey && now > toastUntil) { toastKey = ''; $('scene-status').textContent = ''; }
    if (['won', 'lost'].includes(state.status) && !resultShown) {
      resultShown = true; clearInput();
      if (state.status === 'won') { E.record(progress, state); write(storageKey, JSON.stringify(progress)); }
      showOverlay(); $('primary-action').focus({ preventScroll: true });
    }
    visualTime += dt;
    scene.draw(state, visualTime, dt, t); hud();
    // Opening art animates independently. Pauses and dialogs redraw on resize.
    if (state.status === 'playing' || scene.particles.length || toastKey) wake();
  }
  headers(); showOverlay(); wake();
})();
