(() => {
  'use strict';
  const keys = 'pageTitle|name|settings|help|pause|restart|gameName|score|points|best|canvas|scene|firstHint|note|controls|inputHint|bonusHint|ready|charging|soundOn|soundOff|chapter0|chapter1|chapter2|chapter3|perfect|combo|land0|land1|land2|land3|tryMore|helpEyebrow|helpTitle|help1Title|help1|help2Title|help2|help3Title|help3|helpAction|keys|pauseEyebrow|pauseTitle|pauseBody|resume|restEyebrow|recordEyebrow|overTitle|result|bestResult|overBody|again|overFoot'.split('|');
  const rows = {
    'zh-CN': [
      '云间来信 · 跳一跳 · Boopland','云间来信','游戏设置','玩法说明','暂停','重新开始','云间来信跳跃游戏','本次旅程','分','最远足迹',
      '跳一跳游戏区：按住空格或触摸蓄力，松开跳跃。','雾隐之森','蹲得越低，跳得越远','每一个小小的勇敢，都有风接住。','起跳操作','鼠标 / 触屏 / 空格','落在花心，收获额外分数',
      '按住蓄力 · 松开起跳','松开，乘风起跳','开启音效','关闭音效','第一章 · 风起的地方','第二章 · 路过一场花开','第三章 · 追着晚风走','第四章 · 云那边的家','正中花心 +{points}','花心连跳 ×{combo} +{points}',
      '轻轻落下，刚刚好','又靠近云一点','风记得你的脚步','下一座岛，见','再多蓄一点力，就能出发','写给第一次出发的你','跟着风，跳一跳','01 按住蓄力','按住画面、按钮或空格。时间越长，跳得越远。','02 松开起跳',
      '小夏会朝花心发光的岛跳。近岛浅蹲就松手，远岛等她蹲得更低。','03 寻找花心','落岛 +1 分，花心 +2 分；连续命中花心，最多每跳 +5 分。','知道了，出发','R 重开 · P 暂停 · Esc 关闭或暂停','让风也歇一会儿','在云边，休息一下','旅途已暂停，回来时接着跳。','继续旅程','慢一点，也没关系',
      '新的足迹，已经被风收藏','风会带你再出发','旅程得分 · 跨过 {steps} 座小岛','最远足迹 {best} 分','休息一下，再去看看云那边吧。','再走一段','旅途的意义，藏在每一次出发里。'
    ],
    en: [
      'Cloud Letters · Jump · Boopland','Cloud Letters','Game settings','How to play','Pause','Restart','Cloud Letters jumping game','Journey','pts','Best',
      'Jumping game: hold Space or touch to charge, release to jump.','Misty woods','The lower she crouches, the farther she jumps','Let the breeze carry your little courage.','Jump controls','Mouse / touch / Space','Land on the flower for bonus points',
      'Hold to charge · release to jump','Release and catch the breeze','Enable sound','Mute sound','Chapter 1 · A gentle breeze','Chapter 2 · Flowers along the way','Chapter 3 · Chasing the sunset','Chapter 4 · A home in the clouds','Flower landing +{points}','Flower streak ×{combo} +{points}',
      'A lovely soft landing','A little closer to the clouds','The wind remembers your steps','See you on the next island','Hold a little longer to reach the next island','For your first little adventure','Follow the breeze','01 Hold to charge','Hold the scene, button, or Space. Hold longer to jump farther.','02 Release to jump',
      'She jumps toward the glowing flower. Judge the gap and release when her crouch feels right.','03 Aim for the flower','A landing earns 1 point, a flower 2. Consecutive flowers earn up to 5 per jump.','Let’s go','R restart · P pause · Esc close or pause','Let the breeze rest too','A moment in the clouds','Your journey is paused. Continue when you are ready.','Continue journey','Taking your time is fine',
      'The wind has kept your new record','The breeze will bring you back','Journey score · {steps} islands crossed','Best journey: {best} points','Take a breath, then explore beyond the clouds.','One more journey','Every new beginning is part of the adventure.'
    ],
    ja: [
      '雲からの手紙 · ジャンプ · Boopland','雲からの手紙','ゲーム設定','遊び方','一時停止','やり直す','雲からの手紙 ジャンプゲーム','今回の旅','点','最高記録',
      'スペースキーか画面を長押しして力をため、離してジャンプ。','霧の森','深くしゃがむほど遠くへ跳べます','小さな勇気を、風が受け止める。','ジャンプ操作','マウス / タッチ / スペース','花の中心で追加得点',
      '長押しでためる · 離して跳ぶ','離して、風に乗ろう','音をオン','音をオフ','第1章 · 風の生まれる場所','第2章 · 花咲く道','第3章 · 夕風を追って','第4章 · 雲の向こうの家','花の中心 +{points}','花の連続着地 ×{combo} +{points}',
      'ふわり、ぴったり着地','雲へもう少し','風は足跡を覚えている','次の島で会おう','もう少し長く押してみよう','初めて旅立つあなたへ','風に乗って跳ぼう','01 長押しでためる','画面、ボタン、スペースキーを長押し。長いほど遠くへ跳べます。','02 離してジャンプ',
      '光る花のある島へ跳びます。島までの距離としゃがみ具合を見て、指を離しましょう。','03 花の中心を狙う','着地で1点、花の中心で2点。連続成功なら1回につき最大5点。','さあ、出発','R やり直し · P 停止 · Esc 閉じる/停止','風もちょっとひと休み','雲のそばで、ひと休み','旅を一時停止しました。準備ができたら続きを。','旅を続ける','ゆっくりでも大丈夫',
      '新しい記録を風が覚えてくれた','風はまた背中を押してくれる','旅の得点 · {steps}個の島を越えた','最高記録 {best}点','ひと息ついたら、雲の向こうを見に行こう。','もう一度、旅へ','旅は、何度始めてもいい。'
    ],
    ko: [
      '구름 편지 · 점프 · Boopland','구름 편지','게임 설정','게임 방법','일시 정지','다시 시작','구름 편지 점프 게임','이번 여정','점','최고 기록',
      '스페이스 키나 화면을 길게 눌러 힘을 모으고 놓아서 점프하세요.','안개 숲','깊이 웅크릴수록 더 멀리 뛰어요','작은 용기를 바람이 받아 줄 거예요.','점프 조작','마우스 / 터치 / 스페이스','꽃의 중심에 착지하면 보너스',
      '눌러 힘 모으기 · 놓아 점프','놓아서 바람을 타요','소리 켜기','소리 끄기','1장 · 바람이 시작되는 곳','2장 · 꽃이 피는 길','3장 · 저녁 바람을 따라','4장 · 구름 너머의 집','꽃 중심 착지 +{points}','연속 꽃 착지 ×{combo} +{points}',
      '사뿐하게, 딱 맞게','구름에 한 걸음 더','바람이 발걸음을 기억해요','다음 섬에서 만나요','조금 더 길게 눌러 보세요','처음 떠나는 당신에게','바람을 따라 점프','01 길게 눌러 힘 모으기','화면, 버튼 또는 스페이스를 누르세요. 오래 누를수록 멀리 뛰어요.','02 놓아서 점프',
      '꽃이 빛나는 섬으로 뛰어요. 섬 사이의 거리와 앉은 자세를 보고 손을 떼세요.','03 꽃 중심을 노리기','착지는 1점, 꽃 중심은 2점. 연속 성공하면 한 번에 최대 5점이에요.','이제 출발','R 다시 시작 · P 정지 · Esc 닫기/정지','바람도 쉬어 가요','구름 곁에서 잠깐 쉬어요','여행을 멈췄어요. 준비가 되면 계속하세요.','여행 계속하기','천천히 가도 괜찮아요',
      '바람이 새 기록을 간직했어요','바람이 다시 데려다줄 거예요','여정 점수 · 섬 {steps}개 통과','최고 기록 {best}점','숨을 고르고 구름 너머를 다시 둘러봐요.','한 번 더 여행','새로운 출발도 여행의 일부예요.'
    ],
    fr: [
      'Lettres des nuages · Sauts · Boopland','Lettres des nuages','Réglages','Comment jouer','Pause','Recommencer','Jeu de sauts dans les nuages','Voyage','pts','Record',
      'Maintenez Espace ou le doigt pour charger, puis relâchez pour sauter.','Bois brumeux','Plus elle se baisse, plus elle saute loin','Laissez la brise porter votre courage.','Commandes de saut','Souris / tactile / Espace','Visez la fleur pour des points bonus',
      'Maintenez · relâchez pour sauter','Relâchez et suivez la brise','Activer le son','Couper le son','Chapitre 1 · Une douce brise','Chapitre 2 · Le chemin fleuri','Chapitre 3 · Au vent du soir','Chapitre 4 · Un toit dans les nuages','Sur la fleur +{points}','Série de fleurs ×{combo} +{points}',
      'Tout en douceur','Plus près des nuages','Le vent se souvient de vos pas','À la prochaine île','Maintenez un peu plus longtemps','Pour votre premier voyage','Suivez la brise','01 Maintenez pour charger','Maintenez la scène, le bouton ou Espace. Plus longtemps, plus loin.','02 Relâchez pour sauter',
      'Elle saute vers la fleur lumineuse. Observez la distance et sa posture pour choisir quand relâcher.','03 Visez la fleur','Une île vaut 1 point, une fleur 2. Les fleurs consécutives rapportent jusqu’à 5 points.','C’est parti','R recommencer · P pause · Esc fermer/pause','La brise aussi se repose','Une pause dans les nuages','Le voyage est en pause. Reprenez quand vous voulez.','Reprendre le voyage','Prenez votre temps',
      'Le vent a gardé votre nouveau record','La brise vous ramènera','Score du voyage · {steps} îles franchies','Meilleur voyage : {best} points','Un peu de repos, puis repartez au-delà des nuages.','Encore un voyage','Chaque départ fait partie de l’aventure.'
    ],
    de: [
      'Wolkenpost · Hüpfspiel · Boopland','Wolkenpost','Einstellungen','Spielanleitung','Pause','Neustart','Wolkenpost Hüpfspiel','Reise','Pkt.','Rekord',
      'Leertaste oder Bildschirm gedrückt halten, zum Springen loslassen.','Nebelwald','Je tiefer sie in die Hocke geht, desto weiter springt sie','Lass die Brise deinen Mut tragen.','Sprungsteuerung','Maus / Touch / Leertaste','Blumenmitte treffen für Extrapunkte',
      'Halten · zum Springen loslassen','Loslassen und dem Wind folgen','Ton einschalten','Ton ausschalten','Kapitel 1 · Eine sanfte Brise','Kapitel 2 · Der Blumenweg','Kapitel 3 · Mit dem Abendwind','Kapitel 4 · Zuhause in den Wolken','Blume getroffen +{points}','Blumenserie ×{combo} +{points}',
      'Ganz sanft gelandet','Den Wolken etwas näher','Der Wind kennt deine Schritte','Bis zur nächsten Insel','Halte etwas länger gedrückt','Für deine erste kleine Reise','Folge der Brise','01 Gedrückt halten','Halte die Szene, die Taste oder die Leertaste gedrückt. Länger heißt weiter.','02 Zum Springen loslassen',
      'Sie springt zur leuchtenden Blume. Achte auf den Abstand und ihre Haltung, bevor du loslässt.','03 Die Blume treffen','Eine Landung gibt 1 Punkt, eine Blume 2. Blumenserien geben bis zu 5 Punkte pro Sprung.','Los geht’s','R Neustart · P Pause · Esc schließen/Pause','Auch der Wind macht Pause','Eine Pause in den Wolken','Die Reise wartet auf dich. Spiele weiter, wenn du bereit bist.','Reise fortsetzen','Lass dir ruhig Zeit',
      'Der Wind bewahrt deinen neuen Rekord','Die Brise bringt dich zurück','Reisepunkte · {steps} Inseln geschafft','Beste Reise: {best} Punkte','Atme durch und erkunde dann die Welt hinter den Wolken.','Noch eine Reise','Jeder neue Anfang gehört zum Abenteuer.'
    ],
    es: [
      'Cartas de las nubes · Saltos · Boopland','Cartas de las nubes','Ajustes','Cómo jugar','Pausa','Reiniciar','Juego de saltos entre nubes','Viaje','pts','Récord',
      'Mantén Espacio o toca para cargar; suelta para saltar.','Bosque de niebla','Cuanto más se agache, más lejos saltará','Deja que la brisa lleve tu valor.','Controles de salto','Ratón / toque / Espacio','Cae en la flor para ganar más puntos',
      'Mantén · suelta para saltar','Suelta y sigue la brisa','Activar sonido','Silenciar','Capítulo 1 · Una suave brisa','Capítulo 2 · Camino de flores','Capítulo 3 · Tras el viento','Capítulo 4 · Un hogar en las nubes','En la flor +{points}','Racha de flores ×{combo} +{points}',
      'Un aterrizaje suave','Un poco más cerca de las nubes','El viento recuerda tus pasos','Nos vemos en la próxima isla','Mantén un poco más para llegar','Para tu primera aventura','Sigue la brisa','01 Mantén para cargar','Mantén la escena, el botón o Espacio. Cuanto más tiempo, más lejos.','02 Suelta para saltar',
      'Saltará hacia la flor iluminada. Fíjate en la distancia y en su postura para decidir cuándo soltar.','03 Apunta a la flor','Aterrizar da 1 punto; la flor, 2. Las flores seguidas dan hasta 5 puntos por salto.','Vamos allá','R reiniciar · P pausa · Esc cerrar/pausa','La brisa también descansa','Una pausa entre nubes','El viaje está en pausa. Sigue cuando estés listo.','Continuar viaje','Puedes tomarte tu tiempo',
      'El viento guarda tu nuevo récord','La brisa te traerá de vuelta','Puntos del viaje · {steps} islas cruzadas','Mejor viaje: {best} puntos','Respira y vuelve a explorar más allá de las nubes.','Otro viaje','Cada nuevo comienzo forma parte de la aventura.'
    ],
    'pt-BR': [
      'Cartas das nuvens · Saltos · Boopland','Cartas das nuvens','Configurações','Como jogar','Pausar','Recomeçar','Jogo de saltos nas nuvens','Viagem','pts','Recorde',
      'Segure Espaço ou toque para carregar; solte para pular.','Bosque de névoa','Quanto mais ela se agacha, mais longe pula','Deixe a brisa carregar sua coragem.','Controles de salto','Mouse / toque / Espaço','Pouse na flor para ganhar pontos extras',
      'Segure · solte para pular','Solte e siga a brisa','Ativar som','Silenciar','Capítulo 1 · Uma brisa suave','Capítulo 2 · Caminho de flores','Capítulo 3 · Seguindo o vento','Capítulo 4 · Um lar nas nuvens','Na flor +{points}','Sequência de flores ×{combo} +{points}',
      'Um pouso bem suave','Um pouco mais perto das nuvens','O vento lembra seus passos','Até a próxima ilha','Segure um pouco mais para chegar','Para sua primeira aventura','Siga a brisa','01 Segure para carregar','Segure a cena, o botão ou Espaço. Quanto mais tempo, mais longe.','02 Solte para pular',
      'Ela pula em direção à flor iluminada. Observe a distância e a postura dela para decidir quando soltar.','03 Mire na flor','Pousar vale 1 ponto; a flor, 2. Flores seguidas rendem até 5 pontos por salto.','Vamos lá','R recomeçar · P pausar · Esc fechar/pausar','A brisa também descansa','Uma pausa nas nuvens','A viagem está pausada. Continue quando quiser.','Continuar viagem','Tudo bem ir devagar',
      'O vento guardou seu novo recorde','A brisa vai trazer você de volta','Pontos da viagem · {steps} ilhas cruzadas','Melhor viagem: {best} pontos','Respire e volte a explorar além das nuvens.','Mais uma viagem','Cada novo começo faz parte da aventura.'
    ],
    "vi": [
      "Thư từ mây · Nhảy lên · Boopland", "Thư từ mây", "Thiết lập trò chơi", "Cách chơi", "Tạm dừng", "Chơi lại", "Trò chơi nhảy Thư từ mây",
      "Hành trình", "điểm", "Kỷ lục", "Trò chơi nhảy: giữ Space hoặc chạm để tải, thả để nhảy.", "Rừng mù mịt", "Càng xuống thấp, cô ấy càng nhảy xa", "Để gió mang theo lòng dũng cảm nhỏ bé của con.",
      "Điều khiển nhảy", "Chuột / chạm / khoảng trống", "Đổ bộ lên hoa để nhận điểm thưởng", "Chờ để sạc · thả để nhảy", "Thả ra và bắt lấy gió", "Bật âm",
      "Tắt âm", "Chương 1 · Một cơn gió nhẹ nhàng", "Chương 2 · Hoa trên đường", "Chương 3 · Đuổi theo mặt trời lặn", "Chương 4 · Một ngôi nhà trên mây",
      "Hoa hạ cánh +{points}", "Vạch hoa ×{combo} +{points}", "Một chuyến hạ cánh mềm mại", "Gần mây một chút", "Gió nhớ bước chân của anh", "Gặp lại anh trên đảo kế tiếp",
      "Chờ thêm chút nữa để đến đảo kế tiếp", "Cho cuộc phiêu lưu đầu tiên của con", "Theo gió", "01 Chờ để sạc", "Nhấn nút Scene, nút Space. Giữ lâu hơn để nhảy xa hơn.",
      "02 Thả ra nhảy", "Cô nhảy tới gần hoa nở rực. Đánh giá khoảng cách và thả khi cô ấy cảm thấy đúng.", "03 Đánh hoa đi", "Một lần hạ cánh có 1 điểm, một bông hoa có 2 điểm. Hoa liên tiếp kiếm được đến 5 cho mỗi lần nhảy.",
      "Đi thôi", "R khởi động lại · Dừng lại · Esc đóng hoặc tạm dừng", "Để gió nghỉ ngơi", "Một khoảnh khắc giữa mây", "Chuyến đi của anh đã tạm dừng. Tiếp tục khi anh sẵn sàng.",
      "Tiếp tục hành trình", "Cứ tự nhiên mà làm đi", "Gió đã giữ được kỷ lục mới của anh", "Gió sẽ mang anh trở lại", "Điểm của hành trình · {steps} hòn đảo đã vượt qua",
      "Chuyến đi tốt nhất: {best} điểm", "Hít thở một hơi, rồi khám phá bên ngoài đám mây.", "Một chuyến đi nữa", "Mỗi lần bắt đầu mới là một phần của cuộc phiêu lưu."
    ],
    "tr": [
      "Bulut mektupları · Zıpla · Boopland", "Bulut mektupları", "Oyun ayarları", "Nasıl oynanır", "Duraklat", "Baştan", "Bulut mektupları zıplama oyunu", "Yolculuk",
      "nokta", "Rekor", "Jumping game: Space tuşunu tutarak veya yüklemek için dokun, zıplamak için bırak.", "Sisli ormanlar", "Ne kadar aşağıya eğilirse, o kadar ileri atlayabilir",
      "Rüzgarın küçük cesaretini taşımasına izin ver.", "Atlama kontrolleri", "Fare / Dokun / Uzay", "Bonus puanlar için çiçek üzerine in", "Şarj için bekle · Zıplamak için bırak",
      "# Bırak ve rüzgarı yakala #", "Sesi aç", "Sesi kapat", "Bölüm 1 · # Bir hafif rüzgar #", "Bölüm 2 · Yolda çiçekler", "Bölüm 3 · Gün batımına koşuyorum",
      "Bölüm 4 · Bulutlarda bir ev", "Çiçekler düştü +{points}", "Çiçek çizgisi ×{combo} +{points}", "Güzel bir yumuşak iniş", "Bulutlara biraz daha yaklaş",
      "Rüzgar adımlarınızı hatırlar", "Bir sonraki adada görüşürüz", "Bir sonraki adaya ulaşmak için biraz daha bekleyin", "İlk küçük macerası için", "Rüzgarı takip et",
      "01 yüklemeye bekleyin", "Sahne, düğme veya boşluk tuşunu tut. Daha uzun tut, daha uzaklara atlayacaksın.", "Zıplamak için 02'yi bırak", "Parlayan çiçeklere doğru atlıyor. Boşluğu değerlendir ve eğilmesi doğru olduğunda bırak.",
      "03 çiçek için hedef", "Bir yere inmek 1 puan, çiçek 2 puan. Sırasıyla çiçekler atlama başına 5'e kadar kazanır.", "Hadi gidelim", "R yeniden başlat · P durdur · Esc kapatmak veya durdurmak için",
      "Rüzgara da dinlenme izin ver", "Bulutlarda bir an", "Yolculuğunuz durduruldu. Hazır olduğunda devam et.", "Yolculuğumuzu sürdürüyoruz", "Zamanını al, iyidir",
      "Rüzgar yeni rekorunu tuttu", "Rüzgar seni geri getirecek", "Yolculuk puanı · {steps} adayı geçtim", "En iyi yolculuk: {best} puan", "Bir nefes al, sonra bulutların ötesindekileri keşfet.",
      "Bir yolculuk daha", "Her yeni başlangıç maceranın bir parçası."
    ],
    "id": [
      "Surat dari Awan · Lompat · Boopland", "Surat dari Awan", "Pengaturan permainan", "Cara bermain", "Jeda", "Ulang", "Permainan lompat Surat dari Awan", "Perjalanan",
      "dpi", "Terbaik", "Permainan melompat: tahan Space atau sentuh untuk mengisi, lepaskan untuk melompat.", "Hutan kabut", "Semakin rendah dia berbaring, semakin jauh dia melompat",
      "Biarkan angin membawa keberanian kecilmu.", "Kontrol lompatan", "Tetikus / sentuh / ruang", "Mendarat di bunga untuk poin bonus", "Tahan untuk mengisi daya · lepaskan untuk melompat",
      "Lepaskan dan menangkap angin", "Aktifkan suara", "Matikan suara", "Bab 1 · Sebuah angin lembut", "Bab 2 · Bunga-bunga di sepanjang jalan", "Bab 3 · Memburu matahari terbenam",
      "Bab 4 · Rumah di awan", "Flower landing +{points}", "Bunga garis ×{combo} +{points}", "Pendaratan lembut yang indah", "Sedikit lebih dekat dengan awan",
      "Angin mengingat langkahmu", "Sampai jumpa di pulau berikutnya", "Tahan sedikit lebih lama untuk mencapai pulau berikutnya", "Untuk petualangan kecil pertamamu",
      "Ikuti angin", "01 Tahan untuk mengisi daya", "Tahan scene, tombol, atau space. Tahan lebih lama untuk melompat lebih jauh.", "02 Lepaskan untuk melompat",
      "Dia melompat ke bunga yang bersinar. Periksa celah dan lepaskan saat dia merasa benar.", "03 bertujuan untuk bunga", "Pendaratan mendapatkan 1 poin, bunga 2. Bunga berturut-turut mendapatkan hingga 5 per lompatan.",
      "Ayo pergi", "R restart · Berhenti · Esc tutup atau jeda", "Biarkan angin beristirahat juga", "Sebuah saat di awan", "Perjalananmu terhenti. Teruskan ketika kau siap.",
      "Teruskan perjalanan", "Menggunakan waktu Anda baik-baik saja", "Angin telah menjaga rekor baru Anda", "Angin akan membawamu kembali", "Skor perjalanan · {steps} pulau melewati",
      "Perjalanan terbaik: {best} poin", "Ambil nafas, lalu jelajahi di luar awan.", "Satu perjalanan lagi", "Setiap permulaan baru adalah bagian dari petualangan."
    ],
    "zh-TW": [
      "雲間來信 · 跳一跳 · Boopland", "雲間來信", "遊戲設定", "玩法說明", "暫停", "重新開始", "雲間來信跳躍遊戲", "本次旅程", "分", "最遠足跡", "跳一跳遊戲區：按住空格或觸控蓄力，鬆開跳躍。", "霧隱之森", "蹲得越低，跳得越遠", "每一個小小的勇敢，都有風接住。",
      "起跳操作", "滑鼠 / 觸屏 / 空格", "落在花心，收穫額外分數", "按住蓄力 · 鬆開起跳", "鬆開，乘風起跳", "開啟音效", "關閉音效", "第一章 · 風起的地方", "第二章 · 路過一場花開", "第三章 · 追著晚風走", "第四章 · 雲那邊的家", "正中花心 +{points}",
      "花心連跳 ×{combo} +{points}", "輕輕落下，剛剛好", "又靠近雲一點", "風記得你的腳步", "下一座島，見", "再多蓄一點力，就能出發", "寫給第一次出發的你", "跟著風，跳一跳", "01 按住蓄力", "按住畫面、按鈕或空格。時間越長，跳得越遠。", "02 鬆開起跳",
      "小夏會朝花心發光的島跳。近島淺蹲就鬆手，遠島等她蹲得更低。", "03 尋找花心", "落島 +1 分，花心 +2 分；連續命中花心，最多每跳 +5 分。", "知道了，出發", "R 重開 · P 暫停 · Esc 關閉或暫停", "讓風也歇一會兒", "在雲邊，休息一下", "旅途已暫停，回來時接著跳。",
      "繼續旅程", "慢一點，也沒關係", "新的足跡，已經被風收藏", "風會帶你再出發", "旅程得分 · 跨過 {steps} 座小島", "最遠足跡 {best} 分", "休息一下，再去看看雲那邊吧。", "再走一段", "旅途的意義，藏在每一次出發裡。"
    ],
    "ru": [
      "Письма с облаков · Прыжок · Boopland", "Письма с облаков", "Настройки игры", "Как играть", "Пауза", "Заново", "Прыгалка «Письма с облаков»", "Путь", "пунктов",
      "Рекорд", "Скача игра: держите космос или касание для того чтобы заряжать, отпускать для того чтобы прыгать.", "Мистичный лес", "Чем ниже она приседает, тем дальше она прыгает",
      "Пусть ветер принесет тебе немного мужества.", "Управление прыжками", "Мышь / касание / пробел", "Земля на цветок для бонусных очков", "Задержка в зарядке · освобождение, чтобы прыгать",
      "Отпусти и пойми ветер", "Включить звук", "Выключить звук", "Глава 1 · Нежный ветер", "Глава 2 · Цветы на пути", "Глава 3 · В погоне за закатами", "Глава 4 · Дом в облаках",
      "Цветочная посадка +{points}", "Цветочный пробел ×{combo} +{points}", "Прекрасная мягкая посадка", "Немного ближе к облакам", "Ветер помнит твои шаги",
      "Увидимся на следующем острове", "Держите немного дольше, чтобы добраться до следующего острова", "Для вашего первого маленького приключения", "Следуй за ветром",
      "01 Задержка для зарядки", "Удерживайте сцену, кнопку или пробел. Держите дольше, чтобы прыгать дальше.", "02 Отпустите, чтобы прыгать", "Она прыгает к светящемуся цветку. Судите о разрыве и отпустите, когда ее приседания чувствуют себя правильно.",
      "03 Цель для цветка", "За посадку дается 1 очко, за цветок - 2. Последовательные цветы зарабатывают до 5 за прыжок.", "Пойдём", "R перезапуск · Пауза P · Esc закрыть или приостановить",
      "Пусть и ветер отдыхает", "Момент в облаках", "Ваше путешествие приостановлено. Продолжайте, когда будете готовы.", "Продолжить поездку", "Не торопитесь",
      "Ветер сохранил твой новый рекорд", "Ветер вернёт тебя обратно", "Счёт в путешествии · {steps} острова пересечены", "Лучшее путешествие: {best} очка",
      "Вдохните и исследуйте за пределами облаков.", "Еще одно путешествие", "Каждое новое начало является частью приключения."
    ],
    "it": [
      "Posta dalle nuvole · Salta · Boopland", "Posta dalle nuvole", "Impostazioni di gioco", "Come si gioca", "Pausa", "Riavvia", "Nuvola Lettere saltando gioco",
      "Viaggio", "Minuti", "Record", "Gioco di salto: tenere premuto lo spazio o toccare per caricare, rilasciare per saltare.", "Nebbioso bosco di neve",
      "Più si accovaccia in basso, più salta lontano", "Lascia che la brezza porti il tuo piccolo coraggio.", "Controlli di salto", "Mouse / touch / spazio",
      "Atterrare sul fiore per punti bonus", "Tenere per caricare · Rilasciare per saltare", "Libera e cattura la brezza", "Attiva audio", "Disattiva audio",
      "Capitolo 1 · Una dolce brezza", "Capitolo 2 · Fiori lungo la strada", "Capitolo 3 · Inseguendo il tramonto", "Capitolo 4 · Una casa tra le nuvole",
      "Sbarco di fiori +{points}", "Striscia di fiori ×{combo} +{points}", "Un delizioso atterraggio morbido", "Un po' più vicino alle nuvole", "Il vento ricorda i tuoi passi",
      "Ci vediamo sulla prossima isola", "Tenere un po 'più a lungo per raggiungere la prossima isola", "Per la tua prima piccola avventura", "Segui la brezza",
      "01 Tenere premuto per caricare", "Tenere premuto il pulsante scena, pulsante o Spazio. Tenere premuto più a lungo per saltare più lontano.", "02 Rilasciare per saltare",
      "Salta verso il fiore incandescente. Giudica il divario e rilascia quando il suo accovacciamento si sente giusto.", "03 Mirare al fiore", "Un atterraggio guadagna 1 punto, un fiore 2. I fiori consecutivi guadagnano fino a 5 per salto.",
      "Andiamo", "R riavvia · P pausa · Esc chiudere o mettere in pausa", "Lascia che la brezza riposi anche", "Un momento tra le nuvole", "Il tuo viaggio è in pausa. Continua quando sei pronto.",
      "Continua il viaggio", "Prendersi il tuo tempo va bene", "Il vento ha conservato il tuo nuovo record", "La brezza ti riporterà indietro", "Punteggio del viaggio · {steps} isole attraversate",
      "Miglior viaggio: {best} punti", "Prendi un respiro profondo, poi esplora oltre le nuvole.", "Un altro viaggio", "Ogni nuovo inizio è parte dell’avventura."
    ]
  };
  const postKeys='book|classic|tour|tourRules|round|badges|letter0|letter1|letter2|letter3|letter4|letter5|note0|note1|note2|note3|note4|note5|reply0|reply1|reply2|reply3|reply4|reply5|send|replace|delivered|champ|review|train|prev|next|trace|short|long|between|bull|safe|aim|fork|windRules|cloudRules|tail|head|calm|gust|lock|spring|rain|shelter|stampWin|local'.split('|');
  const letters={
    'zh-CN': [
      '邮路簿|经典漫游|邮路巡回赛|每站二选一，连送三封。连击跨站保留，失足从首站重来。|第 {n} 站 · 选一封信|✓ 送达　✿ 花心达标　✉ 集齐远岛邮戳',
      '给阿婆的种子|屋顶风筝|雨里的灯|小小气象员|归航的白帆|最后一盏星',
      '阿婆，花籽藏在信封折角里。明年替我留一朵吧。|弟弟，屋顶的风筝断了尾巴。我把红丝带寄给你。|守灯人，雨要来了。请把灯芯再挑高一点。|小雨，今天的云很重。你的玻璃瓶接了多少雨？|船长，看见云缝里的白光了吗？那是我在挥手。|妈妈，别等到天亮。点上窗边的星灯，我就找得到家。',
      '阿婆回信「第一朵已经夹在你的书里了。」|弟弟回信「抬头！红尾巴正在给你画圈。」|灯塔回信「雾再厚，船也认得这点暖黄。」|小雨回信「半瓶雨水，还有半瓶的云。」|船长回信「收到了。白帆转向，今晚靠岸。」|妈妈回信「灯亮着，汤还热，门没有锁。」',
      '带信出发|替换进度并出发|信已送达|三站完赛|影子回看|练这一跳|上一跳|下一跳|虚线是原轨迹，训练不计分。|跳短了，再蹲低一点|跳远了，早一点松手|落在两云之间了|正中花心|稳稳落岛',
      '信封下的影子到花心时松手|近伞避下阵风，远岛盖戳 +3|按下锁风。顺风多飞，逆风少飞。变风时可等风向转好。|从橙色弹云跳得更远，从蓝色雨云跳得更近。|顺风|逆风|无风|变风|等风转向，按下锁风|弹云 ↑|雨云 ↓|伞下|邮戳到手 +{points}|存储不可用，仅本次有效'
    ],
    en: [
      'Mail routes|Classic|Postal tour|Pick one of two letters at each stop. Keep your streak across three deliveries. A fall restarts the tour.|Stop {n} · Pick a letter|✓ Delivered　✿ Flower goal　✉ All far stamps',
      'Seeds for Gran|Rooftop kite|Rain light|Rain catcher|White sails|Last starlight',
      'Gran, there are seeds in the fold. Save me a flower next spring.|Little brother, I sent a red ribbon to mend the tail of your kite.|Keeper, rain is coming. Please turn up the light.|How heavy are clouds today? How much rain is in your jar?|Captain, see that flash between the clouds? That’s me waving.|Mum, leave the star lamp in the window. I’ll find my way.',
      'Gran wrote back. “The first bloom is tucked inside your book.”|“Look up! My kite is drawing red circles for you.”|“Even in fog the boats know that warm yellow glow.”|“Half a jar of rain and half a jar of cloud.”|“Signal received. We dock tonight.”|“Light on, soup warm, door unlocked.”',
      'Take this letter|Replace progress and go|Delivered|Tour complete|Shadow replay|Practise jump|Previous jump|Next jump|Dashes show the old path. Practice is unranked.|Too short. Hold longer.|Too far. Release sooner.|Between the clouds|On the flower|Safe landing',
      'Release when the letter’s shadow reaches the flower|Near umbrella blocks the next wind. Far stamp +3.|Press to lock the wind. A tailwind carries you farther, a headwind cuts range. Wait for gusts to turn.|Jump farther from orange spring clouds and shorter from blue rain clouds.|Tailwind|Headwind|Calm|Gusts|Wait for the wind, press to lock|Spring ↑|Rain ↓|Shelter|Stamp collected +{points}|Storage unavailable. This session only.'
    ],
    ja: [
      '郵便帳|自由な旅|配達ツアー|各駅で二通から一通を選び、三通続けて届けます。連続記録は引き継ぎ、落ちると最初の駅から。|第{n}駅 · 手紙を選ぶ|✓ 配達　✿ 花の目標　✉ 遠い島の全切手',
      '祖母へ種を|屋根の凧|雨の灯台|雨の観測|白い帆|星の明かり',
      'おばあちゃん、折り目に種を入れたよ。春に一輪とっておいてね。|弟へ。凧のしっぽを直す赤いリボンを送るよ。|灯台守さん、雨が来ます。明かりを強めてください。|雲が重そうだね。瓶にどれだけ雨がたまった？|船長、雲の間で光ったのは私の合図です。|母さん、窓辺に星のランプを。迷わず帰れるから。',
      '「最初の花はあなたの本に挟んだよ」|「上を見て！ 赤いしっぽが輪を描いてる」|「霧の中でも船にはこの黄色い光が分かるよ」|「半分は雨、半分は雲だよ」|「合図を確認。今夜入港します」|「灯りをつけたよ。温かいスープもあるよ」',
      '届けに行く|進行を上書きして出発|配達完了|三駅を完走|影の再生|この跳躍を練習|前の跳躍|次の跳躍|点線は前の軌道。練習は記録されません。|短すぎます。長めに押そう|飛びすぎ。早めに離そう|雲の間に落ちました|花の真ん中|着地成功',
      '封筒の影が花に重なったら離そう|近い傘は次の風を防ぎ、遠い島の切手は +3|押すと風が固定。追い風で遠くへ、向かい風で近くへ。風向きが変わるのを待てます。|橙のばね雲からは遠くへ、青い雨雲からは近くへ跳びます。|追い風|向かい風|無風|変風|風を待って押すと固定|ばね雲 ↑|雨雲 ↓|傘の下|切手獲得 +{points}|保存不可。今回のみ有効です。'
    ],
    ko: [
      '우편 수첩|자유 여행|배달 순회전|각 역에서 두 통 중 하나를 골라 세 통을 연달아 배달하세요. 연속 기록은 이어지며 떨어지면 첫 역부터 다시 시작해요.|{n}번째 역 · 편지 선택|✓ 배달　✿ 꽃 목표　✉ 먼 섬 우표 전부',
      '할머니의 씨앗|지붕 위 연|빗속 등대|꼬마 기상관|하얀 돛|별빛 등불',
      '할머니, 봉투 귀퉁이에 씨앗을 넣었어요. 꽃 한 송이 남겨 주세요.|동생아, 연 꼬리를 고칠 빨간 리본을 보낸다.|등대지기님, 비가 와요. 불을 좀 더 밝혀 주세요.|구름이 무거워 보여. 병에 비가 얼마나 모였니?|선장님, 구름 사이로 보이는 빛은 제가 보내는 신호예요.|엄마, 창가에 별빛 등을 켜 주세요. 그걸 보고 돌아갈게요.',
      '“첫 꽃은 네 책 속에 끼워 뒀단다.”|“위를 봐! 빨간 꼬리가 원을 그려!”|“안개 속에서도 배는 이 노란빛을 알아봐요.”|“반은 비, 반은 구름이야.”|“신호 확인. 오늘 밤 입항합니다.”|“불 켜 뒀어. 따뜻한 국도 기다린단다.”',
      '배달 시작|진행 상황을 덮어쓰고 출발|배달 완료|세 역 완주|그림자 보기|이 점프 연습|이전 점프|다음 점프|점선은 이전 경로예요. 연습은 기록에 포함되지 않아요.|짧아요. 더 길게 누르세요|멀어요. 일찍 놓으세요|구름 사이로 떨어졌어요|꽃 한가운데|안전한 착지',
      '편지 그림자가 꽃에 닿으면 놓으세요|가까운 우산은 다음 바람 차단, 먼 섬 우표 +3|누르면 바람이 고정돼요. 뒷바람은 멀리, 맞바람은 가깝게 보내요. 바람이 바뀔 때까지 기다려 보세요.|주황색 탄력 구름에서는 더 멀리, 푸른 비구름에서는 더 짧게 뛰어요.|뒷바람|맞바람|고요|돌풍|바람을 기다렸다 눌러 고정|탄력 ↑|비 ↓|우산|우표 획득 +{points}|저장 불가. 이번에만 유지돼요.'
    ],

    fr: [
      'Courrier|Libre|Tournée|Choisissez une lettre sur deux à chaque étape. Enchaînez trois livraisons en gardant la série. Une chute relance la tournée.|Étape {n} · Choix du courrier|✓ Livraison　✿ Objectif fleurs　✉ Tous les timbres lointains',
      'Pour Mamie|Cerf-volant|Le phare|Le pluviomètre|Voile blanche|L’étoile',
      'Mamie, les graines sont dans le pli. Garde-moi une fleur au printemps.|Petit frère, voici un ruban rouge pour ton cerf-volant.|Gardien, la pluie arrive. Augmentez la lumière du phare.|Quel gros nuage ! Le bocal a recueilli combien de pluie ?|Capitaine, cet éclat entre les nuages est mon salut.|Maman, mets la lampe étoilée à la fenêtre. Je rentrerai grâce à elle.',
      '« La première fleur est dans ton livre. »|« Regarde ! Le ruban rouge fait des ronds dans le ciel. »|« Même dans le brouillard, les bateaux voient ce jaune chaud. »|« Moitié pluie et moitié nuage ! »|« Signal reçu. On arrive ce soir. »|« Lampe allumée, soupe chaude, porte ouverte. »',
      'Livrer|Remplacer la partie et partir|Lettre livrée|Tournée finie|Revoir l’ombre|S’entraîner|Saut précédent|Saut suivant|Pointillés = ancien saut. Entraînement hors classement.|Trop court. Tenez plus longtemps.|Trop loin. Lâchez plus tôt.|Entre deux nuages|En plein cœur|Bien atterri',
      'Lâchez quand l’ombre de la lettre touche la fleur|Parapluie proche pour couper le prochain vent. Timbre lointain +3.|Appuyez pour fixer le vent. De dos il porte, de face il freine. Attendez une rafale favorable.|Depuis un nuage orange, sautez plus loin. Depuis un nuage de pluie bleu, moins loin.|De dos|De face|Calme|Rafales|Attendez le vent et appuyez pour le fixer|Rebond ↑|Pluie ↓|Abri|Timbre +{points}|Stockage indisponible. Session en cours uniquement.'
    ],
    de: [
      'Postbuch|Freier Flug|Posttour|Wähle je Halt einen von zwei Briefen. Liefere drei Briefe in Serie. Die Serie bleibt erhalten, bei einem Sturz beginnt die Tour von vorn.|Halt {n} · Brief wählen|✓ Zugestellt　✿ Blumenziel　✉ Alle Fernmarken',
      'Omas Samen|Der Drachen|Leuchtturm|Regenmesser|Weiße Segel|Sternenlicht',
      'Oma, in der Falte sind Samen. Heb mir eine Blume auf.|Kleiner Bruder, ein rotes Band für deinen Drachen!|Leuchtturmwärter, der Regen kommt. Bitte mehr Licht!|Die Wolken sind schwer. Wie viel Regen ist im Glas?|Kapitän, siehst du das Licht zwischen den Wolken? Ich winke dir.|Mama, stell die Sternlampe ans Fenster. Dann finde ich heim.',
      '„Die erste Blüte liegt in deinem Buch.“|„Schau hoch! Das rote Band malt Kreise.“|„Selbst im Nebel erkennen die Boote das warme Gelb.“|„Halb Regen, halb Wolke.“|„Signal empfangen. Heute Abend legen wir an.“|„Licht an, Suppe warm, Tür offen.“',
      'Brief mitnehmen|Fortschritt ersetzen und starten|Zugestellt|Tour geschafft|Schattenflug|Sprung üben|Voriger Sprung|Nächster Sprung|Gestrichelt ist die alte Flugbahn. Übung ohne Wertung.|Zu kurz. Länger halten.|Zu weit. Früher loslassen.|Zwischen den Wolken|Blütenmitte|Sicher gelandet',
      'Loslassen, wenn der Briefschatten die Blume erreicht|Naher Schirm schützt vor dem nächsten Wind. Ferne Marke +3.|Drücken fixiert den Wind. Rückenwind trägt, Gegenwind bremst. Warte auf günstige Böen.|Orange Federwolken tragen dich weiter, blaue Regenwolken bremsen dich beim Absprung.|Rückenwind|Gegenwind|Windstill|Böen|Wind abwarten und durch Drücken fixieren|Feder ↑|Regen ↓|Schutz|Briefmarke +{points}|Speicher gesperrt. Nur für diese Sitzung.'
    ],
    es: [
      'Correo|Libre|Circuito postal|Elige una de dos cartas en cada parada. Conserva la racha durante tres entregas. Si caes, vuelves al inicio del circuito.|Parada {n} · Elige carta|✓ Entrega　✿ Meta floral　✉ Todos los sellos lejanos',
      'Para la abuela|La cometa|El faro|Pluviómetro|Vela blanca|La estrella',
      'Abuela, hay semillas en el pliegue. Guárdame una flor en primavera.|Hermanito, te mando una cinta roja para la cola de tu cometa.|Farero, se acerca la lluvia. Sube la luz, por favor.|Pesan las nubes. ¿Cuánta lluvia hay en tu frasco?|Capitán, ¿ves la luz entre las nubes? Soy yo saludando.|Mamá, deja la estrella en la ventana para que pueda volver.',
      '«La primera flor está en tu libro».|«¡Mira arriba! La cinta roja dibuja círculos».|«Hasta con niebla ven ese amarillo cálido».|«Mitad lluvia y mitad nube».|«Señal recibida. Atracamos esta noche».|«Luz encendida, sopa caliente, puerta abierta».',
      'Llevar carta|Reemplazar progreso y salir|Carta entregada|Circuito completo|Ver sombra|Practicar|Salto anterior|Salto siguiente|Los trazos muestran el salto anterior. Practicar no puntúa.|Muy corto. Mantén más tiempo.|Muy lejos. Suelta antes.|Entre las nubes|Centro de la flor|Aterrizaje seguro',
      'Suelta cuando la sombra de la carta alcance la flor|El paraguas cercano bloquea el próximo viento. Sello lejano +3.|Pulsa para fijar el viento. A favor te lleva más lejos, en contra te frena. Espera una buena ráfaga.|Desde nubes naranjas saltas más lejos y desde las azules de lluvia, menos.|A favor|En contra|Calma|Ráfagas|Espera y pulsa para fijar el viento|Rebote ↑|Lluvia ↓|Refugio|Sello +{points}|Sin almacenamiento. Solo en esta sesión.'
    ],
    'pt-BR': [
      'Correio|Livre|Circuito postal|Escolha uma de duas cartas por parada. Mantenha a sequência por três entregas. Se cair, o circuito recomeça.|Parada {n} · Escolha uma carta|✓ Entrega　✿ Meta floral　✉ Todos os selos distantes',
      'Para a vovó|A pipa|Farol na chuva|Pluviômetro|Vela branca|A estrela',
      'Vovó, as sementes estão na dobra. Guarde uma flor para mim.|Maninho, mandei uma fita vermelha para a rabiola da pipa.|Faroleiro, vem chuva por aí. Aumente a luz, por favor.|As nuvens estão pesadas. Quanta chuva tem no seu pote?|Capitão, viu o brilho entre as nuvens? Sou eu dando tchau.|Mãe, ponha a estrela na janela para eu achar o caminho.',
      '“A primeira flor está no seu livro.”|“Olhe para cima! A fita faz círculos vermelhos.”|“Mesmo na neblina os barcos veem esse amarelo quente.”|“Metade chuva e metade nuvem.”|“Sinal recebido. Chegamos hoje à noite.”|“Luz acesa, sopa quente, porta aberta.”',
      'Levar carta|Substituir progresso e partir|Carta entregue|Circuito completo|Ver sombra|Treinar pulo|Pulo anterior|Próximo pulo|O tracejado mostra o salto anterior. O treino não vale pontos.|Curto demais. Segure mais.|Longe demais. Solte antes.|Entre as nuvens|Centro da flor|Pouso seguro',
      'Solte quando a sombra da carta tocar a flor|O guarda-chuva perto bloqueia o próximo vento. Selo distante +3.|Pressione para fixar o vento. A favor leva mais longe, contra reduz o alcance. Espere uma boa rajada.|Pule mais longe das nuvens laranja e mais perto das nuvens azuis de chuva.|A favor|Contra|Calma|Rajadas|Espere e pressione para fixar o vento|Mola ↑|Chuva ↓|Abrigo|Selo +{points}|Sem armazenamento. Vale só nesta sessão.'
    ],
    "vi": [
      "Đường bưu điện|Cổ điển|Tour thư|Chọn một trong hai chữ cái ở mỗi điểm dừng. Giữ vững chuỗi 3 lần giao hàng, nếu rơi thì bắt đầu lại chuyến đi.|Dừng lại {n} · Chọn một chữ cái|✓ Đã giao　✿ Flower goal　✉ All far stamps",
      "Hạt giống cho Gran|Diều trên mái nhà|Ánh sáng mưa|Để mưa|Đường biển trắng|Ánh sao cuối cùng", "Bà già, có hạt giống trong cái lỗ. Giữ cho tôi một bông hoa mùa xuân tới.|Anh trai, tôi đã gửi một chiếc dây đỏ để sửa đuôi diều của anh.|Cảnh sát, mưa đang đến. Xin mở đèn lên.|Hôm nay mây dày bao nhiêu? Có bao nhiêu mưa trong cái bình của anh?|Đại úy, thấy cái chớp sáng giữa mây không? Đó là tôi đang vỗ tay.|Mẹ, để cái đèn sao ở cửa sổ, con sẽ tìm đường.",
      "Gran viết lại: \"Cành hoa đầu tiên được giấu trong cuốn sách của cô.|Nhìn lên! Diều của tôi đang vẽ vòng tròn đỏ cho anh.|\"Kể cả trong sương mù, thuyền cũng biết ánh sáng vàng ấm áp đó.\"|\"Nửa cái bình mưa và nửa cái bình mây.\"|“Thông báo nhận được. Chúng ta sẽ đậu tàu tối nay.|\"Đèn sáng, súp nóng, cửa mở.\"",
      "Cầm thư này đi|Thay thế tiến trình và đi|Đã gửi|Tour hoàn tất|Đánh dấu|Luyện nhảy|Nhảy trước|Nhảy tiếp theo|Điểm dừng chỉ đường cũ. Thực hành không được xếp hạng.|Quá ngắn. Chờ chút.|Quá xa. Thả sớm đi.|Giữa mây|Trên hoa|Hạ cánh an toàn",
      "Thả ra khi bóng chữ đến hoa|Gần cái dù ngăn gió tiếp theo. Điểm xa +3.|Gió đằng sau sẽ đưa anh đi xa hơn, gió đối diện sẽ cắt giảm tầm bay. Chờ gió quay lại.|Nhảy xa hơn từ mây mùa xuân màu cam và ngắn hơn từ mây mưa màu xanh.|Gió đằng sau|Gió đối diện|Bình tĩnh|Gió|Chờ gió, nhấn để khóa|Đường lên núi|Mưa|Nhà kho|Thư viện tem +{points}|Không thể lưu. Chỉ trong buổi này thôi."
    ],
    "tr": [
      "Posta yolları|Klasik|Postal tur|Her durakta iki harften birini seç. Üç defa daha devam et, bir düşme turnuvaya yeniden başlar.|Dur {n} · Bir harf seç|✓ Teslim edildi　✿ Çiçek hedefi　✉ Tüm uzak pullar",
      "Büyükanne için tohum|Çatı uçurumu|Yağmur ışığı|Yağmur tutucu|Beyaz yelkenler|Son yıldız ışığı", "Büyükanne, çuvallarda tohum var. Gelecek bahar bana bir çiçek bırak.|Küçük kardeşim, uçurtmanın kuyruğunu tamir etmek için sana bir kırmızı kurdele gönderdim.|Kaptan, yağmur geliyor. Lütfen ışığı aç.|Bugün bulutlar ne kadar ağır? Kavanozunda ne kadar yağmur var?|Kaptan, bulutların arasındaki bu ışığı görüyor musun? Bu ben sallıyorum.|Anne, yıldız lambasını pencerede bırak, ben yolunu bulurum.",
      "Büyükanne cevap olarak, \"İlk çiçek kitapların içinde saklanıyor.\" diye yazmıştı.|\"Bak! Uçağım senin için kırmızı daire çiziyor.|\"Sis içinde bile gemilerin sıcak sarı ışığı var.\"|\"Yarı bir bardak yağmur ve yarı bir bardak bulut.\"|\"Sinyali aldım. Bu gece karaya varacağız.|\"Işıklar yanıyor, çorba sıcak, kapılar kilitsiz.\"",
      "Bu mektubu al|İlerilemeyi değiştir ve git|Teslim edildi|Tur bitti|Gölge tekrarı|Atlama antrenmanı|Önceki atlama|Bir sonraki atlama|Çizgiler eski yolu gösteriyor. Sıralama yok.|Çok kısa. Daha fazla bekle.|Çok uzak. Daha erken serbest bırak.|Bulutlar arasında|Çiçek üzerinde|Güvenli iniş",
      "Harfin gölgesi çiçekte göründüğünde bırak|Yakın şemsiye bir sonraki rüzgarı engeller. Uzaklık damgası +3.|Rüzgarı durdurmak için bas, arka rüzgar seni daha uzaklara götürür, karşı rüzgar mesafeyi kısaltır. Rüzgarın dönmesini bekle.|Turuncu bahar bulutlarından daha uzak ve mavi yağmur bulutlarından daha kısa atla.|Rüzgarın Yönü|Karşı rüzgar|Sakin ol|Rüzgarlar|Rüzgarı bekle, kilitle basın|Başakşehir|Yağmur|Sığınak|Pul toplama +{points}|Kayıt yapılamıyor. Sadece bu seans için."
    ],
    "id": [
      "Rute surat|Klasik|Postal tour|Pilih satu dari dua huruf di setiap halte. Jaga ritmemu selama tiga pengiriman, jatuh akan memulai tur kembali.|Berhenti {n} · Pilih huruf|✓ Diantar　✿ Flower goal　✉ Semua stempel jauh",
      "Benih untuk Gran|Kite rooftop|Hujan cahaya|Pemancar hujan|Layar putih|Cahaya bintang terakhir", "Nenek, ada benih di dalam fold. Simpankan bunga untukku musim semi mendatang.|Saudara kecil, aku mengirim pita merah untuk memperbaiki ekor layang-layangmu.|Keeper, hujan datang. Tolong nyalakan lampunya.|Berapa berat awan hari ini? Berapa banyak hujan di toplesmu?|Kapten, lihat flash di antara awan? Itu aku berteriak.|Ibu, tinggalkan lampu bintang di jendela. aku akan menemukan jalanku.",
      "Nenek menjawabnya, “Buah pertama berada di dalam bukumu.|\"Lihatlah! Kuda saya menggambar lingkaran merah untuk Anda.|\"Bahkan dalam kabut kapal tahu bahwa cahaya kuning hangat.\"|\"Setengah gelas air hujan dan setengah gelas awan.\"|\"Sinyal diterima. Kita akan berlabuh malam ini.|\"Light on, sup hangat, pintu terbuka.\"",
      "Ambil surat ini|Ganti kemajuan dan pergi|Diantarkan|Tour selesai|Bayang-bayang replay|Latihan lompatan|Jump sebelumnya|Lompatan berikutnya|Dashes menunjukkan jalur lama. Latihan tidak dinilai.|Terlalu pendek. Tahan lebih lama.|Terlalu jauh. Lepaskan lebih cepat.|Di antara awan|Di bunga|Pendaratan aman",
      "Lepaskan ketika bayangan huruf mencapai bunga|Payung dekat menghalangi angin berikutnya. Stempel jauh +3.|Tekan untuk menutup angin angin samping membawamu lebih jauh, angin depan mengurangi jarak. Tunggu angin bertiup.|Lompat lebih jauh dari awan musim semi oranye dan lebih pendek dari awan hujan biru.|Angin belakang|Angin kencang|Tenang|Angin|Tunggu angin, tekan untuk mengunci|Spring|Hujan|Berhenti darurat|Stamp dikumpulkan +{points}|Tidak dapat menyimpan. Hanya sesi ini."
    ],
    "zh-TW": [
      "郵路簿|經典漫遊|郵路巡迴賽|每站二選一，連送三封。連擊跨站保留，失足從首站重來。|第 {n} 站 · 選一封信|✓ 送達　✿ 花心達標　✉ 集齊遠島郵戳", "給阿婆的種子|屋頂風箏|雨裡的燈|小小氣象員|歸航的白帆|最後一盞星", "阿婆，花籽藏在信封折角裡。明年替我留一朵吧。|弟弟，屋頂的風箏斷了尾巴。我把紅絲帶寄給你。|守燈人，雨要來了。請把燈芯再挑高一點。|小雨，今天的雲很重。你的玻璃瓶接了多少雨？|船長，看見雲縫裡的白光了嗎？那是我在揮手。|媽媽，別等到天亮。點上窗邊的星燈，我就找得到家。",
      "阿婆回信「第一朵已經夾在你的書裡了。」|弟弟回信「抬頭！紅尾巴正在給你畫圈。」|燈塔回信「霧再厚，船也認得這點暖黃。」|小雨回信「半瓶雨水，還有半瓶的雲。」|船長回信「收到了。白帆轉向，今晚靠岸。」|媽媽回信「燈亮著，湯還熱，門沒有鎖。」", "帶信出發|替換進度並出發|信已送達|三站完賽|影子回看|練這一跳|上一跳|下一跳|虛線是原軌跡，訓練不計分。|跳短了，再蹲低一點|跳遠了，早一點鬆手|落在兩雲之間了|正中花心|穩穩落島",
      "信封下的影子到花心時鬆手|近傘避下陣風，遠島蓋戳 +3|按下鎖風。順風多飛，逆風少飛。變風時可等風向轉好。|從橙色彈雲跳得更遠，從藍色雨雲跳得更近。|順風|逆風|無風|變風|等風轉向，按下鎖風|彈雲 ↑|雨雲 ↓|傘下|郵戳到手 +{points}|儲存不可用，僅本次有效"
    ],
    "ru": [
      "Почтовые маршруты|Классика|Почтовый тур|Выберите одну из двух букв на каждой остановке. Держите свой ряд через три доставки. Падение перезапускает тур.|Стоп {n} · Выберите букву|✓ Доставлено　✿ Цветок цель　✉ Все дальние марки",
      "Семена для Гран|Воздушный змей|Дождевая лампа|Дождевик|Белые паруса|Последний звездный свет", "Бабушка, в кладке есть семена. Сохрани мне цветок следующей весной.|Маленький брат, я послал красную ленту, чтобы поправить хвост твоего воздушного змея.|Хранитель, дождь идет. Пожалуйста, включите свет.|Насколько тяжелыми являются сегодня облака? Сколько дождя в вашем стакане?|Капитан, видите эту вспышку между облаками? Это я махаю.|Мама, оставь звездную лампу в окне. Я найду свой путь.",
      "Бабушка написала: «Первый цветок заперт в твоей книге».|– Посмотри вверх! Мой воздушный змей рисует для тебя красные круги.|Даже в тумане лодки знают этот теплый желтый свет.|«Половина чаши дождя и половина чаши облака».|– Сигнал получен. Мы пришвартуемся сегодня вечером.|– Свет включен, суп горячий, дверь открыта.",
      "Возьми это письмо|Заменить прогресс и идти|Поставлено|Тур завершен|Тени повторяют|Практические прыжки|Предыдущий прыжок|Следующий прыжок|Трекеты показывают старый путь. Практика не ранжирована.|Слишком коротко. Держись дольше.|Слишком далеко. Отпустите быстрее.|Между облаками|На цветке|Безопасная посадка",
      "Отпустите, когда тень буквы достигает цветка|Рядом зонтик блокирует следующий ветер. Дальнее печать +3.|Нажмите, чтобы заблокировать ветер. Попутный ветер уносит вас дальше, встречный ветер сокращает дальность. Ждите, пока порывы не изменятся.|Прыгать дальше от оранжевых весенних облаков и короче от голубых дождевых облаков.|Попутный ветер|Встречный ветер|Спокойствие|Порывы ветра|Дождитесь ветра, нажмите, чтобы заблокировать|Весна ↑|Дождь ↓|Убежище|Коллекционная марка +{points}|Не удалось сохранить. Только на эту сессию."
    ],
    "it": [
      "Rotte postali|Classico|Tour postale|Scegli una delle due lettere ad ogni fermata. Mantieni la tua striscia di tre consegne. Una caduta riavvia il tour.|Fermata {n} · Scegli una lettera|✓ Consegnato　✿ Fiore goal　✉ Tutti i francobolli lontani",
      "Semi per Gran|Kite sul tetto|Luce della pioggia|Catcher della pioggia|Vele bianche a vela|Ultima luce stellare", "Nonna, ci sono dei semi nella piega. Risparmiami un fiore la prossima primavera.|Fratellino, ti ho mandato un nastro rosso per riparare la coda del tuo aquilone.|Custode, sta arrivando la pioggia. Per favore, alza la luce.|Quanto pesanti sono le nuvole oggi? Quanta pioggia c'è nel tuo barattolo?|Capitano, vede quel lampo tra le nuvole? Quello sono io che saluto.|Mamma, lascia la lampada stellata alla finestra, troverò la mia strada.",
      "La nonna rispose: “Il primo fiore è dentro il tuo libro”.|“Guardate in alto! Il mio aquilone sta disegnando cerchi rossi per te.|“Anche nella nebbia le barche conoscono quel caldo bagliore giallo.”|“Mezzo vaso di pioggia e mezzo vaso di nuvola.”|Segnale ricevuto. Ancoramo stasera.|“Luce accesa, zuppa calda, porta aperta.”",
      "Prendi questa lettera|Sostituire il progresso e andare|Consegnato|Tour completo|Il ritorno dell'ombra|Praticare il salto|Salto precedente|Prossimo salto|I trattini mostrano il vecchio percorso. La pratica è unranked.|Troppo breve. Resta più a lungo.|Troppo lontano. Rilasciare prima.|Tra le nuvole|Sul fiore|Atterraggio sicuro",
      "Rilascia quando l’ombra della lettera raggiunge il fiore|Vicino ombrello blocca il prossimo vento. Timbro lontano +3.|Un vento di fianco ti porta più lontano, un vento contrario riduce la distanza. Aspetta che le raffiche si rivolgano.|Salta più lontano dalle nuvole arancioni primaverili e più vicino alle nuvole blu della pioggia.|Vento di coda|Vento contrario|Calma|Raffiche|Aspetta il vento, premi per bloccare|Primavera ↑|Pioggia ↓|Rifugio|Francobollo raccolto +{points}|Salvataggio non disponibile. Solo questa sessione."
    ]
  };
  keys.push(...postKeys);
  for(const locale of Object.keys(rows)) rows[locale].push(...letters[locale].join('|').split('|'));
  const messages = {};
  for (const [language, values] of Object.entries(rows)) {
    if (values.length !== keys.length) throw new Error(`Cloud Leap translation mismatch: ${language}`);
    messages[language] = Object.fromEntries(keys.map((key, index) => [key, values[index]]));
  }
  window.BooplandI18n.register('cloudLeap', messages);
})();
