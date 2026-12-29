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
      "Cá heo lướt sóng|Vịnh Hải Đăng|Đảo Cối Xay Gió|Biển Trăng Khuyết|Vô tận|Hải trình|Bật âm thanh|Tắt âm thanh|Cách chơi|Tạm dừng|Đóng", "Giữ để lặn · Thả để nhảy|Giữ để lặn|Thả ra!",
      "Nhấn giữ trên màn hình hoặc giữ phím cách để lặn. Thả ra để nhảy. Lặn càng sâu, nhảy càng cao.|Thả khi đến mũi tên dưới nước để nhảy theo đường nét đứt qua các vòng. Nhấn lại trên không để rơi nhanh hơn.|Nhảy qua đủ số vòng yêu cầu để qua màn, qua tất cả để nhận ba sao. Qua nhiều vòng liên tiếp hoặc xuyên đúng tâm sẽ được thêm điểm.|Trong chế độ vô tận, bỏ lỡ một vòng sẽ mất một tim. Cứ qua tám vòng liên tiếp lại được hồi một tim.",
      "Tiếp tục|Thử lại|Tiếp|Đã hiểu|Đã về đích!|Thử lại|Tất cả các vòng!|Chuyến đi kết thúc|Kỷ lục mới|Điểm|Chuỗi dài nhất|Đúng tâm|Vòng {n} / {max}|Còn thiếu {n} vòng|Điểm tốt nhất|Chặng {n}|Lặn!|Lặn sâu hơn|Lặn nông hơn|Thả sớm quá|Thả muộn quá"
    ],
    "tr": [
      "Dalgadaki yunus|Fener Koyu|Yel Değirmeni Adası|Hilal Denizi|Sonsuz|Rota haritası|Sesi aç|Sesi kapat|Nasıl oynanır|Duraklat|Kapat", "Basılı tut ve dal · Bırak ve sıçra|Basılı tut ve dal|Bırak!",
      "Dalmak için ekrana veya boşluk tuşuna basılı tut. Sıçramak için bırak. Ne kadar derine dalarsan o kadar yükseğe sıçrarsın.|Su altındaki oka gelince bırak ve kesik çizgiyi izleyerek halkalardan geç. Daha hızlı suya dönmek için havadayken tekrar bas.|Hedef sayıda halkadan geçerek etabı bitir. Üç yıldız için hepsinden geç. Art arda geçişler ve tam ortadan geçmek ek puan kazandırır.|Sonsuz modda kaçırdığın her halka bir can götürür. Art arda geçtiğin her sekiz halka için bir can geri kazanırsın.",
      "Devam et|Tekrar dene|İleri|Anladım|Etap tamamlandı!|Tekrar dene|Tüm halkalar!|Yolculuk bitti|Yeni rekor|Puan|En uzun seri|Tam isabet|Halkalar {n} / {max}|{n} halka eksik|En iyi puan|Etap {n}|Dal!|Daha derine dal|Daha sığ dal|Erken bıraktın|Geç bıraktın"
    ],
    "id": [
      "Lumba-Lumba Berselancar|Teluk Mercusuar|Pulau Kincir Angin|Laut Bulan Sabit|Tanpa batas|Peta rute|Nyalakan suara|Matikan suara|Cara bermain|Jeda|Tutup", "Tahan untuk menyelam · Lepas untuk melompat|Tahan untuk menyelam|Lepaskan!",
      "Tekan dan tahan layar atau tombol spasi untuk menyelam. Lepas untuk melompat. Makin dalam kamu menyelam, makin tinggi lompatanmu.|Lepaskan saat mencapai panah di bawah air. Ikuti garis putus-putus untuk melewati lingkaran. Tekan lagi saat di udara agar lebih cepat turun.|Lewati jumlah lingkaran yang diminta untuk menyelesaikan rute. Lewati semuanya untuk meraih tiga bintang. Raih poin ekstra dengan melewati lingkaran berturut-turut atau tepat di tengah.|Dalam mode tanpa batas, kamu kehilangan satu nyawa setiap kali melewatkan lingkaran. Lewati delapan lingkaran berturut-turut untuk memulihkan satu nyawa.",
      "Lanjutkan|Coba lagi|Lanjut|Paham|Rute selesai!|Coba lagi|Semua lingkaran!|Rute berakhir|Rekor baru|Skor|Rentetan terpanjang|Tepat di tengah|Lingkaran {n} / {max}|Kurang {n} lingkaran|Skor terbaik|Rute {n}|Menyelam!|Lebih dalam|Jangan terlalu dalam|Terlalu cepat dilepas|Terlambat dilepas"
    ],
    "zh-TW": [
      "海豚逐浪|燈塔灣|風車島|月牙海|無盡連環|航程圖|開啟聲音|關閉聲音|怎麼玩|暫停|關閉", "按住下潛　鬆開躍起|按住下潛|鬆開！", "按住畫面或空格下潛，鬆開躍起。潛得越深，跳得越高。|在水下箭頭處鬆開，沿虛線穿環。空中再按可加快落水。|穿夠目標數就過關，全收集得三星。連穿和穿過環心得分更高。|無盡模式漏一環扣一顆心，每連穿八環補一顆。",
      "繼續|重試|下一程|知道了|順利抵達|再試一次|完美穿環|航程結束|新紀錄|得分|最長連環|正中環心|穿環 {n} / {max}|還差 {n} 環|最高分|第 {n} 程|下潛！|再潛深點|潛淺一點|松早了|松晚了"
    ],
    "ru": [
      "Дельфин на волне|Бухта маяка|Остров мельниц|Море полумесяца|Без конца|Карта маршрутов|Включить звук|Выключить звук|Как играть|Пауза|Закрыть", "Зажмите — нырок · Отпустите — прыжок|Зажмите, чтобы нырнуть|Отпусти!",
      "Удерживайте палец на экране или зажмите пробел, чтобы нырнуть. Отпустите для прыжка. Чем глубже нырок, тем выше прыжок.|Отпустите у стрелки под водой и пролетите сквозь кольца по пунктиру. Нажмите снова в воздухе, чтобы быстрее вернуться в воду.|Для прохождения маршрута пролетите сквозь нужное число колец. За все кольца получите три звезды. Проходы подряд и точно по центру дают дополнительные очки.|В бесконечном режиме каждый промах отнимает сердечко. За каждые восемь колец подряд вы вернёте одно сердечко.",
      "Продолжить|Ещё раз|Далее|Понятно|Маршрут пройден!|Ещё раз|Все кольца!|Заплыв окончен|Новый рекорд|Счёт|Лучшая серия|Точно в центр|Кольца {n} / {max}|Не хватило колец · {n}|Лучший результат|Маршрут {n}|Ныряйте!|Ныряйте глубже|Помельче|Отпустили рано|Отпустили поздно"
    ],
    "it": [
      "Delfino sulle onde|Baia del faro|Isola dei mulini|Mare della falce di luna|Infinito|Mappa delle rotte|Attiva audio|Disattiva audio|Come si gioca|Pausa|Chiudi", "Tieni premuto per immergerti · Rilascia per saltare|Tieni premuto per immergerti|Rilascia!",
      "Tieni premuto lo schermo o la barra spaziatrice per immergerti. Rilascia per saltare. Più scendi in profondità, più salti in alto.|Rilascia alla freccia sott’acqua e segui la linea tratteggiata attraverso gli anelli. Premi di nuovo in aria per tornare in acqua più in fretta.|Attraversa il numero richiesto di anelli per finire la tappa. Passa in tutti per ottenere tre stelle. Le serie e i passaggi al centro danno punti extra.|Nella modalità infinita perdi un cuore per ogni anello mancato. Recuperi un cuore ogni otto anelli attraversati di fila.",
      "Riprendi|Riprova|Avanti|Capito|Tappa completata!|Riprova|Tutti gli anelli!|Fine della traversata|Nuovo record|Punti|Serie più lunga|Al centro|Anelli {n} / {max}|Anelli mancanti · {n}|Miglior punteggio|Tappa {n}|Immergiti!|Scendi di più|Scendi di meno|Hai rilasciato presto|Hai rilasciato tardi"
    ]
  };
  const locales = {};
  for (const [lang, rows] of Object.entries(words)) {
    const values = rows.join('|').split('|');
    locales[lang] = Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  }
  const split={
    'zh-CN':['深潜一次，或短跃两次','无尽的双环岔路只取一路。先走水下环，深潜后跃过高环；先走水上环，再短跃一次。'],
    en:['One deep dive or two short leaps','In Endless, choose one path at linked rings. Dive through the lower ring and leap high, or jump twice through the low air rings.'],
    ja:['深く一度、または短く二度','エンドレスの二連分岐は片方だけ。水中の輪から高く跳ぶか、低い輪を二度続けて跳びます。'],
    ko:['깊게 한 번 또는 짧게 두 번','무한 모드의 연결된 고리는 한 길만 선택하세요. 물속 고리에서 높이 뛰거나 낮게 두 번 뛰어요.'],
    fr:['Une plongée ou deux petits sauts','En mode infini, choisissez une voie aux anneaux reliés. Plongez puis sautez haut, ou enchaînez deux petits sauts.'],
    de:['Einmal tief oder zweimal kurz','Wähle im Endlosmodus bei verbundenen Ringen einen Weg. Tauche ab und spring hoch oder spring zweimal flach.'],
    es:['Una inmersión o dos saltos','En Infinito, elige una ruta entre los aros unidos. Bucea y salta alto o da dos saltos bajos.'],
    'pt-BR':['Um mergulho ou dois saltos','No infinito, escolha uma rota nos aros ligados. Mergulhe e salte alto ou dê dois saltos baixos.'],
    vi:['Lặn sâu hoặc nhảy ngắn hai lần','Ở chế độ vô tận, chọn một đường tại các vòng nối nhau. Lặn rồi nhảy cao hoặc nhảy thấp hai lần.'],
    tr:['Tek dalış veya iki kısa sıçrayış','Sonsuz modda bağlı halkalarda bir yol seç. Dalıp yükseğe sıçra ya da iki kısa sıçrayış yap.'],
    id:['Sekali menyelam atau dua lompatan','Di mode tanpa akhir pilih satu jalur di cincin terhubung. Menyelam lalu melompat tinggi atau melompat rendah dua kali.'],
    'zh-TW':['深潛一次，或短躍兩次','無盡的雙環岔路只取一路。先走水下環，深潛後躍過高環；先走水上環，再短躍一次。'],
    ru:['Нырок или два прыжка','В бесконечном режиме выбирайте один путь у связанных колец. Нырните и прыгните высоко или сделайте два низких прыжка.'],
    it:['Un tuffo o due salti brevi','In modalità infinita scegli un percorso agli anelli collegati. Tuffati e salta in alto oppure fai due salti bassi.']
  };
  for(const [lang,row] of Object.entries(split))[locales[lang].split,locales[lang].splitHelp]=row;
  BooplandI18n.register('dolphin-bay',locales);
})();
