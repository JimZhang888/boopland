/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'shadow-carousel',
    serial = 448,
    count = 24,
    story = serial === 442 || serial === 466;
  const text = {
    bounce: [
      "折返",
      "Turn",
      "往復",
      "왕복",
      "Retour",
      "Kehrt",
      "Volver",
      "Volta",
      "Quay",
      "Dön",
      "Balik",
      "折返",
      "Назад",
      "Volta",
    ],
    reverseHow: [
      "点折返（R）把当前拍设成折返点，兔子每隔 12 拍调头，月亮和云照常转。再点取消。",
      "Turn (R) makes the rabbit reverse now and every 12 beats. The moon and cloud keep moving. Tap again to cancel.",
      "往復（R）で今の拍から12拍ごとにうさぎが折り返します。月と雲はそのまま。もう一度で解除。",
      "왕복(R)을 누르면 토끼가 지금부터 12박마다 방향을 바꿔요. 달과 구름은 그대로예요. 다시 눌러 해제해요.",
      "Retour (R) fait changer le lapin de sens maintenant et tous les 12 temps. Lune et nuage continuent. Retouchez pour annuler.",
      "Kehrt (R) lässt den Hasen jetzt und alle 12 Takte umkehren. Mond und Wolke ziehen weiter. Erneut tippen zum Ausschalten.",
      "Volver (R) invierte el sentido del conejo ahora y cada 12 pulsos. La luna y la nube siguen. Pulsa otra vez para cancelar.",
      "Volta (R) inverte o coelho agora e a cada 12 batidas. A lua e a nuvem continuam. Toque de novo para cancelar.",
      "Quay (R) cho thỏ đổi hướng ngay và mỗi 12 nhịp. Trăng và mây đi tiếp. Nhấn lại để hủy.",
      "Dön (R) tavşanı şimdi ve her 12 vuruşta geri döndürür. Ay ve bulut ilerler. İptal için yeniden dokun.",
      "Balik (R) membalik arah kelinci sekarang dan tiap 12 ketukan. Bulan dan awan terus bergerak. Ketuk lagi untuk batal.",
      "點折返（R）把當前拍設成折返點，兔子每隔 12 拍調頭，月亮和雲照常轉。再點取消。",
      "«Назад» (R) разворачивает зайца сейчас и каждые 12 тактов. Луна и облако продолжают путь. Нажмите ещё раз для отмены.",
      "Volta (R) inverte il coniglio ora e ogni 12 battiti. Luna e nuvola proseguono. Tocca ancora per annullare.",
    ],
    title: [
      '一盏走马灯',
      'Paper Moon Lantern',
      '回り灯籠',
      '달빛 회전등',
      'La lanterne qui tourne',
      'Schattenlaterne',
      'Farol de sombras',
      'Lanterna de sombras',
      "Đèn kéo quân",
      "Dönen fener",
      "Lentera Berputar",
      "一盞走馬燈",
      "Вращающийся фонарь",
      "Lanterna girevole",
    ],
    desc: [
      '把剪影贴上两层纸筒，拨动灯座，让小兔在窗前追上月亮。',
      'Place silhouettes on two paper drums and turn the lantern until the rabbit catches the moon.',
      '二重の筒に切り絵を貼って灯籠を回し、窓辺でうさぎと月を会わせよう。',
      '두 겹의 원통에 그림자를 붙이고 등을 돌려 토끼가 달을 잡게 하세요.',
      'Placez les silhouettes sur deux cylindres. Faites tourner la lanterne pour que le lapin rattrape la lune.',
      'Klebe Figuren auf zwei Papierrollen. Drehe die Laterne, bis der Hase den Mond einholt.',
      'Pon siluetas en dos cilindros de papel y gira el farol hasta que el conejo alcance la luna.',
      'Ponha silhuetas em dois cilindros de papel e gire a lanterna até o coelho alcançar a lua.',
      "Dán bóng lên hai ống giấy rồi xoay chân đèn để thỏ đuổi kịp trăng bên cửa sổ.",
      "İki kâğıt silindire gölgeleri yapıştır. Feneri çevir, tavşan pencerede aya yetişsin.",
      "Tempelkan siluet pada dua tabung kertas. Putar lentera sampai kelinci menyusul bulan di jendela.",
      "把剪影貼上兩層紙筒，撥動燈座，讓小兔在窗前追上月亮。",
      "Наклейте силуэты на два бумажных цилиндра и поворачивайте фонарь, пока зайчик не догонит луну в окошке.",
      "Incolla le sagome sui due cilindri di carta e gira la lanterna finché il coniglio raggiunge la luna alla finestra.",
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
      "换一盏",
      "Next lamp",
      "次の灯り",
      "다음 등불",
      "Suivante",
      "Nächste Laterne",
      "Otro farol",
      "Outra lanterna",
      "Đổi đèn",
      "Sonraki fener",
      "Lentera lain",
      "換一盞",
      "Другой фонарь",
      "Altra lanterna",
    ],
    reviewKeys: [
      "空格或 P 定格和播放，→ 换一盏，Esc 返回。",
      "Space or P pauses and plays. Use → for the next lantern and Esc to return.",
      "スペースか P で一時停止と再生。→ で次の灯り、Esc で戻る。",
      "스페이스나 P로 멈추고 재생해요. →로 다음 등불을 보고 Esc로 돌아가요.",
      "Espace ou P pour mettre en pause et reprendre. → pour la lanterne suivante, Échap pour revenir.",
      "Leertaste oder P zum Anhalten und Abspielen. → für die nächste Laterne, Esc zum Zurückkehren.",
      "Espacio o P para pausar y seguir. → para el siguiente farol y Esc para volver.",
      "Espaço ou P para pausar e continuar. → para a próxima lanterna e Esc para voltar.",
      "Phím cách hoặc P để dừng và phát. Nhấn → để đổi đèn, Esc để trở về.",
      "Boşluk veya P ile durdur ve oynat. Sonraki fener için →, geri dönmek için Esc.",
      "Spasi atau P untuk jeda dan putar. Tekan → untuk ganti lentera, Esc untuk kembali.",
      "空格或 P 定格和播放，→ 換一盞，Esc 返回。",
      "Пробел или P ставит показ на паузу и продолжает его. → меняет фонарь, Esc возвращает к работе.",
      "Spazio o P per fermare e riprendere. → per la prossima lanterna, Esc per tornare.",
    ],
    keys: [
      "键盘 · 数字键选小画，T 换剪影，G 调转速。左右选刻度，空格贴上。上下拨时间，P 播放，Enter 完成。",
      "Keyboard · Numbers select a scene, T changes the figure and G the speed. Aim with ← → and place with Space. Scrub with ↑ ↓, play with P and finish with Enter.",
      "キーボード · 数字で場面、Tで影、Gで速さを変更。左右で目盛りを選び、スペースで貼る。上下で時間調整、Pで再生、Enterで完成。",
      "키보드 · 숫자로 장면을 고르고 T로 그림자, G로 속도를 바꿔요. 좌우로 눈금을 골라 스페이스로 붙여요. 위아래로 시간 조절, P로 재생, Enter로 완성해요.",
      "Clavier · Chiffres pour la scène, T pour la silhouette, G pour la vitesse. Visez avec ← → et collez avec Espace. Réglez le temps avec ↑ ↓, lancez avec P et terminez avec Entrée.",
      "Tastatur · Zahlen wählen die Szene, T die Figur, G das Tempo. Mit ← → ausrichten und mit der Leertaste aufkleben. Mit ↑ ↓ spulen, mit P abspielen und mit Enter abschließen.",
      "Teclado · Números para la escena, T para la silueta y G para la velocidad. Apunta con ← → y pega con Espacio. Ajusta el tiempo con ↑ ↓, reproduce con P y termina con Intro.",
      "Teclado · Números para a cena, T para a silhueta e G para a velocidade. Mire com ← → e cole com Espaço. Ajuste o tempo com ↑ ↓, reproduza com P e termine com Enter.",
      "Bàn phím · Phím số chọn cảnh, T đổi hình bóng, G đổi tốc độ. Dùng ← → để chọn vạch rồi nhấn phím cách để dán. ↑ ↓ tua thời gian, P phát, Enter hoàn tất.",
      "Klavye · Rakamlarla sahneyi, T ile silueti, G ile hızı seç. ← → ile hizala, boşlukla yapıştır. ↑ ↓ ile zamanı ayarla, P ile oynat, Enter ile bitir.",
      "Papan ketik · Angka memilih adegan, T mengganti siluet, G mengatur kecepatan. Pilih posisi dengan ← → lalu tekan Spasi untuk menempel. Atur waktu dengan ↑ ↓, putar dengan P, selesaikan dengan Enter.",
      "鍵盤 · 數字鍵選小畫，T 換剪影，G 調轉速。左右選刻度，空白鍵貼上。上下撥時間，P 播放，Enter 完成。",
      "Клавиатура · Цифры выбирают сцену, T меняет силуэт, G — скорость. Выберите деление с помощью ← → и наклейте пробелом. ↑ ↓ двигают время, P запускает показ, Enter завершает.",
      "Tastiera · I numeri scelgono la scena, T cambia sagoma e G velocità. Scegli la tacca con ← → e incolla con Spazio. Scorri il tempo con ↑ ↓, avvia con P e termina con Invio.",
    ],
    guide: [
      '上方小画是指定时刻的演出。点小画定格到那一刻，按窗号，把下排的剪影拖到对应刻度。点兔子切换月亮、云朵。',
      'The cards show scenes at given times. Tap a card to freeze that moment. Drag the cutout on the lower strip to the matching window number. Tap Rabbit to switch pieces.',
      '上の絵を押すとその瞬間に止まります。下の切り絵を窓の番号の位置へ。うさぎのボタンで月や雲に切り替えます。',
      '위 장면을 누르면 그때 멈춰요. 아래 그림을 창 번호로 끌어요. 토끼를 눌러 달과 구름으로 바꿔요.',
      'Touchez une scène pour figer cet instant. Glissez la silhouette du bas au numéro de fenêtre. Touchez Lapin pour changer de pièce.',
      'Tippe eine Szene zum Anhalten an. Ziehe die Figur unten zur Fensternummer. Mit Hase wechselst du die Figuren.',
      'Toca una escena para detenerte en ese instante. Lleva la figura inferior al número de ventana. Toca Conejo para cambiar de figura.',
      'Toque numa cena para parar naquele instante. Leve a figura ao número da janela. Toque em Coelho para trocar a figura.',
      "Mỗi hình nhỏ phía trên là một cảnh vào giờ đã định. Chạm hình để dừng ở thời điểm ấy. Kéo bóng trên dải dưới đến vạch cùng số cửa sổ. Chạm nút Thỏ để đổi sang trăng hoặc mây.",
      "Üstteki resimler belirli anları gösterir. O anda durmak için resme dokun. Alttaki silueti pencereyle aynı numaralı çizgiye sürükle. Tavşan düğmesiyle aya veya buluta geç.",
      "Gambar di atas menunjukkan adegan pada waktu tertentu. Ketuk untuk berhenti di saat itu. Seret siluet di bawah ke tanda dengan nomor jendela yang sama. Ketuk tombol Kelinci untuk beralih ke bulan atau awan.",
      "上方小畫是指定時刻的演出。點小畫定格到那一刻，按窗號，把下排的剪影拖到對應刻度。點兔子切換月亮、雲朵。",
      "Картинки вверху показывают сцену в заданный момент. Коснитесь картинки, чтобы остановить фонарь. Перетащите силуэт внизу к делению с номером окна. Кнопка «Зайчик» переключает силуэты.",
      "Le figure in alto mostrano le scene in momenti precisi. Toccane una per fermarti a quell’istante. Trascina la sagoma in basso sulla tacca col numero della finestra. Tocca il pulsante Coniglio per passare alla luna o alla nuvola.",
    ],
    extra: [
      '拖动灯座慢拨。月亮和云在外筒，兔子在内筒。改变倍速能让兔子第二圈走到不同的窗。云会挡住后面的剪影。',
      'Scrub the base slowly. Moon and cloud ride the outer drum. Rabbit rides inside. Change its speed to reach a different window next lap. Clouds hide what is behind them.',
      '台をなぞって回転。外は月と雲、内はうさぎ。速さを変えると次の周で別の窓へ。雲は奥の影を隠します。',
      '받침을 밀어 돌려요. 달과 구름은 바깥, 토끼는 안쪽이에요. 속도를 바꾸면 다음 바퀴의 창이 달라져요. 구름은 뒤를 가려요.',
      'Glissez la base. Lune et nuage sont à l’extérieur, lapin à l’intérieur. Changez sa vitesse au tour suivant. Le nuage masque les silhouettes.',
      'Ziehe den Sockel. Mond und Wolke sind außen, Hase innen. Ändere das Tempo für die nächste Runde. Wolken verdecken Figuren.',
      'Gira la base. Luna y nube van fuera, conejo dentro. Cambia su velocidad para otra vuelta. Las nubes tapan las figuras.',
      'Gire a base. Lua e nuvem ficam fora, coelho dentro. Mude a velocidade na próxima volta. Nuvens escondem figuras.',
      "Kéo chân đèn để xoay chậm. Trăng và mây ở ống ngoài, thỏ ở ống trong. Đổi tốc độ để thỏ đến ô cửa khác ở vòng sau. Mây che những hình phía sau.",
      "Fenerin tabanını sürükleyerek yavaşça çevir. Ay ve bulut dışta, tavşan içte döner. Hızı değiştirirsen tavşan ikinci turda başka pencereye gelir. Bulut arkasındaki gölgeleri örter.",
      "Seret alas untuk memutar pelan. Bulan dan awan ada di tabung luar, kelinci di tabung dalam. Ubah kecepatan agar kelinci muncul di jendela lain pada putaran kedua. Awan menutupi siluet di belakangnya.",
      "拖曳燈座慢撥。月亮和雲在外筒，兔子在內筒。改變倍速能讓兔子第二圈走到不同的窗。雲會擋住後面的剪影。",
      "Медленно поворачивайте основание. Луна и тучка на внешнем цилиндре, зайчик на внутреннем. Измените скорость, чтобы на втором круге зайчик попал в другое окно. Тучка скрывает силуэты за ней.",
      "Trascina la base per girare lentamente. Luna e nuvola sono sul cilindro esterno, il coniglio su quello interno. Cambia velocità per farlo arrivare a un’altra finestra al secondo giro. La nuvola copre le sagome dietro di sé.",
    ],
    branch: ['编灯景', 'Create', '創作', '꾸미기', 'Créer', 'Gestalten', 'Crear', 'Criar', "Tạo cảnh", "Sahne kur", "Buat adegan", "編燈景", "Своя сцена", "Crea scena"],
    rabbit: ['兔子', 'Rabbit', 'うさぎ', '토끼', 'Lapin', 'Hase', 'Conejo', 'Coelho', "Thỏ", "Tavşan", "Kelinci", "兔子", "Зайчик", "Coniglio"],
    moon: ['月亮', 'Moon', '月', '달', 'Lune', 'Mond', 'Luna', 'Lua', "Trăng", "Ay", "Bulan", "月亮", "Луна", "Luna"],
    cloud: ['云朵', 'Cloud', '雲', '구름', 'Nuage', 'Wolke', 'Nube', 'Nuvem', "Mây", "Bulut", "Awan", "雲朵", "Тучка", "Nuvola"],
    dial: [
      '点上方小画，再拖下方剪影到相同窗号。',
      'Tap a scene, then drag the lower cutout to its window number.',
      '上の絵を押し、下の切り絵を窓番号へ。',
      '위를 눌러 아래 그림을 같은 창 번호로 옮겨요.',
      'Touchez la scène, puis glissez la figure au numéro de fenêtre.',
      'Tippe die Szene an, ziehe die Figur zur Fensternummer.',
      'Toca la escena y lleva la figura al número de ventana.',
      'Toque na cena e leve a figura ao número da janela.',
      "Chạm một cảnh, kéo bóng dưới đến vạch cùng số cửa.",
      "Bir sahne seç, silueti aynı pencere numarasına sürükle.",
      "Ketuk adegan, lalu seret siluet ke nomor jendelanya.",
      "點上方小畫，再拖下方剪影到相同窗號。",
      "Выберите сцену и перетащите силуэт к номеру окна.",
      "Scegli la scena e trascina la sagoma al numero della finestra.",
    ],
    gear: [
      '试着变速，让每一幕都对上。',
      'Change speed to align all scenes.',
      '速さを変えて全ての場面を合わせよう。',
      '속도를 바꿔 모든 장면을 맞춰요.',
      'Changez la vitesse pour aligner les scènes.',
      'Ändere das Tempo für alle Szenen.',
      'Cambia la velocidad para alinear las escenas.',
      'Mude a velocidade para alinhar as cenas.',
      "Đổi tốc độ để khớp mọi cảnh.",
      "Tüm sahneleri tutturmak için hızı değiştir.",
      "Ubah kecepatan agar semua adegan cocok.",
      "試著變速，讓每一幕都對上。",
      "Измените скорость, чтобы совпали все сцены.",
      "Cambia velocità per far combaciare tutte le scene.",
    ],
    turn: [
      '拨动底座看一圈，或点播放连续看。',
      'Scrub the base or press Play to loop.',
      '台を回すか再生で繰り返そう。',
      '받침을 돌리거나 재생을 눌러요.',
      'Glissez la base ou lancez la boucle.',
      'Drehe den Sockel oder starte die Schleife.',
      'Gira la base o reproduce en bucle.',
      'Gire a base ou reproduza em laço.',
      "Kéo chân đèn để xoay, hoặc nhấn Phát để xem liên tục.",
      "Tabanı çevir veya sürekli izlemek için Oynat’a bas.",
      "Putar alas atau tekan Putar untuk memutar berulang.",
      "撥動底座看一圈，或點播放連續看。",
      "Поверните основание или запустите показ по кругу.",
      "Gira la base o premi Avvia per vedere la scena in ciclo.",
    ],
    play: ['播放', 'Play', '再生', '재생', 'Lire', 'Start', 'Ver', 'Ver', "Phát", "Oynat", "Putar", "播放", "Пуск", "Avvia"],
    pause: ['定格', 'Freeze', '停止', '정지', 'Pause', 'Stopp', 'Pausa', 'Pausa', "Dừng hình", "Durdur", "Jeda", "定格", "Стоп", "Ferma"],
    v0: ['1×', '1×', '1×', '1×', '1×', '1×', '1×', '1×', "1×", "1×", "1×", "1×", "1×", "1×"],
    v1: ['½×', '½×', '½×', '½×', '½×', '½×', '½×', '½×', "½×", "½×", "½×", "½×", "½×", "½×"],
    v2: ['1½×', '1½×', '1½×', '1½×', '1½×', '1½×', '1½×', '1½×', "1½×", "1½×", "1½×", "1½×", "1½×", "1½×"],
    v3: ['−½×', '−½×', '−½×', '−½×', '−½×', '−½×', '−½×', '−½×', "−½×", "−½×", "−½×", "−½×", "−½×", "−½×"],
    exhibit: [
      '轮播藏灯',
      'Lamp show',
      '灯りの展示',
      '등불 전시',
      'Défilé des lampes',
      'Laternenschau',
      'Pase de lámparas',
      'Mostra de luzes',
      "Xem đèn lần lượt",
      "Fener gösterisi",
      "Pertunjukan lentera",
      "輪播藏燈",
      "Показ фонарей",
      "Mostra le lanterne",
    ],
    loopTip: [
      '点灯切换下一盏。点定格留下这一幕。',
      'Tap a lamp for the next. Freeze the moment.',
      '灯りを押すと次へ。気に入った瞬間で止めよう。',
      '등을 눌러 다음 등을 봐요. 마음에 들 때 멈추세요.',
      'Touchez la lampe suivante ou figez la scène.',
      'Tippe für die nächste Lampe. Halte die Szene an.',
      'Toca para pasar de lámpara o congela la escena.',
      'Toque para passar à próxima luz ou pause a cena.',
      "Chạm đèn để đổi sang chiếc tiếp theo. Nhấn Dừng hình để giữ cảnh.",
      "Sonraki fener için dokun. Sahneyi tutmak için Durdur’a bas.",
      "Ketuk untuk ganti lentera. Tekan Jeda untuk menahan adegan.",
      "點燈切換下一盞。點定格留下這一幕。",
      "Коснитесь фонаря для смены. «Стоп» остановит показ.",
      "Tocca la lanterna per passare alla prossima. Ferma blocca la scena.",
    ],
    aligned: [
      '兔子在半格，贴纸已对齐最近整拍。',
      'Rabbit was between slots. Snapped to a full beat.',
      'うさぎが半目盛り分ずれていたため拍に合わせました。',
      '반 칸에 있던 토끼를 가까운 박자에 맞췄어요.',
      'Le lapin était à mi-chemin. Calé au temps entier.',
      'Der Hase stand dazwischen. Auf vollen Takt gesetzt.',
      'Conejo entre dos marcas. Ajustado al pulso entero.',
      'Coelho entre marcas. Ajustado à batida inteira.',
      "Thỏ ở giữa hai vạch. Đã chỉnh về nhịp tròn gần nhất.",
      "Tavşan iki çizgi arasındaydı. Tam vuruşa hizalandı.",
      "Kelinci di antara dua tanda. Kini pas di ketukan terdekat.",
      "兔子在半格，貼紙已對齊最近整拍。",
      "Зайчик был между делениями. Сдвиг до целого такта.",
      "Il coniglio era tra due tacche. Ora è sul battito intero più vicino.",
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
      wrap.replaceChildren(...tools.map((_, i) => button('', () => tools[i]?.[1]())));
    tools.forEach(([key, _, on, disabled], i) => {
      let b = wrap.children[i];
      b.textContent = t(key);
      if (key === 'bounce') {
        b.title = t('reverseHow');
        b.setAttribute('aria-pressed', String(on));
      }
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
        element('p', t('loopTip')),
        element('p', t('reviewKeys'), 'keys'),
        button(t('resume'), close, 'prime'),
      );
      return;
    }
    panel(t('help'), help);
    sheet.append(element('p', t('desc')), element('p', t('guide')));
    if (text.extra) sheet.append(element('p', t('extra')), element('p', t('reverseHow')));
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
    const gears = [2, 1, 3, -1],
      slot = x => ((x % 12) + 12) % 12;
    const windows = () => (!free && level < 3 ? [6] : [4, 6, 8]);
    const pieces = () => (free || level >= 5 ? 3 : 2);
    function script(i) {
      const speed = i < 3 ? 0 : [1, 3, 2, 0][i % 4];
      let first = i < 3 ? 6 : [4, 6, 8][i % 3],
        time = i < 3 ? 2 * i : 2 * (i % 4);
      let plan = [{ t: time, x: first, want: 3 }];
      if (i >= 3) {
        const options = [];
        for (let t = 2; t <= 16; t += 2) {
          const x = slot(first + (t * gears[speed]) / 2);
          if (![4, 6, 8].includes(x) || x === first) continue;
          const flag = slot(first + t) === x ? 3 : 1;
          options.push({ t: t + time, x, want: flag });
        }
        if (options.length) plan.push(options[i % options.length]);
        else plan.push({ t: time + 12, x: first, want: 2 });
      }
      if (i >= 5) {
        const choices = [];
        for (let t = 0; t < 24; t += 2)
          for (let x of [4, 6, 8]) {
            if (plan.some(p => p.t === t || slot(x - t + p.t) === p.x)) continue;
            choices.push({ t, x, want: 4 });
          }
        plan.push(choices[(i * 7) % choices.length]);
      }
      return { plan, speed };
    }
    const acts = () => (free ? [] : script(level).plan);
    // Fold the inner drum's timeline at opposite beats. Its phase stays continuous at 23 → 0.
    function offset(i, t) {
      if (i) return t;
      if (S.pivot != null) {
        const phase = (t - S.pivot + 24) % 24;
        t = S.pivot - Math.min(phase, 24 - phase);
      }
      return t * gears[S.gear] / 2;
    }
    const pos = (i, t) => slot(S.stickers[i] + offset(i, t));
    function retime(change) {
      mutate(() => {
        freeze();
        const x = pos(0, S.tick);
        change();
        S.stickers[0] = slot(round(x - offset(0, S.tick)));
      });
    }
    const atTime = ({ t, x, want }) => {
      const show = range(pieces(), i => (pos(i, t) === x ? 1 << i : 0)).reduce((a, b) => a + b);
      return (show & 4 ? 4 : show) === want;
    };
    const done = () => acts().filter(atTime).length;
    const tick = () => (U.play ? U.t : S.tick);
    function actor(i, x, y, s = 1, bob = 0) {
      at(
        x,
        y,
        () => {
          if (i === 0) {
            ellipse(-15, 11, 19, 14, '#edc897');
            ellipse(3, -4, 19, 18, '#fff1cf');
            at(
              -3,
              -16,
              () => {
                path('M-10 2Q-32 -20 -23 -27Q-13 -34 -4 -4Q-5 -33 4 -31Q14 -28 5 1Z', '#ffe6bd', ink, 2.1);
                line('M-17 -19L-10 -8M1 -20L1 -9', pink, 3);
              },
              bob * 0.16,
            );
            eye(9, -6, 3.2);
            ellipse(18, -1, 3, 2.6, ink, null);
            dot(6, 3, 4, '#e09d74');
            circle(-32, 10, 8, white);
            ellipse(-6, 22, 16, 5, white);
            at(3, 12, () => ellipse(7, -2, 12, 5, '#ffe4bc'), -0.4 + bob * 0.4);
            path('M-16 5L-28 -4L-26 9Z', '#d97a52');
            circle(-14, 6, 5, '#df7856');
          } else if (i === 1) {
            path('M-6 -30C-55 -14 -23 43 9 19Q29 11 24 -9C8 13 -21 -2 -6 -30', '#f6bd49', '#a66b39', 2.6);
            shine(6, -15, 0.78, '#fff1ac');
            shine(20, -23, 0.38, white);
          } else {
            path(
              'M-35 15Q-51 2 -29 -12Q-19 -32 4 -28Q23 -30 25 -10C50 -14 56 16 35 19Q-3 28 -35 15',
              '#aecaca',
              '#537a79',
              2.6,
            );
            line('M-32 4Q-25 12 -7 5M5 -7Q14 -13 19 -2', white, 2.1);
          }
        },
        0,
        s,
      );
    }
    const sceneX = (i, m) => 240 + (i - (m - 1) / 2) * 145;
    const place = q => 240 + (q - 6) * 64;
    function sceneCard(a, j) {
      at(sceneX(j, acts().length), 39, () => {
        const ok = atTime(a),
          on = abs(tick() - a.t) < 0.46;
        box(-66, -33, 132, 66, 14, ok ? '#edf3d9' : white, on ? green : '#b99974', on ? 3 : 1.6);
        fitText(-40, -11, windows().indexOf(a.x) + 1, 19, 36, ink);
        label(-40, 13, '◷' + a.t, 15, '#956139');
        for (let i of [1, 0, 2])
          if (a.want & (1 << i)) actor(i, 18 + (i === 1 ? 16 : i === 0 ? -5 : 0), i === 1 ? -7 : 7, 0.5);
        if (ok) mark(52, -22, true, 11);
      });
    }
    function drawLamp(t) {
      const w = windows(),
        c = hues()[0];
      shadow(240, 340, 160, 13);
      for (let x of [62, 418]) {
        line('M' + x + ' 147V325', '#9c6740', 3);
        at(x, 315, () => {
          circle(0, 1, 8, gold);
          for (let i = -2; i <= 2; i++) line('M0 9L' + 6 * i + ' 37', '#ad5835', 4);
        });
      }
      path(
        'M56 132Q40 188 56 287Q237 326 422 287Q444 192 422 132Q237 102 56 132Z',
        mix(39, 100, 439, 240, '#d69354', '#bc7144'),
        ink,
        3,
      );
      path(
        'M60 143Q237 121 419 143L415 276Q239 308 64 276Z',
        mix(112, 113, 222, 280, '#ebb86d', '#f8d993'),
        ink,
      );
      for (let j = 0; j < 18; j++) line('M' + (66 + j * 20) + ' 146v124', '#9f744638', 2);
      for (let [j, q] of w.entries()) {
        const x = place(q),
          y = 210 + (q === 6 ? 4 : 0),
          width = w.length === 1 ? 205 : 108;
        at(
          x,
          y,
          () => {
            let mask = box(
              -width / 2,
              -66,
              width,
              133,
              47,
              mix(-30, -64, 34, 65, '#ffefba', '#ffcf7c'),
              '#8a5333',
              5,
            );
            C.save();
            C.clip(mask);
            for (let i of [1, 0, 2]) {
              if (i >= pieces()) continue;
              let delta = slot(pos(i, t) - q + 6) - 6;
              if (abs(delta) > 2.5) continue;
              const covered = i !== 2 && pieces() === 3 && abs(slot(pos(i, t) - pos(2, t) + 6) - 6) < 0.5;
              if (covered) continue;
              actor(
                i,
                delta * 64 + (i === 0 ? -8 : i === 1 ? 16 : 0),
                i === 0 ? 23 + sin(t * pi) * 3 : i === 1 ? -26 : 1,
                w.length === 1 ? 1.18 : 0.91,
                sin(t * 3),
              );
            }
            C.restore();
            box(-width / 2 + 5, -61, width - 10, 123, 43, null, '#fff4c5b0', 2);
            if (!paintOnly) badge(0, 67, j + 1, '#865436');
            if (
              abs(pos(0, t) - q) < 0.35 &&
              abs(pos(1, t) - q) < 0.35 &&
              ((!free && level < 5) || abs(pos(2, t) - q) > 0.65)
            ) {
              shine(-width * 0.26, -33, 0.8);
              shine(width * 0.33, 17, 0.56);
            }
          },
          0.036 * (q - 6),
        );
      }
      if (w.length === 1)
        for (let i of [-1, 1])
          at(240 + i * 143, 214, () => {
            flower(0, 0, 1.05, '#c9794f');
            shine(0, 39);
            shine(0, -39);
          });
      path('M35 139Q135 77 241 91Q355 78 445 139Q254 113 35 139', mix(0, 91, 0, 128, '#955735', c), ink, 3);
      line('M48 137Q243 108 431 136', '#f9d380', 3);
      box(196, 84, 88, 15, 7, '#b37b4e');
      path('M58 282Q237 309 422 282L440 307Q242 342 40 307Z', '#a86240', ink, 2.6);
      line('M54 301Q240 330 427 301', '#f7cb81', 3);
      if (!paintOnly)
        for (let j = 0; j < 24; j++)
          at(66 + (348 * j) / 23, 322, () => line('M0 0v' + (j % 4 === 0 ? 13 : 7), ink, 2));
      if (!paintOnly) {
        let x = 66 + (348 * min(23, t)) / 23;
        if (S.pivot != null) {
          for (const beat of [S.pivot, (S.pivot + 12) % 24]) {
            const stop = 66 + (348 * beat) / 23;
            line('M' + stop + ' 316v22', red, 4);
            label(stop, 307, '↶', 23, white);
          }
        }
        circle(x, 333, 11, gold, ink);
        label(240, 358, '◷ ' + Math.floor(t) + ' / 23', 16);
      }
    }
    function alignRabbit() {
      if (!S.selected && S.tick % 2 && abs(gears[S.gear]) % 2 === 1) {
        S.tick = S.tick === 23 ? 22 : S.tick + 1;
        U.sel = acts().findIndex(a => a.t === S.tick);
        flash('aligned', 1600);
      }
    }
    function placeSticker(x) {
      const v = clamp(round((x - 42) / 36), 0, 11);
      S.stickers[S.selected] = slot(round(v - offset(S.selected, S.tick)));
    }
    function seek(x) {
      S.tick = round(clamp(((x - 66) / 348) * 23, 0, 23));
      U.sel = acts().findIndex(a => a.t === S.tick);
    }
    function programme(i) {
      const item = book.list[i],
        before = [S, level, free, paletteIndex, paintOnly];
      S = item.S;
      level = item.level;
      free = item.free;
      paletteIndex = item.paletteIndex;
      paintOnly = true;
      at(-15, 7, () => drawLamp(U.t), 0, 1.06);
      [S, level, free, paletteIndex, paintOnly] = before;
      for (let j = 0; j < book.list.length; j++)
        dot(240 + (j - (book.list.length - 1) * 0.5) * 28, 414, i === j ? 7 : 4, i === j ? red : '#c6ac7f');
    }
    function forward() {
      U.show = (U.show + 1) % book.list.length;
      U.t = book.list[U.show].S.tick;
      U.elapsed = 0;
      request();
      refresh();
    }
    function freeze() {
      if (U.play) S.tick = round(U.t) % 24;
      U.play = false;
    }
    let notch = 0;
    return {
      init: () => ({
        gear: 0,
        selected: 0,
        tick: free ? 0 : acts()[0].t,
        stickers: free ? [5, 7, 1] : level === 0 ? [2, 6, 9] : [1, 10, 3],
      }),
      key(k) {
        const i = Number(k) - 1;
        if (U.show != null) {
          if (k === 'p' || k === ' ') useTool(0);
          else if (k === 'arrowright') useTool(1);
          else return false;
        } else if (k === 'arrowleft' || k === 'arrowright') {
          freeze();
          notch = (notch + (k === 'arrowright' ? 1 : 11)) % 12;
          refresh();
        } else if (k === 'arrowup' || k === 'arrowdown') {
          freeze();
          const tick = (S.tick + (k === 'arrowup' ? 1 : 23)) % 24;
          playAt(66 + (348 * tick) / 23, 330);
        } else if (k === ' ') playAt(42 + notch * 36, 417);
        else if (!free && i >= 0 && i < acts().length) playAt(sceneX(i, acts().length), 39);
        else if (k === 't') useTool(0);
        else if (k === 'g') useTool(1);
        else if (k === 'p') useTool(2);
        else if (k === 'r') useTool(3);
        else return false;
        return true;
      },
      keyArt() {
        if (U.show != null) return;
        if (!free) acts().forEach((a, i) => keyMark(sceneX(i, acts().length) - 51, 68, i + 1, a.t === tick()));
        const x = 42 + 36 * notch;
        circle(x, 415, 20, null, '#fff9e6', 6);
        circle(x, 415, 20, null, ink, 3);
        line('M' + (x - 6) + ' 444l6 -5l6 5', ink, 3);
      },
      draw() {
        if (U.show != null && !paintOnly) return programme(U.show);
        if (!paintOnly) acts().forEach(sceneCard);
        const t = tick();
        at(0, paintOnly ? 10 : 0, () => drawLamp(t));
        if (paintOnly) return;
        box(20, 379, 440, 70, 15, white, '#bb996c');
        for (let j = 0; j < 12; j++) {
          const x = 42 + j * 36,
            q = windows().indexOf(j);
          if (q >= 0) {
            circle(x, 414, 16, '#eee0c8', '#c1915f', 1.5);
            label(x, 414, q + 1, 19, ink);
          } else dot(x, 414, 3, '#c9ac84');
        }
        actor(S.selected, 42 + 36 * pos(S.selected, t), 417, 0.71);
      },
      down(x, y) {
        if (U.show != null) return forward();
        freeze();
        if (!free && y < 83) {
          const j = acts().findIndex((a, i) => abs(sceneX(i, acts().length) - x) < 70);
          if (j >= 0) {
            U.sel = j;
            S.tick = acts()[j].t;
            const a = acts()[j];
            S.selected = a.want === 4 ? 2 : a.want === 2 ? 1 : a.want === 3 && pos(0, S.tick) === a.x ? 1 : 0;
          }
          return;
        }
        if (y > 367) {
          remember();
          alignRabbit();
          U.drag = true;
          placeSticker(x);
        } else {
          remember();
          U.seek = true;
          seek(x);
        }
      },
      move(x, y) {
        if (U.drag) placeSticker(x);
        else if (U.seek) seek(x);
      },
      up(x, y) {
        this.move(x, y);
        U.drag = U.seek = false;
      },
      step(dt) {
        if (!U.play) return false;
        if (U.show != null && (U.elapsed += dt) > 12720) forward();
        U.t = (U.t + dt / 530) % 24;
        return true;
      },
      review: () => U.show != null,
      exhibit() {
        U = { show: 0, t: book.list[0].S.tick, play: true, elapsed: 0 };
      },
      tools: () =>
        U.show != null
          ? [
              [
                U.play ? 'pause' : 'play',
                () => {
                  U.play = !U.play;
                  refresh();
                  request();
                },
                U.play,
              ],
              ['nextWork', forward],
            ]
          : [
              [
                ['rabbit', 'moon', 'cloud'][S.selected],
                () => {
                  freeze();
                  S.selected = (S.selected + 1) % pieces();
                  commit();
                },
              ],
              [
                'v' + S.gear,
                () => retime(() => { S.gear = (S.gear + 1) % 4; }),
              ],
              [
                U.play ? 'pause' : 'play',
                () => {
                  if (U.play) freeze();
                  else {
                    U.play = true;
                    U.t = S.tick;
                  }
                  commit();
                },
                U.play,
              ],
              [
                'bounce',
                () => retime(() => { S.pivot = S.pivot == null ? S.tick : null; }),
                S.pivot != null,
              ],
            ],
      button: () => (U.show != null ? 'exit' : 'done'),
      tip: () =>
        U.show != null
          ? t('loopTip')
          : t(free || done() === acts().length ? 'turn' : done() && level > 2 ? 'gear' : 'dial'),
      status: () =>
        U.show != null ? U.show + 1 + ' / ' + book.list.length : free ? '' : done() + ' / ' + acts().length,
      go() {
        if (U.show != null) {
          U = {};
          return;
        }
        freeze();
        const n = done();
        if (!free && n !== acts().length) {
          let j = acts().findIndex(a => !atTime(a));
          S.tick = acts()[j].t;
          U.sel = j;
          commit();
          return flash(n && level > 2 ? 'gear' : 'dial');
        }
        if (!free) S.tick = acts()[0].t;
        finished(3);
      },
      valid(s, i, blank) {
        return (
          [0, 1, 2, 3].includes(s.gear) &&
          (s.pivot == null || (Number.isInteger(s.pivot) && s.pivot >= 0 && s.pivot < 24)) &&
          Number.isInteger(s.selected) &&
          s.selected >= 0 &&
          s.selected < (blank || i >= 5 ? 3 : 2) &&
          Number.isInteger(s.tick) &&
          s.tick >= 0 &&
          s.tick < 24 &&
          Array.isArray(s.stickers) &&
          s.stickers.length === 3 &&
          s.stickers.every(x => Number.isInteger(x) && x >= 0 && x < 12)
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
