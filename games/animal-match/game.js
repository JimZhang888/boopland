(() => {
  'use strict';
  const extraText = {
    mat: ["翻野餐垫","Mats","マット","돗자리","Nappes","Decken","Manteles","Toalhas", "Đáy", "Mats", "Matt", "翻野餐墊", "Матс", "Mats"],
    ice: ["碎冰","Ice","氷","얼음","Glace","Eis","Hielo","Gelo", "Băng", "Buz", "Es", "碎冰", "Лед", "Ghiaccio"],
    crate: ["开木箱","Crates","木箱","나무 상자","Caisses","Kisten","Cajas","Caixas", "Hộp", "Sandıklar", "Karung", "開木箱", "Крат", "Casse"],
    spare: ["留两步得三星","Save 2 moves for ★★★","2手残して★★★","2회 남기면 ★★★","Gardez 2 coups pour ★★★","2 Züge übrig für ★★★","Guarda 2 pasos para ★★★","Poupe 2 jogadas para ★★★", "Giữ 2 bước cho ★★★", "2 hamle kaydet ★★★ için", "Simpan 2 gerakan untuk ★★★", "留兩步得三星", "Сохраните 2 хода за ★★★", "Salva 2 mosse per ★★★"],
    finish: ["结算","Finish","終了","결산","Finir","Ziel","Fin","Fim", "Hoàn tất", "Bitir", "Selesai", "結算", "Завершить", "Fine"],
    missions: ["首关按分数评星。之后达标得一星，完成任务得两星，再留两步得三星。消除垫上动物、敲冰两次、消木箱或邻格，或收集指定动物。点下方关号重开。","Level 1 uses score. Then hit the score, finish the task and save two moves for ★★★. Clear mats, hit ice twice, clear crates or neighbors, or collect one species. Pick a level to restart.","初回は点数。以降は目標点・任務・残り2手で各★。敷物を消す、氷に2回、箱か隣を消す、動物を集める。番号で再開。","첫 판은 점수제. 이후 목표 점수, 임무, 2회 남기기마다 별 하나. 돗자리 제거, 얼음 두 번, 상자나 옆칸 제거, 동물 모으기. 번호로 재시작.","Niveau 1 au score. Puis score, mission et 2 coups restants pour ★★★. Visez nappes, glace deux fois, caisses ou voisins, ou un animal. Numéro pour recommencer.","Erst Punkte. Danach Ziel, Aufgabe und 2 Restzüge für ★★★. Decken treffen, Eis zweimal, Kisten oder Nachbarn, Tiere sammeln. Nummer startet neu.","Primero puntos. Luego meta, misión y 2 turnos libres para ★★★. Limpia manteles, hielo dos veces, cajas o vecinos, o reúne animales. El número reinicia.","Primeiro pontos. Depois meta, missão e 2 jogadas sobrando para ★★★. Acerte toalhas, gelo duas vezes, caixas ou vizinhos, ou colete animais. O número reinicia.", "Tầng 1 sử dụng điểm số. Sau đó đánh số điểm, hoàn thành nhiệm vụ và lưu hai bước cho ★★★. Dọn dẹp thảm, đập băng hai lần, dọn dẹp hộp hay hàng xóm, hay thu thập một loài. Chọn một cấp độ để bắt đầu lại.", "1. seviye skor kullanır. Sonra puanı vurun, görevi tamamlayın ve ★★★ için iki hamle kaydedin. Halı temizleme, buzları iki kez vurma, sandıkları veya komşuları temizleme, ya da bir tür topla. Yeniden başlatmak için bir seviye seçin.", "Tingkat 1 menggunakan skor. Kemudian pukul skor, selesaikan tugas dan simpan dua gerakan untuk ★★★. Kosongkan karpet, pukul es dua kali, bersihkan kotak atau tetangga, atau kumpulkan satu spesies. Pilih tingkat untuk dimulai kembali.", "首關按分數評星。之後達標得一星，完成任務得兩星，再留兩步得三星。消除墊上動物、敲冰兩次、消木箱或鄰格，或收集指定動物。點下方關號重開。", "Уровень 1 использует балл. Затем ударить счет, закончить задачу и сохранить два хода для ★★★. Очистите мат, ударите лед дважды, очистите ящики или соседей или соберите один вид. Выберите уровень, чтобы перезагрузить.", "Livello 1 utilizza punteggio. Poi ha colpito il punteggio, finire il compito e salvare due mosse per ★★★. Cancella i tappeti, colpisci il ghiaccio due volte, cancella le casse o i vicini, o raccogli una specie. Scegli un livello per riavviare."],
    specials: ["第 3 关起，四连留下 ↔ 或 ↕，再次消除清整线。T/L 形留下 ✹ 炸九格。五连留下彩虹 ★，交换消同类。","From level 3, match 4 for a line, T/L for a 3×3 blast. Match again to fire. Swap a five-match ★ to clear a species.","第3面から、4個で一列、T/Lで周囲を消す印。再度そろえて発動。5個の★は交換した種類を消します。","3단계부터 4개는 줄, T/L은 3×3. 다시 맞춰 발동. 5개 ★와 바꾼 동물은 모두 제거.","Dès le niveau 3, 4 en ligne, T/L pour 3×3. Réalignez pour activer. Échangez l’étoile de 5 pour effacer une espèce.","Ab Level 3, 4 für eine Linie, T/L für 3×3. Erneut kombinieren zum Auslösen. 5 gibt ★ zum Tauschen für eine Tierart.","Desde el nivel 3, 4 da línea, T/L área 3×3. Combina de nuevo. Con 5, cambia ★ para borrar una especie.","A partir da fase 3, 4 dá uma linha, T/L área 3×3. Combine de novo. Com 5, troque ★ para eliminar uma espécie.", "Từ cấp độ 3, kết hợp 4 cho một đường, T/L cho một vụ nổ 3×3. Đánh lại để bắn. Thay đổi một 5-match ★ để loại bỏ một loài.", "3. seviyeden, çizgi için 4'e eşle, 3x3 patlaması için T/L. Ateş etmeye devam et. Bir tür temizlemek için beş maçlık bir ★ değiştirin.", "Dari level 3, match 4 untuk garis, T/L untuk ledakan 3×3. Match lagi untuk menembak. Swap lima-match ★ untuk menghilangkan spesies.", "第 3 關起，四連留下 ↔ 或 ↕，再次消除清整線。T/L 形留下 ✹ 炸九格。五連留下彩虹 ★，交換消同類。", "С уровня 3, матч 4 для линии, T/L для 3 × 3 взрыва. Снова зажигайте. Обменяйте пяти-матч ★, чтобы очистить вид.", "Dal livello 3, match 4 per una linea, T / L per un 3 × 3 esplosione. Partita di nuovo al fuoco. Scambia un ★ a cinque partite per cancellare una specie."]
  };
  BooplandI18n.register('animal-matchPlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('animal-matchPlus.' + key, args);

  const E = AnimalMatch, A = AnimalArt, I = BooplandI18n;
  const $ = id => document.getElementById(id);
  const animalKeys = ['fox', 'cat', 'rabbit', 'frog', 'chick', 'bear'];
  const t = (key, values) => I.t(`animalMatch.${key}`, values);
  const format = value => value.toLocaleString(I.language);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const read = (key, fallback) => { try { return (window.BooplandFeed?.storage ?? localStorage).getItem(key) ?? fallback; } catch { return fallback; } };
  const save = (key, value) => { try { (window.BooplandFeed?.storage ?? localStorage).setItem(key, String(value)); } catch { /* Play without persistence. */ } };
  let board = [], score = 0, remaining = 26, shuffles = 2, level = 1;
  let mission=E.picnic(1), secured=0;
  const badges={row:'↔',column:'↕',blast:'✹',rainbow:'★'};
  const albumKey='boopland-picnic-stars';
  const album=Array.from({length:16},(_,i)=>Math.min(3,Math.max(0,parseInt(read(albumKey,'')[i])||0)));
  const target=()=>Math.min(10800,E.target(level));
  const missionLabel=()=>level===1?t('boardNote'):(mission.type==='collect'?t(animalKeys[mission.animal]):plus(mission.type))+' · '+E.left(mission);
  function earnedStars(){
    if(level===1)return E.stars(score,target());
    if(score<target())return 0;
    return Math.max(secured,E.left(mission)?1:remaining>=2?3:2);
  }
  function remember(){
    secured=earnedStars();
    if(level<=album.length&&secured>album[level-1]){
      album[level-1]=secured;save(albumKey,album.join(''));
    }
  }
  let selected = null, focused = 0, busy = false, ended = false, serial = 0, round = 0;
  let best = Math.max(0, Number(read('boopland-animal-match-best', 0)) || 0);
  let sound = read('boopland-animal-match-sound', 'false') === 'true';
  let audio = null, pointer = null, suppressClick = 0, dialogMode = '', returnFocus = null;
  let statusKey = 'ready', statusValues = {}, hintTimer = null;
  const nodes = new Map();
  const makeTile = (type = Math.floor(Math.random() * E.TYPES)) => ({ id: ++serial, type });
  const delay = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? Math.min(ms, 20) : ms));

  function setStatus(key, values = {}) {
    statusKey = key; statusValues = values;
    $('status').textContent = t(key, values);
  }
  function clearHints() {
    clearTimeout(hintTimer);
    nodes.forEach(node => node.classList.remove('hinted'));
  }
  function setBusy(value) {
    busy = value;
    $('board').setAttribute('aria-busy', String(value));
    $('hint').disabled = value || ended;
    $('picnic').disabled=value;
    $('shuffle').disabled = value || ended || shuffles <= 0;
  }
  function updateStats() {
    const goal=target(),earned=earnedStars();
    $('picnic').textContent=(earned?'✓ '+plus('finish')+' · ':'')+missionLabel();
    $('picnic').classList.toggle('ready',!!earned);
    $('picnic').disabled=busy;
    $('score').textContent = format(score); $('best').textContent = format(best);
    $('moves').textContent = remaining; $('target').textContent = format(goal);
    $('level').textContent = t('level', { level: String(level).padStart(2, '0') });
    $('shuffle-count').textContent = shuffles;
    $('progress-fill').style.width = `${Math.min(100, score / goal * 100)}%`;
    $('progress').setAttribute('aria-valuemax', goal);
    $('progress').setAttribute('aria-valuenow', Math.min(goal, score));
    [...$('stars').children].forEach((star, i) => star.classList.toggle('earned', i < earned));
    const next = earned === 0 ? goal : earned === 1 ? Math.ceil(goal * 1.4) : Math.ceil(goal * 1.8);
    $('goal-note').textContent = earned === 3 ? t('allStars') : t(earned ? 'nextStar' : 'targetLeft', { points: format(next - score) });
    if(level>1&&earned)$('goal-note').textContent=earned===3?t('allStars'):earned===2?plus('spare'):missionLabel();
    document.querySelector('.moves-card').classList.toggle('low', remaining <= 5);
    $('sound').setAttribute('aria-pressed', String(sound));
    $('sound').setAttribute('aria-label', t(sound ? 'soundOff' : 'soundOn'));
    $('sound').setAttribute('data-i18n-label', sound ? 'soundOff' : 'soundOn');
  }
  function place(node, index, row) {
    node.style.transform = `translate(${index % 8 * 100}%, ${(row ?? Math.floor(index / 8)) * 100}%)`;
  }
  function render(entering = []) {
    const newRows = new Map(entering.map(item => [item.tile.id, item.fromRow]));
    const liveIds = new Set(board.filter(Boolean).map(tile => tile.id));
    for (const [id, node] of nodes) if (!liveIds.has(id)) { node.remove(); nodes.delete(id); }
    board.forEach((tile, index) => {
      if (!tile) return;
      let node = nodes.get(tile.id);
      if (!node) {
        node = document.createElement('button'); node.type = 'button'; node.className = 'tile';
        node.innerHTML = `<span class="animal">${A.portrait(tile.type)}</span>`;
        node.style.setProperty('--tilt', `${(tile.id % 5 - 2) * 1.2}deg`);
        node.dataset.id = tile.id; nodes.set(tile.id, node); $('board').append(node);
        if (newRows.has(tile.id)) { node.style.transition = 'none'; place(node, index, newRows.get(tile.id)); }
      }
      node.dataset.index = index;
      const mark=mission.marks[index];
      if(mark)node.dataset.cover=mission.type;else delete node.dataset.cover;
      if(mark&&['ice','crate'].includes(mission.type))node.dataset.layer=mark;else delete node.dataset.layer;
      if(tile.special)node.dataset.power=badges[tile.special];else delete node.dataset.power;
      node.setAttribute('aria-label', t('tile', { row: Math.floor(index / 8) + 1, col: index % 8 + 1, animal: t(animalKeys[tile.type]) }));
      if(mark||tile.special)node.setAttribute('aria-label',node.getAttribute('aria-label')+' '+(mark?plus(mission.type)+' '+mark:'')+' '+(badges[tile.special]||''));
      node.setAttribute('aria-pressed', String(selected === index));
      node.tabIndex = index === focused ? 0 : -1;
      node.classList.toggle('selected', selected === index);
      if (!newRows.has(tile.id)) place(node, index);
    });
    if (entering.length) {
      void $('board').offsetWidth;
      entering.forEach(({ tile, index }) => { const node = nodes.get(tile.id); node.style.transition = ''; place(node, index); });
    }
  }
  function focusCell(index) {
    focused = Math.max(0, Math.min(63, index));
    nodes.forEach(node => { node.tabIndex = Number(node.dataset.index) === focused ? 0 : -1; });
    nodes.get(board[focused]?.id)?.focus({ preventScroll: true });
  }
  function tone(chain = 1, invalid = false) {
    if (!sound || document.hidden) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const start = audio.currentTime;
      const frequencies = invalid ? [220, 196] : [523.25, 659.25, 783.99].map(f => f * Math.pow(1.12, Math.min(chain - 1, 5)));
      frequencies.forEach((f, i) => {
        const oscillator = audio.createOscillator(), gain = audio.createGain();
        oscillator.type = 'sine'; oscillator.frequency.value = f;
        gain.gain.setValueAtTime(0, start + i * .045);
        gain.gain.linearRampToValueAtTime(.055, start + i * .045 + .015);
        gain.gain.exponentialRampToValueAtTime(.001, start + i * .045 + .19);
        oscillator.connect(gain); gain.connect(audio.destination);
        oscillator.start(start + i * .045); oscillator.stop(start + i * .045 + .21);
      });
    } catch { /* Audio is optional. */ }
  }
  function celebrate(indices, points, chain) {
    if (reduced.matches) return;
    const fragment = document.createDocumentFragment();
    indices.slice(0, 20).forEach(index => {
      for (let n = 0; n < 4; n++) {
        const particle = document.createElement('i'); particle.className = 'particle';
        const angle = n * Math.PI / 2 + Math.random();
        particle.style.cssText = `--x:${(index % 8 + .5) * 12.5}%;--y:${(Math.floor(index / 8) + .5) * 12.5}%;--dx:${Math.cos(angle) * 30}px;--dy:${Math.sin(angle) * 30}px;--color:${A.colors[board[index].type]}`;
        fragment.append(particle); setTimeout(() => particle.remove(), 650);
      }
    });
    const label = document.createElement('div'); label.className = 'floating-score';
    label.textContent = chain > 1 ? `${t('chain', { chain })}  +${format(points)}` : `+${format(points)}`;
    fragment.append(label); $('effects').append(fragment); setTimeout(() => label.remove(), 900);
  }
  async function attemptSwap(a, b) {
    if (busy || ended || $('dialog').open || !E.adjacent(a, b)) return;
    clearHints(); selected = null; setBusy(true);
    const currentRound = round, previous = board.slice(), valid = E.validSwap(board, a, b);
    board = E.swapped(board, a, b); render();
    await delay(230); if (currentRound !== round) return;
    if (!valid) {
      board = previous; render();
      [a, b].forEach(i => nodes.get(board[i].id).classList.add('invalid'));
      tone(1, true); setStatus('invalid');
      await delay(260); if (currentRound !== round) return;
      nodes.forEach(node => node.classList.remove('invalid')); setBusy(false); return;
    }
    remaining--; updateStats();
    let chain = 0, total = 0, count = 0, found;
    for(;;){
      const effect=E.wave(board,chain?[]:[a,b]);
      found=effect.hits;
      if(!found.length)break;
      mission=E.advanceGoal(mission,board,found);
      chain++; count += found.length;
      const points = E.points(found.length, chain); total += points;
      found.forEach(index => nodes.get(board[index].id).classList.add('removing'));
      celebrate(found, points, chain); tone(chain);
      score += points;remember();
      if (score > best) { best = score; save('boopland-animal-match-best', best); }
      updateStats();
      await delay(290); if (currentRound !== round) return;
      found.forEach(index => { board[index] = null; });
      if(level>=3&&effect.prize){
        const {index,type,special}=effect.prize;
        board[index]={...makeTile(type),special};
      }
      const dropped = E.collapse(board, () => makeTile());
      board = dropped.board; render(dropped.entering);
      await delay(270); if (currentRound !== round) return;
    }
    setStatus(chain > 1 ? 'combo' : 'cleared', { count, chain, points: format(total) });
    if (remaining === 0) {
      ended = true; setBusy(false); updateStats();
      if (!$('dialog').open) showDialog('result');
      return;
    }
    if (!E.moves(board).length) await mix(true, currentRound);
    if (currentRound !== round) return;
    setBusy(false);
    // Keep keyboard navigation usable if the previously focused animal disappeared.
    if (document.activeElement === document.body) focusCell(focused);
  }
  function choose(index) {
    if (busy || ended || $('dialog').open || !board[index]) return;
    clearHints(); focused = index;
    if (selected === index) { selected = null; render(); setStatus('ready'); return; }
    if (selected !== null && E.adjacent(selected, index)) { attemptSwap(selected, index); return; }
    selected = index; render(); setStatus('selected');
  }
  async function mix(automatic = false, currentRound = round) {
    if (!automatic && (busy || ended || shuffles <= 0 || $('dialog').open)) return;
    clearHints(); selected = null; setBusy(true);
    if (!automatic) shuffles--;
    board = E.shuffle(board) || E.create().map(type => makeTile(type));
    render(); updateStats(); setStatus(automatic ? 'autoShuffle' : 'shuffled');
    await delay(320); if (currentRound !== round) return;
    setBusy(false);
  }
  function newRound(nextLevel = level) {
    mission=E.picnic(nextLevel);secured=0;
    round++; clearHints(); level = nextLevel; score = 0; remaining = 26; shuffles = 2;
    selected = null; focused = 0; ended = false; pointer = null;
    board = E.create().map(type => makeTile(type));
    $('effects').replaceChildren(); render(); updateStats(); setStatus('ready'); setBusy(false);
  }
  function renderDialog() {
    const mode = dialogMode;
    $('mission-help').textContent=plus('missions');
    $('special-help').textContent=plus('specials');
    $('chapter-picks').hidden=mode!=='help';
    $('chapter-picks').replaceChildren();
    if(mode==='help'){
      album.forEach((stars,i)=>{
        const b=document.createElement('button'),m=E.picnic(i+1);
        b.textContent=(i+1)+' '+(i===0?'✿':m.type==='collect'?t(animalKeys[m.animal]):plus(m.type))+' '+'★'.repeat(stars);
        b.dataset.picnic=i+1;
        b.onclick=()=>{ $('dialog').close();newRound(i+1); };
        $('chapter-picks').append(b);
      });
    }
    $('dialog-art').innerHTML = mode === 'result' ? A.portrait(0) + A.portrait(2) + A.portrait(4) : A.portrait(mode === 'help' ? 3 : 5);
    $('friend-list').hidden = mode !== 'help';
    $('dialog-art').hidden = mode === 'help';
    $('rules').hidden = mode !== 'help'; $('result-stars').hidden = mode !== 'result';
    $('dialog-secondary').hidden = mode === 'help';
    if (mode === 'help') {
      $('dialog-title').textContent = t('helpTitle'); $('dialog-description').textContent = t('helpDesc');
      $('dialog-primary').textContent = t('gotIt');
    } else if (mode === 'restart') {
      $('dialog-title').textContent = t('restartTitle'); $('dialog-description').textContent = t('restartDesc');
      $('dialog-primary').textContent = t('restartConfirm'); $('dialog-secondary').textContent = t('continue');
    } else {
      const stars = earnedStars();
      $('dialog-title').textContent = t(stars ? 'winTitle' : 'loseTitle');
      $('dialog-description').textContent = t(stars ? 'winDesc' : 'loseDesc', { level, score: format(score), target: format(target()) });
      if(level>1)$('dialog-description').textContent+=' · '+missionLabel();
      $('result-stars').innerHTML = Array.from({ length: 3 }, (_, i) => `<span class="${i < stars ? '' : 'empty'}">✦</span>`).join('');
      $('dialog-primary').textContent = t(stars ? 'next' : 'again');
      $('dialog-secondary').hidden = !stars; $('dialog-secondary').textContent = t('again');
    }
  }
  function showDialog(mode) {
    returnFocus = document.activeElement;
    dialogMode = mode; renderDialog(); $('dialog').showModal(); $('dialog-primary').focus();
  }
  function closeDialog() {
    const previous = dialogMode; $('dialog').close();
    if (ended && previous !== 'result') { showDialog('result'); return; }
    returnFocus?.focus?.({ preventScroll: true });
    if (ended) setStatus('finished');
  }
  function localize() {
    document.title = t('pageTitle');
    $('friend-list').innerHTML = animalKeys.map((key, i) => `<div class="friend">${A.portrait(i)}<span>${t(key)}</span></div>`).join('');
    updateStats(); render(); setStatus(statusKey, statusValues); if ($('dialog').open) renderDialog();
  }
  function resize() {
    const rect = $('board-slot').getBoundingClientRect(), style = getComputedStyle($('board-slot'));
    const width = rect.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = rect.height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    $('board-frame').style.setProperty('--board-size', `${Math.max(1, Math.floor(Math.min(width, height)))}px`);
  }

  $('board').addEventListener('click', event => {
    if (performance.now() < suppressClick) return;
    const node = event.target.closest('.tile'); if (node) choose(Number(node.dataset.index));
  });
  $('board').addEventListener('pointerdown', event => {
    if (busy || ended || !event.isPrimary || event.button !== 0) return;
    const node = event.target.closest('.tile'); if (!node) return;
    pointer = { id: event.pointerId, index: Number(node.dataset.index), x: event.clientX, y: event.clientY };
    // Capture to the pressed button so taps still synthesize a button click.
    node.setPointerCapture?.(event.pointerId);
  });
  $('board').addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const { x, y, index } = pointer; pointer = null;
    const dx = event.clientX - x, dy = event.clientY - y;
    const threshold = Math.max(10, $('board').clientWidth / 8 * .27);
    if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return;
    suppressClick = performance.now() + 350;
    const next = index + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * 8);
    if (E.adjacent(index, next)) attemptSwap(index, next);
  });
  $('board').addEventListener('pointercancel', () => { pointer = null; });
  $('board').addEventListener('keydown', event => {
    const node = event.target.closest('.tile'); if (!node || busy || ended) return;
    const index = Number(node.dataset.index), row = Math.floor(index / 8), col = index % 8;
    const destinations = { ArrowLeft: row * 8 + Math.max(0, col - 1), ArrowRight: row * 8 + Math.min(7, col + 1), ArrowUp: Math.max(0, row - 1) * 8 + col, ArrowDown: Math.min(7, row + 1) * 8 + col };
    if (event.key in destinations) { event.preventDefault(); focusCell(destinations[event.key]); }
    if (event.key === 'Escape') { selected = null; clearHints(); render(); setStatus('ready'); }
  });
  $('hint').addEventListener('click', () => {
    if (busy || ended) return;
    clearHints(); selected = null; render();
    const options = E.moves(board); if (!options.length) { mix(true); return; }
    // Compare only guaranteed clears. Refills are random and never sampled here.
    const { pair, count } = E.suggest(board,mission,level>=3);
    pair.forEach(index => nodes.get(board[index].id).classList.add('hinted'));
    setStatus('hintStatus', { points: format(E.points(count, 1)) }); hintTimer = setTimeout(clearHints, 4500);
  });
  $('shuffle').addEventListener('click', () => mix());
  $('restart').addEventListener('click', () => showDialog('restart'));
  $('picnic').onclick=()=>{
    if(busy)return;
    if(!earnedStars()){showDialog('help');return;}
    remember();showDialog('result');
  };
  $('help').addEventListener('click', () => showDialog('help'));
  $('sound').addEventListener('click', () => { sound = !sound; save('boopland-animal-match-sound', sound); updateStats(); if (sound) tone(); else audio?.suspend().catch(() => {}); });
  $('dialog-close').addEventListener('click', closeDialog);
  $('dialog').addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
  $('dialog-primary').addEventListener('click', () => {
    if (dialogMode === 'help') { closeDialog(); return; }
    const nextLevel = dialogMode === 'result' && earnedStars() ? level + 1 : level;
    $('dialog').close(); newRound(nextLevel); $('hint').focus({ preventScroll: true });
  });
  $('dialog-secondary').addEventListener('click', () => {
    if (dialogMode === 'restart') { closeDialog(); return; }
    $('dialog').close(); newRound(level);
  });
  document.addEventListener('visibilitychange', () => { pointer = null; if (document.hidden) audio?.suspend().catch(() => {}); });
  window.addEventListener('pagehide', () => { pointer = null; audio?.suspend().catch(() => {}); });
  window.addEventListener('boopland:languagechange', localize);
  new ResizeObserver(resize).observe($('board-slot'));
  newRound((window.BooplandFeed?.pick(album.length) ?? 0) + 1); localize(); resize();
})();
