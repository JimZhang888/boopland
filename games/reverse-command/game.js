(() => {
  'use strict';
  const E = window.ReverseCommand;
  const i18n = window.BooplandI18n;
  const t = (key, values) => i18n.t(`reverse.${key}`, values);
  const $ = id => document.getElementById(id);
  const storageKey = 'boopland-reverse-command';
  const palette = { red: '#d7644d', blue: '#537eaf', yellow: '#e4b442', green: '#508960' };
  const turns = { right: 0, down: 90, left: 180, up: 270 };

  const arrow = (id, asset = 'sage') => `<svg viewBox="0 0 108 108" aria-hidden="true">
    <image href="./${asset}.webp" x="4" y="22" width="100" height="64" transform="rotate(${turns[id]} 54 54)"/>
  </svg>`;
  function paint(id, position = '') {
    return `<svg ${position} viewBox="0 0 108 108" aria-hidden="true">
      <path d="M13 21Q16 10 29 11L90 15Q100 16 98 30L94 87Q93 99 78 98L20 94Q8 91 10 77Z" fill="#a46c3b" stroke="#845631" stroke-width="2"/>
      <path d="M14 19Q16 8 29 9L90 12Q99 13 98 27L94 85Q93 94 80 93L20 90Q9 89 10 76Z" fill="${palette[id]}" stroke="#835637" stroke-width="2"/>
      <path d="M18 60L81 23 28 62 91 29 35 71 88 45 49 77 86 58" stroke="#fff1bd" stroke-width="5" fill="none" stroke-linecap="round" opacity=".2"/>
      <path d="M17 37L18 23Q18 15 26 15L58 16M66 16L78 17" stroke="#fff1bd" stroke-width="2" fill="none"/>
    </svg>`;
  }
  function introArt() {
    const arrows = '<image href="./sage.webp" x="52" y="0" width="82" height="53" transform="rotate(180 93 26.5)"/><image href="./coral.webp" x="80" y="47" width="82" height="53"/>';
    const colors = Object.keys(palette).map((id,i) =>
      paint(id,`x="${60+i%2*52}" y="${Math.floor(i/2)*50}" width="48" height="48"`)
    ).join('');
    const motif = mode==='direction' ? arrows : mode==='color' ? colors :
      '<g transform="translate(-51 7) scale(.87)">'+arrows+'</g><g transform="translate(51 7) scale(.87)">'+colors+'</g>';
    return '<svg class="intro-art" viewBox="0 0 214 100" aria-hidden="true">'+motif+'</svg>';
  }
  let mode = 'direction';
  let game = E.newGame(mode);
  let phase = 'ready';
  let resumePhase = 'playing';
  let countdown = 3000;
  let shownCount = 0;
  let transition = 0;
  let lastTick = 0;
  let animation = 0;
  let sound = false;
  let records = {};
  let audioContext;
  let resultReason = '';
  let newBest = false;
  let feedback = null;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (saved && typeof saved === 'object') {
      sound = saved.sound === true;
      for (const key of ['direction', 'color', 'mixed']) {
        records[key] = Number.isFinite(saved.records?.[key]) ? Math.max(0, saved.records[key]) : 0;
      }
    }
  } catch { /* Scores are optional when storage is unavailable. */ }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({ records, sound })); } catch { /* Play remains available. */ }
  }

  function tone(correct = true) {
    if (!sound) return;
    try {
      audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.frequency.setValueAtTime(correct ? 620 : 190, now);
      oscillator.frequency.exponentialRampToValueAtTime(correct ? 850 : 100, now + .12);
      gain.gain.setValueAtTime(.045, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .17);
      oscillator.connect(gain); gain.connect(audioContext.destination);
      oscillator.start(); oscillator.stop(now + .18);
    } catch { /* Unsupported audio must not interrupt a round. */ }
  }

  function renderTools() {
    const pauseLabel = t(phase === 'paused' ? 'resume' : 'pause');
    $('pause').disabled = ['ready', 'result'].includes(phase);
    $('pause').setAttribute('aria-label', pauseLabel);
    $('pause').title = pauseLabel;
    $('pause-icon').setAttribute('d', phase === 'paused' ? 'm8 5 12 7-12 7Z' : 'M8 5v14M16 5v14');
    $('sound').setAttribute('aria-pressed', String(sound));
    $('sound').setAttribute('aria-label', t(sound ? 'soundOff' : 'soundOn'));
    $('sound').title = t(sound ? 'soundOff' : 'soundOn');
    $('sound-wave').setAttribute('d', sound ? 'M16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14' : 'm16 9 5 6m0-6-5 6');
  }

  function renderStats() {
    $('score').textContent = game.score;
    $('time').textContent = Math.ceil(game.remaining / 1000);
    $('time').classList.toggle('low', game.remaining <= 10000);
    $('combo').textContent = `×${game.streak}`;
    $('lives').textContent = [0, 1, 2].map(n => n < game.lives ? '♥' : '♡').join(' ');
    $('lives').setAttribute('aria-label', t('livesLabel', { count: game.lives }));
    $('round').textContent = phase === 'ready' ? '' : t('round', { count: game.attempts + 1 });
    $('level').textContent = phase === 'ready' ? '' : t('level', { level: game.level });
  }

  function renderFeedback() {
    $('feedback').textContent = feedback ? t(feedback.key, { points: feedback.points, value: t(feedback.expected) }) : '';
    $('feedback').className = `feedback ${feedback ? feedback.key === 'positive' ? 'success' : 'error' : ''}`;
  }

  function renderAnswers() {
    const type = game.current?.type || (mode === 'color' ? 'color' : 'direction');
    const items = type === 'direction' ? E.DIRECTIONS : E.COLORS;
    $('answers').innerHTML = items.map(item => `<button class="answer" data-answer="${item.id}" aria-label="${t('choose', { value: t(item.id) })}" ${phase !== 'playing' || transition ? 'disabled' : ''}>${item.color ? paint(item.id) : arrow(item.id, 'coral')}<span class="answer-text"><span class="answer-name">${t(item.id)}</span><kbd>${item.key}</kbd></span></button>`).join('');
    $('keyboard-hint').textContent = t(type === 'direction' ? 'keyboardDirections' : 'keyboardColors');
  }

  function renderPrompt() {
    $('prompt').hidden = !game.current;
    if (!game.current) return;
    const q = game.current;
    $('command').textContent = t(q.id);
    $('prompt-art').innerHTML = q.type === 'direction' ? arrow(q.id) : paint(q.id);
  }

  function renderOverlay() {
    $('overlay').hidden = phase === 'playing';
    $('question-clock').hidden = phase !== 'playing';
    $('overlay').dataset.phase = phase;
    let html = '';
    if (phase === 'ready') {
      html = `${introArt()}<h2 id="overlay-title">${t('name')}</h2><p class="overlay-description">${t('intro')}</p><div class="mode-selector" role="group" aria-label="${t('changeMode')}">${['direction', 'color', 'mixed'].map(key => `<button class="mode" data-mode="${key}" aria-pressed="${key === mode}">${t(key)}</button>`).join('')}</div><button class="primary" data-action="start">${t('start')}</button><p class="best-line">${t('best', { score: records[mode] || 0 })}</p>`;
    } else if (phase === 'countdown') {
      shownCount = Math.max(1, Math.ceil(countdown / 1000));
      html = `<h2 id="overlay-title">${t('countdownTitle')}</h2><div class="countdown">${shownCount}</div><p class="overlay-description">${t(mode)}</p>`;
    } else if (phase === 'paused') {
      html = `<div class="pause-mark" aria-hidden="true">Ⅱ</div><h2 id="overlay-title">${t('pausedTitle')}</h2><p class="overlay-description">${t('pausedCopy')}</p><div class="overlay-actions"><button class="primary" data-action="resume">${t('resume')}</button><button class="secondary" data-action="home">${t('changeMode')}</button></div>`;
    } else if (phase === 'result') {
      const accuracy = game.attempts ? Math.round(game.correct / game.attempts * 100) : 0;
      html = `${newBest ? `<span class="new-best">${t('newBest')}</span>` : ''}<h2 id="overlay-title" class="result-title">${t('resultTitle')}</h2><div class="result-score">${game.score}</div><p class="overlay-description">${t(resultReason === 'time' ? 'timeOver' : 'livesOver')}</p><div class="result-stats"><span><b>${game.correct}</b>${t('correct')}</span><span><b>${accuracy}%</b>${t('accuracy')}</span><span><b>${game.maxStreak}</b>${t('maxCombo')}</span></div><div class="overlay-actions"><button class="primary" data-action="start">${t('again')}</button><button class="secondary" data-action="home">${t('changeMode')}</button></div>`;
    }
    if (phase !== 'playing') $('overlay-card').innerHTML = html;
  }

  function render() {
    renderStats(); renderTools(); renderPrompt(); renderAnswers(); renderFeedback(); renderOverlay();
  }

  function stopLoop() { cancelAnimationFrame(animation); animation = 0; }
  function startLoop() { stopLoop(); lastTick = performance.now(); animation = requestAnimationFrame(frame); }
  function ready() {
    stopLoop(); phase = 'ready'; game = E.newGame(mode); transition = 0; feedback = null; render();
  }
  function start() {
    game = E.newGame(mode); phase = 'countdown'; countdown = 3000; transition = 0; feedback = null;
    render(); tone(); startLoop();
  }
  function beginQuestion() {
    transition = 0; feedback = null; E.nextQuestion(game);
    renderStats(); renderPrompt(); renderAnswers(); renderFeedback();
    $('question-bar').style.transform = 'scaleX(1)';
  }
  function finish(reason) {
    stopLoop(); phase = 'result'; resultReason = reason;
    newBest = game.score > (records[mode] || 0);
    if (newBest) { records[mode] = game.score; save(); }
    render();
  }
  function submit(id) {
    if (phase !== 'playing' || transition) return;
    const result = E.answer(game, id);
    if (!result) return;
    feedback = { key: result.correct ? 'positive' : id === null ? 'timeout' : 'wrong', expected: result.expected, points: result.points };
    tone(result.correct);
    if (result.ended) { finish('lives'); return; }
    transition = result.correct ? 230 : 850;
    renderStats(); renderFeedback(); renderAnswers();
  }
  function pause() {
    if (!['playing', 'countdown'].includes(phase)) return;
    resumePhase = phase; phase = 'paused'; stopLoop();
    if (audioContext?.state === 'running') audioContext.suspend().catch(() => {});
    render();
  }
  function resume() {
    if (phase !== 'paused') return;
    phase = resumePhase; render(); startLoop();
  }
  function frame(now) {
    const dt = Math.max(0, now - lastTick); lastTick = now;
    if (phase === 'countdown') {
      countdown -= dt;
      if (countdown <= 0) { phase = 'playing'; beginQuestion(); renderTools(); renderOverlay(); }
      else if (Math.ceil(countdown / 1000) !== shownCount) renderOverlay();
    } else if (phase === 'playing') {
      const expired = E.advanceClock(game, dt, !transition);
      $('time').textContent = Math.ceil(game.remaining / 1000);
      $('time').classList.toggle('low', game.remaining <= 10000);
      if (expired === 'time') finish('time');
      else if (transition) { transition = Math.max(0, transition - dt); if (!transition) beginQuestion(); }
      else {
        const ratio = game.questionRemaining / game.questionLimit;
        $('question-bar').style.transform = `scaleX(${ratio})`;
        $('question-bar').style.background = ratio < .25 ? '#bd8172' : '#9aac88';
        if (expired === 'question') submit(null);
      }
    }
    if (['playing', 'countdown'].includes(phase)) animation = requestAnimationFrame(frame);
  }

  $('overlay').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.mode && phase === 'ready') { mode = button.dataset.mode; ready(); }
    if (button.dataset.action === 'start') start();
    if (button.dataset.action === 'resume') resume();
    if (button.dataset.action === 'home') ready();
  });
  $('answers').addEventListener('click', event => {
    const button = event.target.closest('[data-answer]');
    if (button) submit(button.dataset.answer);
  });
  $('pause').addEventListener('click', () => phase === 'paused' ? resume() : pause());
  $('sound').addEventListener('click', () => { sound = !sound; save(); renderTools(); tone(); });
  $('help').addEventListener('click', () => { pause(); $('help-dialog').showModal(); });
  $('close-help').addEventListener('click', () => $('help-dialog').close());
  $('got-it').addEventListener('click', () => $('help-dialog').close());
  document.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || $('help-dialog').open) return;
    const key = event.key.toLowerCase();
    if (key === 'escape' || key === 'p') { if (phase === 'paused') resume(); else pause(); return; }
    if (phase !== 'playing') return;
    const directions = { arrowup: 'up', w: 'up', arrowleft: 'left', a: 'left', arrowdown: 'down', s: 'down', arrowright: 'right', d: 'right' };
    const colors = { 1: 'red', 2: 'blue', 3: 'yellow', 4: 'green' };
    const id = (game.current.type === 'direction' ? directions : colors)[key];
    if (id) { event.preventDefault(); submit(id); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('blur', pause);
  window.addEventListener('boopland:languagechange', render);
  ready();
})();
