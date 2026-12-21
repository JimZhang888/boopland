'use strict';
const $ = (id) => document.getElementById(id);
const commonLines = `help 玩法|How to play|遊び方|놀이 방법|Règles|Spielregeln|Cómo jugar|Como jogar
pick 选关|Stages|ステージ|단계|Niveaux|Level|Niveles|Fases
reset 重来|Retry|やり直す|다시|Rejouer|Neustart|Reintentar|Repetir
undo 撤回|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer
continue 继续|Resume|続ける|계속|Continuer|Weiter|Seguir|Continuar
pause 暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
next 下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima
win 完成啦！|Well done!|できた！|성공!|Bravo !|Geschafft!|¡Muy bien!|Muito bem!
lose 差一点！|Try again|もう一度|다시 도전|Encore un essai|Noch einmal|¡Otra vez!|Tente de novo
all 全部完成|Collection complete|全制覇|모두 완료|Série complète|Alles geschafft|Colección completa|Coleção completa
record 最佳|Best|記録|최고|Record|Rekord|Récord|Recorde
play 出发|Go|スタート|출발|Go|Los|Ir|Ir
run 试一试|Test|試す|시험|Tester|Testen|Probar|Testar
slow 慢放|Slow|スロー|느리게|Ralenti|Zeitlupe|Lento|Devagar
replay 回看|Replay|再生|다시 보기|Revoir|Ansehen|Repetir|Rever
edit 调整|Edit|調整|조정|Modifier|Ändern|Ajustar|Ajustar
change 换一组|Shuffle|入れ替え|바꾸기|Changer|Wechseln|Cambiar|Trocar
two 双人|2 players|二人|2인|À deux|Zu zweit|2 jugadores|Dupla
one 单人|Solo|一人|혼자|Solo|Solo|Solo|Solo
match 对局|Match|対戦|대전|Partie|Partie|Partida|Partida
player 玩家|Player|プレイヤー|선수|Joueur|Spieler|Jugador|Jogador
cpu 电脑|CPU|CPU|컴퓨터|Ordi|CPU|CPU|CPU
draw 平局|Draw|引き分け|무승부|Égalité|Remis|Empate|Empate
score 得分|Score|得点|점수|Score|Punkte|Puntos|Pontos
move 步数|Moves|手数|이동|Coups|Züge|Movimientos|Passos
goal 目标|Goal|目標|목표|Objectif|Ziel|Meta|Meta
hint 提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
wrong 再观察一下|Look again|よく見て|다시 보세요|Regardez encore|Schau genau|Mira de nuevo|Olhe de novo
ok 确定|OK|決定|확인|OK|OK|Listo|OK
save 保存|Save|保存|저장|Garder|Sichern|Guardar|Salvar
saved 已保存|Saved|保存済み|저장됨|Enregistré|Gespeichert|Guardado|Salvo
album 收藏册|Album|アルバム|앨범|Album|Album|Álbum|Álbum
empty 暂无记录|No records yet|記録なし|기록 없음|Aucune partie|Noch leer|Sin partidas|Sem registros
clear 清空|Clear|消す|비우기|Effacer|Leeren|Borrar|Limpar
stop 停止|Stop|停止|정지|Arrêter|Stopp|Parar|Parar
time 时间|Time|時間|시간|Temps|Zeit|Tiempo|Tempo
light 轻|Light|軽い|가벼움|Léger|Leicht|Ligero|Leve
heavy 重|Heavy|重い|무거움|Lourd|Schwer|Pesado|Pesado
done 完成|Finish|完了|완료|Finir|Fertig|Finalizar|Concluir
skip 等待|Wait|待つ|대기|Attendre|Warten|Esperar|Esperar
lock 卡住了|Blocked|動かない|막힘|Bloqué|Blockiert|Bloqueado|Travado
full 位置已满|No room|満杯|가득 참|Plein|Voll|Lleno|Cheio
miss 没接住|Missed|ミス|놓쳤어요|Raté|Verpasst|Fallaste|Errou
normal 常速|Normal|通常|보통|Normal|Normal|Normal|Normal
prev 上一个|Previous|前へ|이전|Précédent|Zurück|Anterior|Anterior
again 再来一局|Again|もう一局|한 번 더|Encore|Nochmal|Otra ronda|Outra vez
review 看现场|Inspect|確認|확인하기|Observer|Ansehen|Ver|Ver
turn 回合|Turn|ターン|차례|Tour|Zug|Turno|Turno
tap 点按|Tap|タップ|누르기|Toucher|Tippen|Tocar|Tocar
retry 撤回再试|Undo & retry|一手戻す|한 수 무르기|Revenir|Korrigieren|Corregir|Corrigir
store 仅本次有效|This session only|今回のみ|이번만|Session seulement|Nur vorübergehend|Solo esta sesión|Só nesta sessão`;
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
let data = { grades: {}, level: 0 },
  stored = true;
