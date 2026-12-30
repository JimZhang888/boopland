(() => {
  'use strict';
  const extraText = {
    forecast: ["首轮消除 {n} 格","First clear ×{n}","初回 {n} マス","첫 제거 {n}칸","Premier coup ×{n}","Erste Welle ×{n}","Primera ola ×{n}","Primeira onda ×{n}","Đợt đầu ×{n}","İlk dalga ×{n}","Gelombang awal ×{n}","首輪消除 {n} 格","Сразу уйдёт {n}","Prima ondata ×{n}"],
    partner: ["拖住预看第一轮，退回原格取消。相邻的两块特技砖可以直接交换，在各自落点发动。","Drag to preview the first clear. Return to cancel. Swap two adjacent specials to trigger both where they land.","ドラッグ中に最初に消えるマスを確認。元に戻すと中止。隣の特殊ピース同士を入れ替えると移動先で両方発動。","끌어서 첫 제거를 확인하고 제자리로 돌아와 취소하세요. 인접한 특수 블록끼리 바꾸면 새 위치에서 둘 다 발동해요.","Faites glisser pour voir la première vague. Revenez pour annuler. Échangez deux pièces spéciales voisines pour les activer à leur arrivée.","Ziehe für die Vorschau der ersten Welle. Zurückziehen bricht ab. Tausche benachbarte Spezialsteine, um beide am Ziel auszulösen.","Arrastra para ver la primera ola. Vuelve para cancelar. Intercambia dos especiales vecinos y activa ambos donde caigan.","Arraste para prever a primeira onda. Volte para cancelar. Troque duas peças especiais vizinhas para ativá-las no destino.","Kéo để xem đợt đầu, trở lại để hủy. Đổi hai ô đặc biệt kề nhau để kích hoạt cả hai ở ô mới.","İlk dalgayı görmek için sürükle. İptal için geri dön. İki komşu özel taşı değiştirip ikisini yeni yerlerinde çalıştır.","Seret untuk melihat gelombang awal. Kembalikan untuk batal. Tukar dua keping khusus yang bersebelahan untuk mengaktifkan keduanya di posisi baru.","拖住預看第一輪，退回原格取消。相鄰的兩塊特技磚可直接交換，在各自落點發動。","Потяните для прогноза первой волны. Верните для отмены. Поменяйте местами две соседние особые фишки, чтобы обе сработали на новых местах.","Trascina per vedere la prima ondata. Torna indietro per annullare. Scambia due tessere speciali adiacenti per attivarle nelle nuove posizioni."],
    mat: ["翻野餐垫","Mats","マット","돗자리","Nappes","Decken","Manteles","Toalhas","Thảm","Örtüler","Tikar","翻野餐墊","Коврики","Teli"],
    ice: ["碎冰","Ice","氷","얼음","Glace","Eis","Hielo","Gelo", "Băng", "Buz", "Es", "碎冰", "Лед", "Ghiaccio"],
    crate: ["开木箱","Crates","木箱","나무 상자","Caisses","Kisten","Cajas","Caixas","Thùng gỗ","Sandıklar","Peti kayu","開木箱","Ящики","Casse"],
    spare: ["留两步得三星","Save 2 moves for ★★★","2手残して★★★","2회 남기면 ★★★","Gardez 2 coups pour ★★★","2 Züge übrig für ★★★","Guarda 2 pasos para ★★★","Poupe 2 jogadas para ★★★","Chừa 2 lượt để được ★★★","★★★ için 2 hamle bırak","Sisakan 2 langkah untuk ★★★","留兩步得三星","Для ★★★ оставьте 2 хода","Tieni 2 mosse per ★★★"],
    finish: ["结算","Finish","終了","결산","Finir","Ziel","Fin","Fim", "Hoàn tất", "Bitir", "Selesai", "結算", "Завершить", "Fine"],
    missions: ["从第 2 关起，达标得一星。再完成任务得两星，此时若还剩至少两步就得三星。消除垫上动物、敲冰两次、消木箱或邻格，或收集指定动物。点下方关号重开。","From level 2, reach the score for ★, also finish the task for ★★, and have at least 2 moves left then for ★★★. Match on mats, hit ice twice, clear crates or adjacent cells, or collect one species. Pick a level below to restart.","第2面以降は目標点で★。さらに任務達成で★★、その時点で残り2手以上なら★★★。マット上、氷に2回、木箱か隣を消す、動物を集める。下の番号で再開。","2단계부터 목표 점수로 별 하나, 임무까지 마치면 둘, 그때 2회 이상 남으면 셋이에요. 돗자리 위 동물, 얼음 두 번, 상자나 옆 칸을 지우거나 지정 동물을 모으세요. 아래 번호로 다시 시작해요.","Dès le niveau 2, le score donne ★, la mission en plus ★★, avec au moins 2 coups restants ★★★. Visez les nappes, la glace deux fois, les caisses ou leurs voisines, ou rassemblez un animal. Touchez un numéro pour recommencer.","Ab Runde 2 bringt das Punkteziel ★, mit Aufgabe ★★, mit mindestens 2 Zügen übrig ★★★. Triff Decken, Eis zweimal, Kisten oder Nachbarfelder oder sammle eine Tierart. Nummer unten startet neu.","Desde el nivel 2, alcanza la meta para ★, cumple además la misión para ★★ y deja al menos 2 movimientos para ★★★. Limpia manteles, golpea hielo dos veces, despeja cajas o casillas vecinas o reúne animales. Toca un número para reiniciar.","A partir da fase 2, atinja a meta para ★, cumpra também a missão para ★★ e deixe ao menos 2 jogadas para ★★★. Acerte toalhas, gelo duas vezes, caixas ou casas vizinhas ou reúna animais. Toque num número para reiniciar.","Từ màn 2, đạt mục tiêu được 1 sao, làm xong cả nhiệm vụ được 2 sao, nếu lúc đó còn ít nhất 2 lượt thì được 3 sao. Xóa thú trên thảm, đập băng hai lần, xóa ô có thùng hoặc ô kề, hay thu thập thú. Chọn số màn bên dưới để chơi lại.","2. bölümden itibaren hedef puan için 1, görev de tamamlanınca 2, o anda en az 2 hamle kalmışsa 3 yıldız alırsın. Örtüdeki hayvanları eşleştir, buza iki kez vur, sandık veya komşu kareyi temizle ya da bir türü topla. Yeniden başlamak için alttan bölüm seç.","Mulai level 2, capai target skor untuk 1 bintang. Selesaikan juga misi untuk 2 bintang, atau 3 jika masih tersisa minimal 2 langkah. Hapus hewan di tikar, pecahkan es dua kali, hapus petak peti atau petak di sebelahnya, atau kumpulkan satu jenis hewan. Pilih nomor di bawah untuk mengulang.","從第 2 關起，達標得一星。再完成任務得兩星，此時若還剩至少兩步就得三星。消除墊上動物、敲冰兩次、消木箱或鄰格，或收集指定動物。點下方關號重開。","Со второго уровня цель даёт ★, вместе с заданием ★★, а если в этот момент осталось хотя бы 2 хода, то ★★★. Убирайте зверят на ковриках, разбивайте лёд за два удара, убирайте ящики или соседние клетки либо собирайте один вид зверят. Нажмите номер внизу для перезапуска.","Dal livello 2, raggiungi l’obiettivo per ★, completa anche la missione per ★★ e conserva almeno 2 mosse per ★★★. Elimina animali sui teli, colpisci il ghiaccio due volte, libera casse o caselle vicine oppure raccogli una specie. Tocca un numero per ricominciare."],
    specials: ["第 3 关起，四连留下 ↔ 或 ↕，再次消除清整线。T/L 形留下 ✹ 炸九格。五连留下彩虹 ★，交换消同类。","From level 3, match 4 for a line, T/L for a 3×3 blast. Match again to fire. Swap a five-match ★ to clear a species.","第3面から、4個で一列、T/Lで周囲を消す印。再度そろえて発動。5個の★は交換した種類を消します。","3단계부터 4개는 줄, T/L은 3×3. 다시 맞춰 발동. 5개 ★와 바꾼 동물은 모두 제거.","Dès le niveau 3, 4 en ligne, T/L pour 3×3. Réalignez pour activer. Échangez l’étoile de 5 pour effacer une espèce.","Ab Level 3, 4 für eine Linie, T/L für 3×3. Erneut kombinieren zum Auslösen. 5 gibt ★ zum Tauschen für eine Tierart.","Desde el nivel 3, 4 da línea, T/L área 3×3. Combina de nuevo. Con 5, cambia ★ para borrar una especie.","A partir da fase 3, 4 dá uma linha, T/L área 3×3. Combine de novo. Com 5, troque ★ para eliminar uma espécie.","Từ màn 3, ghép 4 bạn để tạo ↔ hoặc ↕, ghép hình T/L để tạo ✹. Ghép lại để xóa cả hàng, cột hoặc vùng 3×3. Ghép 5 bạn tạo ★, đổi chỗ với một bạn để xóa cả loài đó.","3. bölümden itibaren dörtlü eşleşme ↔ veya ↕, T/L şekli ✹ verir. Tekrar eşleştirerek bir satır, sütun veya 3×3 alanı temizle. Beşli eşleşmeden gelen ★ ile takas ettiğin hayvanın türü silinir.","Mulai level 3, deret 4 menghasilkan ↔ atau ↕, bentuk T/L menghasilkan ✹. Cocokkan lagi untuk menghapus sebaris, sekolom, atau area 3×3. Deret 5 memberi ★. Tukar ★ dengan hewan untuk menghapus semua hewan sejenis.","第 3 關起，四連留下 ↔ 或 ↕，再次消除清整線。T/L 形留下 ✹ 炸九格。五連留下彩虹 ★，交換消同類。","С уровня 3 ряд из четырёх даёт ↔ или ↕, фигура Т или Г даёт ✹. Соберите их снова, чтобы убрать строку, столбец или квадрат 3×3. Пять в ряд дают ★. Поменяйте её со зверьком, чтобы убрать весь его вид.","Dal livello 3, una fila di 4 crea ↔ o ↕, una T o L crea ✹. Abbinali di nuovo per liberare una riga, colonna o area 3×3. Una fila di 5 crea ★. Scambiala con un animale per eliminarne tutta la specie."]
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
  const read = (key, fallback) => { try { return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key) ?? fallback; } catch { return fallback; } };
  const save = (key, value) => { try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key, String(value)); } catch { /* Play without persistence. */ } };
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
  let audio = null, pointer = null, swipeId = null, dialogMode = '', returnFocus = null;
  let statusKey = 'ready', statusValues = {}, hintTimer = null;
  const nodes = new Map();
  const makeTile = (type = Math.floor(Math.random() * E.TYPES)) => ({ id: ++serial, type });
  const delay = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? Math.min(ms, 20) : ms));

  function setStatus(key, values = {}) {
    statusKey = key; statusValues = values;
    $('status').textContent = t(key, values);
  }
  let forecastPair = '';
  function clearForecast() {
    if (!forecastPair) return;
    forecastPair = '';
    nodes.forEach(node => node.classList.remove('forecast','destination','prize'));
    $('status').textContent = t(statusKey,statusValues);
  }
  function preview(a, b) {
    if (forecastPair === a + ':' + b) return;
    clearForecast();
    if (busy || ended || !E.adjacent(a,b)) return;
    forecastPair = a + ':' + b;
    const effect = E.preview(board,a,b);
    const mark = (index, cls) => nodes.get(board[index].id).classList.add(cls);
    mark(a,'destination'); mark(b,'destination');
    if (!effect) {
      $('status').textContent = t('invalid');
      return;
    }
    effect.hits.forEach(i => mark(i,'forecast'));
    let label = plus('forecast',{n:effect.hits.length});
    if (level >= 3 && effect.prize) {
      mark(effect.prize.index,'prize');
      label += ' · ' + badges[effect.prize.special];
    }
    $('status').textContent = label;
  }
  function clearHints() {
    clearForecast();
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
    $('score').classList.toggle('long', score >= 10000);
    $('score').classList.toggle('very-long', score >= 100000);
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
    // Keep a single running score for the whole cascade, matching the final status.
    $('effects').querySelector('.floating-score')?.remove();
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
      celebrate(found, total, chain); tone(chain);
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
    $('special-help').textContent=plus('specials')+' '+plus('partner');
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
    pointer = null; clearForecast();
    returnFocus = document.activeElement;
    dialogMode = mode; renderDialog();
    const dialog = $('dialog');
    dialog.showModal();
    dialog.scrollTop = 0;
    $(mode === 'help' ? 'dialog-close' : 'dialog-primary').focus({ preventScroll: true });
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
    clearForecast(); updateStats(); render(); setStatus(statusKey, statusValues); if ($('dialog').open) renderDialog();
  }
  function resize() {
    const rect = $('board-slot').getBoundingClientRect(), style = getComputedStyle($('board-slot'));
    const width = rect.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = rect.height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    $('board-frame').style.setProperty('--board-size', `${Math.max(1, Math.floor(Math.min(width, height)))}px`);
  }

  $('board').addEventListener('click', event => {
    // Match the swipe, even when a busy browser delivers its click late.
    if (event.detail && swipeId !== null && (!event.pointerId || event.pointerId === swipeId || event.sourceCapabilities?.firesTouchEvents)) {
      swipeId = null;
      event.preventDefault();
      return;
    }
    const node = event.target.closest('.tile'); if (node) choose(Number(node.dataset.index));
  });
  $('board').addEventListener('pointerdown', event => {
    if (busy || ended || !event.isPrimary || event.button !== 0) return;
    const node = event.target.closest('.tile'); if (!node) return;
    swipeId = null;
    pointer = { id: event.pointerId, index: Number(node.dataset.index), x: event.clientX, y: event.clientY };
    // Capture to the pressed button so taps still synthesize a button click.
    node.setPointerCapture?.(event.pointerId);
  });
  function swipeTarget(event) {
    const { index, x, y } = pointer, dx = event.clientX - x, dy = event.clientY - y;
    const threshold = Math.max(10, $('board').clientWidth / 8 * .27);
    if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return null;
    return index + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * 8);
  }
  $('board').addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const next = swipeTarget(event);
    if (next === null) return clearForecast();
    pointer.dragged = true;
    preview(pointer.index,next);
  });
  $('board').addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const next = swipeTarget(event);
    const { index, dragged } = pointer;
    pointer = null; clearForecast();
    if (dragged || next !== null) swipeId = event.pointerId;
    if (E.adjacent(index,next)) attemptSwap(index, next);
  });
  $('board').addEventListener('pointercancel', event => {
    if (pointer?.id === event.pointerId) { pointer = null; clearForecast(); }
  });
  $('board').addEventListener('keydown', event => {
    const node = event.target.closest('.tile'); if (!node || busy || ended) return;
    const index = Number(node.dataset.index), row = Math.floor(index / 8), col = index % 8;
    const destinations = { ArrowLeft: row * 8 + Math.max(0, col - 1), ArrowRight: row * 8 + Math.min(7, col + 1), ArrowUp: Math.max(0, row - 1) * 8 + col, ArrowDown: Math.min(7, row + 1) * 8 + col };
    if (event.key in destinations) { event.preventDefault(); focusCell(destinations[event.key]); if (selected !== null) preview(selected,focused); }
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
  document.addEventListener('visibilitychange', () => { pointer = null; clearForecast(); if (document.hidden) audio?.suspend().catch(() => {}); });
  window.addEventListener('pagehide', () => { pointer = null; audio?.suspend().catch(() => {}); });
  window.addEventListener('boopland:languagechange', localize);
  new ResizeObserver(resize).observe($('board-slot'));
  newRound((window.BooplandFeed?.pick(album.length) ?? 0) + 1); localize(); resize();
})();
