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
  },
  "vi": {
      "daily": "Thách thức hàng ngày",
      "normal": "Trở lại cổ điển",
      "switchMode": "Để riêng. Thay đổi sẽ tải lại trò chơi.",
      "pool": "Dọn sạch sáu quả bóng trong ít đòn nhất có thể.",
      "fall": "Gạch rơi sau mỗi trận đấu.",
      "slide": "Hãy đáp ứng mục tiêu di chuyển để kiếm được một ngôi sao trong câu đố hôm nay.",
      "logic": "Bắt đầu từ trung tâm. Không cần đoán đâu.",
      "cards": "Đánh bại số set tốt nhất ngày hôm nay trong ít nước đi hơn mỗi chế độ trang phục.",
      "terrain": "Rừng và đồi thay đổi hàng ngày. Nghĩ lại đường đi của mình đi.",
      "manor": "Phòng hôm nay có người thắng. Bắt đầu mỗi chương với 40 bước.",
      "seats": "Mỗi ngày đều có những ước muốn mới. Làm mọi người vui vẻ.",
      "town": "Mỗi ngày một thị trấn mới. Bắt đầu với 4 lần đổi.",
      "wind": "Địa hình và gió ngày hôm nay, ít bắn đặc biệt hơn.",
      "extra": "Thách thức chuyên gia",
      "rope": "12 câu đố dây mới với gió và những cái gai di chuyển.",
      "hook": "12 tuyến mới. Thời gian giải phóng cho các khoảng trống khác nhau.",
      "golf": "Chín lỗ mới. Cố gắng kết thúc dưới par.",
      "jump": "Đặt một lần trong không trung mỗi lần nhảy. Đặt dấu để ra ngoài.",
      "counter": "Bắt đầu với một viên. Parries phục hồi một, lên đến ba.",
      "combo": "Tất cả công cụ từ vòng. Cả hai bên đều có thể sử dụng hai viên đạn mỗi phát.",
      "target": "Mục tiêu",
      "best": "Tốt nhất hôm nay"
    },
  "tr": {
      "daily": "Günlük zorluk",
      "normal": "Klasiğe dön",
      "switchMode": "Farklı kaydetme. Değiştirme oyunu yeniden yükler.",
      "pool": "Altı topu mümkün olduğunca az atışla temizle.",
      "fall": "Her maçtan sonra taşlar düşer.",
      "slide": "Günümüz bulmacasında yıldız kazanmak için hareket hedefini karşıla.",
      "logic": "Merkezden başla. Tahmin etmeye gerek yok.",
      "cards": "Günümüzün en iyi set sayısını, renk modunda daha az hamle ile yen.",
      "terrain": "Ormanlar ve tepeler her gün değişiyor. Yolunuzu yeniden düşünün.",
      "manor": "Bugün oda çekimi. Her bölüme 40 adımla başla.",
      "seats": "Her gün yeni dileğim. Herkesi mutlu et.",
      "town": "Her gün yeni bir şehir. Dört değişimle başla.",
      "wind": "Günümüzde arazi ve rüzgarlar daha az özel atışa izin veriyor.",
      "extra": "Uzmanlar meydan okudu",
      "rope": "12 yeni ip puzzle'ı fırtına ve hareketli dikenlerle.",
      "hook": "12 yeni rota. Değişik boşluklar için zaman serbest bırakılır.",
      "golf": "Dokuz yeni delik. Par altında bitirmek için çalışın.",
      "jump": "Atlamada havada bir kez yerleştirilir. Çıkma damgasını al.",
      "counter": "Bir atışla başla. Parries bir, üçe kadar geri döner.",
      "combo": "İlk turdan bütün araçlar. Her iki taraf da bir vuruşta iki tane kullanabilir.",
      "target": "Hedef",
      "best": "Bugün en iyi"
    },
  "id": {
      "daily": "Tantangan harian",
      "normal": "Kembali ke klasik",
      "switchMode": "Memisahkan simpanan. Menggantinya akan memuat ulang permainan.",
      "pool": "Hapus enam bola dalam setidaknya tembakan yang mungkin.",
      "fall": "Ubin jatuh setelah setiap pertandingan.",
      "slide": "Temukan target untuk mendapatkan bintang pada teka-teki hari ini.",
      "logic": "Mulai dari pusat. Tidak perlu menebak.",
      "cards": "Mengalahkan jumlah set terbaik hari ini dalam lebih sedikit gerakan per mode suit.",
      "terrain": "Hutan dan bukit berpindah setiap hari. Pikirkan ulang rutemu.",
      "manor": "Ruangan hari ini draw. Mulai setiap bab dengan 40 langkah.",
      "seats": "Harapan baru setiap hari. Buat semua orang bahagia.",
      "town": "Kota baru setiap hari. Mulai dengan empat swap.",
      "wind": "Terowongan dan angin hari ini, dengan sedikit tembakan khusus.",
      "extra": "Tantangan ahli",
      "rope": "12 teka-teki tali baru dengan guncangan dan tumpukan bergerak.",
      "hook": "12 rute baru. Waktu rilis untuk beragam celah.",
      "golf": "Sembilan lubang baru. Cobalah untuk menyelesaikan di bawah par.",
      "jump": "Tempatkan sekali di udara per lompatan. Dapatkan stempel untuk keluar.",
      "counter": "Mulai dengan satu tembakan. Parries memulihkan satu, sampai tiga.",
      "combo": "Semua alat dari putaran pertama. Kedua pihak dapat menggunakan dua per tembakan.",
      "target": "Tantangan",
      "best": "Terbaik hari ini"
    },
  "zh-TW": {
      "daily": "每日挑戰",
      "normal": "返回普通模式",
      "switchMode": "獨立存檔，切換時重新載入。",
      "pool": "六球殘局，儘量少用杆。",
      "fall": "每次配對後，上方圖案會落下。",
      "slide": "每個尺寸每天一題。步數不超過目標即可摘星。",
      "logic": "從中央開始，整盤可用數字推理。",
      "cards": "按花色難度記錄今日收齊的套數，同套數比步數。",
      "terrain": "森林和高地每天換位，重新規劃進攻路線。",
      "manor": "每日同一組房間，每章起步只有 40 步。",
      "seats": "每天一套新心願，找到讓所有人滿意的排法。",
      "town": "建築每天重新排布，開局有四次換位機會。",
      "wind": "今日地形與風序固定，特種彈藥更少。",
      "extra": "進階挑戰",
      "rope": "12 道新繩謎，留意氣流和移動尖刺。",
      "hook": "12 條新路線，變距掛點考驗鬆手時機。",
      "golf": "第二球場有 9 個新洞，試試低於標準桿。",
      "jump": "每次離地可空中放置一次，集齊本房郵票才能過門。",
      "counter": "開局只有 1 發墨水，格擋反擊可補 1 發，最多 3 發。",
      "combo": "雙方從首局就有全部道具，每次出手前可連用兩件。",
      "target": "目標",
      "best": "今日最佳"
    },
  "ru": {
      "daily": "Ежедневный вызов",
      "normal": "Возвращение к классическому",
      "switchMode": "Раздельные сохранения. Переключение перезагружает игру.",
      "pool": "Очистить шесть шариков в как можно меньше выстрелов, как возможно.",
      "fall": "Плитки падают после каждой игры.",
      "slide": "Встреча с целью перемещения, чтобы заработать звезду на сегодняшний головоломки.",
      "logic": "Начните в центре. Не нужно гадать.",
      "cards": "Побеждайте сегодняшний лучший счет сета за меньшее количество ходов в режиме цвета.",
      "terrain": "Леса и холмы меняются каждый день. Пересмотрите свой маршрут.",
      "manor": "Сегодня в комнате ждёт нас ждёт. Начните каждую главу с 40 шагов.",
      "seats": "Новые желания каждый день. Сделайте всех счастливыми.",
      "town": "Каждый день новый город. Начните с четырех свопов.",
      "wind": "Сегодняшний рельеф и ветры, с меньшим количеством специальных ударов.",
      "extra": "Экспертный вызов",
      "rope": "12 новых веревочных головоломок с порывами ветра и движущимися шпилями.",
      "hook": "12 новых маршрутов. Время выпуска для различных пробелов.",
      "golf": "Девять новых лунок. Попробуйте закончить под пар.",
      "jump": "Место один раз в воздухе за прыжок. Получите печать для выхода.",
      "counter": "Начните с одного выстрела. Парри восстанавливает один, до трех.",
      "combo": "Все инструменты с первого раунда. Обе стороны могут использовать по два за один выстрел.",
      "target": "Проблемы",
      "best": "Лучшее сегодня"
    },
  "it": {
      "daily": "La sfida quotidiana",
      "normal": "Ritorno al classico",
      "switchMode": "Salvataggi separati. Il cambio ricarica il gioco.",
      "pool": "Cancellare sei palle in meno colpi possibile.",
      "fall": "Piastrelle cadono dopo ogni partita.",
      "slide": "Incontra il bersaglio di movimento per guadagnare una stella sul puzzle di oggi.",
      "logic": "Inizia dal centro. Non c'è bisogno di indovinare.",
      "cards": "Battere il miglior set count di oggi in meno mosse per modalità di seme.",
      "terrain": "Foreste e colline si spostano quotidianamente. Ripensa il tuo percorso.",
      "manor": "La stanza di oggi disegna. Inizia ogni capitolo con 40 passi.",
      "seats": "Nuovi desideri ogni giorno. Rendi tutti felici.",
      "town": "Una nuova città ogni giorno. Inizia con quattro swap.",
      "wind": "Terreno e venti di oggi, con meno colpi speciali.",
      "extra": "La sfida degli esperti",
      "rope": "12 nuovi puzzle di corda con raffiche e picchi mobili.",
      "hook": "12 nuove rotte. Rilascio di tempo per vari gap.",
      "golf": "Nove nuove buche. Cercare di finire sotto il par.",
      "jump": "Posizionare una volta in aria per salto. Prendi il timbro per uscire.",
      "counter": "Inizia con un colpo. Le parate ne ripristinano uno, fino a tre.",
      "combo": "Tutti gli strumenti dal primo round. Entrambi i lati possono usare due per colpo.",
      "target": "Le sfide",
      "best": "Il migliore oggi"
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
