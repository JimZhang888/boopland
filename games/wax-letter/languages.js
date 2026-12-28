(() => {
  'use strict';
  const words = {
    'zh-CN': [
      '火漆印章铺|收藏册|关闭|上一步|撤销|清空蜡粒|整面上色|保存图片|第 {n} 封信',
      '配蜡|选印章|扫金粉|挑信封|封好了',
      '点颜色加蜡粒，也可以在信封上拖动。|选个图案，按住蜡面，再松手揭印。|在凸纹上轻扫，可以换色叠涂。|换一张信封，拖动印面看反光。|拖一拖看反光，也可以存成图片。',
      '融化|压印|挑信封|收藏|再做一封',
      '蜡粒正在融化…|松手揭印|最近 18 封信保存在这台设备上。|封好第一封信，就能在这里看到它。|仅本次可用|回到制作',
      '莓红|杏黄|奶白|松绿|海蓝|藤紫',
      '月兔|山茶|蝴蝶|眠猫|星环|橄榄枝',
      '金粉|银粉|玫瑰金|青铜|珍珠|擦去粉末',
      '蜂蜜|鼠尾草|雾蓝|玫瑰|丁香|亚麻'
    ],
    en: [
      'Wax Seal Studio|Album|Close|Previous step|Undo|Clear beads|Coat all|Save image|Letter {n}',
      'Mix wax|Choose a stamp|Gild the seal|Pick an envelope|Sealed',
      'Tap a color or drag on the envelope to add beads.|Pick a design. Press the wax and lift to reveal it.|Brush the raised lines. Try layering colors.|Switch papers and drag to catch the light.|Drag to catch the light or save a picture.',
      'Melt|Stamp|Envelope|Keep|New letter',
      'Melting the wax…|Lift to reveal|Your last 18 letters stay on this device.|Your first sealed letter will appear here.|This session only|Back to work',
      'Berry|Apricot|Cream|Pine|Ocean|Wisteria',
      'Moon rabbit|Camellia|Butterfly|Sleeping cat|Saturn|Olive branch',
      'Gold|Silver|Rose gold|Bronze|Pearl|Eraser',
      'Honey|Sage|Mist|Rose|Lilac|Linen'
    ],
    ja: [
      '封ろう工房|アルバム|閉じる|前に戻る|元に戻す|粒をすべて取る|全体に塗る|画像を保存|{n} 通目',
      'ろうを混ぜる|印を選ぶ|金粉を塗る|封筒を選ぶ|できあがり',
      '色を押すか封筒をなぞって粒を置こう。|模様を選び、ろうを押してから指を離そう。|浮き出た線をなぞろう。色を重ねてもきれい。|封筒を選び、印をなぞって光らせよう。|なぞって輝きを楽しんだり、画像を保存しよう。',
      '溶かす|押す|封筒へ|しまう|もう一通',
      'ろうを溶かしています…|指を離すと模様が出ます|この端末に最新の18通を残します。|完成した手紙がここに並びます。|今回のみ保存|作業に戻る',
      'ベリー|あんず|クリーム|松葉|海|藤',
      '月うさぎ|椿|蝶|眠り猫|土星|オリーブ',
      '金|銀|ローズゴールド|青銅|真珠|消す',
      'はちみつ|セージ|霧|ばら|ライラック|リネン'
    ],
    ko: [
      '밀랍 인장 공방|앨범|닫기|이전 단계|실행 취소|밀랍 비우기|전체 칠하기|이미지 저장|편지 {n}',
      '밀랍 섞기|인장 고르기|금가루 칠하기|봉투 고르기|완성했어요',
      '색을 누르거나 봉투를 문질러 밀랍을 놓아요.|무늬를 골라 밀랍을 꾹 눌렀다 떼세요.|도드라진 선을 쓸어 보세요. 색을 겹쳐도 좋아요.|봉투를 고르고 인장을 문질러 빛을 비춰요.|인장을 문지르거나 사진을 저장해 보세요.',
      '녹이기|찍기|봉투 선택|보관하기|새 편지',
      '밀랍이 녹고 있어요…|손을 떼서 무늬를 확인하세요|최근 편지 18통이 이 기기에 저장돼요.|완성한 편지가 여기에 놓여요.|이번에만 저장|작업으로 돌아가기',
      '베리|살구|크림|솔잎|바다|등나무',
      '달토끼|동백|나비|자는 고양이|토성|올리브 가지',
      '금|은|로즈 골드|청동|진주|지우개',
      '꿀|세이지|안개|장미|라일락|리넨'
    ],
    fr: [
      'Atelier de cire|Album|Fermer|Étape précédente|Annuler|Vider|Tout dorer|Enregistrer l’image|Lettre {n}',
      'Mélange de cire|Choix du sceau|Dorure|Choix du papier|Lettre scellée',
      'Touche une couleur ou glisse sur le papier pour ajouter des perles.|Choisis un motif. Presse la cire puis relâche.|Peins les reliefs. Superpose les couleurs à ton gré.|Choisis un papier. Glisse pour faire briller le sceau.|Fais briller le sceau ou enregistre une image.',
      'Fondre|Sceller|Papier|Garder|Autre lettre',
      'La cire fond…|Relâche pour voir le motif|Les 18 dernières lettres restent sur cet appareil.|Ta première lettre scellée apparaîtra ici.|Pour cette session uniquement|Retour à l’atelier',
      'Framboise|Abricot|Crème|Pin|Océan|Glycine',
      'Lapin lunaire|Camélia|Papillon|Chat endormi|Saturne|Olivier',
      'Or|Argent|Or rose|Bronze|Perle|Gomme',
      'Miel|Sauge|Brume|Rose|Lilas|Lin'
    ],
    de: [
      'Siegelwerkstatt|Album|Schließen|Zurück|Rückgängig|Perlen entfernen|Alles färben|Bild speichern|Brief {n}',
      'Wachs mischen|Stempel wählen|Vergolden|Papier wählen|Versiegelt',
      'Tippe auf eine Farbe oder streiche über das Papier, um Perlen zu verteilen.|Wähle ein Motiv. Drücke aufs Wachs und lass los.|Streiche über das Relief und kombiniere Farben.|Wähle Papier. Streiche über das Siegel für Glanz.|Lass das Siegel glänzen oder speichere ein Bild.',
      'Schmelzen|Prägen|Papier|Ablegen|Neuer Brief',
      'Das Wachs schmilzt…|Loslassen zum Abheben|Die letzten 18 Briefe bleiben auf diesem Gerät.|Hier erscheint dein erster versiegelter Brief.|Nur für diese Sitzung|Zur Werkstatt',
      'Beere|Aprikose|Creme|Kiefer|Ozean|Glyzinie',
      'Mondhase|Kamelie|Schmetterling|Schlafende Katze|Saturn|Olivenzweig',
      'Gold|Silber|Roségold|Bronze|Perlmutt|Radierer',
      'Honig|Salbei|Nebel|Rose|Flieder|Leinen'
    ],
    es: [
      'Taller de lacre|Álbum|Cerrar|Paso anterior|Deshacer|Quitar las perlas|Pintar todo|Guardar imagen|Carta {n}',
      'Mezcla de lacre|Elige un sello|Dorado|Elige un sobre|Carta sellada',
      'Toca un color o desliza el dedo por el sobre para poner perlas.|Elige un diseño. Presiona la cera y suelta.|Pinta el relieve con una o varias capas de color.|Elige el papel y desliza para ver los reflejos.|Desliza para ver el brillo o guarda una imagen.',
      'Fundir|Sellar|Sobre|Guardar|Otra carta',
      'Fundiendo el lacre…|Suelta para ver el diseño|Las últimas 18 cartas se guardan en este dispositivo.|Aquí verás tu primera carta sellada.|Solo en esta sesión|Volver al taller',
      'Frambuesa|Albaricoque|Crema|Pino|Océano|Glicinia',
      'Conejo lunar|Camelia|Mariposa|Gato dormido|Saturno|Olivo',
      'Oro|Plata|Oro rosa|Bronce|Perla|Goma',
      'Miel|Salvia|Niebla|Rosa|Lila|Lino'
    ],
    'pt-BR': [
      'Ateliê de lacres|Álbum|Fechar|Etapa anterior|Desfazer|Remover pastilhas|Pintar tudo|Salvar imagem|Carta {n}',
      'Misture a cera|Escolha o selo|Douração|Escolha o envelope|Carta lacrada',
      'Toque numa cor ou deslize no envelope para colocar pastilhas.|Escolha um desenho. Pressione a cera e solte.|Pincele o relevo. Experimente sobrepor cores.|Escolha o papel e deslize para ver os reflexos.|Deslize para ver o brilho ou salve a imagem.',
      'Derreter|Carimbar|Envelope|Guardar|Nova carta',
      'Derretendo a cera…|Solte para revelar o desenho|As últimas 18 cartas ficam neste dispositivo.|Sua primeira carta lacrada vai aparecer aqui.|Só nesta sessão|Voltar ao ateliê',
      'Framboesa|Damasco|Creme|Pinho|Oceano|Glicínia',
      'Coelho lunar|Camélia|Borboleta|Gato dormindo|Saturno|Oliveira',
      'Ouro|Prata|Ouro rosé|Bronze|Pérola|Borracha',
      'Mel|Sálvia|Névoa|Rosa|Lilás|Linho'
    ],
    "vi": [
      "Tiệm dấu sáp|Bộ sưu tập|Đóng|Bước trước|Hoàn tác|Để sạch|Bỏ qua|Lưu ảnh|Thư {n}", "Trộn sáp|Chọn một tem|Đóng dấu vàng|Chọn một phong bì|Đóng kín",
      "Nhấn vào một màu hoặc kéo lên phong bì để thêm các hạt.|Chọn một thiết kế. Nhấn sáp và nâng lên để lộ ra.|Cọ lên những đường cong. Thử lớp màu.|Đổi giấy và kéo để bắt ánh sáng.|Kéo để bắt ánh sáng hoặc lưu ảnh.",
      "Đổi màu|Đáy|Phong bì|Giữ|Thư mới", "Đổi màu sáp...|Nâng lên để lộ ra|18 chữ cái cuối cùng của anh vẫn còn trong thiết bị này.|Lá thư đầu tiên của anh sẽ xuất hiện ở đây.|Chỉ phiên này|Quay lại làm việc đi",
      "Đỏ dâu|Đậu phộng|Kem|Thông|Đại dương|Cá hồi", "Thỏ Mặt Trăng|Trà núi|Bướm|Mèo ngủ|Sao Thổ|Cành Olive", "Vàng|Bạc|Vàng hồng|Đồng|Ngọc trai|Đổi tên",
      "Cưng ơi|Cỏ đuôi chuột|Sương mù|Hoa hồng|Xanh lá cây|Linh tinh"
    ],
    "tr": [
      "Mum mühürleri|Albüm|Kapat|Önceki adım|Geri al|Temiz taşlar|Hepsini ör|Resim Kaydet|Mektup {n}", "Balmumu karıştır|Bir damga seçin|Mühür altınla kapla|Bir zarf seçin|Mühürlenmiş",
      "Bir renk seçin veya zarf üzerinde çekip taş ekleyin.|Bir tasarım seç. Balmumu bastır ve ortaya çıkarmak için kaldır.|Yüksek çizgileri fırçala. Renkleri katlayarak dene.|Kağıtları değiştir ve ışığı yakalamak için çek.|Işıkları yakalamak veya bir fotoğrafı kaydetmek için çek.",
      "Erit|Damga|Zarf|Sakla|Yeni mektup", "Balmumu eritiyor...|Açıklamak için kaldırın|Son 18 harfin bu cihazda kalıyor.|İlk mühürlü mektubunuzun burada görüneceğini sanıyordum.|Bu oturumda|İşe dön",
      "Çilek|Kayısı|Krema|Pine Green|Okyanus|Moğollar", "Ay tavşanı|Çay|Kelebek|Uyku kedisi|Satürn|Zeytin dalları", "Altın|Gümüş|Gül altın|Bronz|İnci|Silme",
      "Tatlım|Ağaç kabuğu|Sis|Gül|Ginger|Yatak"
    ],
    "id": [
      "Segel Lilin|Album|Tutup|Langkah sebelumnya|Urung|Manik-manik jelas|Coklat semua|Simpan gambar|Surat {n}", "Campur lilin|Pilih stempel|Menggiling segel|Pilih amplop|Disegel",
      "Tap warna atau seret amplop untuk menambahkan manik-manik.|Pilih desain. Tekan lilin dan angkat untuk mengungkapkannya.|Sikat garis-garis yang ditinggikan. Coba warna berlapis.|Ganti kertas dan tarik untuk menangkap cahaya.|Seret untuk menangkap cahaya atau menyimpan gambar.",
      "Leleh|Cetak|Amplop|Simpan|Surat baru", "Mencairkan lilin...|Angkat untuk mengungkapkan|18 huruf terakhirmu tetap ada di perangkat ini.|Surat pertamamu yang tertutup akan muncul di sini.|Hanya sesi ini|Kembali bekerja",
      "Berry|Aprikot|Susu putih|Pinus hijau|Lautan|Kerang ungu", "Kelinci Bulan|Teh gunung|Kupu-kupu|Kucing tidur|Cincin bintang|Daun zaitun", "Emas|Perak|Emas merah|Perunggu|Pearl|Penghapus",
      "Sayang|Ekor tikus|Kabut|Rose|Ginger|Linen"
    ],
    "zh-TW": [
      "火漆印章鋪|收藏冊|關閉|上一步|復原|清空蠟粒|整面上色|儲存圖片|第 {n} 封信", "配蠟|選印章|掃金粉|挑信封|封好了", "點顏色加蠟粒，也可以在信封上拖曳。|選個圖案，按住蠟面，再鬆手揭印。|在凸紋上輕掃，可以換色疊塗。|換一張信封，拖曳印面看反光。|拖一拖看反光，也可以存成圖片。",
      "融化|壓印|挑信封|收藏|再做一封", "蠟粒正在融化…|鬆手揭印|最近 18 封信儲存在這臺裝置上。|封好第一封信，就能在這裡看到它。|僅本次可用|回到製作", "莓紅|杏黃|奶白|松綠|海藍|藤紫", "月兔|山茶|蝴蝶|眠貓|星環|橄欖枝", "金粉|銀粉|玫瑰金|青銅|珍珠|擦去粉末",
      "蜂蜜|鼠尾草|霧藍|玫瑰|丁香|亞麻"
    ],
    "ru": [
      "Сургучная печать|Альбом|Закрыть|Предыдущий шаг|Отмена|Прозрачные бусины|Покрыть все|Сохранить изображение|Письмо {n}", "Смесь воск|Выберите печать|Позолотить печать|Выберите конверт|Запечатанный",
      "Нажмите на цвет или перетащите на конверте, чтобы добавить бусины.|Выберите дизайн. Нажмите на воск и поднимите, чтобы обнаружить его.|Нанесите на поднятые линии. Попробуйте слоистый цвета.|Переключите бумаги и перетащите, чтобы поймать свет.|Перетащите, чтобы поймать свет или сохранить изображение.",
      "Плавка|Печать|Конверт|Оставить|Новое письмо", "Расплавляя воск…|Лифт, чтобы раскрыть|Ваши последние 18 букв остаются на этом устройстве.|Ваше первое запечатанное письмо появится здесь.|Только сейчас|Возвращение к работе",
      "Берри|Абрикос|Крем|Сосна|Океан|Вистра", "Лунный кролик|Камелия|Бабочка|Спящий кот|Сатурн|Оливковая ветвь", "Золото|Серебро|Розовое золото|Бронзовая|Перламутр|Гумка",
      "Мед|Шавл|Туман|Розовый|Лила|Лень"
    ],
    "it": [
      "Sigilli di cera|Album|Chiudi|Fase precedente|Annulla|Perline trasparenti|Copri tutto|Salvare l'immagine|Lettera {n}", "Mix cera di cera|Scegli un timbro|Dorare il sigillo|Scegli una busta|Sigillato",
      "Toccare un colore o trascinare sulla busta per aggiungere perline.|Scegli un disegno. Premere la cera e sollevare per rivelarlo.|Spazzolare le linee in rilievo. Prova a stratificare i colori.|Cambiare le carte e trascinare per catturare la luce.|Trascinare per catturare la luce o salvare una foto.",
      "Fusione|Timbro|Busta|Tieni|Nuova lettera", "Fondere la cera…|Sollevare per rivelare|Le ultime 18 lettere rimangono su questo dispositivo.|La tua prima lettera sigillata apparirà qui.|Solo per questa sessione|Torna al lavoro",
      "Bacche|Albicocche|Crema|Pino|Blu marino|Glicine", "Coniglio della luna|Camelia|Farfalla|Gatto addormentato|Anelli stellari|Ramo di ulivo", "Oro|Argento|Oro rosa|Bronzo|Perla|Gomma",
      "Miele|Salvia|Nebbia|Rosa|Lilla|Lino"
    ]
  };
  const keys = [
    'title album close back undo clear all download letter', 's0 s1 s2 s3 s4', 'h0 h1 h2 h3 h4',
    'g0 g1 g2 g3 g4', 'melting release stored empty temporary return',
    ...[0,1,2,3].map(step=>[0,1,2,3,4,5].map(item=>'opt'+step+item).join(' '))
  ].join(' ').split(' ');
  const dictionaries = {};
  for(const [language,rows] of Object.entries(words)){
    const messages=rows.join('|').split('|');
    dictionaries[language]=Object.fromEntries(keys.map((key,i)=>[key,messages[i]]));
  }
  BooplandI18n.register('wax-letter',dictionaries);
})();
