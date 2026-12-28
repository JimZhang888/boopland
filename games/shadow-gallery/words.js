'use strict';
(() => {
  const texts = {};
  function language(code,objects,controls,instructions,feedback,help) {
    const out={};
    const add=(keys,values)=>{
      const strings=values.split('|');
      keys.split(' ').forEach((name,i)=>out[name]=strings[i]);
    };
    add('title work0 work1 work2 work3 work4 work5 work6 work7 work8 work9 work10 work11',objects);
    add('book help sound prev next reset replay hint left right up down light close ok day moon',controls);
    add('drag one two double beams how1 how2 how3 how4',instructions+'|'+help);
    add('near aligned match done all mastered dayTip moonTip againFine temporary',feedback);
    texts[code]=out;
  }
  language('zh-CN',
    '光影博物馆|抱萝卜的兔子|螺旋桨飞机|喷水鲸|雏菊茶壶|红狐狸|扬帆|马戏小象|慢慢蜗牛|水手鸭|蒸汽火车|小海龟|铃铛鹿',
    '藏品|玩法|音效|上一件|下一件|复位|重玩|提示|向左转|向右转|向上仰|向下俯|灯光仰角|关闭|知道了|日光|月光',
    '拖动雕塑，或用方向键微调|左右拖动，让影子对准虚线|上下左右拖动，让影子对准虚线|转动雕塑，同时对准两面墙上的虚线|转动雕塑，调节灯光，让两道影子同时对齐',
    '快对齐了 · {dir}|松手收下作品|重合度 {score}|已收藏 · {name}|日光馆集齐了！|月光馆集齐了！|选择作品，转动雕塑收集彩色藏品。|每收下一件日光作品，就能挑战它的月光角度。|已对齐 · {name}|进度仅本次有效',
    '左右拖动转身。第 3 件起还可以上下拖动。点按或长按箭头微调，也可以用键盘方向键。|让影子覆盖虚线内的区域。第 7 件起要同时对准两面墙，第 9 件起还要滑动调节灯光。|每道影子重合到 {need}% 即可松手。点亮灯泡会持续指示调整方向，再点一次关闭。|在藏品册里任选一件。每收下一件日光作品，就能挑战它的月光角度，目标更精细。');
  language('en',
    'Shadow Gallery|Carrot Bunny|Propeller Plane|Spouting Whale|Daisy Teapot|Red Fox|Set Sail|Circus Elephant|Slow Snail|Sailor Duck|Steam Train|Sea Turtle|Jingle Deer',
    'Collection|How to play|Sound|Previous|Next|Reset|Replay|Hint|Turn left|Turn right|Tilt up|Tilt down|Lamp angle|Close|Got it|Daylight|Moonlight',
    'Drag the sculpture or use the arrow keys|Drag sideways to fit the shadow inside the dotted line|Drag in any direction to match the outline|Turn the sculpture to match both outlines|Turn the sculpture and adjust the lamp to match both shadows',
    'Almost there · {dir}|Release to collect|Match {score}|Collected · {name}|Daylight collection complete!|Moonlight collection complete!|Choose a sculpture. Match its shadow to bring it into color.|Collect a work in daylight to unlock its moonlight angle.|Matched · {name}|This session only',
    'Drag sideways to turn. From piece 3, drag up or down to tilt. Tap or hold the arrows for small steps, or use the arrow keys.|Fill the dotted outline with the shadow. From piece 7, match both walls together. From piece 9, use the lamp slider too.|Reach {need}% on each wall, then release. Tap the bulb for continuous directions. Tap it again to hide them.|Choose any piece in the collection. Each daylight match unlocks a more precise moonlight challenge.');
  language('ja',
    '光と影の博物館|にんじんうさぎ|プロペラ機|潮吹きクジラ|花のポット|赤ぎつね|帆船|サーカスの象|カタツムリ|水兵アヒル|蒸気機関車|ウミガメ|鈴のシカ',
    'コレクション|遊び方|効果音|前の作品|次の作品|元に戻す|もう一度|ヒント|左に回す|右に回す|上を向ける|下を向ける|光の角度|閉じる|わかった|昼の光|月の光',
    'ドラッグか矢印キーで調整|左右にドラッグして影を点線に合わせよう|上下左右に動かして影を点線に合わせよう|どちらの壁も同時に合わせよう|彫刻の向きと光の角度を変えて両方の影を合わせよう',
    'あと少し · {dir}|指を離して集めよう|一致度 {score}|収集完了 · {name}|昼の作品がそろいました！|月の作品がそろいました！|作品を選び、影を合わせて色をつけましょう。|昼の光で集めると、同じ作品に月の光で挑戦できます。|ぴったり · {name}|今回のみ保存',
    '左右にドラッグして回転。3 作目からは上下にも動かせます。矢印ボタンは長押しでき、矢印キーでも微調整できます。|影を点線に合わせます。7 作目からは両方の壁を同時に合わせ、9 作目からは光の角度も変えます。|各壁が {need}% 以上で手を離しましょう。電球を押すと方向が表示され、もう一度押すと消えます。|コレクションから好きな作品を選べます。昼に集めた作品は月の光でさらに精密な角度に挑戦できます。');
  language('ko',
    '빛과 그림자 박물관|당근 토끼|프로펠러 비행기|물 뿜는 고래|꽃무늬 주전자|붉은여우|돛단배|서커스 코끼리|느림보 달팽이|선원 오리|증기 기관차|바다거북|방울 사슴',
    '소장품|게임 방법|효과음|이전 작품|다음 작품|초기화|다시 하기|힌트|왼쪽으로 돌리기|오른쪽으로 돌리기|위로 기울이기|아래로 기울이기|조명 각도|닫기|확인|햇빛|달빛',
    '드래그하거나 방향키로 조절하세요|좌우로 드래그해 그림자를 점선에 맞추세요|상하좌우로 드래그해 그림자를 점선에 맞추세요|조각을 돌려 양쪽 그림자를 동시에 맞추세요|조각을 돌리고 조명 각도를 조절해 양쪽을 맞추세요',
    '거의 다 왔어요 · {dir}|손을 떼고 수집하세요|일치율 {score}|수집 완료 · {name}|햇빛 작품을 모두 모았어요!|달빛 작품을 모두 모았어요!|작품을 골라 그림자를 맞추면 색이 채워져요.|햇빛에서 작품을 모으면 달빛에서 같은 작품에 도전할 수 있어요.|완성 · {name}|이번에만 저장',
    '좌우로 드래그해 돌리세요. 세 번째부터 위아래로도 기울일 수 있어요. 화살표를 누르거나 길게 눌러 미세 조정하세요. 키보드 방향키도 쓸 수 있어요.|그림자를 점선 안에 맞추세요. 일곱 번째부터 양쪽을 동시에 맞추고 아홉 번째부터 조명 각도도 조절하세요.|각 벽에서 {need}% 이상이 되면 손을 떼세요. 전구를 누르면 움직일 방향이 계속 표시돼요. 다시 누르면 꺼져요.|소장품에서 원하는 작품을 고르세요. 햇빛에서 수집한 작품은 더 정밀한 달빛 각도에 도전할 수 있어요.');
  language('fr',
    'Galerie des ombres|Lapin gourmand|Avion à hélice|Baleine|Théière fleurie|Renard roux|Voilier|Éléphanteau|Escargot|Canard marin|Locomotive|Tortue de mer|Cerf à grelot',
    'Collection|Règles du jeu|Son|Précédent|Suivant|Rétablir|Rejouer|Indice|Tourner à gauche|Tourner à droite|Incliner vers le haut|Incliner vers le bas|Angle du spot|Fermer|Compris|Soleil|Lune',
    'Glissez ou utilisez les flèches du clavier|Glissez à gauche ou à droite pour aligner l’ombre|Glissez dans tous les sens pour suivre les pointillés|Tournez la figurine pour aligner les deux ombres|Tournez la figurine et réglez le spot pour aligner les deux ombres',
    'Presque · {dir}|Relâchez pour ajouter l’œuvre|Accord {score}|Ajouté · {name}|Collection solaire complète !|Collection lunaire complète !|Choisissez une œuvre. Alignez son ombre pour la colorer.|Chaque œuvre réussie au soleil devient jouable sous la lune.|Réussi · {name}|Session en cours',
    'Glissez horizontalement pour tourner, puis aussi verticalement dès la 3ᵉ œuvre. Touchez les flèches ou maintenez-les pour affiner. Les touches fléchées fonctionnent aussi.|Remplissez les pointillés avec l’ombre. Dès la 7ᵉ œuvre, alignez les deux murs à la fois. Dès la 9ᵉ, réglez aussi l’angle du spot.|Atteignez {need} % sur chaque mur et relâchez. Touchez l’ampoule pour afficher ou masquer le guidage continu.|Choisissez une œuvre dans la collection. Chaque réussite au soleil débloque un angle plus précis sous la lune.');
  language('de',
    'Schattengalerie|Möhrenhase|Propellerflugzeug|Kleiner Wal|Blumenkanne|Rotfuchs|Segelboot|Zirkuselefant|Schnecke|Matrosenente|Dampflok|Meeresschildkröte|Glöckchenhirsch',
    'Sammlung|Spielanleitung|Ton|Zurück|Weiter|Zurücksetzen|Erneut spielen|Tipp|Nach links drehen|Nach rechts drehen|Nach oben neigen|Nach unten neigen|Lichtwinkel|Schließen|Verstanden|Sonne|Mond',
    'Ziehen oder mit Pfeiltasten ausrichten|Seitlich ziehen, bis der Schatten in den Umriss passt|In alle Richtungen ziehen und den Schatten einpassen|Beide Schatten gleichzeitig ausrichten|Figur drehen und Licht verstellen, bis beide Schatten passen',
    'Fast geschafft · {dir}|Zum Sammeln loslassen|Übereinstimmung {score}|Gesammelt · {name}|Sonnensammlung komplett!|Mondsammlung komplett!|Wähle eine Figur. Triff den Umriss, um sie einzufärben.|Löse eine Figur bei Tag, um ihren Mondwinkel freizuschalten.|Geschafft · {name}|Nur diese Sitzung',
    'Ziehe seitlich zum Drehen. Ab Figur 3 kannst du auch nach oben und unten ziehen. Tippe auf die Pfeile oder halte sie gedrückt. Die Pfeiltasten gehen auch.|Fülle den Umriss mit dem Schatten. Ab Figur 7 müssen beide Wände zugleich passen. Ab Figur 9 kannst du auch das Licht verstellen.|Erreiche an jeder Wand {need} % und lass los. Die Glühbirne schaltet die laufenden Richtungstipps ein und aus.|Wähle eine Figur in der Sammlung. Für jede gelöste Sonnenfigur kannst du bei Mondlicht einen genaueren Winkel suchen.');
  language('es',
    'Galería de sombras|Conejo goloso|Avioneta|Ballena|Tetera con flor|Zorro rojo|Velero|Elefantito|Caracol|Pato marinero|Locomotora|Tortuga marina|Ciervo con cascabel',
    'Colección|Cómo jugar|Sonido|Anterior|Siguiente|Restablecer|Repetir|Pista|Girar a la izquierda|Girar a la derecha|Inclinar hacia arriba|Inclinar hacia abajo|Ángulo de luz|Cerrar|Entendido|Sol|Luna',
    'Arrastra o usa las flechas del teclado|Arrastra a los lados para encajar la sombra|Arrastra en cualquier dirección para seguir el contorno|Gira la figura para encajar las dos sombras|Gira la figura y ajusta la luz para encajar las dos sombras',
    'Ya casi · {dir}|Suelta para coleccionar|Coincidencia {score}|En la colección · {name}|¡Colección solar completa!|¡Colección lunar completa!|Elige una pieza y encaja su sombra para darle color.|Cada pieza que consigues al sol desbloquea un ángulo bajo la luna.|¡Lo lograste! · {name}|Solo esta sesión',
    'Arrastra a los lados para girar. Desde la pieza 3, también puedes inclinar hacia arriba y abajo. Toca o mantén pulsadas las flechas para afinar. También puedes usar el teclado.|Cubre el contorno con la sombra. Desde la pieza 7, encaja las dos sombras a la vez. Desde la 9, ajusta también la luz.|Alcanza el {need} % en cada pared y suelta. Toca la bombilla para activar o desactivar las indicaciones continuas.|Elige cualquier pieza de la colección. Cada acierto al sol desbloquea un reto lunar de mayor precisión.');
  language('pt-BR',
    'Galeria de sombras|Coelho e cenoura|Avião a hélice|Baleia|Bule florido|Raposa vermelha|Veleiro|Elefantinho|Caracol|Pato marinheiro|Locomotiva|Tartaruga|Cervo com guizo',
    'Coleção|Como jogar|Som|Anterior|Próxima|Restaurar|Jogar de novo|Dica|Girar à esquerda|Girar à direita|Inclinar para cima|Inclinar para baixo|Ângulo da luz|Fechar|Entendi|Sol|Lua',
    'Arraste ou use as setas do teclado|Arraste para os lados para encaixar a sombra|Arraste em qualquer direção para seguir o contorno|Gire a peça para encaixar as duas sombras|Gire a peça e ajuste a luz para encaixar as duas sombras',
    'Quase lá · {dir}|Solte para colecionar|Encaixe {score}|Na coleção · {name}|Coleção solar completa!|Coleção lunar completa!|Escolha uma peça e encaixe a sombra para dar cor a ela.|Cada peça que você coleta ao sol libera um ângulo ao luar.|Concluído · {name}|Só nesta sessão',
    'Arraste para os lados para girar. A partir da peça 3, incline também para cima ou para baixo. Toque ou segure as setas para ajustar. As setas do teclado também funcionam.|Preencha o contorno com a sombra. A partir da peça 7, encaixe as duas sombras ao mesmo tempo. A partir da 9, ajuste também a luz.|Alcance {need}% em cada parede e solte. Toque na lâmpada para ativar ou desativar as dicas de direção contínuas.|Escolha uma peça da coleção. Cada acerto ao sol libera um desafio de maior precisão ao luar.');
  language("vi", "Bảo tàng bóng sáng|Thỏ cà rốt|Máy bay cánh quạt|Cá voi phun nước|Nồi trà Daisy|Cáo đỏ|Đặt buồm|Voi Xiếc|Ốc chậm|Vịt biển|Tàu hơi nước|Rùa biển|Hươu Jingle",
    "Tập hợp|Cách chơi|Âm thanh|Trước|Tiếp|Đặt lại|Chơi lại|Gợi ý|Quay sang trái|Quay phải|Đẩy lên|Đẩy xuống|Góc đèn|Đóng|Đã hiểu|Ánh sáng ban ngày|Ánh trăng",
    "Kéo hình điêu khắc hoặc dùng phím mũi tên|Kéo ngang để phù hợp với bóng bên trong đường chấm|Kéo theo bất kỳ hướng nào để phù hợp với đường viền|Quay hình điêu khắc để phù hợp với hai đường viền|Quay bức tượng và điều chỉnh đèn để phù hợp với cả hai bóng tối",
    "Gần đến rồi · {dir}|Để lấy|Độ đa hợp {score}|Tập hợp · {name}|Tất cả đã được thu thập!|Tập hợp Moonlight hoàn tất!|Chọn một bức tượng. Đặt bóng của nó vào màu để mang nó vào màu.|Lấy một tác phẩm trong ánh sáng ban ngày để mở khóa góc ánh trăng.|Đóng gói · {name}|Chỉ phiên này",
    "Kéo sang bên để quay. Từ mảnh 3, kéo lên hoặc xuống để nghiêng. Nhấn và giữ các mũi tên để di chuyển nhỏ, hoặc dùng các phím mũi tên.|Lấp đầy đường viền chấm với bóng. Từ mảnh 7, kết hợp hai bức tường lại với nhau. Từ mảnh 9, dùng cái đèn trượt nữa.|Đến {need}% trên mỗi bức tường, rồi thả ra. Nhấn vào bóng đèn để xem hướng liên tục. Nhấn lại để ẩn chúng.|Chọn bất cứ thứ gì trong bộ sưu tập. Mỗi trận đấu ban ngày mở khóa một thử thách ánh trăng chính xác hơn.");
  language("tr", "Gölge müzesi|Havuç Tavşanı|Pervaneli uçak|Balinalar|Daisy Çaydanlığı|Kırmızı Tilki|Yelkenleri Ayarla|Sirk Fili|Yavaş Salyangoz|Denizci Ördek|Buhar Treni|Deniz Kaplumbağası|Jingle geyik",
    "Koleksiyon|Nasıl oynanır|Ses|Önceki|İleri|Sıfırla|Tekrar oyna|İpucu|Sola dön|Sağa dön|Yükseltin|Aşağıya doğru eğil|Lamba açısı|Kapat|Anladım|Gün ışığı|Ay ışığı",
    "Heykeli çek veya ok tuşlarını kullan|Gölgeyi noktalı çizginin içine yerleştirmek için yanlara doğru çekin|Konturla uyumlu olmak için herhangi bir yöne çekin|Heykeli iki çizgiye de uyumlu hale getir|Heykeli çevir ve lambayı iki gölgeye de uygun hale getir",
    "Neredeyse geldik · {dir}|Toplamayı bırak|Maç {score}|Toplandı · {name}|Gün ışığı toplama tamamlandı!|Ay ışığı koleksiyonu tamamlandı!|Bir heykel seç. Gölgesini birleştir, renk getir.|Ay ışığı açısını açmak için gün ışığında bir çalışmayı topla.|Eşleşti · {name}|Bu oturumda",
    "Dönmek için yanlara çek. 3. parçadan, yukarı veya aşağı çekmek için eğil. Küçük adımlar için oklara dokun veya tutarak hareket et, ya da ok tuşlarını kullan.|Noktalı çizgiyi gölge ile doldur. 7. parçadan, iki duvarı birleştir. 9. parçadan sonra, lamba kaydırıcısını da kullan.|Her duvarda %{need}'ye ulaş, sonra bırak. Sürekli yönlendirme için ampulü dokun. Gizlemek için tekrar dokun.|Koleksiyondaki herhangi bir parçayı seç. Her gün ışığı maçı daha doğru bir ay ışığı zorluğu açıyor.");
  language("id", "Museum Bayangan|Bunny wortel|Pesawat Propeller|Paus yang Mengeluarkan Air|Teh Daisy|Fox merah|Tetapkan Sail|Gajah sirkus|Siput lambat|Sailor bebek|Kereta Uap|Kura-kura Laut|Jingle rusa",
    "Koleksi|Cara bermain|Suara|Kembali|Lanjut|Atur ulang|Main lagi|Tips|Belok kiri|Belok kanan|Miring ke atas|Miring ke bawah|Sudut lampu|Tutup|Paham|Matahari terbit|Moonlight",
    "Seret patung atau gunakan tombol panah|Seret ke samping untuk menyesuaikan bayangan di dalam garis titik|Seret ke arah manapun untuk cocok dengan garis besar|Putar patung untuk cocok dengan kedua garis kontur|Putar patung dan atur lampunya agar cocok dengan kedua bayangannya",
    "Hampir sampai · {dir}|Lepaskan untuk mengumpulkan|Pertandingan {score}|Dikumpulkan · {name}|Koleksi cahaya siang selesai!|Koleksi Moonlight selesai!|Pilih patung. Sesuai dengan bayangannya untuk membawanya ke warna.|Kumpulkan karya di siang hari untuk membuka sudut cahaya bulannya.|Sesuai · {name}|Hanya sesi ini",
    "Seret ke samping untuk berputar. Dari potongan 3, tarik ke atas atau ke bawah untuk miring. Tekan atau tahan panah untuk langkah kecil, atau gunakan tombol panah.|Isikan garis tepi yang bertitik dengan bayangan. Dari potongan 7, sesuaikan kedua dinding bersama-sama. Dari potongan 9, gunakan slider lampu juga.|Mencapai {need}% pada setiap dinding, lalu lepaskan. Tekan bohlam untuk arah yang terus menerus. Tekan lagi untuk menyembunyikannya.|Pilih bagian manapun dari koleksi. Setiap pertandingan siang hari membuka tantangan cahaya bulan yang lebih tepat.");
  language("zh-TW", "光影博物館|抱蘿蔔的兔子|螺旋槳飛機|噴水鯨|雛菊茶壺|紅狐狸|揚帆|馬戲小象|慢慢蝸牛|水手鴨|蒸汽火車|小海龜|鈴鐺鹿",
    "藏品|玩法|音效|上一件|下一件|復位|重玩|提示|向左轉|向右轉|向上仰|向下俯|燈光仰角|關閉|知道了|日光|月光",
    "拖曳雕塑，或用方向鍵微調|左右拖曳，讓影子對準虛線|上下左右拖曳，讓影子對準虛線|轉動雕塑，同時對準兩面牆上的虛線|轉動雕塑，調節燈光，讓兩道影子同時對齊",
    "快對齊了 · {dir}|鬆手收下作品|重合度 {score}|已收藏 · {name}|日光館集齊了！|月光館集齊了！|選擇作品，轉動雕塑收集彩色藏品。|每收下一件日光作品，就能挑戰它的月光角度。|已對齊 · {name}|進度僅本次有效",
    "左右拖曳轉身。第 3 件起還可以上下拖曳。點按或長按箭頭微調，也可以用鍵盤方向鍵。|讓影子覆蓋虛線內的區域。第 7 件起要同時對準兩面牆，第 9 件起還要滑動調節燈光。|每道影子重合到 {need}% 即可鬆手。點亮燈泡會持續指示調整方向，再點一次關閉。|在藏品冊裡任選一件。每收下一件日光作品，就能挑戰它的月光角度，目標更精細。");
  language("ru", "Музей теней|Морковь Кролик|Пропеллерный самолет|Спящий кит|Чайник Дейзи|Красная лисица|Парус|Цирковый слон|Медленная улитка|Морской дядя|Паровой поезд|Морская черепаха|Джингли-Олен",
    "Коллекция|Как играть|Звук|Назад|Далее|Сброс|Ещё раз|Совет|Поверните налево|Поверните направо|Наклон вверх|Наклон вниз|Угол лампы|Закрыть|Понятно|Дневной свет|Лунный свет",
    "Перетащите скульптуру или используйте клавиши со стрелками|Перетащите в сторону, чтобы тени вписывались в пунктирную линию|Перетащите в любом направлении, чтобы соответствовать контуру|Поворот скульптуры, чтобы соответствовать обе контуры|Поворот скульптуры и регулировка лампы, чтобы соответствовать обе тени",
    "Почти готово · {dir}|Выпуск для сбора|Матч {score}|Собранные · {name}|Коллекция Daylight завершена!|Лунная коллекция завершена!|Выберите скульптуру. Сопоставьте его тень, чтобы привести его в цвет.|Соберите работу в дневном свете, чтобы разблокировать ее лунный угол.|Соответствующие · {name}|Только сейчас",
    "Перетащите в сторону, чтобы повернуть. С куска 3, перетащите вверх или вниз, чтобы наклонить. Нажмите и удерживайте стрелки для небольших шагов или используйте клавиши со стрелками.|Заполните пунктирный контур теней. С куска 7, соответствуют обе стены вместе. Начиная с 9-го элемента, используйте также и ползунок лампы.|Достичь {need}% на каждой стене, затем отпустить. Нажмите на лампу для непрерывных направлений. Нажмите на нее снова, чтобы скрыть их.|Выберите любой кусок в коллекции. Каждый матч в дневном свете разблокирует более точный вызов в лунном свете.");
  language("it", "Museo delle ombre|Coniglio con carote|Aereo a elica|Balena a focolare|Teiera di margherita|Volpe rossa|Impostare la vela|Elefante del circo|Lumaca lenta|Anatra marina|Treno a vapore|Tartaruga di mare|Jingle cervo",
    "Collezione|Come si gioca|Audio|Indietro|Avanti|Azzera|Rigioca|Aiuto|Girare a sinistra|Girare a destra|Alza la testa|A terra|Angolo della lampada|Chiudi|Capito|Luce del giorno|Luce della luna",
    "Trascinare la scultura o utilizzare i tasti freccia|Trascinare lateralmente per adattare l'ombra all'interno della linea tratteggiata|Trascinare in qualsiasi direzione per allineare il contorno|Ruota la scultura per abbinare entrambi i contorni|Ruota la scultura e regola la lampada per abbinare entrambe le ombre",
    "Quasi lì · {dir}|Rilasciare per raccogliere|Partita {score}|Raccolto · {name}|La collezione Daylight completa!|La collezione Moonlight completa!|Scegli una scultura. Abbina la sua ombra per portarla a colori.|Raccogli un'opera alla luce del giorno per sbloccare il suo angolo al chiaro di luna.|Corrispondente · {name}|Solo per questa sessione",
    "Trascinare lateralmente per girare. Dal pezzo 3, trascinare su o giù per inclinare. Toccare o tenere premute le frecce per piccoli passi, oppure utilizzare i tasti freccia.|Riempire il contorno tratteggiato con l'ombra. Dal pezzo 7, abbinare entrambe le pareti insieme. Dal pezzo 9, usate anche il cursore della lampada.|Raggiungi il {need}% su ogni muro, poi rilascia. Toccare la lampadina per le indicazioni continue. Toccalo di nuovo per nasconderli.|Scegli qualsiasi pezzo della collezione. Ogni partita al chiaro di giorno sblocca una sfida al chiaro di luna più precisa.");
  function additions(code,rooms,names,guidance) {
    const out=texts[code];
    rooms.split('|').forEach((name,i)=>out['room'+i]=name);
    names.split('|').forEach((name,i)=>out['work'+(i+12)]=name);
    [out.rightWall,out.leftWall,out.opposed]=guidance.split('|');
  }
  additions('zh-CN','初遇|小小工坊|自然万物',
    '风车磨坊|闪光相机|潜水艇|星环仪|折臂台灯|沙漏|直升机|留声机|悬索桥|洒水壶|小火箭|布谷钟|蘑菇伞|蜜蜂|小螃蟹|猫头鹰|神仙鱼|仙人掌|围巾企鹅|蝴蝶|顶球海豹|长颈龙|松鼠与橡果|小飞龙',
    '先转准左影，再调灯对准右影|先转准右影，再调灯对准左影|两灯反向转动，调灯时留意两道影子');
  additions('en','First light|Workshop|Nature',
    'Windmill|Flash Camera|Submarine|Ringed Planet|Desk Lamp|Hourglass|Helicopter|Gramophone|Suspension Bridge|Watering Can|Rocket|Cuckoo Clock|Toadstools|Honeybee|Crab|Owl|Angelfish|Cactus|Cozy Penguin|Butterfly|Balancing Seal|Longneck|Squirrel & Acorn|Baby Dragon',
    'Turn to match the left shadow, then adjust the lamp for the right|Turn to match the right shadow, then adjust the lamp for the left|The lamps tilt in opposite directions. Match both shadows.');
  additions('ja','はじまり|小さな工房|自然の世界',
    '風車小屋|カメラ|潜水艦|環のある星|卓上ランプ|砂時計|ヘリコプター|蓄音機|つり橋|じょうろ|ロケット|鳩時計|きのこの傘|ミツバチ|カニ|フクロウ|エンゼルフィッシュ|サボテン|ペンギン|チョウ|玉乗せアザラシ|首長竜|リスと木の実|小さな竜',
    '左の影を合わせてから、光で右の影を調整しよう|右の影を合わせてから、光で左の影を調整しよう|光が逆向きに動くよ。両方の影を合わせよう');
  additions('ko','첫 만남|작은 공방|자연',
    '풍차|플래시 카메라|잠수함|고리 행성|책상 램프|모래시계|헬리콥터|축음기|현수교|물뿌리개|로켓|뻐꾸기시계|버섯|꿀벌|꼬마 게|부엉이|엔젤피시|선인장|목도리 펭귄|나비|공을 든 물범|긴목 공룡|다람쥐와 도토리|아기 용',
    '왼쪽부터 맞춘 뒤 조명으로 오른쪽을 맞추세요|오른쪽부터 맞춘 뒤 조명으로 왼쪽을 맞추세요|두 조명이 반대로 움직여요. 양쪽을 맞추세요');
  additions('fr','Découverte|Atelier|Nature',
    'Moulin à vent|Appareil photo|Sous-marin|Planète à anneaux|Lampe de bureau|Sablier|Hélicoptère|Gramophone|Pont suspendu|Arrosoir|Fusée|Coucou|Champignons|Abeille|Crabe|Hibou|Scalaire|Cactus|Manchot|Papillon|Phoque jongleur|Dinosaure|Écureuil|Petit dragon',
    'Alignez à gauche, puis réglez le spot pour la droite|Alignez à droite, puis réglez le spot pour la gauche|Les spots basculent en sens inverse. Alignez les deux ombres.');
  additions('de','Auftakt|Werkstatt|Natur',
    'Windmühle|Blitzkamera|U-Boot|Ringplanet|Tischlampe|Sanduhr|Hubschrauber|Grammophon|Hängebrücke|Gießkanne|Rakete|Kuckucksuhr|Fliegenpilze|Honigbiene|Krabbe|Eule|Skalar|Kaktus|Pinguin|Schmetterling|Robbe mit Ball|Langhals|Eichhörnchen|Drachenkind',
    'Erst links ausrichten, dann das Licht für rechts einstellen|Erst rechts ausrichten, dann das Licht für links einstellen|Die Lampen kippen gegenläufig. Richte beide Schatten aus.');
  additions('es','Inicio|Taller|Naturaleza',
    'Molino|Cámara con flash|Submarino|Planeta anillado|Lámpara|Reloj de arena|Helicóptero|Gramófono|Puente colgante|Regadera|Cohete|Reloj de cuco|Setas|Abeja|Cangrejo|Búho|Pez ángel|Cactus|Pingüino|Mariposa|Foca con pelota|Dinosaurio|Ardilla y bellota|Dragón bebé',
    'Encaja la sombra izquierda y ajusta la luz para la derecha|Encaja la sombra derecha y ajusta la luz para la izquierda|Las luces giran en sentidos opuestos. Encaja ambas sombras.');
  additions('pt-BR','Início|Oficina|Natureza',
    'Moinho|Câmera com flash|Submarino|Planeta com anéis|Luminária|Ampulheta|Helicóptero|Gramofone|Ponte suspensa|Regador|Foguete|Relógio cuco|Cogumelos|Abelha|Caranguejo|Coruja|Acará-bandeira|Cacto|Pinguim|Borboleta|Foca com bola|Dinossauro|Esquilo|Dragão bebê',
    'Encaixe a sombra esquerda e ajuste a luz para a direita|Encaixe a sombra direita e ajuste a luz para a esquerda|As luzes giram em sentidos opostos. Alinhe as duas sombras.');
  additions("vi", "Ánh sáng đầu tiên|Xưởng|Tự nhiên",
    "Động cơ|Máy ảnh Flash|Tàu ngầm|Hành tinh có vành đai|Đèn bàn|Hoa hồng|Trực thăng|Máy ghi âm|Cầu treo|Nồi nước|Tên lửa nhỏ|Đồng hồ Cuckoo|Nấm|Ong mật|Cua|Cú|Cá thiên thần|Cây anh đào|Chim cánh cụt ấm áp|Bướm|Đóng kín|Long cổ|Con chuột và cây sồi|Con rồng",
    "Quay để phù hợp với bóng bên trái, sau đó điều chỉnh đèn bên phải|Quay để phù hợp với bóng phải, sau đó điều chỉnh đèn cho bên trái|Các đèn nghiêng theo hướng ngược lại. Cùng màu với cả hai bóng.");
  additions("tr", "İlk ışık|Atölye|Doğa",
    "Rüzgar değirmenleri|Flash Kamera|Denizaltı|Yıldız Gezegeni|Masa lambası|Saat Kulesi|Helikopter|Gramofon|Asma Köprü|Sulama Kanıtı|Rocket|Kuğu Saati|Toadstool|Bal arıları|Yengeç|Baykuş|Balık|Kaktüs|Güzel penguen|Kelebek|Dengeleme Mühürleri|Longbow|Sincap ve Acorn|Bebek Ejderha",
    "Sol gölgeye uygun şekilde döndür, sonra lambayı sağ için ayarla|Sağ gölgeye uygun şekilde döndür, sonra lambayı sol için ayarla|Lambalar karşıt yönlere eğilir. İki gölgeyi birleştir.");
  additions("id", "Cahaya pertama|Workshop kecil|Alam",
    "Mountain Windmill|Kamera Flash|Kapal selam|Planet Ringed|Lampu Meja|Sandpiper|Helikopter|Gramofon|Jembatan Suspensi|Botol Air|Roket kecil|Jam Cuckoo|Jamur payung|Lebah madu|Kepiting|Burung hantu|Ikan hiu|Kaktus|Penguin yang Nyaman|Kupu-kupu|Segel Balancing|Longtail|Tupai & Acorn|Naga bayi",
    "Putar untuk cocok dengan bayangan kiri, lalu atur lampu untuk kanan|Putar untuk cocok dengan bayangan kanan, lalu atur lampu untuk kiri|Lampu-lampu ini miring ke arah yang berlawanan. Sesuaikan kedua bayangannya.");
  additions("zh-TW", "初遇|小小工坊|自然萬物",
    "風車磨坊|閃光相機|潛水艇|星環儀|折臂檯燈|沙漏|直升機|留聲機|懸索橋|灑水壺|小火箭|布穀鍾|蘑菇傘|蜜蜂|小螃蟹|貓頭鷹|神仙魚|仙人掌|圍巾企鵝|蝴蝶|頂球海豹|長頸龍|松鼠與橡果|小飛龍",
    "先轉準左影，再調燈對準右影|先轉準右影，再調燈對準左影|兩燈反向轉動，調燈時留意兩道影子");
  additions("ru", "Первый свет|Семинар|Природа",
    "Ветряная мельница|Вспышка камера|Подводная лодка|Кольцевая планета|Настольная лампа|Песочные часы|Вертолет|Грамофон|Подвесной мост|Поливная емкость|Ракета|Часы-кукушки|Жаберные|Медоносные пчелы|Краб|Сова|Ангельские рыбы|Кактус|Уютный пингвин|Бабочка|Балансирующая печать|Длинношея|Белка и желудок|Маленький дракон",
    "Поворот, чтобы соответствовать левой тени, затем отрегулировать лампу для правого|Поворот, чтобы соответствовать правой тени, затем отрегулировать лампу для левого|Огни наклоняются в противоположных направлениях. Соответствуйте обе тени.");
  additions("it", "La prima luce|Laboratorio|Natura",
    "Mulino a vento|Fotocamera flash|Sottomarino|Pianeta ad anelli|Lampada da tavolo|Clessidra|Elicottero|Gramofono|Ponte sospeso di San Pietro|Acqua di annaffiatoio|Piccolo razzo|Orologio a cucù|Toadstool|Api da miele|Granchio|Gufo|Pesce angelo|Anemone|Pinguino della sciarpa|Farfalla|Sigillo di bilanciamento|Elongatosaurus|Scoiattolo & ghianda|Un piccolo drago",
    "Ruotare per abbinare l'ombra sinistra, quindi regolare la lampada per la destra|Girare per abbinare l'ombra destra, quindi regolare la lampada per la sinistra|Le lampade inclinano in direzioni opposte. Abbina entrambe le ombre.");
  BooplandI18n.register('shadow-gallery',texts);
})();
