// Shared paper arcade UI, physical coordinates are 420 × 540 in every viewport.
window.JoyPlay = (() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    canvas = $('play'),
    c = canvas.getContext('2d');
  const I = window.BooplandI18n,
    t = (k) => I.t(k),
    slug = document.documentElement.dataset.i18nScope;
  const common = [
    '得分|本关最佳|怎么玩|暂停|重玩|继续|下一关|关卡手册|收获满满！|再试一次|开声音|关声音|重新开始本关？|本局进度将重置，最佳成绩会保留。|选一关开始，当前这局会结束。|关卡|全套集齐！',
    'Score|Best|How to play|Pause|Replay|Resume|Next|Stage book|Well done!|Try again|Sound on|Mute|Restart this stage?|The current run will reset. Your record stays.|Choose a stage to start a new run.|Stage|All stars collected!',
    '得点|ベスト|遊び方|一時停止|やり直す|続ける|次へ|ステージ帳|やったね！|もう一度|音を出す|消音|最初から遊ぶ？|この回はリセットされます。記録は残ります。|ステージを選ぶと新しい回が始まります。|ステージ|星がそろった！',
    '점수|최고 기록|게임 방법|일시 정지|다시 하기|계속|다음|스테이지|잘했어요!|한 번 더|소리 켜기|음소거|다시 시작할까요?|현재 판만 초기화돼요. 기록은 남아요.|스테이지를 고르면 새 판이 시작돼요.|스테이지|별을 다 모았어요!',
    'Score|Record|Règles|Pause|Rejouer|Reprendre|Suite|Niveaux|Bravo !|Réessayer|Activer le son|Couper le son|Recommencer ?|La manche repart à zéro. Le record reste.|Choisir un niveau lance une nouvelle partie.|Niveau|Toutes les étoiles !',
    'Punkte|Rekord|So geht’s|Pause|Neustart|Weiter|Nächste Runde|Rundenbuch|Geschafft!|Noch mal|Ton an|Stumm|Neu starten?|Diese Runde beginnt von vorn. Dein Rekord bleibt.|Wähle eine Runde für ein neues Spiel.|Runde|Alle Sterne gesammelt!',
    'Puntos|Récord|Cómo jugar|Pausa|Repetir|Continuar|Siguiente|Niveles|¡Muy bien!|Otra vez|Activar sonido|Silenciar|¿Reiniciar el nivel?|Perderás esta partida. El récord se conserva.|Elige un nivel para empezar otra partida.|Nivel|¡Todas las estrellas!',
    'Pontos|Recorde|Como jogar|Pausa|Repetir|Continuar|Próxima|Fases|Muito bem!|Tente de novo|Ativar som|Silenciar|Reiniciar a fase?|A partida vai recomeçar. O recorde fica salvo.|Escolha uma fase para começar outra partida.|Fase|Todas as estrelas!',
    "Điểm|Kỷ lục|Cách chơi|Tạm dừng|Chơi lại|Tiếp tục|Tiếp|Chọn màn|Giỏi lắm!|Thử lại|Bật âm|Tắt âm|Chơi lại màn này?|Bạn sẽ chơi lại từ đầu màn. Kỷ lục vẫn được giữ.|Chọn một màn để bắt đầu lượt mới và kết thúc lượt này.|Màn|Đã thu thập đủ sao!",
    "Puan|Rekor|Nasıl oynanır|Duraklat|Tekrar oyna|Devam et|İleri|Bölümler|Aferin!|Tekrar dene|Sesi aç|Sesi kapat|Bölüm baştan başlasın mı?|Bu bölüm başa dönecek. Rekorun korunacak.|Bir bölüm seçtiğinde bu tur biter ve yeni tur başlar.|Bölüm|Tüm yıldızlar senin!",
    "Skor|Rekor|Cara bermain|Jeda|Main lagi|Lanjutkan|Lanjut|Pilih level|Hebat!|Coba lagi|Nyalakan suara|Matikan suara|Ulangi level ini?|Kamu akan memulai level ini dari awal. Rekormu tetap tersimpan.|Memilih level akan mengakhiri permainan ini dan memulai yang baru.|Level|Semua bintang terkumpul!",
    "得分|本關最佳|怎麼玩|暫停|重玩|繼續|下一關|關卡手冊|收穫滿滿！|再試一次|開聲音|關聲音|重新開始本關？|本局進度將重置，最佳成績會保留。|選一關開始，當前這局會結束。|關卡|全套集齊！",
    "Счёт|Рекорд|Как играть|Пауза|Заново|Продолжить|Далее|Уровни|Отлично!|Ещё раз|Включить звук|Выключить звук|Начать уровень заново?|Ты начнёшь уровень сначала. Рекорд сохранится.|При выборе уровня текущая игра закончится и начнётся новая.|Уровень|Все звёзды собраны!",
    "Punti|Record|Come si gioca|Pausa|Rigioca|Riprendi|Avanti|Livelli|Ottimo!|Riprova|Attiva audio|Disattiva audio|Ricominciare il livello?|Il livello ricomincerà da capo. Il tuo record resterà intatto.|Scegli un livello per terminare questa partita e iniziarne un’altra.|Livello|Hai raccolto tutte le stelle!"
  ];
  function words(rows, skills) {
    const buttons = [
      ['每日挑战', '精彩回放', '返回成绩'],
      ['Daily run', 'Highlight', 'Results'],
      ['今日の挑戦', '見どころ', '結果へ'],
      ['오늘의 도전', '하이라이트', '결과로'],
      ['Défi du jour', 'Temps fort', 'Résultats'],
      ['Tagesrunde', 'Höhepunkt', 'Ergebnis'],
      ['Reto diario', 'Mejor momento', 'Resultados'],
      ['Desafio diário', 'Destaque', 'Resultado'],
      ["Thử thách ngày","Xem lại","Kết quả"],
      ["Günün görevi","Tekrar izle","Sonuçlar"],
      ["Tantangan harian","Putar ulang","Hasil"],
      ["每日挑戰","精彩回放","返回成績"],
      ["Задача дня","Повтор","Итоги"],
      ["Sfida del giorno","Replay","Risultati"]
    ];
    const keys =
      'score best help pause retry resume next book win again unmute mute confirm warning choose stage complete title stock hint rules'.split(
        ' '
      );
    const messages = {};
    const extras = [
      ['集星贴纸', '收到新贴纸！'],
      ['Star stickers', 'New sticker!'],
      ['星のシール', 'シールをゲット！'],
      ['별 스티커', '새 스티커!'],
      ['Autocollants', 'Nouvel autocollant !'],
      ['Sternsticker', 'Neuer Sticker!'],
      ['Pegatinas', '¡Nueva pegatina!'],
      ['Adesivos', 'Novo adesivo!'],
      ["Nhãn dán sao","Có nhãn dán mới!"],
      ["Yıldız çıkartmaları","Yeni çıkartma!"],
      ["Stiker bintang","Stiker baru!"],
      ["集星貼紙","收到新貼紙！"],
      ["Наклейки за звёзды","Новая наклейка!"],
      ["Adesivi a stella","Nuovo adesivo!"]
    ];
    rows.forEach((row, i) => {
      const values = (common[i] + '|' + row).split('|');
      if (values.length !== keys.length) throw Error('Invalid translation: ' + i);
      const [daily, clip, results] = buttons[i];
      const [feat, trick] = skills[i].split('|');
      messages[I.languages[i].code] = {
        daily,
        clip,
        results,
        feat,
        trick,
        stickers: extras[i][0],
        gift: extras[i][1],
        ...Object.fromEntries(keys.map((k, j) => [k, values[j]]))
      };
    });
    I.register(slug, messages);
  }
  const atlas = new Image();
  atlas.src = '../../assets/joy-play/sprites.webp';
  const ready = atlas.decode
    ? atlas.decode()
    : new Promise((resolve, reject) => {
        atlas.onload = resolve;
        atlas.onerror = reject;
      });

  const boxes = [
    [20, 15, 280, 292],
    [331, 16, 291, 288],
    [640, 19, 282, 284],
    [945, 10, 300, 301],
    [9, 339, 302, 283],
    [328, 311, 289, 310],
    [639, 347, 294, 266],
    [959, 336, 284, 279],
    [10, 636, 293, 297],
    [330, 634, 287, 297],
    [624, 669, 322, 237],
    [963, 653, 267, 272],
    [4, 945, 305, 297],
    [309, 946, 323, 281],
    [639, 967, 288, 253],
    [950, 942, 290, 301]
  ];
  const TAU = 2 * Math.PI,
    clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  function sprite(id, x, y, w, a = 0, ctx = c) {
    const box = boxes[id],
      h = (w * box[3]) / box[2];
    ctx.save();
    ctx.translate(x, y);
    if (a) ctx.rotate(a);
    ctx.drawImage(atlas, ...box, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function ink(fill, stroke, lw = 1.5) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function oval(x, y, rx, ry, fill, stroke, lw, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, TAU);
    ink(fill, stroke, lw);
  }
  function box(x, y, w, h, r, fill, stroke, lw) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    ink(fill, stroke, lw);
  }
  function line(points, stroke, lw = 1.5, fill = null) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    ink(fill, stroke, lw);
  }
  function label(v, x, y, size = 18, color = '#725136') {
    c.fillStyle = color;
    c.font = 'bold ' + size + 'px Georgia';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(v, x, y);
  }
  function wash(top, bottom, y, b) {
    const g = c.createLinearGradient(0, y, 0, b);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  }
  function shadow(x, y, w) {
    oval(x, y, w, w * 0.095, '#7048291c');
    oval(x, y, w * 0.71, w * 0.063, '#71462213');
  }
  function star(x, y, r, color = '#f6b84b') {
    c.beginPath();
    c.moveTo(x, y - r * 1.3);
    for (const [dx, dy] of [
      [1, 0],
      [0, 1.3],
      [-1, 0],
      [0, -1.3]
    ])
      c.quadraticCurveTo(x, y, x + dx * r, y + dy * r);
    ink(color, '#fff5cf', 1);
  }
  function seed(n) {
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }
  const paper = seed(413);
  // Printed speckles on transparent film, sampled only once.
  const grain = document.createElement('canvas');
  grain.width = 840;
  grain.height = 1080;
  const g = grain.getContext('2d');
  for (let i = 0; i < 35000; i++) {
    g.fillStyle = i % 2 ? '#834c2020' : '#ffffff40';
    g.fillRect(paper() * 840, paper() * 1080, paper() * 3 + 1, paper() * 1.8 + 0.4);
  }
  let audio, config, game, level, score, dialog, clock, active, previous, elapsed, finish, focusBefore;
  let particles = [],
    dirty = true,
    newStamp = -1;
  const cutoffs = [1, 9, 18, 30];
  const nStars = () => records.reduce((acc, _, i) => acc + count(i), 0);
  function stickers(body, s) {
    const row = document.createElement('div');
    row.className = 'stickers';
    for (const [i, target] of cutoffs.entries()) {
      const slot = document.createElement('div'),
        card = document.createElement('canvas');
      slot.className = s < target ? 'locked' : i === newStamp ? 'gift' : '';
      card.width = card.height = 160;
      const ctx = card.getContext('2d');
      ctx.beginPath();
      ctx.arc(80, 80, 74, 0, Math.PI * 2);
      ctx.fillStyle = ['#f7e1af', '#e9c0b4', '#bcdacb', '#f5d681'][i];
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#fffefa';
      ctx.stroke();
      sprite(config.stickers[i], 80, 80, 112, i % 2 ? 0.08 : -0.08, ctx);
      slot.append(card, '★ ' + target);
      row.append(slot);
    }
    body.append(row);
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motion.matches;
  const key = 'boopland:' + slug + ':v1';
  function mergeArcade(next, other) {
    // Older editions awarded gold at different thresholds.
    next.inherited = next.inherited.map((gold, i) => gold || (Array.isArray(other.inherited)
      ? other.inherited[i] === true
      : !!config.legacyGold && Number.isSafeInteger(other.records?.[i]) && other.records[i] >= config.legacyGold(i)));
    const a = next.dailyRecord, b = other.dailyRecord;
    if (Number.isSafeInteger(b?.day) && b.day >= 20000101 && b.day <= today() &&
        Number.isSafeInteger(b.score) && b.score >= 0 &&
        (!Number.isSafeInteger(a.day) || b.day > a.day || (b.day === a.day && b.score > a.score))) {
      next.dailyRecord = b;
    }
  }
  const progress = globalThis.BooplandFeed?.storage ?? globalThis.BooplandProgress?.({
    scores: { records: 'max' }, merge: mergeArcade
  });
  let data = {};
  try {
    data = JSON.parse((progress ?? localStorage).getItem(key)) || {};
  } catch {}
  const records = Array.from({ length: 12 }, (_, i) =>
    Number.isSafeInteger(data.records?.[i]) ? Math.max(0, data.records[i]) : 0
  );
  let muted = data.muted === true,
    day = 0,
    classic = 0;
  let dailyRecord =
    Number.isSafeInteger(data.dailyRecord?.score) && data.dailyRecord.score >= 0 ? data.dailyRecord : {};
  function today() {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }
  // A previous day's challenge can be running while another tab plays today.
  let otherDaily = {};
  const dailyBest = (d) => Math.max(
    dailyRecord.day === d ? dailyRecord.score : 0,
    otherDaily.day === d ? otherDaily.score : 0
  );
  const best = () => (day ? dailyBest(day) : records[level]);
  const dailyLabel = () => '☀  ' + t('daily') + '  ·  ' + t('best') + ' ' + dailyBest(today());
  function refreshDaily() {
    const entry = $('daily');
    if (entry) entry.textContent = dailyLabel();
  }
  window.BooplandDay?.onChange(refreshDaily);
  function startDaily(date) {
    start(Math.floor(seed(date * 7919)() * 12), date);
  }
  function save(setting) {
    try {
      (progress ?? localStorage).setItem(key, JSON.stringify({ records, muted, level: classic, dailyRecord, inherited }), setting);
    } catch {}
  }
  // Bounded, local-only film strip. Reuse canvases and pin just the highest scoring burst.
  const recent = [],
    pool = [];
  let clip = [],
    gain = 0,
    tail = 0,
    sampleAt = 0,
    clipTime = 0;
  function clearClip() {
    pool.push(...new Set([...recent, ...clip]));
    recent.length = 0;
    clip = [];
    gain = tail = sampleAt = 0;
  }
  function capture() {
    if (!game.started || clock < sampleAt || dialog) return;
    sampleAt = clock + 0.095;
    let snap = pool.pop();
    if (!snap) {
      const pic = document.createElement('canvas');
      pic.width = 224;
      pic.height = 288;
      snap = { pic, ctx: pic.getContext('2d') };
    }
    snap.ctx.clearRect(0, 0, 224, 288);
    snap.ctx.drawImage(canvas, 0, 0, 224, 288);
    snap.score = score;
    recent.push(snap);
    if (recent.length > 21) {
      const old = recent.shift();
      if (!clip.includes(old)) pool.push(old);
    }
    const points = score - (recent.length === 21 ? recent[0].score : 0);
    if (points > gain) {
      for (const frame of clip) if (!recent.includes(frame)) pool.push(frame);
      clip = recent.slice();
      gain = points;
      tail = 5;
    } else if (tail > 0) {
      clip.push(snap);
      tail--;
    }
  }
  let replayImage;
  function replay(time) {
    const reel = $('film');
    if (!reel || !clip.length) return;
    if (!clipTime) clipTime = time;
    const pos = Math.floor((time - clipTime) / 135) % (clip.length + 6);
    const image = clip[Math.min(clip.length - 1, pos)];
    if (image === replayImage) return;
    replayImage = image;
    const ctx = reel.getContext('2d');
    ctx.clearRect(0, 0, 224, 288);
    ctx.drawImage(image.pic, 0, 0);
  }
  function enable() {
    if (muted || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume();
    } catch {}
  }
  function tone(f, d = 0.13, v = 0.055, end = f, delay = 0, wave = 'sine') {
    if (!audio || muted || document.hidden) return;
    const o = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime + delay;
    o.type = wave;
    o.frequency.setValueAtTime(f, now);
    o.frequency.exponentialRampToValueAtTime(end, now + d);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(v, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + d);
    o.connect(gain).connect(audio.destination);
    o.start(now);
    o.stop(now + d + 0.02);
  }
  function chime(index = 0) {
    const n = [392, 494, 587, 659, 784, 988, 1175, 1319][index % 8];
    tone(n, 0.27, 0.054);
    tone(n * 2, 0.13, 0.014);
  }
  function sparks(x, y, n = 7, color = '#ffa13d') {
    for (let i = 0; i < (reduced ? 1 : n); i++) {
      const a = (i * TAU) / n + Math.random() * 0.25,
        u = 55 + Math.random() * 90;
      particles.push({ x, y, vx: Math.sin(a) * u, vy: Math.cos(a) * u - 52, life: 0.52, color });
    }
  }
  function add(n, x, y, color, show = true) {
    score += n;
    dirty = true;
    sparks(x, y, show ? 6 : 2, color);
    if (!show) return;
    particles.push({ x: clamp(x, 28, 392), y: clamp(y, 36, 501), vx: 0, vy: -60, life: 0.84, text: '+' + n });
  }
  function end(wait = 0.8) {
    if (finish === null) finish = wait;
  }
  function portrait(id, win = false) {
    const ctx = $(id).getContext('2d');
    ctx.clearRect(0, 0, 360, 250);
    ctx.fillStyle = '#8f62301e';
    ctx.beginPath();
    ctx.ellipse(180, 218, 107, 12, 0, 0, TAU);
    ctx.fill();
    const [one, two, extra] = config.art;
    sprite(win ? two : one, 177, 118, 189, -0.065, ctx);
    sprite(extra, 264, 188, 79, 0.18, ctx);
  }
  // Grandfather already earned stars when a new mechanic changes the gold threshold.
  const inherited = records.map((n, i) =>
    Array.isArray(data.inherited) ? data.inherited[i] === true : false
  );
  function count(i, n) {
    if (n === undefined && inherited[i]) return 3;
    return config.goals(i).filter((v) => (n ?? records[i]) >= v).length;
  }
  const stars = (n) => '<span>★</span>'.repeat(n) + '☆'.repeat(3 - n);
  function markLevel(b, i) {
    b.innerHTML = i + 1 + '<i>' + stars(count(i)) + '</i>';
    b.title = t('stage') + ' ' + (i + 1) + ' · ' + t('best') + ' ' + records[i];
    b.setAttribute('aria-label', b.title);
  }
  function fillLevels(root) {
    root.replaceChildren();
    records.forEach((_, i) => {
      const b = document.createElement('button');
      markLevel(b, i);
      b.className = !day && level === i ? 'current' : '';
      b.onclick = () => {
        if (!dialog && game.started) {
          modal('book');
          $('detail').querySelectorAll('button')[i].focus();
          return;
        }
        start(i);
      };
      root.append(b);
    });
  }
  const resultScore = () => t('score') + '  ' + score + '     ·     ' + t('best') + '  ' + best();
  const starTotal = (s) => t('stickers') + '  ·  ★ ' + s + ' / 36';
  function syncScores(event) {
    if (event.key !== key || !event.newValue) return;
    let other;
    try { other = JSON.parse(event.newValue); } catch { return; }
    if (!other || typeof other !== 'object') return;
    const merged = { inherited, dailyRecord: otherDaily };
    mergeArcade(merged, other);
    otherDaily = merged.dailyRecord;
    const pages = dialog === 'book' ? $('detail').querySelector('.pages') : null;
    records.forEach((value, i) => {
      const points = other.records?.[i];
      const improved = Number.isSafeInteger(points) && points > value;
      if (!improved && inherited[i] === merged.inherited[i]) return;
      if (improved) records[i] = points;
      inherited[i] = merged.inherited[i];
      // Keep each button, its focus and the scroll position in the open book.
      markLevel($('levels').children[i], i);
      if (pages) markLevel(pages.children[i], i);
    });
    if (pages) {
      const total = nStars();
      labelValue('starTotal', starTotal(total));
      $('detail').querySelectorAll('.stickers > div').forEach((slot, i) =>
        slot.classList.toggle('locked', total < cutoffs[i])
      );
      refreshDaily();
    }
    if (dialog === 'result') labelValue('resultScore', resultScore());
    labelValue('best', Math.max(score, best()));
  }
  function labelValue(id, value) {
    const node = $(id);
    if (node.textContent !== String(value)) node.textContent = value;
  }
  function hud() {
    labelValue('score', score);
    labelValue('left', game.left);
    labelValue('best', Math.max(score, best()));
    labelValue('round', day
      ? '☀ ' + String(day).slice(4, 6) + '/' + String(day).slice(6)
      : level + 1 + ' / 12');
    const goals = config.goals(level);
    // Keep the star labels equally spaced even on very short landscape screens.
    function pct(n) {
      const k = goals.filter((v) => n >= v).length;
      if (k === 3) return '100%';
      const lo = goals[k - 1] || 0;
      return ((k + (n - lo) / (goals[k] - lo)) * 100) / 3 + '%';
    }
    $('track').style.width = pct(score);
    const stars = $('stars');
    goals.forEach((value, index) => {
      let marker = stars.children[index];
      if (!marker) {
        marker = document.createElement('span');
        marker.append('★', document.createElement('em'));
        stars.append(marker);
      }
      marker.style.left = pct(value);
      if (marker.lastChild.textContent !== String(value)) marker.lastChild.textContent = value;
      marker.classList.toggle('earned', score >= value);
    });
    dirty = false;
  }
  function cancel() {
    if (active != null) game.cancel?.();
    active = null;
  }
  function resume() {
    dialog = null;
    $('overlay').hidden = true;
    $('overlay').scrollTop = 0;
    document.querySelector('header').inert = document.querySelector('main').inert = false;
    if (focusBefore?.isConnected) focusBefore.focus({ preventScroll: true });
    if (audio && !muted && audio.state === 'suspended' && !document.hidden) audio.resume();
    previous = 0;
    invalidate();
  }
  function modal(mode) {
    cancel();
    stopIdle();
    if (!dialog) focusBefore = document.activeElement;
    dialog = mode;
    $('sheet').dataset.mode = mode;
    $('overlay').hidden = false;
    document.querySelector('header').inert = document.querySelector('main').inert = true;
    const result = mode === 'result',
      k = count(level, score),
      s = nStars();
    $('message').textContent = t(result ? (k ? (!day && s === 36 ? 'complete' : 'win') : 'again') : mode);
    $('stamp').hidden = mode === 'book' || mode === 'clip';
    portrait('stamp', result && k);
    const body = $('detail'),
      actions = $('actions');
    body.replaceChildren();
    actions.replaceChildren();
    const paragraph = (txt, tag = 'p') => {
      const el = document.createElement(tag);
      el.textContent = txt;
      body.append(el);
      return el;
    };
    const button = (id, fn) => {
      const b = document.createElement('button');
      b.textContent = t(id);
      b.onclick = fn;
      actions.append(b);
    };
    if (mode === 'clip') {
      clipTime = 0;
      replayImage = null;
      const film = paragraph('', 'canvas');
      film.id = 'film';
      film.width = 224;
      film.height = 288;
      replay(0);
      scheduleFrame();
      button('results', () => modal('result'));
    } else if (result) {
      if (day) paragraph(t('daily') + ' · ' + String(day).slice(4, 6) + '/' + String(day).slice(6), 'strong');
      const b = paragraph('', 'b');
      b.innerHTML = '<i class="shine">' + stars(k) + '</i>';
      paragraph(resultScore()).id = 'resultScore';
      paragraph(t('feat') + '  ' + (game.feat || 0), 'strong').className = 'feat';
      if (newStamp >= 0) {
        paragraph(t('gift'), 'strong');
        stickers(body, s);
      }
      if (!k) paragraph(t('hint'));
      if (k && !day) {
        const next = (level + 1) % records.length;
        button('next', () => start(next));
        if (next === 0) actions.lastElementChild.textContent = '↻ ' + t('stage') + ' 1';
      }
      button(k ? 'retry' : 'again', () => start(level, day));
      button('book', () => modal('book'));
      if (clip.length > 1) button('clip', () => modal('clip'));
      if (!day) button('daily', () => startDaily(today()));
    } else if (mode === 'book') {
      paragraph(starTotal(s), 'strong').id = 'starTotal';
      stickers(body, s);
      fillLevels(paragraph('', 'div'));
      body.lastChild.className = 'pages';
      const special = paragraph(dailyLabel(), 'button');
      special.id = 'daily';
      special.onclick = () => startDaily(today());
      paragraph(t('choose'));
      button(finish === 0 ? 'results' : 'resume', () => (finish === 0 ? modal('result') : resume()));
    } else {
      if (mode === 'help') {
        paragraph(t('hint'), 'strong');
        paragraph(t('rules'));
        paragraph(t('trick')).className = 'trick';
      }
      if (mode === 'confirm') paragraph(t('warning'));
      button('resume', resume);
      if (mode !== 'help') button('retry', () => start(level, day));
      if (mode === 'pause') button('book', () => modal('book'));
    }
    const link = document.createElement('a');
    link.href = I.withLanguage('../../games.html');
    link.textContent = t('common.back');
    actions.append(link);
    $('sheet').scrollTop = 0;
    actions.firstChild.focus({ preventScroll: true });
  }
  function start(i, challenge = 0) {
    cancel();
    clearClip();
    day = challenge;
    if (!day) classic = i;
    level = i;
    score = clock = elapsed = 0;
    finish = null;
    particles = [];
    newStamp = -1;
    game = config.create(i, seed(day || 7129 + i * 3241), !!day);
    portrait('badge');
    hud();
    fillLevels($('levels'));
    resume();
    save();
    draw();
  }

  function refresh() {
    const desc = t(muted ? 'unmute' : 'mute');
    $('sound').title = desc;
    $('sound').setAttribute('aria-label', desc);
    $('sound').setAttribute('aria-pressed', String(!muted));
    $('wave').setAttribute('d', muted ? 'M16 9l6 6m0-6-6 6' : 'M15 8q4 4 0 8m4-11q6 7 0 14');
    if (game) {
      fillLevels($('levels'));
      if (dialog) modal(dialog);
      hud();
    }
  }
  function draw() {
    c.setTransform(canvas.width / 420, 0, 0, canvas.height / 540, 0, 0);
    c.clearRect(0, 0, 420, 540);
    c.lineJoin = c.lineCap = 'round';
    c.save();
    game.paint(reduced ? 0 : clock);
    c.restore();
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = 0.44;
    c.drawImage(grain, 0, 0, 420, 540);
    c.restore();
    for (const p of particles) {
      c.globalAlpha = clamp(p.life * 4, 0, 1);
      if (p.text) {
        label(p.text, p.x, p.y, 19, '#fff');
        c.lineWidth = 4;
        c.strokeStyle = '#fff9e5';
        c.strokeText(p.text, p.x, p.y);
        label(p.text, p.x, p.y, 19, config.color);
      } else star(p.x, p.y, p.life * 10, p.color);
    }
    c.globalAlpha = 1;
  }
  const step = 1 / 120;
  let scheduled = false,
    blurred = false,
    idleTimer = 0,
    paintAt = 0;
  function scheduleFrame() {
    if (scheduled || blurred || document.hidden || (dialog && dialog !== 'clip')) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function stopIdle() {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = previous = 0;
    }
  }
  function invalidate() {
    dirty = true;
    stopIdle();
    scheduleFrame();
  }
  function frame(time) {
    scheduled = false;
    if (blurred || document.hidden) return;
    if (!dialog) {
      elapsed += previous ? Math.min(0.08, (time - previous) / 1000) : 0;
      // Keep moving targets and collisions on the 120 Hz simulation clock.
      // Only the opening preview is drawn less often on fast displays.
      const preview = !game.started && active == null;
      const redraw = dirty || active != null || (elapsed >= step && (!preview || time >= paintAt));
      while (elapsed >= step) {
        clock += step;
        elapsed -= step;
        game.update(step, clock);
        for (const p of particles) {
          p.life -= step;
          p.x += p.vx * step;
          p.y += p.vy * step;
          if (!p.text) p.vy += 215 * step;
        }
        if (particles.length) particles = particles.filter((p) => p.life > 0);
        if (finish !== null && (finish -= step) <= 0) {
          finish = 0;
          const before = nStars();
          if (day) dailyRecord = { day, score: Math.max(score, best()) };
          else records[level] = Math.max(score, records[level]);
          save();
          dirty = true;
          fillLevels($('levels'));
          newStamp = cutoffs.findIndex((n) => before < n && nStars() >= n);
          if (count(level, score)) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.37, 0.065, f, i * 0.09));
          modal('result');
          break;
        }
      }
      if (dirty || $('left').textContent !== String(game.left)) hud();
      if (redraw) {
        paintAt = preview ? time + (game.staticStart ? 42 : 1000 / 60) - 0.5 : 0;
        draw();
        capture();
      }
    } else if (dialog === 'clip') replay(time);
    previous = time;
    if (!dialog && !game.started && game.staticStart && active == null) {
      if (reduced) previous = 0;
      else idleTimer = setTimeout(() => {
        idleTimer = 0;
        scheduleFrame();
      }, 42);
      return;
    }
    scheduleFrame();
  }
  function resize() {
    const { width, height } = $('stage').getBoundingClientRect(),
      scale = Math.min(width / 420, height / 540);
    const px = Math.min(3, scale * Math.max(1.5, devicePixelRatio));
    canvas.style.width = scale * 420 + 'px';
    canvas.style.height = scale * 540 + 'px';
    canvas.width = Math.round(px * 420);
    canvas.height = Math.round(px * 540);
    if (game) draw();
  }
  function point(e) {
    const b = canvas.getBoundingClientRect();
    return [
      clamp(((e.clientX - b.left) * 420) / b.width, 0, 420),
      clamp(((e.clientY - b.top) * 540) / b.height, 0, 540)
    ];
  }
  async function setup(spec) {
    config = spec;
    if (!Array.isArray(data.inherited) && spec.legacyGold) {
      records.forEach((n, i) => {
        inherited[i] = n >= spec.legacyGold(i);
      });
    }
    document.documentElement.style.setProperty('--accent', config.color);
    await ready;
    resize();
    new ResizeObserver(resize).observe($('stage'));
    const tip = document.createElement('p');
    tip.className = 'trick';
    tip.dataset.i18n = 'trick';
    $('tips').insertBefore(tip, $('levels'));
    I.apply(tip);
    start(globalThis.BooplandFeed?.pick(12) ?? (Number.isInteger(data.level) && data.level >= 0 && data.level < 12 ? data.level : 0));
    refresh();
    window.addEventListener('boopland:languagechange', refresh);
    if (!globalThis.BooplandFeed) window.addEventListener('storage', syncScores);
    motion.addEventListener?.('change', () => {
      reduced = motion.matches;
      invalidate();
    });
    $('help').onclick = () => modal('help');
    $('book').onclick = () => modal('book');
    $('pause').onclick = () => modal('pause');
    $('restart').onclick = () => (game.started ? modal('confirm') : start(level, day));
    $('sound').onclick = () => {
      muted = !muted;
      if (muted) audio?.suspend();
      else {
        enable();
        chime(3);
      }
      save('muted');
      refresh();
    };
    canvas.onpointerdown = (e) => {
      if (dialog || active != null || finish !== null || e.button !== 0) return;
      enable();
      e.preventDefault();
      active = e.pointerId;
      canvas.setPointerCapture(active);
      game.down?.(...point(e));
      invalidate();
    };
    canvas.onpointermove = (e) => {
      if (!dialog && finish === null) {
        if (active === e.pointerId) game.move?.(...point(e));
        else if (active == null && e.pointerType === 'mouse' && game.hover) {
          game.hover(...point(e));
          invalidate();
        }
      }
    };
    canvas.onpointerup = (e) => {
      if (active !== e.pointerId) return;
      active = null;
      if (!dialog && finish === null) game.up?.(...point(e));
      invalidate();
    };
    canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
      if (active === e.pointerId) {
        cancel();
        invalidate();
      }
    };
    document.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      // A held confirmation key can outlive the results panel and reach the next round.
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') {
        if (e.repeat) return;
        if (!dialog) modal('pause');
        else if (finish !== 0) resume();
        else if (dialog !== 'result') modal('result');
        return;
      }
      if (dialog || active != null || finish !== null) return;
      if (game.key && ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)) {
        if (e.target.closest('a,button') && !e.key.startsWith('Arrow')) return;
        e.preventDefault();
        if (document.activeElement !== canvas) canvas.focus({ preventScroll: true });
        enable();
        game.key(e.key);
        invalidate();
      }
    });
    function hidden() {
      stopIdle();
      cancel();
      previous = 0;
      audio?.suspend();
      if (!dialog && game.started) modal('pause');
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) hidden();
      else {
        previous = 0;
        scheduleFrame();
      }
    });
    // A second window can take focus without hiding this one.
    window.addEventListener('blur', () => {
      blurred = true;
      hidden();
    });
    window.addEventListener('focus', () => {
      blurred = false;
      invalidate();
    });
    window.addEventListener('pagehide', hidden);
    window.addEventListener('pageshow', invalidate);
    scheduleFrame();
  }
  function mount(spec) {
    const startup = setup(spec);
    if (window.BooplandLoader) window.BooplandLoader.waitFor(startup);
    else startup.catch((error) => console.error(error));
  }
  return {
    mount,
    words,
    c,
    sprite,
    box,
    oval,
    line,
    label,
    shadow,
    wash,
    star,
    TAU,
    seed,
    clamp,
    tone,
    chime,
    add,
    end,
    sparks
  };
})();
