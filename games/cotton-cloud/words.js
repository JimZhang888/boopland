(() => {
  const keys='title undo album close new edit save next spin ear face deco eat start spinning pinch dots adjust decorate bite finished empty open temporary flavors animals expressions sweets'.split(' ');
  const strings={
    'zh-CN':[
      '云朵棉花糖','撤销','我的糖果相册','关闭','再卷一支','再装饰','收藏，开吃','下一步',
      '卷糖丝','捏耳朵','点五官','撒糖饰','咬一口',
      '绕着纸棒画圈，卷起糖丝','继续绕圈，中途可以换口味','点两下捏耳朵，拖动可以拉长','点三下，安上眼睛和小鼻子','拖动调整，满意就去下一步',
      '选一颗糖饰，点上去或拖着摆','想咬哪里就点哪里，也可以划着吃','甜甜的一支，收进相册啦',
      '装饰好再点收藏，小动物就会来这里。','点照片，再尝一口','仅本次有效',
      '彩虹糖|草莓|芒果|薄荷|苏打|葡萄','小兔|小熊|小猫|小狗|考拉|熊猫','圆溜溜|眨眨眼|笑眯眯|爱心眼|打瞌睡|好惊喜','彩糖针|小雏菊|星星糖|蝴蝶结|樱桃|爱心'
    ],
    en:[
      'Cotton Candy Clouds','Undo','Candy album','Close','Spin another','Decorate','Save & taste','Next',
      'Spin sugar','Shape ears','Add a face','Decorate','Take a bite',
      'Draw circles around the stick to spin sugar','Keep spinning. Try another flavor!','Tap twice for ears. Drag to stretch them.','Tap three times for eyes and a nose','Drag to adjust, then tap Next',
      'Pick a topping, then tap or drag to place it','Tap or swipe to take a bite anywhere','All gone! Your candy is in the album.',
      'Save your decorated candy to fill your album.','Tap a photo for another taste','This session only',
      'Rainbow|Strawberry|Mango|Mint|Soda|Grape','Bunny|Bear|Kitten|Puppy|Koala|Panda','Bright eyes|Wink|Giggles|Heart eyes|Sleepy|Surprised','Sprinkles|Daisy|Sugar star|Bow|Cherries|Heart'
    ],
    ja:[
      '雲のわたあめ','戻す','わたあめ帳','閉じる','もう一本','飾り直す','保存して食べる','次へ',
      '巻く','耳を作る','顔を作る','飾る','食べる',
      '棒のまわりをぐるぐるなぞろう','巻きながら味を変えてみよう','２回タップで耳を作って、引っぱってみよう','３回タップして目と鼻をつけよう','位置を動かして、よければ次へ',
      '飾りを選んでタップかドラッグでのせよう','食べたいところをタップかスワイプ','ごちそうさま！わたあめ帳に保存したよ',
      '飾ったわたあめを保存するとここに並ぶよ。','写真をタップしてもうひとくち','今回のみ保存',
      'にじいろ|いちご|マンゴー|ミント|ソーダ|ぶどう','うさぎ|くま|ねこ|いぬ|コアラ|パンダ','ぱっちり|ウインク|にこにこ|ハート|すやすや|びっくり','カラースプレー|お花|星の砂糖|リボン|さくらんぼ|ハート'
    ],
    ko:[
      '구름 솜사탕','실행 취소','솜사탕 앨범','닫기','하나 더','다시 꾸미기','저장하고 먹기','다음',
      '실 감기','귀 빚기','얼굴 만들기','꾸미기','한입 먹기',
      '막대 주위에 원을 그려 설탕 실을 감아요','감으면서 다른 맛도 섞어 봐요','두 번 눌러 귀를 만들고 끌어서 늘려요','세 번 눌러 눈과 코를 붙여요','끌어서 조절한 뒤 다음을 눌러요',
      '장식을 골라 누르거나 끌어다 놓아요','먹고 싶은 곳을 누르거나 쓸어 보세요','잘 먹었어요! 앨범에도 담았어요.',
      '꾸민 솜사탕을 저장하면 여기에 모여요.','사진을 눌러 한입 더 먹어요','이번 플레이만 저장',
      '무지개|딸기|망고|민트|소다|포도','토끼|곰|고양이|강아지|코알라|판다','동그란 눈|윙크|활짝 웃음|하트 눈|졸린 눈|깜짝','스프링클|데이지|별사탕|리본|체리|하트'
    ],
    fr:[
      'Nuages en sucre','Annuler','Album sucré','Fermer','Un autre','Décorer','Garder et goûter','Suite',
      'Filer le sucre','Oreilles','Visage','Décorer','Croquer',
      'Fais des cercles autour du bâtonnet','Continue de tourner et varie les parfums','Touche deux fois pour les oreilles. Étire-les !','Touche trois fois pour les yeux et le nez','Fais glisser pour ajuster, puis passe à la suite',
      'Choisis un décor et touche ou glisse pour le poser','Touche ou glisse où tu veux croquer','Tout mangé ! La photo est dans ton album.',
      'Garde tes créations décorées pour remplir cet album.','Touche une photo pour y goûter à nouveau','Session en cours',
      'Arc-en-ciel|Fraise|Mangue|Menthe|Soda|Raisin','Lapin|Ourson|Chaton|Chiot|Koala|Panda','Grands yeux|Clin d’œil|Rire|Yeux en cœur|Sommeil|Surprise','Vermicelles|Marguerite|Étoile|Nœud|Cerises|Cœur'
    ],
    de:[
      'Zuckerwölkchen','Rückgängig','Zuckerwattealbum','Schließen','Noch eine','Verzieren','Sichern & kosten','Weiter',
      'Wickeln','Ohren','Gesicht','Verzieren','Abbeißen',
      'Kreise um den Stiel und wickle Zucker auf','Kreise weiter und wechsle die Sorte','Tippe zweimal für Ohren. Ziehe sie länger.','Tippe dreimal für Augen und Nase','Ziehe alles in Form und tippe auf Weiter',
      'Wähle eine Deko und tippe oder ziehe sie an die Stelle','Tippe oder wische, wo du abbeißen willst','Aufgegessen! Das Bild ist in deinem Album.',
      'Speichere deine verzierte Zuckerwatte für das Album.','Tippe auf ein Bild für einen weiteren Bissen','Nur diese Sitzung',
      'Regenbogen|Erdbeere|Mango|Minze|Limo|Traube','Hase|Bär|Katze|Hund|Koala|Panda','Kulleraugen|Zwinkern|Lachen|Herzaugen|Schläfrig|Überrascht','Streusel|Blümchen|Zuckerstern|Schleife|Kirschen|Herz'
    ],
    es:[
      'Nubes de azúcar','Deshacer','Álbum de dulces','Cerrar','Otra nube','Decorar','Guardar y probar','Siguiente',
      'Enrollar','Orejas','Carita','Decorar','Morder',
      'Dibuja círculos alrededor del palito','Sigue girando y prueba otro sabor','Toca dos veces para las orejas. Arrastra para estirarlas.','Toca tres veces para poner los ojos y la nariz','Arrastra para ajustar y pulsa Siguiente',
      'Elige un adorno y toca o arrastra para colocarlo','Toca o desliza donde quieras morder','¡Se acabó! Tu foto está en el álbum.',
      'Guarda tus dulces decorados para llenar el álbum.','Toca una foto para probarlo de nuevo','Solo esta sesión',
      'Arcoíris|Fresa|Mango|Menta|Refresco|Uva','Conejo|Oso|Gato|Perrito|Koala|Panda','Ojos grandes|Guiño|Risa|Corazones|Sueño|Sorpresa','Chispas|Margarita|Estrella|Lazo|Cerezas|Corazón'
    ],
    'pt-BR':[
      'Nuvens de açúcar','Desfazer','Álbum de doces','Fechar','Fazer outro','Enfeitar','Salvar e provar','Avançar',
      'Enrolar','Orelhas','Rostinho','Enfeitar','Morder',
      'Faça círculos em volta do palito','Continue girando e troque o sabor','Toque duas vezes para as orelhas. Arraste para esticar.','Toque três vezes para fazer os olhos e o nariz','Arraste para ajustar e toque em Avançar',
      'Escolha um enfeite e toque ou arraste para colocar','Toque ou deslize onde quiser morder','Acabou! A foto ficou no álbum.',
      'Salve os doces decorados para encher o álbum.','Toque na foto para provar de novo','Só nesta sessão',
      'Arco-íris|Morango|Manga|Menta|Refrigerante|Uva','Coelhinho|Ursinho|Gatinho|Cachorrinho|Coala|Panda','Olhos grandes|Piscadinha|Sorriso|Olhos de coração|Soninho|Surpresa','Granulado|Margarida|Estrela|Laço|Cerejas|Coração'
    ],
    "vi": [
      "Kẹo bông mây", "Hoàn tác", "Album kẹo dẻo", "Đóng", "Đổi một cái khác", "Trang trí", "Lưu & kiểu", "Tiếp", "Điên cuồng", "Hình tai", "Thêm mặt", "Trang trí",
      "Ăn một miếng đi", "Vẽ vòng tròn quanh cây gậy để xoay đường", "Tiếp tục quay. Thử một vị khác đi!", "Vỗ hai lần cho tai. Kéo để kéo dài chúng.",
      "Nhấn ba lần để tạo mắt và mũi", "Kéo để điều chỉnh, rồi nhấn Next", "Chọn một món ăn, sau đó bấm hoặc kéo để đặt nó", "Nhấn hoặc lướt để ăn bất cứ nơi nào",
      "Tất cả biến mất! Bánh kẹo của anh ở trong album.", "Cứ để kẹo trang trí để lấp đầy album.", "Nhấn vào một bức ảnh để thưởng thức một món khác",
      "Chỉ phiên này", "Cầu vồng|Đậu Hà Lan|Mang|Hồng|Soda|Nho", "Thỏ|Gấu|Mèo con|Chó con|Koola|Gấu trúc", "Đôi mắt sáng chói|Cười lên|Cười lên|Mắt trái tim|Ngủ say|Ngạc nhiên quá",
      "Splash|Daisy|Sao đường|Cúi xuống|Đu đủ|Tình yêu"
    ],
    "tr": [
      "Bulut şekeri", "Geri al", "Şekerleme albümü", "Kapat", "Bir tane daha döndür", "Dekorasyon", "& Tadı kaydet", "İleri", "Şeker döndür", "Kulakları şekillendirin",
      "Yüz ekle", "Dekorasyon", "Bir şeyler ye", "Şekeri döndürmek için çubuğun etrafında daire çizin", "Dönmeye devam et. Başka bir tat dene!", "Kulaklar için iki kez vur. Uzatmak için çekin.",
      "Gözler ve bir burun için üç kez dokun", "Düzenlemek için çek, sonra Sonraki'ye dokla", "Bir katkı seç, sonra onu yerleştirmek için dokun veya çek",
      "Herhangi bir yerde bir şeyler yemek için dokun veya kaydır", "Hepsi gitti! Şekerlemelerin albümde.", "Albümünüzü doldurmak için süslü şekerlemeleri saklayın.",
      "Başka bir tat için fotoğrafa dokun", "Bu oturumda", "Gökkuşağı|Çilek|Mango|Zeytin mavisi|Soda|Üzüm", "Tavşan|Ayı|Kedicik|Köpek|Kaola|Panda", "Parlak gözler|Göz kırpma|Gülümse|Kalp gözleri|Uykusuz|Şaşırdım",
      "Sürtük|Margot|Şeker yıldızı|Sağ ol|Kirş|Kalp"
    ],
    "id": [
      "Gulali Awan", "Urung", "Album permen", "Tutup", "Putar lagi", "Dekorasi", "Simpan & rasa", "Lanjut", "Spin gula", "Bentuk telinga", "Tambahkan wajah", "Dekorasi",
      "Ambil sepotong", "Gambar lingkaran di sekitar tongkat untuk memutar gula", "Terus berputar. Coba rasa lain!", "Tekan dua kali untuk telinga. Seret untuk meregangkan mereka.",
      "Tekan tiga kali untuk mata dan hidung", "Seret untuk mengatur, lalu tap Berikutnya", "Pilih topping, lalu tap atau seret untuk meletakkannya", "Tap atau swipe untuk mengambil gigitan di manapun",
      "Semuanya hilang! Permenmu ada di album.", "Simpan permen yang dihiasmu untuk mengisi albummu.", "Tap foto untuk rasa lain", "Hanya sesi ini", "Pelangi|Strawberi|Mango|Mint|Soda|Anggur",
      "Bunny|Beruang|Kucing|Anjing|Kaua'i|Panda", "Mata yang cerah|Kedipkan matamu|Senyumlah|Mata hati|Tidur|Terkejut", "Jarum gula|Daisy|Bintang gula|Busur|Cherry|Cinta"
    ],
    "zh-TW": [
      "雲朵棉花糖", "復原", "我的糖果相簿", "關閉", "再卷一支", "再裝飾", "收藏，開吃", "下一步", "卷糖絲", "捏耳朵", "點五官", "撒糖飾", "咬一口", "繞著紙棒畫圈，捲起糖絲", "繼續繞圈，中途可以換口味", "點兩下捏耳朵，拖曳可以拉長", "點三下，安上眼睛和小鼻子",
      "拖曳調整，滿意就去下一步", "選一顆糖飾，點上去或拖著擺", "想咬哪裡就點哪裡，也可以划著吃", "甜甜的一支，收進相簿啦", "裝飾好再點收藏，小動物就會來這裡。", "點照片，再嘗一口", "僅本次有效", "彩虹糖|草莓|芒果|薄荷|蘇打|葡萄", "小兔|小熊|小貓|小狗|考拉|熊貓",
      "圓溜溜|眨眨眼|笑眯眯|愛心眼|打瞌睡|好驚喜", "彩糖針|小雛菊|星星糖|蝴蝶結|櫻桃|愛心"
    ],
    "ru": [
      "Облачная вата", "Отмена", "Альбомы Candy", "Закрыть", "Спин другой", "Украсить", "Сохранить и вкус", "Далее", "Спин-сахар", "Форма уши", "Добавить лицо",
      "Украсить", "Кусок", "Нарисуйте круги вокруг палочки, чтобы спина сахара", "Продолжай крутить. Попробуйте другой вкус!", "Нажмите дважды для ушей. Перетащите, чтобы растянуть их.",
      "Нажмите три раза для глаз и носа", "Перетащите, чтобы настроить, затем нажмите Далее", "Выберите покрытие, затем нажмите или перетащите, чтобы поместить его",
      "Нажмите или перетащить, чтобы взять кусок в любом месте", "Все исчезли! Твои конфеты в альбоме.", "Сохраните украшенные конфеты, чтобы заполнить свой альбом.",
      "Нажмите на фотографию для другого вкуса", "Только сейчас", "Радуга|Клубника|Манго|Мятный|Сода|Виноград", "Кролик|Медведь|Котёнок|Щенки|Коала|Панда",
      "Яркие глаза|Винк|Гигглз|Сердце глаза|Сонный|Удивлённый", "Порошки|Дейзи|Сахарная звезда|Бок|Вишня|Сердце"
    ],
    "it": [
      "Zucchero filato", "Annulla", "Istruzioni per l'uso", "Chiudi", "Gira un altro", "Decorare", "Salva & gusta", "Avanti", "Spin zucchero", "Formare le orecchie",
      "Aggiungere un volto", "Decorare", "Prendi un boccone", "Disegnare cerchi intorno al bastone per girare lo zucchero", "Continua a girare. Prova un altro gusto!",
      "Toccare due volte per le orecchie. Trascinare per allungarli.", "Toccare tre volte per gli occhi e un naso", "Trascina per regolare, quindi tocca Avanti",
      "Scegli un topping, quindi tocca o trascina per posizionarlo", "Toccare o scorrere per prendere un boccone ovunque", "Tutto sparito! La tua caramella è nell'album.",
      "Salvare la caramella decorata per riempire il vostro album.", "Tocca una foto per un altro gusto", "Solo per questa sessione", "Arcobaleno|Fragola|Mango|Menta|Soda|Uva",
      "Bunny|Orso|Gattino|Cucciolo|Kaola|Panda", "Gli occhi luminosi|Battere gli occhi|Risate|Occhi del cuore|Sonnolento|Sorpreso", "Cospargere|Margherita|Stella di zucchero|Arco|Ciliegie|Cuore"
    ]
  };
  BooplandI18n.register('cotton',Object.fromEntries(Object.entries(strings).map(([lang,words])=>
    [lang,Object.fromEntries(keys.map((key,i)=>[key,words[i]]))])));
})();
