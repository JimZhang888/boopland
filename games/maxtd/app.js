(function () {
  'use strict';
  const extraText = {
    focusHelp: [
      "从攻击单位拖到射程内的格子，优先攻击标记周围一格的敌人，圈内无人时照常瞄准。再拖到同处取消。也可选中单位，移动光标后按 F。",
      "Drag from an attacker to a cell in range. It prioritizes enemies within one cell of the mark, then aims normally. Repeat to clear, or select a unit, move the cursor and press F.",
      "攻撃役から射程内のマスへドラッグ。印から1マス以内の敵を優先し、いなければ通常どおり。同じ所へ再度ドラッグで解除。選択してカーソルを動かし F でも可。",
      "공격 유닛에서 사거리 안 칸까지 끌면 표시 주변 한 칸의 적을 우선 공격해요. 없으면 평소대로 공격해요. 반복하면 해제돼요. 선택 후 커서를 옮기고 F를 눌러도 돼요.",
      "Glissez depuis une unité offensive vers une case à portée. Priorité aux ennemis à une case de la marque, sinon visée normale. Répétez pour effacer, ou sélectionnez, déplacez le curseur et appuyez sur F.",
      "Ziehe vom Angreifer auf ein Feld in Reichweite. Gegner im Umkreis eines Feldes haben Vorrang, sonst gilt das normale Ziel. Zum Löschen wiederholen. Alternativ Einheit wählen, Cursor bewegen und F drücken.",
      "Arrastra desde un atacante a una casilla a su alcance. Prioriza a enemigos a una casilla de la marca. Si no hay, apunta como siempre. Repite para borrar, o selecciona, mueve el cursor y pulsa F.",
      "Arraste de um atacante até uma casa ao alcance. Prioriza inimigos a até uma casa da marca. Sem eles, a mira é normal. Repita para limpar ou selecione, mova o cursor e aperte F.",
      "Kéo từ đơn vị tấn công tới ô trong tầm. Ưu tiên địch cách dấu tối đa một ô, nếu không thì ngắm như cũ. Lặp lại để xóa hoặc chọn quân, di chuyển con trỏ rồi nhấn F.",
      "Saldırandan menzildeki bir kareye sürükle. İşarete en fazla bir kare uzaklıktaki düşmanlar önceliklidir. Yoksa normal nişan alır. Silmek için tekrarla veya birimi seçip imleci taşı ve F’ye bas.",
      "Seret dari penyerang ke petak dalam jangkauan. Musuh dalam satu petak dari tanda diprioritaskan. Jika kosong, bidikan normal. Ulangi untuk menghapus, atau pilih unit, gerakkan kursor, lalu tekan F.",
      "從攻擊單位拖到射程內的格子，優先攻擊標記周圍一格的敵人，圈內無人時照常瞄準。再拖到同處取消。也可選中單位，移動游標後按 F。",
      "Протяни от бойца к клетке в радиусе огня. Приоритет у врагов в пределах одной клетки от метки. Если их нет, прицел обычный. Повтори для отмены или выбери бойца, перемести курсор и нажми F.",
      "Trascina da un attaccante a una casella a tiro. Hanno priorità i nemici entro una casella dal segno, altrimenti la mira è normale. Ripeti per togliere il segno, o seleziona, sposta il cursore e premi F.",
    ],
    tactic: ["⚑ 战术挑战","⚑ Tactical waves","⚑ 戦術モード","⚑ 전술 도전","⚑ Défi tactique","⚑ Taktikmodus","⚑ Desafío táctico","⚑ Desafio tático", "⚑ Sóng chiến thuật", "Taktik dalgalar", "⚑ Gelombang Taktis", "⚑ 戰術挑戰", "⚑ Тактические волны", "⚑ onde tattiche"],
    rule: ["开战前可选。第 3 波起交替穿插和领队阵，每 5 波大甲虫领队且生命 +50%。","Choose before battle. From wave 3, alternating formations. Every fifth wave, big beetles lead with +50% HP.","開戦前に選択。第3波から混成と先頭を交互に。5波ごとに大型が先頭でHP+50%。","전투 전 선택. 3파부터 교차와 선봉 교대. 5파마다 대형이 체력 +50%로 앞장섭니다.","Avant le combat. Dès la vague 3, formations alternées. Toutes les 5 vagues, les gros mènent avec +50 % de PV.","Vor dem Start wählen. Ab Welle 3 wechselnde Reihen. Jede 5. Welle führen große Käfer mit +50 % LP.","Elige antes de empezar. Desde la ola 3 alternan formaciones. Cada 5 olas, los grandes van delante con +50 % de vida.","Escolha antes de começar. Formações alternadas desde a onda 3. A cada 5 ondas, os grandes lideram com +50% de vida.", "Chọn trước khi chiến đấu. Từ làn sóng 3, hình thành lặp lại. Mỗi đợt thứ năm, bọ lớn dẫn đầu với +50% HP.", "Savaştan önce seçim yap. 3. dalgadan, alternatif formasyonlar. Her beş dalgada, büyük böcekler %50 HP ile önde gidiyor.", "Pilih sebelum pertempuran. Dari gelombang 3, formasi berulang. Setiap gelombang kelima, kumbang besar memimpin dengan + 50% HP.", "開戰前可選。第 3 波起交替穿插和領隊陣，每 5 波大甲蟲領隊且生命 +50%。", "Выбирай перед битвой. От волны 3, чередующиеся формации. Каждую пятую волну ведут большие жуки с +50% HP.", "Scegli prima della battaglia. Dall'onda 3, formazioni alternate. Ogni quinta ondata, i grandi coleotteri guidano con +50% di HP."],
    line: ["纵队","Column","縦隊","종대","Colonne","Kolonne","Columna","Coluna", "Cột", "Sütun", "Kolom", "縱隊", "Колонка", "Colonna"],
    mixed: ["大小穿插","Mixed ranks","混成","혼합","Mixte","Gemischt","Mixta","Mista", "Hạng hỗn hợp", "Karışık sıralar", "Rangga campuran", "大小穿插", "Смешанные ранги", "Ranghi misti"],
    vanguard: ["大甲虫领队","Big first","大型先頭","대형 선봉","Gros devant","Große zuerst","Grandes delante","Grandes à frente", "Đầu tiên là lớn", "Büyük ilk", "Pertama besar", "大甲蟲領隊", "Большой первый", "Grande prima volta"],
    elite: ["精英领队","Elite front","精鋭先頭","정예 선봉","Élite","Elitefront","Élite","Elite", "Tập đoàn quân", "Elit cephe", "Front elit", "精英領隊", "Элитный фронт", "Il fronte d'élite"]
  };
  BooplandI18n.register('maxtdPlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('maxtdPlus.' + key, args);

  const { Game, TYPES, RULES, COLS, ROWS, ENTRY, EXIT, gridLine } = window.PaperTD;
  const Art = window.PaperArt;
  const i18n = window.BooplandI18n;
  const tr = (key, params) => i18n.t('maxtd.' + key, params);
  const locale = {
    get language() { return i18n.language; },
    direction: 'ltr',
    date: value => new Date(value).toLocaleDateString(i18n.language, { month: '2-digit', day: '2-digit' })
  };
  const unit = type => ({ ...TYPES[type], ...Object.fromEntries(['name', 'role', 'description'].map(key => [key, tr('unit.' + type + '.' + key)])) });
  const $ = id => document.getElementById(id);
  const canvas = $('battlefield'), ctx = canvas.getContext('2d');
  const W = 1040, H = 676, CELL = W / COLS;
  const attackTypes = ['rifle', 'sniper', 'rocket', 'disruptor'];
  const supportTypes = ['damage', 'speed', 'slow'];
  const shortcuts = ['wall', ...attackTypes, ...supportTypes];
  const STORAGE_KEY = 'boopland-maxtd-records-v1';
  const SAVE_KEY = 'boopland-maxtd-battle-v1';
  const storage = window.BooplandProgress({ settings:{ speed:[1,2,3,5,10], showPath:[false,true] } });
  let saveAvailable = true, lastSaved = 0, restoredNotice = null;
  const undoHistory = [];
  let storageAvailable = true, records = [], best = 0;
  try {
    const raw = (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(STORAGE_KEY);
    let stored;
    try { stored = JSON.parse(raw); } catch { /* A broken report is not a storage permission error. */ }
    records = Array.isArray(stored?.records) ? stored.records.filter(r => Number.isSafeInteger(r?.wave) && r.wave >= 0 && Number.isSafeInteger(r.kills) && r.kills >= 0).slice(0, 8) : [];
    best = Math.max(0, Number.isSafeInteger(stored?.best) ? stored.best : 0, ...records.map(r=>r.wave));
  } catch { storageAvailable = false; }
  let game = new Game(), selectedType = null, selectedId = null, hover = null, hoverCheck = null, keyboardCell = null;
  let paused = false, speed = 1, showPath = true, pointerDown = false, lastDragCell = null, dragRecorded = false, runRecorded = false;
  let lastFrame = performance.now(), lastUI = 0, lastHover = 0, uiSignature = '', noteSignature = '';
  let artTime = 0, raf = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let toastTimer, bannerTimer, soundEnabled = false, audioContext = null, lastShotSound = 0;
  let toastState = null, detailType = null, gameOverWasBest = false;
  let runId = makeRunId();
  const dialogs = [...document.querySelectorAll('dialog')];
  const pad = n => String(n).padStart(2, '0');
  const percent = n => `${Math.round(n * 100)}%`;
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function makeRunId() { return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9); }
  function saveBattle(setting, checkpoint = false) {
    try {
      if (checkpoint && storage.canCheckpoint?.(SAVE_KEY) === false) { lastSaved = performance.now(); return; }
      if (game.status === 'over') { if (!setting) storage.removeItem(SAVE_KEY); }
      else storage.setItem(SAVE_KEY, JSON.stringify({ version: 1, battle: game.save(), runId, speed, showPath }), setting);
      saveAvailable = true;
    } catch { saveAvailable = false; }
    lastSaved = performance.now();
    $('save-status').textContent = tr(saveAvailable ? 'saveReady' : 'saveUnavailable');
  }
  function restoreBattle() {
    let raw;
    try { raw = storage.getItem(SAVE_KEY); } catch { saveAvailable = false; return; }
    try {
      if (!raw) return;
      const saved = JSON.parse(raw), restored = saved.version === 1 && Game.restore(saved.battle);
      if (!restored || typeof saved.runId !== 'string' || saved.runId.length > 80) throw new Error('Invalid save');
      game = restored; best = Math.max(best, game.cleared); runId = saved.runId; paused = game.status === 'wave';
      speed = [1, 2, 3, 5, 10].includes(saved.speed) ? saved.speed : 1;
      showPath = saved.showPath !== false;
      document.querySelectorAll('.speed').forEach(b => { const active = Number(b.dataset.speed) === speed; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
      $('path-btn').classList.toggle('active', showPath); $('path-btn').setAttribute('aria-pressed', String(showPath));
      restoredNotice = paused ? 'battleRestored' : 'planRestored';
    } catch { restoredNotice = 'saveInvalid'; }
  }
  function canUndo() { return undoHistory.length > 0 && (game.status === 'prep' || (paused && game.status === 'wave')); }
  function editBattle(action) {
    const remember = (game.status === 'prep' || paused) && !(pointerDown && dragRecorded);
    const snapshot = remember ? game.save() : null;
    const result = action();
    if (result.ok) {
      if (snapshot) { undoHistory.push(snapshot); if (undoHistory.length > 30) undoHistory.shift(); if (pointerDown) dragRecorded = true; }
      if (!pointerDown) saveBattle();
    }
    return result;
  }
  function undoEdit() {
    if (!canUndo()) return;
    const restored = Game.restore(undoHistory.at(-1));
    if (!restored) return;
    undoHistory.pop(); restored.autoWaves = game.autoWaves; game = restored;
    selectedId = null; hoverCheck = null; noteSignature = ''; pointerDown = false; lastDragCell = null;
    saveBattle(); updateUI(true); toast('undone');
  }

  document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', Art.icon(el.dataset.icon)));
  $('sound-btn').innerHTML = Art.icon('muted');
  document.querySelectorAll('[data-drawing]').forEach(el => { el.innerHTML = Art.portrait(el.dataset.drawing); });
  function renderUnitCards() {
    $('unit-list').innerHTML = shortcuts.map((type, i) => {
      const t = unit(type);
      const role = type === 'wall' ? tr('wallHint') : t.role;
      const label = escapeHTML(tr('unitAria', { unit: t.name, cost: t.cost, role: t.role }));
      return `<button class="unit-card ${i === 0 ? 'wall-card' : t.support ? 'support-card' : 'scout-card'}" data-type="${type}" aria-label="${label}" title="${label}" aria-pressed="false">
        <kbd>${i + 1}</kbd>${Art.portrait(type)}
        <strong class="unit-name"><span class="long-name">${escapeHTML(t.name)}</span><span class="short-name">${escapeHTML(tr('unit.' + type + '.short'))}</span></strong>
        <span class="unit-cost">${Art.icon('coin')}${t.cost}</span>
        <span class="unit-role">${escapeHTML(role)}</span>
      </button>`;
    }).join('');
    document.querySelector('.wall-card').id = 'wall-card';
  }
  window.addEventListener('boopland:languagechange', applyLanguage);
  function applyLanguage() {
    document.documentElement.lang = locale.language;
    document.documentElement.dir = locale.direction;
    document.title = tr('pageTitle');
    document.querySelector('meta[name="description"]').content = tr('metaDescription');
    i18n.apply();
    $('save-status').textContent = tr(saveAvailable ? 'saveReady' : 'saveUnavailable');
    renderUnitCards(); updateSoundButton(); renderRecords();
    if (detailType) renderUnitDetails(detailType);
    $('wave-banner-text').textContent = tr('waveNumber', { wave: pad(game.wave) });
    $('final-message').textContent = game.status === 'over' ? tr(gameOverWasBest ? 'newBest' : 'defeated', { wave: game.wave }) : tr('finalDefault');
    $('toast').textContent = toastState ? tr(toastState.key, toastState.params) : '';
    noteSignature = ''; uiSignature = '';
    updateUI(true); makeBackground();
  }

  function saveRecords() {
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(STORAGE_KEY, JSON.stringify({ best, records })); storageAvailable = true; } catch { storageAvailable = false; }
  }
  function recordRun(final = false) {
    if (!game.wave || runRecorded) return;
    best = Math.max(best, game.cleared);
    const existing = records.findIndex(r => r.id === runId);
    const entry = { id: runId, tactical:game.tactical, wave: game.cleared, kills: game.kills, reached: game.wave, date: new Date().toISOString(), final };
    const prior = records[existing];
    // Merely reviewing a report or leaving the page must not redate it.
    if (prior && prior.wave === entry.wave && prior.kills === entry.kills && prior.reached === entry.reached &&
        prior.final === entry.final && typeof prior.date === 'string' && Number.isFinite(Date.parse(prior.date))) {
      entry.date = prior.date;
    }
    if (existing >= 0) records[existing] = entry; else records.push(entry);
    records.sort((a, b) => b.wave - a.wave || b.kills - a.kills); records = records.slice(0, 8);
    if (final) runRecorded = true;
    saveRecords();
  }
  function toast(key, params = {}, error = false) {
    toastState = { key, params };
    const t = $('toast'); clearTimeout(toastTimer); t.textContent = tr(key, params); t.className = `toast show${error ? ' error' : ''}`;
    toastTimer = setTimeout(() => { t.classList.remove('show'); toastState = null; }, 2800);
  }
  function showFailure(result) { toast('error.' + (result.code || 'unknown'), result.params || {}, true); }
  function sound(kind) {
    if (!soundEnabled) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now = audioContext.currentTime;
      if (kind === 'shot' && now - lastShotSound < .12) return;
      if (kind === 'shot') lastShotSound = now;
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      const presets = { build: [380, 620, .08, .035, 'sine'], sell: [430, 250, .08, .03, 'sine'], upgrade: [500, 1000, .15, .035, 'sine'], shot: [200, 95, .035, .012, 'triangle'], blast: [85, 30, .13, .035, 'triangle'], pulse: [430, 200, .13, .02, 'sine'], wave: [300, 510, .2, .045, 'triangle'], clear: [660, 1040, .3, .04, 'sine'], leak: [160, 75, .23, .04, 'triangle'], over: [230, 50, .7, .04, 'triangle'] };
      const [from, to, duration, volume, shape] = presets[kind] || presets.build;
      osc.type = shape; osc.frequency.setValueAtTime(from, now); osc.frequency.exponentialRampToValueAtTime(to, now + duration);
      gain.gain.setValueAtTime(.001, now); gain.gain.linearRampToValueAtTime(volume, now + .008); gain.gain.exponentialRampToValueAtTime(.001, now + duration);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now + duration + .01);
    } catch { soundEnabled = false; updateSoundButton(); }
  }
  function updateSoundButton() {
    $('sound-btn').innerHTML = Art.icon(soundEnabled ? 'sound' : 'muted');
    $('sound-btn').setAttribute('aria-label', tr(soundEnabled ? 'soundOff' : 'soundOn'));
    $('sound-btn').title = tr(soundEnabled ? 'soundOff' : 'soundOn');
  }
  $('sound-btn').addEventListener('click', () => { soundEnabled = !soundEnabled; updateSoundButton(); if (soundEnabled) sound('build'); });

  function openDialog(id) { $(id).showModal(); $(id).scrollTop = 0; pointerDown = false; updateUI(true); }
  document.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', () => btn.closest('dialog').close()));
  for (const dialog of dialogs) {
    dialog.addEventListener('click', e => { if (e.target === dialog && dialog.id !== 'gameover-dialog') { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
    dialog.addEventListener('close', () => { lastFrame = performance.now(); updateUI(true); });
  }
  $('help-btn').addEventListener('click', () => openDialog('help-dialog'));
  $('tools-btn').addEventListener('click', () => { saveBattle(null, true); openDialog('tools-dialog'); });
  $('tactical').onchange=()=>{
    if(!game.wave){
      game.tactical=$('tactical').checked;
      if(game.tactical)game.autoWaves=false;
      undoHistory.length=0; saveBattle(); updateUI(true);
    }
  };
  $('planning-mode').addEventListener('change', e => { game.autoWaves = !e.target.checked; saveBattle(); updateUI(true); });
  $('records-btn').addEventListener('click', () => { renderRecords(); openDialog('records-dialog'); });
  $('pause-restart').addEventListener('click', () => openDialog('restart-dialog'));
  $('new-game-btn').addEventListener('click', () => { $('records-dialog').close(); openDialog('restart-dialog'); });
  $('confirm-restart').addEventListener('click', restart);
  $('play-again-btn').addEventListener('click', restart);
  $('inspect-btn').addEventListener('click', () => $('gameover-dialog').close());
  function renderRecords() {
    $('record-best').textContent = pad(best);
    $('records-list').innerHTML = records.length ? records.map((r, i) => {
      let date = ''; try { date = locale.date(r.date); } catch {}
      return `<div class="record-row"><span class="record-rank">${pad(i + 1)}</span><span>${r.tactical?'⚑ ':''}${tr('recordKills', { count: r.kills })} <small>· ${escapeHTML(date)}${r.id === runId && !r.final ? ' · ' + tr('recordCurrent') : ''}</small></span><strong>${tr('recordWaves', { wave: r.wave })}</strong></div>`;
    }).join('') : `<p class="empty-records">${tr('noRecords')}</p>`;
    document.querySelector('.record-local').textContent = tr(storageAvailable ? 'recordsLocal' : 'recordsTemporary');
  }
  function restart() {
    recordRun(true); dialogs.forEach(d => d.close());
    const { tactical, autoWaves } = game;
    game = new Game();
    game.tactical = tactical;
    game.autoWaves = autoWaves;
    runId = makeRunId(); runRecorded = false;
    selectedType = null; selectedId = null; hoverCheck = null; paused = false; pointerDown = false; lastDragCell = null; undoHistory.length = 0;
    clearTimeout(bannerTimer); $('wave-banner').hidden = true; noteSignature = ''; uiSignature = '';
    saveBattle(); updateUI(true); toast('newRun');
  }
  function selectType(type) {
    if (game.status === 'over') { toast('gameFinished', {}, true); return; }
    selectedType = selectedType === type ? null : type; selectedId = null; noteSignature = ''; hoverCheck = null;
    updateUI(true);
  }
  document.querySelector('.roster').addEventListener('click', e => {
    const button = e.target.closest('[data-type]');
    if (button) selectType(button.dataset.type);
  });
  function clearSelection() { selectedType = null; selectedId = null; keyboardCell = null; hoverCheck = null; noteSignature = ''; updateUI(true); }
  function runWaveControl() {
    if (game.status === 'over') { restart(); return; }
    if (game.status === 'prep') {
      clearTimeout(toastTimer); toastState = null; $('toast').classList.remove('show');
      paused = false; game.startWave();
    } else paused = !paused;
    if (!paused && game.status === 'wave') undoHistory.length = 0;
    lastFrame = performance.now(); saveBattle(); updateUI(true);
  }
  $('wave-btn').addEventListener('click', runWaveControl);
  document.querySelectorAll('.speed').forEach(btn => btn.addEventListener('click', () => {
    speed = Number(btn.dataset.speed);
    document.querySelectorAll('.speed').forEach(b => { b.classList.toggle('active', Number(b.dataset.speed) === speed); b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === speed)); });
    saveBattle('speed');
  }));
  function togglePath() { requestFrame(); showPath = !showPath; $('path-btn').classList.toggle('active', showPath); $('path-btn').setAttribute('aria-pressed', String(showPath)); saveBattle('showPath'); }
  $('path-btn').addEventListener('click', togglePath);
  function upgradeSelected() {
    if (selectedId === null) return;
    const result = editBattle(() => game.upgrade(selectedId));
    if (!result.ok) showFailure(result); else { toast('upgraded'); noteSignature = ''; }
    updateUI(true);
  }
  function sellSelected() {
    if (selectedId === null) return;
    const result = editBattle(() => game.sell(selectedId));
    if (!result.ok) showFailure(result); else { toast('sold', { cost: result.refund }); selectedId = null; noteSignature = ''; }
    updateUI(true);
  }
  function describeStats(type, b) {
    const t = TYPES[type], s = game.stats(b || { type, level: 1 });
    if (type === 'wall') return tr('wallStats');
    if (t.support) {
      const cap = type === 'slow' ? tr('slowCap', { cap: percent(RULES.slowCap) }) : tr('globalCap', { cap: percent(type === 'damage' ? RULES.damageBonusCap : RULES.attackSpeedBonusCap) });
      return tr('supportStats', { stat: tr(t.support === 'damage' ? 'damage' : t.support === 'speed' ? 'attackSpeed' : 'slowEffect'), effect: percent(s.effect), cap });
    }
    const parts = [unit(type).role, tr('attackStats', { damage: Math.round(s.damage * 10) / 10, range: s.range.toFixed(1), interval: s.interval.toFixed(2) })];
    if (s.radius) parts.push(tr('statRadius') + ' ' + tr('cells', { value: s.radius }));
    if (s.slow) parts.push(tr('slowStat', { slow: percent(s.slow) }));
    return parts.join(' · ');
  }
  function updateNote() {
    const b = game.buildings.find(b => b.id === selectedId), type = b?.type || selectedType;
    const signature = [type, b?.id, b?.level, game.buffs.damage, game.buffs.speed, game.buffs.slow, game.status, canUndo()].join('|');
    if (noteSignature === signature) {
      const upgradeButton = $('note-upgrade');
      if (upgradeButton && b) upgradeButton.disabled = game.money < game.upgradeCost(b) || game.status === 'over';
      return;
    }
    noteSignature = signature;
    const note = $('field-note');
    note.hidden = false;
    const undo = `<button id="note-undo" class="undo-button" title="${escapeHTML(tr('undoTitle'))}" aria-label="${escapeHTML(tr('undoTitle'))}" ${canUndo() ? '' : 'disabled'}>${Art.icon('restart')}</button>`;
    if (!type) {
      note.className = 'field-note';
      const hint = document.createElement('p');
      hint.className = 'selection-hint';
      hint.innerHTML = Art.icon('tools') + escapeHTML(tr('deployHint'));
      note.innerHTML = undo; note.append(hint); $('note-undo').addEventListener('click', undoEdit);
      return;
    }
    const t = unit(type);
    note.className = 'field-note has-unit';
    const canUpgrade = b && b.type !== 'wall' && b.level < 3, cost = b ? game.upgradeCost(b) : 0;
    const actions = b ? `${canUpgrade ? `<button class="upgrade-button" id="note-upgrade" ${game.money < cost || game.status === 'over' ? 'disabled' : ''}>${Art.icon('upgrade')}${tr('upgradeCost', { cost })}</button>` : ''}<button class="sell-button" id="note-sell" ${game.status === 'over' ? 'disabled' : ''}>${Art.icon('sell')}${tr('sellRefund', { cost: game.sellValue(b) })}</button>` : `<button id="note-info">${Art.icon('info')}${tr('details')}</button><button id="note-cancel">${tr('cancel')}</button>`;
    const subtitle = b ? (type === 'wall' ? tr('basic') : tr('level', { level: b.level }) + (b.level === 3 ? ' · ' + tr('maxLevel') : '')) : tr('deployCost', { cost: t.cost });
    note.innerHTML = `${undo}<span class="note-art">${Art.portrait(type)}</span><p><strong><span class="long-name">${escapeHTML(t.name)}</span><span class="short-name">${escapeHTML(tr('unit.' + type + '.short'))}</span> <small>${subtitle}${b && TYPES[type].damage ? (b.focus ? ` · ⌖ ${b.focus.x+1},${b.focus.y+1}` : ' · ↗⌖') : ''}</small></strong><span class="note-stats">${escapeHTML(describeStats(type, b))}</span></p><div class="note-actions">${actions}</div>`;
    $('note-undo').addEventListener('click', undoEdit);
    $('note-upgrade')?.addEventListener('click', upgradeSelected);
    $('note-sell')?.addEventListener('click', sellSelected);
    $('note-cancel')?.addEventListener('click', clearSelection);
    $('note-info')?.addEventListener('click', () => showUnitDetails(type));
  }
  function renderUnitDetails(type) {
    const t = unit(type), s = game.stats({ type, level: 1 });
    const stats = t.damage ? `<span>${tr('statDamage')}<strong>${t.damage}</strong></span><span>${tr('statInterval')}<strong>${tr('seconds', { value: t.interval })}</strong></span><span>${tr('statRange')}<strong>${tr('cells', { value: t.range })}</strong></span><span>${tr(t.radius ? 'statRadius' : 'statAttack')}<strong>${t.radius ? tr('cells', { value: t.radius }) : tr('single')}</strong></span>` : `<span>${tr('statCost')}<strong>${t.cost} ◉</strong></span><span>${tr(t.support ? 'statGlobalBonus' : 'statRefund')}<strong>${t.support ? '+' + percent(s.effect) : '100%'}</strong></span>`;
    $('detail-content').innerHTML = `<span class="tiny-label">${tr('dossier', { number: pad(shortcuts.indexOf(type) + 1) })}</span><div class="unit-portrait">${Art.portrait(type)}</div><h2>${escapeHTML(t.name)}</h2><p class="detail-role">${escapeHTML(t.role)}</p><p class="detail-description">${escapeHTML(t.description)}</p><div class="detail-stats">${stats}</div><button id="detail-deploy" class="primary-button full-width">${escapeHTML(tr('deploy', { unit: t.name, cost: t.cost }))} ${Art.icon('arrow')}</button>`;
    $('detail-deploy').addEventListener('click', () => { selectedType = type; selectedId = null; $('detail-dialog').close(); updateUI(true); });
  }
  function showUnitDetails(type) {
    detailType = type;
    renderUnitDetails(type);
    openDialog('detail-dialog');
  }
  function updateUI(force = false) {
    if (force) { hoverCheck = null; requestFrame(); }
    const signature = [game.money, game.wave, game.cleared, game.lives, game.status, game.enemies.length, game.queue.length, paused, selectedType, selectedId, game.revision, best].join('|');
    if (!force && signature === uiSignature) return; uiSignature = signature;
    $('tactical').checked=game.tactical;
    $('tactical').disabled=game.wave>0;
    $('tactical-title').textContent=plus('tactic');
    $('formation-note').textContent=plus('rule');
    $('focus-help').textContent=plus('focusHelp');
    $('planning-mode').checked = !game.autoWaves;
    $('planning-mode').disabled = game.status === 'over';
    $('tools-btn').classList.toggle('planning-active', !game.autoWaves);
    const next = game.waveInfo(game.wave + 1);
    $('planning-intel').textContent = `${tr('nextWave')} · ${tr('waveNumber', { wave: next.wave })} · ${tr('smallCount', { count: next.small })}${next.big ? ' + ' + tr('bigCount', { count: next.big }) : ''} · HP ×${next.multiplier.toFixed(2)}`;
    if(game.tactical)$('planning-intel').textContent+=' · '+plus(game.formation(next.wave));
    $('money-value').textContent = game.money; $('wave-value').textContent = pad(game.wave); $('lives-value').textContent = game.lives; $('best-value').textContent = pad(best);
    $('wave-hp').textContent = 'HP ×' + game.waveInfo(game.wave).multiplier.toFixed(2);

    const status = $('status-pill');
    status.textContent = tr(game.status === 'over' ? 'ended' : game.status === 'prep' ? 'prep' : paused ? 'paused' : 'fighting');
    if (game.tactical && game.status==='prep' && game.wave>=2) status.textContent=plus(game.formation(game.wave+1));
    status.className = 'status-pill' + (game.status === 'wave' ? ' fighting' : game.status === 'over' ? ' ended' : '');
    if (paused) { clearTimeout(bannerTimer); $('wave-banner').hidden = true; }
    $('pause-restart').hidden = !paused;
    const waveBtn = $('wave-btn'), waveLabel = $('wave-button-label');
    waveLabel.textContent = tr(game.status === 'over' ? 'playAgain' : game.status === 'prep' ? 'startWave' : paused ? 'resume' : 'pauseBattle', { wave: game.wave + 1 });
    waveBtn.querySelector('span:first-child').innerHTML = Art.icon(game.status === 'wave' && !paused ? 'pause' : game.status === 'over' ? 'restart' : 'play');
    waveBtn.classList.toggle('paused', game.status === 'wave' && !paused);
    const info = game.waveInfo(game.status === 'wave' ? game.wave : game.wave + 1);
    const previewHP = game.wave ? ` <span class="preview-divider">/</span> <bdi>HP ×${info.multiplier.toFixed(2)}</bdi>` : '';
    $('wave-preview-label').textContent = tr(game.status === 'over' ? 'report' : game.status === 'wave' ? 'waveInProgress' : 'nextWave', { wave: pad(game.wave) });
    $('wave-preview').innerHTML = game.status === 'over' ? tr('reportSummary', { wave: game.cleared, kills: game.kills }) : game.status === 'wave' ? `<span class="enemy-marker"></span> ${tr('onField', { count: game.enemies.length })} <span class="preview-divider">/</span> ${tr('toSpawn', { count: game.queue.length })}` : `<span class="enemy-marker"></span> ${tr('smallCount', { count: info.small })}${info.big ? ' + ' + tr('bigCount', { count: info.big }) : ''}${previewHP}`;
    if(game.tactical&&game.status!=='over')$('wave-preview-label').textContent=plus(game.formation(info.wave));
    document.querySelector('.wave-progress').classList.toggle('visible', game.status === 'wave');
    $('wave-progress-fill').style.width = `${game.totalInWave ? (game.totalInWave - game.queue.length - game.enemies.length) / game.totalInWave * 100 : 0}%`;
    document.body.classList.toggle('low-lives', game.lives <= 5);
    document.body.dataset.phase = paused ? 'paused' : game.status;
    document.querySelectorAll('[data-type]').forEach(button => {
      const active = button.dataset.type === selectedType;
      button.classList.toggle('selected', active); button.classList.toggle('unaffordable', game.money < TYPES[button.dataset.type].cost);
      button.setAttribute('aria-pressed', String(active));
    });
    for (const buff of ['damage', 'speed', 'slow']) {
      const el = $('buff-' + buff);
      el.querySelector('b').textContent = buff === 'slow' ? percent(game.stats({ type: 'disruptor', level: 1 }).slow) : '+' + percent(game.buffs[buff]);
      el.classList.toggle('active', game.buffs[buff] > 0);
    }
    updateNote();
  }

  function pointerCell(e) {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * COLS), y = Math.floor((e.clientY - r.top) / r.height * ROWS);
    return x >= 0 && x < COLS && y >= 0 && y < ROWS ? { x, y } : null;
  }
  function actOnCell(cell, dragging = false) {
    if (!cell || dialogs.some(d => d.open)) return;
    if (game.status === 'over') { toast('gameFinished'); return; }
    const b = game.buildingAt(cell.x, cell.y);
    if (b) { if (!dragging) { selectedId = b.id; selectedType = null; noteSignature = ''; updateUI(true); } return; }
    if (selectedType) {
      const result = editBattle(() => game.place(selectedType, cell.x, cell.y));
      if (!result.ok) { if (!dragging || result.code !== 'funds') showFailure(result); }
      else hoverCheck = null;
      updateUI(true);
      return result.ok;
    } else { selectedId = null; noteSignature = ''; updateUI(true); }
  }
  let buildPointer = null, aiming = null;
  function focusCell(id, cell) {
    if (editBattle(()=>game.setFocus(id, cell)).ok) {
      noteSignature = '';
      updateUI(true);
    }
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.isPrimary === false || pointerDown) return;
    buildPointer = e.pointerId;
    // CSS touch-action handles touch scrolling; only mouse input needs default selection suppressed.
    if (e.pointerType !== 'touch') e.preventDefault();
    canvas.focus({ preventScroll: true }); keyboardCell = null;
    requestFrame(); hover = pointerCell(e); pointerDown = true; lastDragCell = hover; dragRecorded = false;
    const unit = hover && game.buildingAt(hover.x,hover.y);
    aiming = unit && TYPES[unit.type].damage ? unit.id : null;
    canvas.setPointerCapture(e.pointerId); actOnCell(hover);
  });
  function traceBuild(e) {
    if (e.isPrimary === false || (pointerDown && e.pointerId !== buildPointer)) return;
    requestFrame(); hover = pointerCell(e); hoverCheck = null;
    if (pointerDown && selectedType === 'wall' && hover) {
      for (const cell of gridLine(lastDragCell || hover, hover).slice(lastDragCell ? 1 : 0)) {
        if (game.buildingAt(cell.x, cell.y)) continue;
        if (!actOnCell(cell, true)) break;
      }
      lastDragCell = hover;
    } else if (!hover) lastDragCell = null;
  }
  function finishBuild(e) {
    if (!pointerDown || e.pointerId !== buildPointer) return;
    // A fast swipe may end beyond the last coalesced pointermove event.
    if (e.type === 'pointerup' && lastDragCell) traceBuild(e);
    if (e.type === 'pointerup' && aiming && aiming===selectedId) focusCell(aiming, pointerCell(e));
    aiming = null;
    pointerDown = false; buildPointer = null; lastDragCell = null;
    if (e.pointerType === 'touch' || e.type !== 'pointerup') { requestFrame(); hover = null; hoverCheck = null; }
    saveBattle();
  }
  canvas.addEventListener('pointermove', traceBuild);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, finishBuild);
  canvas.addEventListener('pointerleave', () => { if (!pointerDown) { requestFrame(); hover = null; hoverCheck = null; } });
  canvas.addEventListener('contextmenu', e => { e.preventDefault(); clearSelection(); });
  document.addEventListener('keydown', e => {
    if (dialogs.some(d => d.open) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    // Held arrows move the cursor; purchases, sales and wave controls stay single-shot.
    if (e.repeat && !(e.key.startsWith('Arrow') && document.activeElement === canvas)) return;
    if (e.code === 'Space' && !e.target.closest('button, a')) { e.preventDefault(); runWaveControl(); }
    else if (/^[1-8]$/.test(e.key)) { e.preventDefault(); selectType(shortcuts[Number(e.key) - 1]); }
    else if (e.key === 'Escape') clearSelection();
    else if (e.key.toLowerCase() === 'q') togglePath();
    else if (e.key.toLowerCase() === 'u') upgradeSelected();
    else if (e.key.toLowerCase() === 'f' && selectedId && !pointerDown) focusCell(selectedId,keyboardCell || hover);
    else if (e.key.toLowerCase() === 'z') { e.preventDefault(); undoEdit(); }
    else if (e.key === 'Delete') sellSelected();
    else if (e.key.startsWith('Arrow') && document.activeElement === canvas) {
      e.preventDefault(); keyboardCell ||= { x: 4, y: 6 };
      if (e.key === 'ArrowLeft') keyboardCell.x = Math.max(0, keyboardCell.x - 1);
      if (e.key === 'ArrowRight') keyboardCell.x = Math.min(COLS - 1, keyboardCell.x + 1);
      if (e.key === 'ArrowUp') keyboardCell.y = Math.max(0, keyboardCell.y - 1);
      if (e.key === 'ArrowDown') keyboardCell.y = Math.min(ROWS - 1, keyboardCell.y + 1);
      requestFrame(); hover = { ...keyboardCell }; hoverCheck = null;
    } else if (e.key === 'Enter' && document.activeElement === canvas) { e.preventDefault(); keyboardCell ||= { x: 4, y: 6 }; actOnCell(keyboardCell); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pointerDown = false; if (game.status === 'wave') paused = true; saveBattle(null, true); updateUI(true); } lastFrame = performance.now(); requestFrame(); });
  window.addEventListener('pageshow', requestFrame);
  reducedMotion.addEventListener?.('change', requestFrame);
  window.addEventListener('pagehide', () => {
    try {
      if (storage.canCheckpoint?.(SAVE_KEY) === false) return;
    } catch { saveAvailable = false; return; }
    recordRun(false);
    saveBattle();
  });

  const background = document.createElement('canvas'); background.width = W; background.height = H;
  const bg = background.getContext('2d');
  function makeBackground() {
    background.width = canvas.width; background.height = canvas.height;
    bg.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    const pixel = W / canvas.width;
    // Leave the spaces between pencil lines transparent right up to the paper edge.
    for (let axis = 0; axis < 2; axis++) {
      const extent = axis ? W : H, count = axis ? ROWS : COLS;
      bg.save();
      if (axis) bg.transform(0, 1, 1, 0, 0, 0);
      for (let i = 0; i <= count; i++) {
        const x = i * CELL, edge = i === 0 || i === count;
        bg.strokeStyle = edge ? '#89653696' : '#87633660';
        bg.lineWidth = edge ? Math.max(3, 2 * pixel) : Math.max(1.25, .92 * pixel);
        bg.beginPath(); bg.moveTo(x, 0);
        bg.bezierCurveTo(x + Math.sin(i * 7), extent * .32, x - .84, extent * .68, x, extent);
        bg.stroke();
      }
      bg.restore();
    }
    for (let y = 1; y < ROWS; y++) for (let x = 1; x < COLS; x++) {
      bg.fillStyle = '#94794a55'; bg.beginPath(); bg.arc(x * CELL, y * CELL, 1.45, 0, Math.PI * 2); bg.fill();
    }
  }
  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(r.width * ratio)), height = Math.max(1, Math.round(r.height * ratio));
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width; canvas.height = height;
    makeBackground();
    draw(performance.now());
  }
  new ResizeObserver(resizeCanvas).observe(canvas);
  // Fit the whole 20 × 13 map into the remaining space in either orientation.
  const stage = document.querySelector('.map-space');
  function fitBoard() {
    const scale = Math.min(stage.clientWidth / W, stage.clientHeight / H);
    $('canvas-wrap').style.width = Math.max(1, W * scale) + 'px';
    $('canvas-wrap').style.height = Math.max(1, H * scale) + 'px';
    resizeCanvas();
  }
  new ResizeObserver(fitBoard).observe(stage);
  window.addEventListener('resize', fitBoard);
  function drawPath(points, preview = false) {
    if (points.length < 2) return;
    ctx.save();
    ctx.beginPath();
    points.forEach((p, i) => {
      const x = (p.x + .5) * CELL, y = (p.y + .5) * CELL;
      if (!i) ctx.moveTo(x, y);
      else if (i === points.length - 1) ctx.lineTo(x, y);
      else {
        const next = points[i + 1];
        ctx.arcTo(x, y, (next.x + .5) * CELL, (next.y + .5) * CELL, 13);
      }
    });
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.lineWidth = 20; ctx.strokeStyle = preview ? '#98b57736' : '#f5b64d32'; ctx.stroke();
    ctx.setLineDash([12, 12]);
    ctx.lineDashOffset = reducedMotion.matches ? 0 : -game.time * 7;
    ctx.lineWidth = 6.3; ctx.strokeStyle = preview ? '#59784a' : '#cf742c'; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = preview ? '#90ad67' : '#f5a332'; ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 2; i < points.length - 1; i += 5) {
      const p = points[i], next = points[i + 1];
      ctx.save(); ctx.translate((p.x + .5) * CELL, (p.y + .5) * CELL);
      ctx.rotate(Math.atan2(next.y - p.y, next.x - p.x));
      ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(18, 0); ctx.lineTo(8, 9);
      ctx.lineWidth = 10; ctx.strokeStyle = '#fff1d7'; ctx.stroke();
      ctx.lineWidth = 6; ctx.strokeStyle = preview ? '#587b47' : '#db782a'; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  function rangeCircle(x, y, range, color, dashed = true) {
    if (!range) return;
    ctx.save(); ctx.beginPath(); ctx.arc((x + .5) * CELL, (y + .5) * CELL, range * CELL, 0, Math.PI * 2);
    ctx.fillStyle = color + '0c'; ctx.fill(); ctx.strokeStyle = color + '80'; ctx.lineWidth = 1.5; if (dashed) ctx.setLineDash([4, 5]); ctx.stroke(); ctx.restore();
  }
  function drawEffects() {
    for (const f of game.effects) {
      const p = 1 - f.life / f.maxLife; ctx.save(); ctx.globalAlpha = Math.min(1, (1 - p) * 1.5);
      if (f.type === 'bullet' || f.type === 'beam') {
        ctx.strokeStyle = f.type === 'beam' ? '#6d969a' : '#e5b850'; ctx.lineWidth = f.type === 'beam' ? 2.2 : 2; ctx.beginPath(); ctx.moveTo(f.x * CELL, f.y * CELL); ctx.lineTo(f.tx * CELL, f.ty * CELL); ctx.stroke();
        ctx.fillStyle = '#edc665'; ctx.beginPath(); ctx.arc(f.tx * CELL, f.ty * CELL, 3 * (1 - p), 0, Math.PI * 2); ctx.fill();
      } else if (f.type === 'blast' || f.type === 'pulse') {
        ctx.translate(f.x * CELL, f.y * CELL); const r = f.radius * CELL * Math.min(1, .3 + p * 1.7);
        ctx.fillStyle = f.type === 'pulse' ? '#a797c128' : '#d2a36538'; ctx.strokeStyle = f.type === 'pulse' ? '#a08cb0' : '#bb8c54'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (f.type === 'pulse') { ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(0, 0, r * .6, 0, Math.PI * 2); ctx.stroke(); }
        else for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .7, Math.sin(a) * r * .7); ctx.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05); ctx.stroke(); }
      } else if (f.type === 'pop') {
        ctx.translate(f.x * CELL, f.y * CELL); ctx.strokeStyle = '#a9956b'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * p * 20, Math.sin(a) * p * 20); ctx.lineTo(Math.cos(a) * (p * 20 + 4), Math.sin(a) * (p * 20 + 4)); ctx.stroke(); }
        ctx.font = 'bold 11px "Segoe UI"'; ctx.fillStyle = '#889361'; ctx.textAlign = 'center'; ctx.fillText('+' + f.reward, 0, -12 - p * 18);
      }
      ctx.restore();
    }
    for (const s of game.shots) {
      const p = s.time / s.duration, x = s.x + (s.tx - s.x) * p, y = s.y + (s.ty - s.y) * p;
      ctx.save(); ctx.translate(x * CELL, y * CELL - Math.sin(p * Math.PI) * 30); ctx.rotate(Math.atan2(s.ty - s.y, s.tx - s.x)); ctx.fillStyle = s.isSlow ? '#a79abc' : '#8c9471'; ctx.strokeStyle = '#546348'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, 0, s.isSlow ? 5 : 8, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (!s.isSlow) { ctx.fillStyle = '#dbb56b'; ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(-16, 0); ctx.lineTo(-8, 3); ctx.fill(); } ctx.restore();
    }
  }
  function draw(now) {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); ctx.clearRect(0, 0, W, H); ctx.drawImage(background, 0, 0, W, H);
    ctx.imageSmoothingQuality = 'medium';
    let path = showPath ? game.path() : null, previewPath = false;
    const selected = game.buildings.find(b => b.id === selectedId);
    if (selected && TYPES[selected.type].damage) rangeCircle(selected.x, selected.y, game.stats(selected).range, TYPES[selected.type].color);
    if (hover && selectedType && game.status !== 'over') {
      if (!hoverCheck || now - lastHover > 140) { hoverCheck = game.placement(selectedType, hover.x, hover.y); lastHover = now; }
      if (hoverCheck.ok && path && path.some(p => p.x === hover.x && p.y === hover.y)) {
        path = game.path(ENTRY.x, ENTRY.y, hoverCheck.field); previewPath = true;
      }
      const t = TYPES[selectedType]; if (t.range) rangeCircle(hover.x, hover.y, t.range, hoverCheck.ok ? t.color : '#b76f50');
      ctx.fillStyle = hoverCheck.ok ? '#91aa683d' : '#c4836650'; ctx.fillRect(hover.x * CELL + 1, hover.y * CELL + 1, CELL - 2, CELL - 2);
      ctx.strokeStyle = hoverCheck.ok ? '#789357' : '#b37755'; ctx.lineWidth = 2; ctx.strokeRect(hover.x * CELL + 2, hover.y * CELL + 2, CELL - 4, CELL - 4);
    } else if (hover) { ctx.fillStyle = '#82996b13'; ctx.fillRect(hover.x * CELL, hover.y * CELL, CELL, CELL); }
    if (path) drawPath(path, previewPath);
    Art.endpoint(ctx, ENTRY, 'entry', game.status === 'prep', CELL);
    Art.endpoint(ctx, EXIT, 'home', false, CELL);
    if (selected) {
      ctx.strokeStyle = '#728b58'; ctx.lineWidth = 2; const x = selected.x * CELL + 2, y = selected.y * CELL + 2, s = CELL - 4;
      for (const [px, py, dx, dy] of [[x, y, 1, 1], [x + s, y, -1, 1], [x, y + s, 1, -1], [x + s, y + s, -1, -1]]) { ctx.beginPath(); ctx.moveTo(px + dx * 10, py); ctx.lineTo(px, py); ctx.lineTo(px, py + dy * 10); ctx.stroke(); }
    }
    const entities = [...game.buildings.map(b => ({ y: b.y + .5, b })), ...game.enemies.map(e => ({ y: e.y, e }))].sort((a, b) => a.y - b.y);
    for (const entity of entities) { if (entity.b) Art.tower(ctx, entity.b, CELL, false, artTime, reducedMotion.matches); else Art.enemy(ctx, entity.e, CELL, game.time, reducedMotion.matches); }
    if (hover && selectedType && hoverCheck?.ok && game.status !== 'over') Art.tower(ctx, { ...hover, type: selectedType, level: 1, flash: 0 }, CELL, true);
    if (hover && selectedType && hoverCheck && !hoverCheck.ok) {
      ctx.save(); ctx.translate((hover.x + .5) * CELL, (hover.y + .5) * CELL);
      ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(10, 10); ctx.moveTo(-10, 10); ctx.lineTo(10, -10);
      ctx.lineCap = 'round'; ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = '#b44c34'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
    }
    if (selected && TYPES[selected.type].damage) {
      const preview=pointerDown && aiming===selected.id && hover && (hover.x!==selected.x || hover.y!==selected.y);
      const mark=preview ? hover : selected.focus;
      if (mark) {
        const x=(mark.x+.5)*CELL, y=(mark.y+.5)*CELL;
        ctx.save(); ctx.strokeStyle=game.canFocus(selected,mark)?'#286251':'#b44c34';
        ctx.lineWidth=3; ctx.setLineDash([7,5]); ctx.beginPath();
        ctx.moveTo((selected.x+.5)*CELL,(selected.y+.5)*CELL); ctx.lineTo(x,y); ctx.stroke();
        ctx.beginPath(); ctx.arc(x,y,CELL,0,Math.PI*2); ctx.stroke();
        ctx.setLineDash([]); ctx.beginPath(); ctx.arc(x,y,12,0,Math.PI*2);
        ctx.moveTo(x-19,y);ctx.lineTo(x+19,y);ctx.moveTo(x,y-19);ctx.lineTo(x,y+19);ctx.stroke();
        ctx.restore();
      }
    }
    drawEffects();
    if (keyboardCell && document.activeElement === canvas) { ctx.strokeStyle = '#aa8254'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(keyboardCell.x * CELL + 3, keyboardCell.y * CELL + 3, CELL - 6, CELL - 6); ctx.setLineDash([]); }
  }
  function processEvents() {
    for (const event of game.drainEvents()) {
      sound(event.type);
      if (event.type === 'wave' && !paused) {
        $('wave-banner-text').textContent = tr('waveNumber', { wave: pad(event.wave) })+(game.tactical?' · '+plus(game.formation(event.wave)):'');
        $('wave-banner').hidden = false;
        clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { $('wave-banner').hidden = true; }, 1600);
      }
      if (event.type === 'clear') {
        if (game.cleared > best) best = game.cleared;
        recordRun(false);
        undoHistory.length = 0;
        toast(game.autoWaves ? 'waveCleared' : 'waveReady', { wave: event.wave, bonus: event.bonus });
        saveBattle();
      }
      if (event.type === 'over') {
        const newBest = game.cleared >= best && game.cleared > 0; recordRun(true); paused = false;
        $('final-wave').textContent = game.cleared; $('final-kills').textContent = game.kills; $('final-best').textContent = best;
        gameOverWasBest = newBest;
        undoHistory.length = 0; saveBattle();
        $('final-message').textContent = tr(newBest ? 'newBest' : 'defeated', { wave: game.wave });
        $('final-message').classList.toggle('new-best', newBest); $('wave-banner').hidden = true; openDialog('gameover-dialog');
      }
    }
  }
  // Static plans and paused battles repaint only on input or resize.
  function requestFrame() {
    if (!raf && !document.hidden && !dialogs.some(d => d.open)) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    if (document.hidden || dialogs.some(d => d.open)) return;
    const dt = Math.min(Math.max(0, now - lastFrame) / 1000, .12); lastFrame = now;
    const phase = game.status;
    if (!paused && phase !== 'over') artTime += dt * speed;
    if (!paused && phase === 'wave') {
      undoHistory.length = 0;
      let remaining = dt * speed;
      while (remaining > 0.00001 && game.status === 'wave') { const step = Math.min(1 / 60, remaining); game.update(step); remaining -= step; }
    }
    processEvents();
    if (game.status === 'wave' && !paused && now - lastSaved > 2000) saveBattle(null, true);
    if (phase !== game.status || now - lastUI > 80) { updateUI(); lastUI = now; }
    draw(now);
    const movingPlan = game.status === 'prep' && !reducedMotion.matches && game.buildings.some(b => supportTypes.includes(b.type));
    if (!paused && (game.status === 'wave' || movingPlan)) requestFrame();
  }
  restoreBattle();
  if (game.cleared && !records.some(r => r.id === runId)) recordRun(false);
  applyLanguage(); fitBoard();
  if (restoredNotice) toast(restoredNotice, {}, restoredNotice === 'saveInvalid');
  requestFrame();
})();
