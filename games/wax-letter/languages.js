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
      "Tiệm dấu sáp|Bộ sưu tập|Đóng|Bước trước|Hoàn tác|Bỏ hết sáp|Phủ toàn bộ|Lưu ảnh|Thư {n}", "Trộn sáp|Chọn con dấu|Quét nhũ vàng|Chọn phong bì|Đã niêm phong",
      "Chạm vào màu để thêm hạt sáp hoặc kéo trên phong bì.|Chọn mẫu, nhấn giữ mặt sáp rồi thả để xem dấu.|Quét nhẹ lên nét nổi. Có thể đổi màu và phủ nhiều lớp.|Đổi phong bì và kéo trên dấu để xem ánh phản chiếu.|Kéo để ngắm ánh phản chiếu hoặc lưu ảnh.",
      "Đun chảy|Đóng dấu|Phong bì|Lưu|Thư mới", "Sáp đang tan…|Thả để xem dấu|18 lá thư gần nhất được lưu trên thiết bị này.|Niêm phong lá thư đầu tiên để thấy nó ở đây.|Chỉ lần này|Về xưởng",
      "Đỏ dâu|Vàng mơ|Kem|Xanh thông|Đại dương|Tím tử đằng", "Thỏ Mặt Trăng|Hoa trà|Bướm|Mèo ngủ|Sao Thổ|Cành ô liu", "Vàng|Bạc|Vàng hồng|Đồng thiếc|Ngọc trai|Xóa nhũ",
      "Mật ong|Xô thơm|Xanh sương|Hoa hồng|Tử đinh hương|Vải lanh"
    ],
    "tr": [
      "Mühür atölyesi|Albüm|Kapat|Önceki adım|Geri al|Boncukları sil|Tümünü boya|Resmi kaydet|Mektup {n}", "Mumu karıştır|Mühür seç|Altın tozu sür|Zarf seç|Mühürlendi",
      "Boncuk eklemek için bir renge dokun veya zarf üzerinde sürükle.|Bir desen seç, muma basılı tut ve izi görmek için bırak.|Kabartmayı hafifçe fırçala. Renkleri değiştirip üst üste sürebilirsin.|Zarfı değiştir, yansımaları görmek için mührü sürükle.|Yansımaları görmek için sürükle veya resmi kaydet.",
      "Erit|Mühürle|Zarf|Kaydet|Yeni mektup", "Mum eriyor…|İzi görmek için bırak|Son 18 mektup bu cihazda saklanır.|İlk mektubunu mühürleyince burada göreceksin.|Bu oturumda|Atölyeye dön",
      "Meyve kırmızısı|Kayısı|Krema|Çam yeşili|Okyanus|Mor salkım", "Ay tavşanı|Kamelya|Kelebek|Uyuyan kedi|Satürn|Zeytin dalı", "Altın|Gümüş|Pembe altın|Bronz|İnci|Tozu sil",
      "Bal|Adaçayı|Sis mavisi|Gül|Leylak|Keten"
    ],
    "id": [
      "Segel Lilin|Album|Tutup|Sebelumnya|Urung|Buang semua lilin|Warnai semua|Simpan gambar|Surat {n}", "Campur lilin|Pilih stempel|Sapukan bubuk emas|Pilih amplop|Disegel",
      "Ketuk warna untuk menambah butiran lilin atau seret di atas amplop.|Pilih motif, tekan lama permukaan lilin, lalu lepas untuk melihat capnya.|Usap bagian yang timbul. Ganti warna untuk menambah lapisan.|Ganti amplop dan seret segel untuk melihat kilauannya.|Geser untuk melihat kilauannya atau simpan sebagai gambar.",
      "Lelehkan|Cap|Amplop|Simpan|Surat baru", "Lilin meleleh…|Lepas untuk melihat cap|18 surat terbaru tersimpan di perangkat ini.|Segel surat pertamamu agar muncul di sini.|Hanya sesi ini|Kembali ke studio",
      "Merah beri|Aprikot|Susu putih|Hijau pinus|Lautan|Ungu wisteria", "Kelinci Bulan|Kamelia|Kupu-kupu|Kucing tidur|Saturnus|Ranting zaitun", "Emas|Perak|Emas mawar|Perunggu|Mutiara|Hapus bubuk",
      "Madu|Sage|Biru kabut|Mawar|Lilak|Linen"
    ],
    "zh-TW": [
      "火漆印章鋪|收藏冊|關閉|上一步|復原|清空蠟粒|整面上色|儲存圖片|第 {n} 封信", "配蠟|選印章|掃金粉|挑信封|封好了", "點顏色加蠟粒，也可以在信封上拖曳。|選個圖案，按住蠟面，再鬆手揭印。|在凸紋上輕掃，可以換色疊塗。|換一張信封，拖曳印面看反光。|拖一拖看反光，也可以存成圖片。",
      "融化|壓印|挑信封|收藏|再做一封", "蠟粒正在融化…|鬆手揭印|最近 18 封信儲存在這臺裝置上。|封好第一封信，就能在這裡看到它。|僅本次可用|回到製作", "莓紅|杏黃|奶白|松綠|海藍|藤紫", "月兔|山茶|蝴蝶|眠貓|星環|橄欖枝", "金粉|銀粉|玫瑰金|青銅|珍珠|擦去粉末",
      "蜂蜜|鼠尾草|霧藍|玫瑰|丁香|亞麻"
    ],
    "ru": [
      "Сургучная печать|Альбом|Закрыть|Назад|Отменить ход|Убрать воск|Покрыть всё|Сохранить фото|Письмо {n}", "Смешай воск|Выбери печать|Добавь позолоту|Выбери конверт|Запечатано",
      "Нажми на цвет, чтобы добавить гранулы воска, или веди по конверту.|Выбери узор, прижми печать к воску и отпусти, чтобы увидеть оттиск.|Проведи кистью по рельефу. Можно менять цвета и наносить их слоями.|Смени конверт и проведи по печати, чтобы увидеть блики.|Проведи по печати, чтобы увидеть блики, или сохрани картинку.",
      "Расплавить|Прижать|Конверт|Сохранить|Новое письмо", "Воск плавится…|Отпусти, чтобы увидеть оттиск|На устройстве хранятся последние 18 писем.|Запечатай первое письмо, и оно появится здесь.|На время сеанса|В мастерскую",
      "Ягодный|Абрикос|Крем|Хвойный|Океан|Глициния", "Лунный кролик|Камелия|Бабочка|Спящий кот|Сатурн|Оливковая ветвь", "Золото|Серебро|Розовое золото|Бронза|Перламутр|Стереть пудру",
      "Мёд|Шалфей|Дымчато-голубой|Роза|Сирень|Лён"
    ],
    "it": [
      "Sigilli di cera|Album|Chiudi|Indietro|Annulla mossa|Togli la cera|Colora tutto|Salva immagine|Lettera {n}", "Mescola la cera|Scegli il sigillo|Applica la polvere d’oro|Scegli una busta|Lettera sigillata",
      "Tocca un colore per aggiungere granuli di cera o trascina sulla busta.|Scegli un motivo, tieni premuto sulla cera e rilascia per vedere l’impronta.|Passa il pennello sul rilievo. Puoi cambiare colore e sovrapporre gli strati.|Cambia busta e trascina sul sigillo per vedere i riflessi.|Trascina per vedere i riflessi o salva l’immagine.",
      "Sciogli|Imprimi|Busta|Salva|Nuova lettera", "La cera si scioglie…|Rilascia per vedere il sigillo|Le ultime 18 lettere restano su questo dispositivo.|Sigilla la prima lettera per vederla qui.|Solo per la sessione|Torna al laboratorio",
      "Rosso bacca|Albicocca|Crema|Verde pino|Blu marino|Glicine", "Coniglio della luna|Camelia|Farfalla|Gatto addormentato|Saturno|Ramo di ulivo", "Oro|Argento|Oro rosa|Bronzo|Perla|Rimuovi polvere",
      "Miele|Salvia|Azzurro nebbia|Rosa|Lillà|Lino"
    ]
  };
  const keys = [
    'title album close back undo clear all download letter', 's0 s1 s2 s3 s4', 'h0 h1 h2 h3 h4',
    'g0 g1 g2 g3 g4', 'melting release stored empty temporary return',
    ...[0,1,2,3].map(step=>[0,1,2,3,4,5].map(item=>'opt'+step+item).join(' '))
  ].join(' ').split(' ');
  const patterns={
    "zh-CN": {
      "marble": "拉花",
      "swirl": "划过蜡面拉出纹路，满意后点压印。"
    },
    "en": {
      "marble": "Marble",
      "swirl": "Drag through the wax, then press the seal."
    },
    "ja": {
      "marble": "マーブル",
      "swirl": "ろうをなぞって模様を作り、押印しよう。"
    },
    "ko": {
      "marble": "마블링",
      "swirl": "밀랍을 끌어 무늬를 내고 눌러요."
    },
    "fr": {
      "marble": "Marbrer",
      "swirl": "Trace des veines, puis presse le sceau."
    },
    "de": {
      "marble": "Marmor",
      "swirl": "Ziehe Muster durchs Wachs und stemple."
    },
    "es": {
      "marble": "Vetas",
      "swirl": "Traza vetas en la cera y estampa."
    },
    "pt-BR": {
      "marble": "Mesclar",
      "swirl": "Arraste na cera e carimbe."
    },
    "vi": {
      "marble": "Vân sáp",
      "swirl": "Kéo qua sáp để tạo vân rồi đóng dấu."
    },
    "tr": {
      "marble": "Desen",
      "swirl": "Mumda desen çiz ve mühürle."
    },
    "id": {
      "marble": "Corak",
      "swirl": "Tarik pada lilin, lalu tekan cap."
    },
    "zh-TW": {
      "marble": "拉花",
      "swirl": "劃過蠟面拉出紋路，滿意後點壓印。"
    },
    "ru": {
      "marble": "Разводы",
      "swirl": "Проведи по воску и поставь печать."
    },
    "it": {
      "marble": "Venature",
      "swirl": "Traccia venature e premi il sigillo."
    }
  };
  const dictionaries = {};
  for(const [language,rows] of Object.entries(words)){
    const messages=rows.join('|').split('|');
    dictionaries[language]={...patterns[language],...Object.fromEntries(keys.map((key,i)=>[key,messages[i]]))};
  }
  BooplandI18n.register('wax-letter',dictionaries);
})();
