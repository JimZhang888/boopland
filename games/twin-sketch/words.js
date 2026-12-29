(() => {
const keys = 'title album zoom hint again next close a b start look closer pan found miss win perfect all gold pair compare'.split(' ');
const lines = {
 'zh-CN': [
 '画里找不同|画册|放大|提示|再玩一次|下一幅|关闭|第一幅画|第二幅画|点出两幅画里的 {n} 处不同|看看虚线圈里|再仔细看看这里|拖动画面，两幅一起移动|还剩 {n} 处|这里一样，再找找|全部找到了！|★ 一次不差！|画册集齐了！|★ 不用提示、没有点错，就能收集金星。|请在另一幅画点同一处|对照找一处，两幅都点一下',
 '面包店|小水手|萝卜园|雪中礼物|拉面屋|林间露营|珊瑚海|乘风去|荷塘|小火车|森林邮局|毛线铺|空中信使|观星夜|野餐|泡泡浴|小画室|月球漫步'],
 en: [
 'Spot the Difference|Album|Zoom|Hint|Remix|Next|Close|First picture|Second picture|Tap the {n} differences in either picture|Look inside the dashed ring|Look a little closer here|Drag to move both pictures|{n} left|Same here! Try another spot|Found them all!|★ Perfect round!|Album complete!|★ Find them all without hints or mistakes to earn a gold star.|Tap the same spot in the other picture|Compare and tap a difference in both',
 'Bakery|Little sailor|Carrots|Snow day|Ramen bar|Campfire|Coral reef|Balloon ride|Lily pond|Local train|Forest post|Yarn shop|Air mail|Stargazing|Picnic|Bath time|Art studio|Moonwalk'],
 ja: [
 '絵のまちがい探し|画集|拡大|ヒント|もう一度|次の絵|閉じる|1枚目の絵|2枚目の絵|違うところを {n} か所タップ|点線の中を見てね|ここをよく見てね|ドラッグで両方の絵を動かそう|あと {n} か所|ここは同じだよ|全部見つけた！|★ ミスなし！|全作品クリア！|★ ヒントなしで一度も間違えずにクリアすると金の星！|もう一枚の同じ場所をタップ|両方の絵で同じ違いをタップ',
 'パン屋さん|小さな船乗り|にんじん畑|雪の贈り物|ラーメン屋|キャンプ|サンゴの海|気球の旅|ハスの池|汽車|森の郵便局|毛糸屋さん|航空便|星空観察|ピクニック|泡のお風呂|アトリエ|月面散歩'],
 ko: [
 '그림 속 다른 곳 찾기|그림책|확대|힌트|다시 하기|다음 그림|닫기|첫 번째 그림|두 번째 그림|두 그림에서 다른 곳 {n}개를 누르세요|점선 안을 살펴보세요|여기를 자세히 보세요|드래그하면 두 그림이 함께 움직여요|{n}개 남았어요|여기는 같아요|다 찾았어요!|★ 완벽해요!|그림책 완성!|★ 힌트 없이 한 번도 틀리지 않으면 금별을 받아요.|다른 그림의 같은 곳을 눌러요|차이 한 곳을 양쪽에서 눌러요',
 '빵집|꼬마 선원|당근밭|눈 속의 선물|라멘 가게|캠핑|산호초|열기구|연못|꼬마 기차|숲속 우체국|털실 가게|항공 우편|별 관찰|소풍|거품 목욕|화실|달 산책'],
 fr: [
 'Jeu des différences|Album|Zoom|Indice|Rejouer|Suite|Fermer|Premier dessin|Deuxième dessin|Touche les {n} différences sur un dessin|Regarde dans le cercle en pointillés|Regarde bien ici|Fais glisser les deux dessins ensemble|Encore {n} à trouver|Ici, tout est pareil|Tout trouvé !|★ Sans faute !|Album terminé !|★ Trouve tout sans indice ni erreur pour gagner une étoile dorée.|Touche le même point sur l’autre image|Touche une différence sur les deux images',
 'Boulangerie|Petit marin|Carottes|Jour de neige|Ramen|Camping|Coraux|En ballon|Étang|Petit train|La poste|Laine|Par avion|Nuit étoilée|Pique-nique|Bain moussant|Atelier|Sur la Lune'],
 de: [
 'Finde die Unterschiede|Album|Zoom|Tipp|Nochmal|Weiter|Schließen|Erstes Bild|Zweites Bild|Tippe auf die {n} Unterschiede|Schau in den gestrichelten Kreis|Schau hier genauer hin|Ziehe, um beide Bilder zu bewegen|Noch {n} zu finden|Hier ist alles gleich|Alle gefunden!|★ Fehlerfrei!|Album komplett!|★ Finde alles ohne Tipps und Fehler für einen goldenen Stern.|Gleiche Stelle im anderen Bild antippen|Einen Unterschied in beiden Bildern antippen',
 'Bäckerei|Matrose|Möhrenbeet|Schneetag|Ramen|Zeltlager|Korallenriff|Ballonfahrt|Seerosenteich|Bimmelbahn|Waldpost|Wollgeschäft|Luftpost|Sternennacht|Picknick|Schaumbad|Atelier|Mondspaziergang'],
 es: [
 'Busca las diferencias|Álbum|Ampliar|Pista|Repetir|Siguiente|Cerrar|Primer dibujo|Segundo dibujo|Toca las {n} diferencias en cualquiera de los dibujos|Mira dentro del círculo punteado|Fíjate bien aquí|Arrastra para mover ambos dibujos|Por encontrar: {n}|Aquí son iguales|¡Las encontraste todas!|★ ¡Sin fallos!|¡Álbum completo!|★ Encuéntralas todas sin pistas ni errores para ganar una estrella dorada.|Toca el mismo punto en la otra imagen|Marca una diferencia en ambas imágenes',
 'Panadería|Marinero|Zanahorias|Día de nieve|Ramen|Acampada|Arrecife|En globo|Estanque|Tren|Correos|Lanas|Correo aéreo|Estrellas|Pícnic|Baño de espuma|Taller|En la Luna'],
 'pt-BR': [
 'Jogo das diferenças|Álbum|Ampliar|Dica|Jogar de novo|Próxima|Fechar|Primeira cena|Segunda cena|Toque nas {n} diferenças em qualquer cena|Olhe dentro do círculo pontilhado|Olhe bem aqui|Arraste para mover as duas cenas|Falta encontrar: {n}|Aqui é igual|Você encontrou tudo!|★ Sem erros!|Álbum completo!|★ Encontre tudo sem dicas nem erros para ganhar uma estrela dourada.|Toque no mesmo ponto na outra imagem|Marque uma diferença nas duas imagens',
 'Padaria|Marinheiro|Cenouras|Dia de neve|Lámen|Acampamento|Recife|Balão|Lagoa|Trenzinho|Correio|Novelos|Correio aéreo|Estrelas|Piquenique|Banho|Ateliê|Na Lua'],
 "vi": [
    "Tìm điểm khác|Bộ sưu tập|Phóng to|Gợi ý|Chơi lại|Tranh sau|Đóng|Tranh thứ nhất|Tranh thứ hai|Chạm vào {n} điểm khác nhau giữa hai tranh|Nhìn trong vòng nét đứt|Nhìn kỹ hơn chỗ này|Kéo để di chuyển cả hai tranh|Còn {n} điểm|Chỗ này giống nhau. Thử chỗ khác|Đã tìm thấy hết!|★ Không sai lần nào!|Đã đủ bộ tranh!|★ Tìm hết mà không dùng gợi ý và không chạm sai để nhận sao vàng.|Chạm đúng chỗ đó ở tranh kia|Tìm một điểm khác nhau rồi chạm đúng chỗ ấy ở cả hai tranh",
    "Tiệm bánh|Thủy thủ nhí|Vườn cà rốt|Quà trong tuyết|Quán mì ramen|Cắm trại trong rừng|Rạn san hô|Khinh khí cầu|Ao sen|Tàu hỏa nhỏ|Bưu điện rừng|Tiệm len|Thư trên không|Đêm ngắm sao|Dã ngoại|Tắm bọt|Xưởng vẽ nhỏ|Dạo trên Mặt Trăng"
  ],
 "tr": [
    "Farkları bul|Albüm|Yakınlaştır|İpucu|Tekrar oyna|Sonraki|Kapat|İlk resim|İkinci resim|İki resim arasındaki {n} farkı bul|Kesik çizgili çembere bak|Buraya daha yakından bak|İki resmi birlikte taşımak için sürükle|Kalan fark {n}|Burası aynı. Başka bir yer dene|Tümünü buldun!|★ Hatasız tur!|Albüm tamam!|★ Altın yıldız için ipucu kullanmadan ve hata yapmadan tüm farkları bul.|Diğer resimde aynı yere dokun|Bir fark bul ve iki resimde de ona dokun",
    "Fırın|Küçük denizci|Havuç bahçesi|Karda hediye|Ramen dükkânı|Ormanda kamp|Mercan resifi|Balon gezisi|Nilüfer göleti|Küçük tren|Orman postanesi|Yün dükkânı|Hava postası|Yıldızlı gece|Piknik|Köpük banyosu|Resim atölyesi|Ay yürüyüşü"
  ],
 "id": [
    "Cari Perbedaan|Album|Perbesar|Petunjuk|Main lagi|Berikutnya|Tutup|Gambar pertama|Gambar kedua|Ketuk {n} perbedaan di antara kedua gambar|Lihat di dalam lingkaran putus-putus|Perhatikan bagian ini lebih dekat|Seret untuk menggeser kedua gambar|Tersisa {n}|Bagian ini sama. Coba tempat lain|Semua ditemukan!|★ Tanpa kesalahan!|Album lengkap!|★ Temukan semua tanpa petunjuk atau salah ketuk untuk mendapat bintang emas.|Ketuk posisi yang sama di gambar satunya|Cari satu perbedaan, lalu ketuk letaknya di kedua gambar",
    "Toko roti|Pelaut kecil|Kebun wortel|Hadiah di salju|Kedai ramen|Kemah di hutan|Terumbu karang|Naik balon|Kolam teratai|Kereta kecil|Kantor pos hutan|Toko benang|Surat udara|Malam berbintang|Piknik|Mandi busa|Studio lukis|Berjalan di bulan"
  ],
 "zh-TW": ["畫裡找不同|畫冊|放大|提示|再玩一次|下一幅|關閉|第一幅畫|第二幅畫|點出兩幅畫裡的 {n} 處不同|看看虛線圈裡|再仔細看看這裡|拖曳畫面，兩幅一起移動|還剩 {n} 處|這裡一樣，再找找|全部找到了！|★ 一次不差！|畫冊集齊了！|★ 不用提示、沒有點錯，就能收集金星。|請在另一幅畫點同一處|對照找一處，兩幅都點一下","麵包店|小水手|蘿蔔園|雪中禮物|拉麵屋|林間露營|珊瑚海|乘風去|荷塘|小火車|森林郵局|毛線鋪|空中信使|觀星夜|野餐|泡泡浴|小畫室|月球漫步"],
 "ru": [
    "Найди отличия|Альбом|Увеличить|Подсказка|Ещё раз|Дальше|Закрыть|Первая картинка|Вторая картинка|Найдите все отличия между картинками · {n}|Загляните в пунктирный круг|Посмотрите внимательнее сюда|Тяните, чтобы сдвинуть обе картинки|Осталось {n}|Здесь одинаково. Попробуйте другое место|Всё найдено!|★ Без ошибок!|Альбом собран!|★ Найдите всё без подсказок и ошибок, чтобы получить золотую звезду.|Нажмите там же на другой картинке|Найдите отличие и отметьте его на обеих картинках",
    "Пекарня|Юный моряк|Морковная грядка|Подарок в снегу|Лапшичная|Лесной лагерь|Коралловый риф|На воздушном шаре|Пруд с кувшинками|Паровозик|Лесная почта|Лавка пряжи|Авиапочта|Звёздная ночь|Пикник|Ванна с пеной|Мастерская|Прогулка по Луне"
  ],
 "it": [
    "Trova le differenze|Album|Ingrandisci|Aiuto|Rigioca|Avanti|Chiudi|Prima immagine|Seconda immagine|Tocca le {n} differenze tra le due immagini|Guarda nel cerchio tratteggiato|Guarda meglio qui|Trascina per spostare entrambe le immagini|Da trovare · {n}|Qui è uguale. Prova altrove|Trovate tutte!|★ Nessun errore!|Album completo!|★ Trova tutto senza aiuti né errori per ottenere una stella dorata.|Tocca lo stesso punto nell’altra immagine|Trova una differenza e toccala su entrambe le immagini",
    "Panetteria|Piccolo marinaio|Orto di carote|Doni nella neve|Locale di ramen|Campeggio nel bosco|Barriera corallina|In mongolfiera|Stagno di ninfee|Trenino|Posta nel bosco|Negozio di filati|Posta aerea|Notte stellata|Picnic|Bagno di schiuma|Atelier|Passi sulla Luna"
  ]
};
const messages={};
for(const [lang,[words,names]] of Object.entries(lines)){
 const list=words.split('|');
 messages[lang]=Object.fromEntries(keys.map((key,i)=>[key,list[i]]));
 names.split('|').forEach((name,i)=>messages[lang]['s'+i]=name);
}
const extras={
 'zh-CN':'山坡风车|修钟铺|花灯夜渡|化石小队',en:'Hillside mill|Clock repair|Lantern ferry|Fossil hunt',
 ja:'丘の風車|時計修理店|灯籠の渡し船|化石探し',ko:'언덕 풍차|시계 수리점|등불 나룻배|화석 탐사',
 fr:'Moulin des collines|Horlogerie|Barque aux lanternes|Chasse aux fossiles',de:'Hügelmühle|Uhrmacherei|Laternenfähre|Fossiliensuche',
 es:'El molino|Relojería|Barca de faroles|Busca fósiles','pt-BR':'Moinho na colina|Relojoaria|Barco das lanternas|Caça aos fósseis',
 vi:'Cối xay trên đồi|Tiệm sửa đồng hồ|Thuyền hoa đăng|Tìm hóa thạch',tr:'Yel değirmeni|Saatçi|Fenerli kayık|Fosil avı',
 id:'Kincir di bukit|Bengkel jam|Perahu lampion|Berburu fosil','zh-TW':'山坡風車|修鐘鋪|花燈夜渡|化石小隊',
 ru:'Мельница на холме|Часовщик|Лодка с фонарями|Раскопки',it:'Mulino sul colle|Orologeria|Barca delle lanterne|Caccia ai fossili'
};
for(const [lang,names] of Object.entries(extras))names.split('|').forEach((name,i)=>messages[lang]['s'+(18+i)]=name);
BooplandI18n.register('twin',messages);
})();
