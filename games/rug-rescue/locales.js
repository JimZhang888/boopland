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
      "Giặt thảm", "Sổ mẫu thảm", "Nhấn giữ và kéo để phun bọt lên khắp thảm", "Chải qua lại đến khi bọt trắng hẳn", "Đẩy cây gạt để gạt hết nước bẩn", "Kéo qua lại để xem trước và sau khi giặt",
      "Phun bọt", "Chải", "Gạt nước", "Sạch rồi!", "Giặt lại", "Thảm khác", "Đóng", "Chưa giặt", "Đã giặt {n} lần", "Gấu mật ong", "Vườn dâu", "Cúc cười",
      "Cá voi thổi bóng", "Cáo mùa thu", "Thỏ ngủ trên trăng", "Trước", "Sau", "Tìm thấy ong rồi!", "Ốc sên đến ăn vụng!", "Bọ rùa trên cánh hoa!", "Cá con bơi ra rồi!",
      "Có một quả sồi ẩn ở đây!", "Ngôi sao thức dậy rồi!", "Cả 6 tấm thảm đều sạch rồi!"
    ],
    "tr": [
      "Halı yıkama", "Halı albümü", "Basılı tutup sürükleyerek halıyı köpükle kapla", "Köpük beyazlaşana kadar ileri geri fırçala", "Çekçekle kirli suyu sıyır", "Öncesi ve sonrası için sağa sola sürükle",
      "Köpük", "Fırça", "Çekçek", "Her şey temiz!", "Tekrar yıka", "Sıradaki", "Kapat", "Yıkanacak", "Yıkama · {n}", "Bal ayısı", "Çilek bahçesi",
      "Gülen papatya", "Baloncuklu balina", "Sonbahar tilkisi", "Aydaki tavşan", "Önce", "Sonra", "Arıyı buldun!", "Aç bir salyangoz!", "Taç yaprakta uğur böceği!", "Minik balık çıktı!",
      "Bir meşe palamudu saklı!", "Yıldız uyandı!", "Altı halı da tertemiz!"
    ],
    "id": [
      "Cuci Karpet", "Album karpet", "Tekan dan geser untuk menyemprotkan busa ke seluruh karpet", "Sikat bolak-balik hingga busa memutih", "Dorong penyeka untuk membuang air kotor", "Geser ke kiri dan kanan untuk melihat perbedaannya",
      "Busa", "Sikat", "Penyeka", "Semua bersih!", "Cuci lagi", "Karpet berikutnya", "Tutup", "Belum dicuci", "Dicuci {n} kali", "Beruang madu", "Kebun stroberi",
      "Daisy tersenyum", "Paus dan gelembung", "Rubah musim gugur", "Kelinci di bulan", "Sebelum", "Setelah", "Ketemu lebah kecil!", "Siput lapar datang!", "Kumbang koksi di mahkota bunga!",
      "Ikan kecil muncul!", "Ada biji ek tersembunyi!", "Bintangnya bangun!", "Keenam karpet sudah bersih!"
    ],
    "zh-TW": ["地毯洗香香","絨毯圖冊","按住拖曳，噴滿泡沫","來回刷，把泡沫刷白","推著刮板，颳走汙水","左右拖曳，看看清洗前後","噴泡沫","刷一刷","刮汙水","洗乾淨啦","再洗一次","下一張","關閉","待清洗","洗過 {n} 次","蜂蜜小熊","草莓花園","雛菊笑臉","吹泡泡的鯨","秋日小狐","月亮睡兔","洗前","洗後","找到小蜜蜂了","蝸牛來偷吃啦","花瓣上有瓢蟲","小魚游出來了","藏著一顆橡果","星星醒了","六張都洗好啦"],
    "ru": [
      "Чистим ковры", "Альбом ковров", "Зажми и веди, чтобы покрыть ковёр пеной", "Три щёткой, пока пена не побелеет", "Сгони грязную воду скребком",
      "Води влево и вправо, чтобы сравнить до и после", "Пена", "Щётка", "Скребок", "Всё чисто!", "Ещё раз", "Следующий", "Закрыть", "Не вычищен", "Чисток · {n}",
      "Мишка и мёд", "Клубничный сад", "Улыбка ромашки", "Кит и пузыри", "Осенняя лисица", "Лунный зайчик", "До", "После", "Вот и пчёлка!", "Голодная улитка!",
      "На лепестке божья коровка!", "Выплыла рыбка!", "Здесь спрятан жёлудь!", "Звёздочка проснулась!", "Все шесть ковров чистые!"
    ],
    "it": [
      "Lava i tappeti", "Album dei tappeti", "Tieni premuto e trascina per coprire il tappeto di schiuma", "Strofina finché la schiuma non diventa bianca", "Spingi via l’acqua sporca con il tiracqua",
      "Trascina a destra e a sinistra per vedere il prima e il dopo", "Schiuma", "Spazzola", "Tiracqua", "Tutto pulito!", "Lava di nuovo", "Altro tappeto", "Chiudi", "Da lavare",
      "Lavaggi · {n}", "Orso del miele", "Giardino di fragole", "Margherita sorridente", "Balena e bolle", "Volpe d’autunno", "Coniglio sulla Luna", "Prima",
      "Dopo", "Ecco un’ape!", "Una lumaca affamata!", "Una coccinella sul petalo!", "Ecco un pesciolino!", "C’è una ghianda nascosta!", "La stella si è svegliata!",
      "Tutti e sei i tappeti sono puliti!"
    ]
  };
  const brushTip="画圈蓄力，再拖出宽泡沫带|Scrub in circles, then drag a wider strip|くるくるこすってから広くブラシをかけよう|원을 그려 문지른 뒤 넓게 밀어요|Frotte en rond, puis balaie plus large|Kreise bürsten, dann breite Bahnen ziehen|Frota en círculos y arrastra más ancho|Esfregue em círculos e puxe uma faixa larga|Chà tròn rồi kéo vệt bọt rộng|Daire çiz, sonra geniş bir şerit fırçala|Gosok memutar, lalu tarik lebih lebar|畫圈蓄力，再拖出寬泡沫帶|Три по кругу и веди широкую полосу|Strofina in cerchio, poi passa più largo".split('|');
  const wide="泡沫已蓄好，拖向污点|Wide brush · Sweep now|広がった泡で汚れを取ろう|넓어진 솔로 얼룩을 밀어요|Mousse prête, balaie !|Breit bürsten!|Espuma lista, ¡frota!|Espuma pronta, esfregue!|Đủ bọt, chà vết bẩn|Köpük hazır, fırçala!|Busa siap, sikat noda|泡沫已蓄好，拖向汙點|Пена готова, три шире|Schiuma pronta, strofina!".split('|');
  const dictionary = {};
  for (const [language, lines] of Object.entries(translations)) {
    dictionary[language] = Object.fromEntries(keys.map((key,i) => [key, lines[i]]));
    const i=Object.keys(translations).indexOf(language);
    dictionary[language].tip1 = brushTip[i];
    dictionary[language].wide = wide[i];
  }
  BooplandI18n.register('rug-rescue', dictionary);
})();
