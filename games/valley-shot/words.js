(() => {
  const keys='title challenge how sound pause score best hits guide replay film exit instruction bonus keys bull review reset resume hit early late high low finish record'.split(' ');
  const rows={
    'zh-CN':[
      '山谷狙击','十发挑战','射击指南','音效','暂停','得分','最佳','命中','上下拖动瞄准，松开射击','上一发回放','慢动作回放','退出回放',
      '把对应距离的刻度抬到靶心高度，靶子还没跑到竖线时就松手。靶子越远，开枪越要提前。',
      '近、中、远靶分别得 100、200、350 分。正中靶心翻倍，连续命中有加分。','方向键调高低 · 空格射击 · Esc 暂停',
      '靶心','选一发看慢动作回放','重新开始','继续','命中','开早了','开晚了','打高了','打低了','十发成绩','新纪录'
    ],
    en:[
      'Valley Shot','10 shots','Field guide','Sound','Pause','Score','Best','Hits','Drag vertically to aim, release to fire','Replay last shot','Slow motion','Exit replay',
      'Line up the tick for the target’s range with its center. Release before it reaches the vertical line. Allow more time for distant targets.',
      'Near, middle and far targets score 100, 200 and 350. Bullseyes double the points. Hit streaks add a bonus.','↑ ↓ Aim · Space Fire · Esc Pause',
      'Bullseye','Pick a shot to replay','Restart','Resume','Hit','Too early','Too late','Too high','Too low','Round complete','New record'
    ],
    ja:[
      '谷の狙撃手','10発勝負','遊び方','サウンド','一時停止','スコア','最高','命中','上下にドラッグして狙い、離して発射','直前の一発','スロー再生','再生を終了',
      '距離に合う目盛りを的の中心の高さに合わせ、縦線に届く前に指を離そう。遠い的ほど早めに撃とう。',
      '近・中・遠の順に100、200、350点。ど真ん中なら2倍。連続命中でボーナス。','↑ ↓ 照準 · スペース 発射 · Esc 一時停止',
      'ど真ん中','一発選んでスロー再生','やり直す','続ける','命中','早すぎ','遅すぎ','高すぎ','低すぎ','10発の成績','新記録'
    ],
    ko:[
      '계곡의 명사수','10발 도전','게임 방법','소리','일시 정지','점수','최고','명중','위아래로 조준하고 놓아서 발사','직전 발사 보기','슬로 모션','다시 보기 종료',
      '거리에 맞는 눈금을 과녁 중앙 높이에 맞추세요. 과녁이 세로선에 닿기 전에 손을 떼세요. 멀수록 더 일찍 쏘세요.',
      '가까운 순서대로 100, 200, 350점입니다. 정중앙은 2배, 연속 명중은 추가 점수를 얻습니다.','↑ ↓ 조준 · 스페이스 발사 · Esc 정지',
      '정중앙','발사 기록을 골라 느리게 보세요','다시 시작','계속','명중','너무 빨라요','너무 늦어요','너무 높아요','너무 낮아요','10발 결과','신기록'
    ],
    fr:[
      'Tir en vallée','10 tirs','Guide','Son','Pause','Score','Record','Touches','Glissez verticalement pour viser, relâchez pour tirer','Revoir le tir','Ralenti','Quitter le ralenti',
      'Alignez le repère de distance avec le centre de la cible. Tirez avant qu’elle atteigne la ligne verticale. Anticipez davantage si elle est loin.',
      'De près à loin, les cibles valent 100, 200 et 350 points. Le centre double la mise. Les séries ajoutent un bonus.','↑ ↓ Viser · Espace Tirer · Échap Pause',
      'Plein centre','Choisissez un tir à revoir','Rejouer','Continuer','Touché','Trop tôt','Trop tard','Trop haut','Trop bas','Fin de manche','Nouveau record'
    ],
    de:[
      'Talvisier','10 Schüsse','Anleitung','Ton','Pause','Punkte','Rekord','Treffer','Zum Zielen hoch und runter ziehen, zum Schießen loslassen','Letzter Schuss','Zeitlupe','Zeitlupe beenden',
      'Richte die passende Entfernungsmarke auf die Zielhöhe aus. Lass los, bevor das Ziel die senkrechte Linie erreicht. Je weiter weg, desto früher.',
      'Die Ziele bringen von nah bis fern 100, 200 und 350 Punkte. Die Mitte zählt doppelt. Serien bringen Extrapunkte.','↑ ↓ Zielen · Leertaste Schießen · Esc Pause',
      'Volltreffer','Schuss für Zeitlupe wählen','Neustart','Weiter','Treffer','Zu früh','Zu spät','Zu hoch','Zu tief','Rundenende','Neuer Rekord'
    ],
    es:[
      'Tiro en el valle','10 disparos','Guía','Sonido','Pausa','Puntos','Récord','Aciertos','Desliza en vertical para apuntar y suelta para disparar','Último disparo','Cámara lenta','Salir',
      'Pon la marca de distancia a la altura del centro de la diana. Suelta antes de que llegue a la línea vertical. Cuanto más lejos esté, antes debes disparar.',
      'Las dianas valen 100, 200 y 350 puntos según la distancia. El centro vale el doble. Las rachas dan puntos extra.','↑ ↓ Apuntar · Espacio Disparar · Esc Pausa',
      'Centro','Elige un disparo para volver a verlo','Reiniciar','Continuar','Acierto','Muy pronto','Muy tarde','Muy alto','Muy bajo','Fin de ronda','Nuevo récord'
    ],
    'pt-BR':[
      'Tiro no vale','10 disparos','Como jogar','Som','Pausa','Pontos','Recorde','Acertos','Arraste na vertical para mirar e solte para disparar','Último tiro','Câmera lenta','Sair da repetição',
      'Alinhe a marca de distância à altura do centro do alvo. Solte antes que ele chegue à linha vertical. Quanto mais longe, mais cedo você deve disparar.',
      'Os alvos valem 100, 200 e 350 pontos, do mais perto ao mais longe. O centro vale o dobro. Acertos seguidos dão bônus.','↑ ↓ Mirar · Espaço Atirar · Esc Pausa',
      'Na mosca','Escolha um disparo para rever','Reiniciar','Continuar','Acertou','Cedo demais','Tarde demais','Muito alto','Muito baixo','Fim da rodada','Novo recorde'
    ],
    "vi": [
      "Xạ thủ thung lũng", "10 viên đạn", "Cẩm nang", "Âm thanh", "Tạm dừng", "Điểm", "Kỷ lục", "Trúng", "Kéo dọc để nhắm, thả để bắn", "Đánh dấu", "Chậm", "Rời khỏi lặp lại",
      "Đặt dấu hiệu cho tầm bắn của mục tiêu ở trung tâm. Thả nó ra trước khi nó đến đường thẳng. Để thêm thời gian cho mục tiêu xa.", "Mục tiêu gần, trung và xa có điểm 100, 200 và 350. Bullseyes tăng điểm gấp đôi. Những cú đánh liên tiếp sẽ tăng thêm điểm.",
      "Phím mũi tên chỉnh độ cao · Phím cách bắn · Esc tạm dừng", "Mục tiêu", "Chọn bức ảnh để chơi lại", "Chơi lại", "Tiếp tục", "Đánh", "Quá sớm", "Quá muộn", "Quá cao", "Quá thấp",
      "Vòng xong rồi", "Kỷ lục mới"
    ],
    "tr": [
      "Vadi nişancısı", "10 atış", "Kılavuz", "Ses", "Duraklat", "Puan", "Rekor", "İsabet", "Nişan almak için dikey olarak çek, ateş etmek için bırak", "Son vuruşu tekrarla",
      "Yavaş hareketli", "Oyun bitti", "Hedef mesafesinin işaretini merkeze doğru doğrula. Dikey çizgiye ulaşmadan bırak. Uzak hedefler için daha fazla zaman ayırın.",
      "Yakın, orta ve uzak hedefler 100, 200 ve 350 puan alıyor. Bullseyes puanları ikiye katlıyor. Hit serisi bonus verir.", "Oklar yükseklik · Boşluk ateş et · Esc duraklat",
      "Hedef", "Yeniden oynanacak bir çekim seç", "Baştan", "Devam et", "Vur", "Çok erken", "Çok geç", "Çok yüksek", "Çok düşük", "Tur bitti", "Yeni kayıt"
    ],
    "id": [
      "Penembak Lembah", "10 tembakan", "Panduan", "Suara", "Jeda", "Skor", "Terbaik", "Kena", "Seret vertikal untuk mengarahkan, lepaskan untuk menembak", "Mainkan ulang tembakan terakhir",
      "Slow motion", "Keluarkan replay", "Jajarkan tanda untuk jarak target dengan pusatnya. Lepaskan sebelum mencapai garis vertikal. Berikan waktu lebih untuk target yang jauh.",
      "Target dekat, menengah dan jauh skor 100, 200 dan 350. Bullseyes melipatgandakan poin. Hit streaks menambahkan bonus.", "Aim · Api luar angkasa · Esc Jeda",
      "Target", "Pilih tembakan untuk dimainkan kembali", "Ulang", "Lanjutkan", "Serang", "Terlalu cepat", "Terlambat", "Terlalu tinggi", "Terlalu rendah", "Putaran selesai",
      "Rekor Baru"
    ],
    "zh-TW": ["山谷狙擊","十發挑戰","射擊指南","音效","暫停","得分","最佳","命中","上下拖曳瞄準，鬆開射擊","上一發回放","慢動作回放","退出回放","把對應距離的刻度抬到靶心高度，靶子還沒跑到豎線時就鬆手。靶子越遠，開槍越要提前。","近、中、遠靶分別得 100、200、350 分。正中靶心翻倍，連續命中有加分。","方向鍵調高低 · 空格射擊 · Esc 暫停","靶心","選一發看慢動作回放","重新開始","繼續","命中","開早了","開晚了","打高了","打低了","十發成績","新紀錄"],
    "ru": [
      "Снайпер в долине", "10 выстрелов", "Справочник", "Звук", "Пауза", "Счёт", "Рекорд", "Попадания", "Перетащите вертикально, чтобы прицелиться, отпустите, чтобы стрелять",
      "Повторить последний выстрел", "Замедленное движение", "Выход из переигровки", "Выравнивайте метку для диапазона цели с ее центром. Отпустите, прежде чем он достигнет вертикальной линии. Допустим, что у вас больше времени для отдаленных целей.",
      "Ближайшие, средние и дальние цели оцениваются в 100, 200 и 350. Bullseyes удвоить очки. Стрелы добавляют бонус.", "Стрелки высота · Пробел выстрел · Esc пауза",
      "Буллайф", "Выберите кадр для повтора", "Заново", "Продолжить", "Хит", "Рано", "Поздно", "Слишком высокая", "Слишком низкий", "Раунд завершен", "Новый рекорд"
    ],
    "it": [
      "Tiratore nella valle", "10 colpi", "Guida", "Audio", "Pausa", "Punti", "Record", "Colpi", "Trascina verticalmente per mirare, rilascia per sparare", "Riproduci l'ultimo colpo",
      "Al rallentatore", "Esci dal replay", "Allinea il segno di spunta per la portata del bersaglio con il suo centro. Rilasciare prima che raggiunga la linea verticale. Concedere più tempo per gli obiettivi distanti.",
      "I bersagli vicini, medi e lontani hanno punteggi di 100, 200 e 350. Bullseyes raddoppiano i punti. Hit strie aggiungono un bonus.", "↑ ↓ Mirare · Fuoco dello spazio · Esc Pausa",
      "Il bersaglio", "Scegli uno scatto da riproporre", "Riavvia", "Riprendi", "Colpo", "Troppo presto", "Troppo tardi", "Troppo alto", "Troppo basso", "Round completo",
      "Nuovo record"
    ]
  };
  const words={};
  for(const [language,row] of Object.entries(rows)){
    words[language]=Object.fromEntries(keys.map((key,i)=>[key,row[i]]));
  }
  BooplandI18n.register('valley-shot',words);
})();
