/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'frame-witness',
    serial = 442,
    count = 12,
    story = serial === 442 || serial === 466;
  const text = {
    deduce:["拖线索到人像可配对。上划人像或按 Shift+5–8 排除，再做一次恢复。","Drag a clue to a portrait. Swipe a face up or press Shift+5–8 to cross it out or restore it.","証拠を顔へドラッグ。顔を上に払うか Shift+5–8 で候補を外す・戻す。","단서를 얼굴로 끌어요. 위로 쓸거나 Shift+5–8로 제외하거나 복구해요.","Glissez un indice sur un visage. Balayez vers le haut ou tapez Maj+5–8 pour barrer ou rétablir.","Ziehe Hinweise zum Bild. Nach oben wischen oder Umschalt+5–8 zum Streichen oder Zurückholen.","Lleva la pista al rostro. Desliza hacia arriba o usa Mayús+5–8 para tachar o recuperar.","Arraste a pista ao rosto. Deslize para cima ou use Shift+5–8 para riscar ou restaurar.","Kéo manh mối đến ảnh. Vuốt ảnh lên hoặc bấm Shift+5–8 để loại hay khôi phục.","İpucunu yüze sürükle. Ele veya geri al diye yukarı kaydır ya da Shift+5–8 tuşla.","Seret petunjuk ke wajah. Usap ke atas atau tekan Shift+5–8 untuk mencoret atau memulihkan.","拖線索到人像可配對。上劃人像或按 Shift+5–8 排除，再做一次恢復。","Тяни улику к портрету. Смахни лицо вверх или нажми Shift+5–8, чтобы вычеркнуть или вернуть.","Trascina l’indizio sul viso. Scorri in alto o premi Maiusc+5–8 per escluderlo o recuperarlo."],
    linkClue:["上划排除人像，拖线索到人像配对","Swipe up to exclude. Drag a clue to a face.","上に払って除外、証拠を顔へ","위로 쓸어 제외하고 단서를 얼굴로 끌어요","Glissez vers le haut pour barrer, l’indice sur un visage.","Hochwischen zum Streichen. Spur aufs Bild ziehen.","Desliza arriba para tachar. Lleva la pista a una cara.","Suba para riscar. Arraste a pista ao rosto.","Vuốt lên để loại. Kéo manh mối đến ảnh.","Eleme için yukarı kaydır. İpucunu yüze sürükle.","Usap ke atas untuk mencoret. Seret petunjuk ke wajah.","上劃排除人像，拖線索到人像配對","Смахни вверх для отсева. Тяни улику к лицу.","Scorri in alto per escludere. Porta l’indizio sul viso."],
    title: [
      '谁在镜头后',
      'Behind the Lens',
      'レンズの向こうは誰？',
      '렌즈 뒤의 사람',
      'Derrière l’objectif',
      'Hinter der Kamera',
      'Tras el objetivo',
      'Atrás da lente',
      "Ai sau ống kính?",
      "Kamera arkasında kim var?",
      "Siapa di Balik Kamera?",
      "誰在鏡頭後",
      "Кто за камерой?",
      "Chi è dietro l’obiettivo?",
    ],
    desc: [
      '放大全家福里的反光和影子，用两条线索认出拍照的人。',
      'Magnify reflections and shadows in family photos. Find two clues that identify the photographer.',
      '家族写真の反射や影を拡大して、二つの手掛かりから撮影者を見つけよう。',
      '가족사진의 반사와 그림자를 확대해 단서 두 개로 찍은 사람을 찾으세요.',
      'Agrandissez les reflets et les ombres. Deux indices révèlent qui a pris la photo de famille.',
      'Vergrößere Spiegelungen und Schatten. Finde zwei Spuren zur Person hinter der Kamera.',
      'Amplía reflejos y sombras en las fotos familiares y descubre con dos pistas quién las tomó.',
      'Amplie reflexos e sombras nas fotos da família e descubra por duas pistas quem as tirou.',
      "Phóng to bóng và ảnh phản chiếu trong ảnh gia đình. Tìm hai manh mối để đoán xem ai đã chụp ảnh.",
      "Aile fotoğrafındaki yansımaları ve gölgeleri büyüt. İki ipucundan fotoğrafı kimin çektiğini bul.",
      "Perbesar bayangan dan pantulan di foto keluarga. Temukan dua petunjuk untuk menebak siapa yang memotret.",
      "放大全家福裡的反光和影子，用兩條線索認出拍照的人。",
      "Увеличьте отражения и тени на семейном фото. Две улики подскажут, кто держал камеру.",
      "Ingrandisci i riflessi e le ombre nella foto di famiglia. Con due indizi scopri chi l’ha scattata.",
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
    branch: [
      '新底片',
      'Retake',
      '別カット',
      '다른 사진',
      'Autre prise',
      'Neuaufnahme',
      'Otra toma',
      'Nova foto',
      "Đổi phim",
      "Yeni film",
      "Ganti film",
      "新底片",
      "Новый кадр",
      "Altra foto",
    ],
    hintCost: [
      '用提示后，这次最多得两星。想拿三星，点重来或换一张新底片。',
      'Using a hint caps this attempt at two stars. Restart or change the negative to try for three.',
      'ヒントを使うと今回は星2つまで。星3つを目指すには、やり直すか別のネガに替えよう。',
      '힌트를 쓰면 이번에는 별 2개까지 받아요. 별 3개에 도전하려면 다시 시작하거나 필름을 바꿔요.',
      'Un indice limite cet essai à deux étoiles. Recommence ou change de négatif pour viser les trois.',
      'Mit Tipp gibt es für diesen Versuch höchstens zwei Sterne. Starte neu oder wechsle das Negativ für drei Sterne.',
      'Con pista puedes ganar dos estrellas como máximo. Reinicia o cambia de negativo para optar a tres.',
      'Com uma dica, você pode ganhar até duas estrelas. Recomece ou troque o negativo para tentar ganhar três.',
      'Dùng gợi ý thì lượt này được tối đa hai sao. Chơi lại hoặc đổi phim để thử lấy ba sao.',
      'İpucu kullanırsan bu denemede en fazla iki yıldız alırsın. Üç yıldız için yeniden başla veya negatifi değiştir.',
      'Setelah memakai petunjuk, kamu bisa mendapat paling banyak dua bintang. Mulai lagi atau ganti film untuk meraih tiga.',
      '用提示後，這次最多得兩星。想拿三星，點重來或換一張新底片。',
      'С подсказкой можно получить не больше двух звёзд. Начните заново или смените негатив, чтобы получить три.',
      'Con un aiuto puoi ottenere al massimo due stelle. Ricomincia o cambia negativo per puntare a tre.',
    ],
    keys: [
      "键盘 · 1–4 圈线索，按住 Shift 再按数字放大。5–8 选家人，Enter 递相机。",
      "Keyboard · Mark clues with 1–4. Add Shift to zoom in. Pick a relative with 5–8 and press Enter to pass the camera.",
      "キーボード · 1〜4で手がかりを囲み、Shiftと一緒に押すと拡大。5〜8で家族を選び、Enterでカメラを渡す。",
      "키보드 · 1–4로 단서를 표시하고 Shift와 함께 눌러 확대해요. 5–8로 가족을 고르고 Enter로 카메라를 건네요.",
      "Clavier · 1 à 4 pour entourer les indices, avec Maj pour zoomer. Choisissez un proche avec 5 à 8 et passez l’appareil avec Entrée.",
      "Tastatur · Mit 1–4 Hinweise markieren, mit Umschalt vergrößern. Mit 5–8 ein Familienmitglied wählen und mit Enter die Kamera übergeben.",
      "Teclado · Marca las pistas con 1–4. Añade Mayús para ampliar. Elige a un familiar con 5–8 y pulsa Intro para darle la cámara.",
      "Teclado · Marque pistas com 1–4. Segure Shift junto para ampliar. Escolha um familiar com 5–8 e passe a câmera com Enter.",
      "Bàn phím · Dùng 1–4 để khoanh manh mối, giữ thêm Shift để phóng to. Chọn người thân bằng 5–8 rồi nhấn Enter để đưa máy ảnh.",
      "Klavye · İpuçlarını 1–4 ile işaretle, büyütmek için Shift ile birlikte bas. 5–8 ile aileden birini seç, Enter ile kamerayı ver.",
      "Papan ketik · Tandai petunjuk dengan 1–4. Tahan Shift juga untuk memperbesar. Pilih anggota keluarga dengan 5–8 lalu tekan Enter untuk menyerahkan kamera.",
      "鍵盤 · 1–4 圈線索，按住 Shift 再按數字放大。5–8 選家人，Enter 遞相機。",
      "Клавиатура · 1–4 отмечают улики, с Shift увеличивают их. Выберите родственника клавишами 5–8 и нажмите Enter, чтобы передать камеру.",
      "Tastiera · Cerchia gli indizi con 1–4. Aggiungi Maiusc per ingrandire. Scegli un familiare con 5–8 e passa la fotocamera con Invio.",
    ],
    guide: [
      '先找方相机旁的耳朵和袖章，再找圆钟旁的。按住照片放大，点两处圈起来，选下方同时符合的家人。',
      'First find the ears and cuff beside the square cameras, then beside the clocks. Hold to zoom. Tap two clues and choose the matching relative.',
      'まず四角いカメラ、次に丸い時計のそばの耳と袖章を探します。長押しで拡大し、二つの証拠と家族を選びます。',
      '네모난 카메라, 다음은 둥근 시계 옆 귀와 소매 장식을 찾아요. 길게 눌러 확대하고 두 단서와 가족을 골라요.',
      'Repérez oreilles et insigne près des appareils puis des horloges. Maintenez pour zoomer. Touchez deux indices et le bon portrait.',
      'Suche Ohren und Ärmelzeichen bei Kameras, dann bei Uhren. Halten zum Zoomen. Wähle zwei Spuren und die passende Person.',
      'Busca orejas y distintivo junto a cámaras y luego relojes. Mantén para ampliar. Elige dos pistas y el retrato correcto.',
      'Ache orelhas e broche junto às câmeras e depois aos relógios. Segure para ampliar. Marque duas pistas e um retrato.',
      "Tìm đôi tai và huy hiệu trên tay áo cạnh máy ảnh vuông, rồi tìm hai chi tiết ấy cạnh đồng hồ tròn. Nhấn giữ để phóng to, chạm để khoanh hai chỗ rồi chọn người thân khớp cả hai.",
      "Önce kare kameraların, sonra yuvarlak saatlerin yanındaki kulakları ve kol rozetini bul. Büyütmek için basılı tut. İki ipucunu işaretle, sonra aşağıdan ikisine de uyan kişiyi seç.",
      "Cari telinga dan lencana di lengan baju dekat kamera kotak, lalu di dekat jam bulat. Tahan untuk memperbesar, ketuk dua petunjuk untuk melingkarinya, lalu pilih anggota keluarga yang cocok dengan keduanya.",
      "先找方相機旁的耳朵和袖章，再找圓鍾旁的。按住照片放大，點兩處圈起來，選下方同時符合的家人。",
      "Сначала найдите уши и нашивку рядом с фотоаппаратами, затем рядом с круглыми часами. Удерживайте фото для увеличения. Отметьте обе улики и выберите внизу того, кому они подходят.",
      "Cerca le orecchie e lo stemma sulla manica prima accanto alle fotocamere quadrate, poi vicino agli orologi rotondi. Tieni premuto per ingrandire. Tocca i due indizi per cerchiarli e scegli il familiare a cui corrispondono.",
    ],
    rules: [
      '每一张相片背后都有两个故事。换一张底片，看看这次谁负责试拍、谁设了定时又跑回镜头。',
      'Each photo holds two stories. Retake it and see who did the test shot and who set the timer before running back.',
      '試し撮りをした人とタイマーをかけて戻った人。別カットでは担当が変わります。',
      '시험 사진을 찍은 사람과 타이머를 누르고 돌아온 사람. 다른 사진에서는 역할이 바뀌어요.',
      'Deux histoires par photo. Rejouez pour changer le photographe et la personne revenue après avoir réglé la minuterie.',
      'Zwei Geschichten pro Foto. Bei einer neuen Aufnahme wechseln Testfoto und Selbstauslöser die Hände.',
      'Cada foto tiene dos historias. Repite para cambiar quién hizo la prueba y quién puso el temporizador y volvió.',
      'Cada foto tem duas histórias. Repita para mudar quem fez o teste e quem ativou o temporizador e voltou.',
      "Mỗi tấm ảnh có hai câu chuyện. Đổi phim xem ai chụp thử, ai hẹn giờ rồi chạy về đứng cùng cả nhà.",
      "Her fotoğrafın iki öyküsü var. Filmi değiştir. Deneme fotoğrafını kim çekti, zamanlayıcıyı kurup aileye kim koştu?",
      "Setiap foto punya dua cerita. Ganti film untuk mencari tahu siapa yang mencoba kamera dan siapa yang memasang pewaktu lalu berlari kembali.",
      "每一張相片背後都有兩個故事。換一張底片，看看這次誰負責試拍、誰設了定時又跑回鏡頭。",
      "У каждого фото две истории. Смените кадр и узнайте, кто сделал пробный снимок, а кто включил таймер и побежал в кадр.",
      "Ogni foto ha due storie. Cambia foto e scopri chi ha fatto lo scatto di prova e chi ha impostato l’autoscatto prima di tornare di corsa.",
    ],
    first: [
      '谁试拍的？圈出方相机旁的耳朵和袖章',
      'Test shot? Circle ears and cuff by cameras.',
      '試し撮りは誰？ カメラのそばの耳と袖章を囲もう',
      '시험 사진은 누가? 카메라 옆 귀와 소매를 표시해요',
      'Essai ? Entourez oreilles et insigne près des appareils.',
      'Testfoto? Ohren und Abzeichen bei den Kameras markieren.',
      '¿Prueba? Marca orejas e insignia junto a las cámaras.',
      'Teste? Marque orelhas e broche junto às câmeras.',
      "Ai chụp thử? Khoanh tai và huy hiệu cạnh máy ảnh.",
      "Deneme fotoğrafını kim çekti? Kameralara bak.",
      "Siapa yang mencoba kamera? Tandai telinga dan lencananya.",
      "誰試拍的？圈出方相機旁的耳朵和袖章",
      "Кто сделал пробный снимок? Найдите уши и нашивку у камер.",
      "Chi ha fatto la prova? Cerchia orecchie e stemma vicino alle fotocamere.",
    ],
    second: [
      '谁按定时又跑了回来？看圆钟旁的两处',
      'Who ran back? Find both clues by clocks.',
      '戻って来たのは？ 丸い時計のそばの二つの証拠を',
      '누가 돌아왔을까요? 시계 옆 단서 두 개를 찾아요',
      'Qui est revenu ? Cherchez deux indices près des réveils.',
      'Wer kam zurück? Zwei Spuren bei den Uhren suchen.',
      '¿Quién volvió? Busca dos pistas junto a los relojes.',
      'Quem voltou? Procure duas pistas perto dos relógios.',
      "Ai hẹn giờ rồi chạy về? Tìm hai dấu cạnh đồng hồ.",
      "Zamanlayıcıyı kim kurdu? Saatlere bak.",
      "Siapa yang memasang pewaktu? Cari dua petunjuk di dekat jam.",
      "誰按定時又跑了回來？看圓鍾旁的兩處",
      "Кто включил таймер? Найдите обе улики у часов.",
      "Chi ha usato l’autoscatto? Cerca i due indizi vicino agli orologi.",
    ],
    give: ['递相机', 'Hand over', '渡す', '건네기', 'Confier', 'Übergeben', 'Entregar', 'Entregar', "Đưa máy ảnh", "Kamerayı ver", "Beri kamera", "遞相機", "Передать камеру", "Passa la fotocamera"],
    proof: [
      '按住放大，点两处证据和一张肖像',
      'Hold to zoom. Tap two clues and a face.',
      '長押し拡大。証拠二つと顔を選んでね',
      '길게 눌러 확대하고 두 단서와 얼굴을 고르세요',
      'Maintenez pour zoomer. Deux indices, un visage.',
      'Halten zum Zoomen. Zwei Spuren und ein Gesicht wählen.',
      'Mantén para ampliar. Elige dos pistas y una cara.',
      'Segure para ampliar. Escolha duas pistas e um rosto.',
      "Giữ để phóng to. Chạm hai dấu rồi chọn một người.",
      "Büyütmek için basılı tut. İki ipucu ve bir yüz seç.",
      "Tahan untuk memperbesar. Pilih dua petunjuk dan satu wajah.",
      "按住放大，點兩處證據和一張肖像",
      "Удерживайте для увеличения. Выберите две улики и портрет.",
      "Tieni premuto per ingrandire. Scegli due indizi e un volto.",
    ],
    mismatch: [
      '对照耳朵和袖章，两样都要相符',
      'Match both the ears and the cuff badge.',
      '耳と袖章の両方を見比べよう',
      '귀와 소매 장식이 둘 다 맞아야 해요',
      'Comparez les oreilles et l’insigne.',
      'Ohren und Ärmelzeichen müssen beide passen.',
      'Compara las orejas y la insignia.',
      'Confira as orelhas e o broche.',
      "Cả tai và huy hiệu đều phải khớp.",
      "Kulaklar da kol rozeti de uymalı.",
      "Telinga dan lencana harus sama-sama cocok.",
      "對照耳朵和袖章，兩樣都要相符",
      "Должны совпасть и уши, и нашивка.",
      "Devono coincidere sia le orecchie che lo stemma.",
    ],
    select: [
      '对照两处线索，点选下方的家人',
      'Choose a portrait matching both clues.',
      '二つの特徴が合う家族を選ぼう',
      '단서 두 개와 일치하는 가족을 골라요',
      'Choisissez le portrait qui correspond aux deux indices.',
      'Wähle das Gesicht zu beiden Spuren.',
      'Elige el retrato que encaje con las dos pistas.',
      'Escolha o retrato que combina com ambas as pistas.',
      "Chọn người khớp cả hai dấu.",
      "Aşağıdan iki ipucuna da uyan kişiyi seç.",
      "Pilih orang yang cocok dengan kedua petunjuk.",
      "對照兩處線索，點選下方的家人",
      "Выберите портрет по обеим уликам.",
      "Scegli la persona che corrisponde a entrambi gli indizi.",
    ],
    mem0: [
      '抱你回家的那天，你一直望着镜头。',
      'The day you came home, you stared at the lens.',
      '家に来た日、ずっとレンズを見つめていたね。',
      '집에 온 날 렌즈만 바라봤지.',
      'À ton arrivée tu fixais l’objectif.',
      'Zu Hause sahst du gleich in die Kamera.',
      'Al llegar a casa mirabas el objetivo.',
      'Ao chegar em casa você olhava a lente.',
      "Hôm đón con về, con cứ nhìn vào ống kính.",
      "Eve geldiğin gün gözün hep objektifteydi.",
      "Saat kami membawamu pulang, matamu terus menatap lensa.",
      "抱你回家的那天，你一直望著鏡頭。",
      "В первый день дома твой взгляд был прикован к объективу.",
      "Il giorno in cui ti portammo a casa fissavi l’obiettivo.",
    ],
    mem1: [
      '一岁那年，第一颗牙咬的是相机带。',
      'At one, you cut your first tooth on the camera strap.',
      '一歳。初めての歯でかじったのはカメラのひも。',
      '한 살 때 첫니로 카메라 끈을 물었지.',
      'À un an tu mordillais la sangle de l’appareil.',
      'Mit einem Jahr hast du auf dem Kameragurt gekaut.',
      'Al año mordías la correa de la cámara.',
      'Com um ano você mordia a alça da câmera.',
      "Tròn một tuổi, con cắn dây máy ảnh bằng chiếc răng đầu tiên.",
      "Bir yaşında ilk dişinle kamera askısını ısırdın.",
      "Saat usiamu setahun, gigi pertamamu menggigit tali kamera.",
      "一歲那年，第一顆牙咬的是相機帶。",
      "В год на ремешке камеры остался след твоего первого зуба.",
      "A un anno mordesti la tracolla con il primo dentino.",
    ],
    mem2: [
      '你走了三步，扑向抱相机的人。',
      'Three steps, straight into the photographer’s arms.',
      '三歩進んでカメラを持つ人の胸へ。',
      '세 걸음 만에 사진사를 안았지.',
      'Trois pas dans les bras du photographe.',
      'Drei Schritte direkt in die Arme hinter der Kamera.',
      'Tres pasos hacia los brazos del fotógrafo.',
      'Três passos até os braços de quem fotografava.',
      "Ba bước là con sà vào lòng người cầm máy.",
      "Üç adımda fotoğrafçının kollarına atıldın.",
      "Tiga langkah, lalu kau memeluk si pemotret.",
      "你走了三步，撲向抱相機的人。",
      "Три шага — и ты в объятиях фотографа.",
      "Tre passi e un tuffo fra le braccia di chi scattava.",
    ],
    mem3: [
      '第一次野餐，大家都戴了你做的花。',
      'For our first picnic, we wore your paper flowers.',
      '初めてのピクニックで君の折った花をつけた。',
      '첫 소풍 때 네 종이꽃을 달았지.',
      'Au pique-nique on portait tes fleurs en papier.',
      'Beim Picknick trugen wir deine Papierblumen.',
      'Al pícnic llevamos tus flores de papel.',
      'No piquenique usamos suas flores de papel.',
      "Buổi dã ngoại đầu tiên, ai cũng cài hoa con làm.",
      "İlk piknikte hepimiz yaptığın çiçekleri taktık.",
      "Saat piknik pertama, kami semua memakai bunga buatanmu.",
      "第一次野餐，大家都戴了你做的花。",
      "На первом пикнике мы все украсили себя твоими цветами.",
      "Al primo picnic portavamo tutti i tuoi fiori di carta.",
    ],
    mem4: [
      '上学第一天，你让我们也背上书包。',
      'Your first day of school. We all wore satchels too.',
      '入学の日、みんなもかばんを背負ったね。',
      '입학식 날 우리도 책가방을 멨지.',
      'À ta rentrée on portait tous un cartable.',
      'Am ersten Schultag trugen wir alle Ranzen.',
      'Tu primer día de clase todos llevamos mochila.',
      'No primeiro dia de aula todos usamos mochila.',
      "Ngày đầu con đi học, cả nhà cũng đeo cặp.",
      "Okulun ilk günü hepimize çanta taktırdın.",
      "Di hari pertama sekolahmu, kami semua ikut pakai tas.",
      "上學第一天，你讓我們也背上書包。",
      "В твой первый школьный день мы все надели ранцы.",
      "Il tuo primo giorno di scuola, tutti con lo zaino.",
    ],
    mem5: [
      '你第一次自己吹灭了蜡烛。',
      'The first time you blew out the candles on your own.',
      '初めて一人でろうそくを吹き消せたね。',
      '처음 혼자 촛불을 껐지.',
      'Tu as soufflé sans aide pour la première fois.',
      'Das erste Mal hast du die Kerzen selbst ausgepustet.',
      'Por primera vez apagaste las velas sin ayuda.',
      'Você apagou as velas sem ajuda pela primeira vez.',
      "Lần đầu con tự thổi tắt nến.",
      "Mumları ilk kez tek başına söndürdün.",
      "Untuk pertama kalinya kau meniup lilin sendiri.",
      "你第一次自己吹滅了蠟燭。",
      "Впервые тебе удалось задуть свечи без помощи.",
      "Per la prima volta spegnesti le candeline senza aiuto.",
    ],
    mem6: [
      '搬家前，你把花盆里的土也装进了行李。',
      'When we moved, you packed the potting soil too.',
      '引っ越しの荷物に鉢の土まで詰めたね。',
      '이삿짐에 화분 흙까지 챙겼지.',
      'En déménageant tu as même emporté la terre du pot.',
      'Beim Umzug hast du sogar die Blumenerde eingepackt.',
      'En la mudanza hasta guardaste la tierra de la maceta.',
      'Na mudança você guardou até a terra do vaso.',
      "Hôm chuyển nhà, con mang theo cả đất trong chậu.",
      "Taşınırken saksının toprağını bile paketledin.",
      "Saat pindah, tanah dari pot pun kau bawa.",
      "搬家前，你把花盆裡的土也裝進了行李。",
      "При переезде в твоём багаже была даже земля из горшка.",
      "Nel trasloco portasti anche la terra del vaso.",
    ],
    mem7: [
      '新家窗台上，老家的花开了。',
      'Flowers from our old home bloomed at the new window.',
      '新しい窓辺で前の家の花が咲いた。',
      '새집 창가에 옛집 꽃이 피었어.',
      'Les fleurs de chez nous ont fleuri à la nouvelle fenêtre.',
      'Am neuen Fenster blühten die alten Blumen.',
      'Las flores de antes brotaron en la nueva ventana.',
      'As flores antigas abriram na janela nova.',
      "Hoa nhà cũ nở bên cửa sổ nhà mới.",
      "Eski evin çiçekleri yeni evin penceresinde açtı.",
      "Di jendela baru, bunga dari rumah lama bermekaran.",
      "新家窗臺上，老家的花開了。",
      "На новом окне зацвели цветы из старого дома.",
      "Alla finestra nuova sbocciarono i fiori di casa.",
    ],
    mem8: [
      '离家前，你向大家借走了相机。',
      'You borrowed our camera before leaving home.',
      '家を出る前にカメラを借りていったね。',
      '집을 떠나기 전에 카메라를 빌려 갔지.',
      'Avant de partir tu as emprunté l’appareil.',
      'Vor dem Auszug hast du die Kamera geliehen.',
      'Antes de irte pediste la cámara prestada.',
      'Antes de partir você pediu a câmera emprestada.',
      "Trước khi đi xa, con mượn máy ảnh của cả nhà.",
      "Evden ayrılmadan önce kameramızı ödünç aldın.",
      "Sebelum pergi, kau meminjam kamera keluarga.",
      "離家前，你向大家借走了相機。",
      "Перед отъездом мы одолжили тебе фотоаппарат.",
      "Prima di partire ci chiedesti in prestito la fotocamera.",
    ],
    mem9: [
      '整整一年，信封里都是沿途的花。',
      'For a year, your letters brought flowers from the road.',
      '一年間、手紙には旅先の花が入っていた。',
      '일 년 동안 편지에 길가 꽃을 넣었지.',
      'Un an de lettres pleines de fleurs du voyage.',
      'Ein Jahr lang kamen Briefe mit Blumen vom Weg.',
      'Un año de cartas con flores del camino.',
      'Um ano de cartas com flores do caminho.',
      "Suốt một năm, thư con gửi về đầy hoa dọc đường.",
      "Bir yıl boyunca her mektubundan yol çiçekleri çıktı.",
      "Setahun penuh, suratmu membawa bunga dari perjalanan.",
      "整整一年，信封裡都是沿途的花。",
      "Целый год в твоих письмах мы находили цветы с обочин.",
      "Per un anno le tue lettere portarono fiori raccolti in viaggio.",
    ],
    mem10: [
      '你回来了，怀里还多了一个小家伙。',
      'You came home with a little one in your arms.',
      '小さな子を抱いて帰って来たね。',
      '작은 아이를 안고 돌아왔지.',
      'Tu es de retour avec un bébé dans les bras.',
      'Zurück zu Hause mit einem Baby auf dem Arm.',
      'Volviste con un bebé en brazos.',
      'Você voltou com um bebê nos braços.',
      "Con về nhà, trên tay còn bế một em bé.",
      "Kucağında bir minikle eve döndün.",
      "Kau pulang sambil menggendong si kecil.",
      "你回來了，懷裡還多了一個小傢伙。",
      "И вот ты дома, с малышом на руках.",
      "Al ritorno stringevi fra le braccia un piccolino.",
    ],
    mem11: [
      '瞧，这孩子也一直望着镜头。',
      'Look. This little one stares at the lens too.',
      'ほら、この子もレンズをじっと見つめてる。',
      '봐, 이 아이도 렌즈를 바라보네.',
      'Regarde, ce bébé fixe aussi l’objectif.',
      'Schau, auch dieses Kind blickt ins Objektiv.',
      'Mira, también se queda mirando el objetivo.',
      'Olhe, esse bebê também fica olhando para a lente.',
      "Nhìn kìa, bé cũng cứ nhìn vào ống kính.",
      "Bak, bu ufaklığın da gözü objektifte.",
      "Lihat, si kecil pun terus menatap lensa.",
      "瞧，這孩子也一直望著鏡頭。",
      "Смотри, малыш тоже не отрывает глаз от объектива.",
      "Guarda, anche il piccolo fissa l’obiettivo.",
    ],
    timeline: [
      '年轮相册',
      'Through the years',
      '家族の年月',
      '가족 연보',
      'Au fil des ans',
      'Familienchronik',
      'A través de los años',
      'Ao longo dos anos',
      "Qua năm tháng",
      "Yıllar içinde",
      "Dari masa ke masa",
      "年輪相簿",
      "Год за годом",
      "Negli anni",
    ],
    hand: [
      '把下方的相机拖给另一位家人也可以',
      'You can also drag the camera to another face.',
      '下のカメラは別の家族へ動かせます。',
      '카메라를 다른 얼굴로 끌어도 돼요.',
      'Déplacez aussi l’appareil vers un autre visage.',
      'Ziehe die Kamera auch zu einem anderen Gesicht.',
      'También puedes arrastrar la cámara a otra cara.',
      'Também pode arrastar a câmera até outro rosto.',
      "Cũng có thể kéo máy ảnh đến người khác.",
      "Kamerayı başka birine de sürükleyebilirsin.",
      "Kamera juga bisa diseret ke anggota keluarga lain.",
      "把下方的相機拖給另一位家人也可以",
      "Камеру можно перетащить к другому родственнику.",
      "Puoi anche trascinare la fotocamera su un altro volto.",
    ],
    loupe: [
      '按住放大，松手停住。轻点线索再圈选。',
      'Hold to inspect and release to pin. Tap a clue to mark it.',
      '長押し拡大。離すと固定。証拠をタップして囲もう。',
      '길게 누른 뒤 떼면 확대가 고정돼요. 단서를 눌러 표시해요.',
      'Maintenez pour zoomer, relâchez pour fixer. Touchez un indice.',
      'Halten zum Vergrößern, loslassen zum Fixieren. Spur antippen.',
      'Mantén para ampliar, suelta para fijar. Toca una pista.',
      'Segure para ampliar e solte para fixar. Toque numa pista.',
      "Giữ để phóng to, thả để cố định. Chạm để khoanh.",
      "Basılı tutup büyüt, bırakıp sabitle. İpucuna dokun.",
      "Tahan untuk memperbesar, lepas untuk mengunci. Ketuk petunjuknya.",
      "按住放大，鬆手停住。輕點線索再圈選。",
      "Зажмите для увеличения, отпустите для фиксации. Коснитесь улики.",
      "Tieni premuto per ingrandire, rilascia per fissare. Tocca l’indizio.",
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
    if (!S || active !== null || app.immediate?.() || app.review?.()) return;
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
    canvas.setAttribute('aria-description', t('keys'));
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
      b.textContent = t(key) + (key === 'hint' ? ' · 2★' : '');
      if (key === 'hint') b.title = t('hintCost');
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
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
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
      app.down?.(x, y, e.timeStamp);
    } else if (active !== null) {
      if (e.type === 'pointermove') app.move?.(x, y);
      else if (e.type !== 'pointerup') return abortGesture();
      else {
        active = null;
        gesture = null;
        app.up?.(x, y, false, e.timeStamp);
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
    panel(t('help'), help);
    sheet.append(element('p', t('desc')), element('p', t('guide')), element('p', t('deduce')));
    sheet.append(element('p', t('hintCost')));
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
    // Soft toys for the studio, and the family who keep returning in the stories.
    const furs = ['#f8deb3', '#ca8e61', '#da8d56', '#b0b3ab', '#e8ba71', '#af8c79'];
    const skins = ['#ffeacb', '#f2c48b', '#f9cc92', '#eee2c5', '#ffe4af', '#ecc4a2'];
    function head(species = 0, mood = 0, plush = false, tilt = 0) {
      const fur = furs[species],
        soft = skins[species];
      for (const dir of [-1, 1])
        at(
          43 * dir,
          -36,
          () => {
            if (species === 0) {
              path('M-16 12C-25 -35 12 -81 46 -42Q67 -16 58 35Q57 68 37 66Q15 62 17 30L3 3Z', fur, ink, 2.8);
              path('M5 -7Q11 -45 30 -29Q54 -15 45 48Q33 69 31 15Q23 -11 5 -7', '#e19b84', null);
              if (plush) line('M-10 1Q4 -70 35 -37Q64 -14 53 39', '#a67f53', 1.7, [4, 4]);
            } else if (species === 1 || species === 5) {
              circle(0, 0, 27, fur, ink, 2.7);
              circle(0, 0, 17, '#eab296', '#a36c48', 1.5);
              line('M-10 -5Q1 -16 11 -3', '#f5d5ac', 2.8);
            } else if (species === 4) {
              ellipse(19, 39, 21, 48, '#a87349', ink, 2.5);
              line('M21 11Q38 44 22 73', '#dda977', 4);
            } else {
              path('M-28 0Q13 -50 22 -43Q28 -36 24 27Z', fur, ink, 2.7);
              path('M-10 -3L14 -31L15 11Z', '#eba28b', null);
            }
          },
          dir * 0.13 + tilt * 0.12,
          dir,
          1,
        );
      const shape = path(
        'M-61 -8C-61 -74 60 -71 62 -9Q81 51 2 54Q-79 50 -61 -8Z',
        mix(-18, -43, 32, 53, soft, fur),
        ink,
        2.6,
      );
      C.save();
      C.clip(shape);
      if (species === 2) path('M-69 -9Q-35 -21 0 13Q30 -20 66 -6L78 65H-83Z', '#ffefd4', null);
      if (species === 3)
        for (let i of [-1, 0, 1]) at(i * 17, -47, () => path('M-7 -9L1 21L7 -8', '#787e76', null), -0.2 * i);
      if (species === 4) ellipse(-26, -16, 24, 36, '#ab7556', null);
      if (plush) line('M-3 -55Q5 -8 -1 54', '#a7754f', 1.3, [4, 4]);
      C.restore();
      for (let i of [-1, 1]) {
        eye(25 * i, 1, 6.5, mood === 1);
        ellipse(39 * i, 15, 11, 5, '#dd8a7494', null);
        if (mood < 0) line('M' + i * 31 + ' -9l' + -i * 11 + ' -6', ink, 2.1);
        if (species === 3 || species === 0)
          for (let j of [0, 1])
            line('M' + i * 49 + ' ' + (15 + 7 * j) + 'l' + i * 23 + ' ' + (j * 7 - 3), ink, 1.7);
      }
      ellipse(0, 24, 22, 15, '#fff1d5', null);
      path('M-8 16Q0 12 8 16Q8 21 0 23Q-8 21 -8 16', dark, null);
      line(mood < 0 ? 'M-6 33Q0 26 6 33' : 'M0 23V28Q6 34 11 27M0 28Q-6 34 -11 27', ink, 1.9);
      dot(-3, 17, 1.4, white);
    }
    function guest(x, y, z, species, color, mood = 0, sign = 1, turn = 0) {
      at(
        x,
        y,
        () => {
          shadow(0, 0, 53, 8);
          for (let i of [-1, 1]) ellipse(23 * i, -5, 21, 13, furs[species], ink, 2.5);
          path('M-28 -86Q-54 -42 -42 -16Q-4 0 42 -16Q52 -50 28 -86Z', color, ink, 2.8);
          for (let j = 0; j < 3; j++) circle(0, -55 + j * 15, 3.5, white, ink, 1.2);
          for (let i of [-1, 1])
            at(
              34 * i,
              -63,
              () => {
                ellipse(0, 18, 13, 27, color, ink, 2.4);
                ellipse(0, 35, 13, 11, furs[species]);
              },
              -0.39 * i,
            );
          at(0, -114, () => head(species, mood, false, turn), turn);
          path('M-34 -72Q-7 -63 34 -72L17 -55L0 -65L-13 -54Z', white, ink, 1.7);
        },
        0,
        z * sign,
        z,
      );
    }
    function camera(x, y, z = 1, a = 0) {
      at(
        x,
        y,
        () => {
          box(-24, -25, 14, 9, 3, '#cc7050');
          path('M-15 -15L-12 -26H11L16 -15', '#9faaa4');
          box(-36, -19, 72, 42, 7, '#617575', dark, 2.6);
          box(-35, -17, 70, 13, 4, '#c7d0c2', ink, 1.5);
          box(18, -13, 12, 7, 2, '#fff4ca');
          for (let i = 0; i < 4; i++) line('M' + (-31 + i * 3) + ' 2v14', '#88958c', 1);
          circle(2, 3, 19, '#cbbfaa', dark, 2.4);
          circle(2, 3, 15, '#27393d', dark, 1.7);
          circle(2, 3, 10, '#5d9295', dark, 1.7);
          circle(-2, -2, 4, '#d4f6dc', null);
          dot(7, 9, 2.3, white);
        },
        a,
        z,
      );
    }
    // Every plate has two exposures. Each combines a silhouette and a cuff.
    // The four relatives form the complete cross product of these two traits.
    function plate() {
      const turn = S.turn,
        who = (level * 3 + turn + Math.floor(level / 5)) % 4,
        other = (who + [1, 2, 3][(level + turn) % 3]) % 4;
      const k = (level + turn) % 4,
        j = Math.floor((level + turn) / 2) % 2;
      const species = [
        [0, 1],
        [1, 2],
        [0, 3],
        [1, 4],
      ][(level + turn) % 4];
      let slots = [k % 2, 1 - (k % 2), 2 + j, 3 - j];
      return { actors: [who, other], slots, species };
    }
    const locations = [
        [96, 93],
        [389, 207],
        [373, 83],
        [103, 226],
      ],
      faceX = j => 66 + 116 * j;
    function watch(x, y, z) {
      at(
        x,
        y,
        () => {
          box(-8, -39, 16, 12, 4, '#dc8649');
          circle(0, 0, 31, '#ed9f49', ink, 2.5);
          circle(0, 0, 25, '#fef7d9', dark, 2.2);
          line('M0 -18V1L14 5', dark, 4);
          dot(0, 1, 4, red);
          for (let j = 0; j < 12; j++) dot(21 * cos((j * pi) / 6), 21 * sin((j * pi) / 6), 1.6);
        },
        -0.07,
        z,
      );
    }
    function brooch(k, x, y, z = 1) {
      if (k % 2 === 1) return flower(x, y, z, '#e57664');
      at(
        x,
        y,
        () => {
          path('M0 -21L7 -9L22 -6L11 4L13 20L0 13L-14 20L-10 4L-21 -7L-7 -9Z', '#5499ae', dark, 2.4);
          shine(0, 1, 0.62, white);
        },
        0,
        z,
      );
    }
    function actor(a, x, y, z, m = 0) {
      at(
        x,
        y,
        () => {
          box(-51, 20, 102, 59, 23, '#b9bb8d', ink, 3);
          at(0, -2, () => head(plate().species[a >> 1], m), 0.06);
          brooch(a, 0, 65, 1.18);
        },
        0,
        z,
      );
    }
    function evidence(n) {
      let { actors, slots, species } = plate(),
        index = slots.indexOf(n),
        timer = index % 2,
        a = actors[timer],
        tp = species[a >> 1];
      const [x, y] = locations[n];
      at(x, y, () => {
        if (n === 0) {
          box(-59, -55, 118, 110, 10, '#cfab78');
          box(-51, -47, 102, 94, 9, '#f9deb3');
          // A wall can reveal only an outline. The polished kettle returns the face.
          C.save();
          C.clip(new Path2D('M-50 -45H50V46H-50Z'));
          if (level < 2) at(-2, 3, () => head(tp), 0, 0.455);
          else
            at(
              -2,
              3,
              () => {
                const shade = '#685546';
                if (tp === 0) {
                  for (let d of [-1, 1])
                    at(
                      0,
                      0,
                      () => path('M12 -16Q25 -57 45 -34Q54 -21 50 9Q39 22 34 -5L19 -9', shade, null),
                      0,
                      d,
                      1,
                    );
                } else
                  for (let d of [-1, 1]) {
                    if (tp === 1) dot(22 * d, -20, 14, shade);
                    else if (tp === 4) ellipse(27 * d, 1, 11, 21, shade, null);
                    else at(0, 0, () => path('M8 -14L30 -38L28 -4Z', shade, null), 0, d, 1);
                  }
                ellipse(0, 0, 31, 27, shade, null);
              },
              0,
              0.89,
            );
          C.globalCompositeOperation = 'source-over';
          C.restore();
        }
        if (n === 1) {
          line('M31 -25C79 -44 66 13 28 15', ink, 12);
          line('M31 -25C79 -44 66 13 28 15', '#b4c9bd', 8);
          path('M-37 20L-74 -32L-55 -33L-30 -7', '#ced4c3');
          ellipse(0, 1, 46, 48, mix(-37, -34, 46, 44, '#ffffdb', '#7ba6a2'));
          ellipse(0, -39, 34, 10, '#bbcebf');
          circle(0, -52, 7, '#c18555');
          at(-3, 4, () => head(tp), 0, 0.395);
          line('M-37 0l8 -18M26 20l11 -19', '#fffbe2bb', 5);
        }
        if (n >= 2) {
          let d = n === 2 ? -1 : 1;
          at(
            0,
            0,
            () => {
              line('M-78 -12Q-34 -4 6 0', ink, 43);
              line('M-78 -12Q-34 -4 6 0', '#f2d3ac', 39);
              box(-58, -27, 46, 46, 9, '#e8e0bd');
              brooch(a, -35, -3, 0.87);
              ellipse(-2, 0, 22, 17, '#ffdca9');
            },
            d * 0.11,
            d,
            1,
          );
        }
        let X = n < 2 ? 1 : n === 2 ? -19 : 19,
          Y = n < 2 ? 23 : 2;
        if (timer) watch(X, Y, 0.59);
        else camera(X, Y, 0.59);
      });
    }
    let caption = '', captionLines;
    function drawCaption(text) {
      if (text !== caption) {
        caption = text;
        captionLines = [text];
        C.save();
        C.font = '600 18px "Segoe UI","Microsoft YaHei",sans-serif';
        if (C.measureText(text).width > 427) {
          // Keep both lines balanced inside the white strip below the photo.
          const words = text.includes(' ') ? text.split(/\s+/) : Array.from(text);
          const gap = text.includes(' ') ? ' ' : '';
          let best = Infinity;
          for (let i = 1; i < words.length; i++) {
            const a = words.slice(0, i).join(gap), b = words.slice(i).join(gap);
            if (/^[,.;:!?。，、！？]/.test(b)) continue;
            const width = max(C.measureText(a).width, C.measureText(b).width);
            if (width < best) {
              captionLines = [a, b];
              best = width;
            }
          }
        }
        C.restore();
      }
      if (captionLines.length === 1) fitText(240, 299, text, 18, 427);
      else {
        fitText(240, 289.5, captionLines[0], 16, 427);
        fitText(240, 308.5, captionLines[1], 16, 427);
      }
    }
    function moment() {
      const [a, b, c] = hues(),
        z = min(0.87, 0.5 + level * 0.04);
      box(10, 6, 460, 316, 12, white, ink, 2);
      const bounds = box(21, 17, 438, 259, 6, mix(124, 17, 184, 305, b, '#ffedb2'), '#8f734f', 1.4);
      C.save();
      C.clip(bounds);
      for (let i = 0; i < 9; i++) ellipse(i * 62, 143, 63, 42 + (i % 3) * 10, '#acc495', null);
      path('M12 186Q220 172 472 187V288H10', '#deb783', ink, 2);
      for (let i = 0; i < 4; i++) line('M23 ' + (206 + i * 20) + 'l430 3', '#bd9b6a', 1);
      line('M145 23Q240 114 337 23', ink, 2.4);
      for (let i = 0; i < 7; i++)
        at(
          151 + 30 * i,
          31 + 32 * sin((i * pi) / 6),
          () => path('M-12 0H13L2 22Z', [a, c, white][i % 3], ink, 1.5),
          0.55 - i * 0.19,
        );
      if (level > 6) for (let i of [-1, 1]) flower(243 + i * 62, 91, 0.71, c);
      if (paintOnly) actor(plate().actors[1], 293, 147, 0.59, 1);
      guest(paintOnly ? 203 : 240, 246, z, 2, c, level === 5 ? 1 : 0, 1, 0.09 * sin(level));
      for (let i = 0; i < 4; i++) evidence(i);
      const x = paintOnly ? 214 : 240;
      if (level === 1 || level === 2) camera(x, 233, 0.93, 0.07);
      if (level === 3 || level === 6 || level === 7) {
        box(x - 26, 227, 52, 35, 8, '#bf7456');
        for (let j = -1; j < 2; j++) {
          at(x, 227, () => line('M0 0l' + j * 24 + ' -28', green, 4));
          flower(x + j * 24, 199, 0.81, j ? pink : c);
        }
      }
      if (level === 4 || level === 8) {
        box(x - 31, 211, 62, 48, 9, red);
        box(x - 31, 211, 62, 24, 9, '#d9784a');
        circle(x, 235, 5, gold);
      }
      if (level === 5) {
        box(x - 34, 230, 68, 28, 5, '#e59b7f');
        box(x - 37, 224, 74, 13, 5, white);
        for (let j of [-18, 0, 18]) {
          line('M' + (x + j) + ' 221v-16', b, 6);
          shine(x + j, 198, 0.65, red);
        }
      }
      if (level === 9) {
        box(x - 34, 218, 68, 43, 6, white);
        line('M' + (x - 32) + ' 221l32 24 32 -24');
        flower(x, 244, 0.79);
      }
      if (level >= 10) {
        at(
          x,
          229,
          () => {
            ellipse(0, 7, 36, 30, white);
            at(0, -8, () => head(2), 0, 0.48);
          },
          -0.16,
        );
      }
      C.restore();
      drawCaption(t('mem' + level));
    }
    function lens(x, y) {
      const X = x > 240 ? 134 : 345,
        Y = 116;
      line(
        chain([
          [X + 45, Y + 51],
          [X + 89, Y + 101],
        ]),
        ink,
        22,
      );
      line(
        chain([
          [X + 45, Y + 51],
          [X + 89, Y + 101],
        ]),
        '#c1814d',
        15,
      );
      circle(X, Y, 93, '#ffdf97', ink, 3);
      C.save();
      C.clip(circle(X, Y, 85, white, ink, 2));
      at(X, Y, () => at(-x, -y, moment), 0, 1.98);
      C.restore();
      circle(X, Y, 86, null, ink, 2);
      line('M' + (X - 64) + ' ' + (Y - 30) + 'q14 -32 49 -39', '#fffceeab', 6);
    }
    function draw() {
      const p = plate();
      moment();
      if (paintOnly) {
        for (let j of [0, 1]) {
          actor(p.actors[j], 175 + 149 * j, 390, 0.69, 1);
          if (j) watch(258 + j * 149, 396, 0.82);
          else camera(104, 399, 0.98);
        }
        return;
      }
      for (let i = 0; i < 4; i++) {
        let [x, y] = locations[i],
          on = S.marks.includes(i);
        if (on || (U.hint && p.slots.indexOf(i) % 2 === S.phase))
          circle(x, y, 56, null, on ? red : green, 3.4);
        else if (level < 2) {
          C.setLineDash([5, 6]);
          circle(x, y, 55, null, '#8b502ca8', 2.6);
          C.setLineDash([]);
        }
        choice(faceX(i), 391, S.pick === i, () => actor(i, 0, -3, 0.54), 102, 116);
        if (S.out & (1 << i)) {
          const a = faceX(i);
          box(a - 50, 334, 100, 114, 10, '#f6ecd790', null);
          line('M' + (a - 39) + ' 435l78 -86', '#a25541', 5);
        }
      }
      if (U.hand) camera(...U.hand, 0.81, -0.12);
      else if (S.pick >= 0) camera(faceX(S.pick) + 30, 420, 0.51, -0.19);
      if (S.phase) watch(242, 37, 0.45);
      else camera(242, 36, 0.51);
      if (U.lens && U.from >= 0 && U.lens[1] >= 325) {
        const [x, y] = locations[U.from], a = faceX(faceAt(U.lens[0]));
        line('M' + x + ' ' + y + 'Q' + x + ' 316 ' + a + ' 334', green, 4, [8, 5]);
        box(a - 51, 333, 102, 116, 10, null, green, 5);
      } else if (U.lens || U.locked) lens(...(U.lens || U.locked));
    }
    function crossOut(s, i) {
      s.out = (s.out || 0) ^ (1 << i);
      if (s.pick === i) s.pick = -1;
    }
    function pairClue(s, i, clue) {
      s.pick = i;
      if (s.out) s.out &= ~(1 << i);
      if (clue >= 0 && !s.marks.includes(clue)) s.marks = [...s.marks, clue].slice(-2);
    }
    const faceAt = x => clamp(round((x - 66) / 116), 0, 3);
    function grade() {
      if (S.marks.length !== 2 || S.pick < 0) return flash('proof');
      const p = plate();
      if (!S.marks.every(i => p.slots.indexOf(i) % 2 === S.phase)) return flash(S.phase ? 'second' : 'first');
      if (S.pick !== p.actors[S.phase]) return flash('mismatch');
      if (S.phase === 0)
        mutate(() => {
          S.phase = 1;
          delete S.out;
          S.pick = -1;
          S.marks = [];
          U = {};
        });
      else {
        book.plates ??= {};
        book.plates[level] = { S: clone(S), level, free: false, paletteIndex };
        finished(S.used ? 2 : 3);
      }
    }
    function timeline() {
      panel(t('timeline'), timeline);
      for (let i = 0; i < count; i++) {
        const it = book.plates?.[i];
        if (!it) continue;
        const img = pict(imageOf('show', it));
        img.style.width = 'min(95%,360px)';
        sheet.append(
          img,
          element('p', t('mem' + i)),
          button(t('revise'), () => {
            close();
            const attempt = (S.attempt || 0) + 1;
            openCopy(it);
            S.attempt = attempt;
            S.phase = 0;
            S.marks = [];
            S.pick = -1;
            S.used = false;
            commit();
          }),
        );
      }
      if (!book.plates) sheet.append(element('p', t('first')));
    }
    const corners = [0, 2, 3, 1];
    return {
      init: () => ({ turn: 0, marks: [], phase: 0, pick: -1, used: false }),
      restart() {
        return { ...this.init(), attempt: (S.attempt || 0) + 1 };
      },
      key(k, shift) {
        const i = Number(k) - 1;
        if (i >= 0 && i < 4) {
          const point = locations[corners[i]];
          if (shift) {
            U.locked = point;
            refresh();
          } else playAt(...point);
        } else if (i >= 4 && i < 8) {
          if (shift) mutate(() => crossOut(S, i - 4));
          else playAt(faceX(i - 4), 391);
        }
        else if (k === 'h') useTool(1);
        else if (k === 'l') useTool(0);
        else if (k === 'escape' && U.locked) {
          delete U.locked;
          refresh();
        } else return false;
        return true;
      },
      keyArt() {
        if (!U.locked) corners.forEach((corner, i) => {
          const [x, y] = locations[corner];
          keyMark(x - 43, y - 39, i + 1, S.marks.includes(corner));
        });
        for (let i = 0; i < 4; i++) keyMark(faceX(i) - 34, 348, i + 5, S.pick === i);
      },
      draw,
      down(x, y, time) {
        delete U.locked;
        if (y >= 325) {
          U.face = faceAt(x);
          U.fromY = y;
          U.hand = [x, y];
          return;
        }
        U.from = locations.findIndex(([a, b]) => dist(a, b, x, y) < 68);
        U.lens = [x, y];
        U.started = time;
        U.duration = 0;
      },
      step(dt) {
        if (U.lens && U.duration < 440) {
          U.duration += dt;
          return true;
        }
      },
      move(x, y) {
        if (U.hand) U.hand = [x, y];
        if (U.lens) U.lens = [x, y];
      },
      up(x, y, cancel, time) {
        if (U.hand) {
          if (!cancel && y < 325 && U.fromY - y > 52) mutate(() => crossOut(S, U.face));
          else if (!cancel && y >= 325) mutate(() => pairClue(S, faceAt(x)));
          delete U.hand;
          return;
        }
        if (!U.lens) return;
        delete U.lens;
        if (cancel) return;
        if (U.from >= 0 && y >= 325) return mutate(() => pairClue(S, faceAt(x), U.from));
        // A slow drawing frame must not shorten a physical long press.
        const held = time >= U.started ? time - U.started : U.duration;
        if (held >= 440) {
          U.locked = [x, y];
          return;
        }
        let i = locations.findIndex(([a, b]) => dist(a, b, x, y) < 68);
        if (i >= 0)
          mutate(() => {
            if (S.marks.includes(i)) S.marks = S.marks.filter(j => i !== j);
            else S.marks = [...S.marks, i].slice(-2);
          });
      },
      tip: () =>
        t(U.locked ? 'loupe' : S.marks.length === 2 && S.pick < 0 ? 'select' : S.marks.length === 1 ? 'linkClue' : S.phase ? 'second' : 'first'),
      status: () => [S.phase + 1, '/ 2 ·', S.marks.length, '/ 2'].join(' ') + (S.used ? ' · 2★' : ''),
      button: () => 'give',
      go: grade,
      tools: () => [
        ['timeline', timeline],
        [
          'hint',
          () => {
            U.hint = !U.hint;
            // Finding the clues again is a new attempt. Undoing a mark isn't.
            if (!S.used) {
              S.used = true;
              for (const [frame] of [...history, ...future]) {
                if (frame.turn === S.turn && frame.attempt === S.attempt) frame.used = true;
              }
            }
            commit();
          },
          U.hint,
        ],
      ],
      branch() {
        mutate(() => {
          S = { ...this.restart(), turn: (S.turn + 1) % 12 };
          U = {};
        });
      },
      feedback: () => t('mem' + level),
      shelf() {
        if (book.plates) sheet.append(button(t('timeline'), timeline, 'on'));
      },
      tag: item => [element('p', t('mem' + item.level))],
      valid(s) {
        return (
          (s.attempt === undefined || (Number.isSafeInteger(s.attempt) && s.attempt >= 0)) &&
          (s.used === undefined || typeof s.used === 'boolean') &&
          (s.out === undefined || (Number.isInteger(s.out) && s.out >= 0 && s.out <= 15 && !(s.out & (1 << s.pick)))) &&
          Number.isInteger(s.turn) &&
          s.turn >= 0 &&
          s.turn < 12 &&
          [0, 1].includes(s.phase) &&
          [-1, 0, 1, 2, 3].includes(s.pick) &&
          Array.isArray(s.marks) &&
          s.marks.length <= 2 &&
          new Set(s.marks).size === s.marks.length &&
          s.marks.every(i => [0, 1, 2, 3].includes(i))
        );
      },
    };
  })();
  $('pick').onclick = () => {
    if (active === null) menu();
  };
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
      if (active !== null) return false;
      if (key === 'enter') {
        $('main').click();
        return true;
      }
      return app.key(key, shift);
    },
    cancel() {
      if (active === null) {
        if (!app.key('escape')) return false;
        request();
        return true;
      }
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
      S = app.restart();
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
