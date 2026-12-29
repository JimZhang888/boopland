'use strict';
const $ = (id) => document.getElementById(id);
const commonLines = `help 玩法|How to play|遊び方|놀이 방법|Règles|Spielregeln|Cómo jugar|Como jogar|Cách chơi|Nasıl oynanır|Cara bermain|玩法|Как играть|Come si gioca
pick 选关|Stages|ステージ|단계|Niveaux|Level|Niveles|Fases|Chọn màn|Bölümler|Pilih level|選關|Уровни|Livelli
reset 重来|Retry|やり直す|다시|Rejouer|Neustart|Reintentar|Repetir|Thử lại|Tekrar dene|Coba lagi|重來|Ещё раз|Riprova
undo 撤回|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer|Hoàn tác|Geri al|Urung|撤回|Отмена|Annulla
continue 继续|Resume|続ける|계속|Continuer|Weiter|Seguir|Continuar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi
pause 暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa
next 下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima|Tiếp|İleri|Lanjut|下一關|Далее|Avanti
win 完成啦！|Well done!|できた！|성공!|Bravo !|Geschafft!|¡Muy bien!|Muito bem!|Giỏi lắm!|Aferin!|Hebat!|完成啦！|Отлично!|Ottimo!
lose 差一点！|Try again|もう一度|다시 도전|Encore un essai|Noch einmal|¡Otra vez!|Tente de novo|Thử lại|Tekrar dene|Coba lagi|差一點！|Ещё раз|Riprova
all 全部完成|Collection complete|全制覇|모두 완료|Série complète|Alles geschafft|Colección completa|Coleção completa|Đã xong mọi màn|Tüm bölümler tamam|Semua level selesai|全部完成|Все уровни пройдены|Tutti i livelli completati
record 最佳|Best|記録|최고|Record|Rekord|Récord|Recorde|Kỷ lục|Rekor|Rekor|最佳|Рекорд|Record
play 出发|Go|スタート|출발|Go|Los|Ir|Ir|Đi|Başla|Mulai|出發|Старт|Via
run 试一试|Test|試す|시험|Tester|Testen|Probar|Testar|Thử|Dene|Uji|試一試|Проверить|Prova
slow 慢放|Slow|スロー|느리게|Ralenti|Zeitlupe|Lento|Devagar|Chậm|Yavaş|Lambat|慢放|Медленно|Lento
replay 回看|Replay|再生|다시 보기|Revoir|Ansehen|Repetir|Rever|Xem lại|İzle|Putar ulang|回看|Повтор|Rivedi
edit 调整|Edit|調整|조정|Modifier|Ändern|Ajustar|Ajustar|Sửa|Düzenle|Sunting|調整|Изменить|Modifica
change 换一组|Shuffle|入れ替え|바꾸기|Changer|Wechseln|Cambiar|Trocar|Trộn|Karıştır|Acak|換一組|Перемешать|Mescola
two 双人|2 players|二人|2인|À deux|Zu zweit|2 jugadores|Dupla|2 người chơi|2 oyuncu|2 pemain|雙人|2 игрока|2 giocatori
one 单人|Solo|一人|혼자|Solo|Solo|Solo|Solo|Chơi đơn|Tek kişi|Solo|單人|Соло|Solo
match 对局|Match|対戦|대전|Partie|Partie|Partida|Partida|Trận đấu|Maç|Pertandingan|對局|Матч|Partita
player 玩家|Player|プレイヤー|선수|Joueur|Spieler|Jugador|Jogador|Người chơi|Oyuncu|Pemain|玩家|Игрок|Giocatore
cpu 电脑|CPU|CPU|컴퓨터|Ordi|CPU|CPU|CPU|CPU|CPU|CPU|電腦|CPU|CPU
draw 平局|Draw|引き分け|무승부|Égalité|Remis|Empate|Empate|Hòa|Berabere|Seri|平局|Ничья|Pareggio
score 得分|Score|得点|점수|Score|Punkte|Puntos|Pontos|Điểm|Puan|Skor|得分|Счёт|Punti
move 步数|Moves|手数|이동|Coups|Züge|Movimientos|Passos|Số bước|Hamle|Langkah|步數|Ходы|Mosse
goal 目标|Goal|目標|목표|Objectif|Ziel|Meta|Meta|Mục tiêu|Hedef|Target|目標|Цель|Obiettivo
hint 提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica|Gợi ý|İpucu|Tips|提示|Совет|Aiuto
wrong 再观察一下|Look again|よく見て|다시 보세요|Regardez encore|Schau genau|Mira de nuevo|Olhe de novo|Xem lại nhé|Bir daha bak|Lihat lagi|再觀察一下|Посмотри ещё раз|Guarda di nuovo
ok 确定|OK|決定|확인|OK|OK|Listo|OK|OK|OK|OK|確定|OK|OK
save 保存|Save|保存|저장|Garder|Sichern|Guardar|Salvar|Lưu|Kaydet|Simpan|儲存|Сохранить|Salva
saved 已保存|Saved|保存済み|저장됨|Enregistré|Gespeichert|Guardado|Salvo|Đã lưu|Kaydedildi|Tersimpan|已儲存|Сохранено|Salvato
album 收藏册|Album|アルバム|앨범|Album|Album|Álbum|Álbum|Bộ sưu tập|Albüm|Album|收藏冊|Альбом|Album
empty 暂无记录|No records yet|記録なし|기록 없음|Aucune partie|Noch leer|Sin partidas|Sem registros|Chưa có bản lưu|Henüz kayıt yok|Belum ada rekaman|暫無記錄|Нет записей|Nessun salvataggio
clear 清空|Clear|消す|비우기|Effacer|Leeren|Borrar|Limpar|Xóa|Temizle|Bersihkan|清空|Очистить|Cancella
stop 停止|Stop|停止|정지|Arrêter|Stopp|Parar|Parar|Dừng|Dur|Stop|停止|Стоп|Ferma
time 时间|Time|時間|시간|Temps|Zeit|Tiempo|Tempo|Thời gian|Süre|Waktu|時間|Время|Tempo
light 轻|Light|軽い|가벼움|Léger|Leicht|Ligero|Leve|Nhẹ|Hafif|Ringan|輕|Лёгкий|Leggero
heavy 重|Heavy|重い|무거움|Lourd|Schwer|Pesado|Pesado|Nặng|Ağır|Berat|重|Тяжёлый|Pesante
done 完成|Finish|完了|완료|Finir|Fertig|Finalizar|Concluir|Hoàn tất|Bitir|Selesai|完成|Завершить|Fine
skip 等待|Wait|待つ|대기|Attendre|Warten|Esperar|Esperar|Chờ|Bekle|Tunggu|等待|Подожди|Aspetta
lock 卡住了|Blocked|動かない|막힘|Bloqué|Blockiert|Bloqueado|Travado|Bị kẹt|Sıkıştı|Terhalang|卡住了|Заблокировано|Bloccato
full 位置已满|No room|満杯|가득 참|Plein|Voll|Lleno|Cheio|Đã đầy|Yer yok|Tidak muat|位置已滿|Нет места|Non c'è spazio
miss 没接住|Missed|ミス|놓쳤어요|Raté|Verpasst|Fallaste|Errou|Hụt rồi|Kaçırdın|Meleset|沒接住|Мимо!|Mancato!
normal 常速|Normal|通常|보통|Normal|Normal|Normal|Normal|Bình thường|Normal|Normal|常速|Обычная|Normale
prev 上一个|Previous|前へ|이전|Précédent|Zurück|Anterior|Anterior|Trước|Önceki|Kembali|上一個|Назад|Indietro
again 再来一局|Again|もう一局|한 번 더|Encore|Nochmal|Otra ronda|Outra vez|Lần nữa|Tekrar|Lagi|再來一局|Ещё раз|Ancora
review 看现场|Inspect|確認|확인하기|Observer|Ansehen|Ver|Ver|Kiểm tra|Kontrol et|Periksa|看現場|Осмотреть|Controlla
turn 回合|Turn|ターン|차례|Tour|Zug|Turno|Turno|Lượt|Sıra|Giliran|回合|Ход|Turno
tap 点按|Tap|タップ|누르기|Toucher|Tippen|Tocar|Tocar|Chạm|Dokun|Ketuk|點按|Нажми|Tocca
retry 撤回再试|Undo & retry|一手戻す|한 수 무르기|Revenir|Korrigieren|Corregir|Corrigir|Lùi và thử lại|Geri al ve dene|Urung dan coba lagi|撤回再試|Отменить и повторить|Annulla e riprova
store 仅本次有效|This session only|今回のみ|이번만|Session seulement|Nur vorübergehend|Solo esta sesión|Só nesta sessão|Chỉ phiên này|Bu oturumda|Hanya sesi ini|僅本次有效|Только в этом сеансе|Solo per questa sessione`;
const locale = BooplandI18n,
  scope = book.id;
