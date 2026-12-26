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
    ]
  };
  BooplandI18n.register('cotton',Object.fromEntries(Object.entries(strings).map(([lang,words])=>
    [lang,Object.fromEntries(keys.map((key,i)=>[key,words[i]]))])));
})();
