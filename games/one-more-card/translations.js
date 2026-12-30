(() => {
const messages = {
  'zh-CN': {
    title: '再翻一张', rules: '玩法', round: '第 {n} / 5 轮', scores: '宝分', pot: '本轮宝分', saved: '已存总分', left: '牌堆余量', risk: '下张翻车',
    coin: '金币', vase: '陶罐', gem: '晶石', snake: '蛇', rock: '落石', sand: '流沙',
    flip: '翻一张', bank: '收手存分', next: '下一轮', replay: '再玩一局', close: '回到牌桌',
    ready: '翻牌寻宝，同类陷阱出现两次就翻车。', found: '{name}入手，本轮 +{n} 分。', caution: '遇到{name}！本轮再遇一次就会失分。',
    banked: '收手成功，{n} 分已入袋。', busted: '再遇{name}，本轮损失 {n} 分。', emptied: '牌堆翻空，自动存入 {n} 分。', finalScore: '五轮总分',
    safeMark: '已入袋', lostMark: '翻车', seen: '本轮已出现', log: '第 {n} 轮，存入 {v} 分',
    dealRule: '每轮洗同一副 15 张牌，随机封存 5 张。桌边列出其余 10 张中各类还剩多少。',
    scoreRule: '金币值 2 分，陶罐 4 分，晶石 7 分。随时可以收手，将本轮宝分存入总分。',
    trapRule: '不同陷阱可以共存。第二次翻出同类陷阱，就会失去本轮未存的宝分。感叹号标记本轮遇过的陷阱。',
    endRule: '安全翻完最后一张会自动存分。完成五轮后，把各轮存下的宝分相加。'
  },
  en: {
    title: 'One More Card', rules: 'How to play', round: 'Round {n} / 5', scores: 'Treasure points', pot: 'At stake', saved: 'Banked', left: 'Cards left', risk: 'Bust on next draw',
    coin: 'Coin', vase: 'Vase', gem: 'Crystal', snake: 'Snake', rock: 'Rockfall', sand: 'Quicksand',
    flip: 'Draw a card', bank: 'Bank points', next: 'Next round', replay: 'Play again', close: 'Back to the table',
    ready: 'Draw for treasure. A second matching trap ends the round.', found: '{name} found! +{n} this round.', caution: '{name}! A second one this round costs you the pot.',
    banked: 'You banked {n} points.', busted: '{name} again! You lost {n} points this round.', emptied: 'Deck cleared! All {n} points banked.', finalScore: 'Five-round total',
    safeMark: 'Banked', lostMark: 'Bust', seen: 'Seen this round', log: 'Round {n}, {v} points banked',
    dealRule: 'Shuffle the same 15 cards each round and set 5 aside at random. The tally shows what remains of the 10 cards in play.',
    scoreRule: 'Coins are worth 2 points, vases 4 and crystals 7. Stop at any time to bank the points at stake.',
    trapRule: 'Different traps can share the table. A second trap of the same kind loses this round’s unbanked points. An exclamation mark flags traps you have seen.',
    endRule: 'If the last card is safe, your points are banked automatically. Your score is the sum banked over five rounds.'
  },
  ja: {
    title: 'もう一枚', rules: '遊び方', round: '第 {n} / 5 ラウンド', scores: '宝の得点', pot: '今回の宝', saved: '確保した得点', left: '山札の残り', risk: '次に失敗する確率',
    coin: '金貨', vase: '壺', gem: '水晶', snake: 'ヘビ', rock: '落石', sand: '流砂',
    flip: '一枚めくる', bank: '得点を確保', next: '次のラウンド', replay: 'もう一度', close: 'ゲームに戻る',
    ready: 'カードをめくって宝探し。同じ罠が二度出たら失敗！', found: '{name}を発見！ 今回の宝に +{n} 点。', caution: '{name}だ！ もう一度出ると今回の宝を失う。',
    banked: '{n} 点を確保した。', busted: 'また{name}だ！ 今回の {n} 点を失った。', emptied: '山札を踏破！ {n} 点を自動で確保した。', finalScore: '全5ラウンドの合計',
    safeMark: '確保', lostMark: '失敗', seen: '今回すでに出た罠', log: '第 {n} ラウンド、{v} 点確保',
    dealRule: '毎回同じ15枚を切り、無作為に5枚を取り分けます。残り10枚が山札です。表には山札の内訳が出ます。',
    scoreRule: '金貨は2点、壺は4点、水晶は7点。好きな時に切り上げて、今回の宝を得点にできます。',
    trapRule: '違う罠なら続行できます。同じ罠が二度出ると、今回まだ確保していない宝を失います。「!」は今回出た罠の印です。',
    endRule: '山札を最後まで無事にめくると自動で得点を確保します。5ラウンドで確保した点数の合計を競います。'
  },
  ko: {
    title: '한 장만 더', rules: '게임 방법', round: '{n} / 5 라운드', scores: '보물 점수', pot: '이번 보물', saved: '확보한 점수', left: '남은 카드', risk: '다음 실패 확률',
    coin: '금화', vase: '항아리', gem: '수정', snake: '뱀', rock: '낙석', sand: '유사',
    flip: '한 장 뒤집기', bank: '점수 확보', next: '다음 라운드', replay: '다시 하기', close: '게임으로',
    ready: '뒤집어서 보물을 찾으세요. 같은 함정이 두 번 나오면 실패!', found: '{name} 발견! 이번 라운드 +{n}점.', caution: '{name} 함정! 또 나오면 이번 보물을 잃어요.',
    banked: '{n}점을 확보했어요.', busted: '{name} 함정이 또 나왔어요! 이번 라운드에서 {n}점을 잃었어요.', emptied: '마지막 카드까지 성공! {n}점을 자동으로 확보했어요.', finalScore: '다섯 라운드 총점',
    safeMark: '확보', lostMark: '실패', seen: '이번에 나온 함정', log: '{n}라운드에서 {v}점 확보',
    dealRule: '매 라운드 같은 카드 15장을 섞고 무작위로 5장을 빼 둡니다. 표에는 플레이할 10장 중 남은 카드의 종류별 수가 나옵니다.',
    scoreRule: '금화는 2점, 항아리는 4점, 수정은 7점이에요. 언제든 멈춰서 이번 라운드의 점수를 확보하세요.',
    trapRule: '다른 종류의 함정은 함께 나와도 괜찮아요. 같은 함정이 두 번 나오면 이번에 아직 확보하지 않은 점수를 잃어요. 느낌표는 이미 나온 함정이에요.',
    endRule: '마지막 카드까지 무사하면 자동으로 점수를 확보해요. 다섯 라운드에서 확보한 점수를 모두 더합니다.'
  },
  fr: {
    title: 'Encore une carte', rules: 'Règles', round: 'Manche {n} / 5', scores: 'Points de trésor', pot: 'En jeu', saved: 'En réserve', left: 'Pioche', risk: 'Risque au prochain tirage',
    coin: 'Pièce', vase: 'Vase', gem: 'Cristal', snake: 'Serpent', rock: 'Éboulis', sand: 'Sables mouvants',
    flip: 'Piocher', bank: 'Encaisser', next: 'Manche suivante', replay: 'Rejouer', close: 'Revenir au jeu',
    ready: 'Cherchez le trésor. Deux pièges identiques et la manche est perdue.', found: '{name} ! Vous gagnez {n} points pour cette manche.', caution: '{name} ! Un deuxième piège identique vous fera perdre la mise.',
    banked: 'Vous encaissez {n} points.', busted: 'Encore ce piège ({name}) ! Vous perdez {n} points.', emptied: 'Pioche épuisée ! Vous encaissez les {n} points.', finalScore: 'Total des cinq manches',
    safeMark: 'Encaissé', lostMark: 'Perdu', seen: 'Déjà sorti', log: 'Manche {n}, {v} points encaissés',
    dealRule: 'À chaque manche, on mélange les mêmes 15 cartes et on en écarte 5 au hasard. Le tableau détaille ce qui reste des 10 cartes en jeu.',
    scoreRule: 'Une pièce vaut 2 points, un vase 4 et un cristal 7. Arrêtez-vous quand vous voulez pour encaisser vos points.',
    trapRule: 'Des pièges différents peuvent coexister. Deux pièges identiques font perdre les points en jeu de cette manche. Le signe « ! » indique les pièges déjà sortis.',
    endRule: 'Si la dernière carte est sans danger, vos points sont encaissés automatiquement. Additionnez vos gains sur cinq manches.'
  },
  de: {
    title: 'Noch eine Karte', rules: 'Spielregeln', round: 'Runde {n} / 5', scores: 'Schatzpunkte', pot: 'Im Spiel', saved: 'Gesichert', left: 'Reststapel', risk: 'Risiko beim nächsten Zug',
    coin: 'Münze', vase: 'Vase', gem: 'Kristall', snake: 'Schlange', rock: 'Steinschlag', sand: 'Treibsand',
    flip: 'Karte ziehen', bank: 'Punkte sichern', next: 'Nächste Runde', replay: 'Noch einmal', close: 'Zurück zum Spiel',
    ready: 'Ziehe eine Karte. Zwei gleiche Fallen kosten dich den Rundengewinn.', found: '{name} gefunden! +{n} Punkte in dieser Runde.', caution: '{name}! Beim zweiten Mal verlierst du den Rundengewinn.',
    banked: '{n} Punkte gesichert.', busted: 'Wieder dieselbe Falle ({name})! {n} Punkte verloren.', emptied: 'Stapel leer! Alle {n} Punkte sind gesichert.', finalScore: 'Summe aus fünf Runden',
    safeMark: 'Gesichert', lostMark: 'Verloren', seen: 'Bereits gezogen', log: 'Runde {n}, {v} Punkte gesichert',
    dealRule: 'Jede Runde werden dieselben 15 Karten gemischt. 5 werden zufällig beiseitegelegt. Die Liste zählt die übrigen Karten im Spielstapel von 10 Karten.',
    scoreRule: 'Münzen bringen 2 Punkte, Vasen 4 und Kristalle 7. Du kannst jederzeit aufhören und deine Punkte sichern.',
    trapRule: 'Verschiedene Fallen sind ungefährlich. Die zweite Falle derselben Art kostet dich alle ungesicherten Punkte dieser Runde. Ein Ausrufezeichen markiert bereits gezogene Fallen.',
    endRule: 'Ist die letzte Karte sicher, werden die Punkte automatisch gesichert. Nach fünf Runden werden alle gesicherten Punkte addiert.'
  },
  es: {
    title: 'Una carta más', rules: 'Cómo jugar', round: 'Ronda {n} / 5', scores: 'Puntos de tesoro', pot: 'En juego', saved: 'A salvo', left: 'Cartas restantes', risk: 'Riesgo al robar',
    coin: 'Moneda', vase: 'Vasija', gem: 'Cristal', snake: 'Serpiente', rock: 'Derrumbe', sand: 'Arenas movedizas',
    flip: 'Robar carta', bank: 'Guardar puntos', next: 'Siguiente ronda', replay: 'Volver a jugar', close: 'Volver a la mesa',
    ready: 'Roba para encontrar tesoros. Dos trampas iguales acaban la ronda.', found: '¡{name}! Sumas {n} puntos en esta ronda.', caution: '¡{name}! Si se repite, pierdes lo que está en juego.',
    banked: 'Has guardado {n} puntos.', busted: '¡Trampa repetida ({name})! Pierdes {n} puntos.', emptied: '¡Mazo agotado! Se guardan los {n} puntos.', finalScore: 'Total de cinco rondas',
    safeMark: 'Guardado', lostMark: 'Perdido', seen: 'Ya ha salido', log: 'Ronda {n}, {v} puntos guardados',
    dealRule: 'En cada ronda se barajan las mismas 15 cartas y se apartan 5 al azar. La tabla muestra cuántas quedan de cada tipo de las 10 que entran en juego.',
    scoreRule: 'Las monedas valen 2 puntos, las vasijas 4 y los cristales 7. Puedes plantarte en cualquier momento para guardar tus puntos.',
    trapRule: 'Las trampas distintas pueden coexistir. La segunda trampa del mismo tipo te hace perder los puntos sin guardar de esta ronda. El signo «!» marca las trampas que ya han salido.',
    endRule: 'Si la última carta es segura, los puntos se guardan automáticamente. La puntuación final suma lo guardado en cinco rondas.'
  },
  'pt-BR': {
    title: 'Só mais uma carta', rules: 'Como jogar', round: 'Rodada {n} / 5', scores: 'Pontos de tesouro', pot: 'Em jogo', saved: 'Guardados', left: 'Cartas restantes', risk: 'Risco na próxima carta',
    coin: 'Moeda', vase: 'Vaso', gem: 'Cristal', snake: 'Cobra', rock: 'Desabamento', sand: 'Areia movediça',
    flip: 'Virar carta', bank: 'Guardar pontos', next: 'Próxima rodada', replay: 'Jogar de novo', close: 'Voltar à mesa',
    ready: 'Vire cartas em busca de tesouros. Duas armadilhas iguais encerram a rodada.', found: '{name}! Você ganha {n} pontos nesta rodada.', caution: '{name}! Se essa armadilha se repetir, você perde os pontos em jogo.',
    banked: 'Você guardou {n} pontos.', busted: 'Armadilha repetida ({name})! Você perdeu {n} pontos.', emptied: 'Baralho esgotado! Os {n} pontos foram guardados.', finalScore: 'Total das cinco rodadas',
    safeMark: 'Guardado', lostMark: 'Perdeu', seen: 'Já apareceu', log: 'Rodada {n}, {v} pontos guardados',
    dealRule: 'A cada rodada, as mesmas 15 cartas são embaralhadas e 5 ficam de fora ao acaso. A lista mostra o que resta das 10 cartas em jogo.',
    scoreRule: 'Moedas valem 2 pontos, vasos 4 e cristais 7. Você pode parar a qualquer momento para guardar os pontos em jogo.',
    trapRule: 'Armadilhas diferentes podem aparecer juntas. A segunda armadilha do mesmo tipo leva os pontos desta rodada que você ainda não guardou. A exclamação marca armadilhas já vistas.',
    endRule: 'Se a última carta for segura, seus pontos serão guardados automaticamente. O resultado é a soma dos pontos guardados em cinco rodadas.'
  },
  "vi": {
    "title": "Lật thêm một lá",
    "rules": "Cách chơi",
    "round": "Vòng {n}/5",
    "scores": "Điểm kho báu",
    "pot": "Điểm vòng",
    "saved": "Đã giữ",
    "left": "Bài còn lại",
    "risk": "Rủi ro lượt tới",
    "coin": "Đồng xu",
    "vase": "Bình gốm",
    "gem": "Pha lê",
    "snake": "Rắn",
    "rock": "Đá rơi",
    "sand": "Cát lún",
    "flip": "Rút bài",
    "bank": "Giữ điểm",
    "next": "Vòng sau",
    "replay": "Chơi lại",
    "close": "Quay lại bàn",
    "ready": "Rút bài tìm kho báu. Gặp lại cùng loại bẫy thì mất điểm.",
    "found": "Nhận {name}, cộng {n} điểm.",
    "caution": "{name}! Gặp lại trong vòng này sẽ mất điểm.",
    "banked": "Đã giữ {n} điểm.",
    "busted": "Lại gặp {name}. Mất {n} điểm trong vòng này.",
    "emptied": "Hết bài. Tự động giữ {n} điểm.",
    "finalScore": "Tổng số năm vòng",
    "safeMark": "Đã giữ",
    "lostMark": "Mất điểm",
    "seen": "Đã gặp ở vòng này",
    "log": "Vòng {n}, {v} điểm được giữ lại",
    "dealRule": "Mỗi vòng trộn bộ 15 lá rồi cất ngẫu nhiên 5 lá. Bảng đếm cho biết số lá mỗi loại còn lại trong 10 lá đang chơi.",
    "scoreRule": "Đồng xu được 2 điểm, bình gốm 4, pha lê 7. Có thể dừng bất cứ lúc nào để cộng điểm vòng này vào tổng điểm.",
    "trapRule": "Các bẫy khác nhau không sao. Rút lần hai đúng loại bẫy đã gặp sẽ mất điểm chưa giữ của vòng này. Dấu ! chỉ bẫy đã gặp.",
    "endRule": "Lá cuối an toàn thì điểm tự động được giữ. Cộng điểm đã giữ của cả 5 vòng để tính kết quả."
  },
  "tr": {
    "title": "Bir kart daha",
    "rules": "Nasıl oynanır",
    "round": "{n}. tur / 5",
    "scores": "Hazine puanları",
    "pot": "Tur puanı",
    "saved": "Toplam",
    "left": "Kalan kart",
    "risk": "Sonraki kartta risk",
    "coin": "Para",
    "vase": "Vazo",
    "gem": "Kristal",
    "snake": "Yılan",
    "rock": "Kaya düşmesi",
    "sand": "Batak kum",
    "flip": "Kart çek",
    "bank": "Puanı al",
    "next": "Sonraki tur",
    "replay": "Tekrar oyna",
    "close": "Masaya geri dön",
    "ready": "Hazine için kart çek. Aynı tuzağı iki kez çekersen puan kaybedersin.",
    "found": "{name} aldın, bu tur +{n} puan.",
    "caution": "{name}! Bu tur bir daha çıkarsa puan kaybedersin.",
    "banked": "{n} puan topladın.",
    "busted": "Yine {name}! Bu tur {n} puan kaybettin.",
    "emptied": "Deste bitti. {n} puan otomatik eklendi.",
    "finalScore": "Beş tur toplamı",
    "safeMark": "Alındı",
    "lostMark": "Kayıp",
    "seen": "Bu turda görüldü",
    "log": "{n}. tur, {v} puan toplandı",
    "dealRule": "Her tur aynı 15 kart karıştırılır ve rastgele 5 kart ayrılır. Sayaç, oynanan 10 karttan her türde kaç kart kaldığını gösterir.",
    "scoreRule": "Para 2, vazo 4, kristal 7 puan kazandırır. İstediğin an durup tur puanını toplamına ekleyebilirsin.",
    "trapRule": "Farklı tuzaklar sorun değil. Aynı tuzak ikinci kez çıkarsa turda korunmayan puanları kaybedersin. ! daha önce çıkan tuzakları gösterir.",
    "endRule": "Son kart güvenliyse puanlar otomatik eklenir. Sonuç, beş turda topladığın puanların toplamıdır."
  },
  "id": {
    "title": "Satu Kartu Lagi",
    "rules": "Cara bermain",
    "round": "Ronde {n}/5",
    "scores": "Poin harta karun",
    "pot": "Poin ronde",
    "saved": "Tersimpan",
    "left": "Sisa kartu",
    "risk": "Risiko berikutnya",
    "coin": "Koin",
    "vase": "Vas",
    "gem": "Kristal",
    "snake": "Ular",
    "rock": "Batu jatuh",
    "sand": "Pasir isap",
    "flip": "Ambil kartu",
    "bank": "Simpan",
    "next": "Ronde baru",
    "replay": "Main lagi",
    "close": "Kembali ke meja",
    "ready": "Ambil kartu harta. Jebakan sama dua kali membuatmu kehilangan poin.",
    "found": "Dapat {name}, +{n} poin ronde ini.",
    "caution": "{name}! Jika muncul lagi ronde ini, poinmu hilang.",
    "banked": "Tersimpan {n} poin.",
    "busted": "{name} lagi! Kamu kehilangan {n} poin ronde ini.",
    "emptied": "Kartu habis. {n} poin otomatis disimpan.",
    "finalScore": "Total lima putaran",
    "safeMark": "Aman",
    "lostMark": "Gagal",
    "seen": "Terlihat ronde ini",
    "log": "Putaran {n}, {v} poin dikumpulkan",
    "dealRule": "Tiap ronde, 15 kartu dikocok dan 5 disisihkan secara acak. Penghitung menunjukkan sisa tiap jenis dari 10 kartu yang dimainkan.",
    "scoreRule": "Koin bernilai 2 poin, vas 4, kristal 7. Berhenti kapan saja untuk menambahkan poin ronde ke total skor.",
    "trapRule": "Jebakan berbeda aman. Jebakan yang sama dua kali menghapus poin ronde yang belum disimpan. Tanda ! berarti jebakan itu sudah muncul.",
    "endRule": "Jika kartu terakhir aman, poin otomatis disimpan. Jumlahkan poin yang disimpan selama 5 ronde untuk skor akhir."
  },
  "zh-TW": {
    "title": "再翻一張",
    "rules": "玩法",
    "round": "第 {n} / 5 輪",
    "scores": "寶分",
    "pot": "本輪寶分",
    "saved": "已存總分",
    "left": "牌堆餘量",
    "risk": "下張翻車",
    "coin": "金幣",
    "vase": "陶罐",
    "gem": "晶石",
    "snake": "蛇",
    "rock": "落石",
    "sand": "流沙",
    "flip": "翻一張",
    "bank": "收手存分",
    "next": "下一輪",
    "replay": "再玩一局",
    "close": "回到牌桌",
    "ready": "翻牌尋寶，同類陷阱出現兩次就翻車。",
    "found": "{name}入手，本輪 +{n} 分。",
    "caution": "遇到{name}！本輪再遇一次就會失分。",
    "banked": "收手成功，{n} 分已入袋。",
    "busted": "再遇{name}，本輪損失 {n} 分。",
    "emptied": "牌堆翻空，自動存入 {n} 分。",
    "finalScore": "五輪總分",
    "safeMark": "已入袋",
    "lostMark": "翻車",
    "seen": "本輪已出現",
    "log": "第 {n} 輪，存入 {v} 分",
    "dealRule": "每輪洗同一副 15 張牌，隨機封存 5 張。桌邊列出其餘 10 張中各類還剩多少。",
    "scoreRule": "金幣值 2 分，陶罐 4 分，晶石 7 分。隨時可以收手，將本輪寶分存入總分。",
    "trapRule": "不同陷阱可以共存。第二次翻出同類陷阱，就會失去本輪未存的寶分。感嘆號標記本輪遇過的陷阱。",
    "endRule": "安全翻完最後一張會自動存分。完成五輪後，把各輪存下的寶分相加。"
  },
  "ru": {
    "title": "Ещё одна карта",
    "rules": "Как играть",
    "round": "Раунд {n}/5",
    "scores": "Очки сокровищ",
    "pot": "За раунд",
    "saved": "Сохранено",
    "left": "Осталось карт",
    "risk": "Риск следующей карты",
    "coin": "Монета",
    "vase": "Ваза",
    "gem": "Кристалл",
    "snake": "Змея",
    "rock": "Камнепад",
    "sand": "Зыбучие пески",
    "flip": "Взять карту",
    "bank": "Забрать",
    "next": "Следующий раунд",
    "replay": "Ещё раз",
    "close": "Вернуться к таблице",
    "ready": "Ищите сокровища. Повторная ловушка отнимет очки.",
    "found": "Добыча — {name}. За раунд +{n}.",
    "caution": "{name}! Повтор в этом раунде отнимет очки.",
    "banked": "Очков сохранено — {n}.",
    "busted": "Опять {name}! Потеряно очков за раунд — {n}.",
    "emptied": "Колода пуста. Сохранено очков — {n}.",
    "finalScore": "Итого по пяти раундам",
    "safeMark": "В зачёте",
    "lostMark": "Потеря",
    "seen": "Уже встречались в раунде",
    "log": "Раунд {n}, {v} очков",
    "dealRule": "В каждом раунде тасуются 15 карт, а 5 случайных откладываются. Счётчик показывает, сколько карт каждого вида осталось из 10 игровых.",
    "scoreRule": "Монета даёт 2 очка, ваза — 4, кристалл — 7. Остановитесь в любой момент, чтобы прибавить очки раунда к общей сумме.",
    "trapRule": "Разные ловушки безопасны. Две одинаковые отнимают незащищённые очки раунда. Знаком ! отмечены уже выпавшие ловушки.",
    "endRule": "Если последняя карта безопасна, очки сохраняются автоматически. Итог — сумма сохранённых очков за пять раундов."
  },
  "it": {
    "title": "Un’altra carta",
    "rules": "Come si gioca",
    "round": "Turno {n}/5",
    "scores": "Punti del tesoro",
    "pot": "In gioco",
    "saved": "Totale",
    "left": "Carte rimaste",
    "risk": "Rischio alla prossima carta",
    "coin": "Moneta",
    "vase": "Vaso",
    "gem": "Cristallo",
    "snake": "Serpente",
    "rock": "Frana",
    "sand": "Sabbie mobili",
    "flip": "Pesca",
    "bank": "Incassa",
    "next": "Prossimo round",
    "replay": "Rigioca",
    "close": "Torna al tavolo",
    "ready": "Pesca tesori. La stessa trappola per due volte fa perdere punti.",
    "found": "Hai trovato {name}, +{n} punti.",
    "caution": "{name}! Se ricompare in questo turno perdi punti.",
    "banked": "Hai incassato {n} punti.",
    "busted": "Di nuovo {name}! Hai perso {n} punti in questo turno.",
    "emptied": "Mazzo esaurito. Incasso automatico di {n} punti.",
    "finalScore": "Totale di cinque round",
    "safeMark": "Salvo",
    "lostMark": "Persi",
    "seen": "Già viste nel turno",
    "log": "Round {n}, {v} punti accumulati",
    "dealRule": "Ogni turno vengono mescolate le stesse 15 carte e 5 sono messe da parte a caso. Il conteggio mostra quante carte di ciascun tipo restano tra le 10 in gioco.",
    "scoreRule": "Una moneta vale 2 punti, un vaso 4 e un cristallo 7. Puoi fermarti in qualsiasi momento per aggiungere i punti del turno al totale.",
    "trapRule": "Trappole diverse possono coesistere. La seconda dello stesso tipo fa perdere i punti del turno non protetti. Il simbolo ! indica le trappole già uscite.",
    "endRule": "Se l’ultima carta è sicura, incassi automaticamente. Il risultato è la somma dei punti incassati nei cinque turni."
  }
}
// Rows follow the same language order as the base catalogue.
const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
const additions = `
ifDraw|若再翻一张|One more draw would give|もう1枚なら|한 장 더 뽑았다면|Une carte de plus|Noch ein Zug ergäbe|Una carta más daría|Mais uma carta daria|Nếu rút thêm một lá|Bir kart daha çekseydin|Jika ambil satu lagi|若再翻一張|Если бы взяли ещё карту|Se avessi pescato ancora
nextTrail|下一程|Next trail|次の試練|다음 도전|Défi suivant|Weiterer Pfad|Otro reto|Próximo desafio|Đường tiếp theo|Bir sonraki iz|Jejak berikutnya|下一程|Следующая тропа|Prossimo percorso
readyMark|现在收手可获标记|Bank now for a mark|今やめると達成|지금 멈추면 달성|Arrêtez-vous pour une marque|Jetzt sichern für eine Marke|Plántate para conseguir una marca|Pare para ganhar uma marca|Dừng ngay để nhận dấu|Şimdi durursan işaret kazanırsın|Berhenti sekarang untuk dapat tanda|現在收手可獲標記|Заберите очки сейчас, чтобы получить отметку|Incassa ora per ottenere un segno
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa
mode|选择玩法|Choose a game|モード選択|모드 선택|Choisir un mode|Modus wählen|Elegir modo|Escolher modo|Chọn một trò chơi|Bir oyun seç|Pilih permainan|選擇玩法|Выберите игру|Scegli un gioco
duel|小狐对决|Fox duel|キツネ対決|여우 대결|Duel du renard|Fuchsduell|Duelo del zorro|Duelo da raposa|Đấu với Cáo|Tilki düellosu|Duel Rubah|小狐對決|Дуэль с Лисой|Sfida alla Volpe
classic|经典|Classic|クラシック|클래식|Classique|Klassisch|Clásico|Clássico|Cổ điển|Klasik|Klasik|經典|Классика|Classico
fox|小狐|Fox|キツネ|여우|Renard|Fuchs|Zorro|Raposa|Cáo|Tilki|Rubah|小狐|Лиса|Volpe
you|你|You|あなた|나|Vous|Du|Tú|Você|Bạn|Sen|Kamu|你|Вы|Tu
careful|稳扎稳打|Cautious|慎重派|신중파|Prudent|Vorsichtig|Prudente|Cautela|Thận trọng|Temkinli|Hati-hati|穩紮穩打|Осторожно|Prudente
hunter|追逐连锁|Combo seeker|連鎖狙い|연쇄파|Enchaînements|Kombos|Combos|Combos|Săn chuỗi|Seri peşinde|Kejar kombo|追逐連鎖|За серией|Cerca combo
daring|大胆深入|Daring|冒険派|모험파|Audacieux|Wagemutig|Audaz|Ousadia|Mạo hiểm|Cesur|Berani|大膽深入|С риском|Audace
reader|精算余牌|Card counter|計算派|계산파|Calculateur|Rechner|Calculador|Cálculo|Đếm bài|Kart sayar|Hitung kartu|精算餘牌|Счёт карт|Conta le carte
final|看分差出手|Plays the gap|点差重視|점수 차 전략|Selon l’écart|Nach Abstand|Según ventaja|Pela diferença|Xét cách biệt|Farka göre oynar|Lihat selisih|看分差出手|По разнице|Valuta il distacco
duelGoal|五轮总分超过小狐|Outscore Fox in five rounds|5回の合計でキツネに勝とう|5라운드 총점으로 여우 이기기|Battez le renard en cinq manches|Nach 5 Runden vor dem Fuchs liegen|Supera al zorro en cinco rondas|Supere a raposa em cinco rodadas|Vượt Cáo sau 5 vòng|5 turda Tilki’yi geç|Kalahkan Rubah dalam 5 ronde|五輪總分超過小狐|Обгоните Лису за пять раундов|Supera la Volpe in 5 turni
classicGoal|五轮寻宝，争取最高分|Bank as much as you can in five rounds|5回で最高得点を目指そう|5라운드 최고 점수 도전|Visez le record en cinq manches|In 5 Runden zum Rekord|Busca el récord en cinco rondas|Busque o recorde em cinco rodadas|Giữ nhiều điểm nhất có thể trong 5 vòng.|5 turda olabildiğince çok puan topla.|Simpan sebanyak mungkin poin dalam 5 ronde.|五輪尋寶，爭取最高分|Наберите максимум очков за пять раундов.|Incassa il maggior numero di punti in 5 turni.
foxRule|双方牌序和补给相同，分别决策。小狐根据余牌、风险和分差行动，结算后公开路线。|Same decks and supplies, separate decisions. Fox weighs risk, remaining cards and the score gap. See both paths after banking.|山札と道具は同じで判断は別。キツネは残り札・危険度・点差で決断。決着後に見比べよう。|같은 덱과 보급품으로 따로 진행해요. 여우는 남은 카드와 위험, 점수 차를 보고 결정해요. 정산 후 비교하세요.|Même pioche et mêmes outils. Le renard tient compte du risque, des cartes et de l’écart. Comparez vos choix après la manche.|Gleicher Stapel und Vorrat. Der Fuchs beachtet Risiko, Restkarten und Punktabstand. Vergleicht eure Wege nach der Runde.|Mismo mazo y recursos. El zorro decide según el riesgo, las cartas y la diferencia. Compara las rutas al acabar la ronda.|Mesmo baralho e recursos. A raposa considera risco, cartas e diferença de pontos. Compare os caminhos após cada rodada.|Hai bên có cùng thứ tự bài và tiếp tế nhưng tự quyết định. Cáo nhìn bài còn lại, rủi ro và chênh lệch điểm. Xem các lượt của Cáo sau mỗi vòng.|Kart sırası ve malzemeler aynı, kararlar ayrı. Tilki kalan kartlara, riske ve puan farkına göre oynar. Hamleleri tur sonunda görünür.|Urutan kartu dan bekal sama, keputusan terpisah. Rubah melihat sisa kartu, risiko dan selisih poin. Langkahnya terlihat setelah ronde berakhir.|雙方牌序和補給相同，分別決策。小狐根據餘牌、風險和分差行動，結算後公開路線。|Порядок карт и запасы одинаковы, решения независимы. Лиса учитывает остаток колоды, риск и разницу в счёте. Её ходы видны в конце раунда.|Stesso ordine delle carte e stesse risorse, ma scelte autonome. La Volpe valuta carte rimaste, rischio e distacco. Le sue mosse sono visibili a fine turno.
routes|六程挑战|Six trails|六つの試練|여섯 도전|Six défis|Sechs Pfade|Seis retos|Seis desafios|Sáu chặng|Altı etap|Enam rute|六程挑戰|Шесть маршрутов|Sei percorsi
quest|指定轮数达标且总分达标。翻车轮不计标记。|Meet both targets. Only safe rounds earn marks.|回数と総得点を両方達成。失敗した回は数えません。|횟수와 총점을 모두 달성하세요. 실패한 라운드는 제외돼요.|Atteignez les deux objectifs. Seules les manches sans échec comptent.|Beide Ziele erreichen. Nur sichere Runden zählen für die Marken.|Cumple ambos objetivos. Solo cuentan las rondas sin fallar.|Cumpra as duas metas. Só rodadas sem falha rendem marcas.|Đủ số vòng đạt yêu cầu và đủ tổng điểm. Vòng mất điểm do bẫy không được tính dấu.|Gereken sayıda turda hedefe ulaş ve toplam puanı tamamla. Tuzağa düştüğün turlar sayılmaz.|Penuhi target jumlah ronde dan total poin. Ronde gagal karena jebakan tak mendapat tanda.|指定輪數達標且總分達標。翻車輪不計標記。|Выполните задание в нужном числе раундов и наберите общую сумму. Раунды с проигрышем очков из-за ловушки не дают отметок.|Completa l’obiettivo nei turni richiesti e raggiungi il punteggio totale. I turni persi per una trappola non danno segni.
clear|清空牌堆|Clear deck|山札を完走|덱 비우기|Épuiser la pioche|Stapel leeren|Vacía el mazo|Zere o baralho|Rút hết bài|Desteyi bitir|Habiskan kartu|清空牌堆|Вся колода|Esaurisci il mazzo
trio|集齐三种宝物|All 3 treasures|宝を3種類|보물 3종|3 trésors différents|3 Schatzarten|3 tesoros distintos|3 tesouros distintos|Đủ 3 loại báu vật|3 tür hazine|3 jenis harta|集齊三種寶物|Все 3 вида сокровищ|3 tipi di tesoro
steady|单轮至少10分|Bank ≥10|10点以上確保|10점 이상 확보|Garder ≥10|≥10 sichern|Guarda ≥10|Guarde ≥10|Giữ ≥ 10 điểm|En az 10 puan|Simpan ≥ 10 poin|單輪至少10分|Забрать ≥ 10|Incassa ≥ 10
flare|宝物至少三倍|Treasure ×3 or more|宝を3倍以上に|보물 3배 이상|Trésor ×3 ou plus|Schatz ab ×3|Tesoro ×3 o más|Tesouro ×3 ou mais|Báu vật ×3 trở lên|Hazine ×3 veya üstü|Harta kali 3 atau lebih|寶物至少三倍|Добыча ×3 и выше|Tesoro ×3 o più
rescue|护羽挡险|Use feather|羽で回避|깃털로 방어|Piège paré|Feder rettet|Usa la pluma|Use a pena|Lông chặn bẫy|Tüyle korun|Bulu menahan jebakan|護羽擋險|Перо от ловушки|Usa la piuma
crown|单轮胜小狐|Beat Fox this round|その回で勝つ|라운드 승리|Gagner la manche|Runde gewinnen|Gana la ronda|Vença a rodada|Thắng Cáo một vòng|Turda Tilki’yi yen|Kalahkan Rubah sekali|單輪勝小狐|Обойти Лису в раунде|Batti la Volpe nel turno
seed|牌序编号|Deck code|山札番号|덱 번호|Code de pioche|Stapelnummer|Código del mazo|Código do baralho|Mã bộ bài|Deste kodu|Kode kartu|牌序編號|Код колоды|Codice mazzo
daily|今日|Today|今日|오늘|Aujourd’hui|Heute|Hoy|Hoje|Hôm nay|Bugün|Hari ini|今日|Сегодня|Oggi
random|随机|Random|ランダム|무작위|Aléatoire|Zufall|Al azar|Aleatório|Ngẫu nhiên|Rastgele|Acak|隨機|Случайно|Casuale
start|开始新局|New game|新しく始める|새 게임|Nouvelle partie|Neues Spiel|Nueva partida|Novo jogo|Ván mới|Yeni oyun|Gim baru|開始新局|Новая игра|Nuova
replace|将替换当前对局|Replaces the current run|今のゲームを終了します|진행 중인 게임을 대체해요|Remplace la partie en cours|Ersetzt das laufende Spiel|Reemplaza la partida actual|Substitui a partida atual|Ván mới sẽ thay ván hiện tại.|Yeni oyun mevcut oyunun yerini alır.|Permainan ini akan diganti.|將替換當前對局|Новая партия заменит текущую.|La nuova partita sostituirà quella in corso.
retry|同局重试|Retry deck|同じ山札で再挑戦|같은 덱 재도전|Même pioche|Gleicher Stapel|Mismo mazo|Mesmo baralho|Cùng bộ bài|Aynı deste|Kartu sama|同局重試|Та же колода|Stesso mazzo
best|最佳|Best|最高|최고|Record|Bestwert|Récord|Recorde|Kỷ lục|Rekor|Terbaik|最佳|Рекорд|Record
journal|探险手记|Field notes|探検記録|탐험 기록|Carnet|Tagebuch|Diario|Diário|Nhật ký|Günlük|Jurnal|探險手記|Дневник|Diario
win|挑战成功|Victory|成功|성공|Victoire|Geschafft|Victoria|Vitória|Chiến thắng|Zafer|Kemenangan|挑戰成功|Победа|Vittoria
lose|未达目标|Goal missed|未達成|목표 미달|But manqué|Ziel verfehlt|Sin lograr|Meta perdida|Chưa đạt|Hedefe ulaşılamadı|Belum berhasil|未達目標|Цель не достигнута|Obiettivo mancato
tie|平分秋色|Draw|引き分け|무승부|Égalité|Gleichstand|Empate|Empate|Hòa|Berabere|Seri|平分秋色|Ничья|Pareggio
lamp|提灯|Lantern|ランタン|등불|Lanterne|Laterne|Farol|Lanterna|Đèn lồng|Fener|Lentera|提燈|Фонарь|Lanterna
feather|护羽|Feather|守り羽|깃털|Plume|Feder|Pluma|Pena|Lông hộ mệnh|Tüy|Bulu pelindung|護羽|Перо|Piuma
lampRule|下一件宝物 ×2。之前每安全越过一道陷阱再加一倍，最高 ×4。|Next treasure ×2. Each trap survived before it adds one more, up to ×4.|次の宝は2倍。その前に罠を切り抜けるたびに倍率が1増え、最大4倍。|다음 보물 2배. 그 전에 함정을 넘길 때마다 1배씩 추가돼요. 최대 4배예요.|Prochain trésor ×2. Chaque piège surmonté avant lui ajoute un cran, jusqu’à ×4.|Nächster Schatz ×2. Jede zuvor überstandene Falle erhöht den Faktor um 1 bis ×4.|Próximo tesoro ×2. Cada trampa superada antes lo aumenta en uno, hasta ×4.|Próximo tesouro ×2. Cada armadilha superada antes soma um ao multiplicador, até ×4.|Nhân đôi báu vật tiếp theo. Mỗi bẫy vượt qua an toàn trước đó tăng hệ số thêm 1, tối đa ×4.|Sonraki hazine ×2. O zamana kadar güvenle geçtiğin her tuzak çarpanı bir artırır. En fazla ×4.|Harta berikutnya ×2. Setiap jebakan yang dilewati dengan aman sebelum itu menaikkan pengali satu tingkat, maksimal ×4.|下一件寶物 ×2。之前每安全越過一道陷阱再加一倍，最高 ×4。|Следующее сокровище ×2. Каждая безопасно пройденная до него ловушка повышает множитель на 1, но не выше ×4.|Il prossimo tesoro vale ×2. Ogni trappola superata prima di trovarlo aumenta il moltiplicatore di uno, fino a ×4.
featherRule|自动抵消一次重复陷阱，也能让灯火升倍。|Cancels one matching trap automatically. It also feeds the lantern.|重複する罠を一度自動で防ぎ、ランタンの倍率も上げます。|반복 함정을 한 번 자동으로 막고 등불 배수도 올려요.|Annule automatiquement un piège répété, qui renforce aussi la lanterne.|Wehrt eine doppelte Falle automatisch ab. Auch sie verstärkt die Laterne.|Anula automáticamente una trampa repetida, que también aviva el farol.|Anula uma armadilha repetida automaticamente. Ela também fortalece a lanterna.|Tự động chặn một bẫy trùng loại. Bẫy bị chặn vẫn tăng hệ số đèn.|Tekrarlanan bir tuzağı otomatik engeller. Engellenen tuzak da fenerin çarpanını artırır.|Otomatis menahan satu jebakan berulang. Jebakan yang ditahan juga menaikkan pengali lentera.|自動抵消一次重複陷阱，也能讓燈火升倍。|Автоматически защищает от одной повторной ловушки. При этом множитель фонаря тоже растёт.|Annulla automaticamente la prima trappola ripetuta. Anche la trappola annullata fa salire il moltiplicatore della lanterna.
specialRule|每轮从15张中抽10张，再混入提灯、护羽各一张。|Each round, shuffle a lantern and a feather into 10 of the 15 cards.|15枚から10枚選び、毎回ランタンと守り羽を1枚ずつ加えて切ります。|15장 중 10장을 뽑고 등불과 깃털 한 장씩을 섞어요.|Chaque manche ajoute une lanterne et une plume à 10 des 15 cartes.|Pro Runde kommen Laterne und Feder zu 10 der 15 Karten dazu.|Añade un farol y una pluma a 10 de las 15 cartas en cada ronda.|Em cada rodada misture uma lanterna e uma pena a 10 das 15 cartas.|Mỗi vòng rút 10 trong 15 lá, rồi trộn thêm một đèn lồng và một lông hộ mệnh.|Her tur 15 karttan 10’u seçilir. Bir fener ve bir tüy eklenip karıştırılır.|Tiap ronde ambil 10 dari 15 kartu. Tambahkan satu lentera dan satu bulu pelindung, lalu kocok.|每輪從15張中抽10張，再混入提燈、護羽各一張。|Каждый раунд берутся 10 карт из 15. К ним добавляются фонарь и перо, затем колода тасуется.|A ogni turno pesca 10 carte su 15 e mescolale con una lanterna e una piuma.
kit|补给|Tools|道具|도구|Outils|Vorrat|Equipo|Itens|Tiếp tế|Erzak|Bekal|補給|Запасы|Scorte
supply|五轮共 3 次。每种每轮限一次。|3 uses over five rounds. Each tool once per round.|5回で計3回。各道具は1ラウンドに1回。|5라운드에 총 3회. 도구별 매 라운드 1회.|3 utilisations en cinq manches. Chaque outil une fois par manche.|3 Einsätze in 5 Runden. Jedes Werkzeug einmal pro Runde.|3 usos en cinco rondas. Una vez por herramienta y ronda.|3 usos em cinco rodadas. Cada item uma vez por rodada.|Dùng 3 lần trong cả 5 vòng, mỗi loại tối đa một lần mỗi vòng.|Beş turda toplam 3 kullanım. Her tür bir turda bir kez kullanılabilir.|Total 3 kali pakai dalam 5 ronde. Tiap jenis maksimal sekali per ronde.|五輪共 3 次。每種每輪限一次。|Всего 3 применения за 5 раундов. Каждый вид доступен раз за раунд.|3 usi totali in 5 turni. Ogni tipo si può usare una volta per turno.
scout|探牌|Scout|偵察|정찰|Repérer|Spähen|Explorar|Espiar|Xem bài|Gözetle|Intip|探牌|Подсмотреть|Esplora
scoutRule|看顶上两张，可将第一张移到牌底。至少余两张。|See the top two. You may move the first to the bottom. Needs two cards.|上の2枚を見て一番上を底に移せます。残り2枚以上。|위 2장을 보고 첫 장을 맨 아래로 보낼 수 있어요. 2장 이상 필요해요.|Voyez les deux premières cartes et déplacez la première dessous si vous voulez. Deux cartes requises.|Sieh die ersten zwei Karten an. Du darfst die erste nach unten legen. Mindestens zwei nötig.|Mira las dos primeras. Puedes enviar la primera al fondo. Se necesitan dos.|Veja as duas primeiras. Você pode pôr a primeira no fundo. Exige duas cartas.|Xem hai lá trên cùng. Có thể chuyển lá đầu xuống đáy. Cần còn ít nhất 2 lá.|İlk iki karta bak. İlkini destenin altına koyabilirsin. En az 2 kart kalmalı.|Lihat dua kartu teratas. Kartu pertama boleh dipindah ke dasar. Perlu minimal 2 kartu.|看頂上兩張，可將第一張移到牌底。至少餘兩張。|Посмотрите две верхние карты. Первую можно положить вниз. Нужно хотя бы две карты.|Guarda le prime due carte. Puoi spostare la prima in fondo. Servono almeno due carte.
bury|首张沉底|Move first to bottom|先頭を底へ|첫 장 맨 아래로|Mettre la première dessous|Erste nach unten|Primera al fondo|Primeira para o fundo|Đưa lá đầu xuống đáy|İlk kartı alta koy|Taruh yang pertama di bawah|首張沉底|Первую вниз|Prima carta in fondo
dig|抽取底牌|Draw reserve|底札を引く|밑장 뽑기|Tirer du fond|Unterste ziehen|Robar del fondo|Puxar do fundo|Rút lá đáy|Alttan çek|Ambil terbawah|抽取底牌|Взять снизу|Pesca dal fondo
digRule|探牌沉底后，可随时在补给抽取那张底牌，立即结算且不耗次数。试试把晶石留给提灯。|After scouting, take the buried card from Tools any time for free. It resolves immediately. Save a gem for the lamp!|偵察で底に置いた札は道具からいつでも無料で引けて即発動。宝石をランプまで残そう。|정찰로 보낸 밑장은 도구에서 언제든 무료로 뽑고 즉시 적용해요. 보석을 등불까지 남겨요.|Dans Outils, tire gratuitement la carte mise au fond. Effet immédiat. Garde une gemme pour la lampe !|Zieh die abgelegte Karte jederzeit gratis im Vorrat. Sie wirkt sofort. Heb einen Edelstein für die Lampe auf!|En Equipo puedes robar gratis la carta enviada al fondo. Se aplica al instante. ¡Guarda una gema para la lámpara!|Em Itens, puxe grátis a carta do fundo. O efeito é imediato. Guarde uma gema para a lâmpada!|Trong Tiếp tế, rút miễn phí lá đã đưa xuống đáy. Lá có hiệu lực ngay. Để dành đá quý cho đèn!|Alta koyduğun kartı Erzak ile ücretsiz çek. Kart hemen işler. Mücevheri lambaya sakla!|Di Bekal, ambil gratis kartu yang ditaruh di bawah. Efek langsung berlaku. Simpan permata untuk lampu!|探牌沉底後，可隨時在補給抽取那張底牌，立即結算且不耗次數。試試把晶石留給提燈。|В запасах можно бесплатно взять отложенную карту. Она сразу действует. Прибереги камень для лампы!|In Scorte pesca gratis la carta messa in fondo. Vale subito. Conserva una gemma per la lampada!
keep|保持顺序|Keep order|そのまま|순서 유지|Garder l’ordre|So lassen|Mantener orden|Manter ordem|Giữ nguyên|Sırayı koru|Biarkan urutan|保持順序|Оставить порядок|Mantieni l’ordine
top|顶|Top|上|위|Haut|Oben|Arriba|Topo|Trên|Üst|Atas|頂|Верхняя|In cima
bottom|底|Base|底|아래|Bas|Unten|Fondo|Fundo|Đáy|Alt|Bawah|底|Внизу|Fondo
seal|封存|Seal|保管|보관|Sceller|Sichern|Sellar|Selar|Khóa điểm|Puanı koru|Lindungi poin|封存|Защитить очки|Proteggi punti
sealRule|本轮需至少 3 分。扣 2 分，锁住当前余分，翻车也保留。|With at least 3 points, spend 2 and protect the current balance even on a bust.|今の得点が3点以上なら2点を使い、残りを失敗時にも確保。|3점 이상일 때 2점을 써서 지금 남은 점수를 실패해도 지켜요.|Dès 3 points, dépensez-en 2 pour protéger le solde actuel même en cas d’échec.|Ab 3 Punkten zahlst du 2. Den jetzigen Rest behältst du auch bei einer Falle.|Con al menos 3 puntos, gasta 2 para proteger el saldo actual aunque falles.|Com pelo menos 3 pontos, gaste 2 para proteger o saldo atual mesmo se falhar.|Cần 3 điểm trong vòng này. Trừ 2 điểm để bảo vệ phần còn lại, kể cả khi trúng bẫy.|Turda en az 3 puan gerekir. 2 puan ver, kalanını koru. Tuzağa düşsen de bu puanlar senin.|Perlu 3 poin ronde. Bayar 2 poin untuk mengamankan sisanya meskipun terkena jebakan.|本輪需至少 3 分。扣 2 分，鎖住當前餘分，翻車也保留。|Нужно хотя бы 3 очка в раунде. Потратьте 2 очка и защитите остаток даже при повторной ловушке.|Servono almeno 3 punti nel turno. Spendine 2 per proteggere i rimanenti anche dalle trappole.
floor|保底|Safe|保証|보장|Sauf|Fest|Seguro|Salvo|Đã khóa|Korunan|Aman|保底|Защита|Protetti
forecast|下张风险按未知余牌计算，已探明的顶牌按实显示，底牌留到最后。|Risk uses only unknown cards. A known next card is exact. A buried card waits until last.|危険度は未知の札から計算。先頭が既知なら確定、底の札は最後。|위험은 모르는 카드로 계산해요. 다음 카드가 보이면 확정되고 맨 아래는 마지막에 나와요.|Le risque dépend des cartes inconnues. Il est exact si la prochaine est connue. Celle du bas vient en dernier.|Risiko aus unbekannten Karten. Ist die nächste bekannt, gilt ihr Wert. Die unterste kommt zuletzt.|Riesgo según las cartas ocultas. Si se conoce la siguiente es exacto. La del fondo va al final.|O risco considera cartas ocultas. Se a próxima é conhecida, ele é exato. A do fundo vem por último.|Rủi ro tính từ những lá chưa biết. Nếu đã xem lá đầu thì dùng đúng lá đó. Lá đưa xuống đáy được để cuối.|Risk bilinmeyen kartlara göre hesaplanır. Üstteki kart biliniyorsa gerçek riski gösterilir. Alta konan kart en sona kalır.|Risiko dihitung dari kartu yang belum diketahui. Jika kartu teratas sudah dilihat, tampilkan risiko pastinya. Kartu yang dipindah ke bawah menjadi kartu terakhir.|下張風險按未知餘牌計算，已探明的頂牌按實顯示，底牌留到最後。|Риск считается по неизвестным картам. Если верхняя карта известна, показан точный риск. Убранная вниз карта остаётся последней.|Il rischio si basa sulle carte ignote. Se la prima carta è nota, il rischio è esatto. La carta messa in fondo resta per ultima.
delta|再翻一张就收手，平均增减|Mean change if you draw once then bank|あと1枚でやめる場合の平均増減|한 장 더 뽑고 멈출 때 평균 변화|Gain moyen en tirant encore une carte avant l’arrêt|Mittlere Änderung bei genau einem weiteren Zug|Cambio medio al robar una más y parar|Variação média ao virar mais uma e parar|Điểm thay đổi trung bình nếu rút thêm một lá rồi dừng|Bir kart daha çekip durursan ortalama puan değişimi|Rata-rata perubahan poin jika ambil satu kartu lagi lalu berhenti|再翻一張就收手，平均增減|Среднее изменение очков, если взять ещё карту и остановиться|Variazione media dei punti se peschi ancora e poi incassi
repeatTrap|同类陷阱再现会翻车，护羽可挡一次。|A repeat trap busts you. A feather blocks one.|同じ罠で失敗。守り羽で一度防げます。|같은 함정이면 실패해요. 깃털로 한 번 막아요.|Un piège répété vous fait perdre. Une plume en pare un.|Doppelte Falle beendet die Runde. Eine Feder hilft einmal.|Repetir trampa te hace fallar. La pluma te salva una vez.|Armadilha repetida causa falha. A pena salva uma vez.|Gặp lại cùng bẫy sẽ mất điểm. Lông chặn được một lần.|Aynı tuzak puan kaybettirir. Tüy bir kez korur.|Jebakan berulang menghapus poin. Bulu melindungi sekali.|同類陷阱再現會翻車，護羽可擋一次。|Повторная ловушка отнимет очки. Перо защитит один раз.|Le trappole ripetute tolgono punti. La piuma protegge una volta.
rescued|护羽挡住了{name}！|Feather blocked {name}!|守り羽で{name}を回避！|깃털로 {name} 방어!|Plume utilisée contre {name} !|Feder wehrt {name} ab!|¡La pluma bloqueó {name}!|A pena bloqueou {name}!|Lông chặn bẫy {name}!|Tüy korudu! {name}|Bulu menahan {name}!|護羽擋住了{name}！|Перо спасло от ловушки «{name}»!|La piuma ha fermato la trappola {name}!
lit|下一件宝物 ×{n}|Next treasure ×{n}|次の宝 ×{n}|다음 보물 ×{n}|Prochain trésor ×{n}|Nächster Schatz ×{n}|Próximo tesoro ×{n}|Próximo tesouro ×{n}|Kho báu tiếp theo ×{n}|Sonraki hazine ×{n}|Harta berikutnya ×{n}|下一件寶物 ×{n}|Следующее сокровище ×{n}|Prossimo tesoro ×{n}
armed|护羽就绪，可挡一次翻车|Feather ready to block one bust|守り羽で一度防げる|깃털로 한 번 방어 가능|Plume prête à parer un piège|Feder schützt einmal|La pluma te salva una vez|A pena protege uma vez|Lông hộ mệnh sẵn sàng chặn một bẫy trùng loại.|Tüy bir tekrarlanan tuzağı engellemeye hazır.|Bulu siap menahan satu jebakan berulang.|護羽就緒，可擋一次翻車|Перо защитит от одной повторной ловушки.|Piuma pronta ad annullare una trappola ripetuta.
temporary|存储不可用，本局仅在此页保留。|Storage unavailable. Progress lasts until you leave.|保存できません。このページのみ有効です。|저장 불가. 이 페이지에서만 유지돼요.|Stockage indisponible. Progression limitée à cette page.|Speicher gesperrt. Fortschritt nur auf dieser Seite.|Sin almacenamiento. Solo se conserva en esta página.|Sem armazenamento. Progresso apenas nesta página.|Không thể lưu. Tiến bộ kéo dài cho đến khi anh rời đi.|Kayıt yapılamıyor. İlerleme, sen ayrılana kadar devam eder.|Tidak dapat menyimpan. Progres berlangsung sampai kau pergi.|儲存不可用，本局僅在此頁保留。|Не удалось сохранить. Прогресс продолжается до тех пор, пока вы не уйдете.|Salvataggio non disponibile. Il progresso dura fino a quando non te ne vai.
`;
for (const row of additions.trim().split('\n')) {
  const [key,...values] = row.split('|');
  languages.forEach((lang,i) => { messages[lang][key] = values[i]; });
}
BooplandI18n.register('one-more-card',messages);
})();
