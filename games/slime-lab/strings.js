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
      "shelf": "Lọ sưu tập",
      "again": "Làm mẻ mới",
      "keep": "Lưu",
      "blow": "Thổi bong bóng",
      "close": "Đóng",
      "on": "Bật âm",
      "off": "Tắt âm",
      "bases": "Chọn màu slime",
      "charms": "Chọn kim tuyến",
      "saved": "Đã cất vào lọ",
      "temporary": "Chỉ lần này",
      "empty": "Làm xong mẻ slime đầu tiên là slime tự vào lọ.",
      "library": "Chạm vào một mẻ để chơi tiếp. Lọ giữ 12 mẻ mới nhất.",
      "againPlay": "Chơi tiếp · {name}",
      "steps": ["Rắc hạt","Nhào","Kéo","Chọc vỡ"],
      "hints": ["Chạm ba lần để rắc hạt lấp lánh","Nhấn giữ và nhào qua lại để trộn đều các hạt","Kéo ra rồi thả cho slime co lại","Vuốt qua bong bóng để nghe tiếng nổ lách tách","Nhào tùy thích. Kéo rồi thả để tạo bong bóng"],
      "basesList": ["Đào","Bạc Hà","Nho","Xoài","Việt quất","Dâu"],
      "charmsList": ["Sao","Trái tim","Cúc họa mi","Cốm màu"]
    },
    "tr": {
      "title": "Slime yoğur",
      "shelf": "Kavanozum",
      "again": "Yenisini yap",
      "keep": "Kaydet",
      "blow": "Baloncuk üfle",
      "close": "Kapat",
      "on": "Sesi aç",
      "off": "Sesi kapat",
      "bases": "Slime rengini seç",
      "charms": "Süs seç",
      "saved": "Kavanoza eklendi",
      "temporary": "Bu oturumda",
      "empty": "İlk slime hazır olunca otomatik olarak kavanoza eklenir.",
      "library": "Devam etmek için birine dokun. Kavanoz son 12 slime’ı saklar.",
      "againPlay": "{name} ile oyna",
      "steps": ["Süsle","Yoğur","Uzat","Patlat"],
      "hints": ["Süsleri serpmek için üç kez dokun","Basılı tutup ileri geri yoğurarak süsleri dağıt","Dışa doğru çek, bırakınca nasıl geri toplandığına bak","Baloncukların üzerinde kaydır, patlama sesini dinle","Dilediğin gibi yoğur. Baloncuk için çekip bırak"],
      "basesList": ["Şeftali","Nane","Üzüm","Mango","Yaban mersini","Çilek"],
      "charmsList": ["Yıldızlar","Kalp","Papatya","Renkli şekerler"]
    },
    "id": {
      "title": "Remas Slime",
      "shelf": "Stoplesku",
      "again": "Buat lagi",
      "keep": "Simpan",
      "blow": "Tiup gelembung",
      "close": "Tutup",
      "on": "Aktifkan suara",
      "off": "Matikan suara",
      "bases": "Pilih warna slime",
      "charms": "Pilih hiasan",
      "saved": "Masuk stoples",
      "temporary": "Hanya sesi ini",
      "empty": "Slime pertamamu otomatis masuk stoples setelah selesai.",
      "library": "Ketuk salah satu untuk melanjutkan. Stoples menyimpan 12 slime terbaru.",
      "againPlay": "Main lagi · {name}",
      "steps": ["Tabur","Remas","Tarik","Pecahkan"],
      "hints": ["Ketuk tiga kali untuk menabur hiasan","Tekan dan remas bolak-balik hingga hiasan merata","Tarik lalu lepaskan agar slime memantul kembali","Usap gelembung dan dengarkan bunyi letupannya","Remas sesukamu. Tarik lalu lepas untuk membuat gelembung"],
      "basesList": ["Persik","Mint","Anggur","Mangga","Bluberi","Stroberi"],
      "charmsList": ["Bintang","Hati","Bunga daisy","Meses"]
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
      "shelf": "Моя баночка",
      "again": "Новый слайм",
      "keep": "Сохранить",
      "blow": "Надуть пузыри",
      "close": "Закрыть",
      "on": "Включить звук",
      "off": "Выключить звук",
      "bases": "Выбери цвет слайма",
      "charms": "Выбери блёстки",
      "saved": "Уже в баночке",
      "temporary": "На время сеанса",
      "empty": "Сделай первый слайм, и он сам попадёт в баночку.",
      "library": "Нажми на слайм, чтобы продолжить. В баночке хранятся 12 последних слаймов.",
      "againPlay": "Продолжить · {name}",
      "steps": ["Блёстки","Замес","Растяни","Лопай"],
      "hints": ["Коснись трижды, чтобы рассыпать блёстки","Зажми и разминай, чтобы распределить блёстки","Потяни и отпусти. Смотри, как слайм сжимается","Проведи по пузырям и послушай, как они лопаются","Разминай как хочешь. Растяни и отпусти, чтобы надуть пузыри"],
      "basesList": ["Персик","Мята","Виноград","Манго","Черника","Клубника"],
      "charmsList": ["Звёзды","Сердечки","Ромашки","Посыпка"]
    },
    "it": {
      "title": "Impasta lo slime",
      "shelf": "Il mio barattolo",
      "again": "Nuovo slime",
      "keep": "Salva",
      "blow": "Fai le bolle",
      "close": "Chiudi",
      "on": "Attiva audio",
      "off": "Disattiva audio",
      "bases": "Scegli il colore dello slime",
      "charms": "Scegli i brillantini",
      "saved": "Nel barattolo",
      "temporary": "Solo per la sessione",
      "empty": "Quando finisci il primo slime, entra automaticamente nel barattolo.",
      "library": "Tocca uno slime per riprendere a giocare. Il barattolo conserva gli ultimi 12.",
      "againPlay": "Gioca con {name}",
      "steps": ["Decora","Impasta","Allunga","Scoppia"],
      "hints": ["Tocca tre volte per spargere i brillantini","Tieni premuto e impasta per distribuire i brillantini","Tira e lascia andare per vederlo tornare indietro","Scorri sulle bolle e ascoltale scoppiare","Impasta a piacere. Tira e rilascia per fare le bolle"],
      "basesList": ["Pesca","Menta","Uva","Mango","Mirtillo","Fragola"],
      "charmsList": ["Stelle","Cuori","Margherite","Codette"]
    }
  };
  for (const locale of Object.values(messages)) {
    for (const key of ['steps','hints','basesList','charmsList']) {
      locale[key].forEach((value, i) => { locale[key + i] = value; });
      delete locale[key];
    }
  }
  for (const [i,lang] of ["zh-CN","en","ja","ko","fr","de","es","pt-BR","vi","tr","id","zh-TW","ru","it"].entries()) {
    Object.assign(messages[lang],{
      hints2: "往外拉，拉得越长连泡越多|Pull farther to link more bubbles|長く引くほど泡がつながる|길게 당길수록 거품이 더 연결돼요|Tire plus loin pour relier plus de bulles|Weiter ziehen verbindet mehr Blasen|Estira más para unir más burbujas|Estique mais para ligar mais bolhas|Kéo xa để nối thêm bong bóng|Daha fazla baloncuk için uzat|Tarik jauh untuk merangkai gelembung|往外拉，拉得越長連泡越多|Тяни дальше, чтобы связать пузыри|Tira di più per unire più bolle".split('|')[i],
      chain: "戳亮片泡泡，带着邻居一起爆|Pop the charm to burst linked bubbles|飾りの泡を押して連鎖させよう|장식 방울을 눌러 함께 터뜨려요|Touche la bulle décorée pour les éclater|Die verzierte Blase löst die Kette aus|Toca el adorno para explotar la cadena|Toque no enfeite para estourar a corrente|Chạm bong bóng có hình để nổ cả chuỗi|Zincir için süslü balona dokun|Pecahkan gelembung hias untuk efek berantai|戳亮片泡泡，帶著鄰居一起爆|Лопни пузырёк с узором и всю цепочку|Tocca la bolla decorata per la catena".split('|')[i]
    });
  }
  window.BooplandI18n.register('slime-lab', messages);
})();
