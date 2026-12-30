(() => {
  const keys='title museum step0 step1 step2 shell hits dust width frame inspect newFind empty browse temporary resume photo again rock0 rock1 rock2 tool0 tool1 tool2 wood0 wood1 wood2 f0 f1 f2 f3 f4 f5 f6 f7 f8'.split(' ');
  const rows={
    'zh-CN':[
      '化石开盲盒','博物馆','敲石壳','刷浮土','装展框',
      '轻敲石头，敲开外壳','任选一块石头 · 已敲 {n} / 3 下','来回刷，看看藏着什么','换把刷子，宽窄随你','选好展框，轻点化石装框','拖动放大镜看细节','新发现 · {name}',
      '装好展框，第一件藏品就来啦','点开藏品，看看它在不同岩石里的样子','仅本次保存','回到工作台','保存图片','再挖一块',
      '红砂岩','页岩','石灰岩','细刷','软刷','宽刷','蜂蜜木','松石绿','胡桃木',
      '远古鱼','菊石','蕨叶','三叶虫','蜻蜓','海星','扇贝','古虾','银杏叶'
    ],
    en:[
      'Fossil Surprise','Museum','Tap','Brush','Frame',
      'Tap to crack the rock','Choose a rock · {n} / 3 taps','Brush away the dust','Try a different brush width','Pick a frame, then tap the fossil','Drag to magnify','New find · {name}',
      'Frame a fossil to start your collection','Open a find to see it in different rocks','This session only','Back to the dig','Save picture','Dig again',
      'Sandstone','Shale','Limestone','Fine','Soft','Wide','Honey oak','Jade','Walnut',
      'Ancient fish','Ammonite','Fern','Trilobite','Dragonfly','Starfish','Scallop','Fossil shrimp','Ginkgo'
    ],
    ja:[
      '化石のお楽しみ箱','博物館','たたく','はらう','飾る',
      '石をたたいて殻を割ろう','石を選んでね · {n} / 3 回','ブラシで土をはらおう','ブラシの幅を変えられるよ','額を選んで化石をタップ','ドラッグして拡大','新発見 · {name}',
      '化石を額に入れるとここに飾れるよ','化石を開いて石の違いを見比べよう','今回のみ保存','発掘に戻る','画像を保存','次の石へ',
      '赤い砂岩','頁岩','石灰岩','細筆','柔らかい筆','平筆','ハニー','青緑','クルミ',
      '古代魚','アンモナイト','シダの葉','三葉虫','トンボ','ヒトデ','ホタテ','古代エビ','イチョウ'
    ],
    ko:[
      '화석 깜짝 상자','박물관','두드리기','털기','액자',
      '돌을 톡톡 쳐서 깨 보세요','돌을 고르세요 · {n} / 3회','솔로 흙을 쓸어 보세요','솔의 너비도 바꿀 수 있어요','액자를 고르고 화석을 탭하세요','돋보기를 끌어 보세요','새 발견 · {name}',
      '액자에 넣은 화석은 여기에 모여요','화석을 눌러 돌마다 다른 모습을 살펴보세요','이번에만 저장','발굴로 돌아가기','사진 저장','또 발굴하기',
      '붉은 사암','셰일','석회암','가는 솔','부드러운 솔','넓은 솔','꿀빛','청록색','호두나무',
      '고대 물고기','암모나이트','고사리','삼엽충','잠자리','불가사리','가리비','고대 새우','은행잎'
    ],
    fr:[
      'Fossile surprise','Musée','Casser','Brosser','Encadrer',
      'Tapote la roche pour la fendre','Choisis une roche · {n} / 3 coups','Balaye la poussière','Essaie une autre brosse','Choisis un cadre et touche le fossile','Fais glisser la loupe','Découverte · {name}',
      'Encadre un fossile pour ouvrir ta collection','Touche un fossile pour comparer les roches','Pour cette session','Reprendre','Enregistrer l’image','Encore une roche',
      'Grès rouge','Schiste','Calcaire','Fine','Souple','Large','Chêne miel','Jade','Noyer',
      'Poisson ancien','Ammonite','Fougère','Trilobite','Libellule','Étoile de mer','Pétoncle','Crevette','Ginkgo'
    ],
    de:[
      'Fossilfund','Museum','Klopfen','Bürsten','Rahmen',
      'Klopfe den Stein auf','Wähle einen Stein · {n} / 3 Schläge','Bürste den Staub weg','Probiere die Pinsel aus','Wähle einen Rahmen und tippe aufs Fossil','Ziehe die Lupe','Neuer Fund · {name}',
      'Rahme dein erstes Fossil ein','Öffne einen Fund und vergleiche die Gesteine','Nur diese Sitzung','Zurück zum Fundort','Bild speichern','Noch ein Stein',
      'Sandstein','Schiefer','Kalkstein','Fein','Weich','Breit','Eiche','Jade','Nussbaum',
      'Urfisch','Ammonit','Farn','Trilobit','Libelle','Seestern','Kammmuschel','Urgarnele','Ginkgo'
    ],
    es:[
      'Fósil sorpresa','Museo','Golpear','Cepillar','Enmarcar',
      'Toca la roca para abrirla','Elige una roca · {n} / 3 golpes','Barre el polvo','Prueba otro tamaño de brocha','Elige un marco y toca el fósil','Arrastra la lupa','Hallazgo · {name}',
      'Enmarca tu primer fósil para empezar la colección','Abre un fósil para comparar las rocas','Solo esta sesión','Volver a excavar','Guardar imagen','Otra roca',
      'Arenisca','Lutita','Caliza','Fina','Suave','Ancha','Roble miel','Jade','Nogal',
      'Pez antiguo','Ammonite','Helecho','Trilobite','Libélula','Estrella de mar','Vieira','Camarón','Ginkgo'
    ],
    'pt-BR':[
      'Fóssil surpresa','Museu','Quebrar','Limpar','Emoldurar',
      'Toque na pedra para abri-la','Escolha uma pedra · {n} / 3 toques','Varra a poeira','Experimente outro pincel','Escolha a moldura e toque no fóssil','Arraste a lupa','Descoberta · {name}',
      'Emoldure seu primeiro fóssil para começar a coleção','Abra um fóssil para comparar as pedras','Só nesta sessão','Voltar à escavação','Salvar imagem','Outra pedra',
      'Arenito','Folhelho','Calcário','Fino','Macio','Largo','Carvalho','Jade','Nogueira',
      'Peixe antigo','Amonite','Samambaia','Trilobita','Libélula','Estrela-do-mar','Vieira','Camarão','Ginkgo'
    ],
    "vi": [
      "Hóa thạch bí ẩn", "Bảo tàng", "Gõ đá", "Quét", "Khung", "Gõ nhẹ vào đá để làm vỡ lớp vỏ", "Chọn viên đá bất kỳ · Đã gõ {n}/3 lần", "Quét qua lại để xem bên dưới có gì", "Chọn cọ to hoặc nhỏ tùy thích",
      "Chọn khung rồi chạm vào hóa thạch để lồng khung", "Kéo kính lúp để xem chi tiết", "Phát hiện mới · {name}", "Lồng khung hóa thạch đầu tiên để đưa vào bảo tàng.", "Chạm vào hóa thạch để xem hình dạng trong từng loại đá.",
      "Chỉ lần này", "Về bàn làm việc", "Lưu ảnh", "Đào tiếp", "Sa thạch đỏ", "Đá phiến", "Đá vôi", "Mảnh", "Mềm", "Rộng", "Gỗ mật ong", "Xanh ngọc", "Gỗ óc chó",
      "Cá cổ đại", "Cúc đá", "Lá dương xỉ", "Bọ ba thùy", "Chuồn chuồn", "Sao biển", "Sò điệp", "Tôm cổ đại", "Lá bạch quả"
    ],
    "tr": [
      "Sürpriz fosiller", "Müze", "Taşı kır", "Fırçala", "Çerçeve", "Dış kabuğu kırmak için taşa hafifçe vur", "Bir taş seç · Vuruş {n}/3", "İleri geri fırçala, bakalım altında ne var", "İstediğin genişlikte bir fırça seç",
      "Çerçeve seç, sonra fosile dokun", "Ayrıntılar için büyüteci sürükle", "Yeni keşif · {name}", "İlk fosili çerçevele, müzen açılsın.",
      "Farklı taşlarda nasıl göründüğünü görmek için bir fosile dokun.", "Bu oturumda", "Tezgâha dön", "Resmi kaydet", "Bir tane daha", "Kumtaşı", "Şeyl", "Kalker", "İnce", "Yumuşak",
      "Geniş", "Bal rengi", "Turkuaz", "Ceviz", "Tarih öncesi balık", "Ammonit", "Eğrelti otu", "Trilobit", "Yusufçuk", "Deniz yıldızı", "Deniz tarağı", "Tarih öncesi karides", "Ginkgo yaprağı"
    ],
    "id": [
      "Fosil Kejutan", "Museum", "Pecah", "Sikat", "Bingkai", "Ketuk batu perlahan untuk memecah lapisan luarnya", "Pilih batu mana saja · Ketukan {n}/3", "Sikat bolak-balik untuk mengungkap isinya", "Pilih kuas lebar atau kecil sesukamu",
      "Pilih bingkai lalu ketuk fosil untuk memasangnya", "Geser kaca pembesar untuk melihat detail", "Temuan baru · {name}", "Pasang fosil pertamamu di bingkai untuk memulai koleksi.", "Ketuk fosil untuk melihat wujudnya di berbagai jenis batu.",
      "Hanya sesi ini", "Kembali ke meja", "Simpan gambar", "Gali lagi", "Batu pasir", "Serpih", "Batu kapur", "Tipis", "Lembut", "Lebar", "Kayu madu", "Toska",
      "Kayu kenari", "Ikan kuno", "Amonit", "Daun pakis", "Trilobit", "Capung", "Bintang laut", "Kerang kipas", "Udang purba", "Daun ginkgo"
    ],
    "zh-TW": [
      "化石開盲盒", "博物館", "敲石殼", "刷浮土", "裝展框", "輕敲石頭，敲開外殼", "任選一塊石頭 · 已敲 {n} / 3 下", "來回刷，看看藏著什麼", "換把刷子，寬窄隨你", "選好展框，輕點化石裝框", "拖曳放大鏡看細節", "新發現 · {name}", "裝好展框，第一件藏品就來啦",
      "點開藏品，看看它在不同岩石裡的樣子", "僅本次儲存", "回到工作臺", "儲存圖片", "再挖一塊", "紅砂岩", "頁岩", "石灰岩", "細刷", "軟刷", "寬刷", "蜂蜜木", "松石綠", "胡桃木", "遠古魚", "菊石", "蕨葉", "三葉蟲", "蜻蜓", "海星", "扇貝", "古蝦",
      "銀杏葉"
    ],
    "ru": [
      "Поиск окаменелостей", "Музей", "Разбей", "Очисти", "Рамка", "Постучи по камню, чтобы расколоть корку", "Выбери камень · Удары {n}/3", "Води кистью, чтобы увидеть находку", "Выбери широкую или тонкую кисть",
      "Выбери рамку и коснись окаменелости", "Води лупой, чтобы рассмотреть детали", "Новая находка · {name}", "Помести находку в рамку, и в музее появится первый экспонат.",
      "Выбери экспонат, чтобы увидеть его в разных породах.", "На время сеанса", "К рабочему столу", "Сохранить фото", "Ещё камень", "Песчаник",
      "Сланец", "Известняк", "Тонкая", "Мягкая", "Широкая", "Медовое дерево", "Бирюза", "Орех", "Древняя рыба", "Аммонит", "Лист папоротника", "Трилобит",
      "Стрекоза", "Морская звезда", "Морской гребешок", "Древняя креветка", "Лист гинкго"
    ],
    "it": [
      "Fossili a sorpresa", "Museo", "Rompi", "Spazzola", "Cornice", "Picchietta sulla roccia per rompere lo strato esterno", "Scegli una roccia · Colpi {n}/3", "Spazzola avanti e indietro per scoprire cosa c’è sotto",
      "Prova un pennello più largo o più fine", "Scegli la cornice e tocca il fossile per incorniciarlo", "Trascina la lente per vedere i dettagli", "Nuova scoperta · {name}",
      "Incornicia il primo fossile per esporlo qui.", "Tocca un reperto per vedere come appare in rocce diverse.", "Solo per la sessione", "Torna al banco",
      "Salva immagine", "Scava ancora", "Arenaria", "Scisto", "Calcare", "Fine", "Morbido", "Largo", "Legno miele", "Turchese", "Noce", "Pesce antico",
      "Ammonite", "Foglia di felce", "Trilobite", "Libellula", "Stella marina", "Capesanta", "Gambero preistorico", "Foglia di ginkgo"
    ]
  };
  const extra={
    cleave: "敲三点，震落三角里的土 · {n}/3|Tap 3 corners to lift a wedge of dust · {n}/3|3点を叩いて三角の土を落とそう · {n}/3|세 곳을 두드려 삼각형 흙을 털어요 · {n}/3|Frappe trois coins pour détacher la terre · {n}/3|Drei Ecken klopfen und Erde lösen · {n}/3|Golpea tres esquinas para soltar tierra · {n}/3|Bata em três cantos para soltar terra · {n}/3|Gõ ba góc để bật lớp đất · {n}/3|Üç köşeye vur, toprağı kaldır · {n}/3|Ketuk tiga sudut untuk melepas tanah · {n}/3|敲三點，震落三角裡的土 · {n}/3|Тукни по трём углам, чтобы снять грунт · {n}/3|Batti sui tre vertici per togliere terra · {n}/3".split("|")
  };
  keys.push('cleave');
  Object.values(rows).forEach((row,i)=>row.push(extra.cleave[i]));
  BooplandI18n.register('fossil-find',Object.fromEntries(Object.entries(rows).map(([lang,row])=>[lang,Object.fromEntries(keys.map((key,i)=>[key,row[i]]))])));
})();
