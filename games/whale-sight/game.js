/* Boopland · 雾海描鲸师 */
(() => {
  'use strict';
  const slug = 'whale-sight',
    count = 30;
  const text = {
    title: [
      '雾海描鲸师',
      'Whales in the Mist',
      '霧の海のクジラ観測',
      '안갯속 고래 관찰',
      'Baleines dans la brume',
      'Wale im Nebel',
      'Ballenas en la niebla',
      'Baleias na neblina',
      "Vẽ cá voi trong sương",
      "Siste balina çiz",
      "Gambar Paus di Kabut",
      "霧海描鯨師",
      "Киты в тумане",
      "Balene nella nebbia",
    ],
    desc: [
      '用两艘船交叉定位水柱，算上海流，在鲸下次跃起前架好相机。',
      'Cross two boats’ sight lines, factor in the current and aim your camera before the whale surfaces again.',
      '二隻の視線から潮吹きの位置を割り出し、海流を読んで次のジャンプにカメラを向けよう。',
      '두 배의 관측선을 교차해 물기둥을 찾고 해류를 읽어 고래가 다시 뛰어오를 곳에 카메라를 둬요.',
      'Croisez les visées de deux bateaux et tenez compte du courant pour photographier le prochain saut.',
      'Kreuze die Peillinien zweier Boote und beachte die Strömung, um den nächsten Sprung zu fotografieren.',
      'Cruza las líneas de dos barcos y calcula la corriente para fotografiar el próximo salto.',
      'Cruze as linhas de dois barcos e calcule a corrente para fotografar o próximo salto.',
      "Băng qua hai con tàu, tính đến dòng nước và nhắm máy ảnh trước khi con cá voi xuất hiện.",
      "İki teknenin görüş çizgilerini geç, akımı dikkate al ve balina tekrar yüzeye çıkmadan önce kameranı hedef al.",
      "Melintasi garis pandang dua kapal, faktor arus dan mengarahkan kamera Anda sebelum paus muncul lagi.",
      "用兩艘船交叉定位水柱，算上海流，在鯨下次躍起前架好相機。",
      "Пересечь линии обзора двух лодок, учитывая течения и нацелить свой фотоаппарат, прежде чем кит снова поднимется на поверхность.",
      "Attraversa le linee di vista di due barche, considera la corrente e mira la tua fotocamera prima che la balena riemerga.",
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
    play: ['放映', 'Play', '再生', '재생', 'Lire', 'Abspielen', 'Reproducir', 'Reproduzir', "Phát", "Oynat", "Putar", "放映", "Смотреть", "Riproduci"],
    stop: ['停止', 'Stop', '停止', '정지', 'Arrêter', 'Stopp', 'Parar', 'Parar', "Dừng", "Dur", "Setop", "停止", "Стоп", "Ferma"],
    pause: ['暂停', 'Pause', '一時停止', '일시 정지', 'Pause', 'Pause', 'Pausa', 'Pausa', "Tạm dừng", "Duraklat", "Jeda", "暫停", "Пауза", "Pausa"],
    slow: ['慢放', 'Slow', 'スロー', '느리게', 'Ralenti', 'Zeitlupe', 'Lento', 'Devagar', "Chậm", "Yavaş", "Lambat", "慢放", "Медленно", "Lento"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    speed: ['常速', 'Normal', '通常', '보통', 'Normal', 'Normal', 'Normal', 'Normal', "Thường", "Normal", "Normal", "常速", "Обычно", "Normale"],
    trail: ['轨迹', 'Trail', '軌跡', '자취', 'Trace', 'Spur', 'Rastro', 'Trilha', "Đường đi", "İz", "Jejak", "軌跡", "Трейл", "Sentiero"],
    replay: ['回放', 'Replay', '再生', '다시 보기', 'Revoir', 'Ansehen', 'Repetición', 'Rever', "Xem lại", "İzle", "Putar", "回放", "Повтор", "Rivedi"],
    clear: ['清空', 'Clear', '消す', '지우기', 'Effacer', 'Leeren', 'Borrar', 'Limpar', "Xóa", "Temizle", "Bersihkan", "清空", "Очистить", "Cancella"],
    mode: ['模式', 'Mode', 'モード', '모드', 'Mode', 'Modus', 'Modo', 'Modo', "Chế độ", "Mod", "Gameplay", "模式", "Мод", "Modalità"],
    step: ['单步', 'Step', '一歩', '한 단계', 'Un pas', 'Schritt', 'Un paso', 'Um passo', "Bước", "Adım", "Langkah", "單步", "Шаг", "Passo"],
    revise: [
      '再调整一下',
      'Adjust it',
      '調整しよう',
      '다시 조정',
      'À ajuster',
      'Anpassen',
      'Ajustar',
      'Ajustar',
      "Điều chỉnh nó",
      "Ayarla",
      "Setellah",
      "再調整一下",
      "Настроить",
      "Regolalo",
    ],
    branch: ['双鲸', 'Whale pair', '二頭', '두 마리', 'Duo', 'Walduo', 'Dos ballenas', 'Duas baleias', "Cặp cá voi", "Balina çifti", "Pasangan paus", "雙鯨", "Китоподобная пара", "Coppia di balena"],
    variant: [
      '两头鲸共享海流。切换鲸尾标记，各自测量，再一起拍。',
      'Two whales share the drift. Switch tails, measure each and shoot together.',
      '潮流は共通。尾を切り替えて二頭を測り、同時に撮影。',
      '같은 해류예요. 꼬리를 바꿔 각각 관측한 뒤 함께 찍어요.',
      'Même courant. Changez de queue, mesurez les deux puis prenez la photo.',
      'Gleiche Strömung. Flosse wechseln, beide messen und zusammen fotografieren.',
      'Misma corriente. Cambia de cola, mide ambas y toma la foto.',
      'Mesma corrente. Troque de cauda, meça as duas e fotografe.',
      "Hai con cá voi cùng trôi. Đổi đuôi, đo mỗi người và bắn cùng nhau.",
      "İki balina sürüklenmeyi paylaşıyor. Kuyruğu değiştirin, her birini ölçün ve birlikte ateş edin.",
      "Dua paus berbagi drift. Bertukar ekor, mengukur masing-masing dan menembak bersama-sama.",
      "兩頭鯨共享海流。切換鯨尾標記，各自測量，再一起拍。",
      "Два кита делят дрейф. Поменяйте хвосты, измерьте каждый и стреляйте вместе.",
      "Due balene condividono la deriva. Scambia le code, misura ogni singolo e spara insieme.",
    ],
    guide: [
      '点外圈两枚浮标派船，找出①②两次交点。',
      'Tap two buoys on the rim to locate crossings ① and ②.',
      '外側のブイ二つに船を派遣して交点①②を探そう。',
      '바깥 부표 두 곳에 배를 보내 교점 ①②를 찾아요.',
      'Touchez deux bouées du bord pour trouver les croisements ①②.',
      'Tippe zwei Randbojen an. Finde die Kreuzungen ①②.',
      'Toca dos boyas del borde para hallar los cruces ①②.',
      'Toque em duas boias da borda e encontre os cruzamentos ①②.',
      "Nhấn hai buoy trên rìa để tìm kiếm các giao điểm ① và ②.",
      "Çevredeki iki boyun, ① ve ② geçiş noktalarını bulmak için kenar üzerindeki iki boyun'a dokunur.",
      "Tap dua buoy di rim untuk menemukan persimpangan ① dan ②.",
      "點外圈兩枚浮標派船，找出①②兩次交點。",
      "Нажмите на два буя на ободе, чтобы найти пересечения ① и ②.",
      "Tocca due boe sul bordo per individuare gli incroci ① e ②.",
    ],
    extra: [
      '从②再走一次①到②，最后加上海流箭头各一格。点海面架相机。',
      'From ② repeat the move ①→②. Add one cell per current arrow. Tap to aim.',
      '②から①→②を繰り返し、潮の矢印ごとに一マス追加。海をタップ。',
      '②에서 ①→②를 반복하고 해류 화살표마다 한 칸 더. 바다를 눌러요.',
      'Depuis ② répétez ①→②, puis une case par flèche du courant. Visez en touchant.',
      'Ab ② wiederhole ①→②. Pro Strömungspfeil ein Feld dazu. Zum Zielen tippen.',
      'Desde ② repite ①→② y suma una casilla por flecha. Toca el mar.',
      'De ② repita ①→② e some uma casa por seta. Toque no mar.',
      "Từ ② lặp lại động tác ①→②. Thêm một ô cho mỗi mũi tên hiện tại. Nhấn để nhắm.",
      "②'den hareketi ①→② tekrarlayın. Her mevcut ok için bir hücre ekle. Nişan almak için dokun.",
      "Dari ② ulangi gerakan ①→②. Tambahkan satu sel per panah saat ini. Tekan untuk mengarahkan.",
      "從②再走一次①到②，最後加上海流箭頭各一格。點海面架相機。",
      "Из ② повторить ход ①→②. Добавить одну ячейку на текущую стрелку. Нажмите, чтобы прицелиться.",
      "Da ② ripetere la mossa ①→②. Aggiungere una cella per freccia corrente. Toccare per mirare.",
    ],
    rules: [
      '岬角挡视线，两束线太平也看不清。点船再点浮标换位置。误差一格仍能入镜。',
      'Capes block sight. Shallow crossings are unclear. Tap a boat then a buoy to move. A one-cell miss still fits.',
      '岬や浅い交差角に注意。船とブイを押して移動。一マス差まで写ります。',
      '곶과 작은 교차각에 주의. 배와 부표를 눌러 이동. 한 칸 차이까지 찍혀요.',
      'Évitez caps et angles trop faibles. Touchez un bateau puis une bouée. Marge d’une case.',
      'Kaps und flache Winkel stören. Boot und dann Boje antippen. Ein Feld Abstand zählt auch.',
      'Evita cabos y ángulos pequeños. Toca un barco y otra boya. Margen de una casilla.',
      'Evite cabos e ângulos baixos. Toque no barco e na boia. Margem de uma casa.',
      "Capes chặn tầm nhìn. Các đoạn băng ngang không rõ ràng. Đánh thuyền rồi đánh buồm để di chuyển, một viên đạn trượt vẫn đủ.",
      "Pelerinler görüşü engelliyor. Sığ geçişler belirsiz. Bir tekneye ve sonra hareket etmek için bir boya dokun.",
      "Capes menghalangi pandangan. Perlintasan dangkal tidak jelas. Tekan kapal lalu buoy untuk bergerak.",
      "岬角擋視線，兩束線太平也看不清。點船再點浮標換位置。誤差一格仍能入鏡。",
      "Плащи блокируют видимость. Неясные мелководные переправы. Нажмите на лодку, а затем буя, чтобы переместить. Одна клетка промах все еще подходит.",
      "Mantelli bloccano la vista. Gli attraversamenti poco profondi sono poco chiari. Toccare una barca poi una boa per spostare. Un miss di una cella ancora si adatta.",
    ],
    bad: [
      '视线受阻或夹角太小，换个浮标。',
      'Blocked or too parallel. Move a boat.',
      '岬か角度が原因です。ブイを変えよう。',
      '막히거나 각이 작아요. 부표를 바꿔요.',
      'Obstacle ou angle trop faible. Changez de bouée.',
      'Sicht blockiert oder zu flach. Boje wechseln.',
      'Bloqueo o ángulo pequeño. Cambia de boya.',
      'Bloqueio ou ângulo pequeno. Troque de boia.',
      "Bị chặn hoặc quá song song. Đi tàu đi.",
      "Bloklanmış veya çok paralel. Tekneyi hareket ettirin.",
      "Terhalang atau terlalu paralel. Pergilah.",
      "視線受阻或夾角太小，換個浮標。",
      "Заблокировано или слишком параллельно. Передвигайте лодку.",
      "Bloccato o troppo parallelo. Muovi una barca.",
    ],
    miss: [
      '只拍到了水花。再算一次速度和海流。',
      'Only spray. Check speed and current.',
      '水しぶきだけ。速さと潮を確認しよう。',
      '물보라만 찍혔어요. 속도와 해류를 확인해요.',
      'De l’écume ! Vérifiez vitesse et courant.',
      'Nur Gischt. Prüfe Tempo und Strömung.',
      'Solo espuma. Revisa velocidad y corriente.',
      'Só espuma. Confira a velocidade e a corrente.',
      "Chỉ phun thôi. Kiểm tra tốc độ và dòng điện.",
      "Sadece sprey. Hız ve akım kontrol edin.",
      "Hanya semprot. Periksa kecepatan dan arus.",
      "只拍到了水花。再算一次速度和海流。",
      "Только распыление. Проверьте скорость и ток.",
      "Solo spray. Controllare velocità e corrente.",
    ],
    shoot: ['拍照', 'Shoot', '撮影', '촬영', 'Photo', 'Foto', 'Foto', 'Foto', "Bắn đi", "Vur", "Tembak", "拍照", "Стрелять", "Spara"],
    current: ['海流', 'Drift', '潮流', '해류', 'Courant', 'Strom', 'Corriente', 'Corrente', "Trôi", "Kayma", "Hanyut", "海流", "Дрейф", "Deriva"],
    camera: ['架相机', 'Aim', '狙う', '조준', 'Viser', 'Zielen', 'Apuntar', 'Mirar', "Đánh", "Nişan al", "Kamera", "架相機", "Цель", "Mirare"],
    near: [
      '差一点就能拍到正中！',
      'Nearly centered!',
      'あと少しで中央！',
      '거의 중앙이에요!',
      'Presque au centre !',
      'Fast mittig!',
      '¡Casi en el centro!',
      'Quase no centro!',
      "Gần trung tâm rồi!",
      "Neredeyse ortada!",
      "Hampir di tengah!",
      "差一點就能拍到正中！",
      "Почти центрировано!",
      "Quasi centrato!",
    ],
    photo: [
      '已拍下鲸尾与航迹，点相片重回海图。',
      'Tail and track captured. Tap the print to return to sea.',
      '尾と航跡を撮影。写真をタップして海へ。',
      '꼬리와 항적을 담았어요. 사진을 눌러 지도로 돌아가요.',
      'Queue et trajet capturés. Touchez la photo pour revenir.',
      'Flosse und Kurs fotografiert. Bild antippen für Karte.',
      'Cola y ruta capturadas. Toca la foto para volver.',
      'Cauda e rota registradas. Toque para voltar ao mar.',
      "Đuôi và dấu chân đã được bắt. Nhấn vào dấu vân tay để quay lại biển.",
      "Kuyruk ve izler ele geçirildi. Denize dönmek için parmak izini bas.",
      "Ekor dan jejak ditangkap. Tekan cetakan untuk kembali ke laut.",
      "已拍下鯨尾與航跡，點相片重回海圖。",
      "Хвост и следы захвачены. Нажмите печать, чтобы вернуться в море.",
      "Coda e pista catturate. Toccare la stampa per tornare al mare.",
    ],
    deep: ['双潮连拍', 'Two tides', '二潮', '두 조류', 'Marées', 'Gezeiten', 'Mareas', 'Marés', "Hai cơn thủy triều", "İki gelgit", "Dua pasang surut", "雙潮連拍", "Два прилива", "Due maree"],
    deepGuide: [
      '同一头鲸连拍两次。点上方 ③ 和 ④ 切换相机，再点海面分别架机。',
      'Photograph one whale twice. Select ③ or ④ above, then place each camera at sea.',
      '一頭を二回撮影。上の③④で切り替え、海にカメラを置く。',
      '한 마리를 두 번 찍어요. 위 ③④로 카메라를 바꿔 배치해요.',
      'Une baleine, deux prises. Choisissez ③ ou ④ et placez les objectifs en mer.',
      'Einen Wal zweimal fotografieren. Oben ③ oder ④ wählen und Kamera aufstellen.',
      'Una ballena, dos fotos. Elige ③ o ④ y coloca las cámaras.',
      'Uma baleia, duas fotos. Escolha ③ ou ④ e posicione as câmeras.',
      "Chụp ảnh một con cá voi hai lần. Chọn ③ hoặc ④ ở trên, sau đó đặt mỗi máy ảnh trên biển.",
      "Bir balinanın fotoğrafını iki kez çek. Yukarıdaki ③ veya ④'yi seçin, sonra her kamerayı denizde yerleştirin.",
      "Ambil foto paus dua kali. Pilih ③ atau ④ di atas, lalu letakkan setiap kamera di laut.",
      "同一頭鯨連拍兩次。點上方 ③ 和 ④ 切換相機，再點海面分別架機。",
      "Фотографировать одного кита дважды. Выберите ③ или ④ выше, затем разместите каждую камеру в море.",
      "Fotografare una balena due volte. Seleziona ③ o ④ sopra, quindi posiziona ogni telecamera in mare.",
    ],
    deepRules: [
      '两段都重复 ① 到 ② 的游速。先加 ③ 的海流，从那里再游一次，只加 ④ 的海流。',
      'Repeat ①→② twice. Add current ③ first. From there, swim at the original speed and add only current ④.',
      'どちらも①→②の速さ。③の潮を加え、そこから元の速さで進み④の潮だけ加える。',
      '①→② 속도로 두 번. ③ 해류를 더하고 그곳에서 원래 속도에 ④ 해류만 더해요.',
      'Répétez ①→② deux fois. Ajoutez ③, puis depuis ce point, même vitesse et seulement ④.',
      'Zweimal ①→②. Dazu zuerst ③, dann von dort mit ursprünglichem Tempo und nur ④.',
      'Repite ①→② dos veces. Suma ③, luego desde ahí la velocidad original y solo ④.',
      'Repita ①→② duas vezes. Some ③, depois a velocidade original e só ④.',
      "Lặp lại ①→② hai lần. Thêm current ③ trước. Từ đó, bơi với tốc độ ban đầu và chỉ thêm dòng ④.",
      "İki kez tekrarlanır. Önce şu anki ③'yi ekle. Oradan, orijinal hızda yüzün ve sadece akım ④ ekleyin.",
      "Ulangi ①→② dua kali. Tambahkan current ③ pertama. Dari sana, berenang pada kecepatan asli dan tambahkan hanya arus ④.",
      "兩段都重複 ① 到 ② 的遊速。先加 ③ 的海流，從那裡再遊一次，只加 ④ 的海流。",
      "Повторите ①→② дважды. Добавить текущий ③ первый. Оттуда, плавать на первоначальной скорости и добавить только текущий ④.",
      "Ripetere ①→② due volte. Aggiungere corrente ③ prima. Da lì, nuotare alla velocità originale e aggiungere solo corrente ④.",
    ],
    missThird: [
      '③ 没跟上鲸。核对第一股海流。',
      '③ missed. Check the first current.',
      '③の潮を確認。',
      '③ 해류를 확인해요.',
      '③ manque. Vérifiez le courant.',
      '③ verfehlt. Erste Strömung prüfen.',
      'Falló ③. Revisa la primera corriente.',
      'Errou ③. Reveja a corrente.',
      "③ trượt. Kiểm tra dòng đầu tiên.",
      "③ kaçırdı. İlk akımı kontrol et.",
      "③ terlewatkan. Periksa arus pertama.",
      "③ 沒跟上鯨。核對第一股海流。",
      "③ промахнулся. Проверьте первый ток.",
      "③ mancato. Controllare la prima corrente.",
    ],
    missFourth: [
      '③ 拍到了，④ 要换海流。',
      '③ captured. Switch drift for ④.',
      '③成功。④は別の潮で。',
      '③ 성공. ④ 해류를 바꿔요.',
      '③ réussie. Autre courant pour ④.',
      '③ im Bild. Bei ④ Strömung wechseln.',
      '③ captada. Cambia la corriente para ④.',
      '③ capturada. Mude a corrente para ④.',
      "③ bắt được. Điều khiển chuyển động cho ④.",
      "③ yakalandı. ④ için geçiş sürüklenmesi.",
      "③ ditangkap. Switch drift untuk ④.",
      "③ 拍到了，④ 要換海流。",
      "③ захвачен. Переключите дрейф для ④.",
      "③ catturato. Commutare la deriva per ④.",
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
  const validLevel = (s, i, m) => s.i === i && s.m === m;
  const base = (i, m) => ({ i, m });
  function linear(a, b, s) {
    return a + (b - a) * s;
  }
  const tipWhen = (test, key) => (test ? t(key) : '');
  function dotDash(arr, k = green, w = 3) {
    if (arr.length < 2) return;
    line(chain(arr), white, w + 3);
    line(chain(arr), k, w, [5, 7]);
  }
  function wood(x, y, w, h, k = '#dbad78') {
    box(x, y, w, h, Math.min(9, h * 0.38), mix(x, y, x + w / 2, y + h, '#f6da9c', k), ink, 2.1);
    line('M' + (x + w * 0.12) + ' ' + (y + h * 0.36) + 'h' + w * 0.62, '#fff3cb', 2.4);
    line(
      'M' + (x + w * 0.2) + ' ' + (y + h * 0.7) + 'q' + w * 0.14 + ' -3 ' + w * 0.33 + ' 0',
      '#a87650',
      1.4,
    );
  }
  function flag(x, y, z = 1, k = red) {
    at(
      x,
      y,
      () => {
        line('M0 3V-55', ink, 4);
        path('M1 -54Q10 -63 34 -51L27 -42L35 -32Q17 -43 1 -34Z', k, ink, 2);
        line('M5 -50l14 3', '#ffe9bc', 2.8);
        circle(0, -56, 3, gold, ink, 1.7);
      },
      0,
      z,
    );
  }
  function medal(x, y, r = 14, k = gold) {
    at(
      x,
      y,
      () => {
        const p = range(10, j => {
          const a = (pi * j) / 5 - pi / 2,
            r = j % 2 ? 8 : 16;
          return [r * cos(a), r * sin(a)];
        });
        path(chain(p) + 'Z', k, ink, 1.7);
        shine(-2, -3, 0.37, white);
      },
      0,
      r / 16,
    );
  }
  function leaf(x, y, z = 1, a = 0, k = '#96b574') {
    at(
      x,
      y,
      () => {
        path('M0 0Q-7 -25 8 -30Q18 -10 0 0Z', k, ink, 1.4);
        line('M0 0L6 -21', '#627b50', 1.4);
      },
      a,
      z,
    );
  }
  function track(x, y, w, p, k = green) {
    line('M' + x + ' ' + y + 'h' + w, '#c7b99d', 9);
    if (p > 0) line('M' + x + ' ' + y + 'h' + min(w, w * p), k, 8);
    circle(x + w * clamp(p, 0, 1), y, 13, white, k, 3);
  }
  function confetti(x, y, p) {
    if (p < 0 || p >= 1) return;
    for (let j = 0; j < 16; j++) {
      const a = (j * pi) / 8,
        d = (p + 0.16) * (j % 2 ? 116 : 83);
      shine(x + cos(a) * d, y + sin(a) * d + p * p * 28, (1 - p) * 1.25, j % 2 ? gold : hues()[j % 3]);
    }
  }
  function still() {
    draw();
    const out = document.createElement('canvas');
    out.width = 260;
    out.height = 226;
    const g = out.getContext('2d');
    g.fillStyle = '#faf6e9';
    g.fillRect(0, 0, 260, 226);
    g.drawImage(canvas, 0, 0, 260, 226);
    return out.toDataURL('image/webp', 0.76);
  }
  function keep(s = S) {
    const item = { s: clone(s), image: still(), score: book.stars[pageKey()] || 0 };
    const signature = JSON.stringify(item.s);
    const previous = Array.isArray(book.art) ? book.art : [];
    book.art = [item, ...previous.filter(v => v && JSON.stringify(v.s) !== signature)].slice(0, 12);
    commit();
    gallery();
  }
  function openEntry(s) {
    if (!index(s?.m, app.modes || 2) || !index(s.i, app.limit?.(s.m) || count)) return;
    close();
    visit(s.i, s.m);
    if (JSON.stringify(S) !== JSON.stringify(s)) {
      remember();
      S = clone(s);
      restore();
    }
    app.open?.();
    commit();
  }
  function gallery() {
    panel(t('album'), gallery);
    const best = bestRoute();
    if (best) sheet.append(button('★ ' + t('best'), () => openEntry(best), 'prime'));
    if (app.galleryExtra) app.galleryExtra();
    if (!book.art?.length) {
      if (!app.galleryExtra) sheet.append(element('p', t('empty')));
      return;
    }
    const group = element('div', '', 'gallery');
    sheet.append(element('p', t('recent')), group);
    if (Array.isArray(book.art))
      for (let v of book.art) {
        try {
          const s = v.s;
          if (!app.valid(s, s.i, s.m)) continue;
          const b = button(
            (s.m === deep ? t('deep') : s.m ? t('branch') : t('menu')) +
              ' ' +
              (s.i + 1) +
              (v.score ? ' · ' + stars(v.score) : ''),
            () => openEntry(s),
          );
          if (/^data:image\/(webp|png);base64,/.test(v.image)) {
            const img = element('img');
            img.alt = '';
            img.src = v.image;
            b.prepend(img);
          }
          group.append(b);
        } catch {}
      }
  }
  function extraButton() {
    const solved = range(count, i => book.stars[pageKey(i, deep)] || 0);
    return button(
      t('deep') + '   ' + solved.filter(Boolean).length + ' / ' + count + '   ›',
      extraLevels,
      'prime',
    );
  }
  function extraLevels() {
    panel(t('deep'), extraLevels);
    sheet.append(element('p', t('deepGuide')), element('p', t('deepRules')), grid(deep, count));
  }
  function branch() {
    if (app.branch) return app.branch();
    const m = mode ? 0 : 1;
    const show = () => {
      panel(t(m ? 'branch' : 'menu'), show);
      if (text.deep) sheet.append(extraButton());
      if (m && text.variant) sheet.append(element('p', t('variant')));
      sheet.append(grid(m, app.limit?.(m) || count));
    };
    show();
  }
  function summary(score, reason, options = {}) {
    if (score && !options.free) award(score);
    const more = () => {
      options.more?.();
      if (score)
        sheet.append(
          row(
            button(t('back'), close),
            button(t('save'), () => keep(), 'prime'),
          ),
        );
    };
    const failed = !score ? { action: 'back', next: close } : {};
    result(score, reason, {
      ...failed,
      ...options,
      ...(options.free ? { rated: false, action: 'menu', next: menu } : {}),
      more,
    });
  }
  function clue(fn) {
    remember();
    assisted();
    fn();
    commit();
  }
  function gainTool() {
    return ['hint', app.hint, false, !!app.busy?.()];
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
    app.leave?.();
    U = {};
    app.restore?.();
  }
  function undo() {
    if (active !== null || !history.length || app.noUndo?.()) return;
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
    $('pick').textContent =
      (mode === deep
        ? t('deep') + ' ' + (level + 1) + ' / ' + count
        : app.label?.() || (mode ? t('branch') : t('menu')) + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent =
      t(app.branchKey?.() || (mode ? 'menu' : 'branch')) + (!mode && text.deep ? ' ＋' : '');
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
      if (text[id] && (id !== 'guided' || app.hint)) sheet.append(element('p', t(id)));
    if (text.deep && mode === deep) sheet.append(element('p', t('deepGuide')), element('p', t('deepRules')));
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
    if (mode === deep) return extraLevels();
    panel(t('menu'), menu);
    if (text.deep) sheet.append(extraButton());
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
    const plus = ([x, y], [u, v]) => [x + u, y + v];
    const diff = ([x, y], [u, v]) => [x - u, y - v];
    const equal = (p, q) => p && q && p[0] === q[0] && p[1] === q[1];
    const inside = ([x, y]) => index(x, 8) && index(y, 6);
    const ports = [
      ...range(8, x => [x, -1]),
      ...range(6, y => [8, y]),
      ...range(8, x => [7 - x, 6]),
      ...range(6, y => [-1, 5 - y]),
    ];
    const norm = ([x, y]) => Math.hypot(x, y);
    function beam(p, q, reefs) {
      const [x, y] = diff(q, p);
      const dot = r => (r[0] - p[0]) * x + (r[1] - p[1]) * y;
      const covered = reefs
        .filter(r => dot(r) > 0 && abs((r[0] - p[0]) * y - (r[1] - p[1]) * x) / norm([x, y]) < 0.38)
        .sort((a, b) => dot(a) - dot(b))[0];
      return { x, y, covered, ok: !covered || dot(covered) > dot(q) };
    }
    function read(d, spots, w) {
      return d.paths[w].slice(0, 2).map(q => {
        const rays = spots.map(i => (i < 0 ? null : beam(ports[i], q, d.reefs))),
          [a, b] = rays;
        const angle = a && b ? abs(a.x * b.y - a.y * b.x) / (norm([a.x, a.y]) * norm([b.x, b.y])) : 0;
        return { rays, angle, ok: !!(a?.ok && b?.ok && angle >= 0.31) };
      });
    }
    function seek(d, w) {
      let best = -1,
        v;
      for (let i = 0; i < ports.length; i++)
        for (let j = i + 1; j < ports.length; j++) {
          const a = read(d, [i, j], w);
          const z = min(...a.map(f => (f.ok ? f.angle : 0)));
          if (z > best) {
            v = [i, j];
            best = z;
          }
        }
      return best > 0 ? v : null;
    }
    function tide(i) {
      const rng = random(538511 + i * 615913),
        n = k => Math.floor(rng() * k);
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ];
      for (let tries = 0; tries < 1800; tries++) {
        const a = [n(8), n(6)],
          v = [n(5) - 2, n(5) - 2],
          b = plus(a, v);
        if (!norm(v) || !inside(b)) continue;
        const cur = dirs[n(i < 6 ? 4 : 8)],
          turn = dirs[n(8)];
        if (equal(cur, turn)) continue;
        const c = plus(plus(b, v), cur),
          e = plus(plus(c, v), turn);
        if (!inside(c) || !inside(e) || new Set([a, b, c, e].map(v => v.join())).size !== 4) continue;
        const d = { paths: [[a, b, c, e]], cur, turn, reefs: [] };
        for (let trial = 0; trial < 18 && d.reefs.length < 2 + Math.floor(i / 5); trial++) {
          const k = [n(8), n(6)];
          if ([...d.paths[0], ...d.reefs].some(p => equal(p, k))) continue;
          d.reefs.push(k);
          if (!seek(d, 0)) d.reefs.pop();
        }
        return d;
      }
      throw Error('No tide');
    }
    function plan(i, m) {
      if (m === 2) return tide(i);
      let r = random(975 + (i + 1) * 45137 + m * 8637),
        num = n => Math.floor(r() * n);
      const drift = [
        [[0, 1]],
        [
          [0, 1],
          [1, 0],
          [-1, 0],
          [0, -1],
        ],
        [
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ],
      ][i < 1 ? 0 : i < 16 ? 1 : 2];
      const cur = drift[num(drift.length)],
        paths = [];
      if (!i)
        paths.push([
          [1, 2],
          [3, 2],
          [5, 3],
        ]);
      while (paths.length < 1 + m) {
        const a = [num(8), num(6)],
          v = [num(5) - 2, num(5) - 2],
          b = plus(a, v),
          c = plus(plus(b, v), cur);
        if (
          !norm(v) ||
          !inside(b) ||
          !inside(c) ||
          equal(c, b) ||
          equal(a, c) ||
          paths.flat().some(p => [a, b, c].some(q => equal(p, q)))
        )
          continue;
        paths.push([a, b, c]);
      }
      const d = { paths, cur, reefs: [] };
      let tries = 12;
      while (d.reefs.length < Math.floor((i + 1) / 6) + m && tries--) {
        const p = [num(8), num(6)];
        if ([...paths.flat(), ...d.reefs].some(q => equal(q, p))) continue;
        d.reefs.push(p);
        if (paths.some((_, j) => !seek(d, j))) d.reefs.pop();
      }
      return d;
    }
    return { plan, read, seek, ports, inside, equal, norm, diff };
  })();
  const app = (() => {
    const marine = ['#5d818f', '#c17059'],
      X = x => 114 + x * 56,
      Y = y => 128 + y * 56;
    function tail(x, y, w, z, a = -0.12) {
      at(
        x,
        y,
        () => {
          path(
            'M-17 33C-25 1 -48 17 -64 -30Q-32 -40 0 -13Q28 -44 63 -37C54 8 27 -7 21 33Z',
            mix(-10, -27, 22, 38, w ? '#e6a589' : '#9bc1cc', marine[w]),
            ink,
            2.8,
          );
          path('M-44 -19Q-17 -17 -9 3Q-30 2 -44 -19M14 3Q24 -24 49 -25Q41 -7 14 3', '#fff1d5', null);
          if (w) flower(-27, -14, 0.48);
          else for (let j = 0; j < 3; j++) dot(-8 + j * 6, -4 + j * 4, 1.9, white);
          line('M-5 9l-3 14M9 4l5 18', '#f6dbad', 1.6);
        },
        a,
        z,
      );
    }
    function wave(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          path('M-60 0Q-38 -17 -25 1Q-6 -21 12 2Q29 -22 41 -4Q57 -16 70 0Q-1 20 -60 0', '#bbdbd5', null);
          line('M-60 0Q-38 -17 -25 1Q-6 -21 12 2Q29 -22 41 -4Q57 -16 70 0', '#588794', 2.3);
          line('M-31 7q20 4 35 0', white, 3);
        },
        0,
        z,
      );
    }
    function boat(x, y, j, z = 1) {
      at(
        x,
        y,
        () => {
          path('M-27 1L29 -2Q23 18 0 16Q-16 18 -27 1', '#d29c69', ink, 2.8);
          line('M-18 5h36', '#f6d79d', 2);
          line('M-3 0V-33', ink, 2.6);
          path('M0 -30Q6 -14 23 -7L1 -5Z', j ? '#efac72' : '#84b9bb', ink, 2);
          path('M-7 -26Q-9 -17 -22 -6H-7Z', white, ink, 2);
          line('M5 -18L11 -12', white, 2);
          wave(0, 15, 0.44);
        },
        0,
        z,
      );
    }
    function lens(x, y, z = 1, w = 0) {
      at(
        x,
        y,
        () => {
          box(-13, -22, 26, 12, 4, marine[w], ink);
          box(-26, -14, 52, 33, 7, '#d6ac74', ink, 2.6);
          circle(0, 2, 13, white, ink);
          circle(0, 2, 9, marine[w], ink);
          dot(-3, -1, 3, white);
          dot(18, -7, 2.5, red);
        },
        0,
        z,
      );
    }
    function cap(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          ellipse(0, 9, 25, 10, '#e2bc88', ink, 2);
          path('M-19 7L-8 -20L2 -18L7 -5L12 -10L20 6Z', '#b4ada1', ink);
          line('M0 -12L-2 2M12 -4L10 5', '#746251', 2);
          leaf(3, 1, 0.39);
        },
        0,
        z,
      );
    }
    let D;
    function nowData() {
      return M.read(D, S.boats[S.w], S.w);
    }
    function ready(w) {
      return M.read(D, S.boats[w], w).every(a => a.ok);
    }
    function albumPage() {
      const species = D.paths.length;
      box(36, 40, 548, 442, 24, '#fff9e9', '#c3aa80', 3);
      for (let w = 0; w < species; w++) {
        const route = D.paths[w];
        const [a, b, c] = route;
        const x = w ? 443 : species === 1 ? 310 : 177;
        const facing = Math.sign(c[0] - a[0]) || 1;
        const zoom = species === 1 ? 2.04 : 1.42;
        at(x, 239, () => {
          shadow(0, 65, 112, 14);
          tail(0, 4, w, 1.27 * zoom, -0.24 * facing);
          wave(2, 4 + 24 * zoom, zoom);
          for (let j = 0; j < 8; j++) {
            const f = (j * pi) / 4;
            const u = cos(f) * zoom * 52,
              v = sin(f) * zoom * 39;
            if (v < 0) shine(u, v - 17, 1, w ? red : blue);
          }
          C.save();
          C.translate(0, 158);
          const q = route.map(([x, y]) => [(x - 3.5) * 24, (y - 2.5) * 21]);
          dotDash(q, marine[w], 2.2);
          q.forEach(([x, y], j) =>
            j === route.length - 1 ? lens(x, y, 0.45, w) : badge(x, y, j + 1, marine[w]),
          );
          C.restore();
        });
      }
      fitText(310, 84, t('title') + ' · ' + (level + 1), 23, 453, ink);
    }
    function draw() {
      if (U.album) {
        albumPage();
        return;
      }
      const w = S.w,
        spots = S.boats[w];
      box(29, 50, 562, 438, 35, '#e0eee6', '#7e9d9b', 2);
      for (let k = 0; k < 6; k++)
        for (let j = 0; j < 8; j++) {
          const x = X(j),
            y = Y(k);
          box(x - 27.5, y - 27.5, 55, 55, 4, (j + k) % 2 ? '#cfe7e2' : '#d6eae3', '#aac5bd', 1);
          if ((j * 9 + k + level) % 7 === 0) line(`M${x - 19} ${y + 7}q8 -7 15 -1q11 -8 18 -1`, white, 2);
          else dot(x, y, 1.6, '#9fb9b4');
        }
      const data = nowData();
      C.save();
      C.beginPath();
      C.rect(31, 52, 558, 434);
      C.clip();
      data.forEach(({ rays }, k) => {
        rays.forEach((r, j) => {
          if (!r) return;
          const [x, y] = M.ports[spots[j]],
            p = r.covered || [x + r.x * 12, y + r.y * 12],
            s = chain([
              [X(x), Y(y)],
              [X(p[0]), Y(p[1])],
            ]);
          line(s, white, 5.5);
          line(s, k ? '#a76035' : '#457a8d', 3, k ? [8, 6] : []);
        });
      });
      C.restore();
      for (let [x, y] of D.reefs) cap(X(x), Y(y), 0.9);
      for (let i = 0; i < M.ports.length; i++) {
        const [a, b] = M.ports[i],
          j = spots.indexOf(i),
          x = X(a),
          y = Y(b);
        if (j < 0) {
          circle(x, y, 10, white, '#a8835c', 2);
          dot(x, y, 5, '#db9460');
        } else {
          if (j === U.next) circle(x, y, 25, '#fff6c5', gold, 2);
          boat(x, y + 5, j, 0.81);
        }
      }
      for (let j = 0; j < 2; j++)
        if (data[j].ok) {
          const [x, y] = D.paths[w][j];
          badge(X(x), Y(y), j + 1, j ? '#a76035' : '#457a8d');
        }
      if (ready(w)) {
        const [[a, b], [u, v]] = D.paths[w],
          dx = X(u) - X(a),
          dy = Y(v) - Y(b);
        arrow((X(u) + X(a)) * 0.5, (Y(v) + Y(b)) * 0.5, Math.atan2(dy, dx), 0.78, marine[w]);
      }
      if (mode === 2) {
        const [third, fourth] = S.aim;
        if (third && fourth)
          dotDash(
            [third, fourth].map(([x, y]) => [X(x), Y(y)]),
            green,
            2.4,
          );
        S.aim.forEach((v, j) => {
          if (v) {
            const [x, y] = v;
            lens(X(x), Y(y), 0.72, j);
            badge(X(x) + 14, Y(y) - 14, j + 3, j ? red : green);
          }
        });
      } else if (S.aim[w]) {
        const [x, y] = S.aim[w];
        if (!U.photo) lens(X(x), Y(y), 0.84, w);
        else {
          circle(X(x), Y(y), 39, null, ink, 2);
          for (let j = 0; j < 4; j++) at(X(x), Y(y), () => line('M32 0H44', ink, 2.5), (j * pi) / 2);
        }
      }
      if (U.photo && U.focused) {
        const offset = mode === 2 && U.time > 850 ? 1 : 0;
        const [a, b, c] = D.paths[w].slice(offset),
          p = ease((U.time - offset * 850) / 850),
          x = linear(X(b[0]), X(c[0]), p),
          y = linear(Y(b[1]), Y(c[1]), p);
        dotDash(
          [
            [X(b[0]), Y(b[1])],
            [x, y],
          ],
          marine[w],
        );
        if (p > 0.89) {
          tail(x, y - 9, w, 0.48);
          wave(x, y + 5, 0.5);
          confetti(x, y, (U.time - offset * 850 - 840) / 540);
        } else wave(x, y, 0.43);
      }
      if (mode === 2) {
        fitText(70, 24, t('current'), 18, 107);
        [D.cur, D.turn].forEach((v, k) => {
          choice(
            207 + k * 163,
            24,
            S.focus === k,
            () => {
              badge(-46, 0, k + 3, k ? red : green);
              v.forEach((d, j) => {
                if (d) arrow(-7 + 32 * j, 0, (j * pi) / 2 + (d < 0 ? pi : 0), 0.87, ink);
              });
              if (S.aim[k]) mark(54, 0);
            },
            152,
            41,
          );
        });
        tail(529, 23, 0, 0.53);
      } else {
        fitText(99, 24, t('current'), 20, 142);
        D.cur.forEach((d, j) => {
          if (d) arrow(190 + 49 * j, 24, (j * pi) / 2 + (d < 0 ? pi : 0), 1, red);
        });
        range(1 + mode, j => {
          choice(
            402 + j * 124,
            24,
            w === j,
            () => {
              tail(-15, 2, j, 0.46);
              if (S.aim[j]) mark(29, 0, ready(j));
            },
            106,
            41,
          );
        });
      }
      const degrees = data.map(r => round((Math.asin(min(1, r.angle)) * 180) / pi) + '°');
      fitText(
        309,
        516,
        spots.includes(-1)
          ? t('guide')
          : !ready(w)
            ? t('bad')
            : degrees.join(' / ') + ' · ' + (mode === 2 ? '③ → ④' : t('camera')),
        21,
        550,
        spots.includes(-1) || ready(w) ? green : red,
      );
    }
    function select(x, y) {
      if (U.album) {
        U.album = false;
        return;
      }
      if (mode === 2 && y < 47) {
        S.focus = x > 287 ? 1 : 0;
        U.photo = false;
        return;
      }
      if (y < 47 && x >= 341) {
        S.w = mode && x >= 465 ? 1 : 0;
        U.next = 0;
        U.photo = false;
        return;
      }
      if (U.photo) U.photo = false;
      const p = [round((x - 114) / 56), round((y - 128) / 56)];
      const j = M.ports.findIndex(v => M.equal(v, p)),
        w = S.w;
      if (j !== -1) {
        const cur = S.boats[w].indexOf(j);
        if (cur !== -1) {
          U.next = cur;
          return;
        }
        mutate(() => {
          S.boats[w][U.next] = j;
          U.next = 1 - U.next;
        });
      } else if (M.inside(p) && !D.reefs.some(q => M.equal(p, q)))
        mutate(() => {
          if (mode === 2) {
            S.aim[S.focus] = p;
            if (!S.aim[1 - S.focus]) S.focus = 1 - S.focus;
          } else S.aim[w] = p;
        });
    }
    function step(dt) {
      if (!U.busy) return;
      U.time += dt;
      if (U.time < (mode === 2 ? 2340 : 1490)) return true;
      U.busy = false;
      const grades =
          mode === 2
            ? S.aim.map((p, j) => M.norm(M.diff(p, D.paths[0][j + 2])))
            : D.paths.map((p, j) => M.norm(M.diff(p[2], S.aim[j]))),
        d = max(...grades);
      const stars = d === 0 ? 3 : d <= 1 ? 2 : 0;
      if (!stars) U.photo = false;
      else U.album = true;
      if (mode === 2 && !stars) S.focus = grades[0] > 1 ? 0 : 1;
      summary(
        stars,
        d === 0 ? '' : stars ? 'near' : mode === 2 ? (S.focus ? 'missFourth' : 'missThird') : 'miss',
      );
      refresh();
    }
    function go() {
      if (mode === 2 && S.aim.some(p => !p)) {
        flash('deepGuide');
        return;
      }
      const k = D.paths.findIndex((_, j) => !ready(j) || !S.aim[j]);
      if (k >= 0) {
        S.w = k;
        flash(!ready(k) ? 'bad' : 'extra');
        return;
      }
      U.album = false;
      U.focused =
        mode === 2
          ? S.aim.every((p, j) => M.norm(M.diff(p, D.paths[0][j + 2])) <= 1)
          : D.paths.every((p, j) => M.norm(M.diff(p[2], S.aim[j])) <= 1);
      U.photo = true;
      U.busy = true;
      U.time = 0;
    }
    function hint() {
      clue(() => {
        S.boats[S.w] = M.seek(D, S.w);
        U.photo = false;
        U.album = false;
      });
    }
    return {
      initial: (i, m) => ({
        ...base(i, m),
        w: 0,
        focus: 0,
        boats: range(m === 2 ? 1 : m + 1, () => [-1, -1]),
        aim: range(m ? 2 : 1, () => null),
      }),
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        index(s.w, m === 2 ? 1 : m + 1) &&
        s.boats.length === (m === 2 ? 1 : m + 1) &&
        s.boats.every(p => p.length === 2 && p.every(x => index(x + 1, 29))) &&
        s.aim.length === (m ? 2 : 1) &&
        s.aim.every(v => v === null || M.inside(v)),
      restore() {
        D = M.plan(level, mode);
        U.next = 0;
      },
      open() {
        U.album = true;
      },
      down: select,
      draw,
      step,
      go,
      hint,
      tools: () =>
        U.album
          ? [
              [
                'back',
                () => {
                  U.album = false;
                  commit();
                },
              ],
            ]
          : [gainTool()],
      busy: () => !!U.busy,
      button: () => 'shoot',
      disabled: () => U.busy,
      status: () => S.aim.filter(Boolean).length + ' / ' + S.aim.length,
      tip: () =>
        t(
          U.album
            ? 'photo'
            : S.boats[S.w].includes(-1)
              ? 'guide'
              : !ready(S.w)
                ? 'bad'
                : mode === 2
                  ? 'deepRules'
                  : 'extra',
        ),
    };
  })();
  const deep = text.deep ? app.modes || 2 : -1;
  if (deep > 0) app.modes = deep + 1;
  const safe = fn => () => {
    if (active === null) fn();
  };
  $('pick').onclick = safe(menu);
  $('help').onclick = safe(help);
  $('gallery').onclick = safe(gallery);
  $('branch').onclick = safe(branch);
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
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
