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
      "Chia bánh kem", "Cách chơi", "Đóng", "Vuốt một đường để chia bánh", "Tránh sao đường", "Sai số ±{n}%", "Giữ và kéo một đường thẳng, thả ra để cắt. Đưa ngón tay về điểm đầu để hủy.",
      "Chia bánh theo tỉ lệ diện tích ở trên. Miếng nào lớn hơn cũng được. Tránh các ngôi sao đường có vòng nét đứt. Sai số càng nhỏ, càng nhiều sao!", "Khi chơi chuỗi thắng ngẫu nhiên, mỗi bánh chỉ được cắt một lần. Nếu sai số quá lớn hoặc cắt trúng sao đường, chuỗi thắng kết thúc.",
      "Chọn bánh. Dùng ← → để xoay, ↑ ↓ để di chuyển đường cắt. Enter để cắt, Esc để hủy.", "Sổ bánh", "Màn {n}", "Chuỗi ngẫu nhiên", "Chuỗi {n}", "Kỷ lục", "Chuỗi tốt nhất {n}",
      "Thử lại", "Bánh tiếp theo", "Chơi lại", "Chuẩn tuyệt đối!", "Cắt đẹp đấy!", "Lệch {n}%", "Cắt trúng sao đường!", "Vuốt qua bánh rồi thả tay", "Đã chia đủ 36 chiếc bánh!",
      "Bật âm", "Tắt tiếng", "Thả ra để cắt", "Đường cắt trước", "Rất chuẩn!"
    ],
    "tr": [
      "Pastayı böl", "Nasıl oynanır", "Kapat", "Pastayı tek çizgiyle böl", "Şeker yıldızlara dikkat", "Hata payı ±%{n}", "Basılı tutup düz bir çizgi çek ve kesmek için bırak. İptal etmek için parmağını başlangıca geri götür.",
      "Dilimlerin alanı üstteki orana uysun. Büyük dilim iki tarafta da olabilir. Kesik çizgili halkalardaki şeker yıldızlara değme. Hata ne kadar azsa o kadar çok yıldız kazanırsın!",
      "Rastgele seride her pastayı tek seferde kes. Hata payını aşarsan veya şeker yıldıza değersen seri biter.", "Pastayı seç. Çizgiyi ← → ile döndür, ↑ ↓ ile kaydır. Enter keser, Esc iptal eder.",
      "Pasta kitabı", "Bölüm {n}", "Rastgele seri", "Seri {n}", "Rekor", "En iyi seri {n}", "Tekrar dene", "Sıradaki pasta", "Tekrar oyna", "Tam isabet!", "Güzel kestin!",
      "Sapma %{n}", "Şeker yıldıza değdin!", "Pastanın üzerinden kaydırıp bırak", "36 pastayı da böldün!", "Sesi aç", "Sessize al", "Kesmek için bırak", "Önceki kesik",
      "Çok isabetli!"
    ],
    "id": [
      "Bagi Kue", "Cara bermain", "Tutup", "Usap untuk membagi kue", "Hindari bintang gula", "Toleransi ±{n}%", "Tekan dan tarik garis lurus. Lepaskan untuk memotong atau kembali ke titik awal untuk membatalkan.",
      "Bagi luas kue sesuai rasio di atas. Bagian yang lebih besar boleh di sisi mana pun. Hindari bintang gula dalam lingkaran putus-putus. Makin tepat, makin banyak bintang!",
      "Dalam seri acak, kamu hanya boleh mengiris sekali per kue. Jika melampaui toleransi atau mengenai bintang gula, seri berakhir.", "Pilih kue. Gunakan ← → untuk memutar garis dan ↑ ↓ untuk menggesernya. Enter untuk memotong, Esc untuk batal.",
      "Buku kue", "Level {n}", "Seri acak", "Beruntun {n}", "Terbaik", "Rekor beruntun {n}", "Coba lagi", "Kue berikutnya", "Main lagi", "Tepat sekali!",
      "Potongan bagus!", "Selisih {n}%", "Bintang gula terkena!", "Usap melintasi kue lalu lepas", "Semua 36 kue selesai!", "Aktifkan suara", "Bisukan", "Lepaskan untuk memotong",
      "Garis sebelumnya", "Nyaris sempurna!"
    ],
    "zh-TW": [
      "蛋糕分一分", "怎麼玩", "關閉", "劃一刀，分給它們吧", "避開糖星", "允許誤差 ±{n}%", "按住拖出一條直線，鬆手切開。把手指移回起點就能取消。", "兩塊的面積要接近上方比例，哪塊大都行。避開帶虛線圈的糖星。誤差越小，星星越多！", "隨機連勝中，每盤只有一刀。切偏或碰到糖星，連勝就結束了。",
      "選中蛋糕後，按 ← → 旋轉，↑ ↓ 平移，回車切開，Esc 取消。", "甜點冊", "第 {n} 關", "隨機連勝", "連勝 {n}", "最佳", "最高連勝 {n}", "再切一次", "下一盤", "再來一局", "分毫不差！", "切得好！", "差了 {n}%", "碰到糖星了", "劃過蛋糕再鬆手",
      "36 盤全部完成！", "開啟聲音", "關閉聲音", "鬆手切開", "上次的切線", "好準！"
    ],
    "ru": [
      "Раздели торт", "Как играть", "Закрыть", "Проведи линию и раздели торт", "Не задень звёзды", "Допуск ±{n}%", "Проведи прямую линию и отпусти, чтобы разрезать торт. Для отмены верни палец в точку начала.",
      "Раздели торт по площади в пропорции, указанной сверху. Большой кусок может быть с любой стороны. Не задень сахарные звёзды в пунктирных кругах. Чем точнее разрез, тем больше звёзд!",
      "В случайной серии на каждый торт даётся один разрез. Превысишь допуск или заденешь сахарную звезду — серия прервётся.", "Выбери торт. Клавиши ← → поворачивают линию, ↑ ↓ сдвигают. Enter — разрезать, Esc — отменить.",
      "Альбом", "Уровень {n}", "Случайная серия", "Серия {n}", "Рекорд", "Лучшая серия {n}", "Ещё раз", "Следующий торт", "Ещё раз", "Точно в цель!", "Отличный разрез!",
      "Ошибка {n}%", "Задета сахарная звезда!", "Проведи через торт и отпусти", "Все 36 тортов разделены!", "Включить звук", "Без звука", "Отпусти, чтобы разрезать", "Прошлый разрез",
      "Очень точно!"
    ],
    "it": [
      "Taglia la torta", "Come si gioca", "Chiudi", "Scorri per dividere la torta", "Evita le stelle", "Margine ±{n}%", "Tieni premuto e traccia una linea retta. Rilascia per tagliare o torna al punto di partenza per annullare.",
      "Dividi la torta secondo le percentuali in alto. La parte più grande può stare da entrambi i lati. Evita le stelle di zucchero nei cerchi tratteggiati. Più il taglio è preciso, più stelle ottieni!",
      "Nella serie casuale hai un solo taglio per torta. Se superi il margine di errore o tocchi una stella di zucchero, la serie finisce.", "Seleziona la torta. Usa ← → per ruotare la linea, ↑ ↓ per spostarla, Invio per tagliare ed Esc per annullare.",
      "Ricettario", "Livello {n}", "Serie casuale", "Serie {n}", "Record", "Serie record {n}", "Riprova", "Torta successiva", "Rigioca", "Precisione assoluta!", "Bel taglio!",
      "Errore del {n}%", "Hai toccato una stella!", "Attraversa la torta, poi rilascia", "Hai diviso tutte le 36 torte!", "Attiva audio", "Silenzia", "Rilascia per tagliare",
      "Ultimo taglio", "Che precisione!"
    ]
  };
  keys.push('aim','pinned','pinHelp');
  const pinLabels= [
    "划一刀，或轻点蛋糕插针|Slice, or tap to pin|なぞるか、タップでピン|긋거나 눌러 핀 놓기|Tracez, ou touchez pour épingler|Ziehen oder per Tipp fixieren|Traza o toca para fijar|Risque ou toque para fixar|Vạch hoặc chạm để ghim|Çiz veya dokunup sabitle|Iris atau ketuk untuk pin|劃一刀，或輕點蛋糕插針|Проведи или поставь булавку|Taglia o tocca per fissare".split('|'),
    "再点切开 · 点针取消|Tap to slice · pin cancels|もう一度で切る・ピンで取消|다시 눌러 자르기 · 핀은 취소|Touchez pour couper · épingle annule|Tippen schneidet · Pin löst|Toca para cortar · pin cancela|Toque para cortar · pino cancela|Chạm để cắt · ghim để hủy|Dokun kes · pimle iptal|Ketuk untuk iris · pin batal|再點切開 · 點針取消|Касание режет · булавка отменяет|Tocca per tagliare · spillo annulla".split('|'),
    "轻点蛋糕固定刀尖。再按住别处绕针调整，松开切。点针或 Esc 取消，左右键也能转刀。|Tap cake to pin. Hold elsewhere and pivot around the pin, then release to cut. Tap pin or Esc to cancel. ← → rotate too.|ケーキをタップしてピンを置き、別の場所を押して回し、離して切ります。ピンかEscで取消。← →でも回転。|케이크를 눌러 고정한 뒤 다른 곳에서 돌리고 떼어 잘라요. 핀이나 Esc로 취소, ← →로도 회전해요.|Touchez le gâteau pour le fixer. Maintenez ailleurs et pivotez, relâchez pour couper. Épingle ou Échap pour annuler. ← → pour tourner.|Kuchen antippen, anderswo halten und um den Pin drehen. Loslassen schneidet. Pin oder Esc bricht ab. ← → drehen auch.|Toca el pastel para fijar un punto. Mantén en otro sitio, gira y suelta para cortar. Pin o Esc cancela. ← → para girar.|Toque no bolo para fixar. Segure em outro ponto, gire e solte para cortar. Pino ou Esc cancela. ← → para girar.|Chạm bánh để ghim. Giữ chỗ khác, xoay rồi thả để cắt. Chạm ghim hoặc Esc để hủy. ← → để xoay.|Pastaya dokun ve sabitle. Başka yerde tut, çevir, kesmek için bırak. Pim veya Esc iptal eder. ← → döndürür.|Ketuk kue untuk memasang pin. Tahan di tempat lain, putar lalu lepas untuk memotong. Pin atau Esc membatalkan. ← → memutar.|輕點蛋糕固定刀尖。再按住別處繞針調整，鬆開切。點針或 Esc 取消，左右鍵也能轉刀。|Поставь булавку на торт. Зажми в другом месте, поверни и отпусти. Булавка или Esc отменяет. ← → поворачивают.|Tocca la torta per fissare un punto. Tieni altrove, ruota e rilascia per tagliare. Spillo o Esc annulla. ← → per ruotare.".split('|'),
  ];
  ["zh-CN","en","ja","ko","fr","de","es","pt-BR","vi","tr","id","zh-TW","ru","it"].forEach((lang,i)=>messages[lang].push(...pinLabels.map(row=>row[i])));
  BooplandI18n.register('cake-halves', Object.fromEntries(Object.entries(messages).map(
    ([lang, list]) => [lang, Object.fromEntries(keys.map((key,i)=>[key,list[i]]))]
  )));
})();
