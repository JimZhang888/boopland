/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'cub-keysmith',
    serial = 463,
    count = 48,
    story = serial === 442 || serial === 466;
  const text = {
    relay: [
      "拖到远齿可连锤送一格铁。跨几齿就算几锤。",
      "Drag to a far tooth. One strike per gap moves one unit of metal.",
      "離れた歯まで引くと、1段の鉄を間隔ごとに1打で運べます。",
      "먼 톱니까지 끌면 칸마다 한 번씩 쳐서 쇠 한 조각을 옮겨요.",
      "Glissez vers une dent éloignée pour déplacer une unité, un coup par cran.",
      "Zu einem entfernten Zahn ziehen. Eine Einheit wandert pro Schlag einen Zahn.",
      "Arrastra a otro diente para mover una unidad. Un golpe por espacio.",
      "Arraste até um dente distante. Um golpe por espaço move uma unidade.",
      "Kéo đến răng xa để đẩy một phần sắt, mỗi khoảng một nhát.",
      "Uzak dişe sürükleyerek bir parça aktar. Her aralık bir vuruş.",
      "Tarik ke gigi jauh untuk menggeser satu unit. Satu pukulan per celah.",
      "拖到遠齒可連錘送一格鐵。跨幾齒就算幾錘。",
      "Ведите к дальнему зубцу. Один удар за каждый промежуток переместит кусочек металла.",
      "Trascina a un dente lontano. Sposti un pezzo con un colpo per intervallo.",
    ],
    title: [
      '小熊打铁铺',
      'Cub’s Key Forge',
      'こぐまの鍵工房',
      '아기 곰의 대장간',
      'La forge de l’ourson',
      'Bärchens Schmiede',
      'La forja del osito',
      'A forja do ursinho',
      "Lò rèn gấu con",
      "Ayıcığın demirhanesi",
      "Pandai Besi Beruang",
      "小熊打鐵鋪",
      "Кузница медвежонка",
      "Fucina dell’orsetto",
    ],
    desc: [
      '一锤把铁挤向隔壁，对准锁销，试着用一把双面钥匙开两把锁。',
      'Hammer iron into neighboring teeth, align the pins and open two locks with one double-sided key.',
      '鉄を隣の歯に移してピンを揃え、両面鍵で二つの錠を開けよう。',
      '쇠를 옆 칸으로 두드려 핀을 맞추고 양면 열쇠로 자물쇠 두 개를 열어요.',
      'Martelez le fer vers la dent voisine et ouvrez deux serrures avec une clé à deux faces.',
      'Schlage Eisen zum nächsten Zahn und öffne zwei Schlösser mit einem doppelseitigen Schlüssel.',
      'Golpea el hierro hacia el diente vecino y abre dos cerraduras con una llave de dos caras.',
      'Martele o ferro para o dente vizinho e abra duas fechaduras com uma chave dupla.',
      "Gõ búa để dồn sắt sang răng bên cạnh. Khớp các chốt và mở hai ổ khóa bằng một chìa hai mặt.",
      "Çekiçle demiri yan dişe aktar. Pimleri hizala ve çift taraflı tek anahtarla iki kilidi aç.",
      "Ketuk dengan palu untuk memindahkan besi ke gigi sebelah. Sejajarkan pin dan buka dua gembok dengan satu kunci dua sisi.",
      "一錘把鐵擠向隔壁，對準鎖銷，試著用一把雙面鑰匙開兩把鎖。",
      "Ударами молотка сдвигайте металл на соседние зубцы. Совместите их со штифтами и откройте два замка одним двусторонним ключом.",
      "Sposta il ferro su un dente vicino a colpi di martello. Allinea i perni e apri due serrature con una sola chiave a due facce.",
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
    keys: [
      "键盘 · 用数字或左右键选齿，按 Shift 加左右键把铁敲向邻齿。F 翻面，Enter 试锁。制锁时用 B 打开图纸。",
      "Keyboard · Select a tooth with the numbers or ← →. Hold Shift with ← → to move metal to the next tooth. F flips the key. Enter tests it. In the workshop, B opens the blueprint.",
      "キーボード · 数字か左右で歯を選び、Shiftと左右で隣に鉄を移す。Fで裏返し、Enterで試す。制作時はBで図面を開く。",
      "키보드 · 숫자나 좌우로 톱니를 고르고 Shift와 좌우를 함께 눌러 쇠를 옆으로 옮겨요. F로 뒤집고 Enter로 확인해요. 제작 중에는 B로 도면을 열어요.",
      "Clavier · Choisissez une dent avec les chiffres ou ← →. Maj avec ← → déplace le métal vers la dent voisine. F retourne la clé, Entrée la teste. En création, B ouvre le plan.",
      "Tastatur · Zahn mit Zahlen oder ← → wählen. Mit Umschalt und ← → Metall zum Nachbarzahn schlagen. F wendet den Schlüssel, Enter testet ihn. Beim Entwerfen öffnet B den Plan.",
      "Teclado · Elige un diente con los números o ← →. Usa Mayús con ← → para pasar metal al diente vecino. F da la vuelta a la llave e Intro la prueba. Al diseñar, B abre el plano.",
      "Teclado · Escolha um dente com os números ou ← →. Use Shift com ← → para mover metal para o dente ao lado. F vira a chave e Enter testa. Na criação, B abre o projeto.",
      "Bàn phím · Dùng phím số hoặc ← → chọn răng chìa. Giữ Shift cùng ← → để gõ sắt sang răng bên cạnh. F lật chìa, Enter thử khóa. Khi chế tạo, B mở bản vẽ.",
      "Klavye · Rakamlarla veya ← → ile diş seç. Shift ile ← → tuşlarına basıp demiri yan dişe aktar. F ile çevir, Enter ile dene. Tasarımda B ile planı aç.",
      "Papan ketik · Pilih gigi dengan angka atau ← →. Tahan Shift sambil menekan ← → untuk memindahkan besi ke gigi sebelah. F membalik kunci, Enter mengujinya. Saat merancang, B membuka cetak biru.",
      "鍵盤 · 用數字或左右鍵選齒，按 Shift 加左右鍵把鐵敲向鄰齒。F 翻面，Enter 試鎖。製鎖時用 B 開啟圖紙。",
      "Клавиатура · Выберите зубец цифрой или стрелками ← →. Удерживая Shift, перенесите металл стрелкой на соседний зубец. F переворачивает ключ, Enter проверяет. При создании замка B открывает чертёж.",
      "Tastiera · Scegli un dente con i numeri o ← →. Premi Maiusc con ← → per spostare il ferro sul dente vicino. F gira la chiave, Invio la prova. In fase di creazione B apre il progetto.",
    ],
    guide: [
      '横划钥匙齿，一锤移走一格铁，让它落到相邻的一齿。也可点齿下方的箭头。齿尖对齐小圆点后试锁。',
      'Swipe a tooth sideways to move one unit of iron to its neighbor, or tap an arrow. Match the dots, then test the lock.',
      '歯を横に払うか矢印を押すと、鉄が隣に1段移ります。丸い印に合わせて試そう。',
      '이를 옆으로 쓸거나 화살표를 누르면 옆 칸으로 쇠가 한 칸 옮겨져요. 점에 맞춰 확인하세요.',
      'Glissez sur une dent ou touchez une flèche pour déplacer une unité de fer. Alignez les points puis testez.',
      'Wische über einen Zahn oder tippe einen Pfeil, um Eisen zum Nachbarn zu schlagen. Richte die Zähne an den Punkten aus.',
      'Desliza un diente o toca una flecha para pasar una unidad de hierro al vecino. Alinea los puntos y prueba.',
      'Deslize um dente ou toque na seta para mover uma unidade de ferro. Alinhe as pontas aos pontos e teste.',
      "Vuốt ngang một răng để chuyển một ô sắt sang răng kế bên, hoặc chạm mũi tên phía dưới. Khi đầu răng trùng với các chấm, hãy thử chìa.",
      "Bir birim demiri yan dişe aktarmak için dişi yana kaydır veya altındaki oka dokun. Uçlar noktalarla hizalanınca anahtarı dene.",
      "Usap satu gigi ke samping untuk memindahkan satu kotak besi ke gigi sebelah. Bisa juga ketuk panah di bawahnya. Sejajarkan ujung gigi dengan titik, lalu coba kunci.",
      "橫劃鑰匙齒，一錘移走一格鐵，讓它落到相鄰的一齒。也可點齒下方的箭頭。齒尖對齊小圓點後試鎖。",
      "Проведите по зубцу вбок или нажмите стрелку под ним. Один удар сдвинет одну клетку металла на соседний зубец. Совместите кончики с точками и проверьте ключ.",
      "Scorri su un dente verso destra o sinistra per spostare un quadretto di ferro sul dente accanto. Puoi anche toccare le frecce sotto i denti. Allinea le punte ai pallini e prova la chiave.",
    ],
    extra: [
      '双面锁只露出部分锁销。翻面后，正面升高的一齿在背面会降低。左右也会对调。刚好用目标锤数开锁得三星，多用两锤得两星。',
      'Each lock reveals different pins. Flip the key to reverse the order and height of the teeth. Match the target for three stars. Two extra strikes earn two stars.',
      '二つの錠には別々のピンが見えます。裏返すと左右と高低が逆に。目標の回数で星3つ。2回多いと星2つ。',
      '두 자물쇠는 핀이 달라요. 뒤집으면 좌우와 높낮이가 바뀌어요. 목표 횟수에 맞추면 별 세 개, 두 번 더 두드리면 별 두 개예요.',
      'Les serrures montrent des goupilles différentes. Retournez la clé pour inverser côtés et hauteurs. Le nombre exact de coups vaut trois étoiles. Deux coups de plus donnent deux étoiles.',
      'Zwei Schlösser zeigen verschiedene Stifte. Wenden kehrt links und rechts sowie Höhen um. Genau am Ziel gibt es drei Sterne, bei zwei Schlägen mehr noch zwei.',
      'Cada cerradura muestra otros pasadores. Al girar se invierten lados y alturas. Si igualas el objetivo ganas tres estrellas. Con dos golpes de más ganas dos.',
      'Cada fechadura mostra pinos diferentes. Virar inverte lados e alturas. Acerte a meta de golpes para ganhar três estrelas. Com dois golpes a mais, ganha duas.',
      "Mỗi ổ khóa chỉ lộ vài chốt. Lật chìa thì trái phải đổi chỗ, răng cao thành thấp. Dùng đúng số nhát mục tiêu được ba sao. Thêm hai nhát còn hai sao.",
      "Her kilitte farklı pimler görünür. Anahtarı çevirince sağ ve sol yer değiştirir, yüksek diş alçalır. Hedefi tutturursan üç yıldız, iki vuruş fazla yaparsan iki yıldız alırsın.",
      "Tiap gembok memperlihatkan pin berbeda. Saat kunci dibalik, kiri dan kanan bertukar, gigi tinggi menjadi rendah. Pas sesuai target mendapat tiga bintang, dua pukulan ekstra mendapat dua.",
      "雙面鎖只露出部分鎖銷。翻面後，正面升高的一齒在背面會降低。左右也會對調。剛好用目標錘數開鎖得三星，多用兩錘得兩星。",
      "В каждом замке видна только часть штифтов. Переверните ключ. Стороны поменяются местами, высокий зубец станет низким. Уложитесь в цель для трёх звёзд. Два лишних удара дадут две.",
      "Ogni serratura mostra solo alcuni perni. Capovolgendo la chiave si invertono destra e sinistra e i denti alti diventano bassi. Con il numero esatto di colpi ottieni tre stelle. Con due colpi in più ne ottieni due.",
    ],
    branch: ['制锁', 'Design', '鍵作り', '제작', 'Créer', 'Bauen', 'Crear', 'Criar', "Tạo khóa", "Kilit yap", "Buat gembok", "制鎖", "Свой замок", "Crea serratura"],
    rules: [
      '锤出六齿钥匙，点制锁交给朋友。也可输入朋友的六位图纸号重建同一把锁。',
      'Forge six teeth, then choose Design and pass it on. Enter a friend’s six digits to rebuild their lock.',
      '6つの歯を作り、友達に渡そう。6桁の番号でも同じ錠を再現できます。',
      '여섯 이를 두드린 후 제작을 눌러 친구에게 주세요. 여섯 자리로도 복원돼요.',
      'Créez une clé à six dents et passez le jeu. Six chiffres permettent de recréer une serrure.',
      'Schmiede sechs Zähne und gib das Spiel weiter. Sechs Ziffern stellen ein Schloss wieder her.',
      'Crea seis dientes y pasa la llave. Seis cifras recrean la cerradura.',
      'Crie seis dentes e passe adiante. Seis dígitos recriam uma fechadura.',
      "Rèn chìa sáu răng rồi nhấn Tạo khóa để đố bạn. Nhập mã sáu chữ số của bạn mình để dựng lại cùng ổ khóa.",
      "Altı dişi şekillendir. Kilit yap’a basıp arkadaşına ver. Arkadaşının kilidini kurmak için altı haneli kodunu gir.",
      "Tempa enam gigi kunci, lalu ketuk Buat gembok untuk menantang teman. Masukkan kode enam digit temanmu untuk membuat gembok yang sama.",
      "錘出六齒鑰匙，點制鎖交給朋友。也可輸入朋友的六點陣圖紙號重建同一把鎖。",
      "Выкуйте шесть зубцов, нажмите «Свой замок» и передайте задачу другу. Введите шестизначный код друга, чтобы повторить его замок.",
      "Forgia sei denti e tocca Crea serratura per sfidare un amico. Inserisci il suo codice di sei cifre per ricreare la stessa serratura.",
    ],
    tap: [
      '横划一齿，把一格铁敲到隔壁。让齿顶对准圆点。',
      'Swipe iron to a neighbor. Align the tips with the dots.',
      '横に払って隣へ。歯を丸い印に合わせよう。',
      '옆으로 쓸어 이를 점에 맞춰요.',
      'Glissez le fer à côté pour viser les points.',
      'Schiebe Eisen zum Nachbarn und triff die Punkte.',
      'Pasa hierro al lado y alinea las puntas.',
      'Passe ferro ao lado e alinhe as pontas.',
      "Vuốt ngang để dồn sắt sang răng bên. Khớp đầu răng với chấm.",
      "Demiri yan dişe kaydır. Uçları noktalarla hizala.",
      "Geser besi ke gigi sebelah. Cocokkan ujungnya dengan titik.",
      "橫劃一齒，把一格鐵敲到隔壁。讓齒頂對準圓點。",
      "Сдвиньте металл на соседний зубец. Совместите кончики с точками.",
      "Sposta il ferro su un dente vicino. Allinea le punte ai pallini.",
    ],
    flip: ['翻面', 'Flip', '裏返す', '뒤집기', 'Retourner', 'Wenden', 'Girar', 'Virar', "Lật", "Çevir", "Balik", "翻面", "Перевернуть", "Capovolgi"],
    dual: [
      '翻面检查另一组锁销。两面都要对齐。',
      'Flip to check the other pins. Align both faces.',
      '裏のピンも合わせよう。',
      '뒤집어 양면을 모두 맞춰요.',
      'Retournez la clé. Alignez les deux côtés.',
      'Wende den Schlüssel. Beide Seiten müssen passen.',
      'Gira la llave. Alinea ambas caras.',
      'Vire e alinhe os dois lados.',
      "Lật xem các chốt còn lại. Cả hai mặt đều phải khớp.",
      "Diğer pimler için anahtarı çevir. İki yüzü de hizala.",
      "Balik kunci untuk melihat pin lain. Kedua sisi harus pas.",
      "翻面檢查另一組鎖銷。兩面都要對齊。",
      "Переверните ключ. Штифты должны совпасть с обеих сторон.",
      "Capovolgi la chiave e controlla i perni su entrambe le facce.",
    ],
    stuck: [
      '红点卡住了，按箭头改齿高。',
      'Red pins jammed. Adjust the teeth.',
      '赤いピンが詰まっています。高さを直そう。',
      '빨간 핀이 걸렸어요. 높이를 바꾸세요.',
      'Les points rouges bloquent. Réglez les dents.',
      'Rot klemmt. Passe die Zähne an.',
      'Los rojos se atascan. Ajusta los dientes.',
      'Os vermelhos emperram. Ajuste os dentes.',
      "Chốt đỏ bị kẹt. Dùng mũi tên chỉnh độ cao răng.",
      "Kırmızı pimler takıldı. Oklarla dişleri ayarla.",
      "Pin merah tersangkut. Atur tinggi gigi dengan panah.",
      "紅點卡住了，按箭頭改齒高。",
      "Красные штифты застряли. Измените высоту зубцов стрелками.",
      "I perni rossi sono bloccati. Regola i denti con le frecce.",
    ],
    open: ['试锁', 'Test key', '開ける', '열기', 'Essayer', 'Testen', 'Probar', 'Testar', "Thử chìa", "Dene", "Coba kunci", "試鎖", "Проверить", "Prova"],
    blueprint: ['图纸号', 'Code', '設計番号', '설계 번호', 'Code', 'Code', 'Código', 'Código', "Mã", "Kod", "Kode", "圖紙號", "Код", "Codice"],
    ready: [
      '都对齐了，试着转动钥匙。',
      'All aligned. Try the key.',
      'そろったよ。鍵を回そう。',
      '맞았어요. 열쇠를 돌려요.',
      'Tout est aligné. Essayez la clé.',
      'Alles passt. Teste den Schlüssel.',
      'Todo listo. Prueba la llave.',
      'Tudo certo. Teste a chave.',
      "Đã khớp rồi. Thử xoay chìa nhé.",
      "Pimler hizalandı. Anahtarı dene.",
      "Semua sudah pas. Coba putar kunci.",
      "都對齊了，試著轉動鑰匙。",
      "Всё совпало. Попробуйте повернуть ключ.",
      "Tutto allineato. Prova a girare la chiave.",
    ],
    invalid: [
      '填六位 1 到 5 的数字，总和为 18，不能全是 3。',
      'Enter six digits from 1 to 5 totaling 18. At least one must differ from 3.',
      '1〜5を6桁、合計18。全て3は不可。',
      '1~5 여섯 자리의 합은 18이며 전부 3은 안 돼요.',
      'Six chiffres de 1 à 5, total 18. Évitez six 3.',
      'Sechs Ziffern von 1 bis 5 mit Summe 18. Nicht nur Dreien.',
      'Seis dígitos de 1 a 5 que sumen 18, sin repetir solo el 3.',
      'Seis dígitos de 1 a 5 que somem 18, sem usar só 3.',
      "Nhập sáu chữ số từ 1 đến 5 có tổng là 18. Không dùng sáu số 3.",
      "1 ile 5 arasında altı rakam gir. Toplam 18 olsun. Hepsi 3 olamaz.",
      "Masukkan enam digit dari 1 hingga 5 dengan jumlah 18. Tidak boleh semuanya 3.",
      "填六位 1 到 5 的數字，總和為 18，不能全是 3。",
      "Введите шесть цифр от 1 до 5 с суммой 18. Шесть троек не подходят.",
      "Inserisci sei cifre da 1 a 5 per una somma di 18. Non possono essere tutte 3.",
    ],
    forge: [
      '先敲出你喜欢的齿形，制成新锁。',
      'Hammer your pattern, then make the lock.',
      '好きな歯を作って錠にしよう。',
      '이를 만들고 자물쇠를 제작해요.',
      'Martelez votre motif et créez la serrure.',
      'Schmiede dein Muster und baue ein Schloss.',
      'Forja tu diseño y crea una cerradura.',
      'Forje o desenho e crie a fechadura.',
      "Rèn các răng theo ý bạn, rồi tạo ổ khóa mới.",
      "Dişleri istediğin gibi şekillendir, sonra kilidi yap.",
      "Tempa pola gigi sesukamu, lalu buat gembok baru.",
      "先敲出你喜歡的齒形，製成新鎖。",
      "Задайте форму зубцов и создайте свой замок.",
      "Forgia i denti come vuoi e crea una nuova serratura.",
    ],
    blocked: [
      '每齿最少一格，最多五格。',
      'Each tooth holds one to five units.',
      '各歯は1〜5段です。',
      '각 이는 1~5칸이에요.',
      'Chaque dent a de 1 à 5 unités.',
      'Ein bis fünf Einheiten je Zahn.',
      'Cada diente tiene entre una y cinco unidades.',
      'Cada dente tem de uma a cinco unidades.',
      "Mỗi răng cao từ một đến năm ô.",
      "Her diş bir ila beş kare yüksekliğinde olmalı.",
      "Tinggi tiap gigi harus satu hingga lima kotak.",
      "每齒最少一格，最多五格。",
      "Высота зубца от одной до пяти клеток.",
      "Ogni dente deve essere alto da uno a cinque quadretti.",
    ],
    hammerCount: ['锤数', 'Strikes', '打数', '두드린 횟수', 'Coups', 'Schläge', 'Golpes', 'Golpes', 'Số nhát', 'Vuruş', 'Pukulan', '錘數', 'Число ударов', 'Colpi'],
    minimum: ['最少', 'Minimum', '最短', '최소', 'Minimum', 'Minimum', 'Mínimo', 'Mínimo', 'Ít nhất', 'En az', 'Minimal', '最少', 'Минимум', 'Minimo'],
    remaining: [
      '最少还需',
      'Moves left',
      '残り最短',
      '남은 최소',
      'Minimum restant',
      'Noch nötig',
      'Mínimo restante',
      'Mínimo restante',
      "Còn ít nhất",
      "Kalan en az",
      "Minimal tersisa",
      "最少還需",
      "Осталось минимум",
      "Minimo rimasto",
    ],
    historyKeys: [
      '最近的图纸',
      'Recent codes',
      '最近の図面',
      '최근 설계',
      'Plans récents',
      'Letzte Vorlagen',
      'Códigos recientes',
      'Códigos recentes',
      "Mã gần đây",
      "Son kodlar",
      "Kode terbaru",
      "最近的圖紙",
      "Недавние коды",
      "Codici recenti",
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
    panel(t('help'), help);
    sheet.append(element('p', t('desc')), element('p', t('guide')), element('p', t('relay')));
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
    function distance(a, b) {
      let excess = 0,
        moves = 0;
      for (let i = 0; i < a.length - 1; i++) {
        excess += a[i] - b[i];
        moves += abs(excess);
      }
      return moves;
    }
    // Enumerate distinct constant-mass profiles. Within a tooth count each
    // order increases the target transport distance, including both faces.
    const patterns = [];
    for (let n = 4; n <= 7; n++) {
      const pool = [],
        base = range(n, () => 3);
      function add(a, left) {
        if (a.length === n) {
          const cost = distance(base, a);
          if (!left && cost && a.join('') !== '2433') pool.push({ a, cost });
          return;
        }
        const k = n - a.length - 1;
        for (let j = max(1, left - 5 * k); j <= min(5, left - k); j++) add([...a, j], left - j);
      }
      add([], 3 * n);
      const r = random(n * 407);
      for (let j = 0; j < 12; j++) {
        if (n === 4 && !j) {
          patterns.push([2, 4, 3, 3]);
          continue;
        }
        const cost = round((1 - Math.cos((j * pi) / 11)) * 0.5 * (Math.floor((n * n) / 2) - n + 2) + n - 3);
        let nearest = Infinity,
          choices = [];
        for (let k = 0; k < pool.length; k++) {
          const d = abs(pool[k].cost - cost);
          if (d < nearest) {
            choices = [k];
            nearest = d;
          } else if (d === nearest) choices.push(k);
        }
        patterns.push(pool.splice(choices[Math.floor(r() * choices.length)], 1)[0].a);
      }
    }
    const front = a => (S.flip ? a.map(v => 6 - v).reverse() : a);
    const dual = () => (free ? !S.edit : level >= 12);
    const pitch = () => 372 / S.a.length;
    const tx = i => 73 + pitch() * (i + 0.5),
      ty = h => 326 - h * 29;
    const faceSeed = () => (free ? 0 : level);
    const pin = j =>
      !dual() || (S.flip ? (S.a.length - 1 - j + faceSeed()) % 2 === 1 : (j + faceSeed()) % 2 === 0);
    function match() {
      const a = front(S.a),
        g = front(S.target);
      return {
        ready: distance(a, g) === 0,
        face: a.every((x, i) => x === g[i] || !pin(i)),
        correct: a.filter((x, i) => x === g[i]).length,
      };
    }
    function validMode(s, i, blank) {
      if (!blank) return !s.edit && (i >= 12 || !s.flip);
      if (s.edit) return !s.flip && s.target.every(x => x === 3);
      return s.target.some(x => x !== 3);
    }
    function reachable(s) {
      // A strike changes the minimum distance to a flat key by exactly one.
      const extra = s.moves - distance(s.a, s.a.map(() => 3));
      return extra >= 0 && extra % 2 === 0;
    }
    function possible(a, i, j) {
      return i >= 0 && j >= 0 && i < a.length && j < a.length && a[i] > 1 && a[j] < 5;
    }
    // A full intermediate tooth must push its own top piece forward
    // first. Every strike still moves one piece across one adjacent gap.
    function hammerRoute(profile, from, to) {
      if (from === to || !possible(profile, from, to)) return [];
      const a = profile.slice(), dir = Math.sign(to - from), blows = [];
      function pass(i) {
        if (i === to) return;
        const j = i + dir;
        const full = a[j] === 5;
        if (full) pass(j);
        a[i]--;
        a[j]++;
        blows.push({ from: i, to: j, a: a.slice() });
        if (!full) pass(j);
      }
      pass(from);
      return blows;
    }
    function strike(i, j) {
      const blows = hammerRoute(front(S.a), i, j);
      if (!blows.length) return flash('blocked');
      remember();
      S.a = front(blows.at(-1).a);
      S.moves += blows.length;
      const beat = blows.length === 1 ? 370 : max(125, 450 / blows.length);
      U = { blows, beat, t: reduce.matches ? 0 : beat * blows.length };
      commit();
    }
    function destination(i, x) {
      const j = clamp(Math.floor((x - 73) / pitch()), 0, S.a.length - 1);
      return i === j ? i + Math.sign(x - tx(i)) : j;
    }
    function clue() {
      const a = front(S.a),
        g = front(S.target);
      let n = distance(a, g);
      if (!n) return flash('ready');
      for (let i = 0; i < a.length; i++)
        for (let j of [i - 1, i + 1])
          if (possible(a, i, j)) {
            const b = [...a];
            b[i]--;
            b[j]++;
            if (distance(b, g) < n) {
              U = { hint: [i, j] };
              request();
              return;
            }
          }
    }
    function bear(happy = false) {
      for (let i of [-1, 1]) {
        circle(i * 52, -25, 21, '#ba805a');
        circle(i * 52, -25, 13, '#eab799');
      }
      ellipse(0, -5, 61, 47, mix(-20, -35, 7, 51, '#e6ad72', '#b87a53'), ink, 2.6);
      for (let i of [-1, 1]) {
        eye(i * 23, -7, 6.5, happy);
        ellipse(i * 37, 4, 10, 5, '#de886d', null);
      }
      ellipse(0, 15, 25, 18, '#fff0d0', null);
      ellipse(0, 5, 9, 6, dark, null);
      line('M0 11V17Q-8 25 -12 17M0 17Q8 25 12 17', dark, 2);
      path('M-53 -18Q-43 -64 -3 -60Q48 -64 53 -21Q9 -40 -53 -18Z', hues()[1], ink);
      path('M-51 -24Q-2 -43 59 -27L66 -18Q7 -30 -51 -16Z', '#acccae');
      circle(-1, -44, 10, gold);
      shine(-1, -44, 0.63, white);
    }
    function hammer(x, y, a, z = 1) {
      at(
        x,
        y,
        () => {
          box(-5, -61, 12, 86, 5, '#bb8258');
          path(
            'M-33 -72L-26 -78L27 -77L34 -69L28 -49L-30 -51Z',
            mix(0, -80, 0, -50, '#b7c4bf', '#829492'),
            ink,
            2.5,
          );
          line('M-20 -74H17M-23 -70H-9', white, 2);
          box(-11, -78, 22, 30, 5, '#9d7960');
        },
        a,
        z,
      );
    }
    function tooth(x, y, w, h, k) {
      box(x - w / 2, y, w, h, 4, mix(x - w / 2, y, x + w / 2, y, '#ffda89', k), '#875933', 2.3);
      line('M' + (x - w * 0.35) + ' ' + (y + 5) + 'h' + w * 0.53, '#fff9cb', 2.6);
    }
    function render() {
      const blow = !paintOnly && U.t > 0 ? U.blows[U.blows.length - Math.ceil(U.t / U.beat)] : null;
      const w = pitch(),
        a = blow ? blow.a : front(S.a),
        g = front(S.target),
        done = match().ready && !S.edit;
      const swing = blow ? U.t / U.beat - Math.ceil(U.t / U.beat) + 1 : 0,
        open = (paintOnly && done) || (U.test && done);
      shadow(237, 358, 190, 16);
      at(105, 74, () => bear(done), -0.07);
      hammer(170, 105, 1.18 - swing * 1.33, 0.93);
      if (dual()) {
        for (let k = 0; k < 2; k++)
          at(304 + k * 91, 65, () => {
            const b = !!k === S.flip;
            line('M-13 -5V-23A13 13 0 0 1 13 -23V-11', ink, 7);
            box(-30, -12, 60, 41, 8, b ? '#efbd69' : '#e7d8b7', ink);
            label(0, 9, k ? 'Ⅱ' : 'Ⅰ', 19);
            if (S.a.every((v, i) => (i + faceSeed()) % 2 !== k || v === S.target[i])) mark(26, -10);
          });
      }
      if (!S.edit) {
        box(55, 119, 403, 39, 12, '#7e9d98', ink, 2.5);
        line('M75 126H428', '#dbe4cc', 3);
        for (let [i, v] of g.entries())
          if (pin(i)) {
            let x = tx(i),
              y = ty(v) - 14 - (open ? 14 : 0);
            box(x - 8, 133, 16, y - 130, 5, '#d4c69f', ink);
            line(soften(range(10, j => [x + (j % 2 ? 5 : -5), 139 + ((y - 144) * j) / 9])), '#907452', 1.8);
            circle(x, y, 11, open || a[i] === v ? '#92be88' : '#fdcd81', ink, 2.3);
            dot(x, y, 4, white);
            if (!paintOnly && a[i] !== v && U.test)
              badge(x, 139, (v > a[i] ? '+' : '−') + abs(v - a[i]), red);
          }
      } else fitText(323, 101, S.a.join(' '), 28, 225);
      at(0, open ? 7 : 0, () => {
        box(38, 315, 418, 36, 9, '#d19447', ink, 2.7);
        line('M78 330H443', '#ffd778', 5);
        circle(45, 329, 34, '#e7ad5a', ink, 2.6);
        circle(45, 329, 17, white);
        for (let [i, v] of a.entries()) {
          for (let j = 1; j <= v; j++) {
            if (swing && blow.to === i && j === v) continue;
            tooth(tx(i), ty(j), w - 8, 29, j > 3 ? '#e9834c' : '#d7a04e');
          }
          if (!paintOnly) {
            for (let sign of [-1, 1]) {
              const j = i + sign;
              if (j < 0 || j >= a.length) continue;
              const on = U.hint?.[0] === i && U.hint[1] === j;
              at(
                tx(i) + sign * w * 0.21,
                388,
                () => {
                  circle(0, 0, min(20, w * 0.2), on ? green : white, on ? green : '#a48054', 1.7);
                  line('M-7 0H7L2 -5M7 0L2 5', on ? white : ink, 2.3);
                },
                0,
                sign * min(w * 0.015, 1),
                min(w * 0.015, 1),
                possible(a, i, j) ? 1 : 0.33,
              );
            }
          }
        }
      });
      if (!paintOnly && U.hint) {
        const [from, to] = U.hint;
        const x = tx(from),
          X = tx(to),
          Y = ty(a[to] + 1);
        const d =
          'M' +
          x +
          ' ' +
          (ty(a[from]) + 9) +
          ' Q' +
          (x + X) / 2 +
          ' ' +
          (min(ty(a[from]), Y) - 44) +
          ' ' +
          X +
          ' ' +
          Y;
        line(d, '#fff9ecbc', 6);
        line(d, green, 3, [4, 5]);
        dot(X, Y, 6, green);
      }
      if (U.win > 0 && !paintOnly) {
        const time = 1 - U.win / 560;
        for (let j = 0; j < 9; j++)
          shine(107 + j * 39, 184 - 93 * time + sin(j * 4) * 15, 0.58 + 0.5 * sin(time * pi));
      }
      if (!S.edit && !paintOnly) {
        const rest = distance(S.a, S.target),
          optimal = S.moves + rest === S.par;
        fitText(240, 439, t('remaining') + ' ' + rest, 18, 310, optimal ? green : red);
      }
      if (swing) {
        const q = ease(1 - swing), start = ty(a[blow.from] + 1);
        tooth(
          tx(blow.from) * (1 - q) + tx(blow.to) * q,
          start * (1 - q) + ty(a[blow.to]) * q - 75 * sin(pi * q),
          w - 9,
          28,
          '#fc8851',
        );
        for (let i = 0; i < 5; i++)
          shine(tx(blow.from) + sin(i * 4) * 28, start - 22 - 32 * (1 - swing), swing * 0.8);
      }
      if (!paintOnly && U.start != null && U.cursor != null && abs(U.cursor - tx(U.start)) >= 13) {
        const j = destination(U.start, U.cursor);
        const cost = hammerRoute(a, U.start, j).length, color = cost ? green : red;
        if (j >= 0 && j < a.length) {
          const x = tx(j), y = ty(a[j] + (cost ? 1 : 0));
          const trace = chain([[tx(U.start), ty(a[U.start]) + 13], [x, y + 13]]);
          line(trace, white, 6);
          line(trace, color, 4, [7, 5]);
          box(x - w / 2 + 4, y, w - 8, 28, 5, '#fff9dbcc', color, 2);
          label(x, y + 14, cost ? '⚒ ' + cost : '×', 17, color);
        }
      }
      if (!paintOnly && S.edit === false && level === 0 && !free && !S.moves)
        line('M103 248H183L173 238M183 248L173 258', red, 4);
      if (!paintOnly && S.edit === false && !done && dual() && match().face)
        for (let k = 0; k < 2; k++) shine(304 + k * 91, 20, 0.81);
    }
    function readCode(input) {
      const value = String(input).normalize('NFKC').trim();
      if (!/^[1-5]{6}$/.test(value)) return null;
      const a = Array.from(value, Number);
      return a.reduce((x, y) => x + y, 0) === 18 && !a.every(v => v === 3) ? a : null;
    }
    function make(arr) {
      remember();
      book.codes = [
        arr.join(''),
        ...(Array.isArray(book.codes) ? book.codes.filter(s => s !== arr.join('') && readCode(s)) : []),
      ].slice(0, 6);
      S = {
        a: arr.map(() => 3),
        target: [...arr],
        moves: 0,
        par: distance(
          arr,
          arr.map(() => 3),
        ),
        flip: false,
        edit: false,
      };
      U = {};
      commit();
    }
    function code() {
      panel(t('blueprint'), code);
      let field = element('input'),
        p = element('p', t('invalid'));
      field.type = 'text';
      // Validate the complete paste. A longer value must not open another lock.
      field.autocomplete = 'off';
      field.spellcheck = false;
      field.addEventListener('input', () => {
        p.style.color = '';
        field.removeAttribute('aria-invalid');
      });
      field.inputMode = 'numeric';
      field.value = (S.edit ? S.a : S.target).join('');
      field.style.cssText =
        'font-size:24px;letter-spacing:6px;padding:10px;border:1px solid #ba9467;border-radius:16px;width:100%;text-align:center';
      field.setAttribute('aria-label', t('blueprint'));
      sheet.append(
        field,
        p,
        button(
          t('test'),
          () => {
            const x = readCode(field.value);
            if (!x) {
              p.style.color = red;
              field.setAttribute('aria-invalid', 'true');
              field.select();
              return;
            }
            close();
            make(x);
          },
          'prime',
        ),
      );
      field.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229) {
          e.preventDefault();
          sheet.querySelector('.prime').click();
        }
      });
      if (Array.isArray(book.codes) && book.codes.length) {
        sheet.append(element('small', t('historyKeys')));
        for (let digits of book.codes.slice(0, 6))
          if (readCode(digits))
            sheet.append(
              button(digits, () => {
                close();
                make(readCode(digits));
              }),
            );
      }
    }
    let selectedTooth = 0;
    return {
      init: () => {
        const target = free ? range(6, () => 3) : patterns[level],
          a = target.map(() => 3);
        return { target: [...target], a, moves: 0, par: distance(a, target), flip: false, edit: free };
      },
      key(k, shift) {
        if (U.win) return false;
        const i = Number(k) - 1;
        selectedTooth = min(selectedTooth, S.a.length - 1);
        if (i >= 0 && i < S.a.length) selectedTooth = i;
        else if (k === 'arrowleft' || k === 'arrowright') {
          const dir = k === 'arrowleft' ? -1 : 1;
          if (shift) playAt(tx(selectedTooth) + dir * pitch() * 0.24, 388);
          else selectedTooth = clamp(selectedTooth + dir, 0, S.a.length - 1);
        } else if (k === 'f' && dual()) useTool(0);
        else if (k === 'h' && !S.edit) useTool(dual() ? 1 : 0);
        else if (k === 'b' && free) {
          useTool(dual() ? 2 : 1);
          const field = sheet.querySelector('input');
          field.focus({ preventScroll: true });
          field.select();
        }
        else return false;
        return true;
      },
      keyArt() {
        if (U.win) return;
        S.a.forEach((_, i) => keyMark(tx(i), 344, i + 1, i === min(selectedTooth, S.a.length - 1)));
      },
      draw: render,
      down(x, y) {
        if (U.win) return;
        U = {};
        let i = Math.floor((x - 73) / pitch());
        if (i < 0 || i >= S.a.length) return;
        if (y >= 359 && y <= 432) strike(i, i + (x >= tx(i) ? 1 : -1));
        else if (y >= 139 && y < 353) U.start = i;
        else if (y < 105 && dual() && x > 250) mutate(() => (S.flip = x > 348));
      },
      move(x) {
        if (U.start != null && U.from == null) U.cursor = x;
      },
      up(x) {
        if (U.start != null && U.from == null) {
          let i = U.start;
          U = {};
          if (abs(x - tx(i)) >= 13) strike(i, destination(i, x));
        }
      },
      step(dt) {
        if (U.win) {
          U.win -= dt;
          if (U.win <= 0) {
            U.win = 0;
            finished(S.moves === S.par ? 3 : S.moves <= S.par + 3 ? 2 : 1);
            return false;
          }
          return true;
        }
        if (U.t > 0) {
          U.t = max(0, U.t - dt);
          return true;
        }
      },
      tip: () =>
        t(S.edit ? 'forge' : match().ready ? 'ready' : U.test ? 'stuck' : match().face ? 'dual' : S.moves || level ? 'relay' : 'tap'),
      feedback: () => t('hammerCount') + ' ' + S.moves + ' · ' + t('minimum') + ' ' + S.par,
      status: () => (S.edit ? S.a.join(' ') : '⚒ ' + S.moves + ' / ' + S.par),
      tools: () => [
        [
          dual() ? 'flip' : free ? 'style' : 'hint',
          dual()
            ? () =>
                mutate(() => {
                  S.flip = !S.flip;
                  U = {};
                })
            : free
              ? cycle
              : clue,
          S.flip,
          !!U.win,
        ],
        ...(dual() ? [['hint', clue, false, !!U.win]] : []),
        ...(free ? [['blueprint', code, false, !!U.win]] : []),
      ],
      button: () => (S.edit ? 'branch' : 'open'),
      go() {
        if (S.edit) {
          if (S.a.every(v => v === 3)) return flash('forge');
          return make(S.a);
        }
        if (U.win) return;
        const ok = match().ready;
        U = { test: true, win: ok ? (reduce.matches ? 1 : 560) : 0 };
        if (!ok) flash(match().face ? 'dual' : 'stuck');
      },
      valid(s, i, blank) {
        let n = blank ? 6 : patterns[i].length;
        return (
          [s.a, s.target].every(
            a =>
              Array.isArray(a) &&
              a.length === n &&
              a.every(x => Number.isInteger(x) && x >= 1 && x <= 5) &&
              a.reduce((x, y) => x + y) === 3 * n,
          ) &&
          typeof s.flip === 'boolean' && typeof s.edit === 'boolean' &&
          validMode(s, i, blank) &&
          Number.isSafeInteger(s.moves) &&
          reachable(s) &&
          Number.isInteger(s.par) &&
          s.par >= 0 &&
          s.par ===
            distance(
              s.target,
              s.target.map(() => 3),
            ) &&
          (blank || (!s.edit && s.target.every((v, j) => patterns[i][j] === v)))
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
