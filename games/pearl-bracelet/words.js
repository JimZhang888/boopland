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
      "Xâu vòng ngọc trai|Hộp trang sức|Đóng|Trang trước|Trang sau|Tắt âm|Bật âm|Bỏ một hạt|Cài vòng|Mở trai mới|Xâu lại|Về xưởng", "Chọn vỏ trai|Phủi cát|Xâu ngọc|Chọn mặt dây|Vòng tay xong rồi!|Vòng tay của tôi",
      "Nhấn giữ vỏ trai và đẩy lên để mở.|Xoa nhẹ qua lại để tìm viên ngọc hoa ẩn dưới cát.|Vuốt qua các viên ngọc theo thứ tự bạn thích hoặc chạm từng viên.|Kéo hai hạt để đổi chỗ. Chọn mặt dây rồi cài vòng.|Xoay nhẹ vòng tay để ngắm ngọc lấp lánh.|Kéo để xoay vòng tay.|Còn một hạt. Chạm để xâu nốt nhé.",
      "Cài xong chiếc vòng đầu tiên, bạn sẽ thấy nó ở đây.|Chạm để xem {n} vòng tay gần nhất.|Đã cất vào hộp|Chỉ lần này",
      "Hoàng hôn|Ánh trăng|Đại dương|Bạc Hà|Tử đằng|Hổ phách", "Sao biển|Vỏ sò san hô|Giọt nước|Hoa anh đào|Trăng non|Trái tim"
    ],
    "tr": [
      "İnci bileklik|Mücevher kutusu|Kapat|Önceki sayfa|Sonraki sayfa|Sesi kapat|Sesi aç|Birini çıkar|Kapat|Yeni istiridye|Yeniden diz|Atölyeye dön", "İstiridye seç|Kumu sil|İncileri diz|Bir süs seç|Bileklik hazır!|Bilekliğim",
      "İstiridyeye basılı tut ve yukarı it.|Kumda saklı desenli inciyi bulmak için hafifçe ovala.|İncilerin üzerinden istediğin sırayla kaydır veya tek tek dokun.|İki inciyi sürükleyerek yer değiştir. Bir süs seçip bilekliği kapat.|Bilekliği hafifçe çevir, incilerin parıltısını izle.|Bilekliği parmağınla çevir.|Son inciyi dizmek için ona dokun.",
      "İlk bilekliği kapattığında burada göreceksin.|Son {n} bilekliği görmek için dokun.|Kutuya eklendi|Bu oturumda", "Gün batımı|Ay ışığı|Okyanus|Nane|Mor salkım|Kehribar",
      "Deniz yıldızı|Mercan kabuğu|Su damlası|Kiraz çiçeği|Hilal|Kalp"
    ],
    "id": [
      "Gelang Mutiara|Kotak perhiasan|Tutup|Halaman sebelumnya|Halaman berikutnya|Matikan suara|Aktifkan suara|Lepas satu|Kaitkan|Kerang baru|Rangkai lagi|Kembali ke studio", "Pilih kerang|Seka pasir|Rangkai mutiara|Pilih liontin|Gelang jadi!|Gelangku",
      "Tekan kerang dan geser ke atas untuk membukanya.|Gosok perlahan untuk menemukan mutiara bermotif di pasir.|Usap mutiara sesuai urutan yang kamu suka atau ketuk satu per satu.|Seret dua mutiara untuk bertukar tempat. Pilih liontin lalu kaitkan gelang.|Putar gelang perlahan untuk melihat kilau mutiara.|Seret untuk memutar gelangmu.|Tinggal satu mutiara. Ketuk untuk merangkainya.",
      "Gelang pertamamu akan muncul di sini setelah dikaitkan.|Ketuk untuk melihat {n} gelang terbaru.|Masuk kotak perhiasan|Hanya sesi ini",
      "Senja|Cahaya bulan|Lautan|Mint|Wisteria|Ambar", "Bintang laut|Kerang koral|Tetes air|Bunga sakura|Bulan sabit|Hati"
    ],
    "zh-TW": [
      "開蚌串手鍊|首飾盒|關閉|上一頁|下一頁|關閉音效|開啟音效|退一顆|扣好手鍊|再開一隻|重新串|回到工坊", "挑一隻貝殼|拂去細沙|串起珍珠|配個吊墜|手鍊扣好了|我的手鍊", "按住貝殼，向上推開。|來回輕擦，找找藏在沙裡的花紋珠。|按喜歡的順序劃過珍珠，也可以一顆顆點。|拖曳兩顆珠子換位，選好吊墜再合扣。|輕輕撥動手鍊，看看珍珠的光澤。|用手指轉動手鍊。|還有一顆，輕點它就能串好。",
      "扣好第一條手鍊，就能在這裡看到它。|輕點欣賞最近的 {n} 條手鍊。|已收進首飾盒|僅本次有效", "晚霞貝|月白貝|海藍貝|薄荷貝|紫藤貝|琥珀貝", "小海星|珊瑚貝|水滴|櫻花|新月|愛心"
    ],
    "ru": [
      "Жемчужный браслет|Шкатулка|Закрыть|Предыдущая страница|Следующая страница|Выключить звук|Включить звук|Снять бусину|Застегнуть|Новая ракушка|Собрать заново|В мастерскую",
      "Выбери ракушку|Смахни песок|Нанижи жемчуг|Выбери подвеску|Браслет готов!|Мой браслет", "Прижми ракушку и сдвинь створку вверх.|Легонько потри песок, чтобы найти узорную жемчужину.|Веди по жемчужинам в любом порядке или касайся каждой по очереди.|Перетащи жемчужину на другую, чтобы поменять их местами. Выбери подвеску и застегни браслет.|Слегка поверни браслет и полюбуйся блеском жемчуга.|Поверни браслет пальцем.|Осталась одна жемчужина. Коснись её, чтобы закончить.",
      "Застегни первый браслет, и он появится здесь.|Нажми на любой браслет из последних {n}.|Уже в шкатулке|На время сеанса",
      "Закат|Лунный свет|Океан|Мята|Глициния|Янтарь", "Морская звезда|Коралловая ракушка|Капля воды|Цветок сакуры|Полумесяц|Сердце"
    ],
    "it": [
      "Bracciale di perle|Portagioie|Chiudi|Pagina precedente|Pagina successiva|Disattiva audio|Attiva audio|Togli una|Chiudi|Altra conchiglia|Rifai|Torna al laboratorio",
      "Scegli una conchiglia|Spazzola via la sabbia|Infila le perle|Scegli un ciondolo|Bracciale pronto!|Il mio bracciale", "Tieni premuta la conchiglia e spingi in alto per aprirla.|Strofina piano per trovare la perla decorata nella sabbia.|Scorri sulle perle nell’ordine che vuoi o toccale una per volta.|Trascina una perla su un’altra per scambiarle. Scegli il ciondolo e chiudi il bracciale.|Fai girare il bracciale per ammirare i riflessi delle perle.|Trascina per far girare il braccialetto.|Manca una perla. Toccala per infilarla.",
      "Chiudi il tuo primo bracciale e lo vedrai qui.|Tocca per ammirare gli ultimi {n} bracciali.|Nel portagioie|Solo per la sessione",
      "Tramonto|Chiaro di luna|Blu marino|Menta|Glicine|Ambra", "Stella marina|Conchiglia corallo|Goccia d’acqua|Fiore di ciliegio|Falce di luna|Cuore"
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
    "vi": "Hoa men ngọc|Hoa tử đinh hương|Hoa mật vàng|Hoa đêm sao|Hoa đào|Hoa thủy triều",
    "tr": "Seladon çiçeği|Leylak|Altın bal çiçeği|Yıldızlı gece çiçeği|Şeftali çiçeği|Gelgit çiçeği",
    "id": "Bunga seladon|Bunga lilak|Bunga madu emas|Bunga malam berbintang|Bunga persik|Bunga pasang",
    "zh-TW": "青瓷花珠|丁香花珠|金蜜花珠|星夜花珠|桃花珠|潮汐花珠",
    "ru": "Цветок из селадона|Цветок сирени|Медовый цветок|Цветок звёздной ночи|Цветок персика|Цветок прилива",
    "it": "Fiore celadon|Fiore di lillà|Fiore di miele|Fiore stellato|Fiore di pesco|Fiore di marea"
  };
  keys.push('rare3','rare4','rare5','rare6','rare7','rare8');
  const pairText={
  "weave": [
    "双头串",
    "Pair ends",
    "両端から",
    "양끝 꿰기",
    "Deux bouts",
    "Beidseitig",
    "Dos cabos",
    "Duas pontas",
    "Hai đầu",
    "İki uç",
    "Dua ujung",
    "雙頭串",
    "С двух концов",
    "Due capi"
  ],
  "weaving": [
    "每对珠子从两端向中间穿，光圈标出下一颗的位置。",
    "Thread pairs from both ends. The ring shows the next slot.",
    "両端から２粒ずつ中央へ。次の位置は光る輪です。",
    "양끝에서 가운데로 두 알씩 꿰어요. 빛나는 고리가 다음 자리예요.",
    "Enfilez par paires depuis les deux bouts. Le cercle indique la prochaine place.",
    "Fädle paarweise von beiden Enden. Der Ring zeigt den nächsten Platz.",
    "Ensarta pares desde ambos extremos. El aro marca el próximo lugar.",
    "Monte pares das pontas para o meio. O aro mostra o próximo lugar.",
    "Xâu từng cặp từ hai đầu. Vòng sáng chỉ vị trí tiếp theo.",
    "İki uçtan çiftler diz. Halka sıradaki yeri gösterir.",
    "Rangkai berpasangan dari kedua ujung. Lingkaran menandai tempat berikutnya.",
    "每對珠子從兩端向中間穿，光圈標出下一顆的位置。",
    "Нанизывайте парами с двух концов. Кольцо укажет следующее место.",
    "Infila coppie dai due capi. Il cerchio indica il prossimo posto."
  ],
  "pairSwap": [
    "拖一颗可整对换位。依次点两颗只换单珠。",
    "Drag to swap pairs. Tap two beads to swap just those two.",
    "ドラッグで対ごと交換。２粒をタップするとその２粒だけ交換。",
    "끌면 쌍이 바뀌고 두 알을 누르면 둘만 바뀌어요.",
    "Glissez pour échanger des paires. Touchez deux perles pour les échanger seules.",
    "Ziehen tauscht Paare. Tippe zwei Perlen an, um nur diese zu tauschen.",
    "Arrastra para intercambiar pares. Toca dos perlas para cambiar solo esas dos.",
    "Arraste para trocar pares. Toque em duas pérolas para trocar só elas.",
    "Kéo để đổi cả cặp. Chạm hai hạt để đổi riêng hai hạt đó.",
    "Sürükle ve çiftleri değiştir. Yalnız iki inciyi değiştirmek için onlara dokun.",
    "Seret untuk menukar pasangan. Ketuk dua mutiara untuk menukar keduanya saja.",
    "拖一顆可整對換位。依次點兩顆只換單珠。",
    "Тяните, чтобы поменять пары. Нажмите на две жемчужины, чтобы поменять только их.",
    "Trascina per scambiare coppie. Tocca due perle per scambiare solo quelle."
  ]
};
  const entries=Object.entries(words).map(([locale,groups],index)=>{
    const values=[...groups,discoveries[locale]].join('|').split('|');
    const messages=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
    for(const [key,row] of Object.entries(pairText))messages[key]=row[index];
    return [locale,messages];
  });
  BooplandI18n.register('pearl-bracelet',Object.fromEntries(entries));
})();

