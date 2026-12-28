(() => {
  'use strict';
  const keys='title map help pause close unmute mute flip space practice endless normal retry resume next start win perfect crash finish best count streak bumps slow prompt goal hint gate air tip late early center route done d0 d1 d2 d3 record'.split(' ');
  const data={
    'zh-CN':[
      '翻转小快递','路线簿','怎么玩','暂停','关闭','开启声音','关闭声音','点击翻转','空格','练习','无尽','送件','再来一次','继续','下一站','出发','送达啦！','全都收齐啦！','撞到路障了','练习结束','最佳','包裹','最长连收','碰撞','慢速奔跑，撞到也能继续，不计成绩',
      '点一下，翻上去！','跑到旗子就送达，收齐包裹得三星。','点击或按空格切换重力，躲开条纹路障。','踩到绿色箭头时翻转，从中间穿过。','在绿色箭头处翻转，收空中包裹。','再点一下，翻下去！','下次提前一点翻。','等完全越过路障再翻。','在绿箭头处起跳，穿过中间。','路线 {n}','全部送达！','杏仁巷','海风街','枫叶坡','晚霞里','新纪录！'
    ],
    en:[
      'Flip Courier','Routes','How to play','Pause','Close','Sound on','Sound off','Tap to flip','Space','Practice','Endless','Routes','Retry','Resume','Next','Go','Delivered!','All parcels!','Barrier hit','Practice over','Best','Parcels','Best streak','Hits','Slower pace, no stopping on hits. No scores saved.',
      'Tap to flip up!','Reach the flag. Collect every parcel for three stars.','Tap or press Space to flip gravity and dodge striped barriers.','Flip at the green arrows to pass through the middle.','Flip at the green arrows for a midair parcel.','Tap again to flip down!','Try flipping a bit sooner.','Clear the barrier before flipping back.','Flip at the green arrows to go through the middle.','Route {n}','All delivered!','Almond Lane','Sea Breeze','Maple Hill','Sunset Row','New record!'
    ],
    ja:[
      'くるりん配達便','ルート帳','遊び方','一時停止','閉じる','音をオン','音をオフ','タップで反転','スペース','練習','エンドレス','配達','もう一度','続ける','次へ','出発','お届け完了！','全部集めた！','柵にぶつかった','練習終了','ベスト','荷物','連続獲得','衝突','ゆっくり走り、ぶつかっても続けられます。記録は残りません。',
      'タップで上へ！','旗まで走ろう。荷物を全部集めると星３つ。','タップかスペースで重力を反転し、しま模様の柵をよけよう。','緑の矢印で反転して真ん中を通ろう。','緑の矢印で反転して空中の荷物を取ろう。','もう一度タップで下へ！','もう少し早く反転しよう。','柵を通り過ぎてから戻ろう。','緑の矢印で反転して真ん中へ。','ルート {n}','全便配達完了！','アーモンド小路','潮風通り','もみじ坂','夕焼け通り','新記録！'
    ],
    ko:[
      '뒤집기 택배','배달 경로','게임 방법','일시 정지','닫기','소리 켜기','소리 끄기','탭해서 뒤집기','스페이스','연습','무한','배달','다시 도전','계속','다음','출발','배달 완료!','모두 모았어요!','장애물에 부딪혔어요','연습 완료','최고','택배','최장 연속','충돌','천천히 달려요. 부딪혀도 계속하며 기록은 남지 않아요.',
      '탭해서 위로!','깃발까지 달려요. 택배를 다 모으면 별 세 개!','탭하거나 스페이스를 눌러 중력을 뒤집고 줄무늬 장애물을 피하세요.','초록 화살표에서 뒤집어 가운데를 통과하세요.','초록 화살표에서 뒤집어 공중 택배를 잡으세요.','다시 탭해서 아래로!','조금 더 일찍 뒤집어 보세요.','장애물을 완전히 지나고 뒤집으세요.','초록 화살표에서 뒤집어 가운데로 가세요.','경로 {n}','모든 배달 완료!','아몬드 골목','바닷바람 길','단풍 언덕','노을 거리','신기록!'
    ],
    fr:[
      'Livraison salto','Tournées','Comment jouer','Pause','Fermer','Activer le son','Couper le son','Inverser','Espace','Essai','Infini','Tournées','Rejouer','Reprendre','Suite','Partir','Livré !','Tous les colis !','Obstacle heurté','Fin de l’essai','Record','Colis','Série max.','Chocs','Au ralenti, sans arrêt en cas de choc ni score enregistré.',
      'Touchez pour monter !','Atteignez le drapeau. Tous les colis valent trois étoiles.','Touchez l’écran ou appuyez sur Espace pour inverser la gravité et éviter les barrières.','Inversez sur les flèches vertes pour passer au milieu.','Inversez sur les flèches vertes pour attraper le colis en vol.','Touchez pour descendre !','Inversez un peu plus tôt.','Passez la barrière avant de revenir.','Inversez sur les flèches vertes pour passer au milieu.','Tournée {n}','Tout est livré !','Les Amandiers','Brise marine','Les Érables','Le Couchant','Nouveau record !'
    ],
    de:[
      'Salto-Kurier','Routen','Spielhilfe','Pause','Schließen','Ton an','Ton aus','Umdrehen','Leertaste','Üben','Endlos','Routen','Nochmal','Weiter','Nächste','Start','Zugestellt!','Alle Pakete!','Gegen die Sperre!','Übung beendet','Rekord','Pakete','Beste Serie','Treffer','Langsamer, ohne Stopp bei Treffern. Kein Eintrag in die Wertung.',
      'Tippe zum Hochspringen!','Lauf zur Flagge. Für alle Pakete gibt es drei Sterne.','Tippe oder drücke die Leertaste, um die Schwerkraft umzukehren und den Sperren auszuweichen.','Wechsle bei den grünen Pfeilen und flieg durch die Mitte.','Wechsle bei den grünen Pfeilen für ein Paket in der Luft.','Tippe erneut für unten!','Wechsle etwas früher.','Warte, bis du ganz an der Sperre vorbei bist.','Wechsle bei den grünen Pfeilen für die Mitte.','Route {n}','Alles zugestellt!','Mandelweg','Seebrise','Ahornberg','Abendrot','Neuer Rekord!'
    ],
    es:[
      'Correo al revés','Rutas','Cómo jugar','Pausa','Cerrar','Activar sonido','Silenciar','Girar','Espacio','Práctica','Sin fin','Rutas','Reintentar','Seguir','Siguiente','Salir a correr','¡Entregado!','¡Todos los paquetes!','¡Choque!','Fin de la práctica','Récord','Paquetes','Mejor racha','Choques','Más lento, sin parar al chocar y sin guardar récords.',
      '¡Toca para subir!','Llega a la bandera. Recoge todos los paquetes para ganar tres estrellas.','Toca o pulsa Espacio para invertir la gravedad y evitar las barreras.','Gira en las flechas verdes para pasar por el centro.','Gira en las flechas verdes para atrapar el paquete en el aire.','¡Toca para bajar!','Gira un poco antes.','Pasa la barrera antes de volver.','Gira en las flechas verdes para pasar por el centro.','Ruta {n}','¡Todo entregado!','Almendros','Brisa marina','Los Arces','Ocaso','¡Nuevo récord!'
    ],
    'pt-BR':[
      'Entrega de ponta-cabeça','Rotas','Como jogar','Pausa','Fechar','Ativar som','Silenciar','Virar','Espaço','Treino','Infinito','Rotas','Repetir','Continuar','Próxima','Partir','Entregue!','Todos os pacotes!','Bateu na barreira!','Fim do treino','Recorde','Pacotes','Melhor série','Batidas','Mais devagar, sem parar nas batidas e sem salvar recordes.',
      'Toque para subir!','Chegue à bandeira. Pegue todos os pacotes para ganhar três estrelas.','Toque ou aperte Espaço para inverter a gravidade e desviar das barreiras.','Vire nas setas verdes para passar pelo meio.','Vire nas setas verdes para pegar o pacote no ar.','Toque de novo para descer!','Vire um pouco antes.','Passe pela barreira antes de voltar.','Vire nas setas verdes para passar pelo meio.','Rota {n}','Tudo entregue!','Amendoeiras','Brisa do mar','Colina do Bordo','Pôr do Sol','Novo recorde!'
    ],
    "vi": [
      "Bưu kiện lật nhào", "Đường", "Cách chơi", "Tạm dừng", "Đóng", "Bật âm", "Tắt âm", "Nhấn để lật", "Phím cách", "Luyện tập", "Vô tận", "Đường", "Thử lại", "Tiếp tục",
      "Tiếp", "Đi", "Đã giao!", "Tất cả các gói hàng!", "Bị trúng rào chắn", "Luyện tập xong rồi", "Kỷ lục", "Hộp", "Đoạn tốt nhất", "Trúng", "Chậm hơn, không dừng lại khi bị đánh. Không có điểm ghi.",
      "Nhấn để lật lên!", "Đến cờ đi. Lấy hết những gói đồ để có 3 sao.", "Nhấn hoặc nhấn Space để lật trọng lực và tránh những rào cản có dải.", "Lật mũi tên xanh để đi qua giữa.",
      "Lật mũi tên xanh để nhận một gói hàng trên không.", "Nhấn lại để lật xuống!", "Cố gắng lật sớm hơn một chút.", "Dọn dẹp hàng rào trước khi quay lại.",
      "Lật mũi tên xanh để đi qua giữa.", "Đường {n}", "Tất cả đã được giao!", "Đường Almond", "Gió biển", "Đồi Maple", "Đường Sunset", "Kỷ lục mới!"
    ],
    "tr": [
      "Takla atan paket", "Rotalar", "Nasıl oynanır", "Duraklat", "Kapat", "Ses açık", "Ses kapalı", "Döndürmek için dokun", "Boşluk", "Alıştırma", "Sonsuz", "Rotalar",
      "Tekrar dene", "Devam et", "İleri", "Başla", "Teslim edildi!", "Tüm paketler!", "Bariyer vurdu", "Pratik bitti", "Rekor", "Paketler", "En iyi seri", "İsabet",
      "Yavaş bir tempo, vuruşlarda durma. Puan kaydedilmedi.", "Yükseğe dönmek için dokun!", "Bayrağa ulaş. Üç yıldız için her paketi topla.", "Yer çekimini tersine çevirmek için dokun veya Boşluk tuşuna bas. Çizgili engellerden kaç.",
      "Ortadan geçmek için yeşil okları çevir.", "Yeşil okları çevirin. Havada bir paket var.", "Aşağıya dönmek için tekrar dokun!", "Biraz daha erken dönmeye çalış.",
      "Geri dönmeden bariyeri temizle.", "Ortadan geçmek için yeşil okları çevir.", "Yol {n}", "Hepsi teslim edildi!", "Almond Lane", "Deniz rüzgarı", "Maple Leaf",
      "Günbatımı", "Yeni rekor!"
    ],
    "id": [
      "Paket Berguling", "Rute", "Cara bermain", "Jeda", "Tutup", "Suara aktif", "Suara mati", "Tap untuk melipat", "Spasi", "Latihan", "Tanpa batas", "Rute", "Coba lagi",
      "Lanjutkan", "Lanjut", "Mulai", "Diantar!", "Semua paket!", "Barrier tertembak", "Latihan selesai", "Terbaik", "Paket", "Jalur terbaik", "Kena", "Perlahan, tidak berhenti pada hits. Tidak ada skor yang tersimpan.",
      "Sentuh untuk melipat!", "Mencapai bendera. Kumpulkan setiap paket untuk tiga bintang.", "Tekan atau tekan Space untuk merubah gravitasi dan menghindari hambatan bergaris.",
      "Flip pada panah hijau untuk melewati tengah.", "Lipat pada panah hijau untuk paket di udara.", "Tekan lagi untuk melipat ke bawah!", "Cobalah untuk melipat sedikit lebih cepat.",
      "Bersihkan penghalang sebelum kembali.", "Flip pada panah hijau untuk pergi melalui tengah.", "Rute {n}", "Semuanya dikirim!", "Almond Lane", "Angin Laut",
      "Maple Leaf", "Di malam hari", "Rekor baru!"
    ],
    "zh-TW": [
      "翻轉小快遞", "路線簿", "怎麼玩", "暫停", "關閉", "開啟聲音", "關閉聲音", "點選翻轉", "空格", "練習", "無盡", "送件", "再來一次", "繼續", "下一站", "出發", "送達啦！", "全都收齊啦！", "撞到路障了", "練習結束", "最佳", "包裹", "最長連收",
      "碰撞", "慢速奔跑，撞到也能繼續，不計成績", "點一下，翻上去！", "跑到旗子就送達，收齊包裹得三星。", "點選或按空格切換重力，躲開條紋路障。", "踩到綠色箭頭時翻轉，從中間穿過。", "在綠色箭頭處翻轉，收空中包裹。", "再點一下，翻下去！", "下次提前一點翻。", "等完全越過路障再翻。",
      "在綠箭頭處起跳，穿過中間。", "路線 {n}", "全部送達！", "杏仁巷", "海風街", "楓葉坡", "晚霞裡", "新紀錄！"
    ],
    "ru": [
      "Кувырком по почте", "Маршруты", "Как играть", "Пауза", "Закрыть", "Звук вкл.", "Звук выкл.", "Нажмите, чтобы перевернуть", "Пробел", "Тренировка", "Без конца",
      "Маршруты", "Ещё раз", "Продолжить", "Далее", "Старт", "Доставлено!", "Все посылки!", "Барьерный удар", "Практика", "Рекорд", "Посылки", "Лучшая серия", "Попадания",
      "Медленный темп, не останавливаться на ударах. Нет сохраненных результатов.", "Нажмите, чтобы перевернуть!", "Добиться флага. Соберите каждый пакет для трех звезд.",
      "Нажмите или нажмите пробел, чтобы перевернуть гравитацию и уклоняться полосатых барьеров.", "Перевернуть на зеленые стрелки, чтобы пройти через середину.",
      "Перевернуть на зеленые стрелки для пакета в воздухе.", "Нажмите еще раз, чтобы перевернуть вниз!", "Попробуй перевернуть немного раньше.", "Очистить барьер перед переворачиванием назад.",
      "Перевернуть на зеленые стрелки, чтобы пройти через середину.", "Дорога {n}", "Все доставлено!", "Алмонд-лейн", "Морской бриз", "Мейпл-Хилл", "Сансет Роу",
      "Новый рекорд!"
    ],
    "it": [
      "Pacchi acrobatici", "Rotte", "Come si gioca", "Pausa", "Chiudi", "Audio attivo", "Audio spento", "Toccare per capovolgere", "Spazio", "Allenamento", "Infinito",
      "Rotte", "Riprova", "Riprendi", "Avanti", "Via", "Consegnato!", "Tutti i pacchi!", "Colpito dalla barriera", "Pratica su", "Record", "Pacchi", "La migliore striscia",
      "Colpi", "Ritmo più lento, nessun arresto sui colpi. Nessun punteggio salvato.", "Toccare per capovolgere!", "Raggiungi la bandiera. Raccogliere ogni pacchetto per tre stelle.",
      "Toccare o premere Spazio per capovolgere la gravità e schivare barriere a strisce.", "Girare le frecce verdi per passare attraverso il centro.",
      "Girare le frecce verdi per un pacchetto in aria.", "Toccare di nuovo per capovolgere!", "Prova a girare un po' prima.", "Liberate la barriera prima di tornare indietro.",
      "Girare le frecce verdi per passare attraverso il centro.", "La strada {n}", "Tutto consegnato!", "Almond Grove, NY", "Brezza di mare", "Hotel a Maple Leaf",
      "Nel tramonto", "Nuovo record!"
    ]
  };
  const messages={};
  for(const [lang,values] of Object.entries(data)){
    if(keys.length!==values.length)throw Error(lang);
    messages[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  }
  BooplandI18n.register('ceiling-run',messages);
})();
