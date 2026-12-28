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
    "round": "Vòng {n} / 5",
    "scores": "Điểm kho báu",
    "pot": "Đang nguy hiểm",
    "saved": "Đang lưu",
    "left": "Còn thẻ",
    "risk": "Bỏ cuộc khi rút tiếp theo",
    "coin": "Đồng xu",
    "vase": "Hộp đựng",
    "gem": "Crystal",
    "snake": "Rắn",
    "rock": "Đá rơi",
    "sand": "Cát chảy",
    "flip": "Mở bài",
    "bank": "Điểm ngân hàng",
    "next": "Vòng tiếp theo",
    "replay": "Chơi lại",
    "close": "Quay lại bàn",
    "ready": "Lấy kho báu. Một cái bẫy tương ứng thứ hai kết thúc vòng đấu.",
    "found": "{name} tìm thấy! +{n} vòng này.",
    "caution": "{name}, nếu lần thứ hai thì anh sẽ mất tiền.",
    "banked": "Anh đã ghi được {n} điểm.",
    "busted": "Lại là {name} nữa! Anh đã mất {n} điểm ở vòng này.",
    "emptied": "Băng trống! Tất cả {n} điểm đều được giữ lại.",
    "finalScore": "Tổng số năm vòng",
    "safeMark": "Đang lưu",
    "lostMark": "Quay lại",
    "seen": "Đã thấy vòng này",
    "log": "Vòng {n}, {v} điểm được giữ lại",
    "dealRule": "Trộn 15 lá bài giống nhau mỗi vòng và đặt 5 lá bài ngẫu nhiên. Số liệu cho thấy những gì còn lại của 10 lá bài trong trò chơi.",
    "scoreRule": "Đồng xu có giá trị 2 điểm, bình hoa 4 và tinh thể 7. Dừng lại bất cứ lúc nào để giữ lại điểm số.",
    "trapRule": "Có thể chia sẻ bảng với nhiều cái bẫy khác nhau. Một cái bẫy thứ hai giống hệt sẽ mất điểm không được giữ trong vòng này. Một dấu chấm hỏi đánh dấu những cái bẫy mà bạn đã thấy.",
    "endRule": "Nếu lá bài cuối cùng an toàn, điểm của bạn sẽ được tự động lưu trữ. Điểm của anh là tổng số tiền trong 5 vòng."
  },
  "tr": {
    "title": "Bir kart daha",
    "rules": "Nasıl oynanır",
    "round": "{n}/5. Tur",
    "scores": "Hazine puanları",
    "pot": "Risk altında",
    "saved": "Çantayı aldım",
    "left": "Geri kalan kart sayısı",
    "risk": "Bir sonraki çekimde kayıp",
    "coin": "Para",
    "vase": "Ahşap",
    "gem": "Kristal",
    "snake": "Yılan",
    "rock": "Taş düştü",
    "sand": "Akıcı Kum",
    "flip": "Bir kart çek",
    "bank": "Banka puanları",
    "next": "Bir sonraki tur",
    "replay": "Tekrar oyna",
    "close": "Masaya geri dön",
    "ready": "Hazine için çek. İkinci eşleşen tuzak tur sonlanır.",
    "found": "{name} buldum! Bu turda +{n}.",
    "caution": "{name}! Bu turda ikincisi potunuza mal olur.",
    "banked": "{n} puan topladın.",
    "busted": "Yine {name}! Bu turda {n} puan kaybettin.",
    "emptied": "Güverte temiz! Tüm {n} puanı bankaya yatırıldı.",
    "finalScore": "Beş tur toplamı",
    "safeMark": "Çantayı aldım",
    "lostMark": "Arabayı çevir",
    "seen": "Bu turda gördüğüm",
    "log": "{n}. tur, {v} puan toplandı",
    "dealRule": "Her turda aynı 15 kartı karıştırın ve 5'ini rastgele bir kenara koyun. Sayma, oyunda kalan 10 karttan ne kadarının kaldığını gösterir.",
    "scoreRule": "Paralar 2 puan, vazolar 4 ve kristaller 7 değerindedir. Her an durabilirsin.",
    "trapRule": "Farklı tuzak masayı paylaşabilir. Aynı türden ikinci bir tuzak bu turdaki banka dışı puanları kaybeder. Bir haykırma işareti gördüğünüz tuzakları işaret ediyor.",
    "endRule": "Eğer son kart güvenliyse, puanlarınız otomatik olarak bankaya aktarılır. Puanınız beş tur boyunca topladığınız paranın toplamıdır."
  },
  "id": {
    "title": "Satu Kartu Lagi",
    "rules": "Cara bermain",
    "round": "{n}/5 putaran",
    "scores": "Poin harta karun",
    "pot": "Dipertaruhkan",
    "saved": "Di dalam tas",
    "left": "Kartu tersisa",
    "risk": "Bust pada draw berikutnya",
    "coin": "Koin",
    "vase": "Pot",
    "gem": "Kristal",
    "snake": "Ular",
    "rock": "Batu jatuh",
    "sand": "Pasir bergerak",
    "flip": "Tarik kartu",
    "bank": "Bank poin",
    "next": "Round berikutnya",
    "replay": "Main lagi",
    "close": "Kembali ke meja",
    "ready": "Draw for treasure. / Jebakan yang sama kedua kalinya mengakhiri putaran.",
    "found": "{name} ditemukan! +{n} putaran ini.",
    "caution": "{name}, putaran kedua ini akan membuatmu kehilangan pot.",
    "banked": "Kau mendapatkan {n} poin.",
    "busted": "{name} lagi! Kau kehilangan {n} poin di putaran ini.",
    "emptied": "Deck bersih! Semua {n} poin di bank.",
    "finalScore": "Total lima putaran",
    "safeMark": "Di dalam tas",
    "lostMark": "Berbalik",
    "seen": "Dilihat putaran ini",
    "log": "Putaran {n}, {v} poin dikumpulkan",
    "dealRule": "Shuffle 15 kartu yang sama setiap putaran dan menetapkan 5 di samping secara acak. Jumlah menunjukkan apa yang tersisa dari 10 kartu dalam permainan.",
    "scoreRule": "Koin berharga 2 poin, vase 4 dan kristal 7. Berhenti kapanpun untuk mendapatkan poin yang dipertaruhkan.",
    "trapRule": "Jebakan yang berbeda dapat berbagi meja. Jebakan kedua yang sama kehilangan poin yang tidak dibanking pada putaran ini. Tanda tanya melambangkan perangkap yang kau lihat.",
    "endRule": "Jika kartu terakhir aman, poin Anda di bank secara otomatis. Skormu adalah jumlah yang dikumpulkan selama lima putaran."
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
    "round": "Круг {n}/5",
    "scores": "Очки сокровищ",
    "pot": "На карту поставлено",
    "saved": "Банки",
    "left": "Осталось карт",
    "risk": "Баст на следующей трассе",
    "coin": "Монета",
    "vase": "Ваза",
    "gem": "Кристалл",
    "snake": "Змея",
    "rock": "Скалистый хребет",
    "sand": "Жидкие пески",
    "flip": "Нарисовать карту",
    "bank": "Банковские пункты",
    "next": "Следующий раунд",
    "replay": "Ещё раз",
    "close": "Вернуться к таблице",
    "ready": "Выбираем сокровища. Вторая ловушка завершает раунд.",
    "found": "{name} найдено! +{n} в этом раунде.",
    "caution": "{name}! Второй в этом раунде стоит вам банк.",
    "banked": "Вы накопили {n} очка.",
    "busted": "Опять {name}! Вы потеряли {n} очка в этом раунде.",
    "emptied": "Палуба очищена! Все {n} очка банковского счета.",
    "finalScore": "Итого по пяти раундам",
    "safeMark": "Банки",
    "lostMark": "Бюст",
    "seen": "Видимо, в этом раунде",
    "log": "Раунд {n}, {v} очков",
    "dealRule": "В каждом раунде перетасовываются одни и те же 15 карт, а 5 карт случайным образом откладываются в сторону. Счёт показывает, что осталось из 10 карт в игре.",
    "scoreRule": "Монеты стоят 2 очка, вазы 4 и кристаллы 7. Остановитесь в любое время, чтобы сохранить очки на счету.",
    "trapRule": "Различные ловушки могут находиться на одной и той же доске. Вторая ловушка того же вида теряет небанкованные очки этого раунда. Восклицательный знак указывает на ловушки, которые вы видели.",
    "endRule": "Если последняя карта безопасна, то ваши очки автоматически перечисляются на банк. Ваш балл - это сумма, накопленная за пять раундов."
  },
  "it": {
    "title": "Un’altra carta",
    "rules": "Come si gioca",
    "round": "Rotondo {n} / 5",
    "scores": "Punti del tesoro",
    "pot": "In gioco",
    "saved": "Banca",
    "left": "Carte a sinistra",
    "risk": "Busto alla prossima estrazione",
    "coin": "Moneta",
    "vase": "Vaso",
    "gem": "Cristallo",
    "snake": "Serpente",
    "rock": "Caduta di rocce",
    "sand": "Sabbie mobili",
    "flip": "Disegnare una carta",
    "bank": "Punti di banca",
    "next": "Prossimo round",
    "replay": "Rigioca",
    "close": "Torna al tavolo",
    "ready": "Una seconda trappola corrispondente termina il round.",
    "found": "{name} trovati! +{n} in questo round.",
    "caution": "{name}! Una seconda carta in questo giro ti costa il piatto.",
    "banked": "Hai accumulato {n} punti.",
    "busted": "{name} di nuovo! Hai perso {n} punti in questo round.",
    "emptied": "Ponte libero! Tutti i {n} punti in banca.",
    "finalScore": "Totale di cinque round",
    "safeMark": "Banca",
    "lostMark": "Busto",
    "seen": "Visto questo round",
    "log": "Round {n}, {v} punti accumulati",
    "dealRule": "Mescola le stesse 15 carte ogni turno e mettine da parte 5 a caso. Il conteggio mostra ciò che rimane delle 10 carte in gioco.",
    "scoreRule": "Le monete valgono 2 punti, i vasi 4 e i cristalli 7. Fermati in qualsiasi momento per accumulare i punti in palio.",
    "trapRule": "Una seconda trappola dello stesso tipo perde i punti non bancati di questo round, ma non si può mettere in gioco una trappola di questo tipo. Un punto esclamativo segnala le trappole che hai visto.",
    "endRule": "Se l'ultima carta è sicura, i tuoi punti vengono automaticamente accumulati. Il tuo punteggio è la somma accumulata in cinque turni."
  }
}
// Rows follow the same language order as the base catalogue.
const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
const additions = `
ifDraw|若再翻一张|One more draw would give|もう1枚なら|한 장 더 뽑았다면|Une carte de plus|Noch ein Zug ergäbe|Una carta más daría|Mais uma carta daria|Một trận nữa sẽ cho|Bir dahaki çekiliş|Satu draw lagi akan memberikan|若再翻一張|Еще одна ничья даст|Un altro pareggio darebbe
nextTrail|下一程|Next trail|次の試練|다음 도전|Défi suivant|Weiterer Pfad|Otro reto|Próximo desafio|Đường tiếp theo|Bir sonraki iz|Jejak berikutnya|下一程|Следующая тропа|Prossimo percorso
readyMark|现在收手可获标记|Bank now for a mark|今やめると達成|지금 멈추면 달성|Arrêtez-vous pour une marque|Jetzt sichern für eine Marke|Plántate para conseguir una marca|Pare para ganhar uma marca|Đi vay ngay để có tiền|Şimdi bir işaret için bankayı çal|Bank sekarang untuk tanda|現在收手可獲標記|Банк теперь для марки|Banca ora per un segno
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa
mode|选择玩法|Choose a game|モード選択|모드 선택|Choisir un mode|Modus wählen|Elegir modo|Escolher modo|Chọn một trò chơi|Bir oyun seç|Pilih permainan|選擇玩法|Выберите игру|Scegli un gioco
duel|小狐对决|Fox duel|キツネ対決|여우 대결|Duel du renard|Fuchsduell|Duelo del zorro|Duelo da raposa|Đấu tranh Fox|Tilki dövüşü|Duel Fox|小狐對決|Лиса дуэль|Duello di volpi
classic|经典|Classic|クラシック|클래식|Classique|Klassisch|Clásico|Clássico|Cổ điển|Klasik|Klasik|經典|Классика|Classico
fox|小狐|Fox|キツネ|여우|Renard|Fuchs|Zorro|Raposa|Cáo vàng|Altın Tilki|Golden Fox|小狐|Лиса|Volpe
you|你|You|あなた|나|Vous|Du|Tú|Você|Bạn|Sen|Kamu|你|Вы|Tu
careful|稳扎稳打|Cautious|慎重派|신중파|Prudent|Vorsichtig|Prudente|Cautela|Cẩn thận|Dikkatli ol|Hati-hati|穩紮穩打|Осмотрительный|Attento
hunter|追逐连锁|Combo seeker|連鎖狙い|연쇄파|Enchaînements|Kombos|Combos|Combos|Tìm kiếm kết hợp|Kombo aracı|Melacak rantai|追逐連鎖|Комбинированный поиск|Cercatore di combo
daring|大胆深入|Daring|冒険派|모험파|Audacieux|Wagemutig|Audaz|Ousadia|Đồ ngu|Cesur|Online|大膽深入|Даринг|Audace
reader|精算余牌|Card counter|計算派|계산파|Calculateur|Rechner|Calculador|Cálculo|Đếm lá bài|Kart sayıcı|Penghitung kartu|精算餘牌|Счетчик карт|Contatore di carte
final|看分差出手|Plays the gap|点差重視|점수 차 전략|Selon l’écart|Nach Abstand|Según ventaja|Pela diferença|Đánh lỗ hổng|Boşluğu doldurur|Memainkan celah|看分差出手|Играет разрыв|Gioca il gap
duelGoal|五轮总分超过小狐|Outscore Fox in five rounds|5回の合計でキツネに勝とう|5라운드 총점으로 여우 이기기|Battez le renard en cinq manches|Nach 5 Runden vor dem Fuchs liegen|Supera al zorro en cinco rondas|Supere a raposa em cinco rodadas|Vượt qua Fox trong 5 vòng|Fox'u beş turda yeneceksin|Outscore Fox dalam lima putaran|五輪總分超過小狐|Удар по Фоксу в пяти раундах|Supera Fox in cinque round
classicGoal|五轮寻宝，争取最高分|Bank as much as you can in five rounds|5回で最高得点を目指そう|5라운드 최고 점수 도전|Visez le record en cinq manches|In 5 Runden zum Rekord|Busca el récord en cinco rondas|Busque o recorde em cinco rodadas|Đánh càng nhiều càng tốt trong 5 vòng|Beş turda elinden geleni yap|Bank sebanyak yang Anda bisa dalam lima putaran|五輪尋寶，爭取最高分|Банк, как много, как вы можете в пяти раундах|Banca quanto più possibile in cinque turni
foxRule|双方牌序和补给相同，分别决策。小狐根据余牌、风险和分差行动，结算后公开路线。|Same decks and supplies, separate decisions. Fox weighs risk, remaining cards and the score gap. See both paths after banking.|山札と道具は同じで判断は別。キツネは残り札・危険度・点差で決断。決着後に見比べよう。|같은 덱과 보급품으로 따로 진행해요. 여우는 남은 카드와 위험, 점수 차를 보고 결정해요. 정산 후 비교하세요.|Même pioche et mêmes outils. Le renard tient compte du risque, des cartes et de l’écart. Comparez vos choix après la manche.|Gleicher Stapel und Vorrat. Der Fuchs beachtet Risiko, Restkarten und Punktabstand. Vergleicht eure Wege nach der Runde.|Mismo mazo y recursos. El zorro decide según el riesgo, las cartas y la diferencia. Compara las rutas al acabar la ronda.|Mesmo baralho e recursos. A raposa considera risco, cartas e diferença de pontos. Compare os caminhos após cada rodada.|Cùng bộ bài và đồ đạc, quyết định riêng. Fox cân nhắc rủi ro, các lá bài còn lại và khoảng cách điểm số. Xem cả hai đường sau ngân hàng.|Aynı defter ve malzemeler, ayrı kararlar. Fox risk, kalan kart ve skor farkı değerlendiriyor. Bankacılıktan sonra her iki yolu da gör.|Deck dan persediaan yang sama, keputusan terpisah. Fox menilai risiko, kartu yang tersisa dan perbedaan skor. Lihat kedua jalur setelah bank.|雙方牌序和補給相同，分別決策。小狐根據餘牌、風險和分差行動，結算後公開路線。|Одни и те же колоды и запасы, разные решения. Fox взвешивает риск, оставшиеся карты и разницу в счете. См. оба пути после банковского счета.|Stessi mazzi e forniture, decisioni separate. Fox pesa il rischio, le carte rimanenti e il divario di punteggio. Vedere entrambi i percorsi dopo il banking.
routes|六程挑战|Six trails|六つの試練|여섯 도전|Six défis|Sechs Pfade|Seis retos|Seis desafios|Sáu dấu vết|Altı iz|Enam jejak|六程挑戰|Шесть троп|I sei sentieri
quest|指定轮数达标且总分达标。翻车轮不计标记。|Meet both targets. Only safe rounds earn marks.|回数と総得点を両方達成。失敗した回は数えません。|횟수와 총점을 모두 달성하세요. 실패한 라운드는 제외돼요.|Atteignez les deux objectifs. Seules les manches sans échec comptent.|Beide Ziele erreichen. Nur sichere Runden zählen für die Marken.|Cumple ambos objetivos. Solo cuentan las rondas sin fallar.|Cumpra as duas metas. Só rodadas sem falha rendem marcas.|Tấn công cả hai mục tiêu. Chỉ có vòng an toàn mới được điểm.|Her iki hedefi de vur. Sadece güvenli turlar puan kazanır.|Menemui kedua target. Hanya putaran aman mendapatkan poin.|指定輪數達標且總分達標。翻車輪不計標記。|Выполните обе задачи. Только безопасные раунды зарабатывают баллы.|Raggiungete entrambi i bersagli. Solo i round sicuri guadagnano punti.
clear|清空牌堆|Clear deck|山札を完走|덱 비우기|Épuiser la pioche|Stapel leeren|Vacía el mazo|Zere o baralho|Xoá bộ bài|Taşın|Kosongkan dek|清空牌堆|Чистая палуба|Liberare il ponte
trio|集齐三种宝物|All 3 treasures|宝を3種類|보물 3종|3 trésors différents|3 Schatzarten|3 tesoros distintos|3 tesouros distintos|Tất cả 3 kho báu|Hepsi 3 Hazineler|Semua 3 harta|集齊三種寶物|Все 3 сокровища|Tutti i 3 tesori
steady|单轮至少10分|Bank ≥10|10点以上確保|10점 이상 확보|Garder ≥10|≥10 sichern|Guarda ≥10|Guarde ≥10|Ngân hàng ≥10|Banka ≥10|Setidaknya 10 poin|單輪至少10分|Банк ≥10|Banca ≥10
flare|宝物至少三倍|Treasure ×3 or more|宝を3倍以上に|보물 3배 이상|Trésor ×3 ou plus|Schatz ab ×3|Tesoro ×3 o más|Tesouro ×3 ou mais|Kho báu x3 hoặc nhiều hơn|Hazine x3 veya daha fazla|Harta ×3 atau lebih|寶物至少三倍|Сокровища ×3 или больше|Tesoro ×3 o più
rescue|护羽挡险|Use feather|羽で回避|깃털로 방어|Piège paré|Feder rettet|Usa la pluma|Use a pena|Dùng lông vũ|Tüy kullan|Gunakan bulu|護羽擋險|Используйте перо|Usare la piuma
crown|单轮胜小狐|Beat Fox this round|その回で勝つ|라운드 승리|Gagner la manche|Runde gewinnen|Gana la ronda|Vença a rodada|Bắn chết Fox trong vòng này|Fox'u bu turda yen|Beat Fox ronde ini|單輪勝小狐|Победить Fox в этом раунде|Battere Fox in questo round
seed|牌序编号|Deck code|山札番号|덱 번호|Code de pioche|Stapelnummer|Código del mazo|Código do baralho|Mã thuyền|Güverte kodu|Kode dek|牌序編號|Код палубы|Codice del ponte
daily|今日|Today|今日|오늘|Aujourd’hui|Heute|Hoy|Hoje|Hôm nay|Bugün|Hari ini|今日|Сегодня|Oggi
random|随机|Random|ランダム|무작위|Aléatoire|Zufall|Al azar|Aleatório|Ngẫu nhiên|Rastgele|Acak|隨機|Случайные|Casuale
start|开始新局|New game|新しく始める|새 게임|Nouvelle partie|Neues Spiel|Nueva partida|Novo jogo|Ván mới|Yeni oyun|Gim baru|開始新局|Новая игра|Nuova
replace|将替换当前对局|Replaces the current run|今のゲームを終了します|진행 중인 게임을 대체해요|Remplace la partie en cours|Ersetzt das laufende Spiel|Reemplaza la partida actual|Substitui a partida atual|Thay thế chương trình chạy hiện tại|Mevcut çalışmayı değiştirir|Menggantikan jalankan saat ini|將替換當前對局|Заменяет текущий запуск|Sostituisce l'esecuzione corrente
retry|同局重试|Retry deck|同じ山札で再挑戦|같은 덱 재도전|Même pioche|Gleicher Stapel|Mismo mazo|Mesmo baralho|Thử lại|Takım tekrar dener|Coba lagi dek|同局重試|Ретро-коллекция|Riprova il mazzo
best|最佳|Best|最高|최고|Record|Bestwert|Récord|Recorde|Kỷ lục|Rekor|Terbaik|最佳|Рекорд|Record
journal|探险手记|Field notes|探検記録|탐험 기록|Carnet|Tagebuch|Diario|Diário|Ghi chú|Alan notları|Catatan lapangan|探險手記|Записки на местах|Note sul campo
win|挑战成功|Victory|成功|성공|Victoire|Geschafft|Victoria|Vitória|Chiến thắng|Zafer|Kemenangan|挑戰成功|Победа|Vittoria
lose|未达目标|Goal missed|未達成|목표 미달|But manqué|Ziel verfehlt|Sin lograr|Meta perdida|Đánh trượt|Gol kaçırdık|Gol terlewatkan|未達目標|Неудача|Goal mancato
tie|平分秋色|Draw|引き分け|무승부|Égalité|Gleichstand|Empate|Empate|Hòa|Berabere|Seri|平分秋色|Ничья|Pareggio
lamp|提灯|Lantern|ランタン|등불|Lanterne|Laterne|Farol|Lanterna|Đèn|Fener|Lampu|提燈|Фонарь|Luce
feather|护羽|Feather|守り羽|깃털|Plume|Feder|Pluma|Pena|Bọ lông|Tüy|Bulu|護羽|Перо|Piuma
lampRule|下一件宝物 ×2。之前每安全越过一道陷阱再加一倍，最高 ×4。|Next treasure ×2. Each trap survived before it adds one more, up to ×4.|次の宝は2倍。その前に罠を切り抜けるたびに倍率が1増え、最大4倍。|다음 보물 2배. 그 전에 함정을 넘길 때마다 1배씩 추가돼요. 최대 4배예요.|Prochain trésor ×2. Chaque piège surmonté avant lui ajoute un cran, jusqu’à ×4.|Nächster Schatz ×2. Jede zuvor überstandene Falle erhöht den Faktor um 1 bis ×4.|Próximo tesoro ×2. Cada trampa superada antes lo aumenta en uno, hasta ×4.|Próximo tesouro ×2. Cada armadilha superada antes soma um ao multiplicador, até ×4.|Kho báu tiếp theo ×2. Mỗi bẫy sống sót trước khi nó thêm một nữa, lên đến x4.|Sonraki hazine 2'ye bölünür. Her tuzak, bir daha eklemeden önce hayatta kalmıştır, x4'e kadar.|Harta berikutnya x2. Setiap perangkap bertahan sebelum menambahkan satu lagi, hingga ×4.|下一件寶物 ×2。之前每安全越過一道陷阱再加一倍，最高 ×4。|Следующее сокровище ×2. Каждая ловушка выжила, прежде чем добавить ещё одну, до ×4.|Prossimo tesoro ×2. Ogni trappola sopravvive prima di aggiungere un altro, fino a ×4.
featherRule|自动抵消一次重复陷阱，也能让灯火升倍。|Cancels one matching trap automatically. It also feeds the lantern.|重複する罠を一度自動で防ぎ、ランタンの倍率も上げます。|반복 함정을 한 번 자동으로 막고 등불 배수도 올려요.|Annule automatiquement un piège répété, qui renforce aussi la lanterne.|Wehrt eine doppelte Falle automatisch ab. Auch sie verstärkt die Laterne.|Anula automáticamente una trampa repetida, que también aviva el farol.|Anula uma armadilha repetida automaticamente. Ela também fortalece a lanterna.|Tự động hủy bỏ một bẫy tương ứng. Nó cũng nuôi con đèn.|Bir eşleşen tuzağı otomatik olarak iptal eder. Ayrıca fener de beslenir.|Batalkan satu perangkap yang cocok secara otomatis. Ini juga memberi makan lantern.|自動抵消一次重複陷阱，也能讓燈火升倍。|Автоматически отменяет один ловушку. Она также питает фонарь.|Annulla automaticamente una trappola corrispondente. Si nutre anche la lanterna.
specialRule|每轮从15张中抽10张，再混入提灯、护羽各一张。|Each round, shuffle a lantern and a feather into 10 of the 15 cards.|15枚から10枚選び、毎回ランタンと守り羽を1枚ずつ加えて切ります。|15장 중 10장을 뽑고 등불과 깃털 한 장씩을 섞어요.|Chaque manche ajoute une lanterne et une plume à 10 des 15 cartes.|Pro Runde kommen Laterne und Feder zu 10 der 15 Karten dazu.|Añade un farol y una pluma a 10 de las 15 cartas en cada ronda.|Em cada rodada misture uma lanterna e uma pena a 10 das 15 cartas.|Mỗi vòng, trộn một đèn và một lông vũ vào 10 trong 15 lá bài.|Her turda, bir fener ve bir tüy 15 karttan 10'una karıştır.|Setiap putaran, shuffle sebuah lantern dan bulu ke dalam 10 dari 15 kartu.|每輪從15張中抽10張，再混入提燈、護羽各一張。|В каждом раунде перетасовывать фонарь и перо в 10 из 15 карт.|Ogni turno, mescola una lanterna e una piuma in 10 delle 15 carte.
kit|补给|Tools|道具|도구|Outils|Vorrat|Equipo|Itens|Công cụ|Araçlar|Alat|補給|Инструменты|Strumenti
supply|五轮共 3 次。每种每轮限一次。|3 uses over five rounds. Each tool once per round.|5回で計3回。各道具は1ラウンドに1回。|5라운드에 총 3회. 도구별 매 라운드 1회.|3 utilisations en cinq manches. Chaque outil une fois par manche.|3 Einsätze in 5 Runden. Jedes Werkzeug einmal pro Runde.|3 usos en cinco rondas. Una vez por herramienta y ronda.|3 usos em cinco rodadas. Cada item uma vez por rodada.|3 lần dùng trong 5 vòng. Mỗi công cụ một lần trong mỗi vòng.|5 turda 3 kez kullanıldı. Her alet tur başına bir kez.|3 kali digunakan dalam 5 putaran. Setiap alat sekali per putaran.|五輪共 3 次。每種每輪限一次。|3 использования в течение пяти раундов. Каждый инструмент один раз в раунде.|3 usi in cinque turni. Ogni strumento una volta per round.
scout|探牌|Scout|偵察|정찰|Repérer|Spähen|Explorar|Espiar|Hướng đạo|İzci|Pemantau|探牌|Скаут|Scout
scoutRule|看顶上两张，可将第一张移到牌底。至少余两张。|See the top two. You may move the first to the bottom. Needs two cards.|上の2枚を見て一番上を底に移せます。残り2枚以上。|위 2장을 보고 첫 장을 맨 아래로 보낼 수 있어요. 2장 이상 필요해요.|Voyez les deux premières cartes et déplacez la première dessous si vous voulez. Deux cartes requises.|Sieh die ersten zwei Karten an. Du darfst die erste nach unten legen. Mindestens zwei nötig.|Mira las dos primeras. Puedes enviar la primera al fondo. Se necesitan dos.|Veja as duas primeiras. Você pode pôr a primeira no fundo. Exige duas cartas.|Xem hai người đầu tiên. Anh có thể di chuyển cái đầu tiên xuống dưới. Cần hai lá bài.|En üstteki ikisini gör. İlki aşağıya taşıyabilirsiniz. İki kart lazım.|Lihat dua yang teratas. Kau bisa pindahkan yang pertama ke bawah. Perlu dua kartu.|看頂上兩張，可將第一張移到牌底。至少餘兩張。|См. первые два. Вы можете переместить первый в нижнюю часть. Нужны две карты.|Vedi i primi due. Potete spostare il primo in basso. Ha bisogno di due carte.
bury|首张沉底|Move first to bottom|先頭を底へ|첫 장 맨 아래로|Mettre la première dessous|Erste nach unten|Primera al fondo|Primeira para o fundo|Chuyển đầu tiên xuống dưới|Önce aşağıya taşı|Pindah pertama ke bawah|首張沉底|Перейти вверх|Spostare prima al fondo
keep|保持顺序|Keep order|そのまま|순서 유지|Garder l’ordre|So lassen|Mantener orden|Manter ordem|Giữ trật tự|Düzenli olun|Jaga keteraturan|保持順序|Соблюдайте порядок|Mantenere l'ordine
top|顶|Top|上|위|Haut|Oben|Arriba|Topo|Trên|Üst|Atas|頂|Верхняя|Top
bottom|底|Base|底|아래|Bas|Unten|Fondo|Fundo|Cơ bản|Temel|Dasar|底|Базовая|Punti di base
seal|封存|Seal|保管|보관|Sceller|Sichern|Sellar|Selar|Cá sấu|Buraya gel|Menutup surat|封存|Печать|Sigillo
sealRule|本轮需至少 3 分。扣 2 分，锁住当前余分，翻车也保留。|With at least 3 points, spend 2 and protect the current balance even on a bust.|今の得点が3点以上なら2点を使い、残りを失敗時にも確保。|3점 이상일 때 2점을 써서 지금 남은 점수를 실패해도 지켜요.|Dès 3 points, dépensez-en 2 pour protéger le solde actuel même en cas d’échec.|Ab 3 Punkten zahlst du 2. Den jetzigen Rest behältst du auch bei einer Falle.|Con al menos 3 puntos, gasta 2 para proteger el saldo actual aunque falles.|Com pelo menos 3 pontos, gaste 2 para proteger o saldo atual mesmo se falhar.|Với ít nhất 3 điểm, tiêu 2 và bảo vệ số dư hiện tại ngay cả khi bị thua.|En az 3 puanla, 2'sini harca ve bir kayıpta bile mevcut dengeyi koru.|Dengan setidaknya 3 poin, habiskan 2 dan lindungi saldo saat ini bahkan pada bust.|本輪需至少 3 分。扣 2 分，鎖住當前餘分，翻車也保留。|С минимум 3 очков, потратить 2 и защитить текущий баланс даже на бюст.|Con almeno 3 punti, spendere 2 e proteggere il saldo corrente anche su un busto.
floor|保底|Safe|保証|보장|Sauf|Fest|Seguro|Salvo|An toàn|Güvenli|Aman|保底|Сейф|Sicuro
forecast|下张风险按未知余牌计算，已探明的顶牌按实显示，底牌留到最后。|Risk uses only unknown cards. A known next card is exact. A buried card waits until last.|危険度は未知の札から計算。先頭が既知なら確定、底の札は最後。|위험은 모르는 카드로 계산해요. 다음 카드가 보이면 확정되고 맨 아래는 마지막에 나와요.|Le risque dépend des cartes inconnues. Il est exact si la prochaine est connue. Celle du bas vient en dernier.|Risiko aus unbekannten Karten. Ist die nächste bekannt, gilt ihr Wert. Die unterste kommt zuletzt.|Riesgo según las cartas ocultas. Si se conoce la siguiente es exacto. La del fondo va al final.|O risco considera cartas ocultas. Se a próxima é conhecida, ele é exato. A do fundo vem por último.|Chỉ dùng lá bài không biết. Một lá bài tiếp theo được biết là chính xác. Một lá bài chôn cất đợi đến lá bài cuối cùng.|Risk sadece bilinmeyen kartları kullanır. Bilinen bir sonraki kart doğrudur. Gömülü bir kart sonuna kadar bekler.|Risk hanya menggunakan kartu yang tidak diketahui. Kartu berikutnya yang diketahui adalah tepat. Kartu yang terkubur menunggu sampai terakhir.|下張風險按未知餘牌計算，已探明的頂牌按實顯示，底牌留到最後。|Риск использует только неизвестные карты. Следующая известная карта является точной. Захороненная карта ждет до последней.|Rischio utilizza solo carte sconosciute. Una carta successiva conosciuta è esatta. Una carta sepolta aspetta fino all'ultima.
delta|再翻一张就收手，平均增减|Mean change if you draw once then bank|あと1枚でやめる場合の平均増減|한 장 더 뽑고 멈출 때 평균 변화|Gain moyen en tirant encore une carte avant l’arrêt|Mittlere Änderung bei genau einem weiteren Zug|Cambio medio al robar una más y parar|Variação média ao virar mais uma e parar|Nếu anh rút một lần thì ngân hàng sẽ đổi tiền|Bir kere çekseniz, bankayı değiştirirsiniz|Mean perubahan jika Anda menarik sekali kemudian bank|再翻一張就收手，平均增減|Средняя изменения, если вы чертеж один раз, а затем банк|Cambiamento medio se disegni una volta poi banca
repeatTrap|同类陷阱再现会翻车，护羽可挡一次。|A repeat trap busts you. A feather blocks one.|同じ罠で失敗。守り羽で一度防げます。|같은 함정이면 실패해요. 깃털로 한 번 막아요.|Un piège répété vous fait perdre. Une plume en pare un.|Doppelte Falle beendet die Runde. Eine Feder hilft einmal.|Repetir trampa te hace fallar. La pluma te salva una vez.|Armadilha repetida causa falha. A pena salva uma vez.|Một cái bẫy lặp lại sẽ bắt được anh, một cái lông vũ sẽ ngăn chặn một cái.|Tekrarlanan bir tuzak seni yakalar, tüy bir taneyi engeller.|Jebakan yang berulang-ulang akan membuatmu tertangkap.|同類陷阱再現會翻車，護羽可擋一次。|Повторная ловушка задерживает тебя, перо блокирует.|Una trappola ripetuta ti blocca. Una piuma ne blocca una.
rescued|护羽挡住了{name}！|Feather blocked {name}!|守り羽で{name}を回避！|깃털로 {name} 방어!|Plume utilisée contre {name} !|Feder wehrt {name} ab!|¡La pluma bloqueó {name}!|A pena bloqueou {name}!|Feather chặn {name}!|Feather {name}'yi engelledi!|Feather menghalangi {name}!|護羽擋住了{name}！|Перо блокировало {name}!|Piuma bloccata {name}!
lit|下一件宝物 ×{n}|Next treasure ×{n}|次の宝 ×{n}|다음 보물 ×{n}|Prochain trésor ×{n}|Nächster Schatz ×{n}|Próximo tesoro ×{n}|Próximo tesouro ×{n}|Kho báu tiếp theo ×{n}|Sonraki hazine ×{n}|Harta berikutnya ×{n}|下一件寶物 ×{n}|Следующее сокровище ×{n}|Prossimo tesoro ×{n}
armed|护羽就绪，可挡一次翻车|Feather ready to block one bust|守り羽で一度防げる|깃털로 한 번 방어 가능|Plume prête à parer un piège|Feder schützt einmal|La pluma te salva una vez|A pena protege uma vez|Feather sẵn sàng chặn một kẻ tấn công|Tüyler bir vuruş için hazır|Bulu siap untuk menghalangi satu bust|護羽就緒，可擋一次翻車|Перо готово блокировать один бюст|Piuma pronta a bloccare un busto
temporary|存储不可用，本局仅在此页保留。|Storage unavailable. Progress lasts until you leave.|保存できません。このページのみ有効です。|저장 불가. 이 페이지에서만 유지돼요.|Stockage indisponible. Progression limitée à cette page.|Speicher gesperrt. Fortschritt nur auf dieser Seite.|Sin almacenamiento. Solo se conserva en esta página.|Sem armazenamento. Progresso apenas nesta página.|Không thể lưu. Tiến bộ kéo dài cho đến khi anh rời đi.|Kayıt yapılamıyor. İlerleme, sen ayrılana kadar devam eder.|Tidak dapat menyimpan. Progres berlangsung sampai kau pergi.|儲存不可用，本局僅在此頁保留。|Не удалось сохранить. Прогресс продолжается до тех пор, пока вы не уйдете.|Salvataggio non disponibile. Il progresso dura fino a quando non te ne vai.
`;
for (const row of additions.trim().split('\n')) {
  const [key,...values] = row.split('|');
  languages.forEach((lang,i) => { messages[lang][key] = values[i]; });
}
BooplandI18n.register('one-more-card',messages);
})();
