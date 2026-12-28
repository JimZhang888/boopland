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
      "Xiếc giấy", "Bắt đầu trình chiếu", "Chương trình", "Cách chơi", "Tạm dừng", "Bật âm", "Tắt âm", "Nhà", "Tiếp tục", "Thử lại", "Tiếp theo", "Đã hiểu", "Bắn vòng",
      "Đường dây cao tốc", "Bóng nhảy", "Nhảy đi", "Vịt", "Giữ để nhắm", "Hoàn hảo", "Đoạn tốt nhất", "Điểm tốt nhất", "Tốt lắm!", "Thử lại", "Tất cả 12 buổi diễn đã kết thúc!",
      "Nhấn khi ngôi sao đến chân anh", "Đi theo mũi tên khi ngôi sao đến gần", "Giữ để nhắm. Thả ra trên quả bóng tiếp theo.", "Nhấn hoặc nhấn Space khi ngôi sao đến chân bạn để xóa vòng và trống.",
      "Xem mũi tên ở mỗi con chim. ↑ Nhấn hoặc nhấn Space để nhảy. ↓ Giữ Duck hoặc nút xuống cho đến khi con chim đi qua.", "Nhấn nút màn hình hoặc Space. Để cung chấm đến đỉnh của quả bóng tiếp theo, sau đó thả ra.",
      "Một ngôi sao cho mỗi lần hoàn thành, không lỡ và ít nhất 70% hoàn hảo.", "Xoá một chương trình để mở khóa chương trình bên dưới.", "Quá sớm. Nhảy sau đi!",
      "Nhảy sớm một chút đi", "Đứng thấp xuống cho đến khi chim bay qua", "Quá ngắn. Mục tiêu xa hơn.", "Quá xa. Mục tiêu gần hơn."
    ],
    "tr": [
      "Kâğıt sirk", "Gösteriyi başlat", "Program listesi", "Nasıl oynanır", "Duraklatıldı", "Ses açık", "Ses kapalı", "Ev", "Devam et", "Tekrar dene", "Bir sonraki gösteri",
      "Anladım", "Ateş halkaları", "Yüksek tel", "Topu atla", "^ Zıpla", "Ördek", "Nişan almaya tutun", "Kusursuz", "En iyi seri", "En iyi puan", "Çok güzel.",
      "Tekrar dene", "On iki gösteri tamamlandı!", "Yıldız ayağına ulaştığında dokun", "Yıldız sana ulaştığında okları takip et", "Nişan almaya tutun. Bir sonraki topu bırak.",
      "Yıldız ayağının altına gelince ekrana dokun veya Boşluk tuşuyla ateş çemberlerinin ve davulların üzerinden atla.", "Her kuş tarafından ok izleyin. ↑ Zıplamak için dokun veya Space tuşuna basın. ↓ Duck veya aşağı tuşunu kuş geçene kadar tutun.",
      "Ekranı veya Boşluk tuşunu basılı tut. Kesik çizgi uzayıp kısalır. Hedef sonraki topun tepesine gelince bırak.", "Her birine bir yıldız, kaçırma yok ve en az %70 mükemmel.",
      "Alttakinin kilidini açmak için bir gösteriyi temizle.", "Çok erken. Sonra atla!", "Biraz daha erken atla", "Kuş geçinceye kadar aşağıda kal", "Çok kısa. Daha uzakta hedef al.",
      "Çok uzak. Daha yakından nişan al."
    ],
    "id": [
      "Sirk Kertas", "Mulai pertunjukan", "Daftar", "Cara bermain", "Dijeda", "Suara aktif", "Suara mati", "Rumah", "Lanjutkan", "Coba lagi", "Berikutnya", "Paham",
      "Api hoops", "Kabel tinggi", "Bola melompat", "Lompat", "↓ Bebek", "Tahan untuk mengarahkan", "Sempurna", "Jalur terbaik", "Skor terbaik", "Bagus sekali!",
      "Coba lagi", "Semua 12 pertunjukan selesai!", "Tekan saat bintang mencapai kakimu", "Ikuti panah sebagai bintang mencapai Anda", "Tahan untuk mengarahkan. Lepaskan bola berikutnya.",
      "Tekan atau tekan Space saat bintang mencapai kaki Anda untuk menghilangkan lingkaran dan drum.", "Perhatikan panah di setiap burung. ↑ Tap atau tekan Space untuk melompat. ↓ Pegang Duck atau tombol ke bawah sampai burung melewati.",
      "Tahan layar atau Space. Biarkan busur bertitik mencapai bagian atas bola berikutnya, lalu lepaskan.", "Satu bintang untuk setiap selesai, tidak ada kegagalan dan setidaknya 70% sempurna.",
      "Kosongkan pertunjukan untuk membuka yang di bawahnya.", "Terlalu cepat. Lompat nanti!", "Lompat sedikit lebih awal", "Tetap rendah sampai burung melewati",
      "Terlalu pendek. Aim jauh.", "Terlalu jauh. Aim lebih dekat."
    ],
    "zh-TW": [
      "紙上馬戲團", "開始演出", "節目單", "玩法", "暫停", "開啟聲音", "關閉聲音", "回到開場", "繼續演出", "重新挑戰", "下一場", "知道了", "穿火圈", "走鋼索", "跳綵球", "↑ 起跳", "↓ 俯身", "按住蓄力", "完美", "最高連擊", "本場最佳", "演出成功",
      "再來一次吧", "十二場圓滿謝幕", "星星到腳下，點一下起跳", "星星到腳下，按箭頭跳或俯身", "按住瞄準，落點對準球頂再鬆開", "星星到腳下時，輕點畫面或按空格跳過火圈和鼓。", "看飛鳥旁的箭頭。↑ 輕點或按空格起跳，↓ 按住俯身鍵或方向鍵 ↓，讓高飛的鳥過去。", "按住畫面或空格，虛線會來回伸縮。落點對準下一顆球的頂部時鬆開。",
      "每項一星 · 完成演出、全程無失誤、至少七成完美。", "每列從上往下解鎖，過關後可重演。", "跳早了，晚一點起跳", "起跳要再早一點", "按住俯身，等飛鳥經過", "差一點，落點再遠些", "跳過頭了，落點再近些"
    ],
    "ru": [
      "Бумажный цирк", "Начало шоу", "Программа", "Как играть", "Пауза", "Звук вкл.", "Звук выкл.", "Дом", "Продолжить", "Ещё раз", "Следующее шоу", "Понятно",
      "Огненные обручи", "Высокая проводка", "Хоппер", "↑ Прыжок", "↓ Утка", "В разбивке по доходам", "Идеально", "Лучшая серия", "Лучший результат", "Браво!",
      "Ещё раз", "Все двенадцать шоу закончены!", "Нажмите, когда звезда достигает ваших ног", "Следуйте стрелке, как звезда достигает вас", "Подержи, чтобы прицелиться. Отпустите над следующим мячом.",
      "Нажмите или нажмите пробел, как звезда достигает ваших ног, чтобы очистить обруч и барабаны.", "Смотрите стрелку каждой птицы. ↑ Нажмите или нажмите пробел, чтобы прыгать. ↓ Держите Утка или вниз ключ, пока птица проходит.",
      "Удерживайте экран или пробел. Пусть пунктирная дуга достигает вершины следующего шара, а затем отпустите.", "Одна звезда за каждое завершение, без промахов и по крайней мере 70% идеально.",
      "Очистить шоу, чтобы разблокировать один под ним.", "Слишком рано. Прыгайте позже!", "Прыгай немного раньше", "Оставайтесь низко, пока птица не пройдет",
      "Слишком коротко. Цель дальше.", "Слишком далеко. Прицеливайся ближе."
    ],
    "it": [
      "Circo di carta", "Inizia lo spettacolo", "Programma", "Come si gioca", "In pausa", "Audio attivo", "Audio spento", "Casa", "Riprendi", "Riprova", "Prossimo spettacolo",
      "Capito", "Cerchi di fuoco", "Alto filo metallico", "Salto di palla", "↑ Salta", "↓ Anatra", "Per potere d'acquisto", "Perfetto", "La migliore striscia",
      "Miglior punteggio", "Man Dong-jae!", "Riprova", "Tutti i dodici spettacoli completi!", "Tocca quando la stella raggiunge i tuoi piedi", "Segui la freccia mentre la stella ti raggiunge",
      "Tenere premuto per mirare. Rilasciare sopra la palla successiva.", "Toccare o premere Spazio come la stella raggiunge i piedi per cancellare cerchi e tamburi.",
      "Guarda la freccia di ogni uccello. ↑ Toccare o premere Spazio per saltare. ↓ Tenere Duck o il tasto giù fino a quando l'uccello passa.", "Tenere premuto lo schermo o lo spazio. Lascia che l'arco puntinato raggiunga la parte superiore della palla successiva, poi rilascialo.",
      "Una stella a testa per la finitura, nessuna mancanza e almeno il 70% perfetto.", "Cancella uno spettacolo per sbloccare quello sottostante.", "Troppo presto. Salta più tardi!",
      "Salta un po' prima", "Resta basso finché l'uccello non passa", "Troppo breve. Mira più lontano.", "Troppo lontano. Mira più vicino."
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
    "vi": ["Lại nữa","Ba trái tim, những hành động ngẫu nhiên vô tận. Giữ vững mạch lạc của mình."],
    "tr": ["Yine","Üç kalp, sonsuz rastgele hareketler. Süreçlerinizi canlı tutun."],
    "id": ["Lagi","Tiga hati, aksi acak tak berakhir. Jaga kelanjutanmu."],
    "zh-TW": ["無盡加演","三顆心，隨機節目，連擊跨場累計。"],
    "ru": ["Энкор","Три сердца, бесконечные случайные действия. Держи свою линию живым."],
    "it": ["Ancora","Tre cuori, infiniti atti casuali. Mantieni viva la tua striscia."]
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
      "Đường thẳng", "Nhấn khi các chấm đến thanh sao", "Đi phải. Nhấn khi cung đổ xuống thanh sao. Nhấn lại vào đèn flash để lật 75 điểm. Không đúng lúc thì sẽ mất một cái hoàn hảo.",
      "Băng ghế kết nối? Nhảy vào ngôi sao.", "Chờ chút", "Lật", "Chờ cho đến khi có cú ném đúng", "Nhấn để lật!", "Lật ngược +75", "Đi thôi", "Đạo diễn hoàn hảo",
      "Chạy dòng"
    ],
    "tr": [
      "Trapez", "Noktalar yıldız çubuğuna ulaştığında tıklayınız", "Sağa dön. Yay yıldız çubuğuna düştüğünde bas. 75 puanlık bir flip için flaş'a tekrar dokun. Yanlış zamanlama mükemmele mal oluyor.",
      "Bağlantılı çubuk mu? Yıldıza atla.", "↑ Atlamayı durdur", "Dönüştür", "Doğru salınım için bekle", "Flip dokunmak!", "Ters +75", "Ritmi değiştir", "Aktris mükemmeldir",
      "Çizgiyi yürüt"
    ],
    "id": [
      "Trapezoid", "Tekan ketika titik-titik mencapai bar bintang", "Berbalik ke kanan. Tekan ketika busur jatuh di bar bintang. Tekan lagi pada flash untuk flip 75 poin. Kesalahan waktu akan membuatmu sempurna.",
      "Terhubung hoops? Tahan Lompat ke bintang.", "↑ Tahan lompatan", "Ke dinding", "Tunggu untuk swing yang benar", "Tap untuk flip!", "Terbalik +75", "Aku tak bisa berbalik",
      "Bertindak sempurna", "Jalankan garis"
    ],
    "zh-TW": ["空中飛人","虛線落在星臺上時，點一下起跳","向右蕩時，虛線落在星臺上就點一下。騰空亮星時再點可翻身加 75 分，錯過時機則失去本次完美。","過雙環，星星到腳下時按住起跳","↑ 長按跳","翻身","向右蕩時再跳","亮星了！再點翻身","翻身成功 +75","翻身沒踩準","本場完美","全程最高連擊"],
    "ru": [
      "Авиапилот", "Нажмите, когда точки достигают звезды бар", "Поворачивай направо. Нажмите, когда дуга приземляется на звезду бар. Нажмите еще раз на вспышку для 75-пункта флип. Неверное время стоит совершенства.",
      "Связанные обручи? Удерживайте Перейти к звезде.", "Прыжок с удержанием", "Флип", "Ждать правильного поворота", "Нажмите, чтобы перевернуть!", "Переворот +75",
      "Флип-оф-бит", "Акт перфекта", "Стрейк"
    ],
    "it": [
      "Trapezio", "Toccare quando i punti raggiungono la barra stella", "Svolta a destra. Toccare quando l'arco atterra sulla barra stella. Tocca di nuovo il flash per un flip di 75 punti. Mistiming costa un perfetto.",
      "Cerchi collegati? Salta alla stella.", "↑ tieni premuto jump", "Capovolgi", "Aspettare il momento giusto", "Toccare per capovolgere!", "Capovolgi +75",
      "E' stato un errore", "L'atto perfetto", "Il massimo della potenza"
    ]
  };
  for (const [lang,values] of Object.entries(words)) {
    const [encore,marathon]=specials[lang];
    const [act3,tip3,how3,longer,longJump,flipButton,returning,flipNow,flip,wobble,actPerfect,runCombo]=aerial[lang];
    const encoreBest={'zh-CN':'加演纪录',en:'Encore best',ja:'アンコール最高点',ko:'앙코르 최고점',fr:'Record du rappel',de:'Zugaberekord',es:'Récord de rondas','pt-BR':'Recorde do bis', "vi": "Tốt nhất", "tr": "Daha iyi", "id": "Lebih baik lagi", "zh-TW": "加演紀錄", "ru": "Еще лучше", "it": "Ancora il migliore"}[lang];
    const [sooner,later,nearer,farther]={
      'zh-CN':['再早一点','再晚一点','再近一点','再远一点'],
      en:['Earlier','Later','Closer','Farther'],ja:['早めに','遅めに','手前へ','奥へ'],
      ko:['조금 빨리','조금 늦게','더 가깝게','더 멀리'],fr:['Plus tôt','Plus tard','Plus près','Plus loin'],
      de:['Früher','Später','Näher','Weiter'],es:['Antes','Después','Más cerca','Más lejos'],
      'pt-BR':['Antes','Depois','Mais perto','Mais longe'],
      "vi": ["Trước đó","Sau","Gần hơn","Xa hơn"],
      "tr": ["Daha önce","Daha sonra","Daha yakın","Daha uzak"],
      "id": ["Sebelumnya","Nanti","Lebih dekat","Jauh"],
      "zh-TW": ["再早一點","再晚一點","再近一點","再遠一點"],
      "ru": ["Ранее","Позже","Ближе","Дальше"],
      "it": ["Prima","Più tardi","Più vicino","Più lontano"]
    }[lang];
    words[lang]={sooner,later,nearer,farther,encoreBest,act3,tip3,how3,longer,longJump,flipButton,returning,flipNow,flip,wobble,actPerfect,runCombo,encore,marathon,...Object.fromEntries(keys.map((k,i)=>[k,values[i]]))};
  }
  BooplandI18n.register('circus',words);
})();

