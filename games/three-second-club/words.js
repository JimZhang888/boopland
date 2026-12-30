'use strict';
(() => {
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const book=Object.fromEntries(langs.map(k=>[k,{}]));
  const entries={
    title:'三秒大挑战|Three-Second Club|3秒チャレンジ|3초 챌린지|Défi en 3 secondes|3-Sekunden-Club|Reto de 3 segundos|Desafio de 3 segundos|Thử thách ba giây|Üç saniye|Tantangan Tiga Detik|三秒大挑戰|Три секунды|Sfida in tre secondi',
    start:'开始挑战|Challenge|チャレンジ|도전|Défi|Herausforderung|Desafío|Desafio|Thử thách|Mücadele|Tantangan|開始挑戰|Вызов|Sfida',
    practice:'自由练习|Practice|練習|자유 연습|Entraînement|Üben|Practicar|Treinar|Luyện tập|Alıştırma|Latihan|自由練習|Тренировка|Allenamento',
    album:'贴纸册|Stickers|シール帳|스티커북|Album|Stickerheft|Álbum|Álbum|Sổ nhãn dán|Etiketler|Stiker|貼紙冊|Наклейки|Adesivi',
    best:'最高分|Best|ベスト|최고 점수|Record|Rekord|Récord|Recorde|Kỷ lục|Rekor|Terbaik|最高分|Рекорд|Record',
    chain:'最长连胜|Best streak|最高連勝|최다 연승|Meilleure série|Beste Serie|Mejor racha|Melhor série|Chuỗi thắng dài nhất|En uzun seri|Rentetan terbaik|最長連勝|Лучшая серия|Serie migliore',
    round:'第 {n} 题|Round {n}|第 {n} 問|{n}라운드|Manche {n}|Runde {n}|Ronda {n}|Rodada {n}|Vòng {n}|Tur {n}|Ronde {n}|第 {n} 題|Раунд {n}|Turno {n}',
    score:'得分|Score|スコア|점수|Score|Punkte|Puntos|Pontos|Điểm|Puan|Skor|得分|Счёт|Punti',
    streak:'连胜 {n}|Streak {n}|{n} 連勝|{n}연승|Série de {n}|Serie {n}|Racha de {n}|Série de {n}|Liên thắng {n}|Seri {n}|Beruntun {n}|連勝 {n}|Подряд {n}|Di fila {n}',
    hearts:'还剩 {n} 颗心|{n} lives left|残り {n} ライフ|생명 {n}개|Vies restantes : {n}|Leben übrig: {n}|Vidas restantes: {n}|Vidas restantes: {n}|Còn {n} tim|Kalan kalp {n}|Sisa hati {n}|還剩 {n} 顆心|Осталось сердец {n}|Cuori rimasti {n}',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa',
    resume:'继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi',
    retry:'再来一次|Retry|もう一度|다시 하기|Rejouer|Nochmal|Reintentar|Tentar de novo|Thử lại|Tekrar dene|Coba lagi|再來一次|Ещё раз|Riprova',
    menu:'主菜单|Menu|メニュー|메뉴|Menu|Menü|Menú|Menu|Menu|Menü|Menu|主選單|Меню|Menu',
    help:'怎么玩|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar|Cách chơi|Nasıl oynanır|Cara bermain|怎麼玩|Как играть|Come si gioca',
    close:'知道了|Got it|わかった|확인|Compris|Verstanden|Entendido|Entendi|Đã hiểu|Anladım|Paham|知道了|Понятно|Capito',
    over:'挑战结束|Time for a break|チャレンジ終了|도전 종료|Défi terminé|Runde vorbei|Fin del reto|Fim do desafio|Kết thúc thử thách|Mücadele bitti|Tantangan selesai|挑戰結束|Испытание окончено|Sfida finita',
    record:'新纪录！|New record!|新記録！|신기록!|Nouveau record !|Neuer Rekord!|¡Nuevo récord!|Novo recorde!|Kỷ lục mới!|Yeni rekor!|Rekor baru!|新紀錄！|Новый рекорд!|Nuovo record!',
    rules:'每题看图动手，成功得 1 分。每 5 题加速，最快 2.25 秒。|Follow the picture. Each win scores 1. Speed rises every 5 rounds down to 2.25 s.|絵を見て操作。成功で1点。5問ごとに加速し、最短2.25秒。|그림을 보고 성공하면 1점! 5문제마다 빨라져 최단 2.25초가 돼요.|Suivez le dessin. Un succès vaut 1 point. Le temps baisse toutes les 5 manches jusqu’à 2,25 s.|Folge dem Bild. Jeder Erfolg zählt 1 Punkt. Alle 5 Runden wird es schneller, bis auf 2,25 s.|Sigue el dibujo. Cada acierto vale 1 punto. El tiempo baja cada 5 rondas hasta 2,25 s.|Siga a figura. Cada acerto vale 1 ponto. O tempo diminui a cada 5 rodadas até 2,25 s.|Làm theo hình, mỗi câu đúng được 1 điểm. Sau mỗi 5 câu sẽ nhanh hơn, nhanh nhất 2,25 giây.|Görsele göre hareket et. Her başarı 1 puan. Her 5 soruda hız artar, en kısa süre 2,25 saniye.|Ikuti gambar dan dapatkan 1 poin tiap berhasil. Waktu makin singkat tiap 5 soal, minimum 2,25 detik.|每題看圖動手，成功得 1 分。每 5 題加速，最快 2.25 秒。|Действуй по картинке. Успех даёт 1 очко. Каждые 5 заданий темп растёт, до 2,25 секунды на задание.|Segui l’immagine e guadagna 1 punto per ogni prova riuscita. Ogni 5 prove il ritmo accelera fino a 2,25 secondi.',
    life:'失误扣 1 颗心。每连胜 8 题补 1 颗，最多 3 颗。|Lose a heart per miss. Every 8 straight wins restore one, up to 3.|失敗でハートが1個減り、8連勝ごとに1個回復。最大3個。|실패하면 하트가 하나 줄고 8연승마다 하나 회복해요. 최대 3개예요.|Une erreur coûte un cœur. Gagnez-en un tous les 8 succès de suite, jusqu’à 3.|Ein Fehler kostet ein Herz. 8 Erfolge in Folge geben ein Herz zurück, maximal 3.|Cada fallo cuesta un corazón. Recupera uno cada 8 aciertos seguidos, hasta 3.|Cada erro custa um coração. Recupere um a cada 8 acertos seguidos, até 3.|Sai mất một tim. Thắng liên tiếp 8 câu được thêm một tim, tối đa 3.|Hatada bir kalp kaybedersin. Art arda 8 başarı bir kalp verir, en fazla 3.|Gagal mengurangi satu hati. Tiap 8 keberhasilan beruntun menambah satu hati, maksimal 3.|失誤扣 1 顆心。每連勝 8 題補 1 顆，最多 3 顆。|Ошибка стоит сердца. За 8 успехов подряд получишь одно сердце, максимум 3.|Un errore costa un cuore. Ogni 8 successi di fila recuperi un cuore, fino a 3.',
    collect:'成功得贴纸，最快档成功加星。点贴纸就能练习。|Win for a sticker, win at top speed for a star. Tap any sticker to practice.|成功でシール、最速で成功すると星も獲得。シールをタップして練習。|성공하면 스티커, 최고 속도에서 성공하면 별도 받아요. 스티커를 눌러 연습하세요.|Réussissez pour un autocollant, à vitesse maxi pour une étoile. Touchez une image pour jouer.|Erfolg bringt einen Sticker, Höchsttempo einen Stern dazu. Tippe zum Üben auf ein Bild.|Gana una pegatina al acertar y una estrella a máxima velocidad. Toca una imagen para practicar.|Acerte para ganhar um adesivo e, na velocidade máxima, uma estrela. Toque na figura para treinar.|Thắng để nhận nhãn dán, thắng ở tốc độ cao nhất được thêm sao. Chạm nhãn dán để luyện tập.|Başarıyla çıkartma, en yüksek hızda yıldız kazan. Alıştırma için çıkartmaya dokun.|Berhasil untuk mendapat stiker. Pada kecepatan tertinggi, kamu juga meraih bintang. Ketuk stiker untuk berlatih.|成功得貼紙，最快檔成功加星。點貼紙就能練習。|За успех получишь наклейку, на максимальной скорости ещё и звезду. Коснись наклейки для тренировки.|Con ogni successo ottieni un adesivo e alla massima velocità anche una stella. Tocca l’adesivo per allenarti.',
    offline:'无法保存，仅本页有效|Storage unavailable · this page only|保存不可・このページのみ|저장 불가 · 현재 페이지만 유지|Sauvegarde indisponible|Speichern nicht möglich|No se puede guardar|Não é possível salvar|Không có bộ nhớ lưu · chỉ trang này|Depolama mevcut değil · sadece bu sayfa|Penyimpanan tidak tersedia · hanya halaman ini|無法儲存，僅本頁有效|Хранение недоступно · только эта страница|Archiviazione non disponibile · Solo questa pagina',
    good:'成功！|Nice!|やった！|성공!|Bravo !|Geschafft!|¡Genial!|Boa!|Hay đấy!|Güzel!|Bagus!|成功！|Хорошо!|Bello!',
    time:'时间到|Time’s up|時間切れ|시간 초과|Temps écoulé|Zeit vorbei|Se acabó el tiempo|Tempo esgotado|Thời gian đã hết|Zaman doldu|Waktu habis|時間到|Время истекло|Il tempo è scaduto',
    miss:'没对准|Off target|ずれたよ|빗나갔어요|À côté|Daneben|Fallaste|Errou o alvo|Không có mục tiêu|Hedef dışı|Luar target|沒對準|Не достигли цели|Fuori dal bersaglio',
    bee:'拍到蜜蜂了|That’s a bee|ハチだよ|꿀벌이에요|C’est une abeille|Das ist eine Biene|Es una abeja|É uma abelha|Đó là ong|Bu bir arı|Itu lebah|拍到蜜蜂了|Это пчела|Questa è un’ape',
    wet:'淋湿了|Soaked!|びしょぬれ|젖었어요|Tout mouillé !|Klatschnass!|¡Te mojaste!|Se molhou!|Ướt rồi!|Islandı!|Basah!|淋溼了|Промок!|Bagnato!',
    bump:'撞到蘑菇了|Hit the mushroom|キノコに衝突|버섯에 부딪혔어요|Champignon heurté|Pilz berührt|Chocaste con la seta|Bateu no cogumelo|Đụng nấm rồi!|Mantara çarptın!|Menabrak jamur!|撞到蘑菇了|Столкновение с грибом!|Hai colpito il fungo!',
    spill:'倒多了|Too full|入れすぎ|넘쳤어요|Trop rempli|Zu voll|Demasiado|Encheu demais|Quá đầy|Çok dolu|Terlalu penuh|倒多了|Слишком полный|Troppo pieno',
    late:'鱼跑了|It got away|逃げられた|놓쳤어요|Poisson échappé|Fisch entwischt|Se escapó|Escapou|Cá chạy mất!|Balık kaçtı!|Ikannya kabur!|魚跑了|Рыба уплыла!|Pesce scappato!',
    seen:'被发现了|Spotted!|見つかった|들켰어요|Repéré !|Erwischt!|¡Te vio!|Te viu!|Bị phát hiện rồi!|Yakalandın!|Ketahuan!|被發現了|Тебя заметили!|Ti hanno visto!',
    ground:'落地了|Hit the ground|落ちちゃった|떨어졌어요|Au sol !|Am Boden|Tocó el suelo|Caiu no chão|Chạm đất rồi!|Yere düştü!|Jatuh ke tanah!|落地了|Упал на землю!|È caduto a terra!',
    higher:'向上多划一点|Swipe further up|もっと上へ|더 위로|Plus haut|Weiter hoch|Más arriba|Mais para cima|Vuốt cao hơn|Daha yukarı kaydır|Seret lebih tinggi|向上多劃一點|Смахните еще выше|Scorri più in alto',
    order:'顺序错了|Wrong order|順番が違う|순서가 달라요|Mauvais ordre|Falsche Folge|Orden incorrecto|Ordem errada|Lỗi thứ tự|Yanlış sıralama|Urutan yang salah|順序錯了|Неправильный порядок|Ordine sbagliato',
    pair:'不配对|No match|ペアが違う|짝이 아니에요|Pas la paire|Kein Paar|No coinciden|Não combina|Không phù hợp|Uyum yok|Tidak cocok|不配對|Нет совпадений|Non fanno coppia',
    center:'划过中心|Cross the center|真ん中を切ろう|중심을 지나세요|Passez au centre|Durch die Mitte|Cruza el centro|Corte pelo centro|Băng qua trung tâm|Merkezi geç|Melintasi pusat|劃過中心|Пересечь центр|Attraversare il centro',
    more:'再倒一点|A bit more|もう少し|조금 더|Encore un peu|Etwas mehr|Un poco más|Mais um pouco|Thêm một chút nữa|Biraz daha|Sedikit lagi|再倒一點|Немного больше|Un po\' di più',
    route:'从信封重新拖|Drag from the letter|手紙からやり直し|편지부터 다시|Repartez de la lettre|Beim Brief anfangen|Desde la carta|Comece pela carta|Kéo lại từ phong bì|Zarftan yeniden sürükle|Seret lagi dari amplop|從信封重新拖|Начни снова от конверта|Riparti dalla busta',
    early:'太早了|Too soon|早すぎる|너무 빨라요|Trop tôt|Zu früh|Muy pronto|Muito cedo|Quá sớm|Çok erken|Terlalu cepat|太早了|Слишком скоро|Troppo presto',
    wait:'再等等|Wait…|待って|기다려요|Patientez|Warte|Espera|Espere|Khoan đã...|Bekle...|Tunggu...|再等等|Подожди…|Aspetta…',
    cup:'选错杯了|Wrong cup|別のカップだよ|다른 컵이에요|Mauvais gobelet|Falscher Becher|Otro vaso|Copo errado|Nhầm cốc|Yanlış bardak|Cangkir yang salah|選錯杯了|Неправильная чашка|La tazza sbagliata',
    wrong:'方向反了|Wrong way|逆だよ|반대 방향|Sens inverse|Falsche Richtung|Al revés|Ao contrário|Ngược hướng rồi!|Yanlış yöne|Salah arah|方向反了|Не в ту сторону!|Direzione opposta',
    star:'满速星|Top-speed stars|最速の星|최고 속도 별|Étoiles turbo|Temposterne|Estrellas turbo|Estrelas turbo|Sao tốc độ cao|Yüksek hız yıldızları|Bintang kecepatan tertinggi|滿速星|Звёзды с максимальной скоростью|Stelle di massima velocità',
    choose:'选一题练习|Pick a game|選んで練習|연습할 게임 선택|Choisir un jeu|Spiel wählen|Elige un juego|Escolha um jogo|Chọn trò chơi|Bir oyun seç|Pilih permainan|選一題練習|Выберите игру|Scegli un gioco',
    tap:'点一下|Tap|タップ|탭|Toucher|Tippen|Toca|Toque|Chạm|Dokun|Ketuk|點一下|Нажми|Tocca',
    drag:'拖动|Drag|ドラッグ|드래그|Glisser|Ziehen|Arrastra|Arraste|Kéo|Sürükle|Seret|拖曳|Перетащи|Trascina',
    swipe:'滑动|Swipe|スワイプ|밀기|Balayer|Wischen|Desliza|Deslize|Vuốt|Kaydır|Usap|滑動|Смахни|Scorri',
    hold:'按住|Hold|長押し|길게 누르기|Maintenir|Halten|Mantén|Segure|Giữ|Tut|Tahan|按住|Держи|Tieni',
    rapid:'连点|Tap fast|連打|연타|Tapoter|Oft tippen|Toca rápido|Toque rápido|Chạm liên tục|Art arda dokun|Ketuk cepat|連點|Жми быстро|Tocca velocemente',
    letgo:'松手！|Let go!|離して！|떼세요!|Lâchez !|Loslassen!|¡Suelta!|Solte!|Thả!|Bırak!|Lepas!|鬆手！|Отпусти!|Lascia!',
    now:'快点！|Tap now!|今だ！|지금 탭!|Vite !|Jetzt tippen!|¡Toca ya!|Toque já!|Đánh ngay!|Şimdi vur!|Ketuk sekarang!|快點！|Нажмите сейчас!|Toccare ora!',
    retryLast:'练习这题|Practice this|この問題を練習|이 문제 연습|Revoir ce jeu|Hier üben|Practicar este|Treinar este|Tập câu này|Bunu çalış|Latih soal ini|練習這題|Тренировать|Esercitati qui'
  };
  const prompts=[
    '左右移动接住蛋|Move to catch the egg|左右に動いて卵をキャッチ|좌우로 움직여 알 받기|Attrapez l’œuf|Fang das Ei|Atrapa el huevo|Pegue o ovo|Di chuyển ngang đỡ trứng|Yana kayıp yumurtayı yakala|Geser untuk menangkap telur|左右移動接住蛋|Двигайся вбок и поймай яйцо|Muoviti di lato e prendi l’uovo',
    '拍蚊子|Swat the mosquito|蚊をたたけ|모기 잡기|Tapez le moustique|Triff die Mücke|Dale al mosquito|Acerte o mosquito|Đập muỗi|Sivrisineği yakala|Tepuk nyamuk|拍蚊子|Прихлопни комара|Schiaccia la zanzara',
    '向上拔萝卜|Pull the carrot up|上に引き抜け|당근 뽑기|Tirez la carotte|Zieh die Möhre hoch|Saca la zanahoria|Puxe a cenoura|Kéo cà rốt lên|Havucu yukarı çek|Tarik wortel ke atas|向上拔蘿蔔|Вытащи морковку|Tira su la carota',
    '移伞跟紧小鸭|Keep the duck dry|傘でアヒルを守れ|우산으로 오리 보호|Abritez le caneton|Schütz die Ente|Cubre al patito|Proteja o patinho|Di ô theo vịt con|Şemsiyeyle ördeği izle|Geser payung mengikuti bebek|移傘跟緊小鴨|Веди зонт за утёнком|Segui l’anatroccolo con l’ombrello',
    '跳过蘑菇|Jump the mushroom|キノコを飛び越せ|버섯 뛰어넘기|Sautez le champignon|Über den Pilz!|Salta la seta|Pule o cogumelo|Nhảy qua nấm|Mantarın üzerinden atla|Lompati jamur|跳過蘑菇|Перепрыгни гриб|Salta il fungo',
    '擦净泥巴|Wipe off the mud|泥を落とせ|진흙 닦기|Essuyez la boue|Wisch den Dreck ab|Limpia el barro|Limpe a lama|Lau sạch bùn|Çamuru sil|Gosok lumpur sampai bersih|擦淨泥巴|Сотри грязь|Pulisci il fango',
    '绕圈转风车|Spin the pinwheel|くるっと回せ|바람개비 돌리기|Tournez en rond|Dreh das Windrad|Gira el molinillo|Gire o catavento|Vẽ vòng tròn quay chong chóng|Daire çizip fırıldağı döndür|Putar kincir dengan gerakan melingkar|繞圈轉風車|Крути вертушку по кругу|Gira in cerchio la girandola',
    '从 1 开始点|Pop in order from 1|1から順にタップ|1부터 차례로|Dans l’ordre dès 1|Bei 1 anfangen|En orden desde el 1|Em ordem a partir do 1|Chạm lần lượt từ 1|1’den başlayarak sırayla dokun|Ketuk berurutan mulai dari 1|從 1 開始點|Нажимай по порядку с 1|Tocca in ordine da 1',
    '找另一只袜子|Find its match|同じ靴下は？|같은 양말 찾기|Trouvez la paire|Finde den Partner|Busca su pareja|Ache o par|Tìm chiếc tất còn lại|Diğer çorabı bul|Cari pasangan kaus kaki|找另一隻襪子|Найди второй носок|Trova l’altro calzino',
    '一划切开苹果|Slice through the apple|リンゴを切れ|사과 자르기|Coupez la pomme|Halbiere den Apfel|Corta la manzana|Corte a maçã|Cắt táo bằng một đường|Tek hamlede elmayı kes|Iris apel sekali usap|一劃切開蘋果|Разрежь яблоко одним движением|Taglia la mela in un gesto',
    '对准再点落下|Tap to stack|重なったらタップ|맞춰서 떨어뜨리기|Empilez en touchant|Passend ablegen|Toca para apilar|Toque para empilhar|Ngắm rồi chạm để thả|Hizala, düşürmek için dokun|Bidik lalu ketuk untuk menjatuhkan|對準再點落下|Прицелься и нажми для сброса|Allinea e tocca per far cadere',
    '倒到线就松手|Release at the line|線で離せ|선에서 떼기|Lâchez au trait|Am Strich loslassen|Suelta en la línea|Solte na linha|Rót tới vạch thì thả|Çizgiye kadar doldur ve bırak|Tuang sampai garis lalu lepas|倒到線就鬆手|Налей до черты и отпусти|Versa fino alla linea e rilascia',
    '沿虚线拖信|Follow the mail route|点線に沿って配達|점선을 따라 배달|Suivez le tracé|Folge der Postroute|Sigue la ruta|Siga o trajeto|Kéo thư theo nét đứt|Mektubu kesik çizgide sürükle|Seret surat mengikuti garis putus-putus|沿虛線拖信|Веди письмо по пунктиру|Trascina la lettera sul tratteggio',
    '浮漂下沉再点|Tap when it dips|沈んだらタップ|찌가 잠기면 탭|Touchez à la plongée|Bei Biss tippen|Toca al hundirse|Toque quando afundar|Chạm khi phao chìm|Şamandıra batınca dokun|Ketuk saat pelampung tenggelam|浮漂下沉再點|Нажми, когда поплавок нырнёт|Tocca quando il galleggiante affonda',
    '向篮筐划球|Flick into the hoop|ゴールへはじけ|골대로 튕기기|Visez le panier|Zum Korb wischen|Lanza al aro|Mire na cesta|Vuốt bóng vào rổ|Topu potaya kaydır|Usap bola ke ring|向籃筐劃球|Смахни мяч в кольцо|Lancia la palla verso il canestro',
    '记住星星在哪|Track the star|星を追え|별 따라가기|Suivez l’étoile|Verfolge den Stern|Sigue la estrella|Siga a estrela|Nhớ vị trí ngôi sao|Yıldızın yerini hatırla|Ingat letak bintang|記住星星在哪|Запомни, где звезда|Ricorda dov’è la stella',
    '连点浇开花|Tap to bloom|連打で咲かせろ|연타로 꽃 피우기|Arrosez vite|Gieß ganz schnell|Riega rápido|Regue rápido|Chạm liên tục tưới hoa|Peş peşe dokunup çiçeği sula|Ketuk terus untuk menyiram bunga|連點澆開花|Нажимай быстро, полей цветок|Tocca più volte per annaffiare',
    '依次划动摇铃|Swipe in order|順番にスワイプ|순서대로 밀기|Glissez dans l’ordre|Pfeilen nachwischen|Sigue las flechas|Siga as setas|Vuốt rung chuông theo thứ tự|Sırayla kaydırıp zilleri çal|Usap lonceng sesuai urutan|依次划動搖鈴|Проведи по колокольчикам по порядку|Scorri sulle campane in ordine',
    '猫睡着才按住|Hold while cat sleeps|寝ている間だけ押せ|잘 때만 길게 누르기|Avancez si le chat dort|Nur im Schlaf halten|Pulsa si duerme|Segure se dormir|Chỉ giữ khi mèo ngủ|Yalnız kedi uyurken basılı tut|Tahan hanya saat kucing tidur|貓睡著才按住|Удерживай, только пока кот спит|Tieni premuto solo se il gatto dorme',
    '别让气球落地|Keep it afloat|落とさないで|풍선 띄우기|Gardez-le en l’air|Halt ihn oben|Que no caiga|Não deixe cair|Đừng để bóng bay chạm đất|Balonu yere düşürme|Jangan biarkan balon jatuh|別讓氣球落地|Не дай шарику упасть|Non far cadere il palloncino'
  ];
  prompts.forEach((line,i)=>entries['g'+i]=line);
  for(const [k,line] of Object.entries(entries)){
    line.split('|').forEach((v,i)=>book[langs[i]][k]=v);
  }
  const toolText = {
  "zh-CN": {
    "relay": "三题接力",
    "g20": "记住顺序，数字消失后点",
    "g21": "拖星入圈，绕开蜜蜂",
    "g22": "星到圈内时各点一次"
  },
  "en": {
    "relay": "Triple relay",
    "g20": "Remember, tap after numbers fade",
    "g21": "Drag the star in, avoid the bee",
    "g22": "Tap each star inside the ring"
  },
  "ja": {
    "relay": "3連リレー",
    "g20": "数字が消えたら順番にタップ",
    "g21": "ハチを避けて星を輪へ",
    "g22": "星が輪に入るたびタップ"
  },
  "ko": {
    "relay": "3종 릴레이",
    "g20": "숫자가 사라지면 순서대로 톡",
    "g21": "벌을 피해 별을 원으로",
    "g22": "별이 원 안에 올 때마다 톡"
  },
  "fr": {
    "relay": "Relais ×3",
    "g20": "Touchez dans l’ordre après disparition",
    "g21": "Glissez l’étoile en évitant l’abeille",
    "g22": "Touchez à chaque étoile dans l’anneau"
  },
  "de": {
    "relay": "Dreierstaffel",
    "g20": "Reihe merken, danach antippen",
    "g21": "Stern ins Ziel, Biene meiden",
    "g22": "Bei jedem Stern im Ring tippen"
  },
  "es": {
    "relay": "Relevo ×3",
    "g20": "Memoriza y toca cuando se oculten",
    "g21": "Lleva la estrella, evita la abeja",
    "g22": "Toca al pasar cada estrella por el aro"
  },
  "pt-BR": {
    "relay": "Revezamento ×3",
    "g20": "Memorize e toque quando sumirem",
    "g21": "Arraste a estrela, evite a abelha",
    "g22": "Toque em cada estrela no anel"
  },
  "vi": {
    "relay": "Tiếp sức ×3",
    "g20": "Nhớ thứ tự, chạm sau khi số ẩn",
    "g21": "Kéo sao vào vòng, né ong",
    "g22": "Chạm khi từng sao vào vòng"
  },
  "tr": {
    "relay": "Üçlü bayrak",
    "g20": "Sırayı hatırla, kaybolunca dokun",
    "g21": "Yıldızı halkaya sürükle, arıdan kaç",
    "g22": "Yıldız halkaya girince dokun"
  },
  "id": {
    "relay": "Estafet ×3",
    "g20": "Ingat urutan, ketuk saat angka hilang",
    "g21": "Seret bintang ke lingkaran, hindari lebah",
    "g22": "Ketuk tiap bintang ketika di dalam lingkaran"
  },
  "zh-TW": {
    "relay": "三題接力",
    "g20": "記住順序，數字消失後點",
    "g21": "拖星入圈，繞開蜜蜂",
    "g22": "星到圈內時各點一次"
  },
  "ru": {
    "relay": "Эстафета ×3",
    "g20": "Запомни и нажми, когда цифры исчезнут",
    "g21": "Веди звезду в круг мимо пчелы",
    "g22": "Нажимай, когда звезда в кольце"
  },
  "it": {
    "relay": "Staffetta ×3",
    "g20": "Ricorda e tocca quando spariscono",
    "g21": "Trascina la stella, evita l’ape",
    "g22": "Tocca ogni stella nel cerchio"
  }
};
  for (const code of Object.keys(book)) Object.assign(book[code],toolText[code]);
  BooplandI18n.register('club',book);
})();