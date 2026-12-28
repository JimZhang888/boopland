/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'gilded-flowers',
    serial = 433,
    count = 36,
    story = serial === 435;
  const extraCount = 18;
  const text = {
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria', "Phòng trưng bày", "Galeri", "Galeri", "作品冊", "Галерея", "Galleria"],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "玩法", "Как играть", "Come si gioca"],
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
      "Chơi tự do",
      "Serbest oyun",
      "Main bebas",
      "自由創作",
      "Свободная игра",
      "Gioco libero",
    ],
    next: ['下一关', 'Next', '次へ', '다음', 'Suite', 'Weiter', 'Siguiente', 'Avançar', "Tiếp", "İleri", "Lanjut", "下一關", "Далее", "Avanti"],
    done: ['完成', 'Finish', '完成', '완성', 'Finir', 'Fertig', 'Terminar', 'Concluir', "Hoàn tất", "Bitir", "Selesai", "完成", "Завершить", "Fine"],
    close: ['关闭', 'Close', '閉じる', '닫기', 'Fermer', 'Schließen', 'Cerrar', 'Fechar', "Đóng", "Kapat", "Tutup", "關閉", "Закрыть", "Chiudi"],
    back: ['继续调整', 'Edit', '手直し', '수정', 'Retoucher', 'Bearbeiten', 'Editar', 'Editar', "Sửa", "Düzenle", "Sunting", "繼續調整", "Изменить", "Modifica"],
    save: ['收藏', 'Keep', '保存', '저장', 'Garder', 'Sichern', 'Guardar', 'Salvar', "Giữ", "Sakla", "Simpan", "收藏", "Оставить", "Tieni"],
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
      "Kết thúc một mảnh và nhấn giữ để hiển thị nó ở đây.",
      "Bir parçayı bitir ve burada göstermek için Saklama'ya dokun.",
      "Selesaikan bagian dan tekan Pertahankan untuk menampilkannya di sini.",
      "完成作品後，點收藏就能留在這裡。",
      "Закончить кусок и нажмите держать, чтобы показать его здесь.",
      "Termina un pezzo e tocca Mantieni per visualizzarlo qui.",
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
      "Đã xong rồi!",
      "Hepsi bitti!",
      "Semua selesai!",
      "完成啦！",
      "Все сделано!",
      "Tutto fatto!",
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
      "Chỉ để cho chuyến thăm này. Tải xuống một bản sao để giữ nó.",
      "Bu ziyaret için sakladım. Saklamak için bir kopya indirin.",
      "Dijaga untuk kunjungan ini. Muat turun salinan untuk menyimpannya.",
      "已留在本次作品冊，下載可永久保留。",
      "Сохранил для этого визита. Загрузите копию, чтобы сохранить ее.",
      "Conservato per questa visita. Scarica una copia per conservarla.",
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
      "12 lần tạo cuối cùng",
      "Son 12 yaratılış",
      "12 penciptaan terakhir",
      "保留最近 12 件作品",
      "Последние 12 создания",
      "Ultime 12 creazioni",
    ],
    style: ['换色', 'Colors', '色替え', '색상', 'Couleurs', 'Farben', 'Colores', 'Cores', "Màu", "Renkler", "Warna", "換色", "Цвета", "Colori"],
    hint: ['提示', 'Hint', 'ヒント', '힌트', 'Indice', 'Tipp', 'Pista', 'Dica', "Gợi ý", "İpucu", "Tips", "提示", "Совет", "Aiuto"],
    view: ['欣赏', 'View', '見る', '보기', 'Voir', 'Ansehen', 'Ver', 'Ver', "Xem", "Gör", "Lihat", "欣賞", "Смотреть", "Vedi"],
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
      "Quay hoặc đổi miếng sứ để mang vàng từ đáy của một cái bát đến những bông hoa đang chờ đợi.",
      "Porselen parçalarını çevirin ya da değiştirin. Altınları bir kavanozun altından bekleyen tomurcuklara taşımak için.",
      "Putar atau tukarkan porselin untuk membawa emas dari dasar mangkuk ke umbi yang menunggunya.",
      "轉動或交換瓷片，讓金線從碗底通向花苞，沿著舊裂紋開出一樹花。",
      "Поворот или обмен фарфоровых кусков, чтобы перенести золото от основания чашки к его ожидающих побеги.",
      "Gira o scambia i pezzi di porcellana per trasportare l'oro dalla base di una ciotola ai suoi germogli in attesa.",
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
      "Nhấn để quay một mảnh một phần tư vòng. Kéo để trao đổi. Những vết nứt màu xanh lá cây dẫn đến những giọt vàng. Đóng vàng khi chúng nở hoa. Nhiều hoa hơn, nhiều ngôi sao hơn.",
      "Bir parçayı çeyrek döndürmek için dokun. Değiştirmek için çek. Teal çatlakları altın damlasına yol açar. Çiçek açtıklarında altınlayın. Daha çok çiçek, daha çok yıldız kazanır.",
      "Tekan untuk memutar sebuah bagian seperempat putaran. Seret untuk swap. Teal retak mengarah ke drop emas. Menggiling mereka ketika mereka mencapai bunga. Lebih banyak bunga menghasilkan lebih banyak bintang.",
      "點一塊轉四分之一圈，拖到另一塊上交換。藍綠色裂紋接到了碗底的金滴。連到花苞後點「點金」，花越多星星越多。",
      "Нажмите, чтобы повернуть кусок четверть оборота. Перетащите, чтобы поменять. Трещины в теале ведут к золотой капле. Позолочьте их, когда они достигнут побегов. Больше цветения зарабатывает больше звезд.",
      "Toccare per girare un pezzo di un quarto di giro. Trascinare per scambiare. Le crepe di Teal portano alla goccia d'oro. Dorateli quando raggiungono le gemme. Più fioriture guadagnano più stelle.",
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
      "Mỗi mảnh liên kết có giá một giọt. Cắt bỏ những nhánh không cần thiết trong những cái bát sau. Một gợi ý phục hồi một phần của một giải pháp có thể.",
      "Her bağlanmış parça bir damla. Daha sonraki kaplarda istemediğiniz dalları kesin. Bir ipucu olası bir çözümün bir parçasını geri getirir.",
      "Setiap bagian yang terhubung berharga satu drop. Potong cabang yang tidak diinginkan di wadah selanjutnya. Sebuah petunjuk mengembalikan satu bagian dari solusi yang mungkin.",
      "每塊連通的瓷片耗一份金。後半程限量，斷開多餘的分枝。提示會復原一塊參考拼法。",
      "Каждая связанная часть стоит 1 каплю. Обрезать нежелательные ветви в более поздних чашки. Подсказка восстанавливает один кусок возможного решения.",
      "Ogni pezzo collegato costa una goccia. Potare i rami indesiderati nelle ciotole successive. Un suggerimento ripristina un pezzo di una possibile soluzione.",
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
      "Nhấn để quay, kéo để đổi. Liên kết hạt dưới với một hạt.",
      "Dönmek için dokun, değiştirmek için çek. Alttaki damlayı bir tomurcukla bağla.",
      "Tap untuk berputar, seret untuk swap. Hidupkan bagian bawahnya ke sebuah bunga.",
      "點瓷片旋轉，拖曳交換。讓綠線從下往上接到花苞。",
      "Нажмите, чтобы повернуть, перетащите, чтобы обменяться. Присоедините нижнюю каплю к побегу.",
      "Toccare per girare, trascinare per scambiare. Collega la goccia inferiore a un germoglio.",
    ],
    gild: ['点金', 'Gild', '金を流す', '금 잇기', 'Dorer', 'Vergolden', 'Dorar', 'Dourar', "Tương ứng", "Güvenli", "Berlaku", "點金", "Гильд", "Gilda"],
    ready: [
      '点金让花开放。还能拼出更多花吗？',
      'Gild to bloom. Can you reach every bud?',
      '金を流そう。全部咲かせられるかな？',
      '금을 흘리세요. 모두 피울 수 있나요?',
      'Dorez pour fleurir. Tous les boutons sont reliés ?',
      'Vergolde die Risse. Erreichst du jede Knospe?',
      'Dora para florecer. ¿Puedes llegar a todos?',
      'Doure para florescer. Consegue alcançar todos?',
      "Đá vàng để nở hoa. Anh có thể chạm tới từng hạt không?",
      "Altın çiçek açmak. Her bir tomurcuğa ulaşabilir misin?",
      "Merah untuk berbunga. Bisakah kau mencapai setiap bunga?",
      "點金讓花開放。還能拼出更多花嗎？",
      "Позолоченное цветение. Можете ли вы достичь каждого побега?",
      "Dorato per fiorire. Riesci a raggiungere ogni gemma?",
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
      "Không đủ vàng. Cắt dây dự trữ.",
      "Çok az altın. Yedek dalları kes.",
      "Terlalu sedikit emas. Lepaskan cabang cadangan.",
      "金粉不夠，斷開多餘分枝再點金。",
      "Слишком мало золота. Отсоедините запасные ветви.",
      "Troppo poco oro. Scollegare i rami di ricambio.",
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
      "Một bông hoa nữa sẽ mang một con nhện về nhà.",
      "Bir çiçek daha açsa evde bir kurtçuklar olur.",
      "Satu lagi bunga akan membawa seekor burung tengkulak pulang.",
      "再連一朵花，燕子就回來了。",
      "Еще один цветок принесет ласточка домой.",
      "Un altro fiore porterà una rondine a casa.",
    ],
    regular: ['主线', 'Main', '本編', '기본', 'Base', 'Basis', 'Normal', 'Normal', "Chính", "Ana bölüm", "Utama", "主線", "Сюжет", "Storia"],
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
      "Bir kopyayı düzenleyin",
      "Sunting salinan",
      "開啟副本",
      "Редактирование копии",
      "Modificare una copia",
    ],
    guide2: ['参考', 'Guide', '見本', '참고', 'Modèle', 'Vorlage', 'Modelo', 'Modelo', "Hướng dẫn", "Kılavuz", "Panduan", "參考", "Правила", "Guida"],
    exit: ['返回', 'Back', '戻る', '뒤로', 'Retour', 'Zurück', 'Volver', 'Voltar', "Về", "Geri", "Kembali", "返回", "Назад", "Indietro"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    branch: ['双色釉', 'Two glazes', '双色釉', '두 유약', 'Émaux', 'Glasur', 'Esmaltes', 'Esmaltes', "Hai lớp sơn", "İki katlı", "Dua glaze", "雙色釉", "Две глазури", "Due smalti di colore"],
    rules: [
      '分开两滴釉。金线穿过圆珠，蓝线穿过方珠，分别连向上方同色花苞。少用瓷片可得三星。提示会保留尽可能多的现有走法。',
      'Route gold through the round bead and blue through the square. Reach the matching buds without mixing. Use fewer tiles for three stars. Hints adapt to your layout.',
      '金は丸い玉、青は四角い玉を通り、同じ色のつぼみへ。混ぜずに短くつなごう。ヒントは今の形に合わせます。',
      '금색은 원, 파란색은 사각 구슬을 지나 같은 색 꽃에 이어요. 섞지 않고 짧게 이으면 별 셋. 힌트가 배치에 맞춰져요.',
      'Or par la perle ronde, bleu par la carrée. Rejoignez les boutons de même couleur sans mélange. Un trajet court vaut trois étoiles. Indice adaptatif.',
      'Gold durch die runde Perle, Blau durch die eckige zur passenden Knospe. Trenne beide. Kurze Wege geben drei Sterne. Tipps passen sich an.',
      'Oro por la cuenta redonda, azul por la cuadrada. Llega a las flores sin mezclar. Menos piezas dan tres estrellas. La pista sigue tu trazado.',
      'Ouro pela conta redonda, azul pela quadrada até os botões, sem misturar. Menos peças dão três estrelas. A dica segue sua montagem.',
      "Đường vàng qua vòng tròn và đường xanh qua hình vuông. Đến những cây giống nhau mà không pha trộn. Dùng ít gạch hơn cho ba ngôi sao. Gợi ý thích nghi với bảng sắp xếp của bạn.",
      "Altın yuvarlak bileşenin içine, mavi ise kareye doğru. Karıştırmadan eşleşen tomurcuklara ulaş. Üç yıldız için daha az taş kullan. İpuçların düzenine göre ayarlanıyor.",
      "Rute emas melalui manik-manik bulat dan biru melalui persegi. Mencapai bunga yang cocok tanpa mencampur. Gunakan lebih sedikit ubin untuk tiga bintang. Petunjuk disesuaikan dengan tata letak Anda.",
      "分開兩滴釉。金線穿過圓珠，藍線穿過方珠，分別連向上方同色花苞。少用瓷片可得三星。提示會保留儘可能多的現有走法。",
      "Маршрут золота через круглый шарик и синий через квадрат. Достичь соответствующих бутонов без смешивания. Используйте меньше плитки для трех звезд. Подсказки адаптируются к вашему макету.",
      "Percorrere l'oro attraverso la perla rotonda e il blu attraverso il quadrato. Raggiungere le cime corrispondenti senza mescolare. Usa meno tessere per tre stelle. I suggerimenti si adattano al tuo layout.",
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
      "Vàng qua vòng tròn, xanh qua hình vuông. Cả hai đều giống nhau.",
      "Altın daire üzerinden, mavi kare üzerinden. İkisini de birleştir.",
      "Emas melalui lingkaran, biru melalui persegi. Sesuai dengan keduanya.",
      "金線穿圓珠，藍線穿方珠，接上同色花。",
      "Золото через круг, синий через квадрат. Соответствуйте обе бутоны.",
      "Oro tramite cerchio, blu tramite quadrato. Abbina entrambi i germogli.",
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
      "Đã pha trộn. Đi ra khỏi chỗ này.",
      "Karışık bir karışımı. Kırmızı bir çatlağı uzaklaştır.",
      "Glaze bercampur. Putar retakan merah jauh.",
      "兩種釉混在一起了，轉開紅色裂縫。",
      "Глазурь смешанная. Отверните красную трещину.",
      "Gli smalti misti. Gira una crepa rossa lontano.",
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
      "Cả hai đều nở hoa. Thử một con đường ngắn hơn cho ba ngôi sao.",
      "İkisi de çiçek açtı. Üç yıldız için daha kısa bir rota dene.",
      "Keduanya berbunga. Cobalah rute yang lebih pendek untuk tiga bintang.",
      "兩朵都開了。用更短的路爭三星。",
      "Оба цветут. Попробуйте кратчайший маршрут для трех звезд.",
      "Entrambi fiorirono. Prova un percorso più breve per tre stelle.",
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
      "Cả hai đều kết nối. Đá vàng để nở hoa.",
      "İki cam da bağlandı. Altın çiçek açmak.",
      "Kedua kaca terhubung. Merah untuk berbunga.",
      "兩色都接通了，點金讓花開。",
      "Обе глазури соединены. Позолоченное цветение.",
      "Entrambi gli smalti collegati. Dorato per fiorire.",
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
  const saveKey = 'boopland:' + slug + ':v1';
  let book = { level: 0, stars: {}, list: [], draft: null },
    blocked = false;
  try {
    let data = JSON.parse((F?.storage ?? localStorage).getItem(saveKey));
    if (data && Array.isArray(data.list) && data.stars) Object.assign(book, data);
  } catch {}
  book.extra ??= {};
  let special = !!book.draft?.special,
    level = F?.pick(count) ?? clamp(book.level | 0, 0, count - 1),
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
  function persist() {
    if (!S) return;
    if (!free && !special) book.level = level;
    book.draft = { level, free, special, S: clone(S), paletteIndex };
    try {
      (F?.storage ?? localStorage).setItem(saveKey, JSON.stringify(book));
      blocked = false;
    } catch {
      blocked = true;
    }
  }
  function remember() {
    history.push([clone(S), paletteIndex]);
    if (history.length > 48) history.shift();
  }
  function resume() {
    U = {};
    if (app.resume) app.resume();
  }
  function undo() {
    if (!history.length) return;
    [S, paletteIndex] = history.pop();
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
    $('session').textContent = F?.saveNote || '';
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    $('undo').disabled = !history.length;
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
  function start(i = level, blank = false, recover = false, variant = false) {
    special = variant && !blank;
    if (recover) i = clamp(book.draft?.level ?? i, 0, (special ? extraCount : count) - 1);
    active = null;
    history = [];
    lastFlash = '';
    level = i;
    free = blank;
    paletteIndex = i % 5;
    S = app.init();
    if (recover && book.draft && book.draft.level === i && book.draft.free === blank) {
      S = book.draft.S;
      paletteIndex = book.draft.paletteIndex | 0;
    }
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
  function handle(e) {
    if (active !== null && active !== e.pointerId) return;
    if (e.type !== 'pointerdown' && active === null) return;
    let { x, y } = eventPoint(e);
    if (e.type === 'pointerdown') {
      if (e.button !== 0 || active !== null) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      app.down?.(x, y);
    } else if (active !== null) {
      if (e.type === 'pointermove') app.move?.(x, y);
      else {
        active = null;
        app.up?.(x, y, e.type === 'pointercancel');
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
    sheet.append(element('p', t('desc')), element('p', t('guide')));
    if (text.extra) sheet.append(element('p', t('extra')));
    sheet.append(element('h2', t('branch')), element('p', t('rules')));
    sheet.append(button(t('resume'), close, 'prime'));
  }
  function visit(i, variant, blank = false) {
    if (i === level && variant === special && blank === free) return;
    const key = variant ? 'extra' : blank ? 'free' : 'main';
    book.folders ??= {};
    book.folders[special ? 'extra' : free ? 'free' : 'main'] = clone(book.draft);
    const prior = book.folders[key];
    if (prior && prior.level === i) {
      book.draft = prior;
      start(i, blank, true, variant);
    } else start(i, blank, false, variant);
  }
  function menu(variant = special) {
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
      if (story && !variant && i && !book.stars[i - 1]) b.disabled = true;
      b.append(element('small', stars((variant ? book.extra : book.stars)[i] || 0)));
      grid.append(b);
    }
    sheet.append(grid);
    if (!story)
      sheet.append(
        button(
          t('free'),
          () => {
            close();
            visit(book.folders?.free?.level ?? level, false, true);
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
        special = !!item.special;
        free = item.free;
        level = item.level;
        paletteIndex = item.paletteIndex;
        S = clone(item.S);
        history = [];
        active = null;
        lastFlash = '';
        resume();
        commit();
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
        start(free ? level : (level + 1) % limit, free, false, special);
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
      const { all } = bowl(),
        a = S.tiles;
      const score = s =>
        s.goal.reduce((total, v, j) => total + (!v || v === a[j] ? 0 : bend(v) === bend(a[j]) ? 1 : 2), 0);
      const win = all.reduce((best, t) => (score(t) < score(best) ? t : best));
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
        U = { hint: j, time: 790 };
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
        if (!special && !paintOnly && level === 0 && !honey && !hits) {
          let [x, y] = xy(p);
          at(x, y, () => line('M-25 -17A30 30 0 0 1 25 -17L23 -29M25 -17L13 -13', red, 3.4));
        }
      },
      down(x, y) {
        if (U.grow) return;
        U = { x, y, ox: x, oy: y, j: bowl().get(x, y) };
      },
      move(x, y) {
        if (U.j >= 0) {
          U.drag = dist(x, y, U.ox, U.oy) > 12;
          U.x = x;
          U.y = y;
        }
      },
      up(x, y, cancel) {
        if (U.grow) return;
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
        const { short, hits, mixed } = flow();
        if (special) return t(mixed ? 'mixed' : hits === 2 ? 'twoReady' : 'twin');
        return t(short ? 'short' : hits ? 'ready' : 'turn');
      },
      tools: () => [
        ['hint', hint, false, !!U.grow],
        ['style', cycle],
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
  $('pick').onclick = () => menu();
  $('branch').onclick = () => menu(!special);
  $('help').onclick = help;
  $('gallery').onclick = album;
  $('undo').onclick = undo;
  $('reset').onclick = () => {
    if (active === null) {
      let old = clone(S),
        colour = paletteIndex;
      start(level, free, false, special);
      history.push([old, colour]);
      refresh();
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
    view?.();
    request();
  });
  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist();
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
  start(level, !!book.draft?.free, true, special);
  fit();
})();
