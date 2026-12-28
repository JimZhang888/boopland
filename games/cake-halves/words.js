(() => {
  const keys = 'title help close swipe avoid tolerance how rules run keys book level mix streak best record retry next again perfect good missed hit short clear sound mute release saved gold'.split(' ');
  const messages = {
    'zh-CN': [
      '蛋糕分一分','怎么玩','关闭','划一刀，分给它们吧','避开糖星','允许误差 ±{n}%',
      '按住拖出一条直线，松手切开。把手指移回起点就能取消。','两块的面积要接近上方比例，哪块大都行。避开带虚线圈的糖星。误差越小，星星越多！',
      '随机连胜中，每盘只有一刀。切偏或碰到糖星，连胜就结束了。','选中蛋糕后，按 ← → 旋转，↑ ↓ 平移，回车切开，Esc 取消。',
      '甜点册','第 {n} 关','随机连胜','连胜 {n}','最佳','最高连胜 {n}','再切一次','下一盘','再来一局','分毫不差！','切得好！','差了 {n}%','碰到糖星了','划过蛋糕再松手','36 盘全部完成！','开启声音','关闭声音','松手切开','上次的切线','好准！'
    ],
    en: [
      'Cake for Two','How to play','Close','Swipe to share the cake','Avoid the stars','Margin ±{n}%',
      'Drag a straight line and release to slice. Return to the start to cancel.','Match the two areas to the order above, in either direction. Keep clear of the circled sugar stars. Closer cuts earn more stars!',
      'In Shuffle, you get one cut per cake. A miss or a broken sugar star ends your streak.','Focus the cake. Use ← → to rotate, ↑ ↓ to shift, Enter to cut and Esc to cancel.',
      'Cake book','Level {n}','Shuffle','Streak {n}','Best','Best streak {n}','Retry','Next cake','Play again','Spot on!','Nice cut!','Off by {n}%','Sugar star hit!','Swipe across the cake','All 36 served!','Enable sound','Mute','Release to cut','Your last cut','Great aim!'
    ],
    ja: [
      'ケーキわけっこ','遊び方','閉じる','スワイプして分けよう','星をよけて','誤差 ±{n}%',
      '直線を引いて離すと切れます。始点に戻すとキャンセル。','上の割合に合わせて分けましょう。どちらが大きくてもOK。丸い枠の砂糖の星はよけてね。誤差が小さいほど高評価！',
      'シャッフルでは一皿につき一度だけ。割合を外したり砂糖の星に触れたりすると連勝ストップ。','ケーキを選んで ← → で回転、↑ ↓ で移動、Enter で切る、Esc でキャンセル。',
      'ケーキ帳','ステージ {n}','シャッフル','{n} 連勝','ベスト','最高 {n} 連勝','切り直す','次のケーキ','もう一度','ぴったり！','いいね！','誤差 {n}%','星に当たった！','ケーキを横切ってね','全36皿クリア！','音をオン','音をオフ','離して切ろう','前の切り口','おみごと！'
    ],
    ko: [
      '케이크 나누기','게임 방법','닫기','손가락으로 그어 나눠요','별을 피하세요','오차 ±{n}%',
      '직선을 그린 뒤 놓으면 잘려요. 시작점으로 돌아가면 취소돼요.','위의 비율에 맞게 나눠요. 어느 쪽이 커도 괜찮아요. 점선 안의 설탕 별을 피하세요. 정확할수록 별을 더 받아요!',
      '무작위 도전에서는 한 번만 자를 수 있어요. 비율이 틀리거나 설탕 별에 닿으면 연승이 끝나요.','케이크에 포커스를 두고 ← → 회전, ↑ ↓ 이동, Enter 자르기, Esc 취소.',
      '케이크 수첩','{n}단계','무작위 도전','{n}연승','최고','최고 {n}연승','다시 자르기','다음 케이크','다시 도전','딱 맞아요!','잘했어요!','오차 {n}%','별에 닿았어요!','케이크를 가로질러 그어요','36개 모두 성공!','소리 켜기','소리 끄기','놓으면 잘려요','지난 자국','정확해요!'
    ],
    fr: [
      'Gâteau à deux','Comment jouer','Fermer','Glisse pour partager','Évite les étoiles','Marge ±{n} %',
      'Trace une droite et relâche pour couper. Reviens au départ pour annuler.','Respecte les proportions indiquées, dans un sens ou dans l’autre. Évite les étoiles en sucre entourées. La précision rapporte des étoiles !',
      'En mode aléatoire, tu as un seul essai par gâteau. Une erreur ou une étoile touchée met fin à la série.','Sélectionne le gâteau. ← → pour pivoter, ↑ ↓ pour déplacer, Entrée pour couper et Échap pour annuler.',
      'Album','Niveau {n}','Aléatoire','Série de {n}','Record','Meilleure série : {n}','Réessayer','Suivant','Rejouer','Pile juste !','Bien joué !','Écart de {n} %','Étoile touchée !','Traverse le gâteau','36 gâteaux servis !','Activer le son','Couper le son','Relâche pour couper','Dernière coupe','Quel talent !'
    ],
    de: [
      'Kuchen für zwei','So geht’s','Schließen','Wische zum Teilen','Sterne meiden','Toleranz ±{n} %',
      'Ziehe eine gerade Linie und lass los. Zum Abbrechen ziehst du zurück zum Start.','Teile den Kuchen im gezeigten Verhältnis. Die Seite ist egal. Meide die umkreisten Zuckersterne. Je genauer der Schnitt, desto mehr Sterne!',
      'Im Zufallsspiel hast du pro Kuchen einen Schnitt. Bei einem Fehler oder einem Treffer auf einen Zuckerstern endet die Serie.','Kuchen auswählen, mit ← → drehen, mit ↑ ↓ verschieben, Eingabe zum Schneiden, Esc zum Abbrechen.',
      'Kuchenbuch','Stufe {n}','Zufallsspiel','Serie {n}','Bestwert','Beste Serie {n}','Noch mal','Weiter','Neu spielen','Punktlandung!','Gut geteilt!','Um {n} % daneben','Stern getroffen!','Über den Kuchen wischen','Alle 36 geschafft!','Ton an','Ton aus','Zum Teilen loslassen','Letzter Schnitt','Sehr präzise!'
    ],
    es: [
      'Pastel para dos','Cómo jugar','Cerrar','Desliza para repartir','Evita las estrellas','Margen ±{n} %',
      'Traza una recta y suelta para cortar. Vuelve al inicio para cancelar.','Ajusta las áreas a las proporciones indicadas, en cualquier orden. Esquiva las estrellas de azúcar rodeadas por círculos. ¡La precisión da más estrellas!',
      'En modo aleatorio tienes un corte por pastel. La racha termina si fallas o tocas una estrella de azúcar.','Selecciona el pastel. Usa ← → para girar, ↑ ↓ para mover, Intro para cortar y Esc para cancelar.',
      'Recetario','Nivel {n}','Aleatorio','Racha de {n}','Récord','Mejor racha de {n}','Reintentar','Siguiente','Otra vez','¡Exacto!','¡Bien hecho!','Error del {n} %','¡Tocaste una estrella!','Desliza sobre el pastel','¡36 pasteles listos!','Activar sonido','Silenciar','Suelta para cortar','Último corte','¡Qué precisión!'
    ],
    'pt-BR': [
      'Bolo para dois','Como jogar','Fechar','Deslize para dividir','Desvie das estrelas','Margem ±{n}%',
      'Trace uma reta e solte para cortar. Volte ao início para cancelar.','Divida as áreas nas proporções indicadas, em qualquer ordem. Evite as estrelas de açúcar circuladas. Quanto mais precisão, mais estrelas!',
      'No modo aleatório, você tem um corte por bolo. Um erro ou um toque na estrela encerra a sequência.','Selecione o bolo. Use ← → para girar, ↑ ↓ para mover, Enter para cortar e Esc para cancelar.',
      'Receitas','Fase {n}','Aleatório','Sequência de {n}','Recorde','Melhor sequência de {n}','Repetir','Próximo','Jogar de novo','Na medida!','Muito bem!','Erro de {n}%','Tocou na estrela!','Deslize sobre o bolo','36 bolos servidos!','Ativar som','Silenciar','Solte para cortar','Último corte','Que precisão!'
    ],
    "vi": [
      "Chia bánh kem", "Cách chơi", "Đóng", "Đưa tay ra để chia bánh", "Đừng nhìn vào những ngôi sao", "Lề ±{n}%", "Kéo một đường thẳng và thả để cắt. Quay lại bắt đầu để hủy bỏ.",
      "Đặt hai vùng theo thứ tự trên, theo bất kỳ hướng nào. Đừng đến gần những ngôi sao đường. Cắt gần hơn sẽ có nhiều ngôi sao hơn!", "Trong Shuffle, mỗi bánh có một miếng, nếu bỏ lỡ hay bị vỡ ngôi sao đường thì sẽ kết thúc chuỗi.",
      "Tập trung vào bánh. Dùng ← → để xoay, ↑ ↓ để dịch chuyển, Enter để cắt và Esc để hủy bỏ.", "Quyển bánh", "Màn {n}", "Trộn", "{n} lần", "Kỷ lục", "Điểm cao nhất {n}",
      "Thử lại", "Bánh tiếp theo", "Chơi lại", "Đúng rồi!", "Cắt đẹp đấy!", "Tắt {n}%", "Sugar star bị trúng!", "Đẩy qua bánh", "Tất cả 36 người đã phục vụ!",
      "Bật âm", "Tắt tiếng", "Thả ra để cắt", "Cắt cuối cùng của anh", "Đánh tốt lắm!"
    ],
    "tr": [
      "Pastayı böl", "Nasıl oynanır", "Kapat", "Pastayı paylaşmak için kaydır", "Yıldızlardan kaçının", "Marjin ±% {n}", "Düz çizgi çiz ve parçalamak için bırak. İptal etmek için başlangıça dön.",
      "İki alanı üstteki sıraya göre, her iki yönde de eşleştir. Çevrelenmiş şeker yıldızlarından uzak dur. Daha yakın kesikler daha fazla yıldız kazanır!",
      "Shuffle'da her pasta için bir parça alırsın, kaçırdığın ya da kırdığın bir şeker yıldızı senin serini sonlandırır.", "Pastayı odakla. Kullan ← → döndürmek için, ↑ ↓ kaydırmak için, Enter kesmek için ve Esc iptal etmek için.",
      "Pasta kitabı", "Bölüm {n}", "Karıştır", "{n}'yi vurun", "Rekor", "En iyi seri {n}", "Tekrar dene", "Sıradaki pasta", "Tekrar oyna", "Tam da doğru!", "Güzel kesti!",
      "%{n}'lik bir azalma", "Şeker yıldızı vurdu!", "Pastayı kaydır", "36'nın hepsi servis edildi!", "Sesi aç", "Sessize al", "Kestirmek için bırak", "Son kesilin",
      "İyi nişan aldın!"
    ],
    "id": [
      "Bagi Kue", "Cara bermain", "Tutup", "Seret untuk membagi kue", "Hindari bintang-bintang", "Margin ±{n}%", "Seret garis lurus dan lepaskan untuk memotong. Kembali ke awal untuk membatalkan.",
      "Sesuaikan dua area dengan urutan di atas, dalam kedua arah. Jauhi bintang gula yang berbentuk lingkaran. Cut yang lebih dekat mendapatkan lebih banyak bintang!",
      "Di Shuffle, kau mendapatkan satu potongan per kue, jika kau melewatkan atau pecah, kau akan kehilangan.", "Fokus pada kue. Gunakan ← → untuk memutar, ↑ ↓ untuk memindahkan, Enter untuk memotong dan Esc untuk membatalkan.",
      "Buku kue", "Level {n}", "Acak", "Streak {n}", "Terbaik", "Kemenangan beruntun tertinggi {n}", "Coba lagi", "Kue berikutnya", "Main lagi", "Tepat sekali!",
      "Cut yang bagus!", "Dimatikan oleh {n}%", "Bintang gula tertembak!", "Seret melewati kue", "Semua 36 dilayani!", "Aktifkan suara", "Bisukan", "Lepaskan untuk memotong",
      "Cut terakhir Anda", "Aim yang bagus!"
    ],
    "zh-TW": [
      "蛋糕分一分", "怎麼玩", "關閉", "劃一刀，分給它們吧", "避開糖星", "允許誤差 ±{n}%", "按住拖出一條直線，鬆手切開。把手指移回起點就能取消。", "兩塊的面積要接近上方比例，哪塊大都行。避開帶虛線圈的糖星。誤差越小，星星越多！", "隨機連勝中，每盤只有一刀。切偏或碰到糖星，連勝就結束了。",
      "選中蛋糕後，按 ← → 旋轉，↑ ↓ 平移，回車切開，Esc 取消。", "甜點冊", "第 {n} 關", "隨機連勝", "連勝 {n}", "最佳", "最高連勝 {n}", "再切一次", "下一盤", "再來一局", "分毫不差！", "切得好！", "差了 {n}%", "碰到糖星了", "劃過蛋糕再鬆手",
      "36 盤全部完成！", "開啟聲音", "關閉聲音", "鬆手切開", "上次的切線", "好準！"
    ],
    "ru": [
      "Раздели торт", "Как играть", "Закрыть", "Перетащить, чтобы поделиться торт", "Избегайте звезд", "Разница ±{n}%", "Перетащить прямую линию и отпустить, чтобы разрезать. Вернитесь в начало, чтобы отменить.",
      "Сопоставьте две области по порядку выше, в любом направлении. Держитесь подальше от обтянутых звезд сахара. Более близкие сокращения зарабатывают больше звезд!",
      "В Shuffle, вы получаете один кусок на торт. Промах или сломанный сахар звезда заканчивает свою серию.", "Сфокусировать торт. Извлечение ← → для поворота, ↑ ↓ для смещения, Enter для вырезания и Esc для отмены.",
      "Торт-книга", "Уровень {n}", "Перемешать", "Стрик {n}", "Рекорд", "Лучшая серия {n}", "Ещё раз", "Следующий торт", "Ещё раз", "Точно!", "Хорошая резка!",
      "Снижение на {n}%", "Сахарная звезда!", "Перетащить через торт", "Все 36 подано!", "Включить звук", "Без звука", "Отпуск для отрезки", "Ваш последний разрез",
      "Отличная цель!"
    ],
    "it": [
      "Taglia la torta", "Come si gioca", "Chiudi", "Scorri per condividere la torta", "Evitare le stelle", "Margine di ±{n}%", "Trascinare una linea retta e rilasciare per tagliare. Torna all'inizio per annullare.",
      "Abbina le due aree all'ordine sopra, in entrambe le direzioni. Tenere lontano dalle stelle di zucchero cerchiato. Tagli più stretti guadagnano più stelle!",
      "In Shuffle, si ottiene un taglio per torta.Un fallo o una stella di zucchero rotto termina la vostra striscia.", "Mettere a fuoco la torta. Uso ← → per ruotare, ↑ ↓ per spostare, Invio per tagliare e Esc per annullare.",
      "Il libro dei dolci", "Livello {n}", "Mescola", "Streak {n}", "Record", "Migliore striscia {n}", "Riprova", "La prossima torta", "Rigioca", "Esatto!", "Bel taglio!",
      "Sconto del {n}%", "Abbiamo trovato Sugar Star.", "Scorri attraverso la torta", "Tutti i 36 serviti!", "Attiva audio", "Silenzia", "Rilasciare per tagliare",
      "Il tuo ultimo taglio", "Ottimo il tiro!"
    ]
  };
  BooplandI18n.register('cake-halves', Object.fromEntries(Object.entries(messages).map(
    ([lang, list]) => [lang, Object.fromEntries(keys.map((key,i)=>[key,list[i]]))]
  )));
})();
