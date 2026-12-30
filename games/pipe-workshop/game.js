(function () {
  'use strict';
  const extraText = {
    exchange: ["管件换位","Swap pipes","管の入れ替え","관 맞바꾸기","Échanger","Rohrtausch","Cambiar piezas","Trocar canos","Đổi ống","Boru takası","Tukar pipa","管件換位","Обмен труб","Scambia tubi"],
    exchangeRule: ["点 ⇄ 后选两个橙框管件换位，再旋转接通。","Tap ⇄ and pick two amber pipes to swap. Then rotate.","⇄ を押し橙枠の管を２本交換してから回そう。","⇄를 누르고 주황색 관 두 개를 바꾼 뒤 돌려요.","⇄ puis deux tuyaux orange pour les échanger. Faites-les pivoter.","⇄ und zwei orange Rohre zum Tauschen wählen. Dann drehen.","Pulsa ⇄ y elige dos tubos naranjas para cambiarlos. Luego gira.","Toque ⇄ e escolha dois canos laranja para trocar. Depois gire.","Chọn ⇄ rồi đổi hai ống viền cam. Xoay để nối.","⇄ ile iki turuncu boruyu takas et, sonra döndür.","Pilih ⇄ dan dua pipa jingga untuk ditukar. Lalu putar.","點 ⇄ 後選兩個橙框管件換位，再旋轉接通。","Нажмите ⇄, поменяйте две оранжевые трубы, затем поверните.","Tocca ⇄ e due tubi arancioni per scambiarli, poi ruota."],
    swapPick: ["选两个未锁的橙框，重复点选可取消。","Choose two unlocked amber tiles. Tap again to cancel.","未固定の橙枠を２つ選ぶ。再タップで取消。","잠기지 않은 주황색 두 칸을 고르세요. 다시 눌러 취소해요.","Deux cases orange libres. Retouchez pour annuler.","Zwei freie orange Felder wählen. Erneut tippen zum Abbrechen.","Elige dos casillas naranjas sin bloquear. Repite para cancelar.","Escolha dois quadros laranja livres. Toque de novo para cancelar.","Chọn hai ô cam chưa khóa. Chạm lại để hủy.","İki açık turuncu hücre seç. İptal için tekrar dokun.","Pilih dua kotak jingga yang terbuka. Ketuk lagi untuk batal.","選兩個未鎖的橙框，重複點選可取消。","Выберите две открытые оранжевые клетки. Ещё раз — отмена.","Scegli due caselle arancioni libere. Ritocca per annullare."],
    swapHint: ["再点提示将这两件换位并解锁。","Tap Hint again to swap and unlock these two.","再びヒントでこの２本を交換して固定解除。","힌트를 다시 누르면 둘을 바꾸고 잠금을 풀어요.","Encore un indice pour les échanger et déverrouiller.","Noch ein Tipp tauscht und entsperrt beide.","Otra pista para intercambiarlos y desbloquearlos.","Mais uma dica troca e destrava os dois.","Nhấn gợi ý lần nữa để đổi và mở khóa cả hai.","Tekrar ipucu ile ikisini değiştir ve kilitleri aç.","Ketuk petunjuk lagi untuk menukar dan membuka keduanya.","再點提示將這兩件換位並解鎖。","Повторная подсказка поменяет и разблокирует обе трубы.","Un altro aiuto per scambiarli e sbloccarli."],
    gear: ["齿轮联动","Geared pipes","連動ギア","연동 기어","Engrenages","Zahnräder","Engranajes","Engrenagens", "Bánh răng", "Dişliler", "Roda gigi", "齒輪聯動", "Шестерёнки", "Ingranaggi"],
    rule: ["同字母的管件反向联动，一起锁定。两个模式进度分开。","Matching letters turn in opposite directions and lock together. Progress is separate.","同じ文字は逆回転し、一緒にロック。記録は別です。","같은 글자는 반대로 돌고 함께 잠깁니다. 진행은 별도 저장됩니다.","Les mêmes lettres tournent en sens inverse et se bloquent ensemble. Suivi séparé.","Gleiche Buchstaben drehen gegenläufig und rasten zusammen ein. Getrennte Spielstände.","Letras iguales giran al revés entre sí y se fijan juntas. Progreso separado.","Letras iguais giram em sentidos opostos e travam juntas. Progresso separado.", "Các ống cùng chữ xoay ngược chiều nhau và khóa cùng nhau. Hai chế độ lưu riêng.", "Aynı harfli borular ters yönlerde döner ve birlikte kilitlenir. Modlar ayrı kaydedilir.", "Pipa berhuruf sama berputar berlawanan arah dan terkunci bersama. Kedua mode disimpan terpisah.", "同字母的管件反向聯動，一起鎖定。兩個模式進度分開。", "Трубы с одной буквой вращаются в противоположных направлениях и закрепляются вместе. Режимы сохраняются отдельно.", "I tubi con la stessa lettera ruotano in versi opposti e si bloccano insieme. Le modalità si salvano separatamente."],
    classic: ["返回经典模式","Back to classic","通常モードに戻る","기본 모드로","Mode classique","Klassik spielen","Modo clásico","Modo clássico", "Quay lại cổ điển", "Klasik'e dön", "Kembali ke klasik", "返回經典模式", "Вернуться к классическому", "Torna al classico"]
  };
  BooplandI18n.register('pipe-workshopPlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('pipe-workshopPlus.' + key, args);

  const E = window.PipeWorkshop, I = window.BooplandI18n, Art = window.PipeWorkshopArt;
  const t = (key, values) => I.t('pipeWorkshop.' + key, { totalLevels: E.LEVELS.length, ...values });
  const $ = id => document.getElementById(id);
  // Use the same port masks and live gauges in the example and on the board.
  document.querySelector('.help-sketch').innerHTML = [2, 10, 8]
    .map((mask, i) => Art.tile(mask, i === 0, i === 2, false, '')).join('');
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook({
    groups: [['state']],
    records: {
      completed(a, b) {
        if (!b || ![b.hints, b.moves, b.elapsedMs].every(n => Number.isFinite(n) && n >= 0)) return a;
        return !a || b.hints < a.hints || b.hints === a.hints &&
          (b.moves < a.moves || b.moves === a.moves && b.elapsedMs < a.elapsedMs) ? b : a;
      }
    }
  });
  const baseKey = 'boopland-pipe-workshop-v1', books = new Map();
  let geared = false, exchange = false, swapping = false, held = -1;
  try {
    const mode=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(baseKey+'-mode');
    geared = mode==='gears'; exchange = mode==='exchange';
  } catch {}
  const bookKey = () => baseKey + (exchange ? '-exchange' : geared ? '-gears' : '');
  const matchesBook = book => !!book?.state.pairs===geared && !!book?.state.exchange===exchange;
  const board = $('board'), stage = $('board-stage');
  let raw = null, storageAvailable = true, restored = null;
  try { raw = saves.getItem(bookKey()); restored = E.decode(raw);
    if (!matchesBook(restored)) restored = null; } catch { storageAvailable = false; }
  let state = restored ? restored.state : E.create(window.BooplandFeed?.pick(E.LEVELS.length) ?? 0,geared,exchange);
  let completed = restored ? restored.completed : {};
  let selected = E.puzzle(state.level).source, lockMode = false, showErrors = false, highlighted = -1;
  let pendingHint = -1, reverseMode = false;
  let menuChapter = E.LEVELS[state.level].chapter;
  let message = { key: !storageAvailable ? 'saveFailed' : restored ? 'resumed' : raw ? 'saveCorrupt' : 'ready' };
  let lastTick = performance.now(), saveTicks = 0;
  const dialogs = [...document.querySelectorAll('dialog')];
  const formatTime = milliseconds => {
    const seconds = Math.floor(milliseconds / 1000);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  };
  function save() {
    try { saves.setItem(bookKey(), E.encode(state, completed)); storageAvailable = true; }
    catch { storageAvailable = false; }
    $('save-note').textContent = (window.BooplandFeed?.saveNote ?? t(storageAvailable ? 'saved' : 'saveFailed'));
    $('save-note').classList.toggle('unsaved', !storageAvailable);
  }
  function accountTime() {
    const now = performance.now(), delta = Math.max(0, now - lastTick);
    lastTick = now;
    if (!document.hidden && !dialogs.some(d => d.open)) state = E.tick(state, Math.min(delta, 5000));
  }
  function fitBoard() {
    const style = getComputedStyle(stage);
    const width = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    stage.classList.toggle('roomy', height - width >= 150);
    const limit = E.puzzle(state.level).size === 3 ? 470 : 640;
    board.style.setProperty('--board-size', Math.max(1, Math.floor(Math.min(width, height, limit))) + 'px');
  }
  function setSelected(index, focus = false) {
    selected = index;
    [...board.children].forEach((button, i) => {
      button.classList.toggle('selected', i === selected);
      button.tabIndex = i === selected ? 0 : -1;
    });
    if (focus) board.children[selected]?.focus({ preventScroll: true });
  }
  function drawTile(button, index, report, p, slots, trade) {
    const mask = state.cells[index];
    const isSource = index === p.source, isTerminal = E.degree(mask) === 1 && !isSource;
    const errors = showErrors ? report.leaks.filter(l => l.index === index).map(l => {
      const d = E.DIRECTIONS.find(d => d.bit === l.bit);
      return `<circle class="leak" cx="${50 + d.dx * 41}" cy="${50 + d.dy * 41}" r="5"/>`;
    }).join('') : '';
    button.innerHTML = Art.tile(mask, isSource, isTerminal, state.locks[index], errors);
    button.className = ['tile', report.reached[index] ? 'live' : '', isSource ? 'source-tile' : '', state.locks[index] ? 'locked' : '', index === selected ? 'selected' : '', index === highlighted ? 'hinted' : ''].filter(Boolean).join(' ');
    button.tabIndex = index === selected ? 0 : -1;
    const directions = ['north', 'east', 'south', 'west'].filter((_, k) => mask & (1 << k)).map(k => t(k)).join(' · ');
    button.setAttribute('aria-label', t('cellLabel', {
      row: Math.floor(index / p.size) + 1, col: index % p.size + 1,
      kind: t(isSource ? 'source' : isTerminal ? 'terminal' : 'pipe'), ports: directions,
      flow: t(report.reached[index] ? 'connected' : 'unconnected'), lock: t(state.locks[index] ? 'locked' : 'unlocked')
    }));
    const pair = state.pairs?.findIndex(p => p.includes(index)) ?? -1;
    if (pair >= 0) {
      const tag = document.createElement('span');
      tag.className = 'gear-label';
      const mark = String.fromCharCode(65+pair);
      tag.textContent = mark + (reverseMode ? '↺' : '↻');
      button.append(tag);
      button.dataset.gear = mark;
      button.setAttribute('aria-label', button.getAttribute('aria-label') + ' · ' + plus('gear') + ' ' + mark);
    } else delete button.dataset.gear;
    if(slots.includes(index)){
      button.classList.add('exchangeable');
      if(held===index || (trade && (trade.index===index||trade.other===index)))button.classList.add('swap-focus');
      button.setAttribute('aria-label',button.getAttribute('aria-label')+' · '+plus('exchange'));
    }
    button.setAttribute('aria-pressed', String(swapping ? held===index : state.locks[index]));
  }
  function render() {
    const p = E.puzzle(state.level), report = E.report(state);
    if (board.children.length !== state.cells.length) {
      board.replaceChildren();
      for (let index = 0; index < state.cells.length; index++) {
        const button = document.createElement('button');
        button.type = 'button'; button.dataset.index = String(index); board.append(button);
      }
    }
    board.style.setProperty('--size', p.size);
    board.classList.toggle('solved', state.status === 'solved');
    const slots=exchange ? E.exchangeSlots(p) : [];
    const trade=exchange && pendingHint>=0 && E.misplaced(state);
    [...board.children].forEach((button, index) => drawTile(button, index, report, p, slots, trade));
    $('swap-switch').hidden=!exchange;
    $('swap-switch').disabled=state.status==='solved';
    $('swap-switch').setAttribute('aria-pressed',String(swapping));
    if (geared) previewPair(selected);
    $('level-caption').textContent = (exchange?'⇄ ':geared ? '⚙ ' : '') + t('levelCaption', { n: state.level + 1 });
    $('size-caption').textContent = t('sizeCaption', { size: p.size });
    $('chapter-caption').textContent = t('chapter' + E.LEVELS[state.level].chapter);
    $('connected-value').textContent = report.connected + '/' + report.total;
    $('flow-progress').style.width = (100 * report.connected / report.total) + '%';
    $('moves-value').textContent = state.moves;
    $('time-value').textContent = formatTime(state.elapsedMs);
    $('undo').disabled = state.history.length === 0;
    $('hint').disabled = state.status === 'solved';
    $('hint').querySelector('[data-i18n]').textContent = t(pendingHint >= 0 ? 'hintApply' : 'hint');
    $('check').setAttribute('aria-pressed', String(showErrors));
    $('reverse-mode').setAttribute('aria-pressed', String(reverseMode));
    $('reverse-mode').disabled = state.status === 'solved';
    $('lock-mode').disabled = state.status === 'solved';
    $('lock-mode').setAttribute('aria-pressed', String(lockMode));
    const display = state.status === 'solved' ? { key: 'won' } : showErrors && ['turnStatus','undoStatus'].includes(message.key) ? { key: 'checkStatus' } : message;
    const values = { on: report.terminalsConnected, total: report.terminals, leaks: report.leaks.length, missing: report.total - report.connected, ...display.values };
    $('status').textContent = trade ? plus('swapHint') : swapping ? plus('swapPick') :
      exchange && ['ready','resumed'].includes(display.key) ? plus('exchangeRule') :
      geared && display.key==='ready' ? plus('gear') : t(display.key, values);
    $('status').classList.toggle('warning', ['checkStatus','allConnected','tileLocked','saveFailed'].includes(display.key));
    $('save-note').textContent = (window.BooplandFeed?.saveNote ?? t(storageAvailable ? 'saved' : 'saveFailed'));
    document.title = t('pageTitle');
    fitBoard();
  }
  function closeDialogs() { dialogs.forEach(d => { if (d.open) d.close(); }); }
  function openDialog(id) {
    accountTime(); closeDialogs(); $(id).showModal(); lastTick = performance.now();
  }
  function recordWin() {
    const item = { moves: state.moves, hints: state.hints, elapsedMs: state.elapsedMs };
    const old = completed[state.level];
    if (!old || item.hints < old.hints || item.hints === old.hints && (item.moves < old.moves || item.moves === old.moves && item.elapsedMs < old.elapsedMs)) {
      completed = { ...completed, [state.level]: item };
    }
    save();
  }
  function winText() {
    const count = Object.keys(completed).length;
    $('win-copy').textContent = count === E.LEVELS.length ? t('allDone') : t('winCopy', { n: state.level + 1 });
    $('win-stats').textContent = t('winStats', { moves: state.moves, hints: state.hints, time: formatTime(state.elapsedMs) });
    $('win-progress').textContent = t('winProgress', { count });
    $('next-level').textContent = t(count === E.LEVELS.length ? 'chooseLevel' : state.level === E.LEVELS.length - 1 ? 'nextUnfinished' : 'next');
  }
  function showWin() { winText(); openDialog('win-dialog'); }
  function perform(action) {
    const keyboardOnBoard = board.contains(document.activeElement);
    accountTime();
    const before = state, p = E.puzzle(state.level);
    if(swapping && action.type==='rotate' && state.status!=='solved'){
      if (!E.exchangeSlots(p).includes(action.index) || state.locks[action.index]) {
        if(state.locks[action.index]) {swapping=false;held=-1;message={key:'tileLocked'};}
        render();return;
      }
      if(held===-1 || held===action.index){
        held=held===-1?action.index:-1;render();return;
      }
      action={type:'exchange',index:held,other:action.index};
    }
    held=-1;swapping=false;
    if (action.type === 'hint' && state.status !== 'solved' && pendingHint < 0) {
      pendingHint = E.hintIndex(state);
      if (pendingHint < 0) return;
      highlighted = selected = pendingHint;
      const outside = E.report(state).leaks.some(l => l.index === pendingHint && l.outside);
      message = { key: state.locks[pendingHint] ? 'hintLockedPreview' : outside ? 'hintEdgePreview' : 'hintPreview',
        values: { row: Math.floor(selected / p.size) + 1, col: selected % p.size + 1 } };
      render();
      if (keyboardOnBoard) setSelected(selected, true);
      return;
    }
    if (action.type === 'rotate' && state.locks[action.index] && state.status !== 'solved') {
      message = { key: 'tileLocked' }; render(); return;
    }
    highlighted = action.type === 'hint' ? E.hintIndex(state) : -1;
    pendingHint = -1;
    if (action.type === 'check') showErrors = !showErrors;
    state = E.act(state, action);
    if (action.type === 'hint' && exchange && E.misplaced(before)) {
      message={key:'turnStatus'};
    } else if (action.type === 'hint' && highlighted >= 0) {
      selected = highlighted;
      message = { key: 'hintStatus', values: { row: Math.floor(highlighted / p.size) + 1, col: highlighted % p.size + 1 } };
    } else if (action.type === 'check') {
      message = { key: !showErrors ? 'inspectOff' : E.report(state).connected === state.cells.length ? 'allConnected' : 'checkStatus' };
    } else if (action.type === 'undo') message = { key: 'undoStatus' };
    else if (action.type === 'restart') { lockMode = false; showErrors = false; selected = p.source; message = { key: 'ready' }; }
    else message = { key: lockMode ? 'lockOn' : 'turnStatus' };
    render(); save();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && before !== state) {
      if (action.type === 'rotate' && before.cells[action.index] !== state.cells[action.index]) {
        const drawing = board.children[action.index]?.querySelector('.pipe-assembly');
        drawing?.animate?.([{ transform: `rotate(${(action.turns || 1) > 0 ? -90 : 90}deg)` }, { transform: 'rotate(0deg)' }], { duration: 180, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
      const was = E.report(before), now = E.report(state);
      [...board.children].forEach((button, index) => {
        if (now.reached[index] && !was.reached[index]) button.classList.add('flow-arrive');
      });
    }
    if (keyboardOnBoard) setSelected(selected, true);
    if (state.status === 'solved' && (before.status !== 'solved' || action.type === 'check')) {
      recordWin(); showWin();
    }
  }
  function loadLevel(level) {
    closeDialogs(); swapping=false;held=-1; state = E.create(level,geared,exchange); selected = E.puzzle(level).source;
    lockMode = false; showErrors = false; highlighted = -1; pendingHint = -1; message = { key: 'ready' };
    lastTick = performance.now(); render(); save();
  }
  function renderLevels() {
    $('exchange-mode').textContent = exchange ? plus('classic') : '⇄ '+plus('exchange')+' · 99';
    $('gear-mode').textContent = geared ? plus('classic') : '⚙ '+plus('gear')+' · 99';
    $('progress-caption').textContent = t('progress', { count: Object.keys(completed).length });
    $('chapter-select').replaceChildren();
    for (const chapter of E.CHAPTERS) {
      const option = document.createElement('option'); option.value = String(chapter.id);
      option.textContent = `${chapter.start + 1}–${chapter.start + chapter.count} · ${t('chapter' + chapter.id)}`;
      $('chapter-select').append(option);
    }
    $('chapter-select').value = String(menuChapter);
    $('level-list').replaceChildren();
    {
      const chapter = E.CHAPTERS[menuChapter];
      const levels = E.LEVELS.filter(l => l.chapter === chapter.id);
      const section = document.createElement('section'); section.className = 'chapter-group';
      const h = document.createElement('h3');
      h.textContent = t('sizeCaption', { size: chapter.size }) + ' · ' + t('chapterProgress', { done: levels.filter(l => completed[l.id]).length, count: chapter.count });
      section.append(h);
      const grid = document.createElement('div'); grid.className = 'level-grid';
      for (const level of levels) {
        const button = document.createElement('button'); button.textContent = String(level.id + 1); button.dataset.level = String(level.id);
        button.className = 'level-choice' + (completed[level.id] ? ' complete' : '') + (state.level === level.id ? ' current' : '');
        button.setAttribute('aria-label', t('levelLabel', { n: level.id + 1, size: level.size, state: t(state.level === level.id ? 'levelActive' : completed[level.id] ? 'levelDone' : 'levelOpen') }));
        if (state.level === level.id) button.setAttribute('aria-current', 'true');
        grid.append(button);
      }
      section.append(grid); $('level-list').append(section);
    }
  }
  $('gear-mode').onclick = () => changeBook(geared?'classic':'gears');
  $('exchange-mode').onclick = () => changeBook(exchange?'classic':'exchange');
  function changeBook(mode) {
    save(); books.set(bookKey(),{state,completed,saved:storageAvailable});
    geared=mode==='gears';exchange=mode==='exchange';swapping=false;held=-1;
    let book = books.get(bookKey());
    try {
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(baseKey+'-mode',mode);
    } catch {}
    try {
      if (!book || (book.saved && !window.BooplandFeed)) book=E.decode(saves.getItem(bookKey()));
    } catch {}
    if (!matchesBook(book)) book = null;
    completed = book?.completed || {};
    state = book?.state || E.create(0,geared,exchange);
    selected = E.puzzle(state.level).source;
    pendingHint = highlighted = -1; showErrors = lockMode = reverseMode = false;
    message = {key:state.moves?'resumed':'ready'}; closeDialogs(); render(); save();
  }
  function previewPair(index) {
    index = Number(index);
    for (const tile of board.children) {
      const k = Number(tile.dataset.index);
      const paired = tile.dataset.gear && tile.dataset.gear === board.children[index]?.dataset.gear;
      tile.classList.toggle('gear-preview', !!paired);
      if (tile.dataset.gear) tile.querySelector('.gear-label').textContent =
        tile.dataset.gear + ((reverseMode !== !!(paired && k!==index)) ? '↺':'↻');
    }
  }
  board.addEventListener('pointerover', e=>previewPair(e.target.closest('[data-index]')?.dataset.index));
  board.addEventListener('pointerleave', ()=>previewPair(-1));
  board.addEventListener('focusin',e=>previewPair(e.target.closest('[data-index]')?.dataset.index));
  function openLevels() {
    menuChapter = E.LEVELS[state.level].chapter;
    renderLevels(); openDialog('levels-dialog');
  }
  board.addEventListener('focusin', event => {
    const tile = event.target.closest('[data-index]'); if (tile) setSelected(Number(tile.dataset.index));
  });
  board.addEventListener('click', event => {
    const tile = event.target.closest('[data-index]'); if (!tile) return;
    setSelected(Number(tile.dataset.index));
    perform(lockMode ? { type: 'lock', index: selected } : { type: 'rotate', index: selected, turns: event.shiftKey || reverseMode ? -1 : 1 });
  });
  board.addEventListener('contextmenu', event => {
    const tile = event.target.closest('[data-index]'); if (!tile) return;
    event.preventDefault(); setSelected(Number(tile.dataset.index)); perform({ type: 'lock', index: selected });
  });
  board.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const p = E.puzzle(state.level), row = Math.floor(selected / p.size), col = selected % p.size;
    const keys = { ArrowUp: [row - 1, col], ArrowRight: [row, col + 1], ArrowDown: [row + 1, col], ArrowLeft: [row, col - 1] };
    if (keys[event.key]) {
      event.preventDefault(); const [r, c] = keys[event.key];
      setSelected(Math.max(0, Math.min(p.size - 1, r)) * p.size + Math.max(0, Math.min(p.size - 1, c)), true); return;
    }
    const key = event.key.toLowerCase();
    if(exchange && (key==='x'||(swapping&&key==='escape'))){
      event.preventDefault();if(!event.repeat) $('swap-switch').click();return;
    }
    if (['enter',' ','q','f','u','z','h'].includes(key)) {
      event.preventDefault(); if (event.repeat) return;
      if (key === 'f') perform({ type: 'lock', index: selected });
      else if (key === 'u' || key === 'z') perform({ type: 'undo' });
      else if (key === 'h') perform({ type: 'hint' });
      else perform({ type: 'rotate', index: selected, turns: key === 'q' || event.shiftKey ? -1 : 1 });
    }
  });
  $('swap-switch').addEventListener('click',()=>{
    swapping=!swapping;held=pendingHint=highlighted=-1;lockMode=reverseMode=false;
    message={key:'turnStatus'};render();
  });
  $('lock-mode').addEventListener('click', () => {
    held=-1;swapping=false;
    lockMode = !lockMode; highlighted = -1; pendingHint = -1; message = { key: lockMode ? 'lockOn' : 'lockOff' }; render();
  });
  $('reverse-mode').addEventListener('click', () => {
    held=-1;swapping=false;
    reverseMode = !reverseMode; lockMode = false; pendingHint = -1; highlighted = -1;
    message = { key: reverseMode ? 'reverseOn' : 'reverseOff' }; render();
  });
  $('undo').addEventListener('click', () => perform({ type: 'undo' }));
  $('hint').addEventListener('click', () => perform({ type: 'hint' }));
  $('check').addEventListener('click', () => perform({ type: 'check' }));
  $('help').addEventListener('click', () => { openDialog('help-dialog'); $('help-dialog').scrollTop = 0; });
  $('levels').addEventListener('click', openLevels);
  $('chapter-select').addEventListener('change', () => {
    const chapter = Number($('chapter-select').value);
    if (E.CHAPTERS[chapter]) { menuChapter = chapter; renderLevels(); }
  });
  $('level-list').addEventListener('click', event => {
    const button = event.target.closest('[data-level]'); if (!button) return;
    const level = Number(button.dataset.level);
    if (level === state.level) closeDialogs(); else loadLevel(level);
  });
  $('restart').addEventListener('click', () => openDialog('restart-dialog'));
  $('confirm-restart').addEventListener('click', () => { closeDialogs(); perform({ type: 'restart' }); });
  $('win-replay').addEventListener('click', () => { closeDialogs(); perform({ type: 'restart' }); });
  $('next-level').addEventListener('click', () => {
    const next = E.nextLevel(state.level, completed);
    if (next === null) { openLevels(); return; }
    loadLevel(next);
  });
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  dialogs.forEach(dialog => dialog.addEventListener('close', () => { lastTick = performance.now(); }));
  window.addEventListener('boopland:languagechange', () => { render(); renderLevels(); winText(); });
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); if (document.hidden) save(); });
  window.addEventListener('pagehide', () => { accountTime(); save(); });
  window.addEventListener('resize', fitBoard);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitBoard).observe(stage);
  setInterval(() => {
    accountTime(); $('time-value').textContent = formatTime(state.elapsedMs);
    if (++saveTicks % 5 === 0 && !document.hidden) save();
  }, 1000);
  render(); save();
  if (!storageAvailable && !restored) { message = { key: 'saveFailed' }; render(); }
  if (state.status === 'solved') { recordWin(); showWin(); }
})();
