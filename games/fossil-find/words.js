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
    ]
  };
  BooplandI18n.register('fossil-find',Object.fromEntries(Object.entries(rows).map(([lang,row])=>[lang,Object.fromEntries(keys.map((key,i)=>[key,row[i]]))])));
})();
