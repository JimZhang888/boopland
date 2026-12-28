'use strict';
const t=(key,values)=>BooplandI18n.t('hotpot-party.'+key,values);
(()=>{
  const keys='title solo duo quick series start help close pause paused resume retry menu next best newBest round win lose draws won total a0 a1 a2 a3 miss taken raw burnt hot meat ball leaf chili goal guide split keys taste timing bonus tie rule1 rule2 rule3 score memory ready'.split(' ');
  const rows={
'zh-CN':[
'火锅争夺战','单人','双人','限时挑战','三轮赛','开涮','玩法','关闭','暂停','暂停一下','继续','再来一局','选模式','下一锅','最高分','新纪录','第 {n} 锅','你赢了！','惜败','并列第一','{name} 获胜','三锅总分',
'小橘','小兔','小熊','小鸭','夹空了','被抢啦','没熟','煮老了','好辣','肉卷','鱼丸','青菜','辣椒',
'和三位对手抢菜，分数最高者获胜。三轮赛看总分。','等绿勾亮起，拖动筷子，松手夹菜','左半屏起手 P1，右半屏起手 P2，可跨锅拖动','鼠标控制 P1。键盘 P1 用 WASD 移动，空格夹菜。P2 用方向键和回车。按 Esc 暂停。','爱心标出每位食客的最爱，夹到多得 3 分。连夹三口熟菜再加 4 分，吃错会中断。','浅圈长满就熟了，绿勾旁的绿圈耗尽就煮老了。没熟 −2，过熟 −3，辣椒 −6。','限时挑战和第三锅的最后 6 秒，正分翻倍。','同一瞬间争抢，筷尖更靠近中心者得菜。一样近则轮流优先。','第一锅 · 看准绿勾','第二锅 · 火大熟得快，最爱多得 6 分','第三锅 · 反向急流，最后 6 秒正分翻倍','熟菜 {g} · 最爱 {l} · 失误 {b}','纪录仅本次有效','正好'],
en:[
'Hotpot Party','Solo','Duo','Time trial','Three rounds','Dig in','How to play','Close','Pause','On a break','Resume','Play again','Modes','Next pot','Best','New best','Pot {n}','You win!','You lost','Tied for first','{name} wins!','Three-pot total',
'Cat','Bun','Bear','Duck','Miss','Taken','Raw','Burnt','Hot!','Beef','Fish ball','Greens','Chili',
'Beat the other three diners on points. In a match, all three pots count.','Drag the chopsticks. Release on a green tick.','Start left for P1 or right for P2. Drag across freely.','Mouse for P1. On a keyboard, P1 moves with WASD and grabs with Space. P2 uses arrows and Enter. Esc pauses.','Hearts mark favorites worth 3 extra. Every three good bites in a row earn 4 more. Bad bites break the streak.','A full pale ring turns into a green tick. Eat before the green ring runs out. Raw −2, burnt −3, chili −6.','Positive points double in the last 6 seconds of a time trial or pot 3.','Simultaneous grabs go to the closest tip. Exact ties take turns.','Pot 1 · Watch for green ticks','Pot 2 · Faster cooking, favorites +6','Pot 3 · Reverse swirl, double points in the last 6 s','Good {g} · Faves {l} · Bad {b}','Best saved for this visit only','Ready'],
ja:[
'お鍋争奪戦','ひとり','ふたり','時間勝負','3 回戦','いただきます','遊び方','閉じる','一時停止','ひと休み','続ける','もう一度','モード','次の鍋','最高点','新記録','{n} 鍋目','勝ち！','負け…','同点首位','{name} の勝ち！','3 鍋の合計',
'ネコ','ウサギ','クマ','アヒル','空振り','先取り','生焼け','煮すぎ','辛い！','肉巻き','魚団子','青菜','唐辛子',
'4 人の中で一番高い点を取ろう。3 回戦は合計点で勝負。','箸を動かし、緑のチェックで指を離そう','左からは P1、右からは P2。反対側にも届くよ','マウスは P1。キーボードでは P1 は WASD とスペース、P2 は矢印と Enter で移動して取るよ。Esc で一時停止。','ハートは好物で 3 点追加。食べごろを 3 回続けるたびに 4 点追加。食べ間違えると途切れるよ。','薄い輪が一周すると緑のチェックに変わるよ。緑の輪が消える前に取ろう。生焼け −2、煮すぎ −3、唐辛子 −6。','時間勝負と 3 鍋目では、残り 6 秒で獲得点が 2 倍。','同時なら中心に近い箸が優先。同じ距離なら交代で取れるよ。','1 鍋目 · 緑のチェックを狙おう','2 鍋目 · 強火で好物は +6','3 鍋目 · 逆回転、残り 6 秒で得点 2 倍','成功 {g} · 好物 {l} · 失敗 {b}','記録は今回のみ','食べごろ'],
ko:[
'훠궈 쟁탈전','혼자','둘이','시간 도전','3라운드','먹자!','게임 방법','닫기','일시 정지','잠시 쉬기','계속','다시 하기','모드','다음 냄비','최고점','신기록','{n}라운드','승리!','패배','공동 1위','{name} 승리!','세 판 합계',
'고양이','토끼','곰','오리','헛손질','뺏겼다','덜 익음','탔다','매워!','고기','어묵','채소','고추',
'네 명 중 최고 점수를 노리세요. 3라운드는 총점으로 겨뤄요.','젓가락을 끌다가 초록 체크 위에서 놓으세요','왼쪽에서 시작하면 P1, 오른쪽은 P2예요. 반대쪽도 잡을 수 있어요.','마우스는 P1 전용이에요. 키보드는 P1은 WASD와 스페이스, P2는 방향키와 Enter로 이동하고 집어요. Esc로 멈춰요.','하트는 좋아하는 음식으로 3점 추가예요. 잘 익은 음식을 세 번 연속 집을 때마다 4점 추가! 잘못 먹으면 초기화돼요.','흰 테가 차면 초록 체크가 떠요. 초록 테가 사라지기 전에 드세요. 덜 익으면 −2, 타면 −3, 고추는 −6.','시간 도전과 3라운드에서는 마지막 6초 동안 얻는 점수가 두 배예요.','동시에 집으면 중심에 더 가까운 쪽이 가져가요. 거리가 같으면 번갈아 가져가요.','1라운드 · 초록 체크를 노리세요','2라운드 · 센 불, 좋아하는 음식 +6','3라운드 · 역회전, 마지막 6초 득점 두 배','성공 {g} · 선호 {l} · 실수 {b}','이번에만 기록이 유지돼요','딱 좋아'],
fr:[
'À vos baguettes !','Solo','Duo','Contre la montre','Trois manches','À table !','Règles','Fermer','Pause','En pause','Reprendre','Rejouer','Modes','Suite','Record','Nouveau record','Manche {n}','Bravo !','Perdu !','Ex æquo','Victoire de {name}','Total des 3 manches',
'Chat','Lapin','Ours','Canard','Raté','Pris','Cru','Brûlé','Aïe !','Bœuf','Boulette','Chou','Piment',
'Bats les trois autres au score. En trois manches, les points se cumulent.','Glisse et relâche sur une coche verte.','P1 part de gauche, P2 de droite. Traverse librement.','Souris pour P1. Au clavier, P1 utilise les touches WASD et Espace, P2 les flèches et Entrée pour se déplacer et saisir. Échap met en pause.','Le cœur indique le plat préféré, qui rapporte 3 points de plus. Gagne 4 points tous les trois bons coups de suite. Une mauvaise bouchée coupe la série.','Le cercle clair se remplit puis la coche apparaît. Vise avant la fin du cercle vert. Cru −2, brûlé −3, piment −6.','Les gains doublent pendant les 6 dernières secondes du contre-la-montre et de la manche 3.','En cas de prise simultanée, la pointe la plus proche du centre gagne. À égalité, la priorité alterne.','Manche 1 · Vise les coches vertes','Manche 2 · Feu vif, préférés +6','Manche 3 · Sens inverse, gains doublés les 6 dernières s','Bons {g} · Favoris {l} · Ratés {b}','Record temporaire','À point'],
de:[
'Ran an den Topf!','Solo','Duo','Zeitspiel','Drei Runden','Los geht’s','Spielregeln','Schließen','Pause','Pause','Weiter','Nochmal','Modus','Weiter','Rekord','Neuer Rekord','Runde {n}','Gewonnen!','Verloren','Gleichstand','{name} gewinnt!','Gesamt nach 3 Runden',
'Katze','Hase','Bär','Ente','Daneben','Weg','Roh','Verkocht','Scharf','Fleisch','Fischball','Kohl','Chili',
'Wer am meisten Punkte sammelt, gewinnt. Im Turnier zählen alle drei Runden zusammen.','Ziehe und lass beim grünen Haken los.','P1 startet links, P2 rechts. Beide dürfen über die Mitte.','Maus für P1. Bewegen und zugreifen mit WASD und Leertaste für P1, mit Pfeiltasten und Enter für P2. Esc pausiert.','Das Herz zeigt die Lieblingsspeise, die 3 Extrapunkte bringt. Jeder dritte gute Bissen in Folge bringt 4 weitere Punkte. Ein schlechter beendet die Serie.','Ist der helle Ring voll, erscheint der Haken. Greif zu, bevor der grüne Ring verschwindet. Roh −2, verkocht −3, Chili −6.','Im Zeitspiel und in Runde 3 gibt es in den letzten 6 Sekunden doppelte Pluspunkte.','Bei gleichzeitigem Griff zählt die Nähe zur Mitte des Bissens. Bei gleichem Abstand wechselt der Vorrang.','Runde 1 · Achte auf grüne Haken','Runde 2 · Mehr Hitze, Lieblinge +6','Runde 3 · Gegenstrom, letzte 6 s doppelte Punkte','Gut {g} · Favorit {l} · Fehler {b}','Rekord nur für diesen Besuch','Gar'],
es:[
'¡A la olla!','Solo','Dúo','Contrarreloj','Tres rondas','¡A comer!','Cómo jugar','Cerrar','Pausa','En pausa','Seguir','Repetir','Modos','Siguiente','Récord','Nuevo récord','Ronda {n}','¡Ganaste!','Perdiste','Empate','¡Gana {name}!','Total de tres rondas',
'Gato','Conejo','Oso','Pato','Fallaste','¡Tarde!','Crudo','Pasado','¡Pica!','Carne','Bolita','Col','Chile',
'Supera a los otros tres en puntos. En tres rondas cuenta la suma.','Arrastra y suelta sobre una marca verde.','P1 empieza a la izquierda y P2 a la derecha. Pueden cruzar.','Ratón para P1. Para moverse y agarrar, P1 usa WASD y Espacio, P2 las flechas y Enter. Esc pausa el juego.','El corazón marca el favorito, que suma 3 puntos extra. Cada tres aciertos seguidos ganas 4 más. Un mal bocado corta la racha.','Al llenarse el aro claro aparece la marca. Come antes de que se agote el aro verde. Crudo −2, pasado −3, chile −6.','Los puntos positivos se duplican en los últimos 6 segundos de la contrarreloj y de la ronda 3.','Si coinciden, gana la punta más cercana al centro del bocado. A igual distancia se alterna la prioridad.','Ronda 1 · Busca las marcas verdes','Ronda 2 · Fuego fuerte, favoritos +6','Ronda 3 · Giro inverso, puntos dobles los últimos 6 s','Bien {g} · Favoritos {l} · Mal {b}','Récord solo para esta visita','Listo'],
'pt-BR':[
'Disputa na panela','Solo','Dupla','Contra o tempo','Três rodadas','Vamos lá!','Como jogar','Fechar','Pausar','Pausa','Continuar','Repetir','Modos','Avançar','Recorde','Novo recorde','Rodada {n}','Você venceu!','Você perdeu','Empate','{name} venceu!','Total das três rodadas',
'Gato','Coelho','Urso','Pato','Errou','Já foi','Cru','Passou','Arde!','Carne','Bolinho','Couve','Pimenta',
'Faça mais pontos que os outros três. Na partida de três rodadas, vale a soma.','Arraste e solte na marca verde.','P1 começa à esquerda e P2 à direita. Podem cruzar o meio.','Mouse para P1. Para mover e pegar, P1 usa WASD e Espaço, P2 usa as setas e Enter. Esc pausa.','O coração indica o favorito, que vale 3 pontos extras. A cada três acertos seguidos, ganhe mais 4. Uma mordida ruim quebra a sequência.','Quando o aro claro enche, aparece a marca. Pegue antes que o aro verde acabe. Cru −2, passado −3, pimenta −6.','Os pontos positivos dobram nos últimos 6 segundos do desafio contra o tempo e da rodada 3.','Se pegarem juntos, ganha a ponta mais perto do centro do alimento. À mesma distância, a prioridade se alterna.','Rodada 1 · Procure marcas verdes','Rodada 2 · Fogo alto, favoritos +6','Rodada 3 · Giro inverso, pontos em dobro nos 6 s finais','Bons {g} · Favoritos {l} · Erros {b}','Recorde só nesta visita','Pronto'],
"vi": [
      "Tranh đồ nhúng lẩu", "Đơn", "Hai", "Thử thách thời gian", "Ba vòng", "Đi vào đi", "Cách chơi", "Đóng", "Tạm dừng", "Đang nghỉ ngơi", "Tiếp tục", "Chơi lại",
      "Chế độ", "Hộp kế tiếp", "Kỷ lục", "Kỷ lục mới", "Hộp {n}", "Anh thắng rồi!", "Anh thua rồi", "Đứng đầu cùng nhau", "{name} chiến thắng!", "Tổng ba", "Mèo",
      "Dưới", "Gấu", "Vịt", "Cô", "Công việc", "Không quen", "Đã đốt", "Thật nóng bỏng.", "Bò", "Cá bóng", "Xanh lá cây", "Thụy Sĩ", "Đánh bại ba người khác trên điểm số. Trong một trận đấu, cả ba cốc đều được tính.",
      "Kéo đũa đi. Thả ra khi có dấu xanh.", "Bắt đầu từ trái cho P1 hoặc phải cho P2. Kéo qua tự do.", "Chuột cho P1. Trên bàn phím, P1 di chuyển bằng WASD và bắt lấy bằng Space. P2 dùng mũi tên và Enter. Esc dừng.",
      "Hearts đánh dấu người yêu thích, giá trị 3 thêm. Cứ 3 lần ăn liên tiếp thì được thêm 4 lần. Những cái cắn xấu sẽ phá vỡ chuỗi.", "Một vòng màu xám đầy đủ biến thành một con bọ xanh lá cây. Ăn trước khi vòng xanh hết. Raw -2, cháy -3, ớt -6.",
      "Điểm tích cực được tăng gấp đôi trong 6 giây cuối cùng của một cuộc đua thời gian hoặc pot 3.", "Đồng thời, nắm lấy đầu gần nhất. Đúng là những cái dây liên kết.",
      "Hộp 1 · Cẩn thận với những con bọ xanh", "Hộp 2 · Nấu nhanh hơn, món yêu thích +6", "Hộp 3 · Đi vòng ngược, điểm đôi trong 6 giây cuối cùng", "Tốt {g} · Faves {l} · Tệ {b}",
      "Chỉ lưu tốt nhất cho lần này", "Sẵn sàng"
    ],
"tr": [
      "Tencere kapışması", "Tek", "İkili", "Zaman yarışı", "Üç tur", "İçeri gir", "Nasıl oynanır", "Kapat", "Duraklat", "Ara verdim", "Devam et", "Tekrar oyna",
      "Modlar", "Bir sonraki pot", "Rekor", "Yeni rekor", "{n} numara", "Kazandın!", "Kaybettin", "İlk sırada eşitlik", "{name} galibiyet!", "Üç pot toplamı",
      "Kedi", "Alt", "Ayı", "Ördek", "Bayan", "Başka bir şey", "Ham", "Yanmış", "Sıcak!", "Et", "Balık topu", "Yeşiller", "Şili", "Diğer üç restoranı puanla yen. Maçta, üç pot da sayılır.",
      "Çubukları çek. Yeşil işaretle serbest bırak.", "P1 için sola, P2 için sağa dön. Özgürce sürükle.", "P1 için fare. Klavyede, P1 WASD ile hareket eder ve Space ile tutar. P2 okları ve Enter'ı kullanır. Esc durdurur.",
      "Kupalar favorileri gösteriyor, 3'e ek olarak. Arka arkaya üç iyi ısırma kazanıyorsun 4 Daha fazla. Kötü ısırmalar seriyi bozar.", "Tüm soluk halka yeşil bir çizgiye dönüşür. Yeşil halka bitmeden ye. Ham2, yakılmış -3, chili −6.",
      "Pozitif puanlar, bir zaman yarışı veya pot 3'ün son 6 saniyelerinde ikiye katlanır.", "Eş zamanlı tutuş en yakın noktaya gider. Tam bağlar sırayla yapılır.",
      "1. Kase · Yeşil kenelere dikkat et", "2. kase · Daha hızlı pişirme, favoriler +6", "3. kase · Ters döngü, son 6 saniyede çift nokta", "İyi {g} · NGC {l} için sonuçlar · Kötü {b}",
      "Sadece bu ziyaret için kaydedilmiş en iyi", "Hazır"
    ],
"id": [
      "Rebutan Hotpot", "Solo", "Dua", "Tes waktu", "Tiga putaran", "Masuk", "Cara bermain", "Tutup", "Jeda", "Di istirahat", "Lanjutkan", "Main lagi", "Mode", "Pot berikutnya",
      "Terbaik", "Rekor baru", "Pot {n}", "Kau menang!", "Kau kalah", "Bertarung untuk pertama", "{name} menang!", "Total tiga pot", "Grey Cat", "Bawah", "Beruang",
      "Bebek", "Nona", "Tugas", "Aku tidak tahu", "Dibakar", "Panas!", "Roti lapis daging", "Bola ikan", "Hijau", "Pepper", "Kalahkan tiga restoran lainnya dengan poin. Dalam pertandingan, semua tiga pot dihitung.",
      "Tarik tongkatnya. Lepaskan pada tanda hijau.", "Mulai kiri untuk P1 atau kanan untuk P2. Seret dengan bebas.", "Tetikus untuk P1. Pada papan ketik, P1 bergerak dengan WASD dan mengambil dengan Space. P2 menggunakan panah dan Enter. Esc menghentikan.",
      "Hearts mark favorit seharga 3 ekstra. Setiap tiga gigitan yang baik dalam satu baris mendapatkan 4 lagi. Gigitan buruk merusak garis.", "Cincin pucat penuh berubah menjadi kunang-kunang hijau. Makan sebelum cincin hijau habis. Raw -2, terbakar -3, chili -6.",
      "Poin positif dilipatgandakan dalam 6 detik terakhir dari time trial atau pot 3.", "Pegangan bersamaan pergi ke ujung terdekat. Ikat pinggang yang tepat berturut-turut.",
      "Pot 1 · Perhatikan tanda-tanda hijau", "Pot 2 · Memasak lebih cepat, favorit +6", "Pot 3 · Reverse swirl, poin ganda dalam 6 detik terakhir", "Bagus {g} · Faves {l} · Bad {b}",
      "Yang terbaik disimpan hanya untuk kunjungan ini", "Siap"
    ],
"zh-TW": [
      "火鍋爭奪戰", "單人", "雙人", "限時挑戰", "三輪賽", "開涮", "玩法", "關閉", "暫停", "暫停一下", "繼續", "再來一局", "選模式", "下一鍋", "最高分", "新紀錄", "第 {n} 鍋", "你贏了！", "惜敗", "並列第一", "{name} 獲勝", "三鍋總分",
      "小橘", "小兔", "小熊", "小鴨", "夾空了", "被搶啦", "沒熟", "煮老了", "好辣", "肉卷", "魚丸", "青菜", "辣椒", "和三位對手搶菜，分數最高者獲勝。三輪賽看總分。", "等綠勾亮起，拖曳筷子，鬆手夾菜", "左半屏起手 P1，右半屏起手 P2，可跨鍋拖曳", "滑鼠控制 P1。鍵盤 P1 用 WASD 移動，空格夾菜。P2 用方向鍵和回車。按 Esc 暫停。",
      "愛心標出每位食客的最愛，夾到多得 3 分。連夾三口熟菜再加 4 分，吃錯會中斷。", "淺圈長滿就熟了，綠勾旁的綠圈耗盡就煮老了。沒熟 −2，過熟 −3，辣椒 −6。", "限時挑戰和第三鍋的最後 6 秒，正分翻倍。", "同一瞬間爭搶，筷尖更靠近中心者得菜。一樣近則輪流優先。", "第一鍋 · 看準綠勾",
      "第二鍋 · 火大熟得快，最愛多得 6 分", "第三鍋 · 反向急流，最後 6 秒正分翻倍", "熟菜 {g} · 最愛 {l} · 失誤 {b}", "紀錄僅本次有效", "正好"
    ],
"ru": [
      "Битва за хот-пот", "Соло", "Дуэт", "Временная гонка", "Три раунда", "Включитесь", "Как играть", "Закрыть", "Пауза", "В перерыве", "Продолжить", "Ещё раз",
      "Режимы", "Следующий банк", "Рекорд", "Новый рекорд", "Банк {n}", "Выиграл!", "Вы проиграли", "Равенство по очкам", "{name} победы!", "Всего по трем банкам",
      "Кот", "Бун", "Медведь", "Утка", "Мисс", "Занят", "Сырое", "Сгорел", "Горячая!", "Говядина", "Рыба мяч", "Зеленые", "Чили", "Побеждайте остальных трех участников на очках. В матче учитываются все три банка.",
      "Перетащите палочки. Отпустите на зеленый клещ.", "Начало влево для P1 или вправо для P2. Перетаскивайте свободно.", "Мышь для P1. На клавиатуре, P1 движется с WASD и захватывается с пробелом. P2 использует стрелки и Enter. ESC паузы.",
      "Сердца обозначают фаворитов, которые стоят 3 дополнительных. Каждые три хороших укуса подряд зарабатывают 4 больше. Плохие укусы разрушают цепь.",
      "Полное бледное кольцо превращается в зеленую клещ. Ешьте, пока зеленое кольцо не закончится. Сырое −2, жареное −3, чили −6.", "Положительные очки удвоились в последнем 6 секунды хронометража или пота 3.",
      "Одновременные захваты идут к ближайшему наконечнику. Точное связывание по очереди.", "Банк 1 · Смотрите за зелеными клещами", "Банк 2 · Быстрее готовить, любимые +6",
      "Банк 3 · Обратный вихрь, двойные точки в последние 6 с", "Хорошо {g} · Фавес {l} · Плохое {b}", "Лучшие сохранены только для этого посещения", "Готово"
    ],
"it": [
      "Sfida in pentola", "Solo", "Doppia pioggia", "Prova a tempo", "Tre turni di gara", "Entra dentro", "Come si gioca", "Chiudi", "Pausa", "In una pausa",
      "Riprendi", "Rigioca", "Modalità", "Prossimo piatto", "Record", "Nuovo best", "Vaso {n}", "Hai vinto!", "Hai perso", "Legato per primo", "{name} vittorie!",
      "Totale di tre piatti", "Gatto", "In basso", "Orso", "Anatra", "Signorina", "Prende", "Non lo conosco", "Bruciato", "Caldo!", "Carne bovina", "Pallina di pesce",
      "Verdi", "Cile", "Battere gli altri tre commensali sui punti. In una partita, tutti e tre i piatti contano.", "Trascina le bacchette. Rilasciare su un segno di spunta verde.",
      "Inizia a sinistra per P1 o a destra per P2. Trascinare liberamente.", "Mouse per P1. Su una tastiera, P1 si muove con WASD e afferrare con lo spazio.P2 utilizza le frecce e Invio. Esc fa le pause.",
      "I cuori segnano i favoriti valendo 3 extra. Ogni tre buoni morsi di fila guadagnano 4 più. I cattivi morsi rompono la striscia.", "Un anello pallido pieno si trasforma in una zecca verde. Mangia prima che l'anello verde si esaurisca. Crudo -2, bruciato -3, peperoncino -6.",
      "I punti positivi raddoppiano negli ultimi 6 secondi di una prova a tempo o pot 3.", "Le afferrate simultanee vanno alla punta più vicina. I legami esatti si alternano.",
      "Vassoio 1 · Guardare per le zecche verdi", "Vassoio 2 · Cottura più veloce, preferiti +6", "Vassoio 3 · Vortice inverso, doppi punti negli ultimi 6 s",
      "Buono {g} · Faves {l} · Cattivo {b}", "I migliori salvati solo per questa visita", "Pronto"
    ]
  };
  BooplandI18n.register('hotpot-party',Object.fromEntries(Object.entries(rows).map(([lang,row])=>
    [lang,Object.fromEntries(keys.map((key,i)=>[key,row[i]]))])));
})();
