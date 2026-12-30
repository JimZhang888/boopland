/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'thirty-winters',
    serial = 435,
    count = 8,
    story = serial === 435;
  const extraCount = 8;
  const text = {
    pairPhotos:["换对照","Compare","見比べる","비교하기","Comparer","Vergleichen","Comparar","Comparar","So sánh","Karşılaştır","Bandingkan","換對照","Сравнить","Confronta"],
    swapPair:["交换两张","Swap photos","入れ替え","사진 교환","Échanger","Tauschen","Intercambiar","Trocar","Đổi chỗ","Yer değiştir","Tukar foto","交換兩張","Поменять","Scambia"],
    wipe:["左右拖动看变化，换对照可切换右图。","Drag to compare. Compare cycles the right photo.","左右に動かして比較。右の写真も変更できるよ。","좌우로 끌어 비교해요. 오른쪽 사진은 바꿀 수 있어요.","Glisse pour comparer. Compare change la photo de droite.","Ziehen zum Vergleichen. Rechts lässt sich das Bild wechseln.","Desliza para comparar. Puedes cambiar la foto derecha.","Arraste para comparar. Troque a foto da direita.","Kéo để so sánh. Có thể đổi ảnh bên phải.","Karşılaştırmak için sürükle. Sağdaki resmi değiştirebilirsin.","Geser untuk membandingkan. Ganti foto kanan sesukamu.","左右拖曳看變化，換對照可切換右圖。","Веди вбок для сравнения. Правый снимок можно менять.","Trascina per confrontare. Puoi cambiare la foto a destra."],
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria', "Bộ sưu tập", "Albüm", "Galeri", "作品冊", "Альбом", "Album"],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "玩法", "Как играть", "Come si gioca"],
    undo: ['撤销', 'Undo', '戻す', '되돌리기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer', "Hoàn tác", "Geri al", "Urung", "復原", "Отмена", "Annulla"],
    redo: ['重做', 'Redo', 'やり直す', '다시 실행', 'Rétablir', 'Wiederholen', 'Rehacer', 'Refazer', 'Làm lại', 'Yinele', 'Ulangi', '重做', 'Повторить', 'Ripristina'],
    reset: ['重来', 'Restart', 'やり直す', '다시 시작', 'Rejouer', 'Neustart', 'Reiniciar', 'Reiniciar', "Chơi lại", "Baştan", "Ulang", "重來", "Заново", "Riavvia"],
    menu: ['选关', 'Levels', 'ステージ', '단계', 'Niveaux', 'Stufen', 'Niveles', 'Fases', "Chọn màn", "Bölümler", "Level", "選關", "Уровни", "Livelli"],
    free: [
      '自由创作',
      'Free play',
      '自由制作',
      '자유 창작',
      'Création libre',
      'Freies Spiel',
      'Modo libre',
      'Modo livre',
      "Sáng tạo tự do",
      "Serbest tasarım",
      "Kreasi bebas",
      "自由創作",
      "Свободное творчество",
      "Crea liberamente",
    ],
    next: ['下一关', 'Next', '次へ', '다음', 'Suite', 'Weiter', 'Siguiente', 'Avançar', "Tiếp", "İleri", "Lanjut", "下一關", "Далее", "Avanti"],
    done: ['完成', 'Finish', '完成', '완성', 'Finir', 'Fertig', 'Terminar', 'Concluir', "Hoàn tất", "Bitir", "Selesai", "完成", "Завершить", "Fine"],
    close: ['关闭', 'Close', '閉じる', '닫기', 'Fermer', 'Schließen', 'Cerrar', 'Fechar', "Đóng", "Kapat", "Tutup", "關閉", "Закрыть", "Chiudi"],
    back: ['继续调整', 'Edit', '手直し', '수정', 'Retoucher', 'Bearbeiten', 'Editar', 'Editar', "Chỉnh tiếp", "Düzenle", "Edit lagi", "繼續調整", "Доработать", "Modifica"],
    save: ['收藏', 'Keep', '保存', '저장', 'Garder', 'Sichern', 'Guardar', 'Salvar', "Lưu", "Kaydet", "Simpan", "收藏", "Сохранить", "Salva"],
    download: [
      '下载图片',
      'Save PNG',
      '画像保存',
      '이미지 저장',
      'Image PNG',
      'Bild laden',
      'Imagen PNG',
      'Baixar PNG',
      "Lưu PNG",
      "PNG kaydet",
      "Simpan PNG",
      "下載圖片",
      "Сохранить PNG",
      "Salva PNG",
    ],
    saved: ['已收藏', 'Saved', '保存済み', '저장됨', 'Enregistré', 'Gesichert', 'Guardada', 'Salvo', "Đã lưu", "Kaydedildi", "Tersimpan", "已收藏", "Сохранено", "Salvato"],
    empty: [
      '完成作品后，点收藏就能留在这里。',
      'Finish a piece and tap Keep to display it here.',
      '作品が完成したら保存して、ここに飾りましょう。',
      '작품을 완성하고 저장하면 여기에 표시돼요.',
      'Terminez une œuvre et touchez Garder pour l’exposer ici.',
      'Mit Sichern kommt dein fertiges Werk hierher.',
      'Termina una obra y toca Guardar para verla aquí.',
      'Termine uma obra e toque em Salvar para exibi-la aqui.',
      "Khi làm xong, chạm vào «Lưu» để thêm tác phẩm vào đây.",
      "Çalışmanı bitirince buraya eklemek için “Kaydet”e dokun.",
      "Setelah selesai, ketuk “Simpan” untuk menambahkan karyamu ke sini.",
      "完成作品後，點收藏就能留在這裡。",
      "Закончив работу, нажмите «Сохранить», чтобы добавить её в альбом.",
      "Quando hai finito, tocca «Salva» per aggiungere la tua creazione all’album.",
    ],
    complete: [
      '完成啦！',
      'All done!',
      'できた！',
      '완성했어요!',
      'Bravo !',
      'Geschafft!',
      '¡Listo!',
      'Pronto!',
      "Xong rồi!",
      "Tamamlandı!",
      "Selesai!",
      "完成啦！",
      "Готово!",
      "Fatto!",
    ],
    all: [
      '全部过关！',
      'All clear!',
      '全ステージ達成！',
      '모두 완료!',
      'Tout est réussi !',
      'Alles geschafft!',
      '¡Todo superado!',
      'Tudo concluído!',
      "Xong hết!",
      "Hepsi tamam!",
      "Semua selesai!",
      "全部過關！",
      "Всё пройдено!",
      "Tutto fatto!",
    ],
    again: [
      '再试一试',
      'Try again',
      'もう一度',
      '다시 도전',
      'Encore un essai',
      'Neuer Versuch',
      'Prueba otra vez',
      'Tente de novo',
      "Thử lại",
      "Tekrar dene",
      "Coba lagi",
      "再試一試",
      "Ещё раз",
      "Riprova",
    ],
    local: [
      '已留在本次作品册，下载可永久保留。',
      'Kept for this visit. Download a copy to keep it.',
      '今回は一時保存です。画像も保存してください。',
      '이번에만 보관돼요. 이미지를 다운로드하세요.',
      'Gardé pour cette visite. Téléchargez une copie.',
      'Nur für diese Sitzung. Lade eine Kopie herunter.',
      'Solo para esta sesión. Descarga una copia.',
      'Só nesta sessão. Baixe uma cópia.',
      "Tác phẩm chỉ được lưu trong lần chơi này. Hãy tải xuống để giữ lại.",
      "Çalışman yalnızca bu oturumda albümde kalır. Saklamak için indir.",
      "Karyamu hanya ada di galeri selama sesi ini. Unduh untuk menyimpan salinannya.",
      "已留在本次作品冊，下載可永久保留。",
      "Работа останется в альбоме до конца сеанса. Скачайте её, чтобы сохранить.",
      "La creazione resterà nell’album fino alla fine della sessione. Scaricala per conservarla.",
    ],
    recent: [
      '保留最近 12 件作品',
      'Last 12 creations',
      '最近の12作品',
      '최근 작품 12개',
      'Les 12 dernières œuvres',
      'Die letzten 12 Werke',
      'Últimas 12 obras',
      'Últimas 12 obras',
      "12 tác phẩm gần nhất",
      "Son 12 çalışma",
      "12 karya terakhir",
      "保留最近 12 件作品",
      "Последние 12 работ",
      "Le ultime 12 creazioni",
    ],
    style: ['换色', 'Colors', '色替え', '색상', 'Couleurs', 'Farben', 'Colores', 'Cores', "Đổi màu", "Renk değiştir", "Ganti warna", "換色", "Сменить цвет", "Cambia colore"],
    hint: ['提示', 'Hint', 'ヒント', '힌트', 'Indice', 'Tipp', 'Pista', 'Dica', "Gợi ý", "İpucu", "Tips", "提示", "Совет", "Aiuto"],
    view: ['欣赏', 'View', '見る', '보기', 'Voir', 'Ansehen', 'Ver', 'Ver', "Xem", "Görüntüle", "Lihat", "欣賞", "Посмотреть", "Guarda"],
    retry: ['重玩', 'Replay', 'もう一回', '다시 하기', 'Rejouer', 'Erneut', 'Repetir', 'Repetir', "Chơi lại", "Tekrar oyna", "Main lagi", "重玩", "Ещё раз", "Rigioca"],
    resume: ['继续', 'Resume', '続ける', '계속', 'Reprendre', 'Weiter', 'Continuar', 'Continuar', "Tiếp tục", "Devam et", "Lanjutkan", "繼續", "Продолжить", "Riprendi"],
    title: [
      '同一扇窗，三十年',
      'Thirty Years by the Window',
      '窓辺の三十年',
      '창가의 삼십 년',
      'Trente ans à la fenêtre',
      'Dreißig Jahre am Fenster',
      'Treinta años en la ventana',
      'Trinta anos à janela',
      "Ba mươi năm bên cửa sổ",
      "Aynı pencerede 30 yıl",
      "Satu Jendela, 30 Tahun",
      "同一扇窗，三十年",
      "Тридцать лет у окна",
      "Trent’anni alla finestra",
    ],
    desc: [
      '交换四张旧照片，拼回三十年的窗边故事。一棵树、一枚铃铛和一朵发花把八本无字相册串了起来。',
      'Swap four old photos to restore a family story. A tree, a bell and a flower link eight wordless albums.',
      '古い写真を4枚並べ替えて、窓辺の30年をたどろう。木と鈴と髪飾りがつなぐ8つの物語。',
      '사진 네 장을 바꿔 창가의 30년을 맞춰요. 나무와 종과 꽃이 여덟 이야기를 이어요.',
      'Échangez quatre photos. Un arbre, une sonnette et une fleur relient huit histoires sans paroles.',
      'Tausche vier Fotos. Ein Baum, eine Klingel und eine Blüte verbinden acht Geschichten ohne Worte.',
      'Ordena cuatro fotos. Un árbol, un timbre y una flor unen ocho historias sin palabras.',
      'Ordene quatro fotos. Uma árvore, uma campainha e uma flor ligam oito histórias sem palavras.',
      "Đổi chỗ bốn bức ảnh cũ để ghép lại câu chuyện ba mươi năm bên cửa sổ. Một cái cây, một chiếc chuông và một bông hoa cài tóc kết nối tám cuốn album không lời.",
      "Dört eski fotoğrafın yerini değiştirip pencere önünde geçen otuz yılı sıraya koy. Bir ağaç, bir çan ve çiçekli bir toka sekiz sözsüz albümü birbirine bağlar.",
      "Tukar empat foto lama untuk menyusun kisah 30 tahun di dekat jendela. Pohon, lonceng, dan bunga rambut menghubungkan delapan album tanpa kata.",
      "交換四張舊照片，拼回三十年的窗邊故事。一棵樹、一枚鈴鐺和一朵發花把八本無字相簿串了起來。",
      "Расставьте четыре старых фото и вспомните тридцать лет у окна. Дерево, колокольчик и цветок в волосах связывают восемь альбомов без слов.",
      "Scambia quattro vecchie foto per ricostruire trent’anni alla finestra. Un albero, un campanello e un fiore tra i capelli uniscono otto album senza parole.",
    ],
    keys: [
      "1–4 选照片，L 放大，H 提示。看底片时用左右键选边，Shift 加 1–8 放大细看，单按数字选细节，B 回上一帧。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "1–4 select photos, L toggles the lens and H gives a hint. On negatives use left or right to choose a side. Shift plus 1–8 magnifies a detail. Press its number to keep it, B to go back a frame. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1〜4で写真、Lで拡大鏡、Hでヒント。ネガでは左右キーで片側を選び、Shiftと1〜8で拡大。数字だけで細部を選択し、Bで前のコマへ。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1–4로 사진을 골라요. L은 확대경, H는 힌트예요. 필름에서는 좌우 키로 쪽을 고르고 Shift와 1–8로 확대해요. 숫자만 누르면 해당 부분을 선택해요. B는 이전 장면이에요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "1–4 pour les photos, L pour la loupe, H pour un indice. Sur les négatifs, choisissez le côté avec les flèches gauche et droite. Maj et 1–8 agrandissent un détail, le chiffre seul le retient. B revient à la vue précédente. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "1–4 wählen Fotos, L die Lupe und H einen Tipp. Auf Negativen mit Links und Rechts die Seite wählen. Umschalt und 1–8 vergrößern ein Detail, die Zahl allein wählt es. B geht ein Bild zurück. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "1–4 eligen fotos, L activa la lupa y H da una pista. En los negativos elige un lado con izquierda o derecha. Mayús y 1–8 amplían un detalle. Pulsa el número para elegirlo y B para retroceder un fotograma. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "1–4 escolhem fotos, L ativa a lupa e H dá uma dica. Nos negativos, escolha o lado com esquerda ou direita. Shift e 1–8 ampliam um detalhe. Aperte o número para escolhê-lo e B para voltar um quadro. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "1–4 chọn ảnh, L bật kính lúp, H xem gợi ý. Với phim âm bản, dùng mũi tên trái hoặc phải để chọn bên. Shift và 1–8 phóng to chi tiết. Nhấn số để chọn, B để lùi một khung. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1–4 fotoğraf seçer, L büyüteci açar, H ipucu verir. Negatiflerde sol ve sağ okla taraf seç. Shift ve 1–8 ayrıntıyı büyütür, sayı tek başına seçer. B bir kare geri gider. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "1–4 memilih foto, L untuk kaca pembesar, H untuk petunjuk. Pada negatif, pilih sisi dengan panah kiri atau kanan. Shift dan 1–8 memperbesar detail. Tekan angkanya saja untuk memilih, B untuk mundur satu bingkai. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1–4 選照片，L 放大，H 提示。看底片時用左右鍵選邊，Shift 加 1–8 放大細看，單按數字選細節，B 回上一格。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "1–4 выбирают снимок, L включает лупу, H даёт подсказку. На негативах выберите сторону стрелками влево и вправо. Shift и 1–8 увеличивают деталь, одна цифра выбирает её. B возвращает на кадр назад. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "1–4 scelgono le foto, L attiva la lente e H dà un indizio. Sui negativi scegli il lato con le frecce sinistra e destra. Maiusc e 1–8 ingrandiscono un dettaglio, il solo numero lo sceglie. B torna al fotogramma precedente. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    guide: [
      '从左上角开始，每排从左到右。拖动或依次点两张照片来交换。连续两张接上时，连线会亮，物件轻轻动起来。',
      'Start at the top left. Read each row left to right. Drag or tap two photos to swap them. A lit link and a little movement mark consecutive moments.',
      '左上から各段を右へ。ドラッグか2枚をタップして交換。続く場面が並ぶと線が光り、物が動きます。',
      '왼쪽 위부터 각 줄을 오른쪽으로 읽어요. 끌거나 두 장을 눌러 바꿔요. 이어지는 두 장은 빛나고 움직여요.',
      'Partez en haut à gauche, chaque rangée se lit vers la droite. Glissez ou touchez deux photos pour les échanger. Deux moments consécutifs s’animent.',
      'Beginne oben links und lies jede Reihe nach rechts. Tausche durch Ziehen oder zweimaliges Tippen. Passende Nachbarn leuchten auf und bewegen sich.',
      'Empieza arriba a la izquierda y sigue cada fila a la derecha. Arrastra o toca dos fotos para cambiarlas. Dos momentos seguidos se iluminan y se mueven.',
      'Comece no alto à esquerda, da esquerda para a direita por linha. Arraste ou toque duas fotos para trocar. Momentos seguidos se iluminam e se movem.',
      "Bắt đầu từ góc trên trái và đọc từng hàng từ trái sang phải. Kéo ảnh này lên ảnh khác hoặc chạm lần lượt hai ảnh để đổi chỗ. Khi hai ảnh nối tiếp đúng thứ tự, dấu nối sáng lên và đồ vật khẽ chuyển động.",
      "Sol üstten başla, her sırayı soldan sağa diz. İki fotoğrafı sürükleyerek veya sırayla dokunarak yer değiştir. Doğru iki kare yan yana gelince bağlantı aydınlanır ve eşyalar hafifçe kıpırdar.",
      "Mulai di kiri atas, susun setiap baris dari kiri ke kanan. Seret satu foto ke foto lain atau ketuk keduanya secara bergantian untuk bertukar tempat. Saat urutannya benar, penghubung menyala dan benda bergerak perlahan.",
      "從左上角開始，每排從左到右。拖曳或依次點兩張照片來交換。連續兩張接上時，連線會亮，物件輕輕動起來。",
      "Начните слева вверху. Расставляйте снимки по рядам слева направо. Перетащите одно фото на другое или коснитесь двух по очереди, чтобы поменять их местами. Верная пара подсветится, а предметы слегка оживут.",
      "Parti in alto a sinistra e procedi per righe da sinistra a destra. Trascina una foto sull’altra o toccale in successione per scambiarle. Quando due foto sono in sequenza, il collegamento si illumina e gli oggetti si muovono appena.",
    ],
    extra: [
      '点放大镜查看照片，再点收起。找出比以前多出的东西。排好后放映，解锁下一本。',
      'Use the lens to inspect a photo. Tap again to return. Look for a new detail. Play the sequence to unlock the next album.',
      '拡大して写真を選び、もう一度押して閉じます。増えた物を探そう。再生で次の本が開きます。',
      '확대를 누르고 사진을 골라요. 다시 누르면 닫혀요. 새 물건을 찾아 순서대로 재생하면 다음 이야기가 열려요.',
      'Agrandissez une photo et retouchez-la pour revenir. Repérez ce qui apparaît. Lancez la suite pour débloquer l’album suivant.',
      'Vergrößere ein Foto und tippe zum Schließen. Was kommt hinzu? Abspielen öffnet das nächste Album.',
      'Amplía una foto y vuelve a tocarla para volver. Busca novedades. Reproduce la secuencia para abrir el siguiente álbum.',
      'Amplie uma foto e toque de novo para voltar. Procure algo novo. Exiba a sequência para abrir o próximo álbum.',
      "Nhấn Phóng to rồi chọn ảnh để xem gần. Chạm lại để thu nhỏ. Tìm chi tiết mới xuất hiện. Khi xếp xong, chiếu ảnh để mở album kế tiếp.",
      "Büyüteci seçip fotoğrafa dokun, kapatmak için tekrar dokun. Zamanla nelerin eklendiğine bak. Sırayı tamamlayıp gösteriyi başlatarak sonraki albümü aç.",
      "Pilih kaca pembesar lalu ketuk foto untuk melihatnya lebih dekat. Ketuk lagi untuk menutup. Cari benda yang baru muncul. Putar urutan yang benar untuk membuka album berikutnya.",
      "點放大鏡檢視照片，再點收起。找出比以前多出的東西。排好後放映，解鎖下一本。",
      "Включите лупу и коснитесь фото. Коснитесь снова, чтобы свернуть. Ищите новые предметы. Запустите показ готовой серии, чтобы открыть следующий альбом.",
      "Attiva la lente e tocca una foto per ingrandirla. Toccala di nuovo per tornare indietro. Cerca ciò che è comparso nel tempo. Avvia la proiezione in ordine per sbloccare l’album seguente.",
    ],
    tip: [
      '从左上开始，按时间先后拖动照片。',
      'Drag the photos into time order, starting at top left.',
      '左上から古い順に写真を並べよう。',
      '왼쪽 위부터 시간순으로 끌어 놓으세요.',
      'Rangez les photos par date, en partant du haut à gauche.',
      'Ziehe die Fotos in Zeitfolge, oben links beginnend.',
      'Ordena las fotos por fecha, desde arriba a la izquierda.',
      'Ordene as fotos por data, do alto à esquerda.',
      "Bắt đầu ở góc trên trái và xếp ảnh theo thứ tự thời gian.",
      "Sol üstten başlayarak fotoğrafları eskiden yeniye sırala.",
      "Susun foto dari yang terlama, mulai dari kiri atas.",
      "從左上開始，按時間先後拖曳照片。",
      "Расставьте снимки от старых к новым, начиная слева вверху.",
      "Metti le foto in ordine di tempo partendo dall’alto a sinistra.",
    ],
    lens: ['放大', 'Zoom', '拡大', '확대', 'Agrandir', 'Lupe', 'Ampliar', 'Ampliar', "Phóng to", "Büyüteç", "Perbesar", "放大", "Лупа", "Lente"],
    see: [
      '点一张照片放大，再点收起。',
      'Tap a photo to enlarge. Tap again to close.',
      'タップで拡大、もう一度で閉じます。',
      '사진을 누르면 커져요. 다시 누르면 닫혀요.',
      'Touchez pour agrandir, puis pour fermer.',
      'Tippen zum Vergrößern und erneut zum Schließen.',
      'Toca para ampliar y de nuevo para cerrar.',
      'Toque para ampliar e de novo para fechar.',
      "Chạm vào ảnh để phóng to. Chạm lần nữa để thu nhỏ.",
      "Büyütmek için fotoğrafa dokun. Küçültmek için tekrar dokun.",
      "Ketuk foto untuk memperbesar, ketuk lagi untuk menutup.",
      "點一張照片放大，再點收起。",
      "Коснитесь снимка, чтобы увеличить. Ещё раз, чтобы свернуть.",
      "Tocca una foto per ingrandirla e toccala ancora per richiuderla.",
    ],
    ready: [
      '照片接起来了，点放映看看。',
      'The photos fit together. Play your story.',
      'つながりました。再生してみよう。',
      '사진이 이어졌어요. 재생해 보세요.',
      'Tout est lié. Regardez l’histoire.',
      'Alles passt. Spiele die Geschichte ab.',
      'Ya encajan. Reproduce la historia.',
      'Tudo certo. Veja a história.',
      "Các ảnh đã nối đúng. Nhấn Chiếu ảnh để xem.",
      "Fotoğraflar sırada. Gösteriyi başlat.",
      "Foto sudah berurutan. Putar untuk melihat ceritanya.",
      "照片接起來了，點放映看看。",
      "Снимки сложились в историю. Запустите показ.",
      "Le foto sono in ordine. Avvia la proiezione.",
    ],
    play: ['放映', 'Play', '再生', '재생', 'Voir', 'Abspielen', 'Ver', 'Ver', "Chiếu ảnh", "Göster", "Putar", "放映", "Показ", "Proietta"],
    regular: ['主线', 'Main', '本編', '기본', 'Base', 'Basis', 'Normal', 'Normal', "Màn chính", "Ana oyun", "Utama", "主線", "Основные", "Principali"],
    revise: [
      '打开副本',
      'Edit a copy',
      '複製して編集',
      '사본 열기',
      'Modifier une copie',
      'Kopie bearbeiten',
      'Editar copia',
      'Editar cópia',
      "Sửa bản sao",
      "Kopyayı düzenle",
      "Edit salinan",
      "開啟副本",
      "Изменить копию",
      "Modifica una copia",
    ],
    guide2: ['参考', 'Guide', '見本', '참고', 'Modèle', 'Vorlage', 'Modelo', 'Modelo', "Mẫu", "Örnek", "Contoh", "參考", "Образец", "Modello"],
    exit: ['返回', 'Back', '戻る', '뒤로', 'Retour', 'Zurück', 'Volver', 'Voltar', "Về", "Geri", "Kembali", "返回", "Назад", "Indietro"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    branch: ['暗房', 'Darkroom', '暗室', '암실', 'Labo', 'Labor', 'Revelado', 'Revelar', "Phòng tối", "Karanlık oda", "Kamar gelap", "暗房", "Фотолаборатория", "Camera oscura"],
    rules: [
      '每一帧都有两张底片，找出三处不同。拖动放大镜同步查看，松手保留喜欢的一侧。选完四帧的细节后，放映你的版本。重玩会换一批细节。',
      'Find three differences between two negatives. Drag to compare in the lenses, release on the version you want to keep. Play four frames as your own story. Replay for fresh details.',
      '2枚の違いを3つ見つけよう。ドラッグで拡大し、残したい方で離します。4枚で自分の物語に。遊ぶたびに違いが変わります。',
      '두 필름의 다른 점 세 곳을 찾아요. 끌어 비교하고 남길 쪽에서 놓으세요. 네 장을 재생해요. 다시 할 때마다 세부가 바뀌어요.',
      'Trouvez trois différences. Glissez pour comparer et relâchez sur la version à garder. Projetez vos quatre images. Les détails changent à chaque essai.',
      'Finde drei Unterschiede. Ziehe zum Vergleichen. Lasse auf der gewünschten Seite los. Spiele deine vier Bilder ab. Beim Neustart ändern sich Details.',
      'Busca tres diferencias. Arrastra para comparar y suelta en la versión que prefieras. Proyecta tus cuatro fotos. Los detalles cambian al repetir.',
      'Ache três diferenças. Arraste para comparar e solte na versão que preferir. Exiba suas quatro fotos. Os detalhes mudam a cada partida.',
      "So sánh hai âm bản của cùng một khoảnh khắc và tìm ba điểm khác nhau. Kéo để di chuyển hai kính lúp cùng lúc. Thả tay ở phía có chi tiết bạn muốn giữ. Xong bốn khung, hãy chiếu câu chuyện của bạn. Khi chơi lại, chi tiết sẽ thay đổi.",
      "Aynı ana ait iki negatifte üç fark bul. Sürükleyince iki büyüteç birlikte hareket eder. Saklamak istediğin ayrıntının olduğu tarafta bırak. Dört kareyi tamamlayıp kendi hikâyeni göster. Yeniden başladığında ayrıntılar değişir.",
      "Cari tiga perbedaan pada dua negatif dari momen yang sama. Seret untuk menggerakkan kedua kaca pembesar bersamaan. Lepaskan di sisi dengan detail yang ingin disimpan. Putar versimu setelah empat bingkai selesai. Detail berubah saat bermain ulang.",
      "每一格都有兩張底片，找出三處不同。拖曳放大鏡同步檢視，放開保留喜歡的一側。選完四格的細節後，放映你的版本。重玩會換一批細節。",
      "Найдите три отличия на двух негативах одного кадра. Ведите пальцем, чтобы двигать обе лупы. Отпустите на той стороне, где хотите оставить деталь. Соберите четыре кадра и покажите свою версию. При повторе детали изменятся.",
      "Trova tre differenze tra due negativi dello stesso istante. Trascina per muovere insieme le lenti. Rilascia sul lato con il dettaglio da conservare. Dopo quattro fotogrammi proietta la tua versione. Rigiocando cambiano i dettagli.",
    ],
    spot: [
      '找三处不同。拖动放大，松手保留喜欢的一侧。',
      'Find three changes. Drag to zoom. Release on your favorite.',
      '違いは3つ。拡大して好きな方で離そう。',
      '세 곳을 찾아요. 끌어 확대하고 원하는 쪽에서 놓아요.',
      'Trois différences. Glissez et relâchez du côté préféré.',
      'Drei Unterschiede. Ziehe die Lupe und wähle deine Seite.',
      'Busca tres cambios. Arrastra y suelta en tu favorita.',
      'Ache três mudanças. Arraste e solte no lado preferido.',
      "Tìm ba điểm khác nhau. Kéo để soi và thả tay ở phía muốn giữ.",
      "Üç farkı bul. Büyüteci sürükle, istediğin tarafta bırak.",
      "Cari tiga perbedaan. Seret untuk melihat lebih dekat, lepas di sisi pilihanmu.",
      "找三處不同。拖曳放大，鬆手保留喜歡的一側。",
      "Найдите три отличия. Ведите лупы и отпускайте на нужной стороне.",
      "Trova tre differenze. Trascina per ingrandire e rilascia dal lato che preferisci.",
    ],
    found: [
      '三处都找到了。保存这一帧，接着比较下一张。',
      'All three! Keep this frame and compare the next.',
      '3つ発見！次の写真へ。',
      '셋 다 찾았어요. 다음 사진으로 가요.',
      'Les trois ! Passez à la photo suivante.',
      'Alle drei! Weiter zum nächsten Bild.',
      '¡Las tres! Sigue con la otra foto.',
      'As três! Vá para a próxima foto.',
      "Đã tìm đủ ba điểm. Sang khung sau để so sánh tiếp.",
      "Üç fark da bulundu. Sonraki kareyle devam et.",
      "Tiga perbedaan ditemukan. Lanjutkan ke bingkai berikutnya.",
      "三處都找到了。儲存這一幀，接著比較下一張。",
      "Все три отличия найдены. Переходите к следующему кадру.",
      "Hai trovato tutte e tre le differenze. Passa al fotogramma successivo.",
    ],
    frame: [
      '下一帧',
      'Next photo',
      '次の写真',
      '다음 사진',
      'Photo suivante',
      'Nächstes Foto',
      'Otra foto',
      'Próxima foto',
      "Khung sau",
      "Sonraki kare",
      "Berikutnya",
      "下一幀",
      "Дальше",
      "Avanti",
    ],
    ending: [
      '四张照片有了自己的结局。点放映。',
      'Your four photos are ready. Play your story.',
      '自分の写真が完成。再生しよう。',
      '네 장이 완성됐어요. 재생하세요.',
      'Vos photos sont prêtes. Lancez le film.',
      'Deine Bilder sind bereit zum Abspielen.',
      'Tus fotos están listas. Reproduce la historia.',
      'Suas fotos estão prontas. Veja a história.',
      "Bốn bức ảnh đã có kết thúc riêng. Nhấn Chiếu ảnh.",
      "Dört kareye kendi sonunu verdin. Gösteriyi başlat.",
      "Keempat foto sudah punya akhir ceritamu. Ketuk Putar.",
      "四張照片有了自己的結局。點放映。",
      "У четырёх снимков теперь ваш финал. Запускайте показ.",
      "Hai scelto il finale delle quattro foto. Premi Proietta.",
    ],
    prev: ['上一帧', 'Previous', '前の写真', '이전 사진', 'Précédente', 'Zurück', 'Anterior', 'Anterior', "Khung trước", "Önceki kare", "Sebelumnya", "上一幀", "Назад", "Indietro"],
  };
  const I = window.BooplandI18n,
    F = window.BooplandFeed,
    L = I.languages.map(o => o.code);
  I.register(
    slug,
    Object.fromEntries(
      L.map((l, i) => [l, Object.fromEntries(Object.entries(text).map(([k, v]) => [k, v[i]]))]),
    ),
  );
  const t = (k, p) => I.t(slug + '.' + k, p),
    $ = id => document.getElementById(id);
  const canvas = $('canvas'),
    C = canvas.getContext('2d'),
    sheet = $('sheet'),
    dialog = $('dialog');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'),
    W = 480,
    H = 460;
  const ink = '#634a37',
    dark = '#493628',
    white = '#fff8e7',
    green = '#50795d',
    gold = '#e9ad49',
    red = '#ad4c33',
    blue = '#749ba0',
    pink = '#e8a78e',
    sand = '#e5caa0';
  const pi = Math.PI,
    abs = Math.abs,
    min = Math.min,
    max = Math.max,
    cos = Math.cos,
    sin = Math.sin,
    sqrt = Math.sqrt,
    round = Math.round,
    clamp = (x, a, b) => min(b, max(a, x)),
    dist = (x, y, X, Y) => Math.hypot(X - x, Y - y);
  const clone = o => JSON.parse(JSON.stringify(o)),
    range = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
    random = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const palette = [
    ['#df925f', '#8eb1a6', '#efc15d'],
    ['#94abbc', '#eba492', '#f1cc8b'],
    ['#bcc490', '#d7986f', '#8da8bf'],
    ['#e5ae92', '#ad9ab8', '#a2be9c'],
    ['#d69d55', '#86b8be', '#bc8070'],
  ];
  let paletteIndex = 0;
  const hues = () => palette[paletteIndex % palette.length];
  function at(x, y, fn, angle = 0, sx = 1, sy = sx, alpha = 1) {
    C.save();
    C.translate(x, y);
    C.rotate(angle);
    C.scale(sx, sy);
    C.globalAlpha *= alpha;
    fn();
    C.restore();
  }
  function mix(x1, y1, x2, y2, a, b) {
    const g = C.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function paint(path, fill, stroke = ink, width = 2) {
    if (fill) {
      C.fillStyle = fill;
      C.fill(path);
    }
    if (stroke && width > 0) {
      C.strokeStyle = stroke;
      C.lineWidth = width;
      C.stroke(path);
    }
    return path;
  }
  const path = (p, ...style) => paint(new Path2D(p), ...style);
  function line(p, k = ink, w = 2, dash = []) {
    C.setLineDash(dash);
    path(p, null, k, w);
    C.setLineDash([]);
  }
  function ellipse(x, y, rx, ry, ...style) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, 0, 2 * pi);
    return paint(p, ...style);
  }
  const circle = (x, y, r, ...style) => ellipse(x, y, r, r, ...style);
  const dot = (x, y, r, k = ink) => circle(x, y, r, k, null);
  function box(x, y, w, h, r, ...style) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    return paint(p, ...style);
  }
  function label(x, y, string, size = 22, k = ink, anchor = 'center') {
    C.font = '600 ' + size + 'px Georgia, "Microsoft YaHei", sans-serif';
    C.fillStyle = k;
    C.textAlign = anchor;
    C.textBaseline = 'middle';
    C.fillText(String(string), x, y);
  }
  function chain(arr) {
    return arr.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');
  }
  function soften(arr) {
    if (arr.length < 3) return chain(arr);
    let d = chain([arr[0]]);
    for (let i = 1; i < arr.length - 1; i++) {
      let [x, y] = arr[i],
        [X, Y] = arr[i + 1];
      d += ' Q' + x + ' ' + y + ' ' + (x + X) / 2 + ' ' + (y + Y) / 2;
    }
    return d + ' L' + arr.at(-1).join(' ');
  }
  function shadow(x, y, r, h) {
    ellipse(x, y, r, h, '#97613b13', null);
    ellipse(x + 4, y, r * 0.78, h * 0.7, '#7e532919', null);
  }
  function flower(x, y, z = 1, k = '#edb0a0', rot = 0) {
    at(
      x,
      y,
      () => {
        for (let i = 0; i < 5; i++)
          at(
            0,
            0,
            () => {
              path('M0 1C-17 -11 -10 -26 -2 -19Q3 -23 8 -17Q14 -11 0 1', k, '#986552', 1.4);
              line('M0 -3L-2 -12', '#ffebd7', 1.5);
            },
            (i * 2 * pi) / 5,
          );
        circle(0, 0, 5, gold, '#936737', 1.2);
        for (let i = 0; i < 5; i++) dot(5 * cos(i * 1.256), 5 * sin(i * 1.256), 1.7, white);
      },
      rot,
      z,
    );
  }
  function shine(x, y, s = 1, k = '#e7a347') {
    at(x, y, () => path('M0 -13Q1 -1 10 0Q1 1 0 13Q-1 1 -10 0Q-1 -1 0 -13', k, null), 0, s);
  }
  function eye(x, y, r = 7, closed = false, dx = 0) {
    at(
      x,
      y,
      () => {
        if (closed) {
          line('M-7 -1Q0 8 7 -1', dark, 2.8);
          return;
        }
        ellipse(0, 0, 7, 9, dark, null);
        dot(-1 + dx, -4, 2.45, white);
        dot(2, 4, 1.1, '#ddaf73');
      },
      0,
      r / 7,
    );
  }
  function mark(x, y, ok = true, r = 12) {
    at(
      x,
      y,
      () => {
        circle(0, 0, 12, ok ? green : red, white, 1.5);
        line(ok ? 'M-6 0L-1 5 6 -5' : 'M-4 -4L4 4M4 -4L-4 4', white, 2.5);
      },
      0,
      r / 12,
    );
  }
  function scissors(x, y, scale = 1, turn = 0) {
    at(
      x,
      y,
      () => {
        path('M-22 -47Q-22 -60 -13 -44L16 20L8 24Z', '#b4c7cc');
        path('M22 -47Q19 -58 14 -46L-15 20L-8 24Z', '#dfebdf');
        line('M16 -35L5 -10', white, 2);
        circle(0, 0, 5, gold);
        for (const k of [-1, 1])
          at(
            k * 17,
            30,
            () => {
              ellipse(0, 0, 12, 16, k > 0 ? '#cb7c59' : '#e19c65', ink);
              ellipse(0, 0, 7, 10, white, ink, 1.4);
            },
            -k * 0.42,
          );
      },
      turn,
      scale,
    );
  }
  const session = window.BooplandAtelierSession({
    slug, count, extraCount, colors: palette.length,
    key: 'boopland:' + slug + ':v1',
    storage: () => F?.storage ?? window.BooplandStorage ?? localStorage,
  });
  const { book } = session;
  let blocked = false;
  let special = !!book.draft?.special,
    level = F?.pick(count) ?? clamp(book.level | 0, 0, count - 1),
    free = false,
    S,
    U = {},
    history = [],
    future = [],
    beforeChange = null,
    active = null,
    stamp = 0,
    view = null,
    paintOnly = false;
  let tools = [],
    lastFlash = '',
    until = 0,
    force = false,
    pending = 0,
    drawScale = 1,
    currentFrame = 0;
  const now = () => performance.now();
  function persist(passive = false) {
    if (!S || active !== null) return;
    if (beforeChange) {
      if ((free && beforeChange[2] !== level) ||
          beforeChange[1] !== paletteIndex || JSON.stringify(beforeChange[0]) !== JSON.stringify(S)) {
        history.push(beforeChange);
        if (history.length > 48) history.shift();
        future.length = 0;
      }
      beforeChange = null;
    }
    const draft = { level, free, special, S: clone(S), paletteIndex };
    blocked = !session.save(draft, history, future, passive);
  }
  // A free drawing can be based on a different board than a saved copy.
  function checkpoint() {
    return free ? [clone(S), paletteIndex, level] : [clone(S), paletteIndex];
  }
  function remember() {
    beforeChange ??= checkpoint();
  }
  function resume() {
    U = {};
    keys.reset();
    if (app.resume) app.resume();
  }
  function travel(from, to) {
    if (active !== null || !from.length || dialog.open || app.busy() || U.zoom !== undefined) return;
    to.push(checkpoint());
    const previous = S;
    const entry = from.pop();
    [S, paletteIndex] = entry;
    if ((S.attempt ?? 0) === (previous.attempt ?? 0)) {
      S.tips = max(S.tips || 0, previous.tips || 0);
      S.revealed = [...new Set([...(S.revealed || []), ...(previous.revealed || [])])];
    }
    lastFlash = '';
    resume();
    commit();
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent =
      (free
        ? t('free')
        : (special ? '✧ ' : t('menu') + ' ') + (level + 1) + ' / ' + (special ? extraCount : count)) + ' ▾';
    $('branch').textContent = special ? t('regular') : '✦ ' + t('branch');
    $('points').textContent = free ? '✧' : stars((special ? book.extra : book.stars)[level] || 0);
    const note = F?.saveNote || (blocked ? window.BooplandI18n.t('common.sessionOnly') : '');
    if ($('session').textContent !== note) $('session').textContent = note;
    canvas.setAttribute('aria-description', t('keys'));
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    const preview = app.busy() || U.zoom !== undefined;
    $('undo').disabled = preview || !history.length;
    $('redo').disabled = preview || !future.length;
    $('reset').disabled = preview;
    $('main').textContent = t(app.button?.() || 'done');
    tools = app.tools?.() || [];
    const wrap = $('extras');
    if (wrap.children.length !== tools.length)
      wrap.replaceChildren(...tools.map((_, i) => button('', () => { if (active === null) tools[i]?.[1](); })));
    tools.forEach(([key, _, on, disabled], i) => {
      let b = wrap.children[i];
      b.textContent = t(key) + (key === 'hint' && !disabled ? ' · ' + app.hintStars() + '★' : '');
      b.className = on ? 'on' : '';
      b.disabled = !!disabled;
    });
  }
  function flash(key, ms = 2300) {
    lastFlash = key;
    until = now() + ms;
    refresh();
    setTimeout(() => {
      if (now() >= until) refresh();
    }, ms + 25);
  }
  function commit() {
    persist();
    refresh();
    request();
  }
  function mutate(fn) {
    remember();
    lastFlash = '';
    fn();
    commit();
  }
  function cycle() {
    mutate(() => (paletteIndex = (paletteIndex + 1) % palette.length));
  }
  function start(i, blank, variant, item) {
    session.sync();
    const prior = session.page(i, variant, blank);
    special = variant && !blank;
    free = blank;
    level = prior?.draft.level ?? i;
    active = beforeChange = null;
    history = prior ? clone(prior.trail) : [];
    future = prior ? clone(prior.redo) : [];
    lastFlash = '';
    paletteIndex = prior?.draft.paletteIndex ?? level % palette.length;
    S = prior ? clone(prior.draft.S) : app.init();
    if (item) {
      remember();
      level = item.level;
      S = clone(item.S);
      paletteIndex = item.paletteIndex;
    }
    resume();
    commit();
  }
  function reset() {
    if (active !== null || app.busy() || U.zoom !== undefined) return;
    remember();
    lastFlash = '';
    paletteIndex = level % palette.length;
    const attempt = (S.attempt || 0) + 1;
    S = app.init();
    S.attempt = attempt;
    resume();
    commit();
  }
  function fit() {
    const stage = $('stage'),
      z = min(stage.clientWidth / W, stage.clientHeight / H);
    if (z <= 0) return;
    canvas.style.width = W * z + 'px';
    canvas.style.height = H * z + 'px';
    const pixels = clamp(Math.ceil(z * (devicePixelRatio || 1) * W), 720, 1800);
    if (pixels !== canvas.width) {
      canvas.width = pixels;
      canvas.height = round((pixels * H) / W);
    }
    drawScale = pixels / W;
    request();
  }
  // A small repeat of irregular pencil fibres stays still while the artwork moves.
  const fibre = (() => {
    const tile = document.createElement('canvas'),
      size = 236,
      g = tile.getContext('2d');
    tile.width = tile.height = size;
    const img = g.createImageData(size, size),
      r = random(73581);
    for (let j = 0; j < img.data.length; j += 4) {
      const shade = r() < 0.48 ? [101, 65, 32] : [255, 251, 234];
      img.data.set([...shade, round(25 * r())], j);
    }
    g.putImageData(img, 0, 0);
    g.lineWidth = 0.5;
    for (let i = 0; i < 1720; i++) {
      const x = r() * size,
        y = r() * size,
        d = r() * 8;
      g.strokeStyle = i % 2 ? '#fff9ce29' : '#744e3215';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + d, y - d * (0.72 + r() * 0.42));
      g.stroke();
    }
    return C.createPattern(tile, 'repeat');
  })();
  function draw() {
    C.setTransform(drawScale, 0, 0, drawScale, 0, 0);
    C.lineJoin = 'round';
    C.lineCap = 'round';
    C.clearRect(0, 0, W, H);
    C.save();
    app.draw(currentFrame);
    C.restore();
    C.save();
    C.globalCompositeOperation = 'source-atop';
    C.scale(0.74, 0.74);
    C.fillStyle = fibre;
    C.fillRect(0, 0, W / 0.74, H / 0.74);
    C.restore();
    if (!paintOnly && document.activeElement === canvas && canvas.matches(':focus-visible')) {
      C.save();
      keys.draw(keyRing);
      C.restore();
    }
  }
  function request() {
    if (!pending && !document.hidden) pending = requestAnimationFrame(frame);
  }
  function frame(ts) {
    pending = 0;
    if (dialog.open || document.hidden) return;
    const dt = clamp(ts - stamp, 0, 42);
    stamp = ts;
    currentFrame = ts;
    if (app.step && app.step(dt, ts)) request();
    draw();
  }
  function eventPoint(e) {
    const b = canvas.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - b.left) * W) / b.width, 0, W),
      y: clamp(((e.clientY - b.top) * H) / b.height, 0, H),
    };
  }
  // Roll back only the unfinished gesture. The undo and redo stacks belong
  // to earlier completed edits and must survive cancellation and tab changes.
  function abortGesture() {
    if (active === null) return false;
    const id = active;
    active = null;
    if (beforeChange) [S, paletteIndex] = beforeChange;
    beforeChange = null;
    lastFlash = '';
    if (id >= 0 && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    resume();
    refresh();
    request();
    return true;
  }
  function handle(e) {
    if (e.type === 'pointerdown') {
      if (e.button !== 0 || active !== null || dialog.open || app.busy?.()) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      remember();
      const { x, y } = eventPoint(e);
      app.down?.(x, y);
    } else if (active === e.pointerId) {
      if (e.type === 'pointercancel' || e.type === 'lostpointercapture') return abortGesture();
      const { x, y } = eventPoint(e);
      if (e.type === 'pointermove') app.move?.(x, y);
      else {
        active = null;
        app.up?.(x, y, false);
        persist();
      }
    } else return;
    refresh();
    request();
  }
  window.addEventListener('blur', abortGesture);
  window.addEventListener('pagehide', abortGesture);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) abortGesture();
  });
  for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(name, handle);
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  function element(tag, txt = '', cls = '') {
    let o = document.createElement(tag);
    o.textContent = txt;
    o.className = cls;
    return o;
  }
  function button(label, fn, cls = '') {
    let b = element('button', label, cls);
    b.onclick = () => {
      if (active === null) fn();
    };
    return b;
  }
  function row(...nodes) {
    let r = element('div', '', 'row');
    r.append(...nodes);
    return r;
  }
  function close() {
    dialog.close();
    view = null;
    stamp = 0;
    request();
  }
  function panel(title, redraw) {
    view = redraw;
    sheet.replaceChildren();
    dialog.classList.toggle('help', redraw === help);
    let x = button('×', close, 'x');
    x.setAttribute('aria-label', t('close'));
    sheet.append(row(element('h2', title), x));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
  });
  function help() {
    const old = dialog.open && sheet.querySelector('.instructions');
    const progress = old ? old.scrollTop / max(1, old.scrollHeight - old.clientHeight) : 0;
    const reading = old === document.activeElement;
    panel(t('help'), help);
    const body = element('div', '', 'instructions');
    body.tabIndex = 0;
    body.setAttribute('role', 'region');
    body.setAttribute('aria-label', t('help'));
    body.append(element('p', t('desc')), element('p', t('guide')), element('p', t('wipe')+' · L · 1–4 · ← → · X'));
    if (text.extra) body.append(element('p', t('extra')));
    body.append(element('h2', t('branch')), element('p', t('rules')), element('p', t('keys'), 'keys'));
    sheet.append(body, button(t('resume'), close, 'prime'));
    if (reading) body.focus({ preventScroll: true });
    body.scrollTop = progress * (body.scrollHeight - body.clientHeight);
  }
  function visit(i, variant, blank = false) {
    if (i !== level || variant !== special || blank !== free) start(i, blank, variant);
  }
  function menu(variant = special) {
    session.sync();
    const refreshMenu = () => menu(variant);
    panel(t(variant ? 'branch' : 'menu'), refreshMenu);
    const toggle = button(variant ? t('regular') : '✦ ' + t('branch'), () => menu(!variant), 'on');
    toggle.id = 'switch';
    sheet.append(toggle);
    if (variant) sheet.append(element('p', t('rules')));
    const grid = element('div', '', 'grid');
    for (let i = 0; i < (variant ? extraCount : count); i++) {
      let b = button(
        String(i + 1),
        () => {
          close();
          visit(i, variant);
        },
        i === level && !free && special === variant ? 'on' : '',
      );
      if (i === level && !free && special === variant) b.setAttribute('aria-current', 'true');
      if (story && !variant && i && !book.stars[i - 1]) b.disabled = true;
      const score = (variant ? book.extra : book.stars)[i] || 0;
      const page = session.page(i, variant, false);
      if (!score && (page?.trail.length || page?.redo.length)) {
        b.classList.add('draft');
        b.title = t('resume');
        b.setAttribute('aria-label', t('resume') + ' · ' + (i + 1));
      }
      b.append(element('small', stars(score)));
      grid.append(b);
    }
    sheet.append(grid);
    grid.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
    if (!story)
      sheet.append(
        button(
          t('free'),
          () => {
            close();
            visit(level, false, true);
          },
          'free',
        ),
      );
  }
  function imageOf(code, item) {
    const before = [S, U, paletteIndex, level, free, drawScale, special],
      origWidth = canvas.width,
      origHeight = canvas.height;
    if (item) {
      S = item.S;
      U = {};
      paletteIndex = item.paletteIndex;
      level = item.level;
      free = item.free;
      special = !!item.special;
    }
    const large = code === 'full',
      temp = document.createElement('canvas'),
      ctx = temp.getContext('2d');
    temp.width = large ? 1440 : code === 'thumb' ? 300 : 720;
    temp.height = (temp.width * H) / W;
    ctx.fillStyle = '#fcf2df';
    ctx.fillRect(0, 0, temp.width, temp.height);
    if (large && canvas.width < temp.width) {
      canvas.width = temp.width;
      canvas.height = temp.height;
      drawScale = temp.width / W;
    }
    paintOnly = true;
    draw();
    ctx.drawImage(canvas, 0, 0, temp.width, temp.height);
    if (canvas.width !== origWidth) {
      canvas.width = origWidth;
      canvas.height = origHeight;
    }
    paintOnly = false;
    [S, U, paletteIndex, level, free, drawScale, special] = before;
    draw();
    return temp.toDataURL(large ? 'image/png' : 'image/webp', 0.87);
  }
  function pict(src) {
    const i = element('img');
    i.src = src;
    i.alt = t('title');
    return i;
  }
  function download(item) {
    const a = element('a');
    a.download = slug + '-' + Date.now() + '.png';
    a.href = imageOf('full', item);
    a.click();
  }
  function addWork() {
    const item = { S: clone(S), level, free, special, paletteIndex };
    if (JSON.stringify(book.list[0]) !== JSON.stringify(item)) book.list.unshift(item);
    book.list.length = min(book.list.length, 12);
    persist();
  }
  function album() {
    session.sync();
    panel(t('album'), album);
    const list = element('div', '', 'gallery');
    book.list.forEach((item, j) => {
      const btn = button('', () => inspect(j));
      btn.append(
        pict(imageOf('thumb', item)),
        element('small', item.free ? t('free') : (item.special ? '✦ ' : '') + String(item.level + 1)),
      );
      list.append(btn);
    });
    app.shelf?.();
    sheet.append(element('p', book.list.length ? t('recent') : t('empty')), list);
    if (book.list.length && app.exhibit)
      sheet.append(
        button(
          t('exhibit'),
          () => {
            close();
            app.exhibit();
            request();
            refresh();
          },
          'prime',
        ),
      );
  }
  function inspect(j) {
    const item = book.list[j];
    panel(t('album'), () => inspect(j));
    const reopen = button(
      t('revise'),
      () => {
        close();
        start(item.level, item.free, !!item.special, item);
      },
      'on',
    );
    reopen.id = 'revise';
    sheet.append(
      pict(imageOf('show', item)),
      button(t('download'), () => download(item), 'prime'),
      ...(app.tag?.(item, j) || []),
      reopen,
      button(t('album'), album),
    );
  }
  function finished(score, detail, kept = false) {
    const targets = special ? book.extra : book.stars,
      limit = special ? extraCount : count;
    if (score && !free) targets[level] = max(score, targets[level] || 0);
    if (story && score && !kept) {
      addWork();
      kept = true;
    }
    commit();
    const last = !free && score && Object.keys(targets).length === limit;
    panel(t(free ? 'done' : !score ? 'again' : last ? 'all' : 'complete'), () =>
      finished(score, detail, kept),
    );
    if (!free) sheet.append(element('div', stars(score), 'stars'));
    sheet.append(pict(imageOf('show')));
    if (app.feedback?.()) sheet.append(element('p', app.feedback()));
    if (detail) sheet.append(element('p', t(detail)));
    const hold = button(t(kept ? 'saved' : 'save'), () => {
      addWork();
      finished(score, detail, true);
    });
    hold.disabled = kept;
    if (!story || score)
      sheet.append(
        row(
          hold,
          button(t('download'), () => download()),
        ),
      );
    if (kept && (blocked || F)) sheet.append(element('small', t('local')));
    const again = button(t('back'), close);
    let next = button(
      t(free ? 'retry' : last && level === limit - 1 ? 'menu' : 'next'),
      () => {
        if (!free && last && level === limit - 1) return menu();
        close();
        if (free) reset();
        else visit((level + 1) % limit, special);
      },
      'prime',
    );
    sheet.append(score || free ? row(again, next) : button(t('back'), close, 'prime'));
  }
  const app = (() => {
    const folds = [
      [1, 2, 0, 3],
      [2, 1, 3, 0],
      [1, 0, 3, 2],
      [3, 2, 1, 0],
      [0, 3, 2, 1],
      [3, 1, 0, 2],
      [2, 0, 3, 1],
      [1, 3, 2, 0],
    ];
    const coords = j => [14 + (j % 2) * 234, 12 + Math.floor(j / 2) * 235];
    const slot = (x, y) => (x < 240 ? (y < 230 ? 0 : 2) : y < 230 ? 1 : 3);
    const joins = () => range(3, j => S.photos[j] + 1 === S.photos[j + 1]);
    const matches = () => joins().filter(Boolean).length;
    function tree(s, w) {
      at(
        149,
        141,
        () => {
          for (let i = 0; i < 7; i++) {
            let x = cos(i * 1.01) * 30,
              y = sin(i * 1.01) * 24 - 56;
            circle(x, y, 21, ['#b4bf92', '#8da27c', '#99ac85', '#d9a05e'][s], '#88926a', 1.2);
          }
          path(
            'M-8 3L-4 -31L-30 -58L-6 -41L-13 -74L0 -55L16 -82L6 -44L35 -61L6 -28L8 0Z',
            '#ab8264',
            '#92674a',
            1.3,
          );
          for (let j = 0; j < 15; j++)
            at(
              sin(j * 23) * 41,
              cos(j * 11) * 30 - 57,
              () => path('M0 0Q-13 -4 -9 -8Q-2 -10 0 0', '#ffe3ab9c', null),
              j + 0.25 * w,
            );
        },
        0,
        0.45 + 0.24 * s,
      );
    }
    function bell(x, y, r) {
      at(
        x,
        y,
        () => {
          path('M-5 1Q-5 -7 0 -7Q6 -6 5 1L7 4H-8Z', '#f5b437', ink, 1.4);
          dot(0, -8, 1.7, ink);
          dot(-2, -4, 1.5, white);
        },
        0,
        r,
      );
    }
    function bicycle(x, y, r, n = 1) {
      at(
        x,
        y,
        () => {
          for (let i of [-1, 1]) {
            circle(i * 43, 0, 26, null, ink, 5);
            for (let j = 0; j < 4; j++) at(i * 43, 0, () => line('M0 -24V24', '#896f55', 1.1), (j * pi) / 4);
            circle(i * 43, 0, 4, sand);
          }
          line('M-42 0L-22 -32L-4 0H-42M-24 -34L29 -36L-4 0M43 0L21 -55H37M-22 -32L-29 -45', ink, 7.5);
          line('M-42 0L-22 -32L-4 0H-42M-24 -34L29 -36L-4 0M43 0L21 -55H37M-22 -32L-29 -45', '#cc7145', 4);
          line('M-41 -46H-19', dark, 7);
          circle(-4, 0, 8, white);
          if (n === 0) circle(-50, 15, 12, '#8caabb');
          if (n >= 2) {
            path('M30 -43H65L61 -22H38Z', '#d19a5b');
            line('M37 -36H63M39 -30H60', '#f8dc94');
          }
          bell(25, -59, 1.18);
          if (n >= 3) {
            flower(52, -49, 0.65);
            flower(66, -48, 0.47, gold);
          }
        },
        0,
        r,
      );
    }
    function stool(x, y, r) {
      at(
        x,
        y,
        () => {
          line('M-23 -1L-30 32M20 -1L27 32M-26 20H23', '#7a503b', 7);
          box(-34, -7, 68, 10, 3, '#c58d57', ink, 2);
        },
        0,
        r,
      );
    }
    function pot(x, y, n, w) {
      at(x, y, () => {
        path('M-21 -28L-16 0H16L21 -28Z', '#bf7654');
        box(-23, -34, 46, 9, 3, '#e79d68');
        line('M-12 -9H10', '#ffda9b', 3);
        if (n === 0) return;
        at(
          0,
          -34,
          () => {
            line(`M0 0Q7 -10 0 ${-13 * n}`, green, 3);
            for (let i = 0; i < 1 + n; i++)
              at(
                1,
                -9 * i,
                () => path('M0 0Q11 -24 23 -10Q18 3 0 0Z', '#8cab70', green, 1.5),
                0,
                i % 2 ? 1 : -1,
                1,
              );
            if (n >= 2) flower(1, -13 * n, n === 3 ? 0.85 : 0.36, n === 3 ? pink : '#ad8058', w * 0.12);
          },
          w * 0.08,
        );
      });
    }
    function cat(x, y, r, w, sleep = false) {
      at(
        x,
        y,
        () => {
          line('M20 -3Q47 -8 39 -34Q48 -59 51 -41', ink, 12);
          line('M20 -3Q47 -8 39 -34Q48 -59 51 -41', '#df925d', 8);
          ellipse(0, -19, 28, 23, '#e4a565');
          for (let i of [-1, 1]) ellipse(i * 16, 0, 11, 6, white);
          at(
            0,
            -47,
            () => {
              path(
                'M-29 -3L-28 -32L-13 -19Q1 -23 13 -18L28 -29L29 -3Q35 23 0 24Q-34 24 -29 -3',
                '#f3b679',
                ink,
                2.2,
              );
              path('M-28 -5L-25 -24L-15 -14Z', '#f8cdc0', null);
              for (let i of [-1, 1]) {
                eye(i * 13, 1, 4.3, sleep);
                line(`M${22 * i} 7l${14 * i} -3M${23 * i} 11l${14 * i} 1`, ink, 1.3);
              }
              path('M-9 6Q-18 17 0 15Q18 17 9 6', white, null);
              dot(0, 6, 2.8, ink);
            },
            w * 0.09,
          );
          line('M-22 -22Q-1 -14 23 -22', '#577c7e', 4);
          bell(0, -15, 0.8);
        },
        0,
        r,
      );
    }
    // The red cap and the peach blossom recur across the albums.
    function person(x, y, r, kind, w, object = 0) {
      const girl = kind === 'sis',
        boy = kind === 'bro',
        bride = kind === 'bride',
        groom = kind === 'groom',
        lady = kind === 'sew';
      const hair = '#6d4835',
        skin = '#f7c595',
        cloth = girl ? '#eb9b83' : boy ? '#779ea4' : groom ? '#555d60' : lady ? '#9caba0' : white;
      at(
        x,
        y,
        () => {
          for (const i of [-1, 1]) {
            line(`M${i * 10} -9v17`, ink, 6);
            ellipse(i * 11, 8, 8, 4, ink);
          }
          if (bride) path('M-24 -84Q-40 -45 -41 -2L39 -2L24 -84Z', '#fffde1ba', white, 2);
          path('M-16 -54Q0 -64 17 -54L29 -5Q0 2 -28 -5Z', cloth, ink, 2);
          if (groom) path('M-9 -53L0 -25L9 -53', white, ink, 1.5);
          if (groom || girl) path('M-10 -49L10 -41V-49L-10 -41Z', groom ? red : white, ink, 1.3);
          for (let i of [-1, 1]) {
            line(`M${15 * i} -46L${25 * i} -24`, ink, 12);
            line(`M${15 * i} -46L${25 * i} -24`, cloth, 8);
            circle(i * 24, -23, 6, skin);
          }
          at(
            0,
            -77,
            () => {
              if (bride || lady) circle(15, -25, 15, hair);
              if (girl) for (let i of [-1, 1]) circle(i * 24, -11, 13, hair);
              circle(0, -2, 29, hair);
              ellipse(0, 3, 26, 25, skin);
              path('M-26 3Q-19 -24 9 -12Q13 -3 26 -1Q31 -27 0 -28Q-30 -29 -26 3Z', hair, null);
              for (let i of [-1, 1]) {
                eye(i * 11, 6, 3.3);
                ellipse(i * 18, 11, 4.7, 2.5, '#db836f', null);
              }
              line('M-5 14Q0 19 5 14', ink, 1.6);
              if (lady) for (let i of [-1, 1]) circle(i * 10, 5, 8, null, ink, 1.5);
              if (boy) {
                path('M-27 -12Q-19 -45 8 -34Q25 -29 27 -12L36 -7H-26Z', '#c86e4e', ink, 2);
                dot(1, -35, 3, ink);
                shine(9, -20, 0.45, white);
              }
              if (bride || girl) flower(girl ? -21 : 21, -17, 0.59, girl ? '#ec8f74' : white);
            },
            w * 0.08,
          );
          if (object)
            for (let i = -1; i <= 1; i++) {
              line(`M0 -12L${13 * i} -37`, green, 3);
              flower(i * 13, -33 - 9 * (1 - abs(i)), 0.55, i ? pink : gold);
            }
        },
        0,
        r,
      );
    }
    function scene(n, w) {
      // Each window accumulates a second clue independent of the courtyard tree.
      const curtain = [
        '#d59b7e',
        '#aab887',
        '#7fa6a1',
        '#d8ad69',
        '#b68d87',
        '#9bba99',
        '#799baf',
        '#dcaa79',
      ][level];
      box(3, 4, 200, 181, 5, mix(0, 20, 0, 162, '#cadbd0', '#fcf1ca'), null);
      circle(55, 38, 17, '#f8d388', null);
      path('M0 98L37 69 75 94 120 58 211 107V151H0Z', '#b4c3a4', null);
      tree(n, w);
      box(0, 139, 210, 62, 1, '#deb58a', null);
      for (let i = 0; i < 4; i++) line(`M3 ${146 + i * 12}h204`, '#b68b6473', 1.4);
      line('M9 5H199V141H9ZM99 6V141', '#976846', 7);
      line('M9 5H199V141H9ZM99 6V141', '#dfb778', 3);
      for (const i of [-1, 1])
        at(
          i === 1 ? 3 : 204,
          4,
          () => {
            path('M0 0H46Q46 49 15 92Q18 131 27 145H0Z', curtain, '#926447', 1.5);
            line('M9 5Q18 42 6 88M28 3Q26 48 10 85M7 97L13 135', '#fff1c66b', 3);
            line('M0 92H18', gold, 6);
          },
          0,
          i,
          1,
        );
      if (level === 0) {
        stool(101, 135, 1.26);
        pot(n === 0 ? 166 : 101, n === 0 ? 170 : 126, n, w);
        if (n === 0) person(97, 124, 0.82, 'bro', w);
        else person(45, 161, 0.76 + 0.07 * n, 'bro', w);
      } else if (level === 1) {
        bicycle(105 + w * 4, 144, [0.63, 0.87, 1, 1.16][n], n);
        if (n === 3) flower(69, 81, 0.39, gold);
      } else if (level === 2) {
        stool(64, 144, 0.84);
        pot(64, 138, n, w);
        cat(127, 165, [0.52, 0.87, 1.23, 1.67][n], w, n === 0);
        if (n === 3) cat(66, 174, 0.59, -w, true);
      } else if (level === 3) {
        person(69, 159, 0.76 + n * 0.14, 'bro', w);
        if (n === 0) stool(143, 143, 0.82);
        else person(144, 163, 0.28 + n * 0.18, 'sis', -w, n === 3);
      } else if (level === 4) {
        person(52, 160, 0.96, 'sew', w);
        line('M131 35V163M103 163H156M99 73L131 53L161 73', ink, 4);
        if (n === 0) {
          box(110, 131, 47, 25, 3, white);
          line('M123 133V153M132 133V153', '#c29675', 2);
        } else
          at(
            131,
            78,
            () => {
              path(
                `M-30 -4L-12 -18Q0 -1 12 -18L30 -4L17 9L13 5L${24 + n * 6} ${26 + n * 17}Q0 ${36 + n * 17} ${-24 - n * 6} ${26 + n * 17}L-13 5L-17 9Z`,
                white,
                ink,
                2,
              );
              if (n >= 2) line('M-17 18Q0 26 18 18', gold, 5);
              if (n === 3) {
                flower(10, 21, 0.53, pink);
                for (let k = 0; k < 5; k++) flower(14 * k - 28, 68, 0.34, pink);
              }
            },
            w * 0.035,
          );
      } else if (level === 5) {
        ellipse(103, 165, 80, 15, white);
        for (let j = 0; j <= n; j++)
          at(104, 162 - 26 * j - abs(w) * 4, () => {
            const r = 66 - 11 * j;
            box(-r, -28, r * 2, 28, 6, j % 2 ? '#edb092' : '#ffebbf', ink, 1.8);
            ellipse(0, -27, r, 9, '#fff5d6');
            for (let i = -2; i <= 2; i++) dot(i * r * 0.38, -11, 4, j % 2 ? white : '#d9886a');
          });
        if (n === 3)
          for (let i = -1; i <= 1; i++) flower(103 + i * 15, 50 + 4 * abs(i), 0.62, pink, 0.14 * w);
      } else if (level === 6) {
        bicycle(129, 147, 0.74, n);
        person(58, 153, 0.73 + n * 0.17, 'bro', w, n === 3);
        if (n >= 2) cat(160, 168, 0.67, w);
      } else {
        if (n === 0) {
          person(71, 154, 1.2, 'bro', w);
          person(134, 161, 0.46, 'sis', -w);
        } else if (n === 1) {
          person(90, 143, 0.76, 'sis', w);
          bicycle(105, 145, 0.76, 1);
        } else if (n === 2) {
          person(101, 158, 1, 'sis', w, 1);
          cat(156, 166, 0.91, w);
        } else {
          person(58, 143, 1.15, 'groom', w);
          person(139, 145, 1.14, 'bride', -w, 1);
          person(91, 175, 0.84, 'sis', w, 1);
          for (let i = 0; i < 12; i++)
            flower(26 + i * 14, 9 + sin((i * pi) / 11) * 14, 0.38, i % 2 ? white : pink);
          cat(169, 172, 0.53, w);
        }
      }
    }
    // A negative contains eight physical variations. Players select the print
    // for each changed object independently. The resulting four masks are saved.
    const bit = (mask, k) => (mask >> k) & 1;
    const anchors = [
      [21, 35],
      [186, 35],
      [184, 94],
      [38, 169],
      [107, 169],
      [176, 169],
      [20, 94],
      [99, 20],
    ];
    function negatives() {
      const r = random((Date.now() ^ Math.floor(performance.now() * 300)) >>> 0);
      return range(4, () => {
        const id = range(8, k => k);
        for (let i = 7; i > 0; i--) {
          let j = Math.floor(r() * (i + 1));
          [id[i], id[j]] = [id[j], id[i]];
        }
        const keys = id.slice(0, 3),
          a = Math.floor(r() * 256);
        return { keys, a, b: keys.reduce((v, j) => v ^ (1 << j), a), pick: {}, final: a };
      });
    }
    function detail(n, mask) {
      const toy = (id, v) => {
        const tone = v ? '#69989c' : '#d58056';
        switch (id % 8) {
          case 0:
            if (v) {
              flower(0, 0, 0.62, '#fff5ca', 0.25);
            } else {
              path('M-13 11Q-24 -20 -1 -3Q20 -22 14 10Q9 16 0 5Q-10 15 -13 11', '#c96548', ink, 1.4);
              circle(0, 1, 4, gold);
            }
            break;
          case 1:
            if (v) {
              at(0, 0, () => bell(0, 2, 1.5));
            } else {
              circle(0, 0, 13, '#fff4ce', ink, 1.6);
              line('M0 -8V0L8 2', dark, 2);
              dot(0, 0, 2, ink);
            }
            break;
          case 2:
            if (v) {
              path('M-15 -3Q-8 -11 1 -4Q10 -14 15 -3L2 5Z', '#ffedbe', ink, 1.5);
            } else {
              ellipse(0, 0, 12, 9, '#7f9eab', ink, 1.5);
              eye(5, -3, 2.1);
              path('M10 -3L16 -1L10 1Z', gold, ink, 1);
              line('M-12 0L-18 -5M-11 3L-17 5', ink, 1.5);
            }
            break;
          case 3:
            if (v) {
              circle(0, 0, 12, '#e7ad5f', ink, 1.6);
              line('M-10 -5Q4 8 8 -9M-7 8Q-3 -4 10 5', white, 3);
            } else {
              box(-15, -10, 30, 20, 2, white, ink, 1.7);
              line('M-14 -8L0 2L14 -8', ink, 1.5);
              dot(0, 2, 3, red);
            }
            break;
          case 4:
            if (v) {
              flower(-6, 0, 0.55, '#eda08b');
              flower(8, -3, 0.51, '#fff8cf');
            } else {
              path('M-14 8Q-7 -15 14 -10Q9 11 -14 8', '#769c6c', ink, 1.5);
              line('M-16 10L8 -6', ink, 1.5);
            }
            break;
          case 5:
            if (v) {
              path('M-12 0L-6 -8H6L14 0Z', gold, ink, 1.6);
              box(-15, -1, 30, 9, 3, tone, ink, 1.5);
              for (let i of [-8, 8]) dot(i, 10, 4, ink);
            } else {
              box(-10, -10, 22, 21, 1, '#ce7f48', ink, 1.6);
              shine(1, 1, 0.58, white);
            }
            break;
          case 6:
            if (v) {
              path('M0 0Q-17 -23 -12 0Q-15 12 0 4Q15 12 11 -3Q15 -20 0 0', '#f0c16b', ink, 1.5);
              line('M0 -5V6', ink, 2.5);
            } else {
              path('M0 12C-23 -5 -10 -14 0 -7C9 -15 24 -6 0 12', '#c8786e', ink, 1.5);
            }
            break;
          case 7:
            if (v) {
              path('M-11 -4L0 -14L11 -4L0 12Z', '#dda74c', ink, 1.6);
              line('M-10 -4H10M0 -13V14', white, 1.8);
            } else {
              circle(0, 0, 11, '#82aeab', ink, 1.5);
              circle(0, 0, 5, white, ink, 1);
            }
        }
      };
      anchors.forEach(([x, y], i) =>
        at(x, y, () => {
          const v = bit(mask, i),
            variant = i < 3 || i === 7 || i === 6 ? i : 3 + ((i + level + n) % 3);
          if (i < 2 || i === 7) line('M0 -10V-' + (y - 5), '#8e684c', 1.5);
          if (i === 3 || i === 4 || i === 5) shadow(1, 12, 15, 3);
          if (i === 2 || i === 6) line('M-12 0H12', '#ad7147', 6);
          if (i === 4 && v) {
            // A keepsake from each home sits on the sill.
            if (level === 0) at(0, 7, () => pot(0, 0, 2, 0), 0, 0.31);
            if (level === 1) bell(0, 0, 1.54);
            if (level === 2) at(-1, 9, () => cat(0, 0, 0.31, 0, true));
            if (level === 3) flower(0, 0, 0.71, pink);
            if (level === 4) {
              box(-10, -13, 20, 26, 3, '#955c40', ink, 1.6);
              box(-8, -9, 16, 18, 1, '#8cb3a7', null);
              for (let k = 0; k < 4; k++) line('M-8 ' + (k * 4 - 7) + 'l16 2', white, 1.4);
            }
            if (level === 5) {
              box(-12, -5, 24, 15, 3, '#f3a17f', ink, 1.8);
              ellipse(0, -5, 12, 4, white, ink, 1.6);
              dot(0, -11, 3, red);
            }
            if (level === 6) bicycle(0, 5, 0.25, 1);
            if (level === 7) {
              circle(-5, 0, 7, null, '#aa6e18', 3);
              circle(5, 0, 7, null, '#edb53a', 3);
              shine(7, -9, 0.53);
            }
          } else if (i === 4) {
            box(-14, -8, 28, 17, 3, '#c98855', ink, 1.8);
            line('M-12 -3H12', white, 2);
            box(-3, -5, 6, 7, 1, gold, ink, 1);
          } else toy(variant, v);
        }),
      );
    }
    function negative() {
      return S.film[S.frame];
    }
    function spotted() {
      return Object.keys(negative().pick).length;
    }
    const sideX = k => (k ? 250 : 16);
    function compare() {
      const neg = negative();
      const [mx, my] = U.spot || [104, 96];
      for (let i = 0; i < 4; i++)
        at(175 + i * 44, 20, () => {
          circle(0, 0, 11, S.frame === i ? gold : white, '#917855', 1.6);
          if (Object.keys(S.film[i].pick).length === 3) mark(0, 0, true, 11);
          else label(0, 1, i + 1, 13, ink);
        });
      for (let k = 0; k < 2; k++) {
        const mask = k ? neg.b : neg.a;
        at(sideX(k), 48, () => {
          box(-6, -5, 220, 206, 6, white, '#997557', 1.7);
          function print() {
            C.save();
            C.clip(box(3, 4, 200, 181, 5, white));
            scene(S.frame, 0);
            detail(S.frame, mask);
            C.restore();
          }
          print();
          for (const i of neg.keys) {
            const [x, y] = anchors[i];
            if (i in neg.pick) {
              circle(x, y, 18, null, neg.pick[i] === k ? green : '#ae9c7a', neg.pick[i] === k ? 3.7 : 1.4);
              if (neg.pick[i] === k) mark(x + 13, y + 10, true, 9);
            } else if (i === U.hint) circle(x, y, 21, null, red, 3);
          }
          if (U.spot) circle(mx, my, 20, null, '#fffde4', 2);
          at(104, 305, () => {
            line('M56 62L90 92', ink, 13);
            line('M56 62L90 92', '#c9935a', 8);
            const glass = circle(0, 0, 87, '#f2dbab', ink, 2);
            C.save();
            C.clip(glass);
            at(-mx * 2.35, -my * 2.35, print, 0, 2.35);
            C.restore();
            circle(0, 0, 84, null, '#b5834d', 5);
            circle(0, 0, 21, null, '#fff5ce94', 2);
            line('M-69 -24Q-53 -67 -12 -71', '#fffede82', 4);
          });
        });
      }
      for (let i = 0; i < 3; i++)
        at(240, 323 + i * 28, () =>
          i < spotted() ? flower(0, 0, 0.46, gold) : circle(0, 0, 7, white, '#957551', 1.5),
        );
    }
    function point(x, y) {
      const k = x > 240 ? 1 : 0;
      U.side = k;
      U.spot = [clamp(x - sideX(k), 3, 203), clamp(y - 48, 4, 185)];
    }
    function choose(x, y) {
      if (!U.spot || U.movie) return;
      point(x, y);
      const neg = negative();
      const nearest = neg.keys.map(j => [j, dist(...U.spot, ...anchors[j])]).sort((a, b) => a[1] - b[1])[0];
      if (nearest[1] > 22 || y < 38 || y > 246) return;
      let i = nearest[0],
        side = U.side;
      if (neg.pick[i] === side) return;
      remember();
      neg.pick[i] = side;
      neg.final = (neg.final & ~(1 << i)) | ((side ? neg.b : neg.a) & (1 << i));
      U.hint = -1;
    }

    function photo(i, x, y, z = 1, w = 0) {
      at(
        x,
        y,
        () => {
          box(2, 5, 218, 207, 7, '#70432628', null);
          box(0, 0, 218, 207, 6, '#fff8de', '#9e7757', 1.7);
          at(5, 5, () => {
            C.save();
            C.clip(box(3, 4, 200, 181, 5, white));
            scene(S.photos[i], w);
            if (special) detail(i, S.film[i].final);
            C.restore();
            box(3, 4, 200, 181, 5, null, '#b69972', 1.4);
          });
          if (!paintOnly && U.sel === i && !U.drag) box(0, 0, 218, 207, 6, null, green, 5);
        },
        0,
        z,
      );
    }
    // Both prints share the same window frame. Only their current slot
    // numbers are shown, so the chronology remains for the player to infer.
    function alternate(left, right) {
      const next=((right ?? left) + 1) % 4;
      return next === left ? (left+1)%4 : next;
    }
    function comparePhoto(other = alternate(U.zoom, U.other)) {
      if (other === U.zoom) return;
      U.other = other;
      U.split = 240;
      refresh();
      request();
    }
    function splitView() {
      const x=U.split;
      C.save();
      C.beginPath();
      C.rect(x,0,W,H);
      C.clip();
      photo(U.other,9,11,2.11);
      C.restore();
      line('M'+x+' 32v386',white,6);
      line('M'+x+' 32v386',green,2.5);
      for (const [cx,i] of [[49,U.zoom],[431,U.other]]) {
        circle(cx,410,19,'#fff4d7',ink,2);
        label(cx,411,i+1,21,ink);
      }
      circle(x,405,24,green,white,3);
      at(x,405,()=>line('M-6 -7L-14 0 -6 7M6 -7L14 0 6 7',white,3));
    }
    function nextHint() {
      if (!special) return S.photos.findIndex((n, j) => n !== j);
      const spot = negative().keys.find(j => !(j in negative().pick));
      return spot === undefined ? -1 : S.frame * 8 + spot;
    }
    function recordHint(id) {
      S.revealed ??= [];
      if (S.revealed.includes(id)) return;
      S.revealed.push(id);
      S.tips = (S.tips || 0) + 1;
    }
    function hintStars() {
      const id = nextHint();
      const cost = id < 0 || S.revealed?.includes(id) ? 0 : 1;
      return max(1, 3 - (S.tips || 0) - cost);
    }
    function swap(a, b) {
      remember();
      [S.photos[a], S.photos[b]] = [S.photos[b], S.photos[a]];
      U = { t: reduce.matches ? 0 : 1320 };
      commit();
    }
    let side = 0;
    return {
      init: () =>
        special
          ? { photos: [0, 1, 2, 3], frame: 0, film: negatives(), tips: 0, attempt: 0, revealed: [] }
          : { photos: [...folds[level]], tips: 0, attempt: 0, revealed: [] },
      draw() {
        if (!paintOnly && special && !U.movie) return compare();
        if (!paintOnly && U.zoom !== undefined) {
          photo(U.zoom, 9, 11, 2.11);
          if (U.other != null) splitView();
          return;
        }
        if (!paintOnly && U.movie) {
          const j = min(3, Math.floor(U.time / 1320));
          photo(j, 9, 11, 2.11, sin(U.time * 0.006));
          return;
        }
        const linked = joins();
        for (let j = 0; j < 4; j++) {
          const [x, y] = coords(j);
          if (U.drag && U.sel === j) continue;
          let w = U.t > 0 && (linked[j] || linked[j - 1]) ? sin(U.t * 0.009) : 0;
          photo(j, x, y, 1, w);
        }
        if (!paintOnly) {
          for (let i = 0; i < 3; i++)
            at(i === 1 ? 237 : 240, i === 1 ? 232 : i === 0 ? 115 : 352, () => {
              if (linked[i]) flower(0, 0, 0.75, gold);
              else if (i === 1) line('M57 0H-57L-46 -6M-57 0L-46 6', '#a77e54', 2.2);
              else line('M-8 0H8L1 -6M8 0L1 6', '#a77e54', 2.5);
            });
          if (U.drag) photo(U.sel, U.x - 96, U.y - 98, 0.92);
        }
      },
      busy: () => !!(U.movie),
      preview: () => U.zoom !== undefined,
      key(k, shift) {
        const i = Number(k) - 1;
        if (U.zoom !== undefined) {
          if (i>=0 && i<4) comparePhoto(i);
          else if (k==='l') comparePhoto();
          else if (k==='x' && U.other!=null) swap(U.zoom,U.other);
          else if ((k==='arrowleft'||k==='arrowright') && U.other!=null) {
            U.split=clamp(U.split+(k==='arrowleft'?-20:20),32,448);
            request();
          } else if(k===' ') $('main').click();
          else return false;
        } else if (k === 'h') useTool(1);
        else if (!special) {
          if (i >= 0 && i < 4) {
            const [x, y] = coords(i);
            keys.playAt(x + 100, y + 100);
          } else if (k === 'l') useTool(0);
          else if (k === 'escape' && (U.sel != null || U.lens)) {
            U = {};
            refresh();
          } else return false;
        } else if (k === 'arrowleft' || k === 'arrowright') {
          side = k === 'arrowleft' ? 0 : 1;
        } else if (i >= 0 && i < 8) {
          const [x, y] = anchors[i];
          if (shift) point(sideX(side) + x, y + 48);
          else keys.playAt(sideX(side) + x, y + 48);
        } else if (k === 'b') useTool(0);
        else return false;
        return true;
      },
      keyArt() {
        if (U.zoom !== undefined) return;
        if (!special) {
          for (let j = 0; j < 4; j++) {
            const [x, y] = coords(j);
            keyMark(x + 16, y + 18, j + 1, U.sel === j);
          }
          return;
        }
        // All eight positions stay numbered, including the unchanged details.
        const ox = sideX(side);
        box(ox - 8, 41, 224, 210, 7, null, ink, 3);
        anchors.forEach(([x, y], i) => {
          const tx = ox + x + (x < 60 ? -19 : x > 155 ? 19 : 0);
          const ty = 48 + y + (x < 60 || x > 155 ? 0 : y < 80 ? -20 : 20);
          keyMark(tx, ty, i + 1);
        });
      },
      down(x, y) {
        if (U.movie) return;
        if (special) {
          if (y < 42) {
            const j = round((x - 175) / 44);
            if (
              j >= 0 &&
              j < 4 &&
              j !== S.frame &&
              S.film.slice(0, j).every(s => Object.keys(s.pick).length === 3)
            )
              mutate(() => {
                S.frame = j;
                U = {};
              });
          } else if (y <= 240) {
            U.press = true;
            point(x, y);
          }
          return;
        }
        if (U.zoom !== undefined) {
          if (U.other != null) U.split=clamp(x,32,448);
          else U = {};
          return;
        }
        const j = slot(x, y);
        if (U.lens) {
          U.zoom = j;
          return;
        }
        if (U.sel !== undefined && U.sel !== j) {
          swap(U.sel, j);
          return;
        }
        U = { sel: j, tap: U.sel === j, press: true, ox: x, oy: y };
      },
      move(x, y) {
        if (U.other != null) { U.split=clamp(x,32,448); return; }
        if (special) {
          if (U.press) point(x, y);
          return;
        }
        if (U.press) {
          U.x = x;
          U.y = y;
          U.drag = dist(x, y, U.ox, U.oy) > 14;
        }
      },
      up(x, y) {
        if (U.other != null) { U.split=clamp(x,32,448); return; }
        if (!U.press) return;
        if (special) {
          U.press = false;
          choose(x, y);
          return;
        }
        this.move(x, y);
        if (U.drag && slot(x, y) !== U.sel) swap(U.sel, slot(x, y));
        else if (U.tap) U = {};
        else {
          U.drag = false;
          U.press = false;
        }
      },
      finishMovie() {
        U = {};
        finished(max(1, 3 - (S.tips || 0)));
      },
      step(dt) {
        if (U.movie) {
          U.time += dt;
          if (U.time >= 5280) {
            this.finishMovie();
            return false;
          }
          return true;
        }
        if (U.t > 0) {
          U.t -= dt;
          return true;
        }
      },
      hintStars,
      status: () => (special ? spotted() : matches()) + ' / 3' + (S.tips ? ' · ' + max(1, 3 - S.tips) + '★' : ''),
      tip: () =>
        U.movie
          ? ''
          : t(
              special
                ? spotted() < 3
                  ? 'spot'
                  : S.frame < 3
                    ? 'found'
                    : 'ending'
                : U.other != null ? 'wipe'
                : U.lens
                  ? 'see'
                  : matches() === 3
                    ? 'ready'
                    : 'tip',
            ),
      button: () => (U.movie || U.zoom !== undefined ? 'close' : special && S.frame < 3 ? 'frame' : 'play'),
      tools: () =>
        U.movie
          ? []
          : U.zoom !== undefined
            ? [['pairPhotos',()=>comparePhoto(),U.other!=null],['swapPair',()=>swap(U.zoom,U.other),false,U.other==null]]
          : special
            ? [
                [
                  'prev',
                  () =>
                    mutate(() => {
                      S.frame--;
                      U = {};
                    }),
                  false,
                  !S.frame,
                ],
                [
                  'hint',
                  () => {
                    const j = negative().keys.find(v => !(v in negative().pick));
                    if (j === undefined) return;
                    mutate(() => {
                      U.hint = j;
                      U.spot = anchors[j];
                      recordHint(S.frame * 8 + j);
                    });
                  },
                  false,
                  spotted() === 3,
                ],
              ]
            : [
                [
                  'lens',
                  () => {
                    U = { lens: !U.lens };
                    refresh();
                    request();
                  },
                  U.lens,
                ],
                [
                  'hint',
                  () => {
                    const i = S.photos.findIndex((n, j) => n !== j);
                    if (i < 0) return;
                    remember();
                    recordHint(i);
                    swap(i, S.photos.indexOf(i));
                  },
                  false,
                  matches() === 3,
                ],
              ],
      go() {
        if (U.movie) return this.finishMovie();
        if (U.zoom !== undefined) {
          U = {};
          return;
        }
        if (special) {
          if (spotted() < 3) return flash('spot');
          if (S.frame < 3) {
            mutate(() => {
              S.frame++;
              U = {};
            });
            return;
          }
        }
        if (matches() === 3) {
          if (reduce.matches) return this.finishMovie();
          U = { movie: true, time: 0 };
        } else flash('tip');
      },
    };
  })();
  $('pick').onclick = () => { if (active === null) menu(); };
  $('branch').onclick = () => { if (active === null) menu(!special); };
  $('help').onclick = () => { if (active === null) help(); };
  $('gallery').onclick = () => { if (active === null) album(); };
  $('undo').onclick = () => travel(history, future);
  $('redo').onclick = () => travel(future, history);
  $('reset').onclick = reset;
  const useTool = i => $('extras').children[i]?.click();
  function keyMark(x, y, key, selected = false) {
    circle(x, y, 12, selected ? ink : '#fff9e6', selected ? '#fff9e6' : ink, 1.8);
    label(x, y + 0.5, String(key), 17, selected ? '#fff9e6' : ink);
  }
  function keyRing(x, y, pressed, r = 10) {
    circle(x, y, r, null, '#fff9e6', 6);
    circle(x, y, r, null, pressed ? red : ink, 2.6);
    if (pressed) dot(x, y, 2.8, red);
  }
  const keys = window.BooplandDrawingKeys({
    app, canvas, dialog, sheet, request, view: () => view?.(),
    active: () => active, abort: abortGesture, main: $('main'),
    begin(x, y) {
      active = -1;
      lastFlash = '';
      remember();
      app.down?.(x, y);
      refresh();
      request();
    },
    finish(x, y) {
      active = null;
      app.up?.(x, y, false);
      commit();
    },
  });
  $('main').onclick = () => {
    if (active === null) {
      lastFlash = '';
      app.go();
      refresh();
      request();
    }
  };
  window.addEventListener('boopland:languagechange', () => {
    refresh();
    keys.redrawDialog();
    request();
  });
  window.addEventListener('pagehide', () => persist(true));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist(true);
    else {
      stamp = 0;
      request();
    }
  });
  window.addEventListener('pageshow', () => {
    stamp = 0;
    request();
  });
  new ResizeObserver(fit).observe($('stage'));
  start(book.draft?.level ?? level, !!book.draft?.free, special);
  fit();
})();
