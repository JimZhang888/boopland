(() => {
  const keys='title atlas pause resume route how aim wait hit star flying missed blocked caught combo next retry clear full finish endless best hops tips extra sound mute drift gate backRoute lost fresh'.split(' ')
  const text={
    'zh-CN':[
      '星球接力','星路图','已暂停','继续','星路 {n}','等虚线连上下一颗星球，轻触画面或按空格飞出。','对准星星，亮起就点','等虚线连上星球','点击起飞','点击摘星','飞行中','偏离轨道 · 原地再试','避开红弧','入轨！','连星 ×{n}','下一条星路','再来一次','抵达终点','满星抵达！','星路全通！','无尽挑战','最佳','接力','金色虚线能收星，绿色虚线能入轨。红弧会挡住飞船。','无尽模式有 3 颗心，连收 5 星补 1 颗。','开启声音','关闭声音','星球在移动 · 看落点','避开转动的红弧','返回星路','星际漂流','新纪录！'],
    en:[
      'Orbit Hopper','Star map','Paused','Resume','Route {n}','When the dots reach the next planet, tap or press Space to launch.','Tap when the star lights up','Wait for the dots to connect','Tap to launch','Tap for the star','In flight','Missed · Try again','Avoid the red arc','In orbit!','Star streak ×{n}','Next route','Try again','Touchdown','All stars!','All routes clear!','Endless','Best','Hops','Gold dots collect a star. Green dots reach orbit. Red arcs block your flight.','Endless starts with 3 hearts. Five stars in a row restore one.','Sound on','Sound off','Moving planet · Watch the landing','Dodge the spinning red arc','Back to routes','Adrift','New record!'],
    ja:[
      '星めぐりリレー','星図','一時停止','つづける','航路 {n}','点線が次の星に届いたら、タップかスペースキーで出発。','星が光ったらタップ','点線がつながるまで待とう','タップで出発','タップで星をゲット','飛行中','届かなかった！ もう一度','赤い弧を避けよう','到着！','連続スター ×{n}','次の航路','もう一度','ゴール！','スター全部獲得！','全航路クリア！','エンドレス','ベスト','ジャンプ','金の点線ならスター獲得。緑なら着地成功。赤い弧にはぶつからないように。','エンドレスはハート3個で開始。スターを5個連続で取ると1個回復。','音をオン','音をオフ','動く星の着地点を見よう','回る赤い弧を避けよう','航路に戻る','宇宙を漂流中','新記録！'],
    ko:[
      '별빛 릴레이','별 지도','일시 정지','계속','항로 {n}','점선이 다음 행성에 닿으면 화면을 탭하거나 스페이스 바를 누르세요.','별이 빛나면 탭하세요','점선이 이어질 때까지 기다려요','탭하여 출발','탭하여 별 획득','비행 중','빗나갔어요 · 다시 도전','빨간 호를 피하세요','궤도 진입!','연속 별 ×{n}','다음 항로','다시 도전','도착!','모든 별 획득!','모든 항로 완료!','무한 도전','최고','점프','금색 점선은 별 획득, 녹색 점선은 궤도 진입을 뜻해요. 빨간 호는 비행을 막아요.','무한 도전은 하트 3개로 시작해요. 연속으로 별 5개를 모으면 하트 1개를 회복해요.','소리 켜기','소리 끄기','행성이 움직여요 · 착지점을 보세요','회전하는 빨간 호를 피하세요','항로로 돌아가기','우주 표류','신기록!'],
    fr:[
      'Relais spatial','Carte du ciel','En pause','Reprendre','Trajet {n}','Quand les pointillés touchent la planète suivante, touchez l’écran ou appuyez sur Espace.','Touchez quand l’étoile brille','Attendez la connexion','Touchez pour partir','Attrapez l’étoile','En vol','Raté · Réessayez','Évitez l’arc rouge','En orbite !','Série ×{n}','Trajet suivant','Rejouer','Arrivée !','Toutes les étoiles !','Tous les trajets terminés !','Sans fin','Record','Sauts','Les points dorés mènent à l’étoile, les verts à la planète. Les arcs rouges vous bloquent.','En mode sans fin, vous avez 3 cœurs. Récupérez un cœur tous les 5 astres collectés de suite.','Activer le son','Couper le son','Planète mobile · Visez le point d’arrivée','Évitez l’arc rouge en rotation','Retour aux trajets','À la dérive','Nouveau record !'],
    de:[
      'Planetenstaffel','Sternkarte','Pause','Weiter','Route {n}','Sobald die Punkte den nächsten Planeten erreichen, tippe oder drücke die Leertaste.','Tippe, wenn der Stern leuchtet','Warte auf die Verbindung','Tippen zum Start','Stern schnappen','Im Flug','Verfehlt · Noch mal','Meide den roten Bogen','In der Umlaufbahn!','Sternserie ×{n}','Nächste Route','Noch mal','Ziel erreicht!','Alle Sterne!','Alle Routen geschafft!','Endlos','Rekord','Sprünge','Goldene Punkte führen zum Stern, grüne zum Planeten. Rote Bögen versperren den Weg.','Im Endlosmodus hast du 3 Herzen. Für 5 Sterne in Folge erhältst du ein Herz zurück.','Ton an','Ton aus','Bewegtes Ziel · Achte auf den Landepunkt','Weiche dem roten Drehbogen aus','Zurück zur Route','Abgedriftet','Neuer Rekord!'],
    es:[
      'Relevo estelar','Mapa estelar','En pausa','Continuar','Ruta {n}','Cuando la línea toque el siguiente planeta, toca la pantalla o pulsa la barra espaciadora.','Toca cuando brille la estrella','Espera a que conecte la línea','Toca para salir','Atrapa la estrella','En vuelo','Fallaste · Inténtalo de nuevo','Evita el arco rojo','¡En órbita!','Racha ×{n}','Siguiente ruta','Reintentar','¡Llegaste!','¡Todas las estrellas!','¡Todas las rutas completas!','Sin fin','Récord','Saltos','Los puntos dorados llevan a la estrella y los verdes al planeta. Los arcos rojos te bloquean.','Empiezas el modo sin fin con 3 corazones. Recupera uno por cada 5 estrellas seguidas.','Activar sonido','Silenciar','Planeta móvil · Mira dónde aterrizas','Evita el arco rojo giratorio','Volver a las rutas','A la deriva','¡Nuevo récord!'],
    'pt-BR':[
      'Salto orbital','Mapa estelar','Pausa','Continuar','Rota {n}','Quando a linha alcançar o próximo planeta, toque na tela ou aperte a barra de espaço.','Toque quando a estrela brilhar','Espere a linha se conectar','Toque para voar','Pegue a estrela','Em voo','Errou · Tente de novo','Evite o arco vermelho','Em órbita!','Sequência ×{n}','Próxima rota','Jogar de novo','Você chegou!','Todas as estrelas!','Todas as rotas concluídas!','Sem fim','Recorde','Saltos','Pontos dourados levam à estrela e verdes ao planeta. Arcos vermelhos bloqueiam o voo.','No modo sem fim, você começa com 3 vidas. Pegue 5 estrelas seguidas para recuperar uma vida.','Ativar som','Desativar som','Planeta em movimento · Veja o pouso','Desvie do arco vermelho giratório','Voltar às rotas','À deriva','Novo recorde!'],
    "vi": [
      "Tiếp sức hành tinh", "Bản đồ sao", "Tạm dừng", "Tiếp tục", "Tuyến {n}", "Chờ nét đứt chạm hành tinh kế tiếp rồi chạm màn hình hoặc nhấn phím cách để bay đi.", "Nhấn khi ngôi sao sáng lên",
      "Chờ nét đứt chạm hành tinh", "Chạm để cất cánh", "Chạm để hái sao", "Đang bay", "Lệch quỹ đạo · Thử lại", "Tránh cung đỏ", "Đã vào quỹ đạo!", "Chuỗi sao ×{n}",
      "Tuyến tiếp theo", "Thử lại", "Đã tới đích", "Đã hái đủ sao!", "Đã qua mọi tuyến!", "Vô tận", "Kỷ lục", "Lần nhảy", "Nét đứt vàng dẫn qua sao, nét xanh đưa tàu vào quỹ đạo. Cung đỏ chặn đường bay.",
      "Chế độ vô tận có 3 tim. Hái liên tiếp 5 sao để hồi 1 tim.", "Bật âm thanh", "Tắt âm thanh", "Hành tinh di chuyển · Canh điểm đến",
      "Tránh cung đỏ đang xoay", "Về tuyến sao", "Trôi giữa các vì sao", "Kỷ lục mới!"
    ],
    "tr": [
      "Gezegen yarışı", "Yıldız haritası", "Duraklatıldı", "Devam et", "Rota {n}", "Kesik çizgi sonraki gezegene değince ekrana dokun veya boşluk tuşuna basarak havalan.",
      "Yıldız parlayınca dokun", "Çizginin gezegene değmesini bekle", "Kalkış için dokun", "Yıldız için dokun", "Uçuşta", "Iska · Tekrar dene",
      "Kırmızı yaydan kaçın", "Yörüngede!", "Yıldız serisi ×{n}", "Sonraki rota", "Tekrar dene", "Hedefe ulaştın", "Tüm yıldızlar senin!", "Tüm rotalar tamamlandı!", "Sonsuz", "Rekor",
      "Sıçrama", "Altın çizgi yıldız toplatır, yeşil çizgi yörüngeye götürür. Kırmızı yaylar gemiyi engeller.", "Sonsuz modda 3 kalbin var. Üst üste 5 yıldız toplayınca 1 kalp geri gelir.",
      "Sesi aç", "Sesi kapat", "Gezegen hareketli · İniş noktasına bak", "Dönen kırmızı yaydan kaçın", "Rotaya dön", "Uzayda sürükleniş", "Yeni rekor!"
    ],
    "id": [
      "Estafet Planet", "Peta bintang", "Dijeda", "Lanjutkan", "Rute {n}", "Saat garis putus-putus mencapai planet berikutnya, ketuk layar atau tekan Spasi untuk meluncur.",
      "Ketuk saat bintang menyala", "Tunggu garis mencapai planet", "Ketuk untuk meluncur", "Ketuk untuk meraih bintang", "Terbang", "Meleset · Coba lagi",
      "Hindari busur merah", "Masuk orbit!", "Rentetan bintang ×{n}", "Rute berikutnya", "Coba lagi", "Tiba di tujuan", "Semua bintang terkumpul!", "Semua rute selesai!", "Tanpa batas",
      "Terbaik", "Lompatan", "Garis emas membawamu meraih bintang, garis hijau membawamu ke orbit. Busur merah menghalangi pesawat.", "Mode tanpa batas dimulai dengan 3 hati. Raih 5 bintang berturut-turut untuk memulihkan 1 hati.",
      "Nyalakan suara", "Matikan suara", "Planet bergerak · Amati titik tiba", "Hindari busur merah yang berputar", "Kembali ke rute", "Hanyut di angkasa", "Rekor baru!"
    ],
    "zh-TW": [
      "星球接力", "星路圖", "已暫停", "繼續", "星路 {n}", "等虛線連上下一顆星球，輕觸畫面或按空格飛出。", "對準星星，亮起就點", "等虛線連上星球", "點選起飛", "點選摘星", "飛行中", "偏離軌道 · 原地再試", "避開紅弧", "入軌！", "連星 ×{n}", "下一條星路",
      "再來一次", "抵達終點", "滿星抵達！", "星路全通！", "無盡挑戰", "最佳", "接力", "金色虛線能收星，綠色虛線能入軌。紅弧會擋住飛船。", "無盡模式有 3 顆心，連收 5 星補 1 顆。", "開啟聲音", "關閉聲音", "星球在移動 · 看落點", "避開轉動的紅弧", "返回星路",
      "星際漂流", "新紀錄！"
    ],
    "ru": [
      "Планетная эстафета", "Звёздная карта", "Пауза", "Продолжить", "Маршрут {n}", "Когда пунктир дотянется до следующей планеты, коснись экрана или нажми пробел для старта.",
      "Нажми, когда звезда загорится", "Жди касания планеты", "Нажми для старта", "Нажми, чтобы взять звезду", "В полёте", "Мимо · Ещё раз",
      "Обходи красную дугу", "На орбите!", "Серия звёзд ×{n}", "Следующий маршрут", "Ещё раз", "Маршрут пройден", "Все звёзды собраны!", "Все маршруты пройдены!", "Без конца",
      "Рекорд", "Перелёты", "Золотой пунктир ведёт к звезде, зелёный — на орбиту. Красная дуга преградит кораблю путь.", "В бесконечном режиме у тебя 3 сердца. Собери 5 звёзд подряд, чтобы вернуть 1 сердце.",
      "Включить звук", "Выключить звук", "Планета движется · Следи за точкой посадки", "Обходи вращающуюся красную дугу", "К маршруту", "Дрейф в космосе", "Новый рекорд!"
    ],
    "it": [
      "Staffetta planetaria", "Mappa delle stelle", "In pausa", "Riprendi", "Rotta {n}", "Quando la linea tratteggiata raggiunge il prossimo pianeta, tocca lo schermo o premi Spazio per partire.",
      "Tocca quando la stella si illumina", "Aspetta che la linea tocchi il pianeta", "Tocca per partire", "Tocca per la stella", "In volo", "Fuori rotta · Riprova",
      "Evita l’arco rosso", "In orbita!", "Stelle di fila ×{n}", "Rotta successiva", "Riprova", "A destinazione", "Tutte le stelle raccolte!", "Completate tutte le rotte!",
      "Infinito", "Record", "Salti", "La linea dorata ti fa prendere la stella, quella verde ti porta in orbita. Gli archi rossi bloccano la nave.", "In modalità infinita hai 3 cuori. Raccogli 5 stelle di fila per recuperare 1 cuore.",
      "Attiva audio", "Disattiva audio", "Il pianeta si muove · Guarda il punto di arrivo", "Evita l’arco rosso rotante", "Torna alla rotta", "Alla deriva tra le stelle", "Nuovo record!"
    ]
  }
  keys.push('anchor','release')
  const details=[
    "长按下方按钮定向，松开起飞|Hold launch to aim, release to fly|発射ボタン長押しで固定、離すと飛ぶ|버튼을 길게 눌러 고정 후 떼면 발사|Maintenez pour viser, relâchez pour partir|Taste halten zum Zielen, loslassen zum Start|Mantén el botón para fijar, suelta para volar|Segure o botão para mirar e solte para voar|Giữ nút để ngắm, thả ra để bay|Hedef için düğmeyi tut, uçmak için bırak|Tahan tombol untuk membidik, lepas untuk terbang|長按下方按鈕定向，鬆開起飛|Удерживай кнопку для прицела, отпусти для старта|Tieni il pulsante per mirare, rilascia per partire".split('|'),
    "松开起飞 · {n} s|Release to fly · {n} s|離すと飛ぶ · {n} s|떼면 발사 · {n} s|Relâchez pour partir · {n} s|Loslassen für Start · {n} s|Suelta para volar · {n} s|Solte para voar · {n} s|Thả để bay · {n} s|Uçmak için bırak · {n} s|Lepas untuk terbang · {n} s|鬆開起飛 · {n} s|Отпусти для старта · {n} с|Rilascia per partire · {n} s".split('|'),
  ]
  ;["zh-CN","en","ja","ko","fr","de","es","pt-BR","vi","tr","id","zh-TW","ru","it"].forEach((lang,i)=>text[lang].push(...details.map(row=>row[i])))
  const pauseButton={'zh-CN':'暂停',en:'Pause',ja:'一時停止',ko:'일시 정지',fr:'Pause',de:'Pause',es:'Pausar','pt-BR':'Pausar',vi:'Tạm dừng',tr:'Duraklat',id:'Jeda','zh-TW':'暫停',ru:'Пауза',it:'Pausa'}
  BooplandI18n.register('orbit-hopper',Object.fromEntries(Object.entries(text).map(([lang,row])=>[lang,{...Object.fromEntries(keys.map((k,i)=>[k,row[i]])),pauseButton:pauseButton[lang]}])))
})()
