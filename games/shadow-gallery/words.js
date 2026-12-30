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
  language("vi", "Bảo tàng bóng đổ|Thỏ ôm cà rốt|Máy bay cánh quạt|Cá voi phun nước|Ấm trà hoa cúc|Cáo đỏ|Căng buồm|Voi con làm xiếc|Ốc chậm|Vịt thủy thủ|Tàu hơi nước|Rùa biển nhỏ|Hươu đeo chuông",
    "Bộ sưu tập|Cách chơi|Âm thanh|Trước|Tiếp|Đặt lại|Chơi lại|Gợi ý|Xoay trái|Xoay phải|Ngửa lên|Cúi xuống|Góc đèn|Đóng|Đã hiểu|Ban ngày|Ánh trăng",
    "Kéo tượng để xoay. Dùng phím mũi tên để chỉnh nhẹ.|Kéo ngang để bóng khớp đường nét đứt|Kéo ngang và dọc để bóng khớp nét đứt|Xoay tượng để cả hai bóng khớp nét đứt|Xoay tượng và chỉnh đèn cho khớp cả hai bóng",
    "Gần đến rồi · {dir}|Thả tay để thu thập|Độ khớp {score}|Đã sưu tập · {name}|Đã đủ bộ ban ngày!|Đã đủ bộ ánh trăng!|Chọn một tác phẩm rồi xoay tượng để sưu tập bản màu.|Sưu tập bản ban ngày để mở góc nhìn dưới ánh trăng.|Đã khớp · {name}|Chỉ lưu lần này",
    "Kéo ngang để xoay tượng. Từ tác phẩm thứ 3, có thể kéo lên xuống để nghiêng. Muốn chỉnh nhẹ, chạm hoặc giữ mũi tên hay dùng phím mũi tên.|Để bóng phủ kín vùng trong nét đứt. Từ tác phẩm thứ 7, cả hai bóng phải khớp cùng lúc. Từ tác phẩm thứ 9, dùng thêm thanh trượt chỉnh đèn.|Thả tay khi mỗi bóng khớp ít nhất {need}%. Chạm bóng đèn để luôn thấy hướng cần chỉnh. Chạm lại để tắt.|Chọn tác phẩm bất kỳ trong bộ sưu tập. Hoàn thành bản ban ngày để mở góc nhìn dưới ánh trăng của tác phẩm đó. Lần này cần chỉnh chính xác hơn.");
  language("tr", "Gölge müzesi|Havuçlu tavşan|Pervaneli uçak|Su püskürten balina|Papatyalı demlik|Kırmızı Tilki|Yelkenler fora|Sirk Fili|Yavaş Salyangoz|Denizci Ördek|Buhar Treni|Deniz Kaplumbağası|Çıngıraklı geyik",
    "Koleksiyon|Nasıl oynanır|Ses|Önceki|İleri|Sıfırla|Tekrar oyna|İpucu|Sola dön|Sağa dön|Yukarı eğ|Aşağı eğ|Işık açısı|Kapat|Anladım|Gün ışığı|Ay ışığı",
    "Heykeli sürükle. İnce ayar için ok tuşlarını kullan.|Sağa sola sürükle, gölgeyi kesik çizgiye oturt|Yatay ve dikey sürükle, gölgeyi çizgiye oturt|Heykeli döndür, iki gölgeyi de hizala|Heykeli döndür, ışığı ayarla ve iki gölgeyi hizala",
    "Neredeyse geldik · {dir}|Bırak ve koleksiyona ekle|Uyum {score}|Koleksiyonda · {name}|Gün ışığı koleksiyonu tamam!|Ay ışığı koleksiyonu tamam!|Bir eser seç. Renkli hâlini toplamak için heykeli döndür.|Ay ışığındaki açıyı açmak için eseri gün ışığında tamamla.|Hizalandı · {name}|Yalnız bu oturumda",
    "Döndürmek için sağa sola sürükle. 3. eserden itibaren yukarı aşağı da sürükleyebilirsin. İnce ayar için oklara dokun, basılı tut veya klavyedeki ok tuşlarını kullan.|Kesik çizginin içini gölgeyle doldur. 7. eserden itibaren iki duvardaki gölgeler aynı anda hizalanmalı. 9. eserden itibaren ışığı da kaydırıcıyla ayarla.|Her gölgede en az %{need} uyum sağlayınca bırak. Yönü sürekli görmek için ampule dokun. Kapatmak için tekrar dokun.|Koleksiyondan istediğin eseri seç. Gün ışığında tamamladığın her eser için ay ışığında yeni bir açı açılır. Bu kez daha hassas olmalısın.");
  language("id", "Museum Bayangan|Kelinci dan wortel|Pesawat baling-baling|Paus menyembur|Teko bunga aster|Rubah merah|Layar terkembang|Gajah sirkus|Siput lambat|Bebek pelaut|Kereta Uap|Penyu kecil|Rusa berlonceng",
    "Koleksi|Cara bermain|Suara|Kembali|Lanjut|Atur ulang|Main lagi|Tips|Putar kiri|Putar kanan|Miring ke atas|Miring ke bawah|Sudut cahaya|Tutup|Paham|Siang|Sinar bulan",
    "Seret patung. Pakai tombol panah untuk penyesuaian kecil.|Seret ke kiri atau kanan agar bayangan pas di garis putus-putus|Seret mendatar dan tegak agar bayangan pas di garis putus-putus|Putar patung agar kedua bayangan pas di garisnya|Putar patung dan atur lampu agar kedua bayangan pas",
    "Hampir sampai · {dir}|Lepaskan untuk mengoleksi|Kecocokan {score}|Terkoleksi · {name}|Koleksi siang lengkap!|Koleksi cahaya bulan lengkap!|Pilih karya dan putar patung untuk mengoleksi versi berwarna.|Koleksi versi siang untuk membuka sudut baru di bawah sinar bulan.|Sudah pas · {name}|Hanya sesi ini",
    "Seret ke kiri atau kanan untuk memutar patung. Mulai karya ke-3, seret juga ke atas atau bawah untuk memiringkan. Untuk mengatur sedikit demi sedikit, ketuk atau tahan panah di layar atau pakai tombol panah.|Isi area bergaris putus-putus dengan bayangan. Mulai karya ke-7, kedua bayangan harus pas bersamaan. Mulai karya ke-9, atur juga cahaya dengan penggeser.|Lepaskan saat setiap bayangan sudah cocok minimal {need}%. Ketuk bohlam untuk terus melihat arah penyesuaian. Ketuk lagi untuk mematikannya.|Pilih karya mana saja di koleksi. Selesaikan versi siang untuk membuka sudut baru di bawah sinar bulan. Kali ini kamu perlu lebih teliti.");
  language("zh-TW", "光影博物館|抱蘿蔔的兔子|螺旋槳飛機|噴水鯨|雛菊茶壺|紅狐狸|揚帆|馬戲小象|慢慢蝸牛|水手鴨|蒸汽火車|小海龜|鈴鐺鹿",
    "藏品|玩法|音效|上一件|下一件|復位|重玩|提示|向左轉|向右轉|向上仰|向下俯|燈光仰角|關閉|知道了|日光|月光",
    "拖曳雕塑，或用方向鍵微調|左右拖曳，讓影子對準虛線|上下左右拖曳，讓影子對準虛線|轉動雕塑，同時對準兩面牆上的虛線|轉動雕塑，調節燈光，讓兩道影子同時對齊",
    "快對齊了 · {dir}|鬆手收下作品|重合度 {score}|已收藏 · {name}|日光館集齊了！|月光館集齊了！|選擇作品，轉動雕塑收集彩色藏品。|每收下一件日光作品，就能挑戰它的月光角度。|已對齊 · {name}|進度僅本次有效",
    "左右拖曳轉身。第 3 件起還可以上下拖曳。點按或長按箭頭微調，也可以用鍵盤方向鍵。|讓影子覆蓋虛線內的區域。第 7 件起要同時對準兩面牆，第 9 件起還要滑動調節燈光。|每道影子重合到 {need}% 即可鬆手。點亮燈泡會持續指示調整方向，再點一次關閉。|在藏品冊裡任選一件。每收下一件日光作品，就能挑戰它的月光角度，目標更精細。");
  language("ru", "Музей теней|Кролик с морковкой|Самолёт с винтом|Кит с фонтаном|Чайник с ромашкой|Красная лисица|Под парусом|Цирковый слон|Медленная улитка|Утёнок-моряк|Паровой поезд|Черепашка|Олень с бубенцом",
    "Коллекция|Как играть|Звук|Назад|Далее|Сброс|Ещё раз|Совет|Повернуть влево|Повернуть вправо|Наклонить вверх|Наклонить вниз|Угол света|Закрыть|Понятно|День|Луна",
    "Вращайте скульптуру. Для точной настройки используйте клавиши со стрелками.|Ведите влево или вправо до совпадения тени с контуром|Ведите по горизонтали и вертикали, подгоняя тень под контур|Поверните скульптуру, совмещая обе тени с контурами|Поверните скульптуру и настройте свет для обеих теней",
    "Почти готово · {dir}|Отпустите, чтобы забрать работу|Совпадение {score}|В коллекции · {name}|Дневная коллекция собрана!|Лунная коллекция собрана!|Выберите скульптуру и поверните её, чтобы собрать цветную версию.|Соберите скульптуру днём, чтобы открыть лунный ракурс.|Совпало · {name}|До конца сеанса",
    "Ведите влево или вправо, чтобы повернуть скульптуру. Начиная с третьей работы можно также вести вверх или вниз. Для точной настройки нажимайте или удерживайте стрелки на экране либо используйте клавиатуру.|Заполните тенью область внутри пунктира. С седьмой работы нужно одновременно совместить тени на двух стенах. С девятой регулируйте ещё и свет ползунком.|Отпустите, когда каждая тень совпадёт с контуром хотя бы на {need}%. Лампочка включает постоянные подсказки о направлении. Нажмите ещё раз, чтобы их скрыть.|Выберите любую скульптуру в коллекции. Соберите её днём, чтобы открыть новый ракурс при лунном свете. Ночью нужна бо́льшая точность.");
  language("it", "Museo delle ombre|Coniglio e carota|Aereo a elica|Balena con spruzzo|Teiera a margherite|Volpe rossa|A vele spiegate|Elefante del circo|Lumaca lenta|Anatra marinaia|Treno a vapore|Tartarughina|Cervo con sonaglio",
    "Collezione|Come si gioca|Audio|Indietro|Avanti|Azzera|Rigioca|Aiuto|Ruota a sinistra|Ruota a destra|Inclina in su|Inclina in giù|Angolo luce|Chiudi|Capito|Giorno|Luna",
    "Trascina la scultura. Usa i tasti freccia per le piccole correzioni.|Trascina a destra o a sinistra per far combaciare ombra e contorno|Trascina in orizzontale e in verticale per allineare l’ombra|Ruota la scultura per allineare entrambe le ombre|Ruota la scultura e regola la luce per allineare le due ombre",
    "Quasi lì · {dir}|Rilascia per aggiungere alla collezione|Corrispondenza {score}|In collezione · {name}|Collezione diurna completa!|Collezione lunare completa!|Scegli un’opera e ruota la scultura per ottenere la versione a colori.|Completa l’opera di giorno per sbloccare la versione al chiaro di luna.|Ombre allineate · {name}|Solo per la sessione",
    "Trascina a destra o a sinistra per ruotare la scultura. Dalla terza opera puoi anche inclinarla trascinando in verticale. Per le piccole correzioni tocca o tieni premute le frecce, oppure usa quelle della tastiera.|Riempi con l’ombra l’area tratteggiata. Dalla settima opera le ombre sulle due pareti devono combaciare allo stesso tempo. Dalla nona regola anche la luce con il cursore.|Rilascia quando ogni ombra combacia almeno al {need}%. Tocca la lampadina per vedere sempre in che direzione muoverti. Toccala di nuovo per disattivarla.|Scegli un’opera nella collezione. Completala di giorno per sbloccare una nuova angolazione al chiaro di luna. Servirà più precisione.");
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
    "Cối xay gió|Máy ảnh có đèn|Tàu ngầm|Hành tinh có vành đai|Đèn bàn|Đồng hồ cát|Trực thăng|Máy hát đĩa|Cầu treo|Bình tưới cây|Tên lửa nhỏ|Đồng hồ chim cu|Nấm dù|Ong mật|Cua|Cú|Cá thần tiên|Xương rồng|Cánh cụt quàng khăn|Bướm|Hải cẩu đội bóng|Khủng long cổ dài|Sóc và quả sồi|Rồng con có cánh",
    "Xoay cho khớp bóng trái, rồi chỉnh đèn cho bóng phải|Xoay cho khớp bóng phải, rồi chỉnh đèn cho bóng trái|Hai đèn xoay ngược chiều. Hãy để ý cả hai bóng.");
  additions("tr", "İlk ışık|Atölye|Doğa",
    "Rüzgar değirmenleri|Flaşlı kamera|Denizaltı|Halkalı gezegen|Masa lambası|Kum saati|Helikopter|Gramofon|Asma Köprü|Sulama kabı|Küçük roket|Guguklu saat|Mantar|Bal arısı|Yengeç|Baykuş|Melek balığı|Kaktüs|Atkılı penguen|Kelebek|Toplu fok|Uzun boyunlu dinozor|Sincap ve palamut|Yavru ejderha",
    "Döndürerek sol gölgeyi, ışıkla sağı hizala|Döndürerek sağ gölgeyi, ışıkla solu hizala|Lambalar ters yönde döner. İki gölgeye de bak.");
  additions("id", "Cahaya pertama|Bengkel|Alam",
    "Kincir angin|Kamera berkilat|Kapal selam|Planet bercincin|Lampu Meja|Jam pasir|Helikopter|Gramofon|Jembatan gantung|Gembor|Roket kecil|Jam kukuk|Jamur payung|Lebah madu|Kepiting|Burung hantu|Ikan manfish|Kaktus|Penguin bersyal|Kupu-kupu|Anjing laut dan bola|Dino berleher panjang|Tupai dan biji ek|Anak naga",
    "Putar untuk mengepas bayangan kiri, lalu atur lampu untuk kanan|Putar untuk mengepas bayangan kanan, lalu atur lampu untuk kiri|Lampu bergerak berlawanan arah. Perhatikan kedua bayangan.");
  additions("zh-TW", "初遇|小小工坊|自然萬物",
    "風車磨坊|閃光相機|潛水艇|星環儀|折臂檯燈|沙漏|直升機|留聲機|懸索橋|灑水壺|小火箭|布穀鍾|蘑菇傘|蜜蜂|小螃蟹|貓頭鷹|神仙魚|仙人掌|圍巾企鵝|蝴蝶|頂球海豹|長頸龍|松鼠與橡果|小飛龍",
    "先轉準左影，再調燈對準右影|先轉準右影，再調燈對準左影|兩燈反向轉動，調燈時留意兩道影子");
  additions("ru", "Первый свет|Мастерская|Природа",
    "Ветряная мельница|Фотоаппарат|Подводная лодка|Кольцевая планета|Настольная лампа|Песочные часы|Вертолет|Грамофон|Подвесной мост|Лейка|Ракета|Часы с кукушкой|Мухоморы|Пчела|Краб|Сова|Скалярия|Кактус|Пингвин в шарфе|Бабочка|Тюлень с мячом|Диплодок|Белка и жёлудь|Маленький дракон",
    "Поворотом совместите левую тень, светом — правую|Поворотом совместите правую тень, светом — левую|Лампы движутся в разные стороны. Следите за обеими тенями.");
  additions("it", "La prima luce|Laboratorio|Natura",
    "Mulino a vento|Fotocamera con flash|Sottomarino|Pianeta con anelli|Lampada da tavolo|Clessidra|Elicottero|Gramofono|Ponte sospeso|Annaffiatoio|Piccolo razzo|Orologio a cucù|Funghi|Ape|Granchio|Gufo|Pesce angelo|Cactus|Pinguino con sciarpa|Farfalla|Foca con palla|Dinosauro dal collo lungo|Scoiattolo e ghianda|Draghetto",
    "Allinea l’ombra sinistra ruotando, poi la destra con la luce|Allinea l’ombra destra ruotando, poi la sinistra con la luce|Le lampade ruotano in versi opposti. Controlla le due ombre.");
  const extratil = {
    tilt: "倾转|Roll|傾き|기울기|Roulis|Rollen|Giro|Giro|Nghiêng|Dönüş|Putar|傾轉|Крен|Rollio",
    tiltTip: "左右拖影窗或按 Q / E 侧倾，拖雕塑转身|Drag shadow or Q/E to roll. Drag figure to turn.|影を横にドラッグか Q/E で傾け、像で回転|그림자나 Q/E로 기울이고 조각을 끌어 회전|Ombre ou Q/E pour incliner, sculpture pour tourner|Schatten oder Q/E zum Neigen, Figur zum Drehen|Arrastra sombra o Q/E para inclinar, figura para girar|Arraste a sombra ou Q/E para inclinar, figura para girar|Kéo bóng hoặc Q/E để nghiêng, kéo tượng để xoay|Gölgeyi sürükle veya Q/E ile eğ, heykeli döndür|Geser bayangan atau Q/E untuk miring, patung untuk berputar|左右拖影窗或按 Q / E 側傾，拖雕塑轉身|Тяни тень или Q/E для крена, фигуру для поворота|Ombra o Q/E per inclinare, figura per ruotare",
  };
  for(const [key,line] of Object.entries(extratil)){
    const values=line.split('|');
    ["zh-CN","en","ja","ko","fr","de","es","pt-BR","vi","tr","id","zh-TW","ru","it"].forEach((lang,i)=>{texts[lang][key]=values[i]});
  }
  BooplandI18n.register('shadow-gallery',texts);
})();
