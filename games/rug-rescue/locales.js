(() => {
  const keys = 'title album tip0 tip1 tip2 tip3 step0 step1 step2 done again next close pending washes name0 name1 name2 name3 name4 name5 before after friend0 friend1 friend2 friend3 friend4 friend5 all'.split(' ');
  const translations = {
    'zh-CN': ["地毯洗香香","绒毯图册","按住拖动，喷满泡沫","来回刷，把泡沫刷白","推着刮板，刮走污水","左右拖动，看看清洗前后","喷泡沫","刷一刷","刮污水","洗干净啦","再洗一次","下一张","关闭","待清洗","洗过 {n} 次","蜂蜜小熊","草莓花园","雏菊笑脸","吹泡泡的鲸","秋日小狐","月亮睡兔","洗前","洗后","找到小蜜蜂了","蜗牛来偷吃啦","花瓣上有瓢虫","小鱼游出来了","藏着一颗橡果","星星醒了","六张都洗好啦"],
    'en': ["Rug Rescue","Rug album","Drag to cover the rug in foam","Scrub until the suds turn white","Sweep away the dirty water","Slide to see before and after","Foam","Brush","Squeegee","All clean!","Wash again","Next rug","Close","Unwashed","Washes · {n}","Honey Bear","Berry Garden","Sunny Daisy","Bubble Whale","Autumn Fox","Moon Bunny","Before","After","A little bee!","A hungry snail!","A ladybug on a petal!","A little fish!","A hidden acorn!","A sleepy star!","All six rugs are clean!"],
    'ja': ["ラグをふわふわに","ラグずかん","なぞって泡を広げよう","白い泡になるまでこすろう","ワイパーで汚れた水を払おう","左右になぞって洗う前と見比べよう","泡かけ","ブラシ","水切り","ふわふわになった！","もう一度","次のラグ","閉じる","洗う前","洗った回数 · {n}","はちみつグマ","いちご畑","にっこりデイジー","泡ふきクジラ","秋のキツネ","月のウサギ","洗う前","洗った後","ミツバチだ！","カタツムリが来た！","花びらにテントウムシ！","小さな魚がいた！","どんぐり見つけた！","星が目を覚ました！","6枚ともふわふわ！"],
    'ko': ["보송보송 러그","러그 도감","드래그해서 거품을 뿌려요","거품이 하얘질 때까지 문질러요","밀대로 더러운 물을 밀어내요","좌우로 밀어 전후를 비교해요","거품","솔질","물기 제거","깨끗해졌어요!","다시 씻기","다음 러그","닫기","세탁 전","세탁 {n}회","꿀단지 곰","딸기 정원","웃는 데이지","거품 고래","가을 여우","달 토끼","세탁 전","세탁 후","꿀벌을 찾았어요!","달팽이가 왔어요!","꽃잎 위의 무당벌레!","작은 물고기가 나타났어요!","도토리를 찾았어요!","별이 깨어났어요!","여섯 장 모두 깨끗해요!"],
    'fr': ["Tapis tout doux","Album de tapis","Glisse pour étaler la mousse","Frotte pour blanchir la mousse","Racle pour chasser l’eau sale","Glisse pour comparer avant et après","Mousse","Brosse","Raclette","Tout propre !","Relaver","Tapis suivant","Fermer","À laver","Lavages · {n}","Ourson au miel","Jardin de fraises","Marguerite","Baleine à bulles","Renard d’automne","Lapin lunaire","Avant","Après","Une abeille !","Un escargot gourmand !","Une coccinelle !","Un petit poisson !","Un gland caché !","Une étoile se réveille !","Les six tapis sont propres !"],
    'de': ["Kuschelteppiche","Teppichalbum","Zieh den Schaum über den Teppich","Bürste den Schaum weiß","Zieh das Schmutzwasser ab","Wische für den Vorher-Nachher-Vergleich","Schaum","Bürste","Abzieher","Blitzsauber!","Noch mal","Weiter","Schließen","Ungewaschen","Wäschen · {n}","Honigbär","Erdbeergarten","Gänseblümchen","Blubberwal","Herbstfuchs","Mondhase","Vorher","Nachher","Eine kleine Biene!","Eine hungrige Schnecke!","Ein Marienkäfer!","Ein kleiner Fisch!","Eine versteckte Eichel!","Ein Stern wacht auf!","Alle sechs Teppiche sind sauber!"],
    'es': ["Alfombras suaves","Álbum de alfombras","Arrastra para extender la espuma","Frota hasta que la espuma quede blanca","Retira el agua sucia con la rasqueta","Desliza para ver el antes y el después","Espuma","Cepillo","Rasqueta","¡Como nueva!","Repetir","Siguiente","Cerrar","Sin lavar","Lavados · {n}","Osito y miel","Jardín de fresas","Margarita feliz","Ballena y burbujas","Zorro de otoño","Conejo lunar","Antes","Después","¡Una abeja!","¡Un caracol hambriento!","¡Una mariquita!","¡Un pececito!","¡Una bellota escondida!","¡Despertó una estrella!","¡Las seis están limpias!"],
    'pt-BR': ["Tapetes fofinhos","Álbum de tapetes","Arraste para espalhar a espuma","Esfregue até a espuma ficar branca","Passe o rodo para tirar a água suja","Deslize para ver o antes e o depois","Espuma","Escova","Rodo","Tudo limpinho!","Lavar de novo","Próximo","Fechar","Por lavar","Lavagens · {n}","Urso e mel","Jardim de morangos","Margarida feliz","Baleia e bolhas","Raposa de outono","Coelho lunar","Antes","Depois","Uma abelhinha!","Um caracol faminto!","Uma joaninha!","Um peixinho!","Uma bolota escondida!","Uma estrela acordou!","Os seis tapetes estão limpos!"],
    "vi": [
      "Giặt thảm thơm", "Album Rug", "Kéo để phủ lên thảm bằng bọt", "Cọ cho đến khi nước bọt trở nên trắng", "Chóa nước bẩn đi", "Chuyển để xem trước và sau",
      "Bột", "Chổi", "Đồ rác", "Tất cả đều sạch!", "Rửa lại đi", "Đồ tiếp theo", "Đóng", "Không rửa sạch", "Rửa · {n}", "Gấu mật ong", "Vườn Berry", "Cười lên",
      "Cá voi bong bóng", "Fox mùa thu", "Thỏ Mặt Trăng", "Trước", "Sau", "Một con ong nhỏ!", "Một con ốc đói!", "Một con bọ cánh cứng trên cánh hoa!", "Một con cá nhỏ!",
      "Một cây đậu ẩn chứa!", "Một ngôi sao ngủ quên!", "Tất cả sáu cái thảm đều sạch!"
    ],
    "tr": [
      "Halı yıkama", "Albüm", "Halı köpükle kaplamak için çek", "Köpük beyaz olana kadar sürtün", "Kirli suyu süpür", "Önce ve sonra görmek için kaydır",
      "Köpük", "Broşür", "Atık su yıkama", "Her şey temiz!", "Tekrar yıka", "Bir sonraki halı", "Kapat", "Yıkanmamış", "Yıkar · {n}", "Bal Ayı", "Çilek bahçesi",
      "Gülümse", "Balon balinası", "Sonbahar Tilki", "Ay Tavşanı", "Önce", "Sonra", "Küçük bir arı!", "Aç bir salyangoz!", "Yaprak üzerinde bir kızılcık!", "Küçük bir balık!",
      "Gizli bir maden!", "Uyuyan bir yıldız!", "Altı halı temiz!"
    ],
    "id": [
      "Cuci Karpet", "Album Rug", "Seret untuk menutupi karpet dengan busa", "Gosok sampai air menjadi putih", "Sapu air kotor", "Slide untuk melihat sebelum dan setelah",
      "Bubbles", "Berus", "Sikat", "Semua bersih!", "Cuci lagi", "Karpet berikutnya", "Tutup", "Tidak dicuci", "Washes · {n}", "Beruang madu", "Strawberry Fields",
      "Tersenyum", "Paus Gelembung", "Fox musim gugur", "Kelinci bulan", "Sebelum", "Setelah", "Sebuah lebah kecil!", "Siput lapar!", "Sebuah kupu-kupu di sebuah kelopak!",
      "Ikan kecil!", "Sebuah acorn tersembunyi!", "Bintang yang tertidur!", "Enam karpet bersih!"
    ],
    "zh-TW": ["地毯洗香香","絨毯圖冊","按住拖曳，噴滿泡沫","來回刷，把泡沫刷白","推著刮板，颳走汙水","左右拖曳，看看清洗前後","噴泡沫","刷一刷","刮汙水","洗乾淨啦","再洗一次","下一張","關閉","待清洗","洗過 {n} 次","蜂蜜小熊","草莓花園","雛菊笑臉","吹泡泡的鯨","秋日小狐","月亮睡兔","洗前","洗後","找到小蜜蜂了","蝸牛來偷吃啦","花瓣上有瓢蟲","小魚游出來了","藏著一顆橡果","星星醒了","六張都洗好啦"],
    "ru": [
      "Стирка ковров", "Альбом Rug", "Перетащите, чтобы покрыть ковровый покрытие в пену", "Скраб до тех пор, пока пена не станет белой", "Убираем грязную воду",
      "Слайд, чтобы увидеть до и после", "Пена", "Кисть", "Ракетка", "Все чисто!", "Смочить снова", "Следующий ковер", "Закрыть", "Немытые", "Умывания · {n}",
      "Медведь медовый", "Берри-Гарден", "Солнечная Дейзи", "Пузырьковые киты", "Осенняя лисица", "Лунный зайчик", "До", "После", "Маленькая пчела!", "Голодная улитка!",
      "Бородавка на лепестке!", "Рыбачка!", "Скрытый желудок!", "Сонная звезда!", "Все шесть ковров чисты!"
    ],
    "it": [
      "Lava i tappeti", "Album di Rug", "Trascinare per coprire il tappeto in schiuma", "Scrub fino a quando le schiume diventano bianche", "Spazza via l'acqua sporca",
      "Fai scorrere per vedere prima e dopo", "Schiuma", "Pennello", "Raschiatutto", "Tutto pulito!", "Lavare di nuovo", "Il prossimo tappeto", "Chiudi", "Non lavato",
      "Lavaggi · {n}", "Orso del miele", "Berry giardino", "Foto di Sunny Daisy", "Balena che soffia bolle", "Volpe d'autunno", "Coniglio sulla Luna", "Prima",
      "Dopo", "Una piccola ape!", "Una lumaca affamata!", "Una coccinella su un petalo!", "Un pesce piccolo!", "Una ghianda nascosta!", "Una stella addormentata!",
      "Tutti i sei tappeti sono puliti!"
    ]
  };
  const dictionary = {};
  for (const [language, lines] of Object.entries(translations)) {
    dictionary[language] = Object.fromEntries(keys.map((key,i) => [key, lines[i]]));
  }
  BooplandI18n.register('rug-rescue', dictionary);
})();
