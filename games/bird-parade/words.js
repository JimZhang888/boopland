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
      "Chim ơi nhường lối", "Cách chơi", "Tiếng chim", "Chọn màn", "Thử lại", "Gợi ý", "Đóng", "Đã hiểu", "Trang trước", "Trang kế tiếp", "Màn {n}", "Đã bay",
      "Chuỗi", "Mục tiêu lông vàng", "Chạm chim để bay theo hướng mỏ.", "Chạm tiếp chim lấp lánh để nối chuỗi!",
      "Chọn chim có lối bay thoáng.", "Va nhau rồi! Cho chim chắn đường bay trước.", "Chú chim này có lối trống, chạm thử nhé.", "Chạm một chú chim để nó bay thẳng theo hướng mỏ. Cho tất cả chim rời cành để qua màn.",
      "Chim đứng phía trước vẫn chắn đường dù cách vài ô. Nhấn giữ để xem đường bay, kéo ngón tay ra xa để hủy.", "Chim vừa được mở lối sẽ lấp lánh. Chạm tiếp vào nó để nối chuỗi. Đạt mục tiêu chuỗi rồi qua màn để nhận lông vàng.",
      "Chim bay hết rồi!", "Đã nhận lông vàng!", "Đã qua đủ 60 màn!", "Chuỗi dài nhất {n} / {goal}", "Kỷ lục màn này {n}", "Tiếp", "Hàng {r}, cột {c}, hướng {d}",
      "Hướng mới! Nhấn giữ chim để xem đường bay.", "Phải Xuống phải Xuống Xuống trái Trái Lên trái Lên Lên phải", "Nhiệm vụ · Chuỗi {n} con"
    ],
    "tr": [
      "Yol ver kuşum", "Nasıl oynanır", "Kuş sesi", "Bölümler", "Tekrar dene", "İpucu", "Kapat", "Anladım", "Önceki sayfa", "Sonraki sayfa", "Bölüm {n}", "Uçanlar",
      "Seri", "Altın tüy hedefi", "Kuşa dokun, gagasının gösterdiği yöne uçsun.", "Seri için parlayan kuşa dokun!",
      "Önü açık bir kuş seç.", "Çarpıştılar! Önce yolu kapatan kuşu uçur.", "Bu kuşun önü açık. Dokunmayı dene.", "Kuşa dokunduğunda gagasının gösterdiği yöne düz uçar. Bölümü bitirmek için daldaki tüm kuşları uçur.",
      "Arada boşluk olsa da öndeki kuş yolu kapatır. Rotayı görmek için basılı tut. İptal etmek için parmağını uzaklaştır.", "Yolu yeni açılan kuş parlar. Sırada ona dokunursan seri devam eder. Seri hedefine ulaşıp bölümü bitirerek altın tüy kazan.",
      "Hepsi uçtu!", "Altın tüy senin!", "60 bölümün hepsini geçtin!", "En uzun seri {n} / {goal}", "Bölüm rekoru {n}", "İleri", "{r}. satır, {c}. sütun, yön {d}",
      "Yeni yönler! Yolu görmek için kuşa basılı tut.", "Sağ Sağ alt Aşağı Sol alt Sol Sol üst Yukarı Sağ üst", "Görev · {n} kuşluk seri"
    ],
    "id": [
      "Burung, Beri Jalan", "Cara bermain", "Kicau burung", "Level", "Coba lagi", "Petunjuk", "Tutup", "Paham", "Halaman sebelumnya", "Halaman berikutnya", "Level {n}",
      "Terbang", "Rangkaian", "Target bulu emas", "Ketuk burung agar terbang searah paruhnya.", "Ketuk burung berkilau untuk melanjutkan rangkaian!",
      "Pilih burung yang jalurnya bebas.", "Bertabrakan! Terbangkan dulu burung yang menghalangi.", "Jalur burung ini bebas. Coba ketuk.", "Ketuk burung agar terbang lurus mengikuti arah paruhnya. Terbangkan semua burung dari dahan untuk menyelesaikan level.",
      "Burung di depan tetap menghalangi meski ada petak kosong di antaranya. Tahan untuk melihat jalur, geser jari menjauh untuk membatalkan.", "Burung yang jalurnya baru terbuka akan berkilau. Ketuk berikutnya untuk menyambung rangkaian. Capai target rangkaian dan tuntaskan level untuk mendapat bulu emas.",
      "Semua sudah terbang!", "Bulu emas didapat!", "Semua 60 level selesai!", "Rangkaian terpanjang {n} / {goal}", "Rekor level {n}", "Lanjut", "Baris {r}, kolom {c}, arah {d}",
      "Arah baru! Tahan burung untuk melihat jalurnya.", "Kanan Kanan bawah Bawah Kiri bawah Kiri Kiri atas Atas Kanan atas", "Misi · Rangkaian {n} burung"
    ],
    "zh-TW": [
      "小鳥讓一讓", "怎麼玩", "鳥鳴", "選關", "重來", "提示", "關閉", "知道了", "上一頁", "下一頁", "第 {n} 關", "已放飛", "連飛", "金羽毛目標", "點小鳥，沿著喙的方向飛出枝頭。", "接著點閃光的小鳥，連飛！", "先放飛前方沒有同伴的小鳥。", "碰頭啦！先讓擋路的同伴飛走。",
      "這隻前方是空的，點它試試。", "點小鳥，它會朝著喙指的方向直飛。清空枝頭就過關。", "只要前方還有同伴，隔著空位也會碰頭。按住可看路線，移開手指取消。", "剛被讓出飛路的小鳥會閃光。接著點它就能連飛。連飛達到目標，過關時就能拿到金羽毛。", "全飛走啦！", "金羽毛到手！", "60 關全部飛過！",
      "本局最長連飛 {n} / {goal}", "本關最佳連飛 {n}", "下一關", "第 {r} 行第 {c} 列，朝{d}", "有新方向了！按住小鳥，看看飛路。", "右 右下 下 左下 左 左上 上 右上", "小委託 · 連飛 {n} 只"
    ],
    "ru": [
      "Птички, расступитесь", "Как играть", "Щебет птиц", "Уровни", "Ещё раз", "Подсказка", "Закрыть", "Понятно", "Предыдущая страница", "Следующая страница", "Уровень {n}",
      "Улетело", "Серия", "Цель для золотого пера", "Нажмите на птичку, и она полетит в сторону клюва.", "Нажмите на сияющую птичку, чтобы продолжить серию!",
      "Сначала выберите птичку со свободным путём.", "Столкновение! Сначала выпустите птичку впереди.", "У этой птички путь свободен. Нажмите на неё.", "Коснитесь птички, и она полетит прямо в сторону клюва. Чтобы пройти уровень, освободите ветки от всех птиц.",
      "Птичка впереди мешает лететь, даже если между ними есть пустые клетки. Удерживайте, чтобы увидеть путь. Отведите палец в сторону для отмены.", "Птичка, которой вы только что освободили путь, засияет. Нажмите на неё следующей, чтобы продолжить серию. Соберите нужную серию и завершите уровень, чтобы получить золотое перо.",
      "Все улетели!", "Золотое перо ваше!", "Все 60 уровней пройдены!", "Лучшая серия {n} / {goal}", "Рекорд уровня {n}", "Далее", "Строка {r}, столбец {c}, направление {d}",
      "Новые направления! Удерживайте птичку, чтобы увидеть путь.", "Вправо Вниз-вправо Вниз Вниз-влево Влево Вверх-влево Вверх Вверх-вправо", "Задание · Серия из {n} птиц"
    ],
    "it": [
      "Largo agli uccellini", "Come si gioca", "Cinguettio", "Livelli", "Riprova", "Aiuto", "Chiudi", "Capito", "Pagina precedente", "Pagina successiva", "Livello {n}",
      "In volo", "Serie", "Obiettivo piuma d’oro", "Tocca un uccellino per farlo volare dove punta il becco.", "Tocca l’uccellino che brilla per continuare la serie!",
      "Scegli prima un uccellino con la via libera.", "Scontro! Fai volare prima chi blocca il passaggio.", "Questa ha la via libera. Prova a toccarla.",
      "Tocca un uccellino per farlo volare in linea retta nella direzione del becco. Libera i rami da tutti gli uccellini per superare il livello.", "Un uccellino davanti blocca il volo anche a distanza. Tieni premuto per vedere il percorso e allontana il dito per annullare.",
      "L’uccellino a cui hai appena liberato la via si illumina. Toccalo subito dopo per continuare la serie. Raggiungi la lunghezza richiesta e completa il livello per ottenere la piuma d’oro.",
      "Tutti in volo!", "Piuma d’oro ottenuta!", "Hai superato tutti e 60 i livelli!", "Serie migliore {n} / {goal}", "Record del livello {n}", "Avanti", "Riga {r}, colonna {c}, direzione {d}",
      "Nuove direzioni! Tieni premuto sull’uccellino per vedere il percorso.", "Destra Giù a destra Giù Giù a sinistra Sinistra Su a sinistra Su Su a destra",
      "Obiettivo · Serie di {n} uccellini"
    ]
  };
  const dictionary={};
  for(const [lang,texts] of Object.entries(entries))dictionary[lang]=Object.fromEntries(keys.map((k,i)=>[k,texts[i]]));
  const shuffle='换个鸟群|Reshuffle flock|鳥を並べ替える|새 무리|Nouvelle volée|Neuer Schwarm|Nueva bandada|Novo bando|Đổi đàn chim|Yeni sürü|Kawanan baru|換個鳥群|Новая стая|Nuovo stormo'.split('|');
  const undo='撤销|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer|Hoàn tác|Geri al|Urung|撤銷|Отменить|Annulla'.split('|');
  const practiceWin='新鸟群连飞达标！|New flock target reached!|新しい群れの目標達成！|새 무리 목표 달성!|Objectif de la volée atteint !|Ziel im neuen Schwarm erreicht!|¡Meta de la bandada alcanzada!|Meta do bando atingida!|Đạt mục tiêu của đàn mới!|Yeni sürünün hedefi tamam!|Target kawanan tercapai!|新鳥群連飛達標！|Цель новой стаи достигнута!|Obiettivo del nuovo stormo raggiunto!'.split('|');
  BooplandI18n.languages.forEach(({code},i)=>Object.assign(dictionary[code],{shuffle:shuffle[i],undo:undo[i],practiceWin:practiceWin[i]}));
  BooplandI18n.register('bird-parade',dictionary)
})();
