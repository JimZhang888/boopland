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
    "slide": "One puzzle per size each day. Finish within the move limit to earn a star.",
    "logic": "Start in the center. The numbers are enough to solve the whole board.",
    "cards": "Daily records are kept by suit count. Complete more sets, then try to do it in fewer moves.",
    "terrain": "Forests and hills shift daily. Rethink your route.",
    "manor": "The same rooms appear all day. Each chapter starts with just 40 steps.",
    "seats": "New wishes every day. Make everyone happy.",
    "town": "Buildings move each day. You start with four swaps.",
    "wind": "The terrain and wind sequence stay the same all day. You get fewer special shots.",
    "extra": "Expert challenge",
    "rope": "12 new rope puzzles with gusts and moving spikes.",
    "hook": "12 new routes. The anchors are spaced unevenly, so time each release.",
    "golf": "Nine new holes on the second course. Try to finish under par.",
    "jump": "Place one seed in midair per jump. Collect every stamp in the room to exit.",
    "counter": "Start with one shot. Parries restore one, up to three.",
    "combo": "Both sides have all items from round one. You can use two in a row before each shot.",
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
      "daily": "Thử thách mỗi ngày",
      "normal": "Về chế độ thường",
      "switchMode": "Mỗi chế độ lưu riêng. Đổi chế độ sẽ tải lại trò chơi.",
      "pool": "Đưa cả sáu bi vào lỗ với ít cú đánh nhất có thể.",
      "fall": "Sau mỗi lần ghép đôi, các hình phía trên sẽ rơi xuống.",
      "slide": "Mỗi cỡ có một câu đố mới mỗi ngày. Không vượt quá số bước mục tiêu để nhận sao.",
      "logic": "Bắt đầu từ ô giữa. Dựa vào các con số, bạn có thể giải cả bàn mà không cần đoán.",
      "cards": "Kỷ lục hôm nay tính riêng theo số chất. Ưu tiên số bộ đã gom, nếu bằng nhau thì ai ít bước hơn sẽ thắng.",
      "terrain": "Rừng và cao nguyên đổi chỗ mỗi ngày. Hãy chọn lại đường tiến công.",
      "manor": "Các phòng giữ nguyên trong ngày. Mỗi chương chỉ có 40 bước lúc bắt đầu.",
      "seats": "Mỗi ngày có những mong muốn mới. Xếp chỗ sao cho ai cũng hài lòng.",
      "town": "Các tòa nhà đổi chỗ mỗi ngày. Bạn có bốn lượt đổi chỗ lúc bắt đầu.",
      "wind": "Địa hình và thứ tự gió cố định trong ngày. Bạn có ít đạn đặc biệt hơn.",
      "extra": "Thử thách nâng cao",
      "rope": "12 câu đố dây mới. Coi chừng luồng gió và gai di động.",
      "hook": "12 tuyến mới. Các điểm móc cách nhau không đều, hãy chọn đúng lúc buông tay.",
      "golf": "Sân thứ hai có 9 lỗ mới. Thử hoàn thành dưới par.",
      "jump": "Mỗi lần rời đất, bạn được đặt một hạt trên không. Thu đủ tem trong phòng để mở cửa.",
      "counter": "Bắt đầu với một phát mực. Đỡ đòn phản công để hồi một phát, tối đa ba phát.",
      "combo": "Hai bên đều có đủ vật phẩm từ ván đầu. Trước mỗi lần bắn có thể dùng liền hai món.",
      "target": "Mục tiêu",
      "best": "Tốt nhất hôm nay"
    },
  "tr": {
      "daily": "Günlük görev",
      "normal": "Normal moda dön",
      "switchMode": "Her mod ayrı kaydedilir. Modu değiştirince oyun yeniden yüklenir.",
      "pool": "Altı topu en az vuruşla ceplere sok.",
      "fall": "Her eşleştirmeden sonra üstteki taşlar aşağı düşer.",
      "slide": "Her boyuta her gün yeni bir bulmaca gelir. Yıldız için hamle sınırını aşma.",
      "logic": "Ortadan başla. Tüm alanı sayılardan yola çıkarak tahmin etmeden çözebilirsin.",
      "cards": "Günün rekoru her renk sayısı için ayrı tutulur. En çok seriyi tamamla. Eşitlikte az hamle kazanır.",
      "terrain": "Ormanların ve tepelerin yeri her gün değişir. Hücum rotanı yeniden planla.",
      "manor": "Odalar gün boyunca aynı kalır. Her bölüme sadece 40 adımla başlarsın.",
      "seats": "Her gün yeni istekler var. Herkesi memnun edecek bir oturma düzeni bul.",
      "town": "Binalar her gün yeniden dizilir. Başlangıçta dört kez yer değiştirebilirsin.",
      "wind": "Arazi ve rüzgâr sırası gün boyu aynı kalır. Özel mühimmatın daha az.",
      "extra": "İleri seviye",
      "rope": "12 yeni ip bulmacası. Hava akımlarına ve hareketli dikenlere dikkat et.",
      "hook": "12 yeni rota. Kancalar arasındaki mesafe değişir. Doğru anda bırak.",
      "golf": "İkinci sahada 9 yeni delik var. Parın altında bitirmeyi dene.",
      "jump": "Her sıçrayışta havaya bir tohum bırakabilirsin. Kapıdan geçmek için odadaki tüm pulları topla.",
      "counter": "Bir mürekkep atışıyla başlarsın. Savunup karşılık verdiğinde bir atış yenilenir. En fazla üç atış birikir.",
      "combo": "İki taraf da ilk turdan itibaren tüm eşyaları alır. Her atıştan önce iki eşyayı art arda kullanabilirsin.",
      "target": "Hedef",
      "best": "Günün rekoru"
    },
  "id": {
      "daily": "Tantangan harian",
      "normal": "Kembali ke mode biasa",
      "switchMode": "Progres tiap mode disimpan terpisah. Gim dimuat ulang saat berganti mode.",
      "pool": "Masukkan enam bola dengan sesedikit mungkin pukulan.",
      "fall": "Setiap kali kamu memasangkan dua ubin, ubin di atasnya turun.",
      "slide": "Setiap ukuran punya satu teka-teki baru per hari. Raih bintang dengan menyelesaikannya dalam batas langkah.",
      "logic": "Mulai dari tengah. Semua petak bisa dipecahkan dari angka yang ada, tanpa menebak.",
      "cards": "Rekor harian dicatat per jumlah jenis kartu. Kumpulkan set terbanyak. Jika seri, langkah paling sedikit menang.",
      "terrain": "Hutan dan dataran tinggi berpindah setiap hari. Susun kembali rute seranganmu.",
      "manor": "Susunan kamar sama sepanjang hari. Kamu hanya punya 40 langkah di awal tiap bab.",
      "seats": "Keinginan berganti tiap hari. Atur tempat duduk agar semua senang.",
      "town": "Letak bangunan berubah setiap hari. Kamu punya empat kesempatan bertukar posisi di awal.",
      "wind": "Medan dan urutan angin tetap sepanjang hari. Amunisi khusus lebih sedikit.",
      "extra": "Tantangan lanjutan",
      "rope": "12 teka-teki tali baru. Waspadai hembusan angin dan duri yang bergerak.",
      "hook": "12 rute baru. Jarak antarkait berubah, jadi pilih saat yang tepat untuk melepas.",
      "golf": "Ada 9 lubang baru di lapangan kedua. Cobalah finis di bawah par.",
      "jump": "Setiap kali melompat, kamu bisa menaruh satu benih di udara. Kumpulkan semua prangko di ruangan untuk melewati pintu.",
      "counter": "Mulai dengan satu tembakan tinta. Tangkis dan balas serangan untuk memulihkan satu tembakan, maksimal tiga.",
      "combo": "Kedua pihak punya semua alat sejak ronde pertama. Gunakan hingga dua alat berturut-turut sebelum menembak.",
      "target": "Target",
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
      "daily": "Задание дня",
      "normal": "В обычный режим",
      "switchMode": "У каждого режима своё сохранение. При смене режима игра перезагрузится.",
      "pool": "Забейте шесть шаров за как можно меньшее число ударов.",
      "fall": "Когда вы убираете пару, фишки над ней падают вниз.",
      "slide": "Каждый день по задаче для каждого размера поля. Уложитесь в лимит ходов, чтобы получить звезду.",
      "logic": "Начните с центра. Всё поле можно открыть по числам, без догадок.",
      "cards": "Рекорды дня считаются отдельно для каждого числа мастей. Соберите больше серий. При равенстве выигрывает тот, кто сделал меньше ходов.",
      "terrain": "Леса и возвышенности каждый день меняют места. Наметьте новый путь наступления.",
      "manor": "Набор комнат одинаков весь день. В начале каждой главы у вас лишь 40 шагов.",
      "seats": "Каждый день новые пожелания. Рассадите всех так, чтобы каждый был доволен.",
      "town": "Каждый день новая планировка. В начале можно четыре раза поменять здания местами.",
      "wind": "Рельеф и порядок ветров заданы на весь день. Особых снарядов меньше.",
      "extra": "Сложный режим",
      "rope": "12 новых головоломок с верёвками. Следите за потоками воздуха и подвижными шипами.",
      "hook": "12 новых маршрутов. Расстояния между зацепами меняются. Вовремя отпускайте крюк.",
      "golf": "На втором поле 9 новых лунок. Попробуйте закончить с результатом ниже пара.",
      "jump": "За прыжок можно один раз поместить семечко в воздухе. Соберите все марки в комнате, чтобы пройти через дверь.",
      "counter": "В начале у вас один заряд чернил. Отразите удар и контратакуйте, чтобы вернуть один заряд. Запас — до трёх.",
      "combo": "С первого раунда у обоих есть все предметы. Перед выстрелом можно использовать два предмета подряд.",
      "target": "Цель",
      "best": "Рекорд дня"
    },
  "it": {
      "daily": "Sfida del giorno",
      "normal": "Torna alla modalità normale",
      "switchMode": "Ogni modalità ha il suo salvataggio. Il gioco si ricarica al cambio di modalità.",
      "pool": "Manda in buca le sei palle con il minor numero di tiri possibile.",
      "fall": "Quando togli una coppia, le tessere sopra scendono.",
      "slide": "Ogni formato ha un nuovo rompicapo al giorno. Resta entro il limite di mosse per ottenere una stella.",
      "logic": "Parti dal centro. I numeri bastano per risolvere tutto il campo senza tirare a indovinare.",
      "cards": "Record giornaliero per numero di semi. Completa più scale possibile. A parità di scale vince chi fa meno mosse.",
      "terrain": "Boschi e alture cambiano posto ogni giorno. Ripensa il tuo percorso di attacco.",
      "manor": "Oggi le stanze restano le stesse. All’inizio di ogni capitolo hai solo 40 passi.",
      "seats": "I desideri cambiano ogni giorno. Assegna i posti in modo da accontentare tutti.",
      "town": "Gli edifici cambiano posizione ogni giorno. All’inizio puoi fare quattro scambi.",
      "wind": "Terreno e sequenza dei venti restano fissi per oggi. Hai meno munizioni speciali.",
      "extra": "Sfida avanzata",
      "rope": "12 nuovi rompicapi con le corde. Occhio alle correnti d’aria e alle punte mobili.",
      "hook": "12 nuovi percorsi. La distanza tra gli appigli cambia. Sganciati al momento giusto.",
      "golf": "Il secondo campo ha 9 buche nuove. Prova a chiudere sotto il par.",
      "jump": "Puoi piazzare un seme in aria a ogni salto. Per aprire la porta raccogli tutti i francobolli della stanza.",
      "counter": "Parti con un colpo d’inchiostro. Para e contrattacca per recuperarne uno, fino a un massimo di tre.",
      "combo": "Entrambi avete tutti gli oggetti fin dal primo round. Prima di ogni tiro potete usarne due di fila.",
      "target": "Obiettivo",
      "best": "Record di oggi"
    }
});
  const t = key => I.t('paperTrial.' + key);
  const mode = document.currentScript.dataset.mode || 'daily';
  const url = new URL(location.href), active = url.searchParams.get('trial') === mode;
  const calendarDay = d => d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate();
  const started = new Date(), date = calendarDay(started);
  const slug = url.pathname.split('/').at(-2);
  const suffix = active ? (mode === 'extra' ? '-extra-v1' : '-daily-' + date) : '';
  const stamp = 'boopland-trial-' + slug;
  let earned = false;
  function completed(day) {
    if (active && earned) return true;
    try { return localStorage.getItem(stamp) === String(day); } catch { return false; }
  }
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
    url.searchParams.set('lang',I.language);
    link.href = url.href;
  }
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    updateLink();
    location.replace(link.href);
  });
  let rule;
  function refresh() {
    updateLink();
    // A live run keeps its puzzle, seed and date. In the ordinary game this
    // card links to a fresh run, so its date follows the local calendar.
    const now = active ? started : new Date();
    const done = completed(calendarDay(now));
    mark.textContent = done ? '✓' : '★';
    mark.classList.toggle('active',active);
    if (!mark.isConnected) help.append(mark);
    help.title = [help.getAttribute('aria-label'), t(mode)].filter(Boolean).join(' · ');
    if (!rule) return;
    link.textContent = active ? '← ' + t('normal') : t(mode) + ' →';
    note.textContent = (done ? '✓ ' : '') + (active ? t(mode)+' · ' : '') +
      (mode==='daily' ? now.toLocaleDateString(I.language, {month:'numeric',day:'numeric'})+' · ' : '') + t(rule)+' '+t('switchMode');
  }
  function mount(parent, key) {
    rule = key;
    refresh();
    if (['pool','rope','hook','golf','manor'].includes(key)) parent.prepend(card);
    else parent.append(card);
  }
  function win() {
    if (!active) return;
    earned = true;
    // Scores already have per-day keys. A win from a tab left open
    // overnight must not roll the shared completion mark back to yesterday.
    if (mode !== 'daily' || date === calendarDay(new Date())) {
      try { localStorage.setItem(stamp, String(date)); } catch {}
    }
    refresh();
  }
  refresh();
  if (!active && mode === 'daily') window.BooplandDay?.onChange(refresh);
  window.addEventListener('storage', e => {
    if (e.key === stamp || e.key === null) refresh();
  });
  window.addEventListener('boopland:languagechange',refresh);
  window.PaperTrial = Object.freeze({active,suffix,seed,random,mount,win,t});
})();
