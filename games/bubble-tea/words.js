(() => {
  const keys = 'title book close prev next empty remake another surprise tea pearls milk label style saved add pour shake seal sip done sugar berry matcha mango tapioca honey peach stars fresh oat coconut cocoa bunny bear cat frog'.split(' ');
  const messages = {
    'zh-CN': [
      '珍珠摇摇茶','我的配方','合上配方册','上一页','下一页','封好杯子，配方就会收在这里。','照着做','再来一杯','随心搭配',
      '茶底','小料','奶','杯贴','挑个杯贴吧','已收进配方册',
      '轻点杯子，加珍珠','按住杯子倒奶','左右拖动，摇匀奶茶','点一下，封口插吸管','按住杯子，慢慢喝','喝光啦！轻点续杯',
      '黑糖','草莓','抹茶','芒果','黑珍珠','琥珀珠','蜜桃珠','星星冻','鲜奶','燕麦奶','椰奶','可可奶','小兔','小熊','小猫','青蛙'
    ],
    en: [
      'Boba Shake','My recipes','Close recipes','Previous','Next','Seal your first cup to save the recipe here.','Make again','Another cup','Surprise me',
      'Tea','Toppings','Milk','Sticker','Pick a sticker','Saved to recipes',
      'Tap the cup to add pearls','Hold the cup to pour milk','Drag side to side to mix','Tap to seal and add a straw','Hold the cup to sip','All gone! Tap for more',
      'Sugar','Berry','Matcha','Mango','Boba','Honey','Peach','Stars','Milk','Oat','Coconut','Cocoa','Bunny','Bear','Kitten','Frog'
    ],
    ja: [
      'ふりふりタピオカ','マイレシピ','閉じる','前へ','次へ','ふたをするとレシピがここに残るよ。','もう一度作る','もう一杯','おまかせ',
      'お茶','トッピング','ミルク','シール','シールを選ぼう','レシピを保存したよ',
      'タップでタピオカを入れよう','長押しでミルクを注ごう','左右に振って混ぜよう','タップでふたとストローをつけよう','長押しで飲もう','空っぽ！タップでおかわり',
      '黒糖','いちご','抹茶','マンゴー','黒タピ','はちみつ','桃','星ゼリー','牛乳','オーツ','ココナツ','ココア','うさぎ','くま','ねこ','かえる'
    ],
    ko: [
      '흔들흔들 버블티','내 레시피','닫기','이전','다음','컵을 밀봉하면 레시피가 여기에 저장돼요.','다시 만들기','한 잔 더','무작위 조합',
      '차','토핑','우유','스티커','스티커를 골라요','레시피가 저장됐어요',
      '컵을 톡 눌러 펄을 넣어요','꾹 눌러 우유를 부어요','좌우로 흔들어 섞어요','톡 눌러 밀봉하고 빨대를 꽂아요','꾹 눌러 마셔요','다 마셨어요! 톡 눌러 한 잔 더',
      '흑당','딸기','말차','망고','흑당 펄','꿀 펄','복숭아','별 젤리','우유','귀리','코코넛','코코아','토끼','곰','고양이','개구리'
    ],
    fr: [
      'Bubble tea maison','Mes recettes','Fermer','Précédent','Suivant','Scelle ton gobelet pour garder la recette ici.','Refaire','Encore un','Au hasard',
      'Thé','Perles','Lait','Autocollant','Choisis un autocollant','Recette enregistrée',
      'Touche le verre pour ajouter les perles','Appuie pour verser le lait','Secoue de gauche à droite','Touche pour fermer et mettre la paille','Garde le doigt sur le verre pour boire','Fini ! Touche pour en refaire',
      'Sucre','Fraise','Matcha','Mangue','Boba','Miel','Pêche','Étoiles','Lait','Avoine','Coco','Cacao','Lapin','Ours','Chat','Rainette'
    ],
    de: [
      'Bubble-Tea-Bar','Meine Rezepte','Schließen','Zurück','Weiter','Verschließe den Becher, um das Rezept zu speichern.','Nachmixen','Noch einen','Zufallsmix',
      'Tee','Perlen','Milch','Sticker','Wähle einen Sticker','Rezept gespeichert',
      'Tippe für Perlen auf den Becher','Zum Eingießen gedrückt halten','Zieh den Becher hin und her','Tippe für Deckel und Strohhalm','Zum Trinken gedrückt halten','Leer! Tippe für Nachschub',
      'Zucker','Erdbeere','Matcha','Mango','Boba','Honig','Pfirsich','Sterne','Milch','Hafer','Kokos','Kakao','Hase','Bär','Katze','Frosch'
    ],
    es: [
      'Té de burbujas','Mis recetas','Cerrar','Anterior','Siguiente','Sella el vaso para guardar la receta aquí.','Preparar','Otro vaso','Al azar',
      'Té','Perlas','Leche','Pegatina','Elige una pegatina','Receta guardada',
      'Toca el vaso para añadir perlas','Mantén pulsado para verter leche','Arrastra de lado a lado para mezclar','Toca para sellar y poner la pajita','Mantén pulsado para beber','¡Se acabó! Toca para repetir',
      'Azúcar','Fresa','Matcha','Mango','Boba','Miel','Melocotón','Estrellas','Leche','Avena','Coco','Cacao','Conejo','Oso','Gato','Rana'
    ],
    'pt-BR': [
      'Chá de bolinhas','Minhas receitas','Fechar','Anterior','Próxima','Sele o copo para guardar a receita aqui.','Refazer','Outro copo','Surpresa',
      'Chá','Bolinhas','Leite','Adesivo','Escolha um adesivo','Receita salva',
      'Toque no copo para pôr bolinhas','Segure para despejar o leite','Arraste de um lado para o outro','Toque para selar e pôr o canudo','Segure para beber','Acabou! Toque para repetir',
      'Açúcar','Morango','Matcha','Manga','Boba','Mel','Pêssego','Estrelas','Leite','Aveia','Coco','Cacau','Coelho','Urso','Gato','Sapo'
    ],
    "vi": [
      "Lắc trà trân châu", "Công thức của tôi", "Đóng công thức", "Trước", "Tiếp", "Đóng cốc đầu tiên của anh lại để lưu công thức ở đây.", "Làm lại đi", "Một cốc nữa",
      "Ngạc nhiên tôi đi", "Trà", "Thưởng thức", "Sữa", "Đánh dấu", "Chọn một nhãn dán", "Lưu vào công thức", "Nhấn vào cốc để thêm ngọc trai", "Cầm cốc để đổ sữa",
      "Kéo từ bên này sang bên kia để trộn", "Nhấn để đóng và thêm một ống hút", "Cầm cốc uống", "Tất cả biến mất! Nhấn để xem thêm", "Sắt đen", "Đỏ dâu",
      "Trà đen", "Mang", "Ngọc Trai Đen", "Cưng ơi", "Đường", "Sao", "Sữa", "Ô liu", "Đậu phụ", "Ca- kho- a", "Thỏ", "Gấu", "Mèo con", "Ếch"
    ],
    "tr": [
      "İnci çayı", "Tariflerim", "Reçeteleri kapa", "Önceki", "İleri", "İlk bardağın kapağını kapatın. Reçeteyi burada saklayın.", "Tekrar yap", "Bir bardak daha",
      "Beni şaşırt", "Çay", "Toplama", "Süt", "Etiket", "Bir etiket seç", "Reçetelere kaydedildi", "İnci eklemek için bardağın üzerine dokun", "Süt dökmek için bardağı tut",
      "Karıştırmak için yan yana çek", "Mühürlemek ve bir sopa eklemek için dokun", "Bardağı tut, iç", "Hepsi gitti! Daha fazlası için tıkla", "Şeker", "Çilek",
      "Kakao çayı", "Mango", "Bob", "Tatlım", "Meşe", "Yıldızlar", "Süt", "Yulaf", "Kokos sütü", "Kakao", "Tavşan", "Ayı", "Kedicik", "Kurbağa"
    ],
    "id": [
      "Kocok Teh Boba", "Resepku", "Tutup resep", "Kembali", "Lanjut", "Tutup cangkir pertamamu untuk menyimpan resep di sini.", "Buat lagi", "Cangkir lain",
      "Kejutan saya", "Teh", "Topi", "Susu", "Stiker", "Pilih stiker", "Simpan ke resep", "Tap cangkir untuk menambahkan mutiara", "Pegang cangkir untuk menuangkan susu",
      "Seret dari sisi ke sisi untuk mencampur", "Tap untuk menutup dan tambahkan sedotan", "Pegang cangkir untuk minum", "Semuanya hilang! Tap untuk lebih banyak",
      "Gula", "Berry", "Teh", "Mango", "Black Pearl", "Sayang", "Honey", "Bintang", "Susu", "Oatmeal", "Kelapa", "Kakao", "Bunny", "Beruang", "Kucing", "Kadal"
    ],
    "zh-TW": ["珍珠搖搖茶","我的配方","合上配方冊","上一頁","下一頁","封好杯子，配方就會收在這裡。","照著做","再來一杯","隨心搭配","茶底","小料","奶","杯貼","挑個杯貼吧","已收進配方冊","輕點杯子，加珍珠","按住杯子倒奶","左右拖曳，搖勻奶茶","點一下，封口插吸管","按住杯子，慢慢喝","喝光啦！輕點續杯","黑糖","草莓","抹茶","芒果","黑珍珠","琥珀珠","蜜桃珠","星星凍","鮮奶","燕麥奶","椰奶","可可奶","小兔","小熊","小貓","青蛙"],
    "ru": [
      "Чай с шариками", "Мои рецепты", "Закрыть рецепты", "Назад", "Далее", "Запечатайте первую чашку, чтобы сохранить рецепт здесь.", "Сделать еще раз", "Еще одна чашка",
      "Удиви меня", "Чай", "Топпингс", "Молоко", "Стикер", "Выберите наклейки", "Сохранено в рецептах", "Нажмите на чашку, чтобы добавить жемчуга", "Держите чашку, чтобы налить молоко",
      "Перетащите бок о бок, чтобы смешать", "Нажмите, чтобы запечатать и добавить соломку", "Держите чашку, чтобы попить", "Все исчезли! Нажмите для большего",
      "Сахар", "Берри", "Матча", "Манго", "Боба", "Мед", "Персик", "Звёзды", "Молоко", "Овес", "Кокос", "Какао", "Кролик", "Медведь", "Котёнок", "Лягушка"
    ],
    "it": [
      "Tè con le perle", "Le mie ricette", "Chiudi le ricette", "Indietro", "Avanti", "Sigilla la tua prima tazza per salvare la ricetta qui.", "Fare di nuovo",
      "Un'altra tazza", "Sorprendimi", "Tè", "Condimenti", "Latte", "Adesivo", "Scegli un adesivo", "Salvato alle ricette", "Toccare la tazza per aggiungere perle",
      "Tenere la tazza per versare il latte", "Trascinare da un lato all'altro per mescolare", "Tocca per sigillare e aggiungere una cannuccia", "Tieni la tazza per sorseggiare",
      "Tutto sparito! Tocca per saperne di più", "Zucchero", "Bacche", "Mascarpone", "Mango", "La perla nera", "Miele", "Pesca", "Stelle", "Latte", "Avena", "Noce di cocco",
      "Cacao", "Bunny", "Orso", "Gattino", "Rana"
    ]
  };
  const entries = Object.entries(messages).map(([lang, row]) => [lang, Object.fromEntries(keys.map((key,i) => [key,row[i]]))]);
  BooplandI18n.register('bubbleTea', Object.fromEntries(entries));
})();
