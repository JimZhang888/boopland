// A day's seed stays fixed for the lifetime of a run, even across midnight.
(() => {
  'use strict';
  const I = window.BooplandI18n;
  I.register('paperTrial', {
  "zh-CN": {
    "daily": "每日挑战",
    "normal": "返回普通模式",
    "switchMode": "独立存档，切换时重新载入。",
    "pool": "六球残局，尽量少用杆。",
    "fall": "每次配对后，上方图案会落下。",
    "slide": "每个尺寸每天一题。步数不超过目标即可摘星。",
    "logic": "从中央开始，整盘可用数字推理。",
    "cards": "按花色难度记录今日收齐的套数，同套数比步数。",
    "terrain": "森林和高地每天换位，重新规划进攻路线。",
    "manor": "每日同一组房间，每章起步只有 40 步。",
    "seats": "每天一套新心愿，找到让所有人满意的排法。",
    "town": "建筑每天重新排布，开局有四次换位机会。",
    "wind": "今日地形与风序固定，特种弹药更少。",
    "extra": "进阶挑战",
    "rope": "12 道新绳谜，留意气流和移动尖刺。",
    "hook": "12 条新路线，变距挂点考验松手时机。",
    "golf": "第二球场有 9 个新洞，试试低于标准杆。",
    "jump": "每次离地可空中放置一次，集齐本房邮票才能过门。",
    "counter": "开局只有 1 发墨水，格挡反击可补 1 发，最多 3 发。",
    "combo": "双方从首局就有全部道具，每次出手前可连用两件。",
    "target": "目标",
    "best": "今日最佳"
  },
  "en": {
    "daily": "Daily challenge",
    "normal": "Return to classic",
    "switchMode": "Separate saves. Switching reloads the game.",
    "pool": "Clear six balls in as few shots as possible.",
    "fall": "Tiles fall after each match.",
    "slide": "Meet the move target to earn a star on today’s puzzle.",
    "logic": "Start in the center. No guessing needed.",
    "cards": "Beat today’s best set count in fewer moves per suit mode.",
    "terrain": "Forests and hills shift daily. Rethink your route.",
    "manor": "Today's room draws. Start each chapter with 40 steps.",
    "seats": "New wishes every day. Make everyone happy.",
    "town": "A new town every day. Start with four swaps.",
    "wind": "Today's terrain and winds, with fewer special shots.",
    "extra": "Expert challenge",
    "rope": "12 new rope puzzles with gusts and moving spikes.",
    "hook": "12 new routes. Time releases for varying gaps.",
    "golf": "Nine new holes. Try to finish under par.",
    "jump": "Place once in midair per jump. Get the stamp to exit.",
    "counter": "Start with one shot. Parries restore one, up to three.",
    "combo": "All tools from round one. Both sides may use two per shot.",
    "target": "Target",
    "best": "Best today"
  },
  "ja": {
    "daily": "毎日チャレンジ",
    "normal": "通常モードに戻る",
    "switchMode": "別のセーブで再読み込みします。",
    "pool": "6球を少ないショットで落とそう。",
    "fall": "消すたびに上の絵が落ちます。",
    "slide": "サイズごとに毎日1問。最短手に挑戦。",
    "logic": "中央から開始。推理だけで解けます。",
    "cards": "花色数ごとに今日の配札に再挑戦。",
    "terrain": "森と丘の配置が毎日変わります。",
    "manor": "日替わりの部屋。各章は40歩で開始。",
    "seats": "日替わりの希望を全員分かなえよう。",
    "town": "毎日変わる町。最初の入れ替えは4回。",
    "wind": "日替わりの地形と風。特殊弾は少なめ。",
    "extra": "上級チャレンジ",
    "rope": "風と動くトゲに注意。新作12問。",
    "hook": "間隔の異なるフックで新しい12コースに挑戦。",
    "golf": "新しい9ホールでアンダーパーを狙おう。",
    "jump": "空中設置はジャンプごとに1回。切手も集めて出口へ。",
    "counter": "初弾は1発。反撃で1発回復、最大3発。",
    "combo": "初戦から全道具が使え、双方とも発射前に2個まで使用可。",
    "target": "目標",
    "best": "今日のベスト"
  },
  "ko": {
    "daily": "오늘의 도전",
    "normal": "일반 모드로",
    "switchMode": "별도 저장되며 전환 시 다시 불러옵니다.",
    "pool": "최소 타수로 6개를 넣어요.",
    "fall": "짝을 맞추면 타일이 내려와요.",
    "slide": "크기별로 하루 한 퍼즐을 최소 이동으로 풀어요.",
    "logic": "중앙부터 시작해 추측 없이 풀어요.",
    "cards": "무늬 수별로 오늘의 패를 다시 풀어요.",
    "terrain": "숲과 언덕 배치가 매일 달라져요.",
    "manor": "오늘의 방. 장마다 40걸음으로 시작해요.",
    "seats": "매일 바뀌는 소원을 모두 이뤄요.",
    "town": "매일 새 배치로 네 번 교환하며 시작해요.",
    "wind": "오늘의 지형과 바람. 특수탄이 적어요.",
    "extra": "고급 도전",
    "rope": "바람과 움직이는 가시가 있는 새 퍼즐 12개.",
    "hook": "간격이 다른 고리로 새 경로 12개에 도전해요.",
    "golf": "새 홀 9개를 언더파로 마쳐 보세요.",
    "jump": "점프마다 공중 설치 한 번. 우표도 모아야 나가요.",
    "counter": "한 발로 시작해 반격마다 한 발씩 최대 세 발까지 채워요.",
    "combo": "첫판부터 모든 도구를 쓸 수 있고 양쪽 모두 발사 전 두 번 사용해요.",
    "target": "목표",
    "best": "오늘 최고"
  },
  "fr": {
    "daily": "Défi du jour",
    "normal": "Mode classique",
    "switchMode": "Sauvegarde séparée. Le jeu se recharge.",
    "pool": "Rentrez six billes en un minimum de coups.",
    "fall": "Les tuiles tombent après chaque paire.",
    "slide": "Un puzzle par taille et par jour. Jouez en peu de coups.",
    "logic": "Départ au centre. La logique suffit.",
    "cards": "Retentez la donne du jour par nombre de couleurs.",
    "terrain": "Forêts et collines changent chaque jour.",
    "manor": "Pièces du jour. 40 pas au départ de chaque chapitre.",
    "seats": "De nouveaux souhaits chaque jour. Comblez tout le monde.",
    "town": "Nouvelle ville chaque jour. Quatre échanges au départ.",
    "wind": "Relief et vents du jour, moins de tirs spéciaux.",
    "extra": "Défi expert",
    "rope": "12 énigmes inédites avec vent et pics mobiles.",
    "hook": "12 parcours inédits aux écarts variés.",
    "golf": "Neuf nouveaux trous. Visez sous le par.",
    "jump": "Une pose en vol par saut. Prenez le timbre pour sortir.",
    "counter": "Un tir au départ. Chaque parade en rend un, jusqu’à trois.",
    "combo": "Tous les outils dès le début, deux par tir pour chaque camp.",
    "target": "Objectif",
    "best": "Record du jour"
  },
  "de": {
    "daily": "Tagesaufgabe",
    "normal": "Zum normalen Spiel",
    "switchMode": "Eigener Spielstand. Wechsel lädt neu.",
    "pool": "Sechs Kugeln mit möglichst wenigen Stößen.",
    "fall": "Nach jedem Paar fallen die Steine nach unten.",
    "slide": "Pro Größe täglich ein Puzzle. Spare Züge.",
    "logic": "Start in der Mitte. Kein Raten nötig.",
    "cards": "Je Farbanzahl täglich dieselbe Austeilung.",
    "terrain": "Wälder und Hügel wechseln täglich die Lage.",
    "manor": "Tägliche Räume. Pro Kapitel 40 Schritte zum Start.",
    "seats": "Täglich neue Wünsche. Erfülle sie alle.",
    "town": "Täglich neue Stadt mit vier Starttauschen.",
    "wind": "Heutiges Gelände und Wind mit weniger Spezialmunition.",
    "extra": "Profi-Aufgabe",
    "rope": "12 neue Seilrätsel mit Wind und beweglichen Spitzen.",
    "hook": "12 neue Strecken mit wechselnden Abständen.",
    "golf": "Neun neue Löcher. Bleib unter Par.",
    "jump": "Einmal pro Sprung in der Luft legen. Die Marke öffnet den Ausgang.",
    "counter": "Ein Schuss zum Start. Jede Parade füllt einen nach, maximal drei.",
    "combo": "Alle Werkzeuge ab Runde eins. Beide Seiten dürfen zwei pro Schuss nutzen.",
    "target": "Ziel",
    "best": "Tagesrekord"
  },
  "es": {
    "daily": "Reto diario",
    "normal": "Volver al modo normal",
    "switchMode": "Guardado aparte. El juego se recarga.",
    "pool": "Emboca seis bolas con pocos tiros.",
    "fall": "Las fichas caen al formar parejas.",
    "slide": "Un puzle por tamaño y día. Reduce tus pasos.",
    "logic": "Empieza en el centro. No hace falta adivinar.",
    "cards": "Repite el reparto diario para cada número de palos.",
    "terrain": "Los bosques y las colinas cambian cada día.",
    "manor": "Salas del día. Empieza cada capítulo con 40 pasos.",
    "seats": "Cumple los nuevos deseos de cada día.",
    "town": "Nueva ciudad diaria con cuatro intercambios iniciales.",
    "wind": "Terreno y viento del día con menos munición especial.",
    "extra": "Reto experto",
    "rope": "12 nuevos puzles con viento y pinchos móviles.",
    "hook": "12 rutas nuevas con intervalos variables.",
    "golf": "Nueve hoyos nuevos. Intenta bajar del par.",
    "jump": "Coloca una vez en el aire por salto. Recoge el sello para salir.",
    "counter": "Empieza con un tiro. Cada bloqueo recupera uno, hasta tres.",
    "combo": "Todo desde el inicio. Ambos pueden usar dos objetos por tiro.",
    "target": "Meta",
    "best": "Récord de hoy"
  },
  "pt-BR": {
    "daily": "Desafio diário",
    "normal": "Voltar ao modo normal",
    "switchMode": "Salvamento separado. O jogo será recarregado.",
    "pool": "Encaçape seis bolas com poucas tacadas.",
    "fall": "As peças caem a cada par.",
    "slide": "Um desafio por tamanho e dia. Use poucos movimentos.",
    "logic": "Comece no centro. Basta usar a lógica.",
    "cards": "Repita a partida diária de cada número de naipes.",
    "terrain": "Florestas e colinas mudam a cada dia.",
    "manor": "Salas do dia. Comece cada capítulo com 40 passos.",
    "seats": "Realize os novos desejos de cada dia.",
    "town": "Cidade diária com quatro trocas iniciais.",
    "wind": "Terreno e ventos do dia com menos munição especial.",
    "extra": "Desafio avançado",
    "rope": "12 novos desafios com vento e espinhos móveis.",
    "hook": "12 novos percursos com distâncias variadas.",
    "golf": "Nove novos buracos. Tente ficar abaixo do par.",
    "jump": "Uma colocação no ar por salto. Pegue o selo para sair.",
    "counter": "Comece com um tiro. Cada defesa recupera um, até três.",
    "combo": "Todos os itens desde o início. Cada lado pode usar dois por disparo.",
    "target": "Meta",
    "best": "Recorde de hoje"
  }
});
  const t = key => I.t('paperTrial.' + key);
  const mode = document.currentScript.dataset.mode || 'daily';
  const url = new URL(location.href), active = url.searchParams.get('trial') === mode;
  const now = new Date(), date = now.getFullYear()*10000 + (now.getMonth()+1)*100 + now.getDate();
  const slug = url.pathname.split('/').at(-2);
  const suffix = active ? (mode === 'extra' ? '-extra-v1' : '-daily-' + date) : '';
  const stamp = 'boopland-trial-' + slug;
  let done = false;
  try { done = localStorage.getItem(stamp) === String(date); } catch {}
  function seed(stream = 0) {
    let h = date;
    for (const c of slug + '/' + stream) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) || 1;
  }
  function random(stream) {
    let x = seed(stream);
    return () => {
      x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
      return (x >>> 0) / 4294967296;
    };
  }
  const help = document.getElementById('help') || document.getElementById('helpButton');
  const mark = document.createElement('span');
  mark.className = 'trial-mark';
  mark.setAttribute('aria-hidden','true');
  help.classList.add('trial-help');
  help.append(mark);
  const card = document.createElement('section');
  card.className = 'trial-card';
  const link = document.createElement('a'), note = document.createElement('span');
  card.append(link,note);
  if (active) url.searchParams.delete('trial');
  else url.searchParams.set('trial',mode);
  function updateLink() {
    if (url.searchParams.has('lang')) url.searchParams.set('lang',I.language);
    link.href = url.href;
  }
  updateLink();
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    updateLink();
    location.replace(link.href);
  });
  let rule;
  function refresh() {
    mark.textContent = done ? '✓' : '★';
    mark.classList.toggle('active',active);
    if (!mark.isConnected) help.append(mark);
    help.title = [help.getAttribute('aria-label'), t(mode)].filter(Boolean).join(' · ');
    if (!rule) return;
    link.textContent = active ? '← ' + t('normal') : t(mode) + ' →';
    note.textContent = (done ? '✓ ' : '') + (active ? t(mode)+' · ' : '') +
      (mode==='daily' ? (now.getMonth()+1)+'/'+now.getDate()+' · ' : '') + t(rule)+' '+t('switchMode');
  }
  function mount(parent, key) {
    rule = key;
    refresh();
    if (['pool','rope','hook','golf','manor'].includes(key)) parent.prepend(card);
    else parent.append(card);
  }
  function win() {
    if (!active || done) return;
    done = true;
    try { localStorage.setItem(stamp, String(date)); } catch {}
    refresh();
  }
  refresh();
  window.addEventListener('boopland:languagechange',refresh);
  window.PaperTrial = Object.freeze({active,suffix,seed,random,mount,win,t});
})();
