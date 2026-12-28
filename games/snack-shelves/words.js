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
      "Xếp đồ ăn vặt", "Chọn màn", "Cách chơi", "Bật âm", "Tắt tiếng", "Đóng", "Hoàn tác", "Gợi ý", "Chơi lại", "Màn tiếp", "Chơi lại", "Tất cả đã sẵn sàng!", "Tất cả 48 người đã lên đường!",
      "{n} bước", "Kỷ lục · {n}", "3 sao ≤ {n}", "Kéo lên kệ khác. Trận 3 để gói.", "Đổi chỗ trước để thấy chỗ kế tiếp.", "Cái khay nhỏ chỉ chứa một món ăn.",
      "Còn {n} gói để mở khóa.", "Hoặc là ăn một món ăn vặt, rồi tìm một chỗ trống trên kệ khác.", "Tìm một chỗ trống trên kệ khác.", "Dọn sạch tất cả các kệ trong ít bước nhất có thể.",
      "Theo mũi tên.", "Bị kẹt? Thử quay lại đi.", "Hủy {n} nước đi", "Đặt lại cấp độ này?", "Xác nhận", "Bộ sưu tập đồ ăn vặt", "Đánh trúng mục tiêu 3 sao. Kết thúc trong 2 nước đi để nhận 2 sao.",
      "Trống", "Kệ {a} · {b} · {c}", "Bánh quy Sữa Tăng dần Giờ Bánh kẹo Bánh quy Popcorn Sô- cô- la Soda Cam Ăn cơm Buttercream"
    ],
    "tr": [
      "Atıştırmalık rafı", "Bölümler", "Nasıl oynanır", "Ses açık", "Sessize al", "Kapat", "Geri al", "İpucu", "Baştan", "Sonraki bölüm", "Tekrar oyna", "Hepsi paketlendi!",
      "48'in hepsi dolu!", "{n} hamle", "Rekor · {n}", "3 yıldız ≤ {n}", "Başka bir rafın üzerine götür. 3'lü paketleme.", "Ön sırayı boşalt, bir sonrakini göster.",
      "Küçük tepsi sadece bir öğün içerir.", "{n} paket daha açmak için.", "Ya da bir aperatif alırsın, sonra başka bir raftaki boş yere koyarsın.", "Başka bir rafta boş bir yer bul.",
      "Olabildiğince az hareketle tüm rafları temizle.", "Ok'u izle.", "Sıkıntı mı? Geri dönmeyi dene.", "{n} hamleyi geri al", "Bu seviyeyi yeniden başlat?",
      "Onayla", "Snack koleksiyonu", "3 yıldız için hedefe ulaş. 2 yıldız için 2 ekstra hamle içinde bitirin.", "Boş", "Raflar {a} · {b} · {c}", "Donut Süt Cornflakes Saat Dondurma Kek Popcorn Çikolata Soda Portakal Yemek Karamel puding"
    ],
    "id": [
      "Rak Camilan", "Level", "Cara bermain", "Suara aktif", "Bisukan", "Tutup", "Urung", "Tips", "Ulang", "Level berikut", "Main lagi", "Semuanya diisi!", "Semua 48 diisi!",
      "{n} langkah", "Terbaik · {n}", "3 bintang ≤ {n}", "Seret ke rak lain. Match 3 untuk membungkus.", "Kosongkan baris depan untuk mengungkapkan yang berikutnya.",
      "Tray kecil hanya menyimpan satu snack.", "Paket {n} lebih untuk membuka.", "Atau ketuk snack, lalu tempat kosong di rak lain.", "Cari tempat kosong di rak lain.",
      "Kosongkan semua rak dalam sejumlah gerakan yang Anda bisa.", "Ikuti panahnya.", "Terperangkap? Coba kembali.", "Batalkan {n} gerakan", "Mulai ulang level ini?",
      "Konfirmasi", "Koleksi snack", "Menemukan target untuk 3 bintang. Selesai dalam 2 gerakan tambahan untuk 2 bintang.", "Kosong", "Rack {a} · {b} · {c}",
      "Donut Susu Croissant Jam strawberi Ice tea Blueberry cupcake Popcorn Cokelat Soda Oranye Makan malam Caramel Pudding"
    ],
    "zh-TW": [
      "零食整理鋪", "選關", "玩法", "開啟聲音", "關閉聲音", "關閉", "復原", "提示", "重來", "下一關", "再玩一次", "打包完成！", "48 關全部打包！", "{n} 步", "最佳 {n} 步", "三星 ≤ {n} 步", "拖到另一櫃的空位，湊齊 3 個一樣的。", "清空前排，後排就會移到前面。",
      "小托盤只能臨時放一件。", "再打包 {n} 組就能解鎖。", "也可以先點零食，再點另一櫃的空位。", "這裡放不下，找個空位吧。", "清空所有貨櫃，步數越少越好。", "沿箭頭移動零食。", "暫時卡住了，試試撤回。", "退回 {n} 步", "從頭整理這一關？", "確定", "零食圖鑑",
      "達標得三星，多用一兩步得兩星。", "空位", "貨櫃 {a} · {b} · {c}", "甜甜圈 牛奶 牛角包 草莓醬 抹茶冰棒 藍莓杯糕 爆米花 巧克力 蘇打水 橙子 飯糰 焦糖布丁"
    ],
    "ru": [
      "Полка со сладостями", "Уровни", "Как играть", "Звук вкл.", "Без звука", "Закрыть", "Отмена", "Совет", "Заново", "Дальше", "Ещё раз", "Все упаковано!", "Все 48 упакованы!",
      "Ходов — {n}", "Рекорд · {n}", "3 звезды ≤ {n}", "Перетащите на другую полку. Матч 3 для упаковки.", "Очистить передний ряд, чтобы обнаружить следующий.",
      "В маленьком лотке помещается только одна закуска.", "Пак {n} больше, чтобы разблокировать.", "Или нажмите закуску, а затем пустого места на другой полке.",
      "Найдите пустое место на другой полке.", "Очистить все полки в как минимум ходов, как вы можете.", "Следуйте за стрелкой.", "Застрял? Попробуй вернуться.",
      "Отменить {n} хода", "Перезапустить уровень?", "Готово", "Коллекция закуски", "Встреча с целью 3 звезды. Закончить в течение 2 дополнительных ходов для 2 звезды.",
      "Пусто", "Полка {a} · {b} · {c}", "Пончики Молоко Рассредоточение Час Мороженое Кекс Попкорн Шоколад Сода Оранжевый Онигири Флан"
    ],
    "it": [
      "Scaffale degli snack", "Livelli", "Come si gioca", "Audio attivo", "Silenzia", "Chiudi", "Annulla", "Aiuto", "Riavvia", "Livello dopo", "Rigioca", "Tutto è pronto!",
      "Tutti i 48 confezionati!", "{n} mosse", "Record · {n}", "3 stelle ≤ {n}", "Trascinare su un altro ripiano. Match 3 per il pacchetto.", "Svuota la prima fila per rivelare la prossima.",
      "Il piccolo vassoio contiene solo uno snack.", "Pack {n} più da sbloccare.", "Oppure tocca uno snack, poi un punto vuoto su un altro ripiano.", "Trova un posto vuoto su un altro scaffale.",
      "Cancellare tutti gli scaffali in poche mosse come si può.", "Seguire la freccia.", "Bloccato? Prova a tornare indietro.", "Annulla {n} mosse", "Riavvia questo livello?",
      "Conferma", "Collezione di snack", "Incontrare l'obiettivo per 3 stelle. Finire entro 2 mosse extra per 2 stelle.", "Vuoto", "Scaffale {a} · {b} · {c}",
      "Donut Latte Crostata Ore Gelato al tè verde Cupcake al mirtillo Popcorn di riso Cioccolato Soda Arancio La colazione Flan"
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
    "vi": ["Tập giá đỡ","Đóng số được ghi trên một con dấu để mở nó.","Mới","Chọn một chỗ trống trên một kệ khác.","Giải cứu"],
    "tr": ["Raf sıraları","Açmak için mühürde gösterilmiş olan numarayı paketle.","Yeni","Başka bir raftaki boş bir yere git.","Kurtarıcı"],
    "id": ["Baris rak","Paket nomor yang ditunjukkan pada segel untuk membukanya.","Baru","Pilih tempat kosong di rak yang berbeda.","Menyelamatkan"],
    "zh-TW": ["貨櫃層次","打包到封條上的數量就能開櫃。","新品","放到另一櫃的空位。","解困"],
    "ru": ["Полки","Упакуйте номер, указанный на печати, чтобы открыть его.","Новая","Выберите свободное место на другой полке.","Спасение"],
    "it": ["Righe di scaffali","Imballa il numero indicato su un sigillo per aprirlo.","Nuova","Scegli un posto libero su un altro scaffale.","Salvataggio"]
  };
  const one = {
    en: ['1 move','Undo 1 move'], fr: ['1 coup','Annuler 1 coup'],
    de: ['1 Zug','1 Zug zurück'], es: ['1 jugada','Deshacer 1 jugada'],
    'pt-BR': ['1 jogada','Voltar 1 jogada'],
    "vi": ["1 bước","Hủy bước 1"],
    "tr": ["1 hareket","1 hareketi geri al"],
    "id": ["1 gerakan","Batalkan 1 gerakan"],
    "zh-TW": ["1 步","退回 1 步"],
    "ru": ["1 перемещение","Отменить 1 ход"],
    "it": ["1 mossa","Annulla 1 mossa"]
  };
  const dictionary = {};
  for (const [lang,words] of Object.entries(rows)) {
    dictionary[lang] = Object.fromEntries(keys.map((key,i)=>[key, words[i]]));
    [dictionary[lang].stepsOne, dictionary[lang].rewindOne] =
      one[lang] || [dictionary[lang].steps, dictionary[lang].rewind];
    ['preview','seals','fresh','place','rescue'].forEach((key,i)=>{dictionary[lang][key]=extra[lang][i]});
  }
  BooplandI18n.register('snack-shelves',dictionary);
})();
