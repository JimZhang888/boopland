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
      "Xạ thủ thung lũng", "10 viên đạn", "Cẩm nang", "Âm thanh", "Tạm dừng", "Điểm", "Kỷ lục", "Trúng", "Kéo lên xuống để ngắm, thả để bắn", "Xem lại phát vừa bắn", "Chiếu chậm", "Thoát phát lại",
      "Đưa vạch cự ly tương ứng lên ngang tâm bia. Thả tay trước khi bia tới vạch dọc. Bia càng xa, càng phải bắn sớm.", "Bia gần, vừa và xa cho 100, 200 và 350 điểm. Trúng tâm được gấp đôi. Bắn trúng liên tiếp có thưởng.",
      "↑ ↓ Ngắm · Phím cách Bắn · Esc Tạm dừng", "Hồng tâm", "Chọn một phát bắn để xem chậm", "Chơi lại", "Tiếp tục", "Trúng", "Quá sớm", "Quá muộn", "Quá cao", "Quá thấp",
      "Kết quả 10 phát", "Kỷ lục mới"
    ],
    "tr": [
      "Vadi nişancısı", "10 atış", "Kılavuz", "Ses", "Duraklat", "Puan", "Rekor", "İsabet", "Yukarı aşağı sürükleyip nişan al, bırakıp ateş et", "Son atışı izle",
      "Ağır çekim", "Tekrardan çık", "Mesafe çizgisini hedefin merkeziyle aynı hizaya getir. Hedef dikey çizgiye varmadan bırak. Uzak hedeflerde daha erken bırak.",
      "Yakın, orta ve uzak hedefler 100, 200 ve 350 puan verir. Tam isabet iki kat puan getirir. Art arda isabetlerde bonus kazanırsın.", "↑ ↓ Nişan al · Boşluk Ateş et · Esc Duraklat",
      "Tam isabet", "Ağır çekimde izlemek için bir atış seç", "Baştan", "Devam et", "İsabet", "Çok erken", "Çok geç", "Çok yüksek", "Çok alçak", "10 atışın sonucu", "Yeni rekor"
    ],
    "id": [
      "Penembak Lembah", "10 tembakan", "Panduan", "Suara", "Jeda", "Skor", "Terbaik", "Kena", "Geser naik turun untuk membidik, lepas untuk menembak", "Putar ulang tembakan terakhir",
      "Gerak lambat", "Tutup tayangan ulang", "Sejajarkan tanda jarak dengan pusat sasaran. Lepas sebelum sasaran mencapai garis tegak. Makin jauh jaraknya, makin awal kamu harus melepas.",
      "Sasaran dekat, sedang, dan jauh bernilai 100, 200, dan 350 poin. Kena pusatnya, poin jadi dua kali lipat. Kena beruntun dapat bonus.", "↑ ↓ Bidik · Spasi Tembak · Esc Jeda",
      "Tepat di tengah", "Pilih tembakan untuk melihat gerak lambat", "Ulang", "Lanjutkan", "Kena", "Terlalu awal", "Terlambat", "Terlalu tinggi", "Terlalu rendah", "Hasil 10 tembakan",
      "Rekor baru"
    ],
    "zh-TW": ["山谷狙擊","十發挑戰","射擊指南","音效","暫停","得分","最佳","命中","上下拖曳瞄準，鬆開射擊","上一發回放","慢動作回放","退出回放","把對應距離的刻度抬到靶心高度，靶子還沒跑到豎線時就鬆手。靶子越遠，開槍越要提前。","近、中、遠靶分別得 100、200、350 分。正中靶心翻倍，連續命中有加分。","方向鍵調高低 · 空格射擊 · Esc 暫停","靶心","選一發看慢動作回放","重新開始","繼續","命中","開早了","開晚了","打高了","打低了","十發成績","新紀錄"],
    "ru": [
      "Снайпер в долине", "10 выстрелов", "Справочник", "Звук", "Пауза", "Счёт", "Рекорд", "Попадания", "Ведите вверх и вниз для прицела. Отпустите для выстрела",
      "Повтор последнего выстрела", "Замедленный повтор", "Закрыть повтор", "Совместите отметку дальности с центром мишени. Отпустите до пересечения вертикали. Чем дальше мишень, тем раньше нужно отпустить.",
      "Ближняя, средняя и дальняя мишени дают 100, 200 и 350 очков. Попадание в центр удваивает очки. Серия попаданий даёт бонус.", "↑ ↓ Прицел · Пробел Выстрел · Esc Пауза",
      "В яблочко", "Выберите выстрел для замедленного повтора", "Заново", "Продолжить", "Попадание", "Слишком рано", "Слишком поздно", "Выше цели", "Ниже цели", "Итог 10 выстрелов", "Новый рекорд"
    ],
    "it": [
      "Tiratore nella valle", "10 colpi", "Guida", "Audio", "Pausa", "Punti", "Record", "A segno", "Trascina su e giù per mirare, rilascia per sparare", "Rivedi l’ultimo colpo",
      "Rallentatore", "Esci dal replay", "Allinea la tacca della distanza al centro del bersaglio. Rilascia prima che raggiunga la linea verticale. Più è lontano, più devi anticipare.",
      "I bersagli vicini, medi e lontani valgono 100, 200 e 350 punti. Il centro raddoppia i punti. I colpi a segno di fila danno un bonus.", "↑ ↓ Mira · Spazio Spara · Esc Pausa",
      "Centro", "Scegli un colpo da rivedere al rallentatore", "Riavvia", "Riprendi", "A segno", "Troppo presto", "Troppo tardi", "Troppo in alto", "Troppo in basso", "Risultato di 10 colpi",
      "Nuovo record"
    ]
  };
  const practice={
    "zh-CN": {"practice":"练这一发","unranked":"重练 · 不计分","rewind":"倒回三秒重练","back":"退出练习","drillTip":"点「练这一发」回到原来出手前三秒，反复试同一段。计时归零就是上次出手的时刻。点 × 回到本局。"},
    "en": {"practice":"Practice shot","unranked":"Practice · No score","rewind":"Rewind for another try","back":"Leave practice","drillTip":"Practice loops the same pass from three seconds before your shot. Zero marks your original release. Tap × to return."},
    "ja": {"practice":"この一発を練習","unranked":"練習・得点なし","rewind":"3秒前から練習","back":"練習を終了","drillTip":"練習は元の発射の3秒前から繰り返します。0が前回撃った瞬間。×で戻れます。"},
    "ko": {"practice":"한 발 연습","unranked":"연습 · 점수 없음","rewind":"3초 전으로","back":"연습 종료","drillTip":"연습은 원래 쏘기 3초 전부터 반복해요. 0이 이전 발사 시점이에요. ×로 돌아가세요."},
    "fr": {"practice":"S’entraîner","unranked":"Essai sans points","rewind":"Revenir au début","back":"Quitter l’essai","drillTip":"L’essai reprend trois secondes avant le tir. Zéro marque le tir initial. Touchez × pour revenir."},
    "de": {"practice":"Schuss üben","unranked":"Übung ohne Punkte","rewind":"Zurückspulen","back":"Übung beenden","drillTip":"Die Übung startet immer drei Sekunden vor dem Schuss. Bei null hast du zuletzt geschossen. Mit × zurück."},
    "es": {"practice":"Practicar","unranked":"Sin puntos","rewind":"Rebobinar","back":"Salir de práctica","drillTip":"La práctica se repite desde tres segundos antes del tiro. El cero marca tu disparo original. Pulsa × para volver."},
    "pt-BR": {"practice":"Treinar tiro","unranked":"Treino sem pontos","rewind":"Voltar ao início","back":"Sair do treino","drillTip":"O treino se repete a partir de três segundos antes do tiro. Zero marca o disparo original. Toque em × para voltar."},
    "vi": {"practice":"Tập bắn lại","unranked":"Tập · Không tính điểm","rewind":"Tua lại","back":"Thoát tập","drillTip":"Tập lại từ ba giây trước khi bắn. Mốc 0 là lúc bạn đã bắn. Chạm × để quay lại."},
    "tr": {"practice":"Atışı çalış","unranked":"Puansız deneme","rewind":"Geri sar","back":"Denemeden çık","drillTip":"Deneme atıştan üç saniye öncesini tekrarlar. Sıfır ilk atış anıdır. Dönmek için × işaretine dokun."},
    "id": {"practice":"Latih tembakan","unranked":"Latihan tanpa skor","rewind":"Putar ulang","back":"Keluar latihan","drillTip":"Latihan diulang dari tiga detik sebelum tembakan. Nol menandai saat tembakan awal. Ketuk × untuk kembali."},
    "zh-TW": {"practice":"練這一發","unranked":"重練 · 不計分","rewind":"倒回三秒重練","back":"退出練習","drillTip":"點「練這一發」回到原來出手前三秒，反覆試同一段。計時歸零就是上次出手的時刻。點 × 回到本局。"},
    "ru": {"practice":"Повторить","unranked":"Без очков","rewind":"Перемотать","back":"Завершить тренировку","drillTip":"Тренировка повторяется с трёх секунд до выстрела. Ноль отмечает исходный выстрел. Нажмите ×, чтобы вернуться."},
    "it": {"practice":"Prova il tiro","unranked":"Prova senza punti","rewind":"Riavvolgi","back":"Esci dalla prova","drillTip":"La prova riparte tre secondi prima del tiro. Lo zero indica il momento dello sparo originale. Tocca × per tornare."},
  };
  const words={};
  for(const [language,row] of Object.entries(rows)){
    words[language]={...Object.fromEntries(keys.map((key,i)=>[key,row[i]])),...practice[language]};
  }
  BooplandI18n.register('valley-shot',words);
})();
