(() => {
  const keys = 'title|bay0|bay1|bay2|endless|chart|sound|mute|help|pause|close|ready|hold|up|controls|timing|rule|hearts|resume|retry|next|ok|win|lost|all|finish|record|points|chain|center|total|short|best|voyage|dive|deep|high|early|late'.split('|');
  const words = {
    'zh-CN': [
      '海豚逐浪|灯塔湾|风车岛|月牙海|无尽连环|航程图|开启声音|关闭声音|怎么玩|暂停|关闭',
      '按住下潜　松开跃起|按住下潜|松开！',
      '按住画面或空格下潜，松开跃起。潜得越深，跳得越高。|在水下箭头处松开，沿虚线穿环。空中再按可加快落水。|穿够目标数就过关，全收集得三星。连穿和穿过环心得分更高。|无尽模式漏一环扣一颗心，每连穿八环补一颗。',
      '继续|重试|下一程|知道了|顺利抵达|再试一次|完美穿环|航程结束|新纪录|得分|最长连环|正中环心|穿环 {n} / {max}|还差 {n} 环|最高分|第 {n} 程|下潜！|再潜深点|潜浅一点|松早了|松晚了'
    ],
    en: [
      'Dolphin Bay|Beacon Bay|Mill Isle|Moon Sea|Endless|Voyages|Sound on|Mute|How to play|Pause|Close',
      'Hold to dive · Release to leap|Hold to dive|Release!',
      'Hold the screen or Space to dive. Release to leap. Dive deeper to jump higher.|Release at the underwater arrow and follow the dots through the rings. Hold in midair to drop faster.|Reach the ring goal to pass. Get every ring for three stars. Chains and center hits earn extra points.|In Endless, a miss costs a heart. Get one back for every eight rings in a row.',
      'Resume|Retry|Next|Got it|Made it!|Try again|All rings!|Voyage over|New record|Score|Best chain|Center hits|Rings {n} / {max}|{n} more needed|Best score|Voyage {n}|Dive!|Dive deeper|Dive less|Too early|Too late'
    ],
    ja: [
      'イルカの波乗り|灯台の湾|風車の島|月の海|エンドレス|航路図|音をオン|音をオフ|遊び方|一時停止|閉じる',
      '長押しで潜り、離してジャンプ|長押しで潜る|離して！',
      '画面かスペースキーを押して潜り、離してジャンプ。深く潜るほど高く跳べます。|水中の矢印で離し、点線に沿って輪をくぐります。空中で押すと速く着水します。|目標数でクリア。すべての輪をくぐると星３つ。連続でくぐったり、中心を通ると加点。|エンドレスではミスでハートが１つ減り、８連続で１つ回復。',
      '続ける|再挑戦|次へ|わかった|ゴール！|もう一度|全リング達成！|航海終了|新記録|スコア|最大コンボ|ど真ん中|リング {n} / {max}|あと {n} 個|最高点|航路 {n}|潜って！|もっと深く|浅めに|早すぎた|遅すぎた'
    ],
    ko: [
      '돌고래의 파도 타기|등대 만|풍차섬|달빛 바다|무한 도전|항로 지도|소리 켜기|소리 끄기|게임 방법|일시 정지|닫기',
      '꾹 눌러 잠수 · 놓아서 점프|꾹 눌러 잠수|놓으세요!',
      '화면이나 스페이스 바를 누르면 잠수하고 놓으면 뛰어올라요. 깊이 잠수할수록 높이 뛰어요.|물속 화살표에서 놓고 점선을 따라 고리를 통과하세요. 공중에서 누르면 빨리 내려와요.|목표 개수를 채우면 성공, 전부 통과하면 별 3개! 연속 통과와 정중앙 통과는 추가 점수를 줘요.|무한 도전에서는 놓칠 때마다 하트가 하나 줄고, 8개 연속 통과하면 하나 회복해요.',
      '계속|다시|다음|확인|도착 성공!|다시 도전|모두 통과!|항해 종료|신기록|점수|최대 콤보|정중앙|고리 {n} / {max}|{n}개 부족|최고 점수|항로 {n}|잠수!|더 깊게|더 얕게|너무 빨라요|너무 늦어요'
    ],
    fr: [
      'Dauphin sur la vague|Le Phare|Le Moulin|Mer de Lune|Sans fin|Itinéraires|Activer le son|Couper le son|Comment jouer|Pause|Fermer',
      'Maintiens puis relâche pour sauter|Maintiens pour plonger|Relâche !',
      'Maintiens le doigt sur l’écran ou la barre d’espace pour plonger. Relâche pour sauter. Plus tu plonges, plus tu montes.|Relâche sur la flèche sous l’eau. Suis les points pour traverser les anneaux. Appuie en l’air pour descendre plus vite.|Atteins le quota pour passer et prends tout pour trois étoiles. Vise le centre et enchaîne pour marquer plus.|En mode sans fin, chaque raté coûte un cœur. Tu en récupères un tous les huit anneaux de suite.',
      'Reprendre|Rejouer|Suite|Compris|Bien arrivé !|Réessaie|Sans faute !|Trajet terminé|Nouveau record|Score|Série max.|Plein centre|Anneaux {n} / {max}|Il en manque {n}|Record|Trajet {n}|Plonge !|Plus profond|Moins profond|Trop tôt|Trop tard'
    ],
    de: [
      'Delfinritt|Bucht|Mühlinsel|Mondsee|Endlos|Seekarte|Ton an|Ton aus|So geht’s|Pause|Schließen',
      'Halten zum Tauchen · Loslassen|Zum Tauchen halten|Loslassen!',
      'Halte den Bildschirm oder die Leertaste gedrückt. Lass los, um zu springen. Je tiefer du tauchst, desto höher springst du.|Lass am Pfeil unter Wasser los und folge den Punkten durch die Ringe. Halte in der Luft gedrückt, um schneller zu sinken.|Erreiche das Ringziel für die nächste Etappe. Alle Ringe bringen drei Sterne. Serien und Volltreffer bringen Extrapunkte.|Im Endlosmodus kostet jeder Fehler ein Herz. Acht Ringe in Folge bringen eines zurück.',
      'Weiter|Nochmal|Weiter|Alles klar|Ziel erreicht!|Noch ein Versuch|Alle Ringe!|Fahrt beendet|Neuer Rekord|Punkte|Beste Serie|Volltreffer|Ringe {n} / {max}|Es fehlen {n}|Rekord|Etappe {n}|Tauchen!|Tiefer|Flacher|Zu früh|Zu spät'
    ],
    es: [
      'Delfín sobre las olas|El Faro|El Molino|Mar Lunar|Sin fin|Travesías|Activar sonido|Silenciar|Cómo jugar|Pausa|Cerrar',
      'Mantén para bucear · Suelta y salta|Mantén para bucear|¡Suelta!',
      'Mantén pulsada la pantalla o la barra espaciadora. Suelta para saltar. Cuanto más te sumerjas, más alto saltarás.|Suelta en la flecha bajo el agua y sigue los puntos para cruzar los aros. Pulsa en el aire para bajar más rápido.|Alcanza la meta de aros para avanzar. Consíguelos todos para ganar tres estrellas. Encadena aros y apunta al centro para sumar más.|En el modo sin fin cada fallo cuesta un corazón. Recuperas uno por cada ocho aros seguidos.',
      'Seguir|Repetir|Siguiente|Entendido|¡Llegaste!|Inténtalo de nuevo|¡Todos los aros!|Fin del viaje|Nuevo récord|Puntos|Mejor racha|En el centro|Aros {n} / {max}|Te faltan {n}|Récord|Travesía {n}|¡Bucea!|Más profundo|Menos profundo|Muy pronto|Muy tarde'
    ],
    'pt-BR': [
      'Golfinho nas ondas|O Farol|O Moinho|Mar Lunar|Sem fim|Rotas|Ligar som|Silenciar|Como jogar|Pausa|Fechar',
      'Segure para mergulhar · Solte e pule|Segure para mergulhar|Solte!',
      'Segure a tela ou a barra de espaço para mergulhar. Solte para pular. Quanto mais fundo, mais alto será o salto.|Solte na seta debaixo da água e siga os pontos pelos aros. Pressione no ar para descer mais rápido.|Alcance a meta de aros para avançar. Pegue todos para ganhar três estrelas. Passe pelo centro e faça sequências para marcar mais.|No modo sem fim, cada erro custa um coração. Recupere um a cada oito aros seguidos.',
      'Continuar|Repetir|Avançar|Entendi|Você chegou!|Tente de novo|Todos os aros!|Fim da viagem|Novo recorde|Pontos|Melhor série|No centro|Aros {n} / {max}|Faltam {n}|Recorde|Rota {n}|Mergulhe!|Mais fundo|Menos fundo|Cedo demais|Tarde demais'
    ],
    "vi": [
      "Cá heo lướt sóng|Vịnh Beacon|Đảo Mill|Biển Mặt Trăng|Vô tận|Du lịch|Bật âm|Tắt tiếng|Cách chơi|Tạm dừng|Đóng", "Giữ để lặn · Thả để nhảy|Giữ để lặn|Thả ra!",
      "Nhấn nút màn hình hoặc Space để lặn. Thả ra nhảy. Lặn sâu hơn để nhảy cao hơn.|Thả ở mũi tên dưới nước và theo dấu chấm qua vòng tròn. Giữ trong không khí để hạ nhanh hơn.|Đến mục tiêu vòng để đi qua. Cứ lấy mỗi chiếc nhẫn là 3 sao. Chains và center hit nhận thêm điểm.|Trong Endless, một sai lầm sẽ tốn một trái tim. Cứ mỗi tám vòng liên tiếp thì được một vòng.",
      "Tiếp tục|Thử lại|Tiếp|Đã hiểu|Làm được rồi!|Thử lại|Tất cả các vòng!|Chuyến đi kết thúc|Kỷ lục mới|Điểm|Chuỗi tốt nhất|Trung tâm|Vòng {n} / {max}|Cần thêm {n} người|Điểm tốt nhất|Chuyến bay {n}|Lặn!|Lặn sâu hơn|Lặn ít đi|Quá sớm|Quá muộn"
    ],
    "tr": [
      "Dalgadaki yunus|Lighthouse Cove|Windmill Adası|Ay Denizi|Sonsuz|Seyahat|Ses açık|Sessize al|Nasıl oynanır|Duraklat|Kapat", "Tut, dal · Bırak, sıçra|Tut, dal|Bırak!",
      "Dalmak için ekranı veya Boşluk tuşunu basılı tut, sıçramak için bırak. Ne kadar derine dalarsan o kadar yükseğe sıçrarsın.|Su altındaki okta bırak ve halkaların içindeki noktaları takip et. Havada dur, daha hızlı düşeceksin.|Pas vermek için ringe ulaş. Üç yıldız için her yüzüğü al. Zincirler ve merkez vuruşları ekstra puan kazanır.|Endless'ta, bir hata bir kalbe mal olur. Arka arkaya sekiz yüzük aldıkça bir tane geri alırsın.",
      "Devam et|Tekrar dene|İleri|Anladım|Başardık!|Tekrar dene|Tüm halkalar!|Yolculuk bitti|Yeni kayıt|Puan|En iyi zincir|Merkezi vuruşlar|Yüzükler {n} / {max}|{n} daha lazım|En iyi puan|NGC {n} için sonuçlar|Dal!|Daha derine dal|Daha az dal|Çok erken|Çok geç"
    ],
    "id": [
      "Lumba-Lumba Berselancar|Lighthouse Bay|Windmill Island|Bulan laut|Tanpa batas|Perjalanan|Suara aktif|Bisukan|Cara bermain|Jeda|Tutup", "Tahan untuk menyelam · Lepas untuk lompat|Tahan untuk menyelam|Lepaskan!",
      "Tahan layar atau Space untuk menyelam. Lepaskan untuk melompat. Selam lebih dalam untuk melompat lebih tinggi.|Lepaskan pada panah bawah air dan ikuti titik-titik melalui cincin. Tahan di udara untuk jatuh lebih cepat.|Mencapai target cincin untuk melewati. Dapatkan setiap cincin untuk tiga bintang. Rantai dan pusat hits mendapatkan poin tambahan.|Di Endless, kegagalan akan menghabiskan hati. Dapatkan satu kembali untuk setiap delapan cincin berturut-turut.",
      "Lanjutkan|Coba lagi|Lanjut|Paham|Berhasil!|Coba lagi|Semua cincin!|Perjalanan berakhir|Rekor Baru|Skor|Rantai terbaik|Tepat di tengah|{n} dari {max}|{n} lebih diperlukan|Skor terbaik|Prosedur {n}|Selam!|Selam lebih dalam|Selam kurang|Terlalu cepat|Terlambat"
    ],
    "zh-TW": [
      "海豚逐浪|燈塔灣|風車島|月牙海|無盡連環|航程圖|開啟聲音|關閉聲音|怎麼玩|暫停|關閉", "按住下潛　鬆開躍起|按住下潛|鬆開！", "按住畫面或空格下潛，鬆開躍起。潛得越深，跳得越高。|在水下箭頭處鬆開，沿虛線穿環。空中再按可加快落水。|穿夠目標數就過關，全收集得三星。連穿和穿過環心得分更高。|無盡模式漏一環扣一顆心，每連穿八環補一顆。",
      "繼續|重試|下一程|知道了|順利抵達|再試一次|完美穿環|航程結束|新紀錄|得分|最長連環|正中環心|穿環 {n} / {max}|還差 {n} 環|最高分|第 {n} 程|下潛！|再潛深點|潛淺一點|松早了|松晚了"
    ],
    "ru": [
      "Дельфин на волне|Бикон-Бей|Милл-Айл|Лунное море|Без конца|Путевые расходы|Звук вкл.|Без звука|Как играть|Пауза|Закрыть", "Держи — нырок · Отпусти — прыжок|Держи — нырок|Отпусти!",
      "Зажми экран или пробел, чтобы нырнуть, отпусти для прыжка. Чем глубже нырнёшь, тем выше прыгнешь.|Отпустите на подводной стрелке и следуйте точкам через кольца. Держите в воздухе, чтобы падать быстрее.|Достичь кольцо цель, чтобы пройти. Получить каждое кольцо для трех звезд. Цепи и центр hits зарабатывают дополнительные очки.|В Endless, промах стоит сердца. Получите один обратно за каждые восемь колец подряд.",
      "Продолжить|Ещё раз|Далее|Понятно|Сделал!|Ещё раз|Все кольца!|Путешествие по|Новый рекорд|Счёт|Лучшая цепь|Центральные удары|Кольца {n} / {max}|Необходимо еще {n}|Лучший результат|Поездка {n}|Дайв!|Погружение глубже|Дайв меньше|Рано|Поздно"
    ],
    "it": [
      "Delfino sulle onde|Guida di Lighthouse Bay|Hotel a Mill Isle|Luna di Mare|Infinito|Viaggi|Audio attivo|Silenzia|Come si gioca|Pausa|Chiudi", "Tieni per tuffarti · Lascia per saltare|Tieni per tuffarti|Libera!",
      "Tenere premuto lo schermo o lo spazio per immergersi. Rilasciare per saltare. Tuffati più in profondità per saltare più in alto.|Rilasciare alla freccia subacquea e seguire i punti attraverso gli anelli. Tenere in aria per cadere più velocemente.|Raggiungere l'obiettivo dell'anello per passare. Ottenere ogni anello per tre stelle. Catene e colpi di centro guadagnano punti extra.|In Endless, un errore costa un cuore. Ottieni uno indietro per ogni otto anelli di fila.",
      "Riprendi|Riprova|Avanti|Capito|Ce l'ho fatta!|Riprova|Tutti gli anelli!|Il viaggio è finito|Nuovo record|Punti|La migliore catena|Hits del centro|Anelli {n} / {max}|{n} più necessari|Miglior punteggio|Viaggio {n}|Tuffati!|Più in profondità|Immergersi meno|Troppo presto|Troppo tardi"
    ]
  };
  const locales = {};
  for (const [lang, rows] of Object.entries(words)) {
    const values = rows.join('|').split('|');
    locales[lang] = Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  }
  BooplandI18n.register('dolphin-bay',locales);
})();
