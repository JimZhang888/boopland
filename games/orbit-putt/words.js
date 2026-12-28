(() => {
  'use strict';
  const keys = 'title help field choose close count goal focus undo reset drag spin again next power cancel sink stopped missed tooFast flight done ace result best total on off shot view star sand water ice hill bounce gate jump lost hidden'.split(' ');
  const languages = {
    'zh-CN': [
      '一杆小星球','怎么玩','球面高尔夫，拉白球击向红旗','选择球洞','关闭','杆数','≤ {n} 杆','找球','重打一杆','重开','拉白球，松手击球','拖空地转动',
      '再试一次','下一洞','力度','拉回球心取消','瞄准了！','再次拉球，继续击球','掉进水里，回到原位','球太快，试着轻推','飞往下一颗星球','进洞了！','一杆进洞！',
      '第 {n} 洞 · {s} 杆','最佳 {n} 杆','共 {n} / 36 颗星','开启音效','关闭音效',
      '按住白球，朝目标的反方向拉，松手击球。拉得越远，力度越大。拉回球心即可取消。','拖动球外的区域转动星球。点“找球”回到击球视角，点“重打一杆”可撤回上一杆。','在三星目标杆数内进洞得三颗星，多一杆得两颗星，完成至少得一颗星。球太快会滑过洞口。',
      '沙坑会减速，穿过时多用点力','绕开水塘，落水算一杆','冰面很滑，轻轻推一下','草丘会让球顺坡拐弯','橙色弹射垫会把球弹开','紫色漩涡互通，试着打进去','先击中金星，飞到下一颗星球','进度仅本次有效','点边缘的白球，回到击球视角',
      '向阳草坡|杏花沙洲|薄荷湾|冰糖湖|起伏山丘|弹弹果园|双生漩涡|雪顶曲线|枫叶回廊|初次飞跃|双星水道|环星决赛'
    ],
    en: [
      'Orbit Putt','How to play','Pull back the ball to putt toward the flag','Choose a hole','Close','Strokes','≤ {n}','Find ball','Undo','Restart','Pull the ball back and release','Drag elsewhere to spin',
      'Try again','Next hole','Power','Return to cancel','On target!','Pull back for another putt','In the water! Back to your last spot','Too fast! Try less power','Flying to the next planet','In the cup!','Hole in one!',
      'Hole {n} · Strokes {s}','Best score {n}','{n} of 36 stars','Turn sound on','Mute sound',
      'Pull the ball away from the target, then release. A longer pull adds power. Return to the ball to cancel.','Drag anywhere else to spin the planet. Find ball resets the view. Undo takes back your last putt.','Meet the target for three stars. One stroke over earns two, finishing earns at least one. A fast ball skips over the cup.',
      'Sand slows you down. Hit a little harder','Avoid water. A splash costs a stroke','Ice is slippery. Try a gentle putt','Hills bend your shot downhill','Orange bumpers kick the ball away','Violet portals are linked. Aim for one','Hit the gold star to fly to the next planet','This session only','Tap the ball at the edge to return',
      'Sunny Knoll|Apricot Sands|Mint Bay|Crystal Lake|Rolling Hills|Bounce Grove|Twin Portals|Snowy Bend|Maple Pass|First Flight|Twin Tides|Final Orbit'
    ],
    ja: [
      'ちいさな星のパット','遊び方','白いボールを引いて赤い旗を狙おう','ホール選択','閉じる','打数','{n} 打以内','球を探す','打ち直し','やり直す','ボールを引いて離す','空いた所をドラッグで回転',
      'もう一度','次のホール','強さ','球に戻すと取消','狙い通り！','もう一度ボールを引こう','池に落ちた！ 元の位置へ','速すぎるよ。少し弱めに','次の星へ飛行中','カップイン！','ホールインワン！',
      '第 {n} ホール · {s} 打','ベスト {n} 打','星 {n} / 36 個','効果音をオン','効果音をオフ',
      '白い球を目標と反対に引いて離そう。遠くに引くほど強くなり、球まで戻せば取り消せます。','球以外の所をドラッグすると星が回ります。「球を探す」で視点を戻し、「打ち直し」で直前の一打を取り消せます。','目標打数以内で星3つ。1打多いと星2つ、それ以上でも入れば星1つ。強すぎるとカップを通り過ぎます。',
      '砂地では減速。少し強めに','池に落ちると1打分のロス','氷の上は滑るので、そっと打とう','丘では下り坂に沿って曲がるよ','オレンジの台で跳ね返るよ','紫の渦はつながっているよ','金色の星を狙って次の星へ','今回のみ保存','端の白い球をタップして戻ろう',
      'ひなたの丘|杏の砂浜|ミント湾|氷の湖|うねる丘|はずむ果樹園|ふたつの渦|雪のカーブ|もみじ峠|初めての飛行|双子の水路|最後の軌道'
    ],
    ko: [
      '작은 별 퍼팅','게임 방법','흰 공을 당겨 빨간 깃발을 노리세요','홀 선택','닫기','타수','{n}타 이내','공 찾기','무르기','재시작','공을 당겼다 놓기','빈 곳을 끌어 회전',
      '다시 도전','다음 홀','힘','공으로 돌아가 취소','정확해요!','공을 다시 당겨 보세요','물에 빠져 제자리로 돌아왔어요','너무 빨라요. 살살 쳐 보세요','다음 별로 날아가는 중','홀인!','홀인원!',
      '{n}번 홀 · {s}타','최고 기록 {n}타','별 {n} / 36개','소리 켜기','소리 끄기',
      '흰 공을 목표 반대쪽으로 당겼다 놓으세요. 멀리 당길수록 세지고 공으로 돌아오면 취소돼요.','빈 곳을 끌어 별을 돌리세요. 공 찾기로 시점을 되돌리고 무르기로 직전 샷을 취소할 수 있어요.','목표 타수 이내에 넣으면 별 3개, 한 타 더 치면 2개, 완주하면 최소 1개를 얻어요. 너무 빠르면 홀을 지나쳐요.',
      '모래에서는 느려져요. 조금 세게 쳐요','물에 빠지면 한 타를 잃어요','얼음 위에서는 살살 쳐요','언덕에서는 내리막을 따라 휘어요','주황색 발판이 공을 튕겨요','보라색 소용돌이는 서로 연결돼요','금색 별을 맞혀 다음 별로 날아가요','이번 플레이만 저장','가장자리의 흰 공을 눌러 돌아가세요',
      '햇살 언덕|살구 모래밭|민트 만|얼음 호수|구불구불 언덕|탄력 과수원|쌍둥이 소용돌이|눈꽃 커브|단풍 고개|첫 비행|쌍둥이 물길|마지막 궤도'
    ],
    fr: [
      'Golf en orbite','Règles du jeu','Tirez la balle en arrière pour viser le drapeau','Choisir un trou','Fermer','Coups','≤ {n}','Centrer','Annuler','Rejouer','Tirez la balle et lâchez','Glissez ailleurs pour tourner',
      'Réessayer','Trou suivant','Force','Revenez pour annuler','Bien visé !','Tirez de nouveau la balle','Dans l’eau ! Retour au point de départ du coup','Trop vite ! Frappez moins fort','En vol vers la planète suivante','Dans le trou !','Trou en un !',
      'Trou {n} · Coups {s}','Record {n}','{n} étoiles sur 36','Activer le son','Couper le son',
      'Tirez la balle à l’opposé de la cible et lâchez. Tirez plus loin pour frapper plus fort. Revenez sur la balle pour annuler.','Glissez ailleurs pour tourner la planète. Centrer ramène la vue sur la balle. Annuler efface le dernier coup.','Atteignez l’objectif pour trois étoiles. Un coup de plus en vaut deux. Finir en vaut au moins une. Une balle trop rapide saute le trou.',
      'Le sable freine la balle. Frappez plus fort','Évitez l’eau. Une chute coûte un coup','La glace glisse. Frappez doucement','La pente dévie la balle vers le bas','Les plots orange renvoient la balle','Les portails violets sont reliés','Visez l’étoile dorée pour changer de planète','Session en cours uniquement','Touchez la balle au bord pour revenir',
      'Butte au soleil|Sable abricot|Baie menthe|Lac de glace|Les vallons|Verger à ressorts|Portails jumeaux|Virage enneigé|Col des érables|Premier vol|Double marée|Dernière orbite'
    ],
    de: [
      'Planetengolf','Spielanleitung','Zieh den Ball zurück und ziele auf die Fahne','Loch wählen','Schließen','Schläge','≤ {n}','Zum Ball','Zurück','Neustart','Ball zurückziehen und loslassen','Zum Drehen daneben ziehen',
      'Nochmal','Weiter','Kraft','Zum Abbruch zurück','Volltreffer!','Zieh den Ball erneut zurück','Im Wasser! Zurück zur letzten Position','Zu schnell! Versuch es sanfter','Flug zum nächsten Planeten','Eingelocht!','Mit einem Schlag!',
      'Loch {n} · Schläge {s}','Bestwert {n}','{n} von 36 Sternen','Ton an','Ton aus',
      'Zieh den Ball vom Ziel weg und lass los. Je weiter du ziehst, desto stärker der Schlag. Zieh zum Abbrechen zurück zum Ball.','Zieh neben dem Ball, um den Planeten zu drehen. „Zum Ball“ richtet die Sicht aus. „Zurück“ nimmt den letzten Schlag zurück.','Schaff das Ziel für drei Sterne. Ein Schlag mehr bringt zwei, fürs Einlochen gibt es immer einen. Zu schnelle Bälle springen über das Loch.',
      'Sand bremst. Schlag etwas kräftiger','Meide das Wasser. Es kostet einen Schlag','Auf dem Eis reicht ein sanfter Schlag','Am Hang rollt der Ball bergab','Orange Puffer stoßen den Ball ab','Die violetten Portale sind verbunden','Triff den Goldstern für den Planetenwechsel','Nur für diese Sitzung','Tippe auf den Ball am Rand, um zurückzukehren',
      'Sonnenhang|Blütensand|Minzbucht|Eissee|Hügelland|Sprungwald|Doppelportal|Schneekurve|Ahornpass|Erster Flug|Zwillingsflut|Letzte Runde'
    ],
    es: [
      'Golf en órbita','Cómo jugar','Tira de la bola para apuntar a la bandera','Elegir hoyo','Cerrar','Golpes','≤ {n}','Centrar','Deshacer','Reiniciar','Tira de la bola y suelta','Arrastra fuera para girar',
      'Repetir','Siguiente','Fuerza','Vuelve para cancelar','¡Buena puntería!','Vuelve a tirar de la bola','¡Al agua! Vuelves al punto anterior','¡Muy rápido! Golpea más suave','Rumbo al siguiente planeta','¡Dentro!','¡Hoyo en uno!',
      'Hoyo {n} · Golpes {s}','Récord {n}','{n} de 36 estrellas','Activar sonido','Silenciar',
      'Tira de la bola en dirección opuesta al objetivo y suelta. Cuanto más tires, más fuerza tendrá. Vuelve a la bola para cancelar.','Arrastra fuera de la bola para girar el planeta. Centrar recupera la vista. Deshacer anula el último golpe.','Cumple el objetivo para ganar tres estrellas. Un golpe más te da dos y terminar siempre te da una. Si va muy rápido, la bola pasa de largo.',
      'La arena frena la bola. Golpea más fuerte','Evita el agua. Caer cuesta un golpe','El hielo resbala. Golpea suave','Las lomas desvían la bola cuesta abajo','Los discos naranjas hacen rebotar la bola','Los portales violetas están conectados','Toca la estrella dorada para cambiar de planeta','Solo en esta sesión','Toca la bola en el borde para volver',
      'Colina al sol|Arenas de flor|Bahía Menta|Lago de hielo|Las colinas|Huerto elástico|Dos portales|Curva nevada|Paso del arce|Primer vuelo|Doble marea|Órbita final'
    ],
    'pt-BR': [
      'Golfe em órbita','Como jogar','Puxe a bola para trás para mirar na bandeira','Escolher buraco','Fechar','Tacadas','≤ {n}','Centrar','Desfazer','Reiniciar','Puxe a bola e solte','Arraste fora para girar',
      'De novo','Próximo','Força','Volte para cancelar','Na mira!','Puxe a bola outra vez','Caiu na água! De volta ao ponto anterior','Rápido demais! Bata mais de leve','A caminho do próximo planeta','Acertou!','De primeira!',
      'Buraco {n} · Tacadas {s}','Recorde {n}','{n} de 36 estrelas','Ativar som','Silenciar',
      'Puxe a bola no sentido oposto ao alvo e solte. Quanto mais puxar, mais forte será a tacada. Volte até a bola para cancelar.','Arraste fora da bola para girar o planeta. Centrar ajusta a visão. Desfazer cancela a última tacada.','Cumpra a meta para ganhar três estrelas. Uma tacada a mais vale duas. Terminar garante uma. A bola muito rápida passa por cima do buraco.',
      'A areia freia a bola. Bata mais forte','Evite a água. Cair custa uma tacada','O gelo é liso. Bata de leve','A bola faz a curva descendo a colina','Os discos laranja rebatem a bola','Os portais roxos estão conectados','Acerte a estrela dourada para mudar de planeta','Só nesta sessão','Toque na bola na borda para voltar',
      'Colina ao sol|Areia em flor|Baía de Menta|Lago de gelo|As colinas|Pomar elástico|Portais gêmeos|Curva de neve|Trilha de bordo|Primeiro voo|Maré dupla|Órbita final'
    ],
    "vi": [
      "Một gậy quanh sao", "Cách chơi", "Kéo bóng về phía cờ", "Chọn một lỗ", "Đóng", "Đường nét", "≤ {n}", "Tìm bóng", "Hoàn tác", "Chơi lại", "Kéo bóng lại và thả ra",
      "Kéo tới nơi khác để xoay", "Thử lại", "Lỗ tiếp theo", "Điện", "Quay lại để hủy bỏ", "Đã bắn trúng mục tiêu!", "Đưa lại cho một cú nữa", "Đi xuống nước! Quay lại chỗ cuối cùng của anh",
      "Quá nhanh! Thử giảm tốc độ", "Đi tới hành tinh khác", "Trong cốc!", "Lỗ trong một!", "Lỗ {n} · Đầu {s}", "Điểm cao nhất {n}", "{n} trong 36 ngôi sao",
      "Bật âm", "Tắt âm", "Kéo bóng ra khỏi mục tiêu, rồi thả ra, kéo lâu hơn sẽ tăng sức mạnh. Quay lại quả bóng để hủy bỏ.", "Kéo đến bất kỳ nơi nào khác để xoay hành tinh. Tìm bóng sẽ khởi động lại. Undo lấy lại cú putt cuối cùng của anh.",
      "Đánh trúng mục tiêu cho 3 sao. Một cú đánh quá sẽ có hai điểm, kết thúc sẽ có ít nhất một điểm, một quả bóng nhanh sẽ vượt qua cốc.", "Cát làm bạn chậm lại. Đánh mạnh hơn một chút",
      "Tránh nước, một lần đổ nước sẽ gây chấn thương", "Băng trượt. Thử một cú đánh nhẹ nhàng đi", "Đỉnh núi bẻ cong, bắn xuống", "Người đạp bóng màu cam đạp bóng đi",
      "Cổng Violet đã được kết nối. Đánh một cái đi", "Đánh vào ngôi sao vàng để bay đến hành tinh kế tiếp", "Chỉ phiên này", "Đánh bóng ở rìa để quay lại",
      "Sunset|Cát Apricot|Vịnh Mint|Hồ Crystal|Ngọn đồi lộn xộn|Vườn quả|Cổng đôi|Đường cong tuyết|Hành lang Lá Maple|Chuyến bay đầu tiên|Twin Tide|Quỹ đạo cuối cùng"
    ],
    "tr": [
      "Gezegende golf", "Nasıl oynanır", "Bayrak yönünde put yapmak için topu geri çek", "Bir delik seçin", "Kapat", "Atış", "≤ {n}", "Topu bul", "Geri al",
      "Baştan", "Topu geri çek ve bırak", "Çevirmek için başka bir yere çekin", "Tekrar dene", "Sıradaki delik", "Güç", "İptal için geri dön", "Hedef!", "Bir dahaki vuruş için geri çekil",
      "Suya! Son yere dön", "Çok hızlı! Daha az güç kullan", "Bir sonraki gezegene uçmak", "Kupaya!", "Bir delik!", "Delik {n} · {s} vuruş", "En iyi puan {n}",
      "36 yıldızdan {n}'si", "Sesi aç", "Sesi kapat", "Topu hedeften uzaklaştır, sonra bırak. İptal etmek için topa dön.", "Gezegeni döndürmek için başka bir yere çekin. Topu bul, görüntüyü yeniden başlat. Geri al, son vuruşunu geri alır.",
      "Üç yıldız için hedefe ulaş. Bir vuruşla iki puan kazanırsın, bitirmek en azından bir puan kazanır.Hızlı bir top kupanın üstünden atlamış olur.",
      "Kum yavaşlatıyor. Biraz daha sert vur", "Sudan kaçının, bir sıçrama bir darbeye neden olur", "Buz kaygan. Nazik bir vuruş yap", "Tepeler, atışın aşağıya doğru eğilmesini sağlar",
      "Turuncu lastikler topu uzaklaştırıyor", "Mor portallar bağlandı. Bir tane hedefle", "Bir sonraki gezegene uçmak için altın yıldıza vur", "Bu oturumda",
      "Topu geri dönmek için kenarından vur", "Sunnyside|Apricot kumları|Mint Bay|Kristal göl|Yükselen tepeler|Meyve bahçesi|İkiz Portallar|Kar eğrisi|Maple Leaf Koridoru|İlk uçuş|İkiz Geçitler|Son Yörünge"
    ],
    "id": [
      "Golf Planet Mini", "Cara bermain", "Tarik bola kembali untuk putt ke arah bendera", "Pilih lubang", "Tutup", "Stroke", "≤ {n}", "Cari bola", "Urung",
      "Ulang", "Tarik bola kembali dan lepaskan", "Seret ke tempat lain untuk memutar", "Coba lagi", "Lubang berikutnya", "Daya", "Kembali untuk membatalkan",
      "Target!", "Tarik kembali untuk putt lain", "Di air! Kembali ke tempat terakhirmu", "Terlalu cepat! Coba kurangi daya", "Terbang ke planet berikutnya",
      "Di dalam cangkir!", "Lubang di satu!", "Lubang {n} · Stroke {s}", "Skor terbaik {n}", "{n} dari 36 bintang", "Aktifkan suara", "Matikan suara", "Tarik bola dari target, lalu lepaskan. tarik lebih lama menambah kekuatan. Kembali ke bola untuk membatalkan.",
      "Seret ke manapun untuk memutar planet. Temukan bola memulihkan pandangan. Undo mengambil kembali putt terakhir Anda.", "Menemukan target untuk tiga bintang. Satu pukulan lebih mendapatkan dua, menyelesaikan mendapatkan setidaknya satu bola cepat melewati cangkir.",
      "Pasir memperlambatmu. Pukul sedikit lebih keras", "Hindari air. Sebuah semprotan biaya stroke", "Esnya licin. Cobalah putt lembut", "Bukit membengkokkan tembakanmu ke bawah",
      "Bumper oranye menendang bola jauh", "Portal Violet terhubung. Aim untuk satu", "Hit bintang emas untuk terbang ke planet berikutnya", "Hanya sesi ini",
      "Sentuh bola di tepi untuk kembali", "Sunset|Almond Grove|Minto Bay|Ice Lake|Menggulung bukit|Pohon buah|Portal kembar|Kurva Salju|Maple Leaf Corridor|Penerbangan Pertama|Kembar pasang surut|Orbit Akhir"
    ],
    "zh-TW": [
      "一杆小星球", "怎麼玩", "球面高爾夫，拉白球擊向紅旗", "選擇球洞", "關閉", "杆數", "≤ {n} 杆", "找球", "重打一杆", "重開", "拉白球，鬆手擊球", "拖空地轉動", "再試一次", "下一洞", "力度", "拉回球心取消", "瞄準了！", "再次拉球，繼續擊球", "掉進水裡，回到原位",
      "球太快，試著輕推", "飛往下一顆星球", "進洞了！", "一桿進洞！", "第 {n} 洞 · {s} 杆", "最佳 {n} 杆", "共 {n} / 36 顆星", "開啟音效", "關閉音效", "按住白球，朝目標的反方向拉，鬆手擊球。拉得越遠，力度越大。拉回球心即可取消。", "拖曳球外的區域轉動星球。點“找球”回到擊球視角，點“重打一杆”可撤回上一杆。",
      "在三星目標杆數內進洞得三顆星，多一杆得兩顆星，完成至少得一顆星。球太快會滑過洞口。", "沙坑會減速，穿過時多用點力", "繞開水塘，落水算一杆", "冰面很滑，輕輕推一下", "草丘會讓球順坡拐彎", "橙色彈射墊會把球彈開", "紫色漩渦互通，試著打進去", "先擊中金星，飛到下一顆星球",
      "進度僅本次有效", "點邊緣的白球，回到擊球視角", "向陽草坡|杏花沙洲|薄荷灣|冰糖湖|起伏山丘|彈彈果園|雙生漩渦|雪頂曲線|楓葉迴廊|初次飛躍|雙星水道|環星決賽"
    ],
    "ru": [
      "Гольф на планете", "Как играть", "Оттянуть мяч назад, чтобы путь к флагу", "Выберите лунку", "Закрыть", "Инсульты", "≤ {n}", "Найти мяч", "Отмена", "Заново",
      "Оттянуть мяч назад и отпустить", "Перетащите в другое место для вращения", "Ещё раз", "Следующая лунка", "Мощность", "Вернуться к отмене", "На цель!",
      "Оттянуть назад для еще одного патта", "В воду! Вернуться к вашему последнему месту", "Слишком быстро! Попробуйте меньше мощности", "Полёт на следующую планету",
      "В чашку!", "Отверстие в одном!", "Дупка {n} · Удары {s}", "Лучший результат {n}", "{n} из 36 звезд", "Включить звук", "Выключить звук", "Вытяните мяч от цели, а затем отпустите. Длительное вытягивание добавляет силы. Вернитесь к мячу, чтобы отменить.",
      "Перетащите в любое другое место, чтобы вращать планету. Найти шарик сбросить вид. Отмена возвращает ваш последний патт.", "Встретите цель для трех звезд. Один удар зарабатывает два, завершение зарабатывает по крайней мере один. Быстрый мяч перепрыгивает через чашку.",
      "Песок замедляет вас. Удар немного сильнее", "Избегайте воды. Вспышка стоит удар", "Лед скользкий. Попробуйте нежный патт", "Холмы изгибают ваш выстрел вниз",
      "Оранжевые бампера ударить мяч", "Фиолетовые порталы связаны. Стремитесь к одному", "Hit золотой звезды, чтобы лететь на следующую планету", "Только сейчас",
      "Нажмите на мяч на краю, чтобы вернуться", "Санни-Кнолл|Абрикосовые пески|Минт-Бей|Кристал-Лейк|Ролинг-Хиллз|Баунс-Гров|Порталы-близнецы|Сноуи-Бенд|Мейпл-Пэсс|Первый полёт|Приливы-близнецы|Конечная орбита"
    ],
    "it": [
      "Golf sul pianeta", "Come si gioca", "Tirare indietro la palla per putt verso la bandiera", "Scegli un buco", "Chiudi", "Ictus", "≤ {n}", "Trova la palla",
      "Annulla", "Riavvia", "Tirare indietro la palla e rilasciare", "Trascina altrove per girare", "Riprova", "Il prossimo foro", "Potenza", "Clicca qui per annullare",
      "Bersaglio!", "Tira indietro per un altro putt", "In acqua! Torna al tuo ultimo spot", "Troppo veloce! Prova meno potenza", "Volare verso il prossimo pianeta",
      "Nella tazza!", "Buco in uno!", "Buco {n} · Ictus {s}", "Miglior punteggio {n}", "{n} di 36 stelle", "Attiva audio", "Disattiva audio", "Tira la palla lontano dal bersaglio, poi rilasciala. Una trazione più lunga aggiunge potenza. Torna alla palla per annullare.",
      "Trascinare ovunque per ruotare il pianeta. Trova palla resetta la vista. Undo riporta indietro il tuo ultimo putt.", "Incontrare il bersaglio per tre stelle. Un colpo in più ne vale due, finire ne vale almeno uno. Una palla veloce salta sopra la coppa.",
      "La sabbia ti rallenta. Colpisci un po' più forte", "Evitare l'acqua. Uno spruzzo costa un colpo", "Il ghiaccio è scivoloso. Prova un putt delicato",
      "Colline piegano il tuo colpo in discesa", "I paraurti arancioni calciano la palla via", "I portali viola sono collegati. Mirare per uno", "Colpisci la stella d'oro per volare al prossimo pianeta",
      "Solo per questa sessione", "Toccare la palla al bordo per tornare", "Attività a Sunset Beach|Mappa di Almond Blossom|Guida di Mentha Bay|Hotel a Glacier Lake|La collina in bilico|Giardino di frutta|Portali gemelli|Snowy curve|Info su Maple Pass|Primo volo|Doppie maree|Orbita finale"
    ]
  };
  const status={
    'zh-CN':['白球滚动中','全场满星！'],en:['Ball in motion','All 36 stars!'],
    ja:['ボールが転がっています','星をすべて獲得！'],ko:['공이 구르는 중','별을 모두 모았어요!'],
    fr:['Balle en mouvement','Les 36 étoiles !'],de:['Der Ball rollt','Alle 36 Sterne!'],
    es:['Bola en movimiento','¡Las 36 estrellas!'],'pt-BR':['Bola em movimento','Todas as 36 estrelas!'], "vi": ["Bóng đang di chuyển","Tất cả 36 ngôi sao!"], "tr": ["Top hareket ediyor","Tüm 36 yıldız!"], "id": ["Bola bergerak","Semua 36 bintang!"], "zh-TW": ["白球滾動中","全場滿星！"], "ru": ["Мяч в движении","Все 36 звезд!"], "it": ["Palla in movimento","Tutte le 36 stelle!"]
  };
  const words={};
  for(const [lang,list] of Object.entries(languages)) {
    const holes=list.pop().split('|'),dict=words[lang]={};
    [dict.rolling,dict.perfect]=status[lang];
    keys.forEach((key,i)=>dict[key]=list[i]);
    holes.forEach((title,i)=>dict['name'+i]=title);
  }
  BooplandI18n.register('orbit',words);
})();
