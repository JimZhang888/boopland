/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'cub-keysmith',
    serial = 463,
    count = 48,
    story = serial === 442 || serial === 466;
  const text = {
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
      "Đập búa sắt vào răng liền kề, sắp xếp các cây kim và mở hai khóa với một chìa khóa hai mặt.",
      "Demiri komşu dişlere çarp, dişleri doğrul ve iki kilidi tek bir çift taraflı anahtarla aç.",
      "Hammer besi ke gigi tetangga, menyatukan pin dan membuka dua kunci dengan satu kunci dua sisi.",
      "一錘把鐵擠向隔壁，對準鎖銷，試著用一把雙面鑰匙開兩把鎖。",
      "Ужесточить молотком в соседние зубы, выравнить штифты и открыть два замка с одним двусторонним ключом.",
      "Martello ferro nei denti vicini, allineare i perni e aprire due serrature con una chiave a doppia faccia.",
    ],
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
    draft: ['未完草稿', 'Draft', '下書き', '초안', 'Brouillon', 'Entwurf', 'Borrador', 'Rascunho', "Dự thảo", "Taslak", "Draf", "未完草稿", "Проект", "Bozza"],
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
    guide: [
      '横划钥匙齿，一锤移走一格铁，让它落到相邻的一齿。也可点齿下方的箭头。齿尖对齐小圆点后试锁。',
      'Swipe a tooth sideways to move one unit of iron to its neighbor, or tap an arrow. Match the dots, then test the lock.',
      '歯を横に払うか矢印を押すと、鉄が隣に1段移ります。丸い印に合わせて試そう。',
      '이를 옆으로 쓸거나 화살표를 누르면 옆 칸으로 쇠가 한 칸 옮겨져요. 점에 맞춰 확인하세요.',
      'Glissez sur une dent ou touchez une flèche pour déplacer une unité de fer. Alignez les points puis testez.',
      'Wische über einen Zahn oder tippe einen Pfeil, um Eisen zum Nachbarn zu schlagen. Richte die Zähne an den Punkten aus.',
      'Desliza un diente o toca una flecha para pasar una unidad de hierro al vecino. Alinea los puntos y prueba.',
      'Deslize um dente ou toque na seta para mover uma unidade de ferro. Alinhe as pontas aos pontos e teste.',
      "Nhấn một răng sang bên để di chuyển một đơn vị sắt đến cạnh của nó, hoặc nhấn một mũi tên. Đặt chấm, rồi kiểm tra khóa.",
      "Bir dişi yanlara doğru sürükleyerek bir demir birimini komşusuna taşıyın veya bir ok tuşuna basın. Noktaları eşleştir, sonra kilidi test et.",
      "Seret gigi ke samping untuk memindahkan satu unit besi ke tetangganya, atau tekan panah. Sesuai dengan titik, kemudian uji kunci.",
      "橫劃鑰匙齒，一錘移走一格鐵，讓它落到相鄰的一齒。也可點齒下方的箭頭。齒尖對齊小圓點後試鎖。",
      "Проведите зубы в сторону, чтобы переместить одну единицу железа к соседям, или нажмите на стрелку. Сопоставьте точки, затем проверьте замок.",
      "Scorri un dente lateralmente per spostare un'unità di ferro al suo vicino, o toccare una freccia. Abbina i puntini, poi prova la serratura.",
    ],
    extra: [
      '双面锁只露出部分锁销。翻面后，正面升高的一齿在背面会降低。左右也会对调。锤数接近目标可得三星。',
      'Two locks show different pins. Flip the key. Raising a tooth lowers the back and reverses left and right. Match the hammer goal for three stars.',
      '二つの錠には別々のピンが見えます。裏返すと左右と高低が逆に。目標の回数で星3つ。',
      '두 자물쇠는 핀이 달라요. 뒤집으면 좌우와 높낮이가 바뀌어요. 목표 횟수로 별 셋을 받으세요.',
      'Les serrures montrent des goupilles différentes. Retournez la clé pour inverser côtés et hauteurs. Visez le nombre de coups indiqué.',
      'Zwei Schlösser zeigen verschiedene Stifte. Wenden kehrt links und rechts sowie Höhen um. Triff das Schlagziel für drei Sterne.',
      'Cada cerradura muestra otros pasadores. Al girar se invierten lados y alturas. Iguala el objetivo de golpes.',
      'Cada fechadura mostra pinos diferentes. Virar inverte lados e alturas. Acerte a meta de golpes.',
      "Hai khóa có các đầu khác nhau. Đổi chìa khóa. Đưa răng lên sẽ hạ lưng xuống và quay lại bên trái và bên phải. Đánh nhau với mục tiêu búa cho ba ngôi sao.",
      "İki kilit farklı pinler gösteriyor. Anahtarı çevir. Dişi kaldırmak sırtı aşağıya indirmeye ve sola ve sağa dönmeye neden olur. Üç yıldız için çekiç hedefine uyumlu.",
      "Dua kunci menunjukkan pin yang berbeda. Balikkan kuncinya. Mengangkat gigi menurunkan punggung dan berbalik kiri dan kanan. Sesuai dengan target palu untuk tiga bintang.",
      "雙面鎖只露出部分鎖銷。翻面後，正面升高的一齒在背面會降低。左右也會對調。錘數接近目標可得三星。",
      "Два замка показывают разные выводы. Переверните ключ. Поднятие зубов опускает спину и переворачивает направо и налево. Соответствие молот цель для трех звезд.",
      "Due serrature mostrano diversi perni. Gira la chiave. Sollevare un dente abbassa la schiena e inverte a sinistra ea destra. Abbina il martello per tre stelle.",
    ],
    branch: ['制锁', 'Design', '鍵作り', '제작', 'Créer', 'Bauen', 'Crear', 'Criar', "Thiết kế", "Tasarım", "Desain", "制鎖", "Дизайн", "Progettazione"],
    rules: [
      '锤出六齿钥匙，点制锁交给朋友。也可输入朋友的六位图纸号重建同一把锁。',
      'Forge six teeth, then choose Design and pass it on. Enter a friend’s six digits to rebuild their lock.',
      '6つの歯を作り、友達に渡そう。6桁の番号でも同じ錠を再現できます。',
      '여섯 이를 두드린 후 제작을 눌러 친구에게 주세요. 여섯 자리로도 복원돼요.',
      'Créez une clé à six dents et passez le jeu. Six chiffres permettent de recréer une serrure.',
      'Schmiede sechs Zähne und gib das Spiel weiter. Sechs Ziffern stellen ein Schloss wieder her.',
      'Crea seis dientes y pasa la llave. Seis cifras recrean la cerradura.',
      'Crie seis dentes e passe adiante. Seis dígitos recriam uma fechadura.',
      "Đào sáu răng, sau đó chọn thiết kế và truyền nó đi. Nhập sáu số của bạn để tái tạo khóa của họ.",
      "Altı diş yap, sonra Tasarım'ı seç ve onu aktar. Arkadaşınızın kilidini yeniden oluşturmak için altı rakamını girin.",
      "Buat enam gigi, lalu pilih Desain dan serahkan. Masukkan enam digit teman untuk membangun kembali kunci mereka.",
      "錘出六齒鑰匙，點制鎖交給朋友。也可輸入朋友的六點陣圖紙號重建同一把鎖。",
      "Выковывайте шесть зубов, затем выбирайте Дизайн и передайте его. Введите шестизначный код друга, чтобы восстановить его замок.",
      "Forgia sei denti, poi scegli Design e passalo a qualcun altro. Inserisci le sei cifre di un amico per ricostruire il suo blocco.",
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
      "Đưa sắt cho hàng xóm. Đặt các đầu vào các chấm.",
      "Komşuya demir at. Sonları noktalarla doğrula.",
      "Bersihkan besi ke tetangga. Jajarkan ujungnya dengan titik-titiknya.",
      "橫劃一齒，把一格鐵敲到隔壁。讓齒頂對準圓點。",
      "Перетащить железо к соседу. Выравнивайте кончики с точками.",
      "Swipe ferro a un vicino. Allineare le punte con i punti.",
    ],
    flip: ['翻面', 'Flip', '裏返す', '뒤집기', 'Retourner', 'Wenden', 'Girar', 'Virar', "Lật", "Dönüştür", "Ke dinding", "翻面", "Флип", "Capovolgi"],
    dual: [
      '翻面检查另一组锁销。两面都要对齐。',
      'Flip to check the other pins. Align both faces.',
      '裏のピンも合わせよう。',
      '뒤집어 양면을 모두 맞춰요.',
      'Retournez la clé. Alignez les deux côtés.',
      'Wende den Schlüssel. Beide Seiten müssen passen.',
      'Gira la llave. Alinea ambas caras.',
      'Vire e alinhe os dois lados.',
      "Lật để kiểm tra các đầu nối khác. Đặt hai mặt thẳng hàng.",
      "Diğer pinleri kontrol etmek için çevir. İki yüzünü de doğrultun.",
      "Flip untuk memeriksa pin lainnya. Jaga kedua wajah.",
      "翻面檢查另一組鎖銷。兩面都要對齊。",
      "Перевернуть, чтобы проверить другие выводы. Выравнить обе стороны.",
      "Capovolgi per controllare gli altri pin. Allineare entrambe le facce.",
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
      "Đầu đạn đỏ bị kẹt. Điều chỉnh răng.",
      "Kırmızı iğneler sıkışıp kaldı. Dişlerini düzelt.",
      "Pin merah terkunci. Setel gigi.",
      "紅點卡住了，按箭頭改齒高。",
      "Красные штифты застряли. Настроить зубы.",
      "Perni rossi bloccati. Regolare i denti.",
    ],
    open: ['试锁', 'Test key', '開ける', '열기', 'Essayer', 'Testen', 'Probar', 'Testar', "Khóa thử", "Test anahtarı", "Kunci Uji", "試鎖", "Тестовый ключ", "Chiave di prova"],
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
      "Tất cả đều xếp hàng. Thử chìa khóa xem.",
      "Hepsi sıralanmış. Anahtarı dene.",
      "Semua berbaris. Coba kuncinya.",
      "都對齊了，試著轉動鑰匙。",
      "Все в порядке. Попробуй ключ.",
      "Tutti allineati. Prova la chiave.",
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
      "Nhập sáu con số từ 1 đến 5, tổng cộng là 18. Ít nhất một phải khác với 3.",
      "Altı rakamı girin 1 iki 5 toplama 18. En azından bir tanesinin 3'ten farklı olması gerekir.",
      "Masukkan enam digit dari 1 sampai 5 total 18. Setidaknya satu harus berbeda dari 3.",
      "填六位 1 到 5 的數字，總和為 18，不能全是 3。",
      "Введите шесть цифр от 1 до 5, в общей сложности 18. По крайней мере, одно из них должно отличаться от 3.",
      "Inserisci sei cifre da 1 a 5 per un totale di 18. Almeno uno deve essere diverso da 3.",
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
      "Đập búa vào hình vẽ rồi làm khóa.",
      "Modelini vur, sonra kilidi yap.",
      "Hammer pola Anda, kemudian membuat kunci.",
      "先敲出你喜歡的齒形，製成新鎖。",
      "Выбить свой рисунок, а затем сделать замок.",
      "Martella il tuo modello, quindi fai la serratura.",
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
      "Mỗi răng chứa từ một đến năm đơn vị.",
      "Her diş bir ila beş birim tutar.",
      "Setiap gigi memiliki satu hingga lima unit.",
      "每齒最少一格，最多五格。",
      "Каждый зуб содержит от одной до пяти единиц.",
      "Ogni dente contiene da una a cinque unità.",
    ],
    remaining: [
      '最少还需',
      'Moves left',
      '残り最短',
      '남은 최소',
      'Minimum restant',
      'Noch nötig',
      'Mínimo restante',
      'Mínimo restante',
      "Đi sang trái",
      "Sola hareket et",
      "Pindah ke kiri",
      "最少還需",
      "Движение влево",
      "Si sposta a sinistra",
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
      "Son Kodlar",
      "Kode terbaru",
      "最近的圖紙",
      "Последние коды",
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
  let book = { level: 0, stars: {}, list: [], draft: null },
    blocked = false;
  try {
    let data = JSON.parse((F?.storage ?? localStorage).getItem(saveKey));
    if (data && Array.isArray(data.list) && data.stars) Object.assign(book, data);
  } catch {}
  let level = F?.pick(count) ?? clamp(book.level | 0, 0, count - 1),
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
  // Only archived drafts carry their own undo tail. Keep the original v1
  // document shape for the open work and skip a broken entry in isolation.
  const isIndex = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
  const draftKey = (n, blank) => (blank ? 'free' : 'main-' + n);
  function usable(d) {
    return (
      !!d &&
      isIndex(d.level, count) &&
      typeof d.free === 'boolean' &&
      !(story && d.free) &&
      d.S &&
      typeof d.S === 'object' &&
      isIndex(d.paletteIndex, 5) &&
      app.valid(d.S, d.level, d.free)
    );
  }
  function cleanTail(t, d) {
    if (!Array.isArray(t) || !usable(d)) return [];
    return t
      .slice(-48)
      .filter(x => Array.isArray(x) && x.length === 2 && usable({ ...d, S: x[0], paletteIndex: x[1] }));
  }
  function shortTail() {
    let budget = serial === 455 ? 70000 : 24000,
      from = history.length;
    while (from > 0) {
      const size = JSON.stringify(history[from - 1]).length;
      if (size > budget && from < history.length) break;
      from--;
      budget -= size;
    }
    return history.slice(from);
  }
  function restoreBook() {
    const object = o => !!o && typeof o === 'object' && !Array.isArray(o);
    const prior = object(book.folders) ? book.folders : {};
    if (!object(book.stars)) book.stars = {};
    book.stars = Object.fromEntries(
      Object.entries(book.stars).filter(
        ([k, v]) => isIndex(+k, count) && Number.isInteger(v) && v > 0 && v <= 3,
      ),
    );
    if (!isIndex(book.level, count)) book.level = 0;
    if (!isIndex(level, count)) level = book.level;
    if (!usable(book.draft)) book.draft = null;
    book.trail = cleanTail(book.trail, book.draft);
    book.list = book.list.filter(usable).slice(0, 12);
    if (book.plates)
      book.plates = Object.fromEntries(
        Object.entries(book.plates).filter(([k, d]) => usable(d) && d.level === +k),
      );
    if (book.traces && !object(book.traces)) book.traces = {};
    const saved = {};
    for (let d of [prior.main, prior.free])
      if (usable(d)) saved[draftKey(d.level, d.free)] = { draft: d, trail: [] };
    for (let entry of Object.values(book.pages || {})) {
      const d = entry?.draft;
      if (usable(d)) saved[draftKey(d.level, d.free)] = { draft: d, trail: cleanTail(entry.trail, d) };
    }
    if (book.draft) delete saved[draftKey(book.draft.level, book.draft.free)];
    book.pages = saved;
    delete book.folders;
  }
  // A tab that navigates away must never publish its stale copy over a newer
  // session. For an explicit edit, the latest edit owns this one canvas only.
  let lastPublished = null;
  function blendDisk(other) {
    if (!other || !Array.isArray(other.list) || !other.stars) return;
    for (let [i, score] of Object.entries(other.stars))
      if (isIndex(+i, count) && [1, 2, 3].includes(score)) book.stars[i] = max(score, book.stars[i] || 0);
    const unique = new Set();
    book.list = [...book.list.slice(0, 1), ...other.list.filter(usable), ...book.list.slice(1)]
      .filter(item => {
        const str = JSON.stringify(item);
        if (unique.has(str)) return false;
        unique.add(str);
        return true;
      })
      .slice(0, 12);
    if (serial === 442 && other.plates) {
      book.plates ??= {};
      for (const [i, d] of Object.entries(other.plates))
        if (usable(d) && d.level === +i && (free || +i !== level || !book.plates[i])) book.plates[i] = d;
    }
    if (serial === 466 && other.traces) book.traces = { ...other.traces, ...book.traces };
    if (serial === 463 && Array.isArray(other.codes))
      book.codes = Array.from(
        new Set([...(Array.isArray(book.codes) ? book.codes : []), ...other.codes]),
      ).slice(0, 6);
    for (const entry of [...Object.values(other.pages || {}), other]) {
      const d = entry?.draft;
      if (!usable(d) || draftKey(level, free) === draftKey(d.level, d.free)) continue;
      book.pages[draftKey(d.level, d.free)] = { draft: d, trail: cleanTail(entry.trail, d) };
    }
    if (free && isIndex(other.level, count)) book.level = other.level;
  }
  function publishWithoutConflict(passive) {
    if (F || !lastPublished) return true;
    try {
      const disk = localStorage.getItem(saveKey);
      if (disk === lastPublished) return true;
      if (passive) return false;
      if (disk) blendDisk(JSON.parse(disk));
    } catch {}
    return true;
  }
  function publish(text) {
    (F?.storage ?? localStorage).setItem(saveKey, text);
    lastPublished = text;
    blocked = false;
  }

  function writeBook() {
    // On a very small quota retry without *serialized* undo stacks only.
    // The open session keeps its history even when persistence is unavailable.
    try {
      publish(JSON.stringify(book));
    } catch {
      try {
        publish(JSON.stringify(book, (k, v) => (k === 'trail' ? undefined : v)));
      } catch {
        blocked = true;
      }
    }
  }
  function persist(passive = false) {
    if (!S || active !== null || !publishWithoutConflict(passive)) return;
    if (!free) book.level = level;
    book.draft = { level, free, S: clone(S), paletteIndex };
    book.trail = shortTail();
    writeBook();
  }
  function park() {
    if (!S) return;
    persist();
    book.pages[draftKey(level, free)] = { draft: book.draft, trail: book.trail };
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
    if (active !== null) return;
    if (app.review?.()) return app.reviewUndo?.();
    if (!history.length) return;
    [S, paletteIndex] = history.pop();
    lastFlash = '';
    resume();
    commit();
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent = (free ? t('free') : t('menu') + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent = t(!story && free ? 'regular' : 'branch');
    $('points').textContent = free ? '✧' : stars(book.stars[level] || 0);
    $('session').textContent = F?.saveNote || '';
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    const review = app.review?.();
    $('undo').disabled = review ? !app.reviewCanUndo?.() : !history.length;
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
    if (recover) i = clamp(book.draft?.level ?? i, 0, count - 1);
    active = null;
    history = [];
    lastFlash = '';
    level = i;
    free = blank;
    paletteIndex = i % 5;
    S = app.init();
    delete book.pages[draftKey(i, blank)];
    if (recover && book.draft && book.draft.level === i && book.draft.free === blank) {
      S = clone(book.draft.S);
      paletteIndex = book.draft.paletteIndex | 0;
      history = (book.trail || []).slice();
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
  let gesture = null;
  function abortGesture() {
    if (active === null) return;
    const id = active;
    active = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (gesture && !app.committed?.()) {
      [S, paletteIndex, history] = gesture;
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
      gesture = app.review?.() || app.immediate?.() ? null : [clone(S), paletteIndex, history.slice()];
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
    sheet.append(element('p', t('desc')), element('p', t('guide')));
    if (text.extra) sheet.append(element('p', t('extra')));
    if (text.rules) sheet.append(element('h2', t('branch')), element('p', t('rules')));
    sheet.append(button(t('resume'), close, 'prime'));
  }
  function visit(i, blank = false) {
    if (i === level && blank === free) return;
    park();
    const entry = book.pages[draftKey(i, blank)];
    if (entry && entry.draft.level === i) {
      book.draft = entry.draft;
      book.trail = entry.trail;
      start(i, blank, true);
    } else start(i, blank);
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
      if (book.pages[draftKey(i, false)]?.trail.length) {
        b.classList.add('draft');
        b.title = t('draft');
      }
      b.append(element('small', stars(book.stars[i] || 0)));
      grid.append(b);
    }
    sheet.append(grid);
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
    function possible(a, i, j) {
      return i >= 0 && j >= 0 && i < a.length && j < a.length && a[i] > 1 && a[j] < 5;
    }
    function strike(i, j) {
      const a = front(S.a);
      if (abs(i - j) !== 1 || !possible(a, i, j)) return flash('blocked');
      remember();
      const start = ty(a[i]);
      a[i]--;
      a[j]++;
      S.a = front(a);
      S.moves++;
      U = { from: i, to: j, t: reduce.matches ? 0 : 370, start, finish: ty(a[j]) };
      commit();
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
      const w = pitch(),
        a = front(S.a),
        g = front(S.target),
        done = match().ready && !S.edit;
      const swing = (U.t || 0) / 370,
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
            if (swing && U.to === i && j === v) continue;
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
        const q = ease(1 - swing);
        tooth(
          tx(U.from) * (1 - q) + tx(U.to) * q,
          U.start * (1 - q) + U.finish * q - 75 * sin(pi * q),
          w - 9,
          28,
          '#fc8851',
        );
        for (let i = 0; i < 5; i++)
          shine(tx(U.from) + sin(i * 4) * 28, U.start - 22 - 32 * (1 - swing), swing * 0.8);
      }
      if (!paintOnly && U.from == null && U.start != null && U.cursor != null) {
        line(
          chain([
            [tx(U.start), 302],
            [U.cursor, 302],
          ]),
          green,
          5,
          [6, 5],
        );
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
      field.maxLength = 6;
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
        if (e.key === 'Enter') sheet.querySelector('.prime').click();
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
    return {
      init: () => {
        const target = free ? range(6, () => 3) : patterns[level],
          a = target.map(() => 3);
        return { target: [...target], a, moves: 0, par: distance(a, target), flip: false, edit: free };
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
          if (abs(x - tx(i)) >= 13) strike(i, i + (x > tx(i) ? 1 : -1));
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
        t(S.edit ? 'forge' : match().ready ? 'ready' : U.test ? 'stuck' : match().face ? 'dual' : 'tap'),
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
        ],
        ...(dual() ? [['hint', clue]] : []),
        ...(free ? [['blueprint', code]] : []),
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
          Number.isInteger(s.moves) &&
          s.moves >= 0 &&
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
    view?.();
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