const phrases = { ...book.words };
for (const row of commonLines.split('\n')) {
  let [k, ...v] = row.split(' ');
  phrases[k] = v.join(' ');
}
locale.register(
  scope,
  Object.fromEntries(
    locale.languages.map(({ code }, i) => [
      code,
      Object.fromEntries(Object.entries(phrases).map(([k, v]) => [k, v.split('|')[i]])),
    ]),
  ),
);
const t = (k) => locale.t(scope + '.' + k),
  key = 'boopland:' + scope + ':1',
  clone = (o) => JSON.parse(JSON.stringify(o));
function cleanGrades(grades, count) {
  const result = {};
  for (let i = 0; i < count; i++) {
    const n = grades?.[i];
    if (Number.isInteger(n) && n > 0 && n <= 3) result[i] = n;
  }
  return result;
}
function savedClips(entry) {
  return (Array.isArray(entry.reel) ? entry.reel : [entry.clip]).slice(0, 8).filter(clip =>
    Array.isArray(clip) && clip.length === 2 && clip.every(hand =>
      Array.isArray(hand) && hand.length === 5 && hand.every(point =>
        Array.isArray(point) && point.length === 3 && point.every(Number.isFinite) && point[2] > 0)));
}
function mergeFolio(next, other, before) {
  for (const [i, n] of Object.entries(cleanGrades(other.grades, G.count))) {
    next.grades[i] = max(next.grades[i] || 0, n);
    const path = other.paths?.[i];
    if (Array.isArray(path) && path.every(row => Array.isArray(row) && row.every(Number.isInteger)) &&
        JSON.stringify(next.paths?.[i]) === JSON.stringify(before.paths?.[i])) {
      next.paths ??= {};
      next.paths[i] = path;
    }
  }
  for (const k of ['crew', 'two']) {
    if (typeof other[k] === 'boolean' && next[k] === before[k]) next[k] = other[k];
  }
  // A second storyboard should join the album without reviving older, evicted frames.
  if (other.clip || next.clip) {
    const clips = savedClips(other);
    if (JSON.stringify(next.clip) !== JSON.stringify(before.clip)) clips.unshift(next.clip);
    if (clips.length) {
      next.clip = clips[0];
      next.reel = clips.filter((v, i) => !i || JSON.stringify(v) !== JSON.stringify(clips[0])).slice(0, 8);
    }
  }
}
const progress = globalThis.BooplandFeed?.storage ?? globalThis.BooplandProgress?.({ merge: mergeFolio });
let data = { grades: {}, level: 0 },
  stored = true;
