/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'icing-orbit',
    serial = 455,
    count = 20,
    story = serial === 442 || serial === 466;
  const text = {
    shape: [
      "修花",
      "Shape",
      "整形",
      "다듬기",
      "Ajuster",
      "Formen",
      "Moldear",
      "Moldar",
      "Nắn",
      "Şekil",
      "Bentuk",
      "修花",
      "Форма",
      "Forma",
    ],
    shapeHelp: [
      "点修花（E），拖动已有奶油调整局部弧度。← → 选点，↑ ↓ 推拉，再点修花继续挤。",
      "Shape (E) lets you drag icing in or out locally. Use ← → to pick a spot and ↑ ↓ to bend. Tap again to pipe.",
      "整形（E）でクリームを引いて曲線を調整。← →で点を選び↑ ↓で動かし、再度押して絞ります。",
      "다듬기(E)를 눌러 크림을 밀고 당겨요. ← →로 위치, ↑ ↓로 곡선을 조절하고 다시 눌러 짜세요.",
      "Ajuster (E) permet de tirer la crème. Choisissez un point avec ← → et modelez avec ↑ ↓. Retouchez pour pocher.",
      "Mit Formen (E) ziehst du die Creme in Form. ← → wählt den Punkt, ↑ ↓ biegt die Kurve. Erneut tippen zum Spritzen.",
      "Moldear (E) permite arrastrar la crema. Elige el punto con ← → y ajusta con ↑ ↓. Pulsa otra vez para decorar.",
      "Moldar (E) permite arrastar o creme. Escolha o ponto com ← → e ajuste com ↑ ↓. Toque de novo para confeitar.",
      "Nắn (E) để kéo chỉnh đường kem. Dùng ← → chọn điểm, ↑ ↓ uốn cong. Nhấn lại để bóp kem.",
      "Şekil (E) ile kremayı çekip düzelt. ← → ile nokta seç, ↑ ↓ ile bük. Sıkmak için tekrar dokun.",
      "Bentuk (E) untuk menarik krim. Pilih titik dengan ← → dan atur lengkungnya dengan ↑ ↓. Ketuk lagi untuk menghias.",
      "點修花（E），拖動已有奶油調整局部弧度。← → 選點，↑ ↓ 推拉，再點修花繼續擠。",
      "«Форма» (E) позволяет тянуть крем. ← → выбирают точку, ↑ ↓ меняют изгиб. Нажмите снова для отсадки.",
      "Con Forma (E) trascina la crema. Scegli un punto con ← → e curva con ↑ ↓. Tocca ancora per decorare.",
    ],
    shapeNow: [
      "拖动奶油拉出花瓣，再点修花退出。",
      "Drag the icing. Tap Shape again to exit.",
      "クリームを引いて整形。再度押すと終了。",
      "크림을 당기세요. 다시 누르면 끝나요.",
      "Tirez la crème. Retouchez Ajuster pour sortir.",
      "Ziehe die Creme. Erneut Formen zum Beenden.",
      "Arrastra la crema. Toca Moldear para salir.",
      "Arraste o creme. Toque Moldar para sair.",
      "Kéo kem. Nhấn Nắn lần nữa để thoát.",
      "Kremayı çek. Çıkmak için tekrar Şekil.",
      "Tarik krim. Ketuk Bentuk lagi untuk keluar.",
      "拖動奶油拉出花瓣，再點修花退出。",
      "Тяните крем. «Форма» ещё раз — выход.",
      "Trascina la crema. Tocca Forma per uscire.",
    ],
    title: [
      '奶油转一圈',
      'Icing in Bloom',
      'くるくるクリーム',
      '빙글빙글 생크림',
      'Fleurs de crème',
      'Sahneblüten',
      'Flores de crema',
      'Flores de glacê',
      "Xoay kem một vòng",
      "Krema spirali",
      "Putaran Krim",
      "奶油轉一圈",
      "Вихрь крема",
      "Giro di panna",
    ],
    desc: [
      '横拖裱花嘴，在旋转的蛋糕上挤出花瓣。换色重放手势，再添一层。',
      'Slide the piping tip across a spinning cake to draw petals. Replay your gesture in another color.',
      '回るケーキに横の動きで花びらを絞り、色を変えて重ねよう。',
      '돌아가는 케이크에 꽃잎을 짜고 다른 색으로 동작을 재생해 겹쳐요.',
      'Déplacez la douille sur un gâteau tournant pour tracer des pétales. Rejouez le geste dans une autre couleur.',
      'Ziehe die Tülle über den drehenden Kuchen. Wiederhole deine Blüten in einer zweiten Farbe.',
      'Mueve la manga sobre la tarta giratoria y dibuja pétalos. Repite el gesto en otro color.',
      'Mova o bico sobre o bolo giratório para desenhar pétalas. Repita o gesto em outra cor.',
      "Di chuyển đui bắt kem trên chiếc bánh đang xoay để vẽ cánh hoa. Lặp lại bằng màu khác để thêm một lớp.",
      "Dönen pastada krema ucunu sağa sola kaydırıp taç yapraklar çiz. Bir kat daha eklemek için hareketini başka renkle tekrarla.",
      "Geser spuit di atas kue yang berputar untuk membuat kelopak bunga. Ulangi dengan warna lain untuk menambah lapisan.",
      "橫拖裱花嘴，在旋轉的蛋糕上擠出花瓣。換色重放手勢，再添一層。",
      "Водите кондитерской насадкой над вращающимся тортом, чтобы нарисовать лепестки. Повторите узор другим цветом.",
      "Muovi la bocchetta sulla torta che gira per disegnare petali di panna. Ripeti il gesto con un altro colore per aggiungere uno strato.",
    ],
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria', "Bộ sưu tập", "Albüm", "Galeri", "作品冊", "Альбом", "Album"],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "玩法", "Как играть", "Come si gioca"],
    redo: ['重做', 'Redo', 'やり直す', '다시 실행', 'Rétablir', 'Wiederholen', 'Rehacer', 'Refazer', 'Làm lại', 'Yinele', 'Ulangi', '重做', 'Повторить', 'Ripristina'],
    undo: ['撤销', 'Undo', '戻す', '되돌리기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer', "Hoàn tác", "Geri al", "Urung", "復原", "Отмена", "Annulla"],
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
    draft: ['未完草稿', 'Draft', '下書き', '초안', 'Brouillon', 'Entwurf', 'Borrador', 'Rascunho', "Bản nháp", "Taslak", "Draf", "未完草稿", "Черновик", "Bozza"],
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
    guide2: ['参考', 'Guide', '見本', '참고', 'Modèle', 'Vorlage', 'Modelo', 'Modelo', "Hướng dẫn", "Kılavuz", "Panduan", "參考", "Правила", "Guida"],
    exit: ['返回', 'Back', '戻る', '뒤로', 'Retour', 'Zurück', 'Volver', 'Voltar', "Về", "Geri", "Kembali", "返回", "Назад", "Indietro"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    nextWork: [
      "换个蛋糕",
      "Next cake",
      "次のケーキ",
      "다음 케이크",
      "Autre gâteau",
      "Nächste Torte",
      "Otro pastel",
      "Outro bolo",
      "Đổi bánh",
      "Sonraki pasta",
      "Kue lain",
      "換個蛋糕",
      "Другой торт",
      "Altra torta",
    ],
    reviewGuide: [
      "左右拖动回看裱花，点继续接着看。",
      "Drag sideways to find a moment. Resume to watch from there.",
      "左右にドラッグして好きな場面を探し、再開して続きを見よう。",
      "좌우로 끌어 원하는 장면을 찾고 이어 보세요.",
      "Faites glisser pour choisir un instant et reprenez la lecture.",
      "Ziehe seitwärts zu einer Stelle und setze die Wiedergabe dort fort.",
      "Arrastra a los lados y reanuda desde ese momento.",
      "Arraste para os lados e continue desse ponto.",
      "Kéo ngang để tìm đoạn muốn xem rồi phát tiếp.",
      "İstediğin ana kaydır, oradan izlemeye devam et.",
      "Geser ke samping lalu lanjutkan dari sana.",
      "左右拖動回看擠花，點繼續接著看。",
      "Ведите вбок, чтобы найти нужный момент. Продолжите просмотр оттуда.",
      "Scorri di lato e riprendi dal punto che preferisci.",
    ],
    reviewKeys: [
      "空格或 P 暂停和继续，← 回到开头，→ 换个蛋糕，Esc 返回。",
      "Space or P pauses and resumes. ← rewinds, → switches cakes and Esc returns.",
      "スペースか P で一時停止と再開。← で最初に戻り、→ で次のケーキへ。Esc で戻る。",
      "스페이스나 P로 일시 정지와 재생. ←는 처음, →는 다음 케이크, Esc는 돌아가기예요.",
      "Espace ou P pour arrêter et reprendre. ← pour le début, → pour un autre gâteau, Échap pour revenir.",
      "Leertaste oder P für Pause und Wiedergabe. ← zum Anfang, → zur nächsten Torte, Esc zurück.",
      "Espacio o P para pausar y seguir. ← al inicio, → para otro pastel y Esc para volver.",
      "Espaço ou P para pausar e continuar. ← volta ao início, → troca o bolo e Esc sai.",
      "Phím cách hoặc P để dừng và phát tiếp. ← về đầu, → đổi bánh, Esc trở về.",
      "Boşluk veya P ile duraklat ve sürdür. ← başa alır, → pastayı değiştirir. Esc ile dön.",
      "Spasi atau P untuk jeda dan lanjutkan. ← ke awal, → ganti kue, Esc untuk kembali.",
      "空格或 P 暫停和繼續，← 回到開頭，→ 換個蛋糕，Esc 返回。",
      "Пробел или P ставит на паузу и продолжает показ. ← возвращает к началу, → меняет торт, Esc завершает просмотр.",
      "Spazio o P per fermare e riprendere. ← per l’inizio, → per cambiare torta, Esc per tornare.",
    ],
    keys: [
      "键盘 · 按住空格挤奶油，左右移花嘴，配合 Shift 微调。1–6 换色，S 慢转，P 暂停，R 重放，Enter 完成。",
      "Keyboard · Hold Space to pipe, move the nozzle with ← → and add Shift for fine control. Use 1–6 for colors, S to slow down, P to pause, R to repeat and Enter to finish.",
      "キーボード · スペース長押しで絞り、左右で口金を動かす。Shiftで微調整。1〜6で色、Sで低速、Pで一時停止、Rで繰り返し、Enterで完成。",
      "키보드 · 스페이스를 길게 눌러 크림을 짜고 좌우로 움직여요. Shift로 미세 조절해요. 1–6 색상, S 저속, P 일시 정지, R 반복, Enter 완성.",
      "Clavier · Maintenez Espace pour décorer. Déplacez la douille avec ← →, avec Maj pour affiner. 1 à 6 pour les couleurs, S pour ralentir, P pour la pause, R pour répéter, Entrée pour finir.",
      "Tastatur · Leertaste zum Spritzen halten. Mit ← → die Tülle bewegen, mit Umschalt genauer. 1–6 für Farben, S für Zeitlupe, P für Pause, R für Wiederholung, Enter zum Abschließen.",
      "Teclado · Mantén Espacio para decorar. Mueve la boquilla con ← → y añade Mayús para afinar. 1–6 cambia de color, S ralentiza, P pausa, R repite e Intro termina.",
      "Teclado · Segure Espaço para confeitar. Mova o bico com ← → e segure Shift para ajustar. 1–6 troca a cor, S reduz a velocidade, P pausa, R repete e Enter finaliza.",
      "Bàn phím · Giữ phím cách để bắt kem, ← → di chuyển đầu bắt kem, giữ thêm Shift để chỉnh nhẹ. 1–6 đổi màu, S quay chậm, P tạm dừng, R lặp lại, Enter hoàn tất.",
      "Klavye · Krema sıkmak için boşluk tuşunu basılı tut. Ucu ← → ile taşı, ince ayar için Shift de basılı olsun. 1–6 renk, S yavaşlat, P duraklat, R tekrarla, Enter bitir.",
      "Papan ketik · Tahan Spasi untuk menyemprot krim, gerakkan ujungnya dengan ← → dan tahan Shift agar lebih presisi. 1–6 untuk warna, S untuk melambat, P untuk jeda, R untuk mengulang, Enter untuk selesai.",
      "鍵盤 · 按住空白鍵擠奶油，左右移花嘴，配合 Shift 微調。1–6 換色，S 慢轉，P 暫停，R 重播，Enter 完成。",
      "Клавиатура · Удерживайте пробел, чтобы выдавить крем. Двигайте насадку клавишами ← →, с Shift точнее. 1–6 меняют цвет, S замедляет, P ставит на паузу, R повторяет, Enter завершает.",
      "Tastiera · Tieni premuto Spazio per decorare. Muovi il beccuccio con ← →, aggiungi Maiusc per regolarlo con precisione. 1–6 per i colori, S per rallentare, P per la pausa, R per ripetere, Invio per finire.",
    ],
    guide: [
      '按住画面就挤奶油，横拖改变花嘴离圆心的距离。让花嘴跟着虚线经过右侧的小圆环。松手会收尖，一整圈后自动停。',
      'Hold to pipe and drag horizontally to change the radius. Follow the guide through the ring on the right. Release for a tip. One full turn stops automatically.',
      '押して絞り、横に動かして半径を調整。右の輪で点線を追おう。離すと先が細くなり、一周で自動停止。',
      '꾹 눌러 짜고 가로로 끌어 반경을 바꿔요. 오른쪽 고리에서 점선을 따라가요. 놓으면 가늘어지고 한 바퀴 후 멈춰요.',
      'Pressez pour pocher et glissez horizontalement. Suivez les pointillés dans le cercle à droite. Relâchez pour affiner. Arrêt après un tour.',
      'Halte zum Spritzen, ziehe seitlich für den Radius. Folge der Vorlage am rechten Ring. Loslassen zieht eine Spitze. Nach einer Runde stoppt es.',
      'Mantén para decorar y desliza de lado para ajustar el radio. Sigue la guía en el aro derecho. Suelta para afinar. Se detiene al dar una vuelta.',
      'Segure para confeitar e deslize de lado para ajustar o raio. Siga o guia no aro direito. Solte para afinar. Para após uma volta.',
      "Nhấn giữ để bắt kem, kéo ngang để đổi khoảng cách đến tâm bánh. Dò theo nét đứt qua vòng nhỏ bên phải. Thả tay để tạo chóp. Hết một vòng, kem tự ngừng.",
      "Krema sıkmak için basılı tut. Merkeze yaklaşıp uzaklaşmak için yana kaydır. Kesik çizgiyi sağdaki küçük halkadan geçir. Bırakınca uç sivrilir. Bir tur dolunca kendiliğinden durur.",
      "Tahan untuk menyemprotkan krim. Geser ke samping untuk mengatur jarak dari pusat kue. Ikuti garis putus melalui cincin kecil di kanan. Lepas untuk meruncingkan ujung. Krim berhenti setelah satu putaran.",
      "按住畫面就擠奶油，橫拖改變花嘴離圓心的距離。讓花嘴跟著虛線經過右側的小圓環。鬆手會收尖，一整圈後自動停。",
      "Удерживайте палец, чтобы выдавить крем, и двигайте в стороны, меняя расстояние до центра. Ведите насадку по пунктиру через колечко справа. Отпустите для острого кончика. Через оборот подача остановится.",
      "Tieni premuto per spremere la panna. Scorri di lato per cambiare la distanza dal centro. Segui il tratteggio passando per l’anello a destra. Rilascia per formare una punta. Dopo un giro la panna si ferma.",
    ],
    extra: [
      '后面的蛋糕需要内外两层。换色重放会缩小手势，再转半瓣。也能自己重画一圈。撤销会取下上一笔。',
      'Later cakes need two layers. Replay shrinks and offsets your gesture in a new color. Draw by hand instead if you like. Undo removes a stroke.',
      '後半は二重に。色を変えて再生すると小さくずらして重ねます。手描きや一筆戻すこともできます。',
      '뒤에는 두 겹이 필요해요. 재생하면 색을 바꾸고 반 칸 옮겨 작게 그려요. 직접 그리거나 한 획 취소해도 돼요.',
      'Plus tard, faites deux couches. Rejouer réduit et décale le geste dans une autre couleur. Vous pouvez aussi redessiner ou annuler un trait.',
      'Später brauchst du zwei Lagen. Wiederholen verkleinert und versetzt die Geste in neuer Farbe. Zeichne selbst oder nimm einen Zug zurück.',
      'Luego se necesitan dos capas. Repetir reduce y desfasa el gesto en otro color. También puedes dibujar otra vuelta o deshacer.',
      'Depois faça duas camadas. Repetir reduz e desloca o gesto em outra cor. Também pode desenhar outra volta ou desfazer.',
      "Các bánh sau cần hai lớp. Lặp màu thu nhỏ nét vừa vẽ và xoay nửa cánh bằng màu khác. Bạn cũng có thể tự vẽ vòng trong. Hoàn tác để bỏ nét cuối.",
      "Sonraki pastalar iki katlı. Tekrar edince desen küçülür, yarım yaprak döner ve rengi değişir. İç halkayı kendin de çizebilirsin. Geri al son çizgiyi kaldırır.",
      "Kue berikutnya perlu dua lapisan. Ulangi untuk mengecilkan pola, memutarnya setengah kelopak dan mengganti warnanya. Bisa juga buat lingkaran dalam sendiri. Urungkan untuk menghapus goresan terakhir.",
      "後面的蛋糕需要內外兩層。換色重放會縮小手勢，再轉半瓣。也能自己重畫一圈。復原會取下上一筆。",
      "Дальше понадобится два слоя. При повторе рисунок станет меньше, повернётся на пол-лепестка и сменит цвет. Внутренний круг можно нарисовать вручную. Отмена убирает последний штрих.",
      "Le prossime torte hanno due strati. Ripeti rimpicciolisce il disegno, lo ruota di mezzo petalo e cambia colore. Puoi anche decorare a mano il giro interno. Annulla toglie l’ultimo tratto.",
    ],
    branch: ['自由裱花', 'Studio', '自由制作', '자유 장식', 'Atelier', 'Atelier', 'Taller', 'Ateliê', "Tự bắt kem", "Serbest süsle", "Hias bebas", "自由裱花", "Мастерская", "Decora"],
    pipe: [
      '按住一圈。左右滑，让花嘴靠近右侧的小圆环。',
      'Hold for a turn. Slide sideways toward the ring on the right.',
      '一周押して、左右に動かし右の輪を追おう。',
      '한 바퀴 누르고 좌우로 움직여 오른쪽 고리를 따라요.',
      'Maintenez un tour. Visez le cercle de droite en glissant.',
      'Halte eine Runde. Ziehe seitlich zum Ring rechts.',
      'Mantén una vuelta. Desliza hacia el aro derecho.',
      'Segure por uma volta. Deslize até o aro direito.',
      "Giữ trọn một vòng. Kéo ngang cho đui kem qua vòng nhỏ bên phải.",
      "Bir tur basılı tut. Ucu sağdaki halkaya doğru kaydır.",
      "Tahan satu putaran. Geser spuit ke cincin di kanan.",
      "按住一圈。左右滑，讓花嘴靠近右側的小圓環。",
      "Держите полный оборот и ведите насадку к колечку справа.",
      "Tieni premuto per un giro e guida la bocchetta all’anello a destra.",
    ],
    pipeFree: [
      '按住挤奶油，横拖画花瓣，重放添一层。',
      'Hold to pipe. Slide for petals. Replay adds a layer.',
      '押して絞り、横に動かして花びらに。再生で重ねます。',
      '눌러 짜고 가로로 끌어 꽃잎을 그려요. 재생하면 겹쳐요.',
      'Pressez, glissez pour les pétales, rejouez pour doubler.',
      'Halte und ziehe für Blüten. Wiederholen fügt eine Lage hinzu.',
      'Mantén y desliza para dibujar pétalos. Repite para otra capa.',
      'Segure e deslize para fazer pétalas. Repita para outra camada.',
      "Giữ để bắt kem, kéo ngang vẽ cánh hoa. Lặp màu thêm lớp.",
      "Basılı tutup yana kaydır, taç yapraklar çiz. Tekrarla ve bir kat ekle.",
      "Tahan dan geser untuk membuat kelopak. Ulangi untuk menambah lapisan.",
      "按住擠奶油，橫拖畫花瓣，重放添一層。",
      "Удерживайте и ведите вбок. Повторите лепестки вторым слоем.",
      "Tieni premuto e scorri per i petali. Ripeti per un altro strato.",
    ],
    layer: [
      '再点换色重放，或沿内圈亲手挤一层。',
      'Replay in a new color or pipe the inner ring by hand.',
      '色を変えて重ねるか、内側を自分で絞ろう。',
      '색을 바꿔 재생하거나 안쪽을 직접 짜요.',
      'Rejouez en couleur ou tracez le tour intérieur.',
      'Wiederhole in Farbe oder zeichne die innere Runde.',
      'Repite en otro color o dibuja el aro interior.',
      'Repita em outra cor ou desenhe a volta interna.',
      "Lặp màu hoặc tự bắt kem theo vòng trong.",
      "Başka renkle tekrarla veya iç halkayı kendin çiz.",
      "Ulangi dengan warna lain atau hias bagian dalam sendiri.",
      "再點換色重放，或沿內圈親手擠一層。",
      "Повторите другим цветом или украсьте внутренний круг сами.",
      "Ripeti con un altro colore o decora a mano il giro interno.",
    ],
    repeat: ['换色重放', 'Layer', '重ねる', '겹치기', 'Doubler', 'Doppeln', 'Repetir', 'Repetir', "Lặp màu", "Tekrarla", "Ulangi", "換色重放", "Повторить", "Ripeti"],
    slow: ['慢转', 'Slow', '低速', '느리게', 'Lent', 'Langsam', 'Lento', 'Lento', "Xoay chậm", "Yavaş", "Pelan", "慢轉", "Медленно", "Lento"],
    pause: ['停转', 'Pause', '止める', '멈춤', 'Pause', 'Pause', 'Pausa', 'Pausar', "Dừng", "Duraklat", "Jeda", "停轉", "Пауза", "Pausa"],
    seam: [
      '对齐起点收尾，沿点线补上缺口。',
      'Meet the first dot and fill any gaps along the guides.',
      '始点に合わせて点線の隙間を埋めよう。',
      '시작점을 맞추고 빈 곳을 채워요.',
      'Rejoignez le début et comblez les vides.',
      'Schließe die Naht und fülle die Lücken.',
      'Une los extremos y completa los huecos.',
      'Una as pontas e complete as lacunas.',
      "Nối về điểm đầu và lấp chỗ trống dọc nét đứt.",
      "Başlangıç noktasına dön. Çizgide kalan boşlukları doldur.",
      "Sambungkan ke titik awal dan isi celah di garis putus.",
      "對齊起點收尾，沿點線補上缺口。",
      "Вернитесь к первой точке и заполните пробелы по пунктиру.",
      "Torna al punto di partenza e riempi i vuoti lungo il tratteggio.",
    ],
    full: [
      '奶油已挤满，试试撤销或保存。',
      'Cake full. Undo or save your work.',
      'いっぱいです。戻すか保存しよう。',
      '다 찼어요. 취소하거나 저장하세요.',
      'Gâteau plein. Annulez ou gardez.',
      'Voll. Nimm eine Lage zurück oder speichere.',
      'Pastel lleno. Deshaz o guarda.',
      'Bolo cheio. Desfaça ou salve.',
      "Bánh đầy kem rồi. Hoàn tác hoặc lưu bánh nhé.",
      "Pasta doldu. Son çizgiyi geri al veya kaydet.",
      "Kue sudah penuh. Urungkan atau simpan kue.",
      "奶油已擠滿，試試復原或儲存。",
      "Торт заполнен. Отмените штрих или сохраните работу.",
      "La torta è piena. Annulla l’ultimo tratto o salva.",
    ],
    petalTip: [
      '点花心改重放角度，横拖挤花，换色重放。',
      'Tap the center to set repeat spacing. Slide, then replay in color.',
      '花の中心で角度を調整。横に絞って色替え再生。',
      '꽃 중심으로 반복 각도를 바꾸고 옆으로 짜고 색을 바꿔요.',
      'Touchez le cœur pour l’angle. Glissez et rejouez en couleur.',
      'Tippe für den Winkel auf die Mitte. Ziehe und wiederhole in Farbe.',
      'Toca el centro para cambiar el ángulo. Desliza y repite en color.',
      'Toque no centro para ajustar o ângulo. Deslize e repita em cores.',
      "Chạm nhụy để đổi góc lặp. Kéo ngang bắt kem rồi lặp màu.",
      "Tekrar açısı için çiçeğin ortasına dokun. Yana kaydırıp tekrarla.",
      "Ketuk tengah bunga untuk mengatur sudut. Geser lalu ulangi.",
      "點花心改重放角度，橫拖擠花，換色重放。",
      "Нажмите на серединку цветка, чтобы изменить угол повтора.",
      "Tocca il centro per regolare l’angolo, poi scorri e ripeti.",
    ],
    exhibit: [
      '重看裱花',
      'Watch piping',
      '絞り方を見る',
      '짜는 과정 보기',
      'Voir le geste',
      'Verzierung ansehen',
      'Ver decoración',
      'Ver confeitaria',
      "Xem lại cách bắt kem",
      "Süslemeyi izle",
      "Putar ulang hiasan",
      "重看裱花",
      "Как украшали торт",
      "Rivedi la decorazione",
    ],
    sealed: [
      '首尾相接，花环合上了。',
      'The ends meet. A complete ring!',
      '端がつながって輪になりました。',
      '양 끝이 만나 고리가 됐어요.',
      'Les extrémités forment un anneau.',
      'Beide Enden bilden einen Ring.',
      'Los extremos forman un anillo.',
      'As pontas formaram um anel.',
      "Hai đầu gặp nhau, vòng hoa khép kín rồi!",
      "Uçlar birleşti, çiçek halkası tamam!",
      "Ujungnya bertemu. Lingkaran bunga sudah lengkap!",
      "首尾相接，花環合上了。",
      "Концы сошлись. Венок готов!",
      "Le estremità si toccano, la ghirlanda è completa!",
    ],
    join: [
      '接着挤。用原色在收尖处按下，就能续上这圈。',
      'Press near the tip in the same color to continue this ring.',
      '同じ色で先端付近を押すと続きを絞れます。',
      '같은 색으로 끝 부분을 누르면 이어 짤 수 있어요.',
      'Même couleur, appuyez près de la pointe pour continuer.',
      'Mit gleicher Farbe an der Spitze ansetzen und fortfahren.',
      'Pulsa cerca de la punta con el mismo color para continuar.',
      'Toque perto da ponta com a mesma cor para continuar.',
      "Dùng màu cũ và nhấn gần chóp để nối tiếp vòng kem.",
      "Aynı rengi seçip krema ucunun kaldığı yere basarak devam et.",
      "Pilih warna yang sama lalu tekan dekat ujung untuk melanjutkan.",
      "接著擠。用原色在收尖處按下，就能續上這圈。",
      "Выберите тот же цвет и нажмите у кончика крема, чтобы продолжить.",
      "Scegli lo stesso colore e premi vicino alla punta per continuare il giro.",
    ],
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
  const ease = x => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
  function badge(x, y, k, color = green) {
    at(x, y, () => {
      circle(0, 0, 15, color, white, 2);
      label(0, 1, k, 18, white);
    });
  }
  function fitText(x, y, s, size = 21, width = 180, k = ink) {
    C.save();
    C.font = '600 ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif';
    C.fillStyle = k;
    C.textAlign = 'center';
    C.textBaseline = 'middle';
    C.fillText(s, x, y, width);
    C.restore();
  }
  function choice(x, y, checked, fn, w = 66, h = w) {
    at(x, y, () => {
      box(
        -w / 2,
        -h / 2,
        w,
        h,
        15,
        checked ? '#e7efdb' : white,
        checked ? green : '#b8a486',
        checked ? 3 : 1.7,
      );
      fn();
    });
  }
  function pulse(x, y, z = 1) {
    at(
      x,
      y,
      () => {
        circle(0, 0, 12, white, '#97623e', 2);
        dot(0, 0, 5, red);
      },
      0,
      z,
    );
  }
  const saveKey = 'boopland:' + slug + ':v1';
  let book, blocked = false;
  let level = 0,
    free = false,
    S,
    U = {},
    history = [],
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
  let journal, future = [], beforeChange = null;
  function restoreBook(seed) {
    journal = window.BooplandWorkshopBook({
      storage: () => F?.storage ?? window.BooplandStorage ?? localStorage,
      key: saveKey, serial, count, story, valid: app.valid,
    }, seed);
    book = journal.book;
    level = F?.pick(count) ?? book.level;
  }
  function persist(passive = false) {
    // A full turn ends automatically even if the finger is still down.
    if (!S || (active !== null && !app.committed()) || app.review()) return;
    if (beforeChange) {
      if (beforeChange[1] !== paletteIndex || JSON.stringify(beforeChange[0]) !== JSON.stringify(S)) {
        history.push(beforeChange);
        if (history.length > 48) history.shift();
        future.length = 0;
      }
      beforeChange = null;
    }
    const draft = { level, free, S: clone(S), paletteIndex };
    blocked = !journal.save(draft, history, future, passive);
  }
  function remember() {
    beforeChange ??= [clone(S), paletteIndex];
  }
  function resume() {
    U = {};
    if (app.resume) app.resume();
  }
  function travel(from, to) {
    if (active !== null || !from.length) return;
    to.push([clone(S), paletteIndex]);
    if (to.length > 48) to.shift();
    [S, paletteIndex] = from.pop();
    lastFlash = '';
    resume();
    commit();
  }
  function undo() {
    if (active !== null) return;
    if (app.review?.()) return app.reviewUndo?.();
    if (app.deskUndo?.()) return;
    travel(history, future);
  }
  function redo() {
    if (active !== null) return;
    if (app.review?.()) return app.reviewRedo?.();
    if (app.deskRedo?.()) return;
    travel(future, history);
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent = (free ? t('free') : t('menu') + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent = t(!story && free ? 'regular' : 'branch');
    $('points').textContent = free ? '✧' : stars(book.stars[level] || 0);
    const note = F?.saveNote || (blocked ? window.BooplandI18n.t('common.sessionOnly') : '');
    if ($('session').textContent !== note) $('session').textContent = note;
    canvas.setAttribute('aria-description', t(app.review?.() ? 'reviewKeys' : 'keys'));
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    const review = app.review?.();
    $('undo').disabled = review ? !app.reviewCanUndo?.() : !history.length;
    $('redo').disabled = review ? !app.reviewCanRedo?.() : !future.length;
    $('reset').disabled = !!review;
    $('pick').disabled = !!review;
    $('branch').disabled = !!review;
    $('gallery').disabled = !!review;
    $('main').textContent = t(app.button?.() || 'done');
    tools = app.tools?.() || [];
    const wrap = $('extras');
    if (wrap.children.length !== tools.length)
      wrap.replaceChildren(...tools.map((_, i) => button('', () => tools[i]?.[1]())));
    tools.forEach(([key, _, on, disabled], i) => {
      let b = wrap.children[i];
      b.textContent = t(key);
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
  function start(i = level, blank = false, recover = false) {
    journal.sync();
    if (recover && book.draft) i = book.draft.level;
    const page = journal.page(i, blank);
    active = beforeChange = null;
    history = page ? clone(page.trail) : [];
    future = page ? clone(page.redo) : [];
    lastFlash = '';
    level = page?.draft.level ?? i;
    free = blank;
    paletteIndex = page?.draft.paletteIndex ?? level % 5;
    S = page ? clone(page.draft.S) : app.init();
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
      app.keyArt();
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
  let gesture = null;
  function abortGesture() {
    if (active === null) return;
    const id = active;
    active = null;
    if (id >= 0 && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (gesture && !app.committed?.()) {
      [S, paletteIndex] = gesture;
      beforeChange = null;
      gesture = null;
      app.abort?.();
      resume();
    }
    gesture = null;
    lastFlash = '';
    refresh();
    request();
  }
  function handle(e) {
    if (active !== null && active !== e.pointerId) return;
    if (e.type !== 'pointerdown' && active === null) return;
    let { x, y } = eventPoint(e);
    if (e.type === 'pointerdown') {
      if (e.button !== 0 || active !== null) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      gesture = app.review?.() || app.immediate?.() ? null : [clone(S), paletteIndex];
      app.down?.(x, y);
    } else if (active !== null) {
      if (e.type === 'pointermove') app.move?.(x, y);
      else if (e.type !== 'pointerup') return abortGesture();
      else {
        active = null;
        gesture = null;
        app.up?.(x, y, false);
        persist();
      }
    }
    refresh();
    request();
  }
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
    if (app.review?.()) {
      panel(t('exhibit'), help);
      sheet.append(
        element('p', t('reviewGuide')),
        element('p', t('reviewKeys'), 'keys'),
        button(t('resume'), close, 'prime'),
      );
      return;
    }
    panel(t('help'), help);
    sheet.append(element('p', t('desc')), element('p', t('guide')));
    if (text.extra) sheet.append(element('p', t('extra')), element('p', t('shapeHelp')));
    if (text.rules) sheet.append(element('h2', t('branch')), element('p', t('rules')));
    sheet.append(element('p', t('keys'), 'keys'), button(t('resume'), close, 'prime'));
  }
  function visit(i, blank = false) {
    if (i !== level || blank !== free) start(i, blank);
  }
  function openCopy(item) {
    visit(item.level, item.free);
    remember();
    S = clone(item.S);
    paletteIndex = item.paletteIndex;
    active = null;
    lastFlash = '';
    resume();
    commit();
  }
  function menu() {
    journal.sync();
    panel(t('menu'), menu);
    const grid = element('div', '', 'grid');
    for (let i = 0; i < count; i++) {
      const b = button(
        String(i + 1),
        () => {
          close();
          visit(i);
        },
        i === level && !free ? 'on' : '',
      );
      if (story && i && !book.stars[i - 1]) b.disabled = true;
      if (i === level && !free) b.setAttribute('aria-current', 'true');
      const saved = journal.page(i, false);
      if (saved?.trail.length || saved?.redo.length) {
        b.classList.add('draft');
        b.title = t('draft');
        b.setAttribute('aria-label', t('draft') + ' · ' + (i + 1) + ' · ' + stars(book.stars[i] || 0));
      }
      b.append(element('small', stars(book.stars[i] || 0)));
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
            visit(book.pages.free?.draft.level ?? level, true);
          },
          'free',
        ),
      );
  }
  function imageOf(code, item) {
    const before = [S, U, paletteIndex, level, free, drawScale],
      origWidth = canvas.width,
      origHeight = canvas.height;
    if (item) {
      S = item.S;
      U = {};
      paletteIndex = item.paletteIndex;
      level = item.level;
      free = item.free;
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
    [S, U, paletteIndex, level, free, drawScale] = before;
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
    const item = { S: clone(S), level, free, paletteIndex };
    if (JSON.stringify(book.list[0]) !== JSON.stringify(item)) book.list.unshift(item);
    book.list.length = min(book.list.length, 12);
    persist();
  }
  function album() {
    journal.sync();
    panel(t('album'), album);
    const list = element('div', '', 'gallery');
    book.list.forEach((item, j) => {
      const btn = button('', () => inspect(j));
      btn.append(
        pict(imageOf('thumb', item)),
        element('small', item.free ? t('free') : String(item.level + 1)),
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
            lastFlash = '';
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
        openCopy(item);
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
    const targets = book.stars,
      limit = count;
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
        if (free) {
          remember();
          S = app.init();
          resume();
          commit();
        } else visit((level + 1) % limit);
      },
      'prime',
    );
    sheet.append(score || free ? row(again, next) : button(t('back'), close, 'prime'));
  }
  const app = (() => {
    const tau = 2 * pi,
      center = [240, 215],
      colors = ['#e88b87', '#fff4c8', '#98c6ac', '#c1a2ca', '#a16d4d', '#edbd5d'];
    const petals = [0, 1, 2, 3, 4, 5, 2, 6, 3, 7, 0, 2, 3, 4, 3, 5, 6, 4, 7, 8];
    const guides = () => (level >= 10 ? 2 : 1);
    const offset = () => pi / max(1, free ? S.gaps || 4 : petals[level]);
    const xy = (a, r) => [r * cos(a), r * sin(a)];
    function radial(a, layer = 0) {
      if (layer) return radial(a - offset()) * 0.61;
      const j = petals[level],
        rise = level >= 6 ? 32 : 21;
      return (
        114 +
        (j ? rise * cos(j * a + 0.2) : 0) +
        (level === 6 || level === 14 || level === 17 ? 8 * sin(a * 3) : 0)
      );
    }
    const target = i => range(145, j => xy((j * tau) / 144, radial((j * tau) / 144, i)));
    const current = () => (!free && guides() === 2 && (U.metrics ??= grade())[0] >= 0.78 ? 1 : 0);
    function tail() {
      const stroke = S.lines.at(-1),
        dots = stroke?.dots;
      if (!stroke || stroke.color !== S.color || dots.length >= 221 || !S.paused) return null;
      const [a, r] = dots.at(-1);
      if (abs(a - S.phase) > tau / 215) return null;
      return { stroke, a, r };
    }
    const allowance = () => (level < 2 ? 40 : level < 8 ? 33 : 29);
    function grade() {
      if (free) return [1];
      const layers = range(guides(), () => range(72, () => 0));
      for (const { dots } of S.lines)
        for (const [a, r] of dots) {
          const j = ((round((a * 72) / tau) % 72) + 72) % 72;
          for (let i = 0; i < layers.length; i++)
            for (let d = -1; d <= 1; d++) {
              let k = (j + d + 72) % 72;
              const diff = abs(r - radial((k * tau) / 72, i));
              layers[i][k] = max(layers[i][k], clamp(1 - (diff - 9) / allowance(), 0, 1));
            }
        }
      return layers.map(a => a.reduce((s, v) => s + v, 0) / a.length);
    }
    function sealed() {
      const dots = S.lines.at(-1)?.dots;
      return dots?.length >= 215 && abs(dots[0][1] - dots.at(-1)[1]) <= 9;
    }
    function demonstrator() {
      const data = book.list[U.movie],
        before = [S, paintOnly, level, free, paletteIndex];
      S = data.S;
      paintOnly = true;
      level = data.level;
      free = data.free;
      paletteIndex = data.paletteIndex;
      cake();
      at(...center, () =>
        S.lines.forEach((stroke, j) => {
          if (U.percent > j) cream(stroke, min(1, U.percent - j));
        }),
      );
      [S, paintOnly, level, free, paletteIndex] = before;
      line('M66 430h348', '#c9ae89', 5);
      line('M66 430h' + 348 * min(1, U.percent / data.S.lines.length), green, 5);
    }
    function cream(lineData, portion = 1) {
      const arr = lineData.dots.slice(0, max(1, round(portion * lineData.dots.length)));
      const xys = arr.map(([a, r]) => xy(a, r)),
        inked = colors[lineData.color],
        p = soften(xys);
      if (!xys.length) return;
      if (xys.length < 3) {
        dot(...xys[0], 8, inked);
        return;
      }
      at(1, 3, () => line(p, '#7534122e', 23));
      line(p, '#935f44', 21);
      line(p, inked, 19);
      for (let d of [-5, 0, 5]) {
        line(soften(arr.map(([a, r]) => xy(a, r + d))), d < 0 ? '#72391c30' : '#fffee091', 2.6);
      }
      for (let i = 0; i < xys.length - 1; i += 4) {
        const [x, y] = xys[i],
          [xx, yy] = xys[i + 1];
        at(x, y, () => line('M-3 -7Q4 0 -3 7', '#fff7d895', 1.9), Math.atan2(yy - y, xx - x));
      }
      const [a, r] = arr.at(-1);
      at(
        ...xys.at(-1),
        () => {
          path('M-6 8Q3 8 14 -5L20 -6Q4 -12 -5 -8', inked, null);
        },
        a + pi / 2,
      );
    }
    function cake() {
      let [x, y] = center;
      shadow(x, y + 173, 153, 19);
      at(
        x,
        y,
        () => {
          ellipse(0, 6, 191, 190, '#c4a17c', ink, 2);
          circle(0, 0, 191, mix(0, -140, 5, 160, '#fffefa', '#d2dbcb'), '#887660', 2.4);
          circle(0, 0, 181, '#f3e8c8', '#92a995', 3.2);
          circle(0, 5, 167, '#bf7c48', '#985935', 2.6);
          circle(0, -1, 167, mix(0, -149, 0, 166, '#f9d796', '#fee5ba'), '#a97652', 2);
          circle(0, 0, 158, '#ffeecd', '#efc992', 3);
          const r = random(271);
          for (let i = 0; i < 85; i++) {
            let a = r() * tau;
            dot(...xy(a, 159 + r() * 5), r() * 2 + 0.4, '#bb794894');
          }
          for (let i = 0; i < 24; i++)
            at(
              ...xy((i * pi) / 12, 174),
              () => ellipse(0, 0, 5, 2.9, white, '#c8a571', 0.8),
              (i * pi) / 12 + pi / 2,
            );
          for (let i = 0; i < 6; i++)
            at(
              0,
              0,
              () => {
                ellipse(0, -15, 7, 16, i % 2 ? '#87ad87' : '#98c49e', green, 1.3);
                line('M0 0V-24', white, 1.3);
              },
              (i * pi) / 3,
            );
          flower(0, 0, 1.03, '#e7897a', 0.3);
          for (let i = 0; i < 3; i++) dot(6 * cos((i * tau) / 3), 6 * sin((i * tau) / 3), 3.4, white);
        },
        paintOnly ? 0 : -S.phase,
      );
    }
    // A soft radial brush deforms the player's actual bead samples, including across a closed seam.
    function bend(index, bead, original, amount) {
      const wrap = original.length === 221 && abs(original[0][1] - original.at(-1)[1]) <= 9;
      S.lines[index].dots = original.map(([a, r], i) => {
        let gap = abs(i - bead);
        if (wrap) gap = min(gap, 220 - gap);
        const weight = gap >= 18 ? 0 : 0.5 + 0.5 * cos(pi * gap / 18);
        return weight && Math.abs(amount) >= 0.5 ? [a, clamp(round(r + amount * weight), 24, 154)] : [a, r];
      });
      U.metrics = grade();
    }
    function grip(x, y) {
      let near = 26;
      S.lines.forEach(({ dots }, index) => dots.forEach(([a, r], bead) => {
        const [dx, dy] = xy(a - S.phase, r);
        const d = dist(x, y, center[0] + dx, center[1] + dy);
        if (d > near) return;
        near = d;
        U.index = index;
        U.bead = bead;
        U.pull = { dots, radius: dist(x, y, ...center) };
      }));
      if (U.pull) remember();
    }
    function draw() {
      if (U.movie != null && !paintOnly) return demonstrator();
      cake();
      const [x, y] = center,
        a = S.phase,
        working = U.hold || U.replay,
        pass = U.hold ? U.pass : current();
      at(
        x,
        y,
        () => {
          S.lines.forEach((v, j) => cream(v, j === S.lines.length - 1 && U.replay ? U.t / U.end : 1));
          if (paintOnly) return;
          if (!free)
            for (let i = 0; i < guides(); i++)
              if (pass === i || !S.lines.length) {
                let p = chain(target(i));
                line(p, '#fff9e2a8', 4);
                line(p, i === 0 ? '#a86447' : '#547969', 2.3, [5, 8]);
              }
          if (U.hold) circle(...xy(...S.lines.at(-1).dots[0]), 12, null, green, 3);
        },
        paintOnly ? 0 : -a,
      );
      if (paintOnly) return;
      const rr = U.hold ? S.lines.at(-1).dots.at(-1)[1] : (tail()?.r ?? U.radius ?? 114);
      const color = colors[S.color];
      if (U.shape) {
        const [a, r] = S.lines[U.index].dots[U.bead];
        const [dx, dy] = xy(a - S.phase, r);
        at(x + dx, y + dy, () => {
          circle(0, 0, 12, '#fff4c866', green, 3);
          line('M-15 -5l-6 5 6 5M15 -5l6 5 -6 5', green, 3);
        }, a - S.phase);
      }
      if (!free && !U.shape) circle(x + radial(a, pass), y, 15, '#fffde1a8', green, 3.2);
      if (!U.replay && !U.shape)
        at(
          x + rr,
          y,
          () => {
            path('M-7 -4L-15 -37L16 -37L7 -4Z', '#c7dbdb', ink, 1.8);
            path(
              'M-14 -37Q-48 -59 -27 -97Q-19 -110 -11 -118L-14 -134L4 -129L16 -133L11 -117Q54 -71 16 -37Z',
              color,
              ink,
              2.2,
            );
            line('M-20 -86Q-31 -66 -15 -50', '#fff8ce9c', 4);
            line('M-11 -116Q0 -110 11 -117', ink, 4);
            circle(0, -1, 6, color);
          },
          0.24,
          0.78,
        );
      for (let i = 0; i < 6; i++)
        at(90 + i * 60, 430, () => {
          circle(0, 0, 20, colors[i], S.color === i ? green : '#b48866', S.color === i ? 3.6 : 1.5);
          line('M-10 2Q-15 -10 1 -11', '#fffae7c2', 3);
          if (S.color === i) mark(15, -13, true, 9);
        });
      if (U.hold && U.t > U.end * 0.79) {
        const start = S.lines.at(-1).dots[0][1];
        line(
          'M' + (x + rr) + ' ' + (y + 18) + 'H' + (x + start),
          abs(start - rr) < 10 ? green : red,
          3.3,
          [4, 4],
        );
        line('M' + (x + start) + ' ' + (y + 9) + 'v19', green, 3);
      }
      if (free) badge(266, 191, '×' + (S.gaps || 4));
      if (working) line('M20 12H' + (20 + 440 * clamp(U.t / U.end, 0, 1)), green, 5);
    }
    const radius = x => round(clamp(114 + (x - 354) * 0.99, 34, 154));
    function up(x, y) {
      if (U.pull) {
        if (Number.isFinite(x) && Number.isFinite(y)) app.move(x, y);
        U.pull = null;
        return;
      }
      if (!U.hold) return;
      U.hold = false;
      S.paused = true;
      U.metrics = grade();
      commit();
    }
    function repeat() {
      if (!S.lines.length || U.hold || U.replay) return;
      if (S.lines.length >= 10) return flash('full');
      remember();
      const src = S.lines.at(-1),
        next = (src.color + 1) % colors.length;
      const shade = S.color === src.color ? next : S.color;
      const ratio = src.dots.reduce((a, p) => a + p[1], 0) / src.dots.length < 70 ? 1.37 : 0.61;
      S.lines.push({
        dots: src.dots.map(([a, r]) => [a + offset(), clamp(round(r * ratio), 24, 153)]),
        color: shade,
      });
      S.color = shade;
      S.paused = true;
      U = { replay: true, t: 0, end: reduce.matches ? 120 : 1550 };
      commit();
    }
    function metrics() {
      return (U.metrics ??= grade()).map(v => round(v * 100) + '%').join(' · ');
    }
    let nozzle = 354, slide = null;
    return {
      init: () => ({ lines: [], color: 0, phase: 0, paused: reduce.matches, slow: false }),
      key(k, shift) {
        const i = Number(k) - 1;
        if (U.movie != null) {
          if (k === 'p' || k === ' ') useTool(0);
          else if (k === 'arrowright') useTool(1);
          else if (k === 'arrowleft') playAt(66, 215);
          else return false;
          return true;
        }
        if (U.replay) return false;
        if (active == null && k === 'e') {
          useTool(3);
          return true;
        }
        if (U.shape) {
          const dots = S.lines[U.index].dots;
          if (k === 'arrowup' || k === 'arrowdown') {
            mutate(() => bend(U.index, U.bead, dots, (shift ? 1 : 6) * (k === 'arrowup' ? 1 : -1)));
          } else if (k === 'arrowleft' || k === 'arrowright') {
            U.bead += (k === 'arrowright' ? 1 : -1) * (shift ? 1 : 5);
            if (U.bead < 0 || U.bead >= dots.length) {
              const back = U.bead < 0;
              U.index = (U.index + (back ? -1 : 1) + S.lines.length) % S.lines.length;
              U.bead = back ? S.lines[U.index].dots.length - 1 : 0;
            }
          } else return false;
          return true;
        }
        if (k === 'arrowleft' || k === 'arrowright') {
          if (slide?.key === k) return true;
          const dir = k === 'arrowright' ? 1 : -1;
          nozzle = clamp(nozzle + dir * (shift ? 1 : 4), 273, 394);
          slide = { key: k, speed: dir * (shift ? 0.045 : 0.225), delay: 85 };
          if (U.hold) this.move(nozzle);
        } else if (active !== null) return false;
        else if (k === ' ') {
          active = -1;
          gesture = [clone(S), paletteIndex];
          lastFlash = '';
          this.down(nozzle, 215);
          if (!U.hold) {
            active = null;
            gesture = null;
          }
          refresh();
        } else if (i >= 0 && i < 6) playAt(90 + i * 60, 425);
        else if (free && k === 'g') playAt(...center);
        else if (k === 's') useTool(0);
        else if (k === 'p') useTool(1);
        else if (k === 'r') useTool(2);
        else return false;
        return true;
      },
      keyArt() {
        if (U.movie != null || U.shape) return;
        const x = center[0] + radius(nozzle);
        for (let i = 0; i < 6; i++) keyMark(90 + i * 60, 445, i + 1, S.color === i);
        line('M' + (x - 7) + ' 184l7 9l7 -9', '#fff9e6', 7);
        line('M' + (x - 7) + ' 184l7 9l7 -9', ink, 3);
      },
      draw,
      down(x, y) {
        if (U.movie != null) {
          U.percent = clamp((x - 66) / 348, 0, 1) * book.list[U.movie].S.lines.length;
          U.play = false;
          return;
        }
        if (U.replay) return;
        if (U.shape) return grip(x, y);
        if (free && dist(x, y, ...center) < 30) return mutate(() => (S.gaps = ((S.gaps || 4) % 8) + 1));
        if (y >= 399) {
          S.color = clamp(round((x - 90) / 60), 0, 5);
          return;
        }
        const r = radius(x),
          edge = tail(),
          resumeLine = edge && abs(edge.r - r) <= 13;
        if (!resumeLine && S.lines.length >= 10) return flash('full');
        remember();
        const duration = S.slow ? 12800 : 6700,
          source = resumeLine ? edge.stroke.dots : null;
        const time = source ? (duration * (source.length - 1)) / 220 : 0;
        U = {
          hold: true,
          t: time,
          end: duration,
          pass: current(),
          start: source ? source[0][0] : S.phase,
          desired: r,
          radius: r,
          metrics: grade(),
        };
        S.paused = false;
        if (!source) S.lines.push({ dots: [[S.phase, r]], color: S.color });
      },
      move(x, y) {
        if (U.pull) return bend(U.index, U.bead, U.pull.dots, dist(x, y, ...center) - U.pull.radius);
        if (U.hold) U.desired = radius(x);
        if (U.movie != null) U.percent = clamp((x - 66) / 348, 0, 1) * book.list[U.movie].S.lines.length;
      },
      up,
      stopSlide(key) {
        if (!key || slide?.key === key) slide = null;
      },
      step(dt) {
        // Short taps nudge the nozzle. Holding an arrow should feel the same
        // regardless of the keyboard's configured repeat delay and rate.
        if (slide) {
          slide.delay -= dt;
          if (slide.delay < 0) {
            nozzle = clamp(nozzle + min(-slide.delay, dt) * slide.speed, 273, 394);
            if (U.hold) this.move(nozzle);
          }
          request();
        }
        if (U.movie != null) {
          if (!U.play) return false;
          U.percent += dt / 1800;
          if (U.percent >= book.list[U.movie].S.lines.length + 0.62) U.percent = 0;
          return true;
        }
        if (U.hold) {
          U.t = min(U.end, U.t + dt);
          const line = S.lines.at(-1),
            f = U.t / U.end;
          U.radius += (U.desired - U.radius) * min(1, dt / 56);
          S.phase = U.start + f * tau;
          while (line.dots.length <= f * 220)
            line.dots.push([U.start + (line.dots.length * tau) / 220, round(U.radius)]);
          if (f >= 1) up();
          return true;
        }
        if (U.replay) {
          U.t += dt;
          if (U.t >= U.end) {
            U = { metrics: grade() };
            commit();
            return false;
          }
          return true;
        }
        if (!S.paused) {
          S.phase = (S.phase + (dt * tau) / (S.slow ? 12800 : 6700)) % tau;
          return true;
        }
      },
      committed: () => U.t !== undefined && U.t === U.end && !U.hold,
      review: () => U.movie != null,
      exhibit() {
        U = { movie: 0, percent: 0, play: true };
      },
      button: () => (U.movie != null ? 'exit' : 'done'),
      status: () =>
        U.movie != null
          ? U.movie + 1 + ' / ' + book.list.length
          : free
            ? S.lines.length + ' / 10'
            : metrics(),
      tip: () =>
        t(
          U.movie != null
            ? 'reviewGuide'
            : U.shape ? 'shapeNow'
            : free
              ? 'petalTip'
              : tail() && !U.hold
                ? 'join'
                : sealed() && min(...(U.metrics ?? grade())) > 0.85
                  ? 'sealed'
                  : guides() === 2 && S.lines.length === 1
                    ? 'layer'
                    : S.lines.length
                      ? 'seam'
                      : 'pipe',
        ),
      tools: () =>
        U.movie != null
          ? [
              [
                U.play ? 'pause' : 'resume',
                () => {
                  U.play = !U.play;
                  request();
                  refresh();
                },
              ],
              [
                'nextWork',
                () => {
                  U = { movie: (U.movie + 1) % book.list.length, percent: 0, play: true };
                  request();
                  refresh();
                },
              ],
            ]
          : [
              [
                'slow',
                () => {
                  S.slow = !S.slow;
                  commit();
                },
                S.slow,
                !!U.replay,
              ],
              [
                S.paused ? 'resume' : 'pause',
                () => {
                  S.paused = !S.paused;
                  commit();
                },
                S.paused,
                !!U.replay || !!U.shape,
              ],
              ['repeat', repeat, false, !S.lines.length || !!U.replay],
              ['shape', () => {
                if (active != null || !S.lines.length || U.replay) return;
                slide = null;
                S.paused = true;
                U = U.shape ? {} : { shape: true, index: S.lines.length - 1, bead: 0 };
                commit();
              }, !!U.shape, !S.lines.length || !!U.replay],
            ],
      feedback: () => (free ? '' : metrics()),
      go() {
        if (U.movie != null) {
          U = {};
          return;
        }
        if (U.replay) return;
        if (!S.lines.length) return flash('pipe');
        S.paused = true;
        const q = min(...grade()),
          score = q >= 0.84 ? 3 : q >= 0.65 ? 2 : q >= 0.39 ? 1 : 0;
        finished(score, score < 3 && !free ? 'seam' : '');
      },
      valid(s) {
        return (
          Number.isFinite(s.phase) &&
          Number.isInteger(s.color) &&
          !!colors[s.color] &&
          Array.isArray(s.lines) &&
          s.lines.length <= 10 &&
          s.lines.every(
            v =>
              v &&
              Number.isInteger(v.color) &&
              !!colors[v.color] &&
              Array.isArray(v.dots) &&
              v.dots.length > 0 &&
              v.dots.length <= 221 &&
              v.dots.every(
                p =>
                  Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && p[1] >= 20 && p[1] <= 160,
              ),
          )
        );
      },
    };
  })();
  $('pick').onclick = () => {
    if (active === null) menu();
  };
  window.addEventListener('keyup', e => app.stopSlide(e.key.toLowerCase()));
  for (const node of [canvas, window]) node.addEventListener('blur', () => app.stopSlide());
  $('branch').onclick = () => {
    if (active !== null) return;
    if (app.branch) return app.branch();
    if (free) visit(book.level || 0, false);
    else visit(book.pages.free?.draft.level ?? level, true);
  };
  $('help').onclick = () => {
    if (active === null) help();
  };
  $('gallery').onclick = () => {
    if (active === null) album();
  };
  $('undo').onclick = undo;
  $('redo').onclick = redo;
  const useTool = index => $('extras').children[index]?.click();
  function playAt(x, y, toX = x, toY = y) {
    active = -1;
    lastFlash = '';
    app.down?.(x, y);
    if (toX !== x || toY !== y) app.move?.(toX, toY);
    active = null;
    app.up?.(toX, toY, false);
    commit();
  }
  function keyMark(x, y, key, selected = false) {
    circle(x, y, 13, selected ? ink : '#fff9e6', selected ? '#fff9e6' : ink, 1.8);
    label(x, y + 0.5, String(key), 18, selected ? '#fff9e6' : ink);
  }
  const redrawDialog = window.BooplandWorkshopKeys({
    dialog, sheet, canvas, request, view: () => view?.(),
    press(key, shift) {
      if (active !== null) return active === -1 && key.startsWith('arrow') && app.key(key, shift);
      if (key === 'enter') {
        $('main').click();
        return true;
      }
      return app.key(key, shift);
    },
    release(cancel = false) {
      if (active !== -1) return false;
      if (cancel) abortGesture();
      else {
        active = null;
        gesture = null;
        app.up();
        commit();
      }
      return true;
    },
    cancel() {
      if (active === null && app.review?.()) {
        $('main').click();
        canvas.focus({ preventScroll: true });
        return true;
      }
      if (active === null) return false;
      app.stopSlide();
      abortGesture();
      return true;
    },
  });
  $('reset').onclick = () => {
    if (active === null) {
      if (app.review?.()) return;
      remember();
      lastFlash = '';
      paletteIndex = level % 5;
      S = app.init();
      resume();
      commit();
    }
  };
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
    redrawDialog();
    request();
  });
  window.addEventListener('pagehide', () => {
    abortGesture();
    persist(true);
  });
  window.addEventListener('blur', abortGesture);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      app.stopSlide();
      abortGesture();
      persist(true);
    } else {
      stamp = 0;
      request();
    }
  });
  window.addEventListener('pageshow', () => {
    stamp = 0;
    request();
  });
  new ResizeObserver(fit).observe($('stage'));
  restoreBook();
  start(level, !!book.draft?.free, true);
  fit();
})();
