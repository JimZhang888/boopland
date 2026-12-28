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
    "Tìm điểm khác|Bộ sưu tập|Phóng to|Gợi ý|Đổi bộ|Tiếp|Đóng|Bức ảnh đầu tiên|Bức ảnh thứ hai|Nhấn vào {n} sự khác biệt trong bất kỳ hình ảnh nào|Nhìn vào trong vòng tay bị vỡ|Nhìn gần đây một chút|Kéo để di chuyển cả hai hình ảnh|Còn {n}|Tôi cũng vậy! Thử chỗ khác đi|Tìm được hết rồi!|★ Vòng hoàn hảo!|Album hoàn tất!|★ Tìm thấy tất cả chúng mà không có gợi ý hoặc lỗi để kiếm được một ngôi sao vàng.|Nhấn vào cùng một điểm trong bức ảnh khác|So sánh và nhấn vào sự khác biệt giữa hai",
    "Bánh mì|Thủy thủ nhỏ|Cà rốt|Ngày tuyết rơi|Thanh Ramen|Lửa trại|Rạn san hô|Đi khí cầu|Hồng Kông|Tàu điện ngầm địa phương|Thư rừng|Cửa hàng sợi tơ|Hàng không|Ngắm sao|Ăn trưa|Đến giờ tắm rồi|Phòng vẽ|Đi bộ trên mặt trăng"
  ],
 "tr": [
    "Farkları bul|Albüm|Yakınlaştır|İpucu|Karıştır|İleri|Kapat|İlk resim|İkinci resim|Her iki resimde de {n} farklılığı bul|Yüzüklerin içine bak|Biraz daha yakından bak|Her iki resimde de hareket etmek için çek|{n} kalıyor|Ben de öyle! Başka bir yere git|Hepsini buldum!|Mükemmel tur!|Albüm tamamlandı!|★ Altın yıldız kazanmak için ipuçları veya hatalar olmadan hepsini bul.|Diğer resimdeki aynı noktaya dokun|Karşılaştır ve ikisinin arasındaki farkı bul",
    "Fırıncı|Küçük denizci|Havuç|Karlı bir gün|Evet, evet|Kamp ateşi|Mercan Resifi|Balon yolculuğu|Lily göl|Yerel tren|Orman posta|İpek dükkanı|Hava posta|Yıldızları izle|Piknik|Banyo zamanı|Sanat stüdyosu|Ay yürüyüşü"
  ],
 "id": [
    "Cari Perbedaan|Album|Perbesar|Tips|Acak lagi|Lanjut|Tutup|Gambar pertama|Gambar kedua|Tekan {n} perbedaan di salah satu gambar|Lihat di dalam cincin yang terpotong|Lihat lebih dekat di sini|Seret untuk memindahkan kedua gambar|{n} tersisa|Sama di sini! Coba tempat lain|Temukan mereka semua!|Ya, benar.|Album selesai!|★ Temukan mereka semua tanpa petunjuk atau kesalahan untuk mendapatkan bintang emas.|Tekan titik yang sama di gambar lain|Bandingkan dan tap perbedaan di keduanya",
    "Bakery|Pelaut kecil|Lobak|Hari salju|Rumah makan|Api Kamp|Terumbu karang|Perjalanan balon|Holetown|Kereta lokal|Pos hutan|Toko Yarn|Surat udara|Melihat bintang|Piknik|Waktu mandi|Studio seni|Moonwalk"
  ],
 "zh-TW": ["畫裡找不同|畫冊|放大|提示|再玩一次|下一幅|關閉|第一幅畫|第二幅畫|點出兩幅畫裡的 {n} 處不同|看看虛線圈裡|再仔細看看這裡|拖曳畫面，兩幅一起移動|還剩 {n} 處|這裡一樣，再找找|全部找到了！|★ 一次不差！|畫冊集齊了！|★ 不用提示、沒有點錯，就能收集金星。|請在另一幅畫點同一處|對照找一處，兩幅都點一下","麵包店|小水手|蘿蔔園|雪中禮物|拉麵屋|林間露營|珊瑚海|乘風去|荷塘|小火車|森林郵局|毛線鋪|空中信使|觀星夜|野餐|泡泡浴|小畫室|月球漫步"],
 "ru": [
    "Найди отличия|Альбом|Увеличить|Совет|Новый набор|Далее|Закрыть|Первая картина|Вторая картина|Нажмите {n} различия в любом изображении|Посмотри внутрь пропущенного кольца|Посмотрите немного ближе|Перетащите, чтобы переместить обе картинки|{n} оставшихся|И здесь тоже! Попробуйте другое место|Нашел их всех!|★ Идеальный круг!|Альбом готов!|★ Найти их всех без подсказок или ошибок, чтобы заработать золотую звезду.|Нажмите на то же место в другой картине|Сравнить и нажмите разницу в обоих",
    "Пекарня|Морячок|Морковь|Снежный день|Рамэн-бар|Лагерный костёр|Коралловый риф|Полёт на воздушном шаре|Лилия пруд|Местный поезд|Лесная должность|Магазин пряжи|Авиапочта|Звёздные смотры|Пикник|Время ванны|Художественная студия|Лунная ходьба"
  ],
 "it": [
    "Trova le differenze|Album|Ingrandisci|Aiuto|Cambia set|Avanti|Chiudi|La prima foto|Seconda foto|Toccare le {n} differenze in entrambe le immagini|Guarda dentro l'anello tratteggiato|Guarda un po' più da vicino qui|Trascinare per spostare entrambe le immagini|{n} a sinistra|Anche qui! Prova un altro posto|Li ho trovati tutti!|★ perfetto round!|Album completo!|★ Trova tutti senza suggerimenti o errori per guadagnare una stella d'oro.|Toccare lo stesso punto nell'altra immagine|Confronta e toccare una differenza in entrambi",
    "Il panificio|Piccolo marinaio|Carote|Giornata di neve|Il Ramen bar|Fuoco da campo|Barriera corallina|Giro in mongolfiera|Laghi di fiume|Treno locale|Posta forestale|Negozio di filati|Posta aerea|Notte delle stelle|Picnic|Tempo di bagno|Studio d'arte|Passeggiata sulla Luna"
  ]
};
const messages={};
for(const [lang,[words,names]] of Object.entries(lines)){
 const list=words.split('|');
 messages[lang]=Object.fromEntries(keys.map((key,i)=>[key,list[i]]));
 names.split('|').forEach((name,i)=>messages[lang]['s'+i]=name);
}
BooplandI18n.register('twin',messages);
})();
