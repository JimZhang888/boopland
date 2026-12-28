(() => {
  const keys = 'title how sound levels reset hint close ok prev more level freed chain goal start link clear blocked route rule1 rule2 rule3 win golden all best personal next bird preview directions task'.split(' ');
  const entries = {
    'zh-CN': [
      '小鸟让一让','怎么玩','鸟鸣','选关','重来','提示','关闭','知道了','上一页','下一页',
      '第 {n} 关','已放飞','连飞','金羽毛目标','点小鸟，沿着喙的方向飞出枝头。','接着点闪光的小鸟，连飞！','先放飞前方没有同伴的小鸟。','碰头啦！先让挡路的同伴飞走。','这只前方是空的，点它试试。',
      '点小鸟，它会朝着喙指的方向直飞。清空枝头就过关。','只要前方还有同伴，隔着空位也会碰头。按住可看路线，移开手指取消。','刚被让出飞路的小鸟会闪光。接着点它就能连飞。连飞达到目标，过关时就能拿到金羽毛。',
      '全飞走啦！','金羽毛到手！','60 关全部飞过！','本局最长连飞 {n} / {goal}','本关最佳连飞 {n}','下一关','第 {r} 行第 {c} 列，朝{d}','有新方向了！按住小鸟，看看飞路。','右 右下 下 左下 左 左上 上 右上','小委托 · 连飞 {n} 只'
    ],
    en: [
      'Bird Parade','How to play','Birdsong','Levels','Retry','Hint','Close','Got it','Previous page','Next page',
      'Level {n}','Birds released','Chain','Gold feather target','Tap a bird to fly where its beak points.','Tap a sparkling bird next to keep the chain going!','Find a bird with a clear path.','Bump! Let the bird in the way fly first.','All clear! Tap this bird.',
      'Tap a bird to send it straight ahead, beak first. Clear all the branches.','Even a bird across a gap blocks the way. Hold to see the path. Slide off to cancel.','Birds you just freed sparkle. Tap one next to build a chain. Reach the target and finish the level for a gold feather.',
      'All clear!','Gold feather!','All 60 levels clear!','Longest chain {n} / {goal}','Level best {n}','Next','Row {r}, column {c}, facing {d}','New directions! Hold a bird to see its path.','right down-right down down-left left up-left up up-right','Side task · Link {n} birds'
    ],
    ja: [
      '小鳥のパレード','遊び方','さえずり','ステージ選択','やり直す','ヒント','閉じる','わかった','前のページ','次のページ',
      'ステージ {n}','飛んだ数','連続','金の羽の目標','小鳥をタップ！くちばしの向きに飛ぶよ。','次は光る小鳥をタップして連続で飛ばそう！','前に仲間がいない小鳥を探そう。','ごっつん！前の小鳥を先に飛ばそう。','この子の前は空いてるよ。タップしよう！',
      '小鳥をタップすると、くちばしの向きにまっすぐ飛ぶよ。全員飛ばせばクリア！','離れていても前に仲間がいるとぶつかるよ。長押しで道を確認。指をずらせばキャンセルできるよ。','道が開いた小鳥が光るよ。続けてタップすると連続記録が伸びるよ。目標に届いたらクリア時に金の羽を獲得！',
      'みんな飛んだよ！','金の羽を獲得！','全60ステージクリア！','今回の最長記録 {n} / {goal}','このステージの最高記録 {n}','次へ','{r}行{c}列、{d}向き','新しい向きだよ！長押しで道を見てみよう。','右 右下 下 左下 左 左上 上 右上','お題 · {n} 羽連続'
    ],
    ko: [
      '새들의 행진','게임 방법','새소리','단계 선택','다시 하기','힌트','닫기','확인','이전 페이지','다음 페이지',
      '{n}단계','날아간 새','연속','황금 깃털 목표','새를 누르면 부리가 가리키는 쪽으로 날아가요.','다음엔 반짝이는 새를 눌러 연속으로 날려 보세요!','앞이 탁 트인 새를 찾아보세요.','콩! 앞을 막은 새부터 날려 보세요.','앞이 비었어요. 이 새를 눌러 보세요.',
      '새를 누르면 부리가 가리키는 방향으로 곧장 날아가요. 모든 새를 날려 보내세요.','멀리 있어도 앞에 새가 있으면 부딪혀요. 길게 누르면 경로가 보여요. 손가락을 옆으로 밀면 취소돼요.','방금 길이 열린 새가 반짝여요. 바로 이어서 누르면 연속 기록이 올라가요. 목표를 채우고 단계를 완료하면 황금 깃털을 받아요.',
      '모두 날아갔어요!','황금 깃털 획득!','60단계 모두 완료!','이번 최장 연속 {n} / {goal}','이 단계 최고 기록 {n}','다음','{r}행 {c}열, {d} 방향','새로운 방향이에요! 길게 눌러 경로를 확인하세요.','오른쪽 오른쪽아래 아래 왼쪽아래 왼쪽 왼쪽위 위 오른쪽위','미션 · {n}마리 연속'
    ],
    fr: [
      'Volée d’oiseaux','Comment jouer','Chants','Niveaux','Rejouer','Indice','Fermer','Compris','Page précédente','Page suivante',
      'Niveau {n}','Envols','Série','Objectif plume d’or','Touche un oiseau. Il vole dans le sens de son bec.','Touche un oiseau qui brille pour continuer la série !','Cherche un oiseau qui a la voie libre.','Oups ! Fais partir celui qui bloque le passage.','La voie est libre ! Touche cet oiseau.',
      'Touche les oiseaux pour les faire partir tout droit, bec en avant. Vide toutes les branches.','Même à distance, un oiseau peut bloquer le passage. Maintiens le doigt pour voir le trajet. Glisse à côté pour annuler.','Les oiseaux que tu viens de libérer brillent. Touche ensuite l’un d’eux pour enchaîner. Atteins l’objectif et termine le niveau pour gagner la plume d’or.',
      'Tous envolés !','Plume d’or !','60 niveaux terminés !','Plus longue série {n} / {goal}','Record du niveau {n}','Suite','Ligne {r}, colonne {c}, direction {d}','Nouvelles directions ! Garde le doigt sur un oiseau pour voir son trajet.','droite bas-droite bas bas-gauche gauche haut-gauche haut haut-droite','Défi · Enchaîne {n} oiseaux'
    ],
    de: [
      'Vogelparade','Spielanleitung','Vogelstimmen','Levelwahl','Nochmal','Tipp','Schließen','Verstanden','Vorige Seite','Nächste Seite',
      'Level {n}','Abgeflogen','Serie','Ziel für die Goldfeder','Tippe einen Vogel an. Er folgt seinem Schnabel.','Tippe als Nächstes einen funkelnden Vogel an!','Finde einen Vogel mit freier Flugbahn.','Hoppla! Lass zuerst den Vogel im Weg losfliegen.','Freie Bahn! Tippe diesen Vogel an.',
      'Tippe die Vögel an. Sie fliegen geradeaus, dem Schnabel nach. Leere alle Äste.','Auch entfernte Vögel können im Weg sein. Gedrückt halten zeigt die Flugbahn. Zum Abbrechen wegziehen.','Vögel mit gerade frei gewordener Flugbahn funkeln. Tippe direkt danach einen davon an, um die Serie zu verlängern. Erreiche das Ziel und beende das Level für die Goldfeder.',
      'Alle ausgeflogen!','Goldfeder gewonnen!','Alle 60 Level geschafft!','Längste Serie {n} / {goal}','Levelrekord {n}','Weiter','Zeile {r}, Spalte {c}, Richtung {d}','Neue Richtungen! Halte einen Vogel gedrückt, um seine Flugbahn zu sehen.','rechts rechts-unten unten links-unten links links-oben oben rechts-oben','Auftrag · {n} in Folge'
    ],
    es: [
      'Desfile de aves','Cómo jugar','Trinos','Niveles','Reintentar','Pista','Cerrar','Entendido','Página anterior','Página siguiente',
      'Nivel {n}','En vuelo','Racha','Meta de la pluma de oro','Toca un ave. Volará hacia donde apunta su pico.','¡Toca un ave que brille para seguir la racha!','Busca un ave con el camino libre.','¡Uy! Deja que vuele primero el ave que estorba.','¡Vía libre! Toca esta ave.',
      'Toca las aves para que salgan en línea recta, con el pico por delante. Vacía las ramas.','Incluso a distancia, otra ave puede bloquear el paso. Mantén pulsado para ver la ruta. Desliza el dedo fuera para cancelar.','Las aves que acabas de desbloquear brillan. Toca una de ellas a continuación para alargar la racha. Alcanza la meta y completa el nivel para ganar la pluma de oro.',
      '¡Todas en vuelo!','¡Pluma de oro!','¡60 niveles superados!','Mejor racha {n} / {goal}','Récord del nivel {n}','Siguiente','Fila {r}, columna {c}, rumbo {d}','¡Nuevas direcciones! Mantén pulsada un ave para ver su ruta.','derecha abajo-derecha abajo abajo-izquierda izquierda arriba-izquierda arriba arriba-derecha','Reto · Enlaza {n} aves'
    ],
    'pt-BR': [
      'Desfile de aves','Como jogar','Canto das aves','Fases','Repetir','Dica','Fechar','Entendi','Página anterior','Próxima página',
      'Fase {n}','Voaram','Série','Meta da pena de ouro','Toque numa ave. Ela voa na direção do bico.','Toque numa ave que brilha para continuar a série!','Procure uma ave com o caminho livre.','Opa! Solte primeiro a ave que está no caminho.','Caminho livre! Toque nesta ave.',
      'Toque nas aves para que voem em linha reta, na direção do bico. Esvazie os galhos.','Mesmo de longe, outra ave pode bloquear a passagem. Mantenha o toque para ver a rota. Deslize para fora para cancelar.','As aves que você acabou de liberar brilham. Toque em uma delas em seguida para aumentar a série. Alcance a meta e conclua a fase para ganhar a pena de ouro.',
      'Todas voaram!','Pena de ouro!','60 fases concluídas!','Maior série {n} / {goal}','Recorde da fase {n}','Avançar','Linha {r}, coluna {c}, direção {d}','Novas direções! Toque e segure uma ave para ver a rota.','direita baixo-direita baixo baixo-esquerda esquerda cima-esquerda cima cima-direita','Missão · Ligue {n} aves'
    ],
    "vi": [
      "Chim ơi nhường lối", "Cách chơi", "Tiếng chim hót", "Chọn màn", "Thử lại", "Gợi ý", "Đóng", "Đã hiểu", "Trang trước", "Trang kế tiếp", "Màn {n}", "Chim được thả ra",
      "Chuỗi", "Mục tiêu lông vàng", "Nhấn vào một con chim để bay đến nơi mỏ của nó hướng tới.", "Nhấn vào một con chim lấp lánh để giữ chuỗi tiếp tục!",
      "Tìm một con chim có đường đi rõ ràng.", "Bump! Để chim bay trước đi.", "Xong hết! Đánh chim này đi.", "Đánh một con chim để nó bay thẳng, mỏ trước. Dọn sạch mọi cành cây.",
      "Ngay cả một con chim qua một khoảng trống cũng chặn đường. Chờ xem đường đi. Đẩy ra để hủy.", "Những con chim mà anh vừa giải phóng đang nở rộ. Nhấn vào một bên để xây dựng một chuỗi. Đến được mục tiêu và hoàn thành cấp độ để có được lông vũ vàng.",
      "Xong hết!", "Bộ lông vàng!", "Tất cả 60 cấp độ đã hoàn tất!", "Chuỗi dài nhất {n} / {goal}", "Tốt nhất cấp {n}", "Tiếp", "Tập {r}, cột {c}, đối diện với {d}",
      "Đường mới! Giữ một con chim để thấy đường đi của nó.", "Phải dưới phải Xuống trái dưới Trái trái trên Lên lên phải", "Công việc bên cạnh · Link {n} chim"
    ],
    "tr": [
      "Yol ver kuşum", "Nasıl oynanır", "Kuş Sesi", "Bölümler", "Tekrar dene", "İpucu", "Kapat", "Anladım", "Önceki sayfa", "Sonraki sayfa", "Bölüm {n}", "Kuşlar serbest bırakıldı",
      "Zincir", "Altın tüylü hedef", "Kuşun gagasının gösterdiği yere uçmak için bir kuşa dokun.", "Zincir devam etmek için yanınızdaki parlak kuşa dokun!",
      "Açık bir yol olan bir kuş bul.", "Bump! Yolda kalan kuş önce uçuyor olsun.", "Hepsi tamam! Bu kuşa dokun.", "Bir kuşa dokun, onu doğrudan öne gönder, ilk olarak gagasını. Tüm dalları temizle.",
      "Bir boşluktan geçen bir kuş bile yolu tıkamış olur. Yolun ne olduğunu görmek için bekle. İptal etmek için kaydır.", "Özgürleştirdiğin kuşlar parlıyor. Bir zincir oluşturmak için bir sonrakisine dokun. Hedefe ulaş ve altın tüy için seviyeyi tamamla.",
      "Hepsi tamam!", "Altın tüy!", "Tüm 60 seviye temiz!", "En uzun zincir {n} / {goal}", "En iyi {n}", "İleri", "{r}. satır, {c}. sütun, {d}. sahaya bakan",
      "Yeni yönler! Bir kuşu tut, yolunu gör.", "Sağ aşağı-sağ Aşağı sol alt Sol sol üst Yukarı yukarı-sağ", "Yan görev · Link {n} kuş"
    ],
    "id": [
      "Burung, Beri Jalan", "Cara bermain", "Lagu burung", "Level", "Coba lagi", "Tips", "Tutup", "Paham", "Halaman sebelumnya", "Halaman berikutnya", "Level {n}",
      "Burung-burung dilepaskan", "Rantai", "Target bulu emas", "Tekan burung untuk terbang ke mana paruhnya menunjuk.", "Ketuk burung berkilau di sebelahnya untuk menjaga rantai berjalan!",
      "Cari burung dengan jalur yang jelas.", "Bump! Biarkan burung di jalan terbang pertama.", "Semua selesai! Ketuk burung ini.", "Tekan burung untuk mengirimnya ke depan, paruh pertama. Bersihkan semua cabang.",
      "Bahkan burung di atas celah menghalangi jalan. Tahan untuk melihat jalannya. Slide off untuk membatalkan.", "Burung-burung yang kau bebaskan bersinar. Tekan satu di sebelahnya untuk membangun rantai. Mencapai target dan menyelesaikan level untuk bulu emas.",
      "Semua selesai!", "Bulu emas!", "Semua 60 tingkatan bersih!", "Rantai terpanjang {n} / {goal}", "Level terbaik {n}", "Lanjut", "Baris {r}, kolom {c}, menghadap {d}",
      "Arah baru! Pegang burung untuk melihat jalurnya.", "Kanan bawah-kanan Bawah bawah-kiri Kiri kiri atas Atas Tegak", "Tugas sampingan · Link {n} burung"
    ],
    "zh-TW": [
      "小鳥讓一讓", "怎麼玩", "鳥鳴", "選關", "重來", "提示", "關閉", "知道了", "上一頁", "下一頁", "第 {n} 關", "已放飛", "連飛", "金羽毛目標", "點小鳥，沿著喙的方向飛出枝頭。", "接著點閃光的小鳥，連飛！", "先放飛前方沒有同伴的小鳥。", "碰頭啦！先讓擋路的同伴飛走。",
      "這隻前方是空的，點它試試。", "點小鳥，它會朝著喙指的方向直飛。清空枝頭就過關。", "只要前方還有同伴，隔著空位也會碰頭。按住可看路線，移開手指取消。", "剛被讓出飛路的小鳥會閃光。接著點它就能連飛。連飛達到目標，過關時就能拿到金羽毛。", "全飛走啦！", "金羽毛到手！", "60 關全部飛過！",
      "本局最長連飛 {n} / {goal}", "本關最佳連飛 {n}", "下一關", "第 {r} 行第 {c} 列，朝{d}", "有新方向了！按住小鳥，看看飛路。", "右 右下 下 左下 左 左上 上 右上", "小委託 · 連飛 {n} 只"
    ],
    "ru": [
      "Птички, расступитесь", "Как играть", "Птичий пёс", "Уровни", "Ещё раз", "Совет", "Закрыть", "Понятно", "Предыдущая страница", "Следующая страница", "Уровень {n}",
      "Выпущенное на волю птиц", "Цепочка", "Золотое перо", "Нажмите на птицу, чтобы летать, где его клюв указывает.", "Нажмите сверкающую птицу рядом, чтобы держать цепь идти!",
      "Найдите птицу с ясным путем.", "Бум! Пусть птичка на пути летит первая.", "Всё пройдено! Потрогай эту птицу.", "Нажмите на птицу, чтобы отправить его прямо вперед, клюв первый. Очистить все ветки.",
      "Даже птица, перелетевшая через пробел, блокирует путь. Подождите, чтобы увидеть путь. Скользите, чтобы отменить.", "Птицы, которых ты только что освободил, сверкают. Нажмите один рядом, чтобы построить цепь. Достичь цели и закончить уровень для золото перо.",
      "Всё пройдено!", "Золотое перо!", "Все 60 уровней ясные!", "Длиннейшая цепь {n} / {goal}", "Уровень лучший {n}", "Далее", "Стр. {r}, колонка {c}, напротив {d}",
      "Новые направления! Держите птицу, чтобы увидеть ее путь.", "Вправо вниз-вправо Вниз внизу-слева Влево вверх-слева Вверх вертикальный", "Побочная задача · Ссылка {n} птиц"
    ],
    "it": [
      "Largo agli uccellini", "Come si gioca", "Canto degli uccelli", "Livelli", "Riprova", "Aiuto", "Chiudi", "Capito", "Home page", "Pagina successiva", "Livello {n}",
      "Gli uccelli rilasciati", "Catena", "Target piuma d'oro", "Toccare un uccello per volare dove il suo becco punta.", "Tocca un uccello scintillante accanto per mantenere la catena in corso!",
      "Trova un uccello con un percorso chiaro.", "Bump! Lasciate che l'uccello sulla strada vola per primo.", "Tutto fatto! Toccare questo uccello.",
      "Toccare un uccello per inviarlo dritto avanti, becco prima. Cancella tutti i rami.", "Anche un uccello attraverso un divario blocca la strada. Tenere premuto per vedere il percorso. Scorri per annullare.",
      "Gli uccelli che hai appena liberato brillano. Toccare uno accanto per costruire una catena. Raggiungere l'obiettivo e finire il livello per una piuma d'oro.",
      "Tutto fatto!", "Piuma d'oro!", "Tutti i 60 livelli chiaro!", "Catena più lunga {n} / {goal}", "Livello migliore {n}", "Avanti", "Fila {r}, colonna {c}, rivolto verso {d}",
      "Nuove direzioni! Tenere un uccello per vedere il suo percorso.", "Destra in basso a destra Giù in basso a sinistra Sinistra in alto a sinistra Su In piedi",
      "Un compito secondario · Link {n} uccelli"
    ]
  };
  const dictionary={};
  for(const [lang,texts] of Object.entries(entries))dictionary[lang]=Object.fromEntries(keys.map((k,i)=>[k,texts[i]]));
  BooplandI18n.register('bird-parade',dictionary)
})();
