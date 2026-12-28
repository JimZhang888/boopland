(() => {
  'use strict';
  const messages = {
    'zh-CN': {
      title:'史莱姆揉揉乐', shelf:'收藏罐', again:'再做一份', keep:'收藏', blow:'吹泡泡', close:'关闭',
      on:'开启音效', off:'关闭音效', bases:'选择果冻颜色', charms:'选择亮片', saved:'已放进收藏罐', temporary:'仅本次可用',
      empty:'做好第一份史莱姆，就会自动放进罐子里。', library:'点开一份继续玩。罐子里会保留最近的 12 份。', againPlay:'继续玩{name}',
      steps:['撒亮片','揉匀','拉伸','戳泡泡'],
      hints:['点三下，撒上喜欢的亮片','按住来回揉，让亮片散开','往外拉长，松手看它弹回来','划过泡泡，听它们噗噗响','随手揉一揉，拉长松手还能吹泡泡'],
      basesList:['蜜桃冻','薄荷冻','葡萄冻','芒果冻','蓝莓冻','草莓冻'], charmsList:['星星糖','小爱心','雏菊','糖针']
    },
    en: {
      title:'Slime Squish', shelf:'My jar', again:'New batch', keep:'Save', blow:'Blow bubbles', close:'Close',
      on:'Sound on', off:'Sound off', bases:'Pick a color', charms:'Pick your glitter', saved:'Saved to your jar', temporary:'This session only',
      empty:'Finish your first slime to save it here automatically.', library:'Pick one to play with. Your jar keeps the latest 12.', againPlay:'Play with {name}',
      steps:['Sprinkle','Knead','Stretch','Pop'],
      hints:['Tap three times to add glitter','Rub back and forth to mix it in','Pull it out and let it spring back','Swipe over the bubbles to pop them','Squish away! Pull and let go to make bubbles.'],
      basesList:['Peach','Mint','Grape','Mango','Blueberry','Strawberry'], charmsList:['Stars','Hearts','Daisies','Sprinkles']
    },
    ja: {
      title:'ぷにぷにスライム', shelf:'コレクション', again:'もう一つ', keep:'保存', blow:'泡を作る', close:'閉じる',
      on:'音を出す', off:'音を消す', bases:'色を選ぶ', charms:'ラメを選ぶ', saved:'コレクションに保存しました', temporary:'今回のみ保存',
      empty:'最初のスライムが完成すると、自動で保存されるよ。', library:'好きなスライムを選んで遊ぼう。新しい順に12個まで保存できるよ。', againPlay:'{name}で遊ぶ',
      steps:['キラキラ','こねる','伸ばす','泡つぶし'],
      hints:['3回タップしてラメをかけよう','指を左右に動かしてこねよう','ぐーんと伸ばして手を離そう','泡をなぞってつぶそう','自由にこねよう。引っぱって離すと泡ができるよ'],
      basesList:['もも','ミント','ぶどう','マンゴー','ブルーベリー','いちご'], charmsList:['星','ハート','デイジー','カラースプレー']
    },
    ko: {
      title:'말랑말랑 슬라임', shelf:'보관함', again:'새로 만들기', keep:'저장', blow:'거품 만들기', close:'닫기',
      on:'소리 켜기', off:'소리 끄기', bases:'색 고르기', charms:'반짝이 고르기', saved:'보관함에 넣었어요', temporary:'이번에만 저장돼요',
      empty:'첫 슬라임을 완성하면 여기에 자동으로 저장돼요.', library:'다시 가지고 놀 슬라임을 골라 보세요. 최근 12개까지 보관해요.', againPlay:'{name} 슬라임으로 놀기',
      steps:['뿌리기','섞기','늘이기','터뜨리기'],
      hints:['세 번 눌러 반짝이를 뿌려요','앞뒤로 문질러 골고루 섞어요','쭉 당겼다 놓으면 탱글탱글 튀어요','거품을 쓸어 톡톡 터뜨려요','마음껏 주물러요. 쭉 당겼다 놓으면 거품이 생겨요'],
      basesList:['복숭아','민트','포도','망고','블루베리','딸기'], charmsList:['별','하트','데이지','스프링클']
    },
    fr: {
      title:'Slime tout doux', shelf:'Mon pot', again:'Refaire', keep:'Garder', blow:'Des bulles', close:'Fermer',
      on:'Activer le son', off:'Couper le son', bases:'Choisir une couleur', charms:'Choisir les paillettes', saved:'Dans ton pot !', temporary:'Pour cette session',
      empty:'Ton premier slime sera rangé ici automatiquement.', library:'Choisis un slime pour rejouer. Le pot garde les 12 derniers.', againPlay:'Rejouer avec {name}',
      steps:['Parsemer','Pétrir','Étirer','Percer'],
      hints:['Touche trois fois pour ajouter des paillettes','Frotte dans les deux sens pour mélanger','Étire le slime et relâche-le','Glisse sur les bulles pour les faire éclater','Malaxe à volonté. Tire et relâche pour faire des bulles.'],
      basesList:['Pêche','Menthe','Raisin','Mangue','Myrtille','Fraise'], charmsList:['Étoiles','Cœurs','Marguerites','Vermicelles']
    },
    de: {
      title:'Knetschleim', shelf:'Mein Glas', again:'Neu', keep:'Sichern', blow:'Blasen', close:'Schließen',
      on:'Ton an', off:'Ton aus', bases:'Farbe wählen', charms:'Glitzer wählen', saved:'Im Glas gespeichert', temporary:'Nur für diese Sitzung',
      empty:'Dein erster fertiger Schleim kommt automatisch ins Glas.', library:'Wähle zum Weiterspielen einen der letzten 12 Schleime.', againPlay:'Mit {name} spielen',
      steps:['Streuen','Kneten','Ziehen','Ploppen'],
      hints:['Tippe dreimal, um Glitzer zu verteilen','Reibe hin und her, um alles zu mischen','Zieh den Schleim lang und lass los','Streiche über die Blasen, bis sie platzen','Knete nach Lust und Laune. Ziehen und Loslassen macht Blasen.'],
      basesList:['Pfirsich','Minze','Traube','Mango','Blaubeere','Erdbeere'], charmsList:['Sterne','Herzen','Blumen','Streusel']
    },
    es: {
      title:'Slime blandito', shelf:'Mi tarro', again:'Otro', keep:'Guardar', blow:'Burbujas', close:'Cerrar',
      on:'Activar sonido', off:'Silenciar', bases:'Elige un color', charms:'Elige la purpurina', saved:'Guardado en tu tarro', temporary:'Solo en esta sesión',
      empty:'Tu primer slime se guardará aquí al terminarlo.', library:'Elige uno para volver a jugar. El tarro guarda los 12 últimos.', againPlay:'Jugar con {name}',
      steps:['Decorar','Amasar','Estirar','Explotar'],
      hints:['Toca tres veces para añadir purpurina','Frota de lado a lado para mezclar','Estira y suelta para que rebote','Desliza el dedo para reventar las burbujas','¡Amasa a gusto! Estira y suelta para hacer burbujas.'],
      basesList:['Melocotón','Menta','Uva','Mango','Arándano','Fresa'], charmsList:['Estrellas','Corazones','Margaritas','Fideos de colores']
    },
    'pt-BR': {
      title:'Slime fofinho', shelf:'Meu pote', again:'Novo', keep:'Guardar', blow:'Fazer bolhas', close:'Fechar',
      on:'Ligar som', off:'Desligar som', bases:'Escolha uma cor', charms:'Escolha o glitter', saved:'Guardado no pote', temporary:'Só nesta sessão',
      empty:'Seu primeiro slime vai para o pote assim que ficar pronto.', library:'Escolha um slime para brincar. O pote guarda os 12 mais recentes.', againPlay:'Brincar com {name}',
      steps:['Enfeitar','Amassar','Esticar','Estourar'],
      hints:['Toque três vezes para colocar glitter','Esfregue de um lado para o outro para misturar','Estique e solte para ver o slime voltar','Passe o dedo nas bolhas para estourar','Amasse à vontade. Estique e solte para fazer bolhas.'],
      basesList:['Pêssego','Hortelã','Uva','Manga','Mirtilo','Morango'], charmsList:['Estrelas','Corações','Margaridas','Granulado']
    },
    "vi": {
      "title": "Nhào slime",
      "shelf": "Cốc của tôi",
      "again": "Đợt mới",
      "keep": "Lưu",
      "blow": "Nổ bong bóng",
      "close": "Đóng",
      "on": "Bật âm",
      "off": "Tắt âm",
      "bases": "Chọn một màu",
      "charms": "Chọn màu sắc của mình",
      "saved": "Để trong lọ của anh",
      "temporary": "Chỉ phiên này",
      "empty": "Kết thúc dung dịch đầu tiên để tự động lưu nó ở đây.",
      "library": "Chọn một cái để chơi. Thùng của anh chứa 12 lần cuối.",
      "againPlay": "Chơi với {name}",
      "steps": ["Rắc lên","Lấy","Kéo dài","Đánh bóng"],
      "hints": ["Nhấn ba lần để thêm ánh sáng","Đánh đi đánh lại để trộn vào","Kéo nó ra và để nó nhảy lại","Nhấn vào bong bóng để nổ chúng","Bỏ đi! Kéo và thả để tạo bọt."],
      "basesList": ["Đường","Hồng","Nho","Mang","Băng băng","Đậu Hà Lan"],
      "charmsList": ["Sao","Bài Cơ","Đào hoa","Splash"]
    },
    "tr": {
      "title": "Slaym yoğur",
      "shelf": "Benim kadeh",
      "again": "Yeni parti",
      "keep": "Kaydet",
      "blow": "Balonları üfle",
      "close": "Kapat",
      "on": "Sesi aç",
      "off": "Sesi kapat",
      "bases": "Renk seçin",
      "charms": "Parlaklığını seç",
      "saved": "Buraya koydum",
      "temporary": "Bu oturumda",
      "empty": "İlk sıvıyağınızı bitirin, otomatik olarak burada kaydetmek için.",
      "library": "Oynayacağın birini seç. Bu kapta son 12'yi saklıyorsun.",
      "againPlay": "{name} ile oyna",
      "steps": ["Sıkıştır","Dağıt","Uzunlaştır","Pop"],
      "hints": ["Parlaklık eklemek için üç kez dokun","Karışması için öne ve arkaya sürtün","Çek ve geri dönsün","Balonları patlatmak için balonların üzerine sürükleyin","Sıkıştır! Çek ve bırak baloncuklar oluşturmak için."],
      "basesList": ["Meşe","Zeytin mavisi","Üzüm","Mango","Yaban mersini dondurması","Çilek"],
      "charmsList": ["Yıldızlar","Kupa kızı","Margot","Sürtük"]
    },
    "id": {
      "title": "Remas Slime",
      "shelf": "Jarku",
      "again": "Batch Baru",
      "keep": "Simpan",
      "blow": "Tiup gelembung",
      "close": "Tutup",
      "on": "Aktifkan suara",
      "off": "Matikan suara",
      "bases": "Pilih warna",
      "charms": "Pilihlah glittermu",
      "saved": "Simpan di dalam gelasmu",
      "temporary": "Hanya sesi ini",
      "empty": "Selesaikan slime pertamamu untuk menyimpannya di sini secara otomatis.",
      "library": "Pilih satu untuk bermain dengan. Toplesmu menyimpan 12 terakhir.",
      "againPlay": "Mainkan dengan {name}",
      "steps": ["Tabur","Baringkan","Rentang","Pop"],
      "hints": ["Tap tiga kali untuk menambahkan glitter","Gosok ke sana kemari untuk mencampurnya","Tarik keluar dan biarkan ia melompat kembali","Seret di atas gelembung untuk meledakkannya","Menyingkir! Tarik dan lepaskan untuk membuat gelembung."],
      "basesList": ["Honey","Mint","Anggur","Mango","Jelly Blueberry","Strawberi"],
      "charmsList": ["Bintang","Kartu Hati","Daisy","Jarum gula"]
    },
    "zh-TW": {
      "title": "史萊姆揉揉樂",
      "shelf": "收藏罐",
      "again": "再做一份",
      "keep": "收藏",
      "blow": "吹泡泡",
      "close": "關閉",
      "on": "開啟音效",
      "off": "關閉音效",
      "bases": "選擇果凍顏色",
      "charms": "選擇亮片",
      "saved": "已放進收藏罐",
      "temporary": "僅本次可用",
      "empty": "做好第一份史萊姆，就會自動放進罐子裡。",
      "library": "點開一份繼續玩。罐子裡會保留最近的 12 份。",
      "againPlay": "繼續玩{name}",
      "steps": ["撒亮片","揉勻","拉伸","戳泡泡"],
      "hints": ["點三下，撒上喜歡的亮片","按住來回揉，讓亮片散開","往外拉長，鬆手看它彈回來","劃過泡泡，聽它們噗噗響","隨手揉一揉，拉長鬆手還能吹泡泡"],
      "basesList": ["蜜桃凍","薄荷凍","葡萄凍","芒果凍","藍莓凍","草莓凍"],
      "charmsList": ["星星糖","小愛心","雛菊","糖針"]
    },
    "ru": {
      "title": "Мягкий слайм",
      "shelf": "Мой бокал",
      "again": "Новая партия",
      "keep": "Сохранить",
      "blow": "Пузырьки",
      "close": "Закрыть",
      "on": "Включить звук",
      "off": "Выключить звук",
      "bases": "Выберите цвет",
      "charms": "Выберите свой блеск",
      "saved": "Сохранено в вашем банке",
      "temporary": "Только сейчас",
      "empty": "Закончите свой первый слизь, чтобы сохранить его здесь автоматически.",
      "library": "Выберите один, чтобы играть с. Ваша банку содержит последние 12.",
      "againPlay": "Играть с {name}",
      "steps": ["Порошок","Замешивание","Стретч","Поп"],
      "hints": ["Нажмите три раза, чтобы добавить блеск","Потерти туда и обратно, чтобы смешать его в","Вытащить его и позволить ему взлететь обратно","Проведите пальцем над пузырями, чтобы поп их","Сдавливай! Потягивайте и отпускайте, чтобы создавать пузырьки."],
      "basesList": ["Персик","Мятный","Виноград","Манго","Голубица","Клубника"],
      "charmsList": ["Звёзды","Червы","Маргаритки","Порошки"]
    },
    "it": {
      "title": "Impasta lo slime",
      "shelf": "Il mio vaso",
      "again": "Nuovo lotto",
      "keep": "Salva",
      "blow": "Soffiare le bolle",
      "close": "Chiudi",
      "on": "Attiva audio",
      "off": "Disattiva audio",
      "bases": "Scegli un colore",
      "charms": "Scegli il tuo glitter",
      "saved": "Salvato nel tuo barattolo",
      "temporary": "Solo per questa sessione",
      "empty": "Finisci il tuo primo slime per salvarlo qui automaticamente.",
      "library": "Scegli uno con cui giocare. Il tuo barattolo mantiene l'ultimo 12.",
      "againPlay": "Gioca con {name}",
      "steps": ["Cospargi","Impastare","Allungamento","Pop"],
      "hints": ["Tocca tre volte per aggiungere glitter","Strofina avanti e indietro per mescolarlo","Tiralo fuori e lascialo tornare indietro","Scorrere sopra le bolle per pop loro","Schiacciate! Tirare e lasciare andare per fare bolle."],
      "basesList": ["Pesca","Menta","Uva","Mango","Mirtillo","Fragola"],
      "charmsList": ["Stelle","Cuori","Margherite","Cospargere"]
    }
  };
  for (const locale of Object.values(messages)) {
    for (const key of ['steps','hints','basesList','charmsList']) {
      locale[key].forEach((value, i) => { locale[key + i] = value; });
      delete locale[key];
    }
  }
  window.BooplandI18n.register('slime-lab', messages);
})();
