(() => {
  const keys = ('title|help|routes|queue|undo|hint|reset|close|next|again|win|all|gold|chain|on|off|first|follow|hidden|wait|stuck|rewind|blocked|choose|board|lane|rule1|rule2|rule3|rule4|rabbit|bear|cat|frog|panda|remain|done|perfect|resetAsk|cancel|continue').split('|');
  const rows = {
    'zh-CN': [
      '郊游小巴|怎么玩|选择班次|候车顺序|撤销|提示|重来|关闭|下一班|再玩一次|全员出发！|48 班全部出发！|金星班次|最多连发 {n} 辆|开启声音|关闭声音',
      '点前排的兔子车，接兔子上车|队首先上，满座发车|先调走挡在前面的车|给队首留个车位|车位已满，撤销换辆车吧|需要退回 {n} 步，点撤销|只能调每列最前面的车|试试亮起的这辆车|已上车 {n}/{total}|第 {i} 列，{name}，{n} 座',
      '点每列最前面的小巴，驶入空车位。|按队伍顺序上车。找头像相同的小巴，先到的车先坐满。点队伍看全员。|满座就发车。车位堵住时，可以撤销或看提示。|一次调车让 {n} 辆车连发，全程不用提示和撤销，赢得金星。',
      '兔子|小熊|小猫|青蛙|熊猫|等车中 · {n}|完成 {n} 班|金星 {n}|重新开始这班车？|取消|继续'
    ],
    en: [
      'Picnic Bus|How to play|Choose a trip|Boarding order|Undo|Hint|Restart|Close|Next trip|Replay|All aboard!|All 48 trips complete!|Gold star|Best chain ×{n}|Turn sound on|Turn sound off',
      'Tap the bunny bus in front|First in line boards first. Full buses leave.|Move the bus in front to clear the way|Save a bay for the first in line|No free bays. Undo and try another bus.|Go back {n} moves with Undo|Only the front bus in each lane can move|Try the highlighted bus|On board {n}/{total}|Lane {i}, {name}, seats {n}',
      'Tap the front bus in a lane to send it to a free bay.|Match the face at the front of the line. Earlier buses fill first. Tap the line to see everyone.|Full buses leave. If the bays fill up, undo or ask for a hint.|Send off {n} buses in one move without using Undo or Hint on this trip to earn a gold star.',
      'Bunny|Bear|Cat|Frog|Panda|Waiting · {n}|Trips done · {n}|Gold stars · {n}|Restart this trip?|Cancel|Continue'
    ],
    ja: [
      '遠足バス|遊び方|便を選ぶ|乗る順番|戻す|ヒント|やり直す|閉じる|次の便|もう一度|全員出発！|全48便が出発！|金の星|最高 {n} 台連続|音をつける|音を消す',
      '手前のうさぎバスをタップ|列の先頭から乗車。満席で出発！|手前のバスを先に動かそう|先頭の子のために場所を空けよう|満車です。戻して別のバスを選ぼう|「戻す」で {n} 手戻ろう|動かせるのは各列の先頭だけ|光っているバスを選ぼう|乗車済み {n}/{total}|{i} 列目、{name}、{n} 席',
      '各列の先頭のバスをタップして、空いている乗り場へ。|先頭の子から同じ顔のバスに乗ります。先着のバスが優先。列をタップすると全員を確認できます。|満席で出発！詰まったら、戻すかヒントを使いましょう。|戻す・ヒントを使わず、ひと手で {n} 台を連続出発させると金の星！',
      'うさぎ|くま|ねこ|かえる|パンダ|待っている子 · {n}|クリア {n} 便|金の星 {n}|この便をやり直す？|キャンセル|続ける'
    ],
    ko: [
      '소풍 버스|게임 방법|회차 선택|탑승 순서|무르기|힌트|다시 시작|닫기|다음 차|다시 하기|모두 출발!|48회 모두 출발!|금별 획득|최대 연속 {n}대|소리 켜기|소리 끄기',
      '맨 앞 토끼 버스를 눌러요|줄 맨 앞부터 타고 만석이면 출발해요|앞을 막은 버스부터 옮겨요|첫 손님을 위해 자리를 남겨요|빈자리가 없어요. 무르고 다른 버스를 골라요|무르기로 {n}수 돌아가요|각 줄 맨 앞 버스만 움직여요|빛나는 버스를 골라요|탑승 {n}/{total}|{i}열, {name}, {n}석',
      '각 줄 맨 앞의 버스를 눌러 빈 승차장으로 보내세요.|줄 앞부터 같은 얼굴의 버스에 타요. 먼저 온 버스가 우선이에요. 줄을 누르면 모두 볼 수 있어요.|만석이면 출발해요. 막히면 무르기나 힌트를 써 보세요.|무르기와 힌트 없이 한 수에 {n}대를 출발시키면 금별을 받아요.',
      '토끼|곰|고양이|개구리|판다|대기 중 · {n}|완료 · {n}|금별 · {n}|처음부터 다시 할까요?|취소|계속'
    ],
    fr: [
      'Bus pique-nique|Comment jouer|Choisir un trajet|Ordre de montée|Annuler|Indice|Rejouer|Fermer|Trajet suivant|Rejouer|En route !|48 trajets terminés !|Étoile d’or|Meilleure série ×{n}|Activer le son|Couper le son',
      'Touche le bus lapin au premier rang|Chacun son tour. Les bus pleins partent.|Dégage le bus qui bloque le passage|Garde une place pour le premier de la file|Tout est occupé. Annule le dernier coup.|Annule {n} coups pour revenir en arrière|Seul le premier bus de chaque file peut partir|Essaie le bus en surbrillance|À bord {n}/{total}|File {i}, {name}, {n} places',
      'Touche le premier bus d’une file pour l’envoyer à un quai libre.|Chacun monte à son tour selon le dessin du bus. Le premier bus arrivé se remplit en priorité. Touche la file pour la voir en entier.|Un bus plein part. En cas de blocage, annule ou demande un indice.|Fais partir {n} bus en un coup, sans annuler ni demander d’indice de tout le trajet, pour gagner une étoile d’or.',
      'Lapin|Ours|Chat|Grenouille|Panda|En attente · {n}|Trajets réussis · {n}|Étoiles d’or · {n}|Recommencer ce trajet ?|Retour|Continuer'
    ],
    de: [
      'Picknickbus|Spielanleitung|Fahrt wählen|Reihenfolge|Zurück|Tipp|Neustart|Schließen|Weiter|Nochmal|Alle an Bord!|Alle 48 Fahrten geschafft!|Goldstern|Beste Serie ×{n}|Ton an|Ton aus',
      'Tippe vorn auf den Hasenbus|Der Reihe nach einsteigen. Volle Busse fahren ab.|Fahre zuerst den Bus davor weg|Halte einen Platz für das erste Tier frei|Alles belegt. Nimm einen Zug zurück.|Gehe mit „Zurück“ {n} Züge zurück|Nur der erste Bus jeder Reihe kann losfahren|Versuche den markierten Bus|An Bord {n}/{total}|Reihe {i}, {name}, {n} Sitze',
      'Tippe auf den ersten Bus einer Reihe, um ihn zu einem freien Platz zu schicken.|Die Tiere steigen der Reihe nach beim passenden Bild ein. Früher angekommene Busse haben Vorrang. Tippe für die Übersicht auf die Tiere.|Volle Busse fahren ab. Bei einem Stau hilft „Zurück“ oder ein Tipp.|Für einen Goldstern müssen {n} Busse in einem Zug abfahren. Spiele die ganze Fahrt ohne Tipp und ohne Zurücknehmen.',
      'Hase|Bär|Katze|Frosch|Panda|Wartend · {n}|Geschafft · {n}|Goldsterne · {n}|Fahrt neu beginnen?|Abbrechen|Weiter'
    ],
    es: [
      'Bus de excursión|Cómo jugar|Elige un viaje|Orden de subida|Deshacer|Pista|Reiniciar|Cerrar|Siguiente|Repetir|¡Todos a bordo!|¡48 viajes completos!|Estrella de oro|Mejor racha ×{n}|Activar sonido|Silenciar',
      'Toca el bus del conejo de la primera fila|Suben por orden. Al llenarse, el bus sale.|Mueve el bus que bloquea el paso|Guarda sitio para el primero de la fila|Sin sitio. Deshaz la última jugada.|Retrocede {n} jugadas con Deshacer|Solo se mueve el primer bus de cada fila|Prueba el bus iluminado|A bordo {n}/{total}|Fila {i}, {name}, {n} asientos',
      'Toca el primer bus de una fila para enviarlo a una parada libre.|Suben por orden según el dibujo. Se llena primero el bus que llegó antes. Toca la fila para verla entera.|Los buses llenos salen. Si te bloqueas, deshaz una jugada o pide una pista.|Haz salir {n} buses en una jugada y completa el viaje sin pistas ni deshacer para ganar una estrella de oro.',
      'Conejo|Oso|Gato|Rana|Panda|En espera · {n}|Viajes completos · {n}|Estrellas de oro · {n}|¿Reiniciar el viaje?|Cancelar|Continuar'
    ],
    'pt-BR': [
      'Ônibus de passeio|Como jogar|Escolha a viagem|Ordem de embarque|Desfazer|Dica|Reiniciar|Fechar|Próxima|Jogar de novo|Todos a bordo!|48 viagens concluídas!|Estrela de ouro|Melhor série ×{n}|Ativar som|Silenciar',
      'Toque no ônibus do coelho na frente|Embarque por ordem. O ônibus cheio parte.|Mova o ônibus que está na frente|Guarde uma vaga para o primeiro da fila|Sem vagas. Desfaça a última jogada.|Volte {n} jogadas com Desfazer|Só o primeiro ônibus de cada fila pode sair|Tente o ônibus destacado|A bordo {n}/{total}|Fila {i}, {name}, {n} lugares',
      'Toque no primeiro ônibus de uma fila para levá-lo a uma vaga livre.|Os bichos embarcam por ordem conforme a figura. O ônibus que chegou antes tem prioridade. Toque na fila para ver todos.|O ônibus cheio parte. Se travar, desfaça a jogada ou peça uma dica.|Faça {n} ônibus partirem em uma jogada e conclua a viagem sem dicas nem desfazer para ganhar uma estrela de ouro.',
      'Coelho|Urso|Gato|Sapo|Panda|Na fila · {n}|Viagens feitas · {n}|Estrelas de ouro · {n}|Reiniciar a viagem?|Cancelar|Continuar'
    ],
    "vi": [
      "Xe buýt dã ngoại|Cách chơi|Chọn chuyến|Thứ tự lên xe|Hoàn tác|Gợi ý|Chơi lại|Đóng|Chuyến sau|Chơi lại|Tất cả lên xe rồi!|Đã khởi hành đủ 48 chuyến!|Chuyến sao vàng|Liên tiếp tối đa {n} xe|Bật âm thanh|Tắt âm thanh",
      "Chạm xe thỏ hàng đầu để đón thỏ|Lên xe theo hàng. Xe đầy sẽ chạy|Điều xe chắn phía trước đi trước|Để dành chỗ đỗ cho xe đón bạn đầu hàng|Hết chỗ đỗ. Hoàn tác rồi chọn xe khác|Nhấn Hoàn tác để lùi {n} bước|Chỉ điều được xe đầu mỗi cột|Thử xe đang sáng lên|Đã lên xe {n}/{total}|Cột {i} · {name} · {n} chỗ",
      "Chạm chiếc xe đầu một cột để đưa xe vào chỗ đỗ trống.|Khách lên xe theo thứ tự, chọn xe có hình giống mình. Xe đến trước được lấp đầy trước. Chạm hàng khách để xem tất cả.|Xe đầy sẽ khởi hành. Nếu kín chỗ đỗ, hãy hoàn tác hoặc xem gợi ý.|Để nhận sao vàng, hãy cho ít nhất {n} xe khởi hành liên tiếp trong một lượt điều xe và hoàn thành chuyến đi mà không dùng gợi ý hay hoàn tác.",
      "Thỏ|Gấu|Mèo|Ếch|Gấu trúc|Đang chờ · {n}|Đã xong · {n} chuyến|Sao vàng · {n}|Chơi lại chuyến này từ đầu?|Hủy|Tiếp tục"
    ],
    "tr": [
      "Piknik minibüsü|Nasıl oynanır|Sefer seç|Biniş sırası|Geri al|İpucu|Baştan|Kapat|Sonraki sefer|Tekrar oyna|Herkes yola çıktı!|48 seferin tamamı yola çıktı!|Altın yıldızlı sefer|En uzun seri · {n}|Sesi aç|Sesi kapat",
      "Tavşanları almak için öndeki tavşanlı minibüse dokun|Yolcular sırayla biner, dolan araç kalkar|Önce yolu kapatan minibüsü çek|Sıranın başındaki yolcunun aracı için yer bırak|Park yeri dolu. Geri alıp başka araç seç|Geri al ile {n} hamle geri dön|Her sütunda yalnızca en öndeki aracı çağırabilirsin|Parlayan minibüsü dene|Binenler {n}/{total}|{i}. sütun · {name} · {n} koltuk",
      "Boş bir park yerine çağırmak için bir sütunun en önündeki minibüse dokun.|Yolcular sırayla kendi simgelerini taşıyan minibüse biner. İlk gelen araç önce dolar. Tüm yolcuları görmek için sıraya dokun.|Dolu minibüs kalkar. Park yeri kalmadıysa hamleni geri al veya ipucu iste.|Altın yıldız için tek çağrıyla art arda en az {n} minibüs yola çıksın. Seferi ipucu kullanmadan ve hamle geri almadan bitir.",
      "Tavşan|Ayı|Kedi|Kurbağa|Panda|Bekliyor · {n}|Biten seferler · {n}|Altın yıldızlar · {n}|Bu sefere baştan başlamak ister misin?|İptal|Devam"
    ],
    "id": [
      "Bus Piknik|Cara bermain|Pilih perjalanan|Urutan naik|Urung|Petunjuk|Ulang|Tutup|Perjalanan berikut|Main lagi|Semua sudah berangkat!|Semua 48 perjalanan selesai!|Rute bintang emas|Rentetan terbaik · {n}|Nyalakan suara|Matikan suara",
      "Ketuk bus kelinci di depan untuk menjemput kelinci|Naik sesuai antrean. Bus berangkat saat penuh|Pindahkan dulu bus yang menghalangi|Sisakan tempat parkir untuk bus penumpang terdepan|Parkiran penuh. Urungkan dan pilih bus lain|Ketuk Urung untuk mundur {n} langkah|Hanya bus paling depan di tiap lajur yang bisa dipanggil|Coba bus yang disorot|Sudah naik {n}/{total}|Lajur {i} · {name} · {n} kursi",
      "Ketuk bus paling depan di suatu lajur agar masuk ke tempat parkir kosong.|Penumpang naik sesuai antrean ke bus dengan gambar yang sama. Bus yang tiba duluan diisi lebih dulu. Ketuk antrean untuk melihat semuanya.|Bus penuh langsung berangkat. Jika parkiran penuh, urungkan langkah atau minta petunjuk.|Untuk meraih bintang emas, buat sedikitnya {n} bus berangkat beruntun dengan satu panggilan. Selesaikan rute tanpa petunjuk dan tanpa mengurungkan langkah.",
      "Kelinci|Beruang|Kucing|Katak|Panda|Menunggu · {n}|Rute selesai · {n}|Bintang emas · {n}|Ulangi perjalanan ini dari awal?|Batal|Lanjut"
    ],
    "zh-TW": [
      "郊遊小巴|怎麼玩|選擇班次|候車順序|復原|提示|重來|關閉|下一班|再玩一次|全員出發！|48 班全部出發！|金星班次|最多連發 {n} 輛|開啟聲音|關閉聲音", "點前排的兔子車，接兔子上車|隊首先上，滿座發車|先調走擋在前面的車|給隊首留個車位|車位已滿，復原換輛車吧|需要退回 {n} 步，點復原|只能調每列最前面的車|試試亮起的這輛車|已上車 {n}/{total}|第 {i} 列，{name}，{n} 座",
      "點每列最前面的小巴，駛入空車位。|按隊伍順序上車。找頭像相同的小巴，先到的車先坐滿。點隊伍看全員。|滿座就發車。車位堵住時，可以復原或看提示。|一次調車讓 {n} 輛車連發，全程不用提示和復原，贏得金星。", "兔子|小熊|小貓|青蛙|熊貓|等車中 · {n}|完成 {n} 班|金星 {n}|重新開始這班車？|取消|繼續"
    ],
    "ru": [
      "Автобус на пикник|Как играть|Выбор рейса|Порядок посадки|Отменить ход|Подсказка|Заново|Закрыть|Следующий рейс|Ещё раз|Все уехали!|Все 48 рейсов отправлены!|Золотой рейс|Лучшая серия · {n}|Включить звук|Выключить звук",
      "Нажмите на передний автобус с кроликом|Посадка по очереди. Полный автобус уезжает|Сначала уберите автобус, который загораживает путь|Оставьте место для автобуса первого пассажира|Парковка занята. Отмените ход и выберите другой автобус|Нажмите «Отменить ход». Осталось отменить · {n}|Можно вызвать только первый автобус в каждом ряду|Попробуйте подсвеченный автобус|Сели {n}/{total}|Ряд {i} · {name} · Мест {n}",
      "Нажмите на первый автобус в ряду, чтобы он занял свободное место.|Пассажиры садятся по очереди в автобус со своей картинкой. Сначала заполняется тот, который приехал раньше. Нажмите на очередь, чтобы увидеть всех.|Полный автобус сразу уезжает. Если мест нет, отмените ход или возьмите подсказку.|Чтобы получить золотую звезду, вызовите один автобус так, чтобы подряд уехало не меньше {n}. Пройдите весь рейс без подсказок и отмены ходов.",
      "Кролик|Медведь|Кот|Лягушка|Панда|Ждут · {n}|Завершено рейсов · {n}|Золотые звезды · {n}|Начать рейс заново?|Отмена|Продолжить"
    ],
    "it": [
      "Pulmino da picnic|Come si gioca|Scegli la corsa|Ordine di salita|Annulla mossa|Aiuto|Riavvia|Chiudi|Corsa successiva|Rigioca|Tutti a bordo!|Tutte e 48 le corse sono partite!|Corsa da stella d’oro|Serie migliore · {n}|Attiva audio|Disattiva audio",
      "Tocca il pulmino col coniglio in prima fila per far salire i conigli|Si sale in ordine di fila. Il pulmino parte quando è pieno|Sposta prima il pulmino che blocca il passaggio|Tieni libero un posto per il pulmino del primo in fila|Parcheggio pieno. Annulla e scegli un altro pulmino|Tocca Annulla mossa. Mosse da annullare · {n}|Puoi chiamare solo il primo pulmino di ogni colonna|Prova il pulmino evidenziato|A bordo {n}/{total}|Colonna {i} · {name} · Posti {n}",
      "Tocca il primo pulmino di una colonna per portarlo in un parcheggio libero.|I passeggeri salgono in ordine di fila sul pulmino con la loro figura. Si riempie prima quello arrivato prima. Tocca la fila per vedere tutti.|I pulmini pieni partono. Se non c’è più posto, annulla una mossa o chiedi un aiuto.|Per la stella d’oro, fai partire almeno {n} pulmini di fila con una sola chiamata. Completa la corsa senza aiuti e senza annullare mosse.",
      "Coniglio|Orso|Gatto|Rana|Panda|In attesa · {n}|Corse completate · {n}|Stelle d'oro · {n}|Ricominciare questa corsa?|Annulla|Continua"
    ]
  };
  const catalog={};
  for(const [lang,parts] of Object.entries(rows)){
    const values=parts.join('|').split('|');
    catalog[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  }
  const toolText = {
  "zh-CN": {
    "priority": "每班可让前六位中的一组同伴提前上车一次。要有车在等，只接能坐下的。",
    "boardTip": "点上方队列，可让一组提前上车"
  },
  "en": {
    "priority": "Once per trip, let a group among the first six board early. Only riders with seats on waiting buses can go.",
    "boardTip": "Tap the queue to board one group early"
  },
  "ja": {
    "priority": "1便に1回、先頭6人の同じ仲間を先に乗せられます。待機中のバスの空席分まで。",
    "boardTip": "上の列を押して一組を先に乗せる"
  },
  "ko": {
    "priority": "운행마다 한 번, 앞 여섯 명 중 한 무리를 먼저 태워요. 대기 중인 버스의 빈자리 수만큼만 가능해요.",
    "boardTip": "위 대기열에서 한 무리 먼저 태우기"
  },
  "fr": {
    "priority": "Une fois par trajet, faites passer un groupe des six premiers. Il faut des places dans les bus à quai.",
    "boardTip": "Touchez la file pour avancer un groupe"
  },
  "de": {
    "priority": "Pro Fahrt darf eine Gruppe unter den ersten sechs vor. Nur freie Plätze in wartenden Bussen zählen.",
    "boardTip": "Tippe auf die Schlange für einen Vortritt"
  },
  "es": {
    "priority": "Una vez por viaje, adelanta un grupo entre los seis primeros. Solo caben los que tengan asiento en los buses en espera.",
    "boardTip": "Toca la fila para adelantar a un grupo"
  },
  "pt-BR": {
    "priority": "Uma vez por viagem, antecipe um grupo entre os seis primeiros. Só embarca quem tiver lugar nos ônibus parados.",
    "boardTip": "Toque na fila e adiante um grupo"
  },
  "vi": {
    "priority": "Mỗi chuyến được cho một nhóm trong sáu bạn đầu lên trước, tối đa theo số ghế trống trên xe đang đợi.",
    "boardTip": "Chạm hàng chờ để một nhóm lên trước"
  },
  "tr": {
    "priority": "Her seferde bir kez ilk altıdan bir grubu öne al. Yalnızca bekleyen otobüslerdeki boş koltuklar kadar.",
    "boardTip": "Bir grubu öne almak için sıraya dokun"
  },
  "id": {
    "priority": "Sekali per perjalanan, dahulukan satu grup dari enam terdepan. Hanya sebanyak kursi kosong di bus yang menunggu.",
    "boardTip": "Ketuk antrean untuk mendahulukan satu grup"
  },
  "zh-TW": {
    "priority": "每班可讓前六位中的一組同伴提前上車一次。要有車在等，只接能坐下的。",
    "boardTip": "點上方隊列，可讓一組提前上車"
  },
  "ru": {
    "priority": "Раз за рейс можно пропустить группу из первой шестёрки. Нужны свободные места в ожидающих автобусах.",
    "boardTip": "Нажмите на очередь и пропустите группу"
  },
  "it": {
    "priority": "Una volta a corsa puoi anticipare un gruppo tra i primi sei. Servono posti liberi sugli autobus in attesa.",
    "boardTip": "Tocca la fila per anticipare un gruppo"
  }
};
  for (const code of Object.keys(catalog)) Object.assign(catalog[code],toolText[code]);
  BooplandI18n.register('picnic-bus',catalog);
})();
