/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'gilded-flowers',
    serial = 433,
    count = 36,
    story = serial === 435;
  const extraCount = 18;
  const text = {
    pivot: [
      "拼转",
      "Turn 2×2",
      "4枚回転",
      "4칸 회전",
      "Bloc 2×2",
      "2×2 drehen",
      "Gira 2×2",
      "Girar 2×2",
      "Xoay 2×2",
      "2×2 çevir",
      "Putar 2×2",
      "拼轉",
      "Блок 2×2",
      "Ruota 2×2",
    ],
    spin: [
      "按住圆箭头预览四片同转，松手落下。",
      "Hold a curved arrow to preview a 2×2 turn. Release to set.",
      "丸い矢印を押すと4枚の回転を試せます。離して決定。",
      "원형 화살표를 눌러 네 조각의 회전을 보고 놓아 확정해요.",
      "Maintenez une flèche pour voir tourner le bloc. Relâchez pour valider.",
      "Pfeil halten für die 2×2-Vorschau. Zum Drehen loslassen.",
      "Mantén la flecha para ver el giro de cuatro piezas. Suelta para fijar.",
      "Segure a seta para ver o giro das quatro peças. Solte para aplicar.",
      "Giữ mũi tên để xem trước khi xoay 4 mảnh. Thả để đặt.",
      "Dört parçanın dönüşünü görmek için oka basılı tut, bırakınca yerleşir.",
      "Tahan panah untuk melihat putaran empat keping. Lepas untuk memasang.",
      "按住圓箭頭預覽四片同轉，鬆手落下。",
      "Удерживайте стрелку для просмотра поворота 2×2. Отпустите для хода.",
      "Tieni premuta una freccia per vedere il giro di quattro pezzi. Rilascia per fissarli.",
    ],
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
      '碎瓷开花',
      'Blossoms in Gold',
      '金継ぎの花',
      '금빛 도자기 꽃',
      'Les fleurs d’or',
      'Goldblüten',
      'Flores de oro',
      'Flores de ouro',
      "Hoa từ mảnh sứ",
      "Porselen çiçekler",
      "Bunga Pecahan Porselen",
      "碎瓷開花",
      "Цветы из осколков",
      "Fiori di porcellana",
    ],
    desc: [
      '转动或交换瓷片，让金线从碗底通向花苞，沿着旧裂纹开出一树花。',
      'Turn or swap porcelain pieces to carry gold from the base of a bowl to its waiting buds.',
      '陶片を回したり交換したりして、器の底からつぼみまで金の道をつなごう。',
      '도자기 조각을 돌리거나 바꿔 그릇 밑에서 꽃봉오리까지 금빛 길을 이어요.',
      'Tournez et échangez les tessons pour relier le fond du bol aux boutons de fleurs.',
      'Drehe und tausche Scherben, um Gold vom Schalenboden bis zu den Knospen zu leiten.',
      'Gira o intercambia piezas para que el oro fluya del fondo del cuenco a los capullos.',
      'Gire ou troque cacos para levar o ouro do fundo da tigela até os botões de flores.',
      "Xoay hoặc đổi chỗ các mảnh sứ để dẫn dòng vàng từ đáy bát tới nụ hoa. Hoa sẽ nở dọc theo những vết nứt cũ.",
      "Porselen parçalarını döndür veya yerlerini değiştir. Altını kâsenin dibinden tomurcuklara ulaştır, eski çatlaklar boyunca çiçekler açsın.",
      "Putar atau tukar pecahan porselen untuk mengalirkan emas dari dasar mangkuk ke kuncup. Bunga pun mekar di sepanjang retakan lama.",
      "轉動或交換瓷片，讓金線從碗底通向花苞，沿著舊裂紋開出一樹花。",
      "Поворачивайте осколки фарфора или меняйте их местами. Проведите золото от дна чаши к бутонам, чтобы вдоль трещин распустились цветы.",
      "Ruota o scambia i pezzi di porcellana. Porta il filo d’oro dal fondo della ciotola ai boccioli per far fiorire le vecchie crepe.",
    ],
    keys: [
      "方向键选瓷片，空格旋转。在两片上各按一次 X 可交换，H 提示，C 换色。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Choose a tile with arrows. Space rotates it. Press X on two tiles to swap them. H gives a hint, C changes color. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "矢印で陶片を選び、スペースで回転。2枚に順番にXで交換。Hでヒント、Cで色替え。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "방향키로 조각을 고르고 스페이스로 돌려요. 두 조각에 차례로 X를 눌러 바꿔요. H는 힌트, C는 색이에요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Flèches pour choisir un morceau, Espace pour le tourner. Appuyez sur X sur deux morceaux pour les échanger. H donne un indice et C change la couleur. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Pfeile wählen eine Scherbe, Leertaste dreht sie. Drücke X auf zwei Scherben, um sie zu tauschen. H gibt einen Tipp, C wechselt die Farbe. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Elige una pieza con las flechas y gírala con Espacio. Pulsa X en dos piezas para intercambiarlas. H da una pista y C cambia el color. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Use as setas para escolher um caco e Espaço para girar. Pressione X em dois cacos para trocá-los. H dá uma dica e C muda a cor. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Dùng phím mũi tên để chọn mảnh và phím cách để xoay. Nhấn X lần lượt trên hai mảnh để đổi chỗ. H xem gợi ý, C đổi màu. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "Oklarla parça seç, boşluk tuşuyla döndür. İki parçanın yerini değiştirmek için her birinde X’e bas. H ipucu verir, C rengi değiştirir. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Pilih pecahan dengan panah, putar dengan Spasi. Tekan X pada dua pecahan untuk menukarnya. H untuk petunjuk, C untuk warna. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "方向鍵選瓷片，空白鍵旋轉。在兩片上各按一次 X 可交換，H 提示，C 換色。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Выберите осколок стрелками и поворачивайте пробелом. Нажмите X на двух осколках, чтобы поменять их местами. H даёт подсказку, C меняет цвет. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Scegli un pezzo con le frecce e ruotalo con la barra spaziatrice. Premi X su due pezzi per scambiarli. H dà un indizio, C cambia colore. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    guide: [
      '点一块转四分之一圈，拖到另一块上交换。蓝绿色裂纹接到了碗底的金滴。连到花苞后点「点金」，花越多星星越多。',
      'Tap to turn a piece a quarter turn. Drag to swap. Teal cracks lead to the gold drop. Gild them when they reach buds. More blooms earn more stars.',
      'タップで90度回転、ドラッグで交換。青緑の線は下の金のしずくにつながっています。つぼみまで届いたら金を流しましょう。',
      '누르면 90도 회전하고 끌면 교환해요. 청록색 선은 아래 금방울과 연결돼요. 꽃봉오리에 닿으면 금을 흘리세요.',
      'Touchez pour tourner, glissez pour échanger. Les traits verts rejoignent la goutte du bas. Dorez dès qu’ils touchent un bouton.',
      'Tippen dreht um 90°, Ziehen tauscht. Türkise Risse führen zum Goldtropfen. Vergolde sie, sobald sie Knospen erreichen.',
      'Toca para girar 90°, arrastra para cambiar. Las grietas verdes llegan al oro. Dora cuando lleguen a los capullos.',
      'Toque para girar 90°, arraste para trocar. As fendas verdes chegam à gota de ouro. Doure ao chegar aos botões.',
      "Chạm để xoay một phần tư vòng, kéo lên mảnh khác để đổi chỗ. Các vết nứt xanh đã nối với giọt vàng dưới đáy bát. Khi nối tới nụ, nhấn Mạ vàng. Càng nhiều hoa nở, càng được nhiều sao.",
      "Dokununca parça çeyrek tur döner. Yer değiştirmek için başka bir parçaya sürükle. Turkuaz çatlaklar alttaki altın damlasına bağlıdır. Tomurcuklara ulaşınca Yaldızla’ya dokun. Daha çok çiçek, daha çok yıldız demek.",
      "Ketuk pecahan untuk memutarnya seperempat putaran. Seret ke pecahan lain untuk menukar posisi. Retakan hijau kebiruan terhubung ke tetes emas di dasar mangkuk. Saat mencapai kuncup, ketuk Sepuh. Makin banyak bunga, makin banyak bintang.",
      "點一塊轉四分之一圈，拖到另一塊上交換。藍綠色裂紋接到了碗底的金滴。連到花苞後點「點金」，花越多星星越多。",
      "Коснитесь осколка, чтобы повернуть его на четверть оборота, или перетащите на другой для обмена. Бирюзовые трещины связаны с каплей золота внизу. Доведите их до бутонов и нажмите «Позолотить». Чем больше цветов, тем больше звёзд.",
      "Tocca un pezzo per ruotarlo di un quarto di giro o trascinalo su un altro per scambiarli. Le crepe turchesi sono collegate alla goccia d’oro sul fondo. Raggiungi i boccioli e premi Dora. Più fiori sbocciano, più stelle ottieni.",
    ],
    extra: [
      '每块连通的瓷片耗一份金。后半程限量，断开多余的分枝。提示会复原一块参考拼法。',
      'Each connected piece costs one drop. Prune unwanted branches in later bowls. A hint restores one piece of a possible solution.',
      'つながった陶片1枚につき金1滴。後半は余分な枝を外そう。ヒントで見本の1枚を戻せます。',
      '연결한 한 조각에 금 한 방울. 후반에는 곁가지를 줄이세요. 힌트는 한 조각을 복원해요.',
      'Une goutte par tesson relié. Retirez les branches en trop. Un indice replace un tesson.',
      'Ein Tropfen pro Scherbe. Trenne später überzählige Äste ab. Ein Tipp setzt eine Scherbe richtig.',
      'Cada pieza conectada gasta una gota. Recorta ramas sobrantes. Una pista coloca una pieza.',
      'Cada peça ligada gasta uma gota. Corte ramos extras. A dica coloca uma peça.',
      "Mỗi mảnh được nối tiêu tốn một phần vàng. Ở các màn sau vàng có hạn, hãy ngắt các nhánh thừa. Mỗi gợi ý đặt lại một mảnh theo lời giải mẫu.",
      "Bağlı her parça bir ölçü altın harcar. İleride altın sınırlı, gereksiz dalları ayır. İpucu bir parçayı örnek çözümdeki yerine getirir.",
      "Tiap pecahan yang terhubung memakai satu bagian emas. Di level lanjut jumlahnya terbatas, jadi putuskan cabang yang tak perlu. Petunjuk menempatkan satu pecahan sesuai contoh solusi.",
      "每塊連通的瓷片耗一份金。後半程限量，斷開多餘的分枝。提示會復原一塊參考拼法。",
      "На каждый подключённый осколок уходит порция золота. На поздних уровнях запас ограничен, поэтому отсоединяйте лишние ветви. Подсказка ставит один осколок на место по образцу.",
      "Ogni pezzo collegato consuma una dose d’oro. Nei livelli avanzati la scorta è limitata, quindi scollega i rami superflui. Un indizio sistema un pezzo secondo una soluzione possibile.",
    ],
    turn: [
      '点瓷片旋转，拖动交换。让绿线从下往上接到花苞。',
      'Tap to turn, drag to swap. Link the bottom drop to a bud.',
      'タップで回転、ドラッグで交換。下のしずくとつぼみをつなごう。',
      '눌러 돌리고 끌어 바꿔요. 아래 금방울을 꽃에 이어요.',
      'Touchez pour tourner, glissez pour échanger. Reliez goutte et boutons.',
      'Tippen dreht, Ziehen tauscht. Verbinde Tropfen und Knospen.',
      'Toca para girar y arrastra para cambiar. Une la gota y los capullos.',
      'Toque para girar e arraste para trocar. Ligue a gota e os botões.',
      "Chạm để xoay, kéo để đổi chỗ. Nối đường xanh từ dưới lên nụ hoa.",
      "Döndürmek için dokun, takas için sürükle. Yeşil yolu alttan tomurcuklara bağla.",
      "Ketuk untuk memutar, seret untuk menukar. Sambungkan garis hijau dari bawah ke kuncup.",
      "點瓷片旋轉，拖曳交換。讓綠線從下往上接到花苞。",
      "Касание поворачивает, перетаскивание меняет местами. Соедините зелёную линию с бутонами.",
      "Tocca per ruotare, trascina per scambiare. Collega la linea verde in basso ai boccioli.",
    ],
    gild: ['点金', 'Gild', '金を流す', '금 잇기', 'Dorer', 'Vergolden', 'Dorar', 'Dourar', "Mạ vàng", "Yaldızla", "Sepuh", "點金", "Позолотить", "Dora"],
    ready: [
      '点金让花开放。还能拼出更多花吗？',
      'Gild to bloom. Can you reach every bud?',
      '金を流そう。全部咲かせられるかな？',
      '금을 흘리세요. 모두 피울 수 있나요?',
      'Dorez pour fleurir. Tous les boutons sont reliés ?',
      'Vergolde die Risse. Erreichst du jede Knospe?',
      'Dora para florecer. ¿Puedes llegar a todos?',
      'Doure para florescer. Consegue alcançar todos?',
      "Nhấn Mạ vàng để hoa nở. Bạn nối thêm được nụ nào không?",
      "Çiçekleri açtırmak için yaldızla. Bir tomurcuğa daha ulaşabilir misin?",
      "Sepuh agar bunga mekar. Bisakah kamu menyambung satu kuncup lagi?",
      "點金讓花開放。還能拼出更多花嗎？",
      "Позолотите трещины, чтобы цветы раскрылись. Удастся подключить ещё бутон?",
      "Premi Dora per far sbocciare i fiori. Riesci a raggiungere un altro bocciolo?",
    ],
    short: [
      '金粉不够，断开多余分枝再点金。',
      'Too little gold. Disconnect spare branches.',
      '金が足りません。余分な枝を外そう。',
      '금이 모자라요. 곁가지를 끊으세요.',
      'Il manque de l’or. Retirez les branches en trop.',
      'Zu wenig Gold. Trenne überzählige Äste ab.',
      'Falta oro. Desconecta las ramas sobrantes.',
      'Falta ouro. Desligue os ramos extras.',
      "Không đủ vàng. Ngắt bớt nhánh thừa rồi mạ lại.",
      "Altın yetmiyor. Fazla dalları ayırıp yeniden yaldızla.",
      "Emasnya kurang. Putuskan cabang yang berlebih, lalu sepuh lagi.",
      "金粉不夠，斷開多餘分枝再點金。",
      "Золота мало. Отсоедините лишние ветви и попробуйте снова.",
      "L’oro non basta. Scollega i rami superflui e riprova.",
    ],
    little: [
      '再连一朵花，燕子就回来了。',
      'One more bloom will bring a swallow home.',
      'もう一輪でツバメが戻ります。',
      '한 송이 더 피우면 제비가 돌아와요.',
      'Encore une fleur pour le retour des hirondelles.',
      'Noch eine Blüte lockt eine Schwalbe an.',
      'Otra flor atraerá a una golondrina.',
      'Mais uma flor atrairá uma andorinha.',
      "Nối thêm một nụ để chim én quay về.",
      "Bir çiçek daha açtırırsan kırlangıç geri gelir.",
      "Sambungkan satu bunga lagi agar walet kembali.",
      "再連一朵花，燕子就回來了。",
      "Соедините ещё один бутон, чтобы вернулась ласточка.",
      "Collega un altro fiore per far tornare la rondine.",
    ],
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
    branch: ['双色釉', 'Two glazes', '双色釉', '두 유약', 'Émaux', 'Glasur', 'Esmaltes', 'Esmaltes', "Men hai màu", "İki renkli sır", "Dua glasir", "雙色釉", "Два цвета", "Due smalti"],
    rules: [
      '分开两滴釉。金线穿过圆珠，蓝线穿过方珠，分别连向上方同色花苞。少用瓷片可得三星。提示会保留尽可能多的现有走法。',
      'Route gold through the round bead and blue through the square. Reach the matching buds without mixing. Use fewer tiles for three stars. Hints adapt to your layout.',
      '金は丸い玉、青は四角い玉を通り、同じ色のつぼみへ。混ぜずに短くつなごう。ヒントは今の形に合わせます。',
      '금색은 원, 파란색은 사각 구슬을 지나 같은 색 꽃에 이어요. 섞지 않고 짧게 이으면 별 셋. 힌트가 배치에 맞춰져요.',
      'Or par la perle ronde, bleu par la carrée. Rejoignez les boutons de même couleur sans mélange. Un trajet court vaut trois étoiles. Indice adaptatif.',
      'Gold durch die runde Perle, Blau durch die eckige zur passenden Knospe. Trenne beide. Kurze Wege geben drei Sterne. Tipps passen sich an.',
      'Oro por la cuenta redonda, azul por la cuadrada. Llega a las flores sin mezclar. Menos piezas dan tres estrellas. La pista sigue tu trazado.',
      'Ouro pela conta redonda, azul pela quadrada até os botões, sem misturar. Menos peças dão três estrelas. A dica segue sua montagem.',
      "Tách riêng hai dòng men. Dẫn màu vàng qua hạt tròn, màu xanh qua hạt vuông rồi đến nụ cùng màu. Dùng ít mảnh để đạt ba sao. Gợi ý sẽ giữ lại phần lớn đường bạn đã nối.",
      "İki sır birbirine karışmasın. Altın yolu yuvarlak boncuktan, mavi yolu kare boncuktan geçirip kendi rengindeki tomurcuğa bağla. Üç yıldız için az parça kullan. İpucu mümkün olduğunca çok parçayı yerinde bırakır.",
      "Pisahkan kedua aliran glasir. Lewatkan emas melalui manik bulat dan biru melalui manik persegi, lalu hubungkan ke kuncup sewarna. Gunakan sedikit pecahan untuk tiga bintang. Petunjuk mempertahankan sebanyak mungkin jalurmu.",
      "分開兩滴釉。金線穿過圓珠，藍線穿過方珠，分別連向上方同色花苞。少用瓷片可得三星。提示會保留儘可能多的現有走法。",
      "Не смешивайте две глазури. Проведите золотую линию через круглую бусину, а синюю через квадратную. Доведите каждую до бутона своего цвета. Для трёх звёзд используйте меньше осколков. Подсказка постарается сохранить ваш путь.",
      "Tieni separati i due smalti. Porta l’oro attraverso la perla rotonda e il blu attraverso quella quadrata, fino ai boccioli dello stesso colore. Usa pochi pezzi per tre stelle. L’indizio conserva il più possibile del tuo percorso.",
    ],
    twin: [
      '金线穿圆珠，蓝线穿方珠，接上同色花。',
      'Gold via circle, blue via square. Match both buds.',
      '金は丸、青は四角を通って花へ。',
      '금색은 원, 파랑은 네모를 지나 꽃으로.',
      'Or par le rond, bleu par le carré. Reliez les fleurs.',
      'Gold durch den Kreis, Blau durchs Quadrat zur Blüte.',
      'Oro por el círculo, azul por el cuadrado hasta la flor.',
      'Ouro no círculo, azul no quadrado até a flor.',
      "Vàng qua hạt tròn, xanh qua hạt vuông. Nối tới nụ cùng màu.",
      "Altın yuvarlak, mavi kare boncuktan geçsin. Tomurcukla renkleri eşleştir.",
      "Emas lewat bulatan, biru lewat persegi. Sambungkan ke kuncup sewarna.",
      "金線穿圓珠，藍線穿方珠，接上同色花。",
      "Золото через круг, синий через квадрат. Доведите линии до бутонов того же цвета.",
      "Oro nel cerchio, blu nel quadrato. Raggiungi i boccioli dello stesso colore.",
    ],
    mixed: [
      '两种釉混在一起了，转开红色裂缝。',
      'Glazes mixed. Turn a red crack away.',
      '色が混じっています。赤い線を回そう。',
      '색이 섞였어요. 빨간 금을 돌리세요.',
      'Émaux mélangés. Tournez les traits rouges.',
      'Glasur vermischt. Drehe rote Risse weg.',
      'Se mezclaron. Gira una grieta roja.',
      'Misturou. Gire uma fenda vermelha.',
      "Hai màu men bị hòa lẫn. Xoay chỗ nứt màu đỏ để tách ra.",
      "İki sır karıştı. Kırmızı çatlakları döndürerek ayır.",
      "Kedua glasir bercampur. Putar retakan merah untuk memisahkannya.",
      "兩種釉混在一起了，轉開紅色裂縫。",
      "Глазури смешались. Поверните красные трещины, чтобы разделить их.",
      "Gli smalti si sono mescolati. Ruota le crepe rosse per separarli.",
    ],
    shorter: [
      '两朵都开了。用更短的路争三星。',
      'Both bloomed. Try a shorter route for three stars.',
      '両方咲きました。短い道で星3つに。',
      '둘 다 피었어요. 더 짧게 이으면 별 셋.',
      'Deux fleurs ! Visez plus court pour trois étoiles.',
      'Beide blühen. Kürzere Wege bringen drei Sterne.',
      'Ambas florecieron. Usa menos piezas para tres estrellas.',
      'As duas floresceram. Use menos peças para três estrelas.',
      "Cả hai hoa đã nở. Rút ngắn đường để đạt ba sao.",
      "İki çiçek de açtı. Üç yıldız için yolu kısalt.",
      "Kedua bunga mekar. Persingkat jalur untuk tiga bintang.",
      "兩朵都開了。用更短的路爭三星。",
      "Оба цветка раскрылись. Сократите путь для трёх звёзд.",
      "Entrambi i fiori sono sbocciati. Accorcia il percorso per tre stelle.",
    ],
    refine: [
      '两色已通。点金开花，或点提示缩短路线争三星。',
      'Both paths work. Gild now, or use Hint for a shorter three-star route.',
      '両方つながりました。金を流すか、ヒントで道を縮めて星3つを目指そう。',
      '두 길이 이어졌어요. 금칠하거나 힌트로 길을 줄여 별 셋에 도전해요.',
      'Deux chemins reliés. Dorez ou demandez un indice pour viser trois étoiles.',
      'Beide Wege sind frei. Vergolde oder nutze den Tipp für drei Sterne.',
      'Ya conectaste los dos. Dora o pide una pista para acortar la ruta.',
      'As duas cores chegaram. Doure ou peça uma dica para encurtar o caminho.',
      'Đã nối hai màu. Mạ vàng hoặc xem gợi ý để rút ngắn đường, lấy ba sao.',
      'İki yol da hazır. Yaldızla veya ipucuyla yolu kısaltıp üç yıldız al.',
      'Kedua jalur tersambung. Sepuh atau pakai petunjuk untuk rute tiga bintang.',
      '兩色已通。點金開花，或點提示縮短路線爭三星。',
      'Оба пути готовы. Позолотите или сократите путь по подсказке для трёх звёзд.',
      'Percorsi uniti. Dora o usa un indizio per accorciarli e avere tre stelle.',
    ],
    twoReady: [
      '两色都接通了，点金让花开。',
      'Both glazes connected. Gild to bloom.',
      '両方接続。金を流そう。',
      '두 색이 이어졌어요. 금을 흘리세요.',
      'Émaux reliés. Dorez !',
      'Beide verbunden. Vergolde!',
      'Ambos unidos. ¡Dora!',
      'Cores ligadas. Doure!',
      "Hai màu đã nối xong. Nhấn Mạ vàng để hoa nở.",
      "İki renk de ulaştı. Çiçekleri açtırmak için yaldızla.",
      "Kedua warna tersambung. Ketuk Sepuh agar bunga mekar.",
      "兩色都接通了，點金讓花開。",
      "Обе линии готовы. Нажмите «Позолотить», чтобы цветы распустились.",
      "Entrambi i percorsi sono pronti. Premi Dora per far sbocciare i fiori.",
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
    if (active !== null || !from.length || dialog.open || app.busy()) return;
    to.push(checkpoint());
    const entry = from.pop();
    [S, paletteIndex] = entry;
    if (free && entry.length === 3) level = entry[2];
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
    const preview = app.busy();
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
      b.textContent = t(key);
      b.className = on ? 'on' : '';
      b.disabled = preview || !!disabled;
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
    if (active !== null || app.busy()) return;
    remember();
    lastFlash = '';
    paletteIndex = level % palette.length;
    S = app.init();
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
    body.append(element('p', t('desc')), element('p', t('guide')));
    body.append(element('h2', t('pivot') + ' · R'), element('p', t('spin')));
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
    const dirs = [1, 2, 4, 8],
      rot = m => ((m << 1) & 15) | (m >> 3);
    function design(i) {
      const n = i >= 12 ? 4 : 3,
        r = random((i + 179) * 39119),
        a = range(n * n, () => 0),
        m = i < 3 ? 1 : Math.floor(r() * n),
        p = n * (n - 1) + m;
      const pos = j => [j % n, Math.floor(j / n)];
      const mid = () => (i === 0 ? 1 : Math.floor(r() * n));
      const ends = [
        [mid(), 1],
        [n * mid() + n - 1, 2],
        [n * mid(), 8],
      ];
      const next = (j, d) => j + [-n, 1, n, -1][dirs.indexOf(d)];
      const width = 272 / n,
        xy = j => pos(j).map((v, k) => (k ? 230 : 240) + (v + 0.5 - n / 2) * width);
      a[p] |= 4;
      for (const [j, d] of ends) {
        let u = j,
          v = p,
          best = 99;
        const [x, y] = pos(u);
        a.forEach((mask, b) => {
          if (!mask) return;
          let [X, Y] = pos(b),
            cost = abs(x - X) + abs(y - Y) + r() * 0.4;
          if (cost < best) {
            v = b;
            best = cost;
          }
        });
        a[j] |= d;
        while (u !== v) {
          const [cx, cy] = pos(u),
            [tx, ty] = pos(v);
          const t = cx === tx || (cy !== ty && (i === 0 || r() < 0.5)) ? (cy < ty ? 4 : 1) : cx < tx ? 2 : 8;
          a[u] |= t;
          u = next(u, t);
          a[u] |= rot(rot(t));
        }
      }
      const cost = a.filter(Boolean).length;
      const goal = a.map(v => v || [1, 3, 5, 9, 6, 7][Math.floor(r() * 6)]);
      const start = [...goal];
      let indices = range(n * n, j => j);
      for (let j = 0; j < n * n; j++) {
        const k = j + Math.floor(r() * (n * n - j));
        [indices[k], indices[j]] = [indices[j], indices[k]];
      }
      for (let j = 0; j < min(n * n, 1 + i); j++) {
        let k = i === 0 ? p : indices[j];
        for (let t = 0, end = i < 3 ? 3 : 1 + Math.floor(r() * 3); t < end; t++) start[k] = rot(start[k]);
        if (i >= 6 && j % 3 === 2) {
          let b = indices[j - 1];
          [start[b], start[k]] = [start[k], start[b]];
        }
      }
      // Never hand over a fully connected network, even if the shuffle only moved dead ends.
      for (let tries = 0; tries < 4 && start[p] & 4; tries++) start[p] = rot(start[p]);
      const get = (x, y) =>
        x < 104 || x >= 376 || y < 94 || y >= 366
          ? -1
          : Math.floor((x - 104) / width) + n * Math.floor((y - 94) / width);
      return { n, ends, width, goal, start, p, next, xy, get, cost };
    }
    const bowls = range(count, design),
      bowl = () => (special ? dual(level) : bowls[level]);
    // Enumerate uphill routes once. A solution describes only the wet tiles.
    // Dry pieces may be parked or rotated anywhere, so an adaptive hint can
    // repair one joint without putting the rest of the bowl back on rails.
    const doubleBowls = [];
    const bend = v => v !== 5 && v !== 10;
    function uphill(start, end) {
      const paths = [];
      function walk(list) {
        const j = list.at(-1);
        if (j === end) {
          paths.push(list);
          return;
        }
        if (list.length >= 9) return;
        for (const k of [j - 4, j - 1, j + 1]) {
          if (k < 0 || k > 15 || abs((j % 4) - (k % 4)) > 1 || list.includes(k)) continue;
          walk([...list, k]);
        }
      }
      walk([start]);
      return paths;
    }
    function dual(i) {
      if (doubleBowls[i]) return doubleBowls[i];
      const rand = random(17181 * (i + 2));
      const plan = [
        [12, 15, 1, 2],
        [13, 14, 0, 3],
        [12, 14, 0, 3],
        [13, 15, 1, 3],
        [12, 15, 0, 2],
        [12, 15, 1, 3],
        [12, 14, 1, 2],
        [13, 15, 0, 2],
        [13, 14, 0, 2],
        [12, 15, 0, 3],
        [12, 13, 1, 3],
        [14, 15, 0, 2],
        [12, 14, 2, 3],
        [12, 15, 0, 1],
        [13, 15, 0, 1],
        [12, 13, 2, 3],
        [14, 15, 0, 1],
        [12, 15, 2, 3],
      ][i];
      const [p, r, a, b] = plan,
        solutions = [],
        numBends = i > 8 ? 10 : 8;
      const direction = (x, y) => ({ 1: 2, '-1': 8, '-4': 1, 4: 4 })[y - x];
      const right = uphill(r, b);
      for (const l of uphill(p, a))
        for (const h of right) {
          if (l.some(j => h.includes(j))) continue;
          let goal = range(16, () => 0);
          for (const list of [l, h])
            list.forEach((j, id) => {
              goal[j] =
                (id ? direction(j, list[id - 1]) : 4) |
                (id === list.length - 1 ? 1 : direction(j, list[id + 1]));
            });
          const wet = goal.filter(Boolean),
            turns = wet.filter(bend).length;
          if (turns <= numBends && wet.length - turns <= 16 - numBends)
            solutions.push({ goal, l, h, cost: wet.length });
        }
      const pairs = new Map();
      for (const s of solutions)
        for (let x of s.l.slice(1, -1))
          for (let y of s.h.slice(1, -1)) {
            const key = x * 16 + y;
            if (!pairs.has(key)) pairs.set(key, []);
            pairs.get(key).push(s);
          }
      const options = Array.from(pairs.entries()).sort((a, b) => b[1].length - a[1].length);
      const [chosen, all] = options[Math.floor(rand() * max(1, Math.floor(options.length * 0.4)))];
      const beads = [chosen >> 4, chosen % 16],
        par = min(...all.map(s => s.cost));
      const base = all.find(s => s.cost === par);
      let left = numBends - base.goal.filter(v => v && bend(v)).length;
      let tiles = base.goal.map(m => m || (left-- > 0 ? 3 : 5));
      // Early bowls introduce rotation first, then swapping.
      for (let j = 0; j < min(4 + i, 16); j++) {
        let q = (j * 7 + 3) % 16;
        if (i >= 2) {
          const d = Math.floor(rand() * 16);
          [tiles[d], tiles[q]] = [tiles[q], tiles[d]];
        }
        tiles[q] = rot(tiles[q]);
      }
      while (tiles[p] & 4) tiles[p] = rot(tiles[p]);
      return (doubleBowls[i] = {
        ...bowls[12],
        p,
        r,
        ends: [
          [a, 1],
          [b, 1],
        ],
        start: tiles,
        beads,
        all,
        par,
      });
    }
    function dualFlow() {
      const { p, r, ends, beads, next, par } = bowl(),
        a = S.tiles;
      function pathFrom(root) {
        const q = [];
        if (!(a[root] & 4)) return q;
        q.push(root);
        for (let j of q)
          for (let d of dirs) {
            const b = next(j, d);
            if (abs((b % 4) - (j % 4)) > 1 || !(a[j] & d) || !(a[b] & rot(rot(d))) || q.includes(b)) continue;
            q.push(b);
          }
        return q;
      }
      const routes = [pathFrom(p), pathFrom(r)],
        mixed = routes[0].some(j => routes[1].includes(j));
      const lit = routes.map(
        (q, i) => !mixed && q.includes(beads[i]) && q.includes(ends[i][0]) && !!(a[ends[i][0]] & 1),
      );
      const q = [...new Set(routes.flat())],
        hits = lit.filter(Boolean).length;
      return {
        routes,
        mixed,
        lit,
        hits,
        q,
        short: false,
        grade: hits < 2 ? 0 : q.length <= par ? 3 : q.length <= par + 2 ? 2 : 1,
      };
    }
    function dualHint() {
      const { all, par } = bowl(),
        a = S.tiles;
      const current = dualFlow();
      if (current.grade === 3) return flash('twoReady');
      // Preserve the player's design until both flowers are lit. A further
      // hint requests a three-star route, one joint at a time.
      const shorten = U.shorten || current.hits === 2;
      const options = shorten ? all.filter(s => s.cost === par) : all;
      const score = s =>
        s.goal.reduce((total, v, j) => total + (!v || v === a[j] ? 0 : bend(v) === bend(a[j]) ? 1 : 2), 0);
      const win = options.reduce((best, t) => (score(t) < score(best) ? t : best));
      let j = win.goal.findIndex((v, i) => v && v !== a[i]);
      if (j < 0) return flash('ready');
      mutate(() => {
        const v = win.goal[j];
        if (bend(a[j]) !== bend(v)) {
          let k = a.findIndex(
            (w, i) => bend(w) === bend(v) && (!win.goal[i] || bend(w) !== bend(win.goal[i])),
          );
          a[k] = a[j];
        }
        a[j] = v;
        S.gilt = false;
        U = { hint: j, time: 790, shorten };
      });
    }

    function flow() {
      if (special) return dualFlow();
      const { n, p, ends, cost, next } = bowl(),
        q = [],
        seen = new Set(),
        a = S.tiles;
      if (a[p] & 4) {
        q.push(p);
        seen.add(p);
      }
      for (const j of q)
        for (const d of dirs) {
          if (!(a[j] & d) || (d === 8 && j % n === 0) || (d === 2 && j % n === n - 1)) continue;
          const b = next(j, d);
          if (a[b] & rot(rot(d)) && !seen.has(b)) {
            seen.add(b);
            q.push(b);
          }
        }
      const lit = ends.map(([j, d]) => seen.has(j) && !!(a[j] & d)),
        hits = lit.filter(Boolean).length;
      return { q, seen, lit, hits, short: !free && level >= 18 && q.length > cost };
    }
    function hint() {
      if (special) return dualHint();
      const { goal } = bowl(),
        a = S.tiles;
      function fits(v, w) {
        return [v, rot(v), rot(rot(v)), rot(rot(rot(v)))].includes(w);
      }
      const j = a.findIndex((v, i) => v !== goal[i]);
      if (j === -1) return flash('ready');
      mutate(() => {
        if (!fits(a[j], goal[j])) {
          const k = a.findIndex((v, i) => i > j && a[i] !== goal[i] && fits(v, goal[j]));
          a[k] = a[j];
        }
        a[j] = goal[j];
        S.gilt = false;
        U = { hint: j, time: 760 };
      });
    }
    function swallow(x, y, dir = 1) {
      at(
        x,
        y,
        () => {
          path(
            'M-13 -4Q-23 -13 -31 -29Q-4 -23 4 -10Q13 -15 23 -4L31 0L22 1Q18 9 1 9L-5 19Q-9 23 -26 26L-13 9L-40 10L-26 2L-44 -9Z',
            '#52727b',
            dark,
            1.7,
          );
          path('M-13 4Q3 -3 14 0L21 1Q17 12 0 9Z', white, null);
          path('M19 -4L31 0L20 1Z', gold, null);
          dot(13, -6, 2.1, dark);
          dot(-11, 0, 2, white);
        },
        dir * 0.25,
        dir,
        0.9,
      );
    }
    // Turn the four pieces as one. Their internal joints stay intact while
    // the four outer edges meet a different set of neighbours.
    function turnBlock(tiles, n, corner) {
      if (corner < 0 || corner >= n * (n - 1) || corner % n === n - 1) return tiles;
      const cells = [corner, corner + 1, corner + n + 1, corner + n];
      const next = tiles.slice();
      cells.forEach((from, i) => next[cells[(i + 1) % 4]] = rot(tiles[from]));
      return next;
    }
    function jointAt(x, y) {
      const { n, width } = bowl();
      const c = round((x - 104) / width), r = round((y - 94) / width);
      return c < 1 || r < 1 || c >= n || r >= n ? -1 : (r - 1) * n + c - 1;
    }
    function previewJoint(j) {
      S.tiles = j < 0 ? U.original : turnBlock(U.original, bowl().n, j);
      U.joint = j;
      S.gilt = j < 0 && U.wasGilt;
    }
    function toggleBlocks() {
      if (U.grow) return;
      lastFlash = '';
      U = U.blocks ? {} : { blocks: true };
      refresh();
      request();
    }
    let tileIndex = 0;
    return {
      init: () => ({ tiles: [...bowl().start], gilt: false }),
      draw(ts) {
        const { n, p, ends, xy, width: w } = bowl(),
          { q, lit, hits, short, routes, mixed } = flow(),
          [c, b, d] = hues();
        const honey = S.gilt && !short,
          on = j =>
            q.includes(j) && honey && (!U.grow || q.indexOf(j) < (1 - U.grow / 1120) * (q.length + 3));
        shadow(242, 424, 149, 21);
        circle(240, 234, 216, '#b49d7a', '#765c43', 2.7);
        circle(240, 228, 216, mix(130, 49, 310, 409, '#fffbdf', '#b4c9b4'), '#775d43', 2.4);
        circle(240, 228, 209, '#e1ead3', '#749591', 4);
        circle(240, 228, 199, mix(130, 50, 260, 394, '#9ab8b0', '#e9efd9'), '#6f9286', 2.1);
        for (let i = 0; i < 32; i++)
          at(240, 228, () => dot(0, -209, i % 4 ? 2 : 4, i % 4 ? white : gold), (pi * i) / 16);
        for (let i = 0; i < 4; i++)
          at(
            240,
            229,
            () => {
              line('M-86 -151Q-47 -192 1 -178T90 -149', '#6b9285', 2);
              for (let j = 0; j < 4; j++)
                at(
                  -79 + j * 18,
                  -162 - j * 6,
                  () => path('M0 1Q-5 -10 -16 -5Q-8 1 0 1', '#72928a', null),
                  -0.45 + j * 0.22,
                );
              for (let j = 0; j < 4; j++)
                at(
                  77 - j * 17,
                  -160 - j * 6,
                  () => path('M0 1Q6 -11 16 -5Q10 3 0 1', '#72928a', null),
                  0.51 - j * 0.21,
                );
            },
            (i * pi) / 2,
          );
        const [sx] = xy(p);
        path(`M${sx} 366l-10 19a11 11 0 1 0 20 0Z`, '#ffcb62', '#9f6537', 2);
        line(`M${sx - 4} 395l-1 -6`, white, 3);
        if (special) {
          const x = xy(bowl().r)[0];
          at(x, 366, () => {
            path('M0 0L-10 19A11 11 0 1 0 10 19Z', '#5795ac', '#31566b', 2);
            box(-4, 18, 8, 8, 1, white, null);
          });
          dot(sx, 388, 4, white);
        }
        const tile = (j, x, y, float = false) => {
          const r = w / 2,
            v = S.tiles[j],
            live = q.includes(j),
            k =
              special && live
                ? mixed
                  ? red
                  : routes[1].includes(j)
                    ? '#39718f'
                    : '#ae6228'
                : on(j)
                  ? '#ac6229'
                  : live
                    ? '#328072'
                    : '#9a8270';
          at(
            x,
            y,
            () => {
              box(
                -r + 0.6,
                -r + 0.6,
                w - 1,
                w - 1,
                6,
                mix(-r, -r, r, r, j % 3 ? '#f9f6db' : '#f0ecd4', j % 2 ? '#d5e2ce' : '#e6e9cd'),
                U.hint === j && U.time ? red : '#8e9b84',
                U.hint === j && U.time ? 4 : 1.8,
              );
              for (let i = 0; i < 5; i++)
                dot(sin(i * 13 + j) * r * 0.74, cos(j + 21 * i) * r * 0.74, 1.2, '#8d745230');
              for (const [i, m] of dirs.entries())
                if (v & m)
                  at(
                    0,
                    0,
                    () => {
                      let z = (j + i) % 2 ? -1 : 1;
                      let f = `M0 0L${z * 5} ${-r * 0.35}L${-z * 2} ${-r * 0.69}L0 ${-r}`;
                      line(f, k, live ? 7 : 3.6);
                      line(
                        f,
                        special && live
                          ? mixed
                            ? '#ffba98'
                            : routes[1].includes(j)
                              ? '#90cad8'
                              : '#f8c659'
                          : on(j)
                            ? '#ffcd62'
                            : live
                              ? '#86c2ab'
                              : '#c4a584',
                        live ? 3.6 : 1.4,
                      );
                      line(`M${z * 3} ${-r * 0.42}l${z * 11} -4l${-z * 2} -7`, k, 1.5);
                      dot(0, -r + 2, live ? 3.7 : 2.5, on(j) ? gold : k);
                    },
                    (i * pi) / 2,
                  );
              if (on(j)) dot(0, 0, 3.7, gold);
            },
            float ? 0.09 : 0,
            1,
            1,
            !float && U.drag && U.j === j ? 0.4 : 1,
          );
        };
        S.tiles.forEach((v, j) => tile(j, ...xy(j)));
        if (special)
          bowl().beads.forEach((cell, t) =>
            at(...xy(cell), () => {
              if (t) box(-9, -9, 18, 18, 2, '#5d94a9', '#376589', 2);
              else circle(0, 0, 10, gold, ink, 2);
              if (routes[t].includes(cell) && !mixed) mark(0, 0, true, 8);
              else dot(-2, -3, 3.4, white);
            }),
          );
        ends.forEach(([j, z], i) => {
          let [X, Y] = xy(j),
            x = z === 1 ? X : z === 2 ? 410 : 70,
            y = z === 1 ? 58 : Y;
          line(
            chain([
              [x, y],
              [z === 1 ? x : z === 2 ? 377 : 103, z === 1 ? 93 : y],
            ]),
            lit[i] ? (on(j) ? gold : green) : '#947356',
            5,
          );
          if (lit[i] && on(j)) {
            flower(x, y, 1.38, special ? (i ? '#8ac8d4' : gold) : [pink, c, d][i], i * 2);
            flower(x + (i === 1 ? 3 : 21), y + (i === 1 ? -28 : 16), 0.61, '#ffe0bf', 0.54);
            shine(x - 24, y - 18, 0.72);
          } else
            at(
              x,
              y,
              () => {
                path(
                  'M0 14Q-21 -3 -5 -14Q7 -25 13 -8Q18 8 0 14Z',
                  special ? (i ? '#8ac8d4' : gold) : lit[i] ? '#e6906f' : '#edc0a6',
                  ink,
                  1.8,
                );
                line('M0 11Q-6 0 5 -12', '#b97c5e', 2);
                path('M0 20Q-11 16 -14 3L0 11L15 0Q12 15 0 20', lit[i] ? green : '#88a289', ink, 1.8);
              },
              [0, pi / 2, -pi / 2][i],
            );
        });
        if (special && honey && (!U.grow || U.grow < 220)) {
          swallow(231, 402);
        }
        if (!special && honey && (!U.grow || U.grow < 220)) {
          if (hits >= 2) swallow(xy(ends[0][0])[0] < 215 ? 338 : 137, 67);
          if (hits >= 3) swallow(sx > 280 ? 140 : 332, 398, -1);
        }
        if (U.drag) tile(U.j, U.x, U.y, true);
        if (U.blocks && !paintOnly) {
          for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) {
            const j = r * n + c, [x, y] = xy(j);
            const chosen = U.joint === j;
            at(x + w / 2, y + w / 2, () => {
              if (chosen) box(-w + 1, -w + 1, 2 * w - 2, 2 * w - 2, 8, null, green, 4);
              circle(0, 0, chosen ? 14 : 17, chosen ? '#ffe69a' : white, green, 2);
              line('M7 5A9 9 0 1 1 7 -5L7 -11M7 -5L1 -5', green, 2.5);
            });
          }
        }
        if (!U.blocks && !special && !paintOnly && level === 0 && !honey && !hits) {
          let [x, y] = xy(p);
          at(x, y, () => line('M-25 -17A30 30 0 0 1 25 -17L23 -29M25 -17L13 -13', red, 3.4));
        }
      },
      busy: () => !!(U.grow),
      key(k) {
        const { n, xy } = bowl();
        const last = n * n - 1;
        tileIndex = clamp(tileIndex, 0, last);
        if (k === 'r' || (U.blocks && k === 'escape')) toggleBlocks();
        else if (U.blocks && k === ' ') {
          const j = min(n - 2, Math.floor(tileIndex / n)) * n + min(n - 2, tileIndex % n);
          mutate(() => {
            S.tiles = turnBlock(S.tiles, n, j);
            S.gilt = false;
            U = {};
          });
        } else if (U.blocks && k === 'x') return false;
        else if (k === 'home') tileIndex = 0;
        else if (k === 'end') tileIndex = last;
        else if (k === 'arrowleft') tileIndex = max(0, tileIndex - 1);
        else if (k === 'arrowright') tileIndex = min(last, tileIndex + 1);
        else if (k === 'arrowup') tileIndex = tileIndex < n ? tileIndex : tileIndex - n;
        else if (k === 'arrowdown') tileIndex = tileIndex > last - n ? tileIndex : tileIndex + n;
        else if (k === ' ') keys.playAt(...xy(tileIndex));
        else if (k === 'x') {
          if (U.swapFrom == null) U.swapFrom = tileIndex;
          else if (U.swapFrom === tileIndex) delete U.swapFrom;
          else keys.playAt(...xy(U.swapFrom), ...xy(tileIndex));
        } else if (k === 'escape' && U.swapFrom != null) delete U.swapFrom;
        else if (k === 'h') useTool(0);
        else if (k === 'c') useTool(1);
        else return false;
        return true;
      },
      keyArt() {
        const { n, xy, width } = bowl();
        tileIndex = min(n * n - 1, tileIndex);
        for (const [i, selected] of [[U.swapFrom, true], [tileIndex, false]]) {
          if (i == null) continue;
          if (U.blocks) {
            const j = min(n - 2, Math.floor(i / n)) * n + min(n - 2, i % n);
            const [x, y] = xy(j);
            box(x - width / 2, y - width / 2, width * 2, width * 2, 8, null, ink, 2.8);
            continue;
          }
          const [x, y] = xy(i), r = width / 2 - (selected ? 10 : 4);
          box(x - r, y - r, r * 2, r * 2, 8, null, '#fff9e6', 6);
          box(x - r, y - r, r * 2, r * 2, 8, null, selected ? red : ink, 2.6);
        }
      },
      down(x, y) {
        if (U.grow) return;
        if (U.blocks) {
          U.original = S.tiles;
          U.wasGilt = S.gilt;
          previewJoint(jointAt(x, y));
          return;
        }
        U = { x, y, ox: x, oy: y, j: bowl().get(x, y) };
      },
      move(x, y) {
        if (U.blocks) return previewJoint(jointAt(x, y));
        if (U.j >= 0) {
          U.drag = dist(x, y, U.ox, U.oy) > 12;
          U.x = x;
          U.y = y;
        }
      },
      up(x, y, cancel) {
        if (U.grow) return;
        if (U.blocks) {
          previewJoint(cancel ? -1 : jointAt(x, y));
          U = U.joint < 0 ? { blocks: true } : {};
          return;
        }
        const { j, drag } = U,
          k = bowl().get(x, y);
        U = {};
        if (cancel || j < 0 || k < 0 || (drag && j === k)) return;
        mutate(() => {
          let a = S.tiles;
          if (j === k) a[j] = rot(a[j]);
          else [a[j], a[k]] = [a[k], a[j]];
          S.gilt = false;
        });
      },
      step(dt) {
        if (U.time > 0) {
          U.time = max(0, U.time - dt);
          return true;
        }
        if (U.grow > 0) {
          U.grow = max(0, U.grow - dt);
          if (!U.grow) {
            const { hits, grade } = flow();
            if (special) finished(grade, grade === 3 ? '' : 'shorter');
            else finished(hits, hits < 3 ? 'little' : '');
            return false;
          }
          return true;
        }
      },
      status() {
        const { hits, q } = flow();
        if (special) return '✿ ' + hits + '/2   ♦ ' + q.length + '/' + bowl().par;
        return '✿ ' + hits + ' / 3' + (!free && level >= 18 ? '  ♦ ' + q.length + ' / ' + bowl().cost : '');
      },
      tip() {
        if (U.blocks && !(U.joint >= 0)) return t('spin');
        const { short, hits, mixed, grade } = flow();
        if (special) {
          if (mixed) return t('mixed');
          if (hits === 2) return t(grade === 3 ? 'twoReady' : 'refine');
          return t('twin');
        }
        return t(short ? 'short' : hits ? 'ready' : 'turn');
      },
      tools: () => [
        ['hint', hint, false, !!U.grow],
        ['style', cycle],
        ['pivot', toggleBlocks, !!U.blocks, !!U.grow],
      ],
      button: () => 'gild',
      go() {
        const { short, hits } = flow();
        if (U.grow) return;
        if (special && hits !== 2) return flash(flow().mixed ? 'mixed' : 'twin');
        if (short) return flash('short');
        if (!hits && !free) return flash('turn');
        S.gilt = true;
        U = { grow: reduce.matches ? 10 : 1120 };
        commit();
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
