(function () {
  'use strict';
  const E = window.CornerEngine, S = window.CornerSession, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`corner.${key}`, values);
  const SAVE_KEY = 'boopland-corner-polyomino-v1';
  const board = $('board'), ctx = board.getContext('2d'), pieceButtons = new Map();
  let session = S.create({ seed: Date.now() }), selected = 'F5', orientation = 0, cursor = [4, 4];
  let size = 400, timer = null, notice = null, storageOK = true, restored = false, corrupt = false;
  let lastResult = '', focusBeforeDialog = null, pointerDown = false;
  const tiles = ['moss', 'sky'].map(name => {
    const tile = new Image();
    tile.onload = draw;
    tile.src = './' + name + '.webp';
    return tile;
  });
  const dialogs = [...document.querySelectorAll('dialog')];
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const saved = S.restore(raw);
        if (saved) { session = saved; restored = true; notice = { key: 'restored' }; }
        else { corrupt = true; notice = { key: 'damaged' }; }
      }
    } catch { storageOK = false; notice = { key: 'storageUnavailable' }; }
  }
  function save(manual = false) {
    try { localStorage.setItem(SAVE_KEY, S.serialize(session)); storageOK = true; if (manual) notice = { key: 'saved' }; }
    catch { storageOK = false; notice = { key: 'storageUnavailable' }; }
    if (manual) renderText();
  }
  const isOpen = () => dialogs.some(dialog => dialog.open);
  const canPlay = () => session.game.status === 'playing' && session.game.turn === 0 && !isOpen();
  function stopAI() { if (timer !== null) clearTimeout(timer); timer = null; }
  function openDialog(dialog) {
    stopAI(); focusBeforeDialog = document.activeElement;
    if (!dialog.open) dialog.showModal();
  }
  function closeDialog(dialog) {
    dialog.close();
  }
  function currentMove() {
    const piece = E.BY_ID[selected];
    if (!piece) return null;
    const shape = piece.variants[orientation], first = shape[0];
    return { piece: selected, orientation, x: cursor[0] - first[0], y: cursor[1] - first[1] };
  }
  function selectAvailable() {
    if (!selected || session.game.used[0].includes(selected)) {
      selected = E.PIECES.slice().sort((a, b) => b.size - a.size)
        .find(piece => !session.game.used[0].includes(piece.id))?.id || null;
      orientation = 0;
    }
  }
  function pieceSVG(piece) {
    const shape = piece.variants[0], width = Math.max(...shape.map(c => c[0])) + 1;
    const height = Math.max(...shape.map(c => c[1])) + 1, unit = 8, ox = (44 - width * unit) / 2, oy = (38 - height * unit) / 2;
    const cells = shape.map(([x, y]) =>
      '<image href="./moss.webp" x="' + (ox + x * unit) + '" y="' + (oy + y * unit) + '" width="8" height="8"/>'
    ).join('');
    return '<svg viewBox="0 0 44 38" aria-hidden="true">' + cells + '</svg>';
  }
  function buildPieces() {
    for (const piece of E.PIECES) {
      const button = document.createElement('button');
      button.className = 'piece'; button.type = 'button'; button.dataset.piece = piece.id;
      button.innerHTML = pieceSVG(piece);
      button.addEventListener('click', () => {
        if (!canPlay()) return;
        selected = piece.id; orientation = 0; notice = null; render(); announceCursor(); board.focus({ preventScroll: true });
      });
      pieceButtons.set(piece.id, button); $('pieces').append(button);
    }
  }
  function previewVerdict() {
    if (!selected) return { ok: false, reason: 'piece' };
    return E.validateMove(session.game, currentMove(), 0);
  }
  function renderText() {
    const game = session.game, score = E.score(game), standings = S.standings(session);
    $('you-left').textContent = score.remaining[0]; $('ai-left').textContent = score.remaining[1];
    $('round').textContent = t('round', { n: session.finished.length + 1, total: session.rounds });
    $('match-score').textContent = t('points', { you: standings.points[0], ai: standings.points[1] });
    $('piece-count').textContent = t('piecesLeft', { n: 21 - game.used[0].length });
    const piece = E.BY_ID[selected];
    $('selected').textContent = piece ? t('selection', { piece: selected, n: piece.size }) : t('noSelection');
    $('orientation').textContent = piece ? t('orientation', { n: orientation + 1, total: piece.variants.length }) : '';
    for (const p of E.PIECES) {
      const button = pieceButtons.get(p.id), used = game.used[0].includes(p.id);
      button.classList.toggle('used', used); button.classList.toggle('selected', p.id === selected);
      button.disabled = used || game.turn !== 0 || game.status !== 'playing';
      button.setAttribute('aria-pressed', String(p.id === selected));
      button.setAttribute('aria-label', t('pieceLabel', { piece: p.id, n: p.size, count: p.variants.length }));
      button.title = t('pieceLabel', { piece: p.id, n: p.size, count: p.variants.length });
    }
    const verdict = previewVerdict(), human = game.status === 'playing' && game.turn === 0;
    $('preview-status').textContent = human ? t(`r_${verdict.reason}`) : t(game.status === 'over' ? 'ended' : 'thinking');
    $('preview-status').className = `preview-status ${human && verdict.ok ? 'valid' : human ? 'invalid' : ''}`;
    $('place').disabled = !human || !verdict.ok;
    $('rotate').disabled = !human || !piece; $('flip').disabled = !human || !piece; $('hint').disabled = !human;
    $('undo').disabled = !session.undo.length; $('results').hidden = game.status !== 'over';
    $('turn-status').textContent = notice ? t(notice.key, notice.key === 'passed' ? { who: t(notice.player === 0 ? 'you' : 'ai') } : notice.values) : t(game.status === 'over' ? 'ended' : human ? 'yourTurn' : 'thinking');
    $('save').title = t(storageOK ? 'saveText' : 'storageUnavailable');
    $('save-notice').textContent = !storageOK ? t('storageUnavailable') : corrupt ? t('damaged') : game.history.length || restored ? t('replaceNotice') : '';
    if ($('result-dialog').open) renderResults();
  }
  function render() { selectAvailable(); renderText(); draw(); }
  function resize() {
    const box = $('board-frame').getBoundingClientRect();
    size = Math.max(70, Math.floor(Math.min(box.width - 4, box.height - 4)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    board.style.width = `${size}px`; board.style.height = `${size}px`;
    board.width = Math.round(size * dpr); board.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
  }
  function star(x, y, color) {
    const c = size / E.SIZE, cx = (x + .5) * c, cy = (y + .5) * c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = c * (i % 2 ? .13 : .31);
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.stroke();
  }
  function drawCells(cells, player, preview, valid = true) {
    const c = size / E.SIZE, set = new Set(cells.map(([x, y]) => `${x},${y}`));
    const color = preview && !valid ? '#b97963' : player === 0 ? '#9ab765' : '#84adbb';
    ctx.save();
    if (preview) ctx.globalAlpha = .67;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const [x, y] of cells) {
      if (x < 0 || y < 0 || x >= E.SIZE || y >= E.SIZE) continue;
      const px = x * c, py = y * c;
      const variation = ((x * 7 + y * 11) % 5) * .13;
      if (!preview) {
        ctx.fillStyle = '#50433020';
        ctx.fillRect(px + 2.2, py + 3, c - 2.5, c - 2.9);
      }
      if (valid && tiles[player].naturalWidth) {
        ctx.drawImage(tiles[player], px, py, c, c);
      } else {
        const wash = ctx.createLinearGradient(px,py,px+c*.4,py+c);
        wash.addColorStop(0,preview && !valid ? '#e7a991' : player === 0 ? '#c6d998' : '#b7d4d7');
        wash.addColorStop(.68,color);
        wash.addColorStop(1,preview && !valid ? '#ae6955' : player === 0 ? '#87a55c' : '#769ba9');
        ctx.fillStyle = wash;
        const radius=Math.min(4,c*.15);
        ctx.beginPath();
        ctx.roundRect(px+1.1,py+1.3,c-2.4,c-2.6,[radius,radius-variation,radius,radius*.8]);
        ctx.fill();
        ctx.strokeStyle = '#faf5d9a0';
        ctx.lineWidth = .75;
        ctx.beginPath();
        ctx.moveTo(px + c * .16, py + c * .48);
        ctx.lineTo(px + c * .20, py + c * .22);
        ctx.lineTo(px + c * .56, py + c * .18 + variation);
        ctx.stroke();
      }
      if (player === 1 || (preview && !valid)) {
        ctx.save(); ctx.beginPath(); ctx.rect(px + 2, py + 2, c - 4, c - 4); ctx.clip();
        ctx.strokeStyle = player === 1 ? '#476e815c' : '#843f3766'; ctx.lineWidth = .8;
        for (let offset = -c; offset < c * 2; offset += 6) {
          ctx.beginPath(); ctx.moveTo(px + offset, py); ctx.lineTo(px + offset - c, py + c); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.strokeStyle = preview && !valid ? '#7c3e31' : player === 0 ? '#4d6640' : '#3b6277';
      ctx.lineWidth = preview ? 2 : 1.5; ctx.setLineDash(preview ? [4, 2] : []);
      const edges = [ [0, -1, px + 1, py + 1, px + c - 1, py + 1],
        [0, 1, px + 1, py + c - 1, px + c - 1, py + c - 1],
        [-1, 0, px + 1, py + 1, px + 1, py + c - 1],
        [1, 0, px + c - 1, py + 1, px + c - 1, py + c - 1] ];
      for (const [dx, dy, a, b, ex, ey] of edges) if (!set.has(`${x + dx},${y + dy}`)) {
        ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(ex, ey); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function draw() {
    const game = session.game, c = size / E.SIZE;
    ctx.clearRect(0, 0, size, size);
    const paper = ctx.createLinearGradient(0,0,size*.3,size);
    paper.addColorStop(0,'#fffaf0'); paper.addColorStop(1,'#f7e6bf');
    ctx.fillStyle = paper; ctx.fillRect(0,0,size,size);
    ctx.strokeStyle = '#7e6e5319'; ctx.lineWidth = .7;
    for (let row = 0; row < E.SIZE; row++) {
      ctx.beginPath();
      for (let col = 0; col < E.SIZE; col++) {
        const x = c * (col + .16 + ((row + col * 3) % 7) * .071);
        const y = c * (row + .14 + ((row * 5 + col) % 8) * .09);
        ctx.moveTo(x, y); ctx.lineTo(x + 1.8, y - .35);
      }
      ctx.stroke();
    }
    ctx.lineWidth = .65; ctx.strokeStyle = '#cdb48b';
    for (let i = 0; i <= E.SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * c, 0); ctx.lineTo(i * c, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * c); ctx.lineTo(size, i * c); ctx.stroke();
    }
    // A second faint pencil line makes the paper grid gently imperfect without moving it.
    ctx.strokeStyle = '#8d99741c';
    for (let i = 2; i < E.SIZE; i += 3) {
      ctx.beginPath(); ctx.moveTo(i * c + 1.4, 0); ctx.lineTo(i * c + .6, size); ctx.stroke();
    }
    for (const move of game.history) drawCells(E.moveCells(move), move.player, false);
    E.STARTS.forEach(([x, y], p) => { if (!game.used[p].length) star(x, y, p === 0 ? '#4d6640' : '#3b6277'); });
    if (game.status === 'playing' && game.turn === 0) {
      ctx.fillStyle = '#4d6640';
      for (const [x, y] of E.anchors(game, 0)) {
        ctx.beginPath(); ctx.arc((x + .5) * c, (y + .5) * c, Math.max(1.4, c * .075), 0, Math.PI * 2); ctx.fill();
      }
      const move = currentMove();
      if (move) {
        const verdict = previewVerdict(); drawCells(E.moveCells(move), 0, true, verdict.ok);
        ctx.fillStyle = verdict.ok ? '#314b29' : '#7b392e';
        ctx.beginPath(); ctx.arc((cursor[0] + .5) * c, (cursor[1] + .5) * c, Math.max(2, c * .12), 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#4f4b38'; ctx.lineWidth = 1;
      ctx.strokeRect(cursor[0] * c + 3, cursor[1] * c + 3, c - 6, c - 6);
    }
    const last = game.history.at(-1);
    if (last && last.player === 1) {
      ctx.save(); ctx.strokeStyle = '#2f5069'; ctx.lineWidth = 1.7; ctx.setLineDash([2, 2]);
      for (const [x, y] of E.moveCells(last)) ctx.strokeRect(x * c + 4, y * c + 4, c - 8, c - 8);
      ctx.restore();
    }
  }
  function announceCursor() {
    const owner = session.game.board[cursor[1] * E.SIZE + cursor[0]];
    $('announcement').textContent = t('cellLabel', { row: cursor[1] + 1, col: cursor[0] + 1,
      owner: t(owner === -1 ? 'empty' : owner === 0 ? 'you' : 'ai'),
      piece: selected || t('noSelection'), reason: t(`r_${previewVerdict().reason}`) });
  }
  function transformSelected(kind) {
    if (!canPlay() || !selected) return;
    const piece = E.BY_ID[selected], cells = E.transform(piece.variants[orientation], kind === 'rotate' ? 1 : 0, kind === 'flip');
    orientation = piece.variants.findIndex(shape => E.shapeKey(shape) === E.shapeKey(cells));
    notice = null; render(); announceCursor();
  }
  function afterMove() {
    notice = session.game.skipped.length && session.game.status !== 'over'
      ? { key: 'passed', player: session.game.skipped[0] } : null;
    save(); render();
    if (session.game.status === 'over') showResults();
    else scheduleAI();
  }
  function place() {
    if (!canPlay() || !previewVerdict().ok) { announceCursor(); return; }
    session = S.play(session, currentMove()); afterMove();
  }
  function scheduleAI() {
    stopAI();
    if (isOpen() || document.hidden || session.game.status !== 'playing' || session.game.turn !== 1) return;
    timer = setTimeout(() => {
      timer = null;
      if (isOpen() || document.hidden || session.game.turn !== 1 || session.game.status !== 'playing') return;
      const move = S.chooseAI(session);
      if (move) session = S.play(session, move);
      else session = { ...session, game: E.settle(session.game) };
      afterMove();
    }, 90);
  }
  function undo() {
    if (!session.undo.length) return;
    stopAI(); session = S.undo(session); lastResult = ''; notice = { key: 'undone' };
    for (const dialog of dialogs) if (dialog.open) dialog.close();
    save(); render(); board.focus({ preventScroll: true }); scheduleAI();
  }
  function hint() {
    if (!canPlay()) return;
    const move = E.chooseMove(session.game, 'hard', E.rng(session.seed + session.game.history.length));
    if (!move) return;
    selected = move.piece; orientation = move.orientation;
    const first = E.BY_ID[selected].variants[orientation][0]; cursor = [move.x + first[0], move.y + first[1]];
    notice = { key: 'hintShown' }; render(); announceCursor(); board.focus({ preventScroll: true });
    pieceButtons.get(selected)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function renderResults() {
    const result = E.score(session.game), match = S.standings(session), complete = S.complete(session);
    const key = result.winner === 0 ? 'won' : result.winner === 1 ? 'lost' : 'draw';
    const overallKey = match.winner === 0 ? 'matchWon' : match.winner === 1 ? 'matchLost' : 'matchDraw';
    $('result-title').textContent = t(complete && session.rounds === 3 ? overallKey : key);
    $('result-kicker').textContent = t('roundEnd', { n: session.finished.length + 1 });
    $('result-detail').textContent = `${t(key)}. ${t('resultRemaining', { you: result.remaining[0], ai: result.remaining[1] })}`;
    $('round-scores').replaceChildren();
    [...session.finished, session.game].forEach((game, i) => {
      const score = E.score(game), row = document.createElement('div'); row.className = 'round-score';
      const label = document.createElement('span'), value = document.createElement('strong');
      label.textContent = t('roundRow', { n: i + 1 });
      value.textContent = t(score.winner === 0 ? 'won' : score.winner === 1 ? 'lost' : 'draw');
      row.append(label, value); $('round-scores').append(row);
    });
    $('overall').textContent = t('overall', { you: match.points[0], ai: match.points[1], leftYou: match.remaining[0], leftAI: match.remaining[1] });
    $('next').hidden = complete;
  }
  function showResults(force = false) {
    const signature = `${session.finished.length}:${session.game.history.length}`;
    if (!force && lastResult === signature) return;
    lastResult = signature; renderResults(); openDialog($('result-dialog'));
  }
  function newMatch() {
    stopAI();
    session = S.create({ difficulty: $('difficulty').value, rounds: Number($('mode').value), seed: Date.now() >>> 0 });
    selected = 'F5'; orientation = 0; cursor = [4, 4]; notice = null; corrupt = false; restored = false; lastResult = '';
    for (const dialog of dialogs) if (dialog.open) dialog.close();
    save(); render(); board.focus({ preventScroll: true });
  }
  function openSetup() {
    $('difficulty').value = session.difficulty; $('mode').value = String(session.rounds);
    renderText(); openDialog($('setup-dialog'));
  }
  function aim(event) {
    if (!canPlay()) return;
    const rect = board.getBoundingClientRect();
    cursor = [Math.min(13, Math.max(0, Math.floor((event.clientX - rect.left) * 14 / rect.width))),
      Math.min(13, Math.max(0, Math.floor((event.clientY - rect.top) * 14 / rect.height)))];
    notice = null; renderText(); draw(); announceCursor();
  }
  board.addEventListener('pointerdown', event => {
    if (!canPlay()) return;
    event.preventDefault(); pointerDown = true; board.setPointerCapture(event.pointerId);
    board.focus({ preventScroll: true }); aim(event);
  });
  board.addEventListener('pointermove', event => { if (pointerDown) aim(event); });
  board.addEventListener('pointerup', () => { pointerDown = false; });
  board.addEventListener('pointercancel', () => { pointerDown = false; });
  board.addEventListener('keydown', event => {
    if (isOpen()) return;
    const key = event.key.toLowerCase(), delta = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[key];
    if (delta && canPlay()) {
      event.preventDefault(); cursor = cursor.map((n, i) => Math.min(13, Math.max(0, n + delta[i])));
      notice = null; renderText(); draw(); announceCursor();
    } else if (['r', 'f', 'h', 'u', 'enter', ' ', '[', ']'].includes(key)) {
      event.preventDefault();
      if (key === 'r') transformSelected('rotate'); else if (key === 'f') transformSelected('flip');
      else if (key === 'h') hint(); else if (key === 'u') undo(); else if (key === 'enter' || key === ' ') place();
      else if (canPlay()) {
        const available = E.PIECES.filter(p => !session.game.used[0].includes(p.id));
        const index = available.findIndex(p => p.id === selected), step = key === '[' ? -1 : 1;
        selected = available[(index + step + available.length) % available.length].id; orientation = 0;
        render(); announceCursor(); pieceButtons.get(selected).scrollIntoView({ block: 'nearest' });
      }
    }
  });
  $('rotate').addEventListener('click', () => transformSelected('rotate'));
  $('flip').addEventListener('click', () => transformSelected('flip'));
  $('hint').addEventListener('click', hint); $('place').addEventListener('click', place);
  $('undo').addEventListener('click', undo); $('save').addEventListener('click', () => save(true));
  $('new').addEventListener('click', openSetup); $('help').addEventListener('click', () => openDialog($('help-dialog')));
  $('start').addEventListener('click', newMatch); $('resume').addEventListener('click', () => closeDialog($('setup-dialog')));
  $('results').addEventListener('click', () => showResults(true)); $('review').addEventListener('click', () => closeDialog($('result-dialog')));
  $('replay').addEventListener('click', () => { closeDialog($('result-dialog')); openSetup(); });
  $('next').addEventListener('click', () => {
    if (session.game.status !== 'over' || S.complete(session)) return;
    session = S.nextRound(session); selected = 'F5'; orientation = 0; cursor = [4, 4]; notice = null; lastResult = '';
    closeDialog($('result-dialog')); save(); render(); scheduleAI();
  });
  for (const dialog of dialogs) {
    dialog.querySelector('.close').addEventListener('click', () => closeDialog(dialog));
    dialog.addEventListener('close', () => { render(); scheduleAI(); if (!isOpen()) focusBeforeDialog?.focus?.({ preventScroll: true }); });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAI(); else scheduleAI(); });
  window.addEventListener('pagehide', () => { stopAI(); save(); });
  window.addEventListener('pageshow', () => scheduleAI());
  window.addEventListener('boopland:languagechange', () => { render(); announceCursor(); });
  load(); buildPieces(); I.apply(); render();
  new ResizeObserver(resize).observe($('board-frame'));
  window.addEventListener('resize', resize); resize();
  if (!restored) openSetup();
  else if (session.game.status === 'over') showResults();
  else scheduleAI();
})();