try {
  Object.assign(data, JSON.parse((progress ?? localStorage).getItem(key)) || {});
} catch {}
function save() {
  try {
    (progress ?? localStorage).setItem(key, JSON.stringify(data));
    stored = true;
  } catch {
    stored = false;
  }
}
let G,
  s,
  L,
  T,
  historySteps = [],
  finished = null,
  resultWait = 0,
  paused = false,
  noticeTime = 0,
  noticeText,
  pressed = new Map(),
  flashes = [],
  R,
  rate = 1,
  actions = [],
  lastKey = '',
  lastClock = 0,
  acc = 0,
  paintPending = false,
  framePending = false,
  blurred = false,
  overlay = '';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function flash(x, y, b = honey, n = 8) {
  if (!reduce) for (let j = 0; j < n; j++) flashes.push([x, y, (j * tau) / n, 0, b]);
}
function tell(k, extra = '', seconds = 1.6) {
  noticeTime = seconds;
  noticeText = () => t(k) + ' ' + extra;
  $('notice').textContent = noticeText();
  $('notice').hidden = false;
}
function download(url, name) {
  const a = document.createElement('a');
  a.download = name;
  a.href = url;
  document.body.append(a);
  a.click();
  a.remove();
}
function mark() {
  historySteps.push(clone(s));
  if (historySteps.length > 80) historySteps.shift();
}
function undo() {
  if (!historySteps.length) return;
  resume();
  s = historySteps.pop();
  finished = null;
  noticeTime = 0;
  rate = 1;
  flashes = [];
  G.restore?.();
  display();
}
function end(ok, stars = 1, detail = '', heading = '') {
  if (finished) return;
  noticeTime = 0;
  $('notice').hidden = true;
  finished = { ok, stars: ok ? clamp(stars, 1, 3) : 0, detail, heading };
  if (ok) {
    if (!data.two) data.grades[L] = max(data.grades[L] || 0, finished.stars);
    save();
    flash(210, 196, honey, 24);
  }
  resultWait = reduce ? 0.22 : 0.74;
  releaseAll();
}
function reset(l = L) {
  resume();
  L = clamp(l | 0, 0, G.count - 1);
  data.level = L;
  save();
  historySteps = [];
  finished = null;
  flashes = [];
  T = acc = noticeTime = 0;
  rate = 1;
  R = random(719 + L * 2503);
  s = {};
  G.init();
  display();
}
function btn(name, fn, css = '') {
  let b = document.createElement('button');
  b.className = css;
  b.textContent = name;
  b.onclick = fn;
  return b;
}
function resume() {
  if ($('modal').open) $('modal').close();
  overlay = '';
  paused = false;
  releaseAll();
  lastClock = 0;
  invalidate();
}
function modal(kind) {
  releaseAll();
  overlay = kind;
  paused = true;
  let m = $('modal');
  m.replaceChildren();
  const el = (tag, value = '', cls = '') => {
    let e = document.createElement(tag);
    e.className = cls;
    e.textContent = value;
    m.append(e);
    return e;
  };
  const label = kind === 'result' ? finished.heading || (finished.ok ? 'win' : 'lose') : kind;
  if (kind === 'help') {
    let img = el('img');
    img.src = 'cover.webp';
    img.alt = '';
  }
  el('h2', t(label)).id = 'sheet-title';
  m.setAttribute('aria-labelledby', 'sheet-title');
  if (kind === 'pick') {
    let list = el('div');
    list.id = 'list';
    seq(G.count, (i) => {
      let button = btn(String(i + 1), () => reset(i), i === L ? 'here' : '');
      if (i === L) button.setAttribute('aria-current', 'true');
      let grade = document.createElement('small');
      grade.textContent = '★'.repeat(data.grades[i] || 0);
      button.append(grade);
      list.append(button);
    });
  }
  if (kind === 'help' || kind === 'pause') {
    const guide = el('div', '', 'sheet-guide');
    const lines = [G.tip ? G.tip() : t('tip'), t('guide')];
    if (G.help) lines.push(G.help());
    for (const text of lines) {
      const p = document.createElement('p');
      p.textContent = text;
      guide.append(p);
    }
  }
  if (kind === 'result') {
    resultWait = 0;
    if (finished.stars && !data.two)
      el('div', '★'.repeat(finished.stars) + '☆'.repeat(3 - finished.stars), 'medal');
    let detail = finished.detail;
    el('p', typeof detail === 'function' ? detail() : detail);
    if (finished.ok && Object.keys(data.grades).length === G.count && G.count > 1)
      el('strong', t('all') + ' · ' + G.count + '/' + G.count);
    G.prize?.(m);
  }
  if (!stored) {
    const message = el('p', t('store'));
    m.querySelector('.sheet-guide')?.append(message);
  }
  let row = el('div', '', 'line');
  if (kind === 'result') {
    row.append(btn(t('review'), resume));
    if (G.revise && historySteps.length) row.append(btn(t('retry'), undo));
    row.append(btn(t('reset'), () => reset(), !finished.ok ? 'primary' : ''));
    if (finished.ok)
      row.append(
        btn(
          t(G.count === 1 ? 'again' : L === G.count - 1 ? 'pick' : 'next'),
          () => (G.count > 1 && L === G.count - 1 ? modal('pick') : reset((L + 1) % G.count)),
          'primary',
        ),
      );
  } else row.append(btn(t('continue'), resume, 'primary'));
  if (!m.open) m.showModal();
  const guide = m.querySelector('.sheet-guide');
  if (guide) {
    // Keep the first line and the return button in view, even in landscape.
    if (guide.scrollHeight > guide.clientHeight) guide.tabIndex = 0;
    m.scrollTop = guide.scrollTop = 0;
  } else if (kind === 'pick') {
    const here = m.querySelector('#list .here');
    here?.focus({ preventScroll: true });
    here?.scrollIntoView({ block: 'nearest' });
  }
}
function ui() {
  document.title = t('title') + ' · Boopland';
  $('title').textContent = t('title');
  cv.setAttribute('aria-label', t('title') + ' · ' + t('tip'));
  for (let id of ['level', 'reset', 'help']) {
    let b = $(id);
    b.title = t(id === 'level' ? 'pick' : id);
    b.setAttribute('aria-label', b.title);
  }
  if (noticeTime > 0 && noticeText) $('notice').textContent = noticeText();
  if (overlay) modal(overlay);
  lastKey = '';
  invalidate();
  display();
}
function display() {
  const progress = L + 1 + ' / ' + G.count;
  if ($('level').textContent !== progress) $('level').textContent = progress;
  let help = G.tip ? G.tip() : t('tip');
  if ($('tip').textContent !== help) $('tip').textContent = help;
  const info = G.hud ? G.hud() : '';
  const best = data.grades[L] || 0;
  const label = info + (best && !data.two ? '   ·   ' + '★'.repeat(best) : '');
  if ($('hud').textContent !== label) $('hud').textContent = label;
  let list = finished
    ? [['result', t(finished.heading || (finished.ok ? 'win' : 'lose')), 'primary']]
    : [...(G.buttons?.() || [])];
  if (G.undo && !finished && !s.album && !s.play && !s.test) list.unshift('undo');
  if (G.live && !finished && !s.album) list.push(['pause', t('pause'), 'secondary']);
  actions = list
    .filter(Boolean)
    .map((x) => (Array.isArray(x) ? x : [x, t(x), x === 'undo' && !historySteps.length ? 'disabled' : '']));
  let k = JSON.stringify(actions);
  if (k !== lastKey) {
    lastKey = k;
    $('actions').replaceChildren(
      ...actions.map(([id, label, cls], j) => {
        let b = btn(
          label,
          () => {
            if (paused) return;
            if (id === 'pause' || id === 'result') modal(id);
            else if (id === 'undo') undo();
            else G.act(id);
            invalidate();
            display();
          },
          cls && cls !== 'disabled' ? cls : !j && cls !== 'disabled' ? 'primary' : '',
        );
        b.dataset.act = id;
        b.disabled = cls === 'disabled';
        return b;
      }),
    );
  }
  const hidden = noticeTime <= 0;
  if ($('notice').hidden !== hidden) $('notice').hidden = hidden;
}
function draw() {
  let scale = cv.width / 420;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.lineCap = c.lineJoin = 'round';
  c.clearRect(0, 0, 420, 440);
  c.save();
  G.draw();
  c.restore();
  for (let [x, y, a, u, b] of flashes)
    fade(1 - u, () => dot(x + cos(a) * u * 52, y + sin(a) * u * 52 + u * u * 22, 3, b, null));
}
function tick(d) {
  T += d;
  noticeTime = max(0, noticeTime - d);
  if (flashes.length) flashes = flashes.filter((f) => (f[3] += d * 2.5) < 1);
  if (!finished) G.step?.(d);
  else if (resultWait > 0 && (resultWait -= d) <= 0) modal('result');
}
function queueFrame() {
  if (framePending || paused || blurred || document.hidden) return;
  framePending = true;
  requestAnimationFrame(frame);
}
function invalidate() {
  paintPending = true;
  queueFrame();
}
function frame(now) {
  framePending = false;
  if (blurred) return;
  let elapsed = lastClock ? clamp((now - lastClock) / 1000, 0, 0.1) : 0;
  lastClock = now;
  if (!paused && !document.hidden) {
    acc += elapsed * rate;
    while (acc >= 1 / 60 && !paused) {
      tick(1 / 60);
      acc -= 1 / 60;
      paintPending = true;
    }
    // High-refresh displays can show several frames per simulation step.
    // Input still paints on the next frame, including during slow motion.
    if (paintPending) {
      paintPending = false;
      draw();
    }
    // Menus can be idle while game-specific previews, an AI turn or a
    // pending result still need time. The game can distinguish these from play.
    const clockNeeded = G.animating || G.running;
    const moving = finished ? resultWait > 0 : clockNeeded ? clockNeeded() : !!G.step;
    const more = moving || pressed.size || flashes.length || noticeTime > 0;
    if (!more || (noticeTime === 0 && !$('notice').hidden) || now - (frame.last || 0) > 80) {
      frame.last = now;
      display();
    }
    if (more) queueFrame();
    else lastClock = 0;
  }
}
function cancelPointer(id) {
  const p = pressed.get(id);
  if (!p) return;
  pressed.delete(id);
  invalidate();
  G.cancel?.(p.x, p.y, id);
}
function releaseAll() {
  for (const id of pressed.keys()) cancelPointer(id);
}
function pointer(e, kind) {
  if (paused || finished || (kind === 'down' && e.button !== 0)) return;
  let id = e.pointerId,
    r = cv.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 420) / r.width,
    y = ((e.clientY - r.top) * 440) / r.height;
  let held = pressed.has(id);
  if (kind === 'down') {
    if (pressed.size && !G.multi) return;
    cv.setPointerCapture(id);
    pressed.set(id, { x, y });
  } else if (!held) {
    if (kind === 'move' && G.hover) {
      G.hover(x, y);
      invalidate();
    }
    return;
  }
  if (kind === 'up' || kind === 'cancel') pressed.delete(id);
  invalidate();
  G[kind]?.(x, y, id);
  if (kind !== 'move') display();
}
function mount(game) {
  G = game;
  data.grades = cleanGrades(data.grades, G.count);
  if (data.clip || data.reel) {
    data.reel = savedClips(data);
    data.clip = data.reel[0];
  }
  for (let name of ['down', 'move', 'up', 'cancel'])
    cv.addEventListener('pointer' + name, (e) => pointer(e, name));
  // A browser can take capture away without delivering pointerup to the canvas.
  // Normal releases already removed the id. Keep the other player's touch alive.
  cv.addEventListener('lostpointercapture', (e) => cancelPointer(e.pointerId));
  function leaveGame() {
    const needsPause = G.live && !paused && !finished && G.running?.();
    releaseAll();
    if (needsPause) modal('pause');
    lastClock = 0;
  }
  window.addEventListener('blur', () => {
    blurred = true;
    leaveGame();
  });
  window.addEventListener('focus', () => {
    blurred = false;
    lastClock = 0;
    queueFrame();
  });
  $('level').onclick = () => modal('pick');
  $('reset').onclick = () => reset();
  $('help').onclick = () => modal('help');
  $('modal').oncancel = (e) => {
    e.preventDefault();
    resume();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leaveGame();
    else {
      lastClock = 0;
      queueFrame();
    }
  });
  window.addEventListener('keydown', (e) => {
    if (paused || finished || e.ctrlKey || e.metaKey || e.altKey) return;
    invalidate();
    if (e.key === 'Escape') {
      e.preventDefault();
      modal('pause');
    } else if (e.key.toLowerCase() === 'z' && actions.some(([id, , cls]) => id === 'undo' && cls !== 'disabled')) {
      e.preventDefault();
      if (!e.repeat) undo();
    } else G.key?.(e);
  });
  window.addEventListener('boopland:languagechange', ui);
  new ResizeObserver(() => {
    let k = clamp(Math.ceil((cv.clientWidth * devicePixelRatio) / 420), 2, 4);
    if (cv.width !== 420 * k) {
      cv.width = 420 * k;
      cv.height = 440 * k;
    }
    draw();
  }).observe(cv);
  reset(globalThis.BooplandFeed?.pick(G.count) ?? data.level);
  ui();
  draw();
  paintPending = false;
  queueFrame();
}
