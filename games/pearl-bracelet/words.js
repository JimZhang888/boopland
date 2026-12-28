(() => {
  const keys = [
    'title box close prev next mute listen undo clasp again redo resume',
    'step0 step1 step2 step3 step4 step5',
    'hint0 hint1 hint2 hint3 hint4 hint5 last',
    'empty recent kept temporary',
    'shell0 shell1 shell2 shell3 shell4 shell5',
    'charm0 charm1 charm2 charm3 charm4 charm5'
  ].join(' ').split(' ');
  const words = {
    'zh-CN': [
      '开蚌串手链|首饰盒|关闭|上一页|下一页|关闭音效|开启音效|退一颗|扣好手链|再开一只|重新串|回到工坊',
      '挑一只贝壳|拂去细沙|串起珍珠|配个吊坠|手链扣好了|我的手链',
      '按住贝壳，向上推开。|来回轻擦，找找藏在沙里的花纹珠。|按喜欢的顺序划过珍珠，也可以一颗颗点。|拖动两颗珠子换位，选好吊坠再合扣。|轻轻拨动手链，看看珍珠的光泽。|用手指转动手链。|还有一颗，轻点它就能串好。',
      '扣好第一条手链，就能在这里看到它。|轻点欣赏最近的 {n} 条手链。|已收进首饰盒|仅本次有效',
      '晚霞贝|月白贝|海蓝贝|薄荷贝|紫藤贝|琥珀贝',
      '小海星|珊瑚贝|水滴|樱花|新月|爱心'
    ],
    en: [
      'Pearl Bracelets|Jewelry box|Close|Previous|Next|Mute|Enable sound|Undo|Fasten|New shell|Restring|Back to work',
      'Pick a shell|Brush off the sand|String the pearls|Pick a charm|All clasped!|My bracelet',
      'Swipe up on the shell to open it.|Rub the sand away to find a flower pearl.|Swipe or tap the pearls in any order.|Drag to swap pearls. Pick a charm and fasten the clasp.|Give the bracelet a spin to see it shimmer.|Drag to spin your bracelet.|Tap the last pearl to complete the strand.',
      'Your first bracelet will appear here once you fasten it.|Tap to view any of your last {n} bracelets.|Saved in your jewelry box|This session only',
      'Sunset|Moonlight|Ocean|Mint|Wisteria|Amber',
      'Starfish|Scallop|Dewdrop|Blossom|Crescent|Heart'
    ],
    ja: [
      '真珠のブレスレット|宝石箱|閉じる|前へ|次へ|消音|音を出す|ひと粒戻す|留める|次の貝|通し直す|作業に戻る',
      '貝を選ぼう|砂を払おう|真珠を通そう|飾りを選ぼう|できあがり！|私のブレスレット',
      '貝を上になぞって開こう。|砂をこすって花模様の真珠を探そう。|好きな順になぞるか、ひと粒ずつタップ。|真珠をドラッグして入れ替え、飾りを選んで留めよう。|指でくるりと回して、真珠の輝きを楽しもう。|指で回してみよう。|最後のひと粒をタップしよう。',
      '留め具を閉じると、ここに飾られるよ。|最近の{n}本をタップして眺めよう。|宝石箱にしまったよ|今回のみ保存',
      '夕焼け|月白|海色|ミント|藤色|琥珀',
      'ヒトデ|貝殻|しずく|桜|三日月|ハート'
    ],
    ko: [
      '진주 팔찌 만들기|보석함|닫기|이전|다음|소리 끄기|소리 켜기|한 알 빼기|잠그기|새 조개|다시 꿰기|돌아가기',
      '조개 고르기|모래 털기|진주 꿰기|장식 고르기|팔찌 완성!|내 팔찌',
      '조개를 위로 밀어 열어 보세요.|모래를 문질러 꽃무늬 진주를 찾아보세요.|원하는 순서대로 진주를 쓸거나 눌러 보세요.|진주를 끌어 위치를 바꾸고 장식을 고른 후 잠가요.|팔찌를 살짝 돌려 진주의 빛깔을 감상해요.|손가락으로 팔찌를 돌려 보세요.|마지막 진주를 눌러 주세요.',
      '팔찌를 잠그면 여기에 보관돼요.|최근 팔찌 {n}개를 눌러 감상해요.|보석함에 담았어요|이번 플레이만 저장',
      '노을|달빛|바다|민트|등꽃|호박',
      '불가사리|조개|물방울|벚꽃|초승달|하트'
    ],
    fr: [
      'Bracelets de perles|Coffret à bijoux|Fermer|Précédent|Suivant|Couper le son|Activer le son|Retirer|Fermer|Autre coque|Refaire|Retour',
      'Choisis une coquille|Enlève le sable|Enfile les perles|Choisis une breloque|Bracelet terminé !|Mon bracelet',
      'Glisse vers le haut pour ouvrir la coquille.|Frotte le sable pour trouver la perle fleurie.|Effleure les perles dans l’ordre de ton choix.|Fais glisser les perles pour les échanger, puis ajoute une breloque.|Fais tourner le bracelet pour admirer ses reflets.|Fais tourner le bracelet du doigt.|Touche la dernière perle pour terminer.',
      'Ton premier bracelet apparaîtra ici une fois fermé.|Touche un de tes {n} derniers bracelets pour le voir.|Rangé dans ton coffret|Session en cours',
      'Crépuscule|Clair de lune|Océan|Menthe|Glycine|Ambre',
      'Étoile de mer|Coquillage|Goutte|Fleur|Croissant|Cœur'
    ],
    de: [
      'Perlenarmbänder|Schmuckkästchen|Schließen|Zurück|Weiter|Ton aus|Ton an|Zurück|Schließen|Neue Muschel|Neu fädeln|Zurück',
      'Wähle eine Muschel|Sand abreiben|Perlen auffädeln|Wähle einen Anhänger|Fertig!|Mein Armband',
      'Wische nach oben, um die Muschel zu öffnen.|Reibe den Sand weg und finde die Blütenperle.|Wische oder tippe die Perlen in beliebiger Reihenfolge an.|Ziehe Perlen zum Tauschen. Wähle einen Anhänger und schließe das Band.|Dreh das Armband und sieh die Perlen schimmern.|Drehe das Armband mit dem Finger.|Tippe die letzte Perle an.',
      'Dein erstes fertiges Armband erscheint hier.|Tippe auf eines deiner letzten {n} Armbänder.|Im Schmuckkästchen gespeichert|Nur diese Sitzung',
      'Abendrot|Mondlicht|Meerblau|Minze|Blauregen|Bernstein',
      'Seestern|Muschel|Tropfen|Blüte|Mondsichel|Herz'
    ],
    es: [
      'Pulseras de perlas|Joyero|Cerrar|Anterior|Siguiente|Silenciar|Activar sonido|Quitar|Abrochar|Otra concha|Rehacer|Volver',
      'Elige una concha|Quita la arena|Ensarta las perlas|Elige un dije|¡Pulsera lista!|Mi pulsera',
      'Desliza hacia arriba para abrir la concha.|Frota la arena para encontrar la perla con flores.|Desliza el dedo o toca las perlas en el orden que quieras.|Arrastra las perlas para intercambiarlas. Elige un dije y abrocha la pulsera.|Gira la pulsera para ver el brillo de las perlas.|Gira la pulsera con el dedo.|Toca la última perla para terminar.',
      'Tu primera pulsera aparecerá aquí cuando la abroches.|Toca una de tus últimas {n} pulseras para verla.|Guardada en el joyero|Solo esta sesión',
      'Atardecer|Luz de luna|Océano|Menta|Glicinia|Ámbar',
      'Estrella de mar|Concha|Gota|Flor|Luna creciente|Corazón'
    ],
    'pt-BR': [
      'Pulseiras de pérolas|Porta-joias|Fechar|Anterior|Próxima|Silenciar|Ligar som|Retirar|Fechar|Nova concha|Refazer|Voltar',
      'Escolha uma concha|Tire a areia|Enfie as pérolas|Escolha um pingente|Pulseira pronta!|Minha pulseira',
      'Deslize para cima para abrir a concha.|Esfregue a areia e procure a pérola com uma flor.|Passe o dedo ou toque nas pérolas na ordem que quiser.|Arraste para trocar as pérolas de lugar. Escolha um pingente e feche.|Gire a pulseira e veja o brilho das pérolas.|Gire a pulseira com o dedo.|Toque na última pérola para terminar.',
      'Sua primeira pulseira aparecerá aqui quando você a fechar.|Toque em uma das suas últimas {n} pulseiras para vê-la.|Guardada no porta-joias|Só nesta sessão',
      'Pôr do sol|Luar|Oceano|Menta|Glicínia|Âmbar',
      'Estrela-do-mar|Concha|Gota|Flor|Lua crescente|Coração'
    ],
    "vi": [
      "Xâu vòng ngọc trai|Hộp trang sức|Đóng|Trước|Tiếp|Tắt âm|Bật âm|Hoàn tác|Đóng|Sơ đồ mới|Giới hạn|Quay lại làm việc đi", "Chọn vỏ|Cọ sạch cát đi|Đan ngọc trai|Chọn một cái|Tất cả đều bị kẹt!|Băng tay của tôi",
      "Nhấn vào vỏ để mở nó.|Đánh cát đi để tìm một ngọc hoa.|Đưa hoặc nhấn vào ngọc trai theo bất kỳ thứ tự nào.|Kéo để trao đổi ngọc trai. Chọn một cái và buộc nó lại.|Đưa vòng tay quay để thấy nó lấp lánh.|Kéo để xoay vòng tay.|Nhấn vào ngọc trai cuối cùng để hoàn thành sợi dây.",
      "Băng tay đầu tiên của anh sẽ xuất hiện ở đây khi anh thắt nó lại.|Nhấn để xem bất kỳ {n} vòng tay cuối cùng của bạn.|Giữ trong hộp trang sức của anh|Chỉ phiên này",
      "Mặt trời lặn|Ánh trăng|Đại dương|Hồng|Cá hồi|Đào Hồng", "Đại dương|Cá chép|Giọt sương|Hoa hồng|Hạng|Tình yêu"
    ],
    "tr": [
      "İnci bileklik|Mücevher kutusu|Kapat|Önceki|İleri|Sesi kapat|Sesi aç|Geri al|Kapat|Yeni Shell|Kısıtlama|İşe dön", "Bir kabuk seç|Kumları temizle|İncileri bağla|Bir büyü seç|Hepsi kapalı!|Bilekliğim",
      "Açmak için kabuk üzerinde yukarı kaydırın.|Çiçek incisini bulmak için kumları sil.|İncileri herhangi bir sırayla kaydır veya dokun.|İncileri değiştirmek için çek. Bir büyü seç ve kapağı bağla.|Bilezik döndükçe parlıyor.|Bilezik dönmek için çek.|İpliği tamamlamak için son inciyi vur.",
      "İlk bileziğini taktığında burada görünecek.|Son {n} bileziğinizin herhangi birini görmek için dokun.|Mücevher kutusunda saklı|Bu oturumda", "Günbatımı|Ay ışığı|Okyanus|Zeytin mavisi|Moğollar|Fuji-Yama",
      "Deniz yıldızı|Kabuk|Buz damlası|Çiçek ağacı|Yarımküre|Kalp"
    ],
    "id": [
      "Gelang Mutiara|Kotak perhiasan|Tutup|Kembali|Lanjut|Matikan suara|Aktifkan suara|Urung|Pegang|Shell Baru|Batasan|Kembali bekerja", "Pilih shell|Bersihkan pasirnya|Membungkus mutiara|Pilihlah sebuah charm|Semuanya terkunci!|Bracelet saya",
      "Seret ke atas pada shell untuk membukanya.|Gosok pasir untuk menemukan mutiara bunga.|Seret atau ketuk mutiara dalam urutan apapun.|Seret untuk menukar mutiara. Pilih sebuah charm dan pasang klipnya.|Berikan gelang putaran untuk melihatnya berkilau.|Seret untuk memutar gelangmu.|Tekan mutiara terakhir untuk menyelesaikan untaian.",
      "Bracelet pertamamu akan muncul di sini setelah kau menyesuaikannya.|Tekan untuk melihat {n} gelang terakhirmu.|Di simpan di kotak perhiasanmu|Hanya sesi ini",
      "Matahari Terbenam|Moonlight|Lautan|Mint|Kerang ungu|Fu Yun", "Bintang laut|Terumbu karang|Tetesan Debu|Pohon|Bulan sabit|Cinta"
    ],
    "zh-TW": [
      "開蚌串手鍊|首飾盒|關閉|上一頁|下一頁|關閉音效|開啟音效|退一顆|扣好手鍊|再開一隻|重新串|回到工坊", "挑一隻貝殼|拂去細沙|串起珍珠|配個吊墜|手鍊扣好了|我的手鍊", "按住貝殼，向上推開。|來回輕擦，找找藏在沙裡的花紋珠。|按喜歡的順序劃過珍珠，也可以一顆顆點。|拖曳兩顆珠子換位，選好吊墜再合扣。|輕輕撥動手鍊，看看珍珠的光澤。|用手指轉動手鍊。|還有一顆，輕點它就能串好。",
      "扣好第一條手鍊，就能在這裡看到它。|輕點欣賞最近的 {n} 條手鍊。|已收進首飾盒|僅本次有效", "晚霞貝|月白貝|海藍貝|薄荷貝|紫藤貝|琥珀貝", "小海星|珊瑚貝|水滴|櫻花|新月|愛心"
    ],
    "ru": [
      "Жемчужный браслет|Ювелирная коробка|Закрыть|Назад|Далее|Выключить звук|Включить звук|Отмена|Пост|Новая оболочка|Перестроение|Возвращение к работе",
      "Выберите раковину|Сбрось песок|Натянуть жемчужины|Выберите шарм|Все заперты!|Мой браслет", "Проведите пальцем вверх по оболочке, чтобы открыть ее.|Потереть песок, чтобы найти цветок жемчуга.|Перетащить или нажмите жемчужины в любом порядке.|Перетащите, чтобы поменять жемчуга. Выберите шарм и закрепите застежку.|Дайте браслет вращаться, чтобы увидеть его мерцание.|Перетащите, чтобы вращать браслет.|Нажмите на последнюю жемчужину, чтобы завершить нить.",
      "Ваш первый браслет появится здесь, как только вы застегнете его.|Нажмите, чтобы просмотреть любой из ваших последних {n} браслетов.|Сохранено в вашей ювелирной коробке|Только сейчас",
      "Закат|Лунный свет|Океан|Мятный|Вистра|Янтарь", "Морская звезда|Гель|Капля росы|Цветок|Полумесяц|Сердце"
    ],
    "it": [
      "Bracciale di perle|Scatola di gioielli|Chiudi|Indietro|Avanti|Disattiva audio|Attiva audio|Annulla|Digiuno|Nuova shell|Restrizione|Torna al lavoro",
      "Scegli una conchiglia|Spazzola via la sabbia|Infila le perle|Scegli un fascino|Tutti chiusi!|Il mio bracciale", "Scorri verso l'alto sulla shell per aprirla.|Strofina la sabbia per trovare una perla di fiori.|Scorrere o toccare le perle in qualsiasi ordine.|Trascinare per scambiare le perle. Scegli un charm e allaccia la chiusura.|Dare il braccialetto un giro per vederlo scintillare.|Trascina per far girare il braccialetto.|Toccare l'ultima perla per completare il filo.",
      "Il tuo primo bracciale apparirà qui una volta che lo avrai fissato.|Tocca per visualizzare uno qualsiasi dei tuoi ultimi {n} braccialetti.|Salvato nel tuo portagioie|Solo per questa sessione",
      "Tramonto|Luce della luna|Blu marino|Menta|Glicine|Ambra", "Stella di mare|Capesante|Goccia di rugiada|Fiore|Curva lunare|Cuore"
    ]
  };
  const discoveries = {
    'zh-CN':'青瓷花珠|丁香花珠|金蜜花珠|星夜花珠|桃花珠|潮汐花珠',
    en:'Jade blossom|Lilac blossom|Honey blossom|Midnight bloom|Peach blossom|Sea blossom',
    ja:'翡翠の花珠|藤の花珠|蜜色の花珠|星夜の花珠|桃の花珠|潮の花珠',
    ko:'비취 꽃구슬|라일락 꽃구슬|꿀빛 꽃구슬|밤하늘 꽃구슬|복숭아 꽃구슬|바다 꽃구슬',
    fr:'Fleur de jade|Fleur lilas|Fleur de miel|Fleur de nuit|Fleur de pêcher|Fleur de mer',
    de:'Jadeblüte|Fliederblüte|Honigblüte|Nachtblüte|Pfirsichblüte|Meeresblüte',
    es:'Flor de jade|Flor lila|Flor de miel|Flor nocturna|Flor de durazno|Flor de mar',
    'pt-BR':'Flor de jade|Flor lilás|Flor de mel|Flor da noite|Flor de pêssego|Flor do mar',
    "vi": "Hoa hồng|Hoa lilac|Hoa mật ong|Hoa nửa đêm|Hoa đào|Hoa biển",
    "tr": "Mavi porselen|Evet, evet|Bal çiçekleri|Gece yarısı çiçekleri|Şeftali çiçekleri|Deniz çiçekleri",
    "id": "Manik-manik|Bunga lilac|Bunga madu|Star Night Flower|Bunga peach|Bunga pasang surut",
    "zh-TW": "青瓷花珠|丁香花珠|金蜜花珠|星夜花珠|桃花珠|潮汐花珠",
    "ru": "Нефритовый цветок|Лиловый цветок|Медоносная роза|Полночь цветения|Цветок персика|Морской цветок",
    "it": "Fiore di giada|Fiore di lilla|Miele in fiore|Fioritura di mezzanotte|Fiore di pesca|Fiore di mare"
  };
  keys.push('rare3','rare4','rare5','rare6','rare7','rare8');
  const entries=Object.entries(words).map(([locale,groups])=>{
    const values=[...groups,discoveries[locale]].join('|').split('|');
    return [locale,Object.fromEntries(keys.map((key,i)=>[key,values[i]]))];
  });
  BooplandI18n.register('pearl-bracelet',Object.fromEntries(entries));
})();

