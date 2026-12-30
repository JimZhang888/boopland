/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'plush-infirmary',
    serial = 452,
    count = 24,
    story = serial === 442 || serial === 466;
  const text = {
    link: [
      "针脚模式拖过两处或更多布缝，整份棉花顺次换位。",
      "Drag Stitch across seams to cycle whole bundles.",
      "縫うモードで縫い目をなぞると綿を順に入れ替えます。",
      "바늘로 솔기를 이어 솜뭉치를 차례로 바꿔요.",
      "Avec Couture, reliez des coutures pour permuter la ouate.",
      "Mit Stich über Nähte ziehen, um ganze Füllungen zu tauschen.",
      "Arrastra Puntada por las costuras para rotar todo el relleno.",
      "Arraste o ponto pelas costuras para trocar o enchimento em ciclo.",
      "Kéo chỉ qua các đường may để luân chuyển từng bó bông.",
      "Dikişle ek yerlerini birleştir, dolgu sırayla yer değiştirsin.",
      "Tarik jahitan melewati sambungan untuk menukar seluruh isian.",
      "針腳模式拖過兩處或更多布縫，整份棉花順次換位。",
      "Соедините швы иглой, чтобы переместить набивку по кругу.",
      "Trascina il punto tra cuciture per scambiare le imbottiture a turno.",
    ],
    title: [
      '布偶小诊所',
      'Plush Toy Clinic',
      'ぬいぐるみ診療所',
      '인형 진료소',
      'Clinique des peluches',
      'Kuscheltierklinik',
      'Clínica de peluches',
      'Clínica de pelúcias',
      "Phòng khám thú bông",
      "Oyuncak kliniği",
      "Klinik Boneka",
      "布偶小診所",
      "Клиника игрушек",
      "Clinica dei peluche",
    ],
    desc: [
      '挪棉花、改针脚，帮垂耳兔坐稳，再试试能不能抱紧小熊。',
      'Move stuffing and adjust stitches so a floppy rabbit can sit up and hug a bear.',
      '綿を動かし縫い目を調整して、たれ耳うさぎを座らせてくまを抱っこさせよう。',
      '솜을 옮기고 바느질을 고쳐 토끼가 앉아서 곰을 안도록 도와주세요.',
      'Déplacez la ouate et ajustez les coutures pour que le lapin tienne assis et serre l’ourson.',
      'Verteile Füllwatte und ändere Nähte, damit der Hase sitzen und den Bären umarmen kann.',
      'Reparte el relleno y ajusta las puntadas para que el conejo se siente y abrace al oso.',
      'Distribua o enchimento e ajuste os pontos para o coelho se sentar e abraçar o urso.',
      "Chuyển bông, chỉnh mũi khâu để thỏ tai cụp ngồi vững rồi ôm chặt gấu con.",
      "Dolguyu ve dikişleri ayarla. Sarkık kulaklı tavşan dik oturup ayıcığa sarılabilsin.",
      "Pindahkan dakron dan atur jahitan agar kelinci bertelinga panjang bisa duduk tegak lalu memeluk si beruang.",
      "挪棉花、改針腳，幫垂耳兔坐穩，再試試能不能抱緊小熊。",
      "Переложите набивку и поправьте стежки, чтобы вислоухий зайчик мог ровно сидеть и крепко обнимать медвежонка.",
      "Sposta l’imbottitura e regola i punti per far sedere il coniglietto dalle orecchie flosce e fargli abbracciare l’orsetto.",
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
    swapSides: [
      "换位置",
      "Swap sides",
      "左右を交換",
      "자리 바꾸기",
      "Inverser",
      "Tauschen",
      "Intercambiar",
      "Trocar lados",
      "Đổi chỗ",
      "Yer değiştir",
      "Tukar posisi",
      "換位置",
      "Поменять местами",
      "Scambia posti",
    ],
    reviewGuide: [
      "点脸换布偶。两只手合计至少四团棉，针脚方向相同，就能牵手。出现小花后可下载合影。",
      "Tap a face to switch toys. Give the two paws at least four tufts in total and match their stitches. A flower marks the moment they hold paws.",
      "顔をタップしてぬいぐるみを交代。両手に合わせて綿を4つ以上入れ、縫い目の向きをそろえます。手をつなぐと花が咲きます。",
      "얼굴을 눌러 인형을 바꿔요. 두 손에 솜을 합쳐 네 뭉치 이상 넣고 바늘땀 방향을 맞춰요. 손을 잡으면 꽃이 피어요.",
      "Touchez un visage pour changer de peluche. Mettez au moins quatre touffes en tout dans les deux pattes et alignez les points. Une fleur apparaît quand les pattes se joignent.",
      "Tippe auf ein Gesicht, um das Tier zu wechseln. Beide Pfoten brauchen zusammen mindestens vier Flocken und dieselbe Stichrichtung. Treffen sie sich, blüht eine Blume.",
      "Toca una cara para cambiar de peluche. Reparte al menos cuatro copos entre las dos patas y orienta las puntadas igual. Saldrá una flor al darse la mano.",
      "Toque no rosto para trocar o bichinho. Distribua ao menos quatro tufos entre as duas patas e alinhe os pontos. Uma flor aparece quando as patas se unem.",
      "Chạm mặt để đổi thú bông. Nhồi tổng cộng ít nhất bốn nắm bông vào hai tay rồi chỉnh mũi khâu cùng hướng. Hoa nở khi hai tay chạm nhau.",
      "Oyuncağı değiştirmek için yüzüne dokun. İki patiye toplam en az dört tutam elyaf koy, dikişleri aynı yöne çevir. Patiler buluşunca bir çiçek açar.",
      "Ketuk wajah untuk ganti boneka. Isi kedua tangan dengan total minimal empat gumpal dakron. Samakan arah jahitan. Bunga muncul saat tangan bertemu.",
      "點臉換布偶。兩隻手合計至少四團棉，針腳方向相同，就能牽手。出現小花後可下載合影。",
      "Коснитесь мордочки, чтобы сменить игрушку. В двух лапках должно быть не меньше четырёх комочков набивки в сумме. Совместите стежки. Когда лапки встретятся, распустится цветок.",
      "Tocca il muso per cambiare peluche. Metti almeno quattro ciuffi in totale nelle due zampe e allinea i punti. Quando si toccano spunta un fiore.",
    ],
    reviewKeys: [
      "1 和 2 调棉，3 和 4 改针脚。A 换左边，B 换右边，Esc 返回。",
      "1 and 2 adjust stuffing, 3 and 4 flip stitches. A switches the left toy, B the right. Esc returns.",
      "1 と 2 で綿、3 と 4 で縫い目を調整。A は左、B は右を交代。Esc で戻る。",
      "1과 2로 솜을, 3과 4로 바늘땀을 조절해요. A로 왼쪽, B로 오른쪽을 바꾸고 Esc로 돌아가요.",
      "1 et 2 pour le rembourrage, 3 et 4 pour les points. A change la peluche de gauche et B celle de droite. Échap pour revenir.",
      "1 und 2 für die Füllung, 3 und 4 für die Stiche. A wechselt das linke Tier, B das rechte. Esc führt zurück.",
      "1 y 2 para el relleno, 3 y 4 para las puntadas. A cambia el peluche izquierdo y B el derecho. Esc para volver.",
      "1 e 2 ajustam o enchimento, 3 e 4 mudam os pontos. A troca o bichinho da esquerda e B o da direita. Esc para voltar.",
      "1 và 2 chỉnh bông, 3 và 4 đổi mũi khâu. A đổi bạn trái, B đổi bạn phải. Esc để trở về.",
      "1 ve 2 ile dolguyu, 3 ve 4 ile dikişi ayarla. A soldaki, B sağdaki oyuncağı değiştirir. Esc ile dön.",
      "1 dan 2 mengatur isi, 3 dan 4 mengubah jahitan. A mengganti boneka kiri, B yang kanan. Esc untuk kembali.",
      "1 和 2 調棉，3 和 4 改針腳。A 換左邊，B 換右邊，Esc 返回。",
      "1 и 2 меняют набивку, 3 и 4 — стежки. A меняет левую игрушку, B — правую. Esc для возврата.",
      "1 e 2 per l’imbottitura, 3 e 4 per i punti. A cambia il peluche di sinistra, B quello di destra. Esc per tornare.",
    ],
    keys: [
      "键盘 · Q 填棉，W 取棉，E 改针脚。1–4 选手脚，5–7 试动作，Enter 检查。自由缝制时 A 换动物，B 换领结。",
      "Keyboard · Q adds stuffing, W removes it and E adjusts stitches. Use 1–4 for limbs, 5–7 for poses and Enter to test. In free play, A changes the animal and B the bow.",
      "キーボード · Qで綿を詰め、Wで取り、Eで縫い目を変更。1〜4で手足、5〜7でポーズ、Enterで確認。自由制作ではAで動物、Bで蝶ネクタイを変更。",
      "키보드 · Q로 솜을 넣고 W로 빼고 E로 바느질해요. 1–4는 팔다리, 5–7은 자세, Enter는 검사예요. 자유 모드에서 A로 동물, B로 나비넥타이를 바꿔요.",
      "Clavier · Q ajoute du coton, W en retire et E règle les coutures. 1 à 4 pour les membres, 5 à 7 pour les poses, Entrée pour tester. En mode libre, A change l’animal et B le nœud.",
      "Tastatur · Q füllt Watte ein, W nimmt sie heraus, E ändert die Naht. 1–4 für Pfoten, 5–7 für Posen, Enter zum Testen. Im freien Spiel wechselt A das Tier und B die Schleife.",
      "Teclado · Q añade relleno, W lo quita y E ajusta las costuras. 1–4 para las patas, 5–7 para las posturas e Intro para probar. En modo libre, A cambia el animal y B el lazo.",
      "Teclado · Q põe algodão, W tira e E ajusta os pontos. 1–4 para as patas, 5–7 para as poses e Enter para testar. No modo livre, A troca o animal e B o laço.",
      "Bàn phím · Q nhồi bông, W rút bông, E chỉnh đường khâu. Dùng 1–4 chọn tay chân, 5–7 thử tư thế, Enter kiểm tra. Khi chơi tự do, A đổi con vật, B đổi nơ.",
      "Klavye · Q pamuk ekler, W çıkarır, E dikişleri ayarlar. 1–4 ile pati, 5–7 ile duruş seç, Enter ile dene. Serbest modda A ile hayvanı, B ile papyonu değiştir.",
      "Papan ketik · Q menambah kapas, W mengurangi, E mengatur jahitan. Gunakan 1–4 untuk kaki dan tangan, 5–7 untuk pose, Enter untuk menguji. Dalam mode bebas, A mengganti hewan dan B mengganti pita.",
      "鍵盤 · Q 填棉，W 取棉，E 改針腳。1–4 選手腳，5–7 試動作，Enter 檢查。自由縫製時 A 換動物，B 換領結。",
      "Клавиатура · Q добавляет вату, W убирает, E меняет шов. 1–4 выбирают лапы, 5–7 — позу. Enter для проверки. В свободном режиме A меняет зверька, B — бант.",
      "Tastiera · Q aggiunge ovatta, W la toglie ed E regola i punti. 1–4 per le zampe, 5–7 per le pose, Invio per provare. In modalità libera A cambia animale e B il fiocco.",
    ],
    guide: [
      '点手脚上的布缝塞一团棉花，拖到另一处就能挪动。脚太软会歪，手太硬抱不拢。点针脚后，再点手臂改变弯向。',
      'Tap a seam to add stuffing. Drag it to another limb. Soft feet tip over and stiff arms cannot hug. Choose Stitch and tap an arm to bend it.',
      '縫い目をタップして綿を詰め、ドラッグで移動。足が柔らかすぎると傾き、腕が硬いと抱けません。縫うを選び腕の向きを変更。',
      '솔기를 눌러 솜을 넣고 끌어 옮겨요. 발이 무르면 기울고 팔이 딱딱하면 못 안아요. 바늘을 골라 팔을 눌러 구부려요.',
      'Touchez une couture pour rembourrer, glissez pour déplacer. Des pieds mous basculent, des bras raides serrent mal. Avec Couture, touchez le bras à plier.',
      'Tippe auf Nähte für Watte, ziehe sie zum anderen Bein oder Arm. Weiche Füße kippen, steife Arme umarmen nicht. Mit Stich änderst du die Biegung.',
      'Toca una costura para rellenar y arrastra para mover. Los pies blandos se vencen, los brazos rígidos no abrazan. Con Puntada cambia su dirección.',
      'Toque na costura para encher, arraste para mover. Pés moles tombam, braços duros não abraçam. Com Ponto mude a direção.',
      "Chạm đường may ở tay chân để nhồi bông, kéo để chuyển bông. Chân mềm quá sẽ ngã, tay cứng quá khó ôm. Chọn Mũi khâu rồi chạm tay để đổi hướng gập.",
      "Bir dikişe dokunup elyaf ekle, sürükleyip başka bir yere taşı. Yumuşak ayaklar devrilir, sert kollar sarılamaz. Kolun bükülme yönü için Dikiş’e, sonra kola dokun.",
      "Ketuk jahitan pada tangan atau kaki untuk mengisi dakron. Seret untuk memindahkannya. Kaki yang lembek mudah miring, tangan kaku tak bisa memeluk. Pilih Jahit lalu ketuk lengan untuk mengubah arah tekukan.",
      "點手腳上的布縫塞一團棉花，拖到另一處就能挪動。腳太軟會歪，手太硬抱不攏。點針腳後，再點手臂改變彎向。",
      "Коснитесь шва на лапке, чтобы добавить набивку. Перетащите её на другую лапку. На мягких лапках трудно сидеть, а жёсткими трудно обнимать. Выберите «Стежок» и коснитесь лапки, чтобы изменить сгиб.",
      "Tocca una cucitura per aggiungere imbottitura, trascina per spostarla. Se i piedi sono molli il peluche cade, se le braccia sono rigide non può abbracciare. Tocca Punto e poi un braccio per piegarlo dall’altra parte.",
    ],
    extra: [
      '试一试后，红色加号提示补棉，减号提示取棉，弯箭头提示改针脚。抱好后记得收藏，作品册里能让两只布偶合影。',
      'After testing, plus means add stuffing, minus means remove it, curved arrow means change the stitch. Keep two dolls to pose them together in the gallery.',
      '試着後、＋は綿を足す、−は取る、曲がった矢印は縫い直す印。2体保存すると作品集で一緒に撮影できます。',
      '시험 후 더하기는 솜 추가, 빼기는 제거, 휜 화살표는 바느질 변경이에요. 두 인형을 저장하면 함께 찍어요.',
      'Après essai, ajoutez avec +, retirez avec − et changez la couture pour la flèche. Gardez deux peluches pour les réunir en photo.',
      'Beim Test heißt + mehr Watte, − weniger, der gebogene Pfeil andere Naht. Speichere zwei Tiere für ein gemeinsames Bild.',
      'Tras probar, añade con +, quita con − y cambia la puntada con la flecha curva. Guarda dos muñecos para una foto juntos.',
      'Após testar, + pede mais, − pede menos e a seta curva muda o ponto. Salve dois bonecos para uma foto juntos.',
      "Thử tư thế rồi nhìn dấu đỏ. Dấu cộng là thêm bông, dấu trừ là bớt, mũi tên cong là chỉnh đường khâu. Lưu hai bạn để chụp ảnh chung trong bộ sưu tập.",
      "Denemeden sonra kırmızı artıda elyaf ekle, ekside çıkar, eğri okta dikişi düzelt. İki oyuncağı kaydedersen albümde birlikte fotoğraflarını çekebilirsin.",
      "Setelah mencoba pose, lihat tanda merah. Tambah dakron di tanda plus, ambil di tanda minus, ubah jahitan di panah melengkung. Simpan dua boneka untuk foto bersama di galeri.",
      "試一試後，紅色加號提示補棉，減號提示取棉，彎箭頭提示改針腳。抱好後記得收藏，作品冊裡能讓兩隻布偶合影。",
      "После примерки красный плюс подскажет, где добавить набивку, минус — где убавить, а изогнутая стрелка — где изменить стежок. Сохраните две игрушки и сфотографируйте их вместе в альбоме.",
      "Dopo la prova osserva i segni rossi. Il più indica dove aggiungere imbottitura, il meno dove toglierla e la freccia curva dove cambiare il punto. Salva due peluche per fotografarli insieme nell’album.",
    ],
    branch: ['自由缝制', 'Sew', '自由制作', '자유 바느질', 'Coudre', 'Nähen', 'Coser', 'Costurar', "Tự may", "Serbest dikim", "Jahit bebas", "自由縫製", "Мастерская", "Cucito libero"],
    stuff: ['填棉', 'Stuff', '詰める', '채우기', 'Garnir', 'Füllen', 'Rellenar', 'Encher', "Nhồi bông", "Doldur", "Isi", "填棉", "Набить", "Imbottisci"],
    remove: ['取棉', 'Take out', '抜く', '빼기', 'Retirer', 'Leeren', 'Quitar', 'Tirar', "Bớt bông", "Çıkar", "Ambil", "取棉", "Убавить", "Togli"],
    sew: ['针脚', 'Stitch', '縫う', '바늘', 'Couture', 'Stich', 'Puntada', 'Ponto', "Mũi khâu", "Dikiş", "Jahit", "針腳", "Стежок", "Punto"],
    sit: ['试坐', 'Sit', '座る', '앉기', 'Asseoir', 'Sitzen', 'Sentarse', 'Sentar', "Thử ngồi", "Oturt", "Duduk", "試坐", "Посадить", "Siedi"],
    hug: ['试抱', 'Hug', '抱く', '안기', 'Câlin', 'Umarmen', 'Abrazo', 'Abraço', "Thử ôm", "Sarıl", "Peluk", "試抱", "Обнять", "Abbraccia"],
    wave: ['抬手', 'Wave', '手を振る', '손들기', 'Saluer', 'Winken', 'Saludar', 'Acenar', "Giơ tay", "El salla", "Lambaikan", "抬手", "Помахать", "Saluta"],
    work: [
      '点虚线处填棉，拖动可挪棉。试坐看看哪只脚软。',
      'Tap seams to stuff, drag to move. Test the feet by sitting.',
      '縫い目を押して綿を詰め、ドラッグで移動。座らせよう。',
      '솔기를 누르고 솜을 끌어 옮겨요. 앉혀서 확인해요.',
      'Garnissez, glissez la ouate puis essayez la position assise.',
      'Fülle die Nähte, ziehe Watte um und teste das Sitzen.',
      'Toca para rellenar, arrastra para mover y prueba sentarlo.',
      'Encha as costuras, arraste a fibra e teste sentado.',
      "Chạm nét đứt để nhồi bông, kéo để chuyển. Thử ngồi xem chân nào mềm.",
      "Kesik çizgiye dokunup doldur, sürükleyip taşı. Oturtup ayakları dene.",
      "Ketuk garis putus untuk mengisi, seret untuk memindah. Coba duduk.",
      "點虛線處填棉，拖曳可挪棉。試坐看看哪隻腳軟。",
      "Нажмите на пунктир, чтобы набить лапку. Сядем и проверим, какая мягче.",
      "Tocca i tratteggi per riempire, trascina per spostare. Prova a sederti.",
    ],
    testHug: [
      '坐稳啦。试抱小熊，检查两只手臂。',
      'Sitting steady. Test a bear hug.',
      '座れた！くまを抱こう。',
      '잘 앉아요. 곰을 안아 봐요.',
      'Bien assis ! Essayez le câlin.',
      'Sitzt sicher. Teste die Umarmung.',
      'Ya se sienta. Prueba el abrazo.',
      'Já senta. Teste o abraço.',
      "Ngồi vững rồi. Thử ôm gấu xem nào.",
      "Dik oturdu. Şimdi ayıcığa sarılmayı dene.",
      "Sudah duduk tegak. Coba peluk si beruang.",
      "坐穩啦。試抱小熊，檢查兩隻手臂。",
      "Сидит ровно. Попробуйте обнять мишку.",
      "Sta seduto bene. Prova ad abbracciare l’orsetto.",
    ],
    testWave: [
      '抱住了。再试抬手，太软的手抬不高。',
      'A good hug. Test a wave. Soft arms droop.',
      '抱けた！腕が柔らかすぎると上がりません。',
      '잘 안아요. 팔이 무르면 못 들어요.',
      'Câlin réussi. Un bras trop mou se lève mal.',
      'Gut umarmt. Zu weiche Arme sinken ab.',
      'Buen abrazo. Un brazo blando no se alza.',
      'Bom abraço. Braços moles não levantam.',
      "Ôm được rồi. Thử giơ tay nhé, tay mềm quá sẽ rũ xuống.",
      "Sarıldı! Şimdi el salla. Yumuşak kollar aşağı düşer.",
      "Pelukannya pas! Coba melambai. Tangan yang lembek akan terkulai.",
      "抱住了。再試抬手，太軟的手抬不高。",
      "Объятия удались! Пора помахать. Мягкие лапки опускаются.",
      "Che bell’abbraccio! Ora saluta. Le braccia molli non si alzano.",
    ],
    adjust: [
      '按红色标记修补。加减棉花或调整针脚。',
      'Follow red marks. Adjust stuffing or stitches.',
      '赤い印で綿か縫い目を直そう。',
      '빨간 표시에 따라 솜이나 바느질을 조절해요.',
      'Suivez les marques rouges pour ajuster ou recoudre.',
      'Passe Watte und Naht an den roten Zeichen an.',
      'Ajusta el relleno o las puntadas según las marcas rojas.',
      'Ajuste o enchimento ou os pontos pelas marcas vermelhas.',
      "Nhìn dấu đỏ để chỉnh bông hoặc mũi khâu.",
      "Kırmızı işaretlere göre dolguyu veya dikişleri düzelt.",
      "Ikuti tanda merah untuk mengatur dakron atau jahitan.",
      "按紅色標記修補。加減棉花或調整針腳。",
      "Поправьте набивку или стежки по красным меткам.",
      "Regola imbottitura o punti seguendo i segni rossi.",
    ],
    out: [
      '棉花用完了，拖一团过来或点取棉。',
      'No stuffing left. Drag from another limb or take some out.',
      '綿が足りません。ほかの所から移そう。',
      '솜이 없어요. 다른 곳에서 옮겨요.',
      'Plus de ouate. Déplacez une boule.',
      'Watte leer. Ziehe etwas aus einer anderen Naht.',
      'Sin relleno. Mueve un poco de otro lugar.',
      'Acabou. Mova de outro lugar.',
      "Hết bông rồi. Kéo từ chỗ khác hoặc chạm Bớt bông.",
      "Elyaf bitti. Başka yerden sürükle ya da Çıkar’a dokun.",
      "Dakron habis. Seret dari bagian lain atau ketuk Ambil.",
      "棉花用完了，拖一團過來或點取棉。",
      "Набивка кончилась. Перетащите с другой лапки или нажмите «Убавить».",
      "Imbottitura finita. Spostane un po’ o tocca Togli.",
    ],
    exhibit: [
      '双人合影',
      'Pair photo',
      'ふたり写真',
      '함께 찍기',
      'Photo à deux',
      'Paarfoto',
      'Foto juntos',
      'Foto em dupla',
      "Ảnh chụp chung",
      "Birlikte fotoğraf",
      "Foto bersama",
      "雙人合影",
      "Общее фото",
      "Foto insieme",
    ],
    pair: [
      '再收藏一只布偶，就能一起拍照。',
      'Save one more doll for a pair photo.',
      'もう1体保存して一緒に写そう。',
      '하나 더 저장해 함께 찍어요.',
      'Gardez une autre peluche pour la photo.',
      'Sichere ein zweites Tier für das Foto.',
      'Guarda otro para la foto.',
      'Salve outro para a foto.',
      "Lưu thêm một bạn nữa để chụp ảnh chung.",
      "Bir oyuncak daha kaydet, birlikte fotoğraf çekilsinler.",
      "Simpan satu boneka lagi untuk foto bersama.",
      "再收藏一隻布偶，就能一起拍照。",
      "Сохраните ещё одну игрушку для общего фото.",
      "Salva un altro peluche per fare una foto insieme.",
    ],
    againPair: ['换搭档', 'Switch', '交代', '바꾸기', 'Changer', 'Wechsel', 'Cambiar', 'Trocar', "Đổi bạn", "Eş değiştir", "Ganti teman", "換搭檔", "Сменить пару", "Cambia amico"],
    happy: [
      '胳膊碰到一起了。可以下载这张合影。',
      'Their paws meet. Save this photo.',
      '手が届きました。写真を保存しよう。',
      '손이 닿았어요. 사진을 저장해요.',
      'Leurs pattes se touchent ! Gardez la photo.',
      'Die Pfoten treffen sich. Sichere das Bild.',
      'Se tocan las patas. Guarda la foto.',
      'As patas se tocam. Salve a foto.',
      "Hai tay chạm nhau rồi. Tải ảnh chung về nhé!",
      "Patiler buluştu. Fotoğrafı indirebilirsin.",
      "Tangan mereka bersentuhan. Fotonya bisa diunduh!",
      "胳膊碰到一起了。可以下載這張合影。",
      "Лапки встретились! Теперь можно скачать фото.",
      "Le zampette si toccano! Puoi scaricare la foto.",
    ],
    copair: [
      '点两只手调棉，点针脚调弯向。让两只手碰到一起。',
      'Tap paws to adjust stuffing. Match their stitches to bring paws together.',
      '手を押して綿を調整。手が届くように縫い目を合わせよう。',
      '손을 눌러 솜을 조절하고 바늘땀을 맞춰 손을 닿게 해요.',
      'Touchez les pattes pour la ouate. Alignez les points pour les réunir.',
      'Tippe die Pfoten zum Füllen an. Gleiche die Naht an, bis sie sich treffen.',
      'Toca las patas y ajusta relleno y puntadas para unirlas.',
      'Toque nas patas e ajuste enchimento e pontos para uni-las.',
      "Chạm tay để chỉnh bông, đổi mũi khâu để hai tay chạm nhau.",
      "Patilere dokunup dolguyu ayarla. Dikişi değiştirip patileri buluştur.",
      "Ketuk tangan untuk mengatur isi. Ubah jahitan agar tangan bertemu.",
      "點兩隻手調棉，點針腳調彎向。讓兩隻手碰到一起。",
      "Коснитесь лапок, поправьте набивку и сгиб, чтобы лапки встретились.",
      "Tocca le zampe per regolare l’imbottitura e cambia i punti per unirle.",
    ],
    choosePet: [
      '点脸换布偶，点领结换色，再试姿势。',
      'Tap the face to switch dolls or the bow to recolor it.',
      '顔を押してぬいぐるみを替え、リボンで色替え。',
      '얼굴을 눌러 인형을 바꾸고 나비넥타이로 색을 바꿔요.',
      'Touchez le visage pour changer de peluche ou le nœud pour sa couleur.',
      'Tippe das Gesicht zum Wechseln an oder die Schleife für neue Farben.',
      'Toca la cara para cambiar de peluche o el lazo para cambiar su color.',
      'Toque no rosto para trocar o boneco ou no laço para mudar sua cor.',
      "Chạm mặt để đổi thú bông, chạm nơ để đổi màu rồi thử tư thế.",
      "Oyuncağı değiştirmek için yüze, rengi için papyona dokun. Pozu dene.",
      "Ketuk wajah untuk ganti boneka, ketuk pita untuk ganti warna. Coba pose.",
      "點臉換布偶，點領結換色，再試姿勢。",
      "Коснитесь мордочки, чтобы сменить игрушку, или банта, чтобы сменить цвет.",
      "Tocca il muso per cambiare peluche, il fiocco per cambiare colore. Prova la posa.",
    ],
    fullPaw: [
      '这处已经填满，拖一团棉到其他位置。',
      'This seam is full. Drag stuffing to another limb.',
      'ここは満杯。他の場所へ綿を移そう。',
      '여기는 가득 찼어요. 다른 곳으로 옮기세요.',
      'Couture pleine. Déplacez la ouate.',
      'Voll. Ziehe Watte an eine andere Stelle.',
      'Costura llena. Mueve algodón a otra parte.',
      'Costura cheia. Mova algodão para outro local.',
      "Ở đây đầy rồi. Kéo một ít bông sang chỗ khác.",
      "Burası dolu. Biraz elyafı başka yere sürükle.",
      "Bagian ini penuh. Seret dakron ke bagian lain.",
      "這處已經填滿，拖一團棉到其他位置。",
      "Лапка уже полная. Перетащите часть набивки на другую.",
      "Qui è già pieno. Trascina un po’ di imbottitura altrove.",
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
      wrap.replaceChildren(...tools.map((_, i) => button('', () => { if (active === null) tools[i]?.[1](); })));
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
    sheet.append(element('p', t('link')));
    if (text.extra) sheet.append(element('p', t('extra')));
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
    const joints = [
      [88, 238],
      [392, 238],
      [154, 349],
      [326, 349],
    ];
    function task(index = level, blank = free) {
      const feet = [1 + (index % 3), 1 + (Math.floor(index / 3) % 3)];
      const arms = index < 3 ? [1, 1] : [1 + (Math.floor(index / 2) % 3), 1 + (Math.floor(index / 4) % 3)];
      const bend = [index > 2 && index % 3 !== 0, index > 5 && index % 4 !== 1];
      return {
        needs: [...arms, ...feet],
        bend,
        max: blank ? 16 : arms[0] + arms[1] + feet[0] + feet[1] + (index < 6 ? 1 : 0),
      };
    }
    const stock = () => task().max - S.fill.reduce((a, b) => a + b);
    const waving = () => level >= 3 || free;
    function issue(i, mode, s = S) {
      const { needs, bend } = task(),
        v = s.fill[i];
      if (i > 1) return v < needs[i] ? '+' : v > needs[i] + 1 ? '−' : '';
      if (mode === 0) return '';
      if (v > (mode === 1 ? needs[i] : 4)) return '−';
      if (v < (mode === 2 ? needs[i] : 1)) return '+';
      if (mode === 1 && s.thread[i] !== bend[i]) return '↷';
      return '';
    }
    const problem = () => range(4, i => issue(i, S.mode)).filter(Boolean).length;
    function cotton(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          path(
            'M-20 3Q-26 -9 -12 -12Q-3 -28 10 -13Q26 -11 19 4Q24 19 6 16Q-4 23 -11 13Q-22 13 -20 3Z',
            white,
            '#a58764',
            1.5,
          );
          line('M-9 3Q-8 -6 0 -2Q5 1 1 4', '#c8b48e', 2);
        },
        0,
        z,
      );
    }
    function seam(x, y, i, s) {
      at(x, y, () => {
        box(-36, -15, 72, 30, 13, '#fff9e9ea', '#89644d', 1.6);
        for (let j = 0; j < 4; j++) {
          const X = -24 + 16 * j;
          if (j < s.fill[i]) cotton(X, 0, 0.37);
          else circle(X, 0, 5, null, '#b2a48b', 1.4);
        }
        if (i < 2)
          at(0, -27, () => {
            line(
              'M-19 0l9 ' +
                (s.thread[i] ? 7 : -7) +
                'l10 ' +
                (s.thread[i] ? -7 : 7) +
                'l10 ' +
                (s.thread[i] ? 7 : -7) +
                'l9 ' +
                (s.thread[i] ? -7 : 7),
              s.thread[i] ? red : green,
              3.8,
            );
          });
        if (s.tried && (i >= 2 || s.mode > 0)) {
          const err = issue(i, s.mode, s);
          if (err) badge(i % 2 === 0 ? -30 : 30, 20, err, red);
          else mark(i % 2 === 0 ? -30 : 30, 20, true, 12);
        }
      });
    }
    function doll(s = S, pose = 0, J = 1, pair = false) {
      const species = s.animal,
        k = furs[species];
      const photo = pair && book.list[U.pair[pair - 1]];
      const root = photo ? task(photo.level, photo.free) : task();
      const fall = pair ? 0 : (issue(3, 0, s) ? 1 : 0) - (issue(2, 0, s) ? 1 : 0);
      const ax = pose === 0 ? J * fall * 0.14 : 0;
      const happy = pair || !problem();
      at(
        240,
        297,
        () => {
          at(-240, -297, () => {
            for (let i of [0, 1]) {
              let d = i ? 1 : -1,
                x = 240 + d * 75;
              const lean = clamp((s.fill[i + 2] - root.needs[i + 2]) * J, -2, 2);
              at(
                x,
                335 + lean * -8,
                () => {
                  ellipse(0, 0, 42 + s.fill[i + 2] * 2, 55, k, ink, 2.7);
                  ellipse(0, 1, 32, 35, skins[species], '#a07759', 2);
                  for (let j of [-1, 0, 1]) ellipse(j * 14, -10 + abs(j) * 4, 5.5, 7.5, '#b8755a', null);
                  ellipse(0, 11, 16, 10, '#dc9075', null);
                },
                d * (0.39 + lean * 0.2),
              );
            }
            path('M173 196Q154 210 155 290Q141 345 240 345Q337 345 325 275Q322 188 304 196Z', k, ink, 2.6);
            ellipse(240, 282, 58, 54, skins[species], '#9e795b', 1.9);
            line('M195 287Q213 322 243 307T283 273', '#987557', 2, [5, 5]);
            at(240, 140, () => head(species, happy && s.tried ? 1 : 0, true), -0.04, 1.24);
            at(240, 204, () => {
              path('M0 0Q-54 -34 -46 7Q-42 37 0 4Q41 38 46 6Q52 -24 0 0Z', palette[s.ribbon][0], ink, 2.1);
              circle(0, 1, 12, gold);
              line('M-3 -3L4 4M-3 4L4 -4', ink, 1.9);
            });
            if (pose === 1 && !pair && J > 0)
              at(
                240,
                284,
                () => {
                  ellipse(0, 24, 35, 28, '#b47b55');
                  at(0, -12, () => head(1, 1), 0, 0.61);
                },
                0,
                0.84 * J,
              );
            for (let i of [0, 1]) {
              let d = i ? 1 : -1,
                [x, y] = joints[i];
              let baseX = 240 + d * 70,
                baseY = 229;
              const fullness = s.fill[i],
                soft = fullness < 1,
                stiff = fullness > root.needs[i];
              let ex = 240 + d * 133,
                ey = 258 + max(0, 2 - fullness) * 15;
              if (pair) {
                const inwards = pair === 1 ? i === 1 : i === 0;
                const reach = U.dolls[0].fill[1] + U.dolls[1].fill[0] >= 4;
                // Leave a clear gap until there is enough stuffing in the two paws.
                ex = 240 + d * (inwards ? (reach ? 188 : 145 + fullness * 10) : 120);
                ey = 255 + (s.thread[i] ? 1 : -1) * (inwards ? 34 : 17) + (inwards ? 0 : (fullness - 2) * 8);
              } else if (pose === 1) {
                ex = 240 + d * (soft || stiff || s.thread[i] !== root.bend[i] ? 123 : 30);
                ey = soft ? 335 : stiff ? 233 : s.thread[i] !== root.bend[i] ? 183 : 292;
              } else if (pose === 2) {
                ex = 240 + d * 134;
                ey = fullness >= root.needs[i] ? 125 : 286;
              }
              const handX = ex * J + x * (1 - J),
                handY = ey * J + y * (1 - J);
              const midX = (baseX + handX) / 2 + d * (pose === 1 ? 31 : 8),
                midY = (baseY + handY) / 2 + (s.thread[i] ? -1 : 1) * (29 - fullness * 5);
              const stroke = soften([
                [baseX, baseY],
                [midX, midY],
                [handX, handY],
              ]);
              line(stroke, ink, 37 + fullness * 5);
              line(stroke, k, 32 + fullness * 5);
              line(stroke, '#997457', 1.6, [4, 6]);
              ellipse(handX, handY, 21 + fullness * 2, 21 + fullness * 1.5, k, ink, 2);
              ellipse(handX, handY + 2, 11, 8, skins[species], null);
            }
          });
        },
        ax,
      );
    }
    function posePair(right, left = 0) {
      const pair = [left, right];
      U = { pair, trail: [], redo: [], dolls: pair.map(index => clone(book.list[index].S)) };
    }
    function changeToy(side) {
      const pair = U.pair.slice();
      if (book.list.length === 2) pair.reverse();
      else {
        do pair[side] = (pair[side] + 1) % book.list.length;
        while (pair[side] === pair[1 - side]);
      }
      posePair(pair[1], pair[0]);
      request();
      refresh();
    }
    const together = () =>
      U.dolls[0].fill[1] + U.dolls[1].fill[0] >= 4 && U.dolls[0].thread[1] === U.dolls[1].thread[0];
    function recheck() {
      S.tried = false;
      S.proved = S.proved.map((v, m) => v && !range(4, j => issue(j, m)).some(Boolean));
    }
    function threadThrough(path, j) {
      if (j < 0 || j === path.at(-1)) return;
      if (j === path.at(-2)) path.pop();
      else if (!path.includes(j)) path.push(j);
    }
    function rotateStuffing(fill, path) {
      const next = fill.slice();
      path.forEach((from, i) => next[path[(i + 1) % path.length]] = fill[from]);
      return next;
    }
    function render() {
      if (U.pair) {
        C.save();
        if (paintOnly) C.translate(0, 43);
        for (let j of [0, 1]) {
          let data = U.dolls[j];
          at(j ? 221 : -1, 68, () => doll(data, 1, 1, j + 1), 0, 0.545);
          if (!paintOnly) {
            const x = 133 + j * 215;
            choice(
              x,
              344,
              false,
              () => {
                for (let p = 0; p < 4; p++) {
                  if (p < data.fill[1 - j]) cotton(-36 + p * 24, 0, 0.54);
                  else circle(-36 + p * 24, 0, 7, null, '#b69e7e');
                }
              },
              122,
              55,
            );
            choice(
              x,
              408,
              data.thread[1 - j],
              () => {
                for (let k = -1; k <= 1; k++)
                  at(
                    23 * k,
                    0,
                    () => line('M-10 -5L0 5L10 -5', data.thread[1 - j] ? red : green, 4),
                    data.thread[1 - j] ? pi : 0,
                  );
              },
              122,
              50,
            );
          }
        }
        if (together()) flower(240, U.dolls[0].thread[1] ? 201 : 164, 1.25);
        else if (!paintOnly) mark(240, 207, false);
        C.restore();
        return;
      }
      const J = paintOnly || !U.timer ? 1 : ease(1 - U.timer / 520);
      shadow(240, 378, 159, 20);
      const p = paintOnly ? S.mode : S.tried ? S.mode : -1;
      doll(S, p < 0 ? 0 : p, p < 0 ? 0 : J);
      if (paintOnly) return;
      const projected = U.path?.length > 1 ? { ...S, fill: rotateStuffing(S.fill, U.path) } : S;
      if (U.path) {
        const points = U.path.map(i => joints[i]);
        const thread = chain([...points, [U.x, U.y]]);
        line(thread, '#fff8e7', 6);
        line(thread, red, 3, [6, 5]);
        if (points.length > 2) line(chain([points.at(-1), points[0]]), green, 3, [4, 7]);
      }
      for (let [i, [x, y]] of joints.entries()) {
        seam(x, y, i, projected);
        if (U.path?.includes(i)) badge(x, y + 22, U.path.indexOf(i) + 1, green);
      }
      for (let i = 0; i < (waving() ? 3 : 2); i++) {
        const x = (waving() ? 169 : 206) + i * 71;
        choice(
          x,
          423,
          S.mode === i,
          () => {
            if (i === 0) path('M-16 2H16V12M-15 -10V12', null, ink, 4);
            else if (i === 1) path('M0 13C-38 -10 -12 -21 0 -9C9 -23 35 -8 0 13', pink, ink);
            else {
              line('M-16 11L4 -9M4 -9L14 -13', ink, 5);
              line('M-1 -15L2 -5M8 3L17 0', red, 2.3);
            }
          },
          59,
          49,
        );
        if (S.proved[i]) mark(x + 24, 405, true, 9);
      }
      if (U.drag) cotton(U.x, U.y, 1.15);
    }
    function part(x, y) {
      return joints.findIndex(([a, b]) => dist(a, b, x, y) < 48);
    }
    function alter(i) {
      if (i < 0) return;
      if (S.tool === 2 && i > 1) return;
      if (S.tool === 0 && S.fill[i] >= 4) return flash('fullPaw');
      if (S.tool === 1 && !S.fill[i]) return;
      if (S.tool === 0 && stock() <= 0) return flash('out');
      mutate(() => {
        if (S.tool === 2) S.thread[i] = !S.thread[i];
        else S.fill[i] = clamp(S.fill[i] + (S.tool === 1 ? -1 : 1), 0, 4);
        recheck();
      });
    }
    function tryPose() {
      S.tried = true;
      U = { timer: reduce.matches ? 1 : 520 };
      let passed = !problem();
      if (passed) S.proved[S.mode] = true;
      commit();
    }
    return {
      init: () => ({
        animal: level % 5,
        ribbon: level % 5,
        fill: [0, 0, 0, 0],
        thread: [false, false],
        mode: 0,
        tried: false,
        proved: [false, false, false],
        tool: 0,
      }),
      key(k) {
        const i = Number(k) - 1;
        if (U.pair) {
          if (i >= 0 && i < 4) playAt(i % 2 ? 352 : 128, i < 2 ? 240 : 419);
          else if (k === 'a' || k === 'b') changeToy(k === 'a' ? 0 : 1);
          else if (k === 'n') useTool(0);
          else return false;
        } else if (i >= 0 && i < 4) playAt(...joints[i]);
        else if (i >= 4 && i < (waving() ? 7 : 6)) playAt((waving() ? 169 : 206) + (i - 4) * 71, 420);
        else if (['q', 'w', 'e'].includes(k)) useTool(['q', 'w', 'e'].indexOf(k));
        else if (free && k === 'a') playAt(240, 106);
        else if (free && k === 'b') playAt(240, 204);
        else return false;
        return true;
      },
      keyArt() {
        if (U.pair) {
          keyMark(128, 52, 'A');
          keyMark(352, 52, 'B');
          for (let i = 0; i < 4; i++) keyMark(i % 2 ? 409 : 71, i < 2 ? 235 : 415, i + 1);
          return;
        }
        joints.forEach(([x, y], i) => keyMark(x + (i % 2 ? 53 : -53), y, i + 1));
        for (let i = 0; i < (waving() ? 3 : 2); i++)
          keyMark((waving() ? 169 : 206) - 23 + i * 71, 399, i + 5, S.mode === i);
      },
      draw: render,
      review: () => !!U.pair,
      reviewCanUndo: () => U.trail?.length,
      reviewCanRedo: () => U.redo?.length,
      reviewRedo() {
        if (U.redo?.length) {
          U.trail.push(U.dolls);
          U.dolls = U.redo.pop();
          refresh();
          request();
        }
      },
      reviewUndo() {
        if (U.trail?.length) {
          U.redo.push(U.dolls);
          U.dolls = U.trail.pop();
          refresh();
          request();
        }
      },
      down(x, y) {
        if (U.pair) {
          if (y < 175) {
            if (y > 55 && abs(x - (x < 240 ? 130 : 350)) < 90) changeToy(x < 240 ? 0 : 1);
            return;
          }
          let j = x < 240 ? 0 : 1,
            obj = U.dolls[j];
          U.redo.length = 0;
          U.trail.push(clone(U.dolls));
          if (U.trail.length > 32) U.trail.shift();
          if (y > 378) obj.thread[1 - j] = !obj.thread[1 - j];
          else obj.fill[1 - j] = (obj.fill[1 - j] % 4) + 1;
          return;
        }
        if (y >= 392) {
          let m = round((x - (waving() ? 169 : 206)) / 71);
          if (m >= 0 && m < (waving() ? 3 : 2)) {
            S.mode = m;
            tryPose();
          }
          return;
        }
        U = { index: part(x, y), x, y, ox: x, oy: y };
        if (S.tool === 2 && U.index >= 0) U.path = [U.index];
        if (free && y < 180) mutate(() => (S.animal = (S.animal + 1) % 5));
        else if (free && dist(x, y, 240, 204) < 47) mutate(() => (S.ribbon = (S.ribbon + 1) % 5));
      },
      move(x, y) {
        if (U.path) {
          U.x = x;
          U.y = y;
          U.stitched ||= dist(x, y, U.ox, U.oy) > 17;
          threadThrough(U.path, part(x, y));
          return;
        }
        if (U.index >= 0 && S.tool !== 2 && S.fill[U.index] > 0) {
          U.x = x;
          U.y = y;
          U.drag = dist(x, y, U.ox, U.oy) > 17;
        }
      },
      up(x, y) {
        if (U.index == null) return;
        if (!U.drag) this.move(x, y);
        if (U.path && U.stitched) {
          const path = U.path;
          U = {};
          if (path.length > 1 && part(x, y) === path.at(-1)) {
            const next = rotateStuffing(S.fill, path);
            if (next.some((v, i) => v !== S.fill[i])) mutate(() => {
              S.fill = next;
              recheck();
            });
          }
          return;
        }
        const i = U.index,
          j = part(x, y),
          drag = U.drag,
          far = dist(x, y, U.ox, U.oy) > 17;
        U = {};
        if (drag && i !== j && j >= 0 && S.fill[j] < 4)
          mutate(() => {
            S.fill[i]--;
            S.fill[j]++;
            recheck();
          });
        else if (!drag && !far) alter(i);
      },
      step(dt) {
        if (U.timer > 0) {
          U.timer = max(0, U.timer - dt);
          return true;
        }
      },
      tip: () =>
        t(
          U.pair
            ? together()
              ? 'happy'
              : 'copair'
            : S.tool === 2 && !S.tried
              ? 'link'
            : free
              ? 'choosePet'
              : S.tried && problem()
                ? 'adjust'
                : !S.proved[0]
                  ? 'work'
                  : !S.proved[1]
                    ? 'testHug'
                    : waving() && !S.proved[2]
                      ? 'testWave'
                      : 'done',
        ),
      status: () => (U.pair ? U.pair.map(i => i + 1).join(' + ') : t('stuff') + ' ×' + stock()),
      button: () =>
        U.pair
          ? 'exit'
          : free
            ? 'done'
            : !S.proved[0]
              ? 'sit'
              : !S.proved[1]
                ? 'hug'
                : waving() && !S.proved[2]
                  ? 'wave'
                  : 'done',
      tools: () =>
        U.pair
          ? [
              [
                book.list.length === 2 ? 'swapSides' : 'againPair',
                () => changeToy(1),
              ],
              ['download', () => download()],
            ]
          : [
              [
                'stuff',
                () => {
                  S.tool = 0;
                  commit();
                },
                S.tool === 0,
              ],
              [
                'remove',
                () => {
                  S.tool = 1;
                  commit();
                },
                S.tool === 1,
              ],
              [
                'sew',
                () => {
                  S.tool = 2;
                  commit();
                },
                S.tool === 2,
              ],
            ],
      exhibit() {
        if (book.list.length < 2) return flash('pair');
        posePair(1);
      },
      go() {
        if (U.pair) {
          U = {};
          return;
        }
        if (!free) {
          let i = S.proved.slice(0, waving() ? 3 : 2).indexOf(false);
          if (i >= 0) {
            S.mode = i;
            tryPose();
            return;
          }
        }
        S.mode = 1;
        S.tried = true;
        U = {};
        finished(free || task().needs.every((v, i) => S.fill[i] === v) ? 3 : 2);
      },
      valid(s, i, blank) {
        return (
          [0, 1, 2, 3, 4].includes(s.animal) &&
          [0, 1, 2, 3, 4].includes(s.ribbon) &&
          [0, 1, 2].includes(s.tool) &&
          [0, 1, 2].includes(s.mode) &&
          Array.isArray(s.fill) &&
          s.fill.length === 4 &&
          s.fill.every(x => Number.isInteger(x) && x >= 0 && x <= 4) &&
          s.fill.reduce((a, b) => a + b) <= task(i, blank).max &&
          Array.isArray(s.thread) &&
          s.thread.length === 2 &&
          s.thread.every(x => typeof x === 'boolean') &&
          Array.isArray(s.proved) &&
          s.proved.length === 3 &&
          s.proved.every(x => typeof x === 'boolean')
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
      if (active === null && app.review?.()) {
        $('main').click();
        canvas.focus({ preventScroll: true });
        return true;
      }
      if (active === null) return false;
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
