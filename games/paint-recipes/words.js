(() => {
  const keys='title album help target mix hint undo clear apply free task close save again next done all red yellow blue white black start first ready exact full less add paint draw blank back reset filled drops grade review saved error size erase color info practice rinse tips create'.split(' ');
  const words={
    'zh-CN':[
      '调色小画室','画册','玩法','样本','调色盘','提示','撤一滴','洗盘','上色','自由创作','配色挑战','关闭','保存图片','重画','下一幅','画好啦！','九幅画都完成啦！',
      '红','黄','蓝','白','墨','点颜料管，调到 94%','各一滴，黄 + 蓝','可以上色了','完全吻合！','满了，撤一滴试试','撤掉最后一滴','加一滴{c}',
      '填色','画笔','白纸','继续','清空画纸','已上色','{n} 滴','最佳','欣赏','已保存','无法保存进度','笔宽','撤一笔','先挤一滴颜料',
      '点颜料管挤一滴。蓝和黄变绿，红和蓝变紫。白色提亮，墨色压暗。比例一样，颜色就一样。',
      '跟练完成','洗盘再试可得星','94% 可上色。跟练记 ✓，独立调到 100% 得 ★。关掉提示，洗盘后再试。最多 12 滴，点色块可换目标。',
      '自由创作时，点画里的区域或下方色块填色。切到画笔就能直接画。每幅画自动保留一份创作，点画册可以换纸。'
    ],
    en:[
      'Little Paint Studio','Album','How to play','Sample','Your mix','Hint','Undo','Rinse','Paint','Free paint','Challenges','Close','Save image','Replay','Next picture','Beautiful!','All nine complete!',
      'Red','Yellow','Blue','White','Ink','Tap tubes to reach 94%','One each · yellow + blue','Ready to paint','Perfect match!','Full · undo a drop','Undo the last drop','Add 1 × {c}',
      'Fill','Brush','Blank','Resume','Clear page','Painted','{n} drops','Best','View','Saved','Progress could not be saved','Brush size','Undo stroke','Add a drop first',
      'Tap a tube for one drop. Blue and yellow make green. Red and blue make purple. White lightens, ink darkens. Equal ratios give the same color.',
      'Practice complete','Rinse to try for ★','Paint at 94%. Guided mixes earn ✓. Match 100% on your own for ★. Turn hints off and rinse to retry. Up to 12 drops. Tap a swatch to switch.',
      'In free paint, tap an area or a swatch to fill it. Switch to the brush to draw. One design per picture is saved automatically. Change pages in the album.'
    ],
    ja:[
      '小さなアトリエ','画集','遊び方','お手本','パレット','ヒント','1滴戻す','洗う','塗る','自由に描く','色合わせ','閉じる','画像を保存','もう一度','次の絵','できあがり！','全9枚完成！',
      '赤','黄','青','白','墨','絵の具を押して94%へ','黄と青を1滴ずつ','塗ってみよう','ぴったり！','満杯です。1滴戻そう','最後の1滴を戻そう','{c}を1滴足そう',
      '塗りつぶし','筆','白紙','続ける','紙をリセット','塗りました','{n}滴','ベスト','見る','保存済み','進行を保存できません','筆の太さ','一筆戻す','まずは1滴',
      'チューブを押すと1滴出ます。青と黄で緑、赤と青で紫。白で明るく、墨で暗くなります。割合が同じなら同じ色になります。',
      '練習完了','洗って★に挑戦','94%で塗れます。練習は✓、自力で100%なら★。ヒントを切り、洗って再挑戦。最大12滴。色で目標を変更。',
      '自由に描くときは絵の中や下の色を押して塗ります。筆に切り替えて描くこともできます。絵ごとに1つ自動保存します。画集で紙を選べます。'
    ],
    ko:[
      '작은 물감 공방','화집','놀이 방법','견본','팔레트','힌트','되돌리기','씻기','칠하기','자유 그리기','색 맞추기','닫기','그림 저장','다시 하기','다음 그림','완성했어요!','아홉 장 모두 완성!',
      '빨강','노랑','파랑','하양','먹색','물감을 눌러 94%를 맞춰요','노랑과 파랑 한 방울씩','이제 칠해요','완벽해요!','가득 찼어요. 한 방울 취소','마지막 한 방울 취소','{c} 한 방울 추가',
      '채우기','붓','빈 종이','계속','종이 비우기','칠했어요','{n}방울','최고','감상','저장됨','진행 상황을 저장할 수 없어요','붓 굵기','한 획 취소','먼저 한 방울 짜세요',
      '튜브를 누르면 한 방울씩 나와요. 파랑과 노랑은 초록, 빨강과 파랑은 보라가 돼요. 하양은 밝게, 먹색은 어둡게 해요. 비율이 같으면 색도 같아요.',
      '연습 완료','씻고 ★ 도전','94%부터 칠해요. 연습은 ✓, 혼자 100%를 맞추면 ★. 힌트를 끄고 씻어 다시 해요. 최대 12방울. 색을 눌러 바꿔요.',
      '자유 그리기에서 그림 안이나 아래 색을 눌러 칠해요. 붓으로 바꿔 직접 그릴 수도 있어요. 그림마다 작품 하나가 자동 저장돼요. 화집에서 종이를 바꿔요.'
    ],
    fr:[
      'Petit atelier','Album','Règles','Modèle','Mélange','Indice','Annuler','Rincer','Peindre','Peinture libre','Défis','Fermer','Enregistrer','Rejouer','Tableau suivant','Bravo !','Les 9 sont finis !',
      'Rouge','Jaune','Bleu','Blanc','Encre','Vise 94 % avec les tubes','1 de chaque · jaune + bleu','Tu peux peindre','Parfait !','Plein · retire une goutte','Annule la dernière goutte','Ajoute 1 × {c}',
      'Remplir','Pinceau','Page vierge','Reprendre','Effacer la page','Peint','{n} gouttes','Record','Voir','Enregistré','Sauvegarde impossible','Taille du pinceau','Annuler le trait','Ajoute une goutte',
      'Appuie sur un tube pour une goutte. Bleu et jaune donnent du vert, rouge et bleu du violet. Le blanc éclaircit et l’encre fonce. Mêmes proportions, même couleur.',
      'Exercice terminé','Rince pour viser ★','Peins dès 94 %. Avec aide ✓, à 100 % sans aide ★. Coupe les indices et rince pour réessayer. 12 gouttes maximum. Touche une couleur pour changer.',
      'En peinture libre, touche une zone ou une pastille pour la remplir. Dessine avec le pinceau. Une création par tableau est enregistrée automatiquement. Change de page dans l’album.'
    ],
    de:[
      'Kleines Atelier','Album','Spielhilfe','Vorlage','Mischung','Tipp','Zurück','Spülen','Malen','Frei malen','Aufgaben','Schließen','Bild speichern','Nochmal','Nächstes Bild','Geschafft!','Alle neun fertig!',
      'Rot','Gelb','Blau','Weiß','Tusche','Tippe auf Tuben für 94 %','Je 1 × Gelb und Blau','Jetzt malen','Perfekt!','Voll · Tropfen entfernen','Letzten Tropfen entfernen','Dazu 1 × {c}',
      'Füllen','Pinsel','Leeres Blatt','Weiter','Blatt leeren','Gemalt','{n} Tropfen','Rekord','Ansehen','Gespeichert','Speichern fehlgeschlagen','Pinselgröße','Strich zurück','Erst Farbe wählen',
      'Pro Tipp auf eine Tube kommt ein Tropfen. Blau und Gelb ergeben Grün, Rot und Blau ergeben Violett. Weiß hellt auf, Tusche dunkelt ab. Das Mischverhältnis bestimmt die Farbe.',
      'Übung fertig','Spülen für ★','Ab 94 % malen. Mit Tipp ✓, allein bei 100 % ★. Tipps aus und ausspülen zum Neustart. Bis zu 12 Tropfen. Farbprobe zum Wechseln antippen.',
      'Beim freien Malen füllst du Bereiche per Tipp ins Bild oder auf ein Farbfeld. Mit dem Pinsel zeichnest du. Pro Bild wird ein Entwurf automatisch gespeichert. Wechsle das Blatt im Album.'
    ],
    es:[
      'Mi taller de color','Álbum','Cómo jugar','Modelo','Mezcla','Pista','Deshacer','Lavar','Pintar','Pintura libre','Retos','Cerrar','Guardar imagen','Repetir','Siguiente','¡Qué bonito!','¡Los nueve listos!',
      'Rojo','Amarillo','Azul','Blanco','Tinta','Toca tubos hasta el 94 %','Una de cada · amarillo + azul','Ya puedes pintar','¡Perfecto!','Lleno · quita una gota','Quita la última gota','Añade 1 × {c}',
      'Rellenar','Pincel','En blanco','Seguir','Borrar hoja','Pintado','{n} gotas','Récord','Ver','Guardado','No se pudo guardar','Grosor','Deshacer trazo','Añade una gota',
      'Toca un tubo para añadir una gota. Azul y amarillo dan verde. Rojo y azul dan morado. El blanco aclara y la tinta oscurece. La proporción determina el color.',
      'Práctica lista','Enjuaga para ★','Pinta al 94 %. Con ayuda ✓, al 100 % sin ayuda ★. Desactiva las pistas y enjuaga para repetir. Hasta 12 gotas. Toca una muestra para cambiar.',
      'En pintura libre toca una zona o una muestra para rellenar. Usa el pincel para dibujar. Se guarda una obra por dibujo automáticamente. Cambia de hoja en el álbum.'
    ],
    'pt-BR':[
      'Ateliê de cores','Álbum','Como jogar','Amostra','Mistura','Dica','Desfazer','Lavar','Pintar','Pintura livre','Desafios','Fechar','Salvar imagem','Repetir','Próximo','Que lindo!','Nove telas prontas!',
      'Vermelho','Amarelo','Azul','Branco','Tinta','Toque nos tubos até 94%','Uma de cada · amarelo + azul','Já pode pintar','Perfeito!','Cheio · tire uma gota','Desfaça a última gota','Adicione 1 × {c}',
      'Preencher','Pincel','Em branco','Continuar','Limpar folha','Pintado','{n} gotas','Recorde','Ver','Salvo','Não foi possível salvar','Espessura','Desfazer traço','Adicione uma gota',
      'Toque no tubo para uma gota. Azul e amarelo dão verde. Vermelho e azul dão roxo. Branco clareia e tinta escurece. A mesma proporção dá a mesma cor.',
      'Treino concluído','Lave para tentar ★','Pinte a partir de 94%. Com dica ✓, com 100% sem dica ★. Desative as dicas e lave para tentar de novo. Até 12 gotas. Toque na amostra para trocar.',
      'Na pintura livre, toque em uma área ou amostra para preencher. Use o pincel para desenhar. Uma obra por desenho é salva automaticamente. Troque de folha no álbum.'
    ],
    "vi": [
      "Xưởng pha màu", "Bộ sưu tập", "Cách chơi", "Mẫu", "Tập hợp của anh", "Gợi ý", "Hoàn tác", "Rửa sạch", "Sơn", "Sơn miễn phí", "Thách thức", "Đóng", "Lưu ảnh",
      "Xem lại", "Bức ảnh kế tiếp", "Đẹp quá!", "Tất cả chín người!", "Đỏ", "Vàng", "Xanh dương", "Trắng", "Mực", "Đầu ống lên tới 94%", "Mỗi người một cái · Vàng + xanh",
      "Sẵn sàng sơn", "Trùng hợp hoàn hảo!", "Toàn bộ · không làm lại", "Hủy bỏ giọt cuối cùng", "Thêm 1 x {c}", "Fill", "Chổi", "Trống", "Tiếp tục", "Xoá trang",
      "Sơn", "{n} giọt", "Kỷ lục", "Xem", "Đã lưu", "Không thể lưu tiến trình", "Cỡ chổi", "Hủy vạch", "Đầu tiên thêm một giọt", "Đánh một ống để uống một giọt. Xanh và vàng tạo thành xanh lá. Đỏ và xanh tạo thành màu tím. Trắng sáng hơn, mực tối hơn. Tỷ lệ bằng nhau cho cùng một màu.",
      "Luyện tập xong rồi", "Rửa sạch để thử ★", "Sơn 94%. Các hỗn hợp hướng dẫn nhận được ✓. Cùng 100% với ★. Tắt gợi ý và rửa lại để thử lại. Tới 12 giọt. Nhấn vào một mẫu để chuyển đổi.",
      "Trong sơn tự do, nhấn vào một khu vực hoặc một mẫu để lấp nó. Chuyển sang cọ để vẽ. Một thiết kế cho mỗi hình ảnh được tự động lưu. Thay trang trong album."
    ],
    "tr": [
      "Renk atölyesi", "Albüm", "Nasıl oynanır", "Örnek", "Senin karışımın", "İpucu", "Geri al", "Yıkama", "Boya", "Özgür boya", "Zorluklar", "Kapat", "Resim Kaydet",
      "İzle", "Sonraki resim", "Güzel!", "Dokuz tane tamam!", "Kırmızı", "Sarı", "Mavi", "Beyaz", "Mürekkep", "%94'e ulaşacak", "Her biri birer tane · sarı + mavi",
      "Boyamaya hazır", "Mükemmel eşleşme!", "Tam · bir düşüşü geri al", "Son damlayı geri al", "1 x {c} ekle", "Başlat", "Broşür", "Boş", "Devam et", "Sayfayı temizle",
      "Boyanmış", "{n} damla", "Rekor", "Gör", "Kaydedildi", "İlerleme kaydedilemedi", "Broşür büyüklüğü", "Çekimleri geri al", "Önce bir damla ekle", "Bir damla için tüpünü sık. Mavi ve sarı yeşil yapıyor. Kırmızı ve mavi mor yapıyor. Beyaz aydınlatır, mürekkep koyulaştırır. Eşit oranlar aynı renk verir.",
      "Pratik bitti", "Denemek için yıkayın", "Boya %94'e geldi. Guided mixtures kazanır ✓. 100% kendi başına ★ için eşleşir. İpuçları kapatın ve tekrar denemek için yıkayın. 12 damla kadar. Değiştirmek için bir örnekte dokun.",
      "Özgür boya'da, bir alanı veya örnekleri doldurmak için dokun. Çizmek için fırçayı değiştir. Her resim için bir tasarım otomatik olarak kaydediliyor. Albümdeki sayfaları değiştir."
    ],
    "id": [
      "Studio Warna", "Album", "Cara bermain", "Contoh", "Mix-mu", "Tips", "Urung", "Bersihkan", "Cat", "Warna bebas", "Tantangan", "Tutup", "Simpan gambar", "Putar",
      "Gambar berikutnya", "Cantik!", "Semua sembilan lengkap!", "Merah", "Kuning", "Biru", "Putih", "Tinta", "Tap tubes untuk mencapai 94%", "Satu per satu · kuning + biru",
      "Siap untuk melukis", "Pertandingan sempurna!", "Penuh · batalkan drop", "Batalkan drop terakhir", "Tambahkan 1 x {c}", "Penggantian", "Berus", "Kosong",
      "Lanjutkan", "Kosongkan halaman", "Dilukis", "{n} drop", "Terbaik", "Lihat", "Tersimpan", "Progres tidak dapat disimpan", "Ukuran brush", "Batalkan stroke",
      "Tambahkan drop pertama", "Ketuk tabung untuk satu tetes. Biru dan kuning membuat hijau. Merah dan biru membuat ungu. Putih terang, tinta gelap. Rasio yang sama memberikan warna yang sama.",
      "Latihan selesai", "Rinse untuk mencoba ★", "Warna pada 94%. Mirip dengan IPA . Match 100% sendiri untuk ★. Matikan petunjuk dan bilas untuk mencoba lagi. Hingga 12 tetes. Tap sampel untuk beralih.",
      "Dalam cat bebas, tekan area atau sampel untuk mengisi. Ganti ke kuas untuk menggambar. Satu desain per gambar disimpan secara otomatis. Ubah halaman dalam album."
    ],
    "zh-TW": [
      "調色小畫室", "畫冊", "玩法", "樣本", "調色盤", "提示", "撤一滴", "洗盤", "上色", "自由創作", "配色挑戰", "關閉", "儲存圖片", "重畫", "下一幅", "畫好啦！", "九幅畫都完成啦！", "紅", "黃", "藍", "白", "墨", "點顏料管，調到 94%", "各一滴，黃 + 藍",
      "可以上色了", "完全吻合！", "滿了，撤一滴試試", "撤掉最後一滴", "加一滴{c}", "填色", "畫筆", "白紙", "繼續", "清空畫紙", "已上色", "{n} 滴", "最佳", "欣賞", "已儲存", "無法儲存進度", "筆寬", "撤一筆", "先擠一滴顏料", "點顏料管擠一滴。藍和黃變綠，紅和藍變紫。白色提亮，墨色壓暗。比例一樣，顏色就一樣。",
      "跟練完成", "洗盤再試可得星", "94% 可上色。跟練記 ✓，獨立調到 100% 得 ★。關掉提示，洗盤後再試。最多 12 滴，點色塊可換目標。", "自由創作時，點畫裡的區域或下方色塊填色。切到畫筆就能直接畫。每幅畫自動保留一份創作，點畫冊可以換紙。"
    ],
    "ru": [
      "Смешай краски", "Альбом", "Как играть", "Образец", "Ваш микс", "Совет", "Отмена", "Промывка", "Краска", "Свободная краска", "Проблемы", "Закрыть", "Сохранить изображение",
      "Повтор", "Следующее изображение", "Красиво!", "Все девять полны!", "Красный", "Желтый", "Синий", "Белый", "Чернила", "Насосные трубы достигают 94%", "По одному · желтый + синий",
      "Готов к окраске", "Идеальное сочетание!", "Полный · отменить падение", "Отменить последнюю каплю", "Добавить 1 × {c}", "Заполнить", "Кисть", "Пусто",
      "Продолжить", "Очистить страницу", "Покраска", "{n} капли", "Рекорд", "Смотреть", "Сохранено", "Прогресс не может быть спасен", "Размер кисти", "Отмена хода",
      "Добавьте каплю сначала", "Нажмите трубку для одной капли. Синий и желтый делают зеленый. Красный и синий делают фиолетовый. Белый светит, чернила темнеют. Равные пропорции дают один и тот же цвет.",
      "Практика завершена", "Промывка, чтобы попробовать ★", "Краска на 94%. Руководство смешивания получают ✓. Соответствие 100% на собственной за ★. Выключите подсказки и промыть, чтобы попробовать снова. До 12 капель. Нажмите на выборку, чтобы переключиться.",
      "В свободной краске нажмите на область или образец, чтобы заполнить его. Переключитесь на кисть для рисования. Один дизайн на изображение сохраняется автоматически. Изменение страниц в альбоме."
    ],
    "it": [
      "Mescola i colori", "Album", "Come si gioca", "Campione", "Il tuo mix", "Aiuto", "Annulla", "Risciacquare", "Pittura", "Vernice gratuita", "Sfide", "Chiudi",
      "Salvare l'immagine", "Rivedi", "Prossima immagine", "Bellissimo!", "Tutti e nove completi!", "Rosso", "Giallo", "Blu", "Bianco", "Inchiostro", "Tubi di rubinetto per raggiungere il 94%",
      "Uno ciascuno · Giallo + blu", "Pronto a dipingere", "La perfetta combinazione!", "Completo · Annullare una goccia", "Annullare l'ultima goccia", "Aggiungi 1 × {c}",
      "Riempire", "Pennello", "Vuoto", "Riprendi", "Cancella pagina", "Dipinto", "{n} gocce", "Record", "Vedi", "Salvato", "I progressi non possono essere salvati",
      "Dimensione del pennello", "Annullare il colpo", "Aggiungere una goccia prima", "Toccare un tubo per una goccia. Blu e giallo rendono verde. Rosso e blu fanno viola. Il bianco si schiarisce, l'inchiostro si scurisce. Rapporti uguali danno lo stesso colore.",
      "La pratica completa", "Risciacquare per provare ★", "Vernice al 94%. I mix guidati guadagnano ✓. Corrispondenza 100% da soli per ★. Disattivare i suggerimenti e risciacquare per riprovare. Fino a 12 gocce. Tocca un campione per passare.",
      "Nella pittura libera, tocca un'area o un campione per riempirlo. Passare al pennello per disegnare. Un disegno per immagine viene salvato automaticamente. Cambia le pagine dell'album."
    ]
  };
  const dict={};
  for(const [lang,list] of Object.entries(words)) {
    if(list.length!==keys.length) throw Error(lang+' translation count');
    dict[lang]=Object.fromEntries(keys.map((k,i)=>[k,list[i]]));
  }
  BooplandI18n.register('paint-recipes',dict);
})();
