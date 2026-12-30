(() => {
  const keys = 'title book close prev next empty remake another surprise tea pearls milk label style saved add pour shake seal sip done sugar berry matcha mango tapioca honey peach stars fresh oat coconut cocoa bunny bear cat frog'.split(' ');
  const messages = {
    'zh-CN': [
      '珍珠摇摇茶','我的配方','合上配方册','上一页','下一页','封好杯子，配方就会收在这里。','照着做','再来一杯','随心搭配',
      '茶底','小料','奶','杯贴','挑个杯贴吧','已收进配方册',
      '点杯加料 · 长按另一种双拼','按住杯子倒奶','左右拖动，摇匀奶茶','点一下，封口插吸管','按住喝 · 左右滑动吸管选小料','喝光啦！轻点续杯',
      '黑糖','草莓','抹茶','芒果','黑珍珠','琥珀珠','蜜桃珠','星星冻','鲜奶','燕麦奶','椰奶','可可奶','小兔','小熊','小猫','青蛙'
    ],
    en: [
      'Boba Shake','My recipes','Close recipes','Previous','Next','Seal your first cup to save the recipe here.','Make again','Another cup','Surprise me',
      'Tea','Toppings','Milk','Sticker','Pick a sticker','Saved to recipes',
      'Tap cup · Hold a second topping to blend','Hold the cup to pour milk','Drag side to side to mix','Tap to seal and add a straw','Hold to sip · Slide to pick pearls','All gone! Tap for more',
      'Sugar','Berry','Matcha','Mango','Boba','Honey','Peach','Stars','Milk','Oat','Coconut','Cocoa','Bunny','Bear','Kitten','Frog'
    ],
    ja: [
      'ふりふりタピオカ','マイレシピ','閉じる','前へ','次へ','ふたをするとレシピがここに残るよ。','もう一度作る','もう一杯','おまかせ',
      'お茶','トッピング','ミルク','シール','シールを選ぼう','レシピを保存したよ',
      'カップをタップ・別の具を長押しで半々に','長押しでミルクを注ごう','左右に振って混ぜよう','タップでふたとストローをつけよう','長押しで飲む・左右に動かして具を選ぶ','空っぽ！タップでおかわり',
      '黒糖','いちご','抹茶','マンゴー','黒タピ','はちみつ','桃','星ゼリー','牛乳','オーツ','ココナツ','ココア','うさぎ','くま','ねこ','かえる'
    ],
    ko: [
      '흔들흔들 버블티','내 레시피','닫기','이전','다음','컵을 밀봉하면 레시피가 여기에 저장돼요.','다시 만들기','한 잔 더','무작위 조합',
      '차','토핑','우유','스티커','스티커를 골라요','레시피가 저장됐어요',
      '컵을 탭 · 다른 토핑을 길게 눌러 반반 섞기','꾹 눌러 우유를 부어요','좌우로 흔들어 섞어요','톡 눌러 밀봉하고 빨대를 꽂아요','길게 눌러 마시고 좌우로 움직여 토핑 고르기','다 마셨어요! 톡 눌러 한 잔 더',
      '흑당','딸기','말차','망고','흑당 펄','꿀 펄','복숭아','별 젤리','우유','귀리','코코넛','코코아','토끼','곰','고양이','개구리'
    ],
    fr: [
      'Bubble tea maison','Mes recettes','Fermer','Précédent','Suivant','Scelle ton gobelet pour garder la recette ici.','Refaire','Encore un','Au hasard',
      'Thé','Perles','Lait','Autocollant','Choisis un autocollant','Recette enregistrée',
      'Touchez le verre · Appui long pour un 2ᵉ extra','Appuie pour verser le lait','Secoue de gauche à droite','Touche pour fermer et mettre la paille','Maintenez pour boire · Glissez pour viser','Fini ! Touche pour en refaire',
      'Sucre','Fraise','Matcha','Mangue','Boba','Miel','Pêche','Étoiles','Lait','Avoine','Coco','Cacao','Lapin','Ours','Chat','Rainette'
    ],
    de: [
      'Bubble-Tea-Bar','Meine Rezepte','Schließen','Zurück','Weiter','Verschließe den Becher, um das Rezept zu speichern.','Nachmixen','Noch einen','Zufallsmix',
      'Tee','Perlen','Milch','Sticker','Wähle einen Sticker','Rezept gespeichert',
      'Becher antippen · Zweite Zutat gedrückt halten','Zum Eingießen gedrückt halten','Zieh den Becher hin und her','Tippe für Deckel und Strohhalm','Halten zum Trinken · Zum Zielen ziehen','Leer! Tippe für Nachschub',
      'Zucker','Erdbeere','Matcha','Mango','Boba','Honig','Pfirsich','Sterne','Milch','Hafer','Kokos','Kakao','Hase','Bär','Katze','Frosch'
    ],
    es: [
      'Té de burbujas','Mis recetas','Cerrar','Anterior','Siguiente','Sella el vaso para guardar la receta aquí.','Preparar','Otro vaso','Al azar',
      'Té','Perlas','Leche','Pegatina','Elige una pegatina','Receta guardada',
      'Toca el vaso · Mantén otro extra para combinar','Mantén pulsado para verter leche','Arrastra de lado a lado para mezclar','Toca para sellar y poner la pajita','Mantén para beber · Desliza para apuntar','¡Se acabó! Toca para repetir',
      'Azúcar','Fresa','Matcha','Mango','Boba','Miel','Melocotón','Estrellas','Leche','Avena','Coco','Cacao','Conejo','Oso','Gato','Rana'
    ],
    'pt-BR': [
      'Chá de bolinhas','Minhas receitas','Fechar','Anterior','Próxima','Sele o copo para guardar a receita aqui.','Refazer','Outro copo','Surpresa',
      'Chá','Bolinhas','Leite','Adesivo','Escolha um adesivo','Receita salva',
      'Toque no copo · Segure outro extra para misturar','Segure para despejar o leite','Arraste de um lado para o outro','Toque para selar e pôr o canudo','Segure para beber · Deslize para mirar','Acabou! Toque para repetir',
      'Açúcar','Morango','Matcha','Manga','Boba','Mel','Pêssego','Estrelas','Leite','Aveia','Coco','Cacau','Coelho','Urso','Gato','Sapo'
    ],
    "vi": [
      "Trà sữa lắc", "Công thức", "Đóng sổ công thức", "Trang trước", "Trang sau", "Đậy nắp ly để lưu công thức vào đây.", "Pha lại", "Thêm một ly",
      "Ngẫu nhiên", "Trà", "Topping", "Sữa", "Hình dán", "Chọn hình dán", "Đã lưu công thức", "Chạm cốc · Giữ món thứ hai để trộn", "Nhấn giữ ly để rót sữa",
      "Kéo ly qua lại để lắc đều", "Chạm để đậy nắp và cắm ống hút", "Giữ để uống · Trượt để chọn hạt", "Hết rồi! Chạm để pha thêm", "Đường đen", "Dâu",
      "Matcha", "Xoài", "Đen", "Hổ phách", "Đào", "Thạch sao", "Sữa", "Yến mạch", "Dừa", "Ca cao", "Thỏ", "Gấu", "Mèo con", "Ếch"
    ],
    "tr": [
      "Boba çayı", "Tariflerim", "Tarif defterini kapat", "Önceki sayfa", "Sonraki sayfa", "Bardağı kapatınca tarifin buraya kaydedilir.", "Yine yap", "Bir tane daha",
      "Rastgele", "Çay", "Tane", "Süt", "Etiket", "Bir etiket seç", "Tarif kaydedildi", "Bardağa dokun · İkinci malzemeyi basılı tut", "Süt dökmek için bardağa basılı tut",
      "Karıştırmak için sağa sola sürükle", "Kapatıp pipet takmak için dokun", "İçmek için basılı tut · Pipeti kaydır", "Bitti! Bir tane daha yapmak için dokun", "Şeker", "Çilek",
      "Matcha", "Mango", "Siyah", "Kehribar", "Şeftali", "Yıldızlar", "Süt", "Yulaf", "H. cevizi", "Kakao", "Tavşan", "Ayı", "Kedicik", "Kurbağa"
    ],
    "id": [
      "Kocok Teh Boba", "Resepku", "Tutup buku resep", "Halaman sebelumnya", "Halaman berikutnya", "Tutup gelas untuk menyimpan resepmu di sini.", "Buat lagi", "Segelas lagi",
      "Acak", "Teh", "Isian", "Susu", "Stiker", "Pilih stiker", "Resep tersimpan", "Ketuk gelas · Tahan isian kedua untuk dicampur", "Tekan lama gelas untuk menuang susu",
      "Geser gelas ke kiri dan kanan agar rata", "Ketuk untuk menutup dan memasang sedotan", "Tahan untuk minum · Geser untuk membidik", "Habis! Ketuk untuk membuat lagi",
      "Gula aren", "Stroberi", "Matcha", "Mangga", "Hitam", "Ambar", "Persik", "Bintang", "Susu", "Oat", "Kelapa", "Cokelat", "Kelinci", "Beruang", "Kucing", "Katak"
    ],
    "zh-TW": ["珍珠搖搖茶","我的配方","合上配方冊","上一頁","下一頁","封好杯子，配方就會收在這裡。","照著做","再來一杯","隨心搭配","茶底","小料","奶","杯貼","挑個杯貼吧","已收進配方冊","點杯加料 · 長按另一種雙拼","按住杯子倒奶","左右拖曳，搖勻奶茶","點一下，封口插吸管","按住喝 · 左右滑動吸管選小料","喝光啦！輕點續杯","黑糖","草莓","抹茶","芒果","黑珍珠","琥珀珠","蜜桃珠","星星凍","鮮奶","燕麥奶","椰奶","可可奶","小兔","小熊","小貓","青蛙"],
    "ru": [
      "Бабл-ти", "Мои рецепты", "Закрыть книгу рецептов", "Предыдущая страница", "Следующая страница", "Закрой стакан, и рецепт появится здесь.", "Повторить", "Ещё стакан",
      "Наугад", "Чай", "Добавки", "Молоко", "Стикер", "Выбери наклейку", "Рецепт сохранён", "Нажмите на стакан · Зажмите вторую добавку", "Удерживай стакан, чтобы налить молоко",
      "Води стакан из стороны в сторону", "Нажми, чтобы закрыть и вставить трубочку", "Зажмите и ведите трубочку к шарикам", "Всё выпито! Нажми, чтобы налить ещё",
      "Сахар", "Клубника", "Матча", "Манго", "Чёрные", "Янтарь", "Персик", "Звёзды", "Молоко", "Овёс", "Кокос", "Какао", "Кролик", "Медведь", "Котёнок", "Лягушка"
    ],
    "it": [
      "Bubble tea", "Le mie ricette", "Chiudi il ricettario", "Pagina precedente", "Pagina successiva", "Sigilla il bicchiere per salvare qui la ricetta.", "Rifai",
      "Un altro", "A caso", "Tè", "Extra", "Latte", "Adesivo", "Scegli un adesivo", "Ricetta salvata", "Tocca il bicchiere · Tieni premuto un altro extra",
      "Tieni premuto il bicchiere per versare il latte", "Trascina a destra e a sinistra per mescolare", "Tocca per chiudere e inserire la cannuccia", "Tieni premuto per bere · Scorri per mirare",
      "Finito! Tocca per un altro bicchiere", "Zucchero", "Fragola", "Matcha", "Mango", "Nere", "Ambra", "Pesca", "Stelle", "Latte", "Avena", "Cocco",
      "Cacao", "Coniglio", "Orso", "Gattino", "Rana"
    ]
  };
  const entries = Object.entries(messages).map(([lang, row]) => [lang, Object.fromEntries(keys.map((key,i) => [key,row[i]]))]);
  const drawMilk="按住倒奶 · 左右画纹，松手可换奶|Hold to pour · Slide to stripe, release to change milk|押して注ぐ · 左右で模様、離してミルク変更|꾹 눌러 붓고 좌우로 무늬, 떼면 우유 변경|Verse et glisse · Relâche pour changer de lait|Halten und malen · Loslassen zum Milchwechsel|Vierte y desliza · Suelta para cambiar la leche|Segure e deslize · Solte para trocar o leite|Giữ và vuốt để vẽ · Thả để đổi sữa|Basılı tutup çiz · Sütü değiştirmek için bırak|Tahan dan geser · Lepas untuk ganti susu|按住倒奶 · 左右畫紋，鬆手可換奶|Лей и рисуй · Отпусти для смены молока|Tieni e scorri · Rilascia per cambiare latte".split('|');
  entries.forEach(([,row],i)=>row.drawMilk=drawMilk[i]);
  BooplandI18n.register('bubbleTea', Object.fromEntries(entries));
})();
