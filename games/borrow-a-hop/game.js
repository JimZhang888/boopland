/* Boopland · 跟青蛙借一跳 */
(() => {
  'use strict';
  const slug = 'borrow-a-hop',
    count = 36;
  const text = {
    title: [
      '跟青蛙借一跳',
      'Borrow a Hop',
      'カエルにジャンプを借りよう',
      '개구리에게 점프를 빌려요',
      'Emprunte un bond',
      'Ein Sprung auf Leihbasis',
      'Un salto prestado',
      'Um salto emprestado',
      "Mượn ếch một bước nhảy",
      "Kurbağa sıçrayışı",
      "Pinjam Lompatan Katak",
      "跟青蛙借一跳",
      "Прыжок взаймы",
      "Salto in prestito",
    ],
    desc: [
      '揭下青蛙的跳跃轨迹，贴给木筏载小兔过河，也能让石子跃起敲铃。',
      'Peel off a frog’s leap and give it to a raft to carry Bunny across, or send a pebble up to ring a bell.',
      'カエルのジャンプをはがし、いかだに貼ってウサギを運ぼう。石に貼れば鐘が鳴るよ。',
      '개구리의 점프를 떼어 뗏목에 붙여 토끼를 건네거나 돌을 튀겨 종을 울리세요.',
      'Collez le saut de la grenouille sur un radeau pour transporter Lapin ou sur un caillou pour sonner la cloche.',
      'Leihe dir den Sprung des Froschs. Lass ein Floß den Hasen übersetzen oder einen Stein die Glocke läuten.',
      'Presta el salto de la rana a una balsa para cruzar con Conejo o a una piedra para tocar la campana.',
      'Empreste o salto do sapo à jangada para levar o coelho ao outro lado ou a uma pedra para tocar o sino.',
      "Lột vỏ nhảy của ếch và đưa nó cho một con bè để mang Bunny qua, hoặc gửi một viên sỏi lên để rung chuông.",
      "Kurbağanın atlamasını çıkarıp Tavşan'ı taşımak için salına ver, ya da bir çubuk gönder de bir çan çalsın.",
      "Kulit off lompatan katak dan memberikannya ke rakit untuk membawa Bunny sepanjang, atau mengirim batu untuk berdering lonceng.",
      "揭下青蛙的跳躍軌跡，貼給木筏載小兔過河，也能讓石子躍起敲鈴。",
      "Отделите прыжок лягушки и дайте его плоту, чтобы перенести Кролика через, или отправить галька, чтобы звонить в колокол.",
      "Stacca il salto di una rana e dallo a una zattera per trasportare Bunny, oppure invia un ciottolo per far suonare una campana.",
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
    guided: [
      '使用提示的路线会标上「?」，最高两星。重来可独立挑战，已存的独立最佳会保留。',
      'A ? marks hints. These runs earn at most two stars. Restart to try unaided. Your best solo route is kept.',
      'ヒント使用は「?」印で星二つまで。やり直して自力で挑戦。自力のベストは残ります。',
      '힌트 사용 시 ? 표시와 별 두 개가 최대예요. 다시 시작해 혼자 도전하세요. 최고 기록은 유지돼요.',
      'Un ? signale les indices, avec deux étoiles au plus. Rejouez sans aide. Votre meilleur parcours reste enregistré.',
      'Mit Tipp erscheint ein ? und es gibt höchstens zwei Sterne. Starte für einen eigenen Versuch neu. Dein bester Weg bleibt.',
      'Con pistas aparece ? y ganas dos estrellas como máximo. Reinicia para jugar sin ayuda. Tu mejor ruta se conserva.',
      'Com dicas aparece ? e o máximo é duas estrelas. Reinicie para jogar sem ajuda. Sua melhor rota fica salva.',
      "A? marks hints. Những đường đua này có thể đạt được tối đa hai ngôi sao. Để thử lại mà không cần trợ giúp. Đường đi tốt nhất của anh vẫn được giữ.",
      "A? işaretler ipucu. Bu yürüyüşler en fazla iki yıldız kazanır. Yardımsız denemek için yeniden başlat. En iyi solo rotanız korunmuş.",
      "A? tanda petunjuk. Jalanan ini memperoleh paling banyak dua bintang. Mulai kembali untuk mencoba tanpa bantuan. Rute solo terbaikmu tetap terjaga.",
      "使用提示的路線會標上「?」，最高兩星。重來可獨立挑戰，已存的獨立最佳會保留。",
      "A? обозначает подсказки. Эти прохождения получают максимум две звезды. Перезапустить, чтобы попробовать самостоятельно. Ваш лучший маршрут сохраняется.",
      "A ? segna suggerimenti. Queste piste guadagnano al massimo due stelle. Riavvia per provare senza aiuto. Il tuo miglior percorso da solista viene mantenuto.",
    ],
    best: [
      '本关独立最佳',
      'Best solo route',
      '自力ベスト',
      '혼자서 최고 기록',
      'Meilleur sans aide',
      'Bester eigener Weg',
      'Mejor sin ayuda',
      'Melhor sem ajuda',
      "Đường đi đơn giản nhất",
      "En iyi solo rota",
      "Rute solo terbaik",
      "本關獨立最佳",
      "Лучший одиночный маршрут",
      "Miglior percorso solo",
    ],
    temporary: [
      '本次进度只在当前页面保留。',
      'Progress lasts until you leave this page.',
      '進行状況はこのページを閉じるまでです。',
      '페이지를 닫으면 진행 기록이 사라져요.',
      'Progression conservée sur cette page seulement.',
      'Fortschritt bleibt nur auf dieser Seite.',
      'El progreso dura mientras esta página siga abierta.',
      'O progresso dura até você deixar esta página.',
      "Tiến trình sẽ kéo dài cho đến khi bạn rời trang này.",
      "İlerleme bu sayfadan ayrılana kadar devam eder.",
      "Progres berlangsung sampai Anda meninggalkan halaman ini.",
      "本次進度只在當前頁面保留。",
      "Прогресс продолжается до тех пор, пока вы не покинете эту страницу.",
      "Il progresso dura fino a quando non si lascia questa pagina.",
    ],
    guide: [
      '点青蛙、蜗牛或弹簧，借走整条动作。也可以把轨迹直接拖给乘客。拖动下方滑块平移起点，虚线在首次碰撞处停下。',
      'Tap a frog, snail or spring, or drag its motion onto your cargo. Slide the knob to shift the start. The line stops at first contact.',
      'カエル、カタツムリ、バネをタップするか荷物にドラッグ。下のつまみで始点をずらす。点線は最初の接触まで。',
      '개구리, 달팽이, 용수철을 탭하거나 짐으로 끌어요. 아래 손잡이로 출발점을 옮겨요. 점선은 첫 접촉까지 보여요.',
      'Touchez ou glissez la grenouille, l’escargot ou le ressort sur la charge. Déplacez le curseur. Le tracé s’arrête au premier contact.',
      'Tippe auf Frosch, Schnecke oder Feder oder ziehe sie zur Fracht. Der Regler verschiebt den Start. Die Spur endet beim ersten Kontakt.',
      'Toca o arrastra la rana, el caracol o el muelle a la carga. Desliza el control de salida. La línea llega al primer contacto.',
      'Toque ou arraste o sapo, o caracol ou a mola até a carga. Mova o controle de partida. A linha vai até o primeiro contato.',
      "Nhấn vào một con ếch, ốc sên hoặc lốp xe, hoặc kéo chuyển động của nó lên hàng hóa của bạn. Đẩy nút để chuyển sang khởi động. Đường dây dừng lại khi tiếp xúc đầu tiên.",
      "Kurbağa, salyangoz veya yaylayı dokun, ya da hareketini yükünüze çek. Başlama zamanına göre düğmeyi kaydır. İlk temasta hat durur.",
      "Sentuh katak, siput atau musim semi, atau seret gerakannya ke kargo Anda. Seret tombol untuk memindahkan awal. Jalur berhenti pada kontak pertama.",
      "點青蛙、蝸牛或彈簧，借走整條動作。也可以把軌跡直接拖給乘客。拖曳下方滑塊平移起點，虛線在首次碰撞處停下。",
      "Нажмите лягушку, улитку или весну, или перетащите его движение на груз. Сдвиньте ручку, чтобы сменить начало. Линия останавливается при первом контакте.",
      "Tocca una rana, una lumaca o una molla, o trascina il suo movimento sul tuo carico. Far scorrere la manopola per spostare l'inizio. La linea si ferma al primo contatto.",
    ],
    extra: [
      '目标会滑动时，点时钟切换出发时刻。虚线圆圈是抵达时的位置。先碰到接力篮，再借下一条轨迹。',
      'For moving targets, tap the clock to change departure. The dotted ring shows the arrival position. Catch the basket, then borrow again.',
      '動く的は時計で出発時刻を変えよう。点線の輪が到着時の位置。かごに着いたら次の動きを借りよう。',
      '움직이는 목표는 시계로 출발 시간을 바꿔요. 점선 원은 도착 시 위치예요. 바구니에서 새 동작을 빌려요.',
      'Pour une cible mobile, changez l’heure avec l’horloge. Le cercle pointillé indique sa position à l’arrivée. Changez de trajet au panier.',
      'Bei bewegten Zielen ändert die Uhr die Startzeit. Der gestrichelte Ring zeigt die Endposition. Am Korb erneut ausleihen.',
      'Para metas móviles, cambia la hora con el reloj. El aro punteado señala la posición al llegar. En la cesta toma otro impulso.',
      'Para alvos móveis, mude a hora no relógio. O aro pontilhado indica a posição na chegada. Pegue outro impulso na cesta.',
      "Đối với mục tiêu di chuyển, nhấn đồng hồ để thay đổi điểm khởi hành. Vòng chấm biểu thị vị trí đến. Bắt cái rổ, rồi mượn lại.",
      "Hareketli hedefler için, saatin çıkış noktasını değiştirmek için dokun. Noktalı halka, ulaşım konumunu gösterir. Seti yakala, sonra tekrar ödünç al.",
      "Untuk target bergerak, tekan jam untuk mengubah keberangkatan. Cincin bertitik menunjukkan posisi kedatangan. Tangkap keranjang, lalu pinjam lagi.",
      "目標會滑動時，點時鐘切換出發時刻。虛線圓圈是抵達時的位置。先碰到接力籃，再借下一條軌跡。",
      "Для движущихся целей, нажмите на часы, чтобы изменить отправление. Пунктирное кольцо показывает место прибытия. Поймай корзину, а потом снова займи.",
      "Per gli obiettivi in movimento, toccare l'orologio per cambiare la partenza. L'anello tratteggiato indica la posizione di arrivo. Prendi il cestino, poi prendilo di nuovo in prestito.",
    ],
    rules: [
      '过关、全程不失手、每次都落在中心，各得一星。提示会直接摆好一步。',
      'Earn a star each for finishing, avoiding misses and landing on every center. Hint sets up one move.',
      'クリア、ミスなし、毎回中央に着地で星一つずつ。ヒントで一手をセット。',
      '완주, 실수 없기, 모두 중앙에 착지하면 각각 별 하나씩. 힌트는 한 수를 맞춰 줘요.',
      'Une étoile pour finir, une sans échec et une pour tous les centres. L’indice prépare un coup.',
      'Je ein Stern für den Abschluss, keine Fehler und alle Treffer in die Mitte. Der Tipp bereitet einen Zug vor.',
      'Una estrella por terminar, otra por no fallar y otra por acertar todos los centros. La pista prepara un paso.',
      'Uma estrela por concluir, outra por não errar e outra por acertar todos os centros. A dica prepara um passo.',
      "Tạo ra một ngôi sao cho mỗi lần hoàn thành, tránh nhầm và hạ cánh trên mỗi trung tâm. Hint sắp xếp một bước.",
      "Her bitiş, kaçırma ve her merkeze iniş için bir yıldız kazanın. İpucu bir hareketi başlatıyor.",
      "Dapatkan bintang untuk menyelesaikan, menghindari kegagalan dan mendarat di setiap pusat. Hint membuat satu gerakan.",
      "過關、全程不失手、每次都落在中心，各得一星。提示會直接擺好一步。",
      "Заработать звезду каждый для завершения, избегая промахов и посадки на каждом центре. Подсказка устанавливает один ход.",
      "Guadagna una stella per finire, evitare errori e atterrare su ogni centro. Il suggerimento imposta una mossa.",
    ],
    frog: ['青蛙', 'Frog', 'カエル', '개구리', 'Grenouille', 'Frosch', 'Rana', 'Sapo', "Ếch", "Kurbağa", "Kadal", "青蛙", "Лягушка", "Rana"],
    snail: ['蜗牛', 'Snail', 'カタツムリ', '달팽이', 'Escargot', 'Schnecke', 'Caracol', 'Caracol', "Ốc", "Salyangoz", "Siput", "蝸牛", "Улитка", "Lumaca"],
    spring: ['弹簧', 'Spring', 'バネ', '용수철', 'Ressort', 'Feder', 'Muelle', 'Mola', "Nhảy", "Yavaş", "Jump", "彈簧", "Весна", "Primavera"],
    branch: ['潮汐版', 'Tides', '潮の変化', '밀물', 'Marées', 'Gezeiten', 'Mareas', 'Marés', "Thủy triều", "Geçit", "Air pasang", "潮汐版", "Приливы", "Maree"],
    plain: ['原路线', 'Classic', '基本', '기본', 'Classique', 'Klassisch', 'Clásico', 'Clássico', "Cổ điển", "Klasik", "Klasik", "原路線", "Классика", "Classico"],
    launch: ['出发', 'Go!', '出発', '출발', 'Partir', 'Los!', '¡Vamos!', 'Ir!', "Đi!", "Başla!", "Mulai!", "出發", "Старт!", "Via!"],
    raft: [
      '点青蛙借一跳，让小兔越过木桩，落在旗子处。',
      'Tap Frog to hop over the post and land Bunny at the flag.',
      'カエルを押して杭を越え、旗に着地。',
      '개구리를 눌러 말뚝을 넘고 깃발에 도착해요.',
      'Touchez la grenouille pour passer le pieu jusqu’au drapeau.',
      'Tippe auf Frosch, um über den Pfahl zur Fahne zu springen.',
      'Toca la rana para saltar el poste y llegar a la bandera.',
      'Toque no sapo para pular o poste até a bandeira.',
      "Nhấn Frog để nhảy qua cột và hạ cánh Bunny tại cờ.",
      "Kurbağa'yı vurun, postanın üzerine zıplayın ve Bayrak'a Tavşan'ı indiriniz.",
      "Tap Frog untuk melompat di atas pos dan landas Bunny di bendera.",
      "點青蛙借一跳，讓小兔越過木樁，落在旗子處。",
      "Нажмите лягушка прыгать через пост и земли Bunny на флаге.",
      "Tocca Rana per saltare sopra il palo e atterrare Bunny alla bandiera.",
    ],
    ferry: [
      '借一条轨迹，把小兔送到旗子处。',
      'Borrow a move to carry Bunny to the flag.',
      '動きを借りてウサギを旗まで運ぼう。',
      '동작을 빌려 토끼를 깃발에 보내요.',
      'Transportez Lapin jusqu’au drapeau.',
      'Leih dir einen Weg zum Fähnchen.',
      'Lleva al conejo a la bandera.',
      'Leve o coelho até a bandeira.',
      "Mượn một bước để mang Bunny đến cờ.",
      "Bunny'yi bayrağa taşımak için bir hareket ödünç al.",
      "Meminjamkan gerakan untuk membawa Bunny ke bendera.",
      "借一條軌跡，把小兔送到旗子處。",
      "Одолжите ход, чтобы нести Bunny к флагу.",
      "Prendere in prestito una mossa per portare Bunny alla bandiera.",
    ],
    bell: [
      '石子先撞铃，再落到红色踏板。',
      'Ring the bell with the pebble, then land on the red pad.',
      '石で鐘を鳴らして赤い台に着地。',
      '돌로 종을 울리고 빨간 발판에 착지해요.',
      'Faites sonner la cloche et visez la plaque rouge.',
      'Läute die Glocke und lande auf der roten Platte.',
      'Haz sonar la campana y cae en el botón rojo.',
      'Toque o sino com a pedra e caia no botão vermelho.',
      "Đóng chuông với sỏi, rồi hạ cánh xuống mặt đất.",
      "Taşla zini çal ve sonra kırmızı yere in.",
      "Berderingkan bel dengan batu, lalu mendarat di pad merah.",
      "石子先撞鈴，再落到紅色踏板。",
      "Позвоните в колокол с галечной, а затем приземлиться на красной подушке.",
      "Suona la campana con il ciottolo, poi atterra sul pad rosso.",
    ],
    gear: [
      '让齿轮从挡板下滚进齿槽。',
      'Roll the gear under the barrier into its socket.',
      '歯車を柵の下からくぼみへ。',
      '톱니바퀴를 장벽 밑으로 굴려 홈에 넣어요.',
      'Roulez sous la barrière jusqu’au logement.',
      'Rolle das Rad unter der Sperre in die Fassung.',
      'Rueda el engranaje bajo la barrera hasta el hueco.',
      'Role a engrenagem por baixo da barreira até o encaixe.',
      "Đưa thiết bị dưới hàng rào vào chỗ gắn.",
      "Bariyer altındaki ekipmanı soketlerine doğru döndür.",
      "Gulungkan alat di bawah penghalang ke dalam soketnya.",
      "讓齒輪從擋板下滾進齒槽。",
      "Закрутите цепь под барьером в ее гнездо.",
      "Avvolgi l'attrezzo sotto la barriera nella sua presa.",
    ],
    relay: [
      '接住啦！从篮子里再借一次。',
      'Caught! Borrow a new move from the basket.',
      '成功！かごから次の動きへ。',
      '잡았어요! 바구니에서 한 번 더 빌려요.',
      'Attrapé ! Nouvel élan depuis le panier.',
      'Erwischt! Vom Korb aus neu starten.',
      '¡Lo tienes! Toma otro impulso desde la cesta.',
      'Pegou! Outro impulso a partir da cesta.',
      "Bắt được rồi! Mượn một động tác mới từ rổ.",
      "Yakalandın! Senden yeni bir hareket ödünç al.",
      "Ditangkap! Meminjamkan gerakan baru dari keranjang.",
      "接住啦！從籃子裡再借一次。",
      "Попался! Заимствовать новый ход из корзины.",
      "Preso! Prendi in prestito una nuova mossa dal cestino.",
    ],
    pass: [
      '先把乘客传给篮子，再从那里出发。',
      'Reach the basket first. Launch again from there.',
      'まずかごへ。そこでもう一度出発。',
      '먼저 바구니로 보내고 다시 출발해요.',
      'Visez le panier, puis repartez de là.',
      'Erst zum Korb, dann weiter.',
      'Primero ve a la cesta y vuelve a salir.',
      'Alcance a cesta e saia de lá.',
      "Đến rổ trước đi. Bắn lại từ đó.",
      "Önce sepete ulaş. Oradan tekrar fırlat.",
      "Mencapai keranjang pertama. Meluncurkan lagi dari sana.",
      "先把乘客傳給籃子，再從那裡出發。",
      "Достичь корзины первым. Запустите снова оттуда.",
      "Raggiungere il cesto prima. Avvia di nuovo da lì.",
    ],
    blocked: [
      '碰到挡板了，试试换轨迹或挪动滑块。',
      'Blocked. Try another motion or shift the slider.',
      '柵に当たった。動きか始点を変えよう。',
      '막혔어요. 동작이나 출발점을 바꿔요.',
      'Obstacle ! Changez le mouvement ou le départ.',
      'Blockiert. Andere Bewegung oder Startposition versuchen.',
      'Obstáculo. Cambia el movimiento o el inicio.',
      'Bloqueio. Mude o movimento ou a partida.',
      "Bị chặn. Thử chuyển động khác hoặc di chuyển thanh trượt.",
      "Engellendi. Başka bir hareket deneyin ya da kaydırıcıyı hareket ettirin.",
      "Terblokir. Coba gerakan lain atau pindahkan slider.",
      "碰到擋板了，試試換軌跡或挪動滑塊。",
      "Заблокировано. Попробуйте другое движение или переместить ползунок.",
      "Bloccato. Prova un altro movimento o sposta il cursore.",
    ],
    short: [
      '落点偏了，看看虚线终点和目标的距离。',
      'Off target. Compare the dotted endpoint to the landing pad.',
      '着地がずれた。点線の終点と台の距離を確認。',
      '빗나갔어요. 점선 끝과 발판을 비교해요.',
      'Raté. Comparez le bout du tracé à la cible.',
      'Verfehlt. Vergleiche das Ende der Linie mit dem Ziel.',
      'Fallaste. Compara el final de la línea y la meta.',
      'Errou. Compare o fim da linha com o alvo.',
      "Không đúng mục tiêu. So sánh điểm cuối chấm với đường băng hạ cánh.",
      "Hedef dışı. Noktalı son noktayı iniş alanıyla karşılaştır.",
      "Luar target. Bandingkan titik akhir yang bertitik dengan landasan pendaratan.",
      "落點偏了，看看虛線終點和目標的距離。",
      "Нет цели. Сравните пунктирную конечную точку с посадочным полем.",
      "Fuori bersaglio. Confronta l'endpoint tratteggiato con il pad di atterraggio.",
    ],
    catchMiss: [
      '错过了接力篮，调整起点再试。',
      'Basket missed. Adjust the start and try again.',
      'かごに届かない。始点を変えよう。',
      '바구니를 놓쳤어요. 시작점을 바꿔요.',
      'Panier manqué. Ajustez le départ.',
      'Korb verfehlt. Verschiebe den Start.',
      'Cesta perdida. Ajusta la salida.',
      'Perdeu a cesta. Ajuste o início.',
      "Bóng trượt. Điều chỉnh thời gian bắt đầu và thử lại.",
      "Sepet kaçtı. Başlangıç zamanına göre ayarla ve tekrar dene.",
      "Basket terlewat. Atur awal dan coba lagi.",
      "錯過了接力籃，調整起點再試。",
      "Корзина промахнулась. Настройте начало и попробуйте еще раз.",
      "Basket mancato. Regolare l'inizio e riprovare.",
    ],
    silent: [
      '落地了，可是铃还没响。',
      'You landed, but the bell is silent.',
      '着地したけど鐘が鳴っていない。',
      '착지했지만 종이 울리지 않았어요.',
      'Bien posé, mais la cloche n’a pas sonné.',
      'Gelandet, doch die Glocke blieb still.',
      'Aterrizaste, pero la campana no sonó.',
      'Pousou, mas o sino não tocou.',
      "Anh đã hạ cánh, nhưng chuông vẫn im lặng.",
      "İndirildiniz ama çan sessiz.",
      "Kau mendarat, tapi belnya diam.",
      "落地了，可是鈴還沒響。",
      "Вы приземлились, но колокол молчит.",
      "Sei atterrato, ma la campana è silenziosa.",
    ],
    landed: [
      '稳稳落地！',
      'Safe landing!',
      '着地成功！',
      '착지 성공!',
      'Bien posé !',
      'Sicher gelandet!',
      '¡Buen aterrizaje!',
      'Bom pouso!',
      "Hạ cánh an toàn!",
      "Güvenli iniş!",
      "Pendaratan aman!",
      "穩穩落地！",
      "Безопасная посадка!",
      "Atterraggio sicuro!",
    ],
    timing: [
      '点下方时钟改变出发时刻，让落点对准滑动的目标。',
      'Tap the clock below to time your landing on the sliding goal.',
      '下の時計で動く的に合わせよう。',
      '아래 시계로 움직이는 목표에 맞춰요.',
      'Touchez l’horloge du bas pour viser la cible mobile.',
      'Tippe unten auf die Uhr, um das Ziel abzupassen.',
      'Toca el reloj para acertar en la meta móvil.',
      'Toque no relógio para acertar o alvo móvel.',
      "Nhấn vào đồng hồ bên dưới để tính thời gian hạ cánh trên mục tiêu trượt.",
      "Aşağıdaki saatin üzerine dokunarak, kaydırma hedefine inişinizin zamanına ulaşın.",
      "Tekan jam di bawah untuk waktu pendaratan Anda pada target slide.",
      "點下方時鐘改變出發時刻，讓落點對準滑動的目標。",
      "Нажмите на часы ниже, чтобы время посадки на раздвижной цели.",
      "Toccare l'orologio qui sotto per il tempo di atterraggio sulla porta scorrevole.",
    ],
    shift: [
      '拖下方滑块，平移整条轨迹，对准目标中心。',
      'Move the lower slider to align the trail with the target center.',
      '下のつまみで軌道を的の中心に合わせよう。',
      '아래 손잡이로 궤적을 목표 중앙에 맞춰요.',
      'Déplacez le curseur pour viser le centre.',
      'Verschiebe die Bahn mit dem Regler zur Zielmitte.',
      'Mueve el control inferior para apuntar al centro.',
      'Use o controle para mirar no centro.',
      "Đưa thanh trượt xuống để sắp xếp đường đi với trung tâm mục tiêu.",
      "İzleri hedef merkeze doğrulamak için alttaki kaydırıcıyı hareket ettirin.",
      "Pindah slider bawah untuk menyatukan jejak dengan pusat target.",
      "拖下方滑塊，平移整條軌跡，對準目標中心。",
      "Переместите нижний ползунок, чтобы выравнить след с центром цели.",
      "Spostare il cursore inferiore per allineare il percorso con il centro del target.",
    ],
    exit: [
      '结束回放',
      'End replay',
      '再生を終了',
      '재생 종료',
      'Fin de lecture',
      'Film beenden',
      'Salir del vídeo',
      'Sair do vídeo',
      "Hủy",
      "Çıkar",
      "Akhir pemutaran ulang",
      "結束回放",
      "Конец повтора",
      "Fine della riproduzione",
    ],
    records: [
      '过关后，最多保留最近六段成功路线。',
      'Your six most recent winning routes appear here.',
      '最新の成功ルートを6件まで保存。',
      '최근 성공 경로 6개를 저장해요.',
      'Vos six derniers parcours gagnants.',
      'Deine letzten sechs erfolgreichen Wege.',
      'Se guardan tus seis últimas rutas ganadoras.',
      'Suas seis últimas rotas vencedoras ficam aqui.',
      "Sáu đường thắng gần đây nhất của bạn xuất hiện ở đây.",
      "En son kazandığınız altı rota burada görüntülenir.",
      "Enam rute kemenangan terbaru Anda muncul di sini.",
      "過關後，最多保留最近六段成功路線。",
      "Здесь отображаются шесть последних выигрышных маршрутов.",
      "Qui vengono visualizzati i sei percorsi vincenti più recenti.",
    ],
    nudgeL: ['左移', 'Left', '左へ', '왼쪽', 'Gauche', 'Links', 'Izquierda', 'Esquerda', "Trái", "Sol", "Kiri", "左移", "Влево", "Sinistra"],
    nudgeR: ['右移', 'Right', '右へ', '오른쪽', 'Droite', 'Rechts', 'Derecha', 'Direita', "Phải", "Sağ", "Kanan", "右移", "Вправо", "Destra"],
    normal: [
      '正常速度',
      'Normal speed',
      '通常速度',
      '기본 속도',
      'Vitesse normale',
      'Normaltempo',
      'Velocidad normal',
      'Velocidade normal',
      "Tốc độ bình thường",
      "Normal hız",
      "Kecepatan Normal",
      "正常速度",
      "Нормальная скорость",
      "Velocità normale",
    ],
    slow: [
      '慢动作',
      'Slow motion',
      'スロー',
      '슬로 모션',
      'Ralenti',
      'Zeitlupe',
      'Cámara lenta',
      'Câmera lenta',
      "Chậm",
      "Yavaş hareketli",
      "Slow motion",
      "慢動作",
      "Замедленное движение",
      "Al rallentatore",
    ],
    socket: [
      '借下一条轨迹，让齿轮落进齿槽。',
      'Borrow a new move to reach the gear socket.',
      '次の動きを借りて歯車をくぼみへ。',
      '다음 동작으로 톱니바퀴를 홈에 넣어요.',
      'Nouvel élan pour placer la roue dans son logement.',
      'Leihe einen neuen Weg in die Fassung.',
      'Usa otro impulso para llegar al hueco del engranaje.',
      'Pegue outro impulso até o encaixe da engrenagem.',
      "Mượn một cách mới để đến được chỗ gắn máy.",
      "Yeni bir hareket ödünç alarak, vites kutusuna ulaş.",
      "Meminjamkan gerakan baru untuk mencapai soket gear.",
      "借下一條軌跡，讓齒輪落進齒槽。",
      "Заимствуйте новый ход, чтобы добраться до гнезда зубчатой передачи.",
      "Prendere in prestito una nuova mossa per raggiungere la presa di marcia.",
    ],
    voyage: ['远航', 'Voyage', '航海', '항해', 'Voyage', 'Reise', 'Travesía', 'Travessia', "Du lịch", "Seyahat", "Perjalanan", "遠航", "Путевые расходы", "Viaggi"],
    depart: [
      '新航线',
      'New route',
      '新しい航路',
      '새 항로',
      'Nouveau trajet',
      'Neue Route',
      'Nueva ruta',
      'Nova rota',
      "Đường mới",
      "Yeni rota",
      "Rute baru",
      "新航線",
      "Новый маршрут",
      "Nuova rotta",
    ],
    stake: [
      '双倍挑战',
      'Double stakes',
      '倍チャレンジ',
      '두 배 도전',
      'Double mise',
      'Verdoppeln',
      'Doble reto',
      'Dobrar',
      "Đặt cược gấp đôi",
      "İki katlı bahis",
      "Tantangan ganda",
      "雙倍挑戰",
      "Двойные ставки",
      "Doppie puntate",
    ],
    tripRules: [
      '六站九跳，共用三颗心，不设提示和撤销。连续落在中心会加分。出发前可选双倍，若偏离中心就失去一颗心且本跳不得分。',
      'Six stops, nine launches, three hearts. No hints or undo. Chain center hits for bonuses. Double stakes doubles a center hit. Otherwise lose one heart and earn nothing on that jump.',
      '6駅9回、ライフ3。ヒントと戻す操作はなし。連続で中央に着地すると加点。倍にすると中央で2倍、それ以外は得点なしでハートを1失う。',
      '여섯 정거장, 아홉 번의 출발, 하트 세 개. 힌트와 되돌리기 없이 중앙 연속 착지로 점수를 쌓아요. 두 배 도전은 중앙만 두 배, 빗나가면 점수 없이 하트 하나를 잃어요.',
      'Six étapes, neuf élans, trois cœurs. Ni indice ni retour. Enchaînez les centres. Double mise double les points au centre, sinon vous perdez un cœur et ne marquez rien.',
      'Sechs Etappen, neun Starts, drei Herzen. Keine Tipps oder Rückzüge. Mittentreffer in Folge geben Boni. Verdoppeln zählt nur in der Mitte, sonst verlierst du ein Herz und bekommst keine Punkte.',
      'Seis paradas, nueve salidas, tres vidas. Sin pistas ni deshacer. Encadena centros para sumar. El doble reto duplica el centro, pero si fallas pierdes una vida y no puntúas.',
      'Seis paradas, nove partidas e três vidas. Sem dicas ou desfazer. Acertos seguidos no centro dão bônus. Dobrar vale só no centro, senão perde uma vida e não pontua.',
      "Sáu điểm dừng, chín lần phóng, ba trái tim. Không có gợi ý hay hủy bỏ. Đánh trung tâm để nhận thêm tiền thưởng. Đánh đôi thì đánh đôi. Nếu không thì mất một trái tim và không kiếm được gì trong cuộc nhảy đó.",
      "Altı duraklama, dokuz fırlatma, üç kalp. İpucu yok, geri alma yok. Zincir merkeze vurur, bonuslar alır. İkili bahisler, merkeze vuruşu iki katına çıkarıyor. Aksi takdirde bir kalp kaybedersin ve atlamada hiçbir şey kazanmazsın.",
      "Enam halte, sembilan peluncuran, tiga jantung. Tidak ada petunjuk atau membatalkan. Rantai pusat hits untuk bonus. Double stakes doubles center hit. Jika tidak, kehilangan satu hati dan tidak mendapatkan apa-apa pada lompatan itu.",
      "六站九跳，共用三顆心，不設提示和復原。連續落在中心會加分。出發前可選雙倍，若偏離中心就失去一顆心且本跳不得分。",
      "Шесть остановок, девять стартов, три сердца. Нет подсказок или отменить. Цепь центр ударов для бонусов. Двойные ставки удвоят центральный удар. В противном случае потеряете одно сердце и не заработаете ничего на этом прыжке.",
      "Sei fermate, nove lanci, tre cuori. Nessun suggerimento o annullare. Catena centro colpisce per i bonus. Double stakes raddoppia un colpo centrale. Altrimenti perdere un cuore e guadagnare nulla su quel salto.",
    ],
    riskTip: [
      '双倍已开！只奖中心，偏离就掉一颗心。',
      'Double on! Hit the center or lose a heart.',
      '倍に挑戦中！中央から外れるとハートを失う。',
      '두 배 도전! 중앙을 벗어나면 하트를 잃어요.',
      'Mise double ! Visez le centre ou perdez un cœur.',
      'Doppelt! Mitte treffen oder ein Herz verlieren.',
      '¡Doble! Acierta el centro o pierdes una vida.',
      'Dobro! Acerte o centro ou perca uma vida.',
      "Đi đi! Bắn vào trung tâm hoặc mất trái tim.",
      "İki katına çık! Merkezi vur ya da kalbini kaybet.",
      "Double on! Hit pusat atau kehilangan hati.",
      "雙倍已開！只獎中心，偏離就掉一顆心。",
      "Двойной удар! Попасть в центр или потерять сердце.",
      "Raddoppia! Colpire il centro o perdere un cuore.",
    ],
    tripWin: [
      '六站抵达',
      'Voyage complete',
      '全駅到着',
      '항해 완료',
      'Voyage terminé',
      'Reise geschafft',
      'Travesía completa',
      'Travessia completa',
      "Chuyến đi hoàn tất",
      "Yolculuk tamamlandı",
      "Perjalanan selesai",
      "六站抵達",
      "Полное плавание",
      "Il viaggio completo",
    ],
    tripLoss: [
      '爱心用完了',
      'Out of hearts',
      'ハートがなくなった',
      '하트 소진',
      'Plus de cœurs',
      'Keine Herzen mehr',
      'Sin vidas',
      'Sem vidas',
      "Không còn cơm",
      "Kalp yok",
      "Keluar dari hati",
      "愛心用完了",
      "Сердца",
      "Fuori dei cuori",
    ],
    record: [
      '最佳总分',
      'High score',
      '最高得点',
      '최고 점수',
      'Meilleur score',
      'Bestwert',
      'Récord',
      'Recorde',
      "Điểm cao",
      "Yüksek puan",
      "Skor tinggi",
      "最佳總分",
      "Высокий балл",
      "Punteggio alto",
    ],
    points: ['得分', 'Score', '得点', '점수', 'Score', 'Punkte', 'Puntos', 'Pontos', "Điểm", "Puan", "Skor", "得分", "Счёт", "Punti"],
    offCenter: [
      '落点偏离中心，双倍失手，失去一颗心。',
      'Off center. Double stakes cost a heart.',
      '中央から外れてハートを1つ失った。',
      '중앙을 놓쳐 하트를 잃었어요.',
      'Centre manqué. Un cœur perdu.',
      'Mitte verfehlt. Ein Herz verloren.',
      'Fuera del centro. Pierdes una vida.',
      'Fora do centro. Perdeu uma vida.',
      "Tránh trung tâm. Đánh đôi thì phải trả một trái tim.",
      "Merkezin dışında. İkili bahisler bir kalbe mal oluyor.",
      "Luar pusat. Double stakes cost a heart.",
      "落點偏離中心，雙倍失手，失去一顆心。",
      "Не в центре. Двойные ставки стоят червя.",
      "Fuori dal centro. Le puntate doppie costano un cuore.",
    ],
    air: [
      '空中换乘',
      'Air relay',
      '空中リレー',
      '공중 릴레이',
      'Relais aérien',
      'Luftstaffel',
      'Relevo aéreo',
      'Revezamento',
      "Kiểm soát không khí",
      "Hava releleri",
      "Relay udara",
      "空中換乘",
      "Воздушное реле",
      "Relè dell'aria",
    ],
    airGuide: [
      '选第一条轨迹，拖右下方的风筝设定截取时刻。也能在飞行时点「现在接」。让篮子与旗子、踏板或齿槽同高，再平移篮子，借第二条完整轨迹。',
      'Choose a path. Drag the kite to set the catch time or tap Catch now in flight. Match the basket height to the landing pad. Slide the basket and borrow a full second path.',
      '凧をドラッグして受け取る時刻を決めるか、飛んでいる途中で「今受ける」。かごをゴールの高さに合わせ、横に動かして次の動きを借りよう。',
      '연을 끌어 잡을 때를 정하거나 날 때 지금 받기를 눌러요. 바구니 높이를 도착점에 맞추고 좌우로 옮긴 뒤 두 번째 궤적을 빌려요.',
      'Faites glisser le cerf-volant pour fixer l’instant du relais ou touchez Attraper en vol. Alignez le panier à la hauteur du but, déplacez-le et reprenez un élan.',
      'Ziehe den Drachen zum Übergabezeitpunkt oder tippe im Flug auf Fangen. Bringe den Korb auf Zielhöhe. Verschiebe ihn und leihe die zweite Bahn.',
      'Arrastra la cometa para elegir el momento o pulsa Atrapar en vuelo. Iguala la altura de la meta, mueve la cesta y toma otro impulso completo.',
      'Arraste a pipa para marcar a hora ou toque em Pegar durante o voo. Alinhe a altura do cesto ao alvo, deslize e pegue outro impulso completo.',
      "Chọn một con đường. Kéo diều để đặt thời gian bắt hoặc nhấn bắt ngay khi bay. Đặt cao của chiếc xe lên cao hơn sàn đáp. Đẩy cái rổ và mượn một con đường thứ hai.",
      "Bir yol seç. Yakalama zamanını ayarlamak için uçurumu çekin veya uçuşta Şimdi Yakala'ya dokunun. Seti iniş platformuna uygun hale getir. Seti kaydır ve ikinci bir yol ödünç al.",
      "Pilihlah jalan. Seret layang-layang untuk mengatur waktu menangkap atau tekan Tangkap sekarang saat terbang. Sesuaikan tinggi keranjang dengan landasan pendaratan. Seret keranjang dan pinjamkan jalur kedua yang penuh.",
      "選第一條軌跡，拖右下方的風箏設定擷取時刻。也能在飛行時點「現在接」。讓籃子與旗子、踏板或齒槽同高，再平移籃子，借第二條完整軌跡。",
      "Выберите путь. Перетащите воздушного змея, чтобы установить время ловли или нажмите кнопку Поймать сейчас в полет. Соответствие высоты корзины к посадочной площадке. Сдвиньте корзину и займите полный второй путь.",
      "Scegli un percorso. Trascinare l'aquilone per impostare il tempo di cattura o toccare Cattura ora in volo. Abbina l'altezza del cestello al pad di atterraggio. Fai scorrere il cestello e prendi in prestito un secondo percorso completo.",
    ],
    airTip: [
      '拖动右下角风筝选时刻，让篮子与终点同高。',
      'Drag the kite to catch at the landing height.',
      '凧を動かしゴールと同じ高さで受けよう。',
      '연을 끌어 도착점 높이에서 받아요.',
      'Déplacez le cerf-volant pour atteindre la hauteur du but.',
      'Ziehe den Drachen bis zur Zielhöhe.',
      'Arrastra la cometa para igualar la altura de la meta.',
      'Arraste a pipa para igualar a altura do alvo.',
      "Kéo diều để bắt ở độ cao hạ cánh.",
      "Uçağı inme yüksekliğine kadar çek.",
      "Seret layang-layang untuk menangkap di ketinggian pendaratan.",
      "拖曳右下角風箏選時刻，讓籃子與終點同高。",
      "Перетащите воздушного змея, чтобы поймать на высоте посадки.",
      "Trascinare il kite per prendere all'altezza di atterraggio.",
    ],
    catchNow: ['现在接', 'Catch now', '今受ける', '지금 받기', 'Attraper', 'Fangen', 'Atrapar', 'Pegar', "Bắt ngay đi", "Şimdi yakala", "Tangkap sekarang", "現在接", "Поймать сейчас", "Prendi adesso"],
    wrongHeight: [
      '篮子高度不对。撤销上次接力，调整风筝时刻。',
      'Wrong height. Undo the catch and adjust the kite.',
      '高さが違うよ。戻して凧の時刻を調整しよう。',
      '높이가 달라요. 되돌리고 시간을 조정해요.',
      'Mauvaise hauteur. Annulez et réglez le cerf-volant.',
      'Falsche Höhe. Übergabe zurücknehmen und Drachen einstellen.',
      'Altura incorrecta. Deshaz y ajusta la cometa.',
      'Altura errada. Desfaça e ajuste a pipa.',
      "Không đúng chiều cao. Hãy hủy bỏ và điều chỉnh diều.",
      "Yanlış yükseklik. Yakalamayı kaldır ve uçurumun düzenini değiştir.",
      "Tinggi yang salah. Batalkan tangkapan dan atur layang-layang.",
      "籃子高度不對。復原上次接力，調整風箏時刻。",
      "Неправильная высота. Отменить ловушку и настроить воздушный змей.",
      "Altezza sbagliata. Annullare la cattura e regolare il kite.",
    ],
    shiftCatch: [
      '拖下方滑块或篮子，微调下一跳的起点。',
      'Slide the knob or basket to fine-tune the next takeoff.',
      'つまみかかごを動かして次の始点を微調整。',
      '손잡이나 바구니를 끌어 다음 출발점을 맞춰요.',
      'Glissez le curseur ou le panier pour régler le départ.',
      'Passe den Start mit dem Regler oder Korb an.',
      'Mueve el control o la cesta para ajustar el inicio.',
      'Mova o controle ou o cesto para ajustar a saída.',
      "Đẩy nút hay cái rổ để điều chỉnh cất cánh tiếp theo.",
      "Bir sonraki kalkış için düğmeyi veya sepeti hareket ettirin.",
      "Seret tombol atau keranjang untuk menyetel lepas landas berikutnya.",
      "拖下方滑塊或籃子，微調下一跳的起點。",
      "Сдвиньте ручку или корзину, чтобы точно настроить следующий взлет.",
      "Fai scorrere la manopola o il cestello per regolare il decollo successivo.",
    ],
    fineClock: [
      '点时钟换一格，横拖微调。虚线圈是抵达时的位置。',
      'Tap the clock for one step or drag to fine-tune. The ring marks arrival.',
      '時計をタップで一目盛り、横ドラッグで微調整。輪は到着時の位置。',
      '시계를 눌러 한 칸, 좌우로 끌어 미세 조절해요. 원은 도착 위치예요.',
      'Touchez l’horloge ou glissez pour affiner. Cercle à l’arrivée.',
      'Uhr antippen oder zum Feinjustieren ziehen. Kreis zeigt Ankunft.',
      'Toca el reloj o arrastra para afinar. El aro indica la llegada.',
      'Toque no relógio ou arraste para ajustar. O aro mostra a chegada.',
      "Nhấn đồng hồ một bước hoặc kéo để điều chỉnh. Nhẫn đánh dấu sự đến nơi.",
      "Saati bir adım için dokun veya iyileştirmek için çek. Yüzük geleceği gösteriyor.",
      "Tap jam untuk satu langkah atau seret untuk menyetel ulang. Cincin itu menandakan kedatangan.",
      "點時鐘換一格，橫拖微調。虛線圈是抵達時的位置。",
      "Нажмите на часы для одного шага или перетащите, чтобы точно настроить. Кольцо означает прибытие.",
      "Tocca l'orologio per un passo o trascina per regolare la regolazione. L'anello segna l'arrivo.",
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
    sheet = $('sheet'),
    dialog = $('dialog');
  let C = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'),
    W = 620,
    H = 540;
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
  function arrow(x, y, a, z = 1, k = ink) {
    at(x, y, () => line('M-13 0H13L4 -8M13 0L4 8', k, 3.4), a, z);
  }
  const now = () => performance.now();
  const key = 'boopland:' + slug + ':v1';
  let book = { pages: {}, stars: {}, level: 0, mode: 0 },
    blocked = false,
    previous = '';
  try {
    let raw = (F?.storage ?? localStorage).getItem(key),
      data = JSON.parse(raw);
    if (
      data &&
      data.pages &&
      data.stars &&
      !Array.isArray(data.pages) &&
      typeof data.pages === 'object' &&
      typeof data.stars === 'object'
    ) {
      book = data;
      previous = raw;
    }
  } catch {}
  const index = (i, size) => Number.isInteger(i) && i >= 0 && i < size;
  let level = F?.pick(count) ?? (index(book.level, count) ? book.level : 0),
    mode = 0,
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
    pending = 0,
    drawScale = 1,
    currentFrame = 0,
    prior = null;
  const pageKey = (i = level, m = mode) => m + '-' + i;
  book.stars = Object.fromEntries(
    Object.entries(book.stars).filter(([k, v]) => /^[01234]-[0-9]+$/.test(k) && index(v, 4)),
  );
  if (!book.best || Array.isArray(book.best) || typeof book.best !== 'object') book.best = {};
  function persist(passive = false) {
    if (!S || active !== null) return;
    book.level = level;
    book.mode = mode;
    book.pages[pageKey()] = { s: clone(S), h: history.slice(-18) };
    try {
      const storage = F?.storage ?? localStorage;
      const latest = storage.getItem(key);
      if (previous && latest !== previous) {
        if (passive) return;
        try {
          const remote = JSON.parse(latest);
          if (remote?.stars && remote?.pages) {
            for (let [k, v] of Object.entries(remote.stars))
              if (index(v, 4)) book.stars[k] = max(book.stars[k] || 0, v);
            for (let [k, v] of Object.entries(remote.pages)) if (k !== pageKey()) book.pages[k] = v;
            if (remote.best && typeof remote.best === 'object') {
              if (!book.best || typeof book.best !== 'object') book.best = {};
              for (const [k, v] of Object.entries(remote.best))
                if (v?.score > (book.best[k]?.score || 0)) book.best[k] = v;
            }
            app.merge?.(remote);
          }
        } catch {}
      }
      let value = JSON.stringify(book);
      try {
        storage.setItem(key, value);
      } catch {
        value = JSON.stringify(book, (k, v) => (k === 'h' && Array.isArray(v) ? undefined : v));
        storage.setItem(key, value);
      }
      previous = value;
      blocked = false;
    } catch {
      blocked = true;
    }
  }
  function remember() {
    history.push(clone(S));
    if (history.length > 48) history.shift();
  }
  function restore() {
    U = {};
    app.restore?.();
  }
  function undo() {
    if (active !== null || !history.length) return;
    S = history.pop();
    lastFlash = '';
    restore();
    commit();
  }
  function restart() {
    if (active !== null) return;
    remember();
    lastFlash = '';
    S = app.initial(level, mode);
    if (app.noHistory?.()) history = [];
    restore();
    commit();
  }
  function visit(i, m = 0, restart = false) {
    if (S) persist();
    active = null;
    level = i;
    mode = m;
    history = [];
    lastFlash = '';
    paletteIndex = (i + m) % palette.length;
    let old = book.pages[pageKey()];
    const valid = x => {
      try {
        return x && app.valid(x, i, m);
      } catch {
        return false;
      }
    };
    if (!restart && valid(old?.s)) {
      S = clone(old.s);
      if (Array.isArray(old.h)) history = old.h.filter(valid).slice(-18);
    } else S = app.initial(i, m);
    restore();
    commit();
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent = (app.label?.() || t('menu') + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent = t(app.branchKey?.() || 'branch');
    $('points').textContent = app.secondary?.() ?? stars(book.stars[pageKey()] || 0);
    $('session').textContent = F?.saveNote || (blocked ? t('temporary') : '');
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = (S.guided ? '? ' : '') + (app.status?.() || '');
    $('undo').disabled = !history.length || !!app.noUndo?.();
    $('main').textContent = t(app.button?.() || 'done');
    $('main').disabled = !!app.disabled?.();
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
  function flash(k, ms = 2400) {
    lastFlash = k;
    until = now() + ms;
    refresh();
    request();
    setTimeout(() => {
      if (now() >= until) refresh();
    }, ms + 30);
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
  function abort() {
    if (active === null) return;
    const id = active;
    active = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (prior) {
      S = prior[0];
      history = prior[1];
      prior = null;
      restore();
    } else app.cancel?.();
    refresh();
    request();
  }
  function handle(e) {
    const down = e.type === 'pointerdown';
    if ((down && (active !== null || e.button !== 0 || dialog.open)) || (!down && active !== e.pointerId))
      return;
    const { x, y } = eventPoint(e);
    if (down) {
      if (app.busy?.()) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      prior = [clone(S), history.slice()];
      app.down?.(x, y);
    } else if (e.type === 'pointermove') app.move?.(x, y);
    else if (e.type === 'pointerup') {
      active = null;
      prior = null;
      app.up?.(x, y);
      persist();
    } else return abort();
    if (e.type !== 'pointermove') refresh();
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
    for (let id of ['desc', 'guide', 'extra', 'rules', 'guided'])
      if (text[id]) sheet.append(element('p', t(id)));
    app.help?.();
    sheet.append(button(t('resume'), close, 'prime'));
  }
  function grid(m = 0, n = count) {
    const grid = element('div', '', 'grid');
    for (let i = 0; i < n; i++) {
      const b = button(
        String(i + 1),
        () => {
          close();
          visit(i, m);
        },
        i === level && m === mode ? 'on' : '',
      );
      const k = pageKey(i, m);
      if (book.pages[k]?.h?.length && !book.stars[k]) b.classList.add('draft');
      b.append(element('small', stars(book.stars[k] || 0)));
      grid.append(b);
    }
    return grid;
  }
  function menu() {
    panel(t('menu'), menu);
    sheet.append(grid());
    app.menu?.();
  }
  function assisted() {
    S.guided = true;
    for (const h of history) if (!h.closed && !h.end && !(h.winner >= 0)) h.guided = true;
  }
  function tier(score, s = S) {
    return s.guided ? min(2, score) : score;
  }
  function bestRoute() {
    const v = book.best?.[pageKey()];
    try {
      return v?.s && app.valid(v.s, level, mode) ? v.s : null;
    } catch {
      return null;
    }
  }
  function award(score, k = pageKey()) {
    score = tier(score);
    if (!S.guided && score > 0) {
      if (!book.best || typeof book.best !== 'object') book.best = {};
      if (!book.best[k] || book.best[k].score <= score) book.best[k] = { score, s: clone(S) };
    }
    if (score > 0) book.stars[k] = max(book.stars[k] || 0, score);
    persist();
    refresh();
  }
  function result(score, reason, opts = {}) {
    const show = () => {
      panel(t(opts.title || (!score ? 'again' : 'complete')), show);
      if (opts.rated !== false) sheet.append(element('div', stars(tier(score)), 'stars'));
      if (S.guided) sheet.append(element('p', t('guided')));
      if (reason) sheet.append(element('p', t(reason)));
      opts.more?.();
      const limit = app.limit?.(mode) || count;
      const next =
        opts.next ??
        (score > 0 && level < limit - 1
          ? () => {
              close();
              visit(level + 1, mode);
            }
          : score > 0
            ? menu
            : () => {
                close();
                undo();
              });
      sheet.append(
        row(
          button(t('retry'), () => {
            close();
            restart();
          }),
          button(t(opts.action || (!score ? 'undo' : level < limit - 1 ? 'next' : 'menu')), next, 'prime'),
        ),
      );
    };
    show();
  }
  const M = (() => {
    // Each recording is sampled at one hundredth of its duration. The exact
    // same displacement function drives the source, the guide and the cargo.
    const recordings = [
      [270, 109, 1250],
      [145, 0, 1860],
      [174, 156, 965],
    ];
    const types = ['raft', 'bell', 'gear'];
    const songs = [
      'r0',
      's0',
      'r0',
      'g1',
      's2',
      'r2',
      'g1r0',
      's0r2',
      'g1s2',
      'r0g1',
      's0',
      'r2',
      'g1',
      's2r0',
      'g1s0',
      'r0s2',
      'r02',
      's20',
      's01',
      'r00',
      's22',
      'g10',
      'r21',
      'g12',
      's02',
      'r20',
      'r01',
      's00',
      'g10s2',
      'g12r0',
      's02r21',
      'r00s22',
      's20g1r02',
      'g10s22r2',
      's02g12r00',
      'g12s20r02',
    ];
    function vector(k, f) {
      const [w, h] = recordings[k];
      return [w * (k === 1 ? f - 0.032 * sin(6 * pi * f) : f), -4 * h * f * (1 - f)];
    }
    const countTasks = i => songs[i].match(/[rsg]\d+/g).length;
    const get = s => songs[s.i].match(/[rsg]\d+/g)[s.j];
    const airRoutes = ['r00', 's02', 'g20', 'r21', 's20', 'g02', 'r22', 's00', 'g01', 'r20', 's22', 'g00'];
    const airFractions = [48, 41, 62, 34, 72, 37, 57, 27, 65, 43, 31, 68];
    const phase = x => Number.isInteger(x * 10) && x >= 0 && x < 6;
    const offset = x => Number.isInteger(x) && abs(x) <= 36;
    const launchX = s => (s.p ? s.catchX + (s.shift || 0) : s.x);
    function setup(s) {
      const kite = s.m === 3;
      const str = kite ? airRoutes[s.i] : get(s),
        seed = s.i * 317 + s.j * 577 + 23 + s.m * 97 + (s.trip ? s.trip.seed * 37 + s.trip.leg * 811 : 0);
      const kind = 'rsg'.indexOf(str[0]),
        tokens = [...str.slice(1)].map(Number);
      if (s.m === 1) {
        tokens[0] = [2, 1, 0][tokens[0]];
        if (tokens.length > 1 && tokens[1] !== 1) tokens[1] = [2, 1, 0][tokens[1]];
      }
      const relay = tokens.length === 2,
        ratio = kite ? airFractions[s.i] / 100 : 0.48 + ((seed % 5) - 2) * 0.075;
      const [u, v] = relay ? vector(tokens[0], ratio) : [0, 0];
      const k = tokens.at(-1),
        end = u + recordings[k][0];
      const x0 = s.i < 2 && !s.m ? 121 : min(565 - round(end), 85 + (seed % 14) * 10);
      const y0 = 400,
        cx = x0 + u,
        cy = y0 + v;
      const timed = kite ? s.i >= 6 : s.m || (s.i >= 10 && s.i <= 15) || s.i >= 24;
      const obstacles = [];
      function obstacle(x, y, token, f, margin) {
        const [w, h] = vector(token, f);
        obstacles.push({
          x: x + w,
          y: token === 1 ? y - 42 : y + h + margin,
          over: token === 1,
          half: token === 1 && relay && x === x0 ? 6 : token === 1 ? 23 : 10,
        });
      }
      if (relay) {
        if (tokens[0] === 1 || ratio > 0.42) obstacle(x0, y0, tokens[0], ratio * 0.57, 57);
      }
      if (!(s.i === 1 && !s.m)) obstacle(cx, cy, k, 0.5 + ((seed % 3) - 1) * 0.071, 48);
      const bellF = 0.67 + (seed % 3) * 0.054;
      const [bx, by] = vector(k, bellF);
      const a = seed % 6,
        b = (seed * 5 + 7) % 6;
      const duration0 = recordings[tokens[0]][2] * ratio,
        duration1 = recordings[k][2];
      const [dx, dy] = kite ? vector(s.k ?? 0, (s.toss || 50) / 100) : [0, 0];
      return {
        kind,
        tokens,
        x0,
        y0,
        relay,
        cx,
        cy,
        ratio,
        obstacles,
        timed,
        kite,
        cursor: [s.x + dx, 400 + dy],
        gate: !!(timed && relay && (s.i >= 26 || s.trip?.leg >= 4)),
        a,
        b,
        duration0,
        duration1,
        xEnd: x0 + end,
        yEnd: cy,
        bar: kind === 1 ? [cx + bx, cy + by] : null,
      };
    }
    function resetJob(s) {
      const board = setup(s);
      s.x = s.i < 2 && !s.m ? board.x0 : board.x0 < 147 ? 202 : 92;
      if (
        !s.trip &&
        ((s.m === 3 && s.i === 0) || board.obstacles.some(o => abs(o.x - s.x) < o.half + 27 && !o.over))
      ) {
        s.x = s.m === 3 && s.i === 0 ? board.x0 : max(67, board.x0 - 42);
      }
      s.wait = 0;
      s.k = null;
      s.p = 0;
      s.catchX = 0;
      delete s.shift;
      if (s.m === 3) s.toss = 50;
      return s;
    }
    const initial = (i, m = 0) => resetJob({ i, m, j: 0, miss: 0, off: 0, steps: [], end: false });
    function place(board, mid, phase, t) {
      const { gate, timed, cx, cy, xEnd, yEnd, duration0, duration1, a, b } = board;
      if (board.kite && mid) return board.cursor;
      let x = mid ? cx : xEnd,
        y = mid ? cy : yEnd;
      if (mid ? gate : timed) {
        const drift = mid ? (board.tokens[0] === 1 ? 5 : 28) : 34;
        x += drift * sin(((phase - (mid ? a : b)) / 6 + (t - (mid ? duration0 : duration1)) / 1860) * pi * 2);
      }
      return [x, y];
    }
    function segment(s) {
      const board = setup(s),
        mid = board.relay && !s.p;
      const start = [launchX(s), s.p ? (s.catchY ?? board.cy) : board.y0];
      const targetAt = ms => place(board, mid, s.wait, ms);
      const duration = recordings[s.k ?? 0][2];
      let best = null,
        points = [],
        reason = '',
        chimed = false,
        err = 0;
      const finish = (n, reason, ok = false) => {
        const ms = (n * duration) / 100;
        return { board, mid, start, points, reason, ms, land: targetAt(ms), chimed, err, ok };
      };
      for (let n = 0; n <= 100; n++) {
        const [dx, dy] = vector(s.k ?? 0, n / 100),
          x = start[0] + dx,
          y = start[1] + dy;
        points.push([x, y]);
        if (best && err > 22) return best;
        for (let o of board.obstacles) {
          if (abs(x - o.x) <= o.half + 8 && (o.over ? y < o.y + 17 : y > o.y - 8))
            return best || finish(n, 'blocked');
        }
        if (!mid && board.bar && dist(x, y, ...board.bar) < 23 && !chimed) chimed = n;
        if (mid && board.kite) {
          if (n === s.toss) {
            err = dist(x, y, board.cx, board.cy);
            return finish(n, 'relay', true);
          }
        } else if (mid) {
          let [u, v] = targetAt((n * duration) / 100);
          err = dist(x, y, u, v);
          if (err <= 14) {
            if (!best || best.err > err) best = { ...finish(n, 'relay', true), points: points.slice() };
          }
        }
        if (x >= 605) return finish(n, 'short');
      }
      if (mid) return best || finish(100, 'catchMiss');
      const [x, y] = points.at(-1);
      err = dist(x, y, ...targetAt(duration));
      if (err > 19) return finish(100, 'short');
      if (board.bar && !chimed) return finish(100, 'silent');
      return finish(100, 'landed', true);
    }
    function advance(s, arc = segment(s)) {
      const after = clone(s);
      if (!arc.ok) {
        after.miss++;
        after.k = null;
        return after;
      }
      after.steps.push([
        s.k,
        s.x,
        s.wait,
        ...(s.m === 3 ? [s.shift || 0, s.toss] : s.shift ? [s.shift] : []),
      ]);
      if (arc.err > 7) after.off++;
      if (arc.mid) {
        after.p = 1;
        after.wait = 0;
        after.k = null;
        after.catchX = arc.land[0];
        if (s.m === 3) after.catchY = arc.land[1];
      } else if (s.m !== 3 && s.j + 1 < countTasks(s.i)) {
        after.j++;
        resetJob(after);
      } else {
        after.end = true;
        after.k = null;
      }
      return after;
    }
    function assist(s) {
      const b = setup(s),
        mid = b.relay && !s.p;
      const out = { ...s, k: b.tokens[s.p], x: b.x0, wait: mid ? b.a : b.b };
      if (!b.timed || (mid && !b.gate)) out.wait = 0;
      if (b.kite && !s.p) out.toss = airFractions[s.i];
      if (s.p) {
        const dx = clamp(round(b.cx - s.catchX), -36, 36);
        if (dx) out.shift = dx;
        else delete out.shift;
      }
      if (s.p && !segment(out).ok) {
        for (let k = 0; k < 3; k++)
          for (let i = 0; i < 6; i++) if (segment({ ...out, k, wait: i }).ok) return { ...out, k, wait: i };
        return null;
      }
      return out;
    }
    function film(i, m, steps) {
      if (!Array.isArray(steps) || steps.length > 6) return null;
      let s = initial(i, m),
        acts = [];
      for (let v of steps) {
        if (
          s.end ||
          !Array.isArray(v) ||
          (m === 3 ? v.length !== 5 : ![3, 4].includes(v.length)) ||
          ![0, 1, 2].includes(v[0]) ||
          v[1] < 67 ||
          v[1] > 237 ||
          !Number.isInteger(v[1]) ||
          !phase(v[2]) ||
          !offset(v[3] ?? 0) ||
          (!s.p && v[3]) ||
          (m === 3 && (!Number.isInteger(v[4]) || v[4] < 24 || v[4] > 76))
        )
          return null;
        [s.k, s.x, s.wait] = v;
        if (v[3]) s.shift = v[3];
        if (m === 3) s.toss = v[4];
        let arc = segment(s);
        if (!arc.ok) return null;
        acts.push({ s, arc });
        s = advance(s, arc);
      }
      return { acts, s };
    }
    // A voyage uses fresh take-off positions and catch timing. Its nine launches
    // share lives and a precision streak. Only completed launches enter the log.
    function itinerary(seed) {
      const rnd = random(seed * 1597 + 23);
      const mix = list => {
        for (let i = list.length - 1; i > 0; i--) {
          const j = Math.floor(rnd() * (i + 1));
          [list[i], list[j]] = [list[j], list[i]];
        }
        return list;
      };
      const pick = list => list[Math.floor(rnd() * list.length)];
      return [
        ...mix([pick([2, 5, 11]), pick([4, 10]), pick([3, 12])]),
        ...mix([pick([16, 19, 25]), pick([17, 18, 20, 24, 27]), pick([21, 23])]),
      ].map((i, n) => [i, n > 3 ? 1 : Math.floor(rnd() * 2)]);
    }
    function leg(trip) {
      const [i, m] = itinerary(trip.seed)[trip.leg];
      return resetJob({ ...initial(i, m), trip });
    }
    function voyage(seed) {
      return leg({ seed, leg: 0, streak: 0, points: 0, lives: 3, risk: false, log: [], last: null });
    }
    function sail(s, arc = segment(s)) {
      let next = advance(s, arc),
        trip = next.trip;
      trip.log.push([s.k, s.x, s.wait, s.trip.risk, ...(s.shift ? [s.shift] : [])]);
      const center = arc.ok && arc.err <= 7;
      const base = center ? 100 + max(0, 7 - round(arc.err)) * 5 : 45;
      if (center) trip.streak++;
      else trip.streak = 0;
      if (!arc.ok || (trip.risk && !center)) trip.lives--;
      if (arc.ok && (!trip.risk || center))
        trip.points += (base + max(0, trip.streak - 1) * 15) * (trip.risk ? 2 : 1);
      trip.risk = false;
      if (!trip.lives) {
        next.end = false;
        return next;
      }
      if (next.end) {
        trip.last = arc.land;
        if (trip.leg < 5) {
          trip.leg++;
          return leg(trip);
        }
      }
      return next;
    }
    function verifyTrip(s) {
      const r = s.trip;
      if (
        !r ||
        !Number.isInteger(r.seed) ||
        r.seed < 1 ||
        r.seed > 999999 ||
        !Array.isArray(r.log) ||
        r.log.length > 12 ||
        typeof r.risk !== 'boolean'
      )
        return false;
      let v = voyage(r.seed);
      for (const a of r.log) {
        if (
          !Array.isArray(a) ||
          ![4, 5].includes(a.length) ||
          !offset(a[4] ?? 0) ||
          (!v.p && a[4]) ||
          !v.trip.lives ||
          v.end ||
          ![0, 1, 2].includes(a[0]) ||
          !Number.isInteger(a[1]) ||
          a[1] < 67 ||
          a[1] > 237 ||
          !phase(a[2]) ||
          typeof a[3] !== 'boolean'
        )
          return false;
        [v.k, v.x, v.wait, v.trip.risk] = a;
        if (a[4]) v.shift = a[4];
        else delete v.shift;
        v = sail(v);
      }
      if (!offset(s.shift ?? 0) || (!v.p && s.shift)) return false;
      if (s.shift) v.shift = s.shift;
      else delete v.shift;
      v.k = s.k;
      v.x = s.x;
      v.wait = s.wait;
      v.trip.risk = r.risk;
      return JSON.stringify(v) === JSON.stringify(s);
    }

    return {
      phase,
      offset,
      launchX,
      itinerary,
      voyage,
      sail,
      verifyTrip,
      initial,
      recordings,
      songs,
      types,
      countTasks,
      vector,
      setup,
      place,
      segment,
      advance,
      assist,
      film,
    };
  })();
  const app = (() => {
    function airPanel() {
      panel(t('air'), airPanel);
      sheet.append(element('p', t('airGuide')), grid(3, 12));
    }
    function shiftCatch(d) {
      const v = clamp(round(d), -36, 36);
      if (v) S.shift = v;
      else delete S.shift;
    }
    function selectToss(x) {
      S.toss = clamp(round(24 + ((x - 451) * 52) / 137), 24, 76);
    }
    function fineClock(x) {
      if (!U.clock) return;
      const d = x - U.clock.x;
      if (abs(d) > 6) U.clock.drag = true;
      if (U.clock.drag) S.wait = ((((round(U.clock.v * 10) + round(d / 4)) % 60) + 60) % 60) / 10;
    }
    function kite(x, y, z) {
      at(
        x,
        y,
        () => {
          path('M0 -19L15 -4L0 20L-15 -4Z', '#efac66', ink, 1.9);
          path('M0 -18L15 -4H0V20L-15 -4H0Z', '#89b5ac', ink, 1.6);
          line('M0 20q-7 10 -19 9', ink, 2);
          path('M-15 30l-9 -8v11z', '#cf7751', ink, 1.1);
        },
        0,
        z,
      );
    }
    function snap() {
      const a = U.anim;
      if (a.ms < a.arc.ms) {
        S.toss = clamp(round((a.ms * 100) / M.recordings[S.k][2]), 24, S.toss);
        a.arc = M.segment(S);
        a.ms = a.arc.ms;
        commit();
      }
    }

    const keys = ['frog', 'snail', 'spring'];
    const replaying = () => !!U.record;
    const tripEnded = () => !!S.trip && (S.end || !S.trip.lives);
    const newSeed = () => 1 + Math.floor(Math.random() * 999999);
    function tripSummary() {
      const sum = S.trip;
      result(0, null, {
        rated: false,
        title: S.end ? 'tripWin' : 'tripLoss',
        action: 'depart',
        next: () => {
          close();
          S = M.voyage(newSeed());
          history = [];
          restore();
          commit();
        },
        more() {
          sheet.append(
            element(
              'div',
              t('points') + ' ' + sum.points + ' · ' + t('record') + ' ' + (book.high || 0),
              'stars',
            ),
          );
          sheet.append(element('p', t('tripRules')));
        },
      });
    }
    function tripPanel() {
      panel(t('voyage'), tripPanel);
      sheet.append(element('p', t('tripRules')), element('p', t('record') + ' ' + (book.high || 0)));
      const old = book.pages['2-0']?.s;
      sheet.append(
        button(
          t(old?.trip ? 'resume' : 'depart'),
          () => {
            close();
            visit(0, 2);
          },
          'prime',
        ),
      );
    }
    function sailEnd(arc) {
      S = M.sail(S, arc);
      if (tripEnded()) {
        book.high = max(Number.isSafeInteger(book.high) ? book.high : 0, S.trip.points);
        commit();
        tripSummary();
        return;
      }
      const riskMiss = S.trip.log.at(-1)[3] && arc.ok && arc.err > 7;
      commit();
      flash(riskMiss ? 'offCenter' : arc.reason, 1350);
    }
    function streakBar(trip) {
      at(94, 163, () => {
        box(-85, -21, 170, 42, 16, '#fff8e7e8', '#c0af8a', 1.5);
        for (let i = 0; i < 3; i++)
          at(-63 + 24 * i, -1, () =>
            path(
              'M0 10Q-19 -3 -7 -8Q-3 -10 0 -5Q7 -13 10 -5Q13 0 0 10',
              i < trip.lives ? '#d97353' : '#d8c8b2',
              ink,
              1.6,
            ),
          );
        label(42, 0, '×' + trip.streak, 21, green);
      });
    }

    const busy = () => !!U.anim || replaying() || tripEnded();
    function valid(s, i, m) {
      if (
        !Number.isInteger(s.x) ||
        s.x < 67 ||
        s.x > 237 ||
        !M.phase(s.wait) ||
        !M.offset(s.shift ?? 0) ||
        (!s.p && s.shift) ||
        !(s.k === null || index(s.k, 3))
      )
        return false;
      if (m === 2) return i === 0 && M.verifyTrip(s);
      if (m === 3 && (!Number.isInteger(s.toss) || s.toss < 24 || s.toss > 76)) return false;
      if (s.i !== i || s.m !== m || s.trip) return false;
      const check = M.film(i, m, s.steps)?.s;
      return (
        check &&
        s.j === check.j &&
        s.p === check.p &&
        s.catchX === check.catchX &&
        s.catchY === check.catchY &&
        s.end === check.end &&
        s.off === check.off &&
        Number.isInteger(s.miss) &&
        s.miss >= 0
      );
    }
    function frog(jump = 0, blink = false) {
      const leaf = mix(-20, -53, 15, 10, '#bcd98a', '#79a36a');
      for (let d of [-1, 1]) {
        at(
          d * 26,
          0,
          () => {
            path('M-8 -15Q12 -19 14 -6Q18 3 4 9L-13 8Z', '#83af6e', ink, 2.4);
            path('M2 5Q14 1 21 7Q26 12 17 13L2 13Q-7 10 2 5', '#a1c67b', ink, 2);
            line('M12 9l5 3M5 10l4 2', ink, 1.4);
          },
          d * 0.36 * jump,
          d,
          1,
        );
      }
      ellipse(0, -12, 29, 26, leaf, ink, 2.4);
      ellipse(1, -6, 22, 18, '#f4f0bc', null);
      for (let d of [-1, 1]) {
        at(
          16 * d,
          -3,
          () => {
            path('M-2 -11Q-12 -8 -8 6Q-15 20 -4 15Q1 23 4 16Q12 20 7 8L5 -9', '#add582', ink, 2);
            line('M-4 15l1 -5M4 16l-1 -6', ink, 1.5);
          },
          -0.42 * d * jump,
          d,
          1,
        );
      }
      path(
        'M-38 -29C-40 -41 -32 -42 -31 -51C-29 -67 -9 -67 -6 -55Q-2 -53 5 -55C11 -69 31 -64 32 -49C49 -30 33 -15 2 -15Q-31 -13 -38 -29Z',
        leaf,
        ink,
        2.5,
      );
      for (let d of [-1, 1]) {
        ellipse(20 * d, -47, 11, 12, '#fff6d9', null);
        eye(21 * d + 2, -47, 6.7, blink);
        ellipse(26 * d, -30, 7.8, 4.2, '#efae8c', null);
        for (let j = 0; j < 2; j++) dot(24 * d + j * 4, -31, 1, '#ce7d5f');
        dot(4 * d, -37, 1.3);
      }
      line('M-15 -31Q-3 -20 14 -31', ink, 2);
      line('M-33 -34q2 -5 4 -7', '#fffae2', 2.5);
    }
    function bunny(blink = false) {
      path(
        'M-22 -46C-43 -78 -25 -95 -15 -81Q-6 -68 -7 -53M1 -52Q10 -97 24 -85C38 -76 21 -56 14 -44',
        white,
        ink,
        2.5,
      );
      line('M-23 -76Q-19 -68 -15 -55M19 -78Q15 -66 10 -57', '#e9af9a', 5.6);
      circle(-23, -9, 10, white, ink, 2.2);
      ellipse(0, -15, 20, 17, white, ink, 2.2);
      for (let d of [-1, 1]) ellipse(14 * d, -2, 10, 5, white, ink, 1.8);
      path(
        'M-15 -28Q-25 -32 -33 -23L-44 -15L-28 -17L-32 -10Q-18 -11 -13 -22L-3 -14Q13 -21 18 -24L15 -32Z',
        '#de8662',
        ink,
        2,
      );
      line('M-32 -22l8 8M-11 -24L0 -16', '#ffdf99', 3);
      path('M-28 -42C-32 -63 14 -68 25 -50Q38 -25 6 -24Q-24 -21 -28 -42Z', white, ink, 2.4);
      for (let d of [-1, 1]) {
        eye(5 + 11 * d, -43, 4.2, blink);
        ellipse(4 + 18 * d, -35, 5, 3, '#e9ac9b', null);
        ellipse(11 * d, -13, 5, 6, '#fff5df', ink, 1.6);
      }
      dot(7, -38, 2.1);
      line('M3 -35Q5 -32 7 -35Q10 -32 12 -36', ink, 1.6);
    }
    function snail(f = 0) {
      path('M-44 7Q-35 3 -33 -7L9 -4Q16 -12 16 -23Q33 -37 39 -24Q49 7 27 10L-39 11Z', '#ffd386', ink, 2.3);
      for (let d of [0, 1]) {
        line('M' + (22 + 12 * d) + ' -21l' + (d ? 5 : -4) + ' -16', ink, 2.5);
        circle(18 + 21 * d, -37, 6, white, ink, 2);
        dot(20 + 21 * d, -37, 2.7);
      }
      line('M27 -15q4 4 8 -1', ink, 2);
      ellipse(23, -15, 4, 2.7, pink, null);
      circle(-10, -19, 27, mix(-28, -44, 9, 2, '#f1b389', '#d17e59'), ink, 2.5);
      at(
        -10,
        -19,
        () => {
          line('M1 -1C-8 -4 -8 7 0 8C18 10 15 -14 2 -15C-21 -17 -28 16 -4 24', '#935137', 3.3);
          line('M-16 -12Q-6 -24 8 -19', '#ffe1b1', 3.5);
        },
        sin(6 * pi * f) * 0.09,
      );
    }
    function spring(f = 0) {
      const y = -39 - 15 * sin(pi * f);
      box(-30, 3, 60, 12, 5, '#dfa260', ink, 2);
      let p = 'M-18 3';
      for (let j = 1; j <= 6; j++) p += 'L' + (j % 2 ? 18 : -18) + ' ' + (3 + ((y - 2) * j) / 6);
      line(p, ink, 9);
      line(p, '#94b2ae', 5);
      box(-30, y - 7, 60, 13, 6, '#eda574', ink, 2.2);
      line('M-19 ' + (y - 3) + 'h29', '#ffda98', 2.8);
    }
    function gear(angle, empty = false) {
      at(
        0,
        0,
        () => {
          for (let i = 0; i < 9; i++)
            at(0, 0, () => box(-5, -30, 10, 17, 2, empty ? white : gold, ink, 2), (2 * pi * i) / 9);
          circle(0, 0, 23, empty ? '#dbc6a4' : '#f0bc60', ink, 2.4);
          circle(0, 0, 17, empty ? '#ae876b' : '#dc9950', ink, 1.5);
          circle(0, 0, 8, white, ink, 2);
          if (!empty) line('M-12 -7Q-5 -17 5 -13', '#ffe8a1', 2.3);
        },
        angle,
      );
    }
    function cargo(x, y, k, f, blink, z = 1) {
      at(
        x,
        y,
        () => {
          if (k === 0) {
            at(0, -14, () => bunny(blink), 0, 0.91);
            for (let i = 0; i < 2; i++) {
              const a = i ? -47 : -53,
                b = i ? -3 : -15;
              box(a, b, 100, 15, 7, i ? '#cf854e' : '#e8b273', ink, 2.2);
              line('M' + (a + 9) + ' ' + (b + 4) + 'h48m6 0h17', '#ffe0a2', 2);
              ellipse(a + 93, b + 7, 5, 6, '#fbd499', ink, 1.6);
              dot(a + 93, b + 7, 2, '#a66e44');
            }
            for (let d of [-1, 1]) {
              box(d * 30 - 4, -16, 9, 30, 3, '#d6c590', ink, 1.6);
              line('M' + (d * 30 - 3) + ' -11l6 4-6 3 6 4-6 3 6 4', ink, 1);
            }
          } else if (k === 1)
            at(
              0,
              -4,
              () => {
                path(
                  'M-23 6Q-25 -17 -9 -20Q7 -25 19 -12Q31 12 13 16Q-21 22 -23 6Z',
                  mix(-9, -19, 4, 16, '#c6ced4', '#8ca2ac'),
                  ink,
                  2.5,
                );
                line('M-15 -5Q-12 -14 -5 -14', '#f5eace', 3);
                dot(8, 7, 3, '#697d84');
                dot(16, 3, 1.5, '#647b7e');
              },
              f * 2 * pi,
            );
          else gear(f * 5);
        },
        0,
        z,
      );
    }
    function bell(x, y, r) {
      at(
        x,
        y,
        () => {
          path('M-4 -32Q-14 -50 1 -51Q14 -49 5 -34Z', gold, ink, 2.1);
          circle(0, 4, 9, '#e7a049', ink, 2);
          path(
            'M-26 -1Q-18 -6 -17 -18C-15 -42 17 -41 18 -18Q18 -9 25 -2L24 2H-25Z',
            mix(-14, -34, 4, 0, '#ffe17c', '#e29e3b'),
            ink,
            2.2,
          );
          line('M-12 -17q1 -10 9 -12', '#fff3c5', 4);
          box(-27, -4, 54, 9, 4, '#f9cb6d', ink, 2);
          if (r > 0)
            for (let d of [-1, 1])
              at(d * 30, -12, () => line('M2 -18Q16 -6 6 9M11 -19Q23 -10 16 5', gold, 3), 0, d, 1, r);
        },
        r * 0.29,
      );
    }
    function basket(x, y) {
      at(x, y, () => {
        line('M-28 4Q-19 -31 3 -27Q24 -28 28 4', ink, 4);
        path('M-34 0L-25 28Q0 36 26 26L34 1Z', '#deb276', ink, 2.2);
        line('M-23 9L-17 27M-9 9L-6 29M7 9L6 30M20 9L17 27M-26 18Q6 22 26 17', ink, 1.4);
        box(-36, -1, 72, 9, 4, '#f5d092', ink, 2);
        arrow(2, -10, 0, 0.72, red);
      });
    }
    function obstacle(o) {
      const x = o.x,
        y = o.y;
      if (!o.over) {
        shadow(x, 424, 24, 7);
        box(x - o.half, y, 2 * o.half, 431 - y, 6, '#cb8c52', ink, 2.1);
        line('M' + (x - 5) + ' ' + (y + 8) + 'q5 33 2 56t2 40', '#976745', 1.5);
        ellipse(x, y + 2, 11, 5, '#f9ca84', ink, 2);
        ellipse(x, y + 2, 4, 2, null, '#a56c3e', 1.3);
        for (let j = 0; j < 3; j++) box(x - 13, y + 14 + j * 4, 26, 5, 2, '#f9d990', ink, 1.3);
      } else {
        line('M' + x + ' ' + (y - 42) + 'v-35', ink, 3.3);
        box(x - o.half, y - 46, o.half * 2, 46, 5, '#a9b8b3', ink, 2);
        box(x - o.half - 5, y - 11, o.half * 2 + 10, 11, 5, '#ce8e54', ink, 2);
        circle(x, y - 80, 7, '#fbcd89', ink, 2);
      }
    }
    function dock(x, y, k, success) {
      at(x, y, () => {
        if (k === 2) {
          gear(-0.2, !success);
          return;
        }
        if (k === 0) {
          line('M31 12L31 -56', ink, 4.7);
          path('M31 -57Q43 -65 60 -55L55 -46L62 -34Q47 -43 31 -34Z', '#e27f5b', ink, 2.3);
          line('M36 -50l13 2', '#ffdb9b', 2.5);
          box(-43, 11, 86, 19, 8, '#bf9158', ink, 2.3);
          box(-44, 7, 88, 12, 5, '#f2d59c', ink, 2.2);
        } else {
          box(-32, 9, 64, 21, 10, '#a5bcaf', ink, 2);
          box(-25, success ? 12 : 3, 50, 15, 7, success ? '#9eb779' : '#ec7859', ink, 2);
        }
        pulse(0, 6, 0.7);
      });
    }
    function source(k, ts, on, compact) {
      const classTime = M.recordings[k][2],
        r = reduce.matches ? 0.43 : clamp(((ts % (classTime + 820)) - 260) / classTime, 0, 1);
      const points = range(52, i => M.vector(k, i / 51));
      const w = points.at(-1)[0];
      at(
        105 + k * 205,
        compact ? 54 : 72,
        () => {
          box(-97, -63, 194, 126, 18, on ? '#e5efd6' : '#fff9ea', on ? green : '#bdad91', on ? 3.5 : 1.7);
          const z = k === 2 ? 0.355 : 0.405;
          at(
            (-w * z) / 2,
            19,
            () => {
              line(chain(points), on ? green : '#aa9a7e', 5, [7, 11]);
              dot(0, 0, 7);
              dot(w, 0, 7);
              const [dx, dy] = M.vector(k, r);
              at(
                dx,
                dy,
                () => [() => frog(sin(pi * r), false), () => snail(r), () => spring(r)][k](),
                0,
                k === 2 ? 1.04 : 1.28,
              );
            },
            0,
            z,
          );
          fitText(0, 43, t(keys[k]), 20, 154, on ? green : ink);
          if (on) mark(75, -43);
        },
        0,
        1,
        compact ? 0.74 : 1,
      );
    }
    const rail = x => 65 + ((x - 67) / 170) * 326;
    function timing(s, b) {
      return b.relay && !s.p ? b.gate : b.timed;
    }
    const scaleField = b => (b.relay && (b.cy < 390 || b.kite) ? 0.76 : 1);
    function scene(s, ts) {
      const b = M.setup(s),
        ani = U.anim,
        arc = ani?.arc || (s.k !== null ? M.segment(s) : null),
        k = b.kind;
      const elapsed = ani ? ani.ms : 0;
      const progress = ani ? clamp(elapsed / max(arc.ms, 1), 0, 1) : 0;
      const last = s.end
        ? s.trip
          ? { arc: { land: s.trip.last } }
          : M.film(s.i, s.m, s.steps).acts.at(-1)
        : null;
      const [x, y] = s.end ? last.arc.land : s.p ? [M.launchX(s), s.catchY ?? b.cy] : [s.x, 400];
      const i = ani ? round((arc.points.length - 1) * progress) : 0;
      const [u, v] = ani ? arc.points[i] : [x, y];
      const final = s.end || (ani && progress === 1 && arc.ok);
      const scale = scaleField(b);
      for (let j = 0; j < 3; j++) source(j, ts, s.k === j && !ani, scale < 1);
      path(
        'M18 428Q50 420 93 427T173 429T254 428T337 426T426 426T502 427T601 426Q613 445 575 450Q336 460 46 450Q21 449 18 428Z',
        '#c2dce0',
        null,
      );
      line('M23 428Q50 420 93 427T173 429T254 428T337 426T426 426T502 427T601 426', '#658f91', 2.4);
      for (let j = 0; j < 9; j++)
        line('M' + (54 + j * 62) + ' ' + (434 + ((j * 13) % 11)) + 'q11 -4 30 0', white, 2);
      C.save();
      C.translate(310 * (1 - scale), 450 * (1 - scale));
      C.scale(scale, scale);
      for (let o of b.obstacles) obstacle(o);
      const mid = b.relay && !s.p;
      const target = M.place(b, false, s.wait, elapsed);
      const carrier = M.place(b, true, s.wait, elapsed);
      if (b.bar) {
        const ringing = s.end || (ani && arc.chimed && i >= arc.chimed);
        bell(...b.bar, ringing ? 0.74 + 0.26 * sin(elapsed / 55) : 0);
      }
      if (s.end) dock(...last.arc.land, k, true);
      else dock(...target, k, !mid && final);
      if (b.relay && !s.end) {
        if (mid) {
          if (b.kite) {
            line('M' + (carrier[0] - 20) + ' ' + b.yEnd + 'H' + (b.xEnd + 10), '#926947aa', 2.2, [8, 8]);
            kite(carrier[0], carrier[1] - 40, 0.9);
          }
          basket(...carrier);
        } else if (!ani) {
          line('M' + (s.catchX - 36) + ' ' + y + 'h72', '#815836', 3, [4, 6]);
          basket(x, y);
        }
      }
      if (!s.end) {
        if (!s.p) {
          box(x - 46, 417, 92, 16, 6, '#ead39c', ink, 2);
          line('M' + (x - 34) + ' 422h52', '#ffe6b3', 3);
        }
        if (arc) {
          const cut = ani ? i : arc.chimed || arc.points.length - 1;
          const path = chain(arc.points.slice(0, cut + 1));
          line(path, '#fffce2', 6);
          line(path, arc.ok ? green : red, 3.5, [5, 9]);
          if (!ani) {
            const [X, Y] = arc.points[cut];
            mark(X, Y, arc.chimed || arc.ok, 14);
            if (timing(s, b)) {
              C.setLineDash([5, 6]);
              circle(...arc.land, 25, null, green, 3);
              C.setLineDash([]);
            }
            if (!reduce.matches && cut > 10) {
              const f = (ts % 2480) / 2480;
              const [gx, gy] = arc.points[round(cut * f)];
              C.save();
              C.globalAlpha = 0.38;
              cargo(gx, gy, k, f, false, 0.6);
              C.restore();
            }
          }
        }
      }
      cargo(u, v, k, progress, ts % 4400 > 4290, b.relay && k === 0 ? 0.79 : 1);
      if (ani && progress === 1) {
        if (arc.ok)
          for (let j = 0; j < 6; j++) shine(u + cos((j * pi) / 3) * 55, v + sin((j * pi) / 3) * 37, 0.77);
        else mark(u, v - 36, false, 16);
      }
      C.restore();
      if (!s.end) {
        if (arc && !ani)
          line(
            'M' +
              (310 * (1 - scale) + scale * x) +
              ' 436L' +
              (s.p ? 228 + ((s.shift || 0) * 163) / 36 : rail(s.x)) +
              ' 478',
            '#ad8b54',
            1.9,
            [5, 5],
          );
        line('M65 495H391', ink, 10);
        line('M65 495H391', '#f4d48e', 5);
        for (let i = 0; i <= 10; i++) dot(65 + i * 32.6, 495, 2.5);
        const xx = s.p ? 228 + ((s.shift || 0) * 163) / 36 : rail(s.x);
        box(xx - 31, 472, 62, 47, 17, '#fbdf9c', ink, 2.3);
        line('M' + (xx - 9) + ' 487l-8 8 8 8m18 0l8 -8-8 -8', ink, 3);
      }
      if (b.kite && mid && !s.end) {
        box(431, 452, 178, 81, 17, '#fff9eb', ink, 1.7);
        line('M451 500h137', ink, 3);
        kite(451 + ((s.toss - 24) * 137) / 52, 500, 0.91);
        label(520, 470, s.toss + '%', 21);
      }
      if (timing(s, b) && !s.end) {
        at(510, 494, () => {
          box(-69, -32, 138, 64, 20, white, ink, 2);
          circle(-31, 0, 22, null, green, 2.5);
          for (let j = 0; j < 6; j++) dot(-31 + sin((j * pi) / 3) * 16, -cos((j * pi) / 3) * 16, 2, green);
          at(-31, 0, () => line('M0 0V-15', red, 4), (s.wait * pi) / 3);
          label(23, 1, Number.isInteger(s.wait) ? s.wait + 1 + '/6' : round(s.wait * 10 + 1) + '/60', 21);
        });
      }
      if (s.trip) streakBar(s.trip);
      if (U.drag)
        at(
          U.drag.x,
          U.drag.y,
          () => {
            circle(0, 0, 36, white, green, 2);
            at(0, 10, () => [frog, snail, spring][s.k](), 0, 0.58);
          },
          0,
          1,
          1,
          0.92,
        );
    }
    function gallery() {
      panel(t('album'), gallery);
      const best = bestRoute();
      if (best) sheet.append(button('★ ' + t('best'), () => watch(best), 'prime'));
      sheet.append(element('p', t('records')));
      if (!Array.isArray(book.films)) return;
      for (const r of book.films)
        if (index(r?.i, count) && [0, 1, 3].includes(r.m) && Array.isArray(r.steps)) {
          sheet.append(
            button(
              (r.guided ? '? ' : '') +
                '▷ ' +
                t(r.m === 3 ? 'air' : r.m ? 'branch' : 'plain') +
                ' ' +
                (r.i + 1) +
                ' · ' +
                r.steps.length,
              () => watch(r),
            ),
          );
        }
    }
    function watch(r) {
      const a = M.film(r.i, r.m, r.steps);
      if (!a?.s.end) return;
      close();
      U = { record: a.acts, index: 0 };
      start(a.acts[0].s);
      refresh();
      request();
    }
    function score() {
      return 1 + Number(!S.miss) + Number(!S.off);
    }
    function summary() {
      result(score(), 'rules', { more: () => sheet.append(button('▷ ' + t('album'), () => watch(S))) });
    }
    function start(s) {
      U.anim = { s, arc: M.segment(s), ms: 0 };
    }
    function step(dt) {
      if (!U.anim) return !reduce.matches;
      const a = U.anim;
      a.ms += dt * (a.arc.mid && a.s.m === 3 && !replaying() ? 0.46 : U.slow ? 0.48 : reduce.matches ? 4 : 1);
      if (a.ms > a.arc.ms + 520) {
        U.anim = null;
        if (replaying()) {
          const act = U.record[++U.index];
          if (act) start(act.s);
          else U = {};
          refresh();
          return true;
        }
        if (S.trip) {
          sailEnd(a.arc);
          return true;
        }
        remember();
        S = M.advance(S, a.arc);
        if (S.end) {
          const film = { i: S.i, m: S.m, steps: S.steps, guided: !!S.guided };
          book.films = [
            film,
            ...(Array.isArray(book.films) ? book.films : []).filter(
              r => JSON.stringify(r) !== JSON.stringify(film),
            ),
          ].slice(0, 6);
          award(score());
          commit();
          summary();
        } else {
          commit();
          flash(a.arc.reason, 1900);
        }
      }
      return true;
    }
    function slide(x) {
      if (S.p) return shiftCatch(((x - 228) * 36) / 163);
      S.x = round(clamp((x - 65) / 326, 0, 1) * 170) + 67;
    }
    function nudge(d) {
      if (S.p) shiftCatch((S.shift || 0) + d * 2);
      else S.x = clamp(S.x + 5 * d, 67, 237);
      commit();
    }
    function hint() {
      const v = M.assist(S);
      if (!v) return flash(mode === 3 ? 'wrongHeight' : 'catchMiss');
      S = v;
      assisted();
      commit();
    }
    function branch() {
      panel(t(mode ? 'plain' : 'branch'), branch);
      sheet.append(
        button(t('voyage'), tripPanel, 'prime'),
        button(t('air'), airPanel),
        grid(mode ? 0 : 1),
        element('p', t('extra')),
      );
    }
    return {
      initial: (i, m) => (m === 2 ? M.voyage(S?.trip?.seed || newSeed()) : M.initial(i, m)),
      valid,
      busy,
      step,
      gallery,
      branch,
      noHistory: () => mode === 2,
      limit: m => (m === 3 ? 12 : m === 2 ? 1 : count),
      menu() {
        sheet.children[0].after(row(button(t('voyage'), tripPanel, 'prime'), button(t('air'), airPanel)));
      },
      help() {
        sheet.append(
          element('p', t('shiftCatch')),
          element('p', t('fineClock')),
          element('p', t('airGuide')),
          element('p', t('tripRules')),
        );
      },
      secondary: () => (mode === 2 ? '★ ' + (book.high || 0) : null),
      draw(ts) {
        scene(U.anim?.s || S, ts);
      },
      down(x, y) {
        if (S.end) return;
        const scale = scaleField(M.setup(S));
        if (y <= (scale < 1 ? 109 : 146)) {
          S.k = clamp(Math.floor(x / 206.67), 0, 2);
          U.fromCard = true;
          return;
        }
        if (y >= 448 && x >= 430 && mode === 3 && !S.p) {
          U.toss = true;
          selectToss(x);
          return;
        }
        if (y >= 448 && x >= 430 && timing(S, M.setup(S))) {
          U.clock = { x, v: S.wait };
          return;
        }
        if (y >= 448 && x < 430) {
          U.slide = true;
          slide(x);
          return;
        }
        if (
          dist(
            x,
            y,
            M.launchX(S) * scale + 310 * (1 - scale),
            (S.p ? (S.catchY ?? M.setup(S).cy) : 383) * scale + 450 * (1 - scale),
          ) < 65
        )
          U.cargo = [x, S.p ? S.shift || 0 : S.x, scale];
      },
      move(x, y) {
        if (U.fromCard && y > 151) U.drag = { x, y };
        if (U.slide) slide(x);
        if (U.toss) selectToss(x);
        fineClock(x);
        if (U.cargo && S.p) shiftCatch(U.cargo[1] + (x - U.cargo[0]) / U.cargo[2]);
        else if (U.cargo != null) S.x = clamp(round(U.cargo[1] + (x - U.cargo[0]) / U.cargo[2]), 67, 237);
      },
      up(x, y) {
        if (U.slide) slide(x);
        if (U.toss) selectToss(x);
        U.toss = false;
        fineClock(x);
        if (U.clock && !U.clock.drag) S.wait = ((round(S.wait * 10) + 10) % 60) / 10;
        U.clock = null;
        U.drag = null;
        U.fromCard = false;
        U.cargo = null;
        U.slide = false;
      },
      go() {
        if (replaying()) {
          U = {};
          return;
        }
        if (U.anim) {
          if (mode === 3 && U.anim.arc.mid) return snap();
          U.slow = !U.slow;
          return;
        }
        if (tripEnded()) return tripSummary();
        if (S.end) return summary();
        if (S.k === null)
          return flash(
            S.p
              ? 'relay'
              : M.setup(S).relay
                ? 'pass'
                : M.setup(S).kind === 0 && level > 0
                  ? 'ferry'
                  : M.types[M.setup(S).kind],
          );
        start(S);
      },
      branchKey: () => (mode ? 'plain' : 'branch'),
      label: () =>
        mode === 3
          ? t('air') + ' ' + (level + 1) + '/12'
          : S.trip
            ? t('voyage') + ' ' + (S.trip.leg + 1) + '/6'
            : mode
              ? t('branch') + ' ' + (level + 1) + ' / ' + count
              : null,
      button: () =>
        replaying()
          ? 'exit'
          : S.end || tripEnded()
            ? 'view'
            : U.anim && mode === 3 && U.anim.arc.mid
              ? 'catchNow'
              : U.anim
                ? U.slow
                  ? 'normal'
                  : 'slow'
                : 'launch',
      noUndo: () => mode === 2 || busy(),
      tools: () =>
        replaying()
          ? []
          : [
              ['nudgeL', () => nudge(-1), false, S.end || busy() || (S.p ? S.shift <= -36 : S.x <= 67)],
              ['nudgeR', () => nudge(1), false, S.end || busy() || (S.p ? S.shift >= 36 : S.x >= 237)],
              S.trip
                ? [
                    'stake',
                    () => {
                      S.trip.risk = !S.trip.risk;
                      commit();
                      if (S.trip.risk) flash('riskTip');
                    },
                    S.trip.risk,
                    busy(),
                  ]
                : ['hint', hint, false, S.end || busy()],
            ],
      status: () =>
        mode === 3
          ? S.p
            ? '2/2'
            : '1/2'
          : S.trip
            ? '★ ' + S.trip.points
            : !replaying() && U.slow
              ? '× ½'
              : replaying()
                ? '▷ ' + (U.index + 1) + ' / ' + U.record.length
                : '⚑ ' + (S.j + 1) + ' / ' + M.countTasks(S.i),
      tip() {
        const b = M.setup(S);
        if (replaying()) return t('album');
        if (tripEnded()) return t(S.end ? 'tripWin' : 'tripLoss');
        if (S.end) return t('landed');
        if (S.trip?.risk && S.k !== null) return t('riskTip');
        if (mode === 3 && !S.p) return t('airTip');
        if (mode === 3 && S.p && abs(S.catchY - b.cy) > 19) return t('wrongHeight');
        if (S.p && S.k === null) return t('shiftCatch');
        if (S.k !== null && !busy()) {
          if (timing(S, b)) return t('fineClock');
          if (!S.p && !(level < 2 && !mode)) return t('shift');
        }
        if (b.relay && !S.p) return t('pass');
        if (S.p && b.kind === 2) return t('socket');
        return t(b.kind === 0 ? (S.i === 0 && !mode ? 'raft' : 'ferry') : M.types[b.kind]);
      },
    };
  })();
  const safe = fn => () => {
    if (active === null) fn();
  };
  $('pick').onclick = safe(menu);
  $('help').onclick = safe(help);
  $('gallery').onclick = safe(() => app.gallery());
  $('branch').onclick = safe(() => app.branch());
  $('undo').onclick = undo;
  $('reset').onclick = restart;
  $('main').onclick = safe(() => {
    lastFlash = '';
    app.go();
    refresh();
    request();
  });
  document.addEventListener('keydown', e => {
    if (
      dialog.open ||
      active !== null ||
      e.repeat ||
      e.target instanceof HTMLButtonElement ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLAnchorElement
    )
      return;
    if ((e.key === 'Enter' || e.key === ' ') && !$('main').disabled) {
      e.preventDefault();
      $('main').click();
    } else if (e.key.toLowerCase() === 'z' && !$('undo').disabled) {
      e.preventDefault();
      undo();
    } else if (app.key?.(e.key)) {
      e.preventDefault();
      commit();
    }
  });
  window.addEventListener('boopland:languagechange', () => {
    refresh();
    view?.();
    request();
  });
  window.addEventListener('pagehide', () => {
    abort();
    persist(true);
  });
  window.addEventListener('blur', abort);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      abort();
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
  const resumeMode = !F && index(book.mode, app.modes || 4) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
