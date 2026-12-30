(() => {
  const keys = 'title levels help sound mute close undo hint reset next retry win finish steps best target drag back tray lock space full free hintMove stuck rewind resetAsk ok collected starRule empty slot names'.split(' ');
  const rows = {
    'zh-CN': [
      '零食整理铺','选关','玩法','打开声音','关闭声音','关闭','撤销','提示','重来','下一关','再玩一次','打包完成！','48 关全部打包！','{n} 步','最佳 {n} 步','三星 ≤ {n} 步',
      '拖到另一柜的空位，凑齐 3 个一样的。','清空前排，后排就会移到前面。','小托盘只能临时放一件。','再打包 {n} 组就能解锁。','也可以先点零食，再点另一柜的空位。','这里放不下，找个空位吧。','清空所有货柜，步数越少越好。','沿箭头移动零食。','暂时卡住了，试试撤回。','退回 {n} 步','从头整理这一关？','确定','零食图鉴','达标得三星，多用一两步得两星。','空位','货柜 {a} · {b} · {c}',
      '甜甜圈 牛奶 牛角包 草莓酱 抹茶冰棒 蓝莓杯糕 爆米花 巧克力 苏打水 橙子 饭团 焦糖布丁'
    ],
    en: [
      'Snack Shelves','Levels','How to play','Sound on','Mute','Close','Undo','Hint','Restart','Next level','Play again','All packed!','All 48 packed!','{n} moves','Best · {n}','3 stars ≤ {n}',
      'Drag to another shelf. Match 3 to pack.','Empty the front row to reveal the next.','The little tray holds just one snack.','Pack {n} more to unlock.','Or tap a snack, then an empty spot on another shelf.','Find an empty spot on another shelf.','Clear all shelves in as few moves as you can.','Follow the arrow.','Stuck? Try going back.','Undo {n} moves','Restart this level?','Confirm','Snack collection','Meet the goal for 3 stars. Finish within 2 extra moves for 2 stars.','Empty','Shelf {a} · {b} · {c}',
      'Donut Milk Croissant Jam Popsicle Cupcake Popcorn Chocolate Soda Orange Onigiri Flan'
    ],
    ja: [
      'おやつ整理店','ステージ','遊び方','音を出す','消音','閉じる','戻す','ヒント','やり直す','次へ','もう一度','箱詰め完了！','全48面クリア！','{n} 手','ベスト {n} 手','星3つ ≤ {n} 手',
      '別の棚の空きへドラッグ。同じ物を3つ並べよう。','手前を空にすると奥の列が出てきます。','小さなトレーには1つだけ置けます。','あと{n}箱で開きます。','おやつをタップしてから別の棚の空きをタップしても移動できます。','別の棚の空きに置こう。','少ない手数ですべての棚を空にしよう。','矢印に沿って移動しよう。','困ったら戻ってみよう。','{n}手戻す','この面をやり直す？','決定','おやつ図鑑','目標以内で星3つ。2手オーバーまで星2つ。','空き','棚 {a} · {b} · {c}',
      'ドーナツ 牛乳 クロワッサン ジャム アイス カップケーキ ポップコーン チョコ ソーダ オレンジ おにぎり プリン'
    ],
    ko: [
      '간식 정리 가게','단계','게임 방법','소리 켜기','음소거','닫기','무르기','힌트','다시','다음 단계','한 번 더','포장 완료!','48단계 모두 완료!','{n}번 이동','최고 {n}회','별 3개 ≤ {n}회',
      '다른 칸의 빈자리로 끌어 같은 간식 3개를 모아요.','앞줄을 비우면 뒷줄이 나와요.','작은 쟁반에는 하나만 놓을 수 있어요.','{n}상자를 더 포장하면 열려요.','간식을 탭한 뒤 다른 칸의 빈자리를 탭해도 돼요.','다른 칸의 빈자리에 놓아 주세요.','최대한 적게 움직여 모든 칸을 비워요.','화살표를 따라 옮겨요.','막혔나요? 되돌려 보세요.','{n}회 되돌리기','이 단계를 다시 할까요?','확인','간식 도감','목표 이내면 별 3개, 2회까지 초과하면 별 2개예요.','빈자리','칸 {a} · {b} · {c}',
      '도넛 우유 크루아상 잼 아이스바 컵케이크 팝콘 초콜릿 소다 오렌지 주먹밥 푸딩'
    ],
    fr: [
      'Pause goûter','Niveaux','Comment jouer','Activer le son','Couper le son','Fermer','Annuler','Indice','Rejouer','Suite','Rejouer','Tout est emballé !','48 niveaux réussis !','{n} coups','Record · {n}','3 étoiles ≤ {n}',
      'Glisse vers un autre rayon. Réunis 3 friandises identiques.','Vide le premier rang pour faire avancer le suivant.','Le petit plateau ne contient qu’un article.','Colis restants · {n}','Ou touche une friandise puis une place libre dans un autre rayon.','Cherche une place libre dans un autre rayon.','Vide les rayons en un minimum de coups.','Suis la flèche.','Bloqué ? Reviens en arrière.','Annuler {n} coups','Recommencer ce niveau ?','Confirmer','Collection','Atteins l’objectif pour 3 étoiles. Avec 1 ou 2 coups de plus, tu en obtiens 2.','Libre','Rayon {a} · {b} · {c}',
      'Donut Lait Croissant Confiture Glace Cupcake Pop-corn Chocolat Soda Orange Onigiri Flan'
    ],
    de: [
      'Naschladen','Level','Spielregeln','Ton an','Ton aus','Schließen','Zurück','Tipp','Neustart','Weiter','Nochmal','Alles verpackt!','Alle 48 geschafft!','{n} Züge','Rekord · {n}','3 Sterne ≤ {n}',
      'Ziehe in ein anderes Fach. Sammle 3 gleiche Snacks.','Leere die vordere Reihe, dann rückt die nächste nach.','Auf das kleine Tablett passt nur ein Snack.','Pakete zum Öffnen · {n}','Oder tippe auf einen Snack und dann auf einen freien Platz in einem anderen Fach.','Suche einen freien Platz in einem anderen Fach.','Leere alle Fächer mit möglichst wenigen Zügen.','Folge dem Pfeil.','Festgefahren? Geh zurück.','{n} Züge zurück','Level neu starten?','Bestätigen','Sammlung','Erreiche das Ziel für 3 Sterne. Mit bis zu 2 Zügen mehr gibt es 2 Sterne.','Frei','Fach {a} · {b} · {c}',
      'Donut Milch Croissant Marmelade Stieleis Cupcake Popcorn Schokolade Limo Orange Onigiri Pudding'
    ],
    es: [
      'Dulce orden','Niveles','Cómo jugar','Activar sonido','Silenciar','Cerrar','Deshacer','Pista','Reiniciar','Siguiente','Repetir','¡Todo listo!','¡48 niveles superados!','{n} jugadas','Récord · {n}','3 estrellas ≤ {n}',
      'Arrastra a otro estante. Junta 3 iguales.','Vacía la primera fila para que avance la de atrás.','En la bandeja solo cabe un producto.','Cajas para abrir · {n}','O toca un dulce y luego un hueco en otro estante.','Busca un hueco en otro estante.','Vacía los estantes con el mínimo de jugadas.','Sigue la flecha.','¿Sin salida? Vuelve atrás.','Deshacer {n} jugadas','¿Reiniciar este nivel?','Aceptar','Colección','Cumple la meta para ganar 3 estrellas. Con hasta 2 jugadas más ganas 2.','Libre','Estante {a} · {b} · {c}',
      'Dona Leche Cruasán Mermelada Helado Magdalena Palomitas Chocolate Refresco Naranja Onigiri Flan'
    ],
    'pt-BR': [
      'Loja de lanches','Fases','Como jogar','Ativar som','Silenciar','Fechar','Desfazer','Dica','Reiniciar','Próxima','Jogar de novo','Tudo embalado!','48 fases concluídas!','{n} jogadas','Recorde · {n}','3 estrelas ≤ {n}',
      'Arraste para outra prateleira. Junte 3 iguais.','Esvazie a frente para revelar a próxima fileira.','Na bandejinha só cabe um lanche.','Caixas para abrir · {n}','Ou toque em um lanche e depois em um espaço livre de outra prateleira.','Procure um espaço livre em outra prateleira.','Esvazie tudo com o mínimo de jogadas.','Siga a seta.','Sem saída? Volte um pouco.','Voltar {n} jogadas','Reiniciar esta fase?','Confirmar','Coleção','Atinja a meta para ganhar 3 estrelas. Com até 2 jogadas a mais, você ganha 2.','Livre','Prateleira {a} · {b} · {c}',
      'Rosquinha Leite Croissant Geleia Picolé Cupcake Pipoca Chocolate Refrigerante Laranja Onigiri Pudim'
    ],
    "vi": [
      "Xếp đồ ăn vặt", "Chọn màn", "Cách chơi", "Bật âm thanh", "Tắt âm thanh", "Đóng", "Hoàn tác", "Gợi ý", "Chơi lại", "Màn tiếp theo", "Chơi lại", "Đã đóng gói xong!", "Đã đóng gói xong cả 48 màn!",
      "{n} bước", "Tốt nhất · {n} bước", "Ba sao ≤ {n} bước", "Kéo món ăn sang ô trống ở kệ khác để ghép 3 món giống nhau.", "Dọn hàng trước để hàng sau tiến lên.", "Khay nhỏ chỉ giữ được một món.",
      "Đóng thêm {n} gói để mở khóa.", "Hoặc chạm vào một món ăn, rồi chạm ô trống trên kệ khác.", "Tìm một chỗ trống trên kệ khác.", "Dọn sạch tất cả các kệ trong ít bước nhất có thể.",
      "Di chuyển món ăn theo mũi tên.", "Bị kẹt? Thử hoàn tác một bước.", "Lùi {n} bước", "Xếp lại màn này từ đầu?", "Đồng ý", "Bộ sưu tập đồ ăn", "Đạt mục tiêu số bước để nhận ba sao. Dùng thêm một hoặc hai bước được hai sao.",
      "Chỗ trống", "Kệ {a} · {b} · {c}", "Bánh vòng Sữa Bánh sừng bò Mứt dâu Kem trà xanh Bánh việt quất Bắp rang Sô-cô-la Soda Cam Cơm nắm Bánh flan"
    ],
    "tr": [
      "Atıştırmalık rafı", "Bölümler", "Nasıl oynanır", "Sesi aç", "Sesi kapat", "Kapat", "Geri al", "İpucu", "Baştan", "Sonraki bölüm", "Tekrar oyna", "Hepsi paketlendi!",
      "48 bölümün tamamında paketleme bitti!", "{n} hamle", "En iyi · {n} hamle", "3 yıldız ≤ {n} hamle", "Başka raftaki boş bir yere sürükle. 3 aynı ürünü birleştir.", "Ön sırayı boşaltınca arka sıra öne gelir.",
      "Küçük tepsi yalnızca bir ürün alır.", "Kilidi açmak için {n} paket daha hazırla.", "İstersen önce atıştırmalığa, sonra başka raftaki boş bir yere dokun.", "Başka bir rafta boş bir yer bul.",
      "Tüm rafları olabildiğince az hamlede boşalt.", "Atıştırmalığı ok yönünde taşı.", "Takıldın mı? Hamleni geri almayı dene.", "{n} hamle geri al", "Bu bölümü baştan düzenle?",
      "Onayla", "Atıştırmalık koleksiyonu", "Hamle hedefine uyarsan üç yıldız, bir veya iki ek hamleyle bitirirsen iki yıldız kazanırsın.", "Boş yer", "Raf {a} · {b} · {c}", "Donut Süt Kruvasan Çilek reçeli Matchalı dondurma Yaban mersinli kek Patlamış mısır Çikolata Soda Portakal Pirinç topu Krem karamel"
    ],
    "id": [
      "Rak Camilan", "Level", "Cara bermain", "Nyalakan suara", "Matikan suara", "Tutup", "Urung", "Petunjuk", "Ulang", "Level berikutnya", "Main lagi", "Semua sudah dikemas!", "Semua 48 level selesai dikemas!",
      "{n} langkah", "Terbaik · {n} langkah", "3 bintang ≤ {n} langkah", "Seret ke tempat kosong di rak lain. Kumpulkan 3 camilan sejenis.", "Kosongkan baris depan agar baris belakang maju.",
      "Baki kecil hanya muat satu camilan.", "Kemas {n} set lagi untuk membuka kunci.", "Atau ketuk camilan lalu tempat kosong di rak lain.", "Cari tempat kosong di rak lain.",
      "Kosongkan semua rak dengan langkah sesedikit mungkin.", "Pindahkan camilan sesuai arah panah.", "Buntu? Coba urungkan langkah.", "Mundur {n} langkah", "Tata ulang level ini dari awal?",
      "Ya", "Koleksi camilan", "Raih tiga bintang jika langkahmu tidak melebihi target. Satu atau dua langkah ekstra memberi dua bintang.", "Kosong", "Rak {a} · {b} · {c}",
      "Donat Susu Kroisan Selai stroberi Es matcha Bolu bluberi Berondong Cokelat Soda Jeruk Nasi kepal Puding karamel"
    ],
    "zh-TW": [
      "零食整理鋪", "選關", "玩法", "開啟聲音", "關閉聲音", "關閉", "復原", "提示", "重來", "下一關", "再玩一次", "打包完成！", "48 關全部打包！", "{n} 步", "最佳 {n} 步", "三星 ≤ {n} 步", "拖到另一櫃的空位，湊齊 3 個一樣的。", "清空前排，後排就會移到前面。",
      "小托盤只能臨時放一件。", "再打包 {n} 組就能解鎖。", "也可以先點零食，再點另一櫃的空位。", "這裡放不下，找個空位吧。", "清空所有貨櫃，步數越少越好。", "沿箭頭移動零食。", "暫時卡住了，試試撤回。", "退回 {n} 步", "從頭整理這一關？", "確定", "零食圖鑑",
      "達標得三星，多用一兩步得兩星。", "空位", "貨櫃 {a} · {b} · {c}", "甜甜圈 牛奶 牛角包 草莓醬 抹茶冰棒 藍莓杯糕 爆米花 巧克力 蘇打水 橙子 飯糰 焦糖布丁"
    ],
    "ru": [
      "Полка со сладостями", "Уровни", "Как играть", "Включить звук", "Выключить звук", "Закрыть", "Отменить ход", "Подсказка", "Заново", "Дальше", "Ещё раз", "Всё упаковано!", "Все 48 уровней пройдены!",
      "Ходов {n}", "Рекорд · {n}", "3 звезды · не больше {n}", "Перетащите на пустое место другой полки. Соберите 3 одинаковых лакомства.", "Освободите передний ряд, чтобы сдвинуть следующий вперёд.",
      "На подносе помещается только одно лакомство.", "До открытия осталось собрать · {n}", "Можно нажать на лакомство, а затем на пустое место другой полки.",
      "Найдите пустое место на другой полке.", "Очистите все полки за как можно меньшее число ходов.", "Передвиньте лакомство по стрелке.", "Зашли в тупик? Попробуйте отменить ход.",
      "Отменить ходов · {n}", "Начать этот уровень заново?", "Да", "Коллекция лакомств", "Уложитесь в указанное число ходов, чтобы получить три звезды. За один или два хода сверх цели дают две звезды.",
      "Свободно", "Полка {a} · {b} · {c}", "Пончик Молоко Круассан Клубничный джем Эскимо матча Черничный кекс Попкорн Шоколад Газировка Апельсин Онигири Карамельный пудинг"
    ],
    "it": [
      "Scaffale degli snack", "Livelli", "Come si gioca", "Attiva audio", "Disattiva audio", "Chiudi", "Annulla mossa", "Aiuto", "Riavvia", "Prossimo livello", "Rigioca", "Tutto confezionato!",
      "Tutti e 48 i livelli completati!", "{n} mosse", "Record · {n} mosse", "3 stelle ≤ {n} mosse", "Trascina uno snack in uno spazio vuoto su un altro ripiano e abbinane 3 uguali.", "Svuota la fila davanti per far avanzare la successiva.",
      "Il vassoio contiene un solo snack.", "Pacchi da preparare per sbloccare · {n}", "Oppure tocca uno snack, poi un punto vuoto su un altro ripiano.", "Trova un posto vuoto su un altro scaffale.",
      "Svuota tutti i ripiani nel minor numero di mosse possibile.", "Sposta lo snack seguendo la freccia.", "Non riesci a continuare? Prova ad annullare una mossa.", "Annulla {n} mosse", "Ricominciare il livello?",
      "Conferma", "Raccolta di snack", "Se non superi il numero di mosse indicato ottieni tre stelle. Con una o due mosse in più ne ottieni due.", "Vuoto", "Ripiano {a} · {b} · {c}",
      "Ciambella Latte Cornetto Confettura di fragole Ghiacciolo al matcha Tortina ai mirtilli Popcorn Cioccolato Soda Arancia Onigiri Budino al caramello"
    ]
  };
  const extra = {
    'zh-CN':['货柜层次','打包到封条上的数量就能开柜。','新品','放到另一柜的空位。','解困'],
    en:['Shelf rows','Pack the number shown on a seal to open it.','New','Pick a free spot on a different shelf.','Rescue'],
    ja:['棚の列','帯の数字だけ箱詰めすると開きます。','新商品','別の棚の空きを選ぼう。','救済'],
    ko:['선반 미리보기','띠에 표시된 수만큼 포장하면 열려요.','신상품','다른 칸의 빈자리를 골라요.','도움'],
    fr:['Rangées','Prépare le nombre de colis indiqué pour ouvrir le rayon.','Nouveauté','Choisis une place libre dans un autre rayon.','Aide'],
    de:['Reihen','Packe so viele Pakete wie angezeigt, um das Fach zu öffnen.','Neu','Wähle einen freien Platz in einem anderen Fach.','Hilfe'],
    es:['Filas','Prepara las cajas que indica el precinto para abrir el estante.','Novedad','Elige un hueco en otro estante.','Ayuda'],
    'pt-BR':['Fileiras','Embale a quantidade indicada no lacre para abrir a prateleira.','Novidade','Escolha um espaço livre em outra prateleira.','Ajuda'],
    "vi": ["Các hàng trên kệ","Đóng đủ số gói trên tem để mở kệ.","Mới","Chọn chỗ trống ở một kệ khác.","Gỡ bí"],
    "tr": ["Raf sıraları","Rafı açmak için mühürdeki sayı kadar paket hazırla.","Yeni","Başka rafta boş bir yer seç.","Kurtar"],
    "id": ["Baris rak","Kemas sejumlah set sesuai angka di segel untuk membuka rak.","Baru","Pilih tempat kosong di rak lain.","Bantu"],
    "zh-TW": ["貨櫃層次","打包到封條上的數量就能開櫃。","新品","放到另一櫃的空位。","解困"],
    "ru": ["Ряды полки","Чтобы открыть полку, соберите указанное на ленте число упаковок.","Новинка","Выберите свободное место на другой полке.","Помощь"],
    "it": ["File del ripiano","Prepara il numero di pacchi indicato sul sigillo per aprire il ripiano.","Novità","Scegli uno spazio libero su un altro ripiano.","Sblocca"]
  };
  const one = {
    en: ['1 move','Undo 1 move'], fr: ['1 coup','Annuler 1 coup'],
    de: ['1 Zug','1 Zug zurück'], es: ['1 jugada','Deshacer 1 jugada'],
    'pt-BR': ['1 jogada','Voltar 1 jogada'],
    "vi": ["1 bước","Lùi 1 bước"],
    "tr": ["1 hamle","1 hamle geri al"],
    "id": ["1 langkah","Mundur 1 langkah"],
    "zh-TW": ["1 步","退回 1 步"],
    "ru": ["1 ход","Отменить ход"],
    "it": ["1 mossa","Annulla 1 mossa"]
  };
  const dictionary = {};
  for (const [lang,words] of Object.entries(rows)) {
    dictionary[lang] = Object.fromEntries(keys.map((key,i)=>[key, words[i]]));
    [dictionary[lang].stepsOne, dictionary[lang].rewindOne] =
      one[lang] || [dictionary[lang].steps, dictionary[lang].rewind];
    ['preview','seals','fresh','place','rescue'].forEach((key,i)=>{dictionary[lang][key]=extra[lang][i]});
  }
  const toolText = {
  "zh-CN": {
    "trade": "点 ⇄ 与满柜的零食交换，立即凑齐三件。"
  },
  "en": {
    "trade": "Tap ⇄ to swap into a full shelf and pack three."
  },
  "ja": {
    "trade": "⇄ をタップして満杯の棚と入れ替え、3個揃えよう。"
  },
  "ko": {
    "trade": "⇄로 가득 찬 선반의 간식을 바꿔 세 개를 포장해요."
  },
  "fr": {
    "trade": "Touchez ⇄ pour échanger sur une étagère pleine et former un trio."
  },
  "de": {
    "trade": "Mit ⇄ im vollen Regal tauschen und ein Trio verpacken."
  },
  "es": {
    "trade": "Toca ⇄ para cambiar en un estante lleno y formar un trío."
  },
  "pt-BR": {
    "trade": "Toque em ⇄ para trocar na prateleira cheia e formar um trio."
  },
  "vi": {
    "trade": "Chạm ⇄ để đổi với kệ đầy và đóng gói bộ ba."
  },
  "tr": {
    "trade": "Dolu rafta takasla üçlü yapmak için ⇄ işaretine dokun."
  },
  "id": {
    "trade": "Ketuk ⇄ untuk bertukar di rak penuh dan bungkus tiga."
  },
  "zh-TW": {
    "trade": "點 ⇄ 與滿櫃的零食交換，立即湊齊三件。"
  },
  "ru": {
    "trade": "Нажмите ⇄ для обмена на полной полке и соберите тройку."
  },
  "it": {
    "trade": "Tocca ⇄ per scambiare a scaffale pieno e formare un tris."
  }
};
  for (const code of Object.keys(dictionary)) Object.assign(dictionary[code],toolText[code]);
  BooplandI18n.register('snack-shelves',dictionary);
})();
