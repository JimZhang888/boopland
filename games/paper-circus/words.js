(() => {
  const keys = [
    'title start program help pause on off home resume retry next ok',
    'act0 act1 act2 jump duck hold perfect combo best win over final',
    'tip0 tip1 tip2 how0 how1 how2 goals unlock',
    'early late lower short far'
  ].join(' ').split(' ');
  const words = {
    'zh-CN': [
      '纸上马戏团','开始演出','节目单','玩法','暂停','开启声音','关闭声音','回到开场','继续演出','重新挑战','下一场','知道了',
      '穿火圈','走钢索','跳彩球','↑ 起跳','↓ 俯身','按住蓄力','完美','最高连击','本场最佳','演出成功','再来一次吧','十二场圆满谢幕',
      '星星到脚下，点一下起跳','星星到脚下，按箭头跳或俯身','按住瞄准，落点对准球顶再松开',
      '星星到脚下时，轻点画面或按空格跳过火圈和鼓。','看飞鸟旁的箭头。↑ 轻点或按空格起跳，↓ 按住俯身键或方向键 ↓，让高飞的鸟过去。','按住画面或空格，虚线会来回伸缩。落点对准下一颗球的顶部时松开。',
      '每项一星 · 完成演出、全程无失误、至少七成完美。','每列从上往下解锁，过关后可重演。',
      '跳早了，晚一点起跳','起跳要再早一点','按住俯身，等飞鸟经过','差一点，落点再远些','跳过头了，落点再近些'
    ],
    en: [
      'Paper Circus','Start show','Program','How to play','Paused','Sound on','Sound off','Home','Resume','Retry','Next show','Got it',
      'Fire hoops','High wire','Ball hop','↑ Jump','↓ Duck','Hold to aim','Perfect','Best streak','Best score','Bravo!','Try again','All twelve shows complete!',
      'Tap when the star reaches your feet','Follow the arrow as the star reaches you','Hold to aim. Release over the next ball.',
      'Tap or press Space as the star reaches your feet to clear hoops and drums.','Watch the arrow by each bird. ↑ Tap or press Space to jump. ↓ Hold Duck or the down key until the bird passes.','Hold the screen or Space. Let the dotted arc reach the top of the next ball, then release.',
      'One star each for finishing, no misses and at least 70% perfect.','Clear a show to unlock the one below it.',
      'Too early. Jump later!','Jump a little earlier','Stay low until the bird passes','Too short. Aim farther.','Too far. Aim closer.'
    ],
    ja: [
      '紙のサーカス','開演','演目','遊び方','一時停止','音を出す','消音','タイトルへ','続ける','やり直す','次の公演','わかった',
      '火の輪','綱渡り','玉跳び','↑ 跳ぶ','↓ しゃがむ','長押しで狙う','完璧','最高コンボ','最高得点','大成功！','もう一度！','全十二公演クリア！',
      '星が足元に来たらタップ','星が足元に来たら矢印の動き','長押しで狙い、次の玉の上で離そう',
      '星が足元に来たらタップかスペースキーで火の輪をくぐり、太鼓を跳び越そう。','鳥の矢印を見よう。↑ はタップかスペースでジャンプ。↓ はしゃがむボタンか下キーを鳥が通るまで長押し。','画面かスペースを長押し。点線の先が次の玉の上に合ったら離そう。',
      'クリア、ミスなし、完璧が七割以上でそれぞれ星一つ。','クリアすると下の公演が開きます。',
      '早すぎたね。少し待とう','もう少し早く跳ぼう','鳥が通るまでしゃがもう','もう少し遠くを狙おう','もう少し手前を狙おう'
    ],
    ko: [
      '종이 서커스','공연 시작','공연 목록','게임 방법','일시 정지','소리 켜기','소리 끄기','처음으로','계속하기','다시 도전','다음 공연','확인',
      '불의 고리','줄타기','공 뛰기','↑ 점프','↓ 숙이기','길게 눌러 조준','완벽','최고 연속','최고 점수','성공!','다시 해 봐요','열두 공연 모두 성공!',
      '별이 발밑에 오면 탭하세요','별이 발밑에 오면 화살표를 따르세요','길게 눌러 다음 공 위에 맞추고 놓으세요',
      '별이 발밑에 오면 화면을 탭하거나 스페이스바를 눌러 불의 고리와 북을 넘으세요.','새 옆의 화살표를 보세요. ↑ 탭이나 스페이스바로 점프하세요. ↓ 새가 지나갈 때까지 숙이기나 아래 키를 누르세요.','화면이나 스페이스바를 길게 누르세요. 점선 끝이 다음 공 위에 오면 놓으세요.',
      '완주, 실수 없이 완주, 완벽 70% 이상 달성 시 각각 별 하나.','공연에 성공하면 바로 아래 공연이 열려요.',
      '너무 빨라요. 조금 늦게 뛰세요','조금 더 빨리 뛰세요','새가 지나갈 때까지 숙이세요','조금 더 멀리 조준하세요','조금 더 가깝게 조준하세요'
    ],
    fr: [
      'Cirque de papier','En piste !','Programme','Comment jouer','Pause','Activer le son','Couper le son','Accueil','Reprendre','Rejouer','Suite','Compris',
      'Cercles de feu','Fil tendu','Ballons','↑ Sauter','↓ Se baisser','Maintenir pour viser','Parfait','Série record','Record','Bravo !','Encore un essai !','Douze numéros réussis !',
      'Touchez quand l’étoile arrive sous vos pieds','À l’étoile, suivez la flèche','Maintenez pour viser, relâchez sur le ballon',
      'Touchez ou appuyez sur Espace quand l’étoile arrive sous vos pieds pour franchir cercles et tambours.','Suivez la flèche. ↑ Touchez ou pressez Espace. ↓ Maintenez Se baisser ou la touche bas jusqu’au passage de l’oiseau.','Maintenez le doigt sur l’écran ou la touche Espace. Relâchez quand la courbe atteint le haut du ballon suivant.',
      'Une étoile par objectif · finir, ne faire aucune faute, réussir au moins 70 % de parfaits.','Terminez un numéro pour débloquer celui du dessous.',
      'Trop tôt, attendez un peu','Sautez un peu plus tôt','Baissez-vous jusqu’au passage de l’oiseau','Visez un peu plus loin','Visez un peu plus près'
    ],
    de: [
      'Papierzirkus','Manege frei','Programm','Spielhilfe','Pause','Ton an','Ton aus','Startseite','Weiter','Neustart','Nächste Show','Alles klar',
      'Feuerringe','Hochseil','Ballsprung','↑ Springen','↓ Ducken','Zum Zielen halten','Perfekt','Beste Serie','Rekord','Bravo!','Versuch es erneut','Alle zwölf Shows geschafft!',
      'Tippe, wenn der Stern unter dir ist','Beim Stern dem Pfeil folgen','Halten und über dem nächsten Ball loslassen',
      'Tippe oder drücke die Leertaste, wenn der Stern unter dir ist. Spring durch Ringe und über Trommeln.','Achte auf den Pfeil. ↑ Tippen oder Leertaste. ↓ Ducken oder Pfeil nach unten halten, bis der Vogel vorbei ist.','Halte den Bildschirm oder die Leertaste gedrückt. Lass los, wenn die Linie oben auf dem nächsten Ball endet.',
      'Je ein Stern für Abschluss, keine Fehler und mindestens 70 % perfekte Treffer.','Schließe eine Show ab, um die darunter freizuschalten.',
      'Zu früh, spring etwas später','Spring etwas früher','Bleib unten, bis der Vogel vorbei ist','Ziele etwas weiter','Ziele etwas näher'
    ],
    es: [
      'Circo de papel','Empezar','Programa','Cómo jugar','Pausa','Activar sonido','Silenciar','Inicio','Continuar','Reintentar','Siguiente','Entendido',
      'Aros de fuego','Cuerda floja','Pelotas','↑ Saltar','↓ Agacharse','Mantén para apuntar','Perfecto','Mejor racha','Récord','¡Bravo!','¡Otra vez!','¡Doce funciones completas!',
      'Toca cuando la estrella esté a tus pies','Al llegar la estrella, sigue la flecha','Mantén para apuntar y suelta sobre la pelota',
      'Toca o pulsa Espacio cuando la estrella esté a tus pies para superar aros y tambores.','Sigue la flecha. ↑ Toca o pulsa Espacio. ↓ Mantén Agacharse o la flecha abajo hasta que pase el pájaro.','Mantén pulsada la pantalla o la barra espaciadora. Suelta cuando la curva llegue a lo alto de la siguiente pelota.',
      'Una estrella por terminar, otra por no fallar y otra por lograr al menos un 70 % de perfectos.','Completa una función para desbloquear la de abajo.',
      'Demasiado pronto, espera un poco','Salta un poco antes','Agáchate hasta que pase el pájaro','Apunta un poco más lejos','Apunta un poco más cerca'
    ],
    'pt-BR': [
      'Circo de papel','Começar','Programa','Como jogar','Pausa','Ativar som','Silenciar','Início','Continuar','Repetir','Próximo','Entendi',
      'Aros de fogo','Corda bamba','Bolas','↑ Pular','↓ Abaixar','Segure para mirar','Perfeito','Melhor série','Recorde','Bravo!','Tente de novo','Doze apresentações completas!',
      'Toque quando a estrela chegar aos seus pés','Quando a estrela chegar, siga a seta','Segure para mirar e solte sobre a bola',
      'Toque ou aperte Espaço quando a estrela chegar aos seus pés para passar pelos aros e tambores.','Siga a seta. ↑ Toque ou aperte Espaço. ↓ Segure Abaixar ou a seta para baixo até o pássaro passar.','Segure a tela ou a barra de espaço. Solte quando a curva chegar ao topo da próxima bola.',
      'Uma estrela por concluir, outra por não errar e outra por acertar pelo menos 70% com perfeição.','Conclua uma apresentação para liberar a de baixo.',
      'Muito cedo, espere um pouco','Pule um pouco antes','Fique abaixado até o pássaro passar','Mire um pouco mais longe','Mire um pouco mais perto'
    ],
    "vi": [
      "Xiếc giấy", "Bắt đầu trình chiếu", "Chương trình", "Cách chơi", "Tạm dừng", "Bật âm thanh", "Tắt âm thanh", "Về mở màn", "Diễn tiếp", "Thử lại", "Màn sau", "Đã hiểu", "Nhảy vòng lửa",
      "Đi dây", "Nhảy trên bóng", "↑ Nhảy", "↓ Cúi", "Giữ để ngắm", "Hoàn hảo", "Chuỗi dài nhất", "Điểm cao nhất", "Diễn thành công!", "Thêm một lần nhé", "Đã hoàn thành cả 12 màn!",
      "Sao đến chân, chạm để nhảy", "Sao đến chân, nhảy hoặc cúi theo mũi tên", "Giữ để ngắm, thả khi đích ở đỉnh bóng", "Khi sao đến chân, chạm màn hình hoặc nhấn phím cách để nhảy qua vòng lửa và trống.",
      "Nhìn mũi tên cạnh chim. ↑ Chạm hoặc nhấn phím cách để nhảy. ↓ Giữ nút Cúi hoặc phím ↓ cho đến khi chim bay qua.", "Giữ màn hình hoặc phím cách để đường nét đứt dài ra rồi ngắn lại. Thả khi điểm rơi nằm trên đỉnh quả bóng tiếp theo.",
      "Mỗi mục được một sao · Hoàn thành tiết mục, không mắc lỗi, đạt ít nhất 70% hoàn hảo.", "Mỗi cột mở dần từ trên xuống. Bạn có thể diễn lại tiết mục đã qua.", "Quá sớm. Nhảy sau đi!",
      "Nhảy sớm một chút đi", "Giữ nút cúi cho đến khi chim bay qua", "Thiếu một chút. Ngắm xa hơn", "Xa quá. Ngắm gần hơn"
    ],
    "tr": [
      "Kâğıt sirk", "Gösteriyi başlat", "Program listesi", "Nasıl oynanır", "Duraklatıldı", "Sesi aç", "Sesi kapat", "Açılışa dön", "Devam et", "Tekrar dene", "Sıradaki",
      "Anladım", "Ateş halkaları", "İp üstünde", "Topa atla", "↑ Zıpla", "↓ Eğil", "Nişan için basılı tut", "Kusursuz", "En uzun seri", "En iyi puan", "Gösteri başarılı!",
      "Bir daha deneyelim", "12 gösteri de tamamlandı!", "Yıldız ayağına gelince dokun ve zıpla", "Yıldız ayağına gelince oka göre zıpla veya eğil", "Basılı tut, hedef topun tepesindeyken bırak",
      "Yıldız ayağına gelince ekrana dokun veya boşluk tuşuna bas. Ateş halkalarından geç ve davulları aş.", "Kuşun yanındaki oka bak. ↑ Zıplamak için dokun veya boşluk tuşuna bas. ↓ Kuş geçene kadar Eğil düğmesini veya aşağı ok tuşunu basılı tut.",
      "Ekrana veya boşluk tuşuna basılı tut. Kesikli çizgi uzayıp kısalır. İniş noktası sonraki topun tepesine geldiğinde bırak.", "Her hedef bir yıldız · Gösteriyi bitir, hiç hata yapma, en az %70 kusursuz sonuç al.",
      "Her sütun yukarıdan aşağıya açılır. Tamamladığın gösterileri tekrarlayabilirsin.", "Erken atladın. Biraz daha geç zıpla", "Biraz daha erken atla", "Kuş geçene kadar eğilme tuşunu basılı tut", "Kısa kaldı. Biraz uzağa nişan al",
      "Fazla gittin. Daha yakına nişan al"
    ],
    "id": [
      "Sirk Kertas", "Mulai pertunjukan", "Daftar atraksi", "Cara bermain", "Dijeda", "Nyalakan suara", "Matikan suara", "Ke awal", "Lanjutkan", "Coba lagi", "Berikutnya", "Paham",
      "Lingkaran api", "Titi kawat", "Lompat bola", "↑ Lompat", "↓ Tunduk", "Tahan untuk membidik", "Sempurna", "Kombo terbaik", "Skor terbaik", "Pertunjukan sukses!",
      "Coba sekali lagi", "Semua 12 pertunjukan selesai!", "Saat bintang di kaki, ketuk untuk melompat", "Saat bintang di kaki, ikuti panah untuk melompat atau merunduk", "Tahan untuk membidik, lepas di puncak bola",
      "Saat bintang tiba di kaki, ketuk layar atau tekan spasi untuk melompati lingkaran api dan drum.", "Lihat panah di samping burung. ↑ Ketuk atau tekan Spasi untuk melompat. ↓ Tahan Tunduk atau tombol panah bawah sampai burung lewat.",
      "Tahan layar atau tombol spasi. Garis putus-putus akan memanjang dan memendek. Lepaskan saat titik pendaratan tepat di puncak bola berikutnya.", "Satu bintang per sasaran · Tuntaskan atraksi, jangan membuat kesalahan, raih sedikitnya 70% sempurna.",
      "Tiap kolom terbuka dari atas ke bawah. Atraksi yang selesai bisa dimainkan lagi.", "Terlalu cepat. Lompat nanti!", "Lompat sedikit lebih awal", "Tahan tombol merunduk hingga burung lewat",
      "Kurang jauh. Bidik lebih jauh", "Terlalu jauh. Bidik lebih dekat"
    ],
    "zh-TW": [
      "紙上馬戲團", "開始演出", "節目單", "玩法", "暫停", "開啟聲音", "關閉聲音", "回到開場", "繼續演出", "重新挑戰", "下一場", "知道了", "穿火圈", "走鋼索", "跳綵球", "↑ 起跳", "↓ 俯身", "按住蓄力", "完美", "最高連擊", "本場最佳", "演出成功",
      "再來一次吧", "十二場圓滿謝幕", "星星到腳下，點一下起跳", "星星到腳下，按箭頭跳或俯身", "按住瞄準，落點對準球頂再鬆開", "星星到腳下時，輕點畫面或按空格跳過火圈和鼓。", "看飛鳥旁的箭頭。↑ 輕點或按空格起跳，↓ 按住俯身鍵或方向鍵 ↓，讓高飛的鳥過去。", "按住畫面或空格，虛線會來回伸縮。落點對準下一顆球的頂部時鬆開。",
      "每項一星 · 完成演出、全程無失誤、至少七成完美。", "每列從上往下解鎖，過關後可重演。", "跳早了，晚一點起跳", "起跳要再早一點", "按住俯身，等飛鳥經過", "差一點，落點再遠些", "跳過頭了，落點再近些"
    ],
    "ru": [
      "Бумажный цирк", "Начать шоу", "Программа", "Как играть", "Пауза", "Включить звук", "Выключить звук", "В начало", "Продолжить", "Повторить", "Дальше", "Понятно",
      "Огненные кольца", "Канат", "Прыжки по мячам", "↑ Прыжок", "↓ Пригнись", "Зажмите для прицела", "Идеально", "Лучшая серия", "Рекорд", "Браво!",
      "Ещё одна попытка?", "Все 12 номеров пройдены!", "Звезда у ног — нажмите для прыжка", "Звезда у ног — прыгайте или пригибайтесь по стрелке", "Удерживайте, отпустите при наведении на верх шара",
      "Когда звезда окажется у ног, коснитесь экрана или нажмите пробел, чтобы проскочить сквозь огненное кольцо или перепрыгнуть барабан.", "Смотрите на стрелку у птицы. ↑ Коснитесь экрана или нажмите пробел для прыжка. ↓ Удерживайте «Пригнись» или стрелку вниз, пока птица не пролетит.",
      "Удерживайте палец на экране или пробел. Пунктирная линия удлиняется и укорачивается. Отпустите, когда её конец окажется на вершине следующего шара.", "По звезде за каждую цель · Закончить номер, не допустить ошибок, выполнить идеально не менее 70% элементов.",
      "Номера в каждом столбце открываются сверху вниз. Пройденные можно повторить.", "Слишком рано. Прыгайте позже!", "Прыгните чуть раньше", "Пригнитесь и ждите, пока птица пролетит",
      "Недолёт. Цельтесь чуть дальше", "Перелёт. Цельтесь ближе"
    ],
    "it": [
      "Circo di carta", "Inizia lo spettacolo", "Programma", "Come si gioca", "In pausa", "Attiva l’audio", "Disattiva l’audio", "All’inizio", "Riprendi", "Riprova", "Avanti",
      "Capito", "Cerchi di fuoco", "Fune tesa", "Salti sui palloni", "↑ Salta", "↓ Chinati", "Tieni per mirare", "Perfetto", "Serie migliore",
      "Record", "Bravissimo!", "Ancora una volta?", "Completati tutti i 12 numeri!", "Tocca per saltare quando la stella è ai piedi", "Stella ai piedi? Segui la freccia per saltare o chinarti",
      "Tieni premuto e rilascia quando miri alla cima della palla", "Quando la stella arriva ai piedi, tocca lo schermo o premi spazio per saltare attraverso i cerchi di fuoco e oltre i tamburi.",
      "Guarda la freccia accanto all’uccello. ↑ Tocca o premi Spazio per saltare. ↓ Tieni premuto Chinati o la freccia giù finché l’uccello è passato.", "Tieni premuto sullo schermo o sulla barra spaziatrice. La linea tratteggiata si allunga e si accorcia. Rilascia quando il punto di arrivo è in cima alla palla successiva.",
      "Una stella per ogni obiettivo · Concludi il numero, evita gli errori, esegui almeno il 70% delle prove alla perfezione.", "I numeri di ogni colonna si sbloccano dall’alto verso il basso. Puoi ripetere quelli già superati.", "Troppo presto. Salta un po’ più tardi",
      "Salta un po' prima", "Tieni premuto per chinarti finché l’uccello è passato", "Salto corto. Mira più lontano", "Salto lungo. Mira più vicino"
    ]
  };
  const specials={
    'zh-CN':['无尽加演','三颗心，随机节目，连击跨场累计。'],
    en:['Encore','Three hearts, endless random acts. Keep your streak alive.'],
    ja:['アンコール','ハート三つでランダム公演。コンボは次の公演へ。'],
    ko:['앙코르','하트 세 개로 무한 도전! 다음 공연에도 연속 기록이 이어져요.'],
    fr:['Rappel','Trois vies, numéros aléatoires et séries sans fin.'],
    de:['Zugabe','Drei Herzen, endlose Zufallsfolgen. Deine Serie läuft weiter.'],
    es:['Otra ronda','Tres vidas y números aleatorios sin fin. Conserva la racha.'],
    'pt-BR':['Bis','Três vidas e números aleatórios sem fim. Mantenha a sequência.'],
    "vi": ["Diễn thêm","Ba tim, tiết mục ngẫu nhiên không giới hạn. Chuỗi liên tiếp được giữ qua các màn."],
    "tr": ["Ek gösteri","Üç kalp ve sonsuz rastgele gösteri. Seri, gösteriler arasında devam eder."],
    "id": ["Encore","Tiga hati, pertunjukan acak tanpa akhir. Kombo berlanjut antarpertunjukan."],
    "zh-TW": ["無盡加演","三顆心，隨機節目，連擊跨場累計。"],
    "ru": ["На бис","Три сердца и бесконечные случайные номера. Серия продолжается между номерами."],
    "it": ["Bis infinito","Tre cuori e numeri casuali senza fine. La serie continua tra un numero e l’altro."]
  };
  const aerial={
    'zh-CN':['空中飞人','虚线落在星台上时，点一下起跳','向右荡时，虚线落在星台上就点一下。腾空亮星时再点可翻身加 75 分，错过时机则失去本次完美。','过双环，星星到脚下时按住起跳','↑ 长按跳','翻身','向右荡时再跳','亮星了！再点翻身','翻身成功 +75','翻身没踩准','本场完美','全程最高连击'],
    en:['Trapeze','Tap when the dots reach the star bar','Swing right. Tap when the arc lands on the star bar. Tap again at the flash for a 75-point flip. Mistiming it costs a perfect.','Linked hoops? Hold Jump at the star.','↑ Hold jump','Flip','Wait for the right swing','Tap to flip!','Flip +75','Flip off beat','Act perfects','Run streak'],
    ja:['空中ブランコ','点線が星の台に届いたらタップ','右に揺れて点線が星の台に届いたらタップ。空中で星が光る時にもう一度押すと回転で75点。外すと完璧になりません。','二重の輪は星が足元に来たら長押し','↑ 長押し','回転','右に揺れるのを待とう','タップで回転！','回転 +75','回転がずれたよ','今回の完璧','全体の最高コンボ'],
    ko:['공중그네','점선이 별 발판에 닿으면 탭하세요','오른쪽으로 흔들릴 때 점선이 별 발판에 닿으면 탭하세요. 별이 빛날 때 한 번 더 탭하면 회전으로 75점 추가! 놓치면 완벽 판정을 잃어요.','쌍고리는 별이 발밑에 오면 길게 누르세요','↑ 길게 점프','회전','오른쪽으로 갈 때까지 기다려요','탭해서 회전!','회전 +75','회전 타이밍 실패','이번 완벽','전체 최고 연속'],
    fr:['Trapèze','Touchez quand la courbe atteint la barre','Vers la droite, touchez quand la courbe atteint la barre étoilée. Touchez encore à l’éclair pour un salto de 75 points. Un décalage coûte le parfait.','Double cercle ? Maintenez le saut à l’étoile.','↑ Saut long','Salto','Attendez le retour vers la droite','Touchez pour un salto !','Salto +75','Salto décalé','Parfaits du numéro','Série globale'],
    de:['Trapez','Tippe, wenn die Kurve die Sternstange trifft','Schwing nach rechts. Tippe, wenn die Kurve die Sternstange trifft. Tippe beim Aufblitzen für einen Salto mit 75 Punkten. Bei falschem Timing entfällt das Perfekt.','Doppelring? Am Stern gedrückt halten.','↑ Langsprung','Salto','Warte auf den Schwung nach rechts','Tippen für Salto!','Salto +75','Salto verpasst','Perfekt in dieser Show','Gesamtserie'],
    es:['Trapecio','Toca cuando la curva llegue a la barra','Al ir a la derecha, toca cuando la curva alcance la barra con estrella. Toca al destello para una voltereta de 75 puntos. Un fallo anula el perfecto.','En aros dobles, mantén pulsado al llegar la estrella.','↑ Salto largo','Girar','Espera el impulso hacia la derecha','¡Toca para girar!','Giro +75','Giro a destiempo','Perfectos del acto','Racha global'],
    'pt-BR':['Trapézio','Toque quando a curva alcançar a barra','Ao ir para a direita, toque quando a curva chegar à barra com estrela. Toque no brilho para girar e ganhar 75 pontos. Errar o giro tira o perfeito.','Aros duplos? Segure o salto na estrela.','↑ Salto longo','Girar','Espere o balanço para a direita','Toque para girar!','Giro +75','Giro fora de hora','Perfeitos do ato','Série geral'],
    "vi": [
      "Đu bay", "Chạm khi đường chấm chạm bục sao", "Khi đu sang phải, chạm lúc đường chấm tới bục sao. Lúc sao lóe trên không, chạm lần nữa để lộn vòng và cộng 75 điểm. Sai nhịp sẽ mất lượt hoàn hảo.",
      "Vòng đôi · Giữ nút nhảy khi sao tới chân", "↑ Giữ để nhảy", "Lộn vòng", "Chờ đu sang phải", "Sao sáng rồi! Chạm để lộn vòng", "Lộn vòng +75", "Lộn vòng lệch nhịp", "Hoàn hảo lượt này",
      "Chuỗi dài nhất"
    ],
    "tr": [
      "Uçan trapez", "Noktalı çizgi yıldızlı platforma gelince dokun", "Sağa sallanırken çizgi yıldızlı platforma geldiğinde dokun. Havada yıldız parlayınca tekrar dokunarak takla at ve 75 puan kazan. Zamanlamayı kaçırırsan kusursuz sayılmaz.",
      "Çift halka için yıldızda zıplamayı basılı tut", "↑ Basılı tut", "Takla", "Sağa sallanmayı bekle", "Yıldız parladı! Takla için dokun", "Takla +75", "Takla ritmi kaçtı", "Kusursuz hareket",
      "En uzun seri"
    ],
    "id": [
      "Trapes terbang", "Ketuk saat garis putus-putus mencapai panggung bintang", "Saat berayun ke kanan, ketuk ketika garis mencapai panggung bintang. Ketuk lagi saat bintang berkilau di udara untuk salto dan tambahan 75 poin. Salah waktu membuat lompatan tak sempurna.",
      "Untuk dua lingkaran, tahan lompat saat bintang di kaki", "↑ Tahan lompat", "Salto", "Tunggu ayunan ke kanan", "Bintang bersinar! Ketuk untuk salto", "Salto +75", "Salto meleset",
      "Sempurna kali ini", "Kombo terpanjang"
    ],
    "zh-TW": ["空中飛人","虛線落在星臺上時，點一下起跳","向右蕩時，虛線落在星臺上就點一下。騰空亮星時再點可翻身加 75 分，錯過時機則失去本次完美。","過雙環，星星到腳下時按住起跳","↑ 長按跳","翻身","向右蕩時再跳","亮星了！再點翻身","翻身成功 +75","翻身沒踩準","本場完美","全程最高連擊"],
    "ru": [
      "Трапеция", "Коснитесь, когда пунктир попадёт на звезду", "Качнитесь вправо и нажмите, когда пунктир укажет на площадку со звездой. В воздухе при вспышке звезды нажмите ещё раз для сальто и 75 очков. Ошибка лишит идеальной оценки.",
      "Для двойного обруча зажмите прыжок на звезде", "↑ Зажмите", "Сальто", "Ждите качка вправо", "Звезда! Нажмите для сальто", "Сальто +75",
      "Не в такт", "Идеально в номере", "Лучшая серия"
    ],
    "it": [
      "Trapezio", "Tocca quando il tratteggio arriva sulla pedana con la stella", "Oscilla verso destra e tocca quando la linea arriva sulla pedana con la stella. Tocca di nuovo al lampo della stella per una capriola da 75 punti. Se sbagli il tempo perdi la valutazione perfetta.",
      "Per i due cerchi tieni premuto Salta sulla stella", "↑ Tieni premuto", "Capriola", "Aspetta l’oscillazione a destra", "Stella accesa! Tocca per la capriola", "Capriola +75",
      "Capriola fuori tempo", "Perfetti nel numero", "Serie migliore"
    ]
  };
  for (const [lang,values] of Object.entries(words)) {
    const [encore,marathon]=specials[lang];
    const [act3,tip3,how3,longer,longJump,flipButton,returning,flipNow,flip,wobble,actPerfect,runCombo]=aerial[lang];
    const encoreBest={'zh-CN':'加演纪录',en:'Encore best',ja:'アンコール最高点',ko:'앙코르 최고점',fr:'Record du rappel',de:'Zugaberekord',es:'Récord de rondas','pt-BR':'Recorde do bis', "vi": "Kỷ lục diễn thêm", "tr": "Ek gösteri rekoru", "id": "Rekor encore", "zh-TW": "加演紀錄", "ru": "Рекорд на бис", "it": "Record del bis"}[lang];
    const [sooner,later,nearer,farther]={
      'zh-CN':['再早一点','再晚一点','再近一点','再远一点'],
      en:['Earlier','Later','Closer','Farther'],ja:['早めに','遅めに','手前へ','奥へ'],
      ko:['조금 빨리','조금 늦게','더 가깝게','더 멀리'],fr:['Plus tôt','Plus tard','Plus près','Plus loin'],
      de:['Früher','Später','Näher','Weiter'],es:['Antes','Después','Más cerca','Más lejos'],
      'pt-BR':['Antes','Depois','Mais perto','Mais longe'],
      "vi": ["Sớm hơn","Muộn hơn","Gần hơn","Xa hơn"],
      "tr": ["Biraz erken","Biraz geç","Daha yakın","Daha uzak"],
      "id": ["Sedikit lebih awal","Sedikit lebih lambat","Lebih dekat","Lebih jauh"],
      "zh-TW": ["再早一點","再晚一點","再近一點","再遠一點"],
      "ru": ["Чуть раньше","Чуть позже","Ближе","Дальше"],
      "it": ["Un po’ prima","Un po’ dopo","Più vicino","Più lontano"]
    }[lang];
    words[lang]={sooner,later,nearer,farther,encoreBest,act3,tip3,how3,longer,longJump,flipButton,returning,flipNow,flip,wobble,actPerfect,runCombo,encore,marathon,...Object.fromEntries(keys.map((k,i)=>[k,values[i]]))};
  }
  const extratri = {
    trim: "空中可修正一次，越早调整越远|Adjust once in the air. Earlier means farther|空中で1度修正。早いほど大きく変化|공중에서 한 번 조정해요. 빠를수록 크게 변해요|Un ajustement en vol. Plus tôt, plus ample|Einmal in der Luft korrigieren. Früh wirkt stärker|Corrige una vez en el aire. Antes cambia más|Ajuste uma vez no ar. Mais cedo muda mais|Chỉnh một lần trên không, càng sớm càng mạnh|Havada bir kez düzelt. Erken basmak daha etkili|Koreksi sekali di udara. Lebih awal lebih kuat|空中可修正一次，越早調整越遠|Одна поправка в полёте. Чем раньше, тем сильнее|Correggi una volta in volo. Prima ha più effetto",
  };
  for(const [key,line] of Object.entries(extratri)){
    const values=line.split('|');
    ["zh-CN","en","ja","ko","fr","de","es","pt-BR","vi","tr","id","zh-TW","ru","it"].forEach((lang,i)=>{words[lang][key]=values[i]});
  }
  BooplandI18n.register('circus',words);
})();