try {
  Object.assign(data, JSON.parse((globalThis.BooplandFeed?.storage ?? localStorage).getItem(key)) || {});
} catch {}
function save() {
  try {
    (globalThis.BooplandFeed?.storage ?? localStorage).setItem(key, JSON.stringify(data));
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
  pressed = new Map(),
  flashes = [],
  R,
  rate = 1,
  actions = [],
  lastKey = '',
  lastClock = 0,
  acc = 0,
  overlay = '';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function flash(x, y, b = honey, n = 8) {
  if (!reduce) for (let j = 0; j < n; j++) flashes.push([x, y, (j * tau) / n, 0, b]);
}
function tell(k, extra = '', seconds = 1.6) {
  noticeTime = seconds;
  $('notice').textContent = t(k) + ' ' + extra;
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
  el('h2', t(label));
  if (kind === 'pick') {
    let list = el('div');
    list.id = 'list';
    seq(G.count, (i) => {
      let button = btn(String(i + 1), () => reset(i), i === L ? 'here' : '');
      let grade = document.createElement('small');
      grade.textContent = '★'.repeat(data.grades[i] || 0);
      button.append(grade);
      list.append(button);
    });
  }
  if (kind === 'help' || kind === 'pause') {
    el('p', G.tip ? G.tip() : t('tip'));
    el('p', t('guide'));
    if (G.help) el('p', G.help());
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
  if (!stored) el('p', t('store'));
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
  if (overlay) modal(overlay);
  lastKey = '';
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
  $('notice').hidden = noticeTime <= 0;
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
  flashes = flashes.filter((f) => (f[3] += d * 2.5) < 1);
  if (!finished) G.step?.(d);
  else if (resultWait > 0 && (resultWait -= d) <= 0) modal('result');
}
function frame(now) {
  let elapsed = lastClock ? clamp((now - lastClock) / 1000, 0, 0.1) : 0;
  lastClock = now;
  if (!paused && !document.hidden) {
    acc += elapsed * rate;
    while (acc >= 1 / 60 && !paused) {
      tick(1 / 60);
      acc -= 1 / 60;
    }
    draw();
    if ((noticeTime === 0 && !$('notice').hidden) || now - (frame.last || 0) > 80) {
      frame.last = now;
      display();
    }
  }
  requestAnimationFrame(frame);
}
function cancelPointer(id) {
  const p = pressed.get(id);
  if (!p) return;
  pressed.delete(id);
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
    if (kind === 'move') G.hover?.(x, y);
    return;
  }
  if (kind === 'up' || kind === 'cancel') pressed.delete(id);
  G[kind]?.(x, y, id);
  if (kind !== 'move') display();
}
function mount(game) {
  G = game;
  for (let name of ['down', 'move', 'up', 'cancel'])
    cv.addEventListener('pointer' + name, (e) => pointer(e, name));
  // A browser can take capture away without delivering pointerup to the canvas.
  // Normal releases already removed the id. Keep the other player's touch alive.
  cv.addEventListener('lostpointercapture', (e) => cancelPointer(e.pointerId));
  window.addEventListener('blur', releaseAll);
  $('level').onclick = () => modal('pick');
  $('reset').onclick = () => reset();
  $('help').onclick = () => modal('help');
  $('modal').oncancel = (e) => {
    e.preventDefault();
    resume();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      releaseAll();
      if (G.live && !paused && !finished) modal('pause');
    }
    lastClock = 0;
  });
  window.addEventListener('keydown', (e) => {
    if (paused || finished || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') modal('pause');
    else if (e.key === 'z' && G.undo && !s.album && !s.play && !s.test) undo();
    else G.key?.(e);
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
  requestAnimationFrame(frame);
}
